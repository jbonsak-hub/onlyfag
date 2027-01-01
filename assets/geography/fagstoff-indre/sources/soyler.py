"""Havbunn og kontinent som to søyler i samme målestokk, og utsnittet av de ytterste lagene. 1 enhet er 1 km, og høydene er ekte.
Bruk: python soyler.py mappe [tetthet]"""
import sys
from tegner import *
mappe = sys.argv[1]; q = float(sys.argv[2]) if len(sys.argv) > 2 else 4.
def lag(b, mal, kam, fil, sol=(-.55, .62, .5)):
    """Maler forsiden og siden med de samme lagene og tegner blokken."""
    S = Snitt(b, q * 1.15); mal(S, 0); b.foran = S.ferdig(.15); k = Blokk(b.x1, b.x1 + b.b, 1., b.yb, b.yt, b.nz, 2); k.H = np.vstack([b.H[:, -1]] * 2).astype(F); T = Snitt(k, q * 1.15, 230); mal(T, 1); b.side = T.ferdig(.15) * .66; lagre(b.tegn(kam, aa=3), f'{mappe}/{fil}.webp', q=84); print(fil, kam.W, kam.H)
def soyle(fil, hav):
    L, B, YB, YT = 100, 76, -128, 8; b = Blokk(0, L, B, YB, YT, int(L * q) + 1, int(B * q) + 1); x, z = b.X, b.Z; m_ = fbm(x / 26, z / 26, 5, s=11)
    if hav: b.hav = 0.; b.H = (-4 + .35 * m_ + .3 * rygger(x / 9, z / 60, 3, s=21)).astype(F)
    else: b.H = (.9 + 1.1 * m_ + 2.1 * rygger(x / 30, z / 30, 6, s=34) * myk(-.1, .5, fbm(x / 50, z / 50, 3, s=35) + .25)).astype(F)
    m = Mark(b, .38); m.gras(1.05); m.stein(2.4, 3.6, .2, .45); m.sno(3.6, 0. if hav else .9)
    if hav: m.bunn()
    else: m.paa('#3a7f9e', myk(.9, .45, np.abs(z + 34 + 9 * np.sin(x / 15.) + 7 * fbm(x / 22, x * 0, 3, s=6))))
    b.L = b.lys(m.al, sol=(-.55, .62, .5), styrke=2.5, hs=.95)
    if hav: b.S = b.sjo(ramme=((0, '#6dbbc7'), (3, '#3f95b8'), (4.4, '#22699a'), (6, '#154f7d')), vis=.7)
    def mal(S, side):
        Y = S.Y; S.mantel(-98, 120); S.C *= 1.06; S.varme(np.ones_like(Y) * .5, .55); stv = myk(-101.2 + 2 * S.m1, -99 + 2 * S.m1, Y)
        if hav: S.stiv(stv); S.basalt(myk(-11.9, -11.3, Y)); S.sed(myk(.75, .55, S.d), S.d)
        else: S.stiv(stv, 1); S.gneis(myk(-35.5 + 1.5 * S.m1, -34.5 + 1.5 * S.m1, Y)); S.C *= (1 - .16 * myk(-15, -32, Y))[..., None]; S.granitt(myk(-24, -14, Y), .06)
    W = 128; H = 168; kam = Kamera(int(W * q), int(H * q), (L / 2 + 8, -61, -B / 2 + 8), 27, 24, bredde=W); lag(b, mal, kam, fil)
    print({n: [round(float(v) * 100, 1) for v in kam.punkt(*p)] for n, p in {'topp': (0, 0, 0), 'hoyre': (L, 0, 0), 'bak': (L, 0, -B), 'vann': (0, -4, 0), 's7': (0, -11, 0), 's35': (0, -35, 0), 'p100': (0, -100, 0), 'bunn': (0, YB, 0), 'h100': (L, -100, 0), 'hb': (L, YB, 0)}.items()})
def lupe():
    L, B, YB, YT = 300, 90, -230, 12; b = Blokk(0, L, B, YB, YT, int(L * q * .8) + 1, int(B * q * .8) + 1); b.hav = 0.; x, z = b.X, b.Z; kyst = 128 + 16 * fbm(z / 40, z * 0, 3, s=4) + 5 * fbm(x / 20, z / 20, 4, s=5); u = myk(-34, 12, x - kyst); b.H = bl(-5.5 + .6 * fbm(x / 20, z / 20, 4, s=11), 1.6 + 1.6 * fbm(x / 30, z / 30, 4, s=12) + 13 * rygger(x / 52, z / 48, 7, s=34) * np.exp(-((x - 222) / 46) ** 2), u).astype(F); m = Mark(b, .6); m.gras(1.); m.stein(5, 8, .2, .42); m.sno(8.4); m.strand(1.2); m.bunn(); b.L = b.lys(m.al, styrke=2.5, hs=.95); b.S = b.sjo(ramme=((0, '#9fd6d3'), (1, '#6dbbc7'), (3, '#3f95b8'), (5, '#22699a'), (7, '#154f7d')), vis=.7)
    S = Snitt(b, q * .8); X, Y = S.X, S.Y; S.mantel(-98, 210); S.varme(myk(-250, -100, Y) * .9, .6); S.stiv(myk(-101.5 + 3 * S.m1, -98.5 + 3 * S.m1, Y), 1); S.stiv(myk(-101.5 + 3 * S.m1, -98.5 + 3 * S.m1, Y) * myk(150, 104, X)); ko = myk(104, 126, X + .9 * (Y + 20)); gr = -12.5 - 24 * ko - 12 * np.exp(-((X - 222) / 44) ** 2); S.basalt(myk(gr - .5, gr + .5, Y) * (1 - myk(.3, .5, ko))); S.gneis(myk(gr - .5, gr + .5, Y) * myk(.3, .5, ko)); b.foran = S.ferdig(.12); kam = Kamera(720, 720, (L / 2, -88, 0), 0, 20, bredde=240); lagre(b.tegn(kam, aa=2), f'{mappe}/lupe.webp', q=84); print('lupe', {n: [round(float(v) * 100, 1) for v in kam.punkt(*p)] for n, p in {'sjo': (150, 0, 0), 'plate': (150, -100, 0), 'havskorpe': (60, -12, 0), 'landskorpe': (190, -40, 0), 'bunn': (150, YB, 0)}.items()})
soyle('hav', 1); soyle('land', 0); lupe()
