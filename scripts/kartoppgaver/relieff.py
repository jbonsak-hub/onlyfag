import numpy as np, numba as nb
from scipy.ndimage import gaussian_filter
@nb.njit(parallel=True, fastmath=True, cache=True)
def horisont(H, dx, dy, steg, maks):
    h, w = H.shape; O = np.zeros((h, w), np.float32)
    for y in nb.prange(h):
        for x in range(w):
            t = 0.; r = 1.5
            while r < maks:
                X = x + dx * r; Y = y + dy * r
                if X < 0 or Y < 0 or X >= w - 1 or Y >= h - 1: break
                i = int(X); j = int(Y); fx = X - i; fy = Y - j
                v = (H[j, i] * (1 - fx) + H[j, i + 1] * fx) * (1 - fy) + (H[j + 1, i] * (1 - fx) + H[j + 1, i + 1] * fx) * fy
                q = (v - H[y, x]) / r
                if q > t: t = q
                r *= steg
            O[y, x] = t
    return O
def himmel(H, n=16, maks=90):
    """Andel synlig himmel (0–1). H i piksler."""
    S = np.zeros(H.shape, 'f4')
    for k in range(n):
        a = 2 * np.pi * k / n; t = horisont(H, np.cos(a), np.sin(a), 1.22, maks); S += 1 - t / np.sqrt(1 + t * t)
    return S / n
def skygge(H, az=315, el=38, maks=300):
    a = np.radians(az); t = horisont(H, np.sin(a), -np.cos(a), 1.06, maks); v = np.degrees(np.arctan(t))
    return np.clip((el - v) / 5 + .5, 0, 1)
def lys(H, az=315, el=42):
    gy, gx = np.gradient(H); n = np.sqrt(gx * gx + gy * gy + 1); a, e = np.radians(az), np.radians(el)
    return np.clip((-gx * np.sin(a) * np.cos(e) + gy * np.cos(a) * np.cos(e) + np.sin(e)) / n, 0, 1) / np.sin(e)
def ramme(v, s):
    k = np.array([p for p, _ in s], 'f4'); F = np.array([[int(c[i:i + 2], 16) for i in (1, 3, 5)] for _, c in s], 'f4') / 255
    F = F ** 2.2; return np.stack([np.interp(v, k, F[:, i]) for i in range(3)], -1)
LAND = [(0, '#8fae78'), (.12, '#a9bd82'), (.28, '#d2cd98'), (.45, '#d9be88'), (.62, '#c39e72'), (.78, '#a98a72'), (.9, '#c4b8ae'), (1, '#f3f1ee')]
GRÅ = [(0, '#c9c5bb'), (1, '#efece6')]
HAV = [(-11000, '#0b2a4a'), (-7500, '#123d66'), (-5500, '#1f5a8a'), (-4000, '#3379a8'), (-2500, '#5b9dc3'), (-1000, '#8dc0d9'), (-200, '#b4d9e6'), (-40, '#cfe8ee'), (0, '#d9eef1')]
def tegn(H, meter, over=1.0, lav=0, topp=2000, hav=True, vann=None, bre=None, farger=LAND, az=315, dyp=HAV, mork=.55, glatt=0, vannfarge='#8fc0d6', styrke=1.0):
    """Relieffkart i sRGB. H i meter, meter = meter pr. piksel, over = overhøyning."""
    P = (gaussian_filter(H, glatt) if glatt else H) * over / meter; P = P.astype('f4')
    sk = himmel(P); L = .62 * lys(P, az) + .2 * lys(P, az - 60, 50) + .18 * lys(P, az + 60, 50); s = skygge(P, az)
    I = (.42 * sk ** 1.4 + .58 * L * (1 - mork + mork * s)); I = 1 + (I - 1) * styrke
    C = ramme((H - lav) / (topp - lav), farger)
    if hav is not False:
        m = H < 0 if hav is True else hav; C = np.where(m[..., None], ramme(H, dyp), C)
    if bre is not None: C = C * (1 - bre[..., None]) + ramme(np.zeros(H.shape), [(0, '#f4f9fc'), (1, '#f4f9fc')]) * bre[..., None]
    B = C * np.clip(I, .05, 1.7)[..., None]
    if vann is not None: B = B * (1 - vann[..., None]) + ramme(np.zeros(H.shape), [(0, vannfarge), (1, vannfarge)]) * vann[..., None] * (.9 + .1 * np.clip(I, 0, 1.2))[..., None]
    return (np.clip(B, 0, 1) ** (1 / 2.2) * 255).astype('u1')
FJELL = [(0, '#86ad7d'), (.16, '#a9bd90'), (.34, '#cdcaa4'), (.52, '#cdbd9f'), (.7, '#bfb0a2'), (.86, '#b8b1ac'), (1, '#cfccc9')]
def flat(H, f): return ramme(np.zeros(H.shape), [(0, f), (1, f)])
def fjell(H, m, over=1.15, lav=0, topp=2000, vann=None, bre=None, farger=FJELL, bakke=None, berg=.55):
    """Relieff for små utsnitt med fine høydedata: skygger og bratte vegger bærer formen, fargene er dempet.
    bakke = farger fra et satellittbilde (lineære) i stedet for høydefarger."""
    P = (H * over / m).astype('f4'); fin = lys(P, 315, 40); grov = lys(gaussian_filter(P, max(6, 140 / m)), 315, 40); S = skygge(P, 315, 40, int(1600 / m)); hi = himmel(P, 16, int(max(60, 500 / m)))
    I = .26 * hi ** 1.5 + .62 * (.72 * fin + .28 * grov) ** 1.35 * (.22 + .78 * S)
    C = ramme(np.clip((H - lav) / (topp - lav), 0, 1), farger) if bakke is None else bakke
    if berg: gy, gx = np.gradient(H / m); br = np.clip((np.hypot(gx, gy) - .75) / .8, 0, 1)[..., None] * berg; C = C * (1 - br) + flat(H, '#9d958d') * br
    if bre is not None: C = C * (1 - bre[..., None]) + flat(H, '#e4f0fa') * bre[..., None]
    I = np.clip(I, .03, 1.5)[..., None]; t = np.clip(I, 0, 1); B = C * I * (np.array([.86, .95, 1.16]) * (1 - t) + np.array([1.05, 1.01, .93]) * t)
    if vann is not None: v = vann[..., None]; B = B * (1 - v) + flat(H, '#5fa6cf') * v * (.85 + .15 * np.clip(hi, 0, 1))[..., None]
    return (np.clip(B, 0, 1) ** (1 / 2.2) * 255).astype('u1')
