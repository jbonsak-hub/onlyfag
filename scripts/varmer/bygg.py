"""Lager assets/geography/varmer/data fra årsmidlene cmip6.py har hentet. Bruk: python -I bygg.py LAGER. Målingene lages av gistemp.py."""
import glob, gzip, json, os, sys
import numpy as np
LAGER = sys.argv[1]; UT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../assets/geography/varmer/data'); os.makedirs(UT, exist_ok=True)
Y = np.arange(1850, 2021); BASIS = (Y >= 1880) & (Y <= 1910); VIS = Y >= 1880; LAV, HOY = -5., 8.
FAA = {'sol', 'ozon', 'areal'}  # få kjøringer og svake utslag: kartene får lengre glidende snitt
# MRI-ESM2-0 er utelatt fra hist-stratO3: kjøringen blir jevnt kaldere allerede fra 1850, lenge før ozonlaget ble tynnere.
UTELAT = {('hist-stratO3', 'MRI-ESM2-0')}
def les(e):
    D = {}
    for f in sorted(glob.glob(f'{LAGER}/{e}_*.npz')):
        m = os.path.basename(f)[len(e) + 1 : -4]
        if (e, m) in UTELAT: continue
        z = np.load(f); g = z['globalt'].mean(0); k = z['kart'].astype('f8'); D[m] = (g - g[BASIS].mean(), k - k[BASIS].mean(0), len(z['globalt']))
    return D
def fyll(G):
    """Modeller som stopper i 2014, fortsetter med den gjennomsnittlige endringen i de andre modellene."""
    G = G.copy(); mangler = ~np.isfinite(G.reshape(len(G), 171, -1)[:, :, 0]); R = (Y >= 2005) & (Y <= 2014); hele = ~mangler.any(1)
    for i in np.where(~hele)[0]:
        d = (G[hele].mean(0) - G[hele][:, R].mean((0, 1))) if hele.any() else 0 * G[i][:1]
        G[i] = np.where(mangler[i].reshape(-1, *[1] * (G.ndim - 2)), G[i][R].mean(0) + d, G[i])
    return G
def glatt(x, w=(1, 2, 3, 2, 1)):
    w = np.array(w, float); h = len(w) // 2; ut = np.zeros_like(x)
    for t in range(len(x)):
        a, b = max(0, t - h), min(len(x), t + h + 1); v = w[a - t + h : b - t + h]; ut[t] = np.tensordot(v / v.sum(), x[a:b], 1)
    return ut
H = les('historical'); F = {'sol': les('hist-sol'), 'vulkan': les('hist-volc'), 'ozon': les('hist-stratO3'), 'drivhus': les('hist-GHG'), 'partikler': les('hist-aer'), 'natur': les('hist-nat'), 'alt': H}
F['areal'] = {m: (H[m][0] - g, H[m][1] - k, n) for m, (g, k, n) in les('hist-noLu').items()}
ut, info = {}, {}
def pakk(navn, k):
    k = k.reshape(-1, 36, 2, 72, 2).mean((2, 4))[::2, ::-1]; b = np.clip(np.round((k - LAV) / (HOY - LAV) * 254), 0, 254).astype('u1'); b[~np.isfinite(k)] = 255
    d = b.copy(); d[1:] = b[1:] - b[:-1]; open(f'{UT}/{navn}.bin', 'wb').write(gzip.compress(d.tobytes(), 9, mtime=0)); return len(b)
for navn, D in F.items():
    M = sorted(D); g = fyll(np.array([D[m][0] for m in M])); k = fyll(np.array([D[m][1] for m in M])).mean(0); s = np.array([glatt(x) for x in g])
    ut[navn] = {'snitt': g.mean(0)[VIS].round(3).tolist(), 'lav': s.min(0)[VIS].round(3).tolist(), 'hoy': s.max(0)[VIS].round(3).tolist()}
    info[navn] = {m: D[m][2] for m in M}; n = pakk(navn, glatt(k, np.bartlett(17)[1:-1] if navn in FAA else (1, 2, 3, 2, 1))[VIS]); ut[navn]['siste'] = round(float(g.mean(0)[Y >= 2011].mean()), 2)
    print('%-10s 2011-20 %+.2f  (%+.2f til %+.2f)  1940-tallet %+.2f  1992 %+.2f  modeller %d kjøringer %d  bilder %d' % (navn, ut[navn]['siste'], g[:, Y >= 2011].mean(1).min(), g[:, Y >= 2011].mean(1).max(), g.mean(0)[(Y >= 1940) & (Y < 1950)].mean(), g.mean(0)[Y == 1992][0], len(M), sum(info[navn].values()), n), os.path.getsize(f'{UT}/{navn}.bin') // 1024, 'kB')
S = sum(np.array(ut[k]['snitt']) for k in ('sol', 'vulkan', 'ozon', 'areal', 'drivhus', 'partikler')); A = np.array(ut['alt']['snitt']); print('sum 2011-20 %.2f mot alt %.2f, største avvik i tiårssnitt %.2f' % (S[-10:].mean(), A[-10:].mean(), np.abs((S - A)[:140].reshape(14, 10).mean(1)).max()), ((S - A)[1:].reshape(14, 10).mean(1)).round(2))
json.dump({'fra': 1880, 'serier': ut, 'modeller': info, 'kart': {'b': 72, 'h': 36, 'lav': LAV, 'hoy': HOY, 'steg': 2}}, open(UT + '/modeller.json', 'w'), separators=(',', ':'))
