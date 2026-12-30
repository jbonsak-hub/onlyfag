#define SPAN 2.6
#define CAM vec3(.4,.8,6.)
vec2 map(vec3 p){float b=sph(p,.86)+.02*fbm(p*5.);vec3 d=normalize(p);float k=1e3;for(int i=0;i<3;i++){float fi=float(i);vec3 q=p*(1.+fi*.0);q.xz*=rot(fi*1.3);float R=.98+.045*fi;float th=acos(clamp(q.y/length(q),-1.,1.)),ph=atan(q.z,q.x);float rw=floor(th/PI*22.);float tc=(rw+.5)/22.*PI;float nn=floor(max(3.,sin(tc)*44.));float pu=(fract(ph/(2.*PI)*nn+.5*mod(rw,2.))-.5)*2.*PI/nn;vec3 c=R*vec3(0.);float pv=th-tc;float h=hash(vec3(rw,floor(ph/(2.*PI)*nn+.5*mod(rw,2.)),fi));float dd=length(vec3(pu*sin(tc)*R,pv*R,length(q)-R-.03*h))-.050-.014*h;k=min(k,dd);}
 return U(vec2(b,1.),vec2(k*.6,2.));}
vec4 mat(float id,vec3 p,vec3 n){if(id<1.5)return vec4(.98,.72,.52,.4);return vec4(mix(vec3(.96,.62,.56),vec3(1.,.80,.70),noise(p*9.)),.3);}