#define SPAN 2.4
#define CAM vec3(.5,.9,6.)
vec2 map(vec3 p){float a=ell(p-vec3(-.22,-.12,0),vec3(.68,.60,.6));float b=ell(p-vec3(.55,.42,.08),vec3(.34,.30,.3));float d=smin(a,b,.12);d+=.006*fbm(p*12.);d=min(d,1e3);vec3 q=p-vec3(-.55,.18,.42);d-=.03*smoothstep(.03,.0,abs(length(q)-.13));return vec2(d*.8,1.);}
vec4 mat(float id,vec3 p,vec3 n){return vec4(mix(vec3(.90,.80,.58),vec3(.98,.92,.76),fbm(p*5.)),.35);}