"""NASA GISTEMP v4 (1200 km glatting) som kart og kurve. Bruk: python -I gistemp.py gistemp1200_GHCNv4_ERSSTv5.nc.gz GLB.Ts+dSST.csv. Skriver data/malt.bin og data/malt.json."""
import csv, gzip, io, json, os, sys
import h5py, numpy as np
from scipy.io import netcdf_file
UT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../assets/geography/varmer/data'); LAV, HOY = -5., 8.; SISTE = 2025
b = gzip.open(sys.argv[1]).read()
if b[:3] == b'CDF': h = netcdf_file(io.BytesIO(b), mmap=False); T = h.variables['tempanomaly']; x, s = np.array(T[:]), float(T.scale_factor); lat = np.array(h.variables['lat'][:])
else: h = h5py.File(io.BytesIO(b)); T = h['tempanomaly']; x, s = T[:], float(np.ravel(T.attrs['scale_factor'])[0]); lat = h['lat'][:]
n = SISTE - 1880 + 1; x = np.where(x == 32767, np.nan, x * s)[: n * 12].reshape(n, 12, 90, 180); assert lat[0] < 0 and x.shape[0] == n
ant = np.isfinite(x).sum(1); a = np.where(ant >= 6, np.nansum(x, 1) / np.maximum(ant, 1), np.nan)
basis = a[:31]; nok = np.isfinite(basis).sum(0) >= 10; a = np.where(nok, a - np.nansum(basis, 0) / np.maximum(np.isfinite(basis).sum(0), 1), np.nan)
def vekt(ut, inn):  # overlapp mellom to jevne rutenett
    e, f = np.linspace(0, 1, ut + 1), np.linspace(0, 1, inn + 1); return np.clip(np.minimum(e[1:, None], f[None, 1:]) - np.maximum(e[:-1, None], f[None, :-1]), 0, None)
W = np.cos(np.radians(lat)); R, K = vekt(36, 90) * W, vekt(72, 180); m = np.isfinite(a)
teller, nevner = (np.einsum('ij,tjk,lk->til', R, q, K, optimize=True) for q in (np.where(m, a, 0), m * 1.)); full = np.einsum('ij,lk->il', R, K); k = np.where(nevner > .5 * full, teller / np.maximum(nevner, 1e-9), np.nan)
w = np.array([1, 2, 3, 2, 1.]); g = np.full_like(k, np.nan)
for t in range(n):
    i = [j for j in range(t - 2, t + 3) if 0 <= j < n]; v = w[[j - t + 2 for j in i]][:, None, None] * np.isfinite(k[i]); S = v.sum(0); g[t] = np.where(S >= 4, np.nansum(v * np.nan_to_num(k[i]), 0) / np.maximum(S, 1e-9), np.nan)
B = np.clip(np.round((np.nan_to_num(g) - LAV) / (HOY - LAV) * 254), 0, 254).astype('u1'); B[~np.isfinite(g)] = 255; B = B[::2, ::-1]; d = B.copy(); d[1:] = B[1:] - B[:-1]; open(UT + '/malt.bin', 'wb').write(gzip.compress(d.tobytes(), 9, mtime=0))
rad = list(csv.reader(open(sys.argv[2])))[1:]; j = rad[0].index('J-D'); O = np.array([float(r[j]) for r in rad[1:] if int(r[0]) <= SISTE]); assert len(O) == n
json.dump({'fra': 1880, 'verdier': (O - O[:31].mean()).round(3).tolist()}, open(UT + '/malt.json', 'w'), separators=(',', ':'))
def omraade(s_, n_, v, o): la, lo = (lat >= s_) & (lat <= n_), np.arange(-179, 180, 2); q = a[:, la][:, :, (lo >= v) & (lo <= o)]; f = np.isfinite(q); ww = f * W[la][None, :, None]; return (np.nan_to_num(q) * ww).sum((1, 2)) / ww.sum((1, 2))
G = O - O[:31].mean()
for navn, y in (('Jorda', G), ('Rutenett', omraade(-90, 90, -180, 180)), ('Norge', omraade(58, 71, 5, 27)), ('Svalbard', omraade(76, 81, 10, 30)), ('Arktis', omraade(66, 90, -180, 180)), ('Sahara', omraade(18, 30, -10, 30))): print('%-9s 2016-25 %+.2f  2011-20 %+.2f' % (navn, y[-10:].mean(), y[131:141].mean()))
print('mangler i basis: %.0f %% av flaten; bilder %d, %d kB' % (100 * (1 - (nok * W[:, None]).sum() / (W.sum() * 180)), len(B), os.path.getsize(UT + '/malt.bin') // 1024))
