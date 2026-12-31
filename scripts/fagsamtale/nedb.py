"""Hjelpere til lag-nedborfelt.py."""
import numba as nb, numpy as np
@nb.njit(cache=True)
def utlop(ned, ut):
    """1 for alle celler som renner til cellen ut."""
    n = ned.size; U = np.zeros(n, np.int8); U[ut] = 2; st = np.empty(n, np.int64)
    for i in range(n):
        j = i; t = 0
        while U[j] == 0 and ned[j] >= 0: st[t] = j; t += 1; j = ned[j]
        v = 2 if U[j] == 2 else 1
        if U[j] == 0: U[j] = 1
        for k in range(t): U[st[k]] = v
    return (U == 2).astype(np.uint8)
@nb.njit(cache=True)
def areal(ned):
    """Antall celler som renner gjennom hver celle."""
    n = ned.size; g = np.zeros(n, np.int32); A = np.ones(n, np.int64); k = np.empty(n, np.int64); a = 0
    for i in range(n):
        if ned[i] >= 0: g[ned[i]] += 1
    for i in range(n):
        if g[i] == 0: k[a] = i; a += 1
    b = 0
    while b < a:
        i = k[b]; b += 1; j = ned[i]
        if j >= 0:
            A[j] += A[i]; g[j] -= 1
            if g[j] == 0: k[a] = j; a += 1
    return A
def flate(inne, w, h):
    from rasterio import features
    from shapely.geometry import shape
    P = max((shape(g) for g, v in features.shapes(inne.astype('u1'), mask=inne > 0)), key=lambda p: p.area).simplify(1.3)
    return [list(P.exterior.coords)] + [list(r.coords) for r in P.interiors if len(r.coords) > 40]
