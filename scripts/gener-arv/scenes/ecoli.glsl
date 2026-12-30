#define SPAN 1.25
#define CAM vec3(0.,1.,6.)
vec2 map(vec3 p){float d=cap(p,vec3(-.55,0,0),vec3(.55,0,0),.36)+.012*fbm(p*8.);return vec2(d*.9,1.);}
vec4 mat(float id,vec3 p,vec3 n){return vec4(vec3(.86,.88,.90)*(.94+.1*fbm(p*9.)),.3);}