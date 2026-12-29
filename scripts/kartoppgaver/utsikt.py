"""Perspektivbilder av ekte terreng: høydedata med satellittbilde (Sentinel-2 cloudless 2016) lagt over."""
import io, math, os, sys, numpy as np, numba as nb, requests
from PIL import Image
from concurrent.futures import ThreadPoolExecutor
from terreng import *; from relieff import himmel, skygge, lys
EOX = 'https://tiles.maps.eox.at/wmts/1.0.0/s2cloudless_3857/default/g/{z}/{y}/{x}.jpg'
def satellitt(u, w, h, z):
    n = 2 ** z * 256; a, b, c, d = int(u.x0 * n) // 256, int(u.y0 * n) // 256, int(u.x1 * n) // 256, int(u.y1 * n) // 256
    def g(t):
        f = f'{RAA}/s2/{z}/{t[0]}-{t[1]}.jpg'
        if not os.path.exists(f):
            r = S.get(EOX.format(z=z, x=t[0], y=t[1]), timeout=60); r.raise_for_status(); os.makedirs(os.path.dirname(f), exist_ok=True); open(f, 'wb').write(r.content)
        return Image.open(f).convert('RGB')
    T = [(x, y) for y in range(b, d + 1) for x in range(a, c + 1)]
    A = Image.new('RGB', ((c - a + 1) * 256, (d - b + 1) * 256))
    with ThreadPoolExecutor(12) as e:
        for (x, y), i in zip(T, e.map(g, T)): A.paste(i, ((x - a) * 256, (y - b) * 256))
    return np.asarray(A.crop((round(u.x0 * n) - a * 256, round(u.y0 * n) - b * 256, round(u.x1 * n) - a * 256, round(u.y1 * n) - b * 256)).resize((w, h), Image.LANCZOS), 'f4') / 255
@nb.njit(parallel=True, fastmath=True, cache=True)
def kast(H, T, topp, ox, oy, oz, fx, fy, fz, rx, ry, ux, uy, uz, W, Hh, tanv, celle, sky0, sky1, dis, maks, krum):
    ut = np.zeros((Hh, W, 3), np.float32); h, w = H.shape
    for j in nb.prange(Hh):
        for i in range(W):
            a = (2 * (i + .5) / W - 1) * tanv; b = (1 - 2 * (j + .5) / Hh) * tanv * Hh / W
            dx = fx + a * rx + b * ux; dy = fy + a * ry + b * uy; dz = fz + b * uz; n = math.sqrt(dx * dx + dy * dy); L = math.sqrt(n * n + dz * dz); dx /= n; dy /= n; dz /= n
            t = 30.; dt = 6.; truffet = False; pt = t
            while t < maks:
                X = (ox + dx * t) / celle; Y = (oy + dy * t) / celle; Z = oz + dz * t
                if X < 1 or Y < 1 or X >= w - 2 or Y >= h - 2: break
                if Z > topp and dz >= 0: break
                ii = int(X); jj = int(Y); p = X - ii; q = Y - jj
                v = (H[jj, ii] * (1 - p) + H[jj, ii + 1] * p) * (1 - q) + (H[jj + 1, ii] * (1 - p) + H[jj + 1, ii + 1] * p) * q - t * t * krum
                if v >= Z:
                    lo = pt; hi = t
                    for _ in range(9):
                        m = (lo + hi) / 2; X = (ox + dx * m) / celle; Y = (oy + dy * m) / celle; ii = int(X); jj = int(Y); p = X - ii; q = Y - jj
                        v = (H[jj, ii] * (1 - p) + H[jj, ii + 1] * p) * (1 - q) + (H[jj + 1, ii] * (1 - p) + H[jj + 1, ii + 1] * p) * q - m * m * krum
                        if v >= oz + dz * m: hi = m
                        else: lo = m
                    t = hi; truffet = True; break
                pt = t; dt = max(4., min((Z - v) * .35, t * .012 + 5)); t += dt
            s = min(1., max(0., b / (tanv * Hh / W) * .9 + .12)); g = s ** .7
            if truffet:
                X = (ox + dx * t) / celle; Y = (oy + dy * t) / celle; ii = int(X); jj = int(Y); p = X - ii; q = Y - jj; f = 1 - math.exp(-t / dis)
                for c in range(3):
                    k = (T[jj, ii, c] * (1 - p) + T[jj, ii + 1, c] * p) * (1 - q) + (T[jj + 1, ii, c] * (1 - p) + T[jj + 1, ii + 1, c] * p) * q
                    ut[j, i, c] = k * (1 - f) + sky0[c] * f * .8
            else:
                for c in range(3): ut[j, i, c] = -(sky0[c] * (1 - g) + sky1[c] * g)
    return ut
def blatt(T, u, w, h):
    """Fjorder og sjøer er nesten svarte i satellittbildene. Gjør dem tydelig blå. T er lineær."""
    from dekke import klasser, rens
    V = rens(klasser(u, w, h), [80], 1, 300)[..., None]; return T * (1 - V) + (.25 * T + np.array([.035, .13, .24])) * V
def utsikt(ut, lon0, lat0, over, mot, fov=50, W=1600, forhold=2.0, km=34, z=13, ned=0, az=225, el=34, disig=38000, styrke=1., hev=1.0, midt=.45, auto=True, vann=False, kilde='terr', n=3200, berg=0., farge=.92, moh=None, lager=None):
    """over = meter over bakken (eller moh = høyde over havet), mot = retning i grader, ned = blikket ned i grader.
    kilde og n = høydedata og antall ruter på tvers. berg = hvor mye bratte vegger får bergfarge i stedet for det utsmurte satellittbildet."""
    from kilder import hoyder
    m = math.radians(mot); c = math.cos(math.radians(lat0)); d = km * midt * 1000; b0 = d * math.sin(m); n0 = d * math.cos(m)
    u = Utsnitt(lon0 + math.degrees(b0 / (R * c)), lat0 + math.degrees(n0 / R), km, 1.0); w = min(n, round(km * 1000 / (10 if kilde == 'terr' else 2))); H = hoyder(u, w, w, kilde); celle = u.meter(w)
    T = satellitt(u, w, w, z) ** 2.2; T = blatt(T, u, w, w) if vann else T; P = (H / celle).astype('f4'); S0 = skygge(P, az, el, 2600 / celle); L = lys(P, az, el); hi = himmel(P, 12, max(60, 420 / celle))
    if berg:
        gy, gx = np.gradient(P); s = np.clip((np.hypot(gx, gy) - .85) / .7, 0, 1)[..., None] * berg; T = T * (1 - s) + (T.mean(-1, keepdims=True) * .5 + .11) * np.array([1.04, 1., .95]) * s
    lyss = (.36 * hi[..., None] * np.array([.96, .98, 1.04]) + .95 * (L * S0)[..., None] * np.array([1.08, 1., .88])) * styrke
    grå = T.mean(-1, keepdims=True); T = np.clip((grå + (T - grå) * farge) * np.array([1.05, 1., .9]), 0, 1) * 1.75 * lyss
    px, py = u.pos(lon0, lat0); ox, oy = px * w * celle, py * w * celle; g = H[int(py * w), int(px * w)]; oz = moh if moh else g * hev + over
    p = math.radians(-ned); f = (math.sin(m) * math.cos(p), -math.cos(m) * math.cos(p), math.sin(p)); r = (math.cos(m), math.sin(m)); up = (-math.sin(m) * math.sin(p), math.cos(m) * math.sin(p), math.cos(p))
    B = kast((H * hev).astype('f4'), T.astype('f4'), float(H.max() * hev) + 5, ox, oy, float(oz), *f, *r, *up, W * 3 // 2, round(W / forhold) * 3 // 2, math.tan(math.radians(fov / 2)), celle, np.array([.74, .84, .93]) ** 2.2, np.array([.27, .50, .80]) ** 2.2, disig, km * 1000., 1 / (2 * 6371000 * 1.15))
    er = B.sum(-1) < 0; sky = -B * er[..., None]; B = np.where(er[..., None], 0, B)
    lum = B.mean(-1); m0 = lum[~er]; B = B * (.23 / max(1e-3, float(np.exp(np.log(m0 + 1e-3).mean())))) ** .8 if auto else B
    B = 1 - np.exp(-B * 1.25); B = np.where(er[..., None], sky, B); I = Image.fromarray((np.clip(B, 0, 1) ** (1 / 2.2) * 255).astype('u1')).resize((W, round(W / forhold)), Image.LANCZOS)
    I.save(ut, quality=80, **({'method': 6} if ut.endswith('webp') else {})); print(ut, 'bakke', round(float(g)), 'celle', round(celle, 1), flush=True)
