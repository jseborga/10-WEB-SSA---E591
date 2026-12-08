"""Prueba: degrada una foto a proposito (inclinada, verticales convergentes, oscura,
dominante calida) y comprueba cuanto recupera enhance.py. Genera una comparativa."""
import json
import math
import sys
from pathlib import Path

import cv2
import numpy as np

sys.path.insert(0, str(Path(__file__).parent))
import enhance  # noqa: E402

src, out_dir = sys.argv[1], Path(sys.argv[2])
out_dir.mkdir(parents=True, exist_ok=True)
img = enhance.load(src)
h, w = img.shape[:2]

# 1) verticales convergentes (como al fotografiar un edificio desde abajo)
d = h * math.tan(math.radians(4))
src_q = np.float32([[0, 0], [w, 0], [0, h], [w, h]])
dst_q = np.float32([[d, 0], [w - d, 0], [0, h], [w, h]])
bad = cv2.warpPerspective(img, cv2.getPerspectiveTransform(src_q, dst_q), (w, h), borderMode=cv2.BORDER_REFLECT)
# 2) camara inclinada 2.5 grados
bad = enhance.rotate_and_crop(bad, 2.5)
# 3) subexpuesta, poco contraste y dominante calida
bad = cv2.convertScaleAbs(bad, alpha=0.62, beta=18)
bad = np.clip(bad.astype(np.int16) + np.array([-14, 0, 16]), 0, 255).astype(np.uint8)
bad_path = out_dir / "degradada.jpg"
cv2.imwrite(str(bad_path), bad, [cv2.IMWRITE_JPEG_QUALITY, 92])

report, fixed = enhance.process(bad_path, "project", out_dir)
_, fixed_color = enhance.process(bad_path, "project", out_dir / "color", fix_color=True)
print(json.dumps(report, ensure_ascii=False, indent=2))


def panel(im, title):
    im = cv2.resize(im, (640, int(640 * im.shape[0] / im.shape[1])))
    bar = np.full((40, im.shape[1], 3), 255, np.uint8)
    cv2.putText(bar, title, (10, 28), cv2.FONT_HERSHEY_SIMPLEX, 0.75, (30, 30, 30), 2, cv2.LINE_AA)
    return np.vstack([bar, im])


cols = [panel(img, "1. Original"), panel(bad, "2. Degradada a proposito"), panel(fixed, "3. Automatica (sin color)"), panel(fixed_color, "4. + boton Corregir color")]
hmax = max(c.shape[0] for c in cols)
cols = [np.vstack([c, np.full((hmax - c.shape[0], c.shape[1], 3), 255, np.uint8)]) for c in cols]
sep = np.full((hmax, 12, 3), 255, np.uint8)
cv2.imwrite(str(out_dir / "comparativa.jpg"), np.hstack([cols[0], sep, cols[1], sep, cols[2], sep, cols[3]]),
            [cv2.IMWRITE_JPEG_QUALITY, 88])
