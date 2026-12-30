# Draws atoms as soft spheres with shading and outlines (numpy only).
import numpy as np
from PIL import Image
RAD=dict(C=1.7,N=1.6,O=1.52,P=1.9,S=1.85,FE=1.6,MG=1.4,ZN=1.4,CA=1.6)
def hexc(h): h=h.lstrip('#');return np.array([int(h[i:i+2],16) for i in (0,2,4)],float)
def blur(a,s):
    r=max(1,int(s));k=np.ones(2*r+1)/(2*r+1)
    for ax in (0,1):
        for _ in range(2):
            c=np.cumsum(np.concatenate([np.repeat(np.take(a,[0],ax),r+1,ax),a,np.repeat(np.take(a,[-1],ax),r,ax)],ax),ax)
            n=2*r+1;a=(np.take(c,range(n,c.shape[ax]),ax)-np.take(c,range(0,c.shape[ax]-n),ax))/n
    return a
def splat(xyz,rad,scale,W,H,cx,cy):
    """returns depth, index buffers. y up"""
    Z=np.full((H,W),-1e9,np.float32);I=np.full((H,W),-1,np.int32);NZ=np.zeros((H,W),np.float32)
    order=np.argsort(xyz[:,2]);X=(xyz[:,0]-cx)*scale+W/2;Y=H/2-(xyz[:,1]-cy)*scale;zs=xyz[:,2]*scale;R=rad*scale
    cache={}
    for i in order:
        r=R[i];q=int(np.ceil(r));x0=int(np.floor(X[i]));y0=int(np.floor(Y[i]))
        if x0-q<0 or y0-q<0 or x0+q+1>=W or y0+q+1>=H: continue
        key=(round(r,1),int((X[i]-x0)*4),int((Y[i]-y0)*4))
        d=cache.get(key)
        if d is None:
            g=np.arange(-q,q+2);gx,gy=np.meshgrid(g-key[1]/4-.125,g-key[2]/4-.125);dd=r*r-gx**2-gy**2;m=dd>0;d=(np.sqrt(np.where(m,dd,0)).astype(np.float32),m);cache[key]=d
        s=(slice(y0-q,y0+q+2),slice(x0-q,x0+q+2));z=zs[i]+d[0];b=d[1]&(z>Z[s])
        Z[s][b]=z[b];I[s][b]=i;NZ[s][b]=(d[0]/r)[b]
    return Z,I,NZ
def render(xyz,rad,col,group,size,scale=None,ss=2,center=None,light=(-.45,.62,.64),ao=1.,cue=.35,edge=.55,flat=.25,pad=6,tone=None):
    W,H=size[0]*ss,size[1]*ss
    lo=xyz.min(0);hi=xyz.max(0)
    if center is None: center=(lo+hi)/2
    if scale is None: scale=min((size[0]-2*pad)/(hi[0]-lo[0]+4),(size[1]-2*pad)/(hi[1]-lo[1]+4))
    S=scale*ss
    Z,I,NZ=splat(xyz,rad,S,W,H,center[0],center[1]);m=I>=0
    zmin=Z[m].min();zmax=Z[m].max();Zf=np.where(m,Z,zmin-20*S)
    # normals: mix of sphere normal and the smooth surface
    Zs=blur(np.where(m,Z,zmin),1.2*S);gy,gx=np.gradient(Zs);n2=np.stack([-gx,gy,np.ones_like(gx)*1.],-1);n2/=np.linalg.norm(n2,axis=-1,keepdims=True)
    gy,gx=np.gradient(np.where(m,Z,zmin));n1=np.stack([-gx,gy,np.ones_like(gx)],-1);n1/=np.linalg.norm(n1,axis=-1,keepdims=True)
    n=n1*flat+n2*(1-flat);n/=np.linalg.norm(n,axis=-1,keepdims=True);L=np.array(light);L=L/np.linalg.norm(L)
    dif=np.clip((n@L),0,1)
    occ=np.zeros_like(Z)
    for s,k,w in ((1.6,2.2,.35),(5,6,.4),(14,14,.4)):
        b=blur(np.where(m,Z,zmin),s*S);occ+=w*np.clip((b-Zf)/(k*S),0,1)
    sh=(.50+.78*dif)*(1-np.clip(occ*ao,0,.82))
    c=col[np.where(m,I,0)]
    depth=(Zf-zmin)/(zmax-zmin+1e-6)
    out=c*sh[...,None]
    if cue: out=out*(1-cue*(1-depth))[...,None]+np.array([10,27,39])*(cue*(1-depth)*.6)[...,None]
    rim=np.clip(1-n[...,2],0,1)**2.2*.22*(n[...,1]*.5+.5);out=out+rim[...,None]*np.array([200,225,255])
    # outlines at depth steps and between chains
    e=np.zeros_like(Z);G=np.where(m,group[np.where(m,I,0)],-1)
    for dy,dx in ((0,1),(1,0),(1,1),(1,-1)):
        a=np.roll(Zf,(dy,dx),(0,1));e=np.maximum(e,np.clip((np.abs(a-Zf)-3.2*S)/(5*S),0,1));e=np.maximum(e,(np.roll(G,(dy,dx),(0,1))!=G)*.8)
    e=np.clip(blur(e,1)*1.6,0,1);out=out*(1-edge*e)[...,None]
    out=np.clip(out,0,255);A=m*255.
    rgba=np.dstack([out*(m[...,None]),A]).reshape(size[1],ss,size[0],ss,4).mean((1,3))
    al=rgba[...,3:]/255;rgba[...,:3]=np.where(al>0,rgba[...,:3]/np.maximum(al,1e-3),0)
    return Image.fromarray(np.clip(rgba,0,255).astype('uint8'),'RGBA'),dict(scale=scale,center=center)
def radii(el): return np.array([RAD.get(e.upper(),1.7) for e in el])
def basis(x,y):
    x=np.array(x,float);x/=np.linalg.norm(x);y=np.array(y,float);y-=x*(y@x);y/=np.linalg.norm(y);return np.stack([x,y,np.cross(x,y)])
