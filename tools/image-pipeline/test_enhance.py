"""Pruebas del pipeline de imagen.

Ejecutar desde esta carpeta:  python -m unittest -v
Usa una foto del propio repo y la degrada a proposito con valores conocidos para
medir cuanto recupera el pipeline (no son pruebas "a ojo").
"""
import math
import tempfile
import unittest
from pathlib import Path

import cv2
import numpy as np

import enhance

REPO = Path(__file__).resolve().parents[2]
SAMPLE = REPO / "public" / "images" / "projects" / "commercial1.png"
STRAIGHT_SAMPLES = sorted((REPO / "public" / "images").glob("*/*.*")) + [REPO / "public" / "images" / "hero-bg.png"]


def degrade(img, tilt_deg=2.5, keystone_deg=4.0):
    h, w = img.shape[:2]
    d = h * math.tan(math.radians(keystone_deg))
    src = np.float32([[0, 0], [w, 0], [0, h], [w, h]])
    dst = np.float32([[d, 0], [w - d, 0], [0, h], [w, h]])
    out = cv2.warpPerspective(img, cv2.getPerspectiveTransform(src, dst), (w, h), borderMode=cv2.BORDER_REFLECT)
    out = enhance.rotate_and_crop(out, tilt_deg)
    return cv2.convertScaleAbs(out, alpha=0.62, beta=18)


class StraightenTest(unittest.TestCase):
    def test_detects_and_corrects_tilt_and_keystone(self):
        bad = degrade(enhance.load(SAMPLE))
        bad, _ = enhance.exposure_contrast(bad)
        before = enhance.fit_tilt_keystone(enhance.vertical_segments(bad))
        self.assertAlmostEqual(abs(before[0]), 2.5, delta=0.5)   # inclinacion detectada
        self.assertAlmostEqual(abs(before[1]), 4.0, delta=1.0)   # convergencia detectada

        fixed, info = enhance.straighten(bad)
        self.assertEqual(info["applied"], ["rotacion", "verticales"])
        after = enhance.fit_tilt_keystone(enhance.vertical_segments(fixed))
        self.assertLess(abs(after[0]), 0.5, "inclinacion residual")
        self.assertLess(abs(after[1]), 1.0, "convergencia residual")

    def test_does_not_touch_straight_photos(self):
        for path in STRAIGHT_SAMPLES:
            if path.suffix.lower() == ".svg":
                continue
            with self.subTest(path=path.name):
                _, info = enhance.straighten(enhance.load(path))
                self.assertEqual(info["applied"], [])


class ProcessTest(unittest.TestCase):
    def test_outputs_respect_target_ratio_and_color_is_opt_in(self):
        with tempfile.TemporaryDirectory() as tmp:
            report, _ = enhance.process(SAMPLE, "project", tmp)
            self.assertEqual(report["white_balance"], {"note": "no aplicado (opcional)"})
            for label, (tw, th) in enhance.TARGETS["project"].items():
                out = report["outputs"][label]
                w, h = out["size"]
                self.assertTrue((Path(tmp) / out["file"]).exists())
                self.assertLessEqual(w, tw)  # nunca se amplia por encima del destino
                self.assertAlmostEqual(w / h, tw / th, delta=0.02)
            # la muestra del repo (1344x768) no alcanza 1680x1050: debe avisar
            self.assertTrue(any("resolucion insuficiente" in w for w in report["warnings"]))

    def test_cli_options_used_by_the_bot(self):
        """El bot llama: --name <id> --preview y, segun boton, --fix-color o --no-enhance."""
        import contextlib
        import io
        import json

        with tempfile.TemporaryDirectory() as tmp:
            buf = io.StringIO()
            with contextlib.redirect_stdout(buf):
                enhance.main([str(SAMPLE), "--target", "hero", "--out", tmp, "--name", "abc123", "--preview"])
            report = json.loads(buf.getvalue())
            self.assertEqual(report["outputs"]["desktop"]["file"], "abc123-desktop.webp")
            self.assertEqual(report["outputs"]["mobile"]["file"], "abc123-mobile.webp")
            self.assertEqual(report["preview"], "abc123-preview.jpg")
            preview = cv2.imread(str(Path(tmp) / "abc123-preview.jpg"))
            self.assertIsNotNone(preview)
            self.assertLessEqual(preview.shape[1], 1280)

            raw, _ = enhance.process(SAMPLE, "project", tmp, enhance=False, name="raw")
            self.assertEqual(raw["mode"], "sin correccion")
            self.assertNotIn("straighten", raw)

    def test_flags_dark_photo(self):
        with tempfile.TemporaryDirectory() as tmp:
            dark = (enhance.load(SAMPLE) * 0.2).astype(np.uint8)
            path = Path(tmp) / "dark.jpg"
            cv2.imwrite(str(path), dark)
            report, _ = enhance.process(path, "project", tmp)
            self.assertIn("foto muy oscura", report["warnings"])


if __name__ == "__main__":
    unittest.main()
