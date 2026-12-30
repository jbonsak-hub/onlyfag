#define SPAN 2.
#define CAM vec3(0.,0.,6.)
float ridges(vec2 q){q.x+=.10*fbm(vec3(q*vec2(1.6,.8),1.));float v=fbm(vec3(q.x*7.,q.y*1.3,2.));float w=fbm(vec3(q.x*16.,q.y*3.5,7.));return smoothstep(.30,.68,v)*.75+.35*w;}
float moss(vec3 p){return smoothstep(.36,.50,fbm(vec3(p.xy*3.6,4.)))*smoothstep(.26,.5,fbm(vec3(p.xy*13.,9.))+.12);}
vec2 map(vec3 p){float h=.13*ridges(p.xy)+.05*moss(p)*(.6+.8*fbm(p*22.));return vec2((p.z-h)*.55,1.);}
vec4 mat(float id,vec3 p,vec3 n){float r=ridges(p.xy);vec3 c=mix(vec3(.27,.24,.21),vec3(.66,.63,.57),smoothstep(.1,.85,r));c=mix(c,vec3(.88,.87,.83),smoothstep(.45,.95,r)*.55);float m=moss(p);c=mix(c,mix(vec3(.72,.76,.69),vec3(.93,.94,.88),fbm(p*30.)),m*.9);return vec4(c,.12);}
