"""Djupvatnet og Geirangerfjorden sett på skrå ovenfra, og veien vannet tar ut av sjøen. Veien og vannskillet regnes ut i ruter på 30 m og gjøres om til punkter i bildet.
Kjør etter vannskiller_norge.py:  vannskiller_norge_skraa.py [prov az,pitch,avstand,synsvinkel,x,y …]
→ bilder/vannskiller-djupvatnet.webp og data/vannskiller-djupvatnet.json"""
import json, os, sys, time
os.environ['OMR'] = 'norge'; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np
from PIL import ImageDraw
from scipy import ndimage
from scipy.ndimage import binary_opening, gaussian_filter, label, map_coordinates
from vannskiller_kart import *
from vannskiller_relieff import *
from vannskiller_skraa import hoy2, kamera, straaler
from vannskiller_naer import fint
from vannskiller_felt import utlop_for
from vannskiller_data import buer, dp, glatt, UT as DATA
from vannskiller_terreng import X0, Y1, D, W
from vannskiller_norge_data import hav_norge
# midt: punktet midt i utsnittet. kam: retning, helning, avstand, synsvinkel og punktet kameraet ser mot. rn, dn: halvsiden og ruta i det nære feltet (km). vann: halvsiden i feltet der vannveiene regnes ut. sno: høyden der snøen begynner.
S = dict(midt=(7.268, 62.036), rn=14, dn=.0125, zn=13, vann=17, over=1.25, sno=(1330, 1760), kam=(334, 43, 17, 45, -1.5, 2.3), stor=(1760, 1000))
MERK = {'Djupvatnet': (7.301, 62.027), 'Geirangerfjorden': (7.166, 62.109), 'Dalsnibba': (7.271, 62.048)}
def hoyder(mx, my):
    f = f'{RAA}/norge-djupvatnet-hoyder.npz'; rn, dn, rf, df = S['rn'], S['dn'], 80, .07
    if not os.path.exists(f): A = [prov(flis, z, *rutenett(mx - r, mx + r, my - r, my + r, d)) for r, d, z in ((rn, dn, S['zn']), (rf, df, 10))]; np.savez(f, N=gaussian_filter(A[0], 1.1), F=A[1])
    Q = np.load(f); return Q['N'].astype('f4'), rn, dn, Q['F'].astype('f4'), rf, df
def sjoer(Z, m, areal=.04):
    """Innsjøer og fjorder: helt flatt over et areal (km²). Gir en myk maske."""
    gy, gx = np.gradient(Z / m); w = np.hypot(gx, gy) < .0035; w = binary_opening(w, iterations=2); L, n = label(w); s = np.bincount(L.ravel()); s[0] = 0; w = (s * (m / 1000) ** 2 > areal)[L]; return np.clip(gaussian_filter(w.astype('f4'), 1.2) * 1.5, 0, 1)
def stoy(h, w, rute, nr, lag=4):
    """Jevn støy med flere størrelser, omtrent −1–1. rute: den største flekken i piksler."""
    r = np.random.default_rng(nr); S_ = np.zeros((h, w), 'f4'); a, sum_ = 1., 0.
    for _ in range(lag):
        n, k = int(h / rute) + 4, int(w / rute) + 4; A = r.standard_normal((n, k)).astype('f4'); y, x = np.mgrid[0:h, 0:w]; S_ += a * map_coordinates(A, [y / rute + 1.3, x / rute + 1.3], order=3, mode='nearest'); sum_ += a * a; a *= .62; rute = max(2., rute / 2.1)
    return S_ / np.sqrt(sum_) / 1.1
def farger(T):
    """Lineære farger for det nære og det fjerne feltet, regnet ut fra høyde, helning og former: skog i dalene, stein på fjellet og snø i søkkene på toppene."""
    N, rn, dn, F, rf, df = T; ut = []; lo, hi_ = S['sno']
    for nr, (Z, m, o) in enumerate(((N, dn * 1000, 1.0), (F, df * 1000, 1.15))):
        h, w = Z.shape; P = Z * S['over'] * o / m; gy, gx = np.gradient(P); bratt = np.hypot(gx, gy); G_ = P + .9 * (P - gaussian_filter(P, 75 / m))      # småformene løftes litt i lyset
        hi = himmel(P, 16, int(max(40, 900 / m))); sol = float(os.environ.get('SOL', 300)); L = .74 * lys(G_, sol, 36) + .26 * lys(gaussian_filter(P, 160 / m), sol, 36); S_ = skygge(P, sol, 30, int(3200 / m)); vann = sjoer(Z, m, .04 if m < 30 else .5)
        s1, s2, s3 = stoy(h, w, 900 / m, 3 + nr), stoy(h, w, 260 / m, 13 + nr), stoy(h, w, max(3, 70 / m), 23 + nr, 3); q = Z + 130 * s1 + 60 * s2
        B = ramme(np.clip(q / 2000, 0, 1), [(0, '#3d6534'), (.14, '#41663a'), (.3, '#51703f'), (.44, '#6c7849'), (.55, '#817e5c'), (.68, '#8b8473'), (.82, '#918c86'), (1, '#a3a1a1')]); B = B * (1 + .13 * s2 + .10 * s3)[..., None]
        # Bare fjellsider: der det er bratt, og oftere jo høyere
        berg = myk(.62, 1.15, bratt + .12 * s3 + .00012 * (Z - 700))[..., None]; B = B * (1 - berg) + ramme(np.clip(Z / 2000, 0, 1), [(0, '#5d6258'), (.5, '#76716b'), (1, '#8d8a89')]) * (1 + .14 * s3 + .08 * s2)[..., None] * berg
        # Snøen ligger i søkk og i skyggen, og blåser bort fra rygger og stup
        sokk = (gaussian_filter(Z, 260 / m) - gaussian_filter(Z, 24 / m)) / 22; kald = (gy * .8 + gx * -.3) * .5; v = (Z - (lo + hi_) / 2) / (hi_ - lo) * 2 + 1.1 * np.clip(sokk, -2, 2) + .55 * np.clip(kald, -1, 1) + .42 * s2 + .26 * s3 - 1.5 * myk(.7, 1.3, bratt)
        sno = (myk(-.1, .42, v) * myk(lo - 320, lo - 120, Z + 50 * s1))[..., None]; B = B * (1 - sno) + np.array([.80, .865, .94]) * (1 + .03 * s3)[..., None] * sno
        I = (.38 * hi ** 1.7 + 1.16 * L ** 1.45 * (.14 + .86 * S_))[..., None]; t = np.clip(I, 0, 1); B = B * I * (np.array([.80, .95, 1.24]) * (1 - t) + np.array([1.07, 1.01, .91]) * t); ut += [np.clip(B, 0, 1.4).astype('f4'), vann.astype('f4'), (.6 + .4 * S_ * myk(.2, .9, hi)).astype('f4')]
    return ut
def bilde(T, FA, kam, w, h, ss):
    """Tegner bildet. Gir også treffpunktene og funksjonen som gjør punkter i terrenget (x, y, z i km) om til piksler."""
    N, rn, dn, F, rf, df = T; o = S['over'] / 1000; G_ = (N * o, rn, dn, F * o, rf, df); az, p, avst, syn, tx, ty = kam; z0 = hoy2(*G_, tx, ty); cam, R = kamera(az, p, avst, (tx, ty, z0)); W_, H_ = w * ss, h * ss; f = H_ / 2 / np.tan(np.radians(syn / 2)); U = straaler(*G_, cam, R, f, W_, H_, 120.)
    x, y, t = U[..., 0], U[..., 1], U[..., 2]; tom = np.isnan(t); x = np.nan_to_num(x); y = np.nan_to_num(y); t = np.nan_to_num(t, nan=120.); hent = lambda A, r, d: np.stack([map_coordinates(A[..., i], [(r - y) / d - .5, (x + r) / d - .5], order=1, mode='nearest') for i in range(3)], -1); k = np.clip((1 - np.maximum(np.abs(x), np.abs(y)) / rn) / .08, 0, 1)[..., None]; B = hent(FA[0], rn, dn) * k + hent(FA[3], rf, df) * (1 - k); en = lambda A, r, d: map_coordinates(A, [(r - y) / d - .5, (x + r) / d - .5], order=1, mode='nearest')
    va, sk = [en(FA[i], rn, dn) * k[..., 0] + en(FA[i + 3], rf, df) * (1 - k[..., 0]) for i in (1, 2)]; ned_ = np.clip((cam[2] - o * np.where(k[..., 0] > .5, en(N, rn, dn), en(F, rf, df))) / np.maximum(t, .1), 0, 1); fr = (.03 + .97 * (1 - ned_) ** 4.2)[..., None]; fjord = (en(F, rf, df) < 3)[..., None]
    blaa = np.where(fjord, np.array([.010, .092, .165]), np.array([.014, .125, .215])) * sk[..., None]; B = B * (1 - va[..., None]) + (blaa * (1 - fr) + np.array([.42, .58, .76]) * fr) * va[..., None]
    dis = (1 - np.exp(-np.maximum(t - avst * .9, 0) / float(os.environ.get('DIS', 55))))[..., None]; B = B * (1 - dis) + np.array([.36, .50, .68]) * dis; v = np.clip((np.arange(H_) + .5) / H_ / .22, 0, 1)[:, None, None]; B = np.where(tom[..., None], np.array([.30, .48, .74]) * (1 - v) + np.array([.62, .74, .86]) * v, B)
    prosj = lambda P: (lambda q: np.stack([(.5 + (q @ R[0]) / (q @ R[2]) * f / W_) * w, (.5 - (q @ R[1]) / (q @ R[2]) * f / H_) * h], 1))(np.asarray(P) - cam); return ned(B, ss), prosj, cam, G_, U
def synlig(G_, cam, P):
    """Hvilke av punktene P som ikke er skjult bak terreng."""
    t = np.linspace(.3, .992, 420); ut = []
    for p in P: Q = cam + (p - cam) * t[:, None]; ut.append(not any(q[2] < hoy2(*G_, q[0], q[1]) - .006 for q in Q))
    return np.array(ut)
def flyt(mx, my):
    """Veien ut av Djupvatnet og vannskillet, i km fra midten: regnet ut fra høydene i ruter på 30 m. Rutene ved kanten får havet fra det grove kartet over Norge."""
    d, r = .03, S['vann']; Z, n_, x0, y1 = fint(*S['midt'], r, r, r, r, d, 12); h, w = Z.shape; G_ = np.load(f'{RAA}/norge-felt.npz')['U']; U = utlop_for(n_).reshape(h, w); u = np.unique(U); X, Y = x0 + (u % w + .5) * d, y1 - (u // w + .5) * d; q = G_[((Y1 - Y) / D).astype(int) * W + ((X - X0) / D).astype(int)]; k = hav_norge(*geo(X0 + (q % W + .5) * D, Y1 - (q // W + .5) * D)); M = (np.array([v == 9 for v in k])[np.searchsorted(u, U)]).astype('u1')
    L, n = label(M == 0); M[(np.bincount(L.ravel()) < 300)[L] & (M == 0)] = 1; L, n = label(M); M[(np.bincount(L.ravel()) < 300)[L] & (M == 1)] = 0; linjer = sorted([glatt(P, 4) for P, v, hh in buer(np.pad(M + 1, 1)) if v and hh], key=len)[::-1]; linjer = [np.stack([x0 + (P[:, 0] - 1) * d - mx, y1 - (P[:, 1] - 1) * d - my], 1) for P in linjer if len(P) > 400]
    px, py = plan(*MERK['Djupvatnet']); i = int((y1 - py) / d) * w + int((px - x0) / d); P = [i]
    while n_[i] >= 0: i = n_[i]; P.append(int(i))
    P = np.array(P); z = Z.ravel()[P]; ut = int(np.argmax(z < z[0] - 2)); V = np.stack([x0 + (P % w + .5) * d, y1 - (P // w + .5) * d], 1); print('sjøen', round(float(z[0])), 'moh., utløp etter', ut, 'ruter, slutt', [round(float(v), 2) for v in geo(*V[-1])], 'moh.', round(float(z[-1]))); u_ = np.linspace(0, 1, 40)[:, None]; V = np.concatenate([V[0] + (V[ut] - V[0]) * u_, V[ut + 1:]]); return glatt(V, 5) - [mx, my], linjer
if __name__ == '__main__':
    mx, my = [float(q) for q in plan(*S['midt'])]; t0 = time.time(); T = hoyder(mx, my); fa = f'{RAA}/norge-djupvatnet-farger.npz'                     # LAGRET=1: bruk fargene fra forrige kjøring mens synsretningen prøves ut
    if os.environ.get('LAGRET') and os.path.exists(fa): Q = np.load(fa); FA = [Q[k].astype('f4') for k in Q.files]
    else: FA = farger(T); np.savez(fa, *[a.astype('f2') for a in FA])
    print('farger', round(time.time() - t0, 1), flush=True); V, L = flyt(mx, my); print('veien', len(V), 'skillet', [len(l) for l in L], flush=True)
    for i, a in enumerate(sys.argv[2:] if sys.argv[1:2] == ['prov'] else [None]):
        w, h = (900, 511) if a else S['stor']; B, prosj, cam, G_, U = bilde(T, FA, [float(q) for q in a.split(',')] if a else S['kam'], w, h, 1 if a else 2); z = lambda P, o=.012: np.column_stack([P, [hoy2(*G_, *q) + o for q in P]]); s_ = np.r_[0, np.cumsum(np.hypot(*np.diff(V, axis=0).T))]; q_ = np.linspace(0, 16, 534); P = z(np.stack([np.interp(q_, s_, V[:, k]) for k in (0, 1)], 1)); ok = synlig(G_, cam, P); Q = prosj(P); inne = (Q[:, 0] > -40) & (Q[:, 0] < w + 40) & (Q[:, 1] > -40) & (Q[:, 1] < h + 40); n = len(Q) if inne.all() else int(np.argmin(inne)); print(a or S['kam'], 'veien synes', round(float(ok[:n].mean()), 2), 'og går ut av bildet etter', round(float(q_[n - 1]), 1), 'km', np.round(Q[n - 1]))
        deler = []                                                                                # vannskillet, delt der det er skjult bak fjell
        for l in L:
            R = z(l[::6], .02); g = synlig(G_, cam, R); K = prosj(R); g &= (K[:, 0] > -60) & (K[:, 0] < w + 60) & (K[:, 1] > -60) & (K[:, 1] < h + 60); g = ndimage.binary_closing(np.pad(g, 3), iterations=2)[3:-3]; d_ = np.flatnonzero(np.diff(np.r_[0, g.astype(int), 0]))
            for a_, b_ in zip(d_[::2], d_[1::2]):
                if b_ - a_ > 6: q = K[a_:b_]; deler.append(np.round(q[dp(q, .7)]).astype(int).tolist())
        merk = {n_: np.round(prosj(z(np.array([plan(*p_)]) - [mx, my]))[0]).astype(int).tolist() for n_, p_ in MERK.items()}; print(merk, 'skillet i', len(deler), 'deler', round(time.time() - t0, 1), flush=True); j, i_ = np.mgrid[0:h, 0:w]; B = B * (1 - .38 * myk(.42, .82, np.hypot((i_ / w - .5) * 1.05, j / h - .5)))[..., None]; im = Image.fromarray((np.clip(B, 0, 1) ** (1 / 2.2) * 255).round().astype('u1'))
        if a:
            d_ = ImageDraw.Draw(im); d_.line([tuple(map(float, q)) for q in Q[:n]], fill='#ff8a3c', width=2); [d_.line([tuple(q) for q in l], fill='#fff3c0', width=2) for l in deler]; [d_.text(q, n_, fill='#fff') for n_, q in merk.items()]; im.save(os.path.join(os.environ.get('PROVE', RAA), f'djup-{i}.png')); continue
        f = f'{UT}/vannskiller-djupvatnet.webp'; im.save(f, quality=int(os.environ.get('Q', 60)), method=6); print(f, os.path.getsize(f) // 1000, 'kB'); k = np.flatnonzero(dp(Q[:n], .6)); json.dump({'bilde': [w, h], 'midt': merk['Djupvatnet'], 'navn': merk, 'vei': [[round(float(Q[i_, 0])), round(float(Q[i_, 1])), round(float(q_[i_]), 2)] for i_ in k], 'skille': deler}, open(f'{DATA}/vannskiller-djupvatnet.json', 'w'), ensure_ascii=False, separators=(',', ':'))
