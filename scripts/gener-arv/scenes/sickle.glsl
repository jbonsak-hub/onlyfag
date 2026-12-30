#define CAM vec3(.4,2.6,5.2)
#define SPAN 2.5
vec2 map(vec3 p){p.xy*=rot(.2);p.y+=.55;p*=.86;float a=atan(p.y,p.x);float A0=.30,A1=PI-.30;a=(p.y<-.1)?(p.x>0.?A0:A1):clamp(a,A0,A1);vec3 c=vec3(cos(a)*1.12,sin(a)*.98,0.);float u=(a-A0)/(A1-A0);float w=-.006+.32*pow(max(sin(u*PI),0.),.85);vec3 q=p-c;q.z*=1.45;float d=length(q)-w;return vec2(d*.6,1.);}
vec4 mat(float id,vec3 p,vec3 n){return vec4(vec3(.76,.12,.13)*(.92+.14*fbm(p*7.)),.36);}
