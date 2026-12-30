"""Middelstrøm i overflata 1994–2015, summert per måned på HYCOMs eget rutenett. To døgn per måned."""
import sys, time, threading, numpy as np
from concurrent.futures import ThreadPoolExecutor
from hycom import *
h = hode(url(1997, 12, 15)); S = np.zeros((12, 2, 3251, 4500), 'f4'); N = np.zeros(12, 'i4'); L = [threading.Lock() for _ in range(12)]; T = time.time(); ferdig = 0; mangler = []
def en(a):
    global ferdig
    y, m, d = a
    try: q = finn(y, m, d); g = hode(q); u, v = lag(q, g, 'water_u'), lag(q, g, 'water_v')
    except Exception as e: print('hopper over', a, repr(e)[:80], flush=True) if 0 else None; mangler.append(a); return
    with L[m - 1]: S[m - 1, 0] += u; S[m - 1, 1] += v; N[m - 1] += 1
    ferdig += 1
    if ferdig % 60 == 0: print(ferdig, round(time.time() - T), 's', flush=True)
J = [(y, m, d) for d in (5, 20) for y in range(1994, 2016) for m in range(1, 13)]
with ThreadPoolExecutor(14) as ex: list(ex.map(en, J))
np.save('raa/strom-mnd.npy', S / N[:, None, None, None]); print('ferdig', N, len(mangler), mangler[:9], round(time.time() - T), flush=True)
