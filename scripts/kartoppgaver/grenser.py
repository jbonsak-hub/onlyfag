"""Plategrenser fra kartlaget som resten av siden bruker (plategrenser.kmz, EarthRef)."""
import re, zipfile, os
from terreng import mx, my, lon
KMZ = os.path.join(os.path.dirname(__file__), '../../assets/geography/google-earth/plategrenser.kmz')
_L = None
def linjer():
    global _L
    if _L is None:
        d = zipfile.ZipFile(KMZ).read('doc.kml').decode('utf8', 'replace'); _L = []
        for p in re.findall(r'<Placemark\b[^>]*>([\s\S]*?)</Placemark>', d):
            m = re.search(r'<td>LABEL</td>\s*<td>(\w+)', p); t = m.group(1).lower() if m else 'other'; n = re.search(r'<name>(.*?)</name>', p)
            for c in re.findall(r'<LineString>[\s\S]*?<coordinates>([^<]+)</coordinates>', p):
                q = [tuple(map(float, s.split(',')[:2])) for s in c.split()]
                if len(q) > 1: _L.append((t, n.group(1) if n else '', q))
    return _L
def i_utsnitt(u, marg=.02):
    """Linjene som prosent av kartet, delt der de går ut av utsnittet."""
    ut = []; mid = lon((u.x0 + u.x1) / 2)
    for t, n, q in linjer():
        bit = []
        for lo, la in q:
            while lo - mid > 180: lo -= 360
            while lo - mid < -180: lo += 360
            a, b = u.pos(lo, la)
            if -marg <= a <= 1 + marg and -marg <= b <= 1 + marg: bit.append((round(a * 100, 2), round(b * 100, 2)))
            else:
                if len(bit) > 1: ut.append((t, n, bit))
                bit = []
        if len(bit) > 1: ut.append((t, n, bit))
    return ut
