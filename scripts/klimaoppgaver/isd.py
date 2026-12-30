"""Timemålinger fra værstasjoner (NOAA Integrated Surface Database). les(stasjon, år) gir en liste med dict: tid (UTC), t, dug, retning, vind, trykk, regn1/regn6/regn12."""
import csv, datetime as dt, sys
from ghcn import hent
def les(sid, aar):
    ut = {}
    with open(hent(f'isd-{sid}-{aar}.csv', f'https://noaa-global-hourly-pds.s3.amazonaws.com/{aar}/{sid}.csv')) as f:
        for r in csv.DictReader(f):
            t = dt.datetime.fromisoformat(r['DATE']); d = ut.setdefault(t, dict(tid=t))
            v = r['WND'].split(',')
            if v[3] != '9999' and v[4] not in '237': d['vind'] = int(v[3]) / 10; d['retning'] = int(v[0]) if v[0] != '999' else None
            for k, n in (('TMP', 't'), ('DEW', 'dug')):
                a, q = r[k].split(',')
                if a != '+9999' and q not in '237': d[n] = int(a) / 10
            a, q = r['SLP'].split(',')
            if a != '99999' and q not in '237': d['trykk'] = int(a) / 10
            for k in ('AA1', 'AA2', 'AA3'):
                if r.get(k):
                    h, m, c, q = r[k].split(',')
                    if m != '9999' and q not in '237': d['regn' + str(int(h))] = int(m) / 10
    return [ut[t] for t in sorted(ut)]
def mellom(sid, a, b):
    A, B = dt.datetime.fromisoformat(a), dt.datetime.fromisoformat(b)
    return [d for y in range(A.year, B.year + 1) for d in les(sid, y) if A <= d['tid'] <= B]
if __name__ == '__main__':
    sid, a, b, *steg = sys.argv[1:]
    for d in mellom(sid, a, b):
        if steg and (d['tid'].minute or d['tid'].hour % int(steg[0])): continue
        print(d['tid'].strftime('%d.%m %H:%M'), *(f"{k}={d.get(k)}" for k in ('t', 'dug', 'retning', 'vind', 'trykk', 'regn1', 'regn6', 'regn12') if d.get(k) is not None))
