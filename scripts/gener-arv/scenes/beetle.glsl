#define SPAN 2.3
#define CAM vec3(0.,.25,6.)
float leg(vec3 p,vec3 a,vec3 b,vec3 c){return min(cap(p,a,b,.032),cap(p,b,c,.022));}
vec2 map(vec3 p){vec3 q=p;q.x=abs(q.x);float body=ell(p-vec3(0,-.16,.05),vec3(.50,.68,.36));body+=.03*smoothstep(.035,.0,abs(p.x));float th=ell(p-vec3(0,.48,.05),vec3(.38,.24,.25));float hd=ell(p-vec3(0,.74,.02),vec3(.21,.16,.15));
float L=min(leg(q,vec3(.34,.42,0.),vec3(.72,.62,.08),vec3(.92,.98,-.1)),min(leg(q,vec3(.44,.0,0.),vec3(.86,.06,.10),vec3(1.06,-.20,-.1)),leg(q,vec3(.38,-.40,0.),vec3(.76,-.62,.10),vec3(.90,-1.02,-.1))));L=min(L,min(cap(q,vec3(.10,.86,.03),vec3(.28,1.04,.05),.018),cap(q,vec3(.28,1.04,.05),vec3(.52,1.06,.03),.013)));
float g=min(body,1e3);vec2 r=vec2(g,1.);if(th<r.x)r=vec2(th,2.);if(min(hd,L)<r.x)r=vec2(min(hd,L),3.);return r*vec2(.8,1.);}
vec4 mat(float id,vec3 p,vec3 n){float gr=.5+.5*sin(p.x*46.);vec3 c=vec3(.88)*(.86+.14*gr);c*=mix(.35,1.,smoothstep(.0,.03,abs(p.x)));if(id>1.5)c=vec3(.80);if(id>2.5)c=vec3(.16);return vec4(c,.75);}
