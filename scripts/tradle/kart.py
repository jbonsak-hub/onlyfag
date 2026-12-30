"""Landraster og avstander for Tradle.  python kart.py <byggmappe>
Leser land.json/andre.json (geo.cjs). Skriver id.png (4096x2048, verdi = landnummer + 1, 255 = annet land) og geo.json."""
import json,sys,math,base64,numpy as np
from PIL import Image,ImageDraw
from scipy.spatial import cKDTree
B=sys.argv[1]; L=json.load(open(B+'/land.json')); A=json.load(open(B+'/andre.json')); isoer=sorted(L); W,H=4096,2048; S=2; R=6371.0
im=Image.new('L',(W*S,H*S),0); d=ImageDraw.Draw(im)
def rett(r):  # ringer over datolinja får sammenhengende lengdegrader
    ut=[tuple(r[0])]
    for x,y in r[1:]:
        while x-ut[-1][0]>180: x-=360
        while x-ut[-1][0]<-180: x+=360
        ut.append((x,y))
    if abs(ut[-1][0]-ut[0][0])>300: ut+=[(ut[-1][0],-90),(ut[0][0],-90)]  # Antarktis
    return ut
def fyll(r,v):
    r=rett(r)
    for sk in (-360,0,360):
        if max(x for x,_ in r)+sk>-180 and min(x for x,_ in r)+sk<180: d.polygon([((x+sk+180)/360*W*S,(90-y)/180*H*S) for x,y in r],fill=v)
def areal(r):
    a=np.radians(np.array(rett(r))); x,y=a[:,0],a[:,1]; return abs(np.sum((np.roll(x,-1)-x)*(2+np.sin(y)+np.sin(np.roll(y,-1)))))/2*R*R
def tyngde(r):
    a=np.array(rett(r)); x,y=a[:,0],a[:,1]; k=x*np.roll(y,-1)-np.roll(x,-1)*y; s=k.sum()/2 or 1e-9; return ((x+np.roll(x,-1))*k).sum()/6/s,((y+np.roll(y,-1))*k).sum()/6/s
def vek(p): p=np.radians(np.asarray(p,float)); return np.c_[np.cos(p[:,1])*np.cos(p[:,0]),np.cos(p[:,1])*np.sin(p[:,0]),np.sin(p[:,1])]
def tett(r,maks=.08):
    ut=[]; r=rett(r)
    for (x0,y0),(x1,y1) in zip(r,r[1:]):
        n=max(1,int(math.hypot((x1-x0)*math.cos(math.radians(y0)),y1-y0)/maks)); ut+=[(x0+(x1-x0)*i/n,y0+(y1-y0)*i/n) for i in range(n)]
    return ut
for o in A:
    for p in o['ringer']:
        fyll(p[0],255)
kant=[]; midt=[]; km2=[]; sen={'TUV':(179.2,-8.52)}
for i,k in enumerate(isoer):
    P=L[k]['ringer']
    if not P: P=[[[[sen[k][0]+.05*math.cos(t),sen[k][1]+.05*math.sin(t)] for t in np.linspace(0,2*math.pi,9)]]]
    ar=[areal(p[0]) for p in P]; h=int(np.argmax(ar)); hv=vek(tett(P[h][0]))
    for p in P:
        fyll(p[0],i+1)
        for hull in p[1:]: fyll(hull,0)
    # Avstand måles til hovedlandet og øyer i nærheten, ikke til fjerne besittelser.
    pk=[]
    for p,a in zip(P,ar):
        v=vek(p[0]); m=cKDTree(hv).query(v)[0].min()
        if 2*R*math.asin(min(1,m/2))<2000: pk+=[q for ring in p for q in tett(ring)]
    kant.append(vek(pk)); midt.append(tyngde(P[h][0])); km2.append(sum(ar))
# hull i ett land kan være et annet land (Lesotho, San Marino): tegn de små til slutt
for i in np.argsort(km2)[::-1]:
    k=isoer[i]
    if km2[i]<60000:
        for p in L[k]['ringer']: fyll(p[0],int(i)+1)
fa=np.asarray(im)[S//2::S,S//2::S]; Image.fromarray(fa).save(B+'/id.png',optimize=True)
T=[cKDTree(v) for v in kant]; n=len(isoer); D=np.zeros((n,n),np.uint16)
for i in range(n):
    for j in range(i):
        m=T[j].query(kant[i])[0].min(); km=2*R*math.asin(min(1,m/2)); D[i,j]=D[j,i]=0 if km<1.5 else round(km)
json.dump({'iso':isoer,'midt':[[round(x,2),round(y,2)] for x,y in midt],'km2':[round(a) for a in km2],'d':base64.b64encode(b''.join(D[i,:i].astype('<u2').tobytes() for i in range(n))).decode()},open(B+'/geo.json','w'))
ix={k:i for i,k in enumerate(isoer)}
for s in 'NOR-SWE NOR-RUS FRA-BRA NOR-DNK USA-RUS GBR-FRA ESP-MAR ZAF-LSO NZL-AUS IND-CHN NOR-JPN GRL-CAN ITA-VAT NLD-VEN'.split():
    a,b=s.split('-'); print(s,D[ix[a],ix[b]],end=' ')
print(midt[ix['NOR']],midt[ix['FRA']],midt[ix['USA']])
