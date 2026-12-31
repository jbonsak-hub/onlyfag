"""Værfeltene i Fagsamtale om vær og klima: python lag-klima.py [navn …]. Skriver assets/geography/fagsamtale/klima/data/<navn>.bin og .json.
Formatet er det samme som i klimaoppgaver/data (se scripts/klimaoppgaver/felt.py): byte 0–254, 255 = ingen verdi, delta-kodet langs radene og pakket med gzip.
Månedene er middel for 1990–2019 fra ERA5. Værhendelsene er ERA5 time for time. Havisen er NOAA OISST."""
import datetime as dt, os, sys, time
import numpy as np
HER = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HER, '../klimaoppgaver'))
import felt as F
from era5 import felt, maaned, utsnitt
F.UT = os.path.join(HER, '../../assets/geography/fagsamtale/klima/data'); os.makedirs(F.UT, exist_ok=True)
from scipy.ndimage import gaussian_filter
KLODE = (-180, -90, 180, 90); MND = 'januar februar mars april mai juni juli august september oktober november desember'.split()
kloden = lambda a, n: F.grov(np.concatenate([a, a[..., :1]], -1)[..., :-1], KLODE, n)
def regn():
    R = np.maximum(0, maaned('total_precipitation_24hr')) * 30440; F.skriv('regn', KLODE, .5, {'regn': (np.sqrt(kloden(R, 2)), 0, 32), 'aar': (np.sqrt(kloden(R.sum(0), 2)), 0, 90)}, MND)
def temp(): F.skriv('temp', KLODE, .5, {'temp': (kloden(maaned('2m_temperature'), 2) - 273.15, -60, 45)}, MND)
def vind():
    P = np.stack([gaussian_filter(p, (4, 4), mode=('nearest', 'wrap')) for p in maaned('mean_sea_level_pressure', 2)]) / 100
    F.skriv('vind', KLODE, 1.5, {'trykk': (kloden(P, 6), 970, 1045), 'u': (kloden(maaned('10m_u_component_of_wind'), 6), -16, 16), 'v': (kloden(maaned('10m_v_component_of_wind'), 6), -16, 16)}, MND)
def hendelse(navn, start, timer, steg, boks, tett=2, temp=True, regn=True, glatt=1.5):
    T = [dt.datetime.fromisoformat(start) + dt.timedelta(hours=h) for h in range(0, timer + 1, steg)]; r = lambda a: a[:, ::tett, ::tett]
    f = {'trykk': (r(F.glatt(utsnitt('mean_sea_level_pressure', T, boks), glatt)) / 100, 930, 1050), 'u': (r(utsnitt('10m_u_component_of_wind', T, boks)), -40, 40), 'v': (r(utsnitt('10m_v_component_of_wind', T, boks)), -40, 40)}
    p = f['trykk'][0]; f['trykk'] = (p, float(np.floor(p.min())) - 1, float(np.ceil(p.max())) + 1)  # hele byten brukes, så isobarene blir glatte
    if temp: f['temp'] = (r(utsnitt('2m_temperature', T, boks)) - 273.15, -40, 45)
    if regn: f['regn'] = (np.sqrt(np.maximum(0, r(utsnitt('total_precipitation', T, boks, sum_=steg))) * 1000 / steg), 0, 4)
    F.skriv(navn, boks, tett / 4, f, [t.isoformat()[:13] for t in T])
def bris():
    """Middel av ti dager i juli 2022 over Spania, time for time (UTC), hver andre time."""
    B = (-18, 31, 12, 49); D = [dt.datetime(2022, 7, d) for d in (3, 5, 7, 9, 11, 17, 19, 21, 23, 25)]; T = [d + dt.timedelta(hours=h) for d in D for h in range(0, 24, 2)]; m = lambda v: utsnitt(v, T, B, arbeidere=14).reshape(len(D), 12, 73, 121).mean(0)
    F.skriv('bris', B, .25, {'temp': (m('2m_temperature') - 273.15, -10, 45), 'u': (m('10m_u_component_of_wind'), -14, 14), 'v': (m('10m_v_component_of_wind'), -14, 14)}, [f'{(h + 2) % 24:02d}' for h in range(0, 24, 2)])
def dager():
    """Fire tilfeldige øyeblikk over hele kloden: værkart der eleven finner lavtrykk og høytrykk selv."""
    T = [dt.datetime(2025, 1, 14, 12), dt.datetime(2025, 4, 22, 12), dt.datetime(2025, 8, 5, 12), dt.datetime(2025, 10, 27, 12)]
    P = np.stack([gaussian_filter(felt('mean_sea_level_pressure', t), (4, 4), mode=('nearest', 'wrap')) for t in T]) / 100; u = np.stack([felt('10m_u_component_of_wind', t) for t in T]); v = np.stack([felt('10m_v_component_of_wind', t) for t in T])
    R = np.stack([sum(np.maximum(0, felt('total_precipitation', t - dt.timedelta(hours=h))) for h in range(3)) for t in T]) * 1000 / 3
    F.skriv('dager', KLODE, 1, {'trykk': (kloden(P, 4), 930, 1060), 'u': (kloden(u, 4), -40, 40), 'v': (kloden(v, 4), -40, 40), 'regn': (np.sqrt(kloden(R, 4)), 0, 4)}, [t.isoformat()[:13] for t in T])
def havis():
    """Andel av havet som er dekket av is, middel av ti døgn i måneden, 0,5°. ISRAA er en mappe med npz-filer laget av snitt() i scripts/havstrom/oisst.py."""
    A = [np.load(f'{os.environ["ISRAA"]}/is-{n}.npz')['is_'] for n in ('1984-09', '2026-09', '2026-03')]; A = np.stack([np.roll(a.reshape(360, 2, 720, 2).mean((1, 3)), 360, 1)[::-1] for a in A])[:, :100]; A[:2, 56:] = 0; A[2, 90:] = 0  # innsjøer og kystfeil lenger sør tas bort
    F.skriv('havis', (-179.75, 40.25, 179.75, 89.75), .5, {'is': (A, 0, 1)}, ['september 1984', 'september 2026', 'mars 2026'])
def endring():
    """Endringen i temperatur fra 1961–1990 til 2015–2024, regnet ut i scripts/klimaoppgaver/felt.py (varmere), her med polene."""
    D = np.load(f'{os.environ["KLIMALAGER"]}/varmere.npy').reshape(721, 1440); F.skriv('endring', KLODE, 1, {'endring': (kloden(D[None], 4), -2, 6.5)}, ['endring'])
def hoyde(navn, boks, w, h, lav, hoy, myk):
    """Høyden over havet i en boks, fra Terrain Tiles. RAA er mappa der høydeflisene ligger."""
    sys.path.insert(0, os.path.join(HER, '../kartoppgaver')); import terreng as T; v, s, o, n = boks; H, z = T.dem(T.mx(v), T.my(n), T.mx(o), T.my(s), w)
    la = np.linspace(n, s, h); y = (np.array([T.my(q) for q in la]) - T.my(n)) / (T.my(s) - T.my(n)) * (H.shape[0] - 1); i = np.clip(np.floor(y).astype(int), 0, H.shape[0] - 2); G = H[i] + (H[i + 1] - H[i]) * (y - i)[:, None]
    F.skriv(navn, boks, (o - v) / w, {'flom': (gaussian_filter(np.clip(G, lav, hoy), myk)[None], lav, hoy)}, ['høyde']); return G
def delta(): hoyde('delta', (87.6, 20.9, 93, 25.3), 648, 529, 0, 20, 1.6)
def nederland(): hoyde('nederland', (3.2, 51.2, 7.3, 53.7), 656, 401, -8, 12, 1)
JOBB = {'endring': endring, 'delta': delta, 'nederland': nederland, 'havis': havis, 'regn': regn, 'temp': temp, 'vind': vind, 'bris': bris, 'dager': dager,
 'larry': lambda: hendelse('larry', '2006-03-18T00', 60, 4, (122, -40, 180, 2)),
 'hernan': lambda: hendelse('hernan', '2002-08-31T12', 60, 4, (-140, -2, -80, 40)),
 'florence': lambda: hendelse('florence', '2018-09-12T12', 84, 6, (-100, 16, -46, 50)),
 'ciara': lambda: hendelse('ciara', '2020-02-09T00', 36, 3, (-44, 32, 46, 76)),
 'bergen': lambda: hendelse('bergen', '2020-11-18T06', 30, 3, (-46, 42, 58, 80)), 'sunndal': lambda: hendelse('sunndal', '2020-01-01T18', 24, 3, (-46, 42, 58, 80), regn=True),
 'juli18': lambda: hendelse('juli18', '2018-07-27T12', 0, 3, (-46, 38, 62, 80), regn=False), 'hans23': lambda: hendelse('hans23', '2023-08-06T12', 78, 6, (-30, 44, 50, 76), temp=False),
 'santaana': lambda: hendelse('santaana', '2025-01-07T00', 42, 6, (-136, 24, -96, 48), tett=1, regn=False),
 'lytton': lambda: hendelse('lytton', '2021-06-28T00', 48, 6, (-150, 34, -96, 66), regn=False)}
if __name__ == '__main__':
    for n in sys.argv[1:]: t = time.time(); JOBB[n](); print('  ', n, round(time.time() - t), 's', flush=True)
