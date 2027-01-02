"""De fine veiene ut fra Lunghinpasset (30 m) og nærbildene rundt passet. Kjør etter vannskiller_data.py.
→ data/vannskiller-lunghin.json og bilder/vannskiller-lunghin-*.webp"""
import json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np
from scipy.ndimage import gaussian_filter
from vannskiller_kart import *
from vannskiller_relieff import *
from vannskiller_felt import fyll, brattest, utlop_for
from vannskiller_data import dp, glatt, UT as DATA
def fint(lo, la, v, o, s, n, d, z):
    """Høyder og vannretninger i et rutenett rundt et punkt: v, o, s, n km fra punktet, rute d km."""
    x, y = [float(q) for q in plan(lo, la)]; x0, x1, y0, y1 = x - v, x + o, y - s, y + n; LO, LA = rutenett(x0, x1, y0, y1, d); Z = prov(flis, z, LO, LA); ned_, F = fyll(Z.astype('f4'), np.zeros(Z.shape, bool)); ned_ = brattest(ned_, F, Z.shape[1]); return Z, ned_, x0, y1
def lop(ned_, i, w, x0, y1, d):
    P = [i]
    while ned_[i] >= 0: i = ned_[i]; P.append(int(i))
    P = np.array(P); return np.stack([x0 + (P % w + .5) * d, y1 - (P // w + .5) * d], 1)
def blandet(B, v, f): v = v[..., None]; return ((lin(B) * (1 - v) + np.array(f) * v) ** (1 / 2.2) * 255).round().astype('u1')
def farg(Z, C, m, vann, nar):
    """Satellittbilde med relieff. nar = 1 for det nærmeste utsnittet og 0 for det videste: jo videre, jo mer forsterkes høydene, og jo mer ligner fargene på Europakartet."""
    n = np.array([.3, .59, .11]); v = .03
    if nar > .9: C = np.clip(C + (C - gaussian_filter(C, (2.2, 2.2, 0))) * .5, 0, 1)
    g = C @ n; F = (C + v * np.array([1.06, 1.0, .72])) / (g + v)[..., None]; F = 1 + (F - 1) * .84; g = np.interp(g, [0, .03, .1, .25, .6, 1], [.085, .13, .215, .33, .56, .78]); B = np.clip(F * g[..., None], 0, 1)
    H = ramme(np.clip(Z / 3400, 0, 1), [(0, '#4f7048'), (.1, '#647d4d'), (.3, '#7f8a58'), (.52, '#8b8661'), (.68, '#9a8d73'), (.82, '#a9a198'), (1, '#eef3f7')]); w = .42 - .2 * nar; B = (1 - w) * B + w * H
    return blandet(fjell(Z, m, over=1.0 + 1.0 * (1 - nar), bakke=B, berg=0), vann, [.012 + .03 * nar, .045 + .14 * nar, .095 + .25 * nar])
def innsjoer(Z, C, m):
    """Innsjøene i nærbildet: flatt, mørkt og blålig i satellittbildet. Mørk skog nede i dalene ser ut som vann, så den sørlige delen tas bort."""
    gy, gx = np.gradient(gaussian_filter(Z, 2) / m); S_ = gaussian_filter(C, (1.5, 1.5, 0)); w = ((np.hypot(gx, gy) < .05) & (S_ @ np.array([.3, .59, .11]) < .045) & (S_[..., 2] > S_[..., 0] * 1.12)).astype('f4'); return myk(.45, .62, gaussian_filter(w, 30 / m)) * (np.linspace(1, -1, len(w))[:, None] > -.25)
if __name__ == '__main__':
    hva = sys.argv[1:] or ['veier', 'bilder']; LO, LA = 9.6637, 46.4135; d = .03; f = f'{RAA}/lunghin.npz'
    if 'veier' in hva:
        if os.path.exists(f): N = np.load(f); Z, n_, x0, y1 = N['Z'], N['n'], float(N['x0']), float(N['y1'])
        else: Z, n_, x0, y1 = fint(LO, LA, 48, 58, 44, 60, d, 12); np.savez(f, Z=Z, n=n_, x0=x0, y1=y1)
        h, w = Z.shape; U = utlop_for(n_).reshape(h, w); px, py = plan(LO, LA); cx, cy = int((px - x0) / d), int((y1 - py) / d); print('passet', Z[cy, cx]); r = 14; V = U[cy - r:cy + r + 1, cx - r:cx + r + 1]; u, a = np.unique(V, return_counts=True)
        for q, k in zip(u, a): lo, la = geo(x0 + (q % w) * d, y1 - (q // w) * d); print(q, k, round(float(lo), 2), round(float(la), 2))
        # Punktet der de tre feltene møtes, og tre startpunkter rundt det: nord til Rhinen, øst til Inn og Donau, sør til Maira og Po
        m = [(abs(y) + abs(x), y, x) for y in range(-r, r) for x in range(-r, r) if len(np.unique(U[cy + y:cy + y + 2, cx + x:cx + x + 2])) == 3]; _, ty, tx = min(m); ty += cy; tx += cx; mx, my = x0 + (tx + 1) * d, y1 - (ty + 1) * d; lo, la = geo(mx, my); print('møtes i', round(float(lo), 4), round(float(la), 4), 'høyde', Z[ty, tx]); ut = []
        for navn, (ax, ay) in {'Rhinen': (-4, -5), 'Donau': (5, -4), 'Po': (1, 6)}.items():
            P = lop(n_, (ty + ay) * w + tx + ax, w, x0, y1, d); P = glatt(P, 1.2); s = np.r_[0, np.cumsum(np.hypot(*np.diff(P, axis=0).T))]; B = []; g = [0, .5, 1.5, 4, 10, 25, 60, 1e9]; k0 = 0
            for a_, b_ in zip(g[:-1], g[1:]):                      # grovere jo lenger ned vi kommer
                k1 = min(len(P) - 1, int(np.searchsorted(s, b_)))
                if k1 > k0: q = P[k0:k1 + 1]; B += q[dp(q, .004 + a_ * .004)][0 if k0 == 0 else 1:].tolist(); k0 = k1
            Q = np.round((np.array(B) - [mx, my]) * 100).astype(int); lo, la = geo(*P[-1]); print(navn, len(Q), 'punkter', round(float(s[-1]), 1), 'km, slutt', round(float(lo), 2), round(float(la), 2), 'høyde', Z[ty + ay, tx + ax]); ut.append({'navn': navn, 'vei': [*Q[0].tolist()] + np.diff(Q, axis=0).ravel().tolist()})
        json.dump({'midt': [round(mx, 3), round(my, 3)], 'veier': ut}, open(f'{DATA}/vannskiller-lunghin.json', 'w'), ensure_ascii=False, separators=(',', ':'))
    if 'bilder' in hva:
        mx, my = json.load(open(f'{DATA}/vannskiller-lunghin.json'))['midt']
        # Tre utsnitt inni hverandre, så kartet er skarpt hele veien når det zoomer: 60, 190 og 600 km brede. Kanten gjøres gjennomsiktig i nettleseren.
        for i, (b, h_, d, zd, zf, q, nar) in enumerate([(60, 40, .045, 12, 11, 50, 1.), (190, 126, .1425, 11, 10, 48, .6), (600, 400, .45, 9, 8, 50, .25)], 1):
            if os.environ.get('NR', str(i)) != str(i): continue
            lo, la = rutenett(mx - b / 2, mx + b / 2, my - h_ / 2, my + h_ / 2, d); Z = gaussian_filter(prov(flis, zd, lo, la), .6); C = lin(prov(foto, zf, lo, la)); m = d * 1000
            V = innsjoer(Z, C, m) if i == 1 else maske(ne('ne_10m_lakes') + ne('ne_10m_lakes_europe'), mx - b / 2, my + h_ / 2, d, Z.shape[1], Z.shape[0]); B = farg(Z, C, m, V, nar); f_ = os.path.join(UT, f'vannskiller-lunghin-{i}.webp')
            if i == 3: L = maske(ne('ne_10m_land'), mx - b / 2, my + h_ / 2, d, B.shape[1], B.shape[0]); B = np.dstack([B, (L * 255).astype('u1')])
            Image.fromarray(B).save(f_, quality=q, method=6, alpha_quality=70); print(f_[-30:], B.shape, os.path.getsize(f_) // 1000, 'kB')
