"""Høydedata (Terrain Tiles, Terrarium) i Web Mercator for et utsnitt."""
import io, math, os, sys
import numpy as np, requests
from PIL import Image
from concurrent.futures import ThreadPoolExecutor
RAA = os.environ.get('RAA', 'raa')
R = 6378137.0
def mx(lon): return (lon + 180) / 360
def my(lat): return (1 - math.asinh(math.tan(math.radians(lat))) / math.pi) / 2
def lon(x): return x * 360 - 180
def lat(y): return math.degrees(math.atan(math.sinh(math.pi * (1 - 2 * y))))
S = requests.Session(); S.mount('https://', requests.adapters.HTTPAdapter(pool_maxsize=32, max_retries=4))
def flis(z, x, y):
    x %= 2 ** z; f = f'{RAA}/dem/{z}/{x}-{y}.png'
    if not os.path.exists(f):
        r = S.get(f'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png', timeout=40)
        if r.status_code != 200: return np.zeros((256, 256), 'f4')
        os.makedirs(os.path.dirname(f), exist_ok=True); open(f + f'.{os.getpid()}', 'wb').write(r.content); os.replace(f + f'.{os.getpid()}', f)
    a = np.asarray(Image.open(f).convert('RGB'), 'f4')
    return a[..., 0] * 256 + a[..., 1] + a[..., 2] / 256 - 32768
def dem(x0, y0, x1, y1, w, z=None, ekstra=1.0):
    """Høyder (h,w) for normaliserte merkatorkanter, prøvd ut med bikubisk interpolasjon."""
    from scipy.ndimage import map_coordinates, zoom
    h = round(w * (y1 - y0) / (x1 - x0))
    if z is None: z = min(15, max(0, math.ceil(math.log2(w * ekstra / (x1 - x0) / 256))))
    n = 2 ** z * 256
    px0, py0 = int(x0 * n) // 256, max(0, int(y0 * n) // 256); px1, py1 = int(x1 * n) // 256, min(2 ** z - 1, int(y1 * n) // 256)
    T = [(x, y) for y in range(py0, py1 + 1) for x in range(px0, px1 + 1)]
    with ThreadPoolExecutor(16) as e: F = list(e.map(lambda t: flis(z, *t), T))
    nx, ny = px1 - px0 + 1, py1 - py0 + 1
    A = np.empty((ny * 256, nx * 256), 'f4')
    for (x, y), f in zip(T, F): A[(y - py0) * 256:(y - py0 + 1) * 256, (x - px0) * 256:(x - px0 + 1) * 256] = f
    sx = (x1 - x0) * n / w
    if sx > 1.3:
        from scipy.ndimage import gaussian_filter; A = gaussian_filter(A, sx / 2.6)
    X = (x0 + (np.arange(w) + .5) / w * (x1 - x0)) * n - px0 * 256 - .5; Y = (y0 + (np.arange(h) + .5) / h * (y1 - y0)) * n - py0 * 256 - .5
    return map_coordinates(A, np.meshgrid(Y, X, indexing='ij'), order=1 if sx > 1.3 else 3, mode='nearest').astype('f4'), z
class Utsnitt:
    """Utsnitt rundt et midtpunkt med bredde i km og sideforhold."""
    def __init__(s, lon0, lat0, km, forhold=1.4):
        s.cx, s.cy = mx(lon0), my(lat0); b = km * 1000 / (2 * math.pi * R * math.cos(math.radians(lat0)))
        s.x0, s.x1 = s.cx - b / 2, s.cx + b / 2; s.y0, s.y1 = s.cy - b / 2 / forhold, s.cy + b / 2 / forhold
        s.km = km; s.forhold = forhold
    def meter(s, w): # meter pr. piksel i midten
        return s.km * 1000 / w
    def boks(s): return lon(s.x0), lat(s.y1), lon(s.x1), lat(s.y0)
    def pos(s, lo, la): return (mx(lo) - s.x0) / (s.x1 - s.x0), (my(la) - s.y0) / (s.y1 - s.y0)
    def geo(s, u, v): return lon(s.x0 + u * (s.x1 - s.x0)), lat(s.y0 + v * (s.y1 - s.y0))
