"""Lager teksturene til kloden i prototyper/milankovitch-sykluser/.

    python klode.py <mappe med rådata> <utmappe> [land|sno|is]

Uten siste argument lages alle tre. De er uavhengige av hverandre og kan kjøres samtidig.

Rådata (alle åpne):
  dem/terrarium-4-X-Y.png      Mapzen Terrain Tiles, zoom 4
      https://s3.amazonaws.com/elevation-tiles-prod/terrarium/4/X/Y.png
  2m_temperature.npy, total_precipitation_24hr.npy
      ERA5, månedsnormaler (12 × 721 × 1440), nord øverst, 180° vest til venstre
      https://storage.googleapis.com/gcp-public-data-arco-era5/
  mpi_mrso.npz, mpi_tas.npz    Jordfukt og temperatur ved siste istidsmaksimum, MPI-ESM1-2-LR (PMIP4)
      https://storage.googleapis.com/cmip6/CMIP6/PMIP/MPI-M/MPI-ESM1-2-LR/lgm/
      Jordfukten er null der modellen har isdekke. Isen følger PMIP4-oppsettet.
  ne_10m_land.json, ne_10m_glaciated_areas.json   Natural Earth 1:10 mill.
Landfarger: assets/geography/physical-globe/earth-relief.webp

Ut:
  land.webp / land-liten.webp  Barmark om sommeren. Snøen i kildebildet er fylt med farge fra landet rundt.
  is.webp    R  havdybde, 0–150 m
             G  hvor stor del av istidsisen som må finnes før stedet er dekket (0 = har is i dag, 255 = aldri)
             B  istykkelse ved istidsmaksimum, 0–3500 m
  sno.webp   R  dager fra midtvinter til snøen er smeltet (av 255)
             G  dager fra snøen legger seg til midtvinter (av 255)
"""
import json, sys
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as nd

raw, out = Path(sys.argv[1]), Path(sys.argv[2])
del_ = sys.argv[3:] or ['land', 'sno', 'is']
root = Path(__file__).resolve().parents[2]
Image.MAX_IMAGE_PIXELS = None
W, H = 4096, 2048
w, h = 2048, 1024
lat = 90 - (np.arange(h) + .5) * 180 / h
lon = -180 + (np.arange(w) + .5) * 360 / w
LON, LAT = np.meshgrid(lon, lat)


def wrap(f, a, *s, **k):
    """Filtrer med øst og vest sammenhengende."""
    p = a.shape[1] // 8
    return f(np.pad(a, ((0, 0), (p, p)), 'wrap'), *s, **k)[:, p:-p]


def raster(name, W, H, ss=2):
    im = Image.new('L', (W * ss, H * ss)); d = ImageDraw.Draw(im)
    for f in json.loads((raw / name).read_text())['features']:
        g = f['geometry']
        for poly in (g['coordinates'] if g['type'] == 'MultiPolygon' else [g['coordinates']]):
            for i, ring in enumerate(poly):
                xy = [((x + 180) / 360 * W * ss, (90 - y) / 180 * H * ss) for x, y, *_ in ring]
                if len(xy) > 2: d.polygon(xy, fill=0 if i else 255)
    return np.asarray(im.resize((W, H), Image.BOX)) / 255


def dem():
    m = np.zeros((4096, 4096), 'f4')
    for x in range(16):
        for y in range(16):
            t = np.asarray(Image.open(raw / f'dem/terrarium-4-{x}-{y}.png').convert('RGB')).astype('f4')
            m[y*256:y*256+256, x*256:x*256+256] = t[..., 0]*256 + t[..., 1] + t[..., 2]/256 - 32768
    la = np.radians(np.clip(90 - (np.arange(H) + .5) * 180 / H, -85, 85))
    y = (1 - np.arcsinh(np.tan(la)) / np.pi) / 2 * 4096 - .5
    return nd.map_coordinates(m, np.meshgrid(y, np.arange(W), indexing='ij'), order=1, mode='nearest')


def era(a, W, H):
    """Regulært felt med nord øverst og 180° vest til venstre, til bildepunkter."""
    m, n = a.shape
    y = (np.arange(H) + .5) / H * (m - 1); x = ((np.arange(W) + .5) / W * n) % n
    return nd.map_coordinates(np.pad(a, ((0, 0), (0, 1)), 'wrap'), np.meshgrid(y, x, indexing='ij'), order=1)


z = dem(); zs = z.reshape(h, 2, w, 2).mean((1, 3))
land = raster('ne_10m_land.json', W, H); lands = land.reshape(h, 2, w, 2).mean((1, 3))
bre = raster('ne_10m_glaciated_areas.json', W, H, 1); bres = bre.reshape(h, 2, w, 2).mean((1, 3))

T = np.load(raw / '2m_temperature.npy') - 273.15
nord = np.linspace(90, -90, 721)[:, None] >= 0


def lag_land():
    # ── Landfarger uten vinterens snø ────────────────────────────────────────────
    rgb = np.asarray(Image.open(root / 'assets/geography/physical-globe/earth-relief.webp').convert('RGB')).astype('f4') / 255
    La = (90 - (np.arange(H) + .5) * 180 / H)[:, None]
    hi, lo = rgb.max(2), rgb.min(2)
    sno = (lo > .36) & (hi - lo < .17) & (land > .3) & (np.abs(La) > 38) & (La > -60)
    sno = nd.binary_dilation(sno, iterations=3) & (land > .05)
    bar = ((land > .6) & ~sno & (bre < .1)).astype('f4')
    s = np.zeros_like(rgb); k = np.zeros((H, W), 'f4'); vekt = 1.
    def bred(a, sig):
        """Bredt filter, regnet i firedels oppløsning."""
        a = a.reshape(H // 4, 4, W // 4, 4).mean((1, 3)); a = wrap(nd.gaussian_filter, a, sig / 4, mode='nearest', truncate=3)
        return np.asarray(Image.fromarray(a).resize((W, H), Image.BILINEAR))
    for sig in (8, 20, 60, 160):
        b = bred(bar, sig) + 1e-6
        ta = np.clip(b * 4, 0, 1) * (1 - k)
        for c in range(3): s[..., c] += ta * bred(bar * rgb[..., c], sig) / b
        k += ta
    s /= np.maximum(k, 1e-3)[..., None]
    gx = (np.roll(z, -1, 1) - np.roll(z, 1, 1)) / np.maximum(np.cos(np.radians(La)), .2); gy = np.roll(z, -1, 0) - np.roll(z, 1, 0)
    skygge = np.clip(1 + (gx + gy) / 1500, .72, 1.22)
    tundra = s * np.array([.98, .95, .9]) * skygge[..., None]
    mt = nd.gaussian_filter(sno.astype('f4'), 1.2)[..., None]
    rgb = rgb * (1 - mt) + tundra * mt
    grå = rgb @ np.array([.3, .59, .11])
    jord = (grå[..., None] * .16 + rgb * .84) * np.array([.96, .97, .93])
    dyp = np.clip(-z / 5200, 0, 1)[..., None]
    hav = np.array([.085, .245, .36]) * (1 - dyp) + np.array([.02, .07, .155]) * dyp
    relieff = np.clip(1 + (gx + gy) / 2600, .8, 1.25)[..., None]
    hav = hav * relieff
    bilde = hav * (1 - land[..., None]) + jord * land[..., None]
    im = Image.fromarray(np.uint8(np.clip(bilde, 0, 1) * 255 + .5))
    im.save(out / 'land.webp', quality=80, method=6); im.resize((w, h), Image.LANCZOS).save(out / 'land-liten.webp', quality=80, method=6)


def lag_sno():
    # ── Snø gjennom året: grad-dagmodell på månedsnormalene ──────────────────────
    P = np.load(raw / 'total_precipitation_24hr.npy')[:, ::2, ::2] * 1000; T_ = T[:, ::2, ::2]; N_ = nord[::2]
    dag = (np.arange(12) + .5) * 365.25 / 12; d = np.arange(0, 730)
    i0 = np.floor((d - dag[0]) / 30.4375).astype(int); fr = (d - dag[0]) / 30.4375 - i0
    snø = np.zeros(T_.shape[1:], 'f4'); smelt = np.full(snø.shape, 0, 'f4'); legg = np.full(snø.shape, 0, 'f4'); før = np.zeros(snø.shape, bool)
    ny = np.zeros(snø.shape + (365,), bool)
    for j, dd in enumerate(d):
        t = T_[i0[j] % 12] * (1 - fr[j]) + T_[(i0[j] + 1) % 12] * fr[j]; p = P[i0[j] % 12] * (1 - fr[j]) + P[(i0[j] + 1) % 12] * fr[j]
        andel = np.clip(.5 - t / 5, 0, 1)
        snø = np.clip(snø + p * andel - 3.2 * np.log1p(np.exp(np.clip(t * 1.1, -20, 20))) / 1.1, 0, 2500)
        if dd >= 365: ny[..., dd - 365] = snø > 6
    # Antall snødager på hver side av midtvinter (25. januar i nord, 25. juli i sør)
    def lengde(m, start, retning):
        r = np.zeros(m.shape[:2], 'f4'); på = np.ones(m.shape[:2], bool)
        for n in range(182):
            på &= m[..., (start + retning * n) % 365]; r += på
        return r
    smelt = np.where(N_, lengde(ny, 24, 1), lengde(ny, 205, 1)); legg = np.where(N_, lengde(ny, 24, -1), lengde(ny, 205, -1))
    # Havis: samme koding, der lufta er kald nok
    sjø = np.zeros(snø.shape + (365,), bool)
    for j in range(365):
        t = T_[i0[j] % 12] * (1 - fr[j]) + T_[(i0[j] + 1) % 12] * fr[j]; sjø[..., j] = t < -3
    hs = np.where(N_, lengde(sjø, 54, 1), lengde(sjø, 235, 1)); hl = np.where(N_, lengde(sjø, 54, -1), lengde(sjø, 235, -1))
    # Flerårsisen rundt Nordpolen ligger tettest inntil Canada og Grønland
    b, l = np.meshgrid(np.linspace(90, -90, hs.shape[0]), np.linspace(-180, 180, hs.shape[1], endpoint=False), indexing='ij')
    v = np.radians(l); kant = 81.2 - 3.6 * np.cos(v + 1.75) + .8 * np.sin(3 * v) + .5 * np.sin(7 * v + 1) + .35 * np.sin(13 * v + 2)
    fast = np.clip((b - kant) / 3 + .5, 0, 1) * 182
    hs, hl = np.maximum(hs, fast), np.maximum(hl, fast)
    S = [np.where(lands > .5, era(nd.gaussian_filter(a, .6), w, h), era(nd.gaussian_filter(b, 1.3), w, h)) for a, b in ((smelt, hs), (legg, hl))]
    snøtex = np.dstack([np.clip(S[0], 0, 182), np.clip(S[1], 0, 182), lands * 255])
    Image.fromarray(np.uint8(snøtex + .5)).save(out / 'sno.webp', lossless=True, method=6)


def lag_is():
    # ── Isen ved istidsmaksimum ──────────────────────────────────────────────────
    q = np.load(raw / 'mpi_mrso.npz'); m = q['a'].mean(0); tas = np.load(raw / 'mpi_tas.npz')['a'].reshape(2, 12, 96, 192).mean(0).max(0) - 273.15
    if q['lat'][0] < q['lat'][-1]: m = m[::-1]; tas = tas[::-1]
    ml = np.sort(q['lat'])[::-1]
    dekket = ((m < 1) & (tas < 7)).astype('f4') * ((ml > 36) | (ml < -40))[:, None]
    y = np.interp(-lat, -ml, np.arange(96)); x = (lon % 360) / 360 * 192
    f = nd.map_coordinates(np.pad(dekket, ((0, 0), (0, 1)), 'wrap'), np.meshgrid(y, x, indexing='ij'), order=1)
    f = wrap(nd.gaussian_filter, f, 7, mode='nearest') - .5
    # Rutenettet er grovt (ca. 200 km). Kjente punkter på hver side av iskanten strammer den opp.
    inne = [(52.6,13.4),(55.7,12.6),(53.6,14.6),(54.4,18.6),(54.9,25.0),(57.0,28),(59.9,30.3),(61.8,38),(63.5,43),(56.5,9.6),(57.6,-4.2),(56,-3.2),(54.6,-3),(53.4,-7.2),(54.6,-6.5),(53.4,-3.6),(60.4,-1.3),(62,-7),(65,-18.5),(66.4,-23),(64.2,-15),(41.9,-87.8),(41,-74),(47.6,-122.3),(45.2,-93.3),(42.4,-83),(41.6,-93.5),(47.5,-108),(49.9,-97.1),(49.2,-123),(61.2,-149.9),(43.6,-79.4),(44.5,-63.8),(47.5,-52.9),(42.4,-71),(51,-114),(58,-136),(57.7,-153),(47,-102),(44.5,-100),(72,-125),(78,18),(74,55),(76,40),(70,33),(60,3.5),(62.5,4.5),(66,11),(58,3.6)]
    ute = [(53.6,10.0),(52.2,10.5),(51.2,14),(51.5,20),(53.9,30.5),(55.75,37.6),(58,41.5),(52,0),(51.5,-2.5),(50.3,-5),(48.5,2),(39,-88),(40,-83),(39,-95),(43,-104),(44,-121),(46,-118),(64.8,-147.7),(66,-160),(70,-155),(67,-141),(61,60),(66,65),(66.5,80),(70,90),(38.5,-77),(55,3),(43.1,-90.7),(68,-150),(48,-46),(72,100),(60,50)]
    for pkt, v in ((inne, .32), (ute, -.32)):
        for a, b in pkt:
            r2 = ((LAT - a) * 111) ** 2 + ((LON - b) * 111 * np.cos(np.radians(a))) ** 2
            j, i = int((90 - a) / 180 * h), int((b + 180) / 360 * w)
            if f[j, i] * np.sign(v) < .12: f += (v - f[j, i]) * np.exp(-r2 / 2 / 95 ** 2)
    rng = np.random.default_rng(4)
    støy = sum(wrap(nd.gaussian_filter, rng.standard_normal((h, w)), sg, mode='nearest') * sg * a for sg, a in ((2, .12), (4, .2), (8, .3), (16, .3)))
    f += støy * .62 * np.clip(1 - np.abs(f) * 1.6, 0, 1)
    små = np.clip((zs - (3300 - np.abs(np.abs(LAT) - 20).clip(0) * 52)) / 500, 0, 1) * (np.abs(LAT) > 30) * (lands > .3)   # fjell med botnbreer
    nord_is = (f > 0) & (LAT > 0); is_ = (f > 0) | (bres > .4) | (LAT < -62) & (lands > .4)
    is_ &= ~((LAT < 0) & (LAT > -60) & (zs < 200))
    km = 180 / h * 111
    # Avstand til kanten i km. Bredden på en rute avtar mot polen; derfor beregnes den i polprojeksjon.
    N = 1500
    def pol(a, order=1, inn=True):
        if inn:
            yy, xx = np.mgrid[0:N, 0:N]; dx, dy = (xx - N/2 + .5) / (N/2), (yy - N/2 + .5) / (N/2); r = np.hypot(dx, dy)
            la = 90 - 2 * np.degrees(np.arcsin(np.clip(r * np.sin(np.radians(30)), 0, 1))); lo_ = np.degrees(np.arctan2(dx, dy))
            return nd.map_coordinates(a, [(90 - la) / 180 * h - .5, ((lo_ + 180) / 360 * w - .5) % w], order=order, mode='nearest')
        r = np.sin(np.radians((90 - LAT) / 2)) / np.sin(np.radians(30)); lo_ = np.radians(LON)
        return nd.map_coordinates(a, [(r * np.cos(lo_) + 1) * N/2 - .5, (r * np.sin(lo_) + 1) * N/2 - .5], order=order, mode='constant')
    pikselkm = 2 * 6371 * 2 * np.sin(np.radians(30)) / N
    D = pol(nd.distance_transform_edt(pol(is_.astype('f4'), 0) > .5) * pikselkm, inn=False)
    D = np.where(LAT > 32, D, nd.distance_transform_edt(is_) * km * .7)
    tykk = np.clip(105 * np.sqrt(np.clip(D, 0, None)), 0, 3300) * is_          # iskappeprofil: roten av avstanden til kanten
    # Rekkefølge: først der sommeren er kjøligst i dag, sist ved iskanten
    Tw = era(T.max(0), w, h); Tw = np.where(lands > .5, Tw, wrap(nd.gaussian_filter, Tw, 6, mode='nearest') + 3)
    Tw = wrap(nd.gaussian_filter, Tw, 5, mode='nearest')
    kald = np.clip((Tw + 1) / 21, 0, 1); kant = np.clip(1 - D / 900, 0, 1)
    # Iskappene begynte i høylandet i nord og øst i Canada og i fjellene i Norge, og vokste ut derfra.
    start = [(70, -72, 0), (80, -78, 0), (66, -66, 0), (73, -85, .02), (64, -98, .10), (55, -67, .07), (58, -131, .10), (52, -119, .14), (61, -140, .06),
             (61.4, 8, .02), (67, 17, .02), (79, 18, .02), (76, 62, .10), (80, 55, .06), (57, -5, .30), (54.3, -7, .5), (65, -18.5, .22), (74, 82, .3)]
    ferd = np.full((h, w), 9., 'f4')
    for a, b, fra in start:
        cosd = np.sin(np.radians(LAT)) * np.sin(np.radians(a)) + np.cos(np.radians(LAT)) * np.cos(np.radians(a)) * np.cos(np.radians(LON - b))
        ferd = np.minimum(ferd, fra + np.arccos(np.clip(cosd, -1, 1)) * 6371 / 3000)
    sjø = wrap(nd.gaussian_filter, (lands < .5).astype('f4') * np.clip(-zs / 250, .3, 1), 6, mode='nearest')
    Po = ferd + .22 * kald + .12 * kant + .16 * sjø + støy * .10 - .05 * np.clip(zs / 1500, 0, 1)
    Po = wrap(nd.gaussian_filter, Po, 3, mode='nearest')
    idag = bres > .4
    ny_is = is_ & ~idag & (LAT > 0); area = np.cos(np.radians(LAT)) * tykk
    o = np.argsort(Po[ny_is]); v = np.cumsum(area[ny_is][o]); v /= v[-1]
    G = np.full((h, w), 1.12, 'f4'); t_ = np.empty(len(o), 'f4'); t_[o] = np.clip(v, .02, 1); G[ny_is] = t_
    # Utenfor iskanten stiger verdien videre, slik at kanten blir skarp ved interpolasjon
    ut = nd.distance_transform_edt(~is_); G = np.where(is_, G, np.clip(1.0 + ut * .03, 1.02, 1.12)); G[idag] = 0
    G = np.where((LAT < 0) & is_, np.where(LAT < -60, 0, G), G)
    G = np.where(~is_ & (små > .05), np.minimum(G, 1.02 - .75 * små), G); tykk = np.where(~is_ & (små > .05), 250 * små, tykk)
    G = np.where(idag, 0, nd.gaussian_filter(G, .8)); G[G <= .004] = 0
    Gt = np.clip(G * 220, 0, 255)                                               # 220 = full istid
    kaspi = (LAT > 36) & (LAT < 48) & (LON > 46) & (LON < 55)                # innsjø uten forbindelse til havet
    zs[kaspi] = np.minimum(zs[kaspi], -150)
    dybde = np.where(lands > .5, 0, np.clip(-zs / 150, .035, 1) * 255)
    Image.fromarray(np.uint8(np.dstack([dybde, Gt, np.clip(tykk / 3500, 0, 1) * 255]) + .5)).save(out / 'is.webp', lossless=True, method=6)
    A = np.cos(np.radians(LAT)) * km * km * 1
    print('nytt isareal mill km²', (A * ny_is).sum() / 1e6, 'is i dag nord', (A * (idag & (LAT > 0))).sum() / 1e6, 'volum nytt mill km³', (A * ny_is * tykk).sum() / 1e9)
    for n, a, b in (('Oslo',59.9,10.75),('Bergen',60.4,5.3),('Berlin',52.5,13.4),('Hamburg',53.55,10),('Chicago',41.9,-87.6),('New York',40.8,-73.95),('London',51.5,0),('Moskva',55.75,37.6),('Finse',60.6,7.5),('Baffin',69,-70),('Reykjavik',64.1,-21.9)):
        j, i = int((90 - a) / 180 * h), int((b + 180) / 360 * w); print(n, round(float(G[j, i]), 2), int(tykk[j, i]))


for navn in del_: {'land': lag_land, 'sno': lag_sno, 'is': lag_is}[navn]()
