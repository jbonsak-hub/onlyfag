"""Samler flater og linjer til Fagsamtale på globusen: data/flater.json.
Nedbørfelt kommer fra lag-nedborfelt.py. Isdekket er fra Milankovitch-modulen (MPI-ESM1-2-LR, LGM). Marin grense, løsmasser og berggrunn er NGUs data, som alt ligger på OnlyFag.
Kjør: RAA=/mappe/for/raadata python3 scripts/fagsamtale/lag-flater.py"""
import glob, gzip, json, math, os, re, sys
HER = os.path.dirname(os.path.abspath(__file__)); ROT = os.path.join(HER, '../..'); sys.path.insert(0, os.path.join(HER, '../kartoppgaver')); G = os.path.join(ROT, 'assets/geography'); UT = os.path.join(G, 'fagsamtale/data')
import numpy as np
from PIL import Image
from pyproj import Transformer
from shapely.geometry import LineString, MultiPolygon, Polygon, box, shape
from shapely.ops import transform, unary_union
from shapely.validation import make_valid
from terreng import RAA
T = Transformer.from_crs(25833, 4326, always_xy=True); FRA = Transformer.from_crs(4326, 25833, always_xy=True)
F = {}
def pakk(L):
    o = []; x = y = 0
    for a, b in L: u, v = round(a * 1e4), round(b * 1e4); o += [u - x, v - y]; x, y = u, v
    return o
def flate(navn, g, tol, minst=0, **ekstra):
    g = make_valid(g.simplify(tol)); P = [p for p in (g.geoms if hasattr(g, 'geoms') else [g]) if p.geom_type == 'Polygon' and p.area > minst]
    P.sort(key=lambda p: -p.area); F[navn] = dict(p=[[pakk(p.exterior.coords)] + [pakk(r.coords) for r in p.interiors if Polygon(r).area > minst] for p in P], **ekstra); print(navn, len(P), 'flater', len(json.dumps(F[navn])) // 1024, 'kB')
def linje(navn, L, tol, **ekstra): F[navn] = dict(l=1, p=[pakk(LineString(L).simplify(tol).coords)], **ekstra); print(navn, len(F[navn]['p'][0]) // 2, 'punkter')
# ---- nedbørfelt og dråper ----
TOL = dict(amazonas=.05, mississippi=.05, kongo=.05, ganges=.03, donau=.02, rhinen=.02, glomma=.008)
for n, t in TOL.items():
    f = json.load(open(f'{RAA}/felt-{n}.json')); r = f['ringer']; flate('felt-' + n, Polygon(r[0], r[1:]), t, t * t * 6, km2=f['km2'])
    for d, v in f['veier'].items(): linje('vei-' + d, v, t * .35)
# ---- vannskillet i Sør-Norge (fra kartoppgavene) ----
v = json.load(open(f'{G}/kartoppgaver/kart/sornorge-vann.json'))['vannskille']; k = json.load(open(f'{G}/kartoppgaver/kart/sornorge.json')); lo = lambda x: (k['x'][0] + x / 100 * (k['x'][1] - k['x'][0])) * 360 - 180; la = lambda y: math.degrees(math.atan(math.sinh(math.pi * (1 - 2 * (k['y'][0] + y / 100 * (k['y'][1] - k['y'][0]))))))
linje('vannskille-norge', [(lo(a), la(b)) for a, b in v], .004)
# ---- isdekket i siste istid ----
from rasterio import features
from rasterio.transform import from_origin
from scipy.ndimage import gaussian_filter
I = np.asarray(Image.open(f'{G}/milankovitch/is.webp').convert('RGB'), 'f4'); h, w = I.shape[:2]; g = I[..., 1]; land = unary_union([make_valid(shape(f['geometry'])) for f in json.load(open(f'{RAA}/ne_10m_land.json'))['features']])
m = gaussian_filter((g <= 221).astype('f4'), 1.6) > .5; m[int(h * .5):] = False
P = [shape(s) for s, x in features.shapes(m.astype('u1'), mask=m, transform=from_origin(-180, 90, 360 / w, 180 / h))]; P = [p.buffer(.35).buffer(-.35) for p in P if p.area > 6]
flate('is-lgm', MultiPolygon([q for p in P for q in (p.geoms if hasattr(p, 'geoms') else [p])]), .09, 4)
# ---- NGU ----
def ngu(mappe, b, velg=lambda p: True):
    X, Y = zip(*[FRA.transform(a, c) for a in np.linspace(b[0], b[2], 9) for c in (b[1], b[3])]); K = box(*[f(v) for f, v in ((min, X), (min, Y), (max, X), (max, Y))]); ut = []
    for x in range(int(K.bounds[0] // 5e4), int(K.bounds[2] // 5e4) + 1):
        for y in range(int(K.bounds[1] // 5e4), int(K.bounds[3] // 5e4) + 1):
            for f in glob.glob(f'{G}/{mappe}/tiles/{x}_{y}.json*'):
                j = json.loads((gzip.open if f.endswith('gz') else open)(f).read()); ut += [make_valid(shape(e['geometry'])).intersection(K) for e in j['features'] if velg(e['properties'])]
    return transform(T.transform, unary_union([u for u in ut if not u.is_empty]).buffer(12).buffer(-12)).intersection(box(*b))
MG = 'marine-limit/data/detail'; LM = 'geology/data/superficial-detail'
hav = lambda p: 'av- og fjord' in p['label'] or 'arin' in p['label']; elv = lambda p: 'reelv' in p['label']
flate('mg-romerike', ngu(MG, (10.2, 59.6, 12.2, 60.7)), .0011, 1.2e-5); flate('mg-trondelag', ngu(MG, (8.6, 62.7, 12.9, 64.7)), .0026, 8e-5)
# Hele Østlandet: oversiktsdata over marin grense. Smale rygger og sund lukkes, så feltet er lett å se på avstand.
O = box(8.5, 58.6, 12.8, 61.5); g = unary_union([make_valid(shape(f['geometry'])).intersection(O) for f in json.load(open(f'{G}/marine-limit/data/under-marine-limit.geojson'))['features'] if shape(f['geometry']).intersects(O)])
flate('mg-ostlandet', g.buffer(.0022).buffer(-.0022), .0016, 3e-5)
flate('leire-romerike', ngu(LM, (10.45, 59.75, 11.9, 60.5), hav), .0007, 5e-6); flate('sand-romerike', ngu(LM, (10.85, 60.05, 11.5, 60.45), elv), .0006, 2e-6)
flate('leire-trondelag', ngu(LM, (9.4, 62.9, 12.6, 64.5), hav), .002, 6e-5)
b = json.loads(gzip.open(f'{G}/geology/data/bedrock-overview.json.gz').read())['features']; OSLO = box(*[c for p in (FRA.transform(8.9, 58.8), FRA.transform(11.4, 61.2)) for c in p]); L = []
for e in b:
    a = re.search(r'(\d+)(?:–\d+)? Ma', e['properties']['description']); s = make_valid(shape(e['geometry']))
    if a and int(a[1]) <= 320 and s.intersects(OSLO): L.append(s.intersection(OSLO)) # Karbon og perm: larvikitt, rombeporfyr, basalt, syenitt og granitt
flate('oslofeltet', transform(T.transform, unary_union(L).buffer(60).buffer(-60)), .002, 2e-4)
json.dump(F, open(f'{UT}/flater.json', 'w'), separators=(',', ':')); print(os.path.getsize(f'{UT}/flater.json') // 1024, 'kB')
