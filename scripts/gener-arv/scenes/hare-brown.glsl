#define CAM vec3(-2.6,1.0,5.6)
#define SPAN 2.6
#define STEPS 150
float fur(vec3 p,float k){return .007*fbm(p*vec3(34.,20.,34.))+.005*noise(p*vec3(80.,40.,80.));}
vec2 map(vec3 p){p.y+=.15;vec3 q=p;q.z=abs(q.z);
 float b=ell(p-vec3(.28,-.18,0),vec3(.60,.46,.36));b=smin(b,ell(p-vec3(.55,-.30,0),vec3(.42,.42,.36)),.2);b=smin(b,ell(p-vec3(-.22,-.12,0),vec3(.36,.38,.29)),.22);
 b=smin(b,ell(q-vec3(.50,-.52,.20),vec3(.34,.26,.15)),.08);b=smin(b,cap2(q,vec3(.62,-.78,.23),vec3(.12,-.82,.25),.095,.075),.07);b=smin(b,cap2(q,vec3(-.32,-.30,.15),vec3(-.40,-.80,.15),.11,.068),.1);b=smin(b,cap2(q,vec3(-.40,-.81,.15),vec3(-.53,-.83,.15),.07,.058),.05);
 vec3 h=p-vec3(-.52,.34,0);h.xy*=rot(-.12);float hd=ell(h,vec3(.255,.205,.185));hd=smin(hd,ell(h-vec3(-.19,-.05,0),vec3(.15,.115,.115)),.10);vec3 hq=vec3(h.xy,abs(h.z));hd=smin(hd,ell(hq-vec3(-.13,-.07,.06),vec3(.13,.09,.08)),.05);b=smin(b,hd,.16);b=smin(b,cap2(p,vec3(-.36,.18,0),vec3(-.12,-.05,0),.17,.25),.15);
 vec3 e=vec3(h.xy,abs(h.z))-vec3(.06,.14,.085);e.xy*=rot(-.33);e.yz*=rot(-.34);float ea=ell(e-vec3(0,.36,0),vec3(.075,.40,.05));float eo=ell(e-vec3(-.035,.36,.03),vec3(.05,.33,.05));ea=smax(ea,-eo,.03);b=smin(b,ea,.05);
 b=smin(b,ell(p-vec3(.98,-.20,0),vec3(.14,.13,.11)),.05);b-=fur(p,1.);vec2 r=vec2(b*.8,1.);
 r=U(r,vec2(ell(hq-vec3(-.085,.045,.163),vec3(.046,.050,.034)),2.));r=U(r,vec2(ell(h-vec3(-.335,-.015,0),vec3(.026,.024,.034)),3.));return r;}
vec4 mat(float id,vec3 p,vec3 n){if(id>2.5)return vec4(.30,.18,.16,.3);if(id>1.5)return vec4(.05,.035,.03,1.);p.y+=.15;vec3 h=p-vec3(-.52,.34,0);h.xy*=rot(-.12);vec3 e=vec3(h.xy,abs(h.z))-vec3(.06,.14,.085);e.xy*=rot(-.33);float tip=smoothstep(.60,.66,e.y);float f=fbm(p*vec3(9.,13.,9.));vec3 c=mix(mix(vec3(.50,.34,.20),vec3(.72,.53,.35),f),vec3(.90,.82,.70),smoothstep(-.30,-.62,p.y)*.8*smoothstep(.62,.30,abs(p.x-.12)));return vec4(mix(c,vec3(.06,.05,.05),tip),.06);}