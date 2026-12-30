import fsspec, h5py, numpy as np, json, datetime as dt
from concurrent.futures import ThreadPoolExecutor
U = 'https://noaa-oar-hourly-gdp-pds.s3.amazonaws.com/latest/gdp-v2.01.1.nc'; m = np.load('raa/gdp-meta.npz')
def en(i):
    with fsspec.open(U, block_size=2**19, cache_type='readahead').open() as f, h5py.File(f) as d:
        a, b = int(m['s'][i]), int(m['s'][i] + m['n'][i]); return i, {k: d[k][a:b] for k in ('time', 'lon', 'lat', 'sst', 've', 'vn')}, int(d['id'][i])
R = {}
with ThreadPoolExecutor(6) as ex:
    for i, q, n in ex.map(en, [2430, 505, 5391, 11068, 14286, 17429, 2557, 2671, 1653, 912]):
        t0 = dt.datetime(1970, 1, 1) + dt.timedelta(seconds=float(q['time'][0])); s = q['sst']; s = s - 273.15 if np.nanmax(s) > 100 else s; v = np.hypot(q['ve'], q['vn']); np.savez(f'raa/boye-{i}.npz', **{**q, 'sst': s}); lo = q['lon']; la = q['lat']
        print(i, 'id', n, t0.date(), round(len(lo) / 24), 'd', 'bane:', [(round(float(lo[k])), round(float(la[k])), round(float(s[k]), 1) if np.isfinite(s[k]) else None) for k in range(0, len(lo), 24 * 60)], 'maks km/t', round(float(np.nanmax(v)) * 3.6, 1), 'sst ok', np.isfinite(s).mean().round(2))
