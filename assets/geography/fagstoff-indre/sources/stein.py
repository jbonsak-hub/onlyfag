"""Seks bergarter: mønsteret i steinen, håndstykker og terninger. Bruk: python stein.py mappe"""
import sys
from tegner import *
def stoff(navn, X, Y, s=0):
    """Fargen på en flate av bergarten. Én enhet er omtrent én centimeter."""
    n1, n2, n3 = fbm(X * .35, Y * .35, 4, s=s + 1), fbm(X * 1.6, Y * 1.6, 4, s=s + 2), fbm(X * 7, Y * 7, 3, s=s + 3)
    if navn == 'granitt':      # store korn: rosa feltspat, grå kvarts, hvit plagioklas og svart glimmer
        X, Y = X * 1.55, Y * 1.55; w = .35 * n2; d1, d2, k = celler(X * 1.55 + w, Y * 1.55 - w, s + 5); C = np.where((k < .46)[..., None], lin('#c98f80'), np.where((k < .72)[..., None], lin('#a9a5a3'), lin('#e2d6cb'))); C = C * (1 + .22 * n3 + .25 * (k * 7 % 1 - .5))[..., None] * (1 - .30 * np.exp(-((d2 - d1) / .05) ** 2))[..., None]; e1, e2, q = celler(X * 2.3 + 9 + .5 * n3, Y * 2.7 - w + .9 * n2, s + 6); leggover(C, lin('#2c2827') * (1 + .5 * n3[..., None]), (q < .22) * myk(.46, .36, e1)); return C.astype(F)
    if navn == 'sandstein':    # rød sand i tynne lag
        u = Y * .62 + .22 * n1 + .05 * n2; C = farge(u % 1, (0, '#86493d'), (.3, '#985a4b'), (.34, '#6f382f'), (.55, '#8c4f42'), (.6, '#a7705d'), (.9, '#8b4d40'), (1, '#86493d')); d1, d2, k = celler(X * 9, Y * 9, s + 7); return (C * (1 + .30 * (k - .5) + .16 * n3 + .25 * n2)[..., None]).astype(F)
    if navn == 'gneis':        # lyse og mørke bånd som er bøyd
        u = Y * .95 + .62 * np.sin(X * .55 + 1.1 * n1) + .55 * n1 + .07 * n2; b = .5 + .5 * np.sin(u * 5.6 + 1.9 * np.sin(u * 1.7)); d1, d2, k = celler(X * 3.4, Y * 5.2, s + 8); C = farge(klem(b + .22 * (k - .5) + .25 * n2), (0, '#454448'), (.3, '#6e6967'), (.52, '#a1968f'), (.78, '#cdc0b4'), (1, '#cfa999')); return (C * (1 + .20 * n3 + .2 * (k - .5))[..., None]).astype(F)
    if navn == 'basalt': d1, d2, k = celler(X * 7, Y * 7, s + 9); C = farge(klem(.5 + .6 * n2 + .5 * (k - .5)), (0, '#2f3439'), (1, '#525a60')) * (1 + .18 * n3)[..., None]; e1, e2, q = celler(X * 1.25, Y * 1.25, s + 4); leggover(C, lin('#15181b'), (q < .5) * myk(.13 + .12 * q, .06 + .1 * q, e1) * .85); return C.astype(F)
    if navn == 'kalkstein':    # grå, med skjell og biter av sjøliljer
        C = farge(klem(.5 + n1 + .3 * np.sin(Y * 2.2 + n1 * 2)), (0, '#858a88'), (1, '#bdbeb5')) * (1 + .14 * n3 + .15 * n2)[..., None]; r_ = np.random.default_rng(31 + s)
        for _ in range(26):
            cx, cy, r, v = r_.uniform(-3.8, 3.8), r_.uniform(-3.6, 3.6), r_.uniform(.20, .50), r_.uniform(0, 6.28); u, w = (X - cx) * math.cos(v) + (Y - cy) * math.sin(v), -(X - cx) * math.sin(v) + (Y - cy) * math.cos(v)
            if r < .30: d = np.hypot(u, w) / r; leggover(C, lin('#dcdacf') * (.8 + .35 * np.cos(d * 9))[..., None], myk(1, .86, d) * .9)                                     # rund skive av en sjølilje
            else: d = np.hypot(u / 1.25, w + .34 * r) / r; vif = np.arctan2(u, w + r); leggover(C, farge(klem(.5 + .5 * np.cos(vif * 22)), (0, '#7c7c74'), (1, '#e6e4d8')), myk(1, .92, d) * (w > -.9 * r) * .85)      # skjell med ribber
        return C.astype(F)
    if navn == 'marmor':       # hvit og litt rosa, med bølgete årer. Korna er så små at de bare gir et svakt glitter
        u = Y * .55 + .95 * n1 + .30 * np.sin(X * .7 + 1.2 * n1) + .05 * n2; d1, d2, k = celler(X * 6, Y * 6, s + 3); C = farge(klem(.56 + .34 * np.sin(u * 5.2) + .35 * n2), (0, '#cfa79c'), (.35, '#e0cbc1'), (.7, '#efe9e2'), (1, '#f7f5f0')); C = C * (1 + .07 * n3 + .09 * (k - .5))[..., None]
        for f, b, v in ((1.15, .035, .75), (2.3, .018, .5)): leggover(C, lin('#7d7773'), np.exp(-((np.abs((u * f + .2 * n2) % 1 - .5)) / b) ** 2) * v * myk(-.25, .25, n1 + n2))
        return C.astype(F)
def stykke(navn, fil, n=420, s=1, aa=2):
    """Et håndstykke med ujevn kant og brutte flater, lyst opp fra venstre."""
    N = n * aa; x, y = np.meshgrid(np.linspace(-1.16, 1.16, N, dtype=F), np.linspace(1.16, -1.16, N, dtype=F)); v = np.arctan2(y, x); R = .93 + .11 * fbm(np.cos(v) * 1.3 + s, np.sin(v) * 1.3, 3, s=60 + s) + .035 * fbm(np.cos(v) * 5, np.sin(v) * 5 + s, 3, s=70 + s); r = np.hypot(x, y * 1.16) / R; d1, d2, k = celler(x * 1.35 + s, y * 1.35, 80 + s); fl = farge_flat(x, y, s)
    h = .58 * np.sqrt(np.maximum(1 - klem(r) ** 3.4, 0)) + .20 * fl + .020 * fbm(x * 9, y * 9, 4, s=90 + s); g = 2.32 / N; gy, gx = np.gradient(gaussian_filter(h, 1.2 * aa), -g, g); nn = np.dstack([-gx, -gy, np.ones_like(h)]); nn /= np.linalg.norm(nn, axis=-1, keepdims=True); L = np.array([-.5, .62, .62], F); L /= np.linalg.norm(L); lys = klem(nn @ L)
    C = stoff(navn, x * 3.6, y * 3.6, s) * (lys[..., None] * lin('#fff3e2') * 1.28 + (.30 + .16 * nn[..., 1:2]) * lin('#cfe0f2')); A = myk(1.0, .985, r); sky = gaussian_filter(np.roll(np.roll(A, int(.05 * N), 0), int(.03 * N), 1), .045 * N) * .42; Ut = A + (1 - A) * sky; C = C * A[..., None] / np.maximum(Ut, 1e-4)[..., None]; f = lambda a: a.reshape(n, aa, n, aa, -1).mean((1, 3)); Al = f(Ut[..., None]); lagre(np.dstack([f(C * Ut[..., None]) / np.maximum(Al, 1e-5), Al]), fil, q=84)
def farge_flat(x, y, s):
    """Brutte flater: høyden er den laveste av noen skrå plan."""
    rng = np.random.default_rng(40 + s); h = np.full_like(x, .5)
    for _ in range(9): a = rng.uniform(0, 6.28); b = rng.uniform(.25, .75); h = np.minimum(h, b * .9 - .55 * (x * math.cos(a) + y * math.sin(a)) * rng.uniform(.6, 1.1) + .16)
    return h
def terning(navn, fil, n=260, s=3, aa=3):
    """En liter stein: en terning på 10 cm sett skrått ovenfra."""
    N = n * aa; u, v = np.meshgrid(np.linspace(-1.02, 1.02, N, dtype=F), np.linspace(1.1, -1.1, N, dtype=F)); a, e = math.radians(33), math.radians(26); w = np.array([math.sin(a) * math.cos(e), math.sin(e), math.cos(a) * math.cos(e)]); hv = np.array([math.cos(a), 0, -math.sin(a)]); op = np.cross(w, hv); O = u[..., None] * hv * 1.0 + v[..., None] * op; C = np.zeros((N, N, 3), F); A = np.zeros((N, N), F); best = np.full((N, N), -9.); S = .62
    for ak, lysst in ((0, .62), (1, 1.5), (2, 1.02)):
        t = (S - O[..., ak]) / w[ak]; P = O + t[..., None] * w; i, j = [q for q in range(3) if q != ak]; ok = (np.abs(P[..., i]) <= S) & (np.abs(P[..., j]) <= S) & (t > best); p, q = (P[..., 2], P[..., 1]) if ak == 0 else (P[..., 0], P[..., 2]) if ak == 1 else (P[..., 0], P[..., 1]); kant = np.minimum(S - np.abs(p), S - np.abs(q)); c = stoff(navn, p * 6 + 20 * ak, q * 6, s) * (lysst * (1 + .5 * np.exp(-kant / .012)))[..., None]; C[ok] = c[ok]; A[ok] = 1; best = np.where(ok, t, best)
    f = lambda a: a.reshape(n, aa, n, aa, -1).mean((1, 3)); Al = f(A[..., None]); lagre(np.dstack([f(C * A[..., None]) / np.maximum(Al, 1e-5), Al]), fil, q=86)
if __name__ == '__main__':
    m = sys.argv[1]
    for n, k in (('granitt', 1), ('sandstein', 2), ('gneis', 3), ('basalt', 6), ('kalkstein', 9), ('marmor', 12)): stykke(n, f'{m}/{n}.webp', n=420, s=k)
    for n in ('basalt', 'granitt'): terning(n, f'{m}/liter-{n}.webp')
