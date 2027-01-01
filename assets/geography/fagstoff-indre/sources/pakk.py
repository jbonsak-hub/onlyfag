"""Gjør de ferdig tegnede bildene klare for nettsiden: riktig bredde og passe komprimering.
   python pakk.py mappe-med-tegnede-bilder ../bilder [navn …]   Uten navn tas alle i tabellen.
   Skriptene som tegner, lagrer med høy kvalitet. Pakk alltid fra dem, ikke fra bilder/, ellers blir bildene dårligere for hver gang."""
import sys, pathlib
from PIL import Image
# navn: (bredde, kvalitet). Navn som slutter på -, gjelder alle bildene som begynner slik
TABELL = {'snitt': (1960, 80), 'verden': (1340, 74), 'klode': (960, 81), 'alder': (1060, 77), 'pangea': (1280, 69), 'kretslop': (1118, 78), 'utbrudd': (1020, 77), 'grense-': (918, 79), 'skjelv': (1007, 80), 'tsunami': (1007, 80), 'skjold': (884, 79), 'strato': (884, 79), 'lupe': (720, 80), 'soyle-': (520, 80), 'norge-': (600, 79),
          'granitt': (360, 80), 'basalt': (360, 80), 'sandstein': (360, 80), 'kalkstein': (360, 80), 'gneis': (360, 80), 'marmor': (360, 80), 'liter-': (180, 82)}
fra, til, *navn = sys.argv[1:]; fra, til = pathlib.Path(fra), pathlib.Path(til); sum_ = 0
for f in sorted(fra.glob('*.webp')) + sorted(fra.glob('*.png')):
    n = f.stem; v = TABELL.get(n) or TABELL.get(n.split('-')[0] + '-')
    if not v or navn and n not in navn: continue
    im = Image.open(f); b, q = v
    if im.width > b: im = im.resize((b, round(im.height * b / im.width)), Image.LANCZOS)
    ut = til / (n + '.webp'); im.save(ut, quality=q, method=6, alpha_quality=90); sum_ += ut.stat().st_size; print(f'{n:20} {im.width} × {im.height}  {ut.stat().st_size / 1024:5.0f} kB')
print(f'til sammen {sum_ / 1e6:.2f} MB')
