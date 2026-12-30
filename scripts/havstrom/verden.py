"""Årsmiddel på 0,25° (lat −78…84 fra nord, lon −180…). Regnes med arealmidler fra HYCOMs rutenett."""
import numpy as np, warnings; warnings.simplefilter('ignore')
A = np.load('raa/akser.npz'); la, lo = A['lat'], A['lon']; M = np.load('raa/strom-mnd.npy', mmap_mode='r')
N, S, D = 84, -78, .25; H, W = int((N - S) / D), int(360 / D)
j = np.floor((N - la) / D).astype(int); i = np.floor((lo + 180) / D).astype(int) % W; ok = (j >= 0) & (j < H)
def grov(a):
    R = np.zeros((H, W)); T = np.zeros((H, W)); g = np.isfinite(a); b = np.where(g, a, 0)
    k = np.zeros((len(la), W)); n = np.zeros_like(k); np.add.at(k.T, i, b.T); np.add.at(n.T, i, g.T.astype(float)); np.add.at(R, j[ok], k[ok]); np.add.at(T, j[ok], n[ok]); return np.where(T > 0, R / np.maximum(T, 1), np.nan)
U = np.stack([np.stack([grov(np.asarray(M[m, c])) for c in (0, 1)]) for m in range(12)]).astype('f4'); np.save('raa/strom025-mnd.npy', U); U = U.mean(0); np.save('raa/strom025.npy', U)
f = np.hypot(*U); print(U.shape, np.nanmax(f), np.nanpercentile(f, [50, 90, 99]))
