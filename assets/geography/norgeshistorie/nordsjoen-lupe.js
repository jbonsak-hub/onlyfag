/* Et rundt forstørrelsesglass som ligger oppå bildet. Det viser det som er for lite til å ses: planktonet i havet og sandkornene i steinen.
   Verdenen i lupa er en funksjon i skyggeleggeren: vec3 verden(vec2 u, float t), der u går fra -1 til 1. */
import { STOY, myk } from '../blokk3d/blokk.js?v=2';
import { THREE } from '../blokk3d/motor.js?v=2';
const SLUTT = '#include <tonemapping_fragment>\n#include <colorspace_fragment>';

export class Lupe {
  constructor(M, rot, verden, tid, U = {}) {
    this.M = M; this.U = { uTid: tid, uMidt: { value: new THREE.Vector2() }, uR: { value: new THREE.Vector2(.1, .1) }, uA: { value: 0 }, ...U }; this.x = this.y = this.r = 0;
    this.m = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ uniforms: this.U, transparent: true, depthTest: false, depthWrite: false, vertexShader: 'uniform vec2 uMidt,uR;varying vec2 vU;void main(){vU=position.xy*1.16;gl_Position=vec4(uMidt+vU*uR,0.,1.);}', fragmentShader: `precision highp float;varying vec2 vU;uniform float uTid,uA;${STOY}
      #include <common>
      ${verden}
      void main(){float r=length(vU),e=fwidth(r)*1.2;if(r>1.16)discard;float inne=1.-smoothstep(.962-e,.962,r),ring=1.-smoothstep(1.-e,1.,r),sk=pow(1.-smoothstep(.97,1.15,length(vU-vec2(0.,-.02))),1.5)*.4;
        vec3 c=vec3(0.);if(inne>0.){c=pow(max(verden(vU/.962,uTid),0.),vec3(1.9))*1.35;float k=smoothstep(.6,1.,r/.962);c*=1.-.45*k*k;c+=vec3(.9,.97,1.)*.13*smoothstep(.16,.0,abs(length(vU-vec2(.16,-.2))-1.02))*smoothstep(.1,.9,dot(normalize(vU+1e-4),vec2(-.6,.8)));}
        vec3 kant=mix(vec3(.72,.78,.83),vec3(1.),smoothstep(-.6,.9,dot(vU,vec2(-.55,.83))));c=mix(kant,c,inne);float a=max(ring,sk);c=mix(vec3(0.),c,ring/max(a,.001));gl_FragColor=vec4(c,a*uA);
      ${SLUTT}
      }` })); this.m.frustumCulled = false; this.m.renderOrder = 40; this.m.visible = false; rot.add(this.m);
    // Strekene fra lupa til stedet i bildet, og en liten ring der
    const g = new THREE.BufferGeometry(); g.setAttribute('position', this.P = new THREE.BufferAttribute(new Float32Array(12), 3).setUsage(THREE.DynamicDrawUsage)); g.setAttribute('v', new THREE.Float32BufferAttribute([1, 1, 1, 0, -1, 1, -1, 0], 2)); g.setIndex([0, 1, 2, 2, 1, 3]);
    this.s = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: { uA: this.U.uA }, transparent: true, depthTest: false, depthWrite: false, side: THREE.DoubleSide, vertexShader: 'attribute vec2 v;varying vec2 vV;void main(){vV=v;gl_Position=vec4(position,1.);}', fragmentShader: 'varying vec2 vV;uniform float uA;void main(){float e=fwidth(vV.x)*1.5,k=1.-smoothstep(0.,e,1.-abs(vV.x));gl_FragColor=vec4(vec3(1.),uA*(.13+.72*k));}' }));
    this.o = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ uniforms: { uA: this.U.uA, uMidt: { value: new THREE.Vector2() }, uR: { value: new THREE.Vector2() } }, transparent: true, depthTest: false, depthWrite: false, vertexShader: 'uniform vec2 uMidt,uR;varying vec2 vU;void main(){vU=position.xy*1.3;gl_Position=vec4(uMidt+vU*uR,0.,1.);}', fragmentShader: 'varying vec2 vU;uniform float uA;void main(){float r=length(vU),e=fwidth(r)*1.2;gl_FragColor=vec4(vec3(1.),uA*(.16*(1.-smoothstep(1.-e,1.,r))+.8*(1.-smoothstep(e,e*2.,abs(r-1.)))));}' }));
    for (const m of [this.s, this.o]) { m.frustumCulled = false; m.renderOrder = 39; m.visible = false; rot.add(m); }
  }
  /** Peker på stedet (x, y) i skjermpunkter med en ring med radius r. */
  pek(x, y, r) { const v = this.m.visible; this.s.visible = this.o.visible = v; if (!v) return; const { W, H } = this.M, D = Math.hypot(x - this.x, y - this.y), t = Math.atan2(y - this.y, x - this.x), f = Math.acos(Math.max(-1, Math.min(1, (this.r - r) / Math.max(D, 1)))), a = this.P.array; [1, -1].forEach((k, i) => { const c = Math.cos(t + k * f), s = Math.sin(t + k * f), R = this.r * .985; a[6 * i] = 2 * (this.x + R * c) / W - 1; a[6 * i + 1] = 1 - 2 * (this.y + R * s) / H; a[6 * i + 3] = 2 * (x + r * c) / W - 1; a[6 * i + 4] = 1 - 2 * (y + r * s) / H; }); this.P.needsUpdate = true; const u = this.o.material.uniforms; u.uMidt.value.set(2 * x / W - 1, 1 - 2 * y / H); u.uR.value.set(2 * r / W, 2 * r / H); }
  skjul() { this.m.visible = this.s.visible = this.o.visible = false; }
  /** Midten og radien i skjermpunkter, og hvor åpen lupa er (0–1). */
  sett(x, y, r, u) { const { W, H } = this.M, s = r * (.55 + .45 * myk(0, 1, u)); this.x = x; this.y = y; this.r = s; this.m.visible = u > .004; this.U.uA.value = myk(0, .55, u); this.U.uMidt.value.set(2 * x / W - 1, 1 - 2 * y / H); this.U.uR.value.set(2 * s / W, 2 * s / H); }
}

/* ---- Planktonet ---- */
const FORMER = `
float lin(vec2 p,vec2 a,vec2 b){vec2 q=p-a,v=b-a;return length(q-v*clamp(dot(q,v)/dot(v,v),0.,1.));}
float kile(vec2 p,vec2 a,vec2 b,float ra,float rb){vec2 q=p-a,v=b-a;float h=clamp(dot(q,v)/dot(v,v),0.,1.);return length(q-v*h)-mix(ra,rb,h);}
float smin(float a,float b,float k){float h=clamp(.5+.5*(b-a)/k,0.,1.);return mix(b,a,h)-k*h*(1.-h);}
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,s,-s,c);}
vec4 over(vec4 a,vec4 b){return vec4(mix(a.rgb,b.rgb,b.a),max(a.a,b.a));}
vec3 fib(float i,float n){float y=1.-2.*(i+.5)/n,r=sqrt(max(0.,1.-y*y)),a=i*2.399963;return vec3(cos(a)*r,y,sin(a)*r);}
// Kalkflagellat: en kule dekket av runde kalkplater
vec4 kalkkule(vec2 u,float t,float e){float r=length(u);if(r>1.)return vec4(0.);vec3 n=vec3(u,sqrt(1.-r*r)),q=n;q.xz=rot(t*.35)*q.xz;q.xy=rot(.5+t*.12)*q.xy;float d=9.,s=9.,id=0.;for(float i=0.;i<26.;i++){float k=acos(clamp(dot(q,fib(i,26.)),-1.,1.));if(k<d){s=d;d=k;id=i;}else if(k<s)s=k;}
  float ly=clamp(dot(n,normalize(vec3(-.45,.7,.6))),0.,1.),f=d/.44;vec3 c=mix(vec3(.50,.47,.36),vec3(1.,.97,.86),.25+.75*ly);c*=1.-.45*smoothstep(.86,1.02,f);c*=1.-.28*smoothstep(.14,.0,abs(f-.55));c*=1.-.5*smoothstep(.22,.08,f);c+=.10*smoothstep(.12,.0,abs(f-.75))*ly;c*=.55+.45*smoothstep(0.,.55,n.z);return vec4(c,1.-smoothstep(1.-e*1.5,1.,r));}
// Stråledyr: en glassaktig kule full av hull, med lange pigger
vec4 straaledyr(vec2 u,float t,float e){float r=length(u);if(r>2.1)return vec4(0.);vec4 c=vec4(0.);for(float i=0.;i<9.;i++){float a=i*.698+.25*sin(i*3.)+t*.1,l=1.55+.45*sin(i*5.3);vec2 v=vec2(cos(a),sin(a));float d=kile(u,v*.8,v*l,.075,.006);c=over(c,vec4(mix(vec3(.72,.50,.24),vec3(1.,.90,.66),.5+.5*dot(v,vec2(-.5,.8))),1.-smoothstep(-e,e,d)));}
  if(r<1.){vec3 n=vec3(u,sqrt(1.-r*r)),q=n;q.xz=rot(-t*.25)*q.xz;float d=9.,s=9.;for(float i=0.;i<40.;i++){float k=distance(q,fib(i,40.));if(k<d){s=d;d=k;}else if(k<s)s=k;}float w=s-d,hull=smoothstep(.09,.17,w),ly=clamp(dot(n,normalize(vec3(-.45,.7,.6))),0.,1.);vec3 k=mix(vec3(.62,.38,.14),vec3(1.,.88,.60),.2+.8*ly);k=mix(k,vec3(.34,.16,.05)*(.6+.8*(1.-r)),hull*.9);k+=vec3(1.,.55,.2)*.35*exp(-r*r*5.);c=over(c,vec4(k,1.-smoothstep(1.-e*1.5,1.,r)));}return c;}
// Fureflagellat: to panserdeler med fure imellom, ett horn foran og to bak, og en svingtråd
vec4 fureflagellat(vec2 u,float t,float e){if(length(u)>2.3)return vec4(0.);vec4 c=vec4(0.);float sl=.10*sin(u.y*6.+t*5.)*smoothstep(-.7,-2.,u.y);c=over(c,vec4(vec3(.86,.80,.55),(1.-smoothstep(.022,.022+e,abs(u.x-.12-sl)))*step(u.y,-.6)*step(-2.15,u.y)*.75));
  float d=length((u-vec2(0.,.05))*vec2(1.,1.08))-.74;d=smin(d,kile(u,vec2(0.,.5),vec2(.06,1.75),.26,.035),.28);d=smin(d,kile(u,vec2(-.36,-.45),vec2(-.62,-1.35),.2,.03),.2);d=smin(d,kile(u,vec2(.36,-.45),vec2(.50,-1.05),.18,.03),.2);
  float h=clamp(-d/.5,0.,1.),b=sqrt(h*(2.-h));vec2 g=vec2(dFdx(d),dFdy(d))/max(fwidth(d)*.75,1e-4);float ly=clamp(.5+.5*dot(vec3(g*(1.-b),b),normalize(vec3(-.45,.7,.6))),0.,1.);vec3 k=mix(vec3(.30,.24,.05),vec3(.93,.80,.34),ly);float fu=abs(u.y+.06-.10*u.x*u.x+.06*u.x);k*=1.-.62*(1.-smoothstep(.05,.11,fu));k*=1.+.25*(1.-smoothstep(.0,.05,abs(fu-.15)));
  float pl=min(abs(fract(u.x*1.9+.5*step(0.,u.y)+.1*u.y)-.5),abs(fract(u.y*1.5+.3)-.5));k*=1.-.20*(1.-smoothstep(.02,.07,pl));k=mix(k,vec3(.38,.50,.10),.45*smoothstep(.25,.0,length(u-vec2(.22,.24))-.10));return over(c,vec4(k,1.-smoothstep(-e,e,d)));}
// Hoppekreps: dråpeformet kropp med lange antenner, rødt øye og en oljedråpe av fett i magen
vec4 hoppekreps(vec2 u,float t,float e){if(length(u)>2.4)return vec4(0.);vec4 c=vec4(0.);float sv=.12*sin(t*2.2);vec2 q=vec2(abs(u.x),u.y);float a=abs(length(q-vec2(.1,-1.02+sv))-(1.92))-.026;a=max(a,-(q.y-.25));a=max(a,q.x-1.72);a=max(a,.12-q.x);c=over(c,vec4(vec3(1.,.72,.56),(1.-smoothstep(-e,e,a))*.95));
  for(float i=0.;i<4.;i++){float y=.25-i*.21,s=.12*sin(t*6.+i*1.2);c=over(c,vec4(vec3(1.,.66,.48),(1.-smoothstep(-e,e,kile(q,vec2(.2,y),vec2(.62,y-.28+s),.045,.012)))*.85));}
  float ha=min(kile(q,vec2(.03,-.95),vec2(.10,-1.38),.055,.035),kile(q,vec2(.10,-1.36),vec2(.34,-1.85),.02,.005));ha=min(ha,kile(q,vec2(.10,-1.36),vec2(.16,-1.95),.02,.005));c=over(c,vec4(vec3(1.,.68,.5),1.-smoothstep(-e,e,ha)));
  float d=length((u-vec2(0.,.12))*vec2(1.95,.98))-.80;d=smin(d,kile(u,vec2(0.,-.5),vec2(0.,-1.0),.15,.065),.14);float h=clamp(-d/.42,0.,1.),b=sqrt(h*(2.-h));vec2 g=vec2(dFdx(d),dFdy(d))/max(fwidth(d)*.75,1e-4);float ly=clamp(.5+.5*dot(vec3(g*(1.-b),b),normalize(vec3(-.45,.7,.6))),0.,1.);
  vec3 k=mix(vec3(.62,.24,.14),vec3(1.,.84,.70),ly);k*=1.-.22*(1.-smoothstep(.015,.05,abs(fract(u.y*3.1+.18)-.5)))*step(u.y,.42);k=mix(k,vec3(.55,.30,.08),.55*(1.-smoothstep(.0,.10,length((u-vec2(.02,.0))*vec2(2.6,.8))-.24)));float ol=length((u-vec2(-.06,.10))*vec2(1.9,.9))-.17;k=mix(k,mix(vec3(.96,.55,.10),vec3(1.,.90,.55),smoothstep(.02,-.14,ol+.3*(u.x+.06))),1.-smoothstep(-e,e,ol));k=mix(k,vec3(.72,.03,.02),1.-smoothstep(.07,.07+e*1.5,length(u-vec2(0.,.74))));return over(c,vec4(k,(1.-smoothstep(-e,e,d))*.97));}
// Grønnalge: en grønn kule med klare vegger
vec4 alge(vec2 u,float t,float e){float r=length(u);if(r>1.)return vec4(0.);float n=sqrt(1.-r*r),ly=clamp(dot(vec3(u,n),normalize(vec3(-.45,.7,.6))),0.,1.);vec3 k=mix(vec3(.10,.32,.06),vec3(.62,.90,.34),.2+.8*ly);float kl=ru(u*2.1+7.+.1*t);k=mix(k,vec3(.05,.26,.05),.6*smoothstep(.42,.56,kl));k=mix(k,vec3(.80,.97,.58),smoothstep(.80,.97,r)*.8);k+=vec3(.9,1.,.8)*pow(ly,18.)*.6;return vec4(k,(1.-smoothstep(1.-e*1.5,1.,r))*.96);}
`;
/** Plankton i en dråpe sjøvann. */
export const PLANKTON = `${FORMER}
vec3 verden(vec2 u,float t){float s=ru(vec2((u.x+u.y*.5)*1.7+t*.03,t*.07));vec3 c=mix(vec3(.030,.18,.25),vec3(.16,.56,.60),smoothstep(-1.1,1.1,u.y+.25*u.x*-1.));c+=vec3(.25,.36,.28)*smoothstep(.48,.80,s)*smoothstep(-.9,1.,u.y);
  for(float i=0.;i<3.;i++){float q=.26-.06*i;vec2 p=u+vec2(.03*t*(1.+i*.4)+i*.3,-.02*t),g=p/q,id=floor(g),h=fract(g)-.5;vec2 o=(vec2(kast(id+i*9.),kast(id+i*9.+4.))-.5)*.6;float r=.06+.16*kast(id+2.+i);c+=mix(vec3(.55,.75,.45),vec3(.9,.85,.6),kast(id+5.))*.16*(1.-smoothstep(r*.3,r,length(h-o)))*step(.45,kast(id+i));}
  for(float i=0.;i<13.;i++){float a=i*2.3999+.6,r=i<1.?.05:.30+.56*fract(i*.618),z,ty=mod(i,5.);vec2 p=vec2(cos(a),sin(a))*r;
    if(i<.5){p=vec2(-.06,.04);z=.235;ty=3.;}else if(i<1.5){p=vec2(.50,.38);z=.215;ty=0.;}else if(i<2.5){p=vec2(-.56,.42);z=.18;ty=2.;}else if(i<3.5){p=vec2(.48,-.36);z=.155;ty=1.;}else if(i<4.5){p=vec2(-.52,-.42);z=.17;ty=0.;}else if(i<5.5){p=vec2(.02,-.72);z=.13;ty=2.;}else if(i<6.5){p=vec2(.05,.74);z=.11;ty=4.;}else if(i<7.5){p=vec2(-.84,.02);z=.085;ty=4.;}else if(i<8.5){p=vec2(.84,.0);z=.10;ty=4.;}else if(i<9.5){p=vec2(-.20,.56);z=.055;ty=4.;}else if(i<10.5){p=vec2(.28,-.62);z=.05;ty=4.;}else if(i<11.5){p=vec2(-.86,-.30);z=.05;ty=0.;}else{p=vec2(.22,.50);z=.045;ty=4.;}
    p+=vec2(sin(t*.33+i*2.1),cos(t*.27+i*1.3))*.035;z*=1.14;vec2 v=u-p;if(dot(v,v)>z*z*6.)continue;float w=(ty==3.?-.5:i*1.7)+.16*sin(t*.4+i)+(ty==2.?t*.08:0.);v=rot(w)*v/z;float e=fwidth(u.x)*1.1/z;vec4 k=ty<.5?kalkkule(v,t+i*3.,e):ty<1.5?straaledyr(v,t+i,e):ty<2.5?fureflagellat(v,t+i,e):ty<3.5?hoppekreps(v,t,e):alge(v,t+i,e);c=mix(c,k.rgb,k.a);}
  return c;}`;

/* ---- Sandkornene ---- */
/** Sandkorn som ligger tett inntil hverandre. Hullene er fulle av vann, til oljen trenger inn nedenfra (uOlje 0–1). */
export const SANDKORN = `uniform float uOlje;
vec2 pkt(vec2 g){return vec2(kast(g+3.7),kast(g+11.3));}
vec3 verden(vec2 u,float t){vec2 p=u*2.55+vec2(4.2,7.4);p+=.10*(vec2(ru(p*1.3),ru(p*1.3+9.))-.5);vec2 g=floor(p),f=fract(p);float a=9.;vec2 id=vec2(0.),vd=vec2(0.);
  for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){vec2 o=vec2(x,y),v=o+.16+.68*pkt(g+o)-f;float l=dot(v,v);if(l<a){a=l;id=o;vd=v;}}
  float d=9.;for(int y=-2;y<3;y++)for(int x=-2;x<3;x++){vec2 o=id+vec2(x,y),v=o+.16+.68*pkt(g+o)-f,w=v-vd;if(dot(w,w)>1e-4){float q=dot(.5*(vd+v),normalize(w)),z=clamp(.5+.5*(d-q)/.17,0.,1.);d=mix(d,q,z)-.17*z*(1.-z);}}id+=g;
  float n=ru(p*2.3+id*3.1);d+=-.030-.06*smoothstep(.35,.68,ru(p*1.1+4.))+.025*(n-.5);float e=fwidth(u.x)*2.55*1.2;float h=clamp(d/.27,0.,1.),bu=sqrt(h*(2.-h));vec2 r=-vd/max(length(vd),.01);vec3 N=normalize(vec3(r*(1.-bu)*1.15,.35+bu));float ly=clamp(dot(N,normalize(vec3(-.45,.7,.62))),0.,1.),k=kast(id+8.);
  vec3 ko=k<.5?mix(vec3(.93,.80,.55),vec3(.98,.90,.72),kast(id)):k<.82?mix(vec3(.90,.87,.80),vec3(.99,.97,.92),kast(id)):mix(vec3(.86,.60,.42),vec3(.93,.72,.52),kast(id));ko*=(.34+.78*ly)*(.88+.24*n);ko+=vec3(1.,.96,.88)*pow(ly,30.)*.5;ko*=.95+.10*ru(p*7.);
  float fr=u.y-(-1.35+2.9*uOlje)-.34*(ru(vec2(u.x*1.9,t*.12+u.y*.8))-.47),ol=1.-smoothstep(-.015,.015,fr);float str=ru(p*1.5+vec2(.05*t,-.22*t));vec3 va=mix(vec3(.16,.42,.58),vec3(.44,.74,.86),str),ov=mix(vec3(.060,.024,.006),vec3(.42,.17,.03),smoothstep(.30,.72,str));ov+=vec3(1.,.66,.25)*.55*smoothstep(.60,.78,str)*smoothstep(0.,-.07,d);
  vec3 po=mix(va,ov,ol);po=mix(po,vec3(.55,.80,.90),.65*(1.-smoothstep(.0,.014,abs(fr)))*step(-.5,-abs(fr)));po*=.72+.28*smoothstep(-.09,-.01,-abs(d+.05));return mix(po,ko,smoothstep(-e,e,d));}`;
