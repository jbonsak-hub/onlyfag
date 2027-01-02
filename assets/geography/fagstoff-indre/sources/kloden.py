"""Jordkloden med et stykke skåret ut, og verdenskartet med platene.
Bruk: python kloden.py repo mappe [klode] [verden] [alder] [land]. Kartet er nettstedets eget relieffkart, platene er linjene fra
fagsamtale/data, og havbunnens alder er bildet i google-earth/age-of-lithosphere.kmz. «land» lager pangea.webp, kartet som flyttes i Pangea-figuren."""
import sys, json
from tegner import *
from PIL import Image
repo, mappe = sys.argv[1:3]; bare = sys.argv[3:] or ['klode', 'verden', 'alder', 'land']
KART = (np.asarray(Image.open(repo + '/assets/geography/physical-globe/earth-relief.webp').convert('RGB'), F) / 255.)
KART = np.where(KART <= .04045, KART / 12.92, ((KART + .055) / 1.055) ** 2.4).astype(F)
def slaa(lon, lat):
    """Fargen på kartet i grader, myknet mellom pikslene."""
    h, w = KART.shape[:2]; u = (lon / 360 + .5) % 1 * w - .5; v = np.clip((.5 - lat / 180) * h - .5, 0, h - 1.001); i = np.floor(u).astype(int); j = np.floor(v).astype(int); a = (u - i)[..., None]; b = (v - j)[..., None]; g = lambda p, q: KART[np.minimum(q, h - 1), p % w]
    return ((g(i, j) * (1 - a) + g(i + 1, j) * a) * (1 - b) + (g(i, j + 1) * (1 - a) + g(i + 1, j + 1) * a) * b).astype(F)
rad = np.radians

# Kloden ses fra (LAT0, LON0). Stykket mellom L1 og L2 er tatt bort. De samme tallene står i jorda.js.
LON0, LAT0, L1, L2 = 52., 22., 21., 120.
R_ = dict(indre=.1917, ytre=.5463, nedre=.8964, stiv=.972, skorpe=.989)
def klode(n=1000, aa=3):
    N = n * aa; M = 1.045; px, py = np.meshgrid(np.linspace(-M, M, N, dtype=F), np.linspace(M, -M, N, dtype=F)); lo, la = rad(LON0), rad(LAT0)
    w = np.array([math.cos(la) * math.cos(lo), math.cos(la) * math.sin(lo), math.sin(la)], F); r = np.array([-math.sin(lo), math.cos(lo), 0], F); u = np.cross(w, r).astype(F); L = -.52 * r + .58 * u + .63 * w; L /= np.linalg.norm(L)
    r2 = px * px + py * py; inne = r2 < 1; t = np.sqrt(np.maximum(1 - r2, 0)); P = px[..., None] * r + py[..., None] * u + t[..., None] * w; lon = np.degrees(np.arctan2(P[..., 1], P[..., 0])); lat = np.degrees(np.arcsin(klem(P[..., 2], -1, 1)))
    al = slaa(lon, lat); al = al * .80 + al.mean(-1, keepdims=True) * .20; n_l = klem(P @ L); dag = myk(-.12, .5, P @ L); C = al * (2.15 * n_l[..., None] * lin('#fff4e4') + (.44 + .12 * dag)[..., None] * lin('#b9d4f2')); C += lin('#8cc6ff') * ((1 - t) ** 3.2 * (.12 + .75 * dag))[..., None]
    borte = inne & (lon > L1) & (lon < L2); best = np.full(px.shape, -9., F); S = np.zeros((N, N, 3), F)
    for k, l in enumerate((L1, L2)):
        a = rad(l); e = np.array([math.cos(a), math.sin(a), 0], F); nn = np.array([-math.sin(a), math.cos(a), 0], F) * (1 if k == 0 else -1); s = -(px * (r @ nn) + py * (u @ nn)) / (w @ nn); Q = px[..., None] * r + py[..., None] * u + s[..., None] * w; rho = np.linalg.norm(Q, axis=-1); h = Q @ e; z = Q[..., 2]; ok = borte & (rho <= 1.0005) & (h >= -2e-3) & (s < t + 1e-3) & (s > best)
        fi = np.arctan2(z, h); X = h * 7 + k * 31; Y = z * 7; m1 = fbm(X * .55, Y * .55, 4, s=300 + k); str_ = fbm(fi * 3.2 + 1.3 * m1 + 9 * k, rho * 11 + 1.1 * m1, 5, s=310 + k); fin = fbm(X * 9, Y * 9, 4, s=320); mel = fbm(X * 2.6, Y * 2.6, 5, s=330)
        mant = farge(klem((1 - rho) / .45 + .05 * m1), (0, '#93604a'), (.22, '#9a5f46'), (.24, '#8d5440'), (.7, '#a15b3c'), (1, '#b8653a')) * (1 + .42 * str_ + .10 * fin + .14 * mel)[..., None]
        ytre = farge(klem(.5 + 1.15 * fbm(X * 1.5 + 2.2 * mel, Y * 1.5 - 2 * m1, 5, s=340) + .25 * (R_['ytre'] - rho) / .35), (0, '#d8531b'), (.35, '#f07a24'), (.7, '#ffa63d'), (1, '#ffd27a')); d1, d2, kr = celler(X * 1.9, Y * 1.9, 350); indre = farge(klem(.45 + .5 * (kr - .5) + .3 * fin), (0, '#f3c987'), (1, '#fff1cf')) * (1 - .22 * np.exp(-((d2 - d1) / .035) ** 2))[..., None]
        kv = lambda g, b=.0022: myk(g + b, g - b, rho)[..., None]; c = bl(mant, farge(klem(.5 + mel + .5 * fin), (0, '#76675d'), (1, '#9b8a7c')), 1 - kv(R_['stiv'])); k_ = slaa(np.full_like(z, l), np.degrees(fi)); hav = myk(.02, -.02, k_[..., 0] - k_[..., 2]); c = bl(c, bl(lin('#b58d78'), lin('#4c5962'), hav[..., None]), (1 - kv(bl(R_['skorpe'], .9935, hav))))
        for g, mk in ((R_['nedre'], .30), (R_['stiv'], .35)): c = c * (1 - mk * np.exp(-((rho - g) / .0032) ** 2))[..., None]
        c = bl(c, ytre, kv(R_['ytre'])); c = bl(c, indre, kv(R_['indre'])); fl = (rho < R_['ytre']); sk = klem(nn @ L) * 1.25 + .48; ao = .62 + .38 * myk(0, .30, h); c = c * np.where(fl, 1.12, sk * ao)[..., None]
        c = c * np.where(fl, bl(.80, 1.18, myk(R_['ytre'], .25, rho)), 1)[..., None]; c += lin('#ff7a2a') * (np.exp(-np.maximum(rho - R_['ytre'], 0) / .07) * ~fl * .22)[..., None]; c += lin('#ffb45e') * (np.exp(-((rho - R_['indre']) / .05) ** 2) * .25)[..., None]; S[ok] = malt(c)[ok]; best = np.where(ok, s, best)
    C = np.where(borte[..., None], S, C * .92); kant = myk(1.0, .9965, np.sqrt(r2)) * ~(borte & (best < -8)); hull = borte & (best < -8); ro = np.sqrt(np.maximum(r2, 1e-6)); ix = lambda v: np.clip(((v / ro * .985 + M) / (2 * M) * N).astype(int), 0, N - 1); ute = hull[N - 1 - ix(py), ix(px)] & (r2 > .96); A = kant + (1 - kant) * np.where(r2 > .99, np.exp(-np.maximum(np.sqrt(r2) - 1, 0) / .010) * .42 * (.25 + .75 * myk(-.9, .6, (px * (L @ r) + py * (L @ u)))), 0); A = A * ~(ute & ((r2 >= 1) | hull)); C = np.where(inne[..., None], C, lin('#a9d6ff') * 1.0); f = lambda a: a.reshape(n, aa, n, aa, -1).mean((1, 3)); Ap = f(A[..., None]); ut = np.dstack([f(C * A[..., None]) / np.maximum(Ap, 1e-5), Ap]); lagre(ut, mappe + '/klode.webp', q=84); print('klode', n)

# Verdenskartet: Equal Earth med midten i 11 grader øst
A_ = (1.340264, -.081106, .000893, .003796); M_ = math.sqrt(3) / 2; MIDT = 11.
def ee(lon, lat): l = rad((np.asarray(lon, float) - MIDT + 540) % 360 - 180); o = np.arcsin(M_ * np.sin(rad(np.asarray(lat, float)))); return l * np.cos(o) / (M_ * (9 * A_[3] * o ** 8 + 7 * A_[2] * o ** 6 + 3 * A_[1] * o ** 2 + A_[0])), A_[3] * o ** 9 + A_[2] * o ** 7 + A_[1] * o ** 3 + A_[0] * o
XM, YM = ee(MIDT + 179.9999, 0)[0], ee(0, 90)[1]
def rutenett(W, aa):
    """Lengde- og breddegrad i hver piksel på kartet, og hva som er innenfor."""
    H = int(W * YM / XM); x, y = np.meshgrid(np.linspace(-XM, XM, W * aa), np.linspace(YM, -YM, H * aa)); o = y / A_[0]
    for _ in range(9): o -= (A_[3] * o ** 9 + A_[2] * o ** 7 + A_[1] * o ** 3 + A_[0] * o - y) / (9 * A_[3] * o ** 8 + 7 * A_[2] * o ** 6 + 3 * A_[1] * o ** 2 + A_[0])
    lat = np.degrees(np.arcsin(klem(np.sin(o) / M_, -1, 1))); l = np.degrees(M_ * x * (9 * A_[3] * o ** 8 + 7 * A_[2] * o ** 6 + 3 * A_[1] * o ** 2 + A_[0]) / np.cos(o)); return H, lat, l, np.abs(l) < 180
def skriv(C, inne, fil, W, H, aa, **k): f = lambda a: a.reshape(H, aa, W, aa, -1).mean((1, 3)); Al = f(inne[..., None].astype(F)); lagre(np.dstack([f(C * inne[..., None]) / np.maximum(Al, 1e-5), Al]), fil, **k)
def alder(W=1100, aa=2):
    """Havbunnens alder: fargene i kilden leses av mot skalaen der (36 felt på 5 millioner år, og noen få eldre) og males på nytt."""
    import zipfile, io
    z = zipfile.ZipFile(repo + '/assets/geography/google-earth/age-of-lithosphere.kmz'); n = {m.rsplit('/', 1)[-1]: m for m in z.namelist()}; K = Image.open(io.BytesIO(z.read(n['globalisochron.png']))).convert('RGBA'); Sk = np.asarray(Image.open(io.BytesIO(z.read(n['scale.png']))).convert('RGB'), int)
    # feltene i skalaen: midt i hvert av de 47 like høye feltene, nedenfra og opp
    xm = int(np.median(np.nonzero((Sk.sum(-1) < 30).sum(0) > Sk.shape[0] * .8)[0][[0, 5]])) + 28; sv = np.nonzero(Sk[:, xm].sum(-1) < 30)[0]; g_ = [v for v in np.split(sv, np.nonzero(np.diff(sv) > 1)[0] + 1) if len(v) == 1]; rute = (g_[-1][0] - g_[0][0]) / 45; y1 = g_[-1][0] + rute
    P = np.array([Sk[int(y1 - (i + .5) * rute), xm] for i in range(47)], float); print('skala', rute, P[0], P[35:38].tolist())
    A = np.asarray(K.resize((3000, 1500), Image.BOX), F); best = np.full(A.shape[:2], 9e9, F); id_ = np.zeros(A.shape[:2], np.int16)
    for i, p in enumerate(P):
        if i == 36: continue
        e = ((A[..., :3] - p) ** 2).sum(-1); m = e < best; best[m] = e[m]; id_[m] = i
    mh = np.zeros(id_.shape, bool); mh[400:520, 1560:1850] = True      # den aller yngste stripa er mørkerød i kilden, nesten som den aller eldste. Eldre enn 180 er bare bunnen av Middelhavet.
    ar = np.where(id_ < 36, id_ * 5 + 2.5, np.where(mh, 200., 1.)).astype(F); ok = (A[..., 3] > 128) & (best < 5200); print('dekning', ok.mean(), 'over 180', (ok & (id_ > 36)).mean())
    from scipy.ndimage import distance_transform_edt, median_filter
    i = distance_transform_edt(~ok, return_distances=True, return_indices=True); ar = ar[tuple(i[1])]; ar = gaussian_filter(median_filter(ar, 5), 1.6); naer = i[0] < 7        # fyll små hull langs ryggene
    H, lat, l, inne = rutenett(W, aa); lon = (l + MIDT + 540) % 360 - 180; u = np.clip((lon + 180) / 360 * 3000 - .5, 0, 2998.9); v = np.clip((90 - lat) / 180 * 1500 - .5, 0, 1498.9); p, q = u.astype(int), v.astype(int); a, b = u - p, v - q; g = lambda M: (M[q, p] * (1 - a) + M[q, p + 1] * a) * (1 - b) + (M[q + 1, p] * (1 - a) + M[q + 1, p + 1] * a) * b
    t = g(ar); dekk = myk(.35, .65, g(naer.astype(F))); K0 = slaa(lon, lat); gr = K0.mean(-1, keepdims=True); land = np.maximum(myk(-.005, .03, K0[..., :2].max(-1, keepdims=True) - K0[..., 2:3]), myk(.36, .5, gr)); hav = farge(klem(t / 180), *ALDER); rel = klem(1 + 1.5 * (gr - gaussian_filter(gr, (5 * aa, 5 * aa, 0))) / np.maximum(gr, .04), .75, 1.3); hav = hav * rel
    C = bl(lin('#8fa6b5') * (.8 + 1.0 * gr), hav, dekk[..., None]); tl = gaussian_filter(gr, (3 * aa, 3 * aa, 0)); C = bl(C, lin('#d6d9d8') * klem(.74 + .62 * (gr - tl) / np.maximum(tl, .08) + .3 * tl, .4, 1.1), land); skriv(malt(C), inne, mappe + '/alder.webp', W, H, aa, q=80); print('alder', W, H)
ALDER = ((0, '#ffe98a'), (.06, '#ffc94d'), (.2, '#f58a3c'), (.38, '#d9484f'), (.56, '#9b3276'), (.75, '#5a2f86'), (1, '#22235f'))      # lys og varm er ung, mørk og kald er gammel
def land(W=1280):
    """Landet i dag i et rett gradnett. Det blir flyttet i Pangea-figuren. Dekningen er 1 på land, 0,5 på kontinentalsokkelen ned til rundt 1 000 meter og 0 i dyphavet.
    Sokkelen er fra fortid/data/hoyde.webp, der dybden er lagret som 128 - 127 * sqrt(d / 6000), og bare havet rundt kontinentene er grunt."""
    from scipy.ndimage import distance_transform_edt
    H = W // 2; lon, lat = np.meshgrid(np.linspace(-180, 180, W * 2, endpoint=False) + 90 / W, 90 - (np.arange(H * 2) + .5) * 90 / H); K0 = slaa(lon, lat); gr = K0.mean(-1, keepdims=True); tl = gaussian_filter(gr, (5, 5, 0)); m = np.maximum(myk(.0, .03, K0[..., :2].max(-1) - K0[..., 2]), myk(.40, .55, gr[..., 0])); C = bl(K0, gr, .2) * klem(1 + .5 * (gr - tl) / np.maximum(tl, .05), .7, 1.4)
    i = distance_transform_edt(m < .9, return_distances=False, return_indices=True); C = C[tuple(i)]; f = lambda a: a.reshape(H, 2, W, 2, -1).mean((1, 3)); m = f(m[..., None]); v = myk(0, .04, m[..., 0]); C = f(C); C = bl(gaussian_filter(C, (9, 9, 0)), C, gaussian_filter(v, 1)[..., None]); d = (np.asarray(Image.open(repo + '/assets/geography/fortid/data/hoyde.webp').convert('L').resize((W, H), Image.BOX), F) - 128) / 127; so = .5 * myk(-1400, -700, d * np.abs(d) * 6000)[..., None]; lagre(np.dstack([malt(C), so + m * (1 - so)]), mappe + '/pangea.webp', q=70); print('land', W, H)

def verden(W=1400, aa=2):
    H, lat, l, inne = rutenett(W, aa)
    C = slaa(l + MIDT, lat); g = C.mean(-1, keepdims=True); land = myk(-.01, .06, C[..., 0:1] - C[..., 2:3]); C = bl(C, g, .24); C = bl(C * .92, C * 1.02 + .012, land); C = malt(C); skriv(C, inne, mappe + '/verden.webp', W, H, aa, q=74); print('verden', W, H)
    # linjene for platene, forenklet, i enheter der kartet er 1000 bredt
    from shapely.geometry import LineString, Point
    from shapely.ops import linemerge, unary_union
    k = 500 / XM; P = json.load(open(repo + '/assets/geography/fagsamtale/data/plater.json')); G = {}; slaa_sammen = lambda b: (lambda m: list(m.geoms) if hasattr(m, 'geoms') else [m])(linemerge(b))
    for navn, gruppe in zip(('spr', 'kol', 'gli'), P):
        G[navn] = []
        for l_ in gruppe:
            a = np.cumsum(np.array(l_, float).reshape(-1, 2), 0) / 1e4; X, Y = ee(a[:, 0], a[:, 1]); p = np.c_[500 + X * k, (YM - Y) * k]; hopp = np.nonzero(np.abs(np.diff(p[:, 0])) > 300)[0]
            G[navn] += [LineString(np.round(q, 2)) for q in np.split(p, hopp + 1) if len(q) > 1]
    # korte tverrbrudd som binder sammen to biter av en midthavsrygg, tegnes som en del av ryggen
    rygg_ = unary_union(G['spr']); G['gli'] = slaa_sammen(G['gli']); hoer = lambda g_: g_.length < 34 and all(rygg_.distance(Point(g_.coords[i])) < 1.3 for i in (0, -1)); G['spr'] += [g_ for g_ in G['gli'] if hoer(g_)]; G['gli'] = [g_ for g_ in G['gli'] if not hoer(g_)]; ut = {}
    for navn in G:
        m = slaa_sammen(G[navn]); d = ''
        for g_ in m:
            c = np.round(np.array(g_.simplify(.6).coords), 1); d += f'M{c[0][0]:g} {c[0][1]:g}' + ''.join(f'L{u:g} {v:g}' for u, v in c[1:])
        ut[navn] = d; print(navn, len(m), len(d))
    pil = json.load(open(repo + '/assets/geography/fagsamtale/data/piler.json'))
    def naer(lon, lat):
        a = min(pil, key=lambda p: math.hypot(((p[0] - lon + 540) % 360 - 180) * math.cos(rad(lat)), p[1] - lat)); q = rad(a[2]); d = .6; x0, y0 = ee(a[0], a[1]); x1, y1 = ee(a[0] + d * math.sin(q) / math.cos(rad(a[1])), a[1] + d * math.cos(q)); return [round(float(500 + x0 * k), 1), round(float((YM - y0) * k), 1), round(float(math.degrees(math.atan2(-(y1 - y0), x1 - x0)))), a[3], a[4]], a[:2]
    steder = [('spr', *s) for s in ((-17, 65), (-30, 45), (-44, 24), (-13, -5), (-14, -28), (-108, -12), (-112, -40), (68, -5), (60, -30), (100, -48), (-150, -58), (37, 20), (5, 80), (-88, 1))] + [('kol', *s) for s in ((-72, -22), (-76, -40), (-97, 15), (143, 38), (147, 18), (161, -11), (108, -10), (94, 12), (-165, 52), (85, 28), (160, 52), (27, 34), (-60, 16), (154, -7), (-79, -2))] + [('gli', *s) for s in ((-121, 36), (168, -44), (-132, 54), (36, 33), (-70, 19), (-35, 53))]
    alle = [[t_, *naer(a, b)[0]] for t_, a, b in steder]; json.dump({'stor': [1000, round(1000 * YM / XM, 1)], **ut, 'piler': alle}, open(mappe + '/plater.json', 'w'), separators=(',', ':')); print(alle); navn = {'Stillehavsplata': (-150, 8), 'Nordamerikanske': (-98, 50), 'Søramerikanske': (-56, -14), 'Nazca': (-88, -18), 'Afrikanske': (18, 4), 'Eurasiske': (75, 56), 'Australske': (134, -26), 'Antarktiske': (60, -72), 'Arabiske': (46, 23), 'Indiske': (79, 14), 'Filippinske': (133, 18)}; print({n: [round(float(500 + ee(*p)[0] * k)), round(float((YM - ee(*p)[1]) * k))] for n, p in navn.items()})
for f in (klode, verden, alder, land):
    if f.__name__ in bare: f()
