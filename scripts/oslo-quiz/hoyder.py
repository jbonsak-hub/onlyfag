"""Henter høydefliser (Terrarium, z13) til raa/dem/."""
import requests,math,io,os,numpy as np
from PIL import Image
from concurrent.futures import ThreadPoolExecutor
os.makedirs('raa/dem',exist_ok=True);z=13;n=2**z
X=lambda l:int((l+180)/360*n);Y=lambda b:int((1-math.asinh(math.tan(math.radians(b)))/math.pi)/2*n)
T=[(x,y) for x in range(X(10.42),X(11.15)+1) for y in range(Y(60.12),Y(59.70)+1)];s=requests.Session()
def g(t):
    f=f'raa/dem/{t[0]}-{t[1]}.png'
    if not os.path.exists(f):
        r=s.get(f'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{t[0]}/{t[1]}.png',timeout=30);r.raise_for_status();open(f,'wb').write(r.content)
with ThreadPoolExecutor(16) as e:list(e.map(g,T))
print('dem',len(T),T[0],T[-1])
