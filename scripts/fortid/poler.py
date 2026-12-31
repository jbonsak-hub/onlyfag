import sys,json,numpy as np
FRP=sys.argv[1]
ns={}; exec(compile(open(FRP).read(),'frp','exec'),ns); gp=ns['get_pole']
def R(lat,lon,ang):
    la,lo,a=np.radians([lat,lon,ang]); k=np.array([np.cos(la)*np.cos(lo),np.cos(la)*np.sin(lo),np.sin(la)]); K=np.array([[0,-k[2],k[1]],[k[2],0,-k[0]],[-k[1],k[0],0]])
    return np.eye(3)+np.sin(a)*K+(1-np.cos(a))*K@K
def tot(p,t,fortegn=1):
    if t==0: return np.eye(3)
    A=R(*gp('saf',t)); B=R(*gp(p,t)) if p!='af' else np.eye(3)
    return A@B
def v(lat,lon): la,lo=np.radians([lat,lon]); return np.array([np.cos(la)*np.cos(lo),np.cos(la)*np.sin(lo),np.sin(la)])
def ll(x): return round(float(np.degrees(np.arcsin(x[2]))),1),round(float(np.degrees(np.arctan2(x[1],x[0]))),1)
if __name__=='__main__':
    for navn,p,la,lo in [('Delhi','ind',28,77),('Oslo','eur',60,10.7),('Svalbard','eur',78.5,16),('Sydney','aus',-34,151),('Sørpolen','eant',-90,0),('Kapp','saf',-33,20),('New York','nam',41,-74),('Lima','sac',-12,-77),('Nuuk','grn',64,-51)]:
        print(navn,[ (t,ll((R(*gp('saf',t))@ (np.eye(3) if p=='saf' else R(*gp(p,t))))@v(la,lo))) for t in (5,20,30,50,60,100,150,200,250,280,320)])
