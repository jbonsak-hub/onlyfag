#define SPAN 1.0
#define CAM vec3(0.,1.2,6.)
#define STEPS 190
vec2 map(vec3 p){p.x+=.86;float h=ell(p-vec3(0,0,0),vec3(.17,.115,.075));h=smin(h,cap2(p,vec3(.12,0,0),vec3(.36,0,0),.045,.035),.05);float x=clamp(p.x,.34,1.80);float y=.085*sin((x-.34)*8.)*smoothstep(.34,.7,x);float w=.024*(1.-.72*(x-.34)/1.46);float t=length(p-vec3(x,y,.02*sin(x*6.)))-w;return vec2(smin(h,t*.75,.02),1.);}
vec4 mat(float id,vec3 p,vec3 n){return vec4(mix(vec3(.62,.80,.98),vec3(.80,.90,1.),smoothstep(-.9,-.7,p.x)),.5);}