# Pipeline de imagen para la web (prototipo)

Mejora fotográfica **determinística** para publicar fotos de obra en la web:
endereza, ajusta luz y contraste, recorta según el destino y exporta WebP.
**No usa IA generativa**: no añade, quita ni inventa elementos de la obra.

![Comparativa](docs/comparativa.jpg)

*Prueba con una foto del repo degradada a propósito (inclinada 2,5°, verticales
convergentes ~4°, subexpuesta y con dominante cálida). Columna 3: corrección
automática. Columna 4: además, corrección de color (opcional).*

## Qué hace

| Paso | Detalle | Por defecto |
|---|---|---|
| Orientación EXIF | Gira según los datos de la cámara | Sí |
| Luz y contraste | Niveles automáticos (percentiles 0,5–99,5 %) + CLAHE al 50 % | Sí |
| Enderezar | Detecta líneas casi verticales (Canny + Hough) y ajusta `desviación = a + b·x`: `a` = inclinación, `b` = convergencia | Sí |
| Corregir verticales convergentes | Homografía que deja el 15 % de la convergencia (aspecto natural) | Sí |
| Recorte por destino | Proporción del destino, buscando la zona con más detalle con sesgo al centro | Sí |
| Nitidez + WebP | Máscara de enfoque suave, WebP calidad 82 | Sí |
| Corrección de color | Balance por "píxeles grises" | **No** (`--fix-color`) |
| Controles de calidad | Avisos de foto movida, oscura, sobreexpuesta o sin resolución suficiente | Sí |

Destinos (mismos tamaños que `src/lib/image-variants.ts`):

| `--target` | Escritorio | Móvil |
|---|---|---|
| `hero` | 1920×1280 | 1080×1440 |
| `project` | 1680×1050 | 1080×1350 |
| `publication` | 1600×900 | 1080×1350 |
| `social` | 1200×630 | 1080×1350 |

Nunca se amplía una imagen por encima de su resolución: si no alcanza, se
publica más pequeña y el informe lo avisa.

## Uso

```bash
pip install -r requirements.txt
python enhance.py foto.jpg --target project --out salida/
python enhance.py foto.jpg --target hero --out salida/ --fix-color
```

Imprime un informe JSON (qué se corrigió y avisos) y deja los WebP en `--out`.

## Pruebas

```bash
python -m unittest -v
python demo.py ../../public/images/projects/commercial1.png salida-demo/
```

Resultados medidos al crear el prototipo:

- **Degradación conocida** (inclinación de −5° a 6° × convergencia de 0, 2 y 5°, 18 combinaciones):
  18/18 corregidas, residuo máximo **0,4°**.
- **Fotos ya rectas** (las 10 de `public/images`): ninguna se modifica.

## Rendimiento medido

Foto de 12 MP (4032×3024) dentro de la imagen Docker (Alpine, OpenCV 4.12):
**~3,7–4,2 s y ~305 MB de RAM por foto**. Las fotos se reducen primero a 3000 px
de lado mayor; el destino más grande mide 1920 px. El bot procesa como máximo
2 fotos a la vez: ajústalo con `IMAGE_PIPELINE_CONCURRENCY` (usa `1` en
servidores con 1–2 GB de RAM).

## Límites conocidos

- **La corrección de color está desactivada a propósito.** En las pruebas, la
  dominante simulada (b ≈ 5,5 en LAB) fue menor que la de interiores cálidos
  que estaban bien (b ≈ 7–8): ningún umbral distingue "dominante a corregir" de
  "luz intencional". Debe decidirlo una persona.
- **Umbrales calibrados con pocas fotos.** `MAX_SPREAD_DEG = 1,5°` separa las
  fotos degradadas (dispersión ≤ 1,01°) de un falso positivo real (`house1.png`,
  2,25°). Con fotos de obra reales habrá que revisarlo.
- **Sin líneas verticales claras** (paisajes, terrenos, detalles) no se endereza.
- **Solo corrige convergencia hacia arriba** (cámara apuntando hacia arriba), el caso habitual.
- **Enderezar recorta los bordes.** Conviene fotografiar con margen.
- **Fotos enviadas por Telegram como "Foto"** llegan comprimidas. Mejor enviarlas como "Archivo".
- Las imágenes de `public/images/projects/*.png` son en realidad JPEG de 1344×768,
  por debajo del tamaño que piden los destinos `hero` y `project`.
