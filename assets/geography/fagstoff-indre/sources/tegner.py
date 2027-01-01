"""Tegner blokkene på Fagstoff-siden: et landskap sett skrått ovenfra med et malt snitt i forkant.
x går mot høyre, y oppover og z mot den som ser. Snittet ligger i z = 0, og landskapet går bakover.
Alt er regnet ut her. Ingen bilder eller kart utenfra er brukt."""
import math, numpy as np, numba as nb
from PIL import Image
from scipy.ndimage import gaussian_filter, gaussian_filter1d, zoom
F = np.float32
fort = dict(fastmath=True, cache=True)

# ---------- støy ----------
@nb.njit(inline='always', **fort)
def kast(i, j, s):
    n = (i * 374761393 + j * 668265263 + s * 2147483647 + 1013904223) & 0xffffffff
    n = ((n ^ (n >> 13)) * 1274126177) & 0xffffffff
    return ((n ^ (n >> 16)) & 0xffffffff) / 4294967296.0

@nb.njit(inline='always', **fort)
def perlin(x, y, s):
    i = math.floor(x); j = math.floor(y); u = x - i; v = y - j; i = int(i); j = int(j)
    a = 6.283185 * kast(i, j, s); b = 6.283185 * kast(i + 1, j, s); c = 6.283185 * kast(i, j + 1, s); d = 6.283185 * kast(i + 1, j + 1, s)
    p = math.cos(a) * u + math.sin(a) * v; q = math.cos(b) * (u - 1) + math.sin(b) * v; r = math.cos(c) * u + math.sin(c) * (v - 1); t = math.cos(d) * (u - 1) + math.sin(d) * (v - 1)
    fu = u * u * u * (u * (u * 6 - 15) + 10); fv = v * v * v * (v * (v * 6 - 15) + 10)
    return (p + (q - p) * fu + (r - p + (t - r - q + p) * fu) * fv) * 1.5

@nb.njit(parallel=True, **fort)
def _fbm(X, Y, n, lac, gain, s, slag):
    U = np.empty(X.size, np.float32); x = X.ravel(); y = Y.ravel()
    for k in nb.prange(x.size):
        a = 1.0; f = 1.0; t = 0.0; m = 0.0; v = 1.0
        for o in range(n):
            p = perlin(x[k] * f + 17.3 * o, y[k] * f - 9.1 * o, s + o)
            if slag == 0: t += a * p
            elif slag == 1:                                  # skarpe rygger
                r = 1 - abs(p) * 1.25; r = max(r, 0.0); r *= r; r *= v; v = min(1.0, max(0.0, r * 2)); t += a * r
            else: t += a * abs(p)
            m += a; a *= gain; f *= lac
        U[k] = t / m
    return U

def fbm(X, Y, n=5, lac=2.03, gain=.5, s=0): X, Y = np.broadcast_arrays(X, Y); return _fbm(X.astype(F), Y.astype(F), n, lac, gain, s, 0).reshape(X.shape)
def rygger(X, Y, n=6, lac=2.07, gain=.5, s=0): X, Y = np.broadcast_arrays(X, Y); return _fbm(X.astype(F), Y.astype(F), n, lac, gain, s, 1).reshape(X.shape)

@nb.njit(parallel=True, **fort)
def _celler(X, Y, s):
    """Nærmeste og nest nærmeste korn. Gir (avstand 1, avstand 2, tilfeldig tall for kornet)."""
    x = X.ravel(); y = Y.ravel(); A = np.empty(x.size, np.float32); B = np.empty(x.size, np.float32); C = np.empty(x.size, np.float32)
    for k in nb.prange(x.size):
        i = int(math.floor(x[k])); j = int(math.floor(y[k])); a = 9.0; b = 9.0; c = 0.0
        for q in range(j - 1, j + 2):
            for p in range(i - 1, i + 2):
                dx = p + kast(p, q, s) - x[k]; dy = q + kast(p, q, s + 7) - y[k]; d = dx * dx + dy * dy
                if d < a: b = a; a = d; c = kast(p, q, s + 13)
                elif d < b: b = d
        A[k] = math.sqrt(a); B[k] = math.sqrt(b); C[k] = c
    return A, B, C
def celler(X, Y, s=0): X, Y = np.broadcast_arrays(X, Y); return [v.reshape(X.shape) for v in _celler(X.astype(F), Y.astype(F), s)]

def klem(v, a=0., b=1.): return np.clip(v, a, b)
def myk(a, b, v): v = klem((v - a) / (b - a)); return v * v * (3 - 2 * v)
def bl(a, b, u): return a + (b - a) * u
def hum(x, m, s): return np.exp(-((x - m) / s) ** 2)
def lin(c):
    """Hex eller sRGB 0–1 til lineært lys."""
    if isinstance(c, str): c = [int(c[i:i + 2], 16) / 255 for i in (1, 3, 5)]
    c = np.asarray(c, F); return np.where(c <= .04045, c / 12.92, ((c + .055) / 1.055) ** 2.4).astype(F)
def farge(u, *stopp):
    """Jevn overgang mellom farger: farge(u, (0, '#…'), (1, '#…'))"""
    p = [s[0] for s in stopp]; c = np.stack([lin(s[1]) for s in stopp]); return np.stack([np.interp(u, p, c[:, k]) for k in range(3)], -1).astype(F)
def malt(C):
    """Gjør malte farger om slik at de kommer uendret ut av den filmatiske kurven i tone()."""
    y = np.clip(C, 0, .985); a = 2.51 - 2.43 * y; h = .03 - .59 * y; return ((-h + np.sqrt(h * h + .56 * a * y)) / (2 * a)).astype(F)
def leggover(C, c, a): a = np.asarray(a, F)[..., None]; C += (np.asarray(c, F) - C) * a; return C

# ---------- terreng ----------
@nb.njit(**fort)
def _draaper(H, n, s, liv, tregh, kap, ero, avs, fordamp, tyngde, rad):
    """Regn som renner ned fjellsidene, graver og legger fra seg."""
    nz, nx = H.shape; np.random.seed(s)
    for _ in range(n):
        x = np.random.random() * (nx - 3) + 1; y = np.random.random() * (nz - 3) + 1; dx = 0.0; dy = 0.0; v = 1.0; w = 1.0; last = 0.0
        for _ in range(liv):
            i = int(x); j = int(y); u = x - i; t = y - j; a = H[j, i]; b = H[j, i + 1]; c = H[j + 1, i]; d = H[j + 1, i + 1]
            gx = (b - a) * (1 - t) + (d - c) * t; gy = (c - a) * (1 - u) + (d - b) * u; h = a * (1 - u) * (1 - t) + b * u * (1 - t) + c * (1 - u) * t + d * u * t
            dx = dx * tregh - gx * (1 - tregh); dy = dy * tregh - gy * (1 - tregh); l = math.hypot(dx, dy)
            if l < 1e-6: break
            dx /= l; dy /= l; x += dx; y += dy
            if x < 1 or y < 1 or x >= nx - 2 or y >= nz - 2: break
            p = int(x); q = int(y); u2 = x - p; t2 = y - q; h2 = H[q, p] * (1 - u2) * (1 - t2) + H[q, p + 1] * u2 * (1 - t2) + H[q + 1, p] * (1 - u2) * t2 + H[q + 1, p + 1] * u2 * t2; dh = h2 - h
            c2 = max(-dh, .01) * v * w * kap
            if last > c2 or dh > 0:
                g = min(dh, last) if dh > 0 else (last - c2) * avs; last -= g
                H[j, i] += g * (1 - u) * (1 - t); H[j, i + 1] += g * u * (1 - t); H[j + 1, i] += g * (1 - u) * t; H[j + 1, i + 1] += g * u * t
            else:
                g = min((c2 - last) * ero, -dh); last += g; sm = 0.0
                for qq in range(-rad, rad + 1):
                    for pp in range(-rad, rad + 1): sm += max(0.0, rad - math.hypot(pp, qq))
                for qq in range(-rad, rad + 1):
                    for pp in range(-rad, rad + 1):
                        k = max(0.0, rad - math.hypot(pp, qq)) / sm; jj = j + qq; ii = i + pp
                        if k > 0 and 0 <= jj < nz and 0 <= ii < nx: H[jj, ii] -= g * k
            v = math.sqrt(max(0.0, v * v - dh * tyngde)); w *= 1 - fordamp
    return H
def regn(H, n, s=1, liv=70, tregh=.08, kap=5., ero=.35, avs=.3, fordamp=.018, tyngde=5., rad=3, ms=1.):
    """ms: høyden på ett rutenettsteg, så regnet virker likt i alle målestokker."""
    return _draaper((H / ms).astype(np.float64), n, s, liv, tregh, kap, ero, avs, fordamp, tyngde, rad).astype(F) * F(ms)

@nb.njit(parallel=True, **fort)
def _skygge(H, dx, dz, sx, sy, sz, myk_, ant):
    nz, nx = H.shape; U = np.ones((nz, nx), np.float32); l = math.hypot(sx, sz); ux = sx / l; uz = sz / l; st = sy / l; steg = 1.3 * min(dx, dz)
    for j in nb.prange(nz):
        for i in range(nx):
            h0 = H[j, i]; m = 1.0; t = steg
            for k in range(ant):
                a = i + ux * t / dx; b = j - uz * t / dz
                if a < 0 or b < 0 or a >= nx - 1 or b >= nz - 1: break
                p = int(a); q = int(b); u = a - p; v = b - q; h = (H[q, p] * (1 - u) + H[q, p + 1] * u) * (1 - v) + (H[q + 1, p] * (1 - u) + H[q + 1, p + 1] * u) * v
                m = min(m, .5 + (h0 + st * t - h) / (t * myk_))
                if m <= 0: break
                t *= 1.018; t += steg * .55
            U[j, i] = max(0.0, m)
    return U
@nb.njit(parallel=True, **fort)
def _krok(H, dx, dz, rekk, ret, st):
    """Hvor mye av himmelen hvert sted ser. Daler og skar blir mørkere."""
    nz, nx = H.shape; U = np.empty((nz, nx), np.float32)
    for j in nb.prange(nz):
        for i in range(nx):
            s = 0.0
            for r in range(ret):
                a = 6.283185 * (r + .5) / ret; ca = math.cos(a); sa = math.sin(a); m = 0.0
                for k in range(1, st + 1):
                    d = rekk * (k / st) ** 2 + .8 * dx; p = min(nx - 1, max(0, int(i + ca * d / dx + .5))); q = min(nz - 1, max(0, int(j + sa * d / dz + .5))); m = max(m, (H[q, p] - H[j, i]) / d)
                s += m / math.sqrt(1 + m * m)
            U[j, i] = 1 - s / ret
    return U
def normal(H, dx, dz): gz, gx = np.gradient(H, dz, dx); n = 1 / np.sqrt(1 + gx * gx + gz * gz); return np.stack([-gx * n, n, gz * n], -1).astype(F)

# ---------- bildet ----------
@nb.njit(inline='always', **fort)
def _h(H, a, b):
    nz, nx = H.shape; a = min(max(a, 0.0), nx - 1.001); b = min(max(b, 0.0), nz - 1.001); p = int(a); q = int(b); u = a - p; v = b - q
    return (H[q, p] * (1 - u) + H[q, p + 1] * u) * (1 - v) + (H[q + 1, p] * (1 - u) + H[q + 1, p + 1] * u) * v
@nb.njit(inline='always', **fort)
def _f(C, a, b, k):
    nz, nx = C.shape[0], C.shape[1]; a = min(max(a, 0.0), nx - 1.001); b = min(max(b, 0.0), nz - 1.001); p = int(a); q = int(b); u = a - p; v = b - q
    return (C[q, p, k] * (1 - u) + C[q, p + 1, k] * u) * (1 - v) + (C[q + 1, p, k] * (1 - u) + C[q + 1, p + 1, k] * u) * v

@nb.njit(parallel=True, **fort)
def _bilde(W, Hp, aa, oy, ret, hoy, opp, ortho, H, L, hav, x0, x1, b, yb, yt, foran, side, S, sol, dis, disf):
    """H: terreng, L: ferdig belyst terrengfarge [nz, nx, 3], S: havoverflatens farge med dekning [nz, nx, 4] der det er hav.
    oy: øyet, ret/hoy/opp: retninger. ortho = 1 gir parallelle stråler. dis: hvor fort det fjerne blir borte i disen."""
    nz, nx = H.shape; ut = np.zeros((Hp, W, 4), np.float32); dx = (x1 - x0) / (nx - 1); dz = b / (nz - 1); fy, fx = foran.shape[0], foran.shape[1]; sy_, sx_ = side.shape[0], side.shape[1]
    for r in nb.prange(Hp):
        for c in range(W):
            R = 0.0; G = 0.0; B = 0.0; A = 0.0
            for q in range(aa * aa):
                px = (c + ((q % aa) + .5) / aa) / W * 2 - 1; py = 1 - (r + ((q // aa) + .5) / aa) / Hp * 2
                if ortho:
                    ox = oy[0] + hoy[0] * px + opp[0] * py; oy_ = oy[1] + hoy[1] * px + opp[1] * py; oz = oy[2] + hoy[2] * px + opp[2] * py; dx_ = ret[0]; dy_ = ret[1]; dz_ = ret[2]
                else:
                    ox = oy[0]; oy_ = oy[1]; oz = oy[2]; dx_ = ret[0] + hoy[0] * px + opp[0] * py; dy_ = ret[1] + hoy[1] * px + opp[1] * py; dz_ = ret[2] + hoy[2] * px + opp[2] * py
                l = math.sqrt(dx_ * dx_ + dy_ * dy_ + dz_ * dz_); dx_ /= l; dy_ /= l; dz_ /= l
                t0 = -1e9; t1 = 1e9; akse = 0
                for k in range(3):
                    if k == 0: o = ox; d = dx_; lo = x0; hi = x1
                    elif k == 1: o = oy_; d = dy_; lo = yb; hi = yt
                    else: o = oz; d = dz_; lo = -b; hi = 0.0
                    if abs(d) < 1e-9:
                        if o < lo or o > hi: t1 = -1e9
                        continue
                    a1 = (lo - o) / d; a2 = (hi - o) / d
                    if a1 > a2: a1, a2 = a2, a1
                    if a1 > t0: t0 = a1; akse = k
                    t1 = min(t1, a2)
                if t1 <= max(t0, 0.0): continue
                t0 = max(t0, 0.0); x = ox + dx_ * t0; y = oy_ + dy_ * t0; z = oz + dz_ * t0; h = _h(H, (x - x0) / dx, -z / dz)
                if y < h and akse != 1:
                    if akse == 2: a = (x - x0) / (x1 - x0) * (fx - 1); e = (yt - y) / (yt - yb) * (fy - 1); R += _f(foran, a, e, 0); G += _f(foran, a, e, 1); B += _f(foran, a, e, 2); A += 1
                    else: a = -z / b * (sx_ - 1); e = (yt - y) / (yt - yb) * (sy_ - 1); R += _f(side, a, e, 0); G += _f(side, a, e, 1); B += _f(side, a, e, 2); A += 1
                    continue
                vann = 0.0; vr = 0.0; vg = 0.0; vb = 0.0
                if y < hav and y >= h and akse != 1:                 # selve vannet i snittet
                    d = hav - y; k = min(1.0, d / 70.0); vr = .10 * (1 - k) + .010 * k; vg = .36 * (1 - k) + .075 * k; vb = .47 * (1 - k) + .190 * k; vann = .86
                    if d < 1.6: vr = .62; vg = .80; vb = .88; vann = .95
                    if akse == 0: vr *= .72; vg *= .72; vb *= .72
                    R += vr; G += vg; B += vb; A += 1; continue
                # følg strålen bakover til den treffer bakken eller havet
                t = t0; forrige = t0; sted = 0; lx = abs(dx_) + abs(dz_) + 1e-6; steg0 = .9 * min(dx, dz) / lx
                while t < t1:
                    forrige = t; gap = y - h; t += max(steg0, gap * .32 / (abs(dy_) + .9)); t = min(t, t1 + 1e-3); x = ox + dx_ * t; y = oy_ + dy_ * t; z = oz + dz_ * t; h = _h(H, (x - x0) / dx, -z / dz)
                    if y < h: sted = 1; break
                    if y < hav: sted = 2; break
                if sted == 0: continue
                lo = forrige; hi = t
                for k in range(9):
                    m = (lo + hi) * .5; x = ox + dx_ * m; y = oy_ + dy_ * m; z = oz + dz_ * m; h = _h(H, (x - x0) / dx, -z / dz)
                    if y < h or (sted == 2 and y < hav): hi = m
                    else: lo = m
                a = (x - x0) / dx; e = -z / dz
                if h > hav - 1e-3: cr = _f(L, a, e, 0); cg = _f(L, a, e, 1); cb = _f(L, a, e, 2)
                else: cr = _f(S, a, e, 0); cg = _f(S, a, e, 1); cb = _f(S, a, e, 2)
                f = math.exp(-max(0.0, -z - dis[0]) / dis[1]) if dis[1] > 0 else 1.0
                cr = cr * f + disf[0] * (1 - f); cg = cg * f + disf[1] * (1 - f); cb = cb * f + disf[2] * (1 - f); al = 1.0
                if dis[2] > 0: al = min(1.0, max(0.0, (dis[2] + z) / dis[3]))
                R += cr * al; G += cg * al; B += cb * al; A += al
            if A > 0: ut[r, c, 0] = R / A; ut[r, c, 1] = G / A; ut[r, c, 2] = B / A; ut[r, c, 3] = A / (aa * aa)
    return ut

class Kamera:
    """Parallellprojeksjon (ortho, bredde i enheter) eller perspektiv. Ser mot (x, y, z) fra retning az og høyde el i grader."""
    def __init__(s, W, H, mot, az=0, el=20, bredde=None, avstand=None, fov=30):
        s.W, s.H = W, H; a, e = math.radians(az), math.radians(el); fra = np.array([math.sin(a) * math.cos(e), math.sin(e), math.cos(a) * math.cos(e)]); s.ret = -fra; h = np.array([math.cos(a), 0, -math.sin(a)]); o = np.cross(-fra, h) * -1; o = np.cross(fra, h)
        s.mot = np.array(mot, float); s.ortho = bredde is not None
        if s.ortho: s.hoy = h * bredde / 2; s.opp = o * bredde / 2 * H / W; s.oy = s.mot + fra * 5000
        else: t = math.tan(math.radians(fov) / 2); s.opp = o * t; s.hoy = h * t * W / H; s.oy = s.mot + fra * avstand
        s.h, s.o = h, o
    def punkt(s, x, y, z=0.):
        """Hvor i bildet (0–1) et punkt havner."""
        p = np.array([x, y, z], float) - (s.mot if s.ortho else s.oy); u, v = p @ s.h, p @ s.o
        if s.ortho: return (u / np.linalg.norm(s.hoy) + 1) / 2, (1 - v / np.linalg.norm(s.opp)) / 2
        d = p @ s.ret; return (u / d / np.linalg.norm(s.hoy) + 1) / 2, (1 - v / d / np.linalg.norm(s.opp)) / 2

def tone(C, eksp=1.):
    """Filmatisk kurve og sRGB."""
    C = C * eksp; C = C * (2.51 * C + .03) / (C * (2.43 * C + .59) + .14); C = klem(C); return np.where(C <= .0031308, C * 12.92, 1.055 * np.maximum(C, 1e-9) ** (1 / 2.4) - .055)
def lagre(ut, fil, eksp=1., q=82, gjennomsiktig=True):
    rgb = tone(ut[..., :3], eksp); a = ut[..., 3]; im = (np.dstack([rgb, a]) * 255 + .5).clip(0, 255).astype(np.uint8); im = Image.fromarray(im if gjennomsiktig else im[..., :3]); im.save(fil, quality=q, method=6) if str(fil).endswith('.webp') else im.save(fil); return im

class Blokk:
    def __init__(s, x0, x1, b, yb, yt, nx, nz): s.x0, s.x1, s.b, s.yb, s.yt, s.nx, s.nz = x0, x1, b, yb, yt, nx, nz; s.dx = (x1 - x0) / (nx - 1); s.dz = b / (nz - 1); s.x = np.linspace(x0, x1, nx, dtype=F)[None, :]; s.z = -np.linspace(0, b, nz, dtype=F)[:, None]; s.X, s.Z = np.broadcast_arrays(s.x, s.z); s.hav = -1e5
    def flate(s, tetthet): """Rutenettet snittet males på."""; w, h = int((s.x1 - s.x0) * tetthet), int((s.yt - s.yb) * tetthet); return np.meshgrid(np.linspace(s.x0, s.x1, w, dtype=F), np.linspace(s.yt, s.yb, h, dtype=F))
    def lys(s, alb, sol=(-.55, .62, .56), solf=(1., .95, .86), styrke=3.0, himmel=(.60, .74, .95), hs=.9, ruhet=0., rekk=None, myk_=.09):
        """Belyser terrenget med sol, himmellys, skygge og mørke daler."""
        d = np.array(sol, float); d /= np.linalg.norm(d); N = normal(s.H, s.dx, s.dz); sk = _skygge(s.H, s.dx, s.dz, *d, myk_, 260); s.sk = sk; kr = _krok(s.H, s.dx, s.dz, rekk or s.b * .12, 14, 9); s.kr = kr; s.N = N
        n = klem(N @ d.astype(F)) * sk; s.sol = d; h = (.55 + .45 * N[..., 1]) * kr; return alb * (n[..., None] * lin(solf) * F(styrke) + h[..., None] * lin(himmel) * F(hs) + .05)
    def sjo(s, ramme=((0, '#9fd6d3'), (7, '#6dbbc7'), (24, '#3f95b8'), (40, '#22699a'), (56, '#154f7d'), (95, '#0b3054')), vis=.9, glans=.10, bolger=.5, s_=5):
        """Havet sett ovenfra: farge etter dybde, formen på bunnen skimtes, bølger og skum ved land."""
        d = np.maximum(s.hav - s.H, 0); c = farge(d, *ramme); rel = klem(1 + vis * ((s.N @ s.sol.astype(F)) / s.sol[1] - 1), .45, 1.7) * (1 - .35 * (1 - s.kr)); c = c * rel[..., None]
        b = fbm(s.X * .05, s.Z * .11, 4, s=s_) * bolger; g = np.gradient(b, s.dz, s.dx); c = c * (1 + 1.1 * klem(b, -.4, .5)[..., None] * .22) + lin('#dff1f8') * (glans * klem(g[1] * -4 + g[0] * 3 - .25, 0, .5))[..., None]
        sk = np.exp(-d / 1.1) * myk(-.25, .25, fbm(s.X * .16, s.Z * .2, 3, s=s_ + 2) + .22); c = c + (lin('#f2fafc') - c) * (sk * .8)[..., None]; return (c * 1.25).astype(F)
    def tegn(s, kam, aa=2, dis=(0, 0, 0, 1), disf=(0, 0, 0)):
        S = getattr(s, 'S', None); S = s.L if S is None else S; side = getattr(s, 'side', s.foran); return _bilde(kam.W, kam.H, aa, kam.oy.astype(float), kam.ret.astype(float), kam.hoy.astype(float), kam.opp.astype(float), int(kam.ortho), s.H.astype(F), s.L.astype(F), float(s.hav), float(s.x0), float(s.x1), float(s.b), float(s.yb), float(s.yt), s.foran.astype(F), side.astype(F), S.astype(F), s.sol.astype(float), np.array(dis, float), np.array(disf, float))

# ---------- snittet ----------
SED = [(0, '#d3bb8e'), (.18, '#c6a67a'), (.21, '#ad8763'), (.42, '#c8a87d'), (.45, '#dfcea6'), (.66, '#d0b78a'), (.69, '#a5805f'), (1, '#bd9a73')]
@nb.njit(parallel=True, fastmath=True)
def _naer(X, Y, P, T):
    d = np.empty(X.shape, np.float32); s = np.empty(X.shape, np.float32)
    for j in nb.prange(X.shape[0]):
        for i in range(X.shape[1]):
            m = 1e9; q = 0
            for k in range(P.shape[0]):
                e = (P[k, 0] - X[j, i]) ** 2 + (P[k, 1] - Y[j, i]) ** 2
                if e < m: m = e; q = k
            a = P[max(0, q - 1)]; b = P[min(P.shape[0] - 1, q + 1)]; tx = b[0] - a[0]; ty = b[1] - a[1]; l = math.hypot(tx, ty); tx /= l; ty /= l; u = X[j, i] - P[q, 0]; v = Y[j, i] - P[q, 1]; d[j, i] = u * ty - v * tx; s[j, i] = T[q] + u * tx + v * ty
    return d, s
def kurve(X, Y, P, k=3):
    """Avstand fra kurven P (positiv under den) og hvor langt langs den hvert punkt ligger."""
    P = np.asarray(P, F); T = np.r_[0, np.cumsum(np.hypot(*np.diff(P, axis=0).T))].astype(F); d, s = _naer(X[::k, ::k], Y[::k, ::k], P, T); f = (X.shape[0] / d.shape[0], X.shape[1] / d.shape[1]); return zoom(d, f, order=1), zoom(s, f, order=1)
def synk(x, y, fall=51, l=190, til=900, e=.9):
    """Banen til en plate som bøyes ned: fra (x, y), til den heller `fall` grader etter lengden l."""
    P = [(x, y)]
    for s in np.arange(0, til, 2.): t = math.radians(fall) * myk(0, l, s) ** e; x += 2 * math.cos(t); y -= 2 * math.sin(t); P.append((x, y))
    return P

class Snitt:
    """Flaten i forkant av en blokk, malt med lag av stein. Alle masker er tall fra 0 til 1."""
    def __init__(s, b, tett, fro=200):
        s.b = b; s.X, s.Y = b.flate(tett); s.t = tett; s.x = s.X[0]; s.topp = np.interp(s.x, b.x[0], b.H[0]).astype(F); s.glatt = gaussian_filter1d(s.topp, 16 * tett); s.d = s.topp[None] - s.Y; s.dg = s.glatt[None] - s.Y; X, Y = s.X, s.Y; s.fro = fro
        s.m1, s.m2, s.m3 = fbm(X / 170, Y / 120, 5, s=fro + 1), fbm(X / 34, Y / 30, 5, s=fro + 2), fbm(X / 5, Y / 5, 4, s=fro + 3); s.strom = fbm(X / 150 + 1.6 * s.m1, Y / 30 + 1.4 * s.m1, 5, s=fro + 4); s.glo = np.zeros_like(X); s.C = None; s.rng = np.random.default_rng(fro)
    def fbm1(s, l, fro): return fbm(s.x[None] / l, s.x[None] * 0, 3, s=fro)[0]
    def paa(s, c, a): leggover(s.C, c, a)
    def mantel(s, topp=-60, h=660):
        """Varm og fast stein, lysest rett under platene."""
        s.C = farge(klem((topp - s.Y) / h + .10 * s.m1), (0, '#a46d52'), (.3, '#935c47'), (.65, '#794838'), (1, '#5b342b')) * (1 + .34 * s.strom + .12 * s.m3 + .12 * s.m2)[..., None]
    def varme(s, maske, styrke, c='#c9774a'): s.paa(lin(c) * (1 + .34 * s.strom + .15 * s.m2)[..., None], klem(maske) * styrke)
    def stiv(s, a, land=False): s.paa(farge(klem(.46 + .5 * s.m2 + .25 * s.m3), *(((0, '#7b6c61'), (1, '#9a8a7b')) if land else ((0, '#697780'), (1, '#8f9ba1')))), a)
    def basalt(s, a): s.paa(farge(klem(.5 + .5 * s.m2 + .35 * s.m3), (0, '#39444d'), (1, '#56636c')) * (1 - .22 * (np.abs(((s.X + 3 * s.m2) / 7.) % 1 - .5) < .08))[..., None], a)
    def gneis(s, a, fold=0.): b = np.sin(s.Y * .42 + 13 * fbm(s.X / 120, s.Y / 46, 4, s=s.fro + 7) + fold); s.paa(farge(klem(.5 + .20 * b + .42 * s.m2 + .22 * s.m3), (0, '#a07a68'), (.5, '#b98f79'), (1, '#d0a891')), a)
    def granitt(s, a, terskel=.12): s.paa(farge(klem(.5 + .6 * s.m3 + .3 * s.m2), (0, '#b48b83'), (1, '#dcbab0')), myk(terskel, terskel + .08, fbm(s.X / 62, s.Y / 30, 4, s=s.fro + 8)) * a * .5)
    def sed(s, a, u, rampe=SED): s.paa(farge(u % 1, *rampe) * (1 + .12 * s.m3[..., None]), a)
    def strato(s, a, u): s.paa(farge(u % 1, (0, '#54464a'), (.42, '#5b4c4f'), (.48, '#b59c84'), (.95, '#a48b75'), (1, '#54464a')) * (1 + .15 * s.m3[..., None]), a)
    def skjold(s, a, u): s.paa(farge(u % 1, (0, '#4f4449'), (.7, '#62555a'), (.8, '#3a3035'), (1, '#4f4449')) * (1 + .15 * s.m3[..., None]), a)
    def _felt(s, x0, x1): return slice(*np.searchsorted(s.x, [x0, x1]))
    def ror(s, pts, r, a=1., fro=1, sleng=5):
        """Glødende vei for magma: en ujevn sprekk gjennom punktene, med bredde fra r[0] til r[1]."""
        pts = np.array(pts, float); n = len(pts); t = np.linspace(0, 1, 160); g = np.linspace(0, 1, n); px = np.interp(t, g, pts[:, 0]) + sleng * fbm(t[None] * 7, t[None] * 0 + fro, 3, s=fro)[0]; py = np.interp(t, g, pts[:, 1]); rr = np.interp(t, [0, 1], r) * (1 + .8 * fbm(t[None] * 13, t[None] * 0 + fro, 2, s=fro + 1)[0]); i = s._felt(px.min() - 30, px.max() + 30); X, Y = s.X[:, i], s.Y[:, i]; d = np.full(X.shape, 1e9, F)
        for u, v, w in zip(px, py, rr): d = np.minimum(d, np.hypot(X - u, Y - v) / w)
        s.glo[:, i] = np.maximum(s.glo[:, i], a * np.exp(-np.maximum(d - .5, 0) ** 2 * 1.6))
    def kammer(s, cx, cy, bx, by, k=1.): d = np.hypot((s.X - cx) / bx, (s.Y - cy) / by) + .75 * fbm(s.X / 13 / k, s.Y / 7 / k, 3, s=s.fro + 11); s.glo = np.maximum(s.glo, myk(1.05, .55, d) * (.55 + .5 * myk(-.25, .3, fbm(s.X / 6 / k, s.Y / 4 / k, 3, s=s.fro + 12))))
    def draape(s, u, v, r, a): i = s._felt(u - 7 * r, u + 7 * r); s.glo[:, i] = np.maximum(s.glo[:, i], a * np.exp(-(np.hypot(s.X[:, i] - u, (s.Y[:, i] - v) / 1.5) / r) ** 4))
    def draaper(s, n, x0, x1, y0, y1, r0, r1, a):
        for _ in range(n): s.draape(s.rng.uniform(x0, x1), s.rng.uniform(y0, y1), s.rng.uniform(r0, r1), a)
    def glod(s, aura=9, styrke=.34):
        """Legger magmaen oppå, med litt lys på steinen rundt."""
        g = s.glo; s.C += lin('#ff6a1e') * (gaussian_filter(g, aura * s.t) * styrke)[..., None]; s.paa(farge(klem(g), (0, '#8a2f16'), (.45, '#d9481a'), (.75, '#ff8a30'), (1, '#ffd27f')), myk(.12, .42, g)); s.glo = np.zeros_like(g)
    def ferdig(s, kant=.28):
        """Litt mørkere rett under kanten, og ujevn stein."""
        C = s.C * (1 - kant * np.exp(-np.maximum(s.d, 0) / 5))[..., None]; r = gaussian_filter(s.m2 + .6 * s.m3, .7); gy, gx = np.gradient(r); return malt(C * (1 + klem((gx - gy) * 1.3 * s.t, -.13, .13))[..., None])

# ---------- landskap ----------
def kjegle(H, x, z, cx, cz, r, h, krater=.11, s=1, form=1.5, fot=10):
    """Bratt vulkan med renner i sidene og krater på toppen."""
    d = np.hypot(x - cx, z - cz); v = np.arctan2(z - cz, x - cx); t = klem(1 - d / r); renne = 1 - .09 * np.abs(np.sin(v * 9 + 2.2 * fbm(x / 14, z / 14, 3, s=s))) * myk(1, .5, t) * (t > 0); k = h * t ** form * renne; k = np.where(d < r * krater, np.minimum(k, h * (1 - krater) ** form - h * .09 * (1 - d / (r * krater))), k); return np.maximum(H, H * (1 - myk(0, .5, t)) + k + fot * myk(0, .25, t)).astype(F)
class Mark:
    """Farger på bakken: gras, skog, stein, snø, strand og havbunn."""
    def __init__(s, b, l=1.): x, z = b.X / l, b.Z / l; s.b = b; s.n1, s.n2, s.n3 = fbm(x / 60, z / 60, 4, s=101), fbm(x / 11, z / 11, 4, s=102), fbm(x / 2.6, z / 2.6, 3, s=103); s.bratt = 1 - normal(b.H, b.dx, b.dz)[..., 1]; s.al = None
    def paa(s, c, a): leggover(s.al, lin(c) if isinstance(c, str) else c, a)
    def gras(s, skog=1., grense=(56, 32), farger=('#6f9250', '#87a05a', '#a9ae6c')): s.al = farge(klem(.5 + s.n1 * 1.1 + s.n2 * .5), (0, farger[0]), (.5, farger[1]), (1, farger[2])); s.paa(lin('#3f6b3c') * (.8 + .5 * s.n3[..., None]), myk(.0, .14, s.n1 * .7 + s.n2 * .55 + .03) * myk(*grense, s.b.H) * .92 * skog)
    def stein(s, lo=32, hi=54, b0=.14, b1=.34, farger=('#655d56', '#8b8277', '#a99e8f')): s.paa(farge(klem(.5 + s.n2 * 1.3 + s.n3 * .5), (0, farger[0]), (.55, farger[1]), (1, farger[2])), klem(np.maximum(myk(b0, b1, s.bratt + .10 * s.n2), myk(lo, hi, s.b.H + 14 * s.n2))))
    def basalt(s, a): s.paa(farge(klem(.5 + s.n2 + s.n3 * .6), (0, '#3a3136'), (1, '#6a5a58')), a)
    def sno(s, grense, a=1.): s.paa('#e9eff5', myk(-4, 5, s.b.H - grense + 14 * s.n2 - 16 * myk(.3, .55, s.bratt)) * a)
    def strand(s, hoy=4.4): s.paa('#d9c692', myk(hoy, hoy * .32, s.b.H + .45 * hoy * s.n2) * (s.b.H > 0) * (1 - myk(.08, .18, s.bratt)))
    def bunn(s): s.paa(farge(klem(.5 + s.n2 * .6 + s.n3 * .2 + .012 * (s.b.H + 55)), (0, '#76797a'), (1, '#b3aa94')), (s.b.H < 0) * 1.)

