"""De sju blokkene i temaet om plategrenser. De er dype nok til at vi ser plata synke og steder der litt av mantelen smelter. Bruk: python grenser.py mappe [tetthet] [navn …]"""
import sys
from tegner import *
mappe = sys.argv[1]; q = float(sys.argv[2]) if len(sys.argv) > 2 else 2.; bare = sys.argv[3:]
L, B, YB, YT = 340, 88, -160, 74

def blokk(B=B, YB=YB, hav=0.): b = Blokk(0, L, B, YB, YT, int(L * q * 1.1) + 1, int(B * q * 1.1) + 1); b.hav = hav; return b
def havbunn(x, z, mot, dyp=-22, k=1.5): ar = np.abs(x - mot); r1 = fbm(x / 26, z / 60, 5, s=11); return dyp - k * np.sqrt(ar) + (rygger(x / 15 + .25 * r1, z / 190, 3, s=21) - .45) * 9 * np.exp(-ar / 110) + fbm(x / 9, z / 16, 4, s=12) * 1.3
def dal(H, antall, grunn=3.2, **k):
    """Regn som former fjellet, men som ikke får grave trange hull."""
    return bl(H, np.maximum(regn(H.astype(F), int(antall * q * q), **{'s': 3, 'liv': 50, 'ero': .22, **k}), H - grunn), np.maximum(myk(9, 24, H), H < -2)).astype(F)
def grop(x, z, G, bunn, s, dyp=17, til=300, fall=49, l=104):
    """Plata som bøyes ned i gropa: banen den følger, og hvor høyt oversiden ligger i hvert punkt."""
    arr = np.arange(-4, G - 44, 2.); P = [(u, bunn + .9 * np.sin(u / 11.) * .6) for u in arr] + synk(G - 46, bunn, fall=fall, l=l, til=til, e=.72)[1:]; a = np.array(P); xg = G + 8 * fbm(-z / 120, 0 * z + 2, 3, s=s) * myk(0, 30, -z); u = x - (xg - G); return P, xg, np.interp(u, a[:, 0], a[:, 1])
def smelte(S, P, V, topp, x0, x1, n=34):
    """Dråper av magma i mantelen rett over plata. De samler seg i sprekker på vei opp mot vulkanen."""
    a = np.array(P); yp = lambda u: np.interp(u, a[:, 0], a[:, 1])
    for i in range(n): u = S.rng.uniform(x0, x1); S.draape(u, yp(u) + S.rng.uniform(7, 34), S.rng.uniform(1., 2.1), .72)
    for k, (dx, y0) in enumerate(((-15, 30), (-3, 24), (8, 30))): u = V + dx; S.ror([(u, yp(u) + y0), (V + dx * .7, (yp(u) + y0 + topp) * .5), (V + dx * .12, topp - 6)], (.7, 1.5), .68, 11 + k, 4)
def land(x, z): return 9 + 4 * fbm(x / 70, z / 70, 4, s=41) + 1.1 * fbm(x / 9, z / 16, 4, s=12)
def ferdig(navn, b, m, S, el=21, sjo=True, Hp=None, sol=(-.62, .52, .46)):
    b.L = b.lys(m.al, sol=sol, styrke=2.55, hs=.9, rekk=40); glod = getattr(b, 'glod', None)
    if glod is not None: b.L += lin('#ff6a1e') * glod[..., None] * 2.6
    if sjo: b.S = b.sjo()
    S.glod(7, .3); b.foran = S.ferdig(.22); e = math.radians(el); hoy = 46; ned = -b.yb * math.cos(e); opp = b.b * math.sin(e) + hoy; H = Hp or ned + opp; kam = Kamera(int(L * q), int(H * q), (L / 2, (opp - ned) / 2 / math.cos(e), 0), 0, el, bredde=L); ut = b.tegn(kam, aa=3); lagre(ut, f'{mappe}/grense-{navn}.webp', q=82); print(navn, kam.W, kam.H, [round(float(v) * 100, 1) for v in kam.punkt(0, 0, 0)])

def havkont():
    b = blokk(); x, z = b.X, b.Z; G, V, hb = 104, 212, -31; P, xg, pl = grop(x, z, G, hb, 5); r1 = fbm(x / 26, z / 60, 5, s=11); ruhet = (rygger(x / 15 + .25 * r1, z / 190, 3, s=21) - .45) * 4 + fbm(x / 9, z / 16, 4, s=12); kyst = xg + 46 + 7 * fbm(x / 30, z / 30, 4, s=31)
    H = np.where(x < xg, pl + ruhet * myk(8, 40, np.abs(x - xg) + 8), np.maximum(pl, bl(np.interp(G, *np.array(P).T), -3, myk(-14, 48, x - xg)) + 2 * r1)); H = np.where(x > xg + 14, bl(H, np.maximum(land(x, z), 1.2), myk(-5, 30, x - kyst)), H)
    fj = rygger(x / 70 + .3 * fbm(x / 40, z / 40, 3, s=52), z / 62, 6, gain=.47, s=51); H += 30 * np.exp(-np.abs((x - V - 40) / 52) ** 3) * (.15 + 1.05 * fj) * myk(-4, -44, z) * (x > kyst); H = H.astype(F)
    for cz, r, h, s in ((0, 46, 56, 1), (-62, 40, 48, 2)): H = kjegle(H, x, z, V, cz, r, h, s=s, fot=5)
    b.H = H = dal(H, 30000, ms=b.dx); m = Mark(b); m.gras(); m.stein(24, 40); vl = np.maximum(myk(1, .6, np.hypot(x - V, z) / 46), myk(1, .6, np.hypot(x - V, z + 62) / 40)); m.basalt(vl * .8 * myk(12, 26, H + 7 * m.n2)); m.sno(bl(38, 42, vl), (x > 150) * 1.); m.strand(3.6); m.bunn()
    S = Snitt(b, q * 1.3); X, Y, xs = S.X, S.Y, S.x; dd, ss = kurve(X, Y, P, 2); P = np.array(P); S.mantel(-50, 260); kont = (dd < 0) & (X > G - 12); S.stiv(kont * myk(-69, -67, Y), 1); S.gneis(kont * myk(-38, -36, Y)); S.granitt(kont * myk(-33, -27, Y)); ute = (dd > -1.5) * (S.d > 0) * ((dd > 0) | (X < G)); sf = np.where(X < G - 20, S.d, dd); S.stiv(ute * myk(33, 31, dd)); S.basalt(ute * myk(9.4, 7.8, sf)); S.sed((X < G - 4) * myk(.7, -.7, S.d - 2.4) * (S.d > 0), S.d / 5)
    hv = 56 * klem(1 - np.abs(X - V) / 46) ** 1.5; S.strato((Y > 4) * myk(0, 2.5, hv + 7 - Y) * myk(-1, 3, Y - 6) * (np.abs(X - V) < 44), (hv - np.maximum(Y - 7, 0)) / 8.5 + .2 * S.m2); S.kammer(V, -23, 19, 6.5, .8); S.ror([(V, -22), (V + 1, 6), (V, 53)], (2.1, 1.6), 1, 4, 3); smelte(S, P, V, -23, V - 34, V + 8); ferdig('havkont', b, m, S)

def havhav():
    b = blokk(); x, z = b.X, b.Z; G, V, hb, ho = 104, 204, -36, -29; P, xg, pl = grop(x, z, G, hb, 5); r1 = fbm(x / 26, z / 30, 5, s=11); ruhet = (rygger(x / 15 + .25 * r1, z / 190, 3, s=21) - .45) * 4 + fbm(x / 9, z / 16, 4, s=12); yg = np.interp(G, *np.array(P).T)
    H = np.where(x < xg, pl + ruhet * myk(8, 40, np.abs(x - xg) + 8), np.maximum(pl, bl(yg, ho, myk(-14, 40, x - xg)) + 2.4 * r1 + 5 * hum(x, V, 40))).astype(F)
    for cz, r, h, s in ((0, 52, 62, 1), (-40, 26, 31, 4), (-72, 42, 52, 2)): d = np.hypot(x - V + (5 if cz == -40 else 0), z - cz) * (1 + .1 * fbm(x / 18, z / 18, 3, s=s)); t = klem(1 - d / r); H = np.where(t > 0, np.maximum(H, ho - 2 + h * t ** 1.3 * (1 - .08 * rygger(x / 14, z / 14, 3, s=s))), H)
    H = np.where(np.hypot(x - V, z) < 4, H - 3, H).astype(F); b.H = H = dal(H, 16000, ms=b.dx); m = Mark(b); m.gras(1.); m.stein(16, 30); m.basalt(myk(6, 20, H + 7 * m.n2) * .85); m.strand(3); m.bunn()
    S = Snitt(b, q * 1.3); X, Y, xs = S.X, S.Y, S.x; dd, ss = kurve(X, Y, P, 2); S.mantel(-50, 260); du = bl(yg, ho, myk(-14, 40, X - G)) - Y; ov = (dd < 0) & (X > G - 12); S.stiv(ov * myk(30, 28, du)); S.basalt(ov * myk(9.4, 7.8, du)); ute = (dd > -1.5) * (S.d > 0) * ((dd > 0) | (X < G)); sf = np.where(X < G - 20, S.d, dd); S.stiv(ute * myk(35, 33, dd)); S.basalt(ute * myk(9.4, 7.8, sf)); S.sed((X < G - 4) * myk(.7, -.7, S.d - 2.4) * (S.d > 0), S.d / 5)
    S.strato((np.abs(X - V) < 54) * myk(1, -1, du), S.d / 7.5 + .2 * S.m2); S.kammer(V, -37, 15, 5, .8); S.ror([(V, -36), (V + 1, -6), (V, 27)], (2., 1.6), 1, 4, 3); smelte(S, P, V, -37, V - 34, V + 8); ferdig('havhav', b, m, S)

def kontkont():
    b = blokk(); x, z = b.X, b.Z; K = 170; H = land(x, z); fj = rygger(x / 84 + .3 * fbm(x / 40, z / 40, 3, s=52), z / 74, 7, gain=.47, s=57); H += 30.5 * np.exp(-np.abs((x - K - 12 * fbm(-z / 80, 0 * z, 3, s=8)) / 76) ** 2.6) * (.16 + 1.06 * fj) + 8 * hum(x, K, 110); b.H = H = dal(H, 40000, 4.5, s=5, ms=b.dx, liv=55); m = Mark(b); m.gras(); m.stein(22, 36); m.sno(34)
    S = Snitt(b, q * 1.3); X, Y, xs = S.X, S.Y, S.x; S.mantel(-70, 260); base = -62 - 30 * hum(xs, K, 90); moho = -34 - 30 * hum(xs, K + 4, 66) + 2 * S.fbm1(40, 206); S.stiv(myk(base - 1, base + 1, Y), 1); S.gneis(myk(moho - 1, moho + 1, Y), 8 * hum(X, K, 62) * np.sin(X / 8.5 + 1.5 * S.m1)); S.granitt(myk(moho + 2, moho + 8, Y)); S.sed(myk(1.2, -1.2, S.d - 20 * hum(X, K, 92) * (1 + .25 * S.m2) - 4), S.dg / 12.5 + 1.25 * np.sin((X - K) / 7.6 + .6 * np.sin(Y / 13.)) * hum(X, K, 84) + .3 * S.m2)
    for k in (-44, -12, 24, 58): w = np.abs(X - K - k + .75 * (Y - 8) - 6 * np.sin(Y / 20.)); S.paa(lin('#4c372f'), np.exp(-(w / 1.1) ** 2) * myk(-52, -30, Y) * .6)
    ferdig('kontkont', b, m, S)

def rygg():
    b = blokk(); x, z = b.X, b.Z; R = 170; xr = R + np.where(-z < 46, 0, 22).astype(F); ar = np.abs(x - xr); H = havbunn(x, z, 0) * 0 - 13 - 2.5 * np.sqrt(ar) + (rygger(x / 15 + .25 * fbm(x / 26, z / 60, 5, s=11), z / 190, 3, s=21) - .45) * 9 * np.exp(-ar / 110) + fbm(x / 9, z / 16, 4, s=12) * 1.3 - 8 * np.exp(-(ar / 5) ** 2) + 5 * np.exp(-((ar - 12) / 7) ** 2); H -= 9 * np.exp(-((-z - 46) / 3.) ** 2) * myk(130, 30, ar); b.H = H = H.astype(F); m = Mark(b); m.gras(); m.bunn(); m.paa('#5b5358', np.exp(-(ar / 16) ** 2) * .6); b.glod = np.exp(-(ar / 2.4) ** 2) * (.4 + .9 * myk(-.2, .3, m.n2))
    S = Snitt(b, q * 1.3); X, Y, xs = S.X, S.Y, S.x; S.mantel(-40, 260); S.varme(np.exp(-np.abs(X - R - 8 * S.m1) / (16 + 42 * myk(-30, -90, Y))) * myk(-120, -30, Y) * 1.1, .95, '#d98449'); tyk = 7 + 2.75 * np.sqrt(np.abs(X - R)); S.stiv(myk(tyk + 1, tyk - 1, S.dg)); S.basalt(myk(9.8, 8.2, S.d)); S.sed(myk(.7, -.7, S.d - .8 - 3 * myk(40, 160, np.abs(X - R))) * (np.abs(X - R) > 34), S.d / 5); S.ror([(R, -50), (R, -34), (R, float(np.interp(R, xs, S.topp)))], (4.2, 1.8), 1, 5, 2); S.draaper(16, R - 17, R + 17, -70, -44, 1.1, 2.2, .75); ferdig('rygg', b, m, S)

def rift():
    b = blokk(); x, z = b.X, b.Z; D = 170; a = x - D - 9 * fbm(-z / 90, 0 * z, 3, s=17); tr = lambda k: myk(-1.8, 1.8, a - k); H = land(x, z) + 5 + (17 * hum(a, -62, 34) + 16 * hum(a, 62, 36)) * (.9 + .5 * fbm(x / 34, z / 34, 4, s=63)); ned = klem((tr(-48) + tr(-31)) * .5 - (tr(31) + tr(48)) * .5); H = bl(H, 3.5 + 1.2 * fbm(x / 20, z / 20, 4, s=11), ned).astype(F); H = kjegle(H, x, z, D + 4, -62, 21, 17, s=2, fot=2); b.H = H = dal(H, 22000, ms=b.dx, liv=40); m = Mark(b); m.gras(.75, farger=('#8d9a55', '#a8a660', '#c2b06f')); m.stein(40, 60, .18, .4); m.basalt(myk(1, .7, np.hypot(x - D - 4, z + 62) / 21) * .85); m.paa('#2f7c9f', myk(.02, -.02, (a / 17) ** 2 + .9 * fbm(x / 16, z / 20, 4, s=65) - .9 + ((z + 24) / 15) ** 2))
    S = Snitt(b, q * 1.3); X, Y, xs = S.X, S.Y, S.x; S.mantel(-50, 260); S.varme(np.exp(-((X - D - 8 * S.m1) / (34 + 46 * myk(-40, -90, Y))) ** 2) * myk(-130, -40, Y), .9, '#d98449'); base = -66 + 36 * hum(xs, D, 54); moho = -37 + 20 * hum(xs, D, 42); S.stiv(myk(base - 1, base + 1, Y), 1); S.gneis(myk(moho - 1, moho + 1, Y)); S.granitt(myk(moho + 2, moho + 8, Y)); S.sed(myk(1, -1, S.d - 15 * myk(-46, -31, X - D) * myk(46, 31, X - D)), S.d / 7.5 + .15 * S.m2)
    for k, r in ((-48, 1), (-31, 1), (31, -1), (48, -1)): w = np.abs(X - D - k - r * .42 * S.d); S.paa(lin('#45302a'), np.exp(-(w / 1.2) ** 2) * myk(-34, -22, Y) * .8)
    S.ror([(D - 2, -50), (D + 3, -26), (D + 1, 2)], (1.8, 1.4), .85, 7, 3); S.draaper(12, D - 20, D + 20, -62, -44, 1.1, 2., .7); ferdig('rift', b, m, S)

def glide():
    b = blokk(B=196, YB=-84); x, z = b.X, b.Z; F0 = 170; off = np.where(x < F0, 46., 0);   # den andre siden har flyttet seg mot høyre, som ved San Andreas
    z2 = z + off; n = fbm(x / 60, z2 / 60, 4, s=141); H = 7 + 6 * n + 9 * rygger(x / 66, z2 / 40, 5, s=51) * myk(.05, .4, fbm(x / 90, z2 / 90, 3, s=14) + .15) - 4.2 * np.exp(-((x - F0) / 2.2) ** 2) + 3 * np.exp(-((x - F0) / 13) ** 2); elv = np.abs(z2 + 62 + 11 * np.sin(x / 31.) + 9 * fbm(x / 40, x * 0, 3, s=6)); H += (4 + 26 * rygger(x / 78, z2 / 52, 6, s=58)) * myk(-118, -168, z2); H = np.where(elv < 15, np.minimum(H, bl(3, H, myk(1.8, 15, elv))), H); b.H = H = dal(H, 9000, 2, ms=b.dx, liv=40, ero=.15); m = Mark(b); m.n1 = n; m.gras(1., farger=('#87974f', '#a3a45e', '#beae6d')); m.stein(60, 80, .2, .42)
    rute = ((x / 21 + 300).astype(int) * 7 + ((z2 + 400) / 15).astype(int) * 13) % 9; felt = (np.abs(z2 + 106) < 23) * (np.abs(x - F0) > 8); f = farge(rute / 8., (0, '#7f9a4a'), (.3, '#c9b25f'), (.6, '#9fae58'), (1, '#b88f56')); kant = np.minimum(np.abs((x / 21 + 300) % 1 - .5), np.abs(((z2 + 400) / 15) % 1 - .5)); m.paa(f * (.88 + .3 * (kant < .46))[..., None], felt * .9); m.paa('#3a7f9e', myk(3.4, 2.2, elv)); m.paa('#54504c', myk(1.9, 1.1, np.abs(z2 + 84 + 3 * np.sin(x / 50.)))); m.paa('#8d6a4f', np.exp(-((x - F0) / 3.) ** 2) * .9)
    S = Snitt(b, q * 1.3); X, Y = S.X, S.Y; S.mantel(0, 200); S.gneis(np.ones_like(X)); S.granitt(np.ones_like(X)); S.sed(myk(1, -1, S.d - 7), S.d / 5); S.paa(lin('#3a2822'), np.exp(-((X - F0 - 2.2 * np.sin(Y / 9.)) / 1.5) ** 2) * .92); ferdig('glide', b, m, S, el=34, sjo=False, Hp=227)

def hotspot():
    b = blokk(); x, z = b.X, b.Z; O = 236; H = (-34 + 1.6 * fbm(x / 9, z / 16, 4, s=12) + 3 * (rygger(x / 15, z / 190, 3, s=21) - .4)).astype(F)
    for cx, r, h, cz in ((O, 68, 72, 0), (158, 48, 48, -6), (98, 42, 37, -10), (50, 38, 30, -14), (10, 32, 22, -18)): d = np.hypot(x - cx, (z - cz)) * (1 + .1 * fbm(x / 18, z / 18, 3, s=81)); t = klem(1 - d / r); H = np.maximum(H, -35 + h * (1 - (1 - t) ** 1.25) ** .95 * (1 - .06 * rygger(x / 14, z / 14, 3, s=82)))
    H = np.where(np.hypot(x - O, z) < 5, H - 3, H).astype(F); b.H = H = dal(H, 14000, ms=b.dx, liv=40); m = Mark(b); m.gras(1.); m.stein(26, 40); m.basalt((x > 190) * myk(5, 17, H + 9 * m.n2) * .9); m.strand(3); m.bunn()
    S = Snitt(b, q * 1.3); X, Y = S.X, S.Y; S.mantel(-50, 260); S.varme(np.exp(-((X - O - 6 * S.m1) / 24) ** 2) * myk(-52, -66, Y) + .95 * np.exp(-((Y + 66) / 9) ** 2) * np.exp(-((X - O) / 66) ** 2), .95, '#d98449'); u = -35 - Y; S.stiv(myk(31, 29, u)); S.basalt(myk(9.8, 8.2, u)); S.skjold(myk(1, -1, u), S.d / 5.5 + .25 * S.m2); S.ror([(O, -66), (O - 2, -46), (O, 33)], (1.9, 1.7), 1, 6, 3); S.kammer(O, -12, 15, 5, .8); S.draaper(12, O - 24, O + 24, -71, -61, 1.1, 2., .75); ferdig('hotspot', b, m, S)

for f in (havkont, havhav, kontkont, rygg, rift, glide, hotspot):
    if not bare or f.__name__ in bare: f()
