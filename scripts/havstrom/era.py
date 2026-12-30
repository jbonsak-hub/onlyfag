"""Månedsmidler av vind og regn fra ERA5 for 1997–98 og 2026, tropisk Stillehav på 1°; regn i desember–februar for hele verden."""
import sys, datetime as dt, time, numpy as np
import os; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '../klimaoppgaver'))
from era5 import felt
from concurrent.futures import ThreadPoolExecutor
def snitt(var, T):
    S = 0; n = 0
    with ThreadPoolExecutor(14) as ex:
        def en(t):
            try: return felt(var, t)
            except Exception: return None
        for x in ex.map(en, T):
            if x is not None: S = S + x.astype('f8'); n += 1
    return S / n, n
t0 = time.time(); k = sys.argv[1]
if k == 'vind':
    for a in sys.argv[2:]:
        y, m = map(int, a.split('-')); T = [dt.datetime(y, m, d, h) for d, h in zip(range(1, 28, 3), (0, 6, 12, 18, 0, 6, 12, 18, 0))] if a != '2026-12' else [dt.datetime(y, m, d, h) for d, h in zip(range(1, 22, 2), (0, 6, 12, 18) * 3)]
        try: u, n = snitt('10m_u_component_of_wind', T); v, _ = snitt('10m_v_component_of_wind', T); np.savez(f'raa/vind-{a}.npz', u=u[::4, ::4].astype('f4'), v=v[::4, ::4].astype('f4')); print(a, n, end=' ')
        except Exception as e: print(a, 'feil', repr(e)[:60])
if k == 'regn':
    y = int(sys.argv[2]); T = [dt.datetime(yy, m, d, h) for yy, m in ((y, 12), (y + 1, 1), (y + 1, 2)) for d in range(1, 29) for h in (0, 3, 6, 9, 12, 15, 18, 21)]; r, n = snitt('total_precipitation', T); np.save(f'raa/regn-{y}.npy', (r * 24000).astype('f4')); print('regn', y, n)
print(round(time.time() - t0), 's')
