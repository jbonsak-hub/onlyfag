// organelles shared by the two eukaryotic cells
vec2 mito(vec3 p,vec3 c,float a,float s){p-=c;p.xy*=rot(a);p/=s;float d=cap(p,vec3(-.17,0,0),vec3(.17,0,0),.13)+.006*sin(p.x*60.)*0.;float cut=p.z-.045;
 float shell=max(d,-max(d+.022,-cut*-1.));float body=max(d,cut);float inner=d+.024;
 float cr=abs(p.y+.055*sin(p.x*44.)*1.)-.0;float fold=smoothstep(.055,.075,abs(p.y))*0.;
 float cris=max(inner,cut+.012);float wav=sin(p.x*46.);float gro=max(max(inner+.004,-(p.z-.0)),-(abs(p.y-.03*sign(wav))-.082));
 vec2 r=vec2(max(d,cut),3.);float pocket=max(inner,-(cut+.05));r.x=max(r.x,-pocket);
 float w=abs(mod(p.x+.4,.066)-.033)-.012;float side=mod(floor((p.x+.4)/.066),2.)<.5?p.y-.045:-p.y-.045;float plates=max(max(w,side),max(inner-.004,cut+.012));
 r=U(r,vec2(plates-.004,4.));r=U(r,vec2(max(inner-.004,cut+.045),5.));r.x*=s;return r;}
vec2 golgi(vec3 p,vec3 c,float a){p-=c;p.xy*=rot(a);vec2 r=vec2(1e3,6.);for(int i=0;i<5;i++){float k=float(i)-2.;vec3 q=p;q.y-=k*.052;q.y+=q.x*q.x*1.15-.02;float w=.20-.024*abs(k);float d=box(q,vec3(w,.014,.11),.013);d=smin(d,length(vec3(abs(q.x)-w,q.y,q.z*.6))-.026,.02);r=U(r,vec2(d*.8,6.));}
 for(int i=0;i<5;i++){float k=float(i);vec3 v=vec3(-.24+.13*k,.17+.03*sin(k*2.3)-.12*pow(abs(k-2.)*.4,2.),.06*sin(k*4.));r=U(r,vec2(sph(p-v,.026+.006*sin(k*5.)),6.));}return r;}
vec2 er(vec3 p,vec3 n,float R,float a0,float a1,float zc){vec3 q=p-n;float r=length(q);float a=atan(q.y,q.x);float wob=.028*sin(a*7.+2.)+.02*sin(a*13.+r*20.)+.02*sin(q.z*18.);float b=r-R-.05+wob;float k=clamp(floor(b/.066+.5),0.,3.);float d=abs(b-k*.066)-.015;
 float gate=max(-(a-a0),a-a1-k*-.10);float ends=gate*r;float hole=length(vec2(mod(a*r+k*.09,.36)-.18,q.z-.0))-.05;d=max(d,ends);d=smax(d,-hole,.03);d=max(d,q.z-zc);return vec2(d*.55,7.);}
float dots(vec3 p,float s,float r){vec3 i=floor(p/s),f=mod(p,s)-s*.5;vec3 o=(vec3(hash(i+3.1),hash(i+7.7),hash(i+1.3))-.5)*s*.5;return hash(i+9.)>.42?length(f-o)-r:s*.35;}
#define CAM vec3(-.5,1.2,6.)
#define SPAN 2.3
#define STEPS 190
float body(vec3 p,float g){return cap(p,vec3(-.92,0,0),vec3(.92,0,0),.62-g);}
vec2 map(vec3 p){p.xy*=rot(-.12);float cut=p.z-.10;float w=.0;vec2 r=vec2(smax(smax(body(p,0.),-body(p,.07),.02),cut,.03),16.);r=U(r,vec2(smax(max(body(p,.075),-body(p,.115)),cut+.02,.02),1.));float inner=body(p,.12);r=U(r,vec2(max(inner,p.z+.02+.06*fbm(p*5.))*.8,2.));
 float dn=1e3;for(int i=0;i<9;i++){float k=float(i);vec3 q=p-vec3(-.62+.15*k,.03*sin(k*2.7),.05);q.xy*=rot(k*1.7);q.xz*=rot(.5*sin(k*3.));float a=atan(q.y,q.x);dn=min(dn,length(vec2(length(q.xy)-(.20+.045*sin(a*3.+k)+.03*sin(k*5.)),q.z-.035*sin(a*4.+k*2.)))-.017);}r=U(r,vec2(max(dn*.7,inner+.02),11.));
 vec3 q=p-vec3(.92,.12,.09);float a=atan(q.y,q.x);r=U(r,vec2(length(vec2(length(q.xy)-.135-.008*sin(a*9.),q.z))-.02,13.));q=p-vec3(-1.05,-.16,.08);r=U(r,vec2(length(vec2(length(q.xy)-.10,q.z))-.017,13.));
 float rb=max(max(dots(p,.125,.021),inner+.03),abs(p.z)-.06);r=U(r,vec2(rb*.6,12.));
 float fl=1e3;for(int i=0;i<3;i++){float k=float(i)-1.;float x=clamp(p.x,1.45,2.6);float yy=k*.20*(x-1.0)+.09*sin((x-1.45)*9.+k*2.)*smoothstep(1.45,1.75,x);float zz=-.12+.07*cos((x-1.45)*9.+k*2.)*smoothstep(1.45,1.75,x);fl=min(fl,length(p-vec3(x,yy,zz))-.020);}r=U(r,vec2(fl*.55,18.));
 return r;}
vec4 mat(float id,vec3 p,vec3 n){if(id<1.5)return vec4(.40,.78,.76,.3);if(id<2.5)return vec4(vec3(.20,.42,.50)*(.8+.5*fbm(p*6.)),.12);if(id<11.5)return vec4(.80,.66,1.,.35);if(id<12.5)return vec4(.96,.90,.97,.4);if(id<13.5)return vec4(1.,.72,.30,.4);if(id<16.5)return vec4(vec3(.90,.62,.38)*(.85+.3*fbm(p*20.)),.2);return vec4(.88,.70,.52,.2);}
