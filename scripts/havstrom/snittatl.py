"""Temperatur ned gjennom Atlanterhavet, fra Antarktis til Framstredet, og ett døgn med Golfstrømmen på full oppløsning (HYCOM)."""
import sys, time, numpy as np, warnings; warnings.simplefilter('ignore')
from concurrent.futures import ThreadPoolExecutor
from hycom import *
A = np.load('raa/akser.npz'); la, lo, dy = A['lat'], A['lon'], A['dyp']; t = time.time()
P = np.array([(-30, -76), (-30, 50), (-24, 57), (-16, 62), (-9, 64.5), (-3, 68), (1, 73), (4, 79.5)])
y = np.arange(-76, 79.51, .5); x = np.interp(y, P[:, 1], P[:, 0]); jj = np.array([np.argmin(abs(la - b)) for b in y]); ii = np.array([np.argmin(abs(lo - a)) for a in x])
if sys.argv[1] == 'snitt':
    D = [(2003, 2, 15), (2009, 8, 15)]; R = []
    for d in D:
        u = finn(*d); h = hode(u)
        def en(z): L = lag(u, h, 'water_temp', z); return np.array([np.nanmean(L[j - 3:j + 4, i - 3:i + 4]) for j, i in zip(jj, ii)])
        with ThreadPoolExecutor(6) as ex: R.append(np.stack(list(ex.map(en, range(40)))))
    np.savez('raa/atlanter-snitt.npz', t=np.nanmean(R, 0), lat=y, lon=x, dyp=dy); print(np.round(np.nanmean(R, 0)[[0, 20, 32, 38]][:, ::30], 1))
if sys.argv[1] == 'golf':
    for d in ((2012, 4, 20), (2009, 5, 10), (2015, 3, 1)):
        u = finn(*d); h = hode(u); j = np.where((la >= 23) & (la <= 50))[0]; i = np.where((lo >= -83) & (lo <= -38))[0]; r = (j[0], j[-1] + 1)
        q = {k: lag(u, h, v, 0, r)[:, i] for k, v in (('u', 'water_u'), ('v', 'water_v'), ('t', 'water_temp'))}; np.savez(f'raa/golf-{d[0]}.npz', lat=la[j], lon=lo[i], **q); print(d, q['u'].shape, np.nanmax(np.hypot(q['u'], q['v'])))
print(round(time.time() - t), 's')
