"""Klipper ut Arabia av kartet og regner ut hvordan plata skal skyves for å lukke Rødehavet.
Rotasjonspol 34,6° N 18,1° E, samlet 6,7° (McKenzie, Davies og Molnar 1970)."""
import json, math, numpy as np; from PIL import Image, ImageDraw, ImageFilter; from terreng import *; from dekke import ne; from kartene import K; from lag import utsnitt, UT; from shapely.geometry import shape, box; from shapely.ops import unary_union
u = utsnitt(K['rodehavet']); im = Image.open(f'{UT}/rodehavet.webp').convert('RGB'); W, H = im.size
D = ne('ne_10m_admin_0_countries'); G = unary_union([shape(f['geometry']).buffer(0) for f in D['features'] if f['properties']['ADM0_A3'] in ('SAU', 'YEM', 'OMN', 'ARE', 'QAT', 'BHR', 'KWT', 'IRQ', 'JOR', 'SYR', 'SAH')])
G = G.buffer(.02).buffer(-.02); px = lambda lo, la: ((mx(lo) - u.x0) / (u.x1 - u.x0) * W, (my(la) - u.y0) / (u.y1 - u.y0) * H)
M = Image.new('L', (W * 2, H * 2)); d = ImageDraw.Draw(M)
for g in getattr(G, 'geoms', [G]):
    if g.area < .02: continue
    d.polygon([(2 * a, 2 * b) for a, b in (px(*p) for p in g.exterior.coords)], fill=255)
M = M.resize((W, H), Image.LANCZOS); kant = Image.new('RGB', (W, H), '#7a2f1c'); smal = M.filter(ImageFilter.MinFilter(5)); b = Image.composite(im, kant, smal); b.putalpha(M); b.save(f'{UT}/rodehavet-arabia.webp', quality=80, method=6)
h = Image.new('RGB', (W, H), '#dbe3e0'); h.putalpha(M); h.save(f'{UT}/rodehavet-hull.webp', quality=60, method=6)
def rot(lo, la, w, pol=(18.1, 34.6)):
    v = np.stack([np.cos(np.radians(la)) * np.cos(np.radians(lo)), np.cos(np.radians(la)) * np.sin(np.radians(lo)), np.sin(np.radians(la))]); p = np.array([math.cos(math.radians(pol[1])) * math.cos(math.radians(pol[0])), math.cos(math.radians(pol[1])) * math.sin(math.radians(pol[0])), math.sin(math.radians(pol[1]))])
    c, s = math.cos(math.radians(w)), math.sin(math.radians(w)); r = v * c + np.cross(p, v.T).T * s + p[:, None] * (p @ v) * (1 - c); return np.degrees(np.arctan2(r[1], r[0])), np.degrees(np.arcsin(r[2]))
P = np.array([(lo, la) for lo in np.linspace(35, 50, 12) for la in np.linspace(12.5, 30, 12) if G.contains(__import__('shapely').Point(lo, la))]).T; f = lambda lo, la: np.stack([(np.array([mx(x) for x in lo]) - u.x0) / (u.x1 - u.x0), (np.array([my(y) for y in la]) - u.y0) / (u.y1 - u.y0)])
A = f(*P); Q = np.vstack([A, np.ones(A.shape[1])]).T; ut = []
for t in np.linspace(0, 1, 9):
    B = f(*rot(*P, -6.7 * t)); (a, e), *_ = np.linalg.lstsq(Q, B.T, rcond=None)[0].T.tolist(), 0; ut.append([a[0], e[0], a[1], e[1], a[2], e[2]]); r = abs(Q @ np.array([a, e]).T - B.T).max()
print('avvik', r, ut[-1]); json.dump(dict(matriser=[[round(x, 5) for x in m] for m in ut]), open(f'{UT}/rodehavet-skyv.json', 'w'), separators=(',', ':'))
def vis(m):
    a, b, c, d, e, g = m; T = np.array([[a, c * W / H, e * W], [b * H / W, d, g * H], [0, 0, 1]]); I = np.linalg.inv(T); q = im.copy(); hh = Image.open(f'{UT}/rodehavet-hull.webp'); q.paste(hh, (0, 0), hh); br = Image.open(f'{UT}/rodehavet-arabia.webp').transform((W, H), Image.AFFINE, tuple(I[:2].ravel()), Image.BICUBIC); q.paste(br, (0, 0), br); return q
import sys
if len(sys.argv) > 1: s = Image.new('RGB', (1600, 667)); s.paste(vis(ut[4]).resize((800, 667)), (0, 0)); s.paste(vis(ut[-1]).resize((800, 667)), (800, 0)); s.save(sys.argv[1])
