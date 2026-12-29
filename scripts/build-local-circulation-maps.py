"""Bake the weather maps and polar globes used by Lokal sirkulasjon.

Sources: Natural Earth II shaded relief and land polygons, and NASA Blue Marble, all stored in this repository.
Writes WebP files to assets/geography/local-circulation. Run build-local-circulation-assets.cjs afterwards.
"""
import json, pathlib, subprocess
import numpy as np
from PIL import Image, ImageDraw
Image.MAX_IMAGE_PIXELS=None
ROOT=pathlib.Path(__file__).resolve().parent.parent
R=str(ROOT/'assets/geography')+'/'
OUT=R+'local-circulation/'
land=json.loads(subprocess.run(['node',str(ROOT/'scripts/export-land-polygons.cjs')],check=True,capture_output=True,text=True).stdout)
ne=np.asarray(Image.open(R+'sources/mapwiz-world/natural-earth-ii-8648628c3415.webp').convert('RGB')).astype(np.float32)
bm=np.asarray(Image.open(R+'global-circulation/earth-physical.webp').convert('RGB')).astype(np.float32)
D=np.pi/180
def sample(img,lon,lat):
    h,w=img.shape[:2]
    x=((lon+180)%360)/360*w-.5; y=np.clip((90-lat)/180*h-.5,0,h-1.001)
    x0=np.floor(x).astype(int); y0=np.floor(y).astype(int); fx=(x-x0)[...,None]; fy=(y-y0)[...,None]
    a=img[y0,x0%w];b=img[y0,(x0+1)%w];c=img[y0+1,x0%w];d=img[y0+1,(x0+1)%w]
    return (a*(1-fx)+b*fx)*(1-fy)+(c*(1-fx)+d*fx)*fy
# Lambert azimuthal equal-area in km
RE=6371.
def fwd(lon,lat,c):
    l0,p0=c[0]*D,c[1]*D; l=np.asarray(lon)*D-l0; p=np.asarray(lat)*D
    cc=np.sin(p0)*np.sin(p)+np.cos(p0)*np.cos(p)*np.cos(l)
    k=np.sqrt(2/np.maximum(1+cc,1e-3))
    return RE*k*np.cos(p)*np.sin(l), RE*k*(np.cos(p0)*np.sin(p)-np.sin(p0)*np.cos(p)*np.cos(l)), cc
def inv(x,y,c):
    l0,p0=c[0]*D,c[1]*D; rho=np.hypot(x,y); cc=2*np.arcsin(np.clip(rho/(2*RE),0,1)); s=np.where(rho<1e-6,1,rho)
    lat=np.arcsin(np.cos(cc)*np.sin(p0)+y*np.sin(cc)*np.cos(p0)/s)
    lon=l0+np.arctan2(x*np.sin(cc),rho*np.cos(p0)*np.cos(cc)-y*np.sin(p0)*np.sin(cc))
    return lon/D,lat/D
def region(name,c,Wkm,Hkm,px,places):
    W=px;H=round(px*Hkm/Wkm)
    X,Y=np.meshgrid((np.arange(W)+.5)/W*Wkm-Wkm/2, Hkm/2-(np.arange(H)+.5)/H*Hkm)
    lon,lat=inv(X,Y,c); rgb=sample(ne,lon,lat)
    ss=3; m=Image.new('L',(W*ss,H*ss),0); dr=ImageDraw.Draw(m)
    for f in land:
        for poly in f['p']:
            for i,ring in enumerate(poly):
                a=np.array(ring); x,y,cc=fwd(a[:,0],a[:,1],c)
                if cc.min()<0.2: continue
                pts=list(zip(((x+Wkm/2)/Wkm*W*ss).tolist(),((Hkm/2-y)/Hkm*H*ss).tolist()))
                if len(pts)>2: dr.polygon(pts,fill=255 if i==0 else 0)
    mask=np.asarray(m.resize((W,H),Image.LANCZOS)).astype(np.float32)/255
    # Slightly stronger relief, muted colour: isobars and wind must stay readable.
    g=rgb.mean(-1,keepdims=True); rgb=g+(rgb-g)*1.05
    rgb=np.clip((rgb-190)*1.12+186,0,255)
    out=np.dstack([rgb,mask*255]).astype(np.uint8)
    Image.fromarray(out,'RGBA').save(OUT+f'map-{name}.webp',quality=78,method=6,alpha_quality=85)
    print(name,W,H,{k:[round(float(v)) for v in fwd(*p,c)[:2]] for k,p in places.items()})
north={'Oslo':(10.75,59.91),'Bergen':(5.32,60.39),'Trondheim':(10.4,63.43),'Tromsø':(18.96,69.65),'Reykjavik':(-21.9,64.15),'London':(-.13,51.5),'Dublin':(-6.26,53.35),'Edinburgh':(-3.19,55.95),'København':(12.57,55.68),'Stockholm':(18.07,59.33),'Helsinki':(24.94,60.17),'Berlin':(13.4,52.52),'Færøyene':(-6.8,62.0),'Riga':(24.1,56.95),'Paris':(2.35,48.86),'Bodø':(14.4,67.28)}
south={'Sydney':(151.2,-33.87),'Melbourne':(144.96,-37.81),'Adelaide':(138.6,-34.93),'Hobart':(147.33,-42.88),'Auckland':(174.76,-36.85),'Wellington':(174.78,-41.29),'Christchurch':(172.64,-43.53),'Brisbane':(153.03,-27.47),'Perth':(115.86,-31.95)}
region('north',(4,60),5200,3900,1800,north)
region('south',(149,-36),6400,4800,1800,south)
# Polar orthographic Earth, one per hemisphere. Azimuth 0 = Greenwich pointing right.
n=900
mw,mh=6144,3072; mm=Image.new('L',(mw,mh),0); md=ImageDraw.Draw(mm)
for f in land:
    for poly in f['p']:
        for i,ring in enumerate(poly):
            a=np.array(ring); lo=np.rad2deg(np.unwrap(np.deg2rad(a[:,0])))
            la=a[:,1]
            if abs(lo[-1]-lo[0])>300: lo=np.append(lo,[lo[-1],lo[0]]); la=np.append(la,[-90,-90]) # Antarctica encloses the pole
            for sh in (-360,0,360):
                pts=list(zip(((lo+sh+180)/360*mw).tolist(),((90-la)/180*mh).tolist()))
                if len(pts)>2: md.polygon(pts,fill=255 if i==0 else 0)
landmask=np.asarray(mm).astype(np.float32)[...,None]/255
yy,xx=np.mgrid[0:n,0:n]; x=(xx+.5)/n*2-1; y=1-(yy+.5)/n*2; r=np.hypot(x,y); al=np.clip((1-r)*n/2+.5,0,1)
for name,s in (('north',1),('south',-1)):
    rr=np.minimum(r,.9995); lat=s*np.arccos(rr)/D; lon=s*np.arctan2(y,x)/D
    rgb=sample(bm,lon,lat)
    ss=2; g=(np.arange(n*ss)+.5)/(n*ss)*2-1; X2,Y2=np.meshgrid(g,-g); R2=np.minimum(np.hypot(X2,Y2),.9998); M=sample(landmask,s*np.arctan2(Y2,X2)/D,s*np.arccos(R2)/D)[...,0]; sea=1-M.reshape(n,ss,n,ss).mean((1,3))[...,None]
    if s==-1: k=np.clip((-lat-66)/6,0,1)[...,None]; rgb=rgb*(1-k)+np.maximum(rgb,150)*k
    ocean=np.array([44,104,142.]); rgb=np.clip(rgb*1.4+18,0,255)*(1-sea)+ocean*sea
    if s==1: # Arctic sea ice is absent in the source; keep a plain, slightly lighter polar sea
        ice=np.clip((lat-79)/9,0,1)[...,None]*sea; rgb=rgb*(1-ice*.55)+np.array([214,230,238.])*ice*.55
    if s==-1: k=np.clip((-lat-64)/6,0,1)[...,None]*(1-sea); rgb=rgb*(1-k)+(rgb*.15+np.array([198,208,214.]))*k # soften overexposed ice
    out=np.dstack([rgb,al*255]).astype(np.uint8)
    Image.fromarray(out,'RGBA').save(OUT+f'pole-{name}.webp',quality=80,method=6)
