"""Havdybde langs snittet gjennom Atlanterhavet, fra terrengflisene på AWS (elevation-tiles-prod, terrarium; under havet ETOPO1/GEBCO)."""
import io, math, numpy as np, urllib.request
from PIL import Image
z = 5; s = np.load('raa/atlanter-snitt.npz'); la, lo = s['lat'], s['lon'] if 'lon' in s.files else None; lo = (np.asarray(lo) + 180) % 360 - 180; T = {}
def flis(x, y):
    if (x, y) not in T: T[x, y] = np.asarray(Image.open(io.BytesIO(urllib.request.urlopen(f'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png', timeout=60).read())).convert('RGB')).astype(float)
    return T[x, y]
D = []
for a, o in zip(la, lo):
    n = 2 ** z * 256; px = (o + 180) / 360 * n; py = (1 - math.asinh(math.tan(math.radians(a))) / math.pi) / 2 * n; t = flis(int(px) // 256, int(py) // 256); q = t[int(py) % 256, int(px) % 256]; D.append(-(q[0] * 256 + q[1] + q[2] / 256 - 32768))
D = np.array(D); np.save('raa/atlanter-dybde.npy', D); print(len(D), np.round(D[::12]).astype(int), np.round(la[::12]), np.round(lo[::12]))
