"""Pakker dataene til Tradle.  python bygg.py <raa> <byggmappe> <ut>
raa: svarene fra hent.py. byggmappe: land.json (geo.cjs) og geo.json (kart.py).
Skriver data.json (alt spillet trenger) og mer.json (import, 1995-2020 og kunder, hentes etterpå)."""
import json,sys,os,collections,datetime
RAA,B,UT=sys.argv[1:4]; HER=os.path.dirname(os.path.abspath(__file__))
rad=lambda fil:[l.rstrip('\n').split('|') for l in open(os.path.join(HER,fil),encoding='utf-8') if l[0]!='#' and l.strip()]
V=rad('varer.txt'); vi={v[0]:i for i,v in enumerate(V)}; KODE={k:i for i,v in enumerate(V) for k in v[1].split()}
KAT='energi mat fisk metall kjemi skog tekstil teknologi tjeneste'.split(); SLA={'malm':'metall','edel':'metall','elektro':'teknologi','maskin':'teknologi','bil':'teknologi'}
P={x['productId']:x['code'] for x in json.load(open(RAA+'/varer.json'))['c']}
G=json.load(open(B+'/geo.json')); LJ=json.load(open(B+'/land.json')); TXT={r[0]:r for r in rad('land.txt')}
ATL={l['iso3Code']:l['countryId'].split('-')[1] for l in json.load(open(RAA+'/land.json'))['locationCountry'] if not l['formerCountry']}
num2iso={int(v):k for k,v in ATL.items()}; ix={k:i for i,k in enumerate(G['iso'])}
les=lambda iso:json.load(open(f'{RAA}/l{ATL[iso]}.json'))
# Folketall som mangler i Atlas (FNs befolkningsprognoser, World Population Prospects 2024).
FOLK=dict(CUB=10980000,PRK=26500000,ERI=3540000,SYR=24670000,FRO=55000,GRL=56000)
KORT=dict(ARE='Emiratene',COD='DR Kongo',DOM='Dominikanske rep.',CAF='Sentralafr. rep.',ATG='Antigua',KNA='Saint Kitts',VCT='St. Vincent',TTO='Trinidad',FSM='Mikronesia',GNQ='Ekv.-Guinea',PNG='Papua Ny-Guinea')
DEL={d:t.split() for d,t in dict(af='AGO BDI BEN BFA BWA CAF CIV CMR COD COG COM CPV DJI DZA EGY ERI ETH GAB GHA GIN GMB GNB GNQ KEN LBR LBY LSO MAR MDG MLI MOZ MRT MUS MWI NAM NER NGA RWA SDN SEN SLE SOM SSD STP SWZ SYC TCD TGO TUN TZA UGA ZAF ZMB ZWE',
 eu='ALB AND AUT BEL BGR BIH BLR CHE CYP CZE DEU DNK ESP EST FIN FRA FRO GBR GRC HRV HUN IRL ISL ITA LTU LUX LVA MDA MKD MLT MNE NLD NOR POL PRT ROU RUS SMR SRB SVK SVN SWE UKR VAT',
 na='ATG BHS BLZ BRB CAN CRI CUB DMA DOM GRD GRL GTM HND HTI JAM KNA LCA MEX NIC PAN SLV TTO USA VCT',sa='ARG BOL BRA CHL COL ECU GUY PER PRY SUR URY VEN',oc='AUS FJI FSM KIR MHL NRU NZL PLW PNG SLB TON TUV VUT WSM').items()}
delav=lambda k:next((d for d,l in DEL.items() if k in l),'as')
def grupper(par):
    g=collections.Counter()
    for pid,v in par:
        k=KODE.get(P[pid])
        if v and k is not None: g[k]+=v
    return g
def flat(g,minst,maks=99):  # [vare, promille*10, …] av det som er oppgitt
    t=sum(g.values()); r=[(k,round(1e4*v/t)) for k,v in g.most_common(maks) if v/t>=minst] if t else []
    return [x for p in r for x in p]
verden=collections.Counter(); alle={}
for iso in ATL:
    if iso in('USP','ANS'): continue
    r=les(iso)
    if not r['d']: continue
    alle[iso]=(r,grupper((x['productId'],x['exportValue']) for x in r['d']['n'])); verden+=alle[iso][1]
rang=collections.defaultdict(list)
for iso,(r,g) in alle.items():
    for k,v in g.items(): rang[k].append((v,iso))
for k in rang: rang[k].sort(reverse=True)
land=[]; mer=[]
for iso in G['iso']:
    r,g=alle[iso]; y={a['year']:a for a in r['d']['y']}; s=y.get(2024,{}); t=TXT[iso]; tot=sum(x['exportValue'] or 0 for x in r['d']['n'])
    imp=grupper((x['productId'],x['importValue']) for x in r['d']['n'])
    i=ix[iso]; L=LJ[iso]
    topp=sorted(((rang[k].index((v,iso))+1,-v,k) for k,v in g.items() if v/sum(g.values())>=.004),key=lambda q:(q[0],q[1]))[:3]
    def partnere(felt):
        p=[(q[felt] or 0,num2iso.get(int(q['partnerCountryId'].split('-')[1]))) for q in r['d']['p']]; p=[(v,k) for v,k in p if k in ix and v]; s=sum(v for v,_ in p) or 1
        return [x for v,k in sorted(p,reverse=True)[:8] for x in (ix[k],round(1e3*v/s))]
    andre=[a for a in t[2].split(',') if a] if len(t)>2 else []
    land.append(dict(i=iso,n=L['nb'],e=L['en'],a=andre,f=L['flagg'].split('/')[-1],m=G['midt'][i],k=G['km2'][i],v=int(t[1]),c=delav(iso),h=t[3] if len(t)>3 else '',w=t[4] if len(t)>4 else '',t=round(tot/1e6),b=s.get('population') or FOLK.get(iso,0),g=round((s.get('gdp') or 0)/1e6),x=flat(g,.0005),r=[z for a,_,k in topp for z in(k,a,round(1e3*g[k]/verden[k]))],p=partnere('exportValue')))
    if iso in KORT: land[-1]['o']=KORT[iso]
    # Hver historiske profil beholder de største varene. Resten vises samlet.
    hist={a:flat(grupper(v),.004,40) for a,v in r['h'].items() if v}
    mer.append(dict(m=flat(imp,.002),h=hist,s=partnere('importValue'),it=round(sum(x['importValue'] or 0 for x in r['d']['n'])/1e6)))
DATO=dict(aar=2024,kat=KAT,varer=[dict(i=v[0],n=v[2],e=v[3],k=KAT.index(SLA.get(v[4],v[4])),s=v[6],q=v[7],w=round(verden[j]/1e6),t=[z for a,iso in rang[j][:12] if iso in ix for z in(ix[iso],round(1e3*a/verden[j]))]) for j,v in enumerate(V)],land=land,d=G['d'])
os.makedirs(UT,exist_ok=True); w=lambda n,o:(open(f'{UT}/{n}','w',encoding='utf-8').write(json.dumps(o,ensure_ascii=False,separators=(',',':'))),print(n,os.path.getsize(f'{UT}/{n}')))
w('data.json',DATO); w('mer.json',mer)
# Ikoner: Material Design Icons (Apache 2.0) som én fil med <symbol>.
EGNE={'*bjelke':'M4 4h16v4h-5.5v8H20v4H4v-4h5.5V8H4z','*spole':'M6 3h12v3h-2v12h2v3H6v-3h2V6H6zm4 4v2h4V7zm0 4v2h4v-2zm0 4v2h4v-2z'}
if len(sys.argv)>4:
    import re
    ut={v[0]:EGNE.get(v[5]) or re.search(r' d="([^"]+)"',open(f'{sys.argv[4]}/{v[5]}.svg').read()).group(1) for v in V}
    w('ikoner.json',ut)
if '-v' in sys.argv:
    for l in land:
        if l['v']: print(l['i'],' '.join(f"{V[l['r'][q]][0]}#{l['r'][q+1]}({l['r'][q+2]/10:.0f}%)" for q in range(0,len(l['r']),3)),'| kunder',' '.join(f"{G['iso'][l['p'][q]]}{l['p'][q+1]/10:.0f}" for q in range(0,8,2) if q<len(l['p'])))
