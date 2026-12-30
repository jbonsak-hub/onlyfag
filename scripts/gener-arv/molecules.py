# python3 molecules.py ribo|pol|prot|nuc|dna … : pictures of the molecules, to $GENER_ARV_WORK/art
import os,sys,json
from mol import *;from render import *
O=os.environ['GENER_ARV_WORK'].rstrip('/')+'/art/';which=sys.argv[1:]
meta={}
def out(name,X,el,col,grp,size,scale=None,**k):
    im,m=render(X,radii(el),col,grp,size,scale=scale,**k);im.save(O+name+'.png');meta[name]=dict(px=size,scale=m['scale'],center=[round(float(v),2) for v in m['center'][:2]]);print(name,size,round(m['scale'],3),meta[name]['center'])
def paint(a,colors,default='#9fb4c8'):
    c=np.tile(hexc(default),(len(a['xyz']),1))
    for k,v in colors.items(): c[a['chain']==k]=hexc(v)
    return c
def grp(a): return np.unique(a['chain'],return_inverse=True)[1]
def pca(X,view=(0,1,2)):
    Y=X-X.mean(0);_,_,V=np.linalg.svd(Y[::max(1,len(Y)//4000)],full_matrices=False);B=np.stack([V[view[0]],V[view[1]],np.cross(V[view[0]],V[view[1]])]);return B
if 'ribo' in which:
    d=np.load((os.environ['GENER_ARV_WORK'].rstrip('/')+'/pdb/ribo.npz'));Q,ch,el,m=d['Q'],d['ch'],d['el'],d['m'];g=np.unique(ch,return_inverse=True)[1]
    L=np.char.startswith(ch,'L')&m;S=np.char.startswith(ch,'S')&m;S&=Q[:,1]>-105
    rna=np.isin(ch,['L5','L7','L8','S2'])
    col=np.where(L[:,None],hexc('#7f9be6'),hexc('#46bda6'));col=np.where(rna[:,None],np.where(L[:,None],hexc('#6480cf'),hexc('#349a88')),col)
    size=(840,1010);kw=dict(scale=3.05,center=(-14,54,0))
    for nm,sel in(('ribo-large',L),('ribo-small',S)):
        for half,s in(('back',Q[:,2]<3),('front',Q[:,2]>=3)):
            k=sel&s;out(f'{nm}-{half}',Q[k],el[k],col[k],g[k],size,**kw)
    for c,n in(('B4','trna-p'),('D4','trna-a')):
        k=(ch==c)&m;X=Q[k];col2=np.tile(hexc('#e9e9e9'),(k.sum(),1));out(n,X,el[k],col2,g[k],(220,320),scale=3.05,center=(X[:,0].mean(),36,0),cue=.12)
        s=d['seq'][k];print(n,'anticodon',X[(s>=34)&(s<=36)].mean(0).round(1),'cca',X[s==76].mean(0).round(1))
if 'pol' in which:
    a=load('1I6H');X=a['xyz'];D=(a['chain']=='D')|(a['chain']=='R');print('D seq',[(int(s),X[(a['chain']=='D')&(a['seq']==s)].mean(0).round().tolist()) for s in sorted(set(a['seq'][a['chain']=='D']))])
    dn=X[(a['chain']=='D')&(a['seq']<=5)].mean(0);up=X[(a['chain']=='D')&(a['seq']>=9)].mean(0);prot=X[~D].mean(0);act=X[(a['chain']=='R')&(a['seq']==10)].mean(0);rn=X[(a['chain']=='R')&(a['seq']<=2)].mean(0)
    B=basis(dn-up,prot-act);Q=(X-act)@B.T;print('down',((dn-act)@B.T).round(),'up',((up-act)@B.T).round(),'rna',((rn-act)@B.T).round(),'ext',Q.min(0).round(),Q.max(0).round())
    col=paint(a,dict(A='#c9a0dc',B='#a98fd8',C='#b9a7e6',E='#d8b0e0',F='#cdb6ea',H='#b48fd0',I='#c3b3ee',J='#bba0e0',K='#d2bdf0',L='#c9a0dc'))
    for half,s in(('back',Q[:,2]<0),('front',Q[:,2]>=0)):
        k=~D&s;out('polymerase-'+half,Q[k],a['el'][k],col[k],grp(a)[k],(560,560),scale=3.4,center=(float(Q[:,0].mean()),float(Q[:,1].mean()),0))
if 'prot' in which:
    a=load('1GZX');hem=np.isin(a['res'],['HEM','OXY']);col=paint(a,dict(A='#e25a52',C='#e25a52',B='#ff9b78',D='#ff9b78'));col[hem]=hexc('#7d1420');col[a['el']=='FE']=hexc('#ffd257')
    g=grp(a)*2+hem;ax=np.array([0,0,0]);X=a['xyz'];cB=X[a['chain']=='B'].mean(0);cD=X[a['chain']=='D'].mean(0);cA=X[a['chain']=='A'].mean(0);cC=X[a['chain']=='C'].mean(0)
    B=basis(cB-cD+cA-cC,(cA+cC)-(cB+cD));out('hemoglobin',(X-X.mean(0))@B.T,a['el'],col,g,(480,460))
    a=load('3I40');out('insulin',(a['xyz']-a['xyz'].mean(0))@pca(a['xyz']).T,a['el'],paint(a,dict(A='#ffd257',B='#ff9e4a')),grp(a),(320,280))
    a=load('1SMD');out('amylase',(a['xyz']-a['xyz'].mean(0))@pca(a['xyz']).T,a['el'],paint(a,dict(A='#5fc6a0')),np.zeros(len(a['el']),int),(480,420))
    a=load('1BKV');k=a['het']==False;k|=a['res']=='HYP';X=a['xyz'][k];Y=(X-X.mean(0))@pca(X).T;c=paint(a,dict(A='#f4d9b8',B='#e8b98e',C='#fff0d8'))[k];g=grp(a)[k]
    z=(Y[:,0]<34)&(Y[:,0]>-36);Y,c,g,e=Y[z],c[z],g[z],a['el'][k][z];n=3;P=28.6*2.0
    # 10/3 helix: three repeats of the measured piece in a row, turned to keep the pitch
    YY=np.concatenate([np.c_[Y[:,0]+P*i,Y[:,1]*np.cos(i*2*np.pi*2.0)-Y[:,2]*np.sin(i*2*np.pi*2.0),Y[:,1]*np.sin(i*2*np.pi*2.0)+Y[:,2]*np.cos(i*2*np.pi*2.0)] for i in range(n)]);out('collagen',YY,np.tile(e,n),np.tile(c,(n,1)),np.tile(g,n),(900,110))
    a=load('1IGT');out('antibody',(a['xyz']-a['xyz'].mean(0))@pca(a['xyz']).T,a['el'],paint(a,dict(A='#8fd3ff',C='#8fd3ff',B='#4e8be0',D='#4e8be0',E='#ffe9a8',F='#ffe9a8')),grp(a),(560,520))
    a=load('5UAK');X=a['xyz'];out('cftr',(X-X.mean(0))@np.array([[1,0,0],[0,0,1],[0,-1,0]]).T,a['el'],paint(a,dict(A='#7fd6c8',R='#ffb35c')),grp(a),(380,560))
    a=load('1U19');k=np.isin(a['chain'],['A']);X=a['xyz'][k];ret=a['res'][k]=='RET';c=paint(a,dict(A='#a58ff0'))[k];c[ret]=hexc('#ff8a3c');B=pca(X);out('opsin',(X-X.mean(0))@np.stack([B[1],B[0],np.cross(B[1],B[0])]).T,a['el'][k],c,ret.astype(int),(300,480))
if 'nuc' in which:
    a=load('5F9R');X=a['xyz'];k=a['res']!='SO4';cg=X[a['chain']=='A'].mean(0);c=paint(a,dict(B='#8fb0d8',A='#b08cff',C='#ff8a5c',D='#ffd257'));B=pca(X[k]);Y=(X-X[k].mean(0))@B.T
    for nm,M in(('cas9-1',np.eye(3)),('cas9-2',np.diag([1.,-1,-1])),('cas9-3',np.array([[1,0,0],[0,0,1],[0,-1,0]],float)),('cas9-4',np.array([[1,0,0],[0,0,-1],[0,1,0]],float))): out(nm,(Y@M.T)[k],a['el'][k],c[k],grp(a)[k],(560,480))
    a=load('1KX5');k=~np.isin(a['res'],['CL','MN']);sq=a['seq'];h=np.isin(a['chain'],list('ABCDEFGH'));k&=~(np.isin(a['chain'],['A','E'])&(sq<38))&~(np.isin(a['chain'],['B','F'])&(sq<20))&~(np.isin(a['chain'],['C','G'])&((sq<14)|(sq>119)))&~(np.isin(a['chain'],['D','H'])&(sq<33));X=a['xyz'][k];c=paint(a,dict(A='#ff9fb0',E='#ff9fb0',B='#ffd98a',F='#ffd98a',C='#9fe0c0',G='#9fe0c0',D='#b9a7f5',H='#b9a7f5',I='#5fa8ff',J='#7fc0ff'))[k];g=grp(a)[k];dna=np.isin(a['chain'][k],['I','J']);B=pca(X[dna]);Y=(X-X[dna].mean(0))@B.T;t=.95;R=np.array([[1,0,0],[0,np.cos(t),-np.sin(t)],[0,np.sin(t),np.cos(t)]]);out('nucleosome',Y@R.T,a['el'][k],c,g,(460,420))
    out('nucleosome-front',Y,a['el'][k],c,g,(440,420))
    a=load('1TAU');k=~np.isin(a['res'],['BGL','BOG']);X=a['xyz'][k];c=paint(a,dict(A='#8fc98a',P='#ff8a5c',T='#ffd257'))[k];B=pca(X);out('taq',(X-X.mean(0))@np.stack([B[1],B[0],np.cross(B[1],B[0])]).T,a['el'][k],c,grp(a)[k],(420,500))
if 'dna' in which:
    a=load('1BNA');P=a['name']=='P';X=a['xyz'];print(X[P].min(0),X[P].max(0))
    # helix axis: least squares over the phosphate cylinder
    best=None
    for tx in np.linspace(-.12,.12,25):
        for ty in np.linspace(-.12,.12,25):
            d=np.array([tx,ty,1.]);d/=np.linalg.norm(d);B=basis(np.cross([0,1,0],d),np.cross(d,np.cross([0,1,0],d)));q=X[P]@B.T;A=np.c_[2*q[:,:2],np.ones(len(q))];s,_,_,_=np.linalg.lstsq(A,(q[:,:2]**2).sum(1),rcond=None);r=np.sqrt(s[2]+s[0]**2+s[1]**2);e=np.std(np.hypot(q[:,0]-s[0],q[:,1]-s[1]))
            if best is None or e<best[0]: best=(e,B,s[:2],r)
    e,B,c0,r=best;print('radius',r,'err',e);Q=X@B.T-np.r_[c0,0];np.savez((os.environ['GENER_ARV_WORK'].rstrip('/')+'/pdb/bdna.npz'),Q=Q,**{k:a[k] for k in('chain','seq','res','name','el')})
    BC=dict(DA='#ff8a5c',DT='#5cc8ff',DG='#ffd257',DC='#63d99a');bb=np.array([n.endswith("'") or n in('P','OP1','OP2') for n in a['name']])
    seq='GGTGCACCTGACTCCTGAGGAGAAGTCTGCCGTTACTGCCCTGTGG';XX=[];CC=[];EE=[];GG=[]
    rot=lambda v,t:np.c_[v[:,0]*np.cos(t)-v[:,1]*np.sin(t),v[:,0]*np.sin(t)+v[:,1]*np.cos(t),v[:,2]]
    pair={'A':(5,20),'T':(8,17),'G':(4,21),'C':(9,16)}
    ref={}
    for b,(i,j) in pair.items():
        k=((a['chain']=='A')&(a['seq']==i))|((a['chain']=='B')&(a['seq']==j));q=Q[k];s=(a['chain'][k]=='A');v=q[s&(np.array([n=="C1'" for n in a['name'][k]]))][0]-q[~s&(np.array([n=="C1'" for n in a['name'][k]]))][0];t=np.arctan2(v[1],v[0]);z=q[:,2].mean();ref[b]=(rot(q-np.array([0,0,z]),-t),k,s)
    for i,b in enumerate(seq):
        q,k,s=ref[b];Y=rot(q,i*2*np.pi/10.4);Y[:,2]+=i*3.36;XX.append(Y);EE.append(a['el'][k]);c=np.where(bb[k][:,None],np.where(s[:,None],hexc('#dfe9f5'),hexc('#b9cbe6')),[hexc(BC[r]) for r in a['res'][k]]);CC.append(c);GG.append(np.where(bb[k],np.where(s,0,1),2+i%7))
    Y=np.concatenate(XX);Y=np.c_[Y[:,2],Y[:,1],-Y[:,0]];out('dna',Y,np.concatenate(EE),np.concatenate(CC),np.concatenate(GG),(1200,190))
json.dump(meta,open(O+'meta-'+'-'.join(which)+'.json','w'))
