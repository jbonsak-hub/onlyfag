"""Vulkaner, jordskjelv og platebevegelse til Fagsamtale på globusen.

Leser KMZ-filene i assets/geography/google-earth/ (Smithsonian GVP, USGS ComCat 1994–2023 og EarthRef/UNAVCO) og skriver
  data/vulkaner.json  [[lengde, bredde, høyde, typekode, navn], …]
  data/piler.json     [[lengde, bredde, retning, mm i året, 'PA-OK'], …]
  data/skjelv.bin     gzip: antall (uint32), så kolonner: lengde (int16, 1/90°), bredde (int16, 1/180°), dybde (uint16, km), styrke (uint8, tideler). Sterkest først.
Kjør: python3 -I scripts/fagsamtale/lag-punkter.py"""
import gzip, json, os, re, struct, zipfile
from array import array
HER = os.path.dirname(os.path.abspath(__file__)); KMZ = os.path.join(HER, '../../assets/geography/google-earth'); UT = os.path.join(HER, '../../assets/geography/fagsamtale/data')
les = lambda f, k: zipfile.ZipFile(os.path.join(KMZ, f)).read(k).decode('utf8')
skriv = lambda n, d: open(os.path.join(UT, n), 'w').write(json.dumps(d, ensure_ascii=False, separators=(',', ':')))
TYPER = [('skjold', 'Shield'), ('strato', 'Stratovolcano'), ('strato', 'Complex'), ('kaldera', 'Caldera'), ('under vann', 'Submarine'), ('felt', 'Volcanic field'), ('spalte', 'Fissure'), ('kjegle', 'cone')]
V = []; ant = {}
for b in les('vulkaner-holocen.kmz', 'gvp_world.kml').split('<Placemark>')[1:]:
    n = re.search(r'<name>([^<]+)', b)[1].strip(); t = re.search(r'Volcano type:</b><br />(?:&nbsp;|\s)*([^<]+)', b); h = re.search(r'Summit Elev:</b>\s*(-?\d+)', b); t = t[1].strip() if t else ''
    kode = next((k for k, m in TYPER if m.lower() in t.lower()), 'annen'); ant[t] = ant.get(t, 0) + 1
    V.append([round(float(re.search(r'<longitude>([^<]+)', b)[1]), 2), round(float(re.search(r'<latitude>([^<]+)', b)[1]), 2), int(h[1]) if h else None, kode, n.replace('&amp;', '&')])
skriv('vulkaner.json', V); print(len(V), 'vulkaner', sorted(ant.items(), key=lambda x: -x[1])[:12])
k = les('plategrenser.kmz', 'doc.kml'); stil = {i: float(h) for i, h in re.findall(r'<Style id="(\d+)">\s*<IconStyle>\s*<scale>[^<]*</scale>\s*<heading>([^<]+)</heading>', k)}
P = [[float(x), float(y), round(stil[i]), int(float(v)), n] for n, v, i, x, y in re.findall(r'<name>([A-Z]{2}-[A-Z]{2})</name>\s*<description>.*?Velocity: </b>([\d.]+) mm/yr.*?<styleUrl>#(\d+)</styleUrl>\s*<Point>\s*<coordinates>([-\d.]+),([-\d.]+)', k, re.S) if i in stil]
skriv('piler.json', P); print(len(P), 'piler', P[:4])
t = les('jordskjelv-m5-1994-2023.kmz', 'doc.kml'); S = []; feil = 0
for b in t.split('<Placemark')[1:]:
    m = re.search(r'M\s*(\d+(?:\.\d+)?)', b); c = re.search(r'<coordinates>\s*([-\d.eE]+),([-\d.eE]+)(?:,([-\d.eE]+))?', b); d = re.search(r'[Dd]epth[^-\d]{0,80}(-?[\d.]+)', b)
    if not (m and c and d): feil += 1; continue
    S.append((float(m[1]), float(c[1]), float(c[2]), max(0., float(d[1]))))
S.sort(key=lambda s: -s[0]); print(len(S), 'skjelv', feil, 'uten data', S[:5], 'dypest', max(s[3] for s in S))
b = struct.pack('<I', len(S)) + array("h", [round(s[1] * 90) for s in S]).tobytes() + array('h', [round(s[2] * 180) for s in S]).tobytes() + array('H', [round(s[3]) for s in S]).tobytes() + bytes(round(s[0] * 10) for s in S)
open(os.path.join(UT, 'skjelv.bin'), 'wb').write(gzip.compress(b, 9, mtime=0)); print({f: os.path.getsize(os.path.join(UT, f)) // 1024 for f in os.listdir(UT)}, 'kB')
