"""Høydedata med høy oppløsning. hoyder(u, w, h, kilde) gir meter over havet på et merkatorutsnitt.
  ark    ArcticDEM v4.1, 2 m (nord for 60°, overflatemodell)
  glo    Copernicus GLO-30, 30 m (hele verden)
  terr   Terrain Tiles, som i de andre kartene"""
import math, os
import numpy as np
os.environ.setdefault('GDAL_DISABLE_READDIR_ON_OPEN', 'EMPTY_DIR'); os.environ.setdefault('CPL_VSIL_CURL_ALLOWED_EXTENSIONS', '.tif'); os.environ.setdefault('GDAL_NUM_THREADS', '4'); os.environ.setdefault('VSI_CACHE', 'TRUE')
import hashlib, rasterio
from concurrent.futures import ThreadPoolExecutor
from pyproj import Transformer
from rasterio.enums import Resampling
from rasterio.transform import from_bounds
from rasterio.vrt import WarpedVRT
from terreng import RAA, dem, lat, lon
ARK = '/vsicurl/https://pgc-opendata-dems.s3.us-west-2.amazonaws.com/arcticdem/mosaics/v4.1/2m/{0}/{0}_{1}_{2}_2m_v4.1_dem.tif'
GLO = '/vsicurl/https://copernicus-dem-30m.s3.amazonaws.com/{0}/{0}.tif'
V = 20037508.342789244
def arkfliser(u):
    T = Transformer.from_crs(3857, 3413, always_xy=True); s = set()
    for i in np.linspace(0, 1, 17):
        for j in np.linspace(0, 1, 17):
            x, y = T.transform((u.x0 + i * (u.x1 - u.x0)) * 2 * V - V, V - (u.y0 + j * (u.y1 - u.y0)) * 2 * V); c, r = (x + 4e6) / 1e5, (y + 4e6) / 1e5
            s.add(ARK.format(f'{int(r) + 1:02d}_{int(c) + 1:02d}', int(r % 1 * 2) + 1, int(c % 1 * 2) + 1))
    return sorted(s)
def glofliser(u):
    a, b, c, d = u.boks(); ut = []
    for la in range(math.floor(b), math.floor(d) + 1):
        for lo in range(math.floor(a), math.floor(c) + 1):
            ut.append(GLO.format(f"Copernicus_DSM_COG_10_{'N' if la >= 0 else 'S'}{abs(la):02d}_00_{'E' if lo >= 0 else 'W'}{abs(lo):03d}_00_DEM"))
    return ut
def hoyder(u, w, h, kilde='terr'):
    if kilde == 'terr': return dem(u.x0, u.y0, u.x1, u.y1, w)[0][:h]
    k = f"{RAA}/h-{hashlib.md5(f'{u.x0:.9f}{u.x1:.9f}{u.y0:.9f}{u.y1:.9f}{w}x{h}{kilde}'.encode()).hexdigest()[:12]}.npy"
    if os.path.exists(k): return np.load(k)
    b = (u.x0 * 2 * V - V, V - u.y1 * 2 * V, u.x1 * 2 * V - V, V - u.y0 * 2 * V); t = from_bounds(*b, w, h); egen = 2.2 if kilde == 'ark' else 32
    m = u.meter(w)
    def les(f):
        try:
            with rasterio.open(f) as d, WarpedVRT(d, crs='EPSG:3857', transform=t, width=w, height=h, resampling=Resampling.cubic if m < egen else Resampling.average if m > 2 * egen else Resampling.bilinear, src_nodata=-9999, nodata=-9999) as v: return v.read(1)
        except rasterio.errors.RasterioIOError as e: print('mangler', f.split('/')[-1]); return None
    ut = np.full((h, w), -9999, 'f4')
    with ThreadPoolExecutor(4) as e:
        for a in e.map(les, arkfliser(u) if kilde == 'ark' else glofliser(u)):
            if a is not None: ut = np.where(ut < -500, a, ut)
    hull = ut < -500
    if hull.any():
        # Hull fylles fra Terrain Tiles, løftet så kantene møtes.
        from scipy.ndimage import binary_dilation, distance_transform_edt, gaussian_filter
        F = dem(u.x0, u.y0, u.x1, u.y1, w)[0][:h]; hull = binary_dilation(hull, iterations=3)
        if hull.mean() < .9: i = distance_transform_edt(hull, return_distances=False, return_indices=True); D = np.where(hull, (ut - F)[tuple(i)], ut - F); F = F + np.where(hull, gaussian_filter(D, 8), 0)
        ut = np.where(hull, F, ut)
    ut = ut.astype('f4'); np.save(k, ut); return ut
