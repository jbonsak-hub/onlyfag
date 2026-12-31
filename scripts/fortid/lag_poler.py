# python3 lag_poler.py frp.py ut.json — samlet rotasjon for hver plate som kvaternioner, målt mot jordas akse
import sys,json,numpy as np
sys.argv=[sys.argv[0],sys.argv[1],sys.argv[2]]
exec(open(__file__.replace('lag_poler','poler')).read().split("if __name__")[0])
def q(M):
    w=np.sqrt(max(0,1+M[0,0]+M[1,1]+M[2,2]))/2; return np.array([w,(M[2,1]-M[1,2])/(4*w),(M[0,2]-M[2,0])/(4*w),(M[1,0]-M[0,1])/(4*w)])
def qm(a,b): w,x,y,z=a; W,X,Y,Z=b; return np.array([w*W-x*X-y*Y-z*Z,w*X+x*W+y*Z-z*Y,w*Y-x*Z+y*W+z*X,w*Z+x*Y-y*X+z*W])
def vri(q_,v): w,u=q_[0],q_[1:]; return v+2*np.cross(u,np.cross(u,v)+w*v)
T=[*range(0,100,5),*range(100,321,10)]
S0=np.linalg.inv(R(*gp('saf',0))); saf={t:(R(*gp('saf',t))@S0 if t else np.eye(3)) for t in T}
def glatt(D):
    ut={}
    for t in T:
        s=3.5 if t<100 else 9; A=sum(q(D[u])*np.exp(-((u-t)/s)**2/2) for u in T if abs(u-t)<3*s) if t else q(D[0]); ut[t]=A/np.linalg.norm(A)
    return ut
saf=glatt(saf)
def rel(p):
    if p=='afr': return glatt({t:np.eye(3) for t in T})
    if p=='ara': return {t:q(R(32.6,23.7,-6.1*min(t,25)/25)) for t in T}
    return glatt({t:(R(*gp(p,t)) if t else np.eye(3)) for t in T})
P={k:rel(v) for k,v in dict(eur='eur',nam='nam',grn='grn',sam='sac',afr='afr',ara='ara',ind='ind',aus='aus',ant='eant').items()}
P['car']={t:(lambda a:a/np.linalg.norm(a))(P['nam'][t]+P['sam'][t]) for t in T}
tot={k:{t:qm(saf[t],v[t]) for t in T} for k,v in P.items()}
json.dump({'tid':T,'plater':list(tot),'q':[[round(float(x),5) for t in T for x in tot[k][t]] for k in tot]},open(sys.argv[2],'w'),separators=(',',':'))
def sted(k,la,lo,t): return ll(vri(tot[k][t],v(la,lo)))
for n,k,la,lo in [('Oslo','eur',60,10.7),('Svalbard','eur',78.5,16),('Delhi','ind',28,77),('Lhasa','eur',29.6,91),('Nord-India','ind',31,79),('Chittagong','ind',26,92),('Aden','ara',13,45),('Djibouti','afr',11.6,43),('Tasmania','aus',-43,147),('Kapp Hudson','ant',-68.3,154),('Ildlandet','sam',-55,-68),('Halvøya','ant',-63.3,-57),('Costa Rica','car',9,-83),('Colombia','sam',8,-76.7),('New York','nam',41,-74),('Reykjanes','nam',64,-22)]: print(n,[(t,sted(k,la,lo,t)) for t in (0,5,10,15,20,30,40,50,60,70,280)])
