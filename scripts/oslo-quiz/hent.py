"""Henter Overture-data rundt Oslo til raa/<type>.parquet. python hent.py <theme> <type> <kolonner>"""
import os,sys,io,re,time,requests,pyarrow.parquet as pq,pyarrow as pa,pyarrow.compute as pc
from concurrent.futures import ThreadPoolExecutor
B=(10.42,59.70,11.15,60.12);R='release/2026-12-16.0/';H='https://overturemaps-us-west-2.s3.amazonaws.com/'
theme,typ,cols=sys.argv[1:4];cols=cols.split(',');s=requests.Session();a=requests.adapters.HTTPAdapter(pool_maxsize=40,max_retries=4);s.mount('https://',a)
class F(io.RawIOBase):
    def __init__(f,u,n):f.u,f.n,f.p,f.c=u,n,0,[]
    def seekable(f):return True
    def readable(f):return True
    def tell(f):return f.p
    def seek(f,o,w=0):f.p=o if w==0 else f.p+o if w==1 else f.n+o;return f.p
    def get(f,a,b):
        for x,y,d in f.c:
            if a>=x and b<=y:return d[a-x:b-x]
        lo,hi=a,min(f.n,max(b,a+65536)) if b<f.n else f.n
        if hi==f.n:lo=max(0,min(a,f.n-(1<<19)))
        r=s.get(f.u,headers={'Range':f'bytes={lo}-{hi-1}'},timeout=40);r.raise_for_status();f.c.append((lo,hi,r.content));return r.content[a-lo:b-lo]
    def read(f,n=-1):
        if n<0:n=f.n-f.p
        n=min(n,f.n-f.p)
        if n<=0:return b''
        d=f.get(f.p,f.p+n);f.p+=n;return d
    def readinto(f,b):d=f.read(len(b));b[:len(d)]=d;return len(d)
os.makedirs('raa',exist_ok=True);t0=time.time()
x=s.get(H+f'?list-type=2&prefix={R}theme={theme}/type={typ}/&max-keys=1000').text
keys=[(k,int(n)) for k,n in re.findall(r'<Key>([^<]+)</Key>.*?<Size>(\d+)</Size>',x)]
def foot(kn):
    f=F(H+kn[0],kn[1]);p=pq.ParquetFile(f);m=p.metadata;hit=[]
    ix={m.schema.column(i).path:i for i in range(m.num_columns)}
    for g in range(m.num_row_groups):
        r=m.row_group(g);st=lambda c:r.column(ix['bbox.'+c]).statistics
        if st('xmin').min<=B[2] and st('xmax').max>=B[0] and st('ymin').min<=B[3] and st('ymax').max>=B[1]:hit.append(g)
    return kn,p,hit
with ThreadPoolExecutor(32) as e:F_=[r for r in e.map(foot,keys) if r[2]]
print(typ,'radgrupper',sum(len(h) for _,_,h in F_),'i',len(F_),'filer',round(time.time()-t0,1),'s',flush=True)
def part(a):
    kn,p,g=a;q=pq.ParquetFile(F(H+kn[0],kn[1]),metadata=p.metadata,pre_buffer=False)
    t=q.read_row_group(g,columns=['bbox']+cols);b=t['bbox'].combine_chunks()
    f=lambda n:pc.struct_field(b,n)
    m=pc.and_(pc.and_(pc.less_equal(f('xmin'),B[2]),pc.greater_equal(f('xmax'),B[0])),pc.and_(pc.less_equal(f('ymin'),B[3]),pc.greater_equal(f('ymax'),B[1])))
    return t.filter(m)
with ThreadPoolExecutor(10) as e:T=[t for t in e.map(part,[(kn,p,g) for kn,p,h in F_ for g in h])]
T=pa.concat_tables(T,promote_options='permissive');pq.write_table(T,f'raa/{typ}.parquet');print(typ,T.num_rows,'rader',round(time.time()-t0,1),'s')
