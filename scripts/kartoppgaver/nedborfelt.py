"""Dråpeveier, nedbørfelt, hovedvannskille og lengdeprofiler til vannskilleoppgaven (etter vannveier.py)."""
import json, os, numpy as np, numba as nb; from PIL import Image; from terreng import *; from kartene import K; from lag import utsnitt, UT; from rasterio import features; from shapely.geometry import LineString, shape
@nb.njit(cache=True)
def utlop(ned):
    n = ned.size; U = np.full(n, -1, np.int64); st = np.empty(n, np.int64)
    for i in range(n):
        j = i; t = 0
        while U[j] < 0 and ned[j] >= 0: st[t] = j; t += 1; j = ned[j]
        e = U[j] if U[j] >= 0 else j
        U[j] = e
        for k in range(t): U[st[k]] = e
    return U
u = utsnitt(K['sornorge']); ned = np.load(f'{RAA}/ned.npy'); hav = np.load(f'{RAA}/hav.npy'); h, w = hav.shape; n = 2 ** 10 * 256
q0, r0 = int(u.x0 * n), int(u.y0 * n); GX = lambda x: (q0 + (x + .5) * 2) / n; GY = lambda y: (r0 + (y + .5) * 2) / n
D = {'1': (8.02, 62.30), '2': (8.70, 62.15), '3': (8.12, 61.17), '4': (8.82, 61.27)}
def celle(lo, la): return int(((mx(lo) * n) - q0) / 2), int(((my(la) * n) - r0) / 2)
def vei(lo, la):
    x, y = celle(lo, la); i = y * w + x; v = [i]
    while ned[i] >= 0: i = ned[i]; v.append(i)
    return np.array(v)
H, _ = dem(q0 / n, r0 / n, (q0 + w * 2) / n, (r0 + h * 2) / n, w * 2, z=10); H = H[:h * 2].reshape(h, 2, w, 2).min((1, 3)).ravel()
U = utlop(ned); X = U % w; Y = U // w; LO = np.array([lon(GX(x)) for x in range(w)])[X]; LA = np.array([lat(GY(y)) for y in range(h)])[Y]
ut = dict(drape={}, felt={})
for k, p in D.items():
    v = vei(*p); e = v[-1]; print(k, round(float(H[v[0]])), 'moh', round(lon(GX(e % w)), 3), round(lat(GY(e // w)), 3), len(v))
    pu = [((GX(i % w) - u.x0) / (u.x1 - u.x0) * 100, (GY(i // w) - u.y0) / (u.y1 - u.y0) * 100) for i in v]
    ut['drape'][k] = [[round(a, 2), round(b, 2)] for a, b in LineString(pu).simplify(.06).coords]
land = ~hav.ravel(); ost = land & (LA < 60.0) & (LO > 9.4) & (X > 2) & (Y < h - 3); M = (ost.reshape(h, w)).astype('u1')
farge = [(('romsdal', lambda: abs(LO - 7.66) + abs(LA - 62.56) < .05), (37, 99, 172)), (('fredrikstad', lambda: abs(LO - 10.952) + abs(LA - 59.18) < .05), (190, 92, 30)), (('laerdal', lambda: abs(LO - 7.434) + abs(LA - 61.106) < .05), (122, 62, 150)), (('drammen', lambda: abs(LO - 10.235) + abs(LA - 59.733) < .05), (0, 122, 104))]
A = np.zeros((h, w, 4), 'u1')
for (navn, f), c in farge: m = (land & f()).reshape(h, w); A[m] = (*c, 120); print(navn, round(m.sum() * (u.km / w) ** 2), 'km2')
Image.fromarray(A).resize((1000, round(1000 * h / w)), Image.LANCZOS).save(f'{UT}/sornorge-felt.webp', quality=70, method=6)
P = max((shape(g) for g, v in features.shapes(M, mask=M == 1)), key=lambda p: p.area).exterior.simplify(4)
L = []; bit = []
for x, y in P.coords:
    lo, la = lon(GX(x)), lat(GY(y)); inne = 60.0 < la < 62.9 and lo < 11.2 and 4 < x < w - 4
    if inne: bit.append([round((GX(x) - u.x0) / (u.x1 - u.x0) * 100, 2), round((GY(y) - u.y0) / (u.y1 - u.y0) * 100, 2)])
    elif bit: L.append(bit); bit = []
if bit: L.append(bit)
ut['vannskille'] = max(L, key=len); print('vannskille', len(ut['vannskille']), ut['vannskille'][:3], ut['vannskille'][-3:])
def elv(lo, la):
    # Starter der elva er nede på Lesjaskogsvatnets nivå (611 moh.).
    v = vei(lo, la); z = np.minimum(611, np.minimum.accumulate(H[v])); v = v[max(0, int(np.argmax(np.minimum.accumulate(H[v]) <= 612)) - 1):]; z = np.minimum(611, np.minimum.accumulate(H[v])); i = v[::6]
    x = np.array([GX(a) for a in i % w]); y = np.array([GY(a) for a in i // w]); la_ = np.array([lat(b) for b in y]); s = np.r_[0, np.cumsum(np.hypot(np.diff(x), np.diff(y)) * 2 * math.pi * R / 1000 * np.cos(np.radians(la_[1:])))]
    pu = [((a - u.x0) / (u.x1 - u.x0) * 100, (b - u.y0) / (u.y1 - u.y0) * 100) for a, b in zip(x, y)]
    return dict(punkter=[[round(float(a), 1), max(0, round(float(b)))] for a, b in zip(s, z[::6])][::1 if len(i) < 100 else 3], linje=[[round(a, 2), round(b, 2)] for a, b in LineString(pu).simplify(.06).coords])
ut['elver'] = dict(rauma=elv(8.33, 62.235), lagen=elv(8.52, 62.20))
for k, e in ut['elver'].items(): print(k, e['punkter'][0], e['punkter'][-1], len(e['punkter']), e['linje'][0])
json.dump(ut, open(f'{UT}/sornorge-vann.json', 'w'), separators=(',', ':')); print(os.path.getsize(f'{UT}/sornorge-vann.json') // 1024, 'kB', os.path.getsize(f'{UT}/sornorge-felt.webp') // 1024)
