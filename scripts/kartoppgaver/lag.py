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
def lag(n):
    t = time.time(); k = K[n]; u = utsnitt(k); w = k.get('w', 1600); H, z = dem(u.x0, u.y0, u.x1, u.y1, w); h = H.shape[0]
    m = u.meter(w); vann = bre = None; hav = k.get('hav', True)
    if k.get('ne'):
        L = maske(u, w, h, 'ne_10m_land'); hav = L < .5; vann = maske(u, w, h, 'ne_10m_lakes'); bre = maske(u, w, h, 'ne_10m_glaciated_areas') * L
        H2 = np.where(hav, np.minimum(H, -5), np.maximum(H, 0))
    elif k.get('wc'):
        C = klasser(u, w, h); r, a = k.get('bre', (4, 1500)); vann = rens(C, [80], 0, 60); bre = rens(C, [70], r, a); hav = False; H2 = H
    else: H2 = H
    q = H2[~hav] if hav is not False and hav is not True else H2[H2 > 0] if hav is True else H2
    lav = k.get('lav', max(0, float(np.percentile(q, .5))) if k.get('wc') or hav is False else 0); topp = k.get('topp', float(np.percentile(q, 99.8)))
    B = tegn(H2, m, k.get('over', 1), lav, topp, hav=hav, vann=vann, bre=bre, farger=ATLAS, dyp=[(a / k.get('dyp', 1), f) for a, f in DYP], glatt=k.get('glatt', 0))
    os.makedirs(UT, exist_ok=True); Image.fromarray(B).save(f'{UT}/{n}.webp', quality=82, method=6)
    d = dict(b=w, h=h, x=[u.x0, u.x1], y=[u.y0, u.y1], hoyder=rutenett(H2, f'{UT}/{n}.bin', 720 if n == 'verden' else 420))
    if k.get('grenser'): d['grenser'] = i_utsnitt(u)
    json.dump(d, open(f'{UT}/{n}.json', 'w'), separators=(',', ':')); print(n, 'z', z, H.shape, round(float(H.min())), round(float(H.max())), os.path.getsize(f'{UT}/{n}.webp') // 1024, 'kB', os.path.getsize(f'{UT}/{n}.bin') // 1024, 'kB', round(time.time() - t, 1), 's', flush=True)
if __name__ == '__main__':
    for n in sys.argv[1:] or K: lag(n)
