"""Pakker dataene til «Vannskillet i Norge»: elvene, nedbørfeltene, havene, områdene der regn i Norge renner til Sverige, Norge og veien fra Djupvatnet til havet.
Kjør etter vannskiller_hav.py og vannskiller_norge.py → data/vannskiller-norge-elver.bin (gzip) og data/vannskiller-norge-flater.json"""
import os, sys, time
os.environ['OMR'] = 'norge'; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np, numba as nb
from scipy.ndimage import label
from vannskiller_data import *
from vannskiller_felt import utlop_for
from vannskiller_hav import hav_ved
from vannskiller_norge import elvis, grader
NAVN = HAV + ['Skagerrak', 'Kattegat']
# Feltene eleven kobler til hav: navn og et punkt på elva nær munningen. Trysilelva heter Klarälven i Sverige, og feltet går ned til Vänern.
FELT_N = [('Glomma', 10.95, 59.2), ('Numedalslågen', 10.03, 59.1), ('Suldalslågen', 6.25, 59.49), ('Rauma', 7.69, 62.55), ('Gaula', 10.28, 63.31), ('Trysilelva', 13.45, 59.5)]
STEDER = [('Djupvatnet', 7.301, 62.027), ('Otta', 9.536, 61.77), ('Mjøsa', 10.95, 60.8), ('Øyeren', 11.22, 59.8), ('Fredrikstad', 10.95, 59.2)]    # langs veien fra Djupvatnet
@nb.njit(cache=True)
def nedstroms(ned, paa):
    for i in range(ned.size):
        if not paa[i]: continue
        j = ned[i]
        while j >= 0 and not paa[j]: paa[j] = True; j = ned[j]
def hav_norge(lo, la):
    """Som i Europa, men Skagerrak (Lindesnes til Tjörn) og Kattegat (sør for Tjörn) er skilt ut fra Nordsjøen. Oslofjorden når 60° N. Eidfjord ligger lenger nord, og hører til Hardangerfjorden og Nordsjøen, og Lyngdalsfjorden åpner seg vest for Lindesnes."""
    k = hav_ved(lo, la); k[(k == 2) & (lo > 7.05 + .08 * np.clip((la - 57.98) / .22, 0, 1)) & (la < 60)] = 9; k[(k == 9) & (la < 57.93) & (lo > 11)] = 10; return k
def fra_europa(x, y):
    """Elver som forlater kartet i sør, når havet lenger nede. Europakartet vet hvilket."""
    K = np.load(f'{RAA}/europa-hav.npy')[np.clip((2496 - y).astype(int), 0, 4607), np.clip((x + 2560).astype(int), 0, 5439)]; return np.where(K == 2, 10, K)
def naer(M, lo, la, r=8): a, b = [int(v) for v in rute(*plan(lo, la))]; U = M.reshape(H, W)[b - r:b + r + 1, a - r:a + r + 1]; q = int(U.argmax()); return (b - r + q // (2 * r + 1)) * W + a - r + q % (2 * r + 1)
if __name__ == '__main__':
    t0 = time.time(); f = np.load(f'{RAA}/norge-felt.npz'); ned, A, U, hav, C, T = [f[k] for k in ('ned', 'A', 'U', 'hav', 'C', 'T')]; hoy = np.nan_to_num(np.load(f'{RAA}/norge-hoy.npy')); land = ~hav; km2 = A * D * D
    w = np.unique(U); xy = X0 + (w % W + .5) * D, Y1 - (w // W + .5) * D; k = np.where(hav.ravel()[w], hav_norge(*geo(*xy)), fra_europa(*xy)); Q = np.zeros(W * H, 'u1'); Q[w] = k; K = Q[U].reshape(H, W); K[hav] = 0; spill = land & np.isin(C, (1, 2)) & (K > 0); L, n = label(spill, np.ones((3, 3))); spill &= (np.bincount(L.ravel()) > 120)[L]; print('land', round(spill.sum() * D * D), 'km²', round(time.time() - t0, 1), flush=True)
    B = np.zeros((H, W), 'u1'); munn = []
    for i, (navn, lo, la) in enumerate(FELT_N, 1):
        p = naer(np.where(land.ravel(), A, 0), lo, la); n2 = ned.copy(); n2[p] = -1; M = (utlop_for(n2) == p).reshape(H, W) & land; B[M] = i; u = U[p]; q = p if navn == 'Trysilelva' else u; munn.append([round(float(X0 + (q % W + .5) * D), 1), round(float(Y1 - (q // W + .5) * D), 1), int(K.ravel()[p]), round(float(km2[p]))]); print(f'{navn:14s} {NAVN[munn[-1][2]]:12s} {km2[p]:7.0f} km²', round(time.time() - t0, 1), flush=True)
    # Områdene i Norge der regnet renner ut av landet, over 60 km², delt etter havet det ender i
    L = np.zeros((H, W), int); n = 0
    for t in (2, 3):
        for h_ in range(1, len(NAVN) + 1): l, m = label((C == 1) & land & (T == t) & (K == h_), np.ones((3, 3))); L[l > 0] = l[l > 0] + n; n += m
    s = np.bincount(L.ravel()) * D * D; s[0] = 0; V = np.zeros((H, W), 'u1'); avvik = []
    for i in np.argsort(-s):
        if s[i] < 60: break
        m = L == i; y, x = np.nonzero(m); lo, la = geo(X0 + (x.mean() + .5) * D, Y1 - (y.mean() + .5) * D); V[m] = len(avvik) + 1; avvik.append([round(float(s[i])), int(np.bincount(T[m]).argmax()), round(float(lo), 2), round(float(la), 2), int(K[m][0])])
    print('områder ut av landet', len(avvik), [[*a[:4], NAVN[a[4]]] for a in avvik[:8]], flush=True)
    n3 = np.unique(np.stack([B[spill], K[spill], V[spill], C[spill] == 1], 1).astype(int) @ [1, 16, 256, 8192], return_inverse=True); E = np.zeros((H, W), 'u1'); E[spill] = n3[1] + 1; tab = [(0, 0, 0, 0)] + [(int(q) % 16, int(q) // 16 % 16, int(q) // 256 % 32, int(q) // 8192) for q in n3[0]]     # felt, hav, område ut av landet, i Norge
    print('etiketter', len(tab), flush=True); assert len(tab) < 256 and len(avvik) < 32
    # Elvene: 45 km² og mer i Norge, 900 i Sverige, og alltid helt ned til kysten
    paa = ((km2 >= 45) & ((C == 1) | (T == 1)).ravel() | (km2 >= 900)) & land.ravel() & np.isin(C, (1, 2, 3)).ravel(); nedstroms(ned, paa); paa &= land.ravel(); ut_av = np.where(T == 2, 16, np.where(T == 3, 32, 0)).astype('u1')
    pakk_elver('vannskiller-norge-elver.bin', ned, np.maximum(km2, 1), paa, (K + ut_av).ravel(), B.ravel(), hoy.ravel())
    ut = flatelinjer(spill, E, hav, 24); B_ = heltall(ut); print('linjer', len(ut), 'punkter', sum(len(q) for q in B_), round(time.time() - t0, 1), flush=True); hv = lambda e: tab[e][1]; ri = lambda er: ringer(er, ut, B_)
    # Veien fra Djupvatnet langs NVEs elvenett
    N = elvis(); x, y = plan(7.301, 62.027)
    cand = [(float(np.hypot(*(np.stack(plan(*grader(v[4]).T), 1) - [x, y]).T).min()), q) for q, v in N.items() if abs(v[4][0][0] - 92e3) < 2.5e4 and abs(v[4][0][1] - 6906e3) < 3e4]; d, k = min(cand); print('Djupvatnet', round(d, 2), 'km fra', N[k][0], k); R = []
    while k in N: R.append(np.stack(plan(*grader(N[k][4]).T), 1)); k = N[k][1]
    R = np.concatenate(R); R = R[np.r_[True, np.hypot(*np.diff(R, axis=0).T) > 1e-6]]; i = int(np.hypot(*(R - [x, y]).T).argmin()); R = R[i:]; s = np.r_[0, np.cumsum(np.hypot(*np.diff(R, axis=0).T))]; print('reisen', round(float(s[-1])), 'km,', len(R), 'punkter, slutt', [round(float(v), 3) for v in geo(*R[-1])]); st = [[n_, round(float(s[int(np.hypot(*(R - plan(lo, la)).T).argmin())]), 1)] for n_, lo, la in STEDER]; R = R[dp(R, .12)]; I = np.round(R * 20).astype(int); print(len(R), 'punkter', st)
    lagre_json('vannskiller-norge-flater.json', {'enhet': EN, 'hav': NAVN[1:], 'buer': pakk_linjer(B_), 'sider': [[100 + hv(v) if v else 0, 100 + hv(h_) if h_ else 0, int(l), int(bool(v and h_ and l and tab[v][3] != tab[h_][3]))] for _, v, h_, l in ut], 'felt': [{'navn': n_[0], 'hav': m[2], 'munn': m[:2], 'km2': m[3], 'ringer': ri(lambda e, k=k: tab[e][0] == k)} for k, (n_, m) in enumerate(zip(FELT_N, munn), 1)], 'flater': [ri(lambda e, k=k: hv(e) == k) for k in range(1, 11)], 'tre': [], 'avvik': [{'km2': a[0], 'til': {2: 'Sverige', 3: 'Finland'}[a[1]], 'hav': a[4], 'ringer': ri(lambda e, k=k: tab[e][2] == k)} for k, a in enumerate(avvik, 1)], 'norge': ri(lambda e: tab[e][3] == 1), 'reise': {'km': round(float(s[-1])), 'vei': [*I[0].tolist(), *np.diff(I, axis=0).ravel().tolist()], 'steder': st}})
