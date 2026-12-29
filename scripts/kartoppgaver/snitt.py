"""Virkelige høydeprofiler på tvers av plategrenser, til snittoppgaven på verdenskartet."""
import json, os, math, numpy as np; from scipy.ndimage import map_coordinates; from terreng import *; from kartene import K; from lag import utsnitt, UT
S = {'andes': ((-75.5, -20.5), (-60.5, -19.0)), 'atlanteren': ((-33.0, -31.5), (6.0, -26.0)), 'himalaya': ((82.6, 23.6), (88.4, 38.6)), 'ostafrika': ((23.8, -2.2), (39.6, -1.6)), 'japan': ((146.8, 38.4), (133.2, 40.4))}
def storsirkel(a, b, n):
    v = lambda p: np.array([math.cos(math.radians(p[1])) * math.cos(math.radians(p[0])), math.cos(math.radians(p[1])) * math.sin(math.radians(p[0])), math.sin(math.radians(p[1]))])
    A, B = v(a), v(b); w = math.acos(A @ B); t = np.linspace(0, 1, n)[:, None]; P = (np.sin((1 - t) * w) * A + np.sin(t * w) * B) / math.sin(w)
    return np.degrees(np.arctan2(P[:, 1], P[:, 0])), np.degrees(np.arcsin(P[:, 2])), w * 6371
ut = {}; u = utsnitt(K['verden'])
for k, (a, b) in S.items():
    lo, la, L = storsirkel(a, b, 320); X = np.array([mx(x) for x in lo]); Y = np.array([my(y) for y in la]); m = 2e-4; x0, x1, y0, y1 = X.min() - m, X.max() + m, Y.min() - m, Y.max() + m; w = 1200
    H, _ = dem(x0, y0, x1, y1, w); z = map_coordinates(H, [(Y - y0) / (y1 - y0) * H.shape[0] - .5, (X - x0) / (x1 - x0) * w - .5], order=1, mode='nearest')
    d = [[round(float((((x - u.x0) % 1) / (u.x1 - u.x0)) * 100), 2), round(float((y - u.y0) / (u.y1 - u.y0) * 100), 2)] for x, y in zip(X[::20], Y[::20])] + [[round(float(((X[-1] - u.x0) % 1) / (u.x1 - u.x0) * 100), 2), round(float((Y[-1] - u.y0) / (u.y1 - u.y0) * 100), 2)]]
    ut[k] = dict(punkter=[[round(L * i / 319), round(float(h))] for i, h in enumerate(z)], linje=d); print(k, round(L), 'km', z.min().round(), z.max().round(), d[0], d[-1])
json.dump(ut, open(f'{UT}/snitt.json', 'w'), separators=(',', ':'))
