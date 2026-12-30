"""Styrken på den atlantiske omveltingen ved 26,5° N i klimamodeller (CMIP6 msftmz): største verdi under 500 m, årsmiddel, i millioner m³ per sekund."""
import json, re, sys, numpy as np, urllib.request
from concurrent.futures import ThreadPoolExecutor
from numcodecs import get_codec
G = 'https://storage.googleapis.com/cmip6/'; L = 'https://storage.googleapis.com/storage/v1/b/cmip6/o?delimiter=/&prefix='
def h(u):
    for i in range(4):
        try: return urllib.request.urlopen(u, timeout=90).read()
        except urllib.error.HTTPError: return None
        except Exception: pass
def under(p): return json.loads(h(L + p)).get('prefixes', [])
def serie(akt, inst, mod, exp):
    p = f'CMIP6/{akt}/{inst}/{mod}/{exp}/r1i1p1f1/Omon/msftmz/'
    try: s = under(under(p)[0])[-1]
    except IndexError: return None
    m = json.loads(h(G + s + '.zmetadata'))['metadata']
    def les(v):
        z = m[v + '/.zarray']; k = get_codec(z['compressor']) if z['compressor'] else None; ut = np.zeros(z['shape'], z['dtype'])
        for i in np.ndindex(*[-(-n // c) for n, c in zip(z['shape'], z['chunks'])]):
            d = h(G + s + v + '/' + '.'.join(map(str, i))); b = np.frombuffer(k.decode(d) if k else d, z['dtype']).reshape(z['chunks']); q = tuple(slice(a * c, min((a + 1) * c, n)) for a, c, n in zip(i, z['chunks'], z['shape'])); ut[q] = b[tuple(slice(0, e.stop - e.start) for e in q)]
        return ut
    bn = [k.split('/')[0] for k in m if re.match(r'(sector|basin)/\.zarray', k)]; navn = les(bn[0]) if bn else None; X = les('msftmz'); la, lev = les('lat'), les('lev'); lev = lev / 100 if lev.max() > 2e4 else lev
    n = [str(x.decode() if isinstance(x, bytes) else x) for x in navn] if navn is not None else []; b = next((i for i, x in enumerate(n) if 'atlantic' in x.lower()), 0)
    x = np.where(abs(X) > 1e15, np.nan, X)[:, b]; j = np.argmin(abs(la - 26.5)); y = x[:, :, max(0, j - 1):j + 2].mean(2); y = y[:len(y) // 12 * 12].reshape(-1, 12, y.shape[1]).mean(1); y = np.nanmax(y[:, lev > 500], 1) / 1.025e9
    return n, y
M = [('NCC', 'NorESM2-LM'), ('NCAR', 'CESM2'), ('MPI-M', 'MPI-ESM1-2-LR'), ('MRI', 'MRI-ESM2-0'), ('CCCma', 'CanESM5'), ('CSIRO', 'ACCESS-ESM1-5'), ('NCAR', 'CESM2-WACCM'), ('NCC', 'NorESM2-MM')]
def en(a):
    try: H, S = serie('CMIP', *a, 'historical'), serie('ScenarioMIP', *a, 'ssp245')
    except Exception as e: return a[1], repr(e)[:90]
    if not H or not S: return a[1], 'mangler'
    return a[1], np.concatenate([H[1][-115:], S[1][:86]]), H[0]
R = {}
with ThreadPoolExecutor(8) as ex:
    for q in ex.map(en, M):
        if len(q) == 2: print(q); continue
        y = q[1]; R[q[0]] = [round(float(v), 2) for v in y]; print(q[0], q[2], len(y), 'snitt 1995–2014', y[95-15:115-15].mean().round(1), '2081–2100', y[-20:].mean().round(1))
json.dump(R, open('raa/amoc.json', 'w'))
