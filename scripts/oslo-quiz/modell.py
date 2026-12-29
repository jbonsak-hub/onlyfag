"""Tegner Oslo-modellen i ruter. python modell.py felles | rute <dag|natt> <bx> <by>  (S=32: 3,9 m per piksel, 4x4 ruter à 2048 px)"""
import sys,math,time,os,pickle,numpy as np,numba as nb,pyarrow.parquet as pq,shapely,pyproj,rasterio
from scipy import ndimage as nd
from rasterio import features,warp
from rasterio.transform import Affine
import shapely.ops
from PIL import Image
U0,V0,N=494,466,256;K=145000/1168;S=32;B=2048;MG=704
E0=190000+(U0-16)*K;N0=6720000-(V0-16)*K
tr=pyproj.Transformer.from_crs(4326,25833,always_xy=True)
P=lambda g:shapely.transform(g,lambda p:np.stack(tr.transform(p[:,0],p[:,1]),1))
def lin(c):c=np.array([int(c[i:i+2],16) for i in(1,3,5)])/255;return np.where(c<=.04045,c/12.92,((c+.055)/1.055)**2.4).astype('float32')
def srgb(a):a=np.clip(a,0,1);return np.where(a<=.0031308,a*12.92,1.055*a**(1/2.4)-.055)
def mix(a,b,t):return a+(b-a)*t[...,None]
@nb.njit(fastmath=True)
def skygge(H,px,az,el,maks,bl):
    n,m=H.shape;o=np.ones((n,m),nb.float32);dx=math.sin(az);dy=-math.cos(az);te=math.tan(el);steg=int(maks/px)
    for i in range(n):
        for j in range(m):
            h0=H[i,j];s=1.0;f=1.0
            while s<steg:
                y=i+dy*s;x=j+dx*s
                if y<0 or x<0 or y>=n-1 or x>=m-1:break
                a=int(y);b=int(x);fy=y-a;fx=x-b
                h=(H[a,b]*(1-fx)+H[a,b+1]*fx)*(1-fy)+(H[a+1,b]*(1-fx)+H[a+1,b+1]*fx)*fy
                d=s*px;c=(h0+d*te-h)/(d*bl+px*.6)+.5
                if c<f:
                    f=c
                    if f<=0:f=0;break
                s+=1.0 if s<30 else 1.0+(s-30)*.05
            o[i,j]=f
    return o
@nb.njit(fastmath=True)
def himmel(H,px,maks,R):
    n,m=H.shape;o=np.zeros((n,m),nb.float32);r=[1.0]
    while r[-1]*px<maks:r.append(r[-1]*1.5+.7)
    r=np.array(r)
    for i in range(n):
        for j in range(m):
            t=0.0
            for q in range(R):
                dx=math.cos(2*math.pi*q/R);dy=math.sin(2*math.pi*q/R);mx=0.0
                for s in r:
                    y=int(i+dy*s+.5);x=int(j+dx*s+.5)
                    if y<0 or x<0 or y>=n or x>=m:break
                    v=(H[y,x]-H[i,j])/(s*px)
                    if v>mx:mx=v
                t+=1-mx/math.sqrt(1+mx*mx)
            o[i,j]=t/R
    return o
@nb.njit
def hvit(n,m,y0,x0,f):
    o=np.empty((n,m),nb.float32)
    for i in range(n):
        for j in range(m):
            h=(np.uint32(i+y0+9999)*np.uint32(73856093))^(np.uint32(j+x0+9999)*np.uint32(19349663))^np.uint32(f*83492791)
            h=np.uint32(h^(h>>np.uint32(13)))*np.uint32(1274126177);h=np.uint32(h^(h>>np.uint32(16)));h=np.uint32(h*np.uint32(2246822519));h=np.uint32(h^(h>>np.uint32(13)))
            o[i,j]=np.float32(h)/np.float32(4294967296.0)
    return o
def last(n,box,cols=()):
    t=pq.read_table(f'raa/{n}.parquet',columns=['geometry','subtype','class']+list(cols));g=shapely.from_wkb(t['geometry'].to_numpy(zero_copy_only=False))
    ll=shapely.transform(box.buffer(400),lambda p:np.stack(tr.transform(p[:,0],p[:,1],direction='INVERSE'),1));k=np.flatnonzero(shapely.box_auto(g) if False else shapely.intersects(shapely.box(*shapely.bounds(g).T),shapely.box(*ll.bounds)))
    return P(g[k]),t.select(['subtype','class']+list(cols)).take(k).to_pylist()
def komm(n):
    return P([shapely.from_wkb(r['geometry']) for r in pq.read_table('raa/division_area.parquet').to_pylist() if r['subtype']=='county' and r['class']=='land' and r['names']['primary']==n][0])
def fokus():
    f=pickle.load(open('flater.pkl','rb'));return komm('Oslo'),f['C'][f['navn'].index('Langøyene')].buffer(8)
def felles():   # langsomme overganger for hele kartet, i grov oppløsning
    s=8;px=K/s;W=N*s;hav=np.load('lag/hav8.npy')>0;T=Affine(px,0,E0,0,-px,N0);o=features.rasterize([(fokus()[0],1)],(W,W),transform=T,dtype='uint8')>0
    do=nd.distance_transform_edt(~o)*px;hv=hav.astype('float32')
    d=[np.clip(nd.gaussian_filter(hv,m/px)*2-1,0,1) for m in(90,330,1000)];dyp=.30*d[0]+.34*d[1]+.36*d[2]
    t=np.clip((do-1700)/3700,0,1);t=t*t*(3-2*t)
    r=np.arange(W,dtype='float32')*px;kx=np.minimum(np.minimum(r,r[-1]-r)[None,:],np.minimum(r,r[-1]-r)[:,None]);q=1-np.clip(kx/2600,0,1);q=q*q*(3-2*q)
    # fjorden får løpe lenger ut enn landet, slik at den ikke slutter midt i bildet
    ys=np.arange(W)[:,None]*px;ts=np.clip((do-5200)/5200,0,1);ts=ts*ts*(3-2*ts)
    hm=np.clip(nd.gaussian_filter(hv,60/px),0,1);t=np.maximum(np.where(hav,ts,t),q)
    skog=np.clip(nd.gaussian_filter(np.load('lag/tre8.npy')/255.,60/px),0,1)
    np.savez('lag/felles',dyp=dyp.astype('float32'),ton=t.astype('float32'),skog=skog.astype('float32'));print('felles')
def rute(tema,bx,by):
    t0=time.time();natt=tema=='natt';px=K/S;W=B+2*MG;x0=bx*B-MG;y0=by*B-MG;T=Affine(px,0,E0+x0*px,0,-px,N0-y0*px)
    box=shapely.box(T.c,T.f-W*px,T.c+W*px,T.f)
    ras=lambda gs,v=1,dt='uint8':np.zeros((W,W),dt) if len(gs)==0 else features.rasterize(zip(gs,[v]*len(gs) if np.isscalar(v) else v),(W,W),transform=T,dtype=dt)
    G=lambda a,m:nd.gaussian_filter(a.astype('float32'),m/px)
    F=np.load('lag/felles.npz')
    def opp(n):
        a=F[n];i=(np.arange(W)+y0+.5)/4-.5;j=(np.arange(W)+x0+.5)/4-.5
        i=np.clip(i,0,a.shape[0]-1.001);j=np.clip(j,0,a.shape[1]-1.001);a0=i.astype(int);b0=j.astype(int);fi=(i-a0)[:,None].astype('float32');fj=(j-b0)[None,:].astype('float32')
        return (a[a0][:,b0]*(1-fj)+a[a0][:,b0+1]*fj)*(1-fi)+(a[a0+1][:,b0]*(1-fj)+a[a0+1][:,b0+1]*fj)*fi
    # høyder
    xs=range(4333,4350);ys=range(2373,2393);M=np.zeros((len(ys)*256,len(xs)*256),'float32')
    for i,x in enumerate(xs):
        for j,y in enumerate(ys):
            a=np.asarray(Image.open(f'raa/dem/{x}-{y}.png').convert('RGB')).astype('float32');M[j*256:j*256+256,i*256:i*256+256]=a[...,0]*256+a[...,1]+a[...,2]/256-32768
    R=20037508.342789244;s=2*R/(8192*256);Z=np.zeros((W,W),'float32')
    warp.reproject(M,Z,src_transform=Affine(s,0,-R+4333*256*s,0,-s,R-2373*256*s),src_crs='EPSG:3857',dst_transform=T,dst_crs='EPSG:25833',resampling=rasterio.enums.Resampling.cubic_spline);del M
    dek=np.load('raa/dekke.npz');ta=Affine(*dek['t'])
    def dekke(v):
        o=np.zeros((W,W),'float32');warp.reproject(np.isin(dek['a'],v).astype('float32'),o,src_transform=ta,src_crs='EPSG:4326',dst_transform=T,dst_crs='EPSG:25833',resampling=rasterio.enums.Resampling.bilinear);return o
    poly=lambda g:shapely.get_type_id(g)>=3;KL=lambda r:np.array([q['class'] for q in r],object)
    g,r=last('water',box);p=poly(g);c=KL(r);hav=ras(g[p&(c=='ocean')])>0
    vann=ras(g[p&~np.isin(c,['ocean','bay','strait','swimming_pool','wastewater','fish_pass','shoal','cape'])])>0
    elv=(ras(shapely.buffer(g[~p&np.isin(c,['river','canal'])],5))>0)&~hav
    bekk=(ras(shapely.buffer(g[~p&(c=='stream')],2.4))>0)&~hav&~vann
    O,L=fokus();oslo=ras([O])>0;fok=(oslo|(ras([L])>0))&~hav
    g,r=last('building',box,['height','num_floors']);p=poly(g);g=g[p];r=[q for q,b in zip(r,p) if b]
    std={'garage':3,'garages':3,'shed':2.5,'house':7,'detached':7,'cabin':4,'apartments':14,'terrace':7,'semidetached_house':7,'office':20,'retail':9,'warehouse':9,'industrial':10,'school':10,'church':18,None:6}
    h=np.array([q['height'] or (q['num_floors'] or 0)*3.1 or std.get(q['class'],8) for q in r],'float32');h=np.clip(h,2.5,120);o=np.argsort(h)
    bygg=ras(g[o],h[o],'float32') if len(g) else np.zeros((W,W),'float32')
    g,r=last('land_use',box);p=poly(g);c=KL(r);park=ras(g[p&np.isin(c,['park','grass','village_green','garden','golf_course','fairway','recreation_ground','pitch','cemetery','meadow'])])>0;jorde=ras(g[p&np.isin(c,['farmland','meadow','orchard'])])>0
    g,r=last('land',box);c=KL(r);traer=ras(shapely.buffer(g[c=='tree'],4.2))>0;del g,r
    sjo=hav|vann;Z=np.maximum(Z,0);Z[hav]=0;Z=G(Z,12);tre=np.maximum(G(dekke([10,20]),12),0)
    # små trær gir marka og hagene struktur
    v1=G(hvit(W,W,y0,x0,1),4.2);v1=(v1-v1.mean())/v1.std();kr=np.clip(tre,0,1)*np.clip(6+3.0*v1,0,14)*(bygg==0)*(~sjo)
    kr=np.maximum(kr,traer*7.*(bygg==0)*(~sjo))
    H0=Z*2.4+np.where(fok,np.where(sjo,0,bygg*1.7+kr*.75),0);H=(H0+np.where(fok,70,0)).astype('float32');H0=H0.astype('float32')
    sol,hoy=math.radians(318),math.radians(38);sk=np.minimum(1,skygge(H,px,sol,hoy,2500,.05));ao=np.clip(himmel(H,px,900,12),0,1)
    gy,gx=np.gradient(H0,px);gx=np.clip(gx,-2,2);gy=np.clip(gy,-2,2);nz=1/np.sqrt(gx*gx+gy*gy+1)
    lam=np.clip(-gx*nz*math.sin(sol)*math.cos(hoy)+gy*nz*math.cos(sol)*math.cos(hoy)+nz*math.sin(hoy),0,1)/math.sin(hoy)
    print(tema,bx,by,'lys',round(time.time()-t0,1),flush=True)
    himm=np.array([.42,.47,.56],'float32');solf=np.array([.66,.60,.50],'float32')
    lys=(.36+.64*ao**1.6)[...,None]*himm+(lam*sk)[...,None]*solf;flat=himm+solf;lysn=flat+(lys-flat)*.5
    aker=G(np.maximum(dekke([40]),jorde*.9),14);gress=G(np.maximum(dekke([30])*.7,park*1.),6)
    st=G(hvit(W,W,y0,x0,2),9);st=(st-.5)/st.std()
    M=np.empty((W,W,3),'float32');M[:]=lin('#eee6d8');M=mix(M,lin('#dcd6a2'),np.clip(aker,0,1)*.75);M=mix(M,lin('#b9cc93'),np.clip(gress,0,1)*.72)
    hf=np.clip(Z/420,0,1)[...,None];sk1=lin('#8bb077')*(1-hf)+lin('#568766')*hf;M=M+(sk1*(1+.10*st[...,None])-M)*np.clip(np.maximum(tre*.92,traer*.8),0,1)[...,None]
    M[bygg>0]=lin('#fffaf1');skn=opp('skog')
    C=np.where(fok[...,None],M*lys,mix(np.broadcast_to(lin('#e9e6da'),M.shape),lin('#c9d4bd'),skn*.8)*lysn)*1.12
    dyp=opp('dyp');fj=mix(np.broadcast_to(lin('#b5e0da'),M.shape),lin('#58a9bd'),np.clip(dyp/.55,0,1));fj=mix(fj,lin('#2c7c9d'),np.clip((dyp-.45)/.5,0,1))
    va=vann|elv;dl=G(nd.distance_transform_edt(vann)*px,40);inn=mix(np.broadcast_to(lin('#8ccad2'),M.shape),lin('#3b8bab'),1-np.exp(-dl/120))
    inn=np.where(fok[...,None],inn,inn+(lin('#d5e2df')-inn)*.45);vs=(.52+.48*sk*ao)[...,None]
    if not natt:
        C=np.where((bekk&fok)[...,None],C*.55+inn*vs*.45,C)
        C=np.where(hav[...,None],fj*vs,C);C=np.where(va[...,None],inn*np.where(fok[...,None],vs,.5+.5*vs),C);papir=lin('#f3f1ea')
    else:
        g,r=last('segment',box,['road_flags']);c=KL(r)
        # veier i tunnel lyser ikke
        for i,q in enumerate(r):
            for f in q['road_flags'] or []:
                if 'is_tunnel' in (f['values'] or []) and g[i].geom_type=='LineString':
                    a,b=f['between'] or (0,1);g[i]=shapely.union_all([x for x in(shapely.ops.substring(g[i],0,a,True) if a>.01 else None,shapely.ops.substring(g[i],b,1,True) if b<.99 else None) if x is not None]) if not(a<=.01 and b>=.99) else shapely.LineString()
        vei=np.zeros((W,W),'float32')
        for k,(w,v) in {'residential':(1.5,.10),'tertiary':(2.2,.26),'secondary':(3.4,.55),'primary':(4.4,.85),'trunk':(5.2,1.1),'motorway':(6.2,1.3)}.items():vei=np.maximum(vei,ras(shapely.buffer(g[(c==k)&~shapely.is_empty(g)],w))*v)
        vin=hvit(W,W,y0,x0,3);base=mix(np.broadcast_to(lin('#23323a'),M.shape),lin('#1c3a33'),np.clip(tre,0,1));base[bygg>0]=lin('#465156')
        base=np.where(fok[...,None],base,mix(np.broadcast_to(lin('#1b2a2c'),M.shape),lin('#19302b'),np.clip(tre,0,1)))
        C=base*np.where(fok[...,None],lys,lysn)*np.array([.80,.95,1.15],'float32')*1.15
        C=np.where(hav[...,None],mix(np.broadcast_to(lin('#1f5566'),M.shape),lin('#0f2c3f'),np.clip(dyp/.8,0,1))*vs,C);C=np.where(va[...,None],lin('#1b4c5e')*vs,C)
        lyst=np.where(fok,vei*1.5+(bygg>0)*(vin>.80)*2.1*np.clip(bygg/9,.6,1.8),0).astype('float32')
        L_=(nd.gaussian_filter(lyst,.6)*.60)[...,None]*lin('#ffd899')+(G(lyst,14)*.55)[...,None]*lin('#ffb055')+(G(lyst,120)*.42)[...,None]*lin('#ff9a48');C=C+1.05*(1-np.exp(-L_));papir=lin('#16231f')
    C=mix(C,papir,np.clip(opp('ton'),0,1));C=C[MG:-MG,MG:-MG]
    os.makedirs('ruter',exist_ok=True);Image.fromarray((srgb(C)*255+.5).astype('uint8')).save(f'ruter/{tema}-{bx}-{by}.png');print(tema,bx,by,'ferdig',round(time.time()-t0,1),flush=True)
if sys.argv[1]=='felles':felles()
else:rute(sys.argv[2],int(sys.argv[3]),int(sys.argv[4]))
