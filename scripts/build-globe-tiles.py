#!/usr/bin/env python3
"""Build the locally hosted base map for the geography globe.

  python3 scripts/build-globe-tiles.py fetch SOURCES   # EOX and terrain tiles (resumable)
  python3 scripts/build-globe-tiles.py build SOURCES   # writes physical-globe/tiles/

Every map is resampled to the same Web Mercator grid as the live tiles used
for close-ups, so one tile index addresses photo, terrain and heights.

tiles/N-X-Y.webp holds four 256 px map tiles (level N+1) in one request:
  row 0     Sentinel-2 photo
  row 528   terrain and seafloor atlas (earth-relief.webp / detail/)
  row 1056  hill shade, neutral at 128
  row 1584  signed square root of height, half size
  row 1856  lakes, half size
The 16 rows between them repeat the nearest edge, because WebP smooths colours
across neighbouring blocks. tiles.js reads the same rows.
tiles/bed/ continues the terrain atlas one level further, with lakes in row 528. caps.webp covers the
poles, which Web Mercator does not reach. lights.webp has the city lights for
the night side. Sources are listed in sources.txt.
"""
import concurrent.futures as futures
import math
import os
import sys
import time
import urllib.request

import numpy as np
from PIL import Image

Image.MAX_IMAGE_PIXELS = None
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'assets/geography/physical-globe')
OUT = os.path.join(ROOT, 'tiles')
EOX = 'https://tiles.maps.eox.at/wmts/1.0.0/s2cloudless-2024'
DEM = 'https://elevation-tiles-prod.s3.amazonaws.com/terrarium'
NIGHT = 'https://assets.science.nasa.gov/content/dam/science/esd/eo/images/imagerecords/144000/144898/BlackMarble_2016_3km.jpg'
Z, FULL = 6, 256 * 2 ** 6          # source grid
LEVELS = 5                         # local blocks N = 0..4, 8192 px around the equator
CAP = 78.75                        # polar images reach this latitude


def jobs(folder):
    n = 2 ** Z
    for y in range(n):
        for x in range(n):
            yield f'{EOX}_3857/default/g/{Z}/{y}/{x}.jpg', f'{folder}/eox/{Z}-{x}-{y}'
            yield f'{DEM}/{Z}/{x}/{y}.png', f'{folder}/dem/{Z}-{x}-{y}'
    for y in (0, 15):
        for x in range(32):
            yield f'{EOX}/default/WGS84/4/{y}/{x}.jpg', f'{folder}/pole/4-{x}-{y}'
    yield NIGHT, f'{folder}/night/BlackMarble_2016_3km.jpg'


def fetch(folder):
    for name in ('eox', 'dem', 'pole', 'night'):
        os.makedirs(f'{folder}/{name}', exist_ok=True)

    def get(job):
        url, path = job
        if os.path.exists(path):
            return
        for attempt in range(4):
            try:
                request = urllib.request.Request(url, headers={'User-Agent': 'globe-tiles/1.0'})
                with urllib.request.urlopen(request, timeout=20) as response:
                    data = response.read()
                with open(path + '.part', 'wb') as file:
                    file.write(data)
                os.replace(path + '.part', path)
                return
            except OSError:
                if attempt == 3:
                    raise
                time.sleep(1 + attempt)
    with futures.ThreadPoolExecutor(8) as pool:
        list(pool.map(get, jobs(folder)))


def mosaic(folder, kind):
    n = 2 ** Z
    out = np.empty((FULL, FULL, 3), np.uint8)

    def read(i):
        y, x = divmod(i, n)
        with Image.open(f'{folder}/{kind}/{Z}-{x}-{y}') as tile:
            out[y * 256:y * 256 + 256, x * 256:x * 256 + 256] = np.asarray(tile.convert('RGB'))
    with futures.ThreadPoolExecutor(4) as pool:
        list(pool.map(read, range(n * n)))
    return out


def half(a):
    """Average 2 x 2 pixels."""
    a = a.astype(np.float32)
    a = a[::2] + a[1::2]
    return (a[:, ::2] + a[:, 1::2]) / 4


def mercator_rows(height, size):
    """Source row boundaries for each output row of a north-up equirectangular map."""
    y = np.arange(size + 1) / size
    lat = np.arctan(np.sinh(math.pi * (1 - 2 * y)))
    return (0.5 - lat / math.pi) * height


def reproject(image, size):
    """Separable resampling: longitude is linear, latitude is integrated per row."""
    source = np.asarray(image.resize((size, image.height), Image.LANCZOS), np.float32)
    height = source.shape[0]
    edge = mercator_rows(height, size)
    out = np.empty((size, size) + source.shape[2:], np.uint8)
    for y in range(size):
        a, b = edge[y], edge[y + 1]
        if b - a < 1:              # enlarge smoothly towards the poles
            centre = (a + b) / 2
            a, b = centre - .5, centre + .5
        first, last = max(0, math.floor(a)), min(height, math.ceil(b))
        rows = np.arange(first, last)
        weight = np.clip(np.minimum(rows + 1, b) - np.maximum(rows, a), 0, 1).astype(np.float32)
        weight /= weight.sum()
        out[y] = np.tensordot(weight, source[first:last], (0, 0)) + .5
    return out


def terrain_atlas():
    """Reassemble the 21 600 px detail atlas from its padded tiles."""
    out = np.empty((10800, 21600, 3), np.uint8)
    for y in range(12):
        for x in range(24):
            with Image.open(f'{ROOT}/detail/{x}-{y}.webp') as tile:
                out[y * 900:y * 900 + 900, x * 900:x * 900 + 900] = np.asarray(tile.convert('RGB'))[2:902, 2:902]
    # The atlas has a step at the date line. Share the difference between both sides.
    reach = 90
    step = out[:, :4].mean(1, dtype=np.float32) - out[:, -4:].mean(1, dtype=np.float32)
    row = np.arange(-24, 25)
    blur = np.exp(-(row / 10) ** 2)
    step = np.stack([np.convolve(np.pad(c, 24, 'edge'), blur / blur.sum(), 'valid') for c in step.T], 1)
    ramp = (.5 * (1 - np.arange(reach) / reach) ** 2)[None, :, None]
    for side, sign in ((np.s_[:, :reach], -1), (np.s_[:, :-reach - 1:-1], 1)):
        out[side] = np.clip(out[side] + sign * ramp * step[:, None] + .5, 0, 255)
    return Image.fromarray(out)


def shade(field):
    """The relief formula of height-worker.js, for a whole world level."""
    size = field.shape[0]
    y = (np.arange(size) + .5) / size - .5
    metres = (40075017 / size / np.cosh(y * 2 * math.pi)).astype(np.float32)[:, None]
    gain = np.clip(metres ** .33, 1.7, 38) / (2 * metres)
    up, down = np.vstack([field[:1], field[:-1]]), np.vstack([field[1:], field[-1:]])
    left, right = np.roll(field, 1, 1), np.roll(field, -1, 1)
    dx = gain * (.8 * (right - left) + .1 * (np.roll(up, -1, 1) - np.roll(up, 1, 1) + np.roll(down, -1, 1) - np.roll(down, 1, 1)))
    dy = gain * (.8 * (down - up) + .1 * (np.roll(down, 1, 1) - np.roll(up, 1, 1) + np.roll(down, -1, 1) - np.roll(up, -1, 1)))
    light = 122 * ((.83 * dx + .67 * dy + .27) / np.sqrt(1 + dx * dx + dy * dy) - .27)
    lat = np.degrees(np.arctan(np.sinh(-y * 2 * math.pi)))
    fade = np.clip((85.05 - np.abs(lat)) / 2.05, 0, 1).astype(np.float32)[:, None]
    return np.clip(128.5 + light * fade, 0, 255).astype(np.uint8)


def coded(field):
    """128 is sea level. Square root keeps the shallow coast and lowlands."""
    scale = np.where(field > 0, field / 5000, -field / 6000)
    return np.clip(128.5 + 127 * np.sign(field) * np.sqrt(np.minimum(1, scale)), 0, 255).astype(np.uint8)


def stack(planes):
    """Join planes of different kinds with neutral space between them."""
    rows = []
    for i, plane in enumerate(planes):
        if plane.ndim == 2:
            plane = np.repeat(plane[..., None], 3, 2)
        if plane.shape[1] < 512:
            plane = np.concatenate([plane, np.repeat(plane[:, -1:], 512 - plane.shape[1], 1)], 1)
        rows += ([np.repeat(plane[:1], 8, 0)] if i else []) + [plane, np.repeat(plane[-1:], 8, 0)]
    return np.concatenate(rows).astype(np.uint8)


def save(path, block, quality):
    Image.fromarray(block).save(path, 'WEBP', quality=quality, method=6)
    return os.path.getsize(path)


def polar(folder):
    size, sheet = 256, np.zeros((512, 512, 3), np.uint8)
    atlas = np.asarray(Image.open(f'{ROOT}/earth-relief.webp').convert('RGB'))
    p = (np.arange(size) + .5) / size * 2 - 1
    x, y = np.meshgrid(p, p)
    distance = np.minimum(np.hypot(x, y), 1.41) * (90 - CAP)
    lon = (np.degrees(np.arctan2(x, y)) + 180) / 360
    for south in (0, 1):
        photo = np.empty((256, 8192, 3), np.uint8)
        for i in range(32):
            with Image.open(f'{folder}/pole/4-{i}-{15 * south}') as tile:
                photo[:, i * 256:i * 256 + 256] = np.asarray(tile.convert('RGB'))
        for row, (image, span) in enumerate(((photo, 11.25), (atlas, 180))):
            height, width = image.shape[:2]
            line = distance / span * height
            line = height - line if south else line
            line = np.clip(line - .5, 0, height - 1.001)
            col = lon * width - .5
            i, j = np.floor(line).astype(int), np.floor(col).astype(int)
            fy, fx = (line - i)[..., None], (col - j)[..., None]
            at = lambda a, b: image[a, b % width].astype(np.float32)
            value = (at(i, j) * (1 - fx) + at(i, j + 1) * fx) * (1 - fy) + (at(i + 1, j) * (1 - fx) + at(i + 1, j + 1) * fx) * fy
            sheet[row * 256:row * 256 + 256, south * 256:south * 256 + 256] = value + .5
    return save(f'{OUT}/caps.webp', sheet, 88)


def lights(folder):
    """Keep the lamps, not the moonlit land, clouds and ice behind them."""
    image = Image.open(f'{folder}/night/BlackMarble_2016_3km.jpg').convert('RGB').resize((6144, 3072), Image.BOX)
    red, green, blue = np.moveaxis(np.asarray(image, np.float32), 2, 0)
    warm = np.clip((red - .72 * blue - 12) / 120, 0, 1) ** .62
    lat = 90 - (np.arange(3072) + .5) / 3072 * 180
    warm *= (np.clip((76 - lat) / 4, 0, 1) * np.clip((lat + 58) / 3, 0, 1))[:, None]
    return save(f'{OUT}/lights.webp', np.repeat((255 * warm + .5).astype(np.uint8)[..., None], 3, 2), 60)


def build(folder):
    os.makedirs(f'{OUT}/bed', exist_ok=True)
    start = time.time()

    def note(*text):
        print(f'{time.time() - start:5.0f} s', *text, flush=True)
    size = 512 * 2 ** (LEVELS - 1)
    photo = half(mosaic(folder, 'eox'))
    note('photo')
    raw = mosaic(folder, 'dem').astype(np.float32)
    height = raw[..., 0] * 256 + raw[..., 1] + raw[..., 2] / 256 - 32768
    del raw
    height[(height < -12000) | (height > 9000)] = 0
    height = half(height)
    note('heights')
    atlas = terrain_atlas()
    bed = reproject(atlas, 2 * size)
    del atlas
    note('terrain')
    lakes = reproject(Image.open(f'{ROOT}/lake-coverage.png').convert('L'), size).astype(np.float32)
    with futures.ProcessPoolExecutor(4) as pool:
        work = [pool.submit(save, f'{OUT}/bed/{LEVELS}-{x}-{y}.webp',
                            stack([bed[y * 512:y * 512 + 512, x * 512:x * 512 + 512],
                                   lakes[y * 256:y * 256 + 256, x * 256:x * 256 + 256]]), 72)
                for y in range(2 ** LEVELS) for x in range(2 ** LEVELS)]
        note('terrain close-up', round(sum(w.result() for w in work) / 1e6, 1), 'MB')
        bed = half(bed)
        for n in range(LEVELS - 1, -1, -1):
            size = 512 * 2 ** n
            relief, levels = shade(height), coded(half(height))
            water = half(lakes)
            work = []
            for y in range(2 ** n):
                for x in range(2 ** n):
                    box = np.s_[y * 512:y * 512 + 512, x * 512:x * 512 + 512]
                    small = np.s_[y * 256:y * 256 + 256, x * 256:x * 256 + 256]
                    block = stack([photo[box] + .5, bed[box] + .5, relief[box], levels[small], water[small] + .5])
                    work.append(pool.submit(save, f'{OUT}/{n}-{x}-{y}.webp', block, 80))
            note('level', n, round(sum(w.result() for w in work) / 1e6, 2), 'MB')
            if n:
                photo, bed, height, lakes = half(photo), half(bed), half(height), water
    note('poles', polar(folder))
    note('city lights', lights(folder))


if __name__ == '__main__':
    {'fetch': fetch, 'build': build}[sys.argv[1]](sys.argv[2])
