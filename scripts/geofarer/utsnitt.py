"""Ekte terreng og satellittbilder til 3D-blokkene.

Et utsnitt er et rektangel på bakken: midtpunkt, lengde og bredde i km, og retningen blokkas x-akse peker (grader fra nord).
Høydene lagres som Int16 (meter), radvis differansekodet og gzip-pakket. Bildet lagres som WebP med x mot høyre og bakerste kant øverst.

  Høyder:   Terrain Tiles (Tilezen/Mapzen), åpne data på AWS
  Bilde:    Sentinel-2 cloudless 2024 av EOX (Copernicus Sentinel-data)

Bruk: RAA=<mappe for nedlastede fliser> python utsnitt.py [navn …]
"""
import fcntl, gzip, io, json, math, os, sys
from concurrent.futures import ThreadPoolExecutor
import numpy as np, requests
from PIL import Image
from scipy.ndimage import distance_transform_edt, gaussian_filter, map_coordinates, maximum_filter

RAA = os.environ.get('RAA', 'raa'); HER = os.path.dirname(os.path.abspath(__file__)); UT = os.path.join(HER, '..', '..', 'assets/geography/blokk3d/steder')
DEM = 'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png'; SAT = 'https://tiles.maps.eox.at/wmts/1.0.0/s2cloudless-2024_3857/default/g/{z}/{y}/{x}.jpg'
S = requests.Session(); S.headers['User-Agent'] = 'terrain-blocks/1.0'; S.mount('https://', requests.adapters.HTTPAdapter(pool_maxsize=32, max_retries=4))

# navn: lat, lon, lengde, bredde (km), retning for x-aksen, rutenett, bildebredde, bildezoom, høydezoom
STEDER = {
  # Den østanatolske forkastningen ved Gölbaşı. Forkastningen går langs midten av blokka.
  'tyrkia': dict(lat=37.7275, lon=37.5496, l=64, b=40, retning=135, n=(321, 201), px=2048, zs=12, zd=11, om=430, omq=50, ompx=1280, omlys=.82),
  # Vesuv sett fra Napolibukta: Napoli og Ercolano til venstre, Pompeii til høyre, krateret nær midten
  'vesuv': dict(lat=40.80, lon=14.43, l=46, b=36, retning=135, n=(369, 289), px=2048, zs=13, zd=12, om=190, omq=58, ompx=1024, hav=True),
  # Nord-Sumatra, Sundagropen og dyphavet utenfor. Snittet går gjennom øya Simeulue, like ved der skjelvet i 2004 startet
  'sumatra': dict(lat=4.2, lon=95.0, l=760, b=400, retning=52, n=(381, 201), px=2048, zs=9, zd=8, om=2600, omq=62, ompx=1280, hav=True),
  # Tafjorden sett fra bygda Tafjord mot nordvest. Fjellskredet i 1934 gikk fra fjellsida til høyre. Fjordbunnen er tegnet inn
  'tafjord': dict(lat=62.2665, lon=7.382, l=7, b=10, retning=66, n=(211, 301), px=1344, zs=14, zd=13, fjord=680, lys=1.8, q=80),
  # Sør-Norge fra Nordsjøen til Sverige, sett fra sør. Snittet går langs 59,7° nord
  'norge': dict(lat=61.5, lon=7.5, l=640, b=400, retning=90, n=(401, 251), px=2048, zs=8, zd=8, om=2300, omq=60, ompx=1280, hav=True),
  # Sognefjorden sett fra vest, innover fra Vadheim. Snittet går tvers over fjorden. Dypet lages i fjorden() fordi høydedataene stopper ved vannflata
  'sogn': dict(lat=61.10, lon=6.17, l=52, b=40, retning=180, n=(417, 321), px=2048, zs=12, zd=11, fjord=1303),
  # Oslofjorden, Romerike og Øyeren, sett fra sør
  'oslo': dict(lat=59.95, lon=10.9, l=84, b=60, retning=90, n=(421, 301), px=2048, zs=11, zd=11),
  # Nordmarka fra Steinsfjorden til Romerike, sett fra sør. Snittet går langs 60,04° nord, gjennom det gamle magmakammeret
  'nordmarka': dict(lat=60.175, lon=10.60, l=48, b=30, retning=90, n=(433, 271), px=2048, zs=12, zd=12),
  # Øya Stromboli sett fra nordvest. Snittet går gjennom kraterne, og toppen ligger bak
  'stromboli': dict(lat=38.78433, lon=15.22453, l=5.6, b=3.2, retning=225, n=(281, 161), px=1280, zs=14, zd=14),
  # Hawaii sett fra sør, med havbunnen rundt. Snittet går 8 km foran toppen av Mauna Loa, og Mauna Kea ligger bak
  'maunaloa': dict(lat=20.1675, lon=-155.6, l=300, b=170, retning=90, n=(401, 229), px=2048, zs=10, zd=9),
  # Nevado del Ruiz i Colombia sett fra øst: byen Armero foran, vulkanen bakerst og elvedalen laharen fulgte i 1985, imellom
  'ruiz': dict(lat=4.9256, lon=-75.128, l=40, b=60, retning=350, n=(281, 421), px=1440, zs=12, zd=12, q=70, om=170, omq=58, ompx=1024),
  # Beerenberg på Jan Mayen sett fra nord
  'beerenberg': dict(lat=71.075, lon=-8.17, l=34, b=26, retning=270, n=(341, 261), px=1536, zs=12, zd=11, hav=True),
  # Fuji sett fra sør. Snittet går 1,2 km foran toppen, så både snøen og lagene synes. Innsjøen Kawaguchi ligger bak
  'fuji': dict(lat=35.4596, lon=138.7308, l=30, b=24, retning=90, n=(401, 321), px=2048, zs=13, zd=12, q=70),
  # Tambora sett fra sør. Snittet går gjennom kalderaen
  'tambora': dict(lat=-8.1381, lon=117.993, l=36, b=24, retning=90, n=(401, 267), px=2048, zs=13, zd=12, q=78),
  # Mount St. Helens sett fra nord, inn i krateret. Snittet går gjennom lavadomen
  'helens': dict(lat=46.1820, lon=-122.1880, l=6, b=4, retning=270, n=(401, 267), px=1600, zs=14, zd=13, lys=1.15, sat=.9),
  # Bærumsmarka, Sørkedalen og Oslo vest, sett fra sør. Bærumskalderaen ligger midt i utsnittet
  'baerum': dict(lat=59.985, lon=10.62, l=26, b=20, retning=90, n=(401, 309), px=2048, zs=13, zd=12, q=74),
}

def flis(mal, slag, z, x, y):
    x %= 2 ** z; f = f'{RAA}/{slag}/{z}/{x}-{y}'
    if not os.path.exists(f):
        r = S.get(mal.format(z=z, x=x, y=y), timeout=40)
        if r.status_code != 200: return None
        os.makedirs(os.path.dirname(f), exist_ok=True); open(f'{f}.{os.getpid()}', 'wb').write(r.content); os.replace(f'{f}.{os.getpid()}', f)
    return np.asarray(Image.open(f).convert('RGB'))

def mosaikk(mal, slag, z, px0, py0, px1, py1):
    T = [(x, y) for y in range(py0, py1 + 1) for x in range(px0, px1 + 1)]
    with ThreadPoolExecutor(12) as e: F = list(e.map(lambda t: flis(mal, slag, z, *t), T))
    A = np.zeros(((py1 - py0 + 1) * 256, (px1 - px0 + 1) * 256, 3), 'u1')
    for (x, y), f in zip(T, F):
        if f is not None: A[(y - py0) * 256:(y - py0 + 1) * 256, (x - px0) * 256:(x - px0 + 1) * 256] = f
    return A

def punkter(u, nx, nz):
    """lat og lon for et rutenett på blokka. Rad 0 er bakerst, og z går mot den som ser."""
    X, Z = np.meshgrid(np.linspace(-.5, .5, nx) * u['l'], np.linspace(-.5, .5, nz) * u['b']); a = math.radians(u['retning'])
    # x peker i retningen a, z peker 90 grader med klokka fra x
    o = X * math.sin(a) + Z * math.sin(a + math.pi / 2); n = X * math.cos(a) + Z * math.cos(a + math.pi / 2)
    c = np.hypot(o, n) / 6371.0; f = math.radians(u['lat']); r = np.hypot(o, n); r = np.where(r == 0, 1e-9, r)
    la = np.arcsin(np.cos(c) * math.sin(f) + n * np.sin(c) * math.cos(f) / r); lo = math.radians(u['lon']) + np.arctan2(o * np.sin(c), r * math.cos(f) * np.cos(c) - n * math.sin(f) * np.sin(c))
    return np.degrees(la), np.degrees(lo)

def prov(mal, slag, z, la, lo, glatt=0):
    n = 2 ** z * 256; X = (lo + 180) / 360 * n - .5; Y = (1 - np.arcsinh(np.tan(np.radians(la))) / math.pi) / 2 * n - .5
    px0, py0, px1, py1 = int(X.min() - 2) // 256, int(Y.min() - 2) // 256, int(X.max() + 2) // 256, int(Y.max() + 2) // 256
    A = mosaikk(mal, slag, z, px0, py0, px1, py1).astype('f4'); C = [Y - py0 * 256, X - px0 * 256]
    if slag == 'dem':
        h = A[..., 0] * 256 + A[..., 1] + A[..., 2] / 256 - 32768; h[(h < -12000) | (h > 9000)] = 0
        if glatt: h = gaussian_filter(h, glatt)
        return map_coordinates(h, C, order=1, mode='nearest')
    return np.stack([map_coordinates(gaussian_filter(A[..., k], glatt) if glatt else A[..., k], C, order=1, mode='nearest') for k in range(3)], -1)

def lys(B, u):
    """Lysere og litt mindre mettet enn rådata, så lyset og skyggene i 3D får plass."""
    B = B / 255; g = B.mean(-1, keepdims=True); B = g + (B - g) * u.get('sat', 1.05); B = np.clip(B * u.get('lys', 1.5), 0, None); return np.clip(B / (1 + .32 * B) * 1.3, 0, 1) ** u.get('gamma', .9)

def fjorddyp(h, dx, maks):
    """Høydene stopper ved vannflata. Gir fjorden en U-formet bunn: bratte sider, flat bunn, dypest der den er bred. En tegning, ikke målte dyp."""
    f = h <= 2; d = distance_transform_edt(f) * dx; w = gaussian_filter(maximum_filter(d, round(5 / dx)), 6); w = np.maximum(w, d); u = np.clip(d / (.62 * np.maximum(w, .15)), 0, 1)
    D = maks * np.clip(w / 1.9, 0, 1) ** 1.25 * (1 - (1 - u) ** 2.4); return np.where(f, -np.maximum(D, 4), np.maximum(h, 3))

def pakk(h):
    h = np.round(h).astype('<i2'); d = np.diff(h, axis=1, prepend=0).astype('<i2'); b = d.view('u1').reshape(-1, 2); return gzip.compress(np.concatenate([b[:, 0], b[:, 1]]).tobytes(), 9, mtime=0)

def lag(navn):
    u = STEDER[navn]; nx, nz = u['n']; os.makedirs(UT, exist_ok=True)
    la, lo = punkter(u, nx, nz); px = 2 * math.pi * 6371 * math.cos(math.radians(u['lat'])) / 2 ** u['zd'] / 256; h = prov(DEM, 'dem', u['zd'], la, lo, max(0, u['l'] / (nx - 1) / px / 2.4))
    if 'fjord' in u: h = fjorddyp(h, u['l'] / (nx - 1), u['fjord'])
    b = pakk(h); open(f'{UT}/{navn}.bin', 'wb').write(b)
    w = u['px']; q = round(w * u['b'] / u['l']); la, lo = punkter(u, w, q); m = 2 * math.pi * 6371 * math.cos(math.radians(u['lat'])) / 2 ** u['zs'] / 256; B = prov(SAT, 'sat', u['zs'], la, lo, max(0, u['l'] / w / m / 2.4)) / 255
    B = lys(B * 255, u)
    Image.fromarray((B * 255 + .5).astype('u1')).save(f'{UT}/{navn}.webp', quality=u.get('q', 80), method=6)
    print(navn, 'høyder', h.min().round(), h.max().round(), len(b) // 1024, 'kB, bilde', w, q, os.path.getsize(f'{UT}/{navn}.webp') // 1024, 'kB', flush=True)
    if 'om' in u:
        # Omlandet: et flatt bilde rundt blokka med skygger tegnet inn, så overgangen fra kartet blir jevn
        o = dict(u, l=u['om'], b=u['om']); w = u.get('ompx', 1280); la, lo = punkter(o, w, w); m = u['om'] / w; z = lambda f: max(3, math.ceil(math.log2(2 * math.pi * 6371 * math.cos(math.radians(u['lat'])) / 256 / m * f)))
        B = lys(prov(SAT, 'sat', z(1), la, lo, .5), u); h = prov(DEM, 'dem', z(1), la, lo, .8); gz, gx = np.gradient(h, m * 1000); k = u.get('omover', 3); n = np.stack([-gx * k, -gz * k, np.ones_like(h)], -1); n /= np.linalg.norm(n, axis=-1, keepdims=True)
        a = math.radians(-50 - u['retning'] + 90); s = np.array([math.sin(a), -math.cos(a), 1.1]); s /= np.linalg.norm(s); g = np.clip((n * s).sum(-1), 0, 1)[..., None]; land = h[..., None] > 0
        D = np.clip(-h[..., None] / 5200, 0, 1); hav = (np.array([.36, .66, .74]) * (1 - D) ** 2 + np.array([.035, .16, .30]) * (1 - (1 - D) ** 2)) if u.get('hav') else B; B = np.where(land, B, hav) * (.42 + .8 * g) * u.get('omlys', 1) # omlys: like lyst som kartet blokka tones inn fra
        Image.fromarray((np.clip(B, 0, 1) * 255 + .5).astype('u1')).save(f'{UT}/{navn}-om.webp', quality=u.get('omq', 74), method=6); print('  omland', w, os.path.getsize(f'{UT}/{navn}-om.webp') // 1024, 'kB', flush=True)
    return {k: u[k] for k in ('lat', 'lon', 'l', 'b', 'retning', 'n', 'om') if k in u}

if __name__ == '__main__':
    f = os.path.join(UT, 'steder.json')
    for n in sys.argv[1:] or list(STEDER):
        v = lag(n)
        with open(f, 'a+') as F:
            fcntl.flock(F, fcntl.LOCK_EX); F.seek(0); J = json.loads(F.read() or '{}'); J[n] = v; F.seek(0); F.truncate(); json.dump(J, F, separators=(',', ':'), sort_keys=True)
