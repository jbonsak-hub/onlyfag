"""Værfelt til oppgavene: python felt.py [navn ...]. Skriver data/<navn>.json og .bin (gzip av byte, delta-kodet langs radene)."""
import datetime as dt, gzip, json, os, sys, time
import numpy as np
from era5 import felt, maaned, rute, utsnitt
UT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../assets/geography/klimaoppgaver/data'); os.makedirs(UT, exist_ok=True)
def skriv(navn, boks, steg, felter, tid):
    """felter = {navn: (array [tid, rad, kol] fra nord mot sør, laveste, høyeste)}. 255 er «ingen verdi»."""
    v, s, o, n = boks; b, F = [], {}
    for k, (a, lav, hoy) in felter.items():
        a = np.asarray(a, 'f4'); q = np.clip(np.rint((a - lav) / (hoy - lav) * 254), 0, 254); q = np.where(np.isnan(a), 255, q).astype('u1')
        b.append(np.diff(q, axis=2, prepend=np.uint8(0)).astype('u1').tobytes()); F[k] = [lav, hoy, len(a)]
    d = gzip.compress(b''.join(b), 9, mtime=0); open(f'{UT}/{navn}.bin', 'wb').write(d); h, w = a.shape[1:]
    json.dump(dict(v=v, n=n, steg=steg, w=w, h=h, felt=F, tid=tid), open(f'{UT}/{navn}.json', 'w'), separators=(',', ':')); print(navn, (h, w), len(tid), len(d) // 1024, 'kB', {k: (round(float(np.nanmin(x[0])), 1), round(float(np.nanmax(x[0])), 1)) for k, x in felter.items()}, flush=True)
NORDEN = (-28, 51, 36, 74.5)
def ruter(a, n): return a[:, ::n, ::n]
def utfylt(a, n=6):
    """Havdata fylles litt inn over kysten. Nettsiden klipper dem etter den detaljerte kystlinja."""
    from scipy.ndimage import distance_transform_edt
    ut = []
    for b in a: d, i = distance_transform_edt(np.isnan(b), return_indices=True); c = b[tuple(i)]; c[d > n] = np.nan; ut.append(c)
    return np.stack(ut)
def glatt(a, s=1.):
    from scipy.ndimage import gaussian_filter
    return gaussian_filter(a, (0, s, s))
def hendelse(navn, start, timer, steg, boks=NORDEN, regn=0, temp=True, tett=2):
    T = [dt.datetime.fromisoformat(start) + dt.timedelta(hours=h) for h in range(0, timer + 1, steg)]
    P = glatt(utsnitt('mean_sea_level_pressure', T, boks), 1.5) / 100; f = {'trykk': (ruter(P, tett), 940, 1050)}
    f['u'] = (ruter(utsnitt('10m_u_component_of_wind', T, boks), tett), -40, 40); f['v'] = (ruter(utsnitt('10m_v_component_of_wind', T, boks), tett), -40, 40)
    if temp: f['temp'] = (ruter(utsnitt('2m_temperature', T, boks), tett) - 273.15, -40, 45)
    if regn: f['regn'] = (np.sqrt(np.maximum(0, ruter(utsnitt('total_precipitation', T, boks, sum_=steg), tett)) * 1000 / steg), 0, 4)
    skriv(navn, boks, tett / 4, f, [t.isoformat()[:13] for t in T])
VERDEN = (-180, -60, 180, 80)
def snitt(var, dager, boks, navn):
    f = f'{os.environ.get("KLIMALAGER", "/tmp/klimalager")}/snitt-{navn}.npy'
    if os.path.exists(f): return np.load(f)
    from concurrent.futures import ThreadPoolExecutor
    j, i = rute(boks); S = 0; n = 0
    with ThreadPoolExecutor(16) as ex:
        for x in ex.map(lambda t: felt(var, t)[np.ix_(j, i)].astype('f8'), dager): S = S + x; n += 1
    a = (S / n).astype('f4'); np.save(f, a); return a
def grov(a, boks, n):
    j, i = rute(boks); a = a[..., j, :][..., i]; a = a if a.ndim == 3 else a[None]
    k = n // 2; b = np.pad(a, ((0, 0), (k, k), (k, k)), 'edge')
    from scipy.ndimage import uniform_filter
    return uniform_filter(a.astype('f8'), (0, n + 1 if n % 2 == 0 else n, n + 1 if n % 2 == 0 else n), mode='nearest')[:, ::n, ::n]
MND = 'jan. feb. mars april mai juni juli aug. sep. okt. nov. des.'.split()
def aaret(navn, boks, n):
    '''Månedsmidler av nedbør, vind og trykk.'''
    f = {'regn': (np.sqrt(np.maximum(0, grov(maaned('total_precipitation_24hr'), boks, n)) * 30400), 0, 32)}
    f['u'] = (grov(maaned('10m_u_component_of_wind'), boks, n), -16, 16); f['v'] = (grov(maaned('10m_v_component_of_wind'), boks, n), -16, 16)
    skriv(navn, boks, n / 4, f, MND)
def temperatur():
    T = grov(maaned('2m_temperature'), VERDEN, 4) - 273.15; skriv('temperatur', VERDEN, 1, {'temp': (T[[0, 6]], -50, 45)}, ['januar', 'juli'])
def aarstid(dager, ar, m): return [dt.datetime(y, m, d) for y in ar for d in dager]
def pasific():
    B = (118, -40, 292, 42); sst = lambda ar, m, n: snitt('sea_surface_temperature', aarstid(range(2, 31, 3), ar, m), B, n)
    N = sst(range(1991, 2021), 12, 'des-normal') - 273.15; q = [N]; print('grå', np.isnan(N).mean())
    for y in (1997, 2010, 2015, 1999): q.append(sst([y], 12, f'des-{y}') - 273.15)
    q.append(snitt('sea_surface_temperature', aarstid(range(1, 23, 3), [2026], 12), B, 'des-2026') - 273.15)
    a = np.stack(q); skriv('pasific', B, 1, {'sst': (utfylt(a[:, ::4, ::4]), 8, 33), 'avvik': (utfylt((a - a[0])[:, ::4, ::4]), -6, 6)}, ['normal', '1997', '2010', '2015', '1999', '2026'])
def atlanter():
    B = (-98, 10, 38, 80); a = snitt('sea_surface_temperature', aarstid((8, 22), range(1991, 2021), 1), B, 'jan-atl') - 273.15; skriv('atlanter', B, .5, {'sst': (utfylt(a[None, ::2, ::2]), -2, 30)}, ['januar'])
def varmere():
    '''2 m-temperaturen 2015–2024 minus 1961–1990, tatt hver femte dag og skiftevis kl. 00, 06, 12 og 18.'''
    G = (-180, -90, 179.75, 90); d = lambda a, b: [dt.datetime(y, 1, 1) + dt.timedelta(days=5 * k, hours=6 * ((k + y) % 4)) for y in range(a, b + 1) for k in range(73)]
    A = snitt('2m_temperature', d(2015, 2024), G, 'na'); B = snitt('2m_temperature', d(1961, 1990), G, 'for'); D = A - B; W = np.cos(np.radians(90 - np.arange(721) / 4)); print('globalt', float((D.mean(1) * W).sum() / W.sum()))
    from scipy.ndimage import gaussian_filter
    D = gaussian_filter(D, (3, 3), mode=('nearest', 'wrap')); skriv('varmere', VERDEN, 1, {'endring': (grov(D, VERDEN, 4), -2, 6)}, ['endring']); np.save(f'{os.environ["KLIMALAGER"]}/varmere.npy', D)
def albedo():
    A = np.stack([snitt('forecast_albedo', [dt.datetime(y, m, 15, 12) for y in range(2015, 2024)], (-180, -90, 179.75, 90), f'alb{m}') for m in (1, 3, 7)]); skriv('albedo', VERDEN, 1, {'albedo': (grov(A, VERDEN, 4), 0, 1)}, ['januar', 'mars', 'juli'])
JOBB = {
 'aaret': lambda: aaret('aaret', VERDEN, 6),
 'monsun': lambda: aaret('monsun', (46, -16, 112, 42), 3),
 'temperatur': temperatur, 'pasific': pasific, 'atlanter': atlanter, 'varmere': varmere, 'albedo': albedo,
 'ingunn': lambda: hendelse('ingunn', '2024-01-30T12', 54, 3, temp=False),
 'hans': lambda: hendelse('hans', '2023-08-06T12', 78, 3, regn=1, temp=False),
 'front': lambda: hendelse('front', '2020-11-17T18', 48, 3, regn=1),
 'fon': lambda: hendelse('fon', '2020-01-01T06', 48, 3, regn=1),
 'isaias': lambda: hendelse('isaias', '2026-10-13T00', 48, 3, boks=(-97, 12, 37, 79), temp=False, tett=4),
 'hoytrykk': lambda: hendelse('hoytrykk', '2018-07-27T12', 0, 3),
}
if __name__ == '__main__':
    for n in sys.argv[1:]: t = time.time(); JOBB[n](); print('  ', round(time.time() - t), 's', flush=True)
