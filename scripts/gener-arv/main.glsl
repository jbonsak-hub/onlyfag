#ifndef CAM
#define CAM vec3(0.,0.,6.)
#endif
#ifndef SPAN
#define SPAN 2.
#endif
#ifndef STEPS
#define STEPS 130
#endif
vec3 normal(vec3 p){vec2 e=vec2(.0016,0.);return normalize(vec3(map(p+e.xyy).x-map(p-e.xyy).x,map(p+e.yxy).x-map(p-e.yxy).x,map(p+e.yyx).x-map(p-e.yyx).x));}
float ao(vec3 p,vec3 n){float o=0.,s=1.;for(int i=0;i<6;i++){float h=.015+.09*float(i);o+=(h-map(p+n*h).x)*s;s*=.72;}return clamp(1.-1.35*o,0.,1.);}
float shadow(vec3 p,vec3 l){float r=1.,t=.03;for(int i=0;i<34;i++){float h=map(p+l*t).x;r=min(r,9.*h/t);t+=clamp(h,.02,.18);if(r<.005||t>3.5)break;}return clamp(r,0.,1.);}
void main(){
 vec4 sum=vec4(0.);
 for(int a=0;a<4;a++){
  vec2 px=gl_FragCoord.xy+uOff+vec2(a&1,a>>1)*.5-.25;vec2 uv=(px-.5*uFull)/uFull.y*SPAN;
  vec3 cam=CAM,f=normalize(-cam),r=normalize(cross(f,vec3(0,1,0))),u=cross(r,f);
  vec3 ro=cam+r*uv.x+u*uv.y,rd=f;float t=0.;bool hit=false;vec2 h;
  for(int i=0;i<STEPS;i++){h=map(ro+rd*t);if(h.x<.0009){hit=true;break;}t+=h.x*.82;if(t>14.)break;}
  if(!hit)continue;
  vec3 p=ro+rd*t,n=normal(p);h=map(p);vec4 m=mat(h.y,p,n);
  vec3 L=normalize(vec3(-.5,.75,.72));L=normalize(r*L.x+u*L.y-f*L.z);
  float dif=clamp(dot(n,L),0.,1.),sh=shadow(p+n*.01,L),o=ao(p,n),wrap=clamp(dot(n,L)*.5+.5,0.,1.);
  vec3 H=normalize(L-rd);float sp=pow(clamp(dot(n,H),0.,1.),mix(14.,90.,m.a))*mix(.05,.75,m.a);
  float fr=pow(1.-clamp(dot(n,-rd),0.,1.),2.6);
  vec3 c=m.rgb*(vec3(.20,.25,.31)*o+vec3(1.02,.98,.9)*dif*mix(.35,1.,sh)*.82+m.rgb*wrap*wrap*.22*o);
  c+=sp*sh*vec3(1.)+fr*vec3(.34,.5,.62)*.42*o;
  if(uMask==1)c=vec3(h.y/16.);
  sum+=vec4(c,1.);
 }
 vec4 o=sum/4.;frag=vec4(o.a>0.?pow(clamp(o.rgb/o.a,0.,1.),vec3(uMask==1?1.:.90)):vec3(0.),o.a);
}
