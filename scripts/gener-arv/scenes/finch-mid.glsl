#define SPAN 2.2
#define CAM vec3(-1.6,.7,5.8)
#define STEPS 160
#define B vec4(.29,.125,.105,-.02)
vec2 map(vec3 p){p.x-=.12;vec3 q=vec3(p.xy,abs(p.z));vec3 t=p;t.xy*=rot(.35);float b=ell(t-vec3(.05,-.12,0),vec3(.52,.36,.33));b=smin(b,ell(p-vec3(-.34,.30,0),vec3(.25,.235,.22)),.22);vec3 tl=t-vec3(.70,-.16,0);b=smin(b,box(tl,vec3(.30,.028,.085-.03*tl.x),.022),.12);b-=.006*noise(p*vec3(40.,24.,40.));vec2 r=vec2(b*.8,1.);
 vec3 w=vec3(t.xy,abs(t.z))-vec3(.16,-.06,.27);w.xy*=rot(-.06);float wi=ell(w,vec3(.44,.20,.085));wi-=.012*sin(w.x*30.+w.y*26.)*smoothstep(-.1,.3,w.x);r=U(r,vec2(wi*.7,2.));
 vec3 k=p-vec3(-.545,.285,0);k.xy*=rot(B.w);float l=B.x,hh=B.y,ww=B.z;float x=clamp(-k.x/l,0.,1.);float up=length(vec3(k.x+x*l,(k.y+hh*.35*x*x)/1.,k.z*hh/ww))-hh*(1.-.93*pow(x,1.25));float gap=abs(k.y+.02+hh*.12*x)-.006;r=U(r,vec2(max(up*.6,-gap),3.));
 r=U(r,vec2(sph(q-vec3(-.43,.355,.185),.038),5.));float g=cap(q,vec3(.02,-.42,.11),vec3(-.02,-.70,.12),.022);g=min(g,cap(q,vec3(-.02,-.70,.12),vec3(-.17,-.72,.10),.018));g=min(g,cap(q,vec3(-.02,-.70,.12),vec3(-.13,-.72,.18),.018));g=min(g,cap(q,vec3(-.02,-.70,.12),vec3(.10,-.72,.13),.018));return U(r,vec2(g,6.));}
vec4 mat(float id,vec3 p,vec3 n){float f=fbm(p*vec3(18.,10.,18.));if(id<1.5)return vec4(mix(vec3(.40,.33,.26),vec3(.78,.70,.57),smoothstep(.05,-.42,p.y-.25*p.x+.18*f)),.06);if(id<2.5)return vec4(mix(vec3(.24,.19,.15),vec3(.42,.34,.26),f),.08);if(id<3.5)return vec4(.30,.26,.24,.4);if(id<5.5)return vec4(.03,.03,.03,1.);return vec4(.22,.18,.17,.3);}