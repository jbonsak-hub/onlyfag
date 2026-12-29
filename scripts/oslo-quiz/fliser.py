"""Setter rutene fra modell.py sammen til WebP-fliser. python fliser.py <dag|natt> <modulmappe>   ·   python fliser.py tone <modulmappe>"""
import sys,os,re,json,numpy as np
from PIL import Image,ImageDraw,ImageOps
from scipy import ndimage as nd
from concurrent.futures import ThreadPoolExecutor
Image.MAX_IMAGE_PIXELS=None
def ringer(navn):   # Mx y l dx dy … z
    d=next(o['d'] for o in OMR if o['n']==navn);return [np.array(re.findall(r'-?\d+',r),int).reshape(-1,2).cumsum(0)/100-(494,466) for r in d.split('M')[1:]]
OMR=json.load(open('omrader.json'))['omrader']
tm,ut=sys.argv[1:3];K=145000/1168;px=K/8;m=lambda v:np.clip(v,0,1)**2*(3-2*np.clip(v,0,1))
d=nd.distance_transform_edt(~np.load('lag/oslo8.npy'))*px;r=np.arange(2048)
if tm=='tone':   # hvor mye av kartet som vises utenfor Oslo; samme kurve som i modell.py
    k=np.minimum(r,r[-1]-r)*px;q=1-np.minimum(k[None,:],k[:,None])/2600
    I=Image.fromarray(((1-np.maximum(m((d-1700)/3700),m(q)))*255).astype('uint8')).resize((256,256),Image.BOX)
    I.save(f'{ut}/tone.webp',quality=90);ImageOps.invert(I).save(f'{ut}/slor.webp',quality=90);sys.exit()
ut+='/fliser';papir=np.array([0x16,0x23,0x1f] if tm=='natt' else [0xf3,0xf1,0xea]);os.makedirs(f'{ut}/{tm}',exist_ok=True)
S=Image.new('RGB',(8192,8192),tuple(int(v) for v in papir))
for y in range(4):
    for x in range(4):
        f=f'ruter/{tm}-{x}-{y}.png'
        S.paste(Image.open(f),(x*2048,y*2048))
# Skjærgården i Bærum tar oppmerksomhet fra Oslo, så fjorden tones tidligere ut mot vest. Nesodden er et svar og må synes.
M=Image.new('L',(2048,2048));[ImageDraw.Draw(M).polygon([tuple(p) for p in q*8],fill=255) for q in ringer('Nesodden')]
d=np.minimum(d,nd.distance_transform_edt(np.asarray(M)==0)*px+500)
sjø=np.clip(nd.gaussian_filter(np.load('lag/hav8.npy').astype('float32'),1000/px)*3,0,1)*m((594-494-r/8)/26)[None,:]
A=Image.fromarray(((1-sjø*m((d-1100)/2700))*255).astype('uint8')).resize((8192,8192),Image.BICUBIC);S=Image.composite(S,Image.new('RGB',S.size,tuple(int(v) for v in papir)),A)
Q={0:86,1:86,2:84,3:80,4:76}
by=np.load('lag/bynaer.npy')   # finest nivå bare der det finnes bebyggelse, og over øyene
for o in OMR:
    if o['g']=='oy':(a,b),(c,e)=(lambda p:((p.min(0)//16).astype(int),(p.max(0)//16).astype(int)))(np.vstack(ringer(o['n'])));by[b:e+1,a:c+1]=True
ov={}
for z in range(4,-1,-1):
    n=2**z;I=S if z==4 else S.resize((512*n,512*n),Image.BOX);bits=[]
    def en(t):
        x,y=t;b=I.crop((x*512,y*512,x*512+512,y*512+512));a=np.asarray(b).astype(int)
        if np.abs(a-papir).max()<=2:return '0'
        if z==4 and not by[y,x]:return '0'
        b.save(f'{ut}/{tm}/{z}-{x}-{y}.webp',quality=Q[z],method=6);return '1'
    with ThreadPoolExecutor(3) as e:bits=''.join(e.map(en,[(x,y) for y in range(n) for x in range(n)]))
    ov[z]=bits;s=sum(os.path.getsize(f'{ut}/{tm}/{f}') for f in os.listdir(f'{ut}/{tm}') if f.startswith(f'{z}-'));print(tm,z,bits.count('1'),'fliser',round(s/1024),'kB',flush=True)
p=f'{ut}/oversikt.json';alt=json.load(open(p)) if os.path.exists(p) else {};alt[tm]=ov;json.dump(alt,open(p,'w'),separators=(',',':'))
