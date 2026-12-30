#define SPAN 2.
#define CAM vec3(0.,0.,6.)
float ridges(vec2 q){q.x+=.10*fbm(vec3(q*vec2(1.6,.8),1.));float v=fbm(vec3(q.x*7.,q.y*1.3,2.));float w=fbm(vec3(q.x*16.,q.y*3.5,7.));return smoothstep(.30,.68,v)*.75+.35*w;}
float moss(vec3 p){return smoothstep(.47,.62,fbm(vec3(p.xy*2.3,4.)))*smoothstep(.3,.62,fbm(vec3(p.xy*9.,9.))+.18);}
vec2 map(vec3 p){float h=.20*ridges(p.xy);return vec2((p.z-h)*.55,1.);}
vec4 mat(float id,vec3 p,vec3 n){float r=ridges(p.xy);vec3 c=mix(vec3(.05,.045,.042),vec3(.17,.155,.145),smoothstep(.1,.85,r));c=mix(c,vec3(.23,.215,.20),smoothstep(.5,.95,r)*.5);return vec4(c,.12);}
