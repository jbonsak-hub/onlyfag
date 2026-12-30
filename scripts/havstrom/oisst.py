"""NOAA OISST v2.1 (0,25°): middel av valgte døgn. python -I ikke nødvendig for beregningen, men filene leses bare med h5py."""
import io, sys, time, urllib.request, urllib.error, datetime as dt, numpy as np, h5py
from concurrent.futures import ThreadPoolExecutor
B = 'https://noaa-cdr-sea-surface-temp-optimum-interpolation-pds.s3.amazonaws.com/data/v2.1/avhrr/'
def dag(t):
    for s in ('', '_preliminary'):
        for i in range(4):
            try: d = urllib.request.urlopen(f'{B}{t:%Y%m}/oisst-avhrr-v02r01.{t:%Y%m%d}{s}.nc', timeout=60).read(); break
            except urllib.error.HTTPError as e: d = None; break
            except Exception: time.sleep(1); d = None
        if d: break
    if not d: return None
    with h5py.File(io.BytesIO(d)) as f: x = f['sst'][0, 0]; i = f['ice'][0, 0]; return np.where(x == -999, np.nan, x * .01).astype('f4'), np.where(i == -999, 0, i * .01).astype('f4')
def snitt(T, w=16):
    S = I = 0; n = 0
    with ThreadPoolExecutor(w) as ex:
        for q in ex.map(dag, T):
            if q: S = S + q[0].astype('f8'); I = I + q[1].astype('f8'); n += 1
    return (S / n).astype('f4'), (I / n).astype('f4'), n
if __name__ == '__main__':
    t = time.time(); k = sys.argv[1]
    if k == 'klima':   # månedsmiddel 1991–2020, to døgn per måned
        m = int(sys.argv[2]); r = snitt([dt.date(y, m, d) for y in range(1991, 2021) for d in (4, 14, 24)]); np.savez(f'raa/sst-klima-{m:02d}.npz', sst=r[0], is_=r[1])
    if k == 'mnd':
        for a in sys.argv[2:]:
            y, m = map(int, a.split('-')); r = snitt([dt.date(y, m, d) for d in (2, 7, 12, 17, 22, 27)]); np.savez(f'raa/sst-{a}.npz', sst=r[0], is_=r[1]); print(a, r[2], end=' ')
    print(k, sys.argv[2], r[2], round(time.time() - t), 's')
