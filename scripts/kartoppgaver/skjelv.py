"""Jordskjelv M5+ 1994–2023 (USGS) fra kartlaget siden alt bruker: punkter i kartet og dybdesnitt langs en linje."""
import re, zipfile, os, json, math, sys, numpy as np; from terreng import *; from kartene import K; from lag import utsnitt, UT
KMZ = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../assets/geography/google-earth/jordskjelv-m5-1994-2023.kmz')
def alle():
    f = f'{RAA}/skjelv.npy'
    if os.path.exists(f): return np.load(f)
    d = zipfile.ZipFile(KMZ).read('doc.kml').decode('utf8', 'replace'); ut = []
    for p in re.findall(r'<Placemark\b[^>]*>([\s\S]*?)</Placemark>', d):
        a = re.search(r'<Point\b[^>]*>[\s\S]*?<coordinates>([^<]+)</coordinates>', p); b = re.search(r'<dt>Depth</dt><dd>([-\d.]+)\s*km', p)
        if a and b: lo, la = map(float, a.group(1).split(',')[:2]); ut.append((lo, la, max(0, float(b.group(1)))))
    A = np.array(ut); np.save(f, A); return A
def snitt(A, fra, til, bredde):
    """Avstand langs storsirkelen og dybde for skjelv innenfor bredde km fra linja."""
    def v(lo, la): lo, la = np.radians(lo), np.radians(la); return np.stack([np.cos(la) * np.cos(lo), np.cos(la) * np.sin(lo), np.sin(la)], -1)
    a, b = v(*fra), v(*til); n = np.cross(a, b); n /= np.linalg.norm(n); P = v(A[:, 0], A[:, 1]); av = np.degrees(np.arcsin(P @ n)) * 111.19; t = np.cross(n, a); s = np.degrees(np.arctan2(P @ t, P @ a)) * 111.19; L = math.degrees(math.acos(np.clip(a @ b, -1, 1))) * 111.19
    m = (abs(av) < bredde) & (s > 0) & (s < L); return round(L), [[round(float(x)), round(float(d))] for x, d in zip(s[m], A[m, 2])]
SNITT = {'andes': ((-73.5, -21.5), (-62.0, -21.5), 120), 'japan': ((131.0, 41.6), (146.2, 38.6), 120), 'tonga': ((177.5, -17.6), (-171.2, -20.6), 90)}
if __name__ == '__main__':
    A = alle(); print(len(A))
    for k, (f, t, b) in SNITT.items():
        u = utsnitt(K[k]); L, S = snitt(A, f, t, b); m = lon((u.x0 + u.x1) / 2); lo = (A[:, 0] - m + 180) % 360 - 180 + m; U = (lo / 360 + .5 - u.x0) / (u.x1 - u.x0); W = (np.array([my(x) for x in np.clip(A[:, 1], -85, 85)]) - u.y0) / (u.y1 - u.y0); i = (U > 0) & (U < 1) & (W > 0) & (W < 1)
        Q = [[round(float(a * 100), 1), round(float(c * 100), 1), int(d)] for a, c, d in zip(U[i], W[i], A[i, 2])]
        if len(Q) > 2600: Q = [q for j, q in enumerate(Q) if q[2] >= 70 or j % 2 == 0]
        json.dump(dict(kart=Q, fra=f, til=t, lengde=L, snitt=S, bredde=b), open(f'{UT}/{k}-skjelv.json', 'w'), separators=(',', ':')); print(k, len(Q), L, len(S), os.path.getsize(f'{UT}/{k}-skjelv.json') // 1024, 'kB')
        d = np.array(S); 
        for x in range(0, L, max(1, L // 10)): q = d[(d[:, 0] >= x) & (d[:, 0] < x + L // 10)]; print('  ', x, len(q), np.percentile(q[:, 1], [5, 50, 95]).round() if len(q) else '')
