"""Bylys til nattsiden av kloden. Kilde: NASA Black Marble 2016 (fritt tilgjengelig).

python3 natt.py BlackMarble_2016_3km.jpg ut/natt.webp
https://assets.science.nasa.gov/content/dam/science/esd/eo/images/imagerecords/144000/144898/BlackMarble_2016_3km.jpg
"""
import sys
import numpy as np
from PIL import Image

Image.MAX_IMAGE_PIXELS = None
a = np.asarray(Image.open(sys.argv[1]).convert('RGB').resize((4096, 2048), Image.LANCZOS)).astype(np.float32) / 255
# Bakgrunnen er blåsvart. Lysene er gule og hvite, så rødt minus litt blått skiller dem ut.
lys = np.clip((a[..., 0] - .55 * a[..., 2] - .035) * 2.1, 0, 1) ** .8
Image.fromarray((lys * 255).astype(np.uint8)).convert('L').save(sys.argv[2], quality=72, method=6)
