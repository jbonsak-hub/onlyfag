"""Temperatur mot høyde over Oslo, energi inn og ut etter breddegrad, og terrengsnitt fra kartene. Legges i serier.json; skriver serier.js.
python ekstra.py [luft|straling|snitt|js]"""
import datetime as dt, gzip, json, os, sys
from concurrent.futures import ThreadPoolExecutor
import numpy as np
from numcodecs import Blosc
from era5 import ARCO, felt, hent
from ghcn import LAGER
M = os.path.dirname(os.path.abspath(__file__)); UT = f'{M}/../../assets/geography/klimaoppgaver/data'; KART = f'{M}/../../assets/geography/kartoppgaver/kart'
def lagre(navn, v): json.dump(v, open(f'{LAGER}/ekstra-{navn}.json', 'w')); print(navn, json.dumps(v)[:700])
def luft():
    t = dt.datetime(2026, 7, 15, 12); k = int((t - dt.datetime(1900, 1, 1)).total_seconds() // 3600); j, i = round((90 - 59.91) * 4), round((10.75 + 180) * 4)
    en = lambda v: np.roll(np.frombuffer(Blosc().decode(hent(f'{ARCO}{v}/{k}.0.0.0')), '<f4').reshape(37, 721, 1440), 720, 2)[:, j, i]
    with ThreadPoolExecutor(2) as ex: T, z = ex.map(en, ('temperature', 'geopotential'))
    lagre('luft', [[round(float(a) - 273.15, 1), round(float(b) / 9807, 2)] for a, b in zip(T, z) if 0 < b < 2.05e5][::-1])
def straling():
    # 15. i hver måned 2025, hver 3. time: netto sol inn og varmestråling ut ved toppen av atmosfæren, middel per breddegrad (W/m²)
    ti = [dt.datetime(2025, m, 15, h) for m in range(1, 13) for h in range(1, 24, 3)]
    with ThreadPoolExecutor(12) as ex: s = np.mean(list(ex.map(lambda t: felt('top_net_solar_radiation', t).mean(1), ti)), 0) / 3600; v = -np.mean(list(ex.map(lambda t: felt('top_net_thermal_radiation', t).mean(1), ti)), 0) / 3600
    b = np.arange(90, -90.1, -.25); w = np.cos(np.radians(b)); print('globalt', (s * w).sum() / w.sum(), (v * w).sum() / w.sum())
    lagre('straling', [[float(b[i]), round(float(s[max(0, i - 6):i + 7].mean())), round(float(v[max(0, i - 6):i + 7].mean()))] for i in range(0, 721, 12)])
def hoyder(navn):
    e = json.load(open(f'{KART}/{navn}.json')); h = e['hoyder']; r = np.frombuffer(gzip.open(f'{KART}/{navn}.bin').read(), 'u1'); n = h['w'] * h['h']
    d = (r[:n].astype('u2') | r[n:].astype('u2') << 8).astype('i2').reshape(h['h'], h['w']); return e, np.cumsum(d, 1, dtype='i2') * h['e']
def snitt():
    from math import asinh, cos, radians, sin, sqrt, asin, tan, pi
    def linje(navn, pkt, n=160, bredde=0):
        e, H = hoyder(navn); (x0, x1), (y0, y1) = e['x'], e['y']; ut, km = [], 0
        pos = lambda lo, la: ((lo / 360 + .5 - x0) / (x1 - x0) * H.shape[1], (.5 - asinh(tan(radians(la))) / 2 / pi - y0) / (y1 - y0) * H.shape[0])
        lengder = [2 * 6371 * asin(sqrt(sin(radians(b[1] - a[1]) / 2) ** 2 + cos(radians(a[1])) * cos(radians(b[1])) * sin(radians(b[0] - a[0]) / 2) ** 2)) for a, b in zip(pkt, pkt[1:])]; tot = sum(lengder)
        for a, b, L in zip(pkt, pkt[1:], lengder):
            m = max(2, round(n * L / tot))
            for q in range(m):
                X, Y = pos(a[0] + (b[0] - a[0]) * q / m, a[1] + (b[1] - a[1]) * q / m); f = bredde; ut.append([round(km + L * q / m, 1), int(max(0, H[max(0, int(Y) - f):int(Y) + f + 1, int(X)].max() if f else H[int(Y), int(X)]))])
            km += L
        return ut, [round(sum(lengder[:i])) for i in range(len(pkt))]
    s = {}
    s['vest'] = linje('sornorge', [(4.6, 61.05), (4.92, 61.0), (5.42, 61.02), (6.55, 61.08), (7.7, 61.24), (8.37, 61.88)], bredde=2)
    lagre('snitt', s)
def js():
    D = json.load(open(f'{UT}/serier.json'))
    for n in ('luft', 'straling', 'snitt'):
        if os.path.exists(f'{LAGER}/ekstra-{n}.json'): D[n] = json.load(open(f'{LAGER}/ekstra-{n}.json'))
    # Istider: havbunnskjell (LR04) siste 800 000 år, fra den astronomiske modulen. Lavt tall er varmt, så fortegnet snus.
    M = json.load(open(f'{UT}/../../../astronomy-prototypes/milankovitch-data.json')); D['istid'] = [[q[0], round(-q[1], 2)] for q in M['proxy'] if q[0] % 2 == 0]
    D.pop('_hav', None); json.dump(D, open(f'{UT}/serier.json', 'w'), separators=(',', ':'), ensure_ascii=False)
    open(f'{UT}/../serier.js', 'w').write('// Laget av scripts/klimaoppgaver/serier.py og ekstra.py. Kilder: KILDER.html.\nexport const serier = ' + json.dumps(D, separators=(',', ':'), ensure_ascii=False) + ';\n'); print(os.path.getsize(f'{UT}/../serier.js') // 1024, 'kB')
if __name__ == '__main__': {'luft': luft, 'straling': straling, 'snitt': snitt, 'js': js}[sys.argv[1]]()
