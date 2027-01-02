"""Pakker dataene figuren trenger: elvenettet, et lite retningsrutenett, nedbørfeltene og vannskillene mellom havene.
Kjør etter vannskiller_felt.py og vannskiller_hav.py → data/vannskiller-elver.bin, vannskiller-retning.bin (begge gzip) og vannskiller-flater.json"""
import gzip, json, os, struct, sys, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np, numba as nb
from scipy.ndimage import distance_transform_edt, gaussian_filter1d, label
from vannskiller_kart import *
from vannskiller_terreng import X0, Y1, D, W, H, raster, rute
from vannskiller_hav import HAV
UT = os.environ.get('DATAMAPPE', os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../assets/geography/ytreoppgaver/data'))
# Europa, slik oppgaven avgrenser det: Gibraltar, Middelhavet, Bosporos, Kaukasus, Uralelva og vannskillet i Uralfjellene. Øyene i vest (Island, Færøyene) er ikke med.
EUROPA = [(-12, 36), (-5.9, 35.95), (-5.3, 35.98), (-2, 36.2), (5, 38), (9, 38.2), (11.2, 37.5), (12.5, 36), (14, 35.4), (20, 34.4), (27, 34.4), (28.5, 35.6), (28.3, 36.5), (27.45, 36.75), (27.1, 37.75), (26.2, 38.3), (26.55, 39), (26.1, 39.6), (26.2, 40.02), (26.7, 40.38), (27.5, 40.7), (28.9, 40.9),
 (29.07, 41.1), (29.2, 41.3), (32, 42.6), (36, 43.2), (39.5, 43.3), (40, 43.45), (41, 43.45), (42.44, 43.35), (44, 42.75), (44.52, 42.7), (45.5, 42.5), (46.5, 41.9), (47.8, 41.2), (48.6, 40.9), (49.3, 40.6), (50.6, 40.3), (51, 42), (51.5, 45), (52, 46.6), (51.7, 47), (51.6, 48.5), (51.3, 49.8), (51.4, 51.2), (53.5, 51.5), (55.1, 51.75), (57, 51.3), (58.5, 51.2), (60, 52), (62, 54), (64, 57), (66, 60), (68, 64), (70, 67), (72, 70), (72, 78), (20, 74), (5, 70), (-3, 62.2), (-12, 59), (-12, 36)]
# Nedbørfeltene oppgavene bruker: navn, punkt på elva nær munningen, havet
FELT = [('Rhinen', 4.6, 51.8), ('Donau', 29.66, 45.22), ('Rhône', 4.4, 43.46), ('Wisła', 18.96, 54.35), ('Loire', -1.93, 47.28), ('Po', 12.53, 44.97), ('Elben', 9.81, 53.54), ('Dnipro', 32.58, 46.6), ('Ebro', .87, 40.72), ('Seinen', .34, 49.45), ('Oder', 14.58, 53.6), ('Don', 39.29, 47.21), ('Volga', 47.31, 47.11), ('Neva', 30.22, 59.92),
 ('Nord-Dvina', 40.02, 64.64), ('Petsjora', 54.3, 67.6), ('Daugava', 24.06, 57.06), ('Tajo', -8.97, 38.85), ('Guadalquivir', -6.25, 36.91), ('Garonne', -.55, 44.91), ('Duero', -8.65, 41.15), ('Guadiana', -7.39, 37.18), ('Dnestr', 30.46, 46.12), ('Nemunas', 21.26, 55.3), ('Göta älv', 11.81, 57.78), ('Glomma', 10.94, 59.18), ('Torneälven', 24.05, 65.96), ('Themsen', .45, 51.46), ('Weser', 8.5, 53.3), ('Tana', 28.19, 70.33), ('Ural', 51.6, 47.4)]
def tett(P, n=40): P = np.array(P, 'f8'); return np.concatenate([P[i] + (P[i + 1] - P[i]) * np.linspace(0, 1, n, endpoint=False)[:, None] for i in range(len(P) - 1)] + [P[-1:]])
def spillmaske(w=W, h=H, til=rute): P = tett(EUROPA)[::-1]; return raster([({}, [P])], w, h, til=til) > 0
def dp(P, tol):
    """Douglas–Peucker: hvilke punkter som beholdes."""
    n = len(P); b = np.zeros(n, bool); b[[0, -1]] = True; st = [(0, n - 1)]
    while st:
        i, j = st.pop()
        if j < i + 2: continue
        a, c = P[i], P[j]; v = c - a; L = np.hypot(*v); Q = P[i + 1:j] - a; e = np.abs(Q[:, 0] * v[1] - Q[:, 1] * v[0]) / L if L > 1e-9 else np.hypot(Q[:, 0], Q[:, 1]); k = int(e.argmax())
        if e[k] > tol: k += i + 1; b[k] = True; st += [(i, k), (k, j)]
    return b
def glatt(P, s, ring=False):
    """Gaussglatting langs en linje. Endepunktene står fast."""
    if len(P) < 4: return P
    if ring: return np.stack([gaussian_filter1d(P[:-1, i], s, mode='wrap') for i in (0, 1)], 1)[list(range(len(P) - 1)) + [0]]
    Q = np.stack([gaussian_filter1d(P[:, i], min(s, len(P) / 5), mode='nearest') for i in (0, 1)], 1); n = len(P); t = np.arange(n); u = np.exp(-(t / (1.5 * s)) ** 2)[:, None]; Q = Q + (P[0] - Q[0]) * u + (P[-1] - Q[-1]) * u[::-1]; Q[0], Q[-1] = P[0], P[-1]; return Q
def buer(L):
    """Grensene mellom etikettene i L som sammenhengende linjer: [(punkter i hjørnekoordinater, venstre, høyre)]."""
    h, w = L.shape; n = w + 1; B = np.zeros((h + 1) * n, 'u1'); y, x = np.nonzero(L[:, :-1] != L[:, 1:]); i = y * n + x + 1; np.bitwise_or.at(B, i, 2); np.bitwise_or.at(B, i + n, 8)     # bit: 1 øst, 2 sør, 4 vest, 8 nord
    y, x = np.nonzero(L[:-1] != L[1:]); i = (y + 1) * n + x; np.bitwise_or.at(B, i, 1); np.bitwise_or.at(B, i + 1, 4)
    ant = np.array([bin(k).count('1') for k in range(16)], 'u1'); N = np.nonzero(B)[0]; kn = set(N[ant[B[N]] != 2].tolist()); steg = {1: 1, 2: n, 4: -1, 8: -n}; mot = {1: 4, 2: 8, 4: 1, 8: 2}; igjen = {int(i): int(B[i]) for i in N}; ut = []
    def sider(i, d):
        y, x = divmod(i, n); return {1: (L[y - 1, x], L[y, x]), 4: (L[y, x - 1], L[y - 1, x - 1]), 2: (L[y, x], L[y, x - 1]), 8: (L[y - 1, x - 1], L[y - 1, x])}[d]      # venstre, høyre når vi går i retning d
    def ga(i, d):
        P = [i]; v, hh = sider(i, d)
        while True:
            igjen[i] &= ~d; i += steg[d]; igjen[i] &= ~mot[d]; P.append(i)
            if i in kn or i == P[0]: break
            d = igjen[i]
        P = np.array(P); ut.append((np.stack([P % n, P // n], 1).astype('f8'), int(v), int(hh)))
    for i in kn:
        for d in (1, 2, 4, 8):
            if igjen[i] & d: ga(i, d)
    for i in list(igjen):
        while igjen[i]: ga(i, igjen[i] & -igjen[i])
    return ut
@nb.njit(cache=True)
def nettlenker(ned, paa, W_):
    """Lenker i elvenettet: celler fra kilde/samløp til neste samløp eller utløp."""
    n = ned.size; inn = np.zeros(n, np.uint8)
    for i in range(n):
        if paa[i] and ned[i] >= 0 and paa[ned[i]]: inn[ned[i]] += 1
    start = np.full(n, -1, np.int32); S = []; C = []; k = 0
    for i in range(n):
        if paa[i] and inn[i] != 1: start[i] = k; k += 1; S.append(i)
    off = np.zeros(k + 1, np.int32); neste = np.full(k, -1, np.int32)
    for q in range(k):
        i = S[q]; C.append(i)
        while True:
            j = ned[i]
            if j < 0: break
            C.append(j)
            if not paa[j]: break
            if inn[j] != 1: neste[q] = start[j]; break
            i = j
        off[q + 1] = len(C)
    return np.array(C), off, neste
@nb.njit(cache=True)
def grovt(ned, A, ok, K, W_, H_, b):
    """Retning for hver grovrute: følger vannet fra ruta med størst elv til en av naboene. A vokser alltid nedover, så det kan ikke bli sløyfer."""
    w = W_ // b; h = H_ // b; R = np.zeros((h, w), np.uint8); rep = np.full((h, w), -1, np.int32)
    for y in range(h):
        for x in range(w):
            m = 0
            for j in range(b):
                for i in range(b):
                    q = (y * b + j) * W_ + x * b + i
                    if ok[q] and A[q] > m: m = A[q]; rep[y, x] = q
    for y in range(h):
        for x in range(w):
            r = rep[y, x]
            if r < 0: continue
            i = r; valg = 0; best = 0
            while True:
                i = ned[i]
                if i < 0 or not ok[i]:
                    if valg == 0: valg = 9
                    break
                X = (i % W_) // b; Y = (i // W_) // b; dx = X - x; dy = Y - y
                if X >= w or Y >= h: break
                if dx == 0 and dy == 0: continue
                if abs(dx) > 1 or abs(dy) > 1: break
                p = 3 if rep[Y, X] == i else 2 if K[rep[Y, X]] == K[r] else 1
                if p > best: best = p; valg = {(1, 0): 1, (1, 1): 2, (0, 1): 3, (-1, 1): 4, (-1, 0): 5, (-1, -1): 6, (0, -1): 7, (1, -1): 8}[(dx, dy)]
                if p == 3: break
            R[y, x] = valg
    return R, rep
def km(P): return np.stack([X0 + P[:, 0] * D, Y1 - P[:, 1] * D], 1)
EN = 4                                                                          # enheten i filene: 1/4 km
def pakk_elver(navn, ned, A, paa, Kr, e, hr, tol=.45):
    """Elvenettet som lenker fra kilde eller samløp til neste samløp eller kysten → UT/navn (gzip). A: areal i km², Kr: havet, e: feltet og hr: høyden for hver celle. tol: hvor mye linjene får forenkles, i celler."""
    C, off, neste = nettlenker(ned, paa, W); k = len(neste); punkter = 0; lengde = 0; hode, dx, dy = [], [], []
    for q in range(k):
        c = C[off[q]:off[q + 1]]; P = np.stack([c % W + .5, c // W + .5], 1).astype('f8'); P = km(glatt(P, 1.3)) if len(P) > 2 else km(P); P = P[dp(P, tol * D)] if len(P) > 2 else P; I = np.round(P * EN).astype(int)
        d = np.diff(I, axis=0); d = d[np.any(d != 0, 1)]
        # lange rette stykker deles, så hvert steg får plass i én byte
        D2 = []
        for a_, b_ in d: m = int(np.ceil(max(abs(a_), abs(b_)) / 120)); D2 += [[round(a_ * (j + 1) / m) - round(a_ * j / m), round(b_ * (j + 1) / m) - round(b_ * j / m)] for j in range(m)]
        D2 = np.array(D2, int).reshape(-1, 2); punkter += len(D2) + 1; lengde += np.hypot(*(np.diff(P, axis=0).T)).sum(); i0, i1 = c[0], c[-2] if len(c) > 1 else c[-1]
        hode.append((int(I[0, 0]), int(I[0, 1]), len(D2), int(neste[q]), int(Kr[c[0]]), int(e[c[0]]) if e[c[0]] < 100 else 0, int(round(np.log2(A[i0]) * 11)), int(round(np.log2(A[i1]) * 11)), int(round(np.sqrt(max(hr[i0] + 30, 0)) * 4)), int(round(np.sqrt(max(hr[i1] + 30, 0)) * 4)))); dx.append(D2[:, 0]); dy.append(D2[:, 1])
    h = np.array(hode); B = struct.pack('<II', k, punkter - k) + h[:, 0].astype('<i2').tobytes() + h[:, 1].astype('<i2').tobytes() + h[:, 2].astype('<u2').tobytes() + h[:, 3].astype('<i4').tobytes() + b''.join(h[:, j].astype('u1').tobytes() for j in range(4, 10)) + np.concatenate(dx).astype('i1').tobytes() + np.concatenate(dy).astype('i1').tobytes()
    G = gzip.compress(B, 9, mtime=0); open(f'{UT}/{navn}', 'wb').write(G); print(navn, k, 'lenker', punkter, 'punkter', round(lengde), 'km elv', len(G) // 1000, 'kB gzip', flush=True)
def flatelinjer(spill, E, hav, ut_i_sjoen=30):
    """Linjene rundt flatene i etikettkartet E: [(punkter i km, etikett til venstre, til høyre, på land)]. Etikettene strekkes ut i sjøen, så flatene dekker hele kysten."""
    I = distance_transform_edt(~spill, return_distances=True, return_indices=True); nz = (~spill) & hav & (I[0] < ut_i_sjoen); L = np.where(spill, E, 0).astype('u1'); L[nz] = E[I[1][0][nz], I[1][1][nz]]; del I; L = np.pad(L, 1); paaland = np.pad(spill, 1); ut = []
    def deler(P):
        """Deler linja der den går fra land til sjø (små hull i linja tettes)."""
        x = np.clip(P[:, 0].astype(int), 0, L.shape[1] - 1); y = np.clip(P[:, 1].astype(int), 0, L.shape[0] - 1); l = paaland[y, x] | paaland[np.maximum(y - 1, 0), x] | paaland[y, np.maximum(x - 1, 0)]; r = np.flatnonzero(np.diff(l.astype(int))) + 1; r = [0, *r.tolist(), len(l)]; S = [[a_, b_, bool(l[a_])] for a_, b_ in zip(r[:-1], r[1:])]; T = []
        for q in S:
            if T and (q[1] - q[0] < 8 or q[2] == T[-1][2]): T[-1][1] = q[1]
            else: T.append(q)
        return T
    for P, v, hh in buer(L):
        ring = bool(np.all(P[0] == P[-1])); Q = glatt(P, 2.6, ring)
        for a_, b_, l in deler(P):
            S_ = Q[a_:min(b_ + 1, len(Q))]
            if len(S_) < 2: continue
            m = dp(S_, .55) if not (ring and a_ == 0 and b_ >= len(Q) - 1) else dp(S_[:len(S_) // 2 + 1], .55).tolist() + dp(S_[len(S_) // 2:], .55).tolist()[1:]; ut.append((km(S_[np.array(m, bool)] - 1), v, hh, l))
    return ut
nokkel = lambda p: (round(p[0] * EN), round(p[1] * EN))
def heltall(ut): return [[p for i, p in enumerate(q) if i == 0 or p != q[i - 1]] for q in ([nokkel(p) for p in P] for P, *_ in ut)]
def ringer(er, ut, B_):
    """Setter sammen linjene rundt en flate. er(etikett) sier om etiketten hører til flata. Gir lister med ±(linjenummer + 1)."""
    fra = {}; alle = []
    for i, (_, v, h_, _l) in enumerate(ut):
        if er(v) != er(h_) and len(B_[i]) > 1: a_, b_ = (B_[i][0], B_[i][-1]) if er(v) else (B_[i][-1], B_[i][0]); j = i + 1 if er(v) else -i - 1; fra.setdefault(a_, []).append((j, b_)); alle.append((j, a_, b_))
    brukt = set(); R_ = []
    for j, a_, b_ in alle:
        if j in brukt: continue
        brukt.add(j); r = [j]; e_ = b_
        while e_ != a_:
            n_ = [q for q in fra.get(e_, []) if q[0] not in brukt]
            if not n_: break
            brukt.add(n_[0][0]); r.append(n_[0][0]); e_ = n_[0][1]
        assert e_ == a_, f'ringen er ikke lukket: {a_} {e_}'; R_.append(r)
    return R_
def pakk_linjer(B_): return [[*q[0]] + [v_ for a_, b_ in zip(q[:-1], q[1:]) for v_ in (b_[0] - a_[0], b_[1] - a_[1])] for q in B_]
def lagre_json(navn, data): J = json.dumps(data, ensure_ascii=False, separators=(',', ':')); open(f'{UT}/{navn}', 'w').write(J); print(navn, len(J) // 1000, 'kB,', len(gzip.compress(J.encode())) // 1000, 'kB gzip')
if __name__ == '__main__':
    t0 = time.time(); f = np.load(f'{RAA}/europa-felt.npz'); ned, A, U, hav = f['ned'], f['A'], f['U'], f['hav']; K = np.load(f'{RAA}/europa-hav.npy'); hoy = np.nan_to_num(np.load(f'{RAA}/europa-hoy.npy')); os.makedirs(UT, exist_ok=True)
    spill = spillmaske() & ~hav & (K > 0); L, n = label(spill, np.ones((3, 3))); stor = np.bincount(L.ravel()) > 60; stor[0] = False; spill &= stor[L]; print('spill', round(spill.sum() / 1e6, 2), 'mill. km²', round(time.time() - t0, 1), flush=True)
    # Etiketter: nedbørfeltene i FELT er 1…, resten av landet er 100 + havet. Alt strekkes ut i sjøen, så flatene dekker hele kysten.
    E = np.where(K > 0, 100 + K, 0).astype('u1'); munn = []
    for k, (n_, lo, la) in enumerate(FELT, 1):
        a, b = [int(v) for v in rute(*plan(lo, la))]; r = 26; B = np.where(hav[b - r:b + r, a - r:a + r], 0, A.reshape(H, W)[b - r:b + r, a - r:a + r]); q = int(B.argmax()); i = (b - r + q // (2 * r)) * W + a - r + q % (2 * r); u = U[i]; m = U.reshape(H, W) == u; E[m & ~hav] = k
        munn.append([round(float(X0 + (u % W + .5) * D), 1), round(float(Y1 - (u // W + .5) * D), 1), int(K.ravel()[i]), int(A[i])]); print(f'{n_:13s} {HAV[munn[-1][2]]:15s} {A[i]:8d} km² i alt {int((m & ~hav).sum())}', flush=True)
    spill |= (E == len(FELT)) & ~hav                                                                          # hele feltet til Uralelva
    np.savez_compressed(f'{RAA}/europa-etiketter.npz', E=E, spill=spill); print('etiketter', round(time.time() - t0, 1), flush=True)
    # Elvenettet
    GR = int(os.environ.get('GRENSE', 600)); Kr = K.ravel(); pakk_elver('vannskiller-elver.bin', ned, A, (A >= GR) & spill.ravel(), Kr, E.ravel(), hoy.ravel())
    # Retningsrutenettet: 1–8 er naborute (øst, så med klokka), 9 er kyst, 10 betyr at ruta ligger på en elv i nettet
    b = 4; R, rep = grovt(ned, A, spill.ravel(), Kr, W, H, b); R[(rep >= 0) & (A[np.maximum(rep, 0)] >= GR)] = 10; R = R[:, :R.shape[1] // 2 * 2]; G = gzip.compress(struct.pack('<HHHH', R.shape[1], R.shape[0], b, 0) + (R[:, ::2] | R[:, 1::2] << 4).astype('u1').tobytes(), 9, mtime=0); open(f'{UT}/vannskiller-retning.bin', 'wb').write(G); print('retning', R.shape, int((R > 0).sum()), len(G) // 1000, 'kB gzip', round(time.time() - t0, 1), flush=True)
    # Flatene og vannskillene
    havet = {**{k + 1: munn[k][2] for k in range(len(FELT))}, **{100 + k: k for k in range(1, 9)}, 0: 0}; hv = lambda e: havet[e]; ut = flatelinjer(spill, E, hav); B_ = heltall(ut); print('buer', len(ut), 'punkter', sum(len(q) for q in B_), round(time.time() - t0, 1), flush=True)
    # Steder der tre hav møtes: knutepunkter på land med minst tre ulike hav rundt seg
    rundt = {}
    for i, (_, v, h_, l) in enumerate(ut):
        for p in (B_[i][0], B_[i][-1]): q = rundt.setdefault(p, [set(), False]); q[0] |= {hv(v), hv(h_)} - {0}; q[1] |= l and hv(v) != hv(h_) and v and h_
    tre = []
    for p, (h_, l) in rundt.items():
        x_, y_ = p[0] / EN, p[1] / EN; kx, ky = int((x_ - X0) / D), int((Y1 - y_) / D)
        if len(h_) >= 3 and l and not hav[max(0, ky - 9):ky + 10, max(0, kx - 9):kx + 10].any(): lo, la = geo(x_, y_); tre.append([p[0], p[1], sorted(h_)]); print('tre hav', round(float(lo), 3), round(float(la), 3), [HAV[q] for q in sorted(h_)], round(float(hoy[ky, kx])), 'moh.')
    lagre_json('vannskiller-flater.json', {'enhet': EN, 'hav': HAV[1:], 'buer': pakk_linjer(B_), 'sider': [[v, h_, int(l)] for _, v, h_, l in ut], 'felt': [{'navn': n_, 'hav': m[2], 'munn': m[:2], 'km2': m[3], 'ringer': ringer(lambda e, k=k: e == k, ut, B_)} for k, ((n_, *_), m) in enumerate(zip(FELT, munn), 1)], 'flater': [ringer(lambda e, k=k: hv(e) == k, ut, B_) for k in range(1, 9)], 'tre': tre})
