"""En stratovulkan i utbrudd: askesky, pyroklastisk strøm, lava og lahar i ett landskap. Bruk: python utbrudd.py mappe [tetthet]
Landskapet tegnes som de andre blokkene. Skyene legges oppå som mange kuler med ujevn overflate, bakerst først."""
import sys
from tegner import *
from tegner import _fbm
mappe = sys.argv[1]; q = float(sys.argv[2]) if len(sys.argv) > 2 else 3.
L, B, YB, YT, EL, LOFT = 340, 150, -24, 92, 20, 156
V, VZ, R, HV = 122, -74, 112, 76                                   # vulkanen: sted, avstand bakover, bredde og høyde
SOL = np.array((-.62, .52, .46)); SOL /= np.linalg.norm(SOL)
ELV = np.array([(136, -60), (146, -47), (160, -39), (176, -35), (189, -28), (197, -19), (211, -12), (229, -7), (239, 2)], float)   # dalen som laharen følger
LAVA = np.array([(118, -66), (113, -56), (109, -48), (101, -39), (98, -31)], float)

def bane(P, n=260):
    from scipy.interpolate import PchipInterpolator, CubicSpline
    t = np.r_[0, np.cumsum(np.hypot(*np.diff(P, axis=0).T))]; return CubicSpline(t, P)(np.linspace(0, t[-1], n))
def langs(x, z, P):
    """Avstand til banen, og hvor langt langs den (0–1)."""
    from scipy.spatial import cKDTree
    C = bane(P); d, i = cKDTree(C).query(np.c_[x.ravel(), z.ravel()]); return d.reshape(x.shape).astype(F), (i.reshape(x.shape) / (len(C) - 1)).astype(F)

@nb.njit(**fort)
def _puff(ut, cx, cy, r, far, alfa, sx, sy, sz, skr, s, ru, myk_):
    H, W = ut.shape[:2]; R = r * 1.3
    for j in range(max(0, int(cy - R)), min(H, int(cy + R) + 1)):
        for i in range(max(0, int(cx - R)), min(W, int(cx + R) + 1)):
            h0 = hx = hy = 0.
            for k in range(3):
                x = i + (k == 1); y = j + (k == 2); u = (x - cx) / r; v = (y - cy) / r; n = 0.; a = .5; f = 2.1
                for o in range(3): n += a * perlin(u * f + s * 7.13, v * f + s * 3.71, s + o); a *= .5; f *= 2.1
                p = math.sqrt(u * u + v * v) + ru * n; h = math.sqrt(max(0., 1 - p * p))
                if k == 0: h0 = h; p0 = p
                elif k == 1: hx = h
                else: hy = h
            if p0 >= 1: continue
            nx = -(hx - h0) * r; ny = (hy - h0) * r; l = math.sqrt(nx * nx + ny * ny + myk_); nx /= l; ny /= l; nz = math.sqrt(myk_) / l
            d = nx * sx + ny * sy + nz * sz; d = max(0., .30 + .70 * d); lys = (.40 + .22 * ny + 1.32 * d * skr) * (.74 + .26 * min(1., h0 * 1.7)); a = alfa * min(1., (1 - p0) / .24)
            for c in range(3): himmel = (.95, 1., 1.1)[c]; ut[j, i, c] += (far[c] * lys * himmel - ut[j, i, c]) * a
            ut[j, i, 3] += (1 - ut[j, i, 3]) * a

def skyer(ut, kuler):
    """kuler: (dybde, x, y, r, farge, alfa, sol, ruhet) i piksler. Bildet ut har farge ganget med dekning."""
    A = ut[..., 3:4].copy(); ut[..., :3] *= 1
    for n, (d, x, y, r, f, a, sk, ru) in enumerate(sorted(kuler, key=lambda k: k[0])): _puff(ut, x, y, r, np.asarray(f, float), a, *SOL, sk, n % 97, ru, 1.15)
    return ut

b = Blokk(0, L, B, YB, YT, int(L * q * 1.1) + 1, int(B * q * 1.1) + 1); x, z = b.X, b.Z; rng = np.random.default_rng(7)
H = 5 + 3.4 * fbm(x / 60, z / 60, 4, s=41) + .8 * fbm(x / 9, z / 12, 4, s=12) + 17 * rygger(x / 66, z / 54, 6, s=51) * myk(-84, -140, z + 20 * fbm(x / 60, 0 * x, 3, s=5)); H = np.maximum(H, 1.2)
H = kjegle(H.astype(F), x, z, V, VZ, R, HV, krater=.085, s=1, form=1.62, fot=2); dl, tl = langs(x, z, ELV); H = H - 3.4 * myk(0, .12, tl) * np.exp(-(dl / 8.) ** 2); H = bl(H, np.minimum(H, 2.6 - 2.2 * tl + .02 * dl ** 2), myk(.5, .75, tl) * myk(15, 5, dl))
H0 = H; H = np.maximum(regn(H.astype(F), int(30000 * q * q), s=3, ms=b.dx, liv=55, ero=.22), H - 3.2); b.H = H = bl(H0, H, myk(5, 16, H0) * myk(5, 12, dl)).astype(F)
m = Mark(b); m.gras(1.1, grense=(34, 18)); d = np.hypot(x - V, z - VZ); m.basalt(klem(myk(14, 34, H + 8 * m.n2 + 7 * m.n1)) * .85 * (d < R)); m.paa('#9c8a78', myk(-.05, .25, m.n1 + .5 * m.n2) * myk(22, 40, H) * .4 * (d < R)); m.paa('#8d857d', myk(.05, .3, m.n1 - .3 * m.n2) * myk(30, 60, x - V) * .35)
# laharen: brunt slam som fyller elva og går litt utover bredden
bredde = 2.1 + 2.7 * myk(0, .75, tl); kant = dl / bredde + .5 * fbm(x / 9, z / 9, 3, s=77); lah = myk(1.1, .86, kant) * myk(.0, .05, tl); str_ = fbm(x / 20 + 2 * fbm(x / 26, z / 26, 2, s=8), z / 3.2, 4, s=9); m.paa(farge(klem(.5 + .9 * str_), (0, '#5a402b'), (.55, '#84613f'), (1, '#b48d63')), lah); m.paa('#4a3626', np.exp(-((kant - 1.02) / .13) ** 2) * .5 * myk(0, .05, tl))
# lavaen: kort, glødende og med svart skorpe rundt
de, te = langs(x, z, LAVA); bl_ = 1.0 + 1.9 * te; m.paa('#231d1f', myk(2.3, 1.5, de / bl_ + .4 * m.n3)); glo = np.exp(-(de / bl_ / .78) ** 2) * (.45 + .9 * myk(-.25, .25, m.n3)) * myk(1, .9, te)
b.L = b.lys(m.al, sol=(-.62, .52, .46), styrke=2.5, hs=.9, rekk=40) + lin('#ff6418') * (glo * 3.4)[..., None]
S = Snitt(b, q * 1.3); S.mantel(-30, 200); S.gneis(np.ones_like(S.X)); S.sed(myk(.9, -.9, S.d - 6), S.d / 4 + .2 * S.m2); b.foran = S.ferdig(.2)
e = math.radians(EL); ned = -YB * math.cos(e); opp = B * math.sin(e) + LOFT; W, HP = int(L * q), int((ned + opp) * q); kam = Kamera(W, HP, (L / 2, (opp - ned) / 2 / math.cos(e), 0), 0, EL, bredde=L); ut = b.tegn(kam, aa=3); pkt = lambda *p: np.array([c * s for c, s in zip(kam.punkt(*p), (W, HP))]); hoyde = lambda u, w: float(H[min(b.nz - 1, int(-w / b.dz)), min(b.nx - 1, int(u / b.dx))])
ut[..., :3] *= ut[..., 3:4]; k = q; kr = pkt(V, hoyde(V, VZ) + 1, VZ); K = []; ask = lambda v: lin('#8f8883') * v

# askeskyen: rett opp fra krateret, og så med vinden mot høyre. Den blir tynnere utover.
for n in range(1700):
    t = rng.uniform(0, 1) ** 1.05; cx = kr[0] + k * (292 * max(0, t - .15) ** 1.5 + 3 * t); cy = kr[1] - k * (112 * (1 - (1 - min(1, t * 1.55)) ** 2.1) + 3 * t); rr = k * (4.4 + 31 * min(1, t * 1.9) ** .85) * (1 - .2 * t)
    v = rng.uniform(0, 2 * math.pi); u = rng.uniform(0, 1) ** .55; dx, dy = math.cos(v) * u * rr * 1.1, math.sin(v) * u * rr * .84; r = rr * rng.uniform(.27, .60) * (1.15 - .6 * u); sk = klem(.95 - .36 * (dx * .62 + dy * .78) / rr, .42, 1.3)
    f = ask(bl(.50, 1.04, myk(0, .22, t)) * rng.uniform(.93, 1.06)); K.append((1 + .5 * math.cos(v * 1.7 + n) * (1 - u) - .6 * (u > .8), cx + dx, cy + dy, r, f, bl(1., .16, myk(.5, 1, t)) * (1 - .3 * (u > .86)), sk, .26))
skyer(ut, K); K = []
# den pyroklastiske strømmen: velter nedover siden og ut på sletta, tynn øverst og høy foran
PY = [(V + 9, VZ + 3), (V + 30, VZ + 8), (V + 58, VZ + 12), (V + 88, VZ + 15), (V + 116, VZ + 17), (V + 143, VZ + 18)]; C = bane(np.array(PY, float), 200)
konv = lambda t: (2.4 + 21 * t ** 1.2) * (1 + .30 * float(fbm(np.array([t * 7.]), np.array([3.]), 3, s=23)[0]) * 2) * math.sqrt(max(.04, 1 - myk(.80, 1.03, t) ** 2))      # hvor høy strømmen er langs banen
for n in range(2100):
    t = rng.uniform(0, 1) ** .74; u, w = C[int(t * 199)]; w += rng.normal(0, .6 + 3.4 * t); hoy = k * konv(t); o = rng.uniform(0, 1) ** 1.1; p = pkt(u, hoyde(u, w), w); r = hoy * rng.uniform(.17, .40) * (1.15 - .45 * o) + k * .7
    K.append((w * .03 - o * 1.1 + rng.uniform(-.3, .3), p[0] + rng.normal(0, .3 * r), p[1] - o * hoy * .92 - r * .22, r, lin('#a8957f') * rng.uniform(.93, 1.05) * bl(.68, 1.05, o), 1., klem(.64 + .62 * o, .3, 1.25), .30))
for n in range(190):      # finere aske som løfter seg fra strømmen
    t = rng.uniform(.3, 1); u, w = C[int(t * 199)]; hoy = k * konv(t); p = pkt(u, hoyde(u, w), w); r = hoy * rng.uniform(.35, .7); K.append((-2.6 + rng.uniform(-.3, .3), p[0] - r * .5 + rng.normal(0, .5 * r), p[1] - hoy * rng.uniform(.8, 1.25), r, lin('#b3a595') * rng.uniform(.95, 1.05), .32, 1., .3))
skyer(ut, K)
ut[..., :3] /= np.maximum(ut[..., 3:4], 1e-4); lagre(ut, f'{mappe}/utbrudd.webp', q=82); pr = lambda *p: [round(float(v) * 100, 1) for v in kam.punkt(*p)]
print('utbrudd', W, HP, {'krater': pr(V, HV, VZ), 'lava': pr(97, hoyde(97, -32), -32), 'lahar': pr(226, 1, -27), 'strom': pr(V + 100, 12, VZ + 14)})
