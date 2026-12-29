"""Bake the map, climate and cloud layers used by prototyper/global-sirkulasjon.

  python3 scripts/build-global-circulation-3d-data.py CACHE STEP...
  steps: climate radiation wind clouds relief zones earth andes

Needs numpy, Pillow, numcodecs, pyshp and imageio-ffmpeg. Everything is downloaded to CACHE
once. Sources, licences and the encoding of every file: docs/global-circulation-3d.md
"""
import datetime as dt, io, json, os, subprocess, sys, time, urllib.request, zipfile
from concurrent.futures import ThreadPoolExecutor
import numpy as np
from numcodecs import Blosc
from PIL import Image, ImageDraw, ImageFilter
Image.MAX_IMAGE_PIXELS = None

OUT = os.path.join(os.path.dirname(__file__), '..', 'prototyper', 'global-sirkulasjon', 'data')
CACHE = os.path.abspath(sys.argv[1]); os.makedirs(CACHE, exist_ok=True)
CLIMATE = 'https://storage.googleapis.com/weatherbench2/datasets/era5-hourly-climatology/1990-2019_6h_'
HOURLY = 'https://storage.googleapis.com/gcp-public-data-arco-era5/ar/full_37-1h-0p25deg-chunk-1.zarr-v3/'
NASA = 'https://assets.science.nasa.gov/content/dam/science/esd/eo/images/bmng/'
MONTH = np.repeat(np.arange(12), [31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31])

def fetch(url, tries=5):
    for i in range(tries):
        try: return urllib.request.urlopen(url, timeout=120).read()
        except Exception:
            if i == tries - 1: raise
            time.sleep(1 + i)
def cached(name, url):
    path = os.path.join(CACHE, name)
    if not os.path.exists(path):
        data = fetch(url); open(path + '.part', 'wb').write(data); os.rename(path + '.part', path)
    return path
def save(name, image, **options):
    path = os.path.join(OUT, name); image.save(path, **options); print(f'{name:22} {image.size} {os.path.getsize(path) / 1000:.0f} kB')
lossless = dict(lossless=True, quality=100, method=6, exact=True)
def byte(a): return np.clip(np.rint(a), 0, 255).astype('u1')
def shrink(a, w, h): return np.asarray(Image.fromarray(a.astype('f4')).resize((w, h), Image.BOX))

# --- ERA5 ---------------------------------------------------------------------------------
def monthly(var, hours, workers=5):
    """Mean of each month at 0.25 degrees; rows from 90 N to 90 S, columns from 180 W."""
    path = os.path.join(CACHE, var + '.npy')
    if os.path.exists(path): return np.load(path)
    total, weight = np.zeros((12, 721, 1440)), np.zeros(12)
    def job(key):
        h, k = key; x = np.frombuffer(Blosc().decode(fetch(f'{CLIMATE}1440x721.zarr/{var}/{h}.{k}.0.0')), '<f4').reshape(3, 3, 721, 1440)
        x = x[:1] if h else x; return k, len(x), x.sum(0)
    with ThreadPoolExecutor(workers) as pool:
        for k, n, x in pool.map(job, [(h, k) for h in range(hours) for k in range(122)]):
            for j in range(3): total[MONTH[3 * k + j]] += x[j]; weight[MONTH[3 * k + j]] += n
    out = np.roll(total / weight[:, None, None], 720, 2).astype('f4'); np.save(path, out); return out
def hourly(var, when, level=None):
    k = int((when - dt.datetime(1900, 1, 1)).total_seconds() // 3600)
    raw = Blosc().decode(fetch(f'{HOURLY}{var}/{k}.0.0' + ('.0' if level is not None else '')))
    x = np.frombuffer(raw, '<f4').reshape(-1, 721, 1440)[level or 0]
    return np.roll(x, 720, 1)
def grid(a, w, h):
    """Move 721 grid-point rows to pixel centres, then average down."""
    return shrink((a[:-1] + a[1:]) / 2, w, h)
def atlas(maps, cols=3):
    rows = -(-len(maps) // cols); return np.concatenate([np.concatenate(maps[r * cols:(r + 1) * cols], 1) for r in range(rows)], 0)

def climate():
    t = monthly('2m_temperature', 2) - 273.15; p = np.maximum(0, monthly('total_precipitation_24hr', 1)) * 1000
    W, H = 480, 240; days = np.bincount(MONTH) - np.array([0, .75] + [0] * 10)
    T = [byte((grid(t[m], W, H) + 75) * 2) for m in range(12)]               # half degrees from -75
    P = [byte(np.sqrt(grid(p[m], W, H) * days[m]) * 8) for m in range(12)]   # mm per month = (v / 8) ** 2
    save('temperature.webp', Image.fromarray(atlas(T)), **lossless); save('rain.webp', Image.fromarray(atlas(P)), **lossless)
    year = grid(sum(p[m] * days[m] for m in range(12)), 1440, 720); print('global mean', round(float((year.mean(1) * np.cos(np.radians(np.linspace(89.875, -89.875, 720)))).sum() / np.cos(np.radians(np.linspace(89.875, -89.875, 720))).sum())), 'mm')
    save('rain-year.webp', Image.fromarray(byte(np.sqrt(year) * 4)), quality=90, method=6)       # mm per year = (v / 4) ** 2

def radiation():
    """Absorbed sunlight and net radiation at the top of the atmosphere, 2010-2018: 730 hours spread over season and time of day."""
    path = os.path.join(CACHE, 'radiation.npy')
    if not os.path.exists(path):
        # Five years, 73 five-day steps; the hour advances so each season meets every time of day.
        times = [dt.datetime(2010 + y, 1, 1) + dt.timedelta(days=5 * k, hours=(k * 5 + y * 7 + j * 12) % 24) for k in range(73) for y in range(0, 10, 2) for j in range(2)]
        def job(t): return hourly('top_net_solar_radiation', t) / 3600, hourly('top_net_thermal_radiation', t) / 3600
        s = np.zeros((2, 721, 1440))
        with ThreadPoolExecutor(10) as pool:
            for a, b in pool.map(job, times): s[0] += a; s[1] += a + b
        np.save(path, s / len(times))
    s = np.load(path); W, H = 360, 180; lat = np.cos(np.radians(np.linspace(89.5, -89.5, H))); a, n = [grid(x, W, H) for x in s]
    print('means W/m2', [(x.mean(1) * lat).sum() / lat.sum() for x in (a, n)], 'zonal net', [round(float(v)) for v in n.mean(1)[::15]])
    a, n = [np.asarray(Image.fromarray(shrink(x, 90, 45)).resize((W, H), Image.BICUBIC)) for x in (a, n)]      # 240 hours leave some weather noise; smooth it
    save('radiation.webp', Image.fromarray(np.dstack([byte(a / 400 * 255), byte(n + 128), byte(a * 0)])), **lossless)

def wind():
    u, v = monthly('10m_u_component_of_wind', 1), monthly('10m_v_component_of_wind', 1); W, H = 180, 90
    s = [np.dstack([byte(grid(x[m], W, H) * 8 + 128) for x in (u, v)] + [np.zeros((H, W), 'u1')]) for m in range(12)]   # m/s = (v - 128) / 8
    save('wind.webp', Image.fromarray(atlas(s)), **lossless)
    levels = json.loads(fetch(HOURLY + '.zmetadata'))['metadata']['level/.zarray']; lev = np.frombuffer(Blosc().decode(fetch(HOURLY + 'level/0')) if levels['compressor'] else fetch(HOURLY + 'level/0'), levels['dtype'])
    k = int(np.where(lev == 250)[0][0]); when = dt.datetime(2019, 4, 15, 12)
    j = [grid(hourly(c + '_component_of_wind', when, k), 360, 180) for c in 'uv']; print('jet max', max(np.hypot(*j).ravel()))
    save('jet.webp', Image.fromarray(np.dstack([byte(x * 1.4 + 128) for x in j] + [np.zeros((180, 360), 'u1')])), **lossless)      # m/s = (v - 128) / 1.4

def cloud(when):
    w, i, h = [hourly(v, when) for v in ('total_column_cloud_liquid_water', 'total_column_cloud_ice_water', 'high_cloud_cover')]
    tau = 1.5 * w * 1000 / 11 + 1.5 * i * 1000 / 26 + h * .55
    return (np.clip(tau / (tau + 6.5), 0, 1) ** .85).astype('f4')
def clouds():
    import imageio_ffmpeg
    start, days, fade = dt.datetime(2019, 4, 12), 6, 24; n = days * 24; path = os.path.join(CACHE, 'clouds.npy')
    if not os.path.exists(path):
        with ThreadPoolExecutor(8) as pool: frames = list(pool.map(lambda k: byte(shrink(cloud(start + dt.timedelta(hours=k))[:720], 1440, 720) * 255), range(n + fade)))
        np.save(path, np.stack(frames))
    f = np.load(path).astype('f4'); film = f[:n].copy()
    for k in range(fade): film[k] = film[k] * k / fade + f[n + k] * (1 - k / fade)      # the last day dissolves into the first, so the loop has no jump
    save('clouds.webp', Image.fromarray(byte(film[84])), quality=82, method=6)
    exe = imageio_ffmpeg.get_ffmpeg_exe()
    for name, args in (('clouds.webm', ['-c:v', 'libvpx-vp9', '-crf', '44', '-b:v', '0', '-row-mt', '1', '-cpu-used', '3', '-g', '96']), ('clouds.mp4', ['-c:v', 'libx264', '-crf', '31', '-preset', 'slow', '-movflags', '+faststart', '-g', '96'])):
        out = os.path.join(OUT, name); subprocess.run([exe, '-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'gray', '-s', '1440x720', '-r', '24', '-i', '-', '-vf', 'scale=1080:540:flags=area', *args, '-pix_fmt', 'yuv420p', '-an', out], input=byte(film).tobytes(), check=True)
        print(name, os.path.getsize(out) // 1000, 'kB')

# --- Surface --------------------------------------------------------------------------------
def terrain(w, h, box=(-180, 90, 180, -90), zoom=4):
    """Height in metres from the open Terrarium tiles, sampled on a regular longitude/latitude grid."""
    x0, y0, x1, y1 = box; lon = np.linspace(x0, x1, w, endpoint=False) + (x1 - x0) / w / 2; lat = np.linspace(y0, y1, h, endpoint=False) + (y1 - y0) / h / 2
    n = 256 << zoom; px = (lon + 180) / 360 * n - .5; s = np.sin(np.radians(np.clip(lat, -85.05, 85.05))); py = (.5 - np.log((1 + s) / (1 - s)) / (4 * np.pi)) * n - .5
    tx = range(int(max(0, px.min()) // 256), int(min(n - 1, px.max() + 1) // 256) + 1); ty = range(int(max(0, py.min()) // 256), int(min(n - 1, py.max() + 1) // 256) + 1)
    def tile(key):
        a = np.asarray(Image.open(cached(f'terrarium-{zoom}-{key[0]}-{key[1]}.png', f'https://elevation-tiles-prod.s3.amazonaws.com/terrarium/{zoom}/{key[0]}/{key[1]}.png')).convert('RGB')).astype('f4'); return a[..., 0] * 256 + a[..., 1] + a[..., 2] / 256 - 32768
    with ThreadPoolExecutor(12) as pool: got = dict(zip([(a, b) for a in tx for b in ty], pool.map(tile, [(a, b) for a in tx for b in ty])))
    m = np.block([[got[a, b] for a in tx] for b in ty]); m = np.pad(m, ((0, 1), (0, 1)), 'edge'); px = np.clip(px - tx[0] * 256, 0, m.shape[1] - 2); py = np.clip(py - ty[0] * 256, 0, m.shape[0] - 2)
    ix, iy = px.astype(int), py.astype(int); fx, fy = (px - ix)[None], (py - iy)[:, None]; g = lambda dy, dx: m[np.ix_(iy + dy, ix + dx)]
    return (g(0, 0) * (1 - fx) + g(0, 1) * fx) * (1 - fy) + (g(1, 0) * (1 - fx) + g(1, 1) * fx) * fy
def land(w, h, box=(-180, 90, 180, -90)):
    """Share of land in each pixel, Natural Earth 1:50 million."""
    import gzip
    src = json.load(gzip.open(os.path.join(os.path.dirname(__file__), '../assets/geography/sources/mapwiz-world/land-50m-289cdd844986.geojson.gz'))); k = 2; im = Image.new('L', (w * k, h * k)); d = ImageDraw.Draw(im); x0, y0, x1, y1 = box
    for f in src['features']:
        g = f['geometry']; polys = g['coordinates'] if g['type'] == 'MultiPolygon' else [g['coordinates']]
        for p in polys:
            for i, ring in enumerate(p): d.polygon([((x - x0) / (x1 - x0) * w * k, (y - y0) / (y1 - y0) * h * k) for x, y, *_ in ring], fill=0 if i else 255)
    return np.asarray(im.resize((w, h), Image.BOX)).astype('f4') / 255
def relief_bytes(z, share): return byte(np.where(share > .02, np.minimum(share, 1) * 32 + 223 * np.sqrt(np.clip(z, 0, 6400) / 6400) * np.minimum(1, share * 1.6), 0))
def relief():
    z = terrain(2048, 1024); save('relief.webp', Image.fromarray(relief_bytes(z, land(2048, 1024))), **lossless)   # 0 = sea, land from 32, square root of height up to 6400 m

ZONE = {1: 1, 14: 1, 2: 2, 3: 2, 7: 10, 9: 2, 13: 3, 12: 4, 8: 5, 4: 6, 5: 7, 6: 7, 10: 8, 11: 8}
def zones():
    """1 rainforest 2 savanna 3 desert 4 Mediterranean 5 steppe 6 deciduous 7 conifer 8 tundra and high mountain 9 ice; 0 sea."""
    import shapefile
    path = cached('Ecoregions2017.zip', 'https://storage.googleapis.com/teow2016/Ecoregions2017.zip'); folder = os.path.join(CACHE, 'ecoregions')
    if not os.path.isdir(folder): zipfile.ZipFile(path).extractall(folder)
    W, H = 4096, 2048; index = Image.new('L', (W, H)); r = shapefile.Reader(os.path.join(folder, 'Ecoregions2017'), encoding='latin1')
    for i in range(len(r)):
        z = ZONE.get(int(r.record(i)['BIOME_NUM']), 9); s = r.shape(i); x0, y0, x1, y1 = s.bbox; X0, X1 = int((x0 + 180) / 360 * W) - 1, int((x1 + 180) / 360 * W) + 2; Y0, Y1 = int((90 - y1) / 180 * H) - 1, int((90 - y0) / 180 * H) + 2
        mask = Image.new('L', (X1 - X0, Y1 - Y0)); d = ImageDraw.Draw(mask); pts = np.asarray(s.points); parts = list(s.parts) + [len(pts)]; holes = []
        for a, b in zip(parts, parts[1:]):
            q = pts[a:b]
            if b - a < 4: continue
            area = np.sum(q[:-1, 0] * q[1:, 1] - q[1:, 0] * q[:-1, 1]) / 2 * (W / 360) ** 2; p = np.column_stack(((q[:, 0] + 180) / 360 * W - X0, (90 - q[:, 1]) / 180 * H - Y0))
            if abs(area) < .2: continue
            p = [tuple(v) for v in p[np.r_[True, np.abs(np.diff(p, axis=0)).sum(1) > .05]]]
            if len(p) > 2: holes.append(p) if area > 0 else d.polygon(p, fill=255)
        for p in holes: d.polygon(p, fill=0)
        index.paste(z, (X0, Y0), mask)
    a = np.asarray(index.filter(ImageFilter.ModeFilter(5)))[::2, ::2].copy()
    # The biome groups are wider than the names used in the module, so climate and satellite colour settle the borderline areas.
    t = monthly('2m_temperature', 2) - 273.15; p = np.maximum(0, monthly('total_precipitation_24hr', 1)) * 30400
    big = lambda x: np.asarray(Image.fromarray(grid(x.astype('f4'), 480, 240)).resize((2048, 1024), Image.BICUBIC))
    cold, dry, year = big(t.min(0)), big((p < 60).sum(0)), big(p.sum(0)); forest = (a == 5) & (year > 950); a[a == 10] = np.where(cold < 14, 5, 2)[a == 10]; a[(a == 1) & (dry > 3.5)] = 2; a[((a == 1) | (a == 2)) & (cold < 14) & (year > 900)] = 6; a[forest] = 6
    white = nasa('bmng-base/july/world.200407.3x21600x10800.jpg', (2048, 1024)).min(-1) > 150; a[(a == 8) & white] = 9; a[950:][a[950:] > 0] = 9
    save('zones.webp', Image.fromarray(a).filter(ImageFilter.ModeFilter(7)), **lossless)

def grade(a):
    """Lift the satellite mosaic so land reads clearly on a projector; sea keeps a hint of depth."""
    x = a.astype('f4') / 255; l = x.mean(-1, keepdims=True); y = np.clip(l + (x - l) * 1.28, 0, 1) ** .74 * 1.02
    lake = np.clip((.12 - x.max(-1)) / .04, 0, 1) * (x[..., 2] >= x[..., 0]); return y * (1 - lake[..., None]) + np.array([.10, .31, .44]) * lake[..., None]
def sea(topo): x = topo.astype('f4') / 255; l = x.mean(-1, keepdims=True); d = np.clip((l - .05) / .3, 0, 1); return np.array([.035, .16, .30]) * (1 - d) + np.array([.16, .43, .56]) * d
def compose(base, topo, share): s = share[..., None]; return Image.fromarray(byte((grade(base) * s + sea(topo) * (1 - s)) * 255))
def nasa(name, size, box=None): im = Image.open(cached(name.split('/')[-1], NASA + name)).convert('RGB'); return np.asarray(im.resize(size, Image.LANCZOS, box=box))
def earth():
    topo = 'bmng-topography-bathymetry/july/world.topo.bathy.200407.3x5400x2700.jpg'
    for name, w, q in (('earth.webp', 4096, 80), ('earth-small.webp', 2048, 78)): save(name, compose(nasa('bmng-base/july/world.200407.3x21600x10800.jpg', (w, w // 2)), nasa(topo, (w, w // 2)), land(w, w // 2)), quality=q, method=6)
    for k, (m, n) in enumerate((('january', '01'), ('april', '04'), ('july', '07'), ('october', '10'))): save(f'season-{k}.webp', compose(nasa(f'bmng-base/{m}/world.2004{n}.3x5400x2700.jpg', (2048, 1024)), nasa(topo, (2048, 1024)), land(2048, 1024)), quality=76, method=6)

ANDES = (-90, 14, -34, -58)
def andes():
    x0, y0, x1, y1 = ANDES; w, h = 1792, 2304; k = 21600 / 90; rows = []
    a = Image.open(cached('world.200407.3x21600x21600.B1.jpg', NASA + 'bmng-base/july/world.200407.3x21600x21600.B1.jpg')).convert('RGB').crop((int((x0 + 90) * k), int((90 - y0) * k), int((x1 + 90) * k), 21600))
    b = Image.open(cached('world.200407.3x21600x21600.B2.jpg', NASA + 'bmng-base/july/world.200407.3x21600x21600.B2.jpg')).convert('RGB').crop((int((x0 + 90) * k), 0, int((x1 + 90) * k), int(-y1 * k)))
    m = Image.new('RGB', (a.width, a.height + b.height)); m.paste(a, (0, 0)); m.paste(b, (0, a.height)); base = np.asarray(m.resize((w, h), Image.LANCZOS)); s = 5400 / 360
    topo = nasa('bmng-topography-bathymetry/july/world.topo.bathy.200407.3x5400x2700.jpg', (w, h), ((x0 + 180) * s, (90 - y0) * s, (x1 + 180) * s, (90 - y1) * s))
    save('andes.webp', compose(base, topo, land(w, h, ANDES)), quality=80, method=6); save('andes-relief.webp', Image.fromarray(relief_bytes(terrain(896, 1152, ANDES, 6), land(896, 1152, ANDES))), **lossless)

if __name__ == '__main__':
    os.makedirs(OUT, exist_ok=True)
    for step in sys.argv[2:]: globals()[step]()
