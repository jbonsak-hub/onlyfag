#define SPAN 2.9
#define CAM vec3(.3,.2,6.)
#define STEPS 170
float fing(vec3 p,vec3 a,vec3 b,vec3 c,vec3 e,float r){float d=cap2(p,a,b,r*1.12,r*1.03);d=smin(d,cap2(p,b,c,r*1.03,r*.95),.05);d=smin(d,cap2(p,c,e,r*.95,r*.84),.05);d+=.010*smoothstep(.05,.0,length(p-b)-r*1.0)*0.;return d;}
vec2 map(vec3 p){p.y+=.18;p.x-=.12;float d=box(p-vec3(0,-.42,0),vec3(.47,.50,.155),.15);d=smin(d,cap2(p,vec3(-.02,-.9,-.02),vec3(-.02,-1.9,-.04),.33,.31),.25);d=smin(d,ell(p-vec3(-.30,-.52,.10),vec3(.22,.36,.14)),.16);d=smin(d,ell(p-vec3(.32,-.55,.07),vec3(.16,.36,.12)),.14);
 float f=fing(p,vec3(-.36,.02,0),vec3(-.44,.42,.03),vec3(-.47,.68,.05),vec3(-.485,.89,.06),.118);f=min(f,fing(p,vec3(-.115,.06,0),vec3(-.135,.52,.02),vec3(-.14,.82,.04),vec3(-.14,1.05,.05),.122));f=min(f,fing(p,vec3(.125,.04,0),vec3(.165,.47,.02),vec3(.185,.75,.04),vec3(.195,.97,.05),.116));f=min(f,fing(p,vec3(.35,-.05,0),vec3(.44,.26,.02),vec3(.485,.46,.03),vec3(.515,.63,.04),.098));
 d=smin(d,f,.085);d=smin(d,fing(p,vec3(-.34,-.66,.09),vec3(-.63,-.36,.17),vec3(-.80,-.10,.20),vec3(-.90,.10,.20),.135),.13);
 float l=.0;l+=smoothstep(.018,.0,abs(length(p.xy-vec2(.05,-.72))-.42+.03*sin(p.x*9.)))*step(p.x,.02);l+=smoothstep(.016,.0,abs(p.y+.16-.18*p.x*p.x-.05*sin(p.x*5.)))*step(abs(p.x-.12),.33);l+=smoothstep(.014,.0,abs(p.y+.33+.12*p.x))*step(abs(p.x+.05),.34);d+=.0035*l*step(0.,p.z);
 for(int i=0;i<2;i++){float y=i==0?.44:.70;d+=.0028*smoothstep(.016,.0,abs(p.y-y+.05*abs(p.x)))*step(0.,p.z)*step(.2,p.y);}
 return vec2(d*.75,1.);}
vec4 mat(float id,vec3 p,vec3 n){float t=smoothstep(.3,1.2,p.y+.18)*.12+.10*fbm(p*4.);return vec4(vec3(.89,.62,.50)*(.93+t)+vec3(.05,-.02,-.02)*fbm(p*14.),.13);}
