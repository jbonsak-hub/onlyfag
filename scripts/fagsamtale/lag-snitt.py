"""Tverrsnitt av subduksjonssonene med virkelige jordskjelv (USGS M5+, 1994–2023), høydeprofil (Terrain Tiles) og vulkaner (Smithsonian GVP).
Hvert snitt går fra a (i havet utenfor gropa) til b (inn på plata som ligger øverst), begge som bredde, lengde. Skriver data/snitt.json.
Kjør: RAA=/mappe/for/raadata python3 scripts/fagsamtale/lag-snitt.py"""
import gzip, json, math, os, sys
HER = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HER, '../kartoppgaver')); UT = os.path.join(HER, '../../assets/geography/fagsamtale/data')
import numpy as np
from terreng import flis, mx, my
S = {
    'chile-nord': ((-21.2, -72.6), (-20.4, -62.2)), 'chile-sor': ((-37.2, -76.0), (-37.2, -68.6)), 'mellomamerika': ((10.3, -88.3), (13.6, -84.3)), 'alaska': ((56.2, -149.6), (62.6, -154.6)), 'aleutene': ((50.0, -175.8), (54.8, -176.6)),
    'kamtsjatka': ((50.6, 161.4), (56.0, 151.0)), 'japan': ((37.9, 145.4), (41.6, 130.6)), 'izu-bonin': ((28.3, 143.9), (28.9, 136.4)), 'marianene': ((17.3, 149.2), (18.6, 143.2)), 'filippinene': ((9.6, 127.6), (9.6, 121.0)), 'ryukyu': ((25.0, 129.2), (29.2, 125.4)),
    'java': ((-11.2, 110.0), (-4.3, 111.4)), 'sumatra': ((0.6, 95.8), (5.0, 101.0)), 'ny-britannia': ((-7.0, 151.6), (-2.2, 149.6)), 'vanuatu': ((-18.2, 166.4), (-16.4, 171.4)), 'tonga': ((-20.6, -172.4), (-18.9, -181.4)), 'new-zealand': ((-41.0, 179.6), (-37.4, 172.8)),
    'antillene': ((15.8, -57.8), (14.6, -63.4)), 'sor-sandwich': ((-57.6, -23.2), (-56.6, -31.0)), 'hellas': ((34.1, 23.4), (38.3, 26.2)), 'calabria': ((36.6, 17.6), (40.2, 13.4)),
}
v = lambda la, lo: np.stack([np.cos(np.radians(la)) * np.cos(np.radians(lo)), np.cos(np.radians(la)) * np.sin(np.radians(lo)), np.sin(np.radians(la))], -1)
b = gzip.decompress(open(f'{UT}/skjelv.bin', 'rb').read()); n = int.from_bytes(b[:4], 'little'); A = lambda t, o: np.frombuffer(b, t, n, o)
lo, la, dy, st = A('<i2', 4) / 90, A('<i2', 4 + 2 * n) / 180, A('<u2', 4 + 4 * n), A('u1', 4 + 6 * n) / 10; Q = v(la, lo); V = [x for x in json.load(open(f'{UT}/vulkaner.json')) if x[3] != 'under vann']; VV = v(np.array([x[1] for x in V]), np.array([x[0] for x in V]))
def langs(P, a, e, maks):
    """Avstand langs snittet og ut til siden, i km."""
    A_, B_ = v(*a), v(*e); N = np.cross(A_, B_); N /= np.linalg.norm(N); L = math.acos(A_ @ B_) * 6371; side = np.degrees(np.arcsin(P @ N)) * 111.19; M = np.cross(N, A_); x = np.arctan2(P @ M, P @ A_) * 6371
    return x, side, (np.abs(side) < maks) & (x > 0) & (x < L), L
def hoyde(p, z=7):
    X, Y = mx(p[1]) % 1 * 2 ** z, my(p[0]) * 2 ** z; f = flis(z, int(X), int(Y)); return float(f[int(Y % 1 * 256), int(X % 1 * 256)])
ut = {}; g = np.random.default_rng(1)
for k, (a, e) in S.items():
    x, _, i, L = langs(Q, a, e, 120 if k not in ('hellas', 'calabria') else 170); i = np.where(i)[0]
    if len(i) > 420: d = dy[i]; w = 1 / (1 + np.array([((np.abs(d - q) < 25)).sum() for q in d]) / 12); i = g.choice(i, 420, replace=False, p=w / w.sum())
    xv, _, j, _ = langs(VV, a, e, 130); A_, B_ = v(*a), v(*e); W = math.acos(A_ @ B_); T = []
    for t in np.linspace(0, 1, 121): q = (A_ * math.sin((1 - t) * W) + B_ * math.sin(t * W)) / math.sin(W); T.append(round(hoyde((math.degrees(math.asin(q[2])), math.degrees(math.atan2(q[1], q[0]))))))
    vx = sorted(float(q) for q in xv[j]); m = np.median(vx) if vx else None; nær = dy[i][np.abs(x[i] - m) < 25] if vx else []
    dypt = [round(float(np.percentile(dy[i][(x[i] > q) & (x[i] <= q + 100)], 85))) if ((x[i] > q) & (x[i] <= q + 100)).any() else None for q in range(0, int(L), 100)]
    ut[k] = dict(a=a, b=(e[0], (e[1] + 540) % 360 - 180), km=round(L), q=[c for t in sorted(i, key=lambda t: x[t]) for c in (round(float(x[t])), int(dy[t]), round(st[t] * 10))], h=T, v=[[round(float(xv[t])), V[t][4]] for t in np.where(j)[0]], grop=round(int(np.argmin(T[:70])) / 120 * L))
    print(k.ljust(14), len(i), 'skjelv, grop', ut[k]['grop'], 'km', min(T[:70]), 'm · vulkaner', len(vx), round(m) if m else '-', 'km, dybde der', round(float(np.median(nær))) if len(nær) else '-', '· dypt', dypt)
json.dump(ut, open(f'{UT}/snitt.json', 'w'), separators=(',', ':'), ensure_ascii=False); print(os.path.getsize(f'{UT}/snitt.json') // 1024, 'kB')
