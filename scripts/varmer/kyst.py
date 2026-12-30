"""Kystlinjer (Natural Earth 1:110 mill., npm-pakken world-atlas) i Robinson-projeksjon. Bruk: python -I kyst.py land-110m.json. Skriver assets/geography/varmer/kyst.js."""
import json, math, os, sys
import numpy as np
X = [1, .9986, .9954, .99, .9822, .973, .96, .9427, .9216, .8962, .8679, .835, .7986, .7597, .7186, .6732, .6213, .5722, .5322]
Y = [0, .062, .124, .186, .248, .31, .372, .434, .4958, .5571, .6176, .6769, .7346, .7903, .8435, .8936, .9394, .9761, 1]
def pr(lon, lat): a = abs(lat); g = np.arange(19) * 5; return 500 + 500 * lon / 180 * np.interp(a, g, X), 253.6 - math.copysign(253.6 * np.interp(a, g, Y), lat)
T = json.load(open(sys.argv[1])); s, t = T['transform']['scale'], T['transform']['translate']; B = []
for a in T['arcs']:
    x = y = 0; L = []
    for dx, dy in a: x += dx; y += dy; L.append((x * s[0] + t[0], y * s[1] + t[1]))
    B.append(L)
def ring(r):
    L = []
    for i in r: a = B[i] if i >= 0 else B[~i][::-1]; L += a[1:] if L else a
    return L
d = ''
for g in T['objects']['land']['geometries']:
    for p in (g['arcs'] if g['type'] == 'MultiPolygon' else [g['arcs']]):
        for r in p:
            L = ring(r); penn = False; forrige = None
            for lon, lat in L:
                kant = abs(lon) > 179.9 or lat < -89.9
                if kant: penn = False; forrige = None; continue
                x, y = pr(lon, lat); q = f'{x:.1f} {y:.1f}'
                if q == forrige: continue
                d += ('L' if penn else 'M') + q; penn = True; forrige = q
open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../assets/geography/varmer/kyst.js'), 'w').write('// Laget av scripts/varmer/kyst.py. Kystlinjer: Natural Earth.\nexport const RX = ' + json.dumps(X) + ';\nexport const RY = ' + json.dumps(Y) + ";\nexport const kyst = '" + d + "';\n"); print(len(d) // 1024, 'kB')
