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
#define CAM vec3(-.7,1.0,6.)
#define SPAN 2.75
#define STEPS 170
vec2 map(vec3 p){
 vec3 q=p;float R=1.+.05*sin(atan(p.y,p.x)*3.+1.)+.03*sin(atan(p.y,p.x)*5.);float cell=ell(q,vec3(1.52,1.18,.82)*R);
 float bowl=.10*cos(p.x*1.3)*cos(p.y*1.5)-.02*fbm(p*5.);float cutz=p.z-.12+bowl*1.2;
 float inner=cell+.055;vec2 r=vec2(smax(cell,p.z-.16-.02*sin(atan(p.y,p.x)*9.),.05),1.);float cyt=max(inner,cutz);
 r.x=smax(r.x,-max(inner,-(p.z+.55)),.02);r=U(r,vec2(max(inner-.002,cutz)*.8,2.));
 // nucleus with an opened quarter
 vec3 n=vec3(.28,.12,.12);float nu=sph(p-n,.47);float open=smax(-(p.x-n.x-.02),-(p.z-n.z-.02),.01);open=max(open,-(p.y-n.y+.02));
 vec3 d=normalize(p-n);float th=acos(clamp(d.y,-1.,1.)),ph=atan(d.z,d.x);float thc=(floor(th/PI*13.)+.5)/13.*PI;float nr=floor(max(3.,sin(thc)*22.));float pu=(fract(ph/(2.*PI)*nr)-.5)*2.*PI/nr*sin(thc);float pv=(fract(th/PI*13.)-.5)*PI/13.;float pore=length(vec2(pu,pv))-.045;nu+=.016*smoothstep(.02,-.02,pore);
 float ns=smax(nu,-open,.012);r=U(r,vec2(max(ns,-max(nu+.035,-open))*.8,8.));r=U(r,vec2(max(nu+.03,-open+.001-.0)+.0,9.));r=U(r,vec2(sph(p-n-vec3(.14,.10,.10),.125)-.008*fbm(p*20.),10.));
 float w=1e3;for(int i=0;i<5;i++){float k=float(i);vec3 c=p-n-vec3(.17,.17,.02);c.xy*=rot(k*1.1+.3);c.xz*=rot(k*.7);w=min(w,length(vec2(length(c.xy)-.13-.02*k,c.z-.03*sin(atan(c.y,c.x)*5.+k*2.)))-.0135);}r=U(r,vec2(max(w,nu+.045),11.));
 if(length(p-n)<1.1){r=U(r,er(p,n,.47,-2.75,-.35,.17));vec3 e=p;float ed=er(p,n,.47,-2.75,-.35,.17).x/.55;r=U(r,vec2(max(max(dots(p,.075,.0165),ed-.016),p.z-.22)*.7,12.));}
 r=U(r,golgi(p-vec3(0,0,.03),vec3(-.62,-.38,.14),.6));
 r=U(r,mito(p,vec3(-.72,.42,.14),.5,1.25));r=U(r,mito(p,vec3(-.30,.80,.10),-.25,1.0));r=U(r,mito(p,vec3(1.08,.20,.10),1.25,1.1));r=U(r,mito(p,vec3(-1.12,-.02,.10),1.9,1.));r=U(r,mito(p,vec3(-.22,-.86,.10),.12,1.05));
 r=U(r,vec2(sph(p-vec3(-.36,.30,.12),.075),13.));r=U(r,vec2(sph(p-vec3(-1.02,-.44,.10),.085),13.));r=U(r,vec2(sph(p-vec3(1.02,.62,.08),.07),13.));r=U(r,vec2(sph(p-vec3(.95,-.62,.08),.08),13.));
 float rb=max(max(dots(p*vec3(1,1,1),.17,.017),inner+.05),abs(cutz-.0)-.05);r=U(r,vec2(rb*.6,12.));return r;}
vec4 mat(float id,vec3 p,vec3 n){float f=fbm(p*9.);if(id<1.5)return vec4(vec3(.36,.74,.74)*(.85+.3*fbm(p*22.)),.3);if(id<2.5)return vec4(vec3(.17,.45,.50)*(.8+.5*fbm(p*6.)),.12);if(id<3.5)return vec4(.93,.42,.27,.35);if(id<4.5)return vec4(1.,.76,.55,.2);if(id<5.5)return vec4(.62,.2,.13,.1);if(id<6.5)return vec4(.98,.71,.25,.4);if(id<7.5)return vec4(.36,.56,.93,.3);if(id<8.5)return vec4(vec3(.56,.42,.88)*(.92+.15*f),.35);if(id<9.5)return vec4(.29,.18,.50,.1);if(id<10.5)return vec4(.92,.52,.82,.2);if(id<11.5)return vec4(.80,.68,1.,.3);if(id<12.5)return vec4(.95,.90,.98,.4);return vec4(.50,.83,.42,.6);}
