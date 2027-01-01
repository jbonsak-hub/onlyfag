"""Fem bergarter: mønsteret i steinen, håndstykker og terninger. Bruk: python stein.py mappe"""
import sys
from tegner import *
def stoff(navn, X, Y, s=0):
    """Fargen på en flate av bergarten. Én enhet er omtrent én centimeter."""
    n1, n2, n3 = fbm(X * .35, Y * .35, 4, s=s + 1), fbm(X * 1.6, Y * 1.6, 4, s=s + 2), fbm(X * 7, Y * 7, 3, s=s + 3)
    if navn == 'granitt':      # store korn: rosa feltspat, grå kvarts, hvit plagioklas og svart glimmer
        w = .35 * n2; d1, d2, k = celler(X * 1.55 + w, Y * 1.55 - w, s + 5); C = np.where((k < .46)[..., None], lin('#c98f80'), np.where((k < .72)[..., None], lin('#a9a5a3'), lin('#e2d6cb'))); C = C * (1 + .22 * n3 + .25 * (k * 7 % 1 - .5))[..., None] * (1 - .30 * np.exp(-((d2 - d1) / .05) ** 2))[..., None]; e1, e2, q = celler(X * 2.7 + 9, Y * 2.7 - w, s + 6); leggover(C, lin('#2c2827') * (1 + .5 * n3[..., None]), (q < .17) * myk(.50, .40, e1)); return C.astype(F)
    if navn == 'sandstein':    # rød sand i tynne lag
        u = Y * .62 + .22 * n1 + .05 * n2; C = farge(u % 1, (0, '#a4563f'), (.3, '#b76a4f'), (.34, '#8e4434'), (.55, '#ad5f47'), (.6, '#c48468'), (.9, '#a95a43'), (1, '#a4563f')); d1, d2, k = celler(X * 9, Y * 9, s + 7); return (C * (1 + .30 * (k - .5) + .16 * n3 + .25 * n2)[..., None]).astype(F)
    if navn == 'gneis':        # lyse og mørke bånd som er bøyd
        u = Y * .95 + 1.15 * np.sin(X * .42 + 1.6 * n1) + 1.5 * n1 + .16 * n2; b = .5 + .5 * np.sin(u * 3.3 + 1.6 * np.sin(u * 1.27)); d1, d2, k = celler(X * 3.4, Y * 5.2, s + 8); C = farge(klem(b + .22 * (k - .5) + .25 * n2), (0, '#3b3a3d'), (.28, '#625d5c'), (.5, '#a69a92'), (.75, '#d8cbbf'), (1, '#dcb4a2')); return (C * (1 + .20 * n3 + .2 * (k - .5))[..., None]).astype(F)
    if navn == 'basalt': d1, d2, k = celler(X * 7, Y * 7, s + 9); C = farge(klem(.5 + .6 * n2 + .5 * (k - .5)), (0, '#2f3439'), (1, '#525a60')) * (1 + .18 * n3)[..., None]; e1, e2, q = celler(X * 1.25, Y * 1.25, s + 4); leggover(C, lin('#15181b'), (q < .5) * myk(.13 + .12 * q, .06 + .1 * q, e1) * .85); return C.astype(F)
    if navn == 'kalk': C = farge(klem(.5 + n1 + .3 * np.sin(Y * 2.2 + n1 * 2)), (0, '#8d918f'), (1, '#bfc0b8')) * (1 + .14 * n3 + .15 * n2)[..., None]; return C.astype(F)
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
    for k, n in enumerate(('granitt', 'sandstein', 'gneis')): stykke(n, f'{m}/{n}.webp', s=k + 1)
    for n in ('basalt', 'granitt'): terning(n, f'{m}/liter-{n}.webp')
