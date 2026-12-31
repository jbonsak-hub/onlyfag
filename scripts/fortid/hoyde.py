import sys,io,concurrent.futures as cf,urllib.request,numpy as np
from PIL import Image
Z=5;N=2**Z;ut=sys.argv[1]
def f(xy):
    x,y=xy
    for k in range(4):
        try:
            b=urllib.request.urlopen(f'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{Z}/{x}/{y}.png',timeout=20).read(); a=np.asarray(Image.open(io.BytesIO(b)).convert('RGB')).astype(np.float32); return x,y,a[...,0]*256+a[...,1]+a[...,2]/256-32768
        except Exception as e: err=e
    raise err
M=np.zeros((N*256,N*256),np.float32)
with cf.ThreadPoolExecutor(48) as p:
    for x,y,a in p.map(f,[(x,y) for x in range(N) for y in range(N)]): M[y*256:y*256+256,x*256:x*256+256]=a
# til lengde/bredde 4096x2048 med middelverdi
W,H=4096,2048
M=M.reshape(N*256,W,2).mean(2)
la=90-(np.arange(H*4)+.5)/(H*4)*180; y=(1-np.arcsinh(np.tan(np.radians(np.clip(la,-85.04,85.04))))/np.pi)/2*N*256-.5; i=np.clip(np.floor(y).astype(int),0,N*256-2); u=np.clip(y-i,0,1)[:,None]
E=(M[i]*(1-u)+M[i+1]*u).reshape(H,4,W).mean(1); np.save(ut,E.astype(np.float32)); print(E.min(),E.max(),E[1024,2048],E[334,2170])
