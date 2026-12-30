"""El Niño 1997–98 måned for måned: overflatestrøm i det tropiske Stillehavet og temperatursnitt langs ekvator (HYCOM), vind og regn (ERA5)."""
import sys, time, numpy as np
from concurrent.futures import ThreadPoolExecutor
from hycom import *
A = np.load('raa/akser.npz'); la, lo, dy = A['lat'], A['lon'], A['dyp']; J = np.where((la > -31) & (la < 31))[0]; E = np.where(abs(la) < 1.01)[0]; Z = np.where(dy <= 400)[0]
def en(a):
    y, m, d = a; u = finn(y, m, d)
    if not u: return None
    h = hode(u); r = (J[0], J[-1] + 1); q = (E[0], E[-1] + 1)
    U, V = lag(u, h, 'water_u', 0, r), lag(u, h, 'water_v', 0, r); T = np.stack([np.nanmean(lag(u, h, 'water_temp', int(z), q), 0) for z in Z]); return y, m, U, V, T
import warnings; warnings.simplefilter('ignore'); t = time.time(); R = {}
D = [(y, m, d) for y in map(int, sys.argv[1:]) for m in range(1, 13) for d in (5, 15, 25)]
with ThreadPoolExecutor(18) as ex:
    for q in ex.map(en, D):
        if q: R.setdefault(q[:2], []).append(q[2:])
for (y, m), v in R.items(): np.savez(f'raa/nino-{y}-{m:02d}.npz', u=np.mean([x[0] for x in v], 0)[:, ::3], v=np.mean([x[1] for x in v], 0)[:, ::3], t=np.nanmean([x[2] for x in v], 0), n=len(v))
print(len(R), {k: len(v) for k, v in R.items() if len(v) < 3}, round(time.time() - t), 's')
