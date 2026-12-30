"""Banene til kjente tropiske stormer, funnet som laveste lufttrykk i ERA5 hver 6. time. Skriver data/orkaner.json."""
import datetime as dt, json, os, sys
from concurrent.futures import ThreadPoolExecutor
import numpy as np
from era5 import felt
from ghcn import LAGER
UT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../assets/geography/klimaoppgaver/data')
# navn: (start, timer, lengdegrad, breddegrad, hav)
S = {
 'Katrina 2005': ('2005-08-25T00', 126, -78.5, 26.2, 'atl'), 'Ian 2022': ('2022-09-25T00', 150, -79, 15, 'atl'), 'Maria 2017': ('2017-09-17T12', 240, -56, 13.5, 'atl'), 'Fabian 2003': ('2003-08-30T00', 216, -48, 16, 'atl'),
 'Haiyan 2013': ('2013-11-04T12', 156, 150, 6.8, 'sth'), 'Hagibis 2019': ('2019-10-06T12', 168, 158, 14, 'sth'), 'Rai 2021': ('2021-12-14T12', 150, 134, 8.5, 'sth'), 'Mangkhut 2018': ('2018-09-08T00', 216, 164, 12, 'sth'), 'Hato 2017': ('2017-08-21T00', 66, 126, 20.3, 'sth'),
 'Amphan 2020': ('2020-05-16T12', 114, 86, 10.7, 'ind'), 'Fani 2019': ('2019-04-28T00', 144, 87.5, 6, 'ind'), 'Phailin 2013': ('2013-10-09T12', 90, 95, 13, 'ind'), 'Gonu 2007': ('2007-06-02T12', 114, 67, 15, 'ind'),
 'Idai 2019': ('2019-03-09T12', 144, 40, -17.5, 'ind'), 'Freddy 2023': ('2023-02-08T00', 384, 112, -16, 'ind'), 'Enawo 2017': ('2017-03-04T00', 96, 56, -13.5, 'ind'),
 'Yasi 2011': ('2011-01-31T00', 78, 170, -14, 'aus'), 'Winston 2016': ('2016-02-16T00', 180, 178, -17, 'aus'), 'Pam 2015': ('2015-03-10T00', 132, 169.5, -11, 'aus'), 'Marcus 2018': ('2018-03-18T00', 132, 126, -13.5, 'aus'),
 'Patricia 2015': ('2015-10-21T00', 72, -95.5, 13, 'ost'), 'Hector 2018': ('2018-08-01T00', 240, -118, 13.5, 'ost'), 'Norma 2023': ('2023-10-18T00', 114, -107, 15.5, 'ost'),
}
def bane(a):
    navn, (t0, timer, lo, la, hav) = a; f = f"{LAGER}/ork-{navn.replace(' ', '-')}.json"
    if os.path.exists(f): return navn, hav, json.load(open(f))
    ut = []; d = (0, 0); t = dt.datetime.fromisoformat(t0)
    for h in range(0, timer + 1, 6):
        P = felt('mean_sea_level_pressure', t + dt.timedelta(hours=h)); r = 12 if ut else 16
        j0, i0 = round((90 - la - d[1]) * 4), round((lo + d[0] + 180) * 4); j = np.arange(j0 - r, j0 + r + 1); i = np.arange(i0 - r, i0 + r + 1) % 1440
        B = P[np.ix_(j, i)]; q = np.unravel_index(B.argmin(), B.shape); W = np.clip(B[q] + 300 - B, 0, None); y, x = np.mgrid[0:B.shape[0], 0:B.shape[1]]
        ny = (((W * x).sum() / W.sum() + i0 - r) / 4 - 180, 90 - ((W * y).sum() / W.sum() + j0 - r) / 4); d = (ny[0] - lo, ny[1] - la) if ut else (0, 0); lo, la = ny; ut.append([round(float(lo), 2), round(float(la), 2), round(float(B[q]) / 100)])
    json.dump(ut, open(f, 'w')); return navn, hav, ut
if __name__ == '__main__':
    with ThreadPoolExecutor(12) as ex: R = [dict(navn=n, hav=h, bane=b) for n, h, b in ex.map(bane, S.items())]
    json.dump(R, open(f'{UT}/orkaner.json', 'w'), ensure_ascii=False, separators=(',', ':'))
    for r in R: print(r['navn'], r['hav'], min(p[2] for p in r['bane']), r['bane'][0][:2], r['bane'][len(r['bane']) // 2][:2], r['bane'][-1][:2])
