"""Kart, bilder og tall til «Hvordan vet vi hva som er inni jorda?»: RAA=/en/mappe python3 jordas-indre.py kola|verden|stein|lokk|kant|modell

kola    fem satellittkart i Web Mercator, fra Nordkalotten og inn til borehullet på Kola (Sentinel-2 cloudless 2016, Terrain Tiles)
verden  jordas overflate til kloden, krympet fra assets/geography/physical-globe/
stein   berget rundt hullet, et bilde som kan gjentas i alle retninger. Laget av støy, ikke et foto
lokk    lokket over borehullet. Tegnet, ikke et foto
kant    høyder og dybder langs snittene, hvor langt fra skjelvet målestasjonene ligger, og riksgrensene i nord -> jordas-indre-data.js
        Grensene er fra Natural Earth 1:10 millioner: RAA/ne/ne_10m_admin_0_boundary_lines_land.shp
modell  farten til bølgene i jordmodellen AK135, glattet i mantelen. Trenger obspy. Tallene står i jordas-indre-baner.js"""
import json, math, os, sys
import numpy as np
HER = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [HER, os.path.join(HER, '../kartoppgaver')]
UT = os.path.join(HER, '../../assets/geography/indreoppgaver'); HVA = sys.argv[1] if len(sys.argv) > 1 else ''
HULL = (30.61, 69.3965)  # lengde, bredde
# navn: (kilometer bred, sideforhold, piksler, kvalitet, overhøyning, midtpunkt)
LAG = {'kola-0': (3000, 1.55, 1400, 56, 7, (26.5, 68.3)), 'kola-1': (520, 1.5, 840, 54, 4, None), 'kola-2': (150, 1.5, 800, 46, 2.2, None), 'kola-3': (45, 1.5, 800, 38, 1.4, None), 'kola-4': (13.5, 1.5, 860, 54, 1, None)}

def lagre(B, navn, q):
    from PIL import Image
    f = f'{UT}/bilder/jordas-indre-{navn}.webp'; os.makedirs(os.path.dirname(f), exist_ok=True); Image.fromarray((np.clip(B, 0, 1) * 255).astype('u1')).save(f, quality=q, method=6); print(navn, B.shape, os.path.getsize(f) // 1024, 'kB')

def farget(B):
    """Litt mer farge og kontrast, så tundraen ikke blir grå på nært hold."""
    g = B.mean(-1, keepdims=True); B = g + (B - g) * 1.3; return np.clip(.5 + (B - .47) * 1.16, 0, 1) * np.array([1.02, 1.01, .95])
def kola():
    from episenter import bilde, tegn
    from terreng import Utsnitt, dem
    for navn in sys.argv[2:] or LAG:
        km, forhold, w, q, over, midt = LAG[navn]; u = Utsnitt(*(midt or HULL), km, forhold); k = (u.x0, u.y0, u.x1, u.y1); H, z = dem(*k, w); h = H.shape[0]
        if z > 9: D = dem(*k, w, 9)[0]; H = np.where(H > .5, H, np.minimum(D, 0))
        B = tegn(H, bilde(*k, w, h), km * 1000 / w, over, 2, 0) / 255; lagre(np.where(H[..., None] > .5, farget(B), B), navn, q); print('  ', [round(v, 6) for v in (u.x0, u.x1, u.y0, u.y1)])

def verden():
    from PIL import Image
    A = np.asarray(Image.open(os.path.join(HER, '../../assets/geography/physical-globe/earth-relief-standard.webp')).convert('RGB').resize((1440, 720), Image.LANCZOS), 'f4') / 255; lagre(A, 'verden', 50)

# ── Tegnede flater ──────────────────────────────────────────────────────────
def stoy(n, b, fro, rett=(1, 1)):
    """Støy som kan gjentas kant i kant. b: hvor mye de store formene dominerer. rett: strekk langs x og y."""
    r = np.random.default_rng(fro); fx, fy = np.meshgrid(np.fft.fftfreq(n) * n * rett[0], np.fft.fftfreq(n) * n * rett[1]); k = np.hypot(fx, fy); k[0, 0] = 1
    A = np.fft.ifft2(np.fft.fft2(r.standard_normal((n, n))) * k ** -b * (k > .5)).real; return (A - A.mean()) / A.std()
def lys(H, styrke):
    """Skygge fra et høydekart, med lys fra oppe til venstre."""
    gy, gx = np.gradient(H * styrke); N = np.dstack([-gx, -gy, np.ones_like(H)]); N /= np.linalg.norm(N, axis=-1, keepdims=True); L = np.array([-.5, -.55, .67]); L /= np.linalg.norm(L); d = np.clip(N @ L, 0, 1); return d / L[2], np.clip(2 * d * N[..., 2] - L[2], 0, 1) ** 18
farge = lambda h: np.array([int(h[i:i + 2], 16) for i in (1, 3, 5)]) / 255
def bland(a, b, v): return a * (1 - v[..., None]) + b * v[..., None]
glatt = lambda x, a, b: np.clip((x - a) / (b - a), 0, 1) ** 2 * (3 - 2 * np.clip((x - a) / (b - a), 0, 1))
def stein():
    n = 512; stor, lag, fin = stoy(n, 1.15, 1), stoy(n, 1.2, 2, (.35, 1.5)), stoy(n, .45, 3); korn = stoy(n, .8, 4)
    B = bland(farge('#5d5650') * np.ones((n, n, 3)), farge('#7d736a'), glatt(stor * .5 + lag * .6, -1.2, 1.2)); B = bland(B, farge('#a08c80'), .55 * glatt(korn, .9, 1.9)); B = bland(B, farge('#38332f'), .6 * glatt(lag * .8 - korn * .5, .9, 2)); B = bland(B, farge('#b3aa9f'), .35 * glatt(fin + korn * .4, 1.9, 2.8))
    d, g = lys(korn * .5 + fin * .25 + lag * .4, .55); lagre(B * (.45 + .55 * d)[..., None], 'stein', 60)
def lokk():
    n = 600; y, x = (np.mgrid[:n, :n] + .5) / n * 2 - 1; r, v = np.hypot(x, y), np.arctan2(y, x); g, s, f = stoy(n, 1.8, 11), stoy(n, 1.1, 12), stoy(n, .5, 13)
    kant = lambda r0, b: glatt(r, r0 + b, r0 - b); H = .05 * g + .02 * s + .007 * f  # betong
    H = H * (1 - .5 * kant(.8, .01)) + .5 * kant(.8, .012) + .34 * kant(.52, .014); H += .13 * np.exp(-((r - .535) / .022) ** 2) * (1 + .5 * np.sin(v * 55 + 2 * g))  # flens, hette og sveis
    a = (v + math.pi / 12) % (math.pi / 6) - math.pi / 12; bx, by = r * np.cos(a) - .665, r * np.sin(a); t = np.arctan2(by, bx) + .3; hx = np.hypot(bx, by) * np.cos((t % (math.pi / 3)) - math.pi / 6) / math.cos(math.pi / 6); bolt = glatt(hx, .062, .052); skive = glatt(np.hypot(bx, by), .088, .08); H += .09 * skive + .3 * bolt - .1 * glatt(np.hypot(bx, by), .03, .01)
    metall = kant(.8, .008); rust = glatt(g * .7 + s * .5, -1.1, .9); R = bland(farge('#4b2c1d') * np.ones((n, n, 3)), farge('#9c5428'), rust); R = bland(R, farge('#c98244'), .5 * glatt(s + .6 * f, 1, 2.4)); R = bland(R, farge('#6a7069'), .55 * glatt(g - .5 * s, .55, 1.5) * (1 - bolt)); R *= (.86 + .1 * np.clip(f, -1.5, 1.5) * .5)[..., None]
    G = bland(farge('#77746b') * np.ones((n, n, 3)), farge('#a09b8f'), glatt(s * .6 + f * .3 + g * .3, -1.2, 1.4)); G = bland(G, farge('#8a5a38'), .6 * glatt(r + .05 * g, 1.1, .8)); G = bland(G, farge('#5c6546'), .5 * glatt(g + .5 * s, 1, 2)); B = bland(G, R, metall)
    d, sp = lys(H, n / 24); from scipy.ndimage import gaussian_filter; ao = np.clip(1 + (H - gaussian_filter(H, n / 55)) * 1.5, .45, 1.15); lagre(np.clip(B * (.16 + .84 * np.clip(d, 0, 1.5))[..., None] * ao[..., None] * 1.14 + .1 * (sp * metall)[..., None], 0, 1) ** .92, 'lokk', 42)

# ── Snittene ────────────────────────────────────────────────────────────────
STED = dict(hull=(69.3965, 30.61), haiti=(18.443, -72.571), oslo=(59.91, 10.75), chile=(-36.122, -72.898), newzealand=(-41.7, 172.2), kobenhavn=(55.68, 12.45))
SNITT = dict(kola=('hull', 'oslo'), haiti=('haiti', 'oslo'), norge=('oslo', 'chile'), lehmann=('newzealand', 'kobenhavn'))  # øverst i bildet, og et sted på høyre side
# Ekte målestasjoner i det globale nettet som ligger nær snittet: kode, navn i figuren, bredde, lengde
STASJONER = [('BBSR', 'Bermuda', 32.371, -64.696), ('CMLA', 'Asorene', 37.764, -25.524), ('BORG', 'Island', 64.747, -21.327), ('KONO', 'Norge', 59.649, 9.598), ('LVZ', 'Kola', 67.898, 34.651), ('ARU', 'Ural', 56.43, 58.562), ('BRVK', 'Kasakhstan', 53.058, 70.283), ('AAK', 'Kirgisistan', 42.639, 74.494), ('NIL', 'Pakistan', 33.651, 73.269), ('LSA', 'Tibet', 29.703, 91.127), ('PALK', 'Sri Lanka', 7.273, 80.702), ('COCO', 'Kokosøyene', -12.19, 96.835),
             ('OTAV', 'Ecuador', .238, -78.451), ('NNA', 'Peru', -11.988, -76.842), ('RPN', 'Påskeøya', -27.127, -109.334), ('PTCN', 'Pitcairn', -25.071, -130.095), ('SNZO', 'New Zealand', -41.309, 174.704), ('TAU', 'Tasmania', -42.91, 147.32), ('NWAO', 'Australia', -32.928, 117.239)]
LEHMANN = [('IRK', 'Irkutsk', 52.27, 104.31), ('SVE', 'Sverdlovsk', 56.83, 60.63), ('COP', 'København', 55.68, 12.45)]
def vek(la, lo): la, lo = math.radians(la), math.radians(lo); return np.array([math.cos(la) * math.cos(lo), math.cos(la) * math.sin(lo), math.sin(la)])
def akser(snitt): a, b = (vek(*STED[n]) for n in SNITT[snitt]); x = b - a * (a @ b); return a, x / np.linalg.norm(x)
# ── Riksgrensene på Nordkalotten ────────────────────────────────────────────
def grense():
    import struct; d = open(os.path.join(os.environ['RAA'], 'ne/ne_10m_admin_0_boundary_lines_land.shp'), 'rb').read(); p, biter = 100, []
    while p < len(d):
        n = struct.unpack('>i', d[p + 4:p + 8])[0] * 2; r = d[p + 8:p + 8 + n]; p += 8 + n; deler, pkt = struct.unpack('<2i', r[36:44]); s = [*struct.unpack(f'<{deler}i', r[44:44 + 4 * deler]), pkt]; o = 44 + 4 * deler
        for a, b in zip(s, s[1:]):
            l = [q for q in (struct.unpack('<2d', r[o + 16 * i:o + 16 * i + 16]) for i in range(a, b)) if 9 < q[0] < 46 and 62.5 < q[1] < 72]
            if len(l) > 1: biter.append(l)
    i = 0
    while i < len(biter):  # skjøt sammen bitene som møtes, men ikke der tre land møtes
        ende = biter[i][-1]; n = [j for j, l in enumerate(biter) if j != i and ende in (l[0], l[-1])]
        if len(n) == 1: l = biter[n[0]]; biter[i] = biter[i] + (l if l[0] == ende else l[::-1])[1:]; del biter[n[0]]; i -= n[0] < i
        else: i += 1
    km = lambda q: np.array([(q[0] - HULL[0]) * 111.32 * math.cos(math.radians(q[1])), (q[1] - HULL[1]) * 111.2])
    def forenkle(l):
        if len(l) < 3: return l
        P = np.array([km(q) for q in l]); a, b = P[0], P[-1]; v = b - a; L = math.hypot(*v); w = P - a; u = np.clip(w @ v / max(L * L, 1e-9), 0, 1); D = np.hypot(*(w - u[:, None] * v).T) / np.where(np.hypot(*P.T) < 110, .22, 1.5); k = int(D.argmax()); return l if D[k] > 1 and len(l) == 3 else [l[0], l[-1]] if D[k] <= 1 else forenkle(l[:k + 1])[:-1] + forenkle(l[k:])
    ut = [forenkle(l) for l in biter]; naer = min((float(np.hypot(*km(q))), q) for l in biter for q in l); print('grenser', len(ut), sum(map(len, ut)), 'punkter. Nærmest hullet:', round(naer[0], 1), 'km', naer[1]); return [[round(v * 1000) for q in l for v in q] for l in ut], naer

def kant():
    from terreng import dem, mx, my; from scipy.ndimage import map_coordinates
    H = dem(0, 0, 1, 1, 2048, 3)[0]; ut = {}
    for n in SNITT:
        o, x = akser(n); rad = []
        for k in range(720): a = math.radians(k / 2); q = o * math.cos(a) + x * math.sin(a); rad.append((my(math.degrees(math.asin(q[2]))) * 2048 - .5, mx(math.degrees(math.atan2(q[1], q[0]))) * 2048 - .5))
        h = map_coordinates(H, np.array(rad).T, order=1, mode='grid-wrap'); ut[n] = [int(round(v / 100)) for v in h]
    def st(liste, snitt):
        o, x = akser(snitt); r = []
        for kode, navn, la, lo in liste: q = vek(la, lo); g = math.degrees(math.acos(q @ o)); side = 1 if q @ x > 0 else -1; skjev = math.degrees(math.asin(q @ np.cross(o, x))); r.append([navn, round(side * g, 1), kode]); print(kode, navn, round(side * g, 1), 'utenfor snittet', round(skjev))
        return r
    s, l, g = st(STASJONER, 'haiti'), st(LEHMANN, 'lehmann'), grense()[0]; print({n: round(math.degrees(math.acos(vek(*STED[a]) @ vek(*STED[b]))), 1) for n, (a, b) in SNITT.items()})
    js = lambda v: json.dumps(v, ensure_ascii=False, separators=(',', ':'))
    open(f'{UT}/jordas-indre-data.js', 'w').write('// Laget av scripts/indreoppgaver/jordas-indre.py kant. Ikke rett for hånd.\n// Stedene snittene går gjennom: [øverst, et sted til høyre], som [bredde, lengde].\nexport const SNITT = ' + js({n: [STED[a], STED[b]] for n, (a, b) in SNITT.items()}) + ';\n// Ekte målestasjoner: [navn, grader fra skjelvet (minus: venstre side), stasjonskode].\nexport const STASJONER = ' + js(s) + ';\nexport const LEHMANN = ' + js(l) + ';\n// Høyden over havet langs snittene i hundre meter, hver halve grad med klokka fra toppen (Terrain Tiles).\nexport const KANT = ' + js(ut) + ';\n// Riksgrensene på Nordkalotten: lengde og bredde i tusendels grader (Natural Earth).\nexport const GRENSE = ' + js(g) + ';\n')

def modell():
    import warnings; warnings.filterwarnings('ignore'); from obspy.taup import TauPyModel
    L = TauPyModel(model='ak135').model.s_mod.v_mod.layers; R = 6371.; S = 120; z = np.arange(0, 2891.5, 2.); dyp = [0, 60, 120, 180, 250, 320, 400, 480, 560, 640, 720, 800, 900, 1000, 1200, 1400, 1600, 1800, 2000, 2200, 2400, 2600, 2750, 2891.5]
    def ved(d, b): l = L[(L['top_depth'] <= d) & (L['bot_depth'] > d)][0]; t = (d - l['top_depth']) / (l['bot_depth'] - l['top_depth']); return l[f'top_{b}_velocity'] * (1 - t) + l[f'bot_{b}_velocity'] * t
    print('r', [round(R - d) for d in dyp])
    for b, over, under in (('p', .0006, 1.47089), ('s', .0002, 1.58206)):
        V = np.array([ved(d, b) for d in z]); g = np.arange(-800, 2891.5 + 800, 2.); W = np.interp(g, z, V); W[g < 36] = V[18] + (g[g < 36] - 36) * over; W[g > 2890] = V[-1] + (g[g > 2890] - 2890) * under / R  # skorpa tas bort, og mantelen forlenges nedover
        k = np.exp(-.5 * (np.arange(-3 * S, 3 * S + 1, 2.) / S) ** 2); G = np.convolve(W, k / k.sum(), 'same'); print(b, [round(float(np.interp(d, g, G)), 3) for d in dyp])
    print('ytre', [[round(R - d), round(ved(d, 'p'), 3)] for d in (2891.6, 3100, 3300, 3500, 3750, 4000, 4250, 4500, 4750, 5000, 5153.4)], 'indre', [[round(R - d), round(ved(d, 'p'), 3)] for d in (5153.6, 5500, 5900, 6370.9)])

dict(kola=kola, verden=verden, stein=stein, lokk=lokk, kant=kant, modell=modell)[HVA]() if HVA else print(__doc__)
