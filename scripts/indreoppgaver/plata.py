"""Kart og tall til «Skjelvene avslører plata»: RAA=/mappe/for/kartfliser SKJELV=m5.csv VULKAN=gvp_world.kml python3 plata.py kart|klode|data

`kart` lager kartbiten ved Tonga og høydene i den, `klode` lager halvkula den zoomes inn fra, og `data` lager skjelvene, snittene og vulkanene.
Alt ligger i samme rutenett: kilometer fra midten av kartbiten (avstandstro projeksjon), dreid så dyphavsgropa står loddrett i bildet.
Skjelvene er USGS-skjelv med styrke 5 eller mer 1994–2023. De med dyp nøyaktig 10, 33 eller 35 km tas bort, for det er standardverdier og ikke målinger."""
import csv, json, math, os, re, sys
import numpy as np
HER = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HER, '../kartoppgaver')); UT = os.path.join(HER, '../../assets/geography/indreoppgaver')
R = 6371.0
DREI = 19.0                       # så mange grader er nord dreid mot venstre i bildet
BIT = (590, 395)                  # halve bredden og høyden på kartbiten eleven løfter, i km
RUTE = (975, 575)                 # det samme for hele kartbildet
SNITT = dict(tonga=(-23.0, 185.34, 293, 100), japan=(38.5, 144.2, 290, 170), marianene=(19.0, 147.9, 262, 100))  # start ved gropa, retning, bredde til hver side
rad = np.radians
def framover(la, lo, la0, lo0):
    """Avstandstro projeksjon: kilometer mot øst og nord fra (la0, lo0)."""
    a, p, d = rad(la), rad(la0), rad(np.asarray(lo, float) - lo0); c = np.arccos(np.clip(np.sin(p) * np.sin(a) + np.cos(p) * np.cos(a) * np.cos(d), -1, 1)); k = np.where(c < 1e-9, 1, c / np.maximum(np.sin(c), 1e-12)) * R
    return k * np.cos(a) * np.sin(d), k * (np.cos(p) * np.sin(a) - np.sin(p) * np.cos(a) * np.cos(d))
def tilbake(e, n, la0, lo0):
    r = np.hypot(e, n); c = r / R; p = rad(la0); r = np.maximum(r, 1e-9); la = np.arcsin(np.clip(np.cos(c) * np.sin(p) + n * np.sin(c) * np.cos(p) / r, -1, 1))
    return np.degrees(la), lo0 + np.degrees(np.arctan2(e * np.sin(c), r * np.cos(p) * np.cos(c) - n * np.sin(p) * np.sin(c)))
C, S_ = math.cos(rad(DREI)), math.sin(rad(DREI))
def drei(e, n): return e * C - n * S_, e * S_ + n * C
def dreitilbake(u, v): return u * C + v * S_, -u * S_ + v * C
MIDT = tuple(float(x) for x in tilbake(*dreitilbake(-290, -65), -23.0, 185.34))  # midten av kartbiten, regnet fra gropa ved 23 grader sør
def uv(la, lo): return drei(*framover(la, lo, *MIDT))
def geo(u, v): return tilbake(*dreitilbake(u, v), *MIDT)
# ── Kart ────────────────────────────────────────────────────────────────────
DYP = [(-10800, '#01060f'), (-8500, '#031225'), (-6200, '#07213c'), (-5000, '#0a2e50'), (-3600, '#0f4068'), (-2300, '#175680'), (-1100, '#256f97'), (-350, '#3a8aab'), (-60, '#58a3bb'), (0, '#74b6c6')]
def prov(slag, z, la, lo):
    """Høyder («dem») eller satellittbilde («s2») i vilkårlige punkter, lest av fra kartfliser i Web Mercator."""
    import io; from concurrent.futures import ThreadPoolExecutor; from scipy.ndimage import map_coordinates; from PIL import Image; from terreng import RAA, S, flis
    X = ((lo + 180) / 360) * 2 ** z * 256; Y = (1 - np.arcsinh(np.tan(rad(np.clip(la, -85, 85)))) / math.pi) / 2 * 2 ** z * 256; x0, x1, y0, y1 = int(X.min() // 256), int(X.max() // 256), max(0, int(Y.min() // 256)), min(2 ** z - 1, int(Y.max() // 256))
    def hent(t):
        x, y = t[0] % 2 ** z, t[1]
        if slag == 'dem': return flis(z, x, y)[..., None]
        f = f'{RAA}/s2/{z}/{x}-{y}.jpg'
        if not os.path.exists(f):
            r = S.get(f'https://tiles.maps.eox.at/wmts/1.0.0/s2cloudless_3857/default/g/{z}/{y}/{x}.jpg', timeout=60); r.raise_for_status(); os.makedirs(os.path.dirname(f), exist_ok=True); open(f, 'wb').write(r.content)
        return np.asarray(Image.open(f).convert('RGB'), 'f4') / 255
    T = [(x, y) for y in range(y0, y1 + 1) for x in range(x0, x1 + 1)]; A = np.zeros(((y1 - y0 + 1) * 256, (x1 - x0 + 1) * 256, 1 if slag == 'dem' else 3), 'f4')
    with ThreadPoolExecutor(12) as e:
        for (x, y), f in zip(T, e.map(hent, T)): A[(y - y0) * 256:(y - y0 + 1) * 256, (x - x0) * 256:(x - x0 + 1) * 256] = f
    k = [np.clip(Y - y0 * 256 - .5, 0, A.shape[0] - 1), np.clip(X - x0 * 256 - .5, 0, A.shape[1] - 1)]; B = np.stack([map_coordinates(A[..., i], k, order=1, mode='nearest') for i in range(A.shape[2])], -1); return B[..., 0] if slag == 'dem' else B
def tegn(H, T, m, over, glatt=1.0, oy=0, isbrem=False):
    """Havbunn farget etter dyp og land fra satellittbilder, med lys fra nordvest. H i meter, m = meter per piksel."""
    from scipy.ndimage import gaussian_filter, label; from relieff import himmel, lys, ramme, skygge
    land = (H > .5) | isbrem
    if oy: L1, _ = label(land); land &= np.bincount(L1.ravel())[L1] > oy
    G = gaussian_filter(H, glatt); P = (G * over / m).astype('f4'); hi = himmel(P, 16, 70); L = .62 * lys(P, 315, 40) + .38 * lys(gaussian_filter(P, 5), 315, 36); sk = skygge(P, 315, 30, 160)
    lyst = (.2 + .3 * hi ** 1.6 + .62 * L ** 1.25 * (.55 + .45 * sk))[..., None]; D = ramme(np.minimum(G, 0), DYP) * lyst * np.array([.97, 1.02, 1.05])
    F = T ** 2.2; F = F * (.13 / max(1e-3, float(np.exp(np.log(F.mean(-1)[land] + 2e-3).mean())))) ** .85; B = (1 - np.exp(-F * lyst * 1.55)) * np.array([1.0, .98, .95])
    kyst = np.clip((gaussian_filter(land.astype('f4'), .55) - .5) * 2.4 + .5, 0, 1)[..., None]; return (np.clip(D * (1 - kyst) + B * kyst, 0, 1) ** (1 / 2.2) * 255).astype('u1')
def kart(px=1.3):
    from PIL import Image
    w, h = round(2 * RUTE[0] / px), round(2 * RUTE[1] / px); U, V = np.meshgrid((np.arange(w) + .5) * px - RUTE[0], RUTE[1] - (np.arange(h) + .5) * px); la, lo = geo(U, V); H = prov('dem', 7, la, lo); B = tegn(H, prov('s2', 7, la, lo), px * 1000, 5.5)
    f = f'{UT}/bilder/plata-kart.webp'; Image.fromarray(B).save(f, quality=76, method=6); print(f, B.shape, os.path.getsize(f) // 1024, 'kB', 'høyder', H.min(), H.max())
    n, k = 296, 198; u, v = np.meshgrid(np.linspace(-BIT[0], BIT[0], n), np.linspace(BIT[1], -BIT[1], k)); from scipy.ndimage import gaussian_filter, map_coordinates
    G = map_coordinates(gaussian_filter(H, 1.3), [(RUTE[1] - v) / px - .5, (u + RUTE[0]) / px - .5], order=1); g = np.clip((G + 11000) / 12750 * 255, 0, 255).round().astype('u1')  # 0 er 11 000 m under havet, og ett trinn er 50 m
    f = f'{UT}/bilder/plata-hoyde.webp'; Image.fromarray(np.dstack([g] * 3)).save(f, quality=92, method=6); print(f, g.shape, os.path.getsize(f) // 1024, 'kB')
def klode(w=1100, maks=110):
    """Halvkula og litt til rundt Tonga, i samme projeksjon og med samme farger som kartbiten."""
    from PIL import Image
    r = maks * math.pi / 180 * R; U, V = np.meshgrid((np.arange(w) + .5) / w * 2 * r - r, r - (np.arange(w) + .5) / w * 2 * r); inne = np.hypot(U, V) < r; la, lo = geo(np.where(inne, U, 0), np.where(inne, V, 0)); lo = np.mod(lo, 360)
    H, T = prov('dem', 4, la, lo), prov('s2', 3, la, lo); B = tegn(H, T, 2 * r / w * 1000, 13, .7, 6, (la < -62) & (T.mean(-1) > .55)); B[~inne] = 0; f = f'{UT}/bilder/plata-klode.webp'; Image.fromarray(B).save(f, quality=78, method=6); print(f, B.shape, os.path.getsize(f) // 1024, 'kB')
# ── Tall ────────────────────────────────────────────────────────────────────
def skjelv():
    """[bredde, lengde 0–360, dyp, styrke] i den rekkefølgen de kom, uten skjelvene med standarddyp."""
    A = [(r['time'], float(r['lat']), float(r['lon']) % 360, float(r['depth']), float(r['mag'])) for r in csv.DictReader(open(os.environ['SKJELV']))]; A.sort(key=lambda r: r[0]); return [r[0] for r in A if r[3] not in (10, 33, 35)], np.array([r[1:] for r in A if r[3] not in (10, 33, 35)])
def langs(la, lo, navn):
    """Avstand fra gropa og avstand til siden for snittlinja, i km."""
    la0, lo0, az, _ = SNITT[navn]; n = (la - la0) * 111.2; e = (np.mod(lo, 360) - lo0) * 111.2 * np.cos(rad((la + la0) / 2)); a = rad(az); return e * np.sin(a) + n * np.cos(a), e * np.cos(a) - n * np.sin(a)
def linje(navn, x):
    la0, lo0, az, _ = SNITT[navn]; a = rad(az); la = la0 + x * np.cos(a) / 111.2; return la, lo0 + x * np.sin(a) / 111.2 / np.cos(rad((la + la0) / 2))
def vulkaner():
    t = open(os.environ['VULKAN'], encoding='utf-8', errors='replace').read(); return [(n, float(a), float(o)) for n, o, a in re.findall(r'<Placemark>\s*<name>(.*?)</name>.*?<LookAt>\s*<longitude>(.*?)</longitude>\s*<latitude>(.*?)</latitude>', t, re.S)]
def data():
    tid, A = skjelv(); u, v = uv(A[:, 0], A[:, 1]); m = (np.abs(u) <= BIT[0]) & (np.abs(v) <= BIT[1]); x, s = langs(A[:, 0], A[:, 1], 'tonga'); i = np.flatnonzero(m); a0 = 1994; inne = np.abs(s) <= SNITT['tonga'][3]
    ut = dict(midt=[round(q, 4) for q in MIDT], drei=DREI, bit=BIT, rute=RUTE, antall=int(m.sum()), skjelv=[[int(round(u[k])), int(round(v[k])), int(round(A[k, 2])), int(round(A[k, 3] * 10)), round(int(tid[k][:4]) + (int(tid[k][5:7]) - 1) / 12 - a0, 1), int(round(x[k])) if inne[k] else None] for k in i])
    gu, gv = uv(np.array([-23.0]), np.array([185.34])); d = rad(SNITT['tonga'][2]); ut['snitt'] = dict(fra=[round(float(gu[0]), 1), round(float(gv[0]), 1)], drei=SNITT['tonga'][2] - 270)
    print('i biten', m.sum(), 'i snittet ved 23 S', inne.sum(), 'av dem i biten', (inne & m).sum()); V = vulkaner(); vl, vo = np.array([q[1] for q in V]), np.array([q[2] for q in V]); ut['steder'] = {}
    for n, (la0, lo0, az, b) in SNITT.items():
        x, s = langs(A[:, 0], A[:, 1], n); k = (np.abs(s) <= b) & (x > -260) & (x < 1250) & (np.abs(A[:, 0] - la0) < 12); xv, sv = langs(vl, vo, n); kv = [(V[j][0], round(float(xv[j])), round(float(sv[j]))) for j in np.flatnonzero((np.abs(sv) <= b) & (xv > 50) & (xv < 600) & (np.abs(vl - la0) < 12))]
        X = np.arange(-400, 1301, 5.0); P = []
        for q in (-10, 0, 10): la, lo = linje(n, X); a = rad(az); P.append(prov('dem', 6, la - q * np.sin(a) / 111.2, lo + q * np.cos(a) / 111.2 / np.cos(rad(la0))))
        h = np.mean(P, 0); print(n, 'skjelv', k.sum(), 'dypest', A[k, 2].max(), 'gropa', X[np.argmin(np.where((X > -80) & (X < 120), h, 0))], round(h.min()), 'vulkaner', sorted(kv, key=lambda q: q[1]))
        ut['steder'][n] = dict(bunn=[int(round(q / 10)) * 10 for q in h], vulkaner=[q[1] for q in sorted(kv, key=lambda q: q[1])], **({} if n == 'tonga' else dict(skjelv=[[int(round(x[j])), int(round(A[j, 2])), int(round(A[j, 3] * 10))] for j in np.flatnonzero(k)])))
    f = f'{UT}/data/plata-data.json'; os.makedirs(os.path.dirname(f), exist_ok=True); json.dump(ut, open(f, 'w'), separators=(',', ':')); print(f, os.path.getsize(f) // 1024, 'kB')
if __name__ == '__main__': {'kart': kart, 'klode': klode, 'data': data}[sys.argv[1]]()
