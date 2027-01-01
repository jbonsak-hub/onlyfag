"""Beregninger og bilder til tsunamidelen av Geofarer.

  hav       bølgen over Det indiske hav 26. desember 2004, hvert 5. minutt i 8 timer
  brudd     hvor mye havbunnen hevet og senket seg, og når bruddet var framme
  havbunn   farger på havbunnen i blokka ved Sumatra (kjør utsnitt.py sumatra først)
  storegga  bølgen over Norskehavet etter Storeggaraset, hvert 5. minutt i 4 timer. Startbølgen er en enkel gjetning, så bare formen og veien er til å stole på
  omland    satellittbilde av landet rundt blokka ved Tafjord, til overgangen fra kartet
  strand    sjøen som trekker seg ut og kommer inn over en tenkt strand, ruter på 2 meter, med hus som stenger for vannet

Bølgen er regnet ut med lineære gruntvannslikninger (bare tyngde og dyp, ingen friksjon og ingen oversvømmelse) på et rutenett på 5 bueminutter.
Kilden er de fem forkastningsflatene til Grilli mfl. (2007), slik de er gjengitt i Ioualalen mfl. (2007), tabell 1, med Okadas formler (1985).
Endringer fra tabellen: glidningen avtar jevnt mot kantene, og bruddet løper med 2,5 km/s, slik seismologene har målt.
Høyder og dyp: Terrain Tiles (ETOPO1/GEBCO i havet).

Bruk: RAA=<mappe for nedlastede fliser> python tsunami.py hav brudd havbunn …
"""
import gzip, json, math, os, sys, time
import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter, map_coordinates, zoom
import utsnitt as U

HER = os.path.dirname(os.path.abspath(__file__)); UT = os.path.join(HER, '..', '..', 'assets/geography/geofarer/data'); STED = os.path.join(HER, '..', '..', 'assets/geography/blokk3d/steder')
ARB = os.environ.get('ARB', '.'); G = 9.81; R = 6371e3; RAD = math.pi / 180

# ---------- Kilden ----------
# navn: lengde, bredde (sentrum), strøk, glidning (m), lengde, bredde (km). Dypet til midten er 25 km, fallet 12 grader.
FLATER = [(94.57, 3.83, 323, 18, 220, 130), (93.90, 5.22, 348, 23, 150, 130), (93.21, 7.41, 338, 12, 390, 120), (92.60, 9.70, 356, 12, 150, 95), (92.87, 11.70, 10, 12, 350, 95)]
START = (3.316, 95.854); FART = 2.5  # km/s

def okada(x, y, d, dip, L, W, slip):
    """Loddrett forskyvning på overflata for ren skyving. x langs strøket, y til venstre for strøket, d er dypet til nedre kant (km)."""
    a = .5; de = math.radians(dip); s, c = math.sin(de), math.cos(de); p = y * c + d * s; q = y * s - d * c; q = np.where(np.abs(q) < 1e-9, 1e-9, q)
    def f(xi, et):
        xi = np.where(np.abs(xi) < 1e-9, 1e-9, xi); r = np.sqrt(xi ** 2 + et ** 2 + q ** 2); X = np.sqrt(xi ** 2 + q ** 2); dt = et * s - q * c
        i5 = a * 2 / c * np.arctan((et * (X + q * c) + X * (r + X) * s) / xi / (r + X) / c); return dt * q / (r * (r + xi)) + s * np.arctan(xi * et / q / r) - i5 * s * c
    return -slip / (2 * math.pi) * (f(x, p) - f(x, p - W) - f(x - L, p) + f(x - L, p - W))

def lokal(lon, lat, lo0, la0, strok):
    x = (lon - lo0) * np.cos((lat + la0) / 2 * RAD) * RAD * 6371; y = (lat - la0) * RAD * 6371; s = math.radians(strok)
    return x * math.sin(s) + y * math.cos(s), -(x * math.cos(s) - y * math.sin(s))

def heving(lon, lat, del_=(8, 6)):
    """Liste med (tid i sekunder, heving i meter) for små flater. Glidningen er størst midt på og avtar mot kantene."""
    ut = []; kant = lambda u, k: math.sin(min(1, min(u, 1 - u) / k) * math.pi / 2) ** 2
    for lo0, la0, strok, slip, L, W in FLATER:
        al, ve = lokal(lon, lat, lo0, la0, strok); dip = 12; de = math.radians(dip); n, m = del_; n = max(3, round(n * L / 220)); vekt = np.array([[kant((i + .5) / n, .22) * kant((j + .5) / m, .38) for j in range(m)] for i in range(n)]); vekt *= slip / 1.06 / vekt.mean()
        for i in range(n):
            q = np.zeros(np.shape(lon)); x0 = -L / 2 + L * i / n
            for j in range(m):  # j = 0 er nederst
                y0 = (j - m / 2) * W / m; q = q + okada(al - x0, ve - y0 * math.cos(de), 25 - y0 * math.sin(de), dip, L / n, W / m, min(vekt[i, j], slip * 1.15))
            s = math.radians(strok); mx, my = (x0 + L / n / 2) * math.sin(s), (x0 + L / n / 2) * math.cos(s); la = la0 + my / 111.19; lo = lo0 + mx / 111.19 / math.cos(la0 * RAD)
            ut.append((math.hypot((la - START[0]) * 111.19, (lo - START[1]) * 111.19 * math.cos(5 * RAD)) / FART, q))
    return ut

# ---------- Gruntvannsmodellen ----------
def dyp(lon, lat, z):
    LO, LA = np.meshgrid(lon, lat); px = 2 * math.pi * 6371 / 2 ** z / 256; return -U.prov(U.DEM, 'dem', z, LA, LO, max(0, (lon[1] - lon[0]) * 111.2 / px / 2.6))

def bolge(lon, lat, D, kilder, T, hver, maalere={}, stig=40., grunnest=10., vis=None, svamp=18, f0=.6):
    """Arakawa C-rutenett i lengde og bredde. kilder: [(tid, felt)]. Gir et felt for hvert hver sekund og tidsrekker i målepunktene."""
    d = lon[1] - lon[0]; vaat = D > 5; D = np.where(vaat, np.maximum(D, grunnest), 0); cs = np.cos(lat * RAD)[:, None]; dx = R * d * RAD * cs; dy = R * d * RAD
    dt = f0 / math.sqrt(G * D.max()) / math.sqrt(1 / dx.min() ** 2 + 1 / dy ** 2); dt = hver / math.ceil(hver / dt); n = int(round(T / dt)); pr = int(round(hver / dt))
    Du = np.where(vaat[:, 1:] & vaat[:, :-1], .5 * (D[:, 1:] + D[:, :-1]), 0).astype('f4'); Dv = np.where(vaat[1:] & vaat[:-1], .5 * (D[1:] + D[:-1]), 0).astype('f4')
    e = np.zeros(D.shape, 'f4'); hu = np.zeros(Du.shape, 'f4'); hv = np.zeros(Dv.shape, 'f4'); csv = np.cos((lat[:-1] + d / 2) * RAD)[:, None].astype('f4'); sv = np.ones(D.shape, 'f4')
    for i in range(svamp): s = 1 - .1 * ((svamp - i) / svamp) ** 2; sv[:, i] *= s; sv[:, -1 - i] *= s; sv[i] *= s; sv[-1 - i] *= s
    kx = (dt * G / dx).astype('f4') * Du; ky = np.float32(dt * G / dy) * Dv; ax = (dt / dx).astype('f4'); ay = (dt / (dy * cs)).astype('f4'); K = [(t, np.where(vaat, q, 0).astype('f4')) for t, q in kilder]
    ind = {}
    for k, (la, lo) in maalere.items():
        J, I = np.nonzero(vaat); m = np.argmin(((lat[J] - la)) ** 2 + ((lon[I] - lo) * math.cos(la * RAD)) ** 2); ind[k] = (J[m], I[m])
    ts = {k: np.zeros(n, 'f4') for k in ind}; ut = [e.copy()]; w = time.time()
    for s in range(n):
        t = s * dt
        for t1, q in K:
            f = min(1, max(0, (t + dt - t1) / stig)) - min(1, max(0, (t - t1) / stig))
            if f > 0: e += np.float32(f) * q
        hu -= kx * (e[:, 1:] - e[:, :-1]); hv -= ky * (e[1:] - e[:-1]); vv = hv * csv
        e[:, :-1] -= ax * hu; e[:, 1:] += ax * hu; e[:-1] -= ay[:-1] * vv; e[1:] += ay[1:] * vv; e *= sv
        for k, (j, i) in ind.items(): ts[k][s] = e[j, i]
        if (s + 1) % pr == 0: ut.append(e.copy())
    print('  rutenett', D.shape, 'dt %.1f s' % dt, n, 'tidssteg på %.0f s' % (time.time() - w), flush=True); return ut, ts, dt, ind, vaat

MAALERE = {'Trincomalee': (8.56, 81.25, '1:56–2:11'), 'Galle': (6.02, 80.2, '2:21–2:27'), 'Chennai': (13.1, 80.33, '2:36'), 'Colombo': (6.93, 79.83, '2:53'), 'Malé': (4.18, 73.53, '3:17'), 'Gan': (-.68, 73.17, '3:21'), 'Hanimaadhoo': (6.77, 73.17, '3:33'), 'Seychellene': (-4.67, 55.53, '7:17'), 'Salalah': (16.93, 54.0, '7:13'), 'Bandarbeyla': (9.49, 50.85, 'ca. 7:15–7:45'), 'Khao Lak': (8.65, 98.2, 'ut 2:01, topp 2:27–2:31'), 'Phuket': (7.89, 98.25, '1:40–2:00'), 'Banda Aceh': (5.6, 95.3, 'størst 0:45')}

def hav():
    d = 1 / 12; lon = np.arange(30 + d / 2, 120, d); lat = np.arange(-40 + d / 2, 26, d); D = dyp(lon, lat, 6); m = (lon > 86) & (lon < 103); n = (lat > -4) & (lat < 19); LO, LA = np.meshgrid(lon[m], lat[n]); K = []
    for t, q in heving(LO, LA, (4, 5)): f = np.zeros(D.shape, 'f4'); f[np.ix_(n, m)] = q; K.append((t, f))
    K.sort(key=lambda k: k[0]); K = [(20 * round(t / 20), f) for t, f in K]; slaa = {}
    for t, f in K: slaa[t] = slaa.get(t, 0) + f
    ut, ts, dt, ind, vaat = bolge(lon, lat, D, sorted(slaa.items()), 8 * 3600, 300, {k: v[:2] for k, v in MAALERE.items()})
    np.savez_compressed(f'{ARB}/hav.npz', lon=lon.astype('f4'), lat=lat.astype('f4'), D=D.astype('f4'), ut=np.array(ut, 'f2'), vaat=vaat); kl = lambda s: '%d:%02d' % (s // 3600, s % 3600 // 60); print('  sted          begynner  første topp  målt')
    for k, x in ts.items():
        a = np.abs(x) > .05; i = int(np.argmax(a)) if a.any() else 0; p = [j for j in range(1, len(x) - 1) if x[j] > x[j - 1] and x[j] >= x[j + 1] and x[j] > .08]; print('  %-13s %s %s   %s %5.2f m   %s' % (k, 'opp' if x[i] > 0 else 'ned', kl(i * dt), kl(p[0] * dt) if p else '-', x[p[0]] if p else 0, MAALERE[k][2]))

def fyll(e, v, n=6):
    """Fyller land med verdiene fra havet ved siden av, så kysten ikke får en grå kant når bildet skaleres."""
    w = v.astype('f4'); a = e * w
    for _ in range(n): a2, w2 = gaussian_filter(a, 1.2, mode='nearest'), gaussian_filter(w, 1.2, mode='nearest'); m = w2 > 1e-3; a = np.where(v, e, np.where(m, a2 / np.maximum(w2, 1e-3) * np.minimum(1, w2 * 2), 0)); w = np.where(v, 1, np.minimum(1, w2 * 2))
    return a

def atlas(F, maks, kol, navn, q=70, grense=0.):
    """Pakker mange små felt i ett gråtonebilde. Verdien er ±√(høyde/maks), så små bølger også får plass."""
    h, w = F[0].shape; rad = -(-len(F) // kol); A = np.full((rad * h, kol * w), 128, 'u1')
    for i, f in enumerate(F): f = np.sign(f) * np.maximum(0, np.abs(f) - grense); A[i // kol * h:(i // kol + 1) * h, i % kol * w:(i % kol + 1) * w] = np.round(127.5 + 127.5 * np.sign(f) * np.sqrt(np.clip(np.abs(f) / maks, 0, 1)))
    Image.fromarray(A).save(f'{UT}/{navn}.webp', quality=q, method=6); print('  ', navn, A.shape, len(F), 'bilder', os.path.getsize(f'{UT}/{navn}.webp') // 1024, 'kB', flush=True); return A.shape

def skaler(e, k):
    """Snitt av k × k ruter (k kan være et desimaltall)."""
    h, w = e.shape; e = gaussian_filter(e, k / 2.6, mode='nearest'); return map_coordinates(e, np.meshgrid((np.arange(round(h / k)) + .5) * k - .5, (np.arange(round(w / k)) + .5) * k - .5, indexing='ij'), order=1, mode='nearest')

def havpakk():
    z = np.load(f'{ARB}/hav.npz'); E = z['ut'].astype('f4'); v = z['vaat']; F = [skaler(fyll(np.clip(e, -5, 5), v), 3)[::-1] for e in E]; atlas(F, 4, 11, 'tsunami-hav', 78, .012)
    # Kystlinja som et jevnt felt: 128 er stranda, lysere er hav. Brukes til å klippe bølgen pent langs land
    D = z['D']; s = gaussian_filter(np.where(D > 0, 1., 0.), .9); I = Image.fromarray(np.round(255 * np.clip(s[::-1], 0, 1)).astype('u1')); I.save(f'{UT}/tsunami-kyst.webp', quality=82, method=6); print('   kyst', I.size, os.path.getsize(f'{UT}/tsunami-kyst.webp') // 1024, 'kB')

def brudd():
    """Hevingen av havbunnen på 0,05 grader, 89–99° øst og 0–16° nord. Tida bruddet trenger, regnes ut i nettleseren (avstand fra startpunktet delt på farten)."""
    lon = np.arange(89.025, 99, .05); lat = np.arange(.025, 16, .05); LO, LA = np.meshgrid(lon, lat); Q = sum(q for _, q in heving(LO, LA, (8, 6))); Q = gaussian_filter(Q, 1.2); print('   heving', Q.max().round(2), 'senking', Q.min().round(2)); np.save(f'{ARB}/brudd.npy', Q); atlas([Q[::-1]], 6, 1, 'tsunami-brudd', 88)

def havbunn():
    """Tegner havbunnen inn i bildet av blokka ved Sumatra: lys sokkel, mørkere dyphav og skygger fra høydene. Land er satellittbildet."""
    u = U.STEDER['sumatra']; w = u['px']; q = round(w * u['b'] / u['l']); la, lo = U.punkter(u, w, q); m = u['l'] * 1000 / w; h = U.prov(U.DEM, 'dem', u['zs'], la, lo, .7)
    sat = U.lys(U.prov(U.SAT, 'sat', u['zs'], la, lo, .6), dict(u, lys=1.75, sat=1.12)); gz, gx = np.gradient(gaussian_filter(h, 1.1), m); k = 9; n = np.stack([-gx * k, -gz * k, np.ones_like(h)], -1); n /= np.linalg.norm(n, axis=-1, keepdims=True)
    s = np.array([-.62, -.35, .9]); s /= np.linalg.norm(s); g = np.clip((n * s).sum(-1), 0, 1) / s[2]; fin = (h - gaussian_filter(h, 9)) / 160; X = [0, 120, 400, 1200, 2400, 3600, 4700, 5300]
    C = np.array([[205, 200, 165], [184, 192, 168], [150, 172, 160], [124, 148, 146], [104, 126, 132], [84, 104, 117], [66, 84, 101], [58, 74, 92]]) / 255; B = np.stack([np.interp(-h, X, C[:, i]) for i in range(3)], -1); B = B * np.clip(.35 + .68 * g + .10 * np.clip(fin, -1.2, 1.2), .3, 1.5)[..., None]
    land = gaussian_filter((h > 1).astype('f4'), .7)[..., None]; B = np.clip(B, 0, 1) * (1 - land) + np.clip(sat * (.5 + .52 * g[..., None]), 0, 1) * land
    f = f'{STED}/sumatra.webp'; Image.fromarray((np.clip(B, 0, 1) * 255 + .5).astype('u1')).save(f, quality=80, method=6); print('   havbunn', w, q, os.path.getsize(f) // 1024, 'kB')

def storegga():
    """Skredet gikk ut fra Storegga, ca. 100 km utenfor Møre, og gled mot nordvest. Havflata synker der massene forlater skråningen, og heves der de stuves opp lenger ute."""
    d = 1 / 12; lon = np.arange(-26 + d / 2, 22, d); lat = np.arange(53 + d / 2, 76, d); D = dyp(lon, lat, 6); LO, LA = np.meshgrid(lon, lat); D[(LO > 9.5) & (LA < 59.5)] = -1
    # Skredgropa: en bue fra 62,6 N 3,5 Ø til 65 N 5,5 Ø. Massene glir mot nordvest
    x = (LO - 4.4) * 111.2 * np.cos(64 * RAD); y = (LA - 64.0) * 111.2; a = math.radians(40); l = x * math.cos(a) + y * math.sin(a); n = -x * math.sin(a) + y * math.cos(a)  # langs kanten, og ut fra kysten
    dal = -np.exp(-(l / 120) ** 4 - ((n - 15) / 48) ** 2); topp = np.exp(-(l / 135) ** 4 - ((n - 135) / 62) ** 2); K = [(60 * i, (dal * 7 * f + topp * 6.2 * f).astype('f4')) for i, f in enumerate([.1, .2, .25, .2, .15, .1])]
    M = {'Sunnmøre': (62.35, 5.4), 'Shetland': (60.6, -.8), 'Bjugn': (63.8, 9.6), 'Austrheim': (60.8, 4.8), 'Skottland': (57.6, -1.7), 'Færøyene': (62.0, -6.5)}
    ut, ts, dt, ind, vaat = bolge(lon, lat, D, K, 4 * 3600, 300, M, stig=60); kl = lambda s: '%d:%02d' % (s // 3600, s % 3600 // 60)
    for k, e in ts.items(): i = int(np.argmax(e)); print('   %-10s størst %5.1f m etter %s' % (k, e[i], kl(i * dt)))
    F = [skaler(fyll(np.clip(e, -9, 9), vaat), 2)[::-1] for e in ut]; atlas(F, 8, 7, 'tsunami-storegga', 74, .03); D2 = gaussian_filter(np.where(D > 0, 1., 0.), .8); I = Image.fromarray(np.round(255 * np.clip(D2[::-1], 0, 1)).astype('u1')); I.save(f'{UT}/tsunami-kyst2.webp', quality=80, method=6); print('   ruter', F[0].shape, 'kyst', I.size)

# ---------- Stranda ----------
SX, SZ, SD = 400, 250, 2.0  # meter langs x (fra sjøen mot land), langs z, og rutestørrelse
HUS = [  # x, z, bredde langs x, langs z (meter), etasjer. z = 0 er forkanten, og negative tall går bakover
    (232, -66, 15, 44, 3), (250, -150, 14, 38, 3), (214, -118, 9, 8, 1), (213, -136, 9, 8, 1), (212, -154, 9, 8, 1), (211, -172, 9, 8, 1), (212, -190, 9, 8, 1), (262, -26, 11, 10, 2), (284, -52, 11, 12, 2), (287, -84, 12, 10, 2), (283, -112, 10, 12, 2), (292, -140, 12, 11, 2), (286, -172, 11, 11, 2), (262, -200, 12, 12, 2), (292, -204, 11, 12, 1), (236, -214, 9, 9, 1), (214, -22, 9, 8, 1), (312, -24, 11, 10, 1)]
def strandbunn(X, Z):
    """Høyden over vanlig havnivå i meter: lang, slak sjøbunn, en strandvoll, ei flat slette og en bratt ås bakerst."""
    r = lambda x, y, s: gaussian_filter(np.random.default_rng(s).normal(size=(64, 64)), 2.2, mode='wrap')[(np.floor(y).astype(int)) % 64, (np.floor(x).astype(int)) % 64]
    st = 166 + 7 * np.sin(Z / 47 + .6) + 4 * np.sin(Z / 21); q = X - st; h = np.where(q < 0, np.interp(q, [-180, -120, -60, -22, 0], [-7.6, -5.5, -3.0, -1.3, 0]), np.interp(q, [0, 10, 20, 34, 60, 120, 260], [0, .95, 2.0, 2.45, 2.25, 2.6, 4.2]))
    aas = 46 * np.clip((X - 322 + 34 * np.clip((Z + 120) / 120, -1, 1) + 9 * np.sin(Z / 26)) / 92, 0, 1.4) ** 1.5; return gaussian_filter(h, 1.2) + aas
def strand():
    nx, nz = int(SX / SD), int(SZ / SD); X, Z = np.meshgrid((np.arange(nx) + .5) * SD, (np.arange(nz) + .5) * SD - SZ); b = strandbunn(X, Z); hus = np.zeros(b.shape, bool)
    for x, z, w, l, e in HUS: hus |= (np.abs(X - x) < w / 2) & (np.abs(Z - z) < l / 2)
    zb = np.where(hus, 60., b); n2 = np.where(b > 1.4, .04, .024) ** 2; h = np.maximum(0, -zb); qx = np.zeros((nz, nx - 1)); qz = np.zeros((nz - 1, nx)); dt = .1; TH = .86
    # Havnivået ytterst: dalen først, så stiger det fort og holder seg høyt i mange minutter
    P = np.array([[0, 0], [20, -.2], [120, -3.2], [230, -5.1], [330, -5.3], [352, -4.8], [376, -1.2], [400, 2.8], [440, 5.8], [520, 7.5], [700, 8.0], [860, 7.0], [1000, 5.2]])
    tider = list(range(0, 340, 20)) + [344] + list(np.arange(352, 452, 2.)) + list(range(454, 530, 8)) + list(range(540, 860, 32)); sk = np.zeros(b.shape); ut = []; neste = 0; t = 0.; w = time.time(); zx = np.maximum(zb[:, 1:], zb[:, :-1]); zz = np.maximum(zb[1:], zb[:-1]); nx2 = (n2[:, 1:] + n2[:, :-1]) / 2; nz2 = (n2[1:] + n2[:-1]) / 2; rng = np.random.default_rng(4); PX = rng.uniform(180, 322, 260); PZ = rng.uniform(-240, -8, 260); spor = []; Jg, Ig = np.mgrid[0:nz, 0:nx].astype('f8'); vt = np.where(h > .05, 1e3, 0.)
    while neste < len(tider):
        if t >= tider[neste] - 1e-6: ut.append((float(tider[neste]), np.where((h > .05) & ~hus, b + h, np.nan), sk.copy(), 0)); spor.append(np.stack([PX, PZ])); neste += 1
        niv = np.interp(t, P[:, 0], P[:, 1]); h[:, 0] = np.maximum(0, niv - zb[:, 0]); h[:, 1] = h[:, 1] * .5 + .5 * np.maximum(0, niv - zb[:, 1]); e = zb + h
        hx = np.maximum(0, np.maximum(e[:, 1:], e[:, :-1]) - zx); hz = np.maximum(0, np.maximum(e[1:], e[:-1]) - zz); mx = qx.copy(); mx[:, 1:-1] = TH * qx[:, 1:-1] + (1 - TH) / 2 * (qx[:, 2:] + qx[:, :-2]); mz = qz.copy(); mz[1:-1] = TH * qz[1:-1] + (1 - TH) / 2 * (qz[2:] + qz[:-2])
        qx = np.where(hx > .01, (mx - G * hx * dt / SD * (e[:, 1:] - e[:, :-1])) / (1 + G * dt * nx2 * np.abs(qx) / np.maximum(hx, .05) ** (7 / 3)), 0); qz = np.where(hz > .01, (mz - G * hz * dt / SD * (e[1:] - e[:-1])) / (1 + G * dt * nz2 * np.abs(qz) / np.maximum(hz, .05) ** (7 / 3)), 0)
        # Ingen rute kan gi fra seg mer vann enn den har
        uts = np.zeros(b.shape); uts[:, :-1] += np.maximum(qx, 0); uts[:, 1:] += np.maximum(-qx, 0); uts[:-1] += np.maximum(qz, 0); uts[1:] += np.maximum(-qz, 0); f = np.minimum(1, h * SD / dt / np.maximum(uts, 1e-9) * .95); qx *= np.where(qx > 0, f[:, :-1], f[:, 1:]); qz *= np.where(qz > 0, f[:-1], f[1:])
        h[:, :-1] -= dt / SD * qx; h[:, 1:] += dt / SD * qx; h[:-1] -= dt / SD * qz; h[1:] += dt / SD * qz; h = np.maximum(h, 0); t += dt; vt = np.where(h > .08, vt + dt, 0)
        if int(round(t / dt)) % 5 == 0:  # skum: dannes i fronten og rundt husene, og følger strømmen
            U = np.zeros(b.shape); W = np.zeros(b.shape); U[:, 1:-1] = (qx[:, 1:] + qx[:, :-1]) / 2; W[1:-1] = (qz[1:] + qz[:-1]) / 2; hh = np.maximum(h, .25); U /= hh; W /= hh; v = np.hypot(U, W); rot = np.abs(np.gradient(W, axis=1) - np.gradient(U, axis=0)) / SD; sk = map_coordinates(sk, [Jg - W * dt * 5 / SD, Ig - U * dt * 5 / SD], order=1, mode='nearest')
            front = np.exp(-vt / 3.2) * np.clip((v - .9) / 2.2, 0, 1); sk = np.clip(sk * .955 + .5 * front + .11 * np.clip(rot / .5 - .6, 0, 1) * np.clip(v / 2.5, 0, 1), 0, 1) * (h > .03)
            i = np.clip((PX / SD - .5), 0, nx - 1); j = np.clip((PZ + SZ) / SD - .5, 0, nz - 1); g = lambda A: map_coordinates(A, [j, i], order=1, mode='nearest'); dd = g(h); uu, ww = g(U), g(W); m = (dd > .3) & (g(hus.astype('f4')) < .2); PX = np.clip(PX + np.where(m, uu, 0) * dt * 5 * .85, 1, SX - 1); PZ = np.clip(PZ + np.where(m, ww, 0) * dt * 5 * .85, -SZ + 1, -1)
    print('   strand', len(ut), 'bilder på %.0f s' % (time.time() - w)); import pickle; pickle.dump((ut, spor, b, hus, tider), open(f'{ARB}/strand.pkl', 'wb'))

def strandpakk():
    import base64, pickle; ut, spor, b, hus, tider = pickle.load(open(f'{ARB}/strand.pkl', 'rb')); nz, nx = b.shape; E, S = [], []
    for t, e, sk, _ in ut:
        v = ~np.isnan(e); a = fyll(np.where(v, e, 0), v, 9); w = v.astype('f4'); lav = np.nanmin(e) if v.any() else -9
        for _ in range(9): w = gaussian_filter(w, 1.5)
        a = np.where(v, e, np.where(w > .02, a, lav)); E.append(np.clip((gaussian_filter(a, .6) + 8) / 19, 0, 1)); S.append(gaussian_filter(sk, .5))
    kol = 10; rad = -(-len(E) // kol)
    for F, navn, q in ((E, 'tsunami-strand', 88), (S, 'tsunami-skum', 66)):
        A = np.zeros((rad * nz, kol * nx), 'u1')
        for i, f in enumerate(F): A[i // kol * nz:(i // kol + 1) * nz, i % kol * nx:(i % kol + 1) * nx] = np.round(f * 255)
        Image.fromarray(A).save(f'{UT}/{navn}.webp', quality=q, method=6); print('  ', navn, A.shape, os.path.getsize(f'{UT}/{navn}.webp') // 1024, 'kB')
    velg = np.arange(0, 260)[:150]; R = np.stack([np.round(np.stack(spor)[:, 0][:, velg] / SX * 255), np.round((np.stack(spor)[:, 1][:, velg] / SZ + 1) * 255)], -1).clip(0, 255).astype('u1'); kod = lambda x: base64.b64encode(x.tobytes()).decode()
    f = f'{UT}/tsunami-strand.json'; json.dump(dict(nx=nx, nz=nz, sx=SX, sz=SZ, kol=kol, lav=-8, hoy=11, tider=[round(float(t), 1) for t in tider], hus=HUS, bunn=kod(np.round(b * 100).astype('<i2')), rusk=kod(R), nrusk=len(velg)), open(f, 'w'), separators=(',', ':')); print('   json', os.path.getsize(f) // 1024, 'kB')

def omland():
    u = U.STEDER['tafjord']; S, w = 44, 1024; la, lo = U.punkter(dict(u, l=S, b=S), w, w); m = S / w; z = math.ceil(math.log2(2 * math.pi * 6371 * math.cos(math.radians(u['lat'])) / 256 / m))
    B = U.lys(U.prov(U.SAT, 'sat', z, la, lo, .5), u); h = U.prov(U.DEM, 'dem', z, la, lo, .8); gz, gx = np.gradient(h, m * 1000); n = np.stack([-gx * 1.1, -gz * 1.1, np.ones_like(h)], -1); n /= np.linalg.norm(n, axis=-1, keepdims=True)
    a = math.radians(-50 - u['retning'] + 90); s = np.array([math.sin(a), -math.cos(a), 1.1]); s /= np.linalg.norm(s); B = B * (.42 + .8 * np.clip((n * s).sum(-1), 0, 1)[..., None])
    f = f'{UT}/tsunami-tafjord-om.webp'; Image.fromarray((np.clip(B, 0, 1) * 255 + .5).astype('u1')).save(f, quality=46, method=6); print('   omland', w, os.path.getsize(f) // 1024, 'kB')

if __name__ == '__main__':
    os.makedirs(UT, exist_ok=True)
    for a in sys.argv[1:]: print(a, flush=True); globals()[a]()
