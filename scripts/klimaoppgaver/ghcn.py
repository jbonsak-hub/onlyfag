"""Daglige målinger fra værstasjoner (NOAA GHCN-Daily). les(id) gir {element: {dato: verdi}}, normal(id, år0, år1) gir månedsmidler."""
import csv, io, os, sys, urllib.request
import numpy as np
LAGER = os.environ.get('KLIMALAGER', '/tmp/klimalager')
os.makedirs(LAGER, exist_ok=True)
def hent(navn, url):
    f = os.path.join(LAGER, navn)
    if not os.path.exists(f):
        d = urllib.request.urlopen(url, timeout=120).read(); open(f + '.del', 'wb').write(d); os.rename(f + '.del', f)
    return f
def les(sid):
    ut = {}
    with open(hent(sid + '.csv', f'https://noaa-ghcn-pds.s3.amazonaws.com/csv/by_station/{sid}.csv')) as f:
        for r in csv.reader(f):
            if r[2] in ('TMAX', 'TMIN', 'TAVG', 'PRCP', 'SNWD') and not r[5]: ut.setdefault(r[2], {})[r[1]] = float(r[3]) / (1 if r[2] == 'SNWD' else 10)
    return ut
def dogn(d):
    """Døgnmiddel: TAVG når det finnes, ellers midt mellom høyeste og laveste."""
    a, b, c = d.get('TMAX', {}), d.get('TMIN', {}), dict(d.get('TAVG', {}))
    for k in a.keys() & b.keys():
        c.setdefault(k, (a[k] + b[k]) / 2)
    return c
def maaneder(serie, summer=False, minst=24):
    m = {}
    for k, v in serie.items(): m.setdefault((int(k[:4]), int(k[4:6])), []).append(v)
    return {k: (sum(v) if summer else sum(v) / len(v)) for k, v in m.items() if len(v) >= (27 if summer else minst)}
def normal(sid, y0=1991, y1=2020):
    d = les(sid); T, P = maaneder(dogn(d)), maaneder(d.get('PRCP', {}), True)
    f = lambda s: [([v for (y, m), v in s.items() if m == i and y0 <= y <= y1]) for i in range(1, 13)]
    t, p = f(T), f(P)
    return dict(t=[round(float(np.mean(v)), 1) if v else None for v in t], p=[round(float(np.mean(v))) if v else None for v in p], nt=min(map(len, t)), np=min(map(len, p)))
if __name__ == '__main__':
    from concurrent.futures import ThreadPoolExecutor
    def en(a):
        try: n = normal(a.split('=')[1]); return a.split('=')[0], n
        except Exception as e: return a, e
    with ThreadPoolExecutor(8) as ex:
        for navn, n in ex.map(en, sys.argv[1:]):
            print(f"{navn:14}", n if isinstance(n, Exception) else f"T{n['nt']:>3} {n['t']} P{n['np']:>3} {n['p']} sum {sum(v or 0 for v in n['p'])}")
