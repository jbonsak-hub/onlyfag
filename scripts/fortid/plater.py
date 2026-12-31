# python3 plater.py plater.json hoyde.npy ut.npy — plateraster av PB2002-grensene, med Grønland skilt fra Nord-Amerika
import sys,json,numpy as np
from PIL import Image,ImageDraw
from scipy import ndimage as nd
W,H=4096,2048
j=json.load(open(sys.argv[1])); im=Image.new('L',(W,H),0); d=ImageDraw.Draw(im); X=lambda lo:(lo+180)/360*W; Y=lambda la:(90-la)/180*H
def linje(P,b=3):
    for (a,b1),(c,e) in zip(P,P[1:]):
        for s in (-360,0,360):
            if abs(a-c)>180: c2=c+(360 if a>c else -360); d.line([X(a+s),Y(b1),X(c2+s),Y(e)],fill=255,width=b)
            else: d.line([X(a+s),Y(b1),X(c+s),Y(e)],fill=255,width=b)
for g in j:
    for l in g:
        x=y=0;P=[]
        for i in range(0,len(l),2): x+=l[i];y+=l[i+1];P.append((x/1e4,y/1e4))
        linje(P)
gron=[(-26,50),(-31,51.5),(-38,54.5),(-44,57),(-50,59.5),(-55,62),(-57.5,64),(-58,66.5),(-60,69),(-63,72),(-69,74.6),(-73.2,76.6),(-73.5,78.2),(-69,79.8),(-65,81),(-60,82.2),(-52,83.6),(-30,85),(-8,84.6),(8,83.4),(20,82.5)]
linje(gron); linje([(90,88),(100,84),(150,80),(-175,72),(-169,66),(-174,62),(-176,56),(-177,49)]); linje([(-75.5,11.5),(-76.6,9.4),(-77.6,7.4),(-78.6,6.4),(-80.5,4.5),(-83,3)]); linje([(-85.5,3.5),(-80,4.2)])
a=np.asarray(im)>0
L,n=nd.label(~a)
# datolinja: slå sammen merkelapper som møtes over kanten
par={}
for r in range(H):
    p,q=L[r,0],L[r,-1]
    if p and q and p!=q: par.setdefault((min(p,q),max(p,q)),0); par[(min(p,q),max(p,q))]+=1
for (p,q),k in par.items():
    if k>5: L[L==q]=p
st=np.bincount(L.ravel())
FRO=dict(eur=[(55,60),(30,100),(40,5),(5,110),(38,140),(60,170),(15,122),(33,53),(39,33),(0,125),(40,128),(38,22),(70,150),(9.1,93.8),(-1.1,123.4),(37,25)],nam=[(45.5,-127.5),(45,-100),(65,-150),(20,-90),(75,-90),(22,-78)],grn=[(72,-40)],sam=[(-10,-55),(-40,-66),(5,-75)],afr=[(10,20),(-20,25),(0,40),(-3,37)],ara=[(23,45)],ind=[(20,78),(0,80)],aus=[(-25,135),(-5,141),(-42,172),(-10,160),(-20,165),(-4.9,125.5),(-1.2,132.2),(-2.4,148.2),(-8.6,125.3),(-5,148.5),(-3.4,138.3),(-7.2,152.8)],ant=[(-85,0),(-75,100),(-61.9,-59.2)],car=[(15,-72),(8.5,-80.5),(12.5,-85),(14.5,-88)],mad=[])
ID={k:i+1 for i,k in enumerate(['eur','nam','grn','sam','afr','ara','ind','aus','ant','car','mad'])}
U=np.zeros(L.shape,np.uint8); brukt={}
for k,S in FRO.items():
    for la,lo in S:
        q=L[int(Y(la)),int(X(lo))]
        if q==0: print('på grense',k,la,lo); continue
        if q in brukt and brukt[q]!=k: print('KONFLIKT',k,brukt[q],la,lo)
        brukt[q]=k; U[L==q]=ID[k]
rest=[(int(st[i]),i) for i in range(1,len(st)) if st[i]>300 and i not in brukt and (L==i).any()]
for s,i in sorted(rest,reverse=True)[:40]:
    r,c=np.nonzero(L==i); print(s,round(90-r.mean()/H*180,1),round(np.median(c)/W*360-180,1))
la=(90-(np.arange(H)+.5)/H*180)[:,None]; lo=((np.arange(W)+.5)/W*360-180)[None]
def boks(k,a,b,c,d2): U[(la>a)&(la<b)&(lo>c)&(lo<d2)&(U==0)]=ID[k]
U[(U==ID['aus'])&((lo<95)|(la<-52)&(lo<0))]=0; boks('nam',21,62,-150,-105); boks('aus',-51,-32,164,180); boks('eur',5,46,117,147); boks('aus',-12,0,128,162)
i=nd.distance_transform_edt(a&(U==0),return_distances=False,return_indices=True); U=U[i[0],i[1]]
np.save(sys.argv[3],U)
P=np.array([[30,60,110],[230,120,60],[90,170,220],[240,240,240],[120,200,90],[240,210,60],[200,90,170],[250,130,130],[150,110,220],[160,220,220],[90,220,150],[255,0,0]],np.uint8); E=np.load(sys.argv[2]); rgb=P[np.minimum(U,11)].astype(float)*np.where(E>0,1,.45)[...,None]; Image.fromarray(rgb.astype(np.uint8)[::2,::2]).save('ut/plater.png')
