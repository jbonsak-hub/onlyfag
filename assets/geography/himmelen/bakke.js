/* Himmelen sett fra bakken: kuppelen med person, sol, måne, stjerner og solbaner. x mot øst, y opp, z mot sør. */
import * as THREE from '/assets/geography/romlab-vendor/three-0.165.0.module.min.js';
import { RAD, klem, mykt, mod, himmelpunkt, hoyde, deklinasjon, rektasensjon } from './astro.js?v=1';
import { Landskap, R } from './landskap.js?v=1';
import { STJERNER } from './stjerner.js?v=1';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), demp = (a, b, f, dt) => a + (b - a) * (1 - Math.exp(-f * dt)), blF = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
export const FARGER = { sommer: '#ffc845', jevn: '#7fe0a8', vinter: '#6fb7ff' };

/* Glatte rør langs en himmelbane. u går fra 0 ved midnatt til 1 ved neste midnatt. */
class Bue {
  constructor(farge, tykk, N = 192, K = 7) {
    this.N = N; this.K = K; this.tykk = tykk; const n = (N + 1) * (K + 1), u = new Float32Array(n), idx = [];
    for (let i = 0; i <= N; i++) for (let k = 0; k <= K; k++) { u[i * (K + 1) + k] = i / N; if (i < N && k < K) { const a = i * (K + 1) + k, b = a + K + 1; idx.push(a, b, a + 1, a + 1, b, b + 1); } }
    const g = this.g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3)); g.setAttribute('u', new THREE.BufferAttribute(u, 1)); g.setIndex(idx);
    this.u = { uF: { value: new THREE.Color(farge) }, uA: { value: 1 }, uNaa: { value: -1 } };
    this.m = new THREE.Mesh(g, new THREE.ShaderMaterial({
      uniforms: this.u, transparent: true, depthWrite: false,
      vertexShader: 'attribute float u;varying float a,y;void main(){a=u;y=position.y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: `precision highp float;varying float a,y;uniform vec3 uF;uniform float uA,uNaa;
      void main(){float under=smoothstep(.04,-.04,y);float d=mix(1.,step(.5,fract(a*72.))*.42,under);float naa=uNaa<0.?1.:mix(.62,1.,step(a,uNaa));gl_FragColor=vec4(uF*mix(1.,.8,under),uA*d*naa);}` }));
    this.m.frustumCulled = false; this.m.renderOrder = 4;
  }
  sett(dek, br) {
    const n = dek.toFixed(2) + '/' + br.toFixed(2) + '/' + this.tykk; if (n === this.sist) return; this.sist = n;
    const P = this.g.attributes.position, { N, K, tykk } = this, t = V(), a = V(), b = V(), p = V();
    for (let i = 0; i <= N; i++) {
      const H = -180 + 360 * i / N; p.set(...himmelpunkt(dek, H, br)); t.set(...himmelpunkt(dek, H + .5, br)).sub(p).normalize(); a.copy(p).normalize(); b.crossVectors(t, a);
      for (let k = 0; k <= K; k++) { const v = k / K * 2 * Math.PI, c = Math.cos(v) * tykk, s = Math.sin(v) * tykk; P.setXYZ(i * (K + 1) + k, p.x * R * .985 + a.x * c + b.x * s, p.y * R * .985 + a.y * c + b.y * s, p.z * R * .985 + a.z * c + b.z * s); }
    }
    P.needsUpdate = true;
  }
}

export class Bakke {
  constructor(rolig) {
    this.rolig = rolig; const S = this.S = new THREE.Scene(); this.kam = new THREE.PerspectiveCamera(24, 1, .05, 120);
    this.L = new Landskap(); S.add(this.L.gruppe);
    this.himL = new THREE.HemisphereLight(0xffffff, 0x445544, 1); S.add(this.himL);
    const d = this.solL = new THREE.DirectionalLight(0xffffff, 3); d.castShadow = true; d.shadow.mapSize.set(2048, 2048); Object.assign(d.shadow.camera, { left: -11, right: 11, top: 11, bottom: -11, near: 5, far: 55 }); d.shadow.bias = -.0012; d.shadow.normalBias = .02; S.add(d, d.target);
    this.maaneL = new THREE.DirectionalLight(0x9db8e8, 0); S.add(this.maaneL);
    this.himmel(); this.stjernehimmel(); this.solOgMaane(); this.baner();
    this.oye = 0; this.snu = 0; this.dra = { az: 0, el: 0 }; this.blikk = { az: 180, el: 22, fritt: false }; this.nat = 0;
  }
  himmel() {
    const u = this.himU = { uSol: { value: V(0, 1, 0) }, uAlt: { value: 40 }, uA: { value: 1 }, uMork: { value: 0 }, uOye: { value: V() }, uMaane: { value: 0 } };
    const FELLES = `uniform vec3 uSol,uOye;uniform float uAlt,uA,uMork,uMaane;
      vec3 farge(vec3 d){float a=max(d.y,0.),dag=smoothstep(-8.,7.,uAlt),sk=exp(-pow((uAlt+1.)/7.5,2.));
      vec3 dZ=vec3(.13,.36,.76),dH=vec3(.60,.80,.95),nZ=vec3(.018,.034,.095),nH=vec3(.055,.095,.20);nH+=vec3(.03,.045,.08)*uMaane;nZ+=vec3(.012,.02,.045)*uMaane;
      float h=pow(1.-a,3.2);vec3 c=mix(mix(nZ,nH,h),mix(dZ,dH,h),dag);
      vec2 s=normalize(uSol.xz+1e-5),q=normalize(d.xz+1e-5);float m=max(dot(s,q)*.5+.5,0.);
      c=mix(c,vec3(.98,.50,.20),sk*pow(m,5.)*exp(-a*5.5)*.92);c=mix(c,vec3(.86,.42,.46),sk*pow(m,2.)*exp(-a*3.)*.32*(1.-exp(-a*9.)));
      float v=max(dot(d,normalize(uSol)),0.);c+=vec3(1.,.86,.6)*(pow(v,38.)*.34+pow(v,6.)*.10)*dag*step(-.03,uSol.y);
      vec3 mk=mix(vec3(.02,.03,.08),vec3(.62,.36,.22),exp(-a*7.)*.8);return mix(c,mk,uMork);}`;
    this.skall = new THREE.Mesh(new THREE.SphereGeometry(R, 96, 48, 0, Math.PI * 2, 0, Math.PI / 2 + .02), new THREE.ShaderMaterial({
      uniforms: u, side: THREE.BackSide, transparent: true, depthWrite: false, vertexShader: 'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: `precision highp float;varying vec3 p;${FELLES}void main(){vec3 d=normalize(p);gl_FragColor=vec4(farge(d),mix(mix(.97,.80,smoothstep(0.,.9,d.y)),1.,uA));}` })); this.skall.renderOrder = 0; this.S.add(this.skall);
    this.glass = new THREE.Mesh(new THREE.SphereGeometry(R * 1.004, 96, 48, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.ShaderMaterial({
      uniforms: u, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, vertexShader: 'varying vec3 p;varying vec3 w;void main(){p=normalize(position);w=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: `precision highp float;varying vec3 p;varying vec3 w;${FELLES}void main(){vec3 V=normalize(uOye-w);float f=pow(1.-max(dot(p,V),0.),3.4);vec3 H=normalize(V+normalize(vec3(-.5,.9,-.4)));
        gl_FragColor=vec4((vec3(.45,.68,.95)*f*.62+vec3(.9,.95,1.)*pow(max(dot(p,H),0.),70.)*.16)*(1.-uA),1.);}` })); this.glass.renderOrder = 5; this.S.add(this.glass);
    // Horisonten med strek for hver tiende grad
    const pos = []; for (let i = 0; i < 360; i += 10) { const a = i * RAD, r1 = i % 90 ? 10.22 : 10.42; pos.push(Math.sin(a) * 10.04, 0, Math.cos(a) * 10.04, Math.sin(a) * r1, 0, Math.cos(a) * r1); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); this.strekM = new THREE.LineBasicMaterial({ color: 0xcfe2ee, transparent: true, opacity: .75 }); this.S.add(this.ring = new THREE.Group()); this.ring.add(new THREE.LineSegments(g, this.strekM));
    const t = new THREE.Mesh(new THREE.TorusGeometry(R * 1.003, .035, 8, 180), new THREE.MeshBasicMaterial({ color: 0xeaf4fa, transparent: true, opacity: .85 })); t.rotation.x = Math.PI / 2; this.ring.add(t);
  }
  stjernehimmel() {
    let f = 11; const t = () => (f = (f * 16807) % 2147483647) / 2147483647, pos = [], st = [], p = (ra, de, m) => { const c = Math.cos(de * RAD); pos.push(c * Math.cos(ra * RAD), c * Math.sin(ra * RAD), Math.sin(de * RAD)); st.push(m); };
    for (const [ra, de, m] of STJERNER) p(ra, de, klem(1.35 - m * .22, .35, 1.7)); for (let i = 0; i < 900; i++) p(t() * 360, Math.asin(t() * 2 - 1) / RAD, .1 + Math.pow(t(), 3) * .28);
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('st', new THREE.Float32BufferAttribute(st, 1));
    this.stU = { uM: { value: new THREE.Matrix3() }, uSyn: { value: 0 }, uT: { value: 1 }, uSt: { value: 1 } };
    this.stj = new THREE.Points(g, new THREE.ShaderMaterial({ uniforms: this.stU, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      vertexShader: `attribute float st;varying float a;uniform mat3 uM;uniform float uSyn,uT,uSt;void main(){vec3 d=uM*position;a=clamp(st*1.25,0.,1.)*uSyn*smoothstep(-.01,.08,d.y);gl_Position=projectionMatrix*modelViewMatrix*vec4(d*9.9,1.);gl_PointSize=(1.1+st*2.5)*uT*uSt;}`,
      fragmentShader: 'precision highp float;varying float a;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(vec3(.86,.92,1.)*a*smoothstep(.5,.08,d),1.);}' }));
    this.stj.frustumCulled = false; this.stj.renderOrder = 1; this.S.add(this.stj);
  }
  solOgMaane() {
    this.solU = { uF: { value: new THREE.Color('#fff') }, uSyn: { value: 1 }, uUnder: { value: 0 }, uKorona: { value: 0 }, uDi: { value: V() } };
    this.sol = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.ShaderMaterial({ uniforms: this.solU, transparent: true, depthWrite: false,
      vertexShader: 'varying vec2 q;void main(){q=position.xy*2.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: `precision highp float;varying vec2 q;uniform vec3 uF,uDi;uniform float uUnder,uKorona;
      void main(){float r=length(q)*8.;if(r>8.)discard;float k=smoothstep(1.03,.95,r);float gl=exp(-(r-1.)*1.15)*.75+exp(-(r-1.)*.42)*.26;gl*=smoothstep(8.,4.5,r)*(1.-uKorona);
      vec3 c=mix(uF*vec3(1.,.93,.78),vec3(1.,.98,.90),k*.75);float ring=smoothstep(.16,.05,abs(r-.92));float a=mix(max(k,gl),ring*.75+k*.22,uUnder);
      float v=atan(q.y,q.x),st=.55+.25*sin(v*3.+.6)+.20*sin(v*7.+2.)+.14*sin(v*17.)+.08*sin(v*41.);float ko=(exp(-(r-1.)*1.5)*.95+exp(-(r-1.)*.55)*.45*st)*step(.9,r)*smoothstep(7.8,3.5,r);
      a=mix(a,ko,uKorona);c=mix(c,vec3(.93,.96,1.),uKorona);float di=uDi.z*(exp(-length(q*8.-uDi.xy)*2.1)*1.6+exp(-length(q*8.-uDi.xy)*.8)*.45);a=min(1.,a+di);c=mix(c,vec3(1.,.97,.88),min(1.,di));
      gl_FragColor=vec4(mix(c,vec3(1.,.72,.36),uUnder),a);}` })); this.sol.renderOrder = 6; this.S.add(this.sol);
    const tex = new THREE.TextureLoader().load('/assets/geography/romlab-vendor/moon.webp', undefined); tex.colorSpace = THREE.NoColorSpace; tex.anisotropy = 4;
    this.maaU = { tM: { value: tex }, uLys: { value: V(1, 0, 0) }, uUnder: { value: 0 }, uDag: { value: 0 }, uDagF: { value: V(.5, .7, .9) }, uRod: { value: 0 }, uSk: { value: V(0, -1, 0) }, uSkR: { value: 0 }, uSolP: { value: V(0, 1, 0) }, uSolR: { value: 0 }, uForm: { value: 0 }, uKor: { value: 0 }, uVend: { value: new THREE.Matrix3() } };
    this.maaM = new THREE.ShaderMaterial({ uniforms: this.maaU, transparent: true, vertexShader: 'varying vec3 n;varying vec3 w;varying vec2 t;uniform mat3 uVend;void main(){t=uv;w=(modelMatrix*vec4(position,1.)).xyz;n=normalize(uVend*position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: `precision highp float;varying vec3 n;varying vec3 w;varying vec2 t;uniform sampler2D tM;uniform vec3 uLys,uDagF,uSk,uSolP;uniform float uUnder,uDag,uRod,uSkR,uSolR,uForm,uKor;
      float fra(vec3 c){return length(cross(c-cameraPosition,normalize(w-cameraPosition)));}                       // avstand fra siktlinja til et punkt på kuppelen
      void main(){vec3 N=normalize(n);float l=dot(N,normalize(uLys)),b=smoothstep(-.015,.09,l);float m=dot(texture2D(tM,t).rgb,vec3(.33));m=pow(m,.85)*1.22;
      vec3 c=vec3(1.,.985,.94)*m*(b*.98)+vec3(.045,.055,.075)*m*(1.-uDag);
      if(uSkR>0.){float sk=smoothstep(uSkR*1.03,uSkR*.93,fra(uSk));c=mix(c,mix(vec3(.10,.045,.035),vec3(.80,.26,.10)*1.15,uRod)*m,sk);}float a=mix(1.,mix(b*.9,1.,1.-uDag),step(.001,uDag));c=mix(c,c*.7+uDagF*.32,uDag*.8);a=mix(a,.30+.25*b,uUnder);
      if(uForm>0.){float inn=smoothstep(uSolR*1.03,uSolR*.96,fra(uSolP)),rand=smoothstep(.70,1.,1.-abs(dot(normalize(n),normalize(cameraPosition-w))));c=mix(c,mix(uDagF*.55+.3,vec3(.02,.025,.05),max(inn,uKor)),uForm);a=mix(a,max(max(inn,uKor),.16+rand*.75),uForm);}gl_FragColor=vec4(c,a);}` });
    this.maane = new THREE.Mesh(new THREE.SphereGeometry(1, 48, 32), this.maaM); this.maane.renderOrder = 7; this.S.add(this.maane);
  }
  baner() {
    this.dagbue = new Bue('#ffd257', .06); this.arc = { sommer: new Bue(FARGER.sommer, .05), jevn: new Bue(FARGER.jevn, .05), vinter: new Bue(FARGER.vinter, .05) }; this.mbue = new Bue('#c9d6ea', .035);
    this.S.add(this.dagbue.m, this.mbue.m, ...Object.values(this.arc).map(b => b.m));
    // Beltet som sola holder seg innenfor gjennom året
    const NH = 160, ND = 36, u = [], idx = []; for (let i = 0; i <= NH; i++) for (let k = 0; k <= ND; k++) { u.push(i / NH, k / ND); if (i < NH && k < ND) { const a = i * (ND + 1) + k, b = a + ND + 1; idx.push(a, b, a + 1, a + 1, b, b + 1); } }
    const g = this.belteG = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(u.length / 2 * 3), 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2)); g.setIndex(idx); this.ND = ND; this.NH = NH;
    this.belteU = { uA: { value: 0 }, uFra: { value: -1 }, uTil: { value: 1 }, uInn: { value: 0 } };
    this.belte = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: this.belteU, transparent: true, depthWrite: false, side: THREE.DoubleSide,
      vertexShader: 'varying vec2 q;varying float y;void main(){q=uv;y=position.y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: `precision highp float;varying vec2 q;varying float y;uniform float uA,uFra,uTil,uInn;
      void main(){if(y<0.)discard;float d=q.y*2.-1.;if(d<uFra||d>uTil)discard;float f=asin(clamp(d,-1.,1.))/3.14159265*18.3;float w=fwidth(f);float l=(1.-smoothstep(w*.6,w*1.5,abs(fract(f+.5)-.5)))*smoothstep(1.1,.35,w);
      vec3 c=d<0.?mix(vec3(.50,.88,.70),vec3(.40,.70,1.),pow(-d,.8)):mix(vec3(.50,.88,.70),vec3(1.,.77,.28),pow(d,.7));gl_FragColor=vec4(c,(mix(.13,.10,uInn)+l*.55)*uA);}` })); this.belte.renderOrder = 3; this.belte.frustumCulled = false; this.S.add(this.belte);
    // Lysbunten og flekken den lager på bakken
    const K = 48, bi = [], si = []; for (let k = 0; k < K; k++) { const a = k * 2, b = (k * 2 + 2) % (K * 2); si.push(a, a + 1, b, b, a + 1, b + 1); bi.push(K, k, (k + 1) % K); } this.K = K;
    const sg = this.straaleG = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.BufferAttribute(new Float32Array(K * 6), 3)); const h = []; for (let k = 0; k < K; k++) h.push(0, 1); sg.setAttribute('h', new THREE.Float32BufferAttribute(h, 1)); sg.setIndex(si);
    this.straaleU = { uA: { value: 0 } }; this.straale = new THREE.Mesh(sg, new THREE.ShaderMaterial({ uniforms: this.straaleU, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, vertexShader: 'attribute float h;varying float a;void main(){a=h;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'precision highp float;varying float a;uniform float uA;void main(){gl_FragColor=vec4(vec3(1.,.82,.42)*uA*mix(.30,.10,a),1.);}' })); this.straale.renderOrder = 5; this.straale.frustumCulled = false; this.S.add(this.straale);
    const fg = this.flekkG = new THREE.BufferGeometry(); fg.setAttribute('position', new THREE.BufferAttribute(new Float32Array(K * 3 + 3), 3)); fg.setIndex(bi); this.flekk = new THREE.Mesh(fg, new THREE.MeshBasicMaterial({ color: 0xffd45e, transparent: true, opacity: .5, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2 })); this.flekk.renderOrder = 2; this.flekk.frustumCulled = false; this.S.add(this.flekk);
    const lg = this.flekkL = new THREE.BufferGeometry(); lg.setAttribute('position', new THREE.BufferAttribute(new Float32Array(K * 3), 3)); this.flekkS = new THREE.LineLoop(lg, new THREE.LineBasicMaterial({ color: 0xfff0b0, transparent: true })); this.flekkS.frustumCulled = false; this.S.add(this.flekkS);
  }
  settBelte(br, helning) {
    const n = br.toFixed(2) + '/' + helning.toFixed(2); if (n === this.belteN) return; this.belteN = n; const P = this.belteG.attributes.position; let k = 0;
    for (let i = 0; i <= this.NH; i++) for (let j = 0; j <= this.ND; j++) { const d = Math.asin((j / this.ND * 2 - 1) * Math.sin(Math.max(helning, .01) * RAD)) / RAD, p = himmelpunkt(d, -180 + 360 * i / this.NH, br); P.setXYZ(k++, p[0] * R * .988, p[1] * R * .988, p[2] * R * .988); } P.needsUpdate = true;
  }
  settStraale(sol, vis) {
    const a = hoyde(sol), paa = !!vis && a > 2.5; this.straale.visible = this.flekk.visible = this.flekkS.visible = paa; if (!paa) return;
    const s = V(...sol), l = V(s.x, 0, s.z), r = .95; if (l.length() < .001) l.set(0, 0, 1); l.normalize(); const t = V(-l.z, 0, l.x), k = r / Math.sin(a * RAD), P = this.straaleG.attributes.position, F = this.flekkG.attributes.position, Q = this.flekkL.attributes.position, L = 9.7;
    for (let i = 0; i < this.K; i++) { const v = i / this.K * 2 * Math.PI, g = l.clone().multiplyScalar(Math.sin(v) * k).addScaledVector(t, Math.cos(v) * r); const b = g.length(); if (b > 9.6) g.multiplyScalar(9.6 / b); P.setXYZ(i * 2, g.x, .05, g.z); P.setXYZ(i * 2 + 1, g.x + s.x * L, .05 + s.y * L, g.z + s.z * L); F.setXYZ(i, g.x, .05, g.z); Q.setXYZ(i, g.x, .06, g.z); }
    F.setXYZ(this.K, 0, .05, 0); P.needsUpdate = F.needsUpdate = Q.needsUpdate = true; this.areal = 1 / Math.sin(a * RAD);
  }

  /* s: tilstand fra app.js. q: stillingen fra astro.js. */
  /* Formørkelser: månen flyttes i forhold til sola eller jordskyggen, med lengdene målt i radier. */
  formoerk(s, q, D) {
    const F = D.form, U = this.maaU; if (!F) { U.uForm.value = U.uSkR.value = U.uKor.value = 0; this.solU.uKorona.value = 0; this.solU.uDi.value.z = 0; D.maanePos = null; D.mork = 0; this.dekket = 0; return; }
    const sol = F.type === 'sol', L = q.lengde + (sol ? 0 : 180), pkt = l => V(...himmelpunkt(deklinasjon(l, s.helning), q.lst - rektasensjon(l, s.helning), s.br)), p = pkt(L), n = V().crossVectors(p, pkt(L + 90)).normalize(), t = V().crossVectors(n, p);
    const sR = .46 * (D.stor || 1) / (R * .975), mR = (D.maaneR || .5) / (R * (sol ? .975 : .965)), e = sol ? sR : mR, a = F.grader ? F.u * RAD : F.u * e; D.maanePos = p.clone().multiplyScalar(Math.cos(a)).addScaledVector(t, Math.sin(a)).addScaledVector(n, F.v * e).normalize();
    if (sol) {
      const d = D.maanePos.distanceTo(p) / sR, k = mR / sR, A = d >= 1 + k ? 0 : d <= Math.abs(k - 1) ? Math.min(1, k * k) : (k * k * Math.acos(klem((d * d + k * k - 1) / (2 * d * k), -1, 1)) + Math.acos(klem((d * d + 1 - k * k) / (2 * d), -1, 1)) - .5 * Math.sqrt(Math.max(0, (-d + k + 1) * (d + k - 1) * (d - k + 1) * (d + k + 1)))) / Math.PI;
      this.dekket = A; const tot = mykt(.985, .9999, A) * (k > 1 ? 1 : 0); D.mork = Math.max(tot, mykt(.55, 1, A) * .42) ; this.solU.uKorona.value = mykt(.994, 1, A) * (k > 1 ? 1 : 0); U.uKor.value = tot; U.uForm.value = F.grader ? 1 - mykt(25, 60, Math.abs(F.u)) : 1; U.uSolP.value.copy(p).multiplyScalar(R * .975); U.uSolR.value = sR * R * .975; U.uSkR.value = 0;
      this.di = k > 1 ? mykt(.955, .992, A) * mykt(1.00002, .9985, A) : 0; this.diR = p.clone().sub(D.maanePos).normalize();
    } else { const d = D.maanePos.distanceTo(p) / mR, r = F.skygge; this.dekket = d >= r + 1 ? 0 : d <= r - 1 ? 1 : klem((r + 1 - d) / 2, 0, 1); U.uSk.value.copy(p).multiplyScalar(R * .965); U.uSkR.value = r * mR * R * .965; U.uRod.value = mykt(.75, 1, this.dekket); U.uForm.value = U.uKor.value = 0; this.solU.uKorona.value = 0; this.solU.uDi.value.z = this.di = 0; }
  }
  oppdater(dt, s, q) {
    this.formoerk(s, q, s.bakke); const u = this.himU, sol = V(...q.sol), alt = hoyde(q.sol), m = s.bakke.maanePos || V(...q.maane), mAlt = hoyde([m.x, m.y, m.z]), full = s.bakke.form ? (s.bakke.form.type === 'maane' ? 1 - .93 * this.dekket : 0) : q.belyst, dag = mykt(-7, 5, alt), D = this.dekor = s.bakke, mork = D.mork || 0;
    this.L.sett(s.sted.land, D.landdag ?? s.dag); this.L.uTid.value += this.rolig ? 0 : dt;
    u.uSol.value.copy(sol); u.uAlt.value = alt; u.uMork.value = mork; u.uMaane.value = mAlt > 0 ? full * mykt(0, 12, mAlt) : 0;
    // Lys
    const lav = mykt(14, 0, alt), solF = blF([1, .965, .90], [1, .56, .27], lav), st = mykt(-1.5, 6, alt) * (1 - mork * .985); this.solL.color.setRGB(...solF); this.solL.intensity = 3.1 * st; this.solL.castShadow = st > .01; this.solL.position.copy(sol).multiplyScalar(30);
    const h = blF([.17, .25, .48], [.62, .76, .98], dag), g = blF([.06, .085, .16], [.42, .44, .40], dag); const sk = Math.exp(-(((alt + 1) / 7) ** 2)); h[0] += sk * .16; h[1] += sk * .03; const sne = this.L.uSno.value * dag * mykt(25, 3, alt); for (let i = 0; i < 3; i++) { h[i] += sne * [.42, .33, .20][i]; g[i] += sne * [.16, .17, .22][i]; } const mk = 1 - mork * .72; this.himL.color.setRGB(...h.map(v => v * mk)); this.himL.groundColor.setRGB(...g.map(v => v * mk)); this.himL.intensity = 1.9;
    this.maaneL.position.copy(m).multiplyScalar(20); this.maaneL.intensity = mAlt > 0 ? .75 * full * (1 - dag) * mykt(0, 10, mAlt) : 0;
    this.L.lysM.color.set(dag < .55 || mork > .7 ? 0xffcf6b : 0x33404d);
    const vu = this.L.vannU; vu.uSol.value.copy(alt > -1 && mork < .9 ? sol : m); vu.uSolF.value.setRGB(...(alt > -1 && mork < .9 ? solF.map(v => v * st) : [.32, .36, .42].map(v => v * full * (mAlt > 0 ? 1 : 0)))); vu.uHim.value.setRGB(...blF(blF([.05, .085, .19], [.52, .72, .90], dag), [.10, .09, .12], mork)); vu.uLysM.value.set(...blF([.16, .22, .42], [1, 1, 1], dag * mk));
    // Stjernene følger døgnet og året
    const lst = q.lst * RAD, b = s.br * RAD, c = Math.cos(lst), z = Math.sin(lst); this.stU.uM.value.set(-z, c, 0, Math.cos(b) * c, Math.cos(b) * z, Math.sin(b), Math.sin(b) * c, Math.sin(b) * z, -Math.cos(b)); this.stU.uSyn.value = Math.max(1 - mykt(-13, -3, alt), mykt(.8, 1, mork) * .8);
    // Sol og måne på kuppelen
    const stor = D.stor || 1, solR = .46 * stor; this.sol.position.copy(sol).multiplyScalar(R * .975); this.sol.scale.setScalar(solR * 16); this.solU.uF.value.setRGB(...blF([1, .90, .66], [1, .52, .20], lav)); this.solU.uUnder.value = mykt(.3, -.6, alt); this.sol.visible = D.sol !== false;
    const mr = D.maaneR || .5; this.maane.visible = !!D.maane; this.maane.scale.setScalar(mr); this.maane.position.copy(D.maanePos || m).multiplyScalar(R * (D.form?.type === 'sol' ? .975 : .965)); this.vendMaane(q, s.br);
    if (D.form) {                                                                  // kuppelen ses på skrå utenfra: vis avstanden mellom skivene i full lengde
      const er = D.form.type === 'sol', P = (er ? this.maaU.uSolP : this.maaU.uSk).value, M = this.maane.position, o = M.clone().sub(P), l = o.length(), v = P.clone().sub(this.kam.position).normalize(), i = o.clone().addScaledVector(v, -o.dot(v));
      if (l > 1e-6 && i.length() > 1e-6) { i.setLength(l).lerp(o, mykt(5 * mr, 12 * mr, l)); if (er) M.copy(P).add(i); else P.copy(M).sub(i); }
    }
    this.maaU.uLys.value.copy(D.maaneLys || sol); this.maaU.uUnder.value = mykt(.2, -.8, mAlt); this.maaU.uDag.value = dag * .95 * (1 - mork); this.maaU.uDagF.value.set(.42, .62, .88);
    // Baner
    const hel = s.helning, vis = D.arc || 0; this.dagbue.sett(q.dek, s.br); this.dagbue.u.uA.value = demp(this.dagbue.u.uA.value, D.dagbue ?? 1, 6, dt); this.dagbue.u.uNaa.value = D.gaatt ? s.tid / 24 : -1; this.dagbue.u.uF.value.set(D.dagfarge || '#ffd257');
    for (const [k, l] of [['sommer', 90], ['jevn', 0], ['vinter', 270]]) { const B = this.arc[k]; B.sett(deklinasjon(l, hel), s.br); B.u.uA.value = demp(B.u.uA.value, vis, 5, dt); B.m.visible = B.u.uA.value > .01; }
    this.mbue.sett(q.mDek, s.br); this.mbue.u.uA.value = demp(this.mbue.u.uA.value, D.maane && D.mbue ? .8 : 0, 6, dt); this.mbue.m.visible = this.mbue.u.uA.value > .01;
    this.settBelte(s.br, hel); this.belteU.uA.value = demp(this.belteU.uA.value, D.belte ? 1 : 0, 5, dt); this.belte.visible = this.belteU.uA.value > .01; if (D.belte) { this.belteU.uFra.value = D.belte[0]; this.belteU.uTil.value = D.belte[1]; }
    this.settStraale(q.sol, D.straale && !s.oye); this.straaleU.uA.value = 1;
  }
  // Månen viser alltid samme side. Nord på månen peker mot nord på himmelen.
  vendMaane(q, br) {
    const m = V(...(this.dekor.maanePos ? this.dekor.maanePos.toArray() : q.maane)), pol = V(0, Math.sin(br * RAD), -Math.cos(br * RAD)), inn = m.clone().negate(), y = pol.addScaledVector(inn, -pol.dot(inn)); if (y.length() < .01) y.set(0, 0, 1); y.normalize(); const z = V().crossVectors(inn, y);
    this.maane.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(inn, y, z)); this.maaU.uVend.value.setFromMatrix4(this.maane.matrix.makeRotationFromQuaternion(this.maane.quaternion));
  }
  kamera(dt, s, q, b, naa) {
    const f = this.rolig ? 60 : 3.2, sorv = s.br < -.01 ? 180 : 0; let d = mod(sorv - this.snu + 180, 360) - 180; this.snu = mod(this.snu + d * (1 - Math.exp(-f * dt)), 360);
    this.L.person.rotation.y = this.snu * RAD; this.oye = demp(this.oye, s.oye ? 1 : 0, this.rolig ? 60 : 4.2, dt); if (Math.abs(this.oye - (s.oye ? 1 : 0)) < .002) this.oye = s.oye ? 1 : 0;
    const as = b.w / b.h, K = this.kam, o = this.oye, e = o * o * (3 - 2 * o);
    // Utenfra: skrått bak personen, så sola går fra venstre mot høyre i nord
    const az = (this.snu + 20 + this.dra.az) * RAD, el = klem(17 + this.dra.el, -6, 88) * RAD, fov = 24, T = Math.tan(fov / 2 * RAD), senk = this.dekor.senk ?? 3.9, hh = (R + senk) / 2 + .5, dist = Math.max(hh / T, (R + 1.4) / (T * as)) * 1.02 + 2, mid = (R - senk) / 2 - .1;
    const P0 = V(Math.sin(az) * Math.cos(el) * dist, mid + Math.sin(el) * dist, -Math.cos(az) * Math.cos(el) * dist), M0 = V(0, mid, 0);
    // Med egne øyne
    const B = this.blikk; if (!B.fritt) { const mål = this.dekor.blikk || [sorv ? 0 : 180, 28]; let q1 = mod(mål[0] - B.az + 180, 360) - 180; B.az = mod(B.az + q1 * (1 - Math.exp(-3 * dt)), 360); B.el = demp(B.el, mål[1], 3, dt); }
    const P1 = V(0, .22, 0), r1 = V(Math.sin(B.az * RAD) * Math.cos(B.el * RAD), Math.sin(B.el * RAD), -Math.cos(B.az * RAD) * Math.cos(B.el * RAD)), M1 = P1.clone().addScaledVector(r1, 10);
    K.fov = fov + ((as > 1.2 ? 70 : 80) - fov) * e; K.aspect = as; K.position.copy(P0).lerp(P1, e); K.up.set(0, 1, 0); K.lookAt(M0.lerp(M1, Math.min(1, e * 1.4))); if (as > 1.2 && e < 1) K.setViewOffset(b.w, b.h, b.w * .045 * (1 - e), 0, b.w, b.h); else K.clearViewOffset(); K.updateProjectionMatrix(); K.updateMatrixWorld();
    this.glass.visible = e < .98; this.himU.uA.value = e; this.himU.uOye.value.copy(K.position); this.L.vannU.uOye.value.copy(K.position); this.belteU.uInn.value = e; this.L.person.visible = e < .75; this.ring.visible = e < .9; this.stU.uSt.value = 1 + e * .25;
    this.sol.quaternion.copy(K.quaternion); if (this.di > 0) { const h = V(1, 0, 0).applyQuaternion(K.quaternion), o2 = V(0, 1, 0).applyQuaternion(K.quaternion), x = this.diR.dot(h), y = this.diR.dot(o2), l = Math.hypot(x, y) || 1; this.solU.uDi.value.set(x / l, y / l, this.di); } else this.solU.uDi.value.z = 0;
  }
  nullstill() { this.dra = { az: 0, el: 0 }; this.blikk.fritt = false; }
  pkt(v) { return V(...v).project(this.kam); }
}
