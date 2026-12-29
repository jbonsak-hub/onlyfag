"""Tegner kartene og skriver høyderutenett: python lag.py [id ...]"""
import gzip, json, os, sys, time
import numpy as np
from PIL import Image
from terreng import *; from relieff import *; from dekke import *; from grenser import i_utsnitt; from kartene import K, ATLAS, DYP
UT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../assets/geography/kartoppgaver/kart')
def utsnitt(k):
    if 'boks' in k:
        a, b, c, d = k['boks']; u = Utsnitt(0, 0, 1); u.x0, u.x1, u.y0, u.y1 = mx(a), mx(c), my(d), my(b); u.km = 40075; return u
    return Utsnitt(*k['p'], k['km'], k.get('forhold', 1.2))
def rutenett(H, f, w=420):
    """Høyder som delta-kodet int16 i desimeter/meter, gzip."""
    from scipy.ndimage import zoom
    s = w / H.shape[1]; h = round(H.shape[0] * s); a = np.asarray(Image.fromarray(H).resize((w, h), Image.BOX if s < 1 else Image.BICUBIC)); e = .1 if a.max() - a.min() < 3000 else 1.
    q = np.round(a / e).astype('i4'); d = np.diff(q, axis=1, prepend=0).astype('<i2'); b = d.tobytes(); b = np.frombuffer(b, 'u1').reshape(-1, 2).T.tobytes()
    open(f, 'wb').write(gzip.compress(b, 9, mtime=0)); return dict(w=w, h=h, e=e)
def satellittkart(u, w, H, m, vann=False):
    """Sentinel-2 med skygge fra terrenget, i samme fargetone som utsiktsbildene."""
    from utsikt import blatt, satellitt
    P = (H / m).astype('f4'); h = H.shape[0]; T = satellitt(u, w, h, 13 if m > 8 else 14) ** 2.2
    if vann: T = blatt(T, u, w, h)
    lyss = .42 * himmel(P, 12, 120)[..., None] * np.array([.96, .98, 1.04]) + .9 * (lys(P, 315, 42) * (.35 + .65 * skygge(P, 315, 42, 300)))[..., None] * np.array([1.06, 1., .9])
    grå = T.mean(-1, keepdims=True); T = np.clip(grå + (T - grå) * 1.05, 0, 1) * lyss; l = T.mean(-1)
    T = T * (.26 / max(1e-3, float(np.exp(np.log(l + 1e-3).mean())))) ** .85
    return (np.clip(1 - np.exp(-T * 1.3), 0, 1) ** (1 / 2.2) * 255).astype('u1')
def landegrenser(B, u, hav):
    from PIL import ImageDraw; from scipy.ndimage import binary_dilation
    h, w = B.shape[:2]; M = Image.new('L', (w * 2, h * 2)); t = ImageDraw.Draw(M); n = max(2, round(w / 700)) + 1
    for f in json.load(open(f'{RAA}/ne_10m_admin_0_countries.json'))['features']:
        g = f['geometry']
        for P in g['coordinates'] if g['type'] == 'MultiPolygon' else [g['coordinates']]:
            for d in (0, 1):
                L = [((mx(a) + d - u.x0) / (u.x1 - u.x0) * w * 2, (my(max(-84, min(84, b))) - u.y0) / (u.y1 - u.y0) * h * 2) for a, b in P[0]]
                if any(0 <= x < w * 2 and 0 <= y < h * 2 for x, y in L): t.line(L, fill=255, width=n)
    m = np.asarray(M.resize((w, h), Image.BOX), 'f4') / 255 * ~binary_dilation(hav, iterations=4) * .62
    return (B * (1 - m[..., None]) + np.array([52, 38, 34]) * m[..., None]).astype('u1')
def ferdig(n, k, u, w, H, B):
    ute = n.startswith('u-'); Image.fromarray(B).save(f'{UT}/{n}.webp', quality=70 if ute else 82, method=6)
    d = dict(b=w, h=H.shape[0], x=[u.x0, u.x1], y=[u.y0, u.y1])
    if not ute: d.update(hoyder=rutenett(H, f'{UT}/{n}.bin', 720 if n in ('verden', 'romerike') else 420))
    if k.get('grenser'): d['grenser'] = i_utsnitt(u)
    json.dump(d, open(f'{UT}/{n}.json', 'w'), separators=(',', ':'))
def lag(n):
    t = time.time(); k = K[n]; u = utsnitt(k); w = k.get('w', 1600); H, z = dem(u.x0, u.y0, u.x1, u.y1, w); h = H.shape[0]
    m = u.meter(w); vann = bre = None; hav = k.get('hav', True)
    if k.get('ne'):
        L = maske(u, w, h, 'ne_10m_land'); hav = L < .5; vann = maske(u, w, h, 'ne_10m_lakes'); bre = maske(u, w, h, 'ne_10m_glaciated_areas') * L
        H2 = np.where(hav, np.minimum(H, -5), np.maximum(H, 0))
    elif k.get('wc'):
        C = klasser(u, w, h); r, a = k.get('bre', (4, 1500)); vann = rens(C, [80], 0, 60); bre = rens(C, [70], r, a); hav = False; H2 = H
    else: H2 = H
    if k.get('sat'): ferdig(n, k, u, w, H2, satellittkart(u, w, H, m, k.get('fjord'))); print(n, 'z', z, H.shape, round(time.time() - t, 1), 's'); return
    q = H2[~hav] if hav is not False and hav is not True else H2[H2 > 0] if hav is True else H2
    lav = k.get('lav', max(0, float(np.percentile(q, .5))) if k.get('wc') or hav is False else 0); topp = k.get('topp', float(np.percentile(q, 99.8)))
    B = tegn(H2, m, k.get('over', 1), lav, topp, hav=hav, vann=vann, bre=bre, farger=ATLAS, dyp=[(a / k.get('dyp', 1), f) for a, f in DYP], glatt=k.get('glatt', 0))
    os.makedirs(UT, exist_ok=True); ferdig(n, k, u, w, H2, landegrenser(B, u, hav) if k.get('land') else B); print(n, 'z', z, H.shape, round(float(H.min())), round(float(H.max())), os.path.getsize(f'{UT}/{n}.webp') // 1024, 'kB', round(time.time() - t, 1), 's', flush=True)
if __name__ == '__main__':
    for n in sys.argv[1:] or K: lag(n)
