"""Utsiktsbildene: python utsiktene.py [id ...]"""
import os, sys; from utsikt import utsikt
UT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../assets/geography/kartoppgaver/utsikt')
# lengde, bredde, meter over bakken, retning, resten
A = {
 'geiranger': (7.262, 62.103, 1000, 284, dict(ned=13, km=24, az=150, el=42)),
 'matterhorn': (7.785, 45.984, 60, 262, dict(ned=2, km=26, az=140, el=36)),
 'dodsdalen': (-116.70, 36.18, 1100, 275, dict(ned=11, km=30, az=150, el=38)),
 'lauterbrunnen': (7.913, 46.612, 800, 187, dict(ned=12, km=22, az=100, el=50)),
 'grandcanyon': (-112.13, 36.055, 700, 35, dict(ned=17, km=26, az=270, el=40, fov=66)),
}
if __name__ == '__main__':
    os.makedirs(UT, exist_ok=True)
    for k in sys.argv[1:] or A: a = A[k]; utsikt(f'{UT}/{k}.webp', *a[:4], W=1400, **a[4])
