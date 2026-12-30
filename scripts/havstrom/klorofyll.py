"""Plankton (klorofyll) fra NASAs månedskart 2002–: fargene i videoen regnes tilbake til skalaen og legges i vanlig lengde/bredde. Middel av alle månedene."""
import subprocess, numpy as np, sys
W, H = 840, 522
p = subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', 'raa/klo/klo.mp4', '-vf', "select='not(mod(n-4,8))'", '-vsync', '0', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], capture_output=True).stdout
F = np.frombuffer(p, 'u1').reshape(-1, H, W, 3); print(F.shape); pal = F[0][455:463, 294:547].mean(0); n = len(pal)
# Mollweide: ellipsen fyller x 2…838, y 2…420
cx, cy, a, b = 420., 211., 418., 209.
la = np.arange(84 - .25, -78, -.5); lo = np.arange(-179.75, 180, .5); th = np.radians(la).copy()
for _ in range(60): th -= (2 * th + np.sin(2 * th) - np.pi * np.sin(np.radians(la))) / np.maximum(2 + 2 * np.cos(2 * th), 1e-6)
X = cx + a * np.outer(np.cos(th), lo / 180); Y = np.repeat((cy - b * np.sin(th))[:, None], len(lo), 1); xi, yi = X.round().astype(int).clip(0, W - 1), Y.round().astype(int).clip(0, H - 1)
S = np.zeros(X.shape); N = np.zeros(X.shape); land = np.zeros(X.shape)
g = np.arange(4, 256, 8); L = np.stack(np.meshgrid(g, g, g, indexing='ij'), -1).reshape(-1, 1, 3).astype('f4'); d = ((L - pal[None].astype('f4')) ** 2).sum(-1); TAB = np.where(d.min(1) < 1100, d.argmin(1), -1).astype('i2')
for f in F:
    c = f[yi, xi].astype('i4'); k = TAB[(c[..., 0] >> 3) * 1024 + (c[..., 1] >> 3) * 32 + (c[..., 2] >> 3)]; graa = np.ptp(c, -1) < 14; ok = (k >= 0) & ~graa; S += np.where(ok, k / (n - 1), 0); N += ok; land += graa & (c.mean(-1) < 165)
R = np.where(N > 3, S / np.maximum(N, 1), np.nan); R[land > len(F) * .5] = np.nan; np.savez('raa/klorofyll.npz', r=R.astype('f4'), n=N, pal=pal); print(np.nanpercentile(R, [5, 50, 95]), np.isnan(R).mean())
from PIL import Image; im = np.where(np.isnan(R)[..., None], 90, pal[(np.nan_to_num(R) * (n - 1)).astype(int)]); Image.fromarray(im.astype('u1')).save('ut/klorofyll.png')
