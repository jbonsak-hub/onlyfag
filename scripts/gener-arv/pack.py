# crops, resizes and stores the art as webp
import sys,glob,os
from PIL import Image
O=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../prototyper/gener-arv/art/');A=os.environ['GENER_ARV_WORK'].rstrip('/')+'/art/';C=os.environ['GENER_ARV_WORK'].rstrip('/')+'/clay/'
keep=['ribo-large-back','ribo-large-front','ribo-small-back','ribo-small-front','trna-p','trna-a','polymerase-back','polymerase-front']
def save(src,name,crop=True,q=84,w=None):
    i=Image.open(src).convert('RGBA')
    if crop: i=i.crop(i.getchannel('A').point(lambda v:255 if v>10 else 0).getbbox())
    if w and i.width>w: i=i.resize((w,round(i.height*w/i.width)),Image.LANCZOS)
    i.save(O+name+'.webp',quality=q,method=6,alpha_quality=90);return i.size,os.path.getsize(O+name+'.webp')
if __name__=='__main__':
    for n in sys.argv[1:]:
        n,_,w=n.partition(':');src=(A if os.path.exists(A+n+'.png') else C)+n+'.png';print(n,*save(src,n.replace('cas9-2','cas9'),n not in keep,w=int(w) if w else None))
