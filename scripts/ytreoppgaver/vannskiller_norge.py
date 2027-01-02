"""Norge i vannskille-oppgavene: hvor regnet renner i ruter på 500 m, og hvilket land og hav det når.
Elvene i Norge er NVEs elvenett (ELVIS, NLOD) fra assets/geography/drop-prototype/sources, i Sverige Natural Earth. De er skåret ned i terrenget først, så vannet følger de virkelige løpene.
Kjør etter OMR=norge … vannskiller_terreng.py:  RAA=… python3 scripts/ytreoppgaver/vannskiller_norge.py  → RAA/norge-felt.npz, og kontroll mot kjente feltstørrelser."""
import glob, gzip, json, os, sys, time
os.environ['OMR'] = 'norge'; HER = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HER)
import numpy as np
from pyproj import Transformer
from scipy.ndimage import distance_transform_edt, label, maximum_filter, minimum_filter
from vannskiller_kart import *
from vannskiller_terreng import X0, Y1, D, W, H, raster, rute
from vannskiller_felt import areal, brattest, elvestreker, fyll, utlop_for
TIL = Transformer.from_crs(25833, 4326, always_xy=True)
def elvis():
    """NVEs elvenett: {id: (navn, neste, lengde i km, lengden av alle elvene ovenfor, punkter i grader)}."""
    f = f'{RAA}/elvis-norge.npz'; ut = {}
    for p in sorted(glob.glob(os.path.join(HER, '../../assets/geography/drop-prototype/sources/**/elvis-directed-network.json.gz'), recursive=True)):
        for s in json.loads(gzip.open(p).read())['segments']: P = np.array(s['points'], 'f8'); ut[s['id']] = [s['name'] or '', s['next'], s['lengthKm'], 0., P]
    # Summen av elvene ovenfor: hvert ledd sendes nedover i rekkefølge
    inn = {k: 0 for k in ut}
    for v in ut.values():
        if v[1] in inn: inn[v[1]] += 1
    ko = [k for k, n in inn.items() if not n]
    while ko:
        v = ut[ko.pop()]; v[3] += v[2]; n = v[1]
        if n in ut: ut[n][3] += v[3]; inn[n] -= 1; ko += [n] if not inn[n] else []
    return ut
def grader(P): lo, la = TIL.transform(P[:, 0], P[:, 1]); return np.stack([lo, la], 1)
LAND = {'NOR': 1, 'SWE': 2, 'FIN': 3, 'ALD': 3, 'RUS': 4, 'DNK': 5, 'EST': 6, 'LVA': 7}
# Kjente felt: munning og størrelse i km² (Store norske leksikon, NVE og SMHI)
KJENT = {'Glomma': (10.95, 59.2, 41970), 'Drammensvassdraget': (10.23, 59.74, 17113), 'Numedalslågen': (10.06, 59.04, 5554), 'Namsen': (11.5, 64.46, 6298), 'Gaula': (10.25, 63.34, 3668), 'Rauma': (7.69, 62.56, 1202), 'Göta älv': (11.9, 57.69, 50200), 'Klarälven til Vänern': (13.5, 59.38, 11850), 'Torneälven': (23.9, 66.2, 40157), 'Suldalslågen': (6.25, 59.48, 1457)}
def nar(A, land, lo, la, r=26): a, b = [int(v) for v in rute(*plan(lo, la))]; U = np.where(land[b - r:b + r, a - r:a + r], A.reshape(H, W)[b - r:b + r, a - r:a + r], 0); k = int(U.argmax()); return (b - r + k // (2 * r)) * W + a - r + k % (2 * r)
if __name__ == '__main__':
    t = time.time(); lav, hoy, land = [np.load(f'{RAA}/norge-{n}.npy') for n in ('lav', 'hoy', 'land')]; hav = (land == 0) | np.isnan(hoy); L, n = label(hav, np.ones((3, 3))); hav &= np.bincount(L.ravel())[L] > 400; land = ~hav
    E = elvis(); print('elvis', len(E), round(time.time() - t, 1), flush=True)
    grense = float(os.environ.get('STOR', 45)); N = raster([({}, [grader(v[4])]) for v in E.values() if v[3] > grense], strek=1) > 0; S = raster(list(elvestreker()), strek=1) > 0
    for e, R in ne('ne_10m_admin_0_countries'):
        if e['ADM0_A3'] == 'NOR': norge = raster([(e, R)]) > 0
    S &= ~norge; M = (N | S) & ~hav; print('elver', N.sum(), S.sum(), round(time.time() - t, 1), flush=True)
    Z = np.where(hav, -200, np.clip(.5 * lav + .5 * np.nan_to_num(hoy), -30, 3000)).astype('f4'); dal = minimum_filter(np.where(hav, 9e3, lav), 5); Z1 = np.where(N & ~hav, -500, np.where(S & ~hav, np.minimum(Z, dal) - 30, Z)).astype('f4')
    ned, F = fyll(Z1, hav); ned = brattest(ned, F, W); A = areal(ned.astype(np.int64)).reshape(H, W); print('runde 1', round(time.time() - t, 1), flush=True)
    stor = S & ~hav & (maximum_filter(np.minimum(A, 10 ** 9).astype('i4'), 5) > 1600); Z2 = np.where((N & ~hav) | stor, -500, np.where(S & ~hav, np.minimum(Z, lav) - 8, Z)).astype('f4'); ned, F = fyll(Z2, hav); ned = brattest(ned, F, W)
    A = areal(ned.astype(np.int64)).astype(np.int32); U = utlop_for(ned); print('runde 2', round(time.time() - t, 1), flush=True)
    C = np.zeros((H, W), 'u1')                                                                                    # land: 1 Norge, 2 Sverige …, og utløpets land for hver rute
    for e, R in ne('ne_10m_admin_0_countries'):
        if e['ADM0_A3'] in LAND: C[raster([(e, R)]) > 0] = LAND[e['ADM0_A3']]
    I = distance_transform_edt(C == 0, return_distances=False, return_indices=True); C = C[I[0], I[1]]; T = C.ravel()[U].reshape(H, W)
    np.savez(f'{RAA}/norge-felt.npz', ned=ned, A=A, U=U, hav=hav, C=C, T=T); print('lagret', round(time.time() - t, 1), flush=True)
    for n_, (lo, la, km2) in KJENT.items(): i = nar(A, land, lo, la); a = A[i] * D * D; print(f'{n_:22s} {a:8.0f} {km2:7d} {100 * (a / km2 - 1):6.1f} %', [round(float(v), 2) for v in geo(X0 + (i % W + .5) * D, Y1 - (i // W + .5) * D)])
    nn = (C == 1) & land; print('Norge', nn.sum() * D * D, 'til Sverige', (nn & (T == 2)).sum() * D * D, 'til Finland', (nn & (T == 3)).sum() * D * D); g = U == U[nar(A, land, 11.9, 57.69)]; print('norsk del av Göta älv', (g.reshape(H, W) & nn).sum() * D * D, 'svensk del av Glomma', ((U == U[nar(A, land, 10.95, 59.2)]).reshape(H, W) & (C == 2) & land).sum() * D * D)
