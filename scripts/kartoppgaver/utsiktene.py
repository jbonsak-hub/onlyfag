"""Utsiktsbildene til «Hvor står du?» (utsikt/) og «Hvem har formet landskapet?» (bilder/): python utsiktene.py [id ...]"""
import os, sys; from utsikt import utsikt; from PIL import Image
M = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../assets/geography/kartoppgaver')
ark = dict(z=14, kilde='ark', vann=True, disig=70000, berg=.8)
# lengde, bredde, meter over bakken, retning, resten
UTSIKT = {
 'matterhorn': (7.785, 45.984, 120, 262, dict(ned=2, km=22, z=14, az=140, el=36, kilde='glo', disig=70000, berg=.45)),
 'geiranger': (7.262, 62.103, 1000, 284, dict(ned=14, km=18, az=150, el=45, **ark)),
 'dodsdalen': (-116.70, 36.18, 1100, 275, dict(ned=11, km=30, z=14, az=150, el=38)),
 'grandcanyon': (-112.13, 36.055, 700, 35, dict(ned=17, km=22, z=14, az=270, el=44, disig=70000)),
 'besseggen': (8.745, 61.5035, 350, 262, dict(ned=17, km=13, az=230, el=40, **ark)),
}
BILDER = {
 'udal': (7.835, 62.445, 1100, 335, dict(ned=15, km=15, az=110, el=42, **ark)),
 'fjord': (7.262, 62.103, 1100, 284, dict(ned=15, km=16, az=150, el=45, **ark)),
 'botn': (19.95, 69.62, 1300, 20, dict(ned=16, km=14, az=120, el=38, **ark)),
 'morene': (-16.418, 63.921, 620, 318, dict(ned=17, km=9, az=60, el=22, **{**ark, 'berg': .5})),
 'vdal': (-115.50, 45.42, 900, 60, dict(ned=16, km=14, z=14, az=130, el=45, disig=60000, vann=True)),
 'vifte': (-116.80, 36.20, 2900, 268, dict(ned=19, km=24, z=14, az=160, el=36, disig=90000)),
 'kaldera': (-122.10, 42.825, 4300, 0, dict(ned=26, km=26, z=14, az=250, el=38, disig=90000, vann=True, berg=.3)),
 'canyon': (-112.13, 36.055, 900, 20, dict(ned=17, km=20, z=14, az=250, el=40, disig=70000)),
}
def liten(f): Image.open(f).convert('RGB').resize((640, 427), Image.LANCZOS).save(f.replace('.webp', '-l.webp'), quality=78, method=6)
if __name__ == '__main__':
    for mappe, A, f in (('utsikt', UTSIKT, 1.6), ('bilder', BILDER, 1.5)):
        os.makedirs(f'{M}/{mappe}', exist_ok=True)
        for k in sys.argv[1:] or A:
            if k not in A: continue
            a = A[k]; ut = f'{M}/{mappe}/{k}.webp'; utsikt(ut, *a[:4], W=1500, forhold=f, n=4000, **a[4])
            if mappe == 'bilder': liten(ut)
