"""Bygger de 43 områdene fra OSM-grenser og OSM-kystlinje. python omrader.py -> omrader.json og flater.pkl"""
import os,json,re,numpy as np,pyarrow.parquet as pq,shapely,pyproj,gzip
from shapely import ops
from shapely.geometry import Polygon,MultiPolygon,shape
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../assets/geography/oslo-bydeler/');K=145000/1168
old=json.load(open(R+'oslo.json'))
tr=pyproj.Transformer.from_crs(4326,25833,always_xy=True);P=lambda g:shapely.transform(g,lambda p:np.stack(tr.transform(p[:,0],p[:,1]),1))
def U(g):return shapely.transform(g,lambda p:np.stack([16+(p[:,0]-190000)/K,16+(6720000-p[:,1])/K],1))
def fra(d):
    out=None
    for s in re.findall(r'M[^M]+',d):
        p=[(190000+(float(a)-16)*K,6720000-(float(b)-16)*K) for a,b in re.findall(r'(-?[\d.]+)[ ,](-?[\d.]+)',s)]
        if len(p)>2:
            q=shapely.make_valid(Polygon(p));out=q if out is None else out.symmetric_difference(q)
    return out
G={s['n']:fra(s['d']) for s in old['states']};alle=shapely.box(190000+(470-16)*K,6720000-(740-16)*K,190000+(770-16)*K,6720000-(440-16)*K)
w=pq.read_table('raa/water.parquet').to_pylist();gv=[(P(shapely.from_wkb(r['geometry'])),r) for r in w if r['class'] in('ocean','water','lake','reservoir','river','pond') and shapely.from_wkb(r['geometry']).geom_type in('Polygon','MultiPolygon')]
hav=shapely.union_all([g for g,r in gv if r['class']=='ocean']).intersection(alle);land=alle.difference(hav)
D=pq.read_table('raa/division_area.parquet').to_pylist()
dv={(r['subtype'],r['names']['primary']):P(shapely.from_wkb(r['geometry'])) for r in D if r['class']=='land' and r['names']}
deler=sorted(shapely.get_parts(land),key=lambda g:-g.area);fast=[g for g in deler if g.area>5e6]

F=shapely.union_all(fast)
by=['Gamle Oslo','Grünerløkka','Sagene','St. Hanshaugen','Frogner','Ullern','Vestre Aker','Nordre Aker','Bjerke','Grorud','Stovner','Alna','Østensjø','Nordstrand','Søndre Nordstrand','Sentrum']
oyer=['Langøyene','Gressholmen','Lindøya','Malmøya','Ulvøya','Ormøya','Hovedøya','Nakholmen','Bleikøya']
vann=['Bogstadvannet','Sognsvann','Maridalsvannet','Lutvann','Nøklevann'];marka=['Nordmarka','Østmarka','Lillomarka'];nabo=['Nesodden','Lørenskog','Nordre Follo','Nittedal','Lillestrøm'];vest=['Eiksmarka','Jar','Lysaker','Bærumsmarka']
UA=shapely.union_all;fra_=lambda n:dv.get(('macrohood',n)) or dv.get(('neighborhood',n));N={};hit={}
def rens(g,m=4000):
    p=[q for q in shapely.get_parts(shapely.make_valid(g)) if q.geom_type=='Polygon' and q.area>m];return UA(p) if p else g
for n in by:N[n]=rens(fra_(n).intersection(F))
# Bygdøy er en del av bydel Frogner, men et eget mål
J=json.load(gzip.open(R+'sources/bygdoy.geojson.gz'));src=UA([shape(f['geometry']) for f in J['features']])
if src.bounds[0]<180:src=P(src)
hit['Frogner']=N['Frogner'];r=sorted(shapely.get_parts(N['Frogner'].difference(src)),key=lambda g:-g.area)
bg=UA([N['Frogner'].intersection(src)]+[g for g in r[1:] if g.distance(src)<30 and g.boundary.intersection(src.buffer(3)).length>g.boundary.intersection(r[0].buffer(3)).length])
bg=max(shapely.get_parts(rens(bg)),key=lambda g:g.area);N['Bygdøy']=bg;N['Frogner']=rens(N['Frogner'].difference(bg))
sjo={n:max([(g,r) for g,r in gv if r['class']!='ocean' and r['names'] and r['names']['primary']==n],key=lambda q:q[0].area)[0] for n in vann}
sjoer={n:Polygon(max(shapely.get_parts(g),key=lambda q:q.area).exterior) for n,g in sjo.items()}   # holmene hører til vannet
for n in vann:N[n]=sjoer[n]
VA=UA(list(sjoer.values()))
M=dv[('neighborhood','Marka')].intersection(F);T={n:M.intersection(G[n]) for n in marka};rest=M.difference(UA(list(T.values())))
for p in shapely.get_parts(rest):
    n=min(marka,key=lambda k:(p.distance(G[k]),-p.boundary.intersection(G[k].buffer(5)).length));T[n]=UA([T[n],p])
for runde in range(3):
    lose=[]
    for n in marka:
        p=sorted(shapely.get_parts(shapely.make_valid(T[n])),key=lambda g:-g.area);T[n]=p[0];lose+=p[1:]
    for p in sorted(lose,key=lambda g:-g.area):
        if p.geom_type!='Polygon' or p.area<1:continue
        n=max(marka,key=lambda k:(p.boundary.intersection(T[k].buffer(3)).length,-p.distance(T[k])));T[n]=UA([T[n],p])
kom={n:dv[('county',n)] for n in nabo+['Oslo','Bærum']};O=kom['Oslo']
synlig=O.buffer(5600).intersection(shapely.box(190000+(496-16)*K,6720000-(720-16)*K,190000+(748-16)*K,6720000-(468-16)*K))
for n in marka:
    N[n]=rens(T[n].intersection(synlig),20000);hit[n]=UA([T[n],G[n].buffer(0)]+[g for g in sjoer.values() if g.intersection(M).area>.5*g.area and g.distance(T[n])<40])
for n in nabo:N[n]=rens(kom[n].intersection(F).difference(O).intersection(synlig),20000)
B=kom['Bærum'].intersection(F).intersection(synlig);T={n:B.intersection(G[n]) for n in vest}
naer=B.difference(UA(list(T.values()))).intersection(UA(list(T.values())).buffer(150))
for p in shapely.get_parts(naer):
    if p.area<250000 and p.distance(O)<60:
        n=max(vest,key=lambda k:p.boundary.intersection(G[k].buffer(8)).length);T[n]=UA([T[n],p])
hit['Eiksmarka']=T['Eiksmarka'];T['Eiksmarka']=T['Eiksmarka'].difference(T['Bærumsmarka'])
for n in vest:N[n]=rens(T[n].difference(VA),20000)
for n in N:
    if n not in vann:N[n]=N[n].difference(VA)
for n in oyer:
    N[n]=UA([g for g in deler if g.area<5e6 and G[n].intersection(g).area>.6*g.area])
navn=[s['n'] for s in old['states']];assert set(navn)==set(N),set(navn)^set(N)
# Felles kantnett: alle grenser nodes sammen, og hver flate får én eier. Da deler naboer nøyaktig samme linje.
A=[shapely.set_precision(shapely.make_valid(N[n]),.5) for n in navn]
L=shapely.set_precision(shapely.union_all([a.boundary for a in A],grid_size=.5),.5)
fl=[p for p in shapely.get_parts(shapely.polygonize([L])) ];tre=shapely.STRtree(A);eier={i:[] for i in range(len(A))}
for p in fl:
    c=p.representative_point();k=[i for i in tre.query(c,predicate='within')]
    if k:eier[k[0]].append(p)
    elif p.area<20000:  # smal glipe: nærmeste nabo med lengst felles kant
        k=max(range(len(A)),key=lambda i:p.boundary.intersection(A[i].boundary.buffer(1)).length);
        if navn[k] not in vann:eier[k].append(p)
A=[shapely.union_all(eier[i]) for i in range(len(A))]
A=[UA([p for p in shapely.get_parts(g) if p.area>4000]) for g in A]
ok=shapely.coverage_is_valid(np.array(A));print('gyldig dekning',ok)
C=shapely.coverage_simplify(np.array(A),7)
print('punkter',sum(shapely.get_num_coordinates(A)),'->',sum(shapely.get_num_coordinates(C)),'gyldig etter',shapely.coverage_is_valid(C))
import pickle;pickle.dump(dict(navn=navn,C=list(C),hit={k:shapely.simplify(v,12) for k,v in hit.items()},O=O,F=F,deler=deler),open('flater.pkl','wb'))
print(' | '.join(f'{n} {c.area/1e6:.2f} {len(shapely.get_parts(c))}' for n,c in zip(navn,C)))
# kantlinjer: indre bydelsgrenser, kommunegrensa og nabogrenser (delt etter avstand til Oslo, slik at de tones ut)
nr={n:i for i,n in enumerate(navn)};inne=set(by+marka+['Bygdøy']);b=lambda n:C[nr[n]].boundary
lm=lambda g:shapely.line_merge(g) if g.geom_type=='MultiLineString' else g
Oi=UA([C[nr[n]] for n in inne]+[C[nr[n]] for n in vann]);
par=[];I=sorted(inne)
for i,a_ in enumerate(I):
    for b_ in I[:i]:
        q=b(a_).intersection(b(b_))
        if not q.is_empty:par.append(q)
lin=lambda g:UA([x for x in shapely.get_parts(shapely.get_parts(g) if False else g) if x.geom_type=='LineString'])
flat=lambda gs:UA([x for g in gs for x in shapely.get_parts(g) if x.geom_type in('LineString',)])
indre=lm(flat(par));ute=[n for n in navn if n not in inne and n not in vann and n not in oyer]
komm=lm(flat([Oi.boundary.intersection(b(n)) for n in ute]+[Oi.boundary.difference(UA([F.boundary.buffer(12)]))]))
par=[]
for i,a_ in enumerate(ute):
    for b_ in ute[:i]:
        q=b(a_).intersection(b(b_))
        if not q.is_empty:par.append(q)
ytre=lm(flat(par+[b(n).difference(UA([Oi.buffer(12),F.boundary.buffer(12),synlig.boundary.buffer(30)]+[C[nr[m]].buffer(3) for m in ute if m!=n])) for n in vest]))
def D(g,k=1):
    ut=[]
    for r_ in shapely.get_parts(g):
        ring=[r_.exterior]+list(r_.interiors) if r_.geom_type=='Polygon' else [r_] if r_.geom_type=='LineString' else []
        for q in ring:
            p=np.round((shapely.get_coordinates(U(q)))*100).astype(int);d=np.diff(p,axis=0);d=d[(d!=0).any(1)]
            if len(d)<1:continue
            f=lambda v:('' if v<0 else ' ')+str(v)
            t=''.join((f(x)+f(y)) for x,y in (d[:-1] if r_.geom_type=='Polygon' else d));ut.append(f'M{p[0][0]} {p[0][1]}l{t.strip()}'+('z' if r_.geom_type=='Polygon' else ''))
    return ''.join(ut)
ringer=[]
for i,(x,y) in enumerate([(0,900),(900,1800),(1800,2700),(2700,3600),(3600,4500)]):
    ringer.append(D(lm(flat([ytre.intersection(O.buffer(y).difference(O.buffer(x)))]))))
om=[]
for s_ in old['states']:
    n=s_['n'];g=C[nr[n]];q=g.intersection(O.buffer(2600)) if n in ute else g;q=max(shapely.get_parts(q),key=lambda p:p.area)
    if n in oyer:c=U(q.representative_point() if not q.contains(q.centroid) else q.centroid)
    else:
        m=shapely.maximum_inscribed_circle(q,20);c=U(shapely.Point(m.coords[0]))
    gr='by' if n in by else 'oy' if n in oyer else 'vann' if n in vann else 'marka' if n in marka+['Bærumsmarka'] else 'bygdoy' if n=='Bygdøy' else 'nabo'
    o=dict(n=n,a=s_['a'],g=gr,c=[round(c.x,2),round(c.y,2)],d=D(g))
    if s_.get('category')=='postal-area':o['post']=1
    if n in hit:o['h']=D(hit[n].intersection(shapely.box(*synlig.bounds)))
    om.append(o)
ut=dict(ruleset='oslo-areas-v5',skala=100,crs='EPSG:25833',omrader=om,grenser=dict(indre=D(indre),kommune=D(komm),nabo=ringer))
json.dump(ut,open('omrader.json','w'),ensure_ascii=False,separators=(',',':'));import os;print(os.path.getsize('omrader.json'),{k:len(v) for k,v in ut['grenser'].items()},[len(r) for r in ringer])
