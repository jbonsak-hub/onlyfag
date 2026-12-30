# Turns the ribosome (6Y0G) so that mRNA lies flat and saves it for molecules.py.
import os
from mol import *;from render import *
a=load('6Y0G');b=load('6Y2L')
ch=a['chain'];X=a['xyz'];m=a['ent']!='83'
t=lambda c,n,aa=a:aa['xyz'][(aa['chain']==c)&(aa['name']==n)]
for c in('A4','B4','D4'):
    s=a['seq'][ch==c];print(c,s.min(),s.max())
ac=lambda aa,c:aa['xyz'][(aa['chain']==c)&(aa['seq']>=34)&(aa['seq']<=36)].mean(0)
cca=lambda aa,c:aa['xyz'][(aa['chain']==c)&(aa['seq']==76)].mean(0)
P,A=ac(a,'B4'),ac(a,'D4');print('anticodons',P,A,'dist',np.linalg.norm(A-P),'cca',cca(a,'B4'),cca(a,'D4'))
ssu=X[np.char.startswith(ch,'S')&m].mean(0);lsu=X[np.char.startswith(ch,'L')&m].mean(0);print('ssu',ssu,'lsu',lsu)
print('mRNA',[(int(s),X[(ch=='A4')&(a['seq']==s)].mean(0).round().tolist()) for s in sorted(set(a['seq'][(ch=='A4')&m]))])
B=basis(A-P,lsu-ssu);o=(A+P)/2
Q=(X-o)@B.T
print('extent',Q.min(0).round(),Q.max(0).round());
for c in('B4','D4'): q=Q[ch==c];print(c,q.min(0).round(),q.max(0).round())
np.savez_compressed(os.environ['GENER_ARV_WORK'].rstrip('/')+'/pdb/ribo.npz',Q=Q,ch=ch,el=a['el'],m=m,seq=a['seq'],o=o,B=B)
