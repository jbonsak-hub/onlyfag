"""Bilder til oppgavene: havis sett rett over Nordpolen og flater med ulik albedo. python bilder.py is|flater"""
import datetime as dt, os, sys
import numpy as np
from PIL import Image, ImageEnhance
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '../kartoppgaver'))
UT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../assets/geography/klimaoppgaver/bilder'); os.makedirs(UT, exist_ok=True)
G3 = '/tmp/claude-0/s/511481469242/scratchpad/g3d/cache'
def polar(n=1200, km=3300):
    """Lengde- og breddegrad for et kvadrat midt på Nordpolen, med 0-meridianen nedover."""
    y, x = (np.mgrid[0:n, 0:n] + .5) / n * 2 - 1; r = np.hypot(x, y) * km / 6371; return np.degrees(np.arctan2(x, y)), 90 - 2 * np.degrees(np.arctan(r / 2))
def hent(a, lo, la, bredde=360.):
    """Bilineær avlesing av et globalt felt med rader fra 90° N og kolonner fra 180° V."""
    from scipy.ndimage import map_coordinates
    h, w = a.shape[:2]; X = ((lo + 180) % 360) / 360 * w - (.5 if h * 2 == w else 0); Y = (90 - la) / 180 * (h if h * 2 == w else h - 1) - (.5 if h * 2 == w else 0)
    f = lambda b: map_coordinates(b, [Y, X], order=1, mode='nearest'); return f(a.astype('f4')) if a.ndim == 2 else np.stack([f(a[..., i].astype('f4')) for i in range(a.shape[2])], -1)
def havis():
    from era5 import felt
    Image.MAX_IMAGE_PIXELS = None; import glob
    J = Image.open(os.path.join(UT, '../../global-circulation/data/season-2.webp')).convert('RGB'); J = np.asarray(J); print('juli', J.shape)
    lo, la = polar(); K = hent(J, lo, la) / 255
    N = np.load(f"{os.environ['KLIMALAGER']}/havmaske.npy") if os.path.exists(f"{os.environ['KLIMALAGER']}/havmaske.npy") else None
    if N is None: N = np.isnan(felt('sea_surface_temperature', dt.datetime(2020, 9, 15))).astype('f4'); np.save(f"{os.environ['KLIMALAGER']}/havmaske.npy", N)
    land = hent(N, lo, la) > .5; hav = np.array([.07, .2, .36]); W = np.cos(np.radians(90 - np.arange(721) / 4))[:, None] * (111.2 / 4) ** 2
    for y, m, d in ((1984, 9, 16), (2026, 9, 12)):
        A = np.mean([np.nan_to_num(felt('sea_ice_cover', dt.datetime(y, m, d) + dt.timedelta(days=q))) for q in (-1, 0, 1)], 0); I = hent(A, lo, la)
        print(y, m, 'utbredelse', round(float(((A > .15) * W)[:360].sum()) / 1e6, 2), 'mill. km2')
        t = np.clip((I - .12) / .35, 0, 1)[..., None]; is_ = .82 + .16 * np.clip(I, 0, 1)[..., None]; B = hav * (1 - t) + is_ * np.array([.95, .985, 1]) * t; B = np.where(land[..., None], np.clip(K * 1.15 + .03, 0, 1), B)
        Image.fromarray((np.clip(B, 0, 1) * 255).astype('u1')).save(f'{UT}/is-{y}-{m:02d}.webp', quality=82, method=6)
def nasa(mappe):
    '''Bilder fra NASA (se KILDER.html), beskåret og skalert.'''
    Image.MAX_IMAGE_PIXELS = None; ap = lambda f: Image.open(f'{mappe}/{f}').convert('RGB')
    def ut(b, navn, w): b.resize((w, round(w * b.height / b.width)), Image.LANCZOS).save(f'{UT}/{navn}.webp', quality=80, method=6); print(navn, os.path.getsize(f'{UT}/{navn}.webp') // 1024, 'kB')
    ut(ap('front.jpg').crop((0, 600, 4703, 4520)), 'fronter', 1600); ut(ap('lavtrykk.jpg').crop((0, 60, 2160, 1860)), 'lavtrykk', 1500)
    for y in (1975, 1986, 2001): ut(ImageEnhance.Color(ap(f'top{y}.jpg').crop((1021, 0, 2333, 1640)).point(lambda v: round(255 * (v / 255) ** .55))).enhance(.6), f'rondonia-{y}', 900)  # lysere, så hogsten synes. Årstallet nede til venstre i originalen er klippet bort, ellers ville det vist svaret.
def flater():
    '''Fire flater sett rett ovenfra, Sentinel-2.'''
    from terreng import Utsnitt; from utsikt import satellitt
    for navn, p, km in (('is', (-40.0, 72.5), 12), ('sand', (15.05, -24.75), 12), ('skog', (-62.2, -3.9), 12), ('hav', (5.9, 57.6), 12)):
        T = satellitt(Utsnitt(*p, km, 1.5), 900, 600, 13); print(navn, T.mean((0, 1)).round(2)); Image.fromarray((T * 255).astype('u1')).save(f'{UT}/flate-{navn}.webp', quality=80, method=6)
if __name__ == '__main__': {'is': havis, 'flater': flater, 'nasa': lambda: nasa(sys.argv[2])}[sys.argv[1]]()
