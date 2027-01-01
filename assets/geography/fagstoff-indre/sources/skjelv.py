"""Snittet til jordskjelv og tsunami: en havbunnsplate på vei ned under kysten av et kontinent.
Bruk: python skjelv.py mappe [tetthet] [stille] [loft]. «stille» er havet før, «loft» har hevet havbunn og bølger."""
import sys, json
from tegner import *
mappe = sys.argv[1]; q = float(sys.argv[2]) if len(sys.argv) > 2 else 2.5; bare = sys.argv[3:] or ['stille', 'loft']
L, B, YB, YT = 360, 104, -142, 60; G, HB, KYST, EL = 74, -40, 272, 21
LOFT = lambda x: 8.5 * np.exp(-np.abs((x - 136) / 36.) ** 2.4)                         # så mye havbunnen løftes (overdrevet)
def bolger(x, z, pa):
    """Havflaten: kulen over den hevede bunnen, den lave bølgen på dypt vann og den høye inne ved land."""
    if not pa: return .22 * fbm(x / 7, z / 11, 3, s=5) * myk(0, 10, -z)
    k = 9 * fbm(z / 130, 0 * z + 3, 2, s=9); u = x - 249 + .5 * k - .0016 * (z + 50) ** 2; hoy = np.where(u > 0, np.exp(-(u / 5.2) ** 2), np.exp(-(u / 15.) ** 2)) * 13
    return LOFT(x - .6 * k) * 1.18 + 2.6 * np.exp(-((x - 30 - k) / 15.) ** 2) + hoy + 2.2 * np.exp(-((x - 207 + k) / 12.) ** 2) - 2.4 * np.exp(-((x - 268 + .4 * k) / 7.) ** 2) + .25 * fbm(x / 7, z / 11, 3, s=5)
def tegn(navn):
    pa = navn == 'loft'; b = Blokk(0, L, B, YB, YT, int(L * q * 1.15) + 1, int(B * q * 1.15) + 1); b.hav = 0.; x, z = b.X, b.Z; r1 = fbm(x / 26, z / 60, 5, s=11)
    arr = np.arange(-4, G - 50, 2.); P = [(u, HB) for u in arr] + synk(G - 52, HB, fall=35, l=150, til=420, e=.8)[1:]; a = np.array(P); xg = G + 7 * fbm(-z / 120, 0 * z + 2, 3, s=5) * myk(0, 30, -z); pl = np.interp(x - (xg - G), a[:, 0], a[:, 1]); yg = float(np.interp(G, *a.T)); ruhet = (rygger(x / 15 + .25 * r1, z / 190, 3, s=21) - .45) * 4 + fbm(x / 9, z / 16, 4, s=12)
    kyst = KYST + 7 * fbm(z / 34, 0 * z + 4, 4, s=31) * myk(0, 24, -z) + 5 * fbm(x / 22, z / 22, 3, s=32) * myk(0, 24, -z); bunn = np.interp(x - (xg - G), (G - 2, G + 26, G + 60, 196, 250, 300), (yg, -33, -27, -19, -9, -2)) + 1.5 * r1
    H = np.where(x < xg, pl + ruhet * myk(6, 40, np.abs(x - xg) + 6), np.maximum(pl, bunn)); land = 5.5 + 2.2 * fbm(x / 50, z / 50, 4, s=41) + .7 * fbm(x / 9, z / 14, 4, s=12) + 26 * myk(18, 78, x - kyst) * (.35 + .9 * rygger(x / 52, z / 48, 6, gain=.47, s=51)); H = np.where(x > xg + 30, bl(H, np.maximum(land, 1.1), myk(-5, 11, x - kyst)), H)
    if pa: H = H + LOFT(x) * (x > xg) * myk(0, 16, x - xg)
    H = H.astype(F); H = bl(H, np.maximum(regn(H, int(26000 * q * q), s=3, ms=b.dx, liv=50, ero=.22), H - 3), myk(8, 22, H)).astype(F)
    m0 = myk(3, 8, x - kyst) * (H < 15); by = np.zeros_like(H); tak = np.zeros_like(H); rng = np.random.default_rng(4)
    hus = []
    for _ in range(900):       # en liten by ved kysten: hus med saltak, tettest ned mot sjøen
        cz = -rng.uniform(6, 104); fra = 7 + 40 * rng.uniform(0, 1) ** 1.5; cx = float(np.interp(cz, z[::-1, 0], kyst[::-1, int(KYST / b.dx)])) + fra; w, l, h = rng.uniform(1.2, 1.8), rng.uniform(1.6, 2.6), rng.uniform(1.4, 2.3); i = (np.abs(x - cx) < w) & (np.abs(z - cz) < l)
        if i.sum() < 4 or m0[i].min() < .8 or any(abs(cx - u) < 4.6 and abs(cz - v) < 8.5 for u, v in hus) or len(hus) > 74: continue
        hus.append((cx, cz))
        t = 1 - np.abs(x[i] - cx) / w; by[i] = h + 1.2 * t; tak[i] = rng.uniform(.2, 1)
    grunn = H.copy(); H = H + by; W = bolger(x, z, pa).astype(F); vaat = (H < W) & (x < kyst + 7); b.H = H; m = Mark(b); m.gras(.9); m.stein(20, 36); m.strand(2.6); m.bunn(); m.paa('#f0ece4', (by > 0) * 1.); m.paa(farge(tak, (0, '#8a4637'), (.35, '#a9604a'), (.6, '#6f6a66'), (.8, '#8d8377'), (1, '#555f69')), (by > 1.6) * 1.); b.lys(m.al)
    c = b.sjo(vis=.5); c = bl(c, gaussian_filter(c, (0, 15 / b.dx, 0)), myk(16, 30, -H)[..., None]); dyp = np.maximum(W - H, 0); b.H = np.where(vaat, W, H).astype(F); N = normal(b.H, b.dx, b.dz); so = np.array((-.62, .52, .46)); so /= np.linalg.norm(so); g = (N @ so.astype(F)) / so[1]; c = c * klem(1 + 1.25 * (g - 1), .35, 1.9)[..., None]; c = c + lin('#e8f6fb') * (klem(g - 1.18, 0, .5) * .5)[..., None]
    if pa: top = myk(7.5, 11.5, W) * (x > 225) * myk(-.35, .25, fbm(x * .35, z * .30, 4, s=8) + .25 * myk(247, 254, x)); c = bl(c, lin('#f4fbfd') * 1.15, klem(top * .95 + .6 * myk(4, 11, W) * (x > 248) * myk(-.1, .3, fbm(x * .5, z * .22, 3, s=18)))[..., None])
    skum = np.exp(-dyp / .8) * myk(-.25, .25, fbm(x * .2, z * .24, 3, s=7) + .2); c = bl(c, lin('#f2fafc') * 1.1, (skum * .7)[..., None]); b.L = np.where(vaat[..., None], c, b.lys(m.al, sol=(-.62, .52, .46), styrke=2.55, hs=.9, rekk=36)).astype(F); b.hav = -1e5; b.S = b.L
    # snittet: berget under, vannet over
    T = np.interp(np.linspace(0, L, 2000), x[0], grunn[0]).astype(F); bH = b.H; b.H = np.vstack([grunn[0]] * b.nz).astype(F); S = Snitt(b, q * 1.3); b.H = bH; X, Y, xs = S.X, S.Y, S.x; dd, ss = kurve(X, Y, P, 2); S.mantel(-60, 300)
    kont = (dd < 0) & (X > G - 12); S.stiv(kont * myk(-96, -93, Y), 1); S.gneis(kont * myk(-76, -73, Y)); S.granitt(kont * myk(-66, -56, Y) * myk(118, 150, X)); kile = myk(150, 92, X + .55 * (Y + 40)); S.sed(kont * kile * myk(-74, -66, Y + 0 * X), (S.d + .42 * (X - G)) / 9 + .5 * np.sin(X / 9. + Y / 7.) + .3 * S.m2)
    S.sed(kont * (X > G + 24) * myk(.8, -.8, S.d - 6.5 * myk(G + 24, G + 70, X) * myk(KYST + 8, KYST - 30, X)), S.d / 5 + .2 * S.m2); ute = (dd > -1.2) * (S.d > 0) * ((dd > 0) | (X < G)); sf = np.where(X < G - 24, S.d, dd); S.stiv(ute * myk(41, 39, dd)); S.basalt(ute * myk(10.6, 9, sf)); S.sed((X < G - 3) * myk(.7, -.7, S.d - 2.6) * (S.d > 0), S.d / 4)
    S.paa(lin('#2c1f1b'), np.exp(-(dd / .9) ** 2) * (X > G) * myk(-132, -100, Y) * .85); S.glod(7, .3)
    w0 = np.interp(xs, x[0], W[0]).astype(F); v = (Y > S.topp[None]) & (Y < w0[None]) & (xs[None] < float(kyst[0].mean()) + 9) & (S.topp < w0)[None]; dy = (w0[None] - Y)[v]; k = klem(dy / 58)[:, None]; C = lin('#4aa3bb') * (1 - k) + lin('#134a78') * k; C[dy < 1.1] = lin('#cfeaf2'); S.C[v] = malt(C) * 1.02
    b.H = bH; b.foran = S.ferdig(.2); e = math.radians(EL); loft = 30; ned = -YB * math.cos(e); opp = B * math.sin(e) + loft; kam = Kamera(int(L * q), int((ned + opp) * q), (L / 2, (opp - ned) / 2 / math.cos(e), 0), 0, EL, bredde=L); ut = b.tegn(kam, aa=3); lagre(ut, f"{mappe}/{'tsunami' if pa else 'skjelv'}.webp", q=84)
    p = lambda x_, y_, z_=0.: [round(float(v_) * 1000) / 10 for v_ in kam.punkt(x_, y_, z_)]; pk = [p(*v_) for v_ in np.array(P)[::6] if v_[0] < 250]; fl = [p(u, float(np.interp(u, x[0], grunn[0])) - LOFT(u)) for u in range(84, 196, 6)]
    print(navn, kam.W, kam.H, json.dumps({'kontakt': pk, 'hyp': p(178, float(np.interp(178, *np.array(P).T))), 'epi': p(178, 0), 'grop': p(G, yg), 'sjo': p(0, 0), 'kyst': p(KYST, 0), 'bunnfor': fl if pa else 0, 'kul': p(136, 10), 'lav': p(30, 3), 'hoy': p(250, 14), 'by': p(292, 8, -30)}))
for n in bare: tegn(n)
