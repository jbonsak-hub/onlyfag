#define SPAN 2.3
#define CAM vec3(-2.2,.9,5.6)
#define STEPS 170
vec2 map(vec3 p){p.y+=.05;vec3 q=vec3(p.xy,abs(p.z));float b=ell(p-vec3(.14,.08,0),vec3(.68,.43,.42));b=smin(b,ell(p-vec3(-.40,.24,0),vec3(.30,.32,.27)),.2);
 vec3 c=p*7.5;vec3 i=floor(c);float w=1e3;for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++)for(int z=-1;z<=1;z++){vec3 g=i+vec3(x,y,z);vec3 o=vec3(hash(g),hash(g+5.),hash(g+9.));w=min(w,length(c-g-o));}b-=.050*(1.-smoothstep(.0,.85,w))+.012*fbm(p*18.);vec2 r=vec2(b*.62,1.);
 float l=cap2(q,vec3(-.36,-.10,.18),vec3(-.37,-.72,.18),.085,.060);l=min(l,cap2(q,vec3(.58,-.10,.18),vec3(.60,-.72,.18),.10,.062));r=U(r,vec2(l,2.));float hf=min(ell(q-vec3(-.385,-.76,.18),vec3(.085,.055,.07)),ell(q-vec3(.585,-.76,.18),vec3(.085,.055,.07)));r=U(r,vec2(hf,3.));
 vec3 h=p-vec3(-.76,.47,0);h.xy*=rot(-.55);vec3 hq=vec3(h.xy,abs(h.z));float hd=ell(h,vec3(.20,.155,.135));hd=smin(hd,ell(h-vec3(-.17,-.015,0),vec3(.13,.095,.09)),.09);hd=smin(hd,cap2(p,vec3(-.62,.38,0),vec3(-.40,.18,0),.13,.2),.1);vec3 e=hq-vec3(.09,.05,.15);e.yz*=rot(-.25);hd=smin(hd,ell(e-vec3(.0,.0,.09),vec3(.050,.035,.125)),.03);r=U(r,vec2(hd,4.));
 r=U(r,vec2(ell(hq-vec3(-.055,.055,.112),vec3(.030,.032,.024)),5.));r=U(r,vec2(ell(hq-vec3(-.292,-.005,.03),vec3(.012,.016,.018)),6.));return r;}
vec4 mat(float id,vec3 p,vec3 n){if(id<1.5)return vec4(vec3(.93,.90,.83)*(.9+.14*fbm(p*10.)),.05);if(id<2.5)return vec4(.16,.14,.14,.1);if(id<3.5)return vec4(.12,.10,.10,.4);if(id<4.5)return vec4(.15,.13,.13,.1);return vec4(.05,.04,.04,1.);}