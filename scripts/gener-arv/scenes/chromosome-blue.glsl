#define SPAN 3.05
#define STEPS 220
float arm(vec3 p,float s){float y=p.y;float top=1.02,bot=-1.18,c=.14;float yy=clamp(y,bot,top);float k=(yy-c);float x=s*(.055+.36*(1.-exp(-abs(k)*2.3)));x+=s*.05*sin(yy*2.6);float z=.05*s*sin(yy*3.);float w=.255*(1.-.30*exp(-k*k*46.));vec3 q=vec3(p.x-x,p.y-yy,p.z-z);float a=atan(q.z,q.x);float d=length(q)-w;
 float coil=sin(yy*46.+a*2.+3.*fbm(p*3.))*.5+.5;float f=fbm(p*15.);d-=.026*coil+.075*(f-.45);return d;}
vec2 map(vec3 p){p.xz*=rot(.35);p.xy*=rot(-.12);float d=smin(arm(p,1.),arm(p,-1.),.05);return vec2(d*.5,1.);}
vec4 mat(float id,vec3 p,vec3 n){float b=smoothstep(.45,.62,noise(vec3(1.,p.y*5.2,2.)));return vec4(mix(vec3(.42,.66,.93),vec3(.24,.46,.80),b)*(.9+.2*fbm(p*12.)),.15);}
