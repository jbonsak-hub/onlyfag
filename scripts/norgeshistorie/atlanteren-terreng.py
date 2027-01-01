"""Terreng og satellittbilde til Atlanterhavet i filmen om Norges geologiske historie (assets/geography/norgeshistorie/atlanteren.js).

Blokka har origo ved Stad. x-aksen peker bort fra Kapp Brewster på Grønland, z peker mot den som ser (sørvestover). Alt er i km.
Grønland er flyttet 1105 km mot Norge, slik at avstanden mellom Stad og Kapp Brewster blir 384 km, som for 56 millioner år siden.

Filene atlanteren-land.bin og atlanteren-foer.bin har to rutenett etter hverandre (Grønland, så Norge), Int16 i meter, radvis differansekodet og gzip-pakket:
  land: høyder og havdyp i dag.  foer: et enkelt landskap uten fjorder, med grunt hav mellom landene.
atlanteren-land.webp er satellittbildet for begge land i den samme stillingen. Øverste rad er bakerst.

  Høyder: Terrain Tiles (Tilezen/Mapzen), åpne data på AWS.  Bilde: Sentinel-2 cloudless 2024 av EOX (Copernicus Sentinel-data)
Bruk: RAA=<mappe for nedlastede fliser> python atlanteren-terreng.py
"""
import math, os, sys
import numpy as np
from PIL import Image
from scipy.ndimage import binary_closing, binary_dilation, distance_transform_edt, gaussian_filter, label, map_coordinates, maximum_filter, zoom
HER = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HER, '..', 'geofarer'))
import utsnitt as U
UT = os.path.join(HER, '..', '..', 'assets/geography/norgeshistorie')
A = math.radians(137.6022); LA0, LO0 = math.radians(62.2), math.radians(5.1); FLYTT = 1105
Z = (-760, 12); DEL = {'G': (-640, -230), 'N': (-500, 400)}; DX, DZ = 2.8, 3.0; LX, LZ = 12, 12

def ll(X, Z):
    o = X * math.sin(A) + Z * math.cos(A); n = X * math.cos(A) - Z * math.sin(A); r = np.hypot(o, n); r = np.where(r == 0, 1e-9, r); c = r / 6371
    la = np.arcsin(np.cos(c) * math.sin(LA0) + n * np.sin(c) * math.cos(LA0) / r); lo = LO0 + np.arctan2(o * np.sin(c), r * math.cos(LA0) * np.cos(c) - n * math.sin(LA0) * np.sin(c)); return np.degrees(la), np.degrees(lo)
def nett(x0, x1, z0, z1, dx, dz): return np.meshgrid(np.linspace(x0, x1, round((x1 - x0) / dx) + 1), np.linspace(z0, z1, round((z1 - z0) / dz) + 1))
def skive(r): y, x = np.mgrid[-r:r + 1, -r:r + 1]; return x * x + y * y <= r * r

ferdig, foer, bilder = [], [], {}
for navn, (x0, x1) in DEL.items():
    f = -FLYTT if navn == 'G' else 0; kant = 60
    X, Y = nett(x0 - kant, x1 + kant, Z[0] - kant, Z[1] + kant, 1, 1); la, lo = ll(X + f, Y); h = U.prov(U.DEM, 'dem', 7, la, lo, .9)
    vann = h < 1.5; nr, _ = label(vann); stor = np.bincount(nr.ravel()); vann = vann & (stor[nr] > 400)
    # Fjordene er smale. En rute blir vann når en tredel av den er vann
    andel = gaussian_filter(vann.astype('f4'), 1.1); H = np.where(andel > .36, np.minimum(np.where(vann, h, 0), -140 * np.clip(andel * 1.6, 0, 1)), np.maximum(gaussian_filter(np.where(vann, 20, h), .9), 8))
    # Landet før fjordene: hullene fylles, så jevnes alt ut
    land = binary_closing(~vann, skive(14)) | ~vann; nr, _ = label(land); stor = np.bincount(nr.ravel()); land = land & (stor[nr] > 900); d = distance_transform_edt(land) - distance_transform_edt(~land); d = gaussian_filter(d, 5)
    hs = gaussian_filter(maximum_filter(np.where(vann, 0, h), footprint=skive(9)), 11); my = lambda a, b, v: (lambda u: u * u * (3 - 2 * u))(np.clip((v - a) / (b - a), 0, 1))
    F = np.where(d > 0, 25 + .6 * hs * my(0, 55, d), -18 - 190 * my(0, 130, -d))
    def ta(B, dx, dz): gx, gz = nett(x0, x1, *Z, dx, dz); return map_coordinates(B, [gz - (Z[0] - kant), gx - (x0 - kant)], order=1)
    a, b = ta(H, DX, DZ), ta(F, LX, LZ); print(navn, 'land', a.shape, a.min().round(), a.max().round(), 'foer', b.shape, b.min().round(), b.max().round()); ferdig.append(U.pakk(a)); foer.append(U.pakk(b))
    bilder[navn] = (x0, x1, f, land, kant)
def skriv(navn, deler):
    import gzip; ut = gzip.compress(b''.join(gzip.decompress(d) for d in deler), 9, mtime=0); open(f'{UT}/{navn}', 'wb').write(ut); print(navn, len(ut) // 1024, 'kB')
skriv('atlanteren-land.bin', ferdig); skriv('atlanteren-foer.bin', foer)

# Satellittbildet: Grønland til venstre for delet, Norge til høyre. Åpent hav fylles med fargen på nærmeste kyst, så kysten blir ren
px = .72; x0, x1 = DEL['G'][0], DEL['N'][1]; X, Y = nett(x0, x1, *Z, px, px); delt = -430 + 90 * np.clip((Y + 250) / 250, 0, 1); B = np.zeros(X.shape + (3,), 'f4'); L = np.zeros(X.shape, bool)
for navn, (a, b, f, land, kant) in bilder.items():
    her = X < delt if navn == 'G' else X >= delt; la, lo = ll(X + f, Y); S = U.lys(U.prov(U.SAT, 'sat', 7, la, lo, .3), {'lys': 1.0} if navn == 'G' else {}); S = S if S.max() > 2 else S * 255; B[her] = S[her]
    l = map_coordinates(land.astype('f4'), [Y - (Z[0] - kant), X - (a - kant)], order=1, mode='nearest') > .5; L[her] = l[her]
i = distance_transform_edt(~L, return_distances=False, return_indices=True); fyll = B[i[0], i[1]]; fyll = np.stack([gaussian_filter(fyll[..., k], 4) for k in range(3)], -1); B = np.where(L[..., None], B, fyll)
im = Image.fromarray(np.clip(B, 0, 255).astype('u1')); im.save(f'{UT}/atlanteren-land.webp', quality=72, method=6); print('bilde', im.size, os.path.getsize(f'{UT}/atlanteren-land.webp') // 1024, 'kB')
