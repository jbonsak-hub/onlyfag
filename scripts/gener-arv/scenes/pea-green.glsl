#define SPAN 2.2
#define CAM vec3(0.,.5,6.)
vec2 map(vec3 p){float d=sph(p,1.)+.02*fbm(p*3.);d+=.03*smoothstep(.10,.0,length(p-vec3(.55,.5,.70)));return vec2(d*.9,1.);}
vec4 mat(float id,vec3 p,vec3 n){return vec4(vec3(.42,.75,.22)*(.93+.12*fbm(p*4.)),.5);}