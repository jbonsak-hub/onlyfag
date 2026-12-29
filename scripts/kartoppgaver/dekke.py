"""ESA WorldCover 2021 (10 m): andel vann og bre i et utsnitt. Natural Earth for oversiktskart."""
import os, math, json, numpy as np, requests, hashlib
os.environ.setdefault('GDAL_DISABLE_READDIR_ON_OPEN','EMPTY_DIR'); os.environ.setdefault('CPL_VSIL_CURL_ALLOWED_EXTENSIONS','.tif')
import rasterio; from rasterio.windows import from_bounds; from rasterio.enums import Resampling
from terreng import RAA, lon, lat
B='https://esa-worldcover.s3.eu-central-1.amazonaws.com/v200/2021/map/ESA_WorldCover_10m_2021_v200_{}_Map.tif'
def klasser(u, w, h, over=2):
    """Klasse (nærmeste) på et rutenett over*w bredt i merkator."""
    W=w*over; H=h*over; k=hashlib.md5(f'{u.boks()}{W}x{H}'.encode()).hexdigest()[:12]; f=f'{RAA}/wc-{k}.npy'
    if os.path.exists(f): return np.load(f)
    lo0,la0,lo1,la1=u.boks(); A=np.full((H,W),80,'u1'); X=np.array([lon(u.x0+(i+.5)/W*(u.x1-u.x0)) for i in range(W)]); Y=np.array([lat(u.y0+(j+.5)/H*(u.y1-u.y0)) for j in range(H)])
    for a in range(math.floor(la0/3)*3, math.ceil(la1/3)*3, 3):
        for o in range(math.floor(lo0/3)*3, math.ceil(lo1/3)*3, 3):
            n=f"{'N' if a>=0 else 'S'}{abs(a):02d}{'E' if o>=0 else 'W'}{abs(o):03d}"
            ix=np.where((X>=o)&(X<o+3))[0]; iy=np.where((Y>=a)&(Y<a+3))[0]
            if not len(ix) or not len(iy): continue
            try:
                with rasterio.open('/vsicurl/'+B.format(n)) as d:
                    b=(X[ix[0]],Y[iy[-1]],X[ix[-1]],Y[iy[0]]); win=from_bounds(*b,d.transform); s=max(1,win.width/len(ix)*.9); ow,oh=max(1,round(win.width/s)),max(1,round(win.height/s))
                    R=d.read(1,window=win,out_shape=(oh,ow),resampling=Resampling.nearest,boundless=False)
            except rasterio.errors.RasterioIOError as e: print('mangler',n); continue
            cx=np.clip(((X[ix]-b[0])/(b[2]-b[0])*(ow-1)).round().astype(int),0,ow-1); cy=np.clip(((b[3]-Y[iy])/(b[3]-b[1])*(oh-1)).round().astype(int),0,oh-1); A[np.ix_(iy,ix)]=R[np.ix_(cy,cx)]
    np.save(f,A); return A
def andel(K, kl, over=2):
    m=np.isin(K,kl).astype('f4'); h,w=m.shape; return m.reshape(h//over,over,w//over,over).mean((1,3))
NE='https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/{}.geojson'
def ne(n):
    f=f'{RAA}/{n}.json'
    if not os.path.exists(f): open(f,'w').write(requests.get(NE.format(n),timeout=60).text)
    return json.load(open(f))
def maske(u, w, h, lag, over=3, filter=lambda p: True):
    """Rasteriser Natural Earth-flater til andel dekning."""
    from PIL import Image, ImageDraw; from terreng import mx, my
    M=Image.new('L',(w*over,h*over)); D=ImageDraw.Draw(M)
    for g in ne(lag)['features']:
        if not filter(g['properties']): continue
        P=g['geometry']; 
        for pol in ([P['coordinates']] if P['type']=='Polygon' else P['coordinates']):
            for i,r in enumerate(pol):
                for d in (0,1): # d=1: øst for datolinja
                    q=[((mx(a)+d-u.x0)/(u.x1-u.x0)*w*over,(my(max(-85,min(85,b)))-u.y0)/(u.y1-u.y0)*h*over) for a,b,*_ in r]
                    if max(p[0] for p in q)<0 or min(p[0] for p in q)>w*over: continue
                    D.polygon(q,fill=255 if i==0 else 0)
    return np.asarray(M,'f4').reshape(h,over,w,over).mean((1,3))/255
def rens(K, kl, r, areal, over=2, glatt=1.2):
    """Åpning + minste areal (piksler i K) + glatting: fjerner snøflekker og enkeltpiksler."""
    from scipy import ndimage as nd
    m=np.isin(K,kl); y,x=np.ogrid[-r:r+1,-r:r+1]; s=x*x+y*y<=r*r
    if r: m=nd.binary_closing(nd.binary_opening(m,s),s)
    L,n=nd.label(m); a=np.bincount(L.ravel()); a[0]=0; m=(a[L]>=areal).astype('f4'); m=nd.gaussian_filter(m,glatt*over/2); m=np.clip((m-.5)*3+.5,0,1); h,w=m.shape
    return m.reshape(h//over,over,w//over,over).mean((1,3))
