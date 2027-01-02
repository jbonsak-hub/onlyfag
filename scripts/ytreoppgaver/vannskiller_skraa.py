"""Lunghinpasset sett på skrå ovenfra: terrenget tegnes i perspektiv, og dråpeveiene regnes om til punkter i bildet, så dråpene kan renne nedover lia.
Kjør etter vannskiller_naer.py → bilder/vannskiller-pass.webp og «pass» i data/vannskiller-lunghin.json
  vannskiller_skraa.py sok            prøver synsretninger og skriver hvor mye av veiene som synes
  vannskiller_skraa.py prov az,pitch,avstand,synsvinkel,y …   prøvebilder i RAA
  vannskiller_skraa.py bilde          tegner bildet"""
import json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np, numba as nb
from scipy.ndimage import gaussian_filter, map_coordinates
from vannskiller_kart import *
from vannskiller_relieff import *
from vannskiller_data import dp, UT as DATA
OVER = 1.25                                                                     # overhøyning
@nb.njit(fastmath=True, cache=True)
def hoyde(A, r, d, x, y):
    """Høyden i km i punktet (x, y) km fra midten. A er et kvadrat med halvside r km og rute d km."""
    u = (x + r) / d - .5; v = (r - y) / d - .5; i = int(np.floor(u)); j = int(np.floor(v))
    if i < 0 or j < 0 or i >= A.shape[1] - 1 or j >= A.shape[0] - 1: return -99.
    fx = u - i; fy = v - j; return (A[j, i] * (1 - fx) + A[j, i + 1] * fx) * (1 - fy) + (A[j + 1, i] * (1 - fx) + A[j + 1, i + 1] * fx) * fy
@nb.njit(fastmath=True, cache=True)
def hoy2(N, rn, dn, F, rf, df, x, y):
    k = 1 - max(abs(x), abs(y)) / rn
    if k > .06: return hoyde(N, rn, dn, x, y)
    f = hoyde(F, rf, df, x, y)
    if k <= 0: return f
    return f + (hoyde(N, rn, dn, x, y) - f) * k / .06
@nb.njit(parallel=True, fastmath=True, cache=True)
def straaler(N, rn, dn, F, rf, df, cam, R, f, w, h, maks):
    """Treffpunktet (x, y, avstand) for hver piksel. R er kameraets akser (høyre, opp, fram)."""
    U = np.full((h, w, 3), np.nan, np.float32)
    for j in nb.prange(h):
        for i in range(w):
            a = (i + .5 - w / 2) / f; b = (h / 2 - j - .5) / f; dx = R[0, 0] * a + R[1, 0] * b + R[2, 0]; dy = R[0, 1] * a + R[1, 1] * b + R[2, 1]; dz = R[0, 2] * a + R[1, 2] * b + R[2, 2]; q = np.sqrt(dx * dx + dy * dy + dz * dz); dx /= q; dy /= q; dz /= q; t = .2; fo = t; treff = False
            while t < maks:
                z = cam[2] + dz * t - hoy2(N, rn, dn, F, rf, df, cam[0] + dx * t, cam[1] + dy * t)
                if z > 50 or (dz > 0 and cam[2] + dz * t > 6.5): break
                if z < 0: treff = True; break
                fo = t; t += max(.006, z * .35, t * .0009)
            if treff:
                lo, hi = fo, t
                for _ in range(12):
                    m = (lo + hi) / 2
                    if cam[2] + dz * m < hoy2(N, rn, dn, F, rf, df, cam[0] + dx * m, cam[1] + dy * m): hi = m
                    else: lo = m
                U[j, i, 0] = cam[0] + dx * hi; U[j, i, 1] = cam[1] + dy * hi; U[j, i, 2] = hi
    return U
def kamera(az, pitch, avst, mal):
    a, p = np.radians(az), np.radians(pitch); fram = np.array([np.sin(a) * np.cos(p), np.cos(a) * np.cos(p), -np.sin(p)]); hoyre = np.array([np.cos(a), -np.sin(a), 0]); opp = np.cross(hoyre, fram); return np.array(mal) - fram * avst, np.stack([hoyre, opp, fram])
def synlig(N, rn, dn, F, rf, df, cam, P):
    """Andelen av punktene P (n × 3) som ikke er skjult bak terreng."""
    n = 260; t = np.linspace(.02, .985, n); ut = []
    for p in P: Q = cam + (p - cam) * t[:, None]; z = np.array([hoy2(N, rn, dn, F, rf, df, q[0], q[1]) for q in Q]); ut.append(not np.any(Q[:, 2] < z - .004))
    return np.array(ut)
def terreng(mx, my, rn=10, dn=.0085, rf=75, df=.06):
    f = f'{RAA}/skraa-hoyder2.npz'
    if not os.path.exists(f): A = [prov(flis, z, *rutenett(mx - r, mx + r, my - r, my + r, d)) for r, d, z in ((rn, dn, 13), (rf, df, 10))]; np.savez(f, N=gaussian_filter(A[0], 1.4), F=A[1])
    Q = np.load(f); return Q['N'].astype('f4'), rn, dn, Q['F'].astype('f4'), rf, df
def veier(J, T, km=5.5):
    """Veiene som punkter (x, y, z) i km fra punktet der feltene møtes, tett nok til å følge bakken."""
    ut = {}
    for v in J['veier']: P = np.cumsum(np.array(v['vei']).reshape(-1, 2), 0) / 100; s = np.r_[0, np.cumsum(np.hypot(*np.diff(P, axis=0).T))]; q = np.linspace(0, km, int(km / .03) + 1); X = np.stack([np.interp(q, s, P[:, i]) for i in (0, 1)], 1); X = np.stack([gaussian_filter(X[:, i], 1.5, mode='nearest') for i in (0, 1)], 1); ut[v['navn']] = np.column_stack([X, [hoy2(*T, *p) + .012 for p in X]])
    return ut
if __name__ == '__main__':
    J = json.load(open(f'{DATA}/vannskiller-lunghin.json')); mx, my = J['midt']; Nr, rn, dn, Fr, rf, df = terreng(mx, my); T = (Nr * OVER / 1000, rn, dn, Fr * OVER / 1000, rf, df); hva = sys.argv[1]; V = veier(J, T); z0 = hoy2(*T, 0., 0.); print('høyden i punktet', round(z0 / OVER * 1000))
    if hva == 'sok':
        L = []
        for az in range(0, 360, 15):
            for p in (30, 36, 42, 48, 55): cam, R = kamera(az, p, float(os.environ.get('AVST', 9)), (0, 0, z0 - .35)); s = [synlig(*T, cam, P[:110:3]).mean() for P in V.values()]; fri = cam[2] - hoy2(*T, cam[0], cam[1]); L.append((min(s), np.mean(s), az, p, [round(float(q), 2) for q in s], round(float(fri), 1)))
        for l in sorted(L, reverse=True)[:24]: print(*[round(float(q), 2) if isinstance(q, float) else q for q in l])
    def farger():
        """Farger og lys for nærområdet og omlandet, lineære. Fargetonen kommer fra satellittbildet, formen fra høydedataene."""
        f = f'{RAA}/skraa-foto2.npz'
        if not os.path.exists(f): A = [prov(foto, z, *rutenett(mx - r, mx + r, my - r, my + r, d)) for r, d, z in ((rn, dn, 14), (rf, df, 10))]; np.savez(f, N=A[0], F=A[1])
        Q = np.load(f); ut = []
        for Z, C, m, o in ((Nr, Q['N'].astype('f4'), dn * 1000, 1.0), (Fr, Q['F'].astype('f4'), df * 1000, 1.15)):
            C = lin(C); P = Z * OVER * o / m; gy, gx = np.gradient(P); bratt = np.hypot(gx, gy); hi = himmel(P, 16, int(max(40, 900 / m))); sol = float(os.environ.get('SOL', 300)); L = .72 * lys(P, sol, 38) + .28 * lys(gaussian_filter(P, 160 / m), sol, 38); S_ = skygge(P, sol, 32, int(3200 / m))
            # Innsjøer: helt flatt og mørkt
            flatt = gaussian_filter((np.hypot(*np.gradient(gaussian_filter(Z, 14 / m) / m)) < .012).astype('f4'), 17 / m); n = np.array([.3, .59, .11]); g = C @ n; vann = myk(.45, .75, flatt) * myk(.075, .05, gaussian_filter(g, 20 / m))
            lav = gaussian_filter(g, 110 / m); D_ = np.clip(1 + (g - lav) / (lav + .02) * .95, .45, 1.9)                 # småmønsteret fra fotoet: ur, bekkefar og bar jord
            tone = (C + .02) / (g + .02)[..., None]; tone = np.clip(1 + (gaussian_filter(tone, (2, 2, 0)) - 1) * .58, .6, 1.5)
            h_ = ramme(np.clip(Z / 3400, 0, 1), [(0, '#40603a'), (.36, '#4c6b42'), (.52, '#6d7d52'), (.64, '#928b69'), (.76, '#a0947f'), (.88, '#b3aca5'), (1, '#dfe4ea')]); berg = myk(.5, 1.05, bratt)[..., None]; h_ = h_ * (1 - berg) + ramme(np.clip(Z / 3400, 0, 1), [(0, '#75716a'), (.7, '#918679'), (1, '#aaa6a4')]) * berg
            sno = (myk(2760, 3100, Z + 130 * (D_ - 1) + 60 * (gy < 0)) * (1 - myk(.9, 1.5, bratt)))[..., None]; B = h_ * (.3 + .7 * tone) * D_[..., None]; B = B * (1 - sno) + np.array([.86, .91, .97]) * sno
            I = (.36 * hi ** 1.6 + 1.02 * L ** 1.3 * (.15 + .85 * S_))[..., None]; t = np.clip(I, 0, 1); B = B * I * (np.array([.80, .95, 1.24]) * (1 - t) + np.array([1.07, 1.01, .91]) * t); B = B * (1 - vann[..., None]) + np.array([.018, .12, .22]) * vann[..., None] * (.6 + .5 * S_)[..., None]; ut.append(np.clip(B, 0, 1.4).astype('f4'))
        return ut
    def tegn(az, p, avst, w, h, syn, mal, N_, F_, ss=2):
        cam, R = kamera(az, p, avst, mal); W_, H_ = w * ss, h * ss; f = H_ / 2 / np.tan(np.radians(syn / 2)); U = straaler(*T, cam, R, f, W_, H_, 110.); x, y, t = U[..., 0], U[..., 1], U[..., 2]; tom = np.isnan(t); x = np.nan_to_num(x); y = np.nan_to_num(y); t = np.nan_to_num(t, nan=110.)
        hent = lambda A, r, d: np.stack([map_coordinates(A[..., i], [(r - y) / d - .5, (x + r) / d - .5], order=1, mode='nearest') for i in range(3)], -1); k = np.clip((1 - np.maximum(np.abs(x), np.abs(y)) / rn) / .08, 0, 1)[..., None]; B = hent(N_, rn, dn) * k + hent(F_, rf, df) * (1 - k)
        dis = (1 - np.exp(-np.maximum(t - avst * .9, 0) / float(os.environ.get('DIS', 38))))[..., None]; B = B * (1 - dis) + np.array([.36, .50, .68]) * dis; v = np.clip((np.arange(H_) + .5) / H_ / .22, 0, 1)[:, None, None]; B = np.where(tom[..., None], np.array([.30, .48, .74]) * (1 - v) + np.array([.62, .74, .86]) * v, B); B = ned(B, ss)
        prosj = lambda P: (lambda q: np.stack([.5 + (q @ R[0]) / (q @ R[2]) * f / W_, .5 - (q @ R[1]) / (q @ R[2]) * f / H_], 1))(np.asarray(P) - cam); return B, prosj, cam
    if hva in ('prov', 'bilde'):
        N_, F_ = farger()
    if hva == 'prov':
        for i, a in enumerate(sys.argv[2:]):
            az, p, avst, syn, my_ = [float(q) for q in a.split(',')]; B, prosj, cam = tegn(az, p, avst, 900, 460, syn, (0, my_, z0 - .3), N_, F_, 1); B = (np.clip(B, 0, 1) ** (1 / 2.2) * 255).astype('u1'); im = Image.fromarray(B)
            from PIL import ImageDraw
            d_ = ImageDraw.Draw(im)
            for navn, P in V.items(): s = synlig(*T, cam, P[::3]); q = prosj(P); d_.line([(float(a_) * 900, float(b_) * 460) for a_, b_ in q], fill={'Rhinen': '#f7d354', 'Donau': '#4bd8a4', 'Po': '#f8703f'}[navn], width=2); print(a, navn, 'synlig', round(float(s.mean()), 2), 'slutt', np.round(q[-1], 2))
            im.save(f'{RAA}/skraa-p{i}.png')
    if hva == 'bilde':
        w, h = 1600, 1066; az, p, avst, syn = 0, 40, 9, 48.4; B, prosj, cam = tegn(az, p, avst, w, h, syn, (0, .15, z0 - .3), N_, F_, 2); j, i = np.mgrid[0:h, 0:w]; r = np.hypot((i / w - .5) * 1.05, (j / h - .5)) ; B = B * (1 - .42 * myk(.38, .78, r))[..., None]
        f = f'{UT}/vannskiller-pass.webp'; Image.fromarray((np.clip(B, 0, 1) ** (1 / 2.2) * 255).round().astype('u1')).save(f, quality=int(os.environ.get('Q', 62)), method=6); print(f, os.path.getsize(f) // 1000, 'kB'); ut = {}
        for navn, P in veier(J, T, 14).items():
            s = synlig(*T, cam, P); q = prosj(P) * [w, h]; ok = s & (q[:, 0] > -60) & (q[:, 0] < w + 60) & (q[:, 1] > -60) & (q[:, 1] < h + 60); n = len(ok) if ok.all() else int(np.argmin(ok)); k = dp(q[:n], .6); I = np.flatnonzero(k); ut[navn] = [[round(float(q[i_, 0])), round(float(q[i_, 1])), round(i_ * .03, 2)] for i_ in I]; print(navn, 'synlig til', round(n * .03, 1), 'km', len(I), 'punkter', np.round(q[n - 1]))
        m = prosj(np.array([[0, 0, z0]]))[0] * [w, h]; J['pass'] = {'bilde': [w, h], 'midt': [round(float(v)) for v in m], 'veier': ut}; json.dump(J, open(f'{DATA}/vannskiller-lunghin.json', 'w'), ensure_ascii=False, separators=(',', ':')); print('midt', J['pass']['midt'])
