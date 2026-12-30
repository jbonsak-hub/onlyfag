/* Jorda, månen og sola sett fra rommet. Alt ligger i samme scene: sola i origo, jorda i banen og månen rundt jorda. */
import * as THREE from '/assets/geography/romlab-vendor/three-0.165.0.module.min.js';
import { RAD, klem, mod, mykt } from './astro.js?v=1';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), demp = (a, b, f, dt) => a + (b - a) * (1 - Math.exp(-f * dt)), Y = V(0, 1, 0);
export const BR = 6.1, SR = 1.12;                                               // banen og sola i forhold til jorda, som har radius 1
const STOEY = `float hash(vec3 p){p=fract(p*.3183099+vec3(.1,.17,.13));p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float stoey(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(hash(i),hash(i+vec3(1,0,0)),f.x),mix(hash(i+vec3(0,1,0)),hash(i+vec3(1,1,0)),f.x),f.y),mix(mix(hash(i+vec3(0,0,1)),hash(i+vec3(1,0,1)),f.x),mix(hash(i+vec3(0,1,1)),hash(i+vec3(1,1,1)),f.x),f.y),f.z);}`;
const enkel = 'varying vec3 p;varying vec3 w;varying vec2 t;void main(){p=position;t=uv;vec4 q=modelMatrix*vec4(position,1.);w=q.xyz;gl_Position=projectionMatrix*viewMatrix*q;}';

/* Retningen på himmelkula for rektasensjon og deklinasjon når jordaksen heller mot lengde 90°. */
export function ekvator(hel) { const c = Math.cos(hel * RAD), s = Math.sin(hel * RAD), P = V(0, c, -s), X = V(1, 0, 0), E = V(0, -s, -c); return { P, dir: (ra, de) => X.clone().multiplyScalar(Math.cos(de * RAD) * Math.cos(ra * RAD)).addScaledVector(E, Math.cos(de * RAD) * Math.sin(ra * RAD)).addScaledVector(P, Math.sin(de * RAD)) }; }
export const lengdeRet = (L, B = 0) => V(Math.cos(B * RAD) * Math.cos(L * RAD), Math.sin(B * RAD), -Math.cos(B * RAD) * Math.sin(L * RAD));

export class Rom {
  constructor(rolig) { this.rolig = rolig; this.S = new THREE.Scene(); this.kam = new THREE.PerspectiveCamera(28, 1, .05, 400); this.dra = { az: 0, el: 0 }; this.syn = null; this.tid = 0; this.v = {}; this.bygg(); }
  async last(aniso, stor) {
    const L = new THREE.TextureLoader(), M = '/assets/geography/milankovitch/', hent = async (n, data) => { const t = await L.loadAsync(n); t.colorSpace = THREE.NoColorSpace; t.wrapS = THREE.RepeatWrapping; t.anisotropy = aniso; if (data) { t.generateMipmaps = false; t.minFilter = THREE.LinearFilter; } return t; };
    const [land, is, sno, natt, maane] = await Promise.all([hent(M + (stor ? 'land.webp' : 'land-liten.webp')), hent(M + 'is.webp', 1), hent(M + 'sno.webp', 1), hent('/assets/geography/himmelen/natt.webp'), hent('/assets/geography/romlab-vendor/moon.webp')]);
    Object.assign(this.jU, { tLand: { value: land }, tIs: { value: is }, tSno: { value: sno }, tNatt: { value: natt } }); this.jordM.uniforms = this.jU; this.jordM.needsUpdate = true; this.mU.tM.value = maane; this.klar = true;
  }
  bygg() {
    const S = this.S;
    // Jorda
    const u = this.jU = { tLand: { value: null }, tIs: { value: null }, tSno: { value: null }, tNatt: { value: null }, uLys: { value: V(1, 0, 0) }, uOye: { value: V() }, uVend: { value: new THREE.Matrix3() }, uSentrum: { value: V() }, uDag: { value: 170 }, uM: { value: V(99, 0, 0) }, uSk: { value: 0 }, uMr: { value: .3 }, uBy: { value: 1 } };
    this.jordM = new THREE.ShaderMaterial({ uniforms: u, vertexShader: enkel, fragmentShader: `precision highp float;varying vec3 p;varying vec3 w;varying vec2 t;uniform sampler2D tLand,tIs,tSno,tNatt;uniform vec3 uLys,uOye,uM,uSentrum;uniform mat3 uVend;uniform float uDag,uSk,uMr,uBy;${STOEY}
      void main(){vec3 n=normalize(p);float u1=atan(-n.z,n.x)/6.2831853+.5,u2=fract(u1+.5)-.5;vec2 q=vec2(fwidth(u1)<=fwidth(u2)+1e-5?u1:u2,asin(clamp(n.y,-1.,1.))/3.14159265+.5);
      vec3 land=texture2D(tLand,q).rgb,isd=texture2D(tIs,q).rgb,sn=texture2D(tSno,q).rgb;float fin=stoey(n*70.)*.6+stoey(n*160.)*.4-.5,grov=stoey(n*24.)-.5;vec3 c=land*1.12;
      float d=n.y>0.?uDag:mod(uDag+182.6,365.25),R=sn.r*255.,G=sn.g*255.,L=sn.b,uj=(fin*26.+grov*16.)*mix(.3,1.,L),m=mix(3.5,9.,L);
      float s=max(smoothstep(-m,m,R+uj-d),smoothstep(-m,m,d-(365.25-G-uj)))*smoothstep(6.,34.,R+G);c=mix(c,mix(vec3(.72,.82,.90),vec3(.92,.95,1.),L)+fin*.05,s*.88);
      float T=isd.g*1.159;c=mix(c,vec3(.90,.935,.98)+fin*.04,smoothstep(.016,.008,T)*step(.001,isd.b));
      vec3 N=normalize(uVend*n),V=normalize(uOye-w);float l=dot(N,uLys),dag=smoothstep(-.06,.12,l);
      float hav=smoothstep(.02,.10,land.b-land.r)*(1.-s)*step(T+.0001,99.);vec3 H=normalize(uLys+V);
      vec3 ut=c*(vec3(.030,.045,.085)+dag*(.20+1.10*max(l,0.))*vec3(1.05,1.,.92));ut+=vec3(1.,.9,.7)*pow(max(dot(N,H),0.),60.)*.28*hav*dag;
      ut+=vec3(1.,.42,.12)*exp(-pow((l-.015)/.055,2.))*.10;
      if(uSk>.001){vec3 a=w-uSentrum-uM;float f=dot(a,-uLys);float r=length(a+uLys*f);float sk=smoothstep(uMr*1.75,uMr*.20,r)*step(0.,f);ut*=1.-sk*uSk*.93;}
      ut+=vec3(1.,.76,.38)*texture2D(tNatt,q).r*(1.-smoothstep(-.12,.02,l))*uBy*1.05;
      float k=pow(1.-max(dot(N,V),0.),3.);ut+=vec3(.25,.50,.95)*k*.75*smoothstep(-.25,.35,l);gl_FragColor=vec4(pow(max(ut,0.),vec3(.95)),1.);}` });
    this.jord = new THREE.Group(); this.kule = new THREE.Mesh(new THREE.SphereGeometry(1, 160, 100), this.jordM); this.luft = new THREE.Mesh(new THREE.SphereGeometry(1.12, 80, 50), new THREE.ShaderMaterial({ uniforms: { uLys: u.uLys, uOye: u.uOye }, side: THREE.BackSide, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      vertexShader: 'varying vec3 n;varying vec3 w;void main(){vec4 q=modelMatrix*vec4(position,1.);w=q.xyz;n=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*q;}', fragmentShader: `precision highp float;varying vec3 n;varying vec3 w;uniform vec3 uLys,uOye;void main(){vec3 V=normalize(uOye-w);float k=clamp(1.-abs(dot(normalize(n),V))/.48,0.,1.);k=pow(1.-k,2.6);gl_FragColor=vec4(vec3(.26,.54,1.)*k*smoothstep(-.35,.5,dot(normalize(n),uLys))*.8,1.);}` }));
    this.jord.add(this.kule, this.luft); S.add(this.jord);
    // Aksen
    const aM = this.akseM = new THREE.MeshBasicMaterial({ color: 0xbff0d4 }); this.akse = new THREE.Group(); const st = new THREE.Mesh(new THREE.CylinderGeometry(.014, .014, 2.9, 8), aM), pil = new THREE.Mesh(new THREE.ConeGeometry(.05, .15, 12), aM); pil.position.y = 1.5; this.akse.add(st, pil); S.add(this.akse);
    // Kuppelen der personen står, i riktig stilling på kloden
    const K = this.kuppel = new THREE.Group(); this.skiveM = new THREE.MeshBasicMaterial({ color: 0x7fa850 }); const sk = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, .09, 40), this.skiveM); sk.position.y = -.02;
    this.kupM = new THREE.ShaderMaterial({ uniforms: { uF: { value: V(.4, .7, 1) }, uOye: u.uOye }, transparent: true, depthWrite: false, side: THREE.DoubleSide, vertexShader: 'varying vec3 n;varying vec3 w;void main(){vec4 q=modelMatrix*vec4(position,1.);w=q.xyz;n=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*q;}', fragmentShader: 'precision highp float;varying vec3 n;varying vec3 w;uniform vec3 uF,uOye;void main(){float k=pow(1.-abs(dot(normalize(n),normalize(uOye-w))),2.2);gl_FragColor=vec4(mix(uF,vec3(1.),k*.7),.24+k*.70);}' });
    const kup = new THREE.Mesh(new THREE.SphereGeometry(1, 36, 18, 0, Math.PI * 2, 0, Math.PI / 2), this.kupM); kup.renderOrder = 3; const kant = new THREE.Mesh(new THREE.TorusGeometry(1, .045, 8, 48), new THREE.MeshBasicMaterial({ color: 0xffffff })); kant.rotation.x = Math.PI / 2;
    this.figM = new THREE.MeshBasicMaterial({ color: 0xff5c33 }); const fig = new THREE.Mesh(new THREE.CapsuleGeometry(.11, .3, 4, 10), this.figM); fig.position.y = .28; const hode = new THREE.Mesh(new THREE.SphereGeometry(.12, 12, 8), new THREE.MeshBasicMaterial({ color: 0xf3c9a6 })); hode.position.y = .66; K.add(sk, kup, kant, fig, hode); S.add(K);
    // Breddesirkelen personen følger gjennom døgnet
    const ring = (n, farge, op, stiplet) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3)); const m = new (stiplet ? THREE.LineSegments : THREE.LineLoop)(g, new THREE.LineBasicMaterial({ color: farge, transparent: true, opacity: op })); m.frustumCulled = false; S.add(m); return m; };
    this.brs = ring(180, 0xffffff, .55, 1);
    // Sola
    this.solU = { uTid: { value: 0 }, uOye: { value: V() }, uA: { value: 1 } };
    this.sol = new THREE.Mesh(new THREE.SphereGeometry(SR, 64, 40), new THREE.ShaderMaterial({ uniforms: this.solU, vertexShader: enkel, fragmentShader: `precision highp float;varying vec3 p;varying vec3 w;varying vec2 t;uniform float uTid;uniform vec3 uOye;${STOEY}
      void main(){vec3 d=normalize(p);float s=uTid*.12,n=stoey(d*7.+s)*.5+stoey(d*16.-s*1.7)*.3+stoey(d*34.+s*2.)*.2,m=max(dot(d,normalize(uOye-w)),0.);vec3 c=mix(vec3(1.,.50,.10),vec3(1.,.90,.55),smoothstep(.05,.9,m*.75+n*.4));c+=pow(m,2.)*.16+pow(1.-m,3.)*vec3(.5,.18,.02);gl_FragColor=vec4(c*(.86+n*.28),1.);}` })); S.add(this.sol);
    this.glo = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.ShaderMaterial({ uniforms: this.solU, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, vertexShader: 'varying vec2 q;void main(){q=position.xy*2.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `precision highp float;varying vec2 q;uniform float uTid,uA;${STOEY}void main(){float r=length(q);if(r>1.)discard;float a=atan(q.y,q.x),s=stoey(vec3(cos(a)*3.5,sin(a)*3.5,uTid*.1));float g=.62*exp(-r*7.5)+.20*exp(-r*3.)*(.65+.7*s);g*=smoothstep(1.,.5,r);gl_FragColor=vec4(vec3(1.,.66,.26)*g*uA,1.);}` })); this.glo.scale.setScalar(SR * 11); S.add(this.glo);
    // Jordbanen og de fire årstidspunktene
    const bG = new THREE.TorusGeometry(BR, .035, 8, 260); this.bane = new THREE.Mesh(bG, new THREE.MeshBasicMaterial({ color: 0x5f8fb0, transparent: true, opacity: .8 })); this.bane.rotation.x = Math.PI / 2; S.add(this.bane);
    this.spokM = new THREE.ShaderMaterial({ uniforms: { uA: { value: 1 } }, transparent: true, vertexShader: enkel, fragmentShader: 'precision highp float;varying vec3 p;varying vec3 w;varying vec2 t;uniform float uA;void main(){float l=dot(normalize(p),normalize(-w));gl_FragColor=vec4(mix(vec3(.07,.12,.20),vec3(.30,.50,.66),smoothstep(-.05,.25,l)),.75*uA);}' });
    this.spok = [0, 90, 180, 270].map(L => { const g = new THREE.Group(), k = new THREE.Mesh(new THREE.SphereGeometry(.72, 40, 26), this.spokM), a = new THREE.Mesh(new THREE.CylinderGeometry(.022, .022, 2.2, 6), new THREE.MeshBasicMaterial({ color: 0x86b79f, transparent: true })); k.position.copy(g.position); g.add(k, a); g.position.copy(lengdeRet(L).multiplyScalar(-BR)); g.akse = a; g.L = L; S.add(g); return g; });
    // Månen, månebanen og siktlinja
    this.mU = { tM: { value: null }, uLys: u.uLys, uOye: u.uOye, uRod: { value: 0 }, uMot: { value: V(1, 0, 0) }, uSentrum: u.uSentrum, uRing: { value: 0 }, uSk: { value: 0 } };
    this.maane = new THREE.Mesh(new THREE.SphereGeometry(1, 64, 40), new THREE.ShaderMaterial({ uniforms: this.mU, vertexShader: 'varying vec3 n;varying vec3 w;varying vec2 t;void main(){t=uv;vec4 q=modelMatrix*vec4(position,1.);w=q.xyz;n=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*q;}',
      fragmentShader: `precision highp float;varying vec3 n;varying vec3 w;varying vec2 t;uniform sampler2D tM;uniform vec3 uLys,uMot,uSentrum;uniform float uRing,uSk;void main(){vec3 N=normalize(n);float l=dot(N,uLys);float m=pow(dot(texture2D(tM,t).rgb,vec3(.33)),.85)*1.2;
      vec3 a=w-uSentrum;float f=dot(a,-uLys),r=length(a+uLys*f),sk=smoothstep(.86,.70,r)*step(0.,f)*uSk;
      vec3 c=vec3(1.,.985,.95)*m*(.07+1.0*smoothstep(-.03,.30,l)*(1.-sk))+vec3(.72,.20,.07)*m*sk*smoothstep(-.03,.3,l);
      float k=dot(N,uMot),b=fwidth(k);c=mix(c,vec3(.42,.92,1.),(1.-smoothstep(b*1.2,b*2.6,abs(k)))*uRing);gl_FragColor=vec4(c,1.);}` })); S.add(this.maane);
    this.mbane = ring(256, 0xa9c0d2, .75); this.mplan = new THREE.Mesh(new THREE.RingGeometry(.0001, 1, 128), new THREE.MeshBasicMaterial({ color: 0x6f93ad, transparent: true, opacity: .07, side: THREE.DoubleSide, depthWrite: false })); S.add(this.mplan);
    const kg = this.siktG = new THREE.BufferGeometry(); kg.setAttribute('position', new THREE.BufferAttribute(new Float32Array(9), 3)); this.sikt = new THREE.Mesh(kg, new THREE.MeshBasicMaterial({ color: 0x6fe6ff, transparent: true, opacity: .20, side: THREE.DoubleSide, depthWrite: false })); this.sikt.frustumCulled = false; S.add(this.sikt);
    // Lysflaten med skyggene fra jorda og månen
    this.arkU = { uLys: u.uLys, uSentrum: u.uSentrum, uM: u.uM, uMr: u.uMr, uA: { value: 0 }, uB: { value: 12 }, uH: { value: 3 }, uT: { value: 0 } };
    this.ark = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ uniforms: this.arkU, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, vertexShader: 'varying vec3 w;varying vec2 q;void main(){q=position.xy;vec4 v=modelMatrix*vec4(position,1.);w=v.xyz;gl_Position=projectionMatrix*viewMatrix*v;}',
      fragmentShader: `precision highp float;varying vec3 w;varying vec2 q;uniform vec3 uLys,uSentrum,uM;uniform float uMr,uA,uB,uH,uT;
      void main(){vec3 a=w-uSentrum;float f=dot(a,-uLys),r=length(a+uLys*f);float sk=smoothstep(1.0-.050*f+.02,1.0-.050*f-.03,r)*step(0.,f);float hs=smoothstep(1.0+.05*f,1.0-.050*f,r)*step(0.,f);
      vec3 b=a-uM;float g=dot(b,-uLys),s=length(b+uLys*g),D=length(uM);float ru=uMr*(1.-g/(D*1.02));float mk=smoothstep(ru+.02,ru-.02,s)*step(0.,g)*step(0.,ru);float mh=smoothstep(uMr*(1.+g/D),uMr*(1.-g/D),s)*step(0.,g);
      float l=(1.-max(sk,hs*.55))*(1.-max(mk,mh*.5));float yy=q.y*uH,bb=fwidth(yy),k=abs(fract(yy/.34)-.5)*.34,linje=1.-smoothstep(bb*.45,bb*1.35,k);
      float gang=.55+.45*sin((q.x*uB-uT*.55)*2.4+floor(yy/.34)*1.7);l*=(.12+linje*(.5+.8*gang))*smoothstep(1.,.82,abs(q.y))*smoothstep(1.,.86,abs(q.x));gl_FragColor=vec4(vec3(1.,.78,.40)*l*uA,1.);}` })); this.ark.renderOrder = -1; S.add(this.ark);
  }

  /* visning: 'klode', 'bane', 'maane', 'sol', 'maaneskygge' eller 'plan'. */
  tegn(dt, s, q, b) {
    this.tid += this.rolig ? 0 : dt; const D = s.rom, vis = D.vis, U = this.jU, f = this.rolig ? 60 : 3, v = this.v, til = (k, m, fa = f) => (v[k] = v[k] === undefined ? m : demp(v[k], m, fa, dt));
    const L = q.lengde, sol = lengdeRet(L), jord = sol.clone().multiplyScalar(-BR), hel = s.helning, E = ekvator(hel), P = E.P;
    const banevis = vis === 'bane', maanevis = vis === 'maane', form = vis === 'sol' || vis === 'maaneskygge' || vis === 'plan';
    // Kloden dreier slik at stedet har riktig soltid
    const th = q.ra + q.H, U0 = E.dir(th, s.br), ost = E.dir(th + 90, 0), nord = V().crossVectors(U0, ost), lo = s.sted.lo, x = E.dir(th - lo, 0), mz = E.dir(th - lo + 90, 0), m4 = new THREE.Matrix4().makeBasis(x, P, mz.clone().negate());
    this.jord.position.copy(jord); this.jord.quaternion.setFromRotationMatrix(m4); this.jord.updateMatrixWorld(); U.uVend.value.setFromMatrix4(m4); U.uLys.value.copy(sol); U.uSentrum.value.copy(jord); U.uDag.value = mod(s.dag, 365.25); U.uBy.value = til('by', banevis ? .35 : 1);
    this.akse.position.copy(jord); this.akse.quaternion.setFromUnitVectors(Y, P); this.akse.visible = !form; this.akseM.color.set(s.aksevalgt ? 0xeafff2 : 0xbff0d4);
    // Kuppelen
    const ks = til('kup', banevis ? .30 : maanevis ? (D.skjulKuppel ? .001 : .30) : form ? (vis === 'plan' || D.skjulKuppel ? .001 : .26) : D.skjulKuppel ? .001 : .235); this.kuppel.scale.setScalar(ks); this.kuppel.position.copy(jord).addScaledVector(U0, 1.0 + ks * .02); this.kuppel.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(ost, U0, nord.clone().negate())); this.kuppel.visible = ks > .01;
    const lysh = Math.asin(klem(U0.dot(sol), -1, 1)) / RAD, dag = mykt(-8, 6, lysh), sk = Math.exp(-(((lysh + 1) / 7) ** 2)); this.kupM.uniforms.uF.value.set(.05 + dag * .33 + sk * .45, .09 + dag * .58 + sk * .14, .26 + dag * .72 - sk * .15); this.skiveM.color.set(s.sted.land === 'is' ? 0xe8f1f8 : s.sted.land === 'orken' ? 0xdcb676 : 0x7fa850).multiplyScalar(.28 + .72 * dag); this.figM.color.set(0xff5c33);
    const bp = this.brs.geometry.attributes.position, rr = Math.cos(s.br * RAD) * 1.006, hh = Math.sin(s.br * RAD) * 1.006; for (let i = 0; i < 180; i++) { const d = E.dir(i * 2, 0).multiplyScalar(rr).addScaledVector(P, hh).add(jord); bp.setXYZ(i, d.x, d.y, d.z); } bp.needsUpdate = true; this.brs.visible = vis === 'klode' && Math.abs(s.br) < 89;
    // Sola og banen
    const nar = til('nar', banevis ? 1 : 0, banevis ? 3 : 7); for (const m of [this.sol, this.glo, this.bane]) m.visible = nar > .02; this.glo.visible = nar > .02; this.sol.scale.setScalar(Math.max(nar, .01)); this.solU.uTid.value = this.tid; this.solU.uA.value = nar; this.bane.material.opacity = nar * .8;
    for (const g of this.spok) { const d = Math.abs(mod(g.L - L + 180, 360) - 180); g.visible = nar > .05 && d > 12; g.akse.quaternion.setFromUnitVectors(Y, P); g.akse.material.opacity = nar * .9; } this.spokM.uniforms.uA.value = nar;
    // Månen
    const ekte = til('ekte', s.ekte ? 1 : 0, 2.6), dist = til('dist', maanevis ? 3.7 : vis === 'sol' ? 4.2 : 5.2, 4), avst = Math.exp(Math.log(dist) + (Math.log(60.3) - Math.log(dist)) * ekte), rad = til('mrad', maanevis ? .47 : .32, 4) * (1 - ekte) + .273 * ekte, syn = til('msyn', maanevis || form ? 1 : 0, 5);
    const knute = D.knute ?? 0, bh = til('bh', (D.baneh ?? 0) * (1 - (s.ekte ? 1 : 0)) + (s.ekte ? (D.baneh ? 5.14 : 0) : 0), 3), N = lengdeRet(knute), M = lengdeRet(knute + 90).multiplyScalar(Math.cos(bh * RAD)).addScaledVector(Y, Math.sin(bh * RAD)), mp = i => N.clone().multiplyScalar(Math.cos(i * RAD) * avst).addScaledVector(M, Math.sin(i * RAD) * avst);
    const arg = L + s.fase - knute, m = mp(arg); // Ved solformørkelse treffer skyggen stedet der personen står
    const forsk = V(); if (vis === 'sol') { const p = U0.clone().addScaledVector(sol, -U0.dot(sol)); forsk.copy(p).addScaledVector(lengdeRet(L + 90), (D.u || 0) * .28); } else if (vis === 'maaneskygge') forsk.set(0, (D.v || 0) * rad, 0); m.add(forsk); this.m = m; this.avst = avst; this.mrad = rad; this.mp = mp;
    this.maane.visible = this.mbane.visible = syn > .02; this.maane.position.copy(jord).add(m); this.maane.scale.setScalar(rad * Math.max(syn, .01)); const inn = m.clone().negate().normalize(), zz = V().crossVectors(inn, Y).normalize(), yy = V().crossVectors(zz, inn); this.maane.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(inn, yy, zz));
    this.mU.uMot.value.copy(inn); this.mU.uRing.value = til('ring', maanevis && !s.ekte ? 1 : 0); U.uM.value.copy(m); U.uMr.value = rad; U.uSk.value = form ? D.skygge ?? 1 : 0; this.mU.uSk.value = form && D.skygge === undefined ? 1 : 0;
    const mb = this.mbane.geometry.attributes.position; for (let i = 0; i < 256; i++) { const p = mp(i * 360 / 256); mb.setXYZ(i, p.x + jord.x + forsk.x, p.y + jord.y + forsk.y, p.z + jord.z + forsk.z); } mb.needsUpdate = true; this.mbane.material.opacity = .75 * syn;
    this.mplan.visible = vis === 'plan'; this.mplan.position.copy(jord); this.mplan.scale.setScalar(avst); this.mplan.quaternion.setFromUnitVectors(V(0, 0, 1), V().crossVectors(N, M).normalize());
    const sg = this.siktG.attributes.position, tv = zz.clone().multiplyScalar(rad); [jord.clone(), jord.clone().add(m).add(tv), jord.clone().add(m).sub(tv)].forEach((p, i) => sg.setXYZ(i, p.x, p.y, p.z)); sg.needsUpdate = true; this.sikt.visible = maanevis && !s.ekte;
    // Lysflaten står på høykant langs lyset
    this.ark.visible = form; this.arkU.uA.value = til('ark', form && !s.ekte ? .30 : 0); this.arkU.uT.value = this.tid; const ah = s.ekte ? avst * .10 : 2.6, ab = avst + (s.ekte ? avst * .3 : 3.4), opp = vis === 'sol' ? U0.clone().addScaledVector(sol, -U0.dot(sol)).normalize() : Y, retn = V().crossVectors(opp, sol); this.arkU.uB.value = ab; this.arkU.uH.value = ah; this.ark.position.copy(jord); this.ark.scale.set(ab, ah, 1); this.ark.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(sol.clone().negate(), opp, retn));

    // Kameraet følger med rundt sola, slik at sollyset alltid kommer fra venstre. I årsbildet står det stille.
    const T = Math.tan(this.kam.fov / 2 * RAD), as = b.w / b.h, fr = V().crossVectors(Y, sol), azF = Math.atan2(fr.x, fr.z) / RAD, mot = Math.sign(V().crossVectors(fr, sol).y) || 1, passe = (hb, hh2) => Math.max(hb / (T * as), hh2 / T), pa = (x) => jord.clone().add(x);
    const KAM = { klode: { m: pa(V(0, .0, 0)), az: azF + 30 * mot, el: 17 + 24 * mykt(-10, 25, s.br) - 24 * mykt(-10, -30, s.br), d: passe(1.42, 1.33) * 1.06 }, bane: { m: V(0, .2, 0), az: 90, el: 27, d: passe(BR + 1.45, (BR + 1) * Math.sin(27 * RAD) + 1.75) * 1.05 }, maane: { m: pa(V(0, 0, 0)), az: azF, el: 52, d: s.ekte ? passe(avst * 1.12, avst * .9) : passe(dist + 1.75, (dist + 1.35) * Math.sin(52 * RAD) + .75) * 1.04 },
      sol: { m: pa(sol.clone().multiplyScalar(s.ekte ? avst / 2 : avst / 2 - .3)), az: azF, el: klem(Math.atan2(Math.abs(U0.dot(fr)), -Math.sign(U0.dot(fr)) * U0.y) / RAD, 20, 75), d: s.ekte ? passe(avst * .6, avst * .2) : passe(avst / 2 + 1.25, 1.9) }, maaneskygge: { m: pa(sol.clone().multiplyScalar(s.ekte ? -avst / 2 : -avst / 2 + .3)), az: azF, el: 14, d: s.ekte ? passe(avst * .6, avst * .2) : passe(avst / 2 + 1.35, 1.9) }, plan: { m: pa(V(0, .15, 0)), az: azF, el: 7, d: s.ekte ? passe(avst * 1.1, avst * .3) : passe(avst + 1.1, 3) } }[vis];
    const S = this.syn ||= { m: KAM.m.clone(), az: KAM.az, el: KAM.el, d: KAM.d, vis }; if (S.vis !== vis) { S.vis = vis; S.g = 1; } S.g = Math.max(0, (S.g || 0) - dt / 1.7); const fart = this.rolig ? 60 : 3.4 + (1 - S.g) * 26, kk = 1 - Math.exp(-fart * dt);
    // Etter overgangen følger kameraet målet tett, så jorda ikke sklir i bildet når datoen endres
    S.m.lerp(KAM.m, kk); S.az = mod(S.az + (mod(KAM.az - S.az + 180, 360) - 180) * kk, 360); S.el += (KAM.el - S.el) * (S.g > 0 || this.rolig ? kk : 1 - Math.exp(-4 * dt)); S.d = Math.exp(Math.log(S.d) + (Math.log(KAM.d) - Math.log(S.d)) * (s.ekte || v.ekte > .01 ? 1 - Math.exp(-3 * dt) : kk));
    const az = (S.az + this.dra.az) * RAD, el = klem(S.el + this.dra.el, -4, 89) * RAD, K = this.kam; K.position.set(S.m.x + Math.sin(az) * Math.cos(el) * S.d, S.m.y + Math.sin(el) * S.d, S.m.z + Math.cos(az) * Math.cos(el) * S.d); K.near = S.d * .02; K.far = S.d * 4 + 40; K.lookAt(S.m); K.updateProjectionMatrix(); K.updateMatrixWorld();
    U.uOye.value.copy(K.position); this.solU.uOye.value.copy(K.position); this.glo.quaternion.copy(K.quaternion);
    this.o = { jord, sol, P, U0, ost, nord, m, vis, fr, ks }; return this.o;
  }
}
