"""Ekte drivbøyer (NOAA Global Drifter Program): én langs Golfstrømmen fra Florida, de andre over Atlanterhavet mot Norge. Skriver data/drivere.json."""
import datetime as dt, json, os, sys
import fsspec, h5py, numpy as np
UT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../assets/geography/klimaoppgaver/data')
URL = 'https://noaa-oar-hourly-gdp-pds.s3.amazonaws.com/latest/gdp-v2.01.1.nc'
VALGT = sys.argv[1:] and [int(a) for a in sys.argv[1:]] or [2430, 505, 17429]
with fsspec.open(URL, block_size=2**20, cache_type='readahead').open() as f, h5py.File(f) as d:
    n = d['rowsize'][:]; start = np.concatenate([[0], np.cumsum(n)[:-1]]); R = []
    if VALGT == [0]:
        sla, slo = d['start_lat'][:], d['start_lon'][:]; VALGT = list(np.where((sla > 23.5) & (sla < 33) & (slo > -82) & (slo < -76) & (n > 60 * 24))[0])[:60]; print(len(VALGT))
    for i in VALGT:
        a, b = start[i], start[i] + n[i]; t, lo, la = d['time'][a:b], d['lon'][a:b], d['lat'][a:b]
        t0 = dt.datetime(1970, 1, 1) + dt.timedelta(seconds=float(t[0])); km = np.hypot(np.diff(lo[::24]) * 111.2 * np.cos(np.radians(la[:-1:24][:len(lo[::24]) - 1])), np.diff(la[::24]) * 111.2)
        print(int(i), t0.date(), round(len(t) / 24), 'døgn', [round(float(x), 1) for x in (lo[0], la[0], lo[-1], la[-1])], 'østligst', round(float(np.nanmax(lo)), 1), 'nordligst', round(float(np.nanmax(la)), 1), 'størst km/døgn', round(float(np.nanmax(km))), flush=True)
        q = np.arange(0, len(t), 24 * 3); R.append(dict(start=t0.isoformat()[:10], steg=3, bane=[[round(float(x), 2), round(float(y), 2)] for x, y in zip(lo[q], la[q])]))
    if sys.argv[1:] != ['0']: json.dump(R, open(f'{UT}/drivere.json', 'w'), separators=(',', ':'))
