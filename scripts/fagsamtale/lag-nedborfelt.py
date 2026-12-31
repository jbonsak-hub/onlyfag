"""Nedbørfelt og dråpeveier til Fagsamtale på globusen, regnet ut fra høydedata (Terrain Tiles) med D8 på fylt terreng.
Hovedelvene (Natural Earth, fra Geokampen) er skåret ned i terrenget først, så vannet følger de virkelige løpene over flate sletter.
Kjør: RAA=/mappe/for/raadata python3 scripts/fagsamtale/lag-nedborfelt.py [felt …]  → raadata/felt-<navn>.json, som lag-flater.py samler."""
import json, math, os, sys
HER = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HER, '../kartoppgaver'))
import numpy as np
from terreng import RAA, dem, lat, lon, mx, my
from vannveier import fyll
from nedb import utlop, areal, flate  # noqa
ELVER = {f['n']: f for f in json.load(open(os.path.join(HER, '../../assets/geography/geokampen/data/elver.json')))}
# boks (vest, sør, øst, nord), zoom, elver som skjæres ned, utløp, startpunkt for dråper
FELT = {
    'amazonas': dict(boks=(-81.5, -21, -44, 7), z=6, elver=['Amazonas'], ut=(-52.6, -1.6), drape={'atlanterhavet': (-71.62, -15.36), 'stillehavet': (-71.75, -15.56)}),
    'mississippi': dict(boks=(-117, 27.5, -75, 52), z=6, elver=['Mississippi', 'Missouri'], ut=(-89.6, 29.4), drape={'montana': (-112.0, 44.75), 'itasca': (-95.2, 47.15)}),
    'kongo': dict(boks=(9.5, -15, 36, 11), z=6, elver=['Kongo'], ut=(12.6, -6.0), drape={}),
    'donau': dict(boks=(7.2, 41.5, 31, 51), z=7, elver=['Donau'], ut=(28.6, 45.2), vei=[(8.17, 48.07), (8.33, 48.0), (8.5, 47.95), (8.66, 47.93), (8.82, 47.98), (8.97, 48.05), (9.22, 48.08), (9.54, 48.15), (9.73, 48.27), (10.0, 48.4)], drape={'schwarzwald-ost': (8.22, 48.05)}),
    'rhinen': dict(boks=(2.8, 46, 13.2, 53), z=7, elver=['Rhinen'], ut=(5.6, 51.9), drape={'schwarzwald-vest': (8.08, 48.04)}),
    'ganges': dict(boks=(72, 20.5, 99, 32.5), z=6, elver=['Ganges', 'Brahmaputra'], ut=(90.55, 23.2), drape={}),
    'glomma': dict(boks=(6.8, 58.9, 13.6, 63.3), z=8, elver=[], ut=(10.95, 59.21), drape={'rondane': (9.93, 61.93)}),
}
def main(navn):
    q = FELT[navn]; n = 2 ** q['z'] * 256; b = q['boks']; X0, X1, Y0, Y1 = int(mx(b[0]) * n), int(mx(b[2]) * n), int(my(b[3]) * n), int(my(b[1]) * n); w, h = X1 - X0, Y1 - Y0
    H = dem(X0 / n, Y0 / n, X1 / n, Y1 / n, w, z=q['z'])[0][:h]
    from dekke import maske
    u = type('U', (), dict(x0=X0 / n, x1=X1 / n, y0=Y0 / n, y1=Y1 / n)); hav = maske(u, w, h, 'ne_10m_land', 2) < .5
    from PIL import Image, ImageDraw
    M = Image.new('L', (w, h)); t = ImageDraw.Draw(M)
    if q.get('vei'): t.line([(mx(a) * n - X0, my(b) * n - Y0) for a, b in q['vei']], fill=1, width=2)
    for e in q['elver']:
        for p in ELVER[e]['p']:
            for r in p:
                x = y = 0; L = []
                for i in range(0, len(r), 2): x += r[i]; y += r[i + 1]; L.append((mx(x / 1e4) * n - X0, my(y / 1e4) * n - Y0))
                t.line(L, fill=1, width=2)
    H = np.where(np.asarray(M) > 0, H - 700, H).astype('f4'); ned = fyll(H, hav)
    lo = lambda x: lon((X0 + x + .5) / n); la = lambda y: lat((Y0 + y + .5) / n)
    # Utløpet: cellen med størst felt nær det oppgitte punktet.
    A = areal(ned); cx, cy = int(mx(q['ut'][0]) * n) - X0, int(my(q['ut'][1]) * n) - Y0; r = 26; W = [(A[y * w + x], y * w + x) for y in range(max(0, cy - r), min(h, cy + r)) for x in range(max(0, cx - r), min(w, cx + r)) if not hav[y, x]]; ut = max(W)[1]
    inne = utlop(ned, ut).reshape(h, w); km2 = float((inne * np.array([(40075.017 / n * math.cos(math.radians(la(y)))) ** 2 for y in range(h)])[:, None]).sum())
    print(navn, (w, h), 'utløp', round(lo(ut % w), 2), round(la(ut // w), 2), round(km2), 'km²', flush=True)
    P = flate(inne, w, h); ringer = [[(lo(x - .5), la(y - .5)) for x, y in r] for r in P]; vei = {}
    for d, (a, c) in q['drape'].items():
        i = (int(my(c) * n) - Y0) * w + int(mx(a) * n) - X0; v = [i]
        while ned[i] >= 0 and not hav.flat[i]: i = ned[i]; v.append(i)
        vei[d] = [(lo(j % w), la(j // w)) for j in v]; print('  dråpe', d, len(v), 'ender', [round(k, 2) for k in vei[d][-1]], 'i feltet' if inne.flat[v[0]] else 'UTENFOR')
    json.dump(dict(km2=round(km2), ringer=ringer, veier=vei), open(f'{RAA}/felt-{navn}.json', 'w'))
for n in sys.argv[1:] or FELT: main(n)
