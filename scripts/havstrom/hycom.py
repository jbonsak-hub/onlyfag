"""HYCOM GOFS 3.1 reanalyse (1994–2015) fra AWS Open Data. Filene er netCDF-3, så hvert lag kan leses for seg."""
import struct, sys, time, os, urllib.request, urllib.error
from concurrent.futures import ThreadPoolExecutor
import numpy as np
B = 'https://hycom-gofs-3pt1-reanalysis.s3.amazonaws.com/'
def url(aar, mnd, dag, time_=0, e=530): return f'{B}{aar}/hycom_GLBv0.08_{e}_{aar}{mnd:02d}{dag:02d}12_t{time_:03d}.nc'
def finn(aar, mnd, dag):
    """Eksperimentnummeret skifter gjennom arkivet, og enkelte døgn mangler."""
    for d in (dag, dag + 1, dag - 1, dag + 2):
        for e in sorted(range(530, 540), key=lambda e: abs(e - 530 - (aar - 1994) * .43)):
            u = url(aar, mnd, d, e=e)
            try: urllib.request.urlopen(urllib.request.Request(u, method='HEAD'), timeout=30); return u
            except urllib.error.HTTPError: continue
            except Exception: time.sleep(1)
def hent(u, a, b, n=5):
    for i in range(n):
        try: return urllib.request.urlopen(urllib.request.Request(u, headers={'Range': f'bytes={a}-{b}'}), timeout=90).read()
        except urllib.error.HTTPError as e:
            if e.code == 404: return None
            time.sleep(1 + i)
        except Exception: time.sleep(1 + i)
    raise IOError(u)
def hode(u):
    d = hent(u, 0, 65535)
    if d is None: return None
    v = d[3]; p = 4; I = lambda: struct.unpack('>i', d[p:p + 4])[0]
    def tall():
        nonlocal p; x = struct.unpack('>i', d[p:p + 4])[0]; p += 4; return x
    def navn():
        nonlocal p; n = tall(); s = d[p:p + n].decode(); p += (n + 3) // 4 * 4; return s
    STR = {1: 1, 2: 1, 3: 2, 4: 4, 5: 4, 6: 8}; F = {1: 'i1', 2: 'S1', 3: '>i2', 4: '>i4', 5: '>f4', 6: '>f8'}
    def attr():
        nonlocal p; tall(); n = tall(); A = {}
        for _ in range(n):
            k = navn(); t = tall(); m = tall(); r = d[p:p + STR[t] * m]; p += (STR[t] * m + 3) // 4 * 4; A[k] = r.decode('latin1') if t == 2 else np.frombuffer(r, F[t])
        return A
    tall(); tall(); dim = [(navn(), tall()) for _ in range(tall())]; attr(); tall(); V = {}
    for _ in range(tall()):
        k = navn(); D = [tall() for _ in range(tall())]; A = attr(); t = tall(); tall(); a = struct.unpack('>q' if v == 2 else '>i', d[p:p + (8 if v == 2 else 4)])[0]; p += 8 if v == 2 else 4
        V[k] = dict(form=[dim[i] for i in D], attr=A, type=F[t], start=a)
    return dict(dim=dict(dim), var=V)
def akse(u, h, k): q = h['var'][k]; n = q['form'][0][1]; return np.frombuffer(hent(u, q['start'], q['start'] + n * np.dtype(q['type']).itemsize - 1), q['type']).astype('f8')
def lag(u, h, k, z=0, rader=None):
    """Ett dybdelag (eventuelt bare noen rader), [lat fra sør, lon fra 0]."""
    q = h['var'][k]; f = dict(q['form']); nx, ny = f['lon'], f['lat']; a, b = rader or (0, ny); s = q['start'] + 2 * nx * (z * ny + a)
    d = np.frombuffer(hent(u, s, s + 2 * nx * (b - a) - 1), '>i2').reshape(b - a, nx); A = q['attr']; x = d * float(A['scale_factor'][0]) + float(A['add_offset'][0]) if 'add_offset' in A else d * float(A['scale_factor'][0])
    return np.where(d == A['_FillValue'][0], np.nan, x).astype('f4')
if __name__ == '__main__':
    u = url(1997, 12, 15); h = hode(u); print(h['dim']); [print(k, v['form'], v['type'], v['start'], {a: b for a, b in v['attr'].items() if a in ('scale_factor', 'add_offset', '_FillValue', 'units')}) for k, v in h['var'].items()]
    la, lo, de = akse(u, h, 'lat'), akse(u, h, 'lon'), akse(u, h, 'depth'); print(la[:3], la[-3:], np.unique(np.round(np.diff(la), 3)), lo[:3], lo[-2:], de); t = time.time(); x = lag(u, h, 'water_u'); print(x.shape, np.nanmin(x), np.nanmax(x), np.isnan(x).mean(), time.time() - t)
    np.savez('raa/akser.npz', lat=la, lon=lo, dyp=de)
