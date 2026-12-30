"""Pakker dataene til havstrømsiden: python bygg.py RAA KLIMALAGER WORLD_ATLAS. Skriver assets/geography/havstrom/data/.
Hver .bin er gzip av byte, delta-kodet langs radene. meta.json beskriver form, navn og skala."""
import gzip, json, os, sys, warnings, numpy as np
from scipy.ndimage import distance_transform_edt, gaussian_filter
warnings.simplefilter('ignore'); RAA, LAG, ATLAS = sys.argv[1:4]; BARE = sys.argv[4:]
UT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../assets/geography/havstrom/data'); os.makedirs(UT, exist_ok=True); MF = f'{UT}/meta.json'; META = json.load(open(MF)) if os.path.exists(MF) else {}
def fyll(a, n):
    d, i = distance_transform_edt(np.isnan(a), return_indices=True); c = a[tuple(i)].copy(); c[d > n] = np.nan; return c
def rundt(a, n): p = np.concatenate([a[:, -40:], a, a[:, :40]], 1); return fyll(p, n)[:, 40:-40]
def kode(a, lav, hoy): q = np.clip(np.rint((a - lav) / (hoy - lav) * 254) + 1, 1, 255); return np.where(np.isnan(a), 0, q).astype('u1')
def fart(a, m=2.): return np.where(np.isnan(a), 0, np.clip(np.rint(128 + 127 * np.sign(a) * np.sqrt(np.abs(a) / m)), 1, 255)).astype('u1')   # u = tegn · ((q−128)/127)² · m
def skriv(navn, lag, **meta):
    x = np.stack([np.asarray(l, 'u1') for l in lag]); h, w = x.shape[-2:]; b = np.diff(x, axis=-1, prepend=np.uint8(0)).astype('u1').tobytes(); d = gzip.compress(b, 9, mtime=0); open(f'{UT}/{navn}.bin', 'wb').write(d); META[navn] = dict(w=w, h=h, n=len(x), **meta); print(navn, x.shape, len(d) // 1024, 'kB')
def grov(a, k): a = a[..., :a.shape[-2] // k * k, :a.shape[-1] // k * k]; return np.nanmean(a.reshape(*a.shape[:-2], a.shape[-2] // k, k, a.shape[-1] // k, k), (-3, -1))
def oisst(f, k): z = np.load(f'{RAA}/{f}.npz'); s = z[k][::-1]; return np.roll(s, 720, 1)   # nord øverst, fra 180° V
def rute(a): return a[24:672]   # 84° N – 78° S på 0,25°
G = dict(vest=-180, nord=84)
def strom():
    U = np.load(f'{RAA}/strom025.npy'); skriv('strom', [fart(rundt(U[0], 1.5)), fart(rundt(U[1], 1.5))], steg=.25, fart=2, **G)
def temp():
    K = [oisst(f'sst-klima-{m:02d}', 'sst') for m in range(1, 13)]; A = rute(np.mean(K, 0)); B = np.nanmean(A, 1, keepdims=True); d = grov(A - B, 2); d = np.where(np.isnan(d), np.nan, gaussian_filter(np.where(np.isnan(d), 0, d), .8) / np.maximum(gaussian_filter((~np.isnan(d)).astype(float), .8), .2))
    skriv('temp', [kode(rundt(grov(A, 2), 5), -2, 31), kode(rundt(d, 5), -10, 10)], steg=.5, skala=[[-2, 31], [-10, 10]], **G)
    I = rute(np.mean([oisst(f'sst-klima-{m:02d}', 'is_') for m in (2, 3)], 0)); skriv('vinter', [kode(rundt(grov(rute(np.mean(K[1:3], 0)), 2), 5), -2, 31), kode(rundt(np.where(np.isnan(grov(rute(K[1]), 2)), np.nan, grov(I, 2)), 4), 0, 1)], steg=.5, skala=[[-2, 31], [0, 1]], **G)
def vind():
    u, v = (np.load(f'{LAG}/maaned-10m_{c}_component_of_wind.npy').mean(0)[24:672, :] for c in 'uv'); skriv('vind', [fart(gaussian_filter(grov(x, 4), .6), 16) for x in (u, v)], steg=1, fart=16, **G)
def plankton(): z = np.load(f'{RAA}/klorofyll.npz')['r']; skriv('plankton', [kode(rundt(z, 5), 0, 1)], steg=.5, skala=[[0, 1]], palett=['#%02x%02x%02x' % tuple(int(c) for c in p) for p in np.load(f'{RAA}/klorofyll.npz')['pal'][::12]], **G)
MND = [f'1997-{m:02d}' for m in range(1, 13)] + [f'1998-{m:02d}' for m in range(1, 13)]; NY = [f'2026-{m:02d}' for m in range(1, 13)]
def nino():
    J, I = slice(240, 480), slice(1200, 1200 + 680)   # 30° N – 30° S, 120° Ø – 290° Ø på 0,25°
    klima = {m: oisst(f'sst-klima-{m:02d}', 'sst') for m in range(1, 13)}; kutt = lambda a: np.concatenate([a, a], 1)[J, I]; S, D = [], []
    for k in MND + NY: s = oisst(f'sst-{k}', 'sst'); D.append(kode(fyll(grov(kutt(s - klima[int(k[-2:])]), 4), 3), -6, 6)); S.append(kode(fyll(grov(kutt(s), 4), 3), 14, 33))
    skriv('nino-temp', D + S, steg=1, vest=120, nord=30, tid=MND + NY, skala=[[-6, 6], [14, 33]])
    A = np.load(f'{RAA}/akser.npz'); la, lo = A['lat'], A['lon'][::3]; la = la[(la > -31) & (la < 31)]; L = []
    for k in MND:
        z = np.load(f'{RAA}/nino-{k}.npz')
        for c in 'uv':
            a = z[c]; r = np.full((60, 170), np.nan)
            jj, ii = np.floor(30 - la).astype(int), np.floor((lo % 360) - 120).astype(int); ok = (jj >= 0) & (jj < 60); ko = (ii >= 0) & (ii < 170); b = a[ok][:, ko]; g = np.isfinite(b); T, N = np.zeros((60, 170)), np.zeros((60, 170)); JJ, II = np.meshgrid(jj[ok], ii[ko], indexing='ij'); np.add.at(T, (JJ, II), np.where(g, b, 0)); np.add.at(N, (JJ, II), g); r = np.where(N > 0, T / np.maximum(N, 1), np.nan); L.append(fart(fyll(r, 1.5)))
    skriv('nino-strom', L, steg=1, vest=120, nord=30, tid=MND, fart=2)
    V = []
    for k in MND + NY:
        z = np.load(f'{RAA}/vind-{k}.npz')
        for c in 'uv': V.append(fart(gaussian_filter(np.concatenate([np.load(f'{RAA}/vind-{k}.npz')[c]] * 2, 1), .7)[60:120, 300:470], 16))   # 1°, fra 90° N og 180° V
    skriv('nino-vind', V, steg=1, vest=120, nord=30, tid=MND + NY, fart=16)
def ekvator():
    A = np.load(f'{RAA}/akser.npz'); lo, dy = A['lon'] % 360, A['dyp']; dy = dy[dy <= 400]; Z = np.arange(0, 301, 10); X = np.arange(130, 281, 1.); o = np.argsort(lo); L = []
    for k in MND:
        t = np.load(f'{RAA}/nino-{k}.npz')['t'][:, o]; r = np.stack([np.interp(Z, dy[np.isfinite(t[:, i])], t[np.isfinite(t[:, i]), i], right=np.nan) if np.isfinite(t[:, i]).sum() > 2 else np.full(len(Z), np.nan) for i in range(t.shape[1])], 1)
        q = np.stack([np.nanmean(r[:, abs(lo[o] - x) < .6], 1) for x in X], 1); L.append(kode(fyll(q, 3), 8, 32))
    skriv('ekvator', L, vest=130, dx=1, dz=10, tid=MND, skala=[[8, 32]])
def golf():
    z = np.load(f'{RAA}/golf-2009.npz'); la, lo = z['lat'], z['lon']; Y = np.arange(49.9, 23.05, -.08); X = np.arange(-82.96, -38.05, .08); jj = [np.argmin(abs(la - y)) for y in Y]; ii = [np.argmin(abs(lo - x)) for x in X]; k = lambda n: z[n][np.ix_(jj, ii)]
    skriv('golf', [fart(fyll(k('u'), 1.5), 3), fart(fyll(k('v'), 1.5), 3), kode(fyll(k('t'), 4), -2, 31)], steg=.08, vest=-83, nord=49.94, fart=3, skala=[[-2, 31]], dato='2009-05-10')
def atlanter():
    z = np.load(f'{RAA}/atlanter-snitt.npz'); t, dy = z['t'], z['dyp']; Z = np.concatenate([np.arange(0, 1000, 50), np.arange(1000, 5001, 100)]); r = np.stack([np.interp(Z, dy[np.isfinite(t[:, i])], t[np.isfinite(t[:, i]), i], right=np.nan) if np.isfinite(t[:, i]).sum() > 1 else np.full(len(Z), np.nan) for i in range(t.shape[1])], 1)
    r = fyll(gaussian_filter(fyll(r, 99), (0, 1.2)), 99); B = gaussian_filter(np.load(f'{RAA}/atlanter-dybde.npy'), 1.1)
    skriv('atlanter', [kode(r, -2, 30)], sor=-76, dlat=.5, dyp=[int(d) for d in Z], bunn=[int(b) for b in B], skala=[[-2, 30]])
def regn():
    k = np.load(f'{LAG}/maaned-total_precipitation_24hr.npy'); a = np.load(f'{RAA}/regn-1997.npy') - (k[11] * 31 + k[0] * 31 + k[1] * 28) / 90 * 1000; print('regn', a.min(), a.max()); r = gaussian_filter(grov(a[24:672], 4), .8); r = np.sign(r) * np.sqrt(np.abs(r) / 8)   # rotskala, så tørre og våte land også synes
    skriv('regn', [kode(r, -1, 1)], steg=1, skala=[[-1, 1]], **G)
    for n, la, lo in [('Peru', -6, -80.5), ('Lima', -12, -77), ('Borneo', 0, 114), ('Kenya', 0, 38), ('Somalia', 2, 44), ('California', 36, -121), ('Sør-Afrika', -26, 28), ('Zimbabwe', -19, 30), ('Galápagos', -.5, -90.5), ('Norge', 61, 9), ('Australia Ø', -20, 146)]: v = r[int(84 - la), int(lo + 180)]; print(n, round(float(np.sign(v) * v * v * 8), 1), 'mm/døgn')
def linjer():
    T = np.load(f'{LAG}/maaned-2m_temperature.npy') - 273.15; r = 120; J = {}
    J['seksti'] = dict(jan=[round(float(x), 1) for x in T[0, r - 1:r + 2].mean(0)[::4]], juli=[round(float(x), 1) for x in T[6, r - 1:r + 2].mean(0)[::4]])
    def boye(i, a=0, b=None, steg=2):
        z = np.load(f'{RAA}/boye-{i}.npz'); n = len(z['lon']); s = z['sst']; ok = np.isfinite(s); s = np.interp(np.arange(n), np.where(ok)[0], s[ok]); f = np.hypot(z['ve'], z['vn']) * 3.6; q = np.arange(a * 24, (b or n // 24) * 24, 24 * steg); return [[round(float(z['lon'][k]), 2), round(float(z['lat'][k]), 2), round(float(np.nanmean(s[k:k + 24])), 1), round(float(np.nanmean(f[k:k + 24])), 1)] for k in q if k < n]
    a, b = np.load(f'{RAA}/boye-2430.npz'), np.load(f'{RAA}/boye-505.npz'); d = np.hypot((a['lon'] - b['lon'][0]) * .74, a['lat'] - b['lat'][0]); k = int(np.argmin(d)); print('stafett: døgn', k / 24, 'avstand grader', d[k], a['lon'][k], a['lat'][k], b['lon'][0], b['lat'][0], len(b['lon']) / 24, b['lon'][-1], b['lat'][-1])
    J['boye1'] = boye(2430, 0, round(k / 24) + 1, 1); J['boye2'] = boye(505, 0, None, 1); J['boye3'] = boye(2671, 0, None, 2); J['amoc'] = json.load(open(f'{RAA}/amoc.json')); json.dump(J, open(f'{UT}/linjer.json', 'w'), separators=(',', ':')); print('linjer', os.path.getsize(f'{UT}/linjer.json') // 1024, 'kB')
def kyst():
    T = json.load(open(f'{ATLAS}/land-50m.json')); s, t = T['transform']['scale'], T['transform']['translate']; B = []
    for a in T['arcs']: B.append(np.cumsum(np.array(a), 0) * s + t)
    R = []
    for g in T['objects']['land']['geometries']:
        for p in (g['arcs'] if g['type'] == 'MultiPolygon' else [g['arcs']]):
            for r in p:
                L = np.concatenate([(B[i] if i >= 0 else B[~i][::-1])[1 if n else 0:] for n, i in enumerate(r)]); L[:, 0] = np.unwrap(L[:, 0], period=360)   # ringer over datolinjen henger sammen
                if abs(L[-1, 0] - L[0, 0]) > 300: L = np.concatenate([L, [[L[-1, 0], -90], [L[0, 0], -90], L[0]]])   # Antarktis rundt polen
                L[:, 0] -= 360 * np.round(L[:, 0].mean() / 360); q = np.rint(L * 90).astype('i4'); q = q[np.r_[True, np.any(np.diff(q, axis=0) != 0, 1)]]; x, y = L.T; A = abs(np.sum(x[:-1] * y[1:] - x[1:] * y[:-1])) / 2 * np.cos(np.radians(y.mean()))
                if len(q) > 3 and A > .004: R.append(q)
    n = [len(r) for r in R]; D = np.concatenate([np.diff(r, axis=0, prepend=np.zeros((1, 2), 'i4')) for r in R]); print('største steg', abs(D).max()); assert abs(D).max() < 32768; b = np.array([len(R)], '<u4').tobytes() + np.array(n, '<u4').tobytes() + D[:, 0].astype('<i2').tobytes() + D[:, 1].astype('<i2').tobytes(); d = gzip.compress(b, 9, mtime=0); open(f'{UT}/kyst.bin', 'wb').write(d); print('kyst', len(R), sum(n), len(d) // 1024, 'kB')
for f in (strom, temp, vind, plankton, nino, ekvator, golf, atlanter, regn, linjer, kyst):
    if not BARE or f.__name__ in BARE: f()
json.dump(META, open(MF, 'w'), separators=(',', ':'))
