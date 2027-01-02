"""Det brede bildet på åpningssiden: et snitt gjennom jordskorpa fra en vulkanøy i havet til en fjord i Norge, med landskapet
bak helt til horisonten. 1 enhet er én piksel i forkant når bildet er 1700 bredt. Bruk: python snitt.py ut.webp [tetthet]
Kameraet ser rett inn mot snittet fra høyde YE og avstand D, så snittet blir uten fordreining og landskapet samler seg mot horisonten."""
import sys, json
from tegner import *
q = float(sys.argv[2]) if len(sys.argv) > 2 else 1.
X1, HP, SJO, HOR, D = 1700, 1390, 530, 228, 900.          # bildets størrelse, havflaten og horisonten i bildet, avstanden til øyet
YE, YB, YT, MIDT, NAER = SJO - HOR, SJO - HP, 190, 850., 760.
R, G, V, K, RD, N, O = 396, 634, 816, 1040, 1268, 1478, 150   # rygg, grop, vulkaner, fjellkjede, riftdal, fjord, vulkanøy
hum2 = lambda x, m, s: np.exp(-np.abs((x - m) / s) ** 3)
GL = (120, 262, 395, 560, 800)                            # glidegrenser som deler opp ryggen
vestover = lambda d: -185 * (1 - np.exp(-d / 420))        # gropa, kysten og vulkanrekka svinger mot venstre bakover

def terreng(x, d, fin=7):
    """Høyden i (x, d), der d er avstanden bakover. Trekkene i landskapet er plassert etter xf, som er stedet de har i snittet."""
    z = -d; xf = MIDT + (x - MIDT) / (1 + d / 1650.); W = vestover(d); vugg = lambda s, a, l: a * fbm(d / l, 0 * d + s, 3, s=s); m = {}
    xr = R + W * .55 + np.where(d < GL[0], 0, np.where(d < GL[1], 52, np.where(d < GL[2], 4, np.where(d < GL[3], 60, np.where(d < GL[4], 20, 74))))).astype(F) + vugg(3, 5, 90); ar = np.abs(xf - xr)
    ru1 = fbm(x / 26, z / 60, min(5, fin), s=11); ru2 = fbm(x / 9, z / 16, 4, s=12) if fin > 5 else 0 * x; abyss = rygger(xf / 17 + .25 * ru1, z / 210, 3, s=21)
    H = -24 - 2.1 * np.sqrt(np.maximum(ar, 0)) + (abyss - .45) * 11 * np.exp(-ar / 130) + ru2 * 1.6 - 10 * np.exp(-(ar / 6) ** 2) + 6 * np.exp(-((ar - 15) / 8) ** 2)
    for g in GL: H -= 15 * np.exp(-((d - g) / 4.5) ** 2) * myk(210, 60, ar)
    xg = G + W + vugg(5, 16, 160) * myk(0, 60, d); H += 7 * hum(xf, xg - 62, 34); H -= 46 * np.exp(-np.abs((xf - xg) / 15) ** 1.7)
    land = xg + 50 + vugg(7, 24, 120) + 7 * fbm(x / 30, z / 30, 4, s=31) + 22 * fbm(x / 260, z / 260, 3, s=32) * myk(200, 900, d)
    H = np.where(xf > xg, np.maximum(H, bl(-98, -7, myk(0, 46, xf - xg)) + 4 * ru1), H)
    kyst2 = 1576 + vugg(9, 22, 80) + 9 * fbm(x / 26, z / 22, 4, s=10) + 60 * myk(300, 1600, d) + 46 * fbm(x / 300, z / 300, 3, s=33) * myk(200, 900, d)
    lh = 12 + 5 * fbm(x / 90, z / 90, 4, s=41) + 1.2 * ru2; H = np.where(xf > xg + 20, bl(H, np.maximum(lh, 1.2), myk(-6, 46, xf - land)), H)
    # fjellene bak vulkanene og den store fjellkjeden
    vx, vz = x + 20 * fbm(x / 70, z / 70, 3, s=52), z + 20 * fbm(x / 70, z / 70, 3, s=53); fj = rygger(vx / 120, vz / 105, fin, gain=.47, s=51); xk = K + W * .22 + vugg(13, 20, 170); xv = V + W
    H += 24 * hum(xf, xv + 22 + vugg(15, 12, 130), 50) * (.3 + 1.0 * fj) * (xf > land)
    H += 84 * hum2(xf, xk, 88) * (.20 + 1.06 * fj) * (.9 + .25 * fbm(d / 70, 0 * d + 1, 3, s=61)); H += 9 * hum(xf, xk, 130)
    # riftdalen: blokker som er sunket ned i trinn
    xd = RD + vugg(17, 16, 190); a = xf - xd; trinn = lambda k, br: myk(-br, br, a - k); H += (25 * hum(a, -62, 36) + 23 * hum(a, 64, 38)) * (.9 + .5 * fbm(x / 40, z / 40, 4, s=63)); ned = trinn(-45, 2.2) * .5 + trinn(-29, 2.2) * .5; opp_ = trinn(30, 2.2) * .5 + trinn(46, 2.2) * .5
    H = bl(H, 4 + 1.4 * ru1, np.clip(ned - opp_, 0, 1))
    # gamle, slitte fjell med fjorder. Fjorden foran blir skåret over, så vi ser U-formen.
    vidde = myk(-112, -40, xf - N) * myk(104, 62, xf - N); H += 46 * vidde * (.9 + .55 * fbm(vx / 80, vz / 80, 5, s=71) + .08 * fj)
    m.update(z=z, xf=xf, W=W, ar=ar, ru1=ru1, ru2=ru2, land=land, kyst2=kyst2, a=a, xr=xr); return H.astype(F), m
def etterpaa(H, x, d, m):
    """Det som skjæres ut og bygges til slutt: fjorder, kysten i øst og vulkanene."""
    xf, z, ru1 = m['xf'], m['z'], m['ru1']; fjord = np.full_like(H, 9e9); t = np.linspace(0, 760, 420)
    for s, x0_, d0, ret, l, br in ((1, N, 0, 90, 700, 1.), (2, N + 6, 150, 24, 130, .8), (3, N - 4, 262, 160, 100, .7), (4, N + 2, 410, 20, 120, .8), (5, N - 2, 560, 158, 100, .7)):
        w = t[t <= l]; f = np.radians(ret); px = x0_ + w * np.cos(f) + (13 * np.sin(w / 47 + s) - 13 * np.sin(s)) * np.sin(f); pd = d0 + w * np.sin(f) + (10 * np.sin(w / 31 + s) - 10 * np.sin(s)) * np.cos(f); px = MIDT + (px - MIDT) * (1 + pd / 1650.)
        for u, v_, k in zip(px, pd, w / l):
            i = slice(*np.searchsorted(x[0], [u - 80, u + 80])); j = slice(*np.searchsorted(d[:, 0], [v_ - 80, v_ + 80])); fjord[j, i] = np.minimum(fjord[j, i], np.hypot(x[j, i] - u, d[j, i] - v_) / (br * bl(1.06, .62, k)))
    H = np.where(fjord < 52, np.minimum(H, bl(-40, H, myk(7, 52, fjord) ** .8)), H)
    H = np.where(xf > 1500, bl(H, -15 - .17 * np.maximum(xf - m['kyst2'] - 20, 0) - 2 * ru1, 1 - myk(-2, -26, xf - m['kyst2'] - 10)), H).astype(F)
    for dd_, r, h, s, dx_ in VR: H = kjegle(H, x, z, MIDT + (V + vestover(dd_) + dx_ - MIDT) * (1 + dd_ / 1650.), -dd_, r, h, s=s)
    m['foer'] = H[0].copy()
    for cx, dd_, r, h, f in OYER:      # hotspotet: en levende øy foran og eldre, lavere øyer bortover
        d_ = np.hypot(x - cx, d - dd_) * (1 + .10 * fbm(x / 22, z / 22, 3, s=81)); t_ = klem(1 - d_ / r); H = np.maximum(H, -58 + h * (1 - (1 - t_) ** 1.25) ** f * (1 - .06 * rygger(x / 16, z / 16, 3, s=82)))
        if dd_ == 0: H = np.where(d_ < 8, H - 5 * (1 - d_ / 8), H)
    return H.astype(F)
VR = ((0, 64, 84, 1, 0), (150, 56, 72, 2, 2), (330, 62, 82, 3, -4), (560, 60, 78, 4, 4), (830, 66, 84, 5, 0)); OYER = ((O, 0, 144, 82, .95), (-34, 150, 104, 78, .95), (-214, 330, 100, 72, 1.), (-420, 560, 96, 66, 1.), (-650, 720, 84, 60, 1.))

# ---------- det nære landskapet, med regn som har gravd i fjellene ----------
hb = MIDT * (1 + NAER / D) + 30; nt = .84 * q; b = Blokk(MIDT - hb, MIDT + hb, NAER, YB, YT, int(2 * hb * nt) + 1, int(NAER * nt) + 1); b.hav = 0.; x, z = b.X, b.Z; dy = -z
H, m = terreng(x, dy); H = etterpaa(H, x, dy, m); xf, land, a = m['xf'], m['land'], m['a']
elv = np.full_like(H, 9e9)                                # elver fra fjellet til havet i vest
for s, zz, fra in ((1, 66, 952), (2, 205, 945), (3, 400, 915), (4, 640, 900)):
    fw = 1 + zz / 1650.; xx = np.linspace(MIDT + (470 - MIDT) * fw, MIDT + (fra - MIDT) * fw, 440); zv = zz + 46 * fbm(xx[None] / 110, xx[None] * 0 + s, 3, s=90 + s)[0] + 7 * np.sin(xx / 15 + s); i = np.clip((x - xx[0]) / (xx[1] - xx[0]), 0, 439).astype(int); elv = np.minimum(elv, np.where((xf > land - 4) & (x < xx[-1]), np.abs(dy - zv[i]), 9e9))
H = np.where((elv < 18) & (H > 1), np.minimum(H, bl(2.2 + .012 * np.maximum(xf - land, 0), H, myk(1.6, 18, elv))), H)
b.H = H = regn(H, int(430000 * q * q), s=3, ms=b.dx, liv=60, ero=.25, avs=.3, rad=2 + (q > 1))
def farger(b, H, m, x, d, elv=None, fin=True):
    """Gras, skog, stein, snø, strand og havbunn."""
    M = Mark(b) if fin else b; xf, a, n2 = m['xf'], m['a'], M.n2; M.gras(); M.paa('#bda668', hum(xf, RD - 4, 88) * .8 * myk(-.4, .25, M.n1 + .4 * n2)); M.stein()
    M.paa('#75895c', hum(xf, N, 84) * myk(.34, .12, M.bratt) * myk(64, 24, H + 10 * M.n1) * .85)
    vl = np.maximum.reduce([myk(1.0, .6, np.hypot(x - MIDT - (V + vestover(dd_) + dx_ - MIDT) * (1 + dd_ / 1650.), d - dd_) / r) for dd_, r, h, s, dx_ in VR]); M.basalt(vl * .8 * myk(20, 40, H + 9 * n2)); M.basalt((xf < 290) * myk(10, 26, H + 14 * n2) * .85)
    M.sno(bl(70, 54, vl), (xf > 300) * (1 - .55 * hum(xf, N, 110))); M.strand()
    if elv is not None: M.paa('#3a7f9e', myk(2.5, 1.1, elv) * (xf > m['land'] + 3) * (H < 60))
    M.paa('#2f7c9f', myk(.02, -.02, (a / 21) ** 2 + .9 * fbm(x / 22, d / 30, 4, s=65) - .75 + 1.5 * myk(-.3, .25, np.sin(d / 46 + .3 + 2.6 * fbm(d / 240, 0 * d + 4, 2, s=66)))) * (np.abs(a) < 27) * (d > 18)); M.bunn(); M.paa('#5b5358', (H < 0) * np.exp(-(m['ar'] / 20) ** 2) * .6); return M
M = farger(b, H, m, x, dy, elv); SOL = (-.62, .52, .46)
b.L = b.lys(M.al, sol=SOL, styrke=2.55, hs=.85, rekk=60); ar = m['ar']; b.L += lin('#ff6a1e') * (np.exp(-(ar / 2.6) ** 2) * (H < -10) * (.3 + .9 * myk(-.2, .3, M.n2)))[..., None] * 2.6; b.S = b.sjo()
LN = np.where((H > -1e-3)[..., None], b.L, b.S).astype(F); HN = np.maximum(H, 0).astype(F)

# ---------- landskapet lenger bak: hver rad ligger på en fast avstand, og avstandene vokser ----------
aa = 2; BW = int(X1 * q) * aa; BH = int(HP * q) * aa; sx = ((np.arange(BW) + .5) / BW * X1).astype(F); OV = NAER - 430; rad_ = np.r_[np.linspace(0, OV, int(620 * q)), np.geomspace(OV, 90000, int(1900 * q))[1:]].astype(F); nf = int(620 * q)
d2 = rad_[nf:, None]; sk = 1 + d2 / D; x2 = MIDT + (sx[None] - MIDT) * sk; d2_ = np.broadcast_to(d2, x2.shape); H2, m2 = terreng(x2, d2_, 5)
H2 = np.where(m2['xf'] > 1500, bl(H2, np.maximum(-15 - .17 * np.maximum(m2['xf'] - m2['kyst2'] - 20, 0), -62), 1 - myk(-2, -26, m2['xf'] - m2['kyst2'] - 10)), H2).astype(F)
class Fjern(Mark):
    """Farger på det fjerne, der rutene ikke er like store."""
    def __init__(s): l = 1.; s.b = s; s.H = H2; s.n1, s.n2, s.n3 = fbm(x2 / 60, d2_ / 60, 3, s=101), fbm(x2 / 15, d2_ / 15, 2, s=102) * myk(6000, 1200, d2_), 0 * x2; gx = np.gradient(H2, axis=1) / (X1 / BW * sk); gz = np.gradient(H2, axis=0) / np.gradient(d2, axis=0); k = myk(9000, 900, d2_); gx, gz = gx * bl(.35, 1, k), gz * bl(.35, 1, k); n = 1 / np.sqrt(1 + gx * gx + gz * gz); s.Nn = np.stack([-gx * n, n, gz * n], -1); s.bratt = 1 - n; s.al = None
f_ = Fjern(); farger(f_, H2, m2, x2, d2_, fin=False); so = np.array(SOL); so = so / np.linalg.norm(so); nl = klem(f_.Nn @ so.astype(F)); L2 = f_.al * (nl[..., None] * lin('#fff8ec') * 2.45 + (.55 + .45 * f_.Nn[..., 1:2]) * lin('#c9def5') * .8 + .05)
hv = farge(klem(-H2 / 95), (0, '#9fd6d3'), (.08, '#6dbbc7'), (.25, '#3f95b8'), (.42, '#22699a'), (.6, '#154f7d'), (1, '#0d3a66')) * 1.2; hv = hv * (1 + .8 * klem(np.gradient(gaussian_filter(H2, (1, 1)), axis=1) / (X1 / BW * sk) * -1.1, -.5, .5) * myk(2600, 500, d2_))[..., None]; hv = bl(hv, lin('#2b6f9f') * 1.15, myk(900, 5200, d2_)[..., None]); L2 = np.where((H2 > 0)[..., None], L2, hv)
# legg det nære over det fjerne i rutenettet som følger strålene
def slaa(A, x, d):
    i = np.clip((x - b.x0) / b.dx, 0, b.nx - 1.001); j = np.clip(d / b.dz, 0, b.nz - 1.001); p, r_ = i.astype(int), j.astype(int); u, v = (i - p), (j - r_); u, v = (u[..., None], v[..., None]) if A.ndim > 2 else (u, v); return (A[r_, p] * (1 - u) + A[r_, p + 1] * u) * (1 - v) + (A[r_ + 1, p] * (1 - u) + A[r_ + 1, p + 1] * u) * v
d1 = np.broadcast_to(rad_[:nf, None], (nf, BW)); x1_ = MIDT + (sx[None] - MIDT) * (1 + d1 / D); H_a, L_a = slaa(HN, x1_, d1), slaa(LN, x1_, d1); u_ = myk(OV + 10, NAER - 30, d2_); nb_ = d2[:, 0] < NAER - 5
H2 = np.maximum(H2, 0); H2[nb_] = bl(slaa(HN, x2[nb_], d2_[nb_]), H2[nb_], u_[nb_]); L2[nb_] = bl(slaa(LN, x2[nb_], d2_[nb_]), L2[nb_], u_[nb_][..., None])
HA, LA = np.vstack([H_a, H2]).astype(F), np.concatenate([L_a, L2]).astype(F); DIS = malt(lin('#b4d0e4')); f = np.exp(-np.maximum(rad_ - 260, 0) / 3300.)[:, None, None]; LA = LA * f + DIS * (1 - f)
@nb.njit(parallel=True, fastmath=True)
def _fyll(ut, HA, LA, rad_, D, YE, HOR, topp, sk):
    """Hver bildekolonne fylles nedenfra og opp med det som ikke er skjult av noe foran."""
    Hp, W = ut.shape[0], ut.shape[1]
    for c in nb.prange(W):
        y = topp[c]; fr = y; kol = (LA[0, c, 0], LA[0, c, 1], LA[0, c, 2])
        for j in range(rad_.size):
            ny = (HOR + (YE - HA[j, c]) / (1 + rad_[j] / D)) * sk; nk = (LA[j, c, 0], LA[j, c, 1], LA[j, c, 2])
            if ny < y:
                a = min(Hp - 1, int(math.ceil(y - .5)) - 1); b_ = max(0, int(math.ceil(ny - .5)))
                for r in range(a, b_ - 1, -1):
                    u = min(1.0, max(0.0, (fr - (r + .5)) / max(fr - ny, 1e-6)))
                    for k in range(3): ut[r, c, k] = kol[k] * (1 - u) + nk[k] * u
                y = ny
            fr = ny; kol = nk
yy = ((np.arange(BH) + .5) / BH * HP).astype(F)[:, None]; oppe = np.maximum(HOR - yy, 0)
himmel = np.broadcast_to(farge(klem(oppe[:, 0] / 240.), (0, '#e4eef4'), (.16, '#d3e4ef'), (.5, '#9fc6e4'), (1, '#6ea7d8'))[:, None], (BH, BW, 3)).copy()
fjernt = 240. / (oppe + 9); u_, v_ = (sx[None] - 850) * fjernt / 26, fjernt * 7; sky = myk(.05, .55, fbm(u_ / 9, v_ / 5, 6, s=7) + .10) * myk(4, 40, oppe) * .62; himmel = bl(himmel, farge(klem(.5 + fbm(u_ / 5, v_ / 3 + .25, 4, s=8)), (0, '#cfdde8'), (1, '#ffffff')), sky[..., None])
ut = malt(himmel).astype(F)
fh = slaa(H[:1].repeat(2, 0), sx[None], sx[None] * 0)[0]; _fyll(ut, HA, LA, rad_, D, float(YE), float(HOR), ((SJO - np.maximum(fh, 0)) * BH / HP).astype(F), BH / HP)

# ---------- snittet ----------
B2 = Blokk(0, X1, 10, YB, YT, int(X1 * nt) + 1, 2); B2.H = np.vstack([np.interp(B2.x[0], b.x[0], H[0])] * 2).astype(F); S = Snitt(B2, q * 1.15); X, Y, xs, d, dg = S.X, S.Y, S.x, S.d, S.dg; g0 = np.interp(xs, b.x[0], m['foer']); under = np.where(X < 300, gaussian_filter1d(g0, 9 * S.t)[None] - Y, d)      # dybden under havbunnen slik den var før vulkanøya
alder = lambda u: 9 + 4.9 * np.sqrt(np.maximum(np.abs(u - R), 0)); UO = float(np.interp(O, xs, gaussian_filter1d(g0, 9 * S.t)) - alder(O))      # tykkelsen av plata, og undersiden av den ved hotspotet
arr = np.arange(R, G - 46, 2.); P = synk(arr[-1], float(np.interp(arr[-1], xs, S.glatt))); P = [(u, float(np.interp(u, xs, S.glatt))) for u in arr[:-1]] + P; dd, ss = kurve(X, Y, P); P = np.array(P); S.mantel(); kast_ = S.rng
S.varme(np.exp(-((X - O - 12 * np.sin(Y / 90) - 20 * S.m1) / bl(26, 44, myk(-300, -740, Y))) ** 2) * myk(-60, -140, Y) + .9 * np.exp(-((Y - UO + 12) / 24) ** 2) * np.exp(-((X - O) / 104) ** 2), .85, '#c97b47')
S.varme(np.exp(-np.abs(X - R - 10 * S.m1) / (18 + 60 * myk(-40, -280, Y))) * myk(-430, -60, Y), .8); S.varme(np.exp(-((X - RD - 10 * S.m1) / (34 + 40 * myk(-60, -260, Y))) ** 2) * myk(-400, -80, Y), .7)
hs = 13.5; v = (X < R) * 1.; S.stiv(v * myk(alder(X) + 1.2, alder(X) - 1.2, np.where(X < 300, under, dg))); S.basalt(v * myk(hs + .8, hs - .8, under))
# kontinentet: skorpe av gneis og granitt over stiv mantel
base = -146 - 62 * hum(xs, K, 108) + 88 * hum(xs, RD, 62) + 46 * myk(1570, 1700, xs) + 6 * S.fbm1(60, 205); moho = -50 - 52 * hum(xs, K + 4, 84) - 8 * hum(xs, V, 50) + 27 * hum(xs, RD, 42) + 22 * myk(1560, 1690, xs) + 4 * S.fbm1(40, 206)
kont = (dd < 0) & (X > G - 30); S.stiv(kont * myk(base - 1.5, base + 1.5, Y), 1); S.gneis(kont * myk(moho - 1, moho + 1, Y), 8 * hum(X, K, 74) * np.sin(X / 10.5 + 1.5 * S.m1)); S.granitt(kont * myk(moho + 2, moho + 9, Y))
# sand og leire: foldede lag i fjellkjeden, flate lag i riftdalen og på sokkelen, et tynt lag på havbunnen
S.sed(kont * myk(1.5, -1.5, d - 30 * hum(X, K + 4, 108) * (1 + .25 * S.m2)), dg / 17 + 1.25 * np.sin((X - K) / 9.5 + .6 * np.sin(Y / 16.)) * hum(X, K + 4, 98) + .35 * S.m2)
S.sed(kont * myk(1, -1, d - 27 * myk(-43, -29, X - RD) * myk(44, 30, X - RD)), d / 11 + .15 * S.m2); S.sed(kont * myk(1.2, -1.2, d - 44 * myk(1548, 1680, X)), d / 12 + .2 * S.m2 + X * .004)
tynt = (1.2 + 4.5 * myk(40, 230, np.abs(X - R))) * myk(G - 15, G - 58, X); S.sed((X < G - 20) * myk(.8, -.8, d - tynt) * (X > 294), d / 5)
# plata som synker. Den blir varmere, og kantene viskes ut på vei ned.
T_ = alder(np.minimum(R + ss, G)); ute = (X > R) * (dd > -1) * (d > 0); mykk = 1.2 + 16 * myk(330, 820, ss); S.stiv(ute * myk(-mykk * .8, mykk * .4, dd) * myk(T_ + mykk, T_ - mykk, dd) * myk(880, 640, ss))
sf = np.where(X < G - 40, d, dd); S.basalt(ute * myk(-.9, .9, sf) * myk(hs + .9, hs - .9, sf) * myk(720, 420, ss)); S.sed((X > 294) * (X < G - 14) * myk(.8, -.8, d - tynt) * (d > 0), d / 5)
# vulkanen er bygd av lag av lava og aske, øya av lava alene
hv_ = 84 * klem(1 - np.abs(X - V) / 64) ** 1.5; S.strato((Y > 6) * (np.abs(X - V) < 70) * myk(-1, 3, Y - 9), (hv_ - np.maximum(Y - 10, 0)) / 11.5 + .2 * S.m2); S.skjold((X < 296) * myk(1, -1, under), d / 7.5 + .25 * S.m2)
# magma: smale ganger og små dråper i berget
S.ror([(V - 4, -150), (V + 4, -118), (V - 3, -86), (V, -50)], (1.2, 2.), .72, 1); S.ror([(V - 15, -152), (V - 9, -124), (V - 2, -92)], (.9, 1.3), .55, 2); S.ror([(V + 17, -154), (V + 12, -126), (V + 3, -86)], (.9, 1.3), .55, 3); S.kammer(V, -41, 30, 10); S.ror([(V, -38), (V + 1, 10), (V, 82)], (2.4, 1.8), 1, 4)
for _ in range(30): s0 = kast_.uniform(0, 1); u, v = P[int(np.searchsorted(P[:, 0], V - 30 + 62 * s0))]; S.draape(u, v + kast_.uniform(5, 50) * (1 - .35 * abs(s0 - .5)), kast_.uniform(1.2, 2.7), .72)
S.ror([(R, -40), (R, -30), (R, float(np.interp(R, xs, S.topp)))], (3.4, 1.6), 1, 5); S.draaper(12, R - 16, R + 16, -74, -40, 1.2, 2.4, .7)
S.ror([(O + 1, UO - 9), (O - 3, UO + 34), (O + 2, -52), (O, -24)], (1.1, 1.7), .9, 6, 4); S.ror([(O, -24), (O + 1, 2), (O, 20)], (2.1, 1.9), 1, 8, 3); S.kammer(O, -22, 22, 7); S.draaper(24, O - 44, O + 44, UO - 34, UO - 5, 1.3, 2.7, .72); S.ror([(RD - 3, -66), (RD + 3, -40), (RD + 1, 0)], (1.6, 1.3), .8, 7); S.draaper(9, RD - 26, RD + 26, -84, -62, 1.2, 2.2, .65)
S.glod(); foran = S.ferdig()

# ---------- snittet og vannet foran ----------
yv = (SJO - yy).astype(F); sn = yv < fh[None]; r_, c_ = np.nonzero(sn); fy, fx = foran.shape[:2]; i = np.clip(sx[c_] / X1 * (fx - 1), 0, fx - 1.001); j = np.clip((YT - yv[r_, 0]) / (YT - YB) * (fy - 1), 0, fy - 1.001); p, r2 = i.astype(int), j.astype(int); u, v = (i - p)[:, None], (j - r2)[:, None]; ut[r_, c_] = (foran[r2, p] * (1 - u) + foran[r2, p + 1] * u) * (1 - v) + (foran[r2 + 1, p] * (1 - u) + foran[r2 + 1, p + 1] * u) * v
va = ~sn & (yv < 0); dyp = -np.broadcast_to(yv, va.shape)[va]; k = np.minimum(1, dyp / 70)[:, None]; C = np.array([.10, .36, .47], F) * (1 - k) + np.array([.010, .075, .190], F) * k; C[dyp < 1.6] = (.62, .80, .88); ut[va] = C
g = lambda A: A.reshape(BH // aa, aa, BW // aa, aa, -1).mean((1, 3)); ut = np.dstack([g(ut), np.ones((BH // aa, BW // aa), F)]); lagre(ut, sys.argv[1], q=80, gjennomsiktig=False)
pk = lambda x, y, d=0: [round(MIDT + (x - MIDT) / (1 + d / D)), round(HOR + (YE - y) / (1 + d / D))]
print(json.dumps({'sjo': pk(0, 0), 'rygg': pk(R, -30), 'grop': pk(G, -95), 'vulkan': pk(V, 84), 'fjell': pk(K, 80), 'rift': pk(RD, 5), 'norge': pk(N, 0), 'hotspot': pk(O, 24), 'smelte': pk(O, UO), 'plata': [pk(*p) for p in P[::40]]}))
