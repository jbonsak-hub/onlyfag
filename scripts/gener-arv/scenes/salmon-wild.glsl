#define SPAN 2.3
#define CAM vec3(-1.1,.55,6.)
#define STEPS 160
vec2 map(vec3 p){p.y-=.03*sin(p.x*2.2+.5);float x=clamp((p.x+1.02)/1.74,0.,1.);
 float hh=.285*pow(sin(3.14159*pow(x*.95+.012,.70)),.80)+.012;hh=mix(hh,.075,smoothstep(.70,.98,x));float ww=hh*mix(.62,.34,x);
 vec3 q=vec3(p.x-clamp(p.x,-1.02,.72),p.y,p.z);float b=length(vec3(q.x*1.3,q.y*(ww/hh),q.z))-ww;b*=.75;
 b+=.0011*sin((p.x+p.y)*105.)*sin((p.x-p.y)*105.)*smoothstep(-.7,-.5,p.x);
 float mouth=box(p-vec3(-1.02,-.03,0),vec3(.20,.005,.3),.004);b=max(b,-mouth);
 float gill=abs(length((p.xy-vec2(-.84,-.02))*vec2(1.,.8))-.23)-.008;if(p.x>-.75&&abs(p.y)<.2)b+=.018*smoothstep(.03,.0,gill);
 vec2 r=vec2(b,1.);
 vec3 t=p-vec3(.845,.0,0);float fork=.33-.55*abs(t.y)*0.-.0;float ta=max(abs(t.y)-(.075+.37*smoothstep(-.20,.32,t.x)),abs(t.x-.04)-(.24-.10*(1.-smoothstep(0.,.35,abs(t.y)))));ta=max(ta,abs(t.z)-.022+.012*smoothstep(-.1,.3,t.x));ta+=.004*sin(atan(t.y,t.x+.35)*70.);r=U(r,vec2(ta*.55,2.));
 vec3 d=p-vec3(.0,.325,0);d.x+=.45*d.y;float df=max(max(abs(d.x)-.21+.28*max(d.y,0.),abs(d.y)-.17),abs(d.z)-.018);df+=.004*sin(d.x*80.);r=U(r,vec2(df*.55,2.));
 vec3 a=p-vec3(.50,.165,0);a.xy*=rot(-.5);r=U(r,vec2(ell(a,vec3(.085,.032,.018)),2.));
 vec3 an=p-vec3(.42,-.19,0);an.x+=-.5*an.y;float af=max(max(abs(an.x)-.13-.25*min(an.y,0.),abs(an.y)-.13),abs(an.z)-.016);af+=.004*sin(an.x*90.);r=U(r,vec2(af*.55,2.));
 vec3 pe=vec3(p.xy,abs(p.z))-vec3(-.42,-.19,.15);pe.xy*=rot(.55);r=U(r,vec2(ell(pe,vec3(.21,.062,.022)),2.));
 vec3 ve=vec3(p.xy,abs(p.z))-vec3(.10,-.255,.07);ve.xy*=rot(.6);r=U(r,vec2(ell(ve,vec3(.13,.045,.018)),2.));
 r=U(r,vec2(sph(vec3(p.xy,abs(p.z))-vec3(-.87,.06,.088),.043),5.));r=U(r,vec2(sph(vec3(p.xy,abs(p.z))-vec3(-.88,.062,.112),.026),6.));return r;}
vec4 mat(float id,vec3 p,vec3 n){float f=fbm(p*12.);if(id>5.5)return vec4(.01,.01,.015,1.);if(id>4.5)return vec4(.75,.66,.40,.8);float back=smoothstep(-.06,.24,p.y+.05*f);vec3 k=mix(vec3(.82,.86,.90),vec3(.14,.24,.30),back);vec3 g=floor(p*17.),l=fract(p*17.)-.5;float s=step(.60,hash(vec3(g.xy,3.*floor(p.z*3.))));k=mix(k,vec3(.03,.05,.07),s*smoothstep(.34,.20,length(l.xy))*smoothstep(-.02,.10,p.y)*.9);if(id>1.5)k=mix(vec3(.20,.29,.34),vec3(.36,.45,.50),f);return vec4(k,.75);}
