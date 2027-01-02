"""Hvor regnet renner i Europa: D8-retninger på fylt terreng (1 km), hav for hver rute, og kontroll mot kjente feltstørrelser.
Elvene fra Natural Earth er skåret ned i terrenget først, så vannet følger de virkelige løpene over flate sletter.
Kjør etter vannskiller_terreng.py: RAA=… python3 scripts/ytreoppgaver/vannskiller_felt.py  → RAA/europa-felt.npz"""
import heapq, os, sys, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np, numba as nb
from scipy.ndimage import label, maximum_filter, minimum_filter
from vannskiller_kart import *
from vannskiller_terreng import X0, Y1, D, W, H, raster, rute
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '../fagsamtale'))
from nedb import areal
# Kanaler og linjer som går på tvers av et vannskille.
IKKE = {'White Sea Canal', 'Volga-Don Canal', 'Moscow Canal', 'Caledonian Canal', 'Ferenc Csatorna', 'Kovzha River', 'Oich'}
# Korte vegger: kanalen mellom Pinega og Kuloj, munningene til Lielupe og Daugava, og Kalaus, som er demmet så vannet går vestover til Don
SPERR = [[(43.20, 64.585), (43.42, 64.56)], [(23.95, 56.955), (24.0, 57.03)], [(44.25, 45.25), (44.25, 45.95)]]
# Lagan og Nissan mangler i Natural Earth. Uten dem lekker vannet over de flate myrene ved Markaryd til Helgeån og Østersjøen. Punktene er steder elvene går gjennom.
EKSTRA = {'Lagan': [(14.1, 57.45), (14.04, 57.18), (14.02, 57.04), (13.94, 56.83), (13.72, 56.55), (13.6, 56.5), (13.32, 56.52), (13.04, 56.51), (12.93, 56.55)],
 'Nissan': [(13.63, 57.42), (13.53, 57.3), (13.59, 57.16), (13.4, 57.1), (13.24, 57), (13.15, 56.95), (12.97, 56.8), (12.86, 56.68), (12.84, 56.65)]}
@nb.njit(cache=True)
def fyll(H, hav):
    """Priority-flood som i kartoppgaver/vannveier.py, men gir også fylt høyde. Hav er utløp."""
    h, w = H.shape; ned = np.full(h * w, -1, np.int32); F = H.copy(); sett = np.zeros(h * w, np.uint8); q = [(np.float32(0), 0, 0)]; q.pop(); n = 0
    for y in range(h):
        for x in range(w):
            i = y * w + x
            if hav[y, x]:
                sett[i] = 1
                for dy in (-1, 0, 1):   # bare havruter ved kysten trengs i køen
                    for dx in (-1, 0, 1):
                        Y = y + dy; X = x + dx
                        if 0 <= X < w and 0 <= Y < h and not hav[Y, X]: break
                    else: continue
                    heapq.heappush(q, (np.float32(-1e4), n, i)); n += 1; break
            elif x == 0 or y == 0 or x == w - 1 or y == h - 1: heapq.heappush(q, (H[y, x], n, i)); sett[i] = 1; n += 1
    while q:
        z, _, i = heapq.heappop(q); y = i // w; x = i % w
        for k in range(8):
            dx = (1, 0, -1, 0, 1, -1, -1, 1)[k]; dy = (0, 1, 0, -1, 1, 1, -1, -1)[k]; Y = y + dy; X = x + dx
            if 0 <= X < w and 0 <= Y < h:
                j = Y * w + X
                if not sett[j]:
                    v = max(z, H[Y, X]); sett[j] = 1; ned[j] = i; F[Y, X] = v; n += 1; heapq.heappush(q, (v, n, j))
    return ned, F
@nb.njit(cache=True)
def utlop_for(ned):
    """Siste rute på veien ned, for hver rute."""
    n = ned.size; U = np.full(n, -1, np.int32); st = np.empty(n, np.int32)
    for i in range(n):
        if U[i] >= 0: continue
        j = i; t = 0
        while U[j] < 0 and ned[j] >= 0: st[t] = j; t += 1; j = ned[j]
        v = U[j] if U[j] >= 0 else j; U[j] = v
        for k in range(t): U[st[k]] = v
    return U
@nb.njit(cache=True)
def brattest(ned, F, w):
    """Retter fyllingens retninger: renner mot brattest nabo der terrenget faller, ellers som fyllingen sier."""
    h = ned.size // w; f = F.ravel(); ut = ned.copy()
    for i in range(ned.size):
        if ned[i] < 0: continue
        y = i // w; x = i % w; best = 0.; b = -1
        for dy in (-1, 0, 1):
            for dx in (-1, 0, 1):
                if dx == 0 and dy == 0: continue
                Y = y + dy; X = x + dx
                if 0 <= X < w and 0 <= Y < h:
                    s = (f[i] - f[Y * w + X]) / np.sqrt(dx * dx + dy * dy)
                    if s > best: best = s; b = Y * w + X
        if b >= 0: ut[i] = b
    return ut
def elvestreker(ut=()):
    for lag in ('ne_10m_rivers_lake_centerlines', 'ne_10m_rivers_europe'):
        for e, R in ne(lag):
            if 'Canal' in e['featurecla'] or e['name'] in IKKE or e['name'] in ut: continue
            yield e, R
    for n, P in EKSTRA.items():
        if n not in ut: yield {'name': n, 'featurecla': 'River'}, [np.array(P, 'f8')]
# Kjente felt: munning (lengde, bredde) og størrelse i km². De store er fra Store norske leksikon og UNECE. Duero, Guadiana, Nemunas, Maas, Kemijoki og Kuban er bare omtrentlige, og brukes ikke i teksten.
KJENT = {'Volga': (47.0, 47.2, 1380000), 'Donau': (29.68, 45.15, 805000), 'Dnipro': (32.7, 46.62, 504000), 'Don': (39.24, 47.09, 422000), 'Petsjora': (54.21, 68.21, 322000), 'Nord-Dvina': (40.53, 64.56, 357000),
 'Neva': (30.2, 59.95, 281000), 'Rhinen': (4.6, 51.8, 197000), 'Wisła': (18.95, 54.36, 194000), 'Elben': (9.6, 53.62, 139000), 'Loire': (-1.9, 47.25, 117000), 'Oder': (14.6, 53.6, 118861), 'Rhône': (4.7, 43.5, 98500),
 'Daugava': (24.02, 57.06, 87900), 'Ebro': (.87, 40.72, 85500), 'Tajo': (-8.9, 38.95, 81000), 'Seinen': (.49, 49.49, 78650), 'Po': (12.53, 44.97, 74500), 'Dnestr': (30.2, 46.35, 72200), 'Garonne': (-.6, 45.0, 56000),
 'Guadalquivir': (-6.36, 36.78, 57000), 'Torneälven': (23.9, 66.2, 40157), 'Glomma': (10.95, 59.2, 41970), 'Göta älv': (11.9, 57.69, 50200), 'Themsen': (.38, 51.45, 14250), 'Duero': (-8.66, 41.14, 98000), 'Guadiana': (-7.4, 37.2, 67000), 'Nemunas': (21.3, 55.3, 98000), 'Maas': (5.7, 51.1, 34500), 'Tana': (28.0, 70.1, 16350), 'Kemijoki': (24.5, 65.75, 51000), 'Kuban': (37.6, 45.3, 57900), 'Lagan': (13.04, 56.51, 6452)}
def nar(A, land, lo, la, r=26):
    a, b = [int(v) for v in rute(*plan(lo, la))]; b0, a0 = max(0, b - r), max(0, a - r); U = np.where(land[b0:b + r, a0:a + r] > 0, A.reshape(H, W)[b0:b + r, a0:a + r], 0); k = int(U.argmax()); return (b0 + k // U.shape[1]) * W + a0 + k % U.shape[1]
if __name__ == '__main__':
    t = time.time(); lav, hoy, land = [np.load(f'{RAA}/europa-{n}.npy') for n in ('lav', 'hoy', 'land')]; hav = (land == 0) | np.isnan(hoy)
    L, n = label(hav, np.ones((3, 3))); hav &= np.bincount(L.ravel())[L] > 300; land = ~hav      # enslige sjøruter inne i landet er ikke hav
    M = (raster(list(elvestreker(set(os.environ.get('UT', '').split(',')))), strek=1) > 0) & ~hav; V = (raster([({}, [np.array(s)]) for s in SPERR], strek=2) > 0) & ~hav; M &= ~V; print('elver', M.sum(), round(time.time() - t, 1), flush=True)
    # Laveste punkt i ruta holder dalene åpne. Første runde: elvene senkes bare litt, så terrenget bestemmer.
    Z = np.where(hav, -200, np.clip(.5 * lav + .5 * np.nan_to_num(hoy), -120, 6000)).astype('f4') + 400 * V; dal = minimum_filter(np.where(hav, 9e3, lav), 5); Z1 = np.where(M, np.minimum(Z, dal) - 40, Z).astype('f4')  # kartlinja kan ligge et par km feil i trange daler
    ned, F = fyll(Z1, hav); ned = brattest(ned, F, W); A = areal(ned.astype(np.int64)).reshape(H, W); print('runde 1', round(time.time() - t, 1), flush=True)
    # Andre runde: der elva er blitt stor, følger vannet den kartlagte elva hele veien til havet. Øverst i dalene bestemmer terrenget alene.
    stor = M & (maximum_filter(np.minimum(A, 10 ** 9).astype('i4'), 5) > int(os.environ.get('STOR', 700)))
    Z2 = np.where(stor, -500, np.where(M, np.minimum(Z, lav) - 12, Z)).astype('f4'); ned, F = fyll(Z2, hav); ned = brattest(ned, F, W); print('runde 2', int(stor.sum()), round(time.time() - t, 1), flush=True); Z = np.where(stor, F, Z)
    A = areal(ned.astype(np.int64)).astype(np.int32); U = utlop_for(ned)
    np.savez(f'{RAA}/europa-felt.npz', ned=ned, A=A, U=U, hav=hav, dyp=(F - Z).astype('f4')); print('lagret', round(time.time() - t, 1), flush=True)
    for n, (lo, la, km2) in KJENT.items():
        i = nar(A, land, lo, la); a = A[i] * D * D; q = [round(float(v), 2) for v in geo(X0 + (i % W + .5) * D, Y1 - (i // W + .5) * D)]; print(f'{n:13s} {a:9.0f} {km2:9d} {100 * (a / km2 - 1):6.1f} %  {q}')
