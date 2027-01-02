"""Kart og kurver til «Hvor startet jordskjelvet?»: RAA=/en/mappe python3 episenter.py kart|kurver [navn …]

`kart` trenger pillow, scipy og numba, `kurver` trenger obspy.
Kartene er satellittbilder (Sentinel-2 cloudless 2016) med skygge fra høydedataene (Terrain Tiles), og havbunn farget etter dybde.
Alle ligger i Web Mercator, så figuren kan zoome sømløst fra verden og inn til stedet."""
import json, math, os, sys
import numpy as np
HER = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HER, '../kartoppgaver'))
if sys.argv[1:2] == ['kurver']: RAA = os.environ.get('RAA', 'raa')
else:
    from PIL import Image
    from terreng import RAA, S, dem, mx, my
    from relieff import himmel, lys, ramme, skygge
UT = os.path.join(HER, '../../assets/geography/indreoppgaver')
EOX = 'https://tiles.maps.eox.at/wmts/1.0.0/s2cloudless_3857/default/g/{z}/{y}/{x}.jpg'
# navn: (lengde fra, til, bredde nord, sør, piksler på tvers, webp-kvalitet, overhøyning, glatting av havbunnen, minste øy i km2). Lengder over 180 er på andre siden av datolinja.
K = dict(verden=(80, 262, 22, -68.5, 1500, 74, 14, .9, 0), land=(160, 186, -32.5, -50, 1500, 72, 3.6, 1.6, 0), kart=(168.4, 175.4, -41.2, -46.2, 1700, 72, 1.9, 4, 6), by=(171.75, 173.2, -43.15, -43.98, 1600, 72, 1.5, 9, 4))
DYP = [(-9000, '#04152a'), (-5500, '#07223e'), (-4200, '#0a2f53'), (-3000, '#0e3d66'), (-1800, '#15507b'), (-700, '#20668f'), (-180, '#2f7ba0'), (-40, '#438fae'), (0, '#62a5ba')]
def bilde(x0, y0, x1, y1, w, h):
    """Satellittbildet, også over datolinja."""
    import io
    from concurrent.futures import ThreadPoolExecutor
    z = min(13, math.ceil(math.log2(w / (x1 - x0) / 256) - .25)); n = 2 ** z * 256; a, b, c, d = int(x0 * n) // 256, int(y0 * n) // 256, int(x1 * n) // 256, int(y1 * n) // 256
    def hent(t):
        f = f'{RAA}/s2/{z}/{t[0] % 2 ** z}-{t[1]}.jpg'
        if not os.path.exists(f):
            r = S.get(EOX.format(z=z, x=t[0] % 2 ** z, y=t[1]), timeout=60); r.raise_for_status(); os.makedirs(os.path.dirname(f), exist_ok=True); open(f, 'wb').write(r.content)
        return Image.open(f).convert('RGB')
    T = [(x, y) for y in range(b, d + 1) for x in range(a, c + 1)]; A = Image.new('RGB', ((c - a + 1) * 256, (d - b + 1) * 256))
    with ThreadPoolExecutor(12) as e:
        for (x, y), i in zip(T, e.map(hent, T)): A.paste(i, ((x - a) * 256, (y - b) * 256))
    return np.asarray(A.crop((round(x0 * n) - a * 256, round(y0 * n) - b * 256, round(x1 * n) - a * 256, round(y1 * n) - b * 256)).resize((w, h), Image.LANCZOS), 'f4') / 255
def tegn(H, T, m, over, glatt, oy):
    """H høyde, T satellittbilde, m meter per piksel. Lyset kommer fra nordvest."""
    from scipy.ndimage import gaussian_filter, label
    P = (np.maximum(H, -30) * over / m).astype('f4'); sk = himmel(P, 14, 90); L = .7 * lys(P, 315, 42) + .3 * lys(gaussian_filter(P, 4), 315, 40); S0 = skygge(P, 315, 38, 260)
    lyst = .34 * sk[..., None] ** 1.3 * np.array([.92, .98, 1.1]) + .8 * (L * (.35 + .65 * S0))[..., None] * np.array([1.06, 1., .9])
    G = T ** 2.2; g = G.mean(-1, keepdims=True); land = H > .5
    if oy: L1, n1 = label(land); land &= np.bincount(L1.ravel())[L1] > oy * 1e6 / m ** 2  # små feil i høydene langs kysten er ikke øyer
    G = G * (.15 / max(1e-3, float(np.exp(np.log(G.mean(-1)[land] + 2e-3).mean())))) ** .9; B = (1 - np.exp(-G * lyst * 1.7)) * np.array([1.01, .97, .95]); b = B.mean(-1, keepdims=True); B = b + (B - b) * .86
    sjo = np.where(land, 0, H); vekt = gaussian_filter((~land).astype('f4'), glatt) + 1e-3; G3 = np.minimum(gaussian_filter(np.minimum(sjo, 0), glatt) / vekt, 0)  # havbunnen glattes uten å trekke inn land
    Q = (G3 * over * .6 / m).astype('f4'); D = ramme(G3, DYP) * (.5 + .5 * np.clip(.35 + .65 * lys(Q, 315, 45), .2, 1.5))[..., None] * 1.06
    kyst = np.clip((gaussian_filter(land.astype('f4'), .7) - .5) * 3 + .5, 0, 1)[..., None]
    return (np.clip(D * (1 - kyst) + B * kyst, 0, 1) ** (1 / 2.2) * 255).astype('u1')
def kart(navn, skala=1, ut=None):
    a, b, n, s, w, q, over, glatt, oy = K[navn]; w = round(w * skala); x0, x1, y0, y1 = mx(a), mx(b), my(n), my(s); H, z = dem(x0, y0, x1, y1, w); h = H.shape[0]
    if z > 9: D = dem(x0, y0, x1, y1, w, 9)[0]; H = np.where(H > .5, H, np.minimum(D, 0))  # de fineste flisene har ikke havdyp her
    m = (x1 - x0) * 40075016.7 * math.cos(math.radians((n + s) / 2)) / w; B = tegn(H, bilde(x0, y0, x1, y1, w, h), m, over, glatt, oy); f = ut or f'{UT}/bilder/episenter-{navn}.webp'; os.makedirs(os.path.dirname(f), exist_ok=True)
    Image.fromarray(B).save(f, quality=q, method=6); print(navn, 'z', z, B.shape, round(m), 'm', os.path.getsize(f) // 1024, 'kB', [round(v, 6) for v in (x0, x1, y0, y1)])
# ── Kurver ──────────────────────────────────────────────────────────────────
# navn: (stasjon, start og slutt i sekunder etter at skjelvet startet, retning). Alle er akselerasjonsmålere, for de vanlige seismometrene slo helt ut eller sviktet.
KURVER = dict(LTZ=(8, 58, 'E'), TRCS=(13, 63, 'N'), RPZ=(12, 62, 'N'))
START = '2011-02-21T23:51:42'
LAGER = 'https://geonet-open-data.s3-ap-southeast-2.amazonaws.com/'
PROD = LAGER + 'seismic-products/strong-motion/volume-products/'
def hent(url, f):
    import requests
    f = f'{RAA}/{f}'
    if not os.path.exists(f): r = requests.get(url, timeout=90); r.raise_for_status(); os.makedirs(os.path.dirname(f) or '.', exist_ok=True); open(f, 'wb').write(r.content)
    return f
def v2a(f):
    """GeoNets ferdige målinger (V2A): [(retning i grader, akselerasjon i mm/s2)], tidssteg og start i sekunder etter hel time."""
    L = open(f, encoding='latin-1').read().split('\n'); i = 0; ut = []
    while i < len(L) and L[i].startswith('Corrected'):
        I = [[int(l[j:j + 8]) for j in range(0, 80, 8)] for l in L[i + 16:i + 20]]; F = [[float(l[j:j + 8]) for j in range(0, len(l.rstrip()), 8)] for l in L[i + 20:i + 26]]
        n, dt = I[3][3], F[2][5]; start = I[3][8] * 60 + I[3][9] / 1000 - F[2][1]; k = i + 26; r = -(-n // 10)
        q = L[i + 12].split()[1]; g = dict(N=0, E=90, S=180, W=270).get(q); g = 0 if q == 'UP' else g if g is not None else (int(q[1:-1]) if q[-1] == 'E' else 360 - int(q[1:-1])) if q[0] == 'N' else 180 - int(q[1:-1]) if q[-1] == 'E' else 180 + int(q[1:-1])
        ut.append((g, np.array([float(l[j:j + 8]) for l in L[k:k + r] for j in range(0, len(l.rstrip()), 8)][:n]))); i = k + 3 * r
    return ut, dt, start
def vannrett(u, vei):
    """Regner om de to vannrette målerne til øst- eller nordretning."""
    (a, x), (b, y) = [(math.radians(r), v) for r, v in u[:2]]; n = min(len(x), len(y)); A = np.linalg.inv(np.array([[math.sin(a), math.cos(a)], [math.sin(b), math.cos(b)]])); return A[0 if vei == 'E' else 1] @ np.vstack([x[:n], y[:n]])
def kurve(navn):
    import obspy; from scipy.signal import butter, sosfiltfilt
    a, b, vei = KURVER[navn]
    if navn == 'RPZ':
        t0 = obspy.UTCDateTime(START); tr = obspy.read(hent(f'{LAGER}waveforms/miniseed/2011/2011.052/RPZ.NZ/2011.052.RPZ.20-HN{vei}.NZ.D', f'2011.052.RPZ.20-HN{vei}.NZ.D')).merge(method=1)[0].trim(t0 - 12, t0 + 110)
        x = tr.data.astype(float); fs = tr.stats.sampling_rate; t = np.arange(len(x)) / fs + (tr.stats.starttime - t0)
    else: u, dt, st = v2a(hent(f'{PROD}2011/02_Feb/2011-02-21_235142/Vol2/data/20110221_235142_{navn}.V2A', f'{navn}.V2A')); x = vannrett(u, vei); fs = 1 / dt; t = np.arange(len(x)) * dt + st - (51 * 60 + 42)
    x = sosfiltfilt(butter(3, [.4, 8], 'bp', fs=fs, output='sos'), x - x[:int(fs * 3)].mean()); g = np.arange(a, b, .02); return dict(t0=a, y=np.interp(g, t, x))
def byen(aar, mappe, fil, start, k):
    """Måleren i Botanisk hage midt i byen (CBGS), to skjelv i samme målestokk."""
    u, dt, _ = v2a(hent(f'{PROD}{mappe}/Vol2/data/{fil}_CBGS.V2A', f'byen/{aar}-CBGS.V2A')); x = u[k][1]; n = int(start / dt); return dict(t0=0, y=x[n:n + round(32 / dt)] / 9806.65, g=round(float(np.abs(x).max() / 9806.65), 3))
def plategrense():
    """Grensa mellom den australske plata og Stillehavsplata, fra Tonga til sør for New Zealand (PB2002, alt med i den fysiske jordkloden)."""
    from heapq import heappop, heappush
    deler = json.load(open(os.path.join(HER, '../../assets/geography/physical-globe/plates.json')))['plates']; N = {}
    for deling in deler[1:3]:  # bare kollisjons- og glidegrenser, så linja følger dyphavsgropa og ikke sprekken bak den
        for l in deling:
            p = (np.cumsum(np.array(l).reshape(-1, 2), 0) / 1e4).round(2); p[:, 0] %= 360; p = [tuple(map(float, q)) for q in p]
            for a, b in zip(p, p[1:]): d = math.hypot(a[0] - b[0], a[1] - b[1]); N.setdefault(a, []).append((d, b)); N.setdefault(b, []).append((d, a))
    for a in [a for a in N if len(N[a]) == 1]:  # små hull mellom delene
        for b in list(N):
            d = math.hypot(a[0] - b[0], a[1] - b[1])
            if 0 < d < .2: N[a].append((d, b)); N[b].append((d, a))
    naer = lambda q: min(N, key=lambda a: math.hypot(a[0] - q[0], a[1] - q[1])); start, slutt = naer((186.59, -14.58)), naer((161.23, -61.46)); ko, sett = [(0, start, [start])], set()
    while ko:
        d, a, vei = heappop(ko)
        if a == slutt: return [v for p in vei for v in p]
        if a in sett: continue
        sett.add(a)
        for e, b in N[a]: heappush(ko, (d + e, b, vei + [b]))
def kurver():
    import base64
    ut = {n: kurve(n) for n in KURVER}; ut['CBGS10'] = byen(2010, '2010/09_Sep/2010-09-03_163541', '20100903_163541', 16.5, 0); ut['CBGS11'] = byen(2011, '2011/02_Feb/2011-02-21_235142', '20110221_235142', 12.5, 0)
    for n, k in ut.items(): m = 1 if 'g' in k else float(np.abs(k['y']).max()); k['y'] = base64.b64encode(np.round(k['y'] / m * 32000).astype('<i2').tobytes()).decode()
    f = f'{UT}/data/episenter-data.json'; json.dump(dict(hz=50, kurver=ut, plategrense=plategrense()), open(f, 'w'), separators=(',', ':')); print(f, os.path.getsize(f) // 1024, 'kB')
if __name__ == '__main__':
    if sys.argv[1] == 'kurver': kurver()
    if sys.argv[1] == 'kart':
        for n in sys.argv[2:] or K: kart(n)
