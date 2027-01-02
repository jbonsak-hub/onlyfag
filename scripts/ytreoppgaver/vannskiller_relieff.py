"""Relieffbildene til vannskille-oppgavene, i kartplanet fra vannskiller_kart.py: farger fra Sentinel-2 cloudless 2016 (EOX, CC BY 4.0), høyder fra Terrain Tiles,
land og innsjøer fra Natural Earth. Landet har gjennomsiktig hav rundt seg, så figuren kan farge land og hav hver for seg.
Kjør: RAA=… python3 -I scripts/ytreoppgaver/vannskiller_relieff.py europa|norge|hav  → bilder/vannskiller-europa.webp, vannskiller-norge.webp, vannskiller-hav.webp"""
import os, sys, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '../kartoppgaver'))
import numpy as np
from scipy.ndimage import gaussian_filter, map_coordinates
from vannskiller_kart import *
from vannskiller_terreng import D, X0, Y1, raster
from relieff import himmel, skygge, lys, fjell, ramme
UT = os.environ.get('UTMAPPE', os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../assets/geography/ytreoppgaver/bilder'))
def foto(z, x, y):
    x %= 2 ** z; f = f'{RAA}/eox/{z}/{x}-{y}.jpg'
    if not os.path.exists(f):
        r = S.get(f'https://tiles.maps.eox.at/wmts/1.0.0/s2cloudless_3857/default/g/{z}/{y}/{x}.jpg', timeout=40)
        if r.status_code != 200: return np.zeros((256, 256, 3), 'f4')
        os.makedirs(os.path.dirname(f), exist_ok=True); open(f + f'.{os.getpid()}', 'wb').write(r.content); os.replace(f + f'.{os.getpid()}', f)
    return np.asarray(Image.open(f).convert('RGB'), 'f4')
def prov(hva, z, lo, la, ok=None, tom=0.):
    """Leser fliser (høyder eller foto) i punktene (lo, la), bilineært. ok = bare der vi trenger dem."""
    mx, my = merkator(lo, la); n = 2 ** z; px, py = mx * n * 256 - .5, my * n * 256 - .5; tx, ty = (px // 256).astype(int), (py // 256).astype(int)
    T = set(zip(tx[ok].tolist(), ty[ok].tolist())) if ok is not None else set(zip(tx.ravel().tolist(), ty.ravel().tolist())); T = {(a + i, b + j) for a, b in T for i in (0, 1) for j in (0, 1) if 0 <= b + j < n}
    a0, a1, b0, b1 = min(t[0] for t in T), max(t[0] for t in T), min(t[1] for t in T), max(t[1] for t in T); k = 3 if hva is foto else 1; M = np.full(((b1 - b0 + 1) * 256, (a1 - a0 + 1) * 256) + ((3,) if k == 3 else ()), tom, 'f4')
    with ThreadPoolExecutor(16) as e:
        for (a, b), F in zip(T, e.map(lambda t: hva(z, *t), T)): M[(b - b0) * 256:(b - b0 + 1) * 256, (a - a0) * 256:(a - a0 + 1) * 256] = F
    K = [py - b0 * 256, px - a0 * 256]; print(f'{hva.__name__} z{z}', len(T), 'fliser', flush=True)
    return np.stack([map_coordinates(M[..., i], K, order=1, mode='nearest') for i in range(3)], -1) if k == 3 else map_coordinates(M, K, order=1, mode='nearest')
def rutenett(x0, x1, y0, y1, d): X, Y = np.meshgrid(np.arange(x0 + d / 2, x1, d), np.arange(y1 - d / 2, y0, -d)); return geo(X, Y)
def ned(A, k): h, w = A.shape[0] // k, A.shape[1] // k; return A[:h * k, :w * k].reshape((h, k, w, k) + A.shape[2:]).mean((1, 3))
def maske(former, x0, y1, d, w, h, over=3): return ned(raster(former, w, h, over, til=lambda x, y: ((x - x0) / d, (y1 - y) / d)).astype('f4'), over)
def lin(a): return (np.clip(a, 0, 255) / 255) ** 2.2
def myk(a, b, x): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def lagre(B, alfa, navn, q=60):
    A = np.clip(B, 0, 1) ** (1 / 2.2) * 255; A = np.dstack([A, np.clip(alfa, 0, 1) * 255]).round().astype('u1') if alfa is not None else A.round().astype('u1')
    f = os.path.join(UT, f'vannskiller-{navn}.webp'); os.makedirs(UT, exist_ok=True); Image.fromarray(A).save(f, quality=q, method=6, alpha_quality=80); print(f, A.shape, os.path.getsize(f) // 1000, 'kB')
def europa(d=2.0, x0=-2600, x1=3500, y0=-2150, y1=2500, zh=7, zf=6, navn='europa'):
    """Høyder, farger, land og innsjøer for et utsnitt i ruter på d km. zh og zf er nivåene på høyde- og fotoflisene."""
    f = f'{RAA}/relieff-{navn}-{d}.npz'; w, h = round((x1 - x0) / d), round((y1 - y0) / d)
    if not os.path.exists(f):
        lo, la = [q[:2 * h, :2 * w] for q in rutenett(x0, x1, y0, y1, d / 2)]; L = maske(ne('ne_10m_land') + ne('ne_10m_minor_islands'), x0, y1, d, w, h); V = maske([s for s in ne('ne_10m_lakes') + ne('ne_10m_lakes_europe')], x0, y1, d, w, h)
        ok = np.repeat(np.repeat(L > 0, 2, 0), 2, 1)[:lo.shape[0], :lo.shape[1]]; Z = ned(prov(flis, zh, lo, la, ok), 2); C = ned(prov(foto, zf, lo, la, ok), 2); np.savez(f, L=L, V=V, Z=Z, C=C)
    R = np.load(f); L, V, Z, C = [R[k].astype('f4') for k in 'LVZC']; Z = np.where(L > 0, np.maximum(Z, -28), 0); return L, V, Z, C, d, x0, y1
def fall(Z, m, a=.42, styrke=1.0):
    """Lys på terreng der slake bakker forsterkes mer enn bratte, så også slettene får form. Z i meter, m = meter pr. piksel. Gir −1–1."""
    gy, gx = np.gradient(Z / m); s = np.hypot(gx, gy) + 1e-6; k = styrke * s ** (a - 1); gx, gy = gx * k, gy * k; return -(gx * -.66 + gy * -.75) * -1
def farg_europa(L, V, Z, C, d, x0, y1, demp=True):
    """Dempede naturfarger og sterk overhøyning. demp = landene utenfor Europa blir mørke."""
    m = d * 1000; P = Z * 9 / m; hi = himmel(P, 12, 40); S1 = fall(Z, m, .5, 4.2); S2 = fall(gaussian_filter(Z, 2.2), m, .5, 3.6); S3 = fall(gaussian_filter(Z, 7), m, .5, 3.2); s = .5 * S1 + .3 * S2 + .2 * S3
    I = 1 + np.where(s > 0, .62 * np.tanh(s * 1.5), .74 * np.tanh(s * 1.5)); I *= .5 + .5 * np.clip(hi, 0, 1) ** 1.6 / .98
    F = gaussian_filter(lin(C), (1, 1, 0)); g = F @ np.array([.3, .59, .11]); F = F / np.maximum(g, .004)[..., None]                       # fargetonen fra fotoet, lysheten jevnes ut
    g = np.interp(g, [0, .02, .06, .15, .35, .8], [.05, .07, .105, .165, .27, .62]); F = 1 + (F - 1) * .8; B = np.clip(F, 0, 3) * g[..., None]
    H = ramme(np.clip(Z / 3000, 0, 1), [(0, '#4f7048'), (.08, '#6d8350'), (.2, '#99905f'), (.42, '#a08a6c'), (.7, '#aaa39c'), (1, '#f2f5f8')]); B = .55 * B + .45 * H * .68
    t = np.clip(I, 0, 1)[..., None]; B = B * I[..., None] * (np.array([.86, .95, 1.18]) * (1 - t) + np.array([1.05, 1.01, .93]) * t)
    vann = np.array([.012, .045, .095]); B = B * (1 - V[..., None]) + vann * V[..., None]
    if not demp: return B
    # Landene rundt (Afrika, Asia, Island) dempes, så blikket blir i Europa
    sp = np.load(f'{RAA}/europa-etiketter.npz')['spill']; h, w = L.shape; yi = ((y1 - (np.arange(h) + .5) * d - Y1) / -D).astype(int); xi = ((x0 + (np.arange(w) + .5) * d - X0) / D).astype(int); M = np.zeros((h, w), 'f4')
    gy, gx = (yi >= 0) & (yi < sp.shape[0]), (xi >= 0) & (xi < sp.shape[1]); M[np.ix_(gy, gx)] = sp[np.ix_(yi[gy], xi[gx])]; l = (L > .3).astype('f4'); M = np.maximum(M, gaussian_filter(M, 14 / d)) * (M > 0) + gaussian_filter(M, 14 / d) * (M == 0); M = np.clip(gaussian_filter(M * l, 12 / d) / np.maximum(gaussian_filter(l, 12 / d), .02), 0, 1)[..., None]
    g = (B @ np.array([.3, .59, .11]))[..., None]; return B * M + (.3 * B + .7 * g * np.array([.8, .98, 1.3])) * .34 * (1 - M)
def norge(d=.55, x0=-660, x1=159.5, y0=540, y1=1640):
    """Sør-Norge og Vest-Sverige, finere enn Europa. Kysten kommer fra høydedataene, så fjordene blir med."""
    L, V, Z, C, *R = europa(d, x0, x1, y0, y1, 8, 8, 'norge'); f = f'{RAA}/relieff-norge-kyst-{d}.npy'
    if not os.path.exists(f): h, w = L.shape; lo, la = [q[:3 * h, :3 * w] for q in rutenett(x0, x1, y0, y1, d / 3)]; ok = np.repeat(np.repeat(gaussian_filter((L > 0).astype('f4'), 5) > .01, 3, 0), 3, 1)[:lo.shape[0], :lo.shape[1]]; np.save(f, ned((prov(flis, 9, lo, la, ok, -50.) > .6).astype('f4'), 3))
    K = np.load(f); h, w = L.shape; return np.maximum(K[:h, :w], (L > .98) * (gaussian_filter(L, 3) > .97)), V, Z, C, *R
def havbunn(d=8, x0=-4200, x1=4200, y0=-2900, y1=3300):
    """Dypet i havet, mørkere jo dypere. Ligger under landet, så det dekker også kysten."""
    lo, la = rutenett(x0, x1, y0, y1, d); Z = prov(flis, 4, lo, la); Z = np.minimum(gaussian_filter(Z, .7), 0); w = (Z < -3).astype('f4'); G = gaussian_filter(Z * w, 5) / np.maximum(gaussian_filter(w, 5), 1e-3); Z = np.where(Z < -3, Z, G)
    gy, gx = np.gradient(gaussian_filter(Z, .8)); lys_ = 1 + np.clip((gx + gy) / 900, -.22, .22); B = ramme(np.clip(-Z / 4500, 0, 1) ** .5, [(0, '#224f6d'), (.14, '#1c4563'), (.3, '#163853'), (.55, '#102a44'), (1, '#0a1e34')]) * lys_[..., None]; lagre(B, None, 'hav', int(os.environ.get('Q', 90)))
if __name__ == '__main__':
    t = time.time(); hva = sys.argv[1] if len(sys.argv) > 1 else 'europa'
    if hva == 'europa': D_ = europa(); B = farg_europa(*D_); lagre(B, D_[0], 'europa', int(os.environ.get('Q', 58)))
    if hva == 'norge': D_ = norge(); B = farg_europa(*D_, demp=False); lagre(B, D_[0], 'norge', int(os.environ.get('Q', 52)))
    if hva == 'hav': havbunn()
    print(round(time.time() - t), 's')
