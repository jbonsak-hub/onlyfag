"""Grove rasterlag i kartets rutenett (EPSG:25833), til lag/. python lag.py 8 <dekke|dekke2|vann|bygg|oslo>"""
import sys,math,numpy as np,pyarrow.parquet as pq,shapely,pyproj,rasterio,os,time
from rasterio import features,warp
from rasterio.transform import Affine
from PIL import Image
S=int(sys.argv[1]);del_=sys.argv[2];U0,V0,N=494,466,256;K=145000/1168
W=N*S;px=K/S;X0=190000+(U0-16)*K;Y0=6720000-(V0-16)*K;T=Affine(px,0,X0,0,-px,Y0)
tr=pyproj.Transformer.from_crs(4326,25833,always_xy=True)
box=shapely.box(X0-800,Y0-W*px-800,X0+W*px+800,Y0+800)
def geo(n,cols=(),f=None):
    t=pq.read_table(f'raa/{n}.parquet',columns=['geometry','subtype','class']+list(cols));r=t.drop(['geometry']).to_pylist()
    ix=[i for i,q in enumerate(r) if f is None or f(q)]
    g=shapely.from_wkb(t['geometry'].take(ix).to_numpy(zero_copy_only=False))
    g=shapely.transform(g,lambda p:np.stack(tr.transform(p[:,0],p[:,1]),1))
    k=shapely.intersects(g,box);return g[k],[r[i] for i,b in zip(ix,k) if b]
os.makedirs('lag',exist_ok=True)
def ras(gs,v=1,dt='uint8',touched=False):
    if len(gs)==0:return np.zeros((W,W),dt)
    vv=[v]*len(gs) if np.isscalar(v) else v
    return features.rasterize(zip(gs,vv),(W,W),transform=T,dtype=dt,all_touched=touched)
poly=lambda g:shapely.get_type_id(g)>=3
t0=time.time()
if del_=='vann':
    g,r=geo('water',['level']);p=poly(g);sea=np.array([q['class']=='ocean' for q in r])
    np.save(f'lag/hav{S}',ras(g[p&sea]))
if del_=='bygg':
    g,r=geo('building',['height','num_floors']);p=poly(g);g=g[p];r=[q for q,b in zip(r,p) if b]
    std={'garage':3,'garages':3,'shed':2.5,'house':7,'detached':7,'cabin':4,'apartments':14,'terrace':7,'semidetached_house':7,'office':20,'retail':9,'warehouse':9,'industrial':10,'school':10,'church':18,None:6}
    h=np.array([q['height'] or (q['num_floors'] or 0)*3.1 or std.get(q['class'],8) for q in r],'float32');h=np.clip(h,2.5,120)
    o=np.argsort(h);np.save(f'lag/bygg{S}',ras(g[o],h[o],'float32'));print('bygg',len(g),h.max(),np.percentile(h,[50,90,99]))
if del_=='dekke':
    with rasterio.open('/vsicurl/https://esa-worldcover.s3.eu-central-1.amazonaws.com/v200/2021/map/ESA_WorldCover_10m_2021_v200_N57E009_Map.tif') as d:
        w=rasterio.windows.from_bounds(10.40,59.68,11.17,60.0,d.transform);a=d.read(1,window=w);ta=d.window_transform(w)
    with rasterio.open('/vsicurl/https://esa-worldcover.s3.eu-central-1.amazonaws.com/v200/2021/map/ESA_WorldCover_10m_2021_v200_N60E009_Map.tif') as d:
        w=rasterio.windows.from_bounds(10.40,60.0,11.17,60.14,d.transform);b=d.read(1,window=w)
    a=np.vstack([b,a]);ta=ta*Affine.translation(0,-b.shape[0]);np.savez('raa/dekke',a=a,t=np.array(ta)[:6])
if del_=='dekke2':
    q=np.load('raa/dekke.npz');a=q['a'];ta=Affine(*q['t'])
    for n,v in(('tre',[10,20]),('gress',[30]),('aker',[40]),('by',[50])):
        o=np.zeros((W,W),'float32');warp.reproject(np.isin(a,v).astype('float32'),o,src_transform=ta,src_crs='EPSG:4326',dst_transform=T,dst_crs='EPSG:25833',resampling=rasterio.enums.Resampling.bilinear);np.save(f'lag/{n}{S}',(o*255).astype('uint8'))
    print(np.unique(a,return_counts=True))
if del_=='oslo':   # kommunen, og flisene som er tette nok til å få det fineste nivået
    r=[q for q in pq.read_table('raa/division_area.parquet').to_pylist() if q['subtype']=='county' and q['class']=='land' and q['names']['primary']=='Oslo'][0]
    o=ras([shapely.transform(shapely.from_wkb(r['geometry']),lambda p:np.stack(tr.transform(p[:,0],p[:,1]),1))])>0;b=np.load(f'lag/bygg{S}.npy')>0;s=W//16
    np.save(f'lag/oslo{S}',o);np.save('lag/bynaer',(b&o).reshape(16,s,16,s).mean((1,3))>.006)
print(del_,round(time.time()-t0,1),'s')
