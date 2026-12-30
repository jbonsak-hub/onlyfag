"""Leser ERA5 fra Google Cloud. time(var, tidspunkt) gir et globalt felt med 0,25 graders rutenett: rader fra 90° N, kolonner fra 180° V."""
import datetime as dt, hashlib, os, time, urllib.request
from concurrent.futures import ThreadPoolExecutor
import numpy as np
from numcodecs import Blosc
from ghcn import LAGER
ARCO = 'https://storage.googleapis.com/gcp-public-data-arco-era5/ar/full_37-1h-0p25deg-chunk-1.zarr-v3/'
WB = 'https://storage.googleapis.com/weatherbench2/datasets/era5-hourly-climatology/1990-2019_6h_'
MND = np.repeat(np.arange(12), [31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31])
def hent(url, n=5):
    for i in range(n):
        try: return urllib.request.urlopen(url, timeout=120).read()
        except urllib.error.HTTPError as e:
            if e.code == 404: return None
            time.sleep(1 + i)
        except Exception: time.sleep(1 + i)
    raise IOError(url)
def felt(var, t, niva=None):
    k = int((t - dt.datetime(1900, 1, 1)).total_seconds() // 3600)
    d = hent(f'{ARCO}{var}/{k}.0.0' + ('.0' if niva is not None else ''))
    x = np.frombuffer(Blosc().decode(d), '<f4').reshape(-1, 721, 1440)[niva or 0]
    return np.roll(x, 720, 1)
def rute(boks, steg=1):
    """Indekser for vest, sør, øst, nord. Øst kan være over 180."""
    v, s, o, n = boks; i = np.arange(round((v + 180) * 4), round((o + 180) * 4) + 1, steg) % 1440; j = np.arange(round((90 - n) * 4), round((90 - s) * 4) + 1, steg)
    return j, i
def utsnitt(var, tider, boks, niva=None, sum_=0, arbeidere=8):
    """[tid, rad, kolonne]. sum_ = antall timer før hvert tidspunkt som skal legges sammen (nedbør)."""
    navn = hashlib.md5(repr((var, [str(t) for t in tider], boks, niva, sum_)).encode()).hexdigest()[:14]; f = f'{LAGER}/{navn}.npy'
    if os.path.exists(f): return np.load(f)
    j, i = rute(boks)
    def en(t): return felt(var, t, niva)[np.ix_(j, i)]
    alle = [t - dt.timedelta(hours=h) for t in tider for h in range(max(1, sum_))]
    with ThreadPoolExecutor(arbeidere) as ex: a = np.stack(list(ex.map(en, alle)))
    if sum_: a = a.reshape(len(tider), sum_, *a.shape[1:]).sum(1)
    np.save(f, a.astype('f4')); return a
def maaned(var, timer=4):
    """Månedsmiddel 1990–2019, 12 × 721 × 1440."""
    f = f'{LAGER}/maaned-{var}.npy'
    if os.path.exists(f): return np.load(f)
    S, N = np.zeros((12, 721, 1440)), np.zeros(12)
    def en(a):
        h, k = a; x = np.frombuffer(Blosc().decode(hent(f'{WB}1440x721.zarr/{var}/{h}.{k}.0.0')), '<f4').reshape(3, 3, 721, 1440)
        x = x[:1] if h else x; return k, len(x), x.sum(0)
    with ThreadPoolExecutor(6) as ex:
        for k, n, x in ex.map(en, [(h, k) for h in range(timer) for k in range(122)]):
            for q in range(3): S[MND[3 * k + q]] += x[q]; N[MND[3 * k + q]] += n
    a = np.roll(S / N[:, None, None], 720, 2).astype('f4'); np.save(f, a); return a
