"""Innsjøer og store elver i 3D-blokkene fra Oslo og Sogn: et gråtonebilde der hvitt er vann.

Høydedataene har ikke dyp i innsjøene, og på satellittbildet er de svarte eller brune. Uten denne maska ser de ut som tørre groper når havet har trukket seg tilbake.
Innsjøer er helt flate i høydedataene. Elver er nesten flate og svarte på satellittbildet.

Bruk: RAA=<mappe for nedlastede fliser> python innsjoer.py
"""
import os, sys
import numpy as np
from PIL import Image, ImageDraw
from scipy.ndimage import binary_closing, binary_dilation, gaussian_filter, label, maximum_filter, minimum_filter
HER = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HER, '..', 'geofarer'))
from utsnitt import DEM, SAT, STEDER, prov, punkter
UT = os.path.join(HER, '..', '..', 'assets/geography/norgeshistorie/data')
# Der elva er smal og går mellom bratte bredder, følger maska en strek langs den mørke stripa på bildet (bildepunkter)
GLOMMA = [(1026, 428), (1044, 416), (1056, 402), (1070, 386), (1080, 368), (1094, 352), (1110, 338)]; VORMA = [(1113, -2), (1120, 12), (1134, 28), (1142, 46), (1146, 68), (1156, 90), (1168, 106), (1184, 120), (1204, 128), (1218, 138)]
# bredde på bildet, hvor mørkt vannet er i innsjøer og elver (0–255), minste antall bildepunkter for innsjøer og for elver. Ved Oslo er også skogen mørk, så der må elvene være lange. I Sogn er alt mørkt på snaufjellet vann.
VALG = {'oslo': dict(w=1400, sjo=16, elv=15, minst=14, lang=420, streker=[GLOMMA, VORMA]), 'sogn': dict(w=1400, sjo=28, elv=24, minst=12, lang=12)}

def deler(M, minst):
    L, n = label(M, np.ones((3, 3))); A = np.bincount(L.ravel()); A[0] = 0; return (A >= minst)[L]

for navn, v in VALG.items():
    u = STEDER[navn]; w = v['w']; q = round(w * u['b'] / u['l']); la, lo = punkter(u, w, q); B = gaussian_filter(prov(SAT, 'sat', u['zs'], la, lo).mean(-1), .7)
    h = prov(DEM, 'dem', u['zd'], la, lo); flat = maximum_filter(h, 3) - minimum_filter(h, 3); jevn = flat < .35
    stor = deler(jevn & (B < 60), 900) # store innsjøer, også når vannet er brunt av leire
    sjo = deler(jevn & (B < v['sjo']), v['minst']); elv = deler((B < v['elv']) & (flat < 9), v['lang'])
    strek = Image.new('L', (w, q)); [ImageDraw.Draw(strek).line(p, 255, 11) for p in v.get('streker', [])]
    M = binary_dilation(stor | sjo, iterations=1) & (B < 60) | elv | (np.asarray(strek) > 0) & (B < 22); M = binary_closing(M, np.ones((2, 2))) & (h > 3) # havet tegnes for seg
    G = np.clip(gaussian_filter(M.astype('f4'), .7) * 255, 0, 255).astype('u1')
    f = f'{UT}/{navn}-vann.png'; Image.fromarray(G // 36 * 36).save(f, optimize=True); print(navn, w, q, f'{M.mean() * 100:.1f} % vann', os.path.getsize(f) // 1024, 'kB')
