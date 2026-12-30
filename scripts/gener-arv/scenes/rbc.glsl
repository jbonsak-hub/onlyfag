#define CAM vec3(1.0,3.3,4.6)
#define SPAN 2.45
float prof(float x){float x2=x*x;return .5*sqrt(max(0.,1.-x2))*(.13+2.25*x2-1.30*x2*x2);}
vec2 map(vec3 p){vec2 q=vec2(length(p.xz),abs(p.y));float d=9.;vec2 a=vec2(0.,prof(0.));for(int i=1;i<=64;i++){float t=float(i)/64.;float x=sin(t*PI*.5);vec2 b=vec2(x,prof(x));vec2 pa=q-a,ba=b-a;d=min(d,length(pa-ba*clamp(dot(pa,ba)/dot(ba,ba),0.,1.)));a=b;}float s=q.x<1.&&q.y<prof(q.x)?-1.:1.;return vec2(d*s-.03,1.);}
vec4 mat(float id,vec3 p,vec3 n){return vec4(vec3(.80,.12,.11)*(.95+.09*fbm(p*7.)),.34);}