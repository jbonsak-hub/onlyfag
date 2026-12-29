/* To utsnitt i samme lerret: banen rundt sola til venstre, kloden sett fra nord til høyre. */
import * as THREE from '/assets/geography/romlab-vendor/three-0.165.0.module.min.js';
import { lagKlode, hentTeksturer, STOEY } from './klode.js?v=2';
import { RAD, klem, fmt, avstand, sommersol, soltimer, naer, fjern, farge, grense, havfall } from './fysikk.js?v=2';

THREE.ColorManagement.enabled = false;
const JR = .155, SR = .165;                       // jorda og sola er tegnet mye større enn banen skulle tilsi
const NS = 'http://www.w3.org/2000/svg';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const demp = (a, b, fart, dt) => a + (b - a) * (1 - Math.exp(-fart * dt));
const vinkel = (a, b) => ((b - a + 540) % 360 + 360) % 360 - 180;

export class Scene {
  constructor(stasjon, rolig) {
    this.el = stasjon; this.rolig = rolig;
    const r = this.r = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    r.outputColorSpace = THREE.LinearSRGBColorSpace; r.autoClear = false; r.setClearColor(0x070f1c, 1);
    this.lerret = r.domElement; this.lerret.setAttribute('aria-hidden', 'true'); stasjon.prepend(this.lerret);
    this.tetthet = Math.min(devicePixelRatio || 1, 2);
    this.svg = stasjon.querySelector('svg.strek'); this.lag = stasjon.querySelector('.merker');
    this.merker = new Map(); this.streker = new Map();
    this.kamA = new THREE.PerspectiveCamera(30, 1, .05, 60); this.kamB = new THREE.PerspectiveCamera(24, 1, .1, 60);
    this.syn = null; this.dra = { az: 0, el: 0 }; this.blikk = { lon: -38, lat: 57 }; this.maalblikk = { ...this.blikk };
    this.vis = { e: 8, h: 6 }; this.tid = 0; this.spinn = 0; this.hoved = null;
    this.A = new THREE.Scene(); this.B = new THREE.Scene(); this.himmel(); this.bygg(); this.dragging();
    new ResizeObserver(() => this.maal()).observe(stasjon); this.maal();
  }
  async last() {
    const stor = Math.min(this.r.capabilities.maxTextureSize, 8192) >= 4096 && innerWidth * this.tetthet > 1000;
    const tex = await hentTeksturer(stor, Math.min(8, this.r.capabilities.getMaxAnisotropy()));
    this.liten = lagKlode(tex, { ruter: 128, loft: .035, direkte: true }); this.liten.gruppe.scale.setScalar(JR); this.A.add(this.liten.gruppe);
    this.stor = lagKlode(tex, { ruter: innerWidth < 700 ? 192 : 288, loft: .021 }); this.B.add(this.stor.gruppe);
    this.klar = true;
  }
  himmel() {
    this.S = new THREE.Scene(); this.kamS = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    const n = 520, pos = new Float32Array(n * 3), st = new Float32Array(n); let f = 7; const t = () => (f = (f * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < n; i++) { pos[i * 3] = t() * 2 - 1; pos[i * 3 + 1] = t() * 2 - 1; st[i] = .35 + Math.pow(t(), 5) * 1.5; }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('st', new THREE.BufferAttribute(st, 1));
    this.stjerner = new THREE.ShaderMaterial({
      uniforms: { uT: { value: 1 } }, transparent: true, depthTest: false, depthWrite: false, blending: THREE.AdditiveBlending,
      vertexShader: 'attribute float st;varying float s;uniform float uT;void main(){s=st;gl_Position=vec4(position,1.);gl_PointSize=(1.+st*1.1)*uT;}',
      fragmentShader: 'varying float s;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(vec3(.75,.85,1.)*s*.5*smoothstep(.5,.1,d),1.);}'
    });
    const p = new THREE.Points(g, this.stjerner); p.frustumCulled = false; this.S.add(p);
  }
  bygg() {
    // Sola
    this.solU = { uTid: { value: 0 }, uOye: { value: V() } };
    this.A.add(new THREE.Mesh(new THREE.SphereGeometry(SR, 64, 40), new THREE.ShaderMaterial({
      uniforms: this.solU,
      vertexShader: 'varying vec3 p;varying vec3 w;void main(){p=normalize(position);w=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: `precision highp float;varying vec3 p;varying vec3 w;uniform float uTid;uniform vec3 uOye;${STOEY}
      void main(){float t=uTid*.12;float n=stoey(p*7.+t)*.5+stoey(p*16.-t*1.7)*.3+stoey(p*34.+t*2.)*.2;float m=max(dot(p,normalize(uOye-w)),0.);
      vec3 c=mix(vec3(1.,.50,.10),vec3(1.,.90,.55),smoothstep(.05,.9,m*.75+n*.4));c+=pow(m,2.)*.16+pow(1.-m,3.)*vec3(.5,.18,.02);gl_FragColor=vec4(c*(.86+n*.28),1.);}`
    })));
    this.solK = this.A.children.at(-1);
    this.glo = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.ShaderMaterial({
      uniforms: this.solU, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      vertexShader: 'varying vec2 q;void main(){q=position.xy*2.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: `precision highp float;varying vec2 q;uniform float uTid;${STOEY}
      void main(){float r=length(q);if(r>1.)discard;float a=atan(q.y,q.x);float s=stoey(vec3(cos(a)*3.5,sin(a)*3.5,uTid*.10));
      float g=.62*exp(-r*7.5)+.20*exp(-r*3.)*(.65+.7*s);g*=smoothstep(1.,.5,r);gl_FragColor=vec4(vec3(1.,.66,.26)*g,1.);}`
    })); this.glo.scale.setScalar(SR * 13); this.A.add(this.glo);
    // Banen: båndet formes i skyggeleggeren
    const N = 480, pos = new Float32Array((N + 1) * 6), idx = [];
    for (let i = 0; i <= N; i++) { for (const s of [0, 1]) { const k = (i * 2 + s) * 3; pos[k] = i / N * 2 * Math.PI; pos[k + 1] = s * 2 - 1; } if (i < N) idx.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 2, i * 2 + 1, i * 2 + 3); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setIndex(idx);
    const lag = ring => {
      const u = { uE: { value: .13 }, uB: { value: .012 }, uPlass: { value: 3 }, uJord: { value: 3 }, uFarge: { value: V(1, .8, .4) }, uRing: { value: ring }, uSyn: { value: 1 }, uHale: { value: 1 } };
      const m = new THREE.Mesh(g, new THREE.ShaderMaterial({
        uniforms: u, side: THREE.DoubleSide, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
        vertexShader: `varying float a;varying float s;uniform float uE,uB,uRing;void main(){a=position.x;s=position.y;
          vec2 q=uRing>.5?vec2(cos(a)-uE,sin(a)):(1.-uE*uE)/(1.+uE*cos(a))*vec2(cos(a),sin(a));q+=vec2(cos(a),sin(a))*s*uB;
          gl_Position=projectionMatrix*modelViewMatrix*vec4(q.x,0.,-q.y,1.);}`,
        fragmentShader: `precision highp float;varying float a;varying float s;uniform float uPlass,uJord,uRing,uSyn,uHale;uniform vec3 uFarge;
          float av(float x,float y){return abs(mod(x-y+9.42477796,6.2831853)-3.14159265);}
          void main(){float k=1.-smoothstep(.25,1.,abs(s));if(uRing>.5){float d=step(.5,fract(a*19.1));gl_FragColor=vec4(vec3(.35,.5,.62)*k*d*uSyn,1.);return;}
          float som=smoothstep(.62,.30,av(a,uPlass));float bak=mod(uJord-a+6.2831853,6.2831853);
          vec3 c=vec3(.30,.47,.62)*(.75+uHale*.9*exp(-bak*1.8));c=mix(c,uFarge*1.25,som);gl_FragColor=vec4(c*k*uSyn,1.);}`
      })); m.renderOrder = -1; this.A.add(m); return u;
    };
    this.ringU = lag(1); this.baneU = lag(0); this.ringU.uB.value = .0045;
    // Lyset fra sola til jorda
    const sg = this.straaleG = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.BufferAttribute(new Float32Array(12), 3)); sg.setAttribute('uv', new THREE.BufferAttribute(new Float32Array([0, -1, 0, 1, 1, -1, 1, 1]), 2)); sg.setIndex([0, 1, 2, 2, 1, 3]);
    this.straaleU = { uTid: this.solU.uTid, uStyrke: { value: .3 }, uFarge: { value: V(1, .8, .4) } };
    const sm = new THREE.Mesh(sg, new THREE.ShaderMaterial({
      uniforms: this.straaleU, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending,
      vertexShader: 'varying vec2 q;void main(){q=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: `precision highp float;varying vec2 q;uniform float uTid,uStyrke;uniform vec3 uFarge;${STOEY}
        void main(){float t=1.-abs(q.y);float n=stoey(vec3(q.y*2.5,q.x*2.2-uTid*.9,1.))*.3+.8;gl_FragColor=vec4(uFarge*smoothstep(0.,1.,t)*n*uStyrke*smoothstep(0.,.3,q.x),1.);}`
    })); sm.frustumCulled = false; this.A.add(sm);
    // Aksen
    const mat = this.akseM = new THREE.MeshBasicMaterial({ color: 0xbff0d4 });
    this.akse = new THREE.Group(); const st = new THREE.Mesh(new THREE.CylinderGeometry(.0045, .0045, JR * 3.5, 10), mat), sp = new THREE.Mesh(new THREE.ConeGeometry(.013, .036, 14), mat); sp.position.y = JR * 1.75 + .012; this.akse.add(st, sp); this.A.add(this.akse); this.sm = sm;
  }
  maal() {
    const { clientWidth: W, clientHeight: H } = this.el; if (!W || !H) return;
    this.W = W; this.H = H; this.r.setPixelRatio(this.tetthet); this.r.setSize(W, H, false); this.stjerner.uniforms.uT.value = this.tetthet;
    const hoy = this.hoy = W / H < 1.25;                                          // stablet på smale skjermer
    if (hoy) { const h1 = H * .45; this.a = { x: 0, y: 0, w: W, h: h1 }; this.b = { x: -W * .115, y: h1 + 34, w: W, h: H - h1 - 34 }; }
    else { const m = klem(W * .1, 96, 136), v = (W - m) * .53; this.a = { x: 0, y: 0, w: v, h: H }; this.b = { x: v + m, y: 0, w: W - v - m, h: H }; }
    this.el.style.setProperty('--midt-x', (hoy ? W / 2 : (this.a.w + this.b.x) / 2) + 'px'); this.el.style.setProperty('--midt-y', (hoy ? this.a.h + 6 : 0) + 'px');
    for (const [k, q] of [[this.kamA, this.a], [this.kamB, this.b]]) { k.aspect = q.w / q.h; k.setViewOffset(q.w, q.h, -q.x, -q.y, W, H); }
    this.skitten = true;
  }
  dragging() {
    let hvem = null, x = 0, y = 0;
    this.el.addEventListener('pointerdown', ev => {
      if (ev.target.closest('button,input,a') || ev.button > 0) return;
      const q = this.el.getBoundingClientRect(), px = ev.clientX - q.left, py = ev.clientY - q.top; x = ev.clientX; y = ev.clientY;
      hvem = this.hoy ? (py > this.b.y ? 'b' : 'a') : (px > this.b.x ? 'b' : 'a'); this.el.setPointerCapture(ev.pointerId);
    });
    this.el.addEventListener('pointermove', ev => {
      if (!hvem) return; const dx = ev.clientX - x, dy = ev.clientY - y; x = ev.clientX; y = ev.clientY; this.skitten = true;
      if (hvem === 'b') { const k = 110 / Math.min(this.b.w, this.b.h); this.maalblikk.lon -= dx * k; this.maalblikk.lat = klem(this.maalblikk.lat + dy * k, 5, 88); }
      else { this.dra.az -= dx * .3; this.dra.el = klem(this.dra.el + dy * .25, -28, 45); }
    });
    for (const e of ['pointerup', 'pointercancel', 'lostpointercapture']) this.el.addEventListener(e, () => { hvem = null; });
  }
  nullstillBlikk() { this.dra = { az: 0, el: 0 }; this.maalblikk = { lon: -38, lat: 57 }; }

  tegn(dt, s) {
    if (!this.klar || !this.W) return;
    this.tid += this.rolig ? 0 : dt; this.solU.uTid.value = this.tid; this.spinn = (this.spinn + (this.rolig ? 0 : dt * 26)) % 360;
    this.vis.e = demp(this.vis.e, s.ekte ? 1 : 8, 5, dt); this.vis.h = demp(this.vis.h, s.ekte ? 1 : 6, 5, dt);
    const b = s.bane, e = b.e * this.vis.e, hel = (23.3 + (b.helning - 23.3) * this.vis.h) * RAD;
    const plass = b.plass * RAD, ny = (s.lengde - 90 + b.plass) * RAD, R = v => (1 - e * e) / (1 + e * Math.cos(v));
    const sted = v => V(R(v) * Math.cos(v), 0, -R(v) * Math.sin(v)), jord = sted(ny), sommer = sted(plass), vinter = sted(plass + Math.PI);
    const mot = V(-Math.cos(plass), 0, Math.sin(plass));                             // mot sola ved midtsommer
    const akse = V(mot.x * Math.sin(hel), Math.cos(hel), mot.z * Math.sin(hel));
    const q = sommersol(b), c = farge(q, s.co2).map(v => v / 255);

    // Kamera til venstre
    const lukk = s.fokus === 'helning', T = Math.tan(15 * RAD), as = this.a.w / this.a.h, smal = this.hoy;
    const mål = lukk
      ? { x: jord.x - mot.x * -.03, z: jord.z - mot.z * -.03, az: Math.atan2(Math.sign(Math.cos(plass) || 1) * Math.sin(plass), Math.sign(Math.cos(plass) || 1) * Math.cos(plass)) / RAD, el: 13, y: JR * .16, d: Math.max(JR * (smal ? 2.35 : 2.28) / T, JR * 2.9 / (T * as)) }
      : (() => { const el = (smal ? { e: 41, plass: 32, oversikt: 34 } : { e: 52, plass: 34, oversikt: 36 })[s.fokus] || 36, hb = smal ? 1.24 : 1.27, hh = Math.sin(el * RAD) * .98 + (smal ? .22 : .26); return { x: -e * .92, y: 0, z: 0, az: 0, el, d: Math.max(hb / (T * as), hh / T) + .35 }; })();
    if (lukk) mål.az += 20 * Math.sign(mot.x * Math.cos(mål.az * RAD) - mot.z * Math.sin(mål.az * RAD));
    const S = this.syn ||= { ...mål }; const f = this.rolig ? 30 : 3.4;
    for (const k of ['x', 'y', 'z', 'el', 'd']) S[k] = demp(S[k], mål[k], f, dt); S.az += vinkel(S.az, mål.az) * (1 - Math.exp(-f * dt));
    const az = (S.az + this.dra.az) * RAD, el = klem(S.el + this.dra.el, 2, 88) * RAD, KA = this.kamA;
    KA.position.set(S.x + Math.sin(az) * Math.cos(el) * S.d, S.y + Math.sin(el) * S.d, S.z + Math.cos(az) * Math.cos(el) * S.d); KA.lookAt(S.x, S.y, S.z); KA.updateMatrixWorld();
    this.solU.uOye.value.copy(KA.position); this.glo.quaternion.copy(KA.quaternion);

    // Bane, akse og jord
    this.baneU.uE.value = this.ringU.uE.value = e; this.baneU.uPlass.value = plass; this.baneU.uJord.value = ny; this.baneU.uFarge.value.set(...c); this.baneU.uB.value = lukk ? .004 : .0125;
    this.baneU.uHale.value = demp(this.baneU.uHale.value, s.gaar ? 1 : 0, 3, dt); this.ringU.uSyn.value = demp(this.ringU.uSyn.value, s.fokus === 'e' ? 1 : 0, 4, dt);
    // I nærbildet av aksen er sola langt utenfor bildet
    this.fjern = demp(this.fjern ?? 1, lukk ? 0 : 1, lukk ? 9 : 3, dt); const F = this.fjern; for (const m of [this.solK, this.glo, this.sm]) m.visible = F > .03; this.solK.scale.setScalar(Math.max(.01, F)); this.glo.scale.setScalar(SR * 13 * Math.max(.01, F)); this.baneU.uSyn.value = F;
    const L = this.liten, qz = new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), akse), qs = new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), this.spinn * RAD);
    L.gruppe.position.copy(jord); L.gruppe.quaternion.copy(qz).multiply(qs); L.gruppe.updateMatrixWorld();
    this.akse.position.copy(jord); this.akse.quaternion.copy(qz);
    const forskyv = klem((478 - q) * .5, -24, 34) + s.is * 16 - (s.co2 > 300 ? 9 : 0);
    const dek = Math.asin(Math.sin(b.helning * RAD) * Math.sin(s.lengde * RAD)), r2 = avstand(b, s.lengde) ** 2;
    for (const k of [L, this.stor]) { const u = k.u; u.uIs.value = s.is; u.uHav.value = havfall(s.is) || s.is * 130; u.uHav.value = s.is * 130; u.uDag.value = s.dag; u.uForskyv.value = forskyv; u.uDek.value = dek; u.uR2.value = r2; u.uVarme.value = klem((q - grense(s.co2)) / (q > grense(s.co2) ? 90 : 35), -1, 1); }
    L.u.uLys.value.copy(jord).negate().normalize(); L.u.uOye.value.copy(KA.position); L.u.uVend.value.setFromMatrix4(L.gruppe.matrixWorld);
    L.u.uRing.value = demp(L.u.uRing.value, lukk ? 1 : 0, 5, dt);
    // Lysstrålen
    const lengde = jord.length(), ret = jord.clone().normalize(), tv = V().crossVectors(ret, V().subVectors(KA.position, jord.clone().multiplyScalar(.5))).normalize();
    const p = this.straaleG.attributes.position, A = ret.clone().multiplyScalar(SR * .8), B = ret.clone().multiplyScalar(lengde - JR * .5), br = [SR * .62, JR * .98];
    [[A, -br[0]], [A, br[0]], [B, -br[1]], [B, br[1]]].forEach(([o, w], i) => p.setXYZ(i, o.x + tv.x * w, o.y + tv.y * w, o.z + tv.z * w)); p.needsUpdate = true;
    const somlys = Math.max(0, Math.cos((s.lengde - 90) * RAD)); this.straaleU.uStyrke.value = (.12 + .34 * somlys * klem((q - 410) / 90, .2, 1.7)) * F;
    this.straaleU.uFarge.value.set(1, .74, .36);

    // Kloden til høyre
    const Q = this.blikk, M = this.maalblikk; Q.lon += (M.lon - Q.lon) * (1 - Math.exp(-9 * dt)); Q.lat += (M.lat - Q.lat) * (1 - Math.exp(-9 * dt));
    const KB = this.kamB, la = Q.lat * RAD, lo = Q.lon * RAD, TB = Math.tan(12 * RAD), db = 1 / Math.sin(Math.atan(Math.min(TB, TB * this.b.w / this.b.h) * (smal ? .97 : .90)));
    KB.position.set(Math.cos(la) * Math.cos(lo) * db, Math.sin(la) * db, -Math.cos(la) * Math.sin(lo) * db); KB.lookAt(0, 0, 0); KB.updateMatrixWorld();
    const G = this.stor; G.gruppe.updateMatrixWorld(); G.u.uOye.value.copy(KB.position); G.u.uVend.value.identity(); G.u.uLys.value.set(-.42, .46, .78).normalize().applyQuaternion(KB.quaternion);

    this.r.clear(); this.r.render(this.S, this.kamS); this.r.clearDepth(); this.r.render(this.A, KA); this.r.clearDepth(); this.r.render(this.B, KB);
    this.pynt(s, { e, hel, akse, mot, jord, sommer, vinter, lukk, q, c, b });
  }

  // ── Merker og streker ────────────────────────────────────────────────────
  pkt(v, kam) { const p = v.clone().project(kam); return [(p.x + 1) / 2 * this.W, (1 - p.y) / 2 * this.H, p.z]; }
  merke(navn, xy, html, kl = '') {
    let m = this.merker.get(navn); if (!m) { m = document.createElement('span'); this.lag.append(m); this.merker.set(navn, m); }
    if (!xy) { m.classList.remove('syn'); return m; }
    if (m.innerHTML0 !== html) m.innerHTML = m.innerHTML0 = html; const k = 'syn ' + kl; if (m.className !== k) m.className = k;
    const w = m.offsetWidth / 2, x = klem(xy[0], w + 6, this.W - w - 6); m.style.transform = `translate(${x.toFixed(1)}px,${xy[1].toFixed(1)}px) translate(-50%,-50%)`; return m;
  }
  strek(navn, d, kl = '') {
    let p = this.streker.get(navn); if (!p) { p = document.createElementNS(NS, 'path'); this.svg.append(p); this.streker.set(navn, p); }
    p.setAttribute('d', d || ''); p.setAttribute('class', kl);
  }
  pynt(s, o) {
    const K = this.kamA, P = v => this.pkt(v, K), D = pts => 'M' + pts.map(p => p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join('L'), { lukk, b } = o, tett = this.hoy;
    const navn = s.navn !== false;
    if (!lukk) {
      // Nærmest og lengst fra sola
      const n = V(1 - o.e, 0, 0), l = V(-1 - o.e, 0, 0), viserKm = navn && (s.fokus === 'e' || s.fokus === 'plass');
      this.strek('n', viserKm ? D([P(V(SR * 1.15, 0, 0)), P(V(1 - o.e - .02, 0, 0))]) : '', 'maal'); this.strek('l', viserKm ? D([P(V(-SR * 1.15, 0, 0)), P(V(-1 - o.e + .02, 0, 0))]) : '', 'maal');
      const pn = P(V((SR + 1 - o.e) / 2, 0, 0)), pl = P(V((-SR - 1 - o.e) / 2, 0, 0));
      const dyr = (v, t) => `${b.e < .003 ? '' : t}<b>${fmt(v)} mill. km</b>`;
      this.merke('n', viserKm && [pn[0], pn[1] + (tett ? 17 : 21)], dyr(naer(b), 'nærmest'), 'km'); this.merke('l', viserKm && [pl[0], pl[1] + (tett ? 17 : 21)], dyr(fjern(b), 'lengst unna'), 'km');
      // Midtsommer og midtvinter i nord
      const ps = P(o.sommer), pv = P(o.vinter), her = o.jord.distanceTo(o.sommer) < .36, ring = (s.fokus === 'plass' || s.fokus === 'oversikt') && Math.sin(o.hel) * JR * 1.85, over = (p => [p[0], p[1] - (ring ? 13 : 0)])(P(V(o.jord.x, JR * (ring ? 1.85 * Math.cos(o.hel) : 2.2), o.jord.z - (ring || 0)))), linje = P(V())[1], derv = o.jord.distanceTo(o.vinter) < .36;
      const R = Math.abs(P(V(0, JR, 0))[1] - P(V())[1]);
      this.strek('so', her ? '' : `M${ps[0] - 5} ${ps[1]}a5 5 0 1 0 10 0a5 5 0 1 0-10 0`, 'punkt'); this.strek('vi', derv || s.fokus === 'plass' && !s.gaar ? '' : `M${pv[0] - 4} ${pv[1]}a4 4 0 1 0 8 0a4 4 0 1 0-8 0`, 'punkt svak');
      const utenfor = p => [p[0], p[1] + (p[1] > linje + 6 ? 19 : -19)], som = her ? over : utenfor(ps), vin = derv ? over : utenfor(pv);
      this.merke('so', navn && som, 'Midtsommer i nord', 'aarstid'); this.merke('vi', navn && !tett && this.W > 900 && !(vin[0] < 370 && vin[1] > this.H - 60) && vin, 'Midtvinter i nord', 'aarstid svak');
      // Aksen dreier rundt som en snurrebass
      if (s.fokus === 'plass' || s.fokus === 'oversikt') {
        const h = Math.cos(o.hel) * JR * 1.85, r = Math.sin(o.hel) * JR * 1.85, pts = []; for (let i = 0; i <= 40; i++) { const a = i / 40 * 2 * Math.PI; pts.push(P(V(o.jord.x + Math.cos(a) * r, h, o.jord.z + Math.sin(a) * r))); }
        this.strek('kj', D(pts), 'kjegle');
      } else this.strek('kj', '');
      for (const k of ['lodd', 'bue', 's0', 's1', 's2', 's3', 's4']) this.strek(k, ''); this.merke('gr', null); this.merke('br', null);
    } else {
      for (const k of ['n', 'l', 'so', 'vi', 'kj']) this.strek(k, ''); for (const k of ['n', 'l', 'so', 'vi']) this.merke(k, null);
      const j = o.jord, L = JR * 1.72, topp = V(j.x, L, j.z), bue = []; for (let i = 0; i <= 16; i++) { const a = o.hel * i / 16; bue.push(P(V(j.x + o.mot.x * Math.sin(a) * L * .92, Math.cos(a) * L * .92, j.z + o.mot.z * Math.sin(a) * L * .92))); }
      this.strek('lodd', D([P(V(j.x, -L, j.z)), P(topp)]), 'lodd'); this.strek('bue', D(bue), 'bue');
      const m = P(V(j.x + o.mot.x * Math.sin(o.hel / 2) * L * 1.12, Math.cos(o.hel / 2) * L * 1.12, j.z + o.mot.z * Math.sin(o.hel / 2) * L * 1.12)); this.merke('gr', m, fmt(b.helning, 1) + '°', 'stor');
      // Solstrålene kommer parallelt inn
      [-.95, -.48, 0, .48, .95].forEach((y, i) => { const st = JR * 2.75, sl = Math.sqrt(1 - y * y * .98) * JR + JR * .16, a = P(V(j.x + o.mot.x * st, y * JR, j.z + o.mot.z * st)), z = P(V(j.x + o.mot.x * sl, y * JR, j.z + o.mot.z * sl)), t = Math.sign(z[0] - a[0]) || 1; this.strek('s' + i, `${D([a, z])}M${z[0] - 8 * t} ${z[1] - 5}L${z[0]} ${z[1]}L${z[0] - 8 * t} ${z[1] + 5}`, 'sol'); });
      const t = soltimer(b), tt = Math.floor(t), mi = Math.round((t - tt) * 60 / 5) * 5, sg = Math.sign(P(j)[0] - P(V(j.x + o.mot.x, 0, j.z + o.mot.z))[0]) || 1, pj = P(j), Rp = Math.abs(P(V(j.x, JR, j.z))[1] - pj[1]);
      const bw = (this.merker.get('br')?.offsetWidth || 170) / 2;
      this.merke('br', [pj[0] + sg * (Rp * 1.1 + bw + 8), pj[1] - Rp * (tett ? .1 : .5)], `<i></i>65° N ved midtsommer<b>${tett ? 'sol i' : 'sola er oppe i'} ${mi === 60 ? tt + 1 : tt} t${mi && mi !== 60 ? ' ' + mi + ' min' : ''}</b>`, 'km bred');
    }
    // Steder på kloden
    for (const [n, la, lo] of [['Norge', 61, 9], ['Canada', 56, -100], ...(this.sted ? [this.sted] : [])]) {
      const v = V(Math.cos(la * RAD) * Math.cos(lo * RAD), Math.sin(la * RAD), -Math.cos(la * RAD) * Math.sin(lo * RAD)), foran = v.dot(this.kamB.position.clone().normalize()) > .32;
      const mål = this.sted?.[0] === n; this.merke(mål ? 'mål' : n, foran && navn && this.pkt(v.multiplyScalar(1.02), this.kamB), mål ? `<i></i>${n}` : n, mål ? 'maalsted' : 'sted');
    }
    if (!this.sted) this.merke('mål', null);
  }
}
