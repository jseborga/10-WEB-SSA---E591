"""Prototipo: mejora fotografica deterministica para la web (sin IA generativa).

Pasos: orientacion EXIF -> balance de blancos -> exposicion/contraste ->
enderezado (inclinacion + verticales convergentes) -> recorte inteligente por
destino -> nitidez -> WebP. Devuelve un informe con lo que se hizo y avisos.
"""
import argparse
import json
import math
from pathlib import Path

import cv2
import numpy as np
from PIL import Image, ImageOps

# Criterios de destino: los mismos tamanos que usa hoy src/lib/image-variants.ts
TARGETS = {
    "hero": {"desktop": (1920, 1280), "mobile": (1080, 1440)},
    "project": {"desktop": (1680, 1050), "mobile": (1080, 1350)},
    "publication": {"desktop": (1600, 900), "mobile": (1080, 1350)},
    "social": {"desktop": (1200, 630), "mobile": (1080, 1350)},
}

MAX_TILT_DEG = 8.0       # no corregir inclinaciones mayores (probablemente intencionales)
MIN_TILT_DEG = 0.3       # por debajo no vale la pena rotar
MAX_KEYSTONE_DEG = 6.0   # limite de correccion de verticales convergentes
KEYSTONE_STRENGTH = 0.85 # se deja un poco de convergencia para que se vea natural
MAX_SPREAD_DEG = 1.5     # si las verticales no coinciden entre si, no se confia en la medicion


MAX_WORKING_SIDE = 3000  # el destino mas grande mide 1920 px: 3000 deja margen para enderezar y recortar


def load(path, max_side=None):
    img = ImageOps.exif_transpose(Image.open(path)).convert("RGB")
    if max_side and max(img.size) > max_side:
        img.thumbnail((max_side, max_side), Image.LANCZOS)  # menos memoria y tiempo
    return cv2.cvtColor(np.array(img), cv2.COLOR_RGB2BGR)


def white_balance(bgr, strength=0.8, dead_zone=2.5):
    """Balance por 'pixeles grises': estima la dominante solo en zonas casi neutras
    (muros, hormigon, cielo nublado), no en todo el cuadro, para no apagar un cielo
    azul ni enfriar una luz calida intencional. Si hay pocas zonas grises, no toca."""
    lab = cv2.cvtColor(bgr, cv2.COLOR_BGR2LAB).astype(np.float32)
    L, a, b = lab[..., 0], lab[..., 1] - 128, lab[..., 2] - 128
    usable = (L > 40) & (L < 235)
    ca, cb = float(np.median(a[usable])), float(np.median(b[usable]))
    for _ in range(3):  # refinar alrededor de la dominante estimada
        near = usable & (np.hypot(a - ca, b - cb) < 8)
        if near.mean() < 0.05:
            return bgr, {"cast_a": 0.0, "cast_b": 0.0, "note": "pocas zonas neutras: sin cambio"}
        ca, cb = float(a[near].mean()), float(b[near].mean())
    if math.hypot(ca, cb) < dead_zone:
        return bgr, {"cast_a": 0.0, "cast_b": 0.0, "note": "sin dominante apreciable"}
    shift_a, shift_b = np.clip([ca * strength, cb * strength], -12, 12)
    lab[..., 1] -= shift_a
    lab[..., 2] -= shift_b
    out = cv2.cvtColor(np.clip(lab, 0, 255).astype(np.uint8), cv2.COLOR_LAB2BGR)
    return out, {"cast_a": round(float(shift_a), 2), "cast_b": round(float(shift_b), 2)}


def exposure_contrast(bgr, clahe_mix=0.5):
    """Niveles automaticos (percentiles) + ecualizacion local CLAHE suavizada."""
    lab = cv2.cvtColor(bgr, cv2.COLOR_BGR2LAB)
    L = lab[..., 0].astype(np.float32)
    lo, hi = np.percentile(L, [0.5, 99.5])
    if hi - lo > 20:
        L = np.clip((L - lo) * 255.0 / (hi - lo), 0, 255)
    L8 = L.astype(np.uint8)
    clahe = cv2.createCLAHE(clipLimit=2.0, tileGridSize=(8, 8)).apply(L8)
    lab[..., 0] = cv2.addWeighted(L8, 1 - clahe_mix, clahe, clahe_mix, 0)
    return cv2.cvtColor(lab, cv2.COLOR_LAB2BGR), {"levels": [round(float(lo), 1), round(float(hi), 1)]}


def vertical_segments(bgr):
    """Segmentos casi verticales: (desviacion en grados, x normalizada -1..1, largo)."""
    h, w = bgr.shape[:2]
    gray = cv2.cvtColor(bgr, cv2.COLOR_BGR2GRAY)
    edges = cv2.Canny(cv2.GaussianBlur(gray, (3, 3), 0), 60, 160)
    lines = cv2.HoughLinesP(edges, 1, np.pi / 720, threshold=60,
                            minLineLength=int(h * 0.12), maxLineGap=int(h * 0.01))
    out = []
    if lines is None:
        return out
    for x1, y1, x2, y2 in lines.reshape(-1, 4).tolist():
        if y1 < y2:  # punto 1 = abajo (y mayor), punto 2 = arriba
            x1, y1, x2, y2 = x2, y2, x1, y1
        dy = y1 - y2
        if dy <= 0:
            continue
        dev = math.degrees(math.atan2(x2 - x1, dy))  # + = se inclina a la derecha al subir
        if abs(dev) > 12:
            continue
        xc = ((x1 + x2) / 2) / w * 2 - 1
        out.append((dev, xc, math.hypot(x2 - x1, dy)))
    return out


def fit_tilt_keystone(segs):
    """Ajuste ponderado dev = a + b*x  ->  a = inclinacion global, b = convergencia."""
    if len(segs) < 6:
        return None
    dev = np.array([s[0] for s in segs])
    x = np.array([s[1] for s in segs])
    wts = np.array([s[2] for s in segs])
    A = np.stack([np.ones_like(x), x], axis=1) * np.sqrt(wts)[:, None]
    a, b = np.linalg.lstsq(A, dev * np.sqrt(wts), rcond=None)[0]
    resid = dev - (a + b * x)
    spread = float(np.sqrt(np.average(resid ** 2, weights=wts)))
    return float(a), float(b), spread, len(segs)


def rotate_and_crop(bgr, angle_deg):
    h, w = bgr.shape[:2]
    M = cv2.getRotationMatrix2D((w / 2, h / 2), angle_deg, 1.0)
    rot = cv2.warpAffine(bgr, M, (w, h), flags=cv2.INTER_CUBIC, borderMode=cv2.BORDER_REFLECT)
    # mayor rectangulo sin bordes (formula del rectangulo inscrito)
    t = math.radians(abs(angle_deg))
    long_side, short_side = max(w, h), min(w, h)
    if short_side <= 2 * math.sin(t) * math.cos(t) * long_side:
        x = 0.5 * short_side
        cw, ch = (x / math.sin(t), x / math.cos(t)) if w >= h else (x / math.cos(t), x / math.sin(t))
    else:
        cos2 = math.cos(t) ** 2 - math.sin(t) ** 2
        cw = (w * math.cos(t) - h * math.sin(t)) / cos2
        ch = (h * math.cos(t) - w * math.sin(t)) / cos2
    cw, ch = int(cw), int(ch)
    x0, y0 = (w - cw) // 2, (h - ch) // 2
    return rot[y0:y0 + ch, x0:x0 + cw]


def straighten(bgr):
    info = {"tilt_deg": 0.0, "keystone_deg": 0.0, "lines": 0, "applied": []}
    fit = fit_tilt_keystone(vertical_segments(bgr))
    if not fit:
        info["note"] = "pocas lineas verticales: no se endereza"
        return bgr, info
    a, b, spread, n = fit
    info.update(lines=n, spread_deg=round(spread, 2))
    if spread > MAX_SPREAD_DEG:
        info["note"] = "lineas poco consistentes: no se endereza"
        return bgr, info
    if MIN_TILT_DEG <= abs(a) <= MAX_TILT_DEG:
        # dev<0 = la parte alta se va a la izquierda (giro antihorario) -> girar horario (angulo negativo)
        bgr = rotate_and_crop(bgr, a)
        info["tilt_deg"] = round(a, 2)
        info["applied"].append("rotacion")
        refit = fit_tilt_keystone(vertical_segments(bgr))
        if refit:
            b = refit[1]
    # b<0: a la izquierda se inclinan a la derecha y a la derecha a la izquierda -> convergen arriba
    if b < -0.4 and abs(b) <= MAX_KEYSTONE_DEG:
        h, w = bgr.shape[:2]
        d = h * math.tan(math.radians(abs(b) * KEYSTONE_STRENGTH))
        d = min(d, w * 0.15)
        src = np.float32([[d, 0], [w - d, 0], [0, h], [w, h]])
        dst = np.float32([[0, 0], [w, 0], [0, h], [w, h]])
        bgr = cv2.warpPerspective(bgr, cv2.getPerspectiveTransform(src, dst), (w, h),
                                  flags=cv2.INTER_CUBIC, borderMode=cv2.BORDER_REFLECT)
        info["keystone_deg"] = round(b, 2)
        info["applied"].append("verticales")
    return bgr, info


def smart_crop(bgr, ratio):
    """Recorte al ratio del destino buscando la zona con mas detalle, sesgada al centro."""
    h, w = bgr.shape[:2]
    if w / h > ratio:
        cw, ch = int(h * ratio), h
    else:
        cw, ch = w, int(w / ratio)
    gray = cv2.cvtColor(bgr, cv2.COLOR_BGR2GRAY)
    energy = cv2.GaussianBlur(np.abs(cv2.Laplacian(gray, cv2.CV_32F)), (0, 0), 9)
    best, best_xy = -1, (0, 0)
    steps = 24
    for i in range(steps + 1):
        x = (w - cw) * i // steps if w > cw else 0
        y = (h - ch) * i // steps if h > ch else 0
        score = energy[y:y + ch, x:x + cw].sum()
        off = abs((x + cw / 2) - w / 2) / w + abs((y + ch / 2) - h / 2) / h
        score *= 1 - 0.6 * off
        if score > best:
            best, best_xy = score, (x, y)
    x, y = best_xy
    return bgr[y:y + ch, x:x + cw]


def quality_checks(original):
    gray = cv2.cvtColor(original, cv2.COLOR_BGR2GRAY)
    h, w = gray.shape
    scale = 1000 / max(h, w)
    small = cv2.resize(gray, None, fx=scale, fy=scale, interpolation=cv2.INTER_AREA) if scale < 1 else gray
    return {
        "size": [w, h],
        "sharpness": round(float(cv2.Laplacian(small, cv2.CV_64F).var()), 1),
        "brightness": round(float(gray.mean()), 1),
    }


def build_preview(before, after, max_width=1280):
    """Imagen 'antes | despues' para revisar en Telegram (JPEG, ancho limitado)."""
    height = 640
    panels = []
    for im in (before, after):
        w = max(1, int(im.shape[1] * height / im.shape[0]))
        panels.append(cv2.resize(im, (w, height), interpolation=cv2.INTER_AREA))
    sep = np.full((height, 8, 3), 255, np.uint8)
    combo = np.hstack([panels[0], sep, panels[1]])
    if combo.shape[1] > max_width:
        combo = cv2.resize(combo, (max_width, int(height * max_width / combo.shape[1])),
                           interpolation=cv2.INTER_AREA)
    return combo


def process(path, target, out_dir, fix_color=False, enhance=True, name=None, preview=False):
    """Procesa una foto. enhance=False solo recorta/redimensiona (opcion 'sin correccion')."""
    out_dir = Path(out_dir)
    out_dir.mkdir(parents=True, exist_ok=True)
    stem = name or f"{Path(path).stem}-{target}"
    original = load(path, MAX_WORKING_SIDE)
    report = {"file": str(path), "target": target, "checks": quality_checks(original), "warnings": [],
              "mode": "mejorada" if enhance else "sin correccion"}
    c = report["checks"]
    if c["sharpness"] < 60:
        report["warnings"].append("posible foto movida o desenfocada")
    if c["brightness"] < 60:
        report["warnings"].append("foto muy oscura")
    if c["brightness"] > 200:
        report["warnings"].append("foto muy clara / sobreexpuesta")

    img = original
    if enhance and fix_color:  # opcional: el revisor lo activa con un boton
        img, report["white_balance"] = white_balance(img)
    else:
        report["white_balance"] = {"note": "no aplicado (opcional)"}
    if enhance:
        img, report["exposure"] = exposure_contrast(img)
        img, report["straighten"] = straighten(img)

    outputs = {}
    desktop = None
    for label, (tw, th) in TARGETS[target].items():
        crop = smart_crop(img, tw / th)
        ch, cw = crop.shape[:2]
        if cw < tw:
            report["warnings"].append(
                f"{label}: resolucion insuficiente ({cw}x{ch} < {tw}x{th}); se publica sin ampliar")
            tw, th = cw, ch
        final = cv2.resize(crop, (tw, th), interpolation=cv2.INTER_AREA)
        if enhance:
            blur = cv2.GaussianBlur(final, (0, 0), 1.0)
            final = cv2.addWeighted(final, 1.35, blur, -0.35, 0)  # nitidez suave (unsharp)
        file_name = f"{stem}-{label}.webp"
        Image.fromarray(cv2.cvtColor(final, cv2.COLOR_BGR2RGB)).save(out_dir / file_name, "WEBP", quality=82, method=6)
        outputs[label] = {"file": file_name, "size": [tw, th]}
        if desktop is None:
            desktop = final
    report["outputs"] = outputs
    if preview:
        preview_name = f"{stem}-preview.jpg"
        cv2.imwrite(str(out_dir / preview_name), build_preview(original, desktop), [cv2.IMWRITE_JPEG_QUALITY, 85])
        report["preview"] = preview_name
    return report, img


def main(argv=None):
    parser = argparse.ArgumentParser(description="Mejora fotografica para la web (sin IA generativa).")
    parser.add_argument("source", help="imagen de entrada (jpg, png, webp...)")
    parser.add_argument("--target", choices=sorted(TARGETS), default="project",
                        help="destino en la web: define tamanos y proporciones")
    parser.add_argument("--out", default="out", help="carpeta de salida para los WebP")
    parser.add_argument("--name", help="prefijo de los archivos de salida (por defecto: <foto>-<destino>)")
    parser.add_argument("--fix-color", action="store_true",
                        help="aplica correccion de color (desactivada por defecto: ver README)")
    parser.add_argument("--no-enhance", action="store_true",
                        help="sin correcciones: solo recorte por destino y WebP")
    parser.add_argument("--preview", action="store_true",
                        help="genera <nombre>-preview.jpg con 'antes | despues'")
    args = parser.parse_args(argv)
    report, _ = process(args.source, args.target, args.out, fix_color=args.fix_color,
                        enhance=not args.no_enhance, name=args.name, preview=args.preview)
    print(json.dumps(report, ensure_ascii=False))


if __name__ == "__main__":
    main()
