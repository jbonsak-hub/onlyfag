"""Kart, høyder og bilder til «Hvorfor flytter stranda seg?»: RAA=/en/mappe python3 landet-stiger.py norden|oya|veien|asia|klippe|brygger

Trenger numpy, scipy, pillow, numba og rasterio. Alt havner i assets/geography/indreoppgaver/bilder og data.
Høydene er Terrain Tiles (land og havbunn) og ArcticDEM (Kongsøya), fargene er Sentinel-2 cloudless 2016 med skygge lagt på fra høydene."""
import math, os, sys
import numpy as np
HER = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HER, '../kartoppgaver'))
from PIL import Image
from terreng import RAA, S, flis, lon, lat, mx, my
from relieff import himmel, lys, ramme, skygge
UT = os.path.join(HER, '../../assets/geography/indreoppgaver')
EOX = 'https://tiles.maps.eox.at/wmts/1.0.0/s2cloudless_3857/default/g/{z}/{y}/{x}.jpg'
DYP = [(-6000, '#06203a'), (-3500, '#0a2f52'), (-2000, '#0f416a'), (-900, '#17557f'), (-350, '#226a93'), (-150, '#2f7ca3'), (-60, '#3f8eb1'), (-15, '#559fbd'), (0, '#6bb0c8')]

# ── Flatetro kartprojeksjon rundt et midtpunkt (Lambert), i kilometer ───────
R = 6371.0
def fram(lo, la, lo0, la0):
    lo, la, a, b = map(np.radians, (lo, la, lo0, la0)); k = np.sqrt(2 / (1 + np.sin(b) * np.sin(la) + np.cos(b) * np.cos(la) * np.cos(lo - a)))
    return R * k * np.cos(la) * np.sin(lo - a), R * k * (np.cos(b) * np.sin(la) - np.sin(b) * np.cos(la) * np.cos(lo - a))
def tilbake(x, y, lo0, la0):
    a, b = np.radians(lo0), np.radians(la0); r = np.hypot(x, y) + 1e-9; c = 2 * np.arcsin(np.clip(r / 2 / R, 0, 1))
    return np.degrees(a + np.arctan2(x * np.sin(c), r * np.cos(b) * np.cos(c) - y * np.sin(b) * np.sin(c))), np.degrees(np.arcsin(np.clip(np.cos(c) * np.sin(b) + y * np.sin(c) * np.cos(b) / r, -1, 1)))
def hentflis(z, x, y):
    import io
    f = f'{RAA}/s2/{z}/{x % 2 ** z}-{y}.jpg'
    if not os.path.exists(f):
        r = S.get(EOX.format(z=z, x=x % 2 ** z, y=y), timeout=60); r.raise_for_status(); os.makedirs(os.path.dirname(f), exist_ok=True); open(f, 'wb').write(r.content)
    return np.asarray(Image.open(f).convert('RGB'), 'f4') / 255
def prov(LO, LA, z, hva, km):
    """Henter høyder eller satellittbilde i piksler gitt med lengde og bredde. km er størrelsen på en piksel i målet."""
    from concurrent.futures import ThreadPoolExecutor
    from scipy.ndimage import gaussian_filter, map_coordinates
    n = 2 ** z * 256; X = (LO + 180) / 360 * n; Y = (1 - np.arcsinh(np.tan(np.radians(LA))) / math.pi) / 2 * n
    a, b, c, d = int(X.min()) // 256, max(0, int(Y.min()) // 256), int(X.max()) // 256, min(2 ** z - 1, int(Y.max()) // 256)
    T = [(x, y) for y in range(b, d + 1) for x in range(a, c + 1)]; hent = (lambda t: flis(z, *t)) if hva == 'hoyde' else (lambda t: hentflis(z, *t))
    A = np.empty(((d - b + 1) * 256, (c - a + 1) * 256) + (() if hva == 'hoyde' else (3,)), 'f4')
    with ThreadPoolExecutor(12) as e:
        for (x, y), f in zip(T, e.map(hent, T)): A[(y - b) * 256:(y - b + 1) * 256, (x - a) * 256:(x - a + 1) * 256] = f
    skala = km / (40075 / n * math.cos(math.radians(float(LA.mean())))); s = max(0, skala / 2.6 - .2); K = [Y - b * 256 - .5, X - a * 256 - .5]; print(hva, 'z', z, 'fliser', len(T), 'skala', round(skala, 2), flush=True)
    g = lambda B: map_coordinates(gaussian_filter(B, s) if s > .3 else B, K, order=1, mode='nearest')
    return g(A) if A.ndim == 2 else np.stack([g(A[..., i]) for i in range(3)], -1)
def rute(lo0, la0, x0, x1, y0, y1, w):
    """Lengde og bredde for midten av hver piksel, med nord opp."""
    h = round(w * (y1 - y0) / (x1 - x0)); X, Y = np.meshgrid(x0 + (np.arange(w) + .5) / w * (x1 - x0), y1 - (np.arange(h) + .5) / h * (y1 - y0)); return tilbake(X, Y, lo0, la0)
def lagre(B, navn, q):
    f = f'{UT}/bilder/landet-stiger-{navn}.webp'; os.makedirs(os.path.dirname(f), exist_ok=True); Image.fromarray(B).save(f, quality=q, method=6); print(navn, B.shape, os.path.getsize(f) // 1024, 'kB', flush=True)
def srgb(B): return (np.clip(B, 0, 1) ** (1 / 2.2) * 255).astype('u1')

def maal(H, T, m, over, glatt=1.2, oy=0, metning=.84, lyshet=.155, dyp=DYP, havstyrke=.5):
    """Satellittbilde med lys og skygge fra høydene. Lyset kommer fra nordvest."""
    from scipy.ndimage import gaussian_filter, label
    P = (np.maximum(H, -30) * over / m).astype('f4'); sk = himmel(P, 14, 90); L = .7 * lys(P, 315, 42) + .3 * lys(gaussian_filter(P, 4), 315, 40); S0 = skygge(P, 315, 38, 260)
    lyst = .36 * sk[..., None] ** 1.3 * np.array([.92, .98, 1.1]) + .8 * (L * (.38 + .62 * S0))[..., None] * np.array([1.05, 1., .91])
    G = T ** 2.2; land = H > .5
    if oy: l, n = label(land); land &= np.bincount(l.ravel())[l] > oy * 1e6 / m ** 2
    G = G * (lyshet / max(1e-3, float(np.exp(np.log(G.mean(-1)[land] + 2e-3).mean())))) ** .9; B = (1 - np.exp(-G * lyst * 1.7)) * np.array([1.01, .98, .94]); b = B.mean(-1, keepdims=True); B = b + (B - b) * metning
    sjo = np.where(land, 0, H); vekt = gaussian_filter((~land).astype('f4'), glatt) + 1e-3; D = np.minimum(gaussian_filter(np.minimum(sjo, 0), glatt) / vekt, 0)
    Q = (D * over * .5 / m).astype('f4'); D = ramme(D, dyp) * (1 - havstyrke + havstyrke * np.clip(.35 + .65 * lys(Q, 315, 45), .2, 1.5))[..., None] * 1.04
    k = np.clip((gaussian_filter(land.astype('f4'), .6) - .5) * 3 + .5, 0, 1)[..., None]; return D * (1 - k) + B * k, land

# ── Norden: høyder og kart for snittet og kartet ────────────────────────────
NORDEN = dict(lo0=17., la0=64., x0=-1700., x1=1700., y0=-1050., y1=1050.)
def vatn(T, H, m, minst=40, vedsjo=1.):
    """Innsjøer: mørkt og blått i satellittbildet, og flatt. Lave øyer i skjærgården ser like ut, men har sjø på alle kanter. De blir land når vedsjo er mindre enn 1."""
    from scipy.ndimage import gaussian_filter, label, maximum_filter
    l = T.mean(-1); gy, gx = np.gradient(gaussian_filter(H, 1)); v = (T[..., 2] - T[..., 1] > .027) & (T[..., 2] - T[..., 0] > .075) & (l < .15) & (np.hypot(gx, gy) < m * .006) & (H > .5)
    n, k = label(v); antall = np.bincount(n.ravel()); ved = np.bincount(n.ravel(), maximum_filter(H <= .5, 7).ravel()) / antall
    v &= (antall > minst * 1e6 / m ** 2)[n] & (ved <= vedsjo)[n]; return np.clip(gaussian_filter(v.astype('f4'), .7) * 1.6 - .3, 0, 1)
def pakk(H, topp):
    """Høyder i én byte. Trinnene er små nær havnivået og større høyt oppe: h = topp · s · |s|, der s går fra -1 til 1."""
    s = np.sign(H) * np.sqrt(np.abs(H) / topp); return np.clip(np.round(127.5 + 127.5 * s), 0, 255).astype('u1')
def lagrehoyder(H, topp, navn, n):
    from scipy.ndimage import gaussian_filter, map_coordinates
    h, w = H.shape; m = round(n * h / w); k = w / n; G = map_coordinates(gaussian_filter(H, k / 2.6), np.meshgrid((np.arange(m) + .5) * h / m - .5, (np.arange(n) + .5) * k - .5, indexing='ij'), order=1, mode='nearest')
    f = f'{UT}/data/landet-stiger-{navn}.webp'; os.makedirs(os.path.dirname(f), exist_ok=True); Image.fromarray(pakk(G, topp)).save(f, lossless=True, quality=100, method=6); print(navn, G.shape, os.path.getsize(f) // 1024, 'kB', flush=True)
def raadata(navn, N, w, z):
    f = f'{RAA}/{navn}-{w}.npz'
    if not os.path.exists(f): km = (N['x1'] - N['x0']) / w; LO, LA = rute(N['lo0'], N['la0'], N['x0'], N['x1'], N['y0'], N['y1'], w); np.savez(f, H=prov(LO, LA, z, 'hoyde', km), T=prov(LO, LA, z, 'bilde', km))
    d = np.load(f); return d['H'], d['T']
def norden(w=2000, n=760, q=70):
    H, T = raadata('norden', NORDEN, w, 7); B, land = maal(H, T, 1700, 12, oy=12, lyshet=.165); v = vatn(T, H, 1700)[..., None]; B = B * (1 - v) + ramme(np.full(H.shape, -250.), DYP) * v
    g = land[..., None] * (1 - v); B = B * (1 - g) + np.clip(B * np.array([1.06, 1.04, .9]), 0, 1) ** .96 * g; lagre(srgb(B), 'norden', q); lagrehoyder(H, 2600, 'norden', n)

# ── Kongsøya: fine høyder, så nettleseren kan legge på lys og hav selv ──────
OYA = dict(lo=29.19, la=78.889, km=7.2, w=1440, h=837)
def oya(q=90):
    """Høydene deles i en grov del (16 bit, hver tolvte piksel) og en fin del (bilde i gråtoner, 3,6 cm per trinn)."""
    from terreng import Utsnitt; from kilder import hoyder
    from scipy.ndimage import binary_fill_holes, distance_transform_edt, gaussian_filter, label, map_coordinates
    o = OYA; u = Utsnitt(o['lo'], o['la'], o['km'], o['w'] / o['h']); H = hoyder(u, o['w'], o['h'], 'ark') - 20.6; m = o['km'] * 1000 / o['w']
    def fra(y, x, grense): l, n = label(gaussian_filter(H, 1.2) < grense); return l == l[y, x]
    sjo = fra(10, 1380, 2.15) | fra(820, 1430, 2.15) | fra(800, 60, .75); sjo = ~binary_fill_holes(~sjo); d = distance_transform_edt(sjo) * m; dl = distance_transform_edt(~sjo) * m
    H = np.where(sjo, -np.minimum(14, .035 * d ** .93 + .15), np.maximum(H - 1.1, np.minimum(.25 + dl * .02, 1.2))).astype('f4'); H = np.where(np.abs(H) < 2.5, gaussian_filter(H, .9), H)
    k = 12; gh, gw = H.shape[0] // k + 2, H.shape[1] // k + 2; Y, X = np.meshgrid((np.arange(gh) - .5) * k + k / 2 - .5, (np.arange(gw) - .5) * k + k / 2 - .5, indexing='ij')
    G = map_coordinates(gaussian_filter(H, 6), [Y, X], order=1, mode='nearest'); T = np.round((G + 20) * 400).astype('u2'); P = np.zeros((gh, gw, 3), 'u1'); P[..., 0], P[..., 1] = T >> 8, T & 255; G = T / 400. - 20
    yy, xx = np.meshgrid((np.arange(H.shape[0]) + .5) / k + 0., (np.arange(H.shape[1]) + .5) / k + 0., indexing='ij'); O = map_coordinates(G, [yy, xx], order=1, mode='nearest')
    F = np.clip(np.round(128 + (H - O) / .036), 0, 255).astype('u1'); print('utenfor', float((np.abs(H - O) > 4.5).mean()))
    a, b = f'{UT}/data/landet-stiger-oya-grov.webp', f'{UT}/data/landet-stiger-oya-fin.webp'; Image.fromarray(P).save(a, lossless=True, quality=100, method=6); Image.fromarray(F).save(b, quality=q, method=6)
    T2 = np.asarray(Image.open(b).convert('L'), 'f4'); E = (T2 - 128) * .036 + O - H; print('grov', P.shape, os.path.getsize(a) // 1024, 'kB, fin', F.shape, os.path.getsize(b) // 1024, 'kB, feil', round(float(np.sqrt((E ** 2)[np.abs(H - O) < 4.5].mean())), 3), 'm'); return H, E + H, m
def jevne(LO, LA):
    """Farger uten skjøter: NASA Blue Marble fra juli (world.topo.bathy.200407.3x5400x2700.jpg, lagt i RAA som bluemarble-juli.jpg)."""
    from scipy.ndimage import map_coordinates
    A = np.asarray(Image.open(f'{RAA}/bluemarble-juli.jpg').convert('RGB'), 'f4') / 255; h, w = A.shape[:2]; K = [(90 - LA) / 180 * h - .5, (LO + 180) / 360 * w - .5]; return np.stack([map_coordinates(A[..., i], K, order=1, mode='grid-wrap') for i in range(3)], -1)
# Kartene på veien inn til øya: [midtpunkt, bredde og høyde i km, piksler, zoomnivå, overhøyning, kvalitet]
VEIEN = dict(fjern=(17., 69.6, 5400., 2900., 1250, 5, 22, 70), svalbard=(OYA['lo'], OYA['la'], 1050., 620., 1050, 7, 9, 68), kongsoya=(OYA['lo'], OYA['la'], 62., 37., 1600, 10, 5, 72), roslagen=(18.42, 60.36, 460., 284., 1150, 8, 8, 62), graso=(18.42, 60.36, 74., 46., 1000, 10, 4, 62), india=(86.9, 27., 5200., 2700., 1200, 6, 14, 48))
GRUS = [(0, '#6f6a58'), (12, '#7d775f'), (45, '#8f8a6e'), (100, '#a69b80'), (180, '#948779'), (320, '#8a8078')]
def veien(*navn):
    from scipy.ndimage import gaussian_filter, label, map_coordinates
    for n in navn or VEIEN:
        lo, la, b, h, w, z, over, q = VEIEN[n]; N = dict(lo0=lo, la0=la, x0=-b / 2, x1=b / 2, y0=-h / 2, y1=h / 2); H, T = raadata(n, N, w, z); m = b * 1000 / w
        if n == 'india': T = jevne(*rute(lo, la, N['x0'], N['x1'], N['y0'], N['y1'], w))
        if n == 'fjern': H = np.where((T.min(-1) > .5) & (H < 20), 20 + gaussian_filter(np.maximum(H, 0), 3), H)  # under breen på Grønland ligger berget under havnivået
        if n == 'kongsoya':
            from terreng import Utsnitt; from kilder import hoyder
            u = Utsnitt(lo, la, b * 1.03, b / h); ww = round(w * 1.03); hh = round(ww * h / b); A = hoyder(u, ww, hh, 'ark') - 20.6; LO, LA = rute(lo, la, N['x0'], N['x1'], N['y0'], N['y1'], w); X = ((LO + 180) / 360 - u.x0) / (u.x1 - u.x0) * ww - .5; Y = ((1 - np.arcsinh(np.tan(np.radians(LA))) / math.pi) / 2 - u.y0) / (u.y1 - u.y0) * hh - .5
            A = map_coordinates(A, [Y, X], order=1, mode='nearest'); vann = gaussian_filter(((T[..., 2] - T[..., 0] > .085) & (T.mean(-1) < .27)).astype('f4'), .8) > .5; sjo, _ = label(~((A > 2.4) & (H > .3)) | vann); land = gaussian_filter((sjo != sjo[5, 5]).astype('f4'), 1.2) > .5; H = np.where(land, np.maximum(A, 1), np.minimum(H, -1.)); D = np.minimum(H, 0); H = np.where(land, H, gaussian_filter(D, 9) - 2)
            g = T.mean(-1, keepdims=True); C = ramme(H, GRUS) ** (1 / 2.2); T = np.where(land[..., None], C * (.72 + .9 * np.clip(g - .12, 0, .5)), T)
        B, land = maal(H, T, m, over, oy=1 if n == 'kongsoya' else 0 if n == 'svalbard' else 120, glatt=1.2 if n == 'fjern' else 3, **(dict(metning=1., lyshet=.2) if n == 'kongsoya' else dict(lyshet=.17, metning=.72) if n == 'graso' else dict(lyshet=.168, metning=.78) if n == 'roslagen' else {}))
        if n in ('fjern', 'roslagen'): v = vatn(T, H, m, *((120,) if n == 'fjern' else (12, .5)))[..., None]; B = B * (1 - v) + ramme(np.full(H.shape, -250.), DYP) * v
        lagre(srgb(B), n, q)

# ── Himalaya: snittet går rett nord gjennom Mount Everest, og kartet ligger med vest opp, for kameraet ser mot vest ──
ASIA = dict(lo0=86.925, la0=27.988, x0=-640., x1=700., y0=-14., y1=440.)
def asia(w=1700, n=560, q=42):
    N = ASIA; h = round(w * (N['y1'] - N['y0']) / (N['x1'] - N['x0'])); km = (N['x1'] - N['x0']) / w; f = f'{RAA}/asia-{w}.npz'; X, Y = np.meshgrid(N['x0'] + (np.arange(w) + .5) * km, N['y1'] - (np.arange(h) + .5) * km)
    if not os.path.exists(f): LO, LA = tilbake(-Y, X, N['lo0'], N['la0']); np.savez(f, H=prov(LO, LA, 8, 'hoyde', km), T=prov(LO, LA, 8, 'bilde', km))
    from scipy.ndimage import gaussian_filter
    d = np.load(f); H, T = np.maximum(d['H'], 1), d['T']; J = jevne(*tilbake(-Y, X, N['lo0'], N['la0'])); k = np.clip(1.6 - gaussian_filter(H, 10 / km) / 900, 0, 1)[..., None]  # skjøtene i satellittbildet jevnes ut på slettene
    glatt = lambda A: np.stack([gaussian_filter(A[..., i], 5 / km) for i in range(3)], -1); T = T * (1 - k) + k * np.clip(T / (glatt(T) + .02) * (glatt(J) + .02), 0, 1); B, _ = maal(H, T, km * 1000, 3.6, lyshet=.17); lagre(srgb(B), 'asia', q); lagrehoyder(H, 9000, 'asia', n)
    i = np.abs(Y[:, 0]).argmin(); print('snittet hver 50. km:', [(int(s), int(H[i - 3:i + 4, int((s - N['x0']) / km)].mean())) for s in range(-400, 501, 50)], 'høyeste', int(H[i - 3:i + 4].max()), 'platået', int(H[i - 20:i + 20, int((120 - N['x0']) / km):int((420 - N['x0']) / km)].mean()))

# ── Tegnede flater i centimeter: klippen, pælen i Måløy og kaia i Oslo ──────
def stoy(rng, form, cy, cx, ppc, okt=4, avtak=.52):
    """Myk støy med flater på omtrent cy × cx centimeter, middel 0 og spredning rundt 1."""
    from scipy.ndimage import map_coordinates
    A = np.zeros(form, 'f4'); a = 1.; Y, X = np.meshgrid(np.arange(form[0]) / ppc, np.arange(form[1]) / ppc, indexing='ij')
    for o in range(okt): G = rng.standard_normal((int(form[0] / ppc / cy * 2 ** o) + 6, int(form[1] / ppc / cx * 2 ** o) + 6)); A += a * map_coordinates(G, [Y / cy * 2 ** o + 2, X / cx * 2 ** o + 2], order=3, mode='nearest').astype('f4'); a *= avtak
    return A / A.std()
def gli(x, a, b): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def korn(rng, form, px, farger, andel, dempet=.5):
    """Mineralkornene i granitt: tilfeldige korn på px piksler."""
    from scipy.spatial import cKDTree
    h, w = form; ny, nx = int(h / px) + 2, int(w / px) + 2; P = (np.stack(np.meshgrid(np.arange(ny), np.arange(nx), indexing='ij'), -1).reshape(-1, 2) + rng.random((ny * nx, 2)) - .5) * px
    K = cKDTree(P).query(np.stack(np.meshgrid(np.arange(h), np.arange(w), indexing='ij'), -1).reshape(-1, 2), workers=2)[1]; F = (np.array(farger)[rng.choice(len(farger), len(P), p=andel)] * (1 + .13 * rng.standard_normal((len(P), 1)))).clip(0, 1); A = F[K].reshape(h, w, 3) ** 2.2; return (A * (1 - dempet) + A.mean((0, 1)) * dempet).astype('f4')
def belys(z, ppc, retning=(.56, .50, .66), langt=34, myk=5):
    """Lys på en flate der z er centimeter ut fra veggen. Lyset kommer ovenfra og fra høyre."""
    from scipy.ndimage import gaussian_filter, map_coordinates
    L = np.array(retning) / np.linalg.norm(retning); gy, gx = np.gradient(z * ppc); n = np.sqrt(gx ** 2 + gy ** 2 + 1); l = np.clip((-gx * L[0] + gy * L[1] + L[2]) / n, 0, None); b = np.hypot(L[0], L[1]); S = np.ones_like(z); Y, X = np.meshgrid(np.arange(z.shape[0], dtype='f4'), np.arange(z.shape[1], dtype='f4'), indexing='ij')
    for i in range(1, langt): d = i * 1.5; S = np.minimum(S, np.clip(1 - (map_coordinates(z, [Y - d * L[1] / b, X + d * L[0] / b], order=1, mode='nearest') - z - d * L[2] / b / ppc) / .45, 0, 1))
    k = np.clip(1 + (z - gaussian_filter(z, myk * ppc)) * .05, .45, 1.12); return (.30 * k + .98 * l * gaussian_filter(S, .7) * k).astype('f4')
def lagflate(B, a, navn, q): f = f'{UT}/bilder/landet-stiger-{navn}.webp'; Image.fromarray(np.dstack([srgb(B), (np.clip(a, 0, 1) * 255).astype('u1')])).save(f, quality=q, method=6, alpha_quality=70); print(navn, B.shape, os.path.getsize(f) // 1024, 'kB')
ROD = [(.79, .53, .44), (.87, .76, .68), (.62, .57, .56), (.25, .21, .21)]; GRA = [(.66, .65, .64), (.82, .81, .79), (.52, .51, .52), (.22, .22, .23)]

def klippe(q=60):
    """400 × 250 cm rødlig granitt. Null er havet i 2020, 60 cm over bunnen av bildet."""
    from scipy.ndimage import gaussian_filter
    p = 3.6; h, w = 900, 1440; g = np.random.default_rng(7); Y, X = np.meshgrid(190 - (np.arange(h) + .5) / p, (np.arange(w) + .5) / p, indexing='ij'); s = lambda *a, **k: stoy(g, (h, w), *a, p, **k)
    z = 4.2 * s(130, 150, okt=3) + 1.3 * s(34, 40) + .42 * s(9, 11) + .13 * s(2.2, 2.6, okt=3); slit = s(22, 26, okt=3); rust = np.zeros((h, w), 'f4')
    for x0, y0, v, hopp, rille, fra, til in [(96, 60, 84, 6.5, 2.6, -99, 999), (226, 60, 97, -4.5, 2.2, 40, 999), (352, 60, 81, 3.5, 1.8, -99, 120), (0, 166, 7, -6., 2.4, -9, 999), (226, 30, -5, 2.6, 1.3, 226, 352), (0, 52, 4, 3.4, 1.6, -9, 96), (96, 118, -3, -3., 1.5, 96, 226)]:
        c, n = math.cos(math.radians(v)), math.sin(math.radians(v)); d = -(X - x0) * n + (Y - y0) * c + 1.1 * slit; t = X if abs(v) < 45 else Y; m = gli(t, fra - 2, fra + 6) * (1 - gli(t, til - 6, til + 2)); z += m * (hopp * .5 * np.tanh(d / .55) - rille * np.exp(-(d / .6) ** 2)); rust += m * np.exp(-np.clip(-d, 0, 99) / 16) * (d < 1.5)
    e = 388 + 5 * s(46, 400, okt=3)[:, :1] + np.zeros((h, w)); kant = e - X; z -= 15 * np.exp(-np.clip(kant, 0, 99) / 8.5); L = belys(z, p)
    A = korn(g, (h, w), 3.4, ROD, [.47, .23, .20, .10], .46); A *= (1 - .30 * gli(s(150, 9), .1, 1.7))[..., None]; A *= np.array([1, 1, 1]) - (.42 * gli(rust * (.6 + .5 * s(20, 7)), .25, 1.1))[..., None] * np.array([.42, .78, 1.]); A *= (1 + .07 * s(60, 60))[..., None]
    lav = gli(s(13, 13) + .55 * s(3, 3) + (Y - 165) / 42, .55, .95); A = A * (1 - .8 * lav[..., None]) + .8 * lav[..., None] * np.array([.36, .38, .30]) * (1 + .16 * s(1.3, 1.3, okt=2))[..., None]
    gul = gli(s(7, 7) + .5 * s(2, 2) + (Y - 176) / 50, 1.5, 1.8); A = A * (1 - .85 * gul[..., None]) + .85 * gul[..., None] * np.array([.62, .30, .035]) * (1 + .2 * s(1.1, 1.1, okt=2))[..., None]
    alge = gli(-Y + 5 * s(12, 12), 0, 22)[..., None] * .78; A = A * (1 - alge) + alge * np.array([.07, .085, .035]); lagflate(A * L[..., None] * np.array([1.07, 1.0, .92]) * 1.12, gaussian_filter((kant > 0).astype('f4'), .8), 'klippe', q)

def brygger(q=66):
    """To flater på 92 × 122 cm: en trepæl under ei brygge (Måløy) og ei steinkai (Oslo). Null er havet i 1960."""
    from scipy.ndimage import gaussian_filter
    p = 6.; h, w = 732, 552; Y, X = np.meshgrid(62 - (np.arange(h) + .5) / p, (np.arange(w) + .5) / p, indexing='ij')
    g = np.random.default_rng(3); s = lambda *a, **k: stoy(g, (h, w), *a, p, **k); R = 17.5; t = (X - 46 + .5 * s(60, 400, okt=2)) / R; inne = np.abs(t) < 1; c = np.sqrt(np.clip(1 - t ** 2, 0, 1)); ned = s(90, .75, okt=3); z = R * c + .17 * ned + .1 * s(3, 2); sprekk = gli(s(70, 2.3, okt=2), 1.5, 2.1); z -= 1.1 * sprekk
    dekk = Y > 46 + .25 * s(400, 30, okt=2); z = np.where(dekk, 21 + .2 * s(.9, 70, okt=3) - 1.6 * np.exp(-((Y - 54.5) / .35) ** 2), z); L = belys(z, p, langt=60, myk=3); A = np.array([.30, .235, .175]) * (1 + .20 * ned + .07 * s(7, 3))[..., None]; A = np.where(dekk[..., None], np.array([.35, .29, .225]) * (1 + .18 * s(.7, 60, okt=3))[..., None], A); A *= (1 - .6 * sprekk * ~dekk)[..., None]
    alge = gli(7 - Y + 2.5 * s(9, 4), 0, 9)[..., None] * .8; A = A * (1 - alge) + alge * np.array([.055, .075, .025]); rur = (gli(s(1.1, 1.1, okt=1), 1.25, 1.6) * gli(3 - Y + 2 * s(8, 8), 0, 10))[..., None] * .85; A = A * (1 - rur) + rur * np.array([.55, .54, .48]); lagflate(A * L[..., None] * np.array([1.06, 1., .93]) * 1.5, np.where(dekk, 1, gaussian_filter(inne.astype('f4'), 1)), 'pael', q)
    g = np.random.default_rng(11); s = lambda *a, **k: stoy(g, (h, w), *a, p, **k); z = np.zeros((h, w), 'f4'); blokk = np.zeros((h, w), 'f4'); rad = [(47, 90), (17, 47), (-13, 17), (-43, -13), (-90, -43)]
    for i, (u, o) in enumerate(rad):
        kant = np.minimum(Y - u, o - Y)
        for j, x0 in enumerate({0: [-40, 80, 200], 1: [-32, 21, 72, 130], 2: [-8, 49, 110], 3: [-38, 14, 70, 130], 4: [-10, 44, 100]}[i][:-1]): x1 = {0: [-40, 80, 200], 1: [-32, 21, 72, 130], 2: [-8, 49, 110], 3: [-38, 14, 70, 130], 4: [-10, 44, 100]}[i][j + 1]; d = np.minimum(kant, np.minimum(X - x0, x1 - X)) + .35 * s(5, 5, okt=2); m = d > 0; z = np.where(m, gli(d, 0, 2.6) * (3.2 if i else 6) + g.normal(0, .5), z); blokk = np.where(m, g.normal(0, .09), blokk)
    z += (.55 * s(12, 12) + .2 * s(2.5, 2.5)) * (z > 1); L = belys(z, p, langt=40, myk=3); fuge = gli(z, .3, 1.6); A = korn(g, (h, w), 3.6, GRA, [.42, .24, .24, .10], .5) * (.86 + blokk)[..., None]; A = A * fuge[..., None] + (1 - fuge[..., None]) * np.array([.17, .155, .135]); A *= (1 - .3 * gli(s(70, 5), .3, 1.8))[..., None]
    alge = gli(5 - Y + 2.6 * s(9, 7), 0, 9)[..., None] * .82; A = A * (1 - alge) + alge * np.array([.06, .08, .03]); lagflate(A * L[..., None] * np.array([1.05, 1., .94]) * 1.06, np.ones((h, w)), 'kai', q)
if __name__ == '__main__': globals()[sys.argv[1]](*[int(a) if a.isdigit() else a for a in sys.argv[2:]])
