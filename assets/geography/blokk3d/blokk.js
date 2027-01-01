/* Et stykke av jorda skåret ut i 3D: landskap oppå, snitt i forkant og på sidene, vann og is over.
   x går mot høyre, y oppover, z mot den som ser. Snittet ligger i z = 0, og blokka går bakover til z = -b.
   topp(x, z, s, t) gir høyden på bakken. skyv(x, s, t, z) flytter bakken langs z (for eksempel langs en forkastning). lag(x, s, t, ut) fyller ut[i] = [bunn, u]: undersiden av lag i og stedet langs laget.
   Mønstrene følger laget, så det ser riktig ut når det bøyes, synker eller strekkes. */
import * as THREE from '../romlab-vendor/three-0.165.0.module.min.js';

export const klem = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
export const myk = (a, b, v) => { v = klem((v - a) / (b - a)); return v * v * (3 - 2 * v); };
export const bl = (a, b, u) => a + (b - a) * u;
export const klokke = (x, m, s) => Math.exp(-((x - m) ** 2) / (2 * s * s));
const kast = (x, y) => { let n = Math.imul(x, 374761393) + Math.imul(y, 668265263) | 0; n = Math.imul(n ^ n >>> 13, 1274126177); return ((n ^ n >>> 16) >>> 0) / 4294967296; };
export const sus = (x, y) => { const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, a = u * u * u * (u * (u * 6 - 15) + 10), b = v * v * v * (v * (v * 6 - 15) + 10), p = kast(i, j), q = kast(i, j + 1); return p + (kast(i + 1, j) - p) * a + (q + (kast(i + 1, j + 1) - q) * a - p - (kast(i + 1, j) - p) * a) * b; };
export const ru = (x, y, n = 4) => { let s = 0, a = .5; for (; n--; x = x * 2.03 + 17, y = y * 2.03 + 31, a *= .5) s += a * sus(x, y); return s; };
/** Skarpe rygger og daler, 0–1. */
export const rygger = (x, y, n = 5) => { let s = 0, a = .5, v = 1; for (; n--; x = x * 2.07 + 9.1, y = y * 2.07 + 23.7, a *= .5) { let k = 1 - Math.abs(2 * sus(x, y) - 1); k *= k * v; v = klem(k * 2); s += a * k; } return s; };
/** Regner ut støyen én gang på et rutenett, så den kan brukes i hvert bilde. */
export const rutenett = (f, x0, x1, z0, z1, n = 300, m = 120) => { const F = new Float32Array(n * m), kx = (n - 1) / (x1 - x0), kz = (m - 1) / (z1 - z0); for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) F[j * n + i] = f(x0 + i / kx, z0 + j / kz); return (x, z) => { const a = klem((x - x0) * kx, 0, n - 1.001), b = klem((z - z0) * kz, 0, m - 1.001), p = a | 0, q = b | 0, u = a - p, v = b - q, k = q * n + p; return (F[k] * (1 - u) + F[k + 1] * u) * (1 - v) + (F[k + n] * (1 - u) + F[k + n + 1] * u) * v; }; };

export const STOY = `
float kast(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float sus(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);return mix(mix(kast(i),kast(i+vec2(1,0)),f.x),mix(kast(i+vec2(0,1)),kast(i+vec2(1,1)),f.x),f.y);}
float ru(vec2 p){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*sus(p);p=p*2.03+vec2(17.,31.);a*=.5;}return s;}
`;
/* Mønstrene i snittet. u er stedet langs laget, d avstanden fra oversiden, v er 0 øverst og 1 nederst. */
export const MONSTER = { jevn: 0, lag: 1, gneis: 2, basalt: 3, sand: 4, kalk: 5, skifer: 6, korn: 7, mantel: 8, is: 9, salt: 10, glo: 11, vann: 12, skraa: 13 };
const SNITT_V = `varying vec2 vP;varying float vZ;void main(){vP=position.xy;vZ=position.z;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`;
const SNITT_F = (n) => `
precision highp float;precision highp sampler2D;
varying vec2 vP;varying float vZ;
uniform sampler2D uLag;uniform float uN,uX0,uX1,uSkygge,uTid,uFast,uBunn;
uniform vec3 uA[${n}],uB[${n}];uniform vec4 uM[${n}];uniform float uFram[${n}];uniform float uDemp;uniform vec4 uQ,uQa;uniform vec3 uSpenn;
${STOY}
#include <common>
vec2 les(int i,float x){float f=clamp((x-uX0)/(uX1-uX0),0.,1.)*(uN-1.);int a=int(floor(f));vec2 p=texelFetch(uLag,ivec2(a,i),0).xy,q=texelFetch(uLag,ivec2(min(a+1,int(uN)-1),i),0).xy;return mix(p,q,f-float(a));}
float strek(float v,float b){float w=fwidth(v)*1.1;v=abs(fract(v-.5)-.5);return 1.-smoothstep(b-w,b+w,v);}
vec3 farge(int i,float u,float d,float v,vec2 p){
  vec3 a=uA[i],b=uB[i];float m=uM[i].x,k=uM[i].y;vec2 q=vec2(u,d);float n=ru(q*.09*k);
  if(m<.5)return mix(a,b,n);
  if(m<1.5){float w=d*.13*k+.5*n,s=fract(w);return mix(mix(a,b,.25+.5*kast(vec2(floor(w),3.))),b*.78,strek(w,.05)*.55)*(.94+.12*sus(q*.9));}
  if(m<2.5){float w=sin(d*.22*k+5.*ru(q*vec2(.018,.05)*k)+u*.012);return mix(a,b,smoothstep(-.5,.7,w)*.8+.2*n)*(.93+.14*sus(q*vec2(.5,1.4)));}
  if(m<3.5){float w=u*.16*k+.35*sus(q*.12);return mix(mix(a,b,n),b*.72,strek(w,.045)*.5)*(.94+.12*sus(q*.8));}
  if(m<4.5){float g=kast(floor(q*1.1*k));float w=d*.1*k+.6*n;return mix(mix(a,b,.5+.5*sin(w*6.28)),vec3(1.),step(.93,g)*.16)*(.9+.16*sus(q*1.3));}
  if(m<5.5){float r=d*.16*k+.3*n,o=floor(r);float w=max(strek(r,.05),.4*strek(u*.019*k+kast(vec2(o,2.))*3.+.25*n,.012));return mix(mix(a,b,.55*kast(vec2(o,4.))+.25*n),b*.72,w*.55)*(.95+.1*sus(q*.9));}
  if(m<6.5){float w=d*.5*k+.8*sus(q*vec2(.05,.2));return mix(a,b,strek(w,.16)*.7+.3*n);}
  if(m<7.5){vec2 c=q*.34*k,g=floor(c);float e=9.;vec2 h=vec2(0);for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){vec2 o=g+vec2(x,y),z=o+vec2(kast(o),kast(o+7.))-c;float l=dot(z,z);if(l<e){e=l;h=o;}}float s=kast(h+3.);return mix(a,b,s)*(.9+.2*s);}
  if(m<8.5){float w=ru(vec2(u*.011,p.y*.02)*k+vec2(uTid*.01,0.));w=smoothstep(.25,.75,w);return mix(a,b,smoothstep(0.,1.,v*.9+.35*(w-.5)))*(.95+.1*w);}
  if(m<9.5){float w=d*.12*k+.4*n;return mix(mix(a,b,v*.8+.2*n),a*1.05,strek(w,.05)*.35);}
  if(m<10.5){float w=sin(u*.1*k+6.*n);return mix(a,b,.5+.5*w);}
  if(m<11.5){float w=ru(vec2(u*.05,d*.07)*k-vec2(0.,uTid*.12));return mix(a,b,smoothstep(.25,.7,w))*(1.1+.5*w);}
  if(m>12.5){float w=(d-u*.5)*.16*k+.35*n,s=fract(w);return mix(mix(a,b,.2+.6*kast(vec2(floor(w),5.))),b*.72,strek(w,.05)*.55)*(.9+.2*sus(q*.9));}
  return mix(a,b,clamp(v,0.,1.));
}
void main(){
  float x=uFast>.5?uSkygge<0.?uX0:uX1:vP.x,y=vP.y;
  // Jordskjelvbølger: P skyver fram og tilbake langs retningen, S på tvers
  float bP=0.,bS=0.,gP=0.,gS=0.;if(uQa.x+uQa.y>0.){vec3 h=vec3(vP,vZ)-vec3(uQ.xy,0.);float r=length(h),k=6.2831/uQa.z;vec2 e=h.xy/max(r,.01);float a=(r-uQ.z)/uQa.z,b=(r-uQ.w)/uQa.z;gP=exp(-a*a*.9)*step(0.,uQ.z)*uQa.x;gS=exp(-b*b*.55)*step(0.,uQ.w)*uQa.y;bP=sin(a*12.566)*gP;bS=sin(b*9.42)*gS;x+=(e.x*bP*3.-e.y*bS*5.)*step(uFast,.5);y+=e.y*bP*3.+e.x*bS*5.;}float over=1e5;vec3 c=vec3(0);float kant=0.,fr=0.;vec2 t0=les(0,x);float forrige=t0.x;
  for(int i=1;i<${n};i++){vec2 b=les(i,x);float bunn=i==${n - 1}?-1e5:b.x;
    if(y>bunn||i==${n - 1}){float d=max(forrige-y,0.),v=d/max(forrige-max(bunn,uBunn),.01);float u=b.y+(uFast>.5?vZ:0.);c=farge(i,u,d,v,vec2(x,y));fr=uFram[i];
      float w=fwidth(y)*1.3,e=min(abs(y-forrige),abs(y-bunn));kant=(1.-smoothstep(w*.4,w*1.4,e))*uM[i].z;c*=1.-.32*(1.-smoothstep(0.,5.,d))*uM[i].w;break;}
    forrige=min(forrige,bunn);}
  c=mix(c,c*.42,kant);
  c*=uFast>.5?.74:1.;
  if(uDemp>0.)c=mix(c,mix(vec3(dot(c,vec3(.3,.6,.1))),c,.35)*.5,uDemp*(1.-fr));
  c*=1.+.28*fr;
  c=mix(c,vec3(1.,.93,.62),gP*(.22+.5*smoothstep(-.1,.9,bP)));c=mix(c,vec3(.45,.86,1.),gS*(.2+.5*smoothstep(-.1,.9,bS)));
  if(uSpenn.z>0.){float g=exp(-pow((vP.x-uSpenn.x)/uSpenn.y,2.));c=mix(c,vec3(1.,.28,.16),g*uSpenn.z*(.55+.15*sin(vP.y*.5)));}
  gl_FragColor=vec4(c,1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;

export class Blokk {
  /** { l, b, dyp, nx, nz, topp, lag, lagene: [{ a, b, monster, tett, kant, skygge }], flate: {…}, hav, is } */
  constructor(o) {
    this.o = o; const { l, b } = o, nx = this.nx = o.nx || 260, nz = this.nz = o.nz || 90; this.G = new THREE.Group(); this.x0 = -l / 2; this.x1 = l / 2; this.tid = { value: 0 };
    // Tettere rutenett foran, der landskapet er nærmest
    this.X = Float32Array.from({ length: nx }, (_, i) => this.x0 + l * i / (nx - 1)); for (const f of o.brudd || []) { const i = Math.round((f - this.x0) / l * (nx - 1)); this.X[i] = f - 1e-3; this.X[i + 1] = f + 1e-3; } this.Z = Float32Array.from({ length: nz }, (_, j) => -b * (1 - (1 - j / (nz - 1)) ** 1) ** 1.25);
    this.h = new Float32Array(nx * nz); this.land(); this.snitt(); if (o.hav) this.vann(); if (o.is) this.isen();
  }
  rutenett(nx, nz, ekstra = {}) { const g = new THREE.BufferGeometry(), p = new Float32Array(nx * nz * 3), n = new Float32Array(nx * nz * 3), I = new Uint32Array((nx - 1) * (nz - 1) * 6); for (let j = 0, k = 0; j < nz; j++) for (let i = 0; i < nx; i++, k++) { p[3 * k] = this.X[i]; p[3 * k + 2] = this.Z[j]; n[3 * k + 1] = 1; } for (let j = 0, k = 0; j < nz - 1; j++) for (let i = 0; i < nx - 1; i++) { const a = j * nx + i, b2 = a + nx; I[k++] = a; I[k++] = a + 1; I[k++] = b2; I[k++] = a + 1; I[k++] = b2 + 1; I[k++] = b2; } g.setAttribute('position', new THREE.BufferAttribute(p, 3).setUsage(THREE.DynamicDrawUsage)); g.setAttribute('normal', new THREE.BufferAttribute(n, 3).setUsage(THREE.DynamicDrawUsage)); for (const [k, v] of Object.entries(ekstra)) g.setAttribute(k, new THREE.BufferAttribute(new Float32Array(nx * nz * v), v).setUsage(THREE.DynamicDrawUsage)); g.setIndex(new THREE.BufferAttribute(I, 1)); g.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 0, -this.o.b / 2), this.o.l); return g; }
  land() {
    const C = h => new THREE.Color(h), f = this.o.flate || {}, U = this.U = { uTid: this.tid, uSjo: { value: -1e4 }, uSno: { value: 1e4 }, uSkog: { value: 1 }, uGress: { value: C(f.gress || '#7f9f55') }, uSkogF: { value: C(f.skog || '#3f6b3c') }, uFjell: { value: C(f.fjell || '#8f877b') }, uFjell2: { value: C(f.fjell2 || '#6d655d') }, uSand: { value: C(f.sand || '#d9c08c') }, uBunnF: { value: C(f.bunn || '#8c8266') }, uGrunt: { value: C('#4fb3bd') }, uDypt: { value: C('#0d3f6b') }, uKlar: { value: f.klar ?? 26 }, uSkala: { value: f.skala ?? 1 }, uGloF: { value: C('#ff6a1f') }, uTeppe: { value: null }, uTeppeA: { value: 0 }, uTeppeMin: { value: new THREE.Vector2(-1e5, 1) }, uRute: { value: new THREE.Vector4(this.x0, -this.o.b, this.o.l, this.o.b) }, uMork: { value: 0 }, uLinje: { value: new THREE.Vector4(60, 0, 1.6, 0) }, uPunkt: { value: new THREE.Vector4(0, 0, 20, 0) }, uPunktF: { value: C('#ffd27a') } }; if (this.o.teppe) this.teppe(this.o.teppe);
    const m = this.landM = new THREE.MeshStandardMaterial({ roughness: .96, metalness: 0 });
    m.onBeforeCompile = s => {
      Object.assign(s.uniforms, U);
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 aux;attribute vec2 mat;varying vec3 vW;varying vec4 vAux;varying vec3 vNo;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvW=vec3(mat.x,position.y,mat.y);vAux=aux;vNo=normal;');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
        varying vec3 vW;varying vec4 vAux;varying vec3 vNo;uniform float uTid,uSjo,uSno,uSkog,uKlar,uSkala;uniform vec3 uGress,uSkogF,uFjell,uFjell2,uSand,uBunnF,uGrunt,uDypt,uGloF;uniform sampler2D uTeppe;uniform float uTeppeA,uMork;uniform vec2 uTeppeMin;uniform vec4 uRute,uLinje,uPunkt;uniform vec3 uPunktF;${STOY}
        float gGlo;`)
        .replace('#include <color_fragment>', `
        vec2 q=vW.xz*uSkala;float n1=ru(q*.05),n2=ru(q*.22+7.),n3=sus(q*1.1);vec3 N=normalize(vNo);float bratt=1.-N.y,y=vW.y;
        float fjell=smoothstep(.16,.42,bratt+.22*(n2-.5))+smoothstep(.25,.9,(y-uSno*.55)/max(uSno*.5,1.))*.8;fjell=clamp(max(fjell,vAux.x),0.,1.);
        vec3 stein=mix(uFjell,uFjell2,smoothstep(.3,.7,n2+.4*(n3-.5)))*(.82+.3*n3);
        vec3 gress=mix(uGress,uGress*vec3(1.14,1.06,.86),n1)*(.88+.22*n3);float tre=smoothstep(.47,.6,n1*.6+n2*.4+.1*(n3-.5))*uSkog*(1.-smoothstep(uSno*.35,uSno*.62,y));gress=mix(gress,uSkogF*(.72+.5*n3),tre);
        vec3 f=mix(gress,stein,fjell);f=mix(f,uSand*(.9+.16*n3),max(vAux.y,(1.-smoothstep(1.,3.6,y-uSjo+2.*(n2-.5)))*step(-9e3,uSjo)));
        float sno=smoothstep(-5.,5.,y-uSno+13.*(n2-.5)-30.*max(0.,bratt-.35));f=mix(f,vec3(.93,.96,1.),max(sno,clamp(vAux.z*1.5-.5*n2,0.,1.))*(1.-.55*smoothstep(.45,.75,bratt)));
        if(uTeppeA>0.){vec4 w=texture2D(uTeppe,vec2((vW.x-uRute.x)/uRute.z,(vW.z-uRute.y)/uRute.w));f=mix(f,w.rgb*(.93+.14*n3),w.a*uTeppeA*smoothstep(uTeppeMin.x,uTeppeMin.x+uTeppeMin.y,y));}
        if(uLinje.y>0.){float w=abs(fract((vW.z+uLinje.w)/uLinje.x-.5)-.5)*uLinje.x,a=fwidth(vW.z)*.9;f=mix(f,vec3(1.),(1.-smoothstep(uLinje.z-a,uLinje.z+a,w))*uLinje.y);}
        f*=1.-uMork;float dy=uSjo-y;if(dy>0.){vec3 b=uBunnF*(.8+.3*n2);float k=exp(-dy/uKlar);f=mix(mix(uDypt,uGrunt,clamp(k*1.25,0.,1.)),b,k*k*.75);}
        gGlo=vAux.w;f=mix(f,vec3(.045,.035,.035)*(.7+.9*n3),clamp(gGlo*3.,0.,.94));
        diffuseColor.rgb=f;`)
        .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        {float e=.35;vec2 q2=vW.xz*uSkala;float a=ru(q2*.55)+.5*sus(q2*1.9),bx=ru((q2+vec2(e,0.))*.55)+.5*sus((q2+vec2(e,0.))*1.9),bz=ru((q2+vec2(0.,e))*.55)+.5*sus((q2+vec2(0.,e))*1.9);float st=(.55+1.2*fjell)*(dy>0.?.25:1.)*(1.-.6*sno);vec3 g=vec3(a-bx,0.,a-bz)*st;normal=normalize(normal+(viewMatrix*vec4(g,0.)).xyz);}`)
        .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        {float s=ru(vW.xz*.3-vec2(uTid*.05,0.));if(uPunkt.w>0.){vec2 e=(vW.xz-uPunkt.xy)/uPunkt.z;totalEmissiveRadiance+=uPunktF*uPunkt.w*exp(-dot(e,e));}totalEmissiveRadiance+=mix(vec3(.55,.03,0.),mix(uGloF,vec3(1.,.62,.18),smoothstep(.45,.8,s)),smoothstep(.3,.75,s+gGlo*.35-.15))*smoothstep(.15,.9,gGlo)*(1.4+1.2*s);}`);
    };
    const g = this.landG = this.rutenett(this.nx, this.nz, { aux: 4, mat: 2 }); { const q = g.attributes.mat.array; for (let j = 0, k = 0; j < this.nz; j++) for (let i = 0; i < this.nx; i++, k++) { q[2 * k] = this.X[i]; q[2 * k + 1] = this.Z[j]; } } this.landMesh = new THREE.Mesh(g, m); this.landMesh.castShadow = this.landMesh.receiveShadow = true; this.landMesh.frustumCulled = false; this.G.add(this.landMesh);
  }
  /** Et tegnet kart oppå landskapet: veier, åkrer eller et satellittbilde. Venstre kant er x0, øvre kant er bakerst. */
  teppe(bilde, styrke = 1) { const T = bilde.isTexture ? bilde : new THREE.CanvasTexture(bilde); T.colorSpace = THREE.SRGBColorSpace; T.anisotropy = 8; T.generateMipmaps = true; T.minFilter = THREE.LinearMipmapLinearFilter; T.flipY = false; T.needsUpdate = true; this.U.uTeppe.value = T; this.U.uTeppeA.value = styrke; }
  snitt() {
    const L = this.o.lagene, n = this.n = L.length + 1, N = this.N = this.o.ns || 512, C = h => new THREE.Color(h); this.data = new Float32Array(N * n * 4); const T = this.T = new THREE.DataTexture(this.data, N, n, THREE.RGBAFormat, THREE.FloatType); T.needsUpdate = true;
    const u = this.Us = { uLag: { value: T }, uN: { value: N }, uX0: { value: this.x0 }, uX1: { value: this.x1 }, uTid: this.tid, uBunn: { value: -this.o.dyp }, uDemp: { value: 0 }, uA: { value: [C('#000'), ...L.map(l => C(l.a))] }, uB: { value: [C('#000'), ...L.map(l => C(l.b || l.a))] }, uM: { value: [new THREE.Vector4(), ...L.map(l => new THREE.Vector4(MONSTER[l.monster || 'jevn'], l.tett ?? 1, l.kant ?? 1, l.skygge ?? .5))] }, uFram: { value: new Float32Array(n) }, uQ: { value: new THREE.Vector4(0, 0, -1, -1) }, uQa: { value: new THREE.Vector4(0, 0, 20, 0) }, uSpenn: { value: new THREE.Vector3(0, 30, 0) } };
    const lag = (fast, sk) => new THREE.ShaderMaterial({ uniforms: { ...u, uFast: { value: fast }, uSkygge: { value: sk } }, vertexShader: SNITT_V, fragmentShader: SNITT_F(n), side: THREE.DoubleSide });
    const stripe = k => { const g = new THREE.BufferGeometry(), p = new Float32Array(k * 2 * 3), I = []; for (let i = 0; i < k - 1; i++) I.push(2 * i, 2 * i + 1, 2 * i + 2, 2 * i + 2, 2 * i + 1, 2 * i + 3); g.setAttribute('position', new THREE.BufferAttribute(p, 3).setUsage(THREE.DynamicDrawUsage)); g.setIndex(I); const m = new THREE.Mesh(g); m.frustumCulled = false; return m; };
    this.foran = stripe(this.nx); this.foran.material = lag(0, 0); this.hoyre = stripe(this.nz); this.hoyre.material = lag(1, 1); this.venstre = stripe(this.nz); this.venstre.material = lag(1, -1); this.bak = stripe(this.nx); this.bak.material = lag(0, 0); this.G.add(this.foran, this.hoyre, this.venstre, this.bak); this.ut = L.map(() => [0, 0]); this.ut.unshift([0, 0]);
  }
  vann() {
    const C = h => new THREE.Color(h), h = this.o.hav, U = this.Uv = { uTid: this.tid, uFarge: { value: C(h.farge || '#1b6a94') }, uLys: { value: new THREE.Vector3(.4, .7, .5) }, uHimmel: { value: C('#cfe6f2') }, uSkum: { value: 1 }, uTett: { value: h.tett ?? .5 }, uSmaa: { value: h.smaa ?? 1 } };
    const m = new THREE.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, vertexShader: `attribute float dyb;varying vec3 vW,vN;varying float vD;void main(){vW=position;vN=normal;vD=dyb;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`, fragmentShader: `
      precision highp float;varying vec3 vW,vN;varying float vD;uniform float uTid,uSkum,uTett,uSmaa;uniform vec3 uFarge,uLys,uHimmel;${STOY}
      float bolge(vec2 q,float pi){float t=uTid;return sus(q*.045+vec2(t*.2,t*.1))*(1.-smoothstep(4.,12.,pi))+.5*sus(q*.12-vec2(t*.26,-t*.18))*(1.-smoothstep(1.6,4.5,pi))+.2*sus(q*.33+t*.45)*(1.-smoothstep(.5,1.6,pi));}
      #include <common>
      void main(){if(vD<=.02)discard;vec2 p=vW.xz;float t=uTid,pi=length(fwidth(p));vec2 g=vec2(0);float e=1.4;
        float b=bolge(p,pi);g=vec2(b-bolge(p+vec2(e,0.),pi),b-bolge(p+vec2(0.,e),pi))*uSmaa*1.5;
        vec3 N=normalize(vN+vec3(g.x,0.,g.y)),V=normalize(cameraPosition-vW),L=normalize(uLys);float F=.02+.6*pow(1.-max(dot(N,V),0.),4.);
        float sp=pow(max(dot(reflect(-L,N),V),0.),70.)*.55;vec3 c=mix(uFarge*(.5+.75*max(dot(N,L),0.)),uHimmel,F)+vec3(1.,.95,.85)*sp;
        float sk=(1.-smoothstep(0.,1.5,vD+.9*(b-.6)))*uSkum*smoothstep(.02,.3,vD);c=mix(c,vec3(.95,.98,1.),sk*.8);
        gl_FragColor=vec4(c,clamp(mix(uTett*(1.-exp(-vD*.16)),1.,F)+sp+sk*.8,0.,1.));
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }` });
    this.havG = this.rutenett(this.nx, this.nz, { dyb: 1 }); this.havMesh = new THREE.Mesh(this.havG, m); this.havMesh.frustumCulled = false; this.havMesh.renderOrder = 3; this.G.add(this.havMesh);
    // Vannet i snittet
    const s = k => { const g = new THREE.BufferGeometry(), I = []; for (let i = 0; i < k - 1; i++) I.push(2 * i, 2 * i + 1, 2 * i + 2, 2 * i + 2, 2 * i + 1, 2 * i + 3); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(k * 6), 3).setUsage(THREE.DynamicDrawUsage)); g.setAttribute('hoy', new THREE.BufferAttribute(new Float32Array(k * 2), 1).setUsage(THREE.DynamicDrawUsage)); g.setIndex(I); const M = new THREE.Mesh(g, this.vM ??= new THREE.ShaderMaterial({ uniforms: { uA: { value: C('#5cb6cf') }, uB: { value: C('#0f4674') }, uDyp: { value: h.dyp || 60 }, uTett: { value: h.snitt ?? .8 } }, transparent: true, side: THREE.DoubleSide, vertexShader: 'attribute float hoy;varying float vD;void main(){vD=hoy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `precision highp float;varying float vD;uniform vec3 uA,uB;uniform float uDyp,uTett;
      #include <common>
      void main(){float w=fwidth(vD);vec3 c=mix(uA,uB,clamp(vD/uDyp,0.,1.));c=mix(c,vec3(.85,.96,1.),1.-smoothstep(w,w*2.4,vD));gl_FragColor=vec4(c,uTett);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      }` })); M.frustumCulled = false; M.renderOrder = 2; return M; };
    this.havF = s(this.nx); this.havH = s(this.nz); this.havV = s(this.nz); this.havB = s(this.nx); this.havB.renderOrder = 1; this.G.add(this.havF, this.havH, this.havV, this.havB);
  }
  isen() {
    const m = new THREE.MeshStandardMaterial({ roughness: .55, color: '#eef6fb', emissive: '#a9c8de', emissiveIntensity: .13 }); m.onBeforeCompile = s => { s.uniforms.uTid = this.tid; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float tykk;varying vec3 vW;varying float vT;varying vec3 vNo;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvW=position;vT=tykk;vNo=normal;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vW;varying float vT;varying vec3 vNo;${STOY}`).replace('#include <color_fragment>', `if(vT<.25)discard;{vec2 q=vW.xz;float n=ru(q*.07),k=ru(q*vec2(.5,.16)+5.),st=ru(q*vec2(.016,.05)+3.);float br=1.-normalize(vNo).y;diffuseColor.rgb=mix(vec3(.93,.97,1.),vec3(.50,.73,.90),clamp(smoothstep(.03,.4,br)*.85+smoothstep(.56,.72,k)*.4*smoothstep(.008,.12,br)+.3*(1.-smoothstep(0.,5.,vT))+.34*smoothstep(.42,.68,st),0.,1.))*(.95+.1*n);}`).replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        {vec2 q2=vW.xz*vec2(.5,.9);float e=.4,a=ru(q2*.3),bx=ru((q2+vec2(e,0.))*.3),bz=ru((q2+vec2(0.,e))*.3);normal=normalize(normal+(viewMatrix*vec4(vec3(a-bx,0.,a-bz)*1.5,0.)).xyz);}`); };
    this.isG = this.rutenett(this.nx, this.nz, { tykk: 1 }); this.isMesh = new THREE.Mesh(this.isG, m); this.isMesh.frustumCulled = false; this.isMesh.receiveShadow = true; this.G.add(this.isMesh);
    if (!this.o.is.snitt) return; // Isen i snittet: blåere nedover, med tynne årslag og grus nederst
    const fm = new THREE.ShaderMaterial({ side: THREE.DoubleSide, vertexShader: 'attribute vec2 is;varying vec2 vI;varying vec3 vP;void main(){vI=is;vP=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `precision highp float;varying vec2 vI;varying vec3 vP;${STOY}
      #include <common>
      void main(){if(vI.x+vI.y<.3)discard;float s=vP.x+vP.z,n=sus(vec2(s*.03,vP.y*.06)),v=vI.x/max(vI.x+vI.y,.1);vec3 c=mix(vec3(.93,.97,1.),vec3(.36,.62,.80),clamp(v*.8+.2*n,0.,1.));float w=v*26.+2.*n,a=abs(fract(w)-.5);c*=1.-.1*smoothstep(.34,.5,a);c=mix(c,vec3(.34,.33,.33),(1.-smoothstep(.0,.07,1.-v))*.75*step(.35,sus(vec2(s*.8,vP.y*.8))+.1));float f=fwidth(vI.x);c=mix(c,vec3(1.),1.-smoothstep(f,f*2.5,vI.x));gl_FragColor=vec4(c,1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      }` }), st = k => { const g = new THREE.BufferGeometry(), I = []; for (let i = 0; i < k - 1; i++) I.push(2 * i, 2 * i + 1, 2 * i + 2, 2 * i + 2, 2 * i + 1, 2 * i + 3); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(k * 6), 3).setUsage(THREE.DynamicDrawUsage)); g.setAttribute('is', new THREE.BufferAttribute(new Float32Array(k * 4), 2).setUsage(THREE.DynamicDrawUsage)); g.setIndex(I); const M = new THREE.Mesh(g, fm); M.frustumCulled = false; this.isMesh.add(M); return M; };
    this.isF = st(this.nx); this.isH = st(this.nz); this.isV = st(this.nz);
  }
  normaler(g, nx, nz) { const p = g.attributes.position.array, n = g.attributes.normal.array, X = this.X, Z = this.Z; for (let j = 0, k = 0; j < nz; j++) { const a = Math.max(0, j - 1), b = Math.min(nz - 1, j + 1), dz = Z[b] - Z[a]; for (let i = 0; i < nx; i++, k++) { const c = Math.max(0, i - 1), d = Math.min(nx - 1, i + 1), gx = (p[3 * (j * nx + d) + 1] - p[3 * (j * nx + c) + 1]) / Math.max(.01, X[d] - X[c]), gz = (p[3 * (b * nx + i) + 1] - p[3 * (a * nx + i) + 1]) / dz, l = 1 / Math.hypot(gx, 1, gz); n[3 * k] = -gx * l; n[3 * k + 1] = l; n[3 * k + 2] = -gz * l; } } g.attributes.position.needsUpdate = g.attributes.normal.needsUpdate = true; }
  /** Regner ut alt på nytt for tilstanden s. */
  oppdater(s, t, lever = this.o.lever?.(s)) {
    this.tid.value = t; const tidN = lever ? t : 0, sett = this.sett ??= []; let i = 0, ny = sett.n !== tidN; sett.n = tidN; for (const k in s) { const v = s[k]; if (sett[i] !== v) { sett[i] = v; ny = true; } i++; } if (!ny && !this.tving) return false; this.tving = false;
    const { o, nx, nz, X, Z, h } = this, P = this.landG.attributes.position.array, A = this.landG.attributes.aux.array, aux = o.aux, v = [0, 0, 0, 0]; o.foer?.(s, t);
    for (let j = 0, k = 0; j < nz; j++) for (let i = 0; i < nx; i++, k++) { const y = o.topp(X[i], Z[j], s, t); h[k] = y; P[3 * k + 1] = y; if (aux) { v[0] = v[1] = v[2] = v[3] = 0; aux(X[i], Z[j], y, s, t, v); A[4 * k] = v[0]; A[4 * k + 1] = v[1]; A[4 * k + 2] = v[2]; A[4 * k + 3] = v[3]; } }
    const D = this.dz ??= new Float32Array(nx * nz), skyv = o.skyv; if (skyv) { const iz = skyv.length > 3; for (let j = 0, k = 0; j < nz; j++) for (let i = 0; i < nx; i++, k++) D[k] = iz || !j ? skyv(X[i], s, t, Z[j]) : D[i]; for (const g of [this.landG, this.havG, this.isG]) if (g) { const a = g.attributes.position.array; for (let j = 0, k = 0; j < nz; j++) for (let i = 0; i < nx; i++, k++) a[3 * k + 2] = Z[j] + D[k]; } }
    this.normaler(this.landG, nx, nz); if (aux) this.landG.attributes.aux.needsUpdate = true;
    const { N, n, data, ut, x0, x1 } = this; for (let i = 0; i < N; i++) { const x = x0 + (x1 - x0) * i / (N - 1); ut[0][0] = o.topp(x, 0, s, t); ut[0][1] = x; o.lag(x, s, t, ut); for (let k = 0; k < n; k++) { const q = 4 * (k * N + i); data[q] = ut[k][0]; data[q + 1] = ut[k][1]; } } this.T.needsUpdate = true;
    for (const [m, j] of [[this.foran, 0], [this.bak, nz - 1]]) { const F = m.geometry.attributes.position, f = F.array; for (let i = 0; i < nx; i++) { f[6 * i] = f[6 * i + 3] = X[i]; f[6 * i + 1] = h[j * nx + i]; f[6 * i + 4] = -o.dyp; f[6 * i + 2] = f[6 * i + 5] = Z[j] + D[j * nx + i]; } F.needsUpdate = true; }
    for (const [m, i] of [[this.hoyre, nx - 1], [this.venstre, 0]]) { const a = m.geometry.attributes.position, p = a.array; for (let j = 0; j < nz; j++) { p[6 * j] = p[6 * j + 3] = X[i]; p[6 * j + 1] = h[j * nx + i]; p[6 * j + 4] = -o.dyp; p[6 * j + 2] = p[6 * j + 5] = Z[j] + D[j * nx + i]; } a.needsUpdate = true; }
    if (o.hav) { const g = this.havG, p = g.attributes.position.array, d = g.attributes.dyb.array, B = new Float32Array(nx * nz); for (let j = 0, k = 0; j < nz; j++) for (let i = 0; i < nx; i++, k++) { const y = o.hav.topp(X[i], Z[j], s, t); B[k] = y; p[3 * k + 1] = y; d[k] = y - h[k]; } this.normaler(g, nx, nz); g.attributes.dyb.needsUpdate = true;
      const fyll = (M, k, i, x, z) => { const a = M.geometry.attributes.position.array, q = M.geometry.attributes.hoy.array, y = B[k], b = Math.min(h[k], y); a[6 * i] = a[6 * i + 3] = x; a[6 * i + 1] = y; a[6 * i + 4] = b; a[6 * i + 2] = a[6 * i + 5] = z; q[2 * i] = 0; q[2 * i + 1] = y - b; }; for (let i = 0; i < nx; i++) { fyll(this.havF, i, i, X[i], .05); fyll(this.havB, (nz - 1) * nx + i, i, X[i], Z[nz - 1]); } for (let j = 0; j < nz; j++) { fyll(this.havH, j * nx + nx - 1, j, x1 + .05, Z[j]); fyll(this.havV, j * nx, j, x0 - .05, Z[j]); } for (const M of [this.havF, this.havH, this.havV, this.havB]) M.geometry.attributes.position.needsUpdate = M.geometry.attributes.hoy.needsUpdate = true; }
    if (o.is) { const g = this.isG, p = g.attributes.position.array, d = g.attributes.tykk.array; let noe = false; for (let j = 0, k = 0; j < nz; j++) for (let i = 0; i < nx; i++, k++) { const y = o.is.tykk(X[i], Z[j], s, t, h[k]); d[k] = y; noe ||= y > .2; p[3 * k + 1] = h[k] + Math.max(0, y) - .15; } this.isMesh.visible = noe; if (noe) { this.normaler(g, nx, nz); g.attributes.tykk.needsUpdate = true; if (this.isF) { const fyll = (M, k, i, x, z) => { const a = M.geometry.attributes.position.array, q = M.geometry.attributes.is.array, T = Math.max(0, d[k]); a[6 * i] = a[6 * i + 3] = x; a[6 * i + 1] = h[k] + T; a[6 * i + 4] = h[k]; a[6 * i + 2] = a[6 * i + 5] = z; q[4 * i] = 0; q[4 * i + 1] = T; q[4 * i + 2] = T; q[4 * i + 3] = 0; }; for (let i = 0; i < nx; i++) fyll(this.isF, i, i, X[i], .08); for (let j = 0; j < nz; j++) { fyll(this.isH, j * nx + nx - 1, j, x1 + .08, Z[j]); fyll(this.isV, j * nx, j, x0 - .08, Z[j]); } for (const M of [this.isF, this.isH, this.isV]) M.geometry.attributes.position.needsUpdate = M.geometry.attributes.is.needsUpdate = true; } } }
    return true;
  }
  /** Høyden på bakken akkurat nå. */
  hoyde(x, z) { const { nx, nz, X, Z, h } = this, a = klem((x - X[0]) / (X[1] - X[0]), 0, nx - 1.001), i = a | 0, u = a - i; let j = 0; while (j < nz - 2 && Z[j + 1] > z) j++; const v = klem((z - Z[j]) / (Z[j + 1] - Z[j])), k = j * nx + i; return (h[k] * (1 - u) + h[k + 1] * u) * (1 - v) + (h[k + nx] * (1 - u) + h[k + nx + 1] * u) * v; }
  fram(...i) { this.Us.uFram.value.fill(0); i.forEach(k => { this.Us.uFram.value[k + 1] = 1; }); }
}
