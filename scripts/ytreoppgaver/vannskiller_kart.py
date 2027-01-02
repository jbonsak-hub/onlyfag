"""Felles for skriptene til vannskille-oppgavene: kartplanet, høydeflisene og Natural Earth.
Kartplanet er flatetro (Lambert azimutal) med midten i 52 N 15 Ø, og posisjoner er i kilometer derfra (x mot øst, y mot nord).
Rekkefølgen, med RAA=/mappe/for/raadata:
  Europa  _terreng, _felt, _hav, _data, _relieff europa, _relieff hav, _naer, _skraa bilde   (_naer skriver vannskiller-lunghin.json på nytt, så _skraa må alltid kjøres etter den)
  Norge   OMR=norge _terreng, _norge, _norge_data, _relieff norge, _norge_skraa   (etter Europa: _norge_data leser havene fra _hav)"""
import glob, math, os
import numpy as np, requests
from PIL import Image
from concurrent.futures import ThreadPoolExecutor
RAA = os.environ.get('RAA', 'raa')                      # mappe for nedlastede rådata
OMR = os.environ.get('OMR', 'europa')                   # området: europa (1 km) eller norge (500 m)
ANDRE = [m for m in os.environ.get('DEM', '').split(':') if m]  # andre mapper med de samme flisene, så de ikke hentes to ganger
R, LA0, LO0 = 6371.0072, math.radians(52), math.radians(15)
S0, C0 = math.sin(LA0), math.cos(LA0)
def plan(lo, la):
    """Lengde og bredde i grader → km i kartplanet."""
    l, f = np.radians(np.asarray(lo, 'f8')) - LO0, np.radians(np.asarray(la, 'f8')); s, c = np.sin(f), np.cos(f); k = np.sqrt(2 / (1 + S0 * s + C0 * c * np.cos(l)))
    return R * k * c * np.sin(l), R * k * (C0 * s - S0 * c * np.cos(l))
def geo(x, y):
    """km i kartplanet → lengde og bredde i grader."""
    x, y = np.asarray(x, 'f8'), np.asarray(y, 'f8'); r = np.hypot(x, y) + 1e-12; c = 2 * np.arcsin(np.clip(r / (2 * R), 0, 1)); sc, cc = np.sin(c), np.cos(c)
    f = np.arcsin(np.clip(cc * S0 + y * sc * C0 / r, -1, 1)); l = LO0 + np.arctan2(x * sc, r * C0 * cc - y * S0 * sc); return np.degrees(l), np.degrees(f)
def merkator(lo, la): f = np.radians(la); return (lo + 180) / 360, (1 - np.arcsinh(np.tan(f)) / math.pi) / 2
S = requests.Session(); S.mount('https://', requests.adapters.HTTPAdapter(pool_maxsize=24, max_retries=4))
def flis(z, x, y):
    x %= 2 ** z; n = f'dem/{z}/{x}-{y}.png'; f = f'{RAA}/{n}'
    for m in [RAA, *ANDRE]:
        if os.path.exists(f'{m}/{n}'): f = f'{m}/{n}'; break
    else:
        r = S.get(f'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png', timeout=40)
        if r.status_code != 200: return np.zeros((256, 256), 'f4')
        os.makedirs(os.path.dirname(f), exist_ok=True); open(f + f'.{os.getpid()}', 'wb').write(r.content); os.replace(f + f'.{os.getpid()}', f)
    a = np.asarray(Image.open(f).convert('RGB'), 'f4'); return a[..., 0] * 256 + a[..., 1] + a[..., 2] / 256 - 32768
def hent(fliser, traader=16):
    with ThreadPoolExecutor(traader) as e: return dict(zip(fliser, e.map(lambda t: flis(*t), fliser)))
def ne(navn):
    """Former fra Natural Earth (shapefil) som [(egenskaper, [[(lengde, bredde) …] …])]. Punkter gir én ring med ett punkt."""
    import struct
    b = open(glob.glob(f'{RAA}/ne/{navn}/*.shp')[0], 'rb').read(); d = open(glob.glob(f'{RAA}/ne/{navn}/*.dbf')[0], 'rb').read(); ut = []
    n, hode, rad = struct.unpack('<IHH', d[4:12]); felt = [(d[o:o + 11].split(b'\0')[0].decode(), d[o + 16]) for o in range(32, hode - 1, 32)]; p = 100
    for i in range(n):
        lengde, type_ = struct.unpack('>I', b[p + 4:p + 8])[0] * 2, struct.unpack('<i', b[p + 8:p + 12])[0]; q = p + 8; p += 8 + lengde; o = hode + i * rad + 1; e = {}
        for navn_, l in felt: e[navn_] = d[o:o + l].decode('utf-8', 'replace').strip().strip('\0'); o += l
        if type_ in (3, 5, 13, 15, 23, 25):
            deler, antall = struct.unpack('<ii', b[q + 36:q + 44]); start = struct.unpack(f'<{deler}i', b[q + 44:q + 44 + 4 * deler]) + (antall,); P = np.frombuffer(b, '<f8', antall * 2, q + 44 + 4 * deler).reshape(-1, 2)
            ut.append((e, [P[start[k]:start[k + 1]] for k in range(deler)]))
        elif type_ in (1, 11, 21): ut.append((e, [np.frombuffer(b, '<f8', 2, q + 4).reshape(1, 2)]))
    return ut
