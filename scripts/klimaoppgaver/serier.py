"""Målinger fra stasjoner og andre tidsserier: skriver data/serier.json."""
import csv, datetime as dt, json, os, re, statistics as st
from ghcn import dogn, les, maaneder, normal
from isd import les as isd, mellom
M = os.path.dirname(os.path.abspath(__file__)); UT = os.path.join(M, '../../assets/geography/klimaoppgaver/data'); GH = os.environ.get('DATASETT', '/home/user')
KLIMA = dict(bergen='NO000050540', oslo='NOM00001492', roros='NOE00109622', jakutsk='RSM00024959', nain='CAN08502800', karasjok='NOE00105498', svalbard='SV000001008', singapore='SNM00048698', darwin='ASN00014015', antofagasta='CI000085442', perth='ASN00009021',
             mumbai='IN012070800', hilo='USW00021504', kona='USW00021510', orlando='USW00012815', capetown='SFM00068816', alicante='SPE00101035', reykjavik='IC000004030', brekke='NOE00110761', solund='NOE00110878', fresvik='NOE00134430', ardal='NOE00134574', skjak='NOE00110110', bamako='MLM00061291', dakar='SGM00061641', kano='NIM00065046', ouaga='UVM00065503', belem='BRM00082191', tromso='NO000001026')
D = {}
def klima(s):
    try: n = normal(s)
    except Exception as e: print('mangler', s, e); return None
    if n['nt'] < 8 or None in n['t']: n.pop('t')
    if n['np'] < 8 or None in n['p']: n.pop('p')
    return n
from concurrent.futures import ThreadPoolExecutor
with ThreadPoolExecutor(8) as ex: D['klima'] = {k: v for k, v in zip(KLIMA, ex.map(klima, KLIMA.values())) if v}
for k, v in D['klima'].items(): print(k, v['nt'], v['np'], v.get('t'), v.get('p') and sum(v['p']))
P = maaneder(les('IN014020800')['PRCP'], True); D['klima']['cherrapunji'] = dict(p=[round(st.mean([v for (y, m), v in P.items() if m == i])) for i in range(1, 13)])
B = maaneder(dogn(les('NOM00001492'))); D['juli'] = [[y, round(B[y, 7], 1)] for y in range(1937, 2027)]
def timer(rader, felt, null): return [[round((q['tid'] - null).total_seconds() / 3600, 2)] + [q.get(k) for k in felt] for q in rader if any(q.get(k) is not None for k in felt)]
t0 = lambda s: dt.datetime.fromisoformat(s)
D['ingunn'] = timer([q for q in mellom('01102099999', '2024-01-30T12:00', '2024-02-01T18:00') if q['tid'].minute == 0], ('trykk', 'vind', 'retning'), t0('2024-01-30T12:00'))
D['front'] = timer([q for q in mellom('01317099999', '2020-11-18T06:00', '2020-11-19T18:00') if q['tid'].minute == 0], ('t', 'trykk', 'regn1', 'retning', 'vind'), t0('2020-11-17T18:00'))
D['fremantle'] = timer([q for q in mellom('94614099999', '2024-01-07T16:00', '2024-01-08T16:00') if q['tid'].minute == 0], ('t', 'retning', 'vind'), t0('2024-01-07T16:00'))
for navn, s, o in (('insalah', '60630599999', 1), ('manaus', '82111099999', -4)):
    a = t0('2022-04-03T00:00') - dt.timedelta(hours=o); d = {}
    for q in mellom(s, a.isoformat(), (a + dt.timedelta(hours=24)).isoformat()):
        if 't' in q: d.setdefault(round((q['tid'] - a).total_seconds() / 3600), (q['t'], q.get('dug')))
    D[navn] = [[h, *d[h]] for h in sorted(d)]; print(navn, D[navn])
S = {}; N = 0
for y in range(2014, 2024):
    f = open(os.path.join(os.environ.get('KLIMALAGER', '/tmp/klimalager'), f'isd-72205012815-{y}.csv')); d = {}
    for r in csv.DictReader(f):
        if r['REPORT_TYPE'].strip() != 'FM-15' or not r.get('AA1'): continue
        l = t0(r['DATE']) - dt.timedelta(hours=4); h, m, _, _ = r['AA1'].split(',')
        if l.month == 7 and int(h) == 1 and m != '9999': d[l.date(), l.hour] = max(d.get((l.date(), l.hour), 0), int(m) / 10)
    for (_, h), v in d.items(): S[h] = S.get(h, 0) + v
D['orlando'] = [round(S[h] / 10) for h in range(24)]; print('orlando', D['orlando'], sum(D['orlando']))
Y = {}
for s in ('CAN01114740', 'CAN01114741', 'CAN01114739', 'CAN01114746', 'CAN01114738'):
    for k, v in les(s).get('TMAX', {}).items():
        if '06' <= k[4:6] <= '08': Y[int(k[:4])] = max(Y.get(int(k[:4]), -99), v)
D['lytton'] = [[y, Y[y]] for y in sorted(Y)]
V = les('NOE00110128')['PRCP']; D['vang'] = [V.get(f'202308{d:02d}') for d in range(1, 21)]
R = {}; n = {}
for k, v in les('PEM00084401')['PRCP'].items():
    if '01' <= k[4:6] <= '04': R[int(k[:4])] = R.get(int(k[:4]), 0) + v; n[int(k[:4])] = n.get(int(k[:4]), 0) + 1
D['piura'] = [[y, round(R[y])] for y in range(1978, 1999) if n.get(y, 0) >= 60]
rad = lambda f: list(csv.DictReader(open(f'{GH}/{f}')))
D['co2'] = [[round(float(r['Decimal Date']), 2), float(r['Average'])] for r in rad('datasets/co2-ppm/data/co2-mm-mlo.csv') if float(r['Average']) > 0]
D['ph'] = [[int(r['year']), round(float(r['ph_insitu']), 3)] for r in rad('datasets/ocean-ph-hawaii/data/annual.csv')]
h = open(f'{M}/../../geografi.html').read(); q = re.search(r'const observedRaw=\[(.*?)\];', h, re.S).group(1); D['gistemp'] = [[int(a), int(b) / 100] for a, b in re.findall(r'\[(\d{4}),(-?\d+)\]', q)]
print('gistemp', len(D['gistemp']), D['gistemp'][-3:], 'co2', D['co2'][-1], 'ph', D['ph'][-1])
a = {int(float(r['Time'])): float(r['GMSL']) for r in rad('datasets/sea-level-rise/data/CSIRO_Recons_gmsl_yr_2019.csv')}; b = {int(r['year']): float(r['gmsl_mm']) for r in rad('datasets/sea-level-rise/data/satellite-gmsl-annual.csv')}
d = st.mean(a[y] - b[y] for y in b if y in a); D['hav'] = [[y, round((a[y] if y in a else b[y] + d) - a[1900])] for y in range(1900, max(b) + 1)]; print('hav', D['hav'][-1])
L = {}
for r in rad('owid/co2-data/owid-co2-data.csv'): L.setdefault(r['country'], {})[int(r['year'])] = r
LAND = {'Qatar': 'Qatar', 'United States': 'USA', 'China': 'Kina', 'Norway': 'Norge', 'India': 'India', 'Bangladesh': 'Bangladesh', 'Malawi': 'Malawi', 'Germany': 'Tyskland', 'Sweden': 'Sverige', 'Switzerland': 'Sveits', 'Brazil': 'Brasil', 'Nigeria': 'Nigeria', 'Russia': 'Russland'}
D['utslipp'] = {n: dict(tot=round(float(L[k][2024]['co2']), 1), pers=round(float(L[k][2024]['co2_per_capita']), 2), forbruk=round(float(L[k][2023]['consumption_co2_per_capita']), 2), pers23=round(float(L[k][2023]['co2_per_capita']), 2), folk=round(float(L[k][2024]['population']) / 1e6, 1), sum=round(float(L[k][2024]['cumulative_co2']) / 1000, 1)) for k, n in LAND.items()}; print(D['utslipp'])
json.dump(D, open(f'{UT}/serier.json', 'w'), separators=(',', ':'), ensure_ascii=False); print(os.path.getsize(f'{UT}/serier.json') // 1024, 'kB')
