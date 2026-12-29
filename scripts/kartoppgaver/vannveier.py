"""Følger regnvann fra punkt til hav i Sør-Norge (D8 på fylt terreng) og finner nedbørfeltene."""
import heapq, json, os, sys, numpy as np, numba as nb; from terreng import *; from kartene import K; from lag import utsnitt, UT
@nb.njit(cache=True)
def fyll(H, hav):
    """Priority-flood: retning (indeks til neste celle) for alle celler."""
    h, w = H.shape; ned = np.full(h * w, -1, np.int64); sett = np.zeros(h * w, np.uint8); q = [(np.float32(0), 0, 0)]; q.pop(); n = 0
    for y in range(h):
        for x in range(w):
            if hav[y, x] or x == 0 or y == 0 or x == w - 1 or y == h - 1: heapq.heappush(q, (H[y, x], n, y * w + x)); sett[y * w + x] = 1; n += 1
    while q:
        z, _, i = heapq.heappop(q); y = i // w; x = i % w
        for dy in (-1, 0, 1):
            for dx in (-1, 0, 1):
                Y = y + dy; X = x + dx
                if (dx or dy) and 0 <= X < w and 0 <= Y < h and not sett[Y * w + X]:
                    j = Y * w + X; sett[j] = 1; ned[j] = i; n += 1; heapq.heappush(q, (max(z, H[Y, X]), n, j))
    return ned
if __name__ == '__main__':
    u = utsnitt(K['sornorge']); W = 3600; from dekke import maske
    z = 10; n = 2 ** z * 256; X0, Y0, X1, Y1 = [int(v * n) for v in (u.x0, u.y0, u.x1, u.y1)]; f = 2
    b = ((X1 - X0) // f, (Y1 - Y0) // f); H, _ = dem(X0 / n, Y0 / n, (X0 + b[0] * f) / n, (Y0 + b[1] * f) / n, b[0] * f, z=z); H = H[:b[1] * f].reshape(b[1], f, b[0], f).min((1, 3))
    class q: x0, x1, y0, y1 = X0 / n, (X0 + b[0] * f) / n, Y0 / n, (Y0 + b[1] * f) / n
    L = maske(q, b[0], b[1], 'ne_10m_land', 2); hav = L < .5; print(H.shape)
    ned = fyll(H, hav); np.save(f'{RAA}/ned.npy', ned); np.save(f'{RAA}/hav.npy', hav); w = b[0]
    P = json.loads(sys.argv[1])
    for navn, (lo, la) in P.items():
        x = int((mx(lo) - q.x0) / (q.x1 - q.x0) * w); y = int((my(la) - q.y0) / (q.y1 - q.y0) * b[1]); i = y * w + x; vei = [i]
        while ned[i] >= 0: i = ned[i]; vei.append(i)
        e = vei[-1]; print(navn, round(float(H[y, x])), 'moh ->', round(lon(q.x0 + (e % w + .5) / w * (q.x1 - q.x0)), 3), round(lat(q.y0 + (e // w + .5) / b[1] * (q.y1 - q.y0)), 3), len(vei))
