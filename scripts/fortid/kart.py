# python3 kart.py hoyde.npy plater.npy kyst.bin utmappe — høyde, skygge, plater og områder til fortidskloden
import sys,gzip,struct,numpy as np
from PIL import Image,ImageDraw
from scipy import ndimage as nd
E=np.load(sys.argv[1]).astype(np.float32); U=np.load(sys.argv[2]); ut=sys.argv[4]+'/'; H,W=E.shape
la=90-(np.arange(H)+.5)/H*180; lo=(np.arange(W)+.5)/W*360-180; LA,LO=np.meshgrid(la,lo,indexing='ij')
b=gzip.open(sys.argv[3]).read(); n=struct.unpack('<I',b[:4])[0]; ant=np.frombuffer(b,'<u4',n,4); rest=b[4+4*n:]; S=int(ant.sum())
dx_=np.frombuffer(rest,'<i2',S); dy_=np.frombuffer(rest,'<i2',S,2*S)
k=2; p=0
flater=[]
from PIL import ImageChops
for m in ant.tolist(): flater.append(np.c_[np.cumsum(dx_[p:p+m].astype(int)),np.cumsum(dy_[p:p+m].astype(int))]/90); p+=m
full=np.zeros((H*k,W*k),bool)
for r in flater:
    x=(r[:,0]+180)/360*W*k; y=(90-r[:,1])/180*H*k; x0,x1,y0,y1=int(x.min())-1,int(x.max())+2,int(y.min())-1,int(y.max())+2; x0=max(x0,0);y0=max(y0,0);x1=min(x1,W*k);y1=min(y1,H*k); i=Image.new('1',(x1-x0,y1-y0),0); ImageDraw.Draw(i).polygon([*zip((x-x0).tolist(),(y-y0).tolist())],fill=1); full[y0:y1,x0:x1]^=np.asarray(i)
im=Image.fromarray((full*255).astype(np.uint8))
dekk=np.asarray(im.resize((W,H),Image.BOX)).astype(np.float32)/255; land=dekk>.5
# Antarktis: dagens kyst, landet hevet slik det ville ligget uten is
ant_=(LA<-60)&land; E=np.where(ant_,np.maximum(E*1.0+250,120+ 500*nd.gaussian_filter(ant_.astype(np.float32),18)),E); E=np.where((LA<-60)&~land,np.minimum(E,-150),E); i0=int(np.searchsorted(-la,84.4)); rad0=E[i0-6:i0].mean(0); fl=np.random.default_rng(3)
for r in range(i0,H):
    u=(r-i0)/(H-i0); s_=20+900*u**.7; E[r]=nd.gaussian_filter1d(rad0,s_,mode='wrap')*(1-u*.6)+900*u*.6
gr=(U==3)&land; E=np.where(gr,np.maximum(E,120),E)
land|=la[:,None]<-84.6
E=np.where(land,np.maximum(E,12),np.minimum(E,-12))
# store landområder og sokkelen rundt dem følger plata. Resten er dypt hav
grovt=land.copy(); L,m=nd.label(land); areal=nd.sum(np.cos(np.radians(LA)),L,np.arange(m+1))*(360/W*111)**2; stor=areal>25000; stor[0]=False
ung=np.zeros_like(land)
for a,b2,c,d2 in [(63,67,-25,-13),(18,23,-161,-154),(27,30,-19,-13),(36,40,-32,-24),(-50,-48,68,71),(-22,-19,55,58)]: ung|=(LA>a)&(LA<b2)&(LO>c)&(LO<d2)
kontinent=stor[L]&~ung
# avstand til kontinent i km, riktig strakt etter breddegrad (radvis tilnærming)
sm=nd.distance_transform_edt(np.pad(~kontinent,((0,0),(256,256)),mode='wrap'))[:,256:-256]*(360/W*111)*np.clip(np.cos(np.radians(LA)),.35,1)**.5
hav=np.where(E<0,E,0); dyp=-6000*np.clip((sm-120)/330,0,1)**.8; hav2=np.minimum(hav,dyp); naer=(U==0)&(sm<520); ix=nd.distance_transform_edt(U==0,return_distances=False,return_indices=True); U=np.where(naer,U[ix[0],ix[1]],U)
F=np.where(E>0,E,hav2)
kode=np.clip(np.round(128+127*np.sign(F)*np.sqrt(np.minimum(np.abs(F)/6000,1))),0,255).astype(np.uint8)
Image.fromarray(kode).save(ut+'hoyde.webp',quality=86,method=6)
# lys fra nordvest
R=6371e3; dy=np.pi/H*R; dx=2*np.pi/W*R*np.clip(np.cos(np.radians(la)),.2,1)[:,None]; G=np.where(E>0,E,0); gx=(np.roll(G,-1,1)-np.roll(G,1,1))/(2*dx); gy=np.gradient(G,axis=0)/dy; ov=38; gx*=ov; gy*=ov; l=(gx*.62+gy*.62+.9)/np.sqrt(1+gx*gx+gy*gy)/1.0; l=np.clip(l/.9*.5,0,1)
Image.fromarray((l*255).astype(np.uint8)).save(ut+'skygge.webp',quality=72,method=6)
Image.fromarray(U).save(ut+'plater.webp',lossless=True,quality=100,method=6)
# områder i lav oppløsning: R unge fjell (Himalaya og Tibet), G den delen av India som nå ligger under Asia, B unge øyer og landbrua ved Panama
w,h=1024,512; mla=90-(np.arange(h)+.5)/h*180; mlo=(np.arange(w)+.5)/w*360-180
def poly(P): i=Image.new('L',(w*4,h*4),0); ImageDraw.Draw(i).polygon([((x+180)/360*w*4,(90-y)/180*h*4) for y,x in P],fill=255); return np.asarray(i.resize((w,h),Image.BOX)).astype(np.float32)
fj=nd.gaussian_filter(poly([(39,66),(43,74),(43.5,86),(40,97),(38,104),(30,105),(24,101),(24,97),(27.2,92),(26.6,86),(29,80),(32,75.5),(31.5,71),(29,67),(33,65)]),4)
ind=nd.gaussian_filter(poly([(26,70),(33,68.5),(39,72),(41.5,80),(41,88),(38.5,96),(33,98.5),(26,96),(24,88)]),2.2)
B=np.zeros((h,w),np.float32); B=np.maximum(B,poly([(12.6,-87),(12,-82),(10.2,-79),(9.6,-75.6),(7.6,-75.6),(4,-76.6),(4,-80),(7,-83.5),(9.5,-87)])); 
for a,b2,c,d2 in [(62.5,67.5,-26,-12),(17,24,-163,-153),(26,31,-20,-12),(35,41,-33,-23)]: B=np.maximum(B,poly([(a,c),(b2,c),(b2,d2),(a,d2)]))
B=nd.gaussian_filter(B,1.4)
Image.fromarray(np.stack([fj,ind,B],-1).clip(0,255).astype(np.uint8)).save(ut+'omraader.webp',lossless=True,quality=100,method=6)
Image.fromarray(kode[::2,::2]).save('ut/kode.png'); Image.fromarray((l*255).astype(np.uint8)[::2,::2]).save('ut/lys.png')
