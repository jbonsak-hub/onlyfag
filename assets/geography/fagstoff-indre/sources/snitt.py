"""Det brede snittet øverst på siden: fra en vulkanøy i havet til en fjord i Norge. 1 enhet er én piksel når bildet er 1700 bredt.
Bruk: python snitt.py ut.webp [tetthet]"""
import sys, json
from tegner import *
q = float(sys.argv[2]) if len(sys.argv) > 2 else 1.
X1, B, YB, YT = 1700, 620, -760, 190
R, G, V, K, D, N, O = 396, 634, 816, 1040, 1268, 1478, 150      # rygg, grop, vulkaner, fjellkjede, riftdal, fjord, vulkanøy
b = Blokk(0, X1, B, YB, YT, int(X1 * q * .8) + 1, int(B * q * .8) + 1); b.hav = 0.
x, z = b.X, b.Z; dyb = -z                                 # dyb: avstand bakover
vugg = lambda s, a, l: a * fbm(dyb / l, 0 * dyb + s, 3, s=s)
hum2 = lambda x, m, s: np.exp(-np.abs((x - m) / s) ** 3)

# ---------- terrenget ----------
# ryggen er delt opp av glidegrenser, så den hopper sidelengs bakover
GL = (120, 262, 395)
xr = R + np.where(dyb < GL[0], 0, np.where(dyb < GL[1], 52, np.where(dyb < GL[2], 4, 60))).astype(F) + vugg(3, 5, 90); ar = np.abs(x - xr)
ru1 = fbm(x / 26, z / 60, 5, s=11); ru2 = fbm(x / 9, z / 16, 4, s=12); abyss = rygger(x / 17 + .25 * ru1, z / 210, 3, s=21)
H = -24 - 2.1 * np.sqrt(np.maximum(ar, 0)) + (abyss - .45) * 11 * np.exp(-ar / 130) + ru2 * 1.6 - 10 * np.exp(-(ar / 6) ** 2) + 6 * np.exp(-((ar - 15) / 8) ** 2)
for g in GL: H -= 15 * np.exp(-((dyb - g) / 4.5) ** 2) * myk(210, 60, ar)
# gropa og den aktive kanten av kontinentet
xg = G + vugg(5, 16, 160) + .03 * dyb; H += 7 * hum(x, xg - 62, 34); H -= 46 * np.exp(-np.abs((x - xg) / 15) ** 1.7)
land = xg + 50 + vugg(7, 24, 120) + 7 * fbm(x / 30, z / 30, 4, s=31)
H = np.where(x > xg, np.maximum(H, bl(-98, -7, myk(0, 46, x - xg)) + 4 * ru1), H)
kyst2 = 1576 + vugg(9, 22, 80) + 9 * fbm(x / 26, z / 22, 4, s=10)
lh = 12 + 5 * fbm(x / 90, z / 90, 4, s=41) + 1.2 * ru2; H = np.where(x > xg + 20, bl(H, np.maximum(lh, 1.2), myk(-6, 46, x - land)), H)
# fjellene bak vulkanene og den store fjellkjeden
vx, vz = x + 20 * fbm(x / 70, z / 70, 3, s=52), z + 20 * fbm(x / 70, z / 70, 3, s=53); fj = rygger(vx / 120, vz / 105, 7, gain=.47, s=51); xk = K + vugg(13, 20, 170)
H += 24 * hum(x, V + 12 + vugg(15, 12, 130), 50) * (.3 + 1.0 * fj) * (x > land)
H += 76 * hum2(x, xk, 88) * (.20 + 1.06 * fj) * (.9 + .25 * fbm(dyb / 70, 0 * dyb + 1, 3, s=61)); H += 9 * hum(x, xk, 130)
# riftdalen: blokker som er sunket ned i trinn
xd = D + vugg(17, 16, 190); a = x - xd; trinn = lambda k, br: myk(-br, br, a - k)
H += (25 * hum(a, -62, 36) + 23 * hum(a, 64, 38)) * (.9 + .5 * fbm(x / 40, z / 40, 4, s=63)); ned = trinn(-45, 2.2) * .5 + trinn(-29, 2.2) * .5; opp_ = trinn(30, 2.2) * .5 + trinn(46, 2.2) * .5
H = bl(H, 4 + 1.4 * ru1, np.clip(ned - opp_, 0, 1))
# gamle, slitte fjell med fjorder. Fjorden foran blir skåret over, så vi ser U-formen.
vidde = myk(-112, -40, x - N) * myk(104, 62, x - N); H += 44 * vidde * (.9 + .55 * fbm(vx / 80, vz / 80, 5, s=71) + .08 * fj)
fjord = np.full_like(H, 9e9); t = np.linspace(0, 430, 300)
for s, x0_, z0_, ret, l, br in ((1, N, 0, 90, 430, 1.), (2, N + 6, -128, 24, 120, .8), (3, N - 4, -214, 160, 92, .7), (4, N + 2, -300, 20, 110, .8)):
    w = t[t <= l]; f = np.radians(ret); px = x0_ + w * np.cos(f) + (13 * np.sin(w / 47 + s) - 13 * np.sin(s)) * np.sin(f); pz = z0_ - w * np.sin(f) - (10 * np.sin(w / 31 + s) - 10 * np.sin(s)) * np.cos(f)
    for u, v_, k in zip(px, pz, w / l): fjord = np.minimum(fjord, np.hypot(x - u, z - v_) / (br * bl(1, .6, k)))
H = np.where(fjord < 52, np.minimum(H, bl(-40, H, myk(6, 52, fjord) ** .8)), H)
H = np.where(x > 1500, bl(H, -15 - .17 * np.maximum(x - kyst2 - 20, 0) - 2 * ru1, 1 - myk(-2, -26, x - kyst2 - 10)), H)
VR = ((0, 64, 84, 1, 0), (-122, 54, 70, 2, 7), (-236, 58, 78, 3, 3), (-356, 52, 68, 4, 14), (-474, 54, 72, 5, 8)); H = H.astype(F)
for cz, r, h, s, dx_ in VR: H = kjegle(H, x, z, V + dx_, cz, r, h, s=s)
bunn0 = H[0].copy()
# hotspotet: en levende øy foran og eldre, lavere øyer bortover
for cx, cz, r, h, f in ((O, 0, 116, 90, .92), (84, -112, 96, 71, .95), (40, -226, 86, 65, 1.), (14, -330, 74, 52, 1.), (-4, -430, 60, 40, 1.)):
    d = np.hypot(x - cx, z - cz) * (1 + .10 * fbm(x / 22, z / 22, 3, s=81)); t = klem(1 - d / r); H = np.maximum(H, -58 + h * (1 - (1 - t) ** 1.25) ** f * (1 - .06 * rygger(x / 16, z / 16, 3, s=82)))
    if cz == 0: H = np.where(d < 8, H - 5 * (1 - d / 8), H)
# elver fra fjellet til havet i vest
elv = np.full_like(H, 9e9)
for s, zz, fra in ((1, 62, 952), (2, 178, 962), (3, 296, 955)):
    xx = np.linspace(620, fra, 340); zv = -zz + 40 * fbm(xx[None] / 110, xx[None] * 0 + s, 3, s=90 + s)[0] + 7 * np.sin(xx / 15 + s); i = np.clip((x - xx[0]) / (xx[1] - xx[0]), 0, 339).astype(int); elv = np.minimum(elv, np.where((x > land - 4) & (x < fra), np.abs(z - zv[i]), 9e9))
H = np.where((elv < 18) & (H > 1), np.minimum(H, bl(2.2 + .012 * np.maximum(x - land, 0), H, myk(1.6, 18, elv))), H)
b.H = H = regn(H, int(260000 * q * q), s=3, ms=b.dx, liv=60, ero=.25, avs=.3, rad=2 + (q > 1))

# ---------- fargene på bakken ----------
m = Mark(b); m.gras(); m.paa('#bda668', hum(x, D - 4, 88) * .8 * myk(-.4, .25, m.n1 + .4 * m.n2)); m.stein()
m.paa('#75895c', hum(x, N, 84) * myk(.34, .12, m.bratt) * myk(64, 24, H + 10 * m.n1) * .85)
vl = np.maximum.reduce([myk(1.0, .6, np.hypot(x - V - dx_, z - cz) / r) for cz, r, h, s, dx_ in VR]); m.basalt(vl * .8 * myk(20, 40, H + 9 * m.n2)); m.basalt((x < 270) * myk(10, 26, H + 14 * m.n2) * .85)
m.sno(bl(60, 52, vl), (x > 300) * (1 - .55 * hum(x, N, 110))); m.strand(); m.paa('#3a7f9e', myk(2.5, 1.1, elv) * (x > land + 3) * (H < 60))
m.paa('#2f7c9f', myk(.02, -.02, (a / 21) ** 2 + .9 * fbm(x / 22, z / 30, 4, s=65) - .75 + 1.5 * myk(-.3, .25, np.sin(dyb / 46 + .3))) * (np.abs(a) < 27) * (dyb > 18))
m.bunn(); m.paa('#5b5358', (H < 0) * np.exp(-(ar / 20) ** 2) * .6)
b.L = b.lys(m.al, sol=(-.62, .52, .46), styrke=2.55, hs=.85, rekk=60); b.L += lin('#ff6a1e') * (np.exp(-(ar / 2.6) ** 2) * (H < -10) * (.3 + .9 * myk(-.2, .3, m.n2)))[..., None] * 2.6
b.S = b.sjo()

# ---------- snittet ----------
S = Snitt(b, q * 1.15); X, Y, xs, d, dg = S.X, S.Y, S.x, S.d, S.dg; g0 = np.interp(xs, b.x[0], bunn0); under = np.where(X < 300, gaussian_filter1d(g0, 9 * S.t)[None] - Y, d)      # dybden under havbunnen slik den var før vulkanøya
arr = np.arange(R, G - 46, 2.); P = synk(arr[-1], float(np.interp(arr[-1], xs, S.glatt))); P = [(u, float(np.interp(u, xs, S.glatt))) for u in arr[:-1]] + P; dd, ss = kurve(X, Y, P); P = np.array(P); S.mantel(); kast_ = S.rng
S.varme(np.exp(-((X - O - 12 * np.sin(Y / 90) - 20 * S.m1) / bl(26, 44, myk(-300, -740, Y))) ** 2) * myk(-60, -140, Y) + .9 * np.exp(-((Y + 116) / 26) ** 2) * np.exp(-((X - O) / 96) ** 2), .85, '#c97b47')
S.varme(np.exp(-np.abs(X - R - 10 * S.m1) / (18 + 60 * myk(-40, -280, Y))) * myk(-430, -60, Y), .8); S.varme(np.exp(-((X - D - 10 * S.m1) / (34 + 40 * myk(-60, -260, Y))) ** 2) * myk(-400, -80, Y), .7)
alder = lambda u: 9 + 4.9 * np.sqrt(np.maximum(np.abs(u - R), 0)); hs = 13.5; v = (X < R) * 1.; S.stiv(v * myk(alder(X) + 1.2, alder(X) - 1.2, np.where(X < 300, under, dg))); S.basalt(v * myk(hs + .8, hs - .8, under))
# kontinentet: skorpe av gneis og granitt over stiv mantel
base = -146 - 62 * hum(xs, K, 108) + 88 * hum(xs, D, 62) + 46 * myk(1570, 1700, xs) + 6 * S.fbm1(60, 205); moho = -50 - 52 * hum(xs, K + 4, 84) - 8 * hum(xs, V, 50) + 27 * hum(xs, D, 42) + 22 * myk(1560, 1690, xs) + 4 * S.fbm1(40, 206)
kont = (dd < 0) & (X > G - 30); S.stiv(kont * myk(base - 1.5, base + 1.5, Y), 1); S.gneis(kont * myk(moho - 1, moho + 1, Y), 8 * hum(X, K, 74) * np.sin(X / 10.5 + 1.5 * S.m1)); S.granitt(kont * myk(moho + 2, moho + 9, Y))
# sand og leire: foldede lag i fjellkjeden, flate lag i riftdalen og på sokkelen, et tynt lag på havbunnen
S.sed(kont * myk(1.5, -1.5, d - 30 * hum(X, K + 4, 108) * (1 + .25 * S.m2)), dg / 17 + 1.25 * np.sin((X - K) / 9.5 + .6 * np.sin(Y / 16.)) * hum(X, K + 4, 98) + .35 * S.m2)
S.sed(kont * myk(1, -1, d - 27 * myk(-43, -29, X - D) * myk(44, 30, X - D)), d / 11 + .15 * S.m2); S.sed(kont * myk(1.2, -1.2, d - 44 * myk(1548, 1680, X)), d / 12 + .2 * S.m2 + X * .004)
tynt = 1.2 + 4.5 * myk(40, 230, np.abs(X - R)); S.sed((X < G - 20) * myk(.8, -.8, d - tynt) * (X > 270), d / 5)
# plata som synker. Den blir varmere, og kantene viskes ut på vei ned.
T_ = alder(np.minimum(R + ss, G)); ute = (X > R) * (dd > -1) * (d > 0); mykk = 1.2 + 16 * myk(330, 820, ss); S.stiv(ute * myk(-mykk * .8, mykk * .4, dd) * myk(T_ + mykk, T_ - mykk, dd) * myk(880, 640, ss))
sf = np.where(X < G - 40, d, dd); S.basalt(ute * myk(-.9, .9, sf) * myk(hs + .9, hs - .9, sf) * myk(720, 420, ss)); S.sed((X > 270) * (X < G - 14) * myk(.8, -.8, d - tynt) * (d > 0), d / 5)
# vulkanen er bygd av lag av lava og aske, øya av lava alene
hv = 84 * klem(1 - np.abs(X - V) / 64) ** 1.5; S.strato((Y > 6) * (np.abs(X - V) < 70) * myk(-1, 3, Y - 9), (hv - np.maximum(Y - 10, 0)) / 11.5 + .2 * S.m2); S.skjold((X > 20) * (X < 290) * myk(1, -1, under), d / 7.5 + .25 * S.m2)
# magma: smale ganger og små dråper i berget
S.ror([(V - 4, -150), (V + 4, -118), (V - 3, -86), (V, -50)], (1.2, 2.), .72, 1); S.ror([(V - 15, -152), (V - 9, -124), (V - 2, -92)], (.9, 1.3), .55, 2); S.ror([(V + 17, -154), (V + 12, -126), (V + 3, -86)], (.9, 1.3), .55, 3); S.kammer(V, -41, 30, 10); S.ror([(V, -38), (V + 1, 10), (V, 82)], (2.4, 1.8), 1, 4)
for _ in range(30): s0 = kast_.uniform(0, 1); u, v = P[int(np.searchsorted(P[:, 0], V - 30 + 62 * s0))]; S.draape(u, v + kast_.uniform(5, 50) * (1 - .35 * abs(s0 - .5)), kast_.uniform(1.2, 2.7), .72)
S.ror([(R, -40), (R, -30), (R, float(np.interp(R, xs, S.topp)))], (3.4, 1.6), 1, 5); S.draaper(12, R - 16, R + 16, -74, -40, 1.2, 2.4, .7)
S.ror([(O, -112), (O - 3, -84), (O + 2, -30), (O, 24)], (2.2, 2.), 1, 6); S.kammer(O, -18, 24, 8); S.draaper(16, O - 38, O + 38, -122, -98, 1.3, 2.6, .7); S.ror([(D - 3, -66), (D + 3, -40), (D + 1, 0)], (1.6, 1.3), .8, 7); S.draaper(9, D - 26, D + 26, -84, -62, 1.2, 2.2, .65)
S.glod(); b.foran = S.ferdig()

# ---------- bildet ----------
Wp, Hp = int(X1 * q), int(1040 * q); kam = Kamera(Wp, Hp, (X1 / 2, -182, 0), 0, 19, bredde=X1)
ut = b.tegn(kam, aa=2, dis=(190, 900, 585, 150), disf=lin('#c3d6e4') * .9); lagre(ut, sys.argv[1], q=80)
pk = lambda *p: [round(v * w) for v, w in zip(kam.punkt(*p), (1700, 1040))]
print(json.dumps({'sjo': pk(0, 0), 'rygg': pk(R, -30), 'grop': pk(G, -95), 'vulkan': pk(V, 84), 'fjell': pk(K, 80), 'rift': pk(D, 5), 'norge': pk(N, 0), 'hotspot': pk(O, 28), 'plata': [pk(*p) for p in P[::40]]}))
