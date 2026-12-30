"""Henter tas (lufttemperatur 2 m over bakken) fra CMIP6 og regner om til årsmidler: globalt, og på et rutenett på 2,5 grader.
Kilder: Google Cloud (zarr) og AWS esgf-world (netCDF). Bruk: python -I cmip6.py LAGER [del/av]. Skriver LAGER/<forsøk>_<modell>.npz."""
import csv, json, os, re, sys, tempfile, time, urllib.request
from concurrent.futures import ThreadPoolExecutor
import h5py, numpy as np
from scipy.io import netcdf_file
from numcodecs import get_codec
LAGER = sys.argv[1]; DEL, AV = map(int, (sys.argv[2] if len(sys.argv) > 2 else '1/1').split('/'))
G, A = 'https://storage.googleapis.com/cmip6/', 'https://esgf-world.s3.amazonaws.com/'
MODELLER = ['BCC-CSM2-MR', 'CESM2', 'CNRM-CM6-1', 'CanESM5', 'GFDL-ESM4', 'GISS-E2-1-G', 'HadGEM3-GC31-LL', 'IPSL-CM6A-LR', 'MIROC6', 'MRI-ESM2-0', 'NorESM2-LM']
FORSOK = ['historical', 'hist-GHG', 'hist-aer', 'hist-nat', 'hist-stratO3', 'hist-sol', 'hist-volc', 'hist-noLu']
MAKS = {'hist-stratO3': 10}; AAR = np.arange(1850, 2021)
DAGER = np.array([31, 28.25, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31])
def hent(url, n=6):
    for i in range(n):
        try: return urllib.request.urlopen(url, timeout=180).read()
        except urllib.error.HTTPError as e:
            if e.code == 404: return None
        except Exception: pass
        time.sleep(1 + 2 * i)
    raise IOError(url)
def kanter(x, lav, hoy): m = (x[1:] + x[:-1]) / 2; return np.concatenate([[lav if lav is not None else x[0] - (x[1] - x[0]) / 2], m, [hoy if hoy is not None else x[-1] + (x[-1] - x[-2]) / 2]])
def overlapp(fra, til): return np.clip(np.minimum(til[1:, None], fra[None, 1:]) - np.maximum(til[:-1, None], fra[None, :-1]), 0, None)
class Rute:
    def __init__(s, lat, lon):
        s.snu = lat[0] > lat[-1]; lat = lat[::-1] if s.snu else lat; k = np.sin(np.radians(kanter(lat, -90, 90))); s.w = np.diff(k)
        W = overlapp(k, np.sin(np.radians(np.linspace(-90, 90, 73)))); s.R = W / W.sum(1, keepdims=True)
        l = kanter(lon, None, None); til = np.linspace(-180, 180, 145); K = sum(overlapp(l + d, til) for d in (-720, -360, 0, 360)); s.K = K / K.sum(1, keepdims=True)
    def __call__(s, x):
        x = x[:, ::-1] if s.snu else x; return (x.mean(2) * s.w).sum(1) / s.w.sum(), np.einsum('ij,tjk,lk->til', s.R, x, s.K, optimize=True)
def aarsmiddel(x):
    n = len(x) // 12; assert len(x) == n * 12, len(x); return (x.reshape(n, 12, *x.shape[1:]) * DAGER[None, :, None, None]).sum(1) / DAGER.sum()
def zarr(sti):
    m = json.loads(hent(sti + '.zmetadata'))['metadata']
    def les(v):
        z = m[v + '/.zarray']; c = z['chunks']; form = z['shape']; komp = get_codec(z['compressor']) if z['compressor'] else None; ut = np.zeros(form, z['dtype']); assert not z['filters'], z['filters']
        def en(i):
            d = hent(sti + v + '/' + '.'.join(map(str, i))); assert d, (sti, v, i); b = np.frombuffer(komp.decode(d) if komp else d, z['dtype']).reshape(c, order=z['order'])
            s = tuple(slice(a * k, min((a + 1) * k, n)) for a, k, n in zip(i, c, form)); ut[s] = b[tuple(slice(0, q.stop - q.start) for q in s)]
        with ThreadPoolExecutor(8) as ex: list(ex.map(en, np.ndindex(*[-(-n // k) for n, k in zip(form, c)])))
        return ut
    enhet = m['time/.zattrs']['units']; kal = m['time/.zattrs'].get('calendar', ''); dogn = {'days': 1, 'hours': 24}[enhet.split()[0]]
    lengde = 360 if '360' in kal else 365 if 'noleap' in kal or '365' in kal else 365.25; t = les('time') / dogn; orden = np.argsort(t); q = np.diff(t[orden])
    assert q.min() > 27 and q.max() < 32.1, (sti, q.min(), q.max())  # noen arkiver har tiårene i feil rekkefølge
    aar, mnd = map(int, re.search(r'since (\d+)-(\d+)', enhet).groups()); aar0 = aar + round((mnd - 1) / 12 + t[orden[0]] / lengde - .04)
    return aar0, les('lat').astype(float), les('lon').astype(float), les('tas')[orden]
def netcdf(nokler):
    D, a0 = [], None
    for k in sorted(nokler):
        fra, til = map(int, re.search(r'_(\d{6})-(\d{6})\.nc', k).groups())
        with tempfile.TemporaryDirectory(dir=LAGER) as d:
            f = d + '/x.nc'; open(f, 'wb').write(hent(A + k))
            if open(f, 'rb').read(3) == b'CDF':
                with netcdf_file(f, 'r', mmap=False) as h: lat, lon, x = (np.array(h.variables[v][:]).astype(t) for v, t in (('lat', 'f8'), ('lon', 'f8'), ('tas', 'f4')))
            else:
                with h5py.File(f, 'r') as h: lat, lon, x = h['lat'][:].astype(float), h['lon'][:].astype(float), h['tas'][:]
        assert fra % 100 == 1 and til % 100 == 12 and len(x) == (til // 100 - fra // 100 + 1) * 12, (k, x.shape)
        if a0 is None: a0 = fra // 100
        else: assert fra // 100 == slutt + 1, (k, slutt)
        slutt = til // 100; D.append((x, None))
    return a0, lat, lon, np.concatenate([x for x, _ in D])
def aws(prefiks):
    t = hent(f'{A}?list-type=2&max-keys=1000&prefix={prefiks}').decode(); K = re.findall(r'<Key>([^<]*_Amon_[^<]*|[^<]*tas_Amon[^<]*)</Key>', t); K = [k for k in K if '/Amon/tas/' in k]
    if not K: return None
    v = max(re.search(r'/(v\d{8})/', k)[1] for k in K); return [k for k in K if f'/{v}/' in k]
R = [r for r in csv.DictReader(open(LAGER + '/katalog.csv')) if r['table_id'] == 'Amon' and r['variable_id'] == 'tas' and r['source_id'] in MODELLER]
def lagre(e, m):
    K = {}
    for r in R:
        if r['source_id'] == m and r['experiment_id'] == e: K[r['member_id']] = max(K.get(r['member_id'], ''), r['zstore'].replace('gs://cmip6/', G))
    return K
def nr(k): return [int(x) for x in re.findall(r'\d+', k)]
INST = {'BCC-CSM2-MR': 'BCC', 'CESM2': 'NCAR', 'CanESM5': 'CCCma', 'GFDL-ESM4': 'NOAA-GFDL', 'GISS-E2-1-G': 'NASA-GISS', 'IPSL-CM6A-LR': 'IPSL', 'MIROC6': 'MIROC', 'MRI-ESM2-0': 'MRI', 'NorESM2-LM': 'NCC'}
def lag(e, m):
    f = f'{LAGER}/{e}_{m}.npz'
    if os.path.exists(f): return
    K = lagre(e, m); videre = {}
    if e == 'historical': videre = lagre('ssp245', m); K = {k: v for k, v in K.items() if k in videre}
    if e == 'hist-GHG' and m == 'GISS-E2-1-G': videre = lagre('ssp245-GHG', m); K = {k: v for k, v in K.items() if k in videre} or K
    if m == 'CanESM5': K = {k: v for k, v in K.items() if 'p1f1' in k}
    if m == 'GISS-E2-1-G' and any(k.endswith('p1f2') for k in K): K = {k: v for k, v in K.items() if k.endswith('p1f2')}
    G1, KART, navn = [], [], []; rute = None
    for k in sorted(K, key=nr)[:MAKS.get(e, 5)]:
        deler = [zarr(K[k])] + ([zarr(videre[k])] if k in videre else [])
        g, kart = np.full(171, np.nan), np.full((171, 72, 144), np.nan)
        if [d[0] for d in deler] != [1850, 2015][: len(deler)]: print('  hopper over', e, m, k, 'feil datoer', [d[0] for d in deler], flush=True); continue
        for a0, lat, lon, x in deler:
            x = aarsmiddel(x[: len(x) // 12 * 12]); rute = rute or Rute(lat, lon); a, b = rute(x); n = min(len(a), 171 - (a0 - 1850)); g[a0 - 1850 : a0 - 1850 + n] = a[:n]; kart[a0 - 1850 : a0 - 1850 + n] = b[:n]
        G1.append(g); KART.append(kart); navn.append(k)
    if not K and m in INST:
        akt = 'LUMIP' if e == 'hist-noLu' else 'DAMIP'; N = aws(f'CMIP6/{akt}/{INST[m]}/{m}/{e}/r1i1p1f1/Amon/tas/')
        if N:
            a0, lat, lon, x = netcdf(N); a, b = Rute(lat, lon)(aarsmiddel(x)); g, kart = np.full(171, np.nan), np.full((171, 72, 144), np.nan); n = min(len(a), 171); assert a0 == 1850, a0
            g[:n] = a[:n]; kart[:n] = b[:n]; G1.append(g); KART.append(kart); navn.append('r1i1p1f1 (AWS)')
    if not navn: print('-', e, m, 'finnes ikke', flush=True); return
    np.savez_compressed(f, globalt=np.array(G1), kart=np.mean(KART, 0).astype('f4'), navn=navn)
    g = np.array(G1); print('+', e, m, len(navn), navn, 'til', AAR[np.isfinite(g).all(0)][-1], 'middel %.2f' % (np.nanmean(g[:, :50]) - 273.15), flush=True)
OPPGAVER = [(e, m) for e in FORSOK for m in MODELLER][DEL - 1 :: AV]
for e, m in OPPGAVER:
    t = time.time()
    try: lag(e, m); print('   %.0f s' % (time.time() - t), flush=True)
    except Exception as x: print('! FEIL', e, m, repr(x)[:300], flush=True)
