"""Terrenget i kartplanet, fra Terrain Tiles: laveste høyde og middelhøyde i hver rute på 1 km, og havdybder.
Kjør: RAA=/mappe/for/raadata python3 scripts/ytreoppgaver/vannskiller_terreng.py  → RAA/europa-lav.npy, RAA/europa-hoy.npy, RAA/europa-land.npy. Med OMR=norge blir det Norge og Sverige i ruter på 500 m."""
import os, sys, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np, numba as nb
from PIL import Image, ImageDraw
from vannskiller_kart import *
X0, X1, Y0, Y1, D, ZOOM = {'europa': (-2560, 2880, -2112, 2496, 1.0, 8), 'norge': (-640, 620, 540, 2170, .5, 9)}[OMR]   # kartet i km, rutestørrelsen og nivået på høydeflisene
W, H = int((X1 - X0) / D), int((Y1 - Y0) / D)
def rute(x, y): return (x - X0) / D, (Y1 - y) / D
def raster(former, w=W, h=H, over=1, strek=None, til=rute):
    """Tegner flater (eller streker) fra Natural Earth i rutenettet."""
    M = Image.new('L', (w * over, h * over)); t = ImageDraw.Draw(M)
    for _, ringer in former:
        for r in ringer:
            lo = r[:, 0]
            if not np.any((lo > -75) & (lo < 105) & (r[:, 1] > 15)): continue
            a, b = til(*plan(lo, r[:, 1])); L = list(zip((a * over).tolist(), (b * over).tolist()))
            if len(L) < 2: continue
            # Ringer snur i former fra Natural Earth: ytre med klokka, hull mot klokka.
            if strek: t.line(L, fill=1, width=strek)
            else:
                A = float(np.sum(r[:-1, 0] * r[1:, 1] - r[1:, 0] * r[:-1, 1])); t.polygon(L, fill=1 if A < 0 else 0)
    return np.asarray(M)
@nb.njit(cache=True)
def legg(lav, sum_, ant, z, x, y, x0, y1, d):
    h, w = lav.shape
    for i in range(z.size):
        a = int(np.floor((x[i] - x0) / d)); b = int(np.floor((y1 - y[i]) / d))
        if 0 <= a < w and 0 <= b < h:
            if z[i] < lav[b, a]: lav[b, a] = z[i]
            sum_[b, a] += z[i]; ant[b, a] += 1
def fliser_i(z, x0, x1, y0, y1, land=None, N=9):
    """Flisene som dekker et utsnitt av kartplanet (bare de med land, hvis land er gitt)."""
    X, Y = np.meshgrid(np.linspace(x0, x1, int((x1 - x0) / 12 * D ** -.5) + 2), np.linspace(y0, y1, int((y1 - y0) / 12 * D ** -.5) + 2)); lo, la = geo(X, Y); ok = np.ones(X.shape, bool)
    if land is not None:
        a, b = rute(X, Y); ok = land[np.clip(b.astype(int), 0, H - 1), np.clip(a.astype(int), 0, W - 1)] > 0
    mx, my = merkator(lo[ok], la[ok]); n = 2 ** z; return sorted({(z, int(a), int(b)) for a, b in zip((mx * n).astype(int), (my * n).astype(int)) if 0 <= b < n})
def samle(fliser, x0, y1, w, h, d, bit=160):
    lav = np.full((h, w), 1e9, 'f4'); s = np.zeros((h, w), 'f8'); n = np.zeros((h, w), 'i4')
    for i in range(0, len(fliser), bit):
        for (z, a, b), F in hent(fliser[i:i + bit]).items():
            N = 2 ** z * 256; px = (a * 256 + np.arange(256) + .5) / N; py = (b * 256 + np.arange(256) + .5) / N
            lo = px * 360 - 180; la = np.degrees(np.arctan(np.sinh(np.pi * (1 - 2 * py)))); LO, LA = np.meshgrid(lo, la); x, y = plan(LO, LA); legg(lav, s, n, F.ravel(), x.ravel(), y.ravel(), x0, y1, d)
        print(i + len(fliser[i:i + bit]), 'av', len(fliser), flush=True)
    return lav, np.where(n > 0, s / np.maximum(n, 1), np.nan).astype('f4')
if __name__ == '__main__':
    t = time.time(); f = f'{RAA}/{OMR}-land.npy'
    if not os.path.exists(f): np.save(f, raster(ne('ne_10m_land') + ne('ne_10m_minor_islands')))
    land = np.load(f); print('land', land.mean(), time.time() - t, flush=True)
    from scipy.ndimage import binary_dilation
    F = fliser_i(ZOOM, X0, X1, Y0, Y1, binary_dilation(land, iterations=8)); print(len(F), 'fliser', flush=True)
    if 'tell' in sys.argv: sys.exit()
    bit = [int(v) for v in os.environ.get('BIT', '0,1').split(',')]
    if bit[1] > 1: hent(F[bit[0]::bit[1]], 16); print('hentet', time.time() - t); sys.exit()
    lav, hoy = samle(F, X0, Y1, W, H, D); np.save(f'{RAA}/{OMR}-lav.npy', lav); np.save(f'{RAA}/{OMR}-hoy.npy', hoy); print('ferdig', round(time.time() - t), 's', np.isnan(hoy).mean())
