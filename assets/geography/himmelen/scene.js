/* Ett lerret med to utsnitt: rommet til venstre og himmelen over personen til høyre. Merker og streker ligger over i HTML og SVG. */
import * as THREE from '/assets/geography/romlab-vendor/three-0.165.0.module.min.js';
import { RAD, klem, mod, fmt, hoyde, himmelpunkt, deklinasjon, halvdag } from './astro.js?v=1';
import { Rom, lengdeRet } from './rom.js?v=1';
import { Bakke } from './bakke.js?v=1';
import { R } from './landskap.js?v=1';

THREE.ColorManagement.enabled = false;
const NS = 'http://www.w3.org/2000/svg', V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
/* Månen slik den ser ut: fase 0 er nymåne. */
export function fasebane(f, r, sorv) { const c = Math.cos(f * RAD), h = mod(f, 360) < 180 !== !!sorv, k = Math.abs(c) * r; return `M0 ${-r}A${r} ${r} 0 0 ${h ? 1 : 0} 0 ${r}A${k.toFixed(2)} ${r} 0 0 ${(c > 0) === h ? 0 : 1} 0 ${-r}Z`; }

export class Scene {
  constructor(el, rolig) {
    this.el = el; this.rolig = rolig; const r = this.r = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    r.outputColorSpace = THREE.LinearSRGBColorSpace; r.autoClear = false; r.setClearColor(0x070f1c, 1); r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap; r.shadowMap.autoUpdate = false;
    this.lerret = r.domElement; this.lerret.setAttribute('aria-hidden', 'true'); el.prepend(this.lerret); this.tetthet = Math.min(devicePixelRatio || 1, 2);
    this.svg = el.querySelector('svg.strek'); this.lag = el.querySelector('.merker'); this.merker = new Map(); this.streker = new Map(); this.kikkert = el.querySelector('#kikkert canvas');
    this.rom = new Rom(rolig); this.bakke = new Bakke(rolig); this.stjerner(); this.naermaane(); this.dragging(); new ResizeObserver(() => this.maal()).observe(el); this.maal();
  }
  async last() { await this.rom.last(Math.min(8, this.r.capabilities.getMaxAnisotropy()), innerWidth * this.tetthet > 1000); this.klar = true; }
  stjerner() {
    this.Sb = new THREE.Scene(); this.kamS = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); const n = 520, pos = new Float32Array(n * 3), st = new Float32Array(n); let f = 7; const t = () => (f = (f * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < n; i++) { pos[i * 3] = t() * 2 - 1; pos[i * 3 + 1] = t() * 2 - 1; st[i] = .35 + Math.pow(t(), 5) * 1.5; } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('st', new THREE.BufferAttribute(st, 1));
    this.stM = new THREE.ShaderMaterial({ uniforms: { uT: { value: 1 } }, transparent: true, depthTest: false, depthWrite: false, blending: THREE.AdditiveBlending, vertexShader: 'attribute float st;varying float s;uniform float uT;void main(){s=st;gl_Position=vec4(position,1.);gl_PointSize=(1.+st*1.1)*uT;}', fragmentShader: 'varying float s;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(vec3(.75,.85,1.)*s*.42*smoothstep(.5,.1,d),1.);}' });
    const p = new THREE.Points(g, this.stM); p.frustumCulled = false; this.Sb.add(p);
  }
  naermaane() {
    this.Sm = new THREE.Scene(); this.kamM = new THREE.OrthographicCamera(-1.32, 1.32, 1.32, -1.32, .1, 20); const m = this.bakke.maaM.clone(); this.mU2 = m.uniforms; m.uniforms.tM = this.bakke.maaU.tM; m.transparent = false; this.mm = new THREE.Mesh(new THREE.SphereGeometry(1, 64, 40), m); this.Sm.add(this.mm);
  }
  maal() {
    const { clientWidth: W, clientHeight: H } = this.el; if (!W || !H) return; this.W = W; this.H = H; this.r.setPixelRatio(this.tetthet); this.r.setSize(W, H, false); this.stM.uniforms.uT.value = this.bakke.stU.uT.value = this.tetthet;
    const hoy = this.hoy = W / H < 1.2; if (hoy) { const h1 = Math.round(H * .43); this.a = { x: 0, y: 20, w: W, h: h1 - 20 }; this.b = { x: 0, y: h1, w: W, h: H - h1 }; } else { const v = Math.round(W * .455); this.a = { x: 0, y: 0, w: v, h: H }; this.b = { x: v, y: 0, w: W - v, h: H }; }
    for (const [k, v] of [['--bx', this.b.x], ['--by', this.b.y]]) this.el.style.setProperty(k, v + 'px'); if (this.sist) this.tegn(0, ...this.sist);
  }
  dragging() {
    let hvem = null, x = 0, y = 0; const el = this.el;
    el.addEventListener('pointerdown', ev => {
      if (ev.target.closest('button,input,a') || ev.button > 0) return; const q = el.getBoundingClientRect(), px = ev.clientX - q.left, py = ev.clientY - q.top; x = ev.clientX; y = ev.clientY;
      hvem = (this.hoy ? py > this.b.y : px > this.b.x) ? 'b' : 'a'; if (hvem === 'a' && this.kup && Math.hypot(px - this.kup[0], py - this.kup[1]) < Math.max(26, this.kup[2] * 1.5)) hvem = 'k'; el.setPointerCapture(ev.pointerId);
    });
    el.addEventListener('pointermove', ev => {
      const q = el.getBoundingClientRect(), px = ev.clientX - q.left, py = ev.clientY - q.top; if (!hvem) { el.classList.toggle('grip', !!this.kup && ev.pointerType === 'mouse' && Math.hypot(px - this.kup[0], py - this.kup[1]) < Math.max(22, this.kup[2] * 1.4)); return; }
      const dx = ev.clientX - x, dy = ev.clientY - y; x = ev.clientX; y = ev.clientY;
      if (hvem === 'k') { const br = this.breddeVed(px, py); if (br !== null) this.vedBredde?.(br); }
      else if (hvem === 'a') { this.rom.dra.az -= dx * .35; this.rom.dra.el = klem(this.rom.dra.el + dy * .3, -45, 55); }
      else if (this.bakke.oye > .5) { const B = this.bakke.blikk, k = this.bakke.kam.fov / this.b.h; B.fritt = true; B.az = mod(B.az - dx * k * 1.3, 360); B.el = klem(B.el + dy * k, -4, 88); }
      else { this.bakke.dra.az -= dx * .35; this.bakke.dra.el = klem(this.bakke.dra.el + dy * .3, -20, 70); }
    });
    for (const e of ['pointerup', 'pointercancel', 'lostpointercapture']) el.addEventListener(e, () => { hvem = null; });
  }
  // Breddegraden under pekeren når kuppelen dras over kloden
  breddeVed(px, py) {
    const o = this.rom.o, K = this.rom.kam; if (!o) return null; const d = V((px - this.a.x) / this.a.w * 2 - 1, 1 - (py - this.a.y) / this.a.h * 2, .5).unproject(this.romK()).sub(K.position).normalize(), c = K.position.clone().sub(o.jord), b = c.dot(d), k = c.lengthSq() - 1, D = b * b - k, p = c.addScaledVector(d, D > 0 ? -b - Math.sqrt(D) : -b).normalize(); return klem(Math.asin(klem(p.dot(o.P), -1, 1)) / RAD, -90, 90);
  }
  romK() { return this.rom.kam; }
  nullstill() { this.rom.dra = { az: 0, el: 0 }; this.bakke.nullstill(); }
  utsnitt(b) { const H = this.H; this.r.setViewport(b.x, H - b.y - b.h, b.w, b.h); this.r.setScissor(b.x, H - b.y - b.h, b.w, b.h); this.r.setScissorTest(true); }
  tegn(dt, s, q) {
    if (!this.klar || !this.W) return; this.sist = [s, q]; const { r, a, b } = this;
    this.rom.kam.aspect = a.w / a.h; const o = this.rom.tegn(dt, s, q, a); this.bakke.oppdater(dt, s, q); this.bakke.kamera(dt, s, q, b, a);
    if (s.bakke.kikkert) this.tegnKikkert(s, q);
    r.setScissorTest(false); r.setViewport(0, 0, this.W, this.H); r.clear(); r.render(this.Sb, this.kamS);
    this.utsnitt(a); r.clearDepth(); r.render(this.rom.S, this.rom.kam); this.utsnitt(b); r.clearDepth(); r.shadowMap.needsUpdate = this.nySkygge(s, q); r.render(this.bakke.S, this.bakke.kam); r.setScissorTest(false);
    this.pynt(s, q, o);
  }
  // Skyggene regnes ut på nytt bare når sola, landskapet eller personen har endret seg
  nySkygge(s, q) { const B = this.bakke, n = [...q.sol.map(v => v.toFixed(4)), s.sted.land, (s.bakke.landdag ?? s.dag).toFixed(1), B.snu.toFixed(1), B.oye > .5].join(), ny = n !== this.skyggeNaa || this.skyggeRest > 0; if (n !== this.skyggeNaa) this.skyggeRest = 3; else this.skyggeRest--; this.skyggeNaa = n; return ny; }
  tegnKikkert(s, q) {
    const n = Math.round(Math.min(150 * this.tetthet, this.W * this.tetthet, this.H * this.tetthet)), k = n / this.tetthet, m = V(...q.maane), alt = hoyde(q.sol), dag = this.bakke.maaU.uDag.value, U = this.mU2, u = this.bakke.maaU; const naa = [n, m.x.toFixed(3), m.y.toFixed(3), m.z.toFixed(3), q.belyst.toFixed(3), dag.toFixed(2), s.br.toFixed(1), q.lst.toFixed(0)].join(); if (naa === this.kikkertNaa) return; this.kikkertNaa = naa;                 // tegnes bare når månen eller lyset har endret seg
    if (this.kikkert.width !== n) this.kikkert.width = this.kikkert.height = n;
    U.uLys.value.copy(u.uLys.value); U.uDag.value = dag * .8; U.uDagF.value.copy(u.uDagF.value); U.uUnder.value = 0; this.mm.quaternion.copy(this.bakke.maane.quaternion); U.uVend.value.copy(u.uVend.value);
    const K = this.kamM; K.position.copy(m).multiplyScalar(-6); K.up.set(0, 1, 0); K.lookAt(0, 0, 0); K.updateMatrixWorld();
    this.r.setScissorTest(false); this.r.setViewport(0, 0, k, k); this.r.setClearColor(new THREE.Color(.03 + dag * .32, .05 + dag * .47, .11 + dag * .68), 1); this.r.clear(); this.r.render(this.Sm, K); this.r.setClearColor(0x070f1c, 1);
    this.kikkert.getContext('2d').drawImage(this.lerret, 0, this.lerret.height - n, n, n, 0, 0, n, n);
  }

  // ── Merker og streker ──────────────────────────────────────────────────────
  pa(v) { const p = v.clone().project(this.rom.kam); return [this.a.x + (p.x + 1) / 2 * this.a.w, this.a.y + (1 - p.y) / 2 * this.a.h, p.z]; }
  pb(v) { const p = v.clone().project(this.bakke.kam); return [this.b.x + (p.x + 1) / 2 * this.b.w, this.b.y + (1 - p.y) / 2 * this.b.h, p.z]; }
  merke(navn, xy, html, kl = '', i = this.b) {
    let m = this.merker.get(navn); if (!m) { m = document.createElement('span'); this.lag.append(m); this.merker.set(navn, m); m.ny = true; } if (!xy) { m.classList.remove('syn'); return m; }
    if (m.innhold !== html) m.innerHTML = m.innhold = html; const k = 'syn ' + kl; if (m.className !== k) { m.className = k; m.b0 = 0; } if (!m.b0 || m.b1 !== html) { m.b0 = m.offsetWidth / 2; m.h0 = m.offsetHeight / 2; m.b1 = html; }
    const x = klem(xy[0], i.x + m.b0 + 5, i.x + i.w - m.b0 - 5), y = klem(xy[1], i.y + m.h0 + 3, i.y + i.h - m.h0 - 3); m.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(-50%,-50%)`; return m;
  }
  strek(navn, d, kl = '') { let p = this.streker.get(navn); if (!p) { if (!d) return; p = document.createElementNS(NS, 'path'); this.svg.append(p); this.streker.set(navn, p); } if (p.d0 !== d) p.setAttribute('d', p.d0 = d || ''); if (p.k0 !== kl) p.setAttribute('class', p.k0 = kl); }
  pynt(s, q, o) {
    const { a, b } = this, D = pts => 'M' + pts.map(p => p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join('L'), vis = o.vis, brukt = new Set(), m = (n, ...r) => { brukt.add(n); this.merke(n, ...r); }, st = (n, d, k) => { if (d) { brukt.add('/' + n); this.strek(n, d, k); } }, tett = this.hoy, rolig = this.rom.syn.g > .35;
    const jp = this.pa(o.jord), Rj = Math.hypot(...[0, 1].map(i => this.pa(o.jord.clone().add(V(0, 1, 0).applyQuaternion(this.rom.kam.quaternion)))[i] - jp[i]));
    // Sollyset kommer parallelt inn fra venstre
    if (vis !== 'klode' && vis !== 'maane' && vis !== 'bane' && !rolig) m('lys', [a.x, a.y + a.h - 18], 'sollys →', 'gul', a);
    if ((vis === 'klode' || vis === 'maane') && !rolig && !s.ekte) {
      const ut = [-.78, -.26, .26, .78], len = vis === 'klode' ? 1.18 : 1.5, retn = o.sol, opp = V(0, 1, 0), kv = V().crossVectors(this.rom.kam.getWorldDirection(V()), retn).normalize(), venstre = vis === 'maane' ? 1.55 : vis === 'klode' ? 1.55 : 1.5, xs = vis === 'klode' ? 1 : 1;
      ut.forEach((k, i) => { const h = vis === 'klode' ? k : k * 1.7, inn = this.pa(o.jord.clone().addScaledVector(kv, h).addScaledVector(retn, vis === 'klode' ? 1.12 + (1 - Math.sqrt(Math.max(0, 1 - h * h))) * -.6 : this.rom.avst + 1.0)), rr = this.pa(o.jord.clone().addScaledVector(kv, h).addScaledVector(retn, (vis === 'klode' ? 1.12 : this.rom.avst + 1) + .5)); const dx = inn[0] - rr[0], dy = inn[1] - rr[1], L = Math.hypot(dx, dy) || 1, e = [dx / L, dy / L], l = klem(L * 1.6, 26, 54), p0 = [inn[0] - e[0] * l, inn[1] - e[1] * l], n = [-e[1], e[0]]; st('l' + i, `${D([p0, inn])}M${(inn[0] - e[0] * 7 + n[0] * 4.5).toFixed(1)} ${(inn[1] - e[1] * 7 + n[1] * 4.5).toFixed(1)}L${inn[0].toFixed(1)} ${inn[1].toFixed(1)}L${(inn[0] - e[0] * 7 - n[0] * 4.5).toFixed(1)} ${(inn[1] - e[1] * 7 - n[1] * 4.5).toFixed(1)}`, 'sol'); if (i === 0) this.lp = p0; if (i === 3) this.lq = p0; });
      const høy = this.lp[1] < this.lq[1] ? this.lp : this.lq; m('lys', [høy[0] + 14, høy[1] - 14], 'sollys', 'gul', a);
    }
    // Kuppelen på kloden er den samme som kuppelen til høyre
    const k0 = this.pa(this.rom.kuppel.position), kp = this.rom.kuppel.position.clone().sub(o.jord).normalize(), foran = kp.dot(this.rom.kam.position.clone().sub(o.jord).normalize()) > .02, kr = Rj * o.ks; this.kup = vis === 'bane' || rolig ? null : [k0[0], k0[1], kr, foran];
    if (this.kup && foran && this.bakke.oye < .02 && !tett && !s.ekte && o.ks > .1) {
      const c = this.pb(V(0, 0, 0)), top = this.pb(V(0, R, 0)), kam = this.bakke.kam, v = V(1, 0, 0).applyQuaternion(kam.quaternion), vk = this.pb(v.clone().multiplyScalar(-R)), rb = c[0] - vk[0], t = 46 * RAD, bunn = [c[0] - rb * .93, c[1] + rb * .10], opp = [c[0] - rb * Math.sin(t), c[1] - rb * Math.cos(t)];
      st('k1', D([[k0[0] + kr * .2, k0[1] - kr * 1.05], opp]), 'kobling'); st('k2', D([[k0[0] + kr * .2, k0[1] + kr * 1.05], bunn]), 'kobling');
    }
    if (vis === 'klode') {
      // Dreieretningen vises rundt aksen
      const P = o.P, e1 = V().crossVectors(P, V(0, 0, 1)).normalize(), e2 = V().crossVectors(P, e1), fram = this.rom.kam.position.clone().sub(o.jord), v0 = Math.atan2(fram.dot(e2), fram.dot(e1)), pts = []; for (let i = 0; i <= 26; i++) { const v = v0 - 2.3 + 4.1 * i / 26; pts.push(this.pa(o.jord.clone().addScaledVector(P, 1.27).addScaledVector(e1, Math.cos(v) * .2).addScaledVector(e2, Math.sin(v) * .2))); }
      const e = pts.at(-1), f = pts.at(-3), w = Math.atan2(e[1] - f[1], e[0] - f[0]); st('drei', D(pts) + [-2.6, 2.6].map(k => `M${(e[0] + Math.cos(w + k) * 7).toFixed(1)} ${(e[1] + Math.sin(w + k) * 7).toFixed(1)}L${e[0].toFixed(1)} ${e[1].toFixed(1)}`).join(''), 'drei');
      if (!foran && !rolig && o.ks > .1) { const r = kr * .8; st('bak', `M${(k0[0] - r).toFixed(1)} ${k0[1].toFixed(1)}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0`, 'bak'); m('sted', [k0[0], k0[1] + kr * .8 + 11], s.stedsnavn, 'svak', a); }
      if (foran && !rolig) m('sted', [k0[0], k0[1] + kr * 1.25 + 11], s.stedsnavn, 'stedet', a);
    }
    if (vis === 'bane' && !rolig) {
      for (const g of this.rom.spok) { const p = this.pa(g.position), naer = Math.abs(mod(g.L - q.lengde + 180, 360) - 180) < 12, bak = g.position.x < -1, rr = Rj * (naer ? 1.55 : 1.15); if (!naer || true) m('sp' + g.L, [p[0], p[1] + (bak ? -rr - 11 : rr + 11)], { 0: '20. mars', 90: '21. juni', 180: '22. september', 270: '21. desember' }[g.L], naer ? 'gul' : 'svak', a); }
    }
    if (vis === 'maane' && !rolig && !s.ekte) {
      for (let i = 0; i < 8; i++) { const f = i * 45, p = this.pa(o.jord.clone().add(lengdeRet(q.lengde + f).multiplyScalar(this.rom.avst + 1.12))), naa = Math.abs(mod(f - s.fase + 180, 360) - 180) < 22.5, r = tett ? 7.5 : 9.5; st('f' + i, `M${p[0] - r} ${p[1]}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0`, naa ? 'fase0 naa' : 'fase0'); this.streker.get('f' + i).removeAttribute('transform'); st('g' + i, f === 0 ? 'M0 0' : f === 180 ? `M${-r} 0a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0` : fasebane(f, r, s.br < 0), 'fase1'); this.streker.get('g' + i).setAttribute('transform', `translate(${p[0].toFixed(1)} ${p[1].toFixed(1)})`); }
    }
    if (vis !== 'klode' && vis !== 'bane' && !rolig) { const mp = this.pa(o.jord.clone().add(o.m)), rm = Rj * this.rom.mrad; if (s.ekte || vis !== 'maane') { m('maa', [mp[0], mp[1] - rm - 13], 'månen', '', a); m('jor', [jp[0], jp[1] + Rj + 14], 'jorda', '', a); } if (s.ekte) { const e = [mp[0] - jp[0], mp[1] - jp[1]]; m('km', [(mp[0] + jp[0]) / 2, (mp[1] + jp[1]) / 2 + 20], '384 000 km', 'gul', a); } }
    for (const x of s.rom.navn || []) if (!rolig && !s.ekte) { const p = this.pa(o.jord.clone().add(x.pos(o, this.rom))); m('n' + x.t, [p[0], p[1]], x.t, 'svak', a); }

    // Høyre side
    const e = this.bakke.oye, inne = e > .5, over = e > .05 && e < .95, B = s.bakke;
    const knapp = p => tett ? p[0] < 212 && p[1] > this.H - 50 : p[0] > b.x + b.w - 150 && p[1] > b.h - 92;                 // under knappene for synsvinkel
    if (!over) {
      for (const [n, x, z] of [['nord', 0, -1], ['øst', 1, 0], ['sør', 0, 1], ['vest', -1, 0]]) { const p = this.pb(inne ? V(x * 10, -.75, z * 10) : V(x * 11.25, -.1, z * 11.25)); m('h' + n, p[2] < 1 && !knapp(p) && (!inne || p[0] > b.x + 20 && p[0] < b.x + b.w - 20) ? p : null, Math.abs(s.br) > 89.5 ? (s.br > 0 ? 'sør' : 'nord') : n, 'himmelr' + (inne ? ' inne' : '')); }
      const alt = hoyde(q.sol), sp = this.pb(V(...q.sol).multiplyScalar(R * .975)), synlig = sp[2] < 1 && sp[0] > b.x && sp[0] < b.x + b.w && sp[1] > b.y - 8;
      if (B.solnavn && synlig && alt > 1) m('solnavn', [sp[0], sp[1] - 26], 'sola', 'gul');
      const solR = Math.abs(this.pb(V(...q.sol).multiplyScalar(R * .975).add(V(0, .46, 0).applyQuaternion(this.bakke.kam.quaternion)))[1] - sp[1]);
      if (B.sollapp && synlig && alt > 0) m('sola', [sp[0], sp[1] - solR - 14], `${fmt(alt)}°`, 'gul');
      if (B.timer) { for (let t = 3; t < 24; t += 3) { const v = V(...himmelpunkt(q.dek, (t - 12) * 15, s.br)), p = this.pb(v.clone().multiplyScalar(R * 1.075)), na = Math.abs(mod(t - s.tid + 12, 24) - 12) < 1.1; const dekt = knapp(p); m('t' + t, v.y > .015 && p[2] < 1 && !na && !dekt ? p : null, String(t).padStart(2, '0'), 'time'); } }
      if (B.arc && !B.arcnavn) { const sv = s.br < -.01; for (const [k, L, t] of [['a1', 90, 'juni'], ['a2', 0, 'mars og september'], ['a3', 270, 'desember']].filter(x => !(Math.abs(s.br) < 5 && inne && x[0] === 'a2'))) { const dk = deklinasjon(L, s.helning), h = halvdag(dk, s.br); if (s.helning < 3 && L) { m(k, null); continue; } const Hv = inne ? (h > 40 ? -26 : 0) : (Math.abs(s.br) < 18 ? (L ? 50 : 72) : h > 60 ? 38 : h * .8), v = V(...himmelpunkt(dk, sv && !inne ? -Hv : Hv, s.br)), p = this.pb(v.multiplyScalar(R * (inne ? .985 : 1.0))); m(k, h > 3 && v.y > .1 && p[2] < 1 && p[1] > b.y + (inne ? 20 : 8) ? [p[0], p[1] - 11] : null, s.helning < 3 ? 'hele året' : t, 'arc ' + k); } }
      if (B.maane && B.maanelapp) { const mp = this.pb(V(...(B.maanePos?.toArray() || q.maane)).multiplyScalar(R * .965)), ma = hoyde(q.maane); const mr = Math.abs(this.pb(V(...(B.maanePos?.toArray() || q.maane)).multiplyScalar(R * .965).add(V(0, B.maaneR || .5, 0).applyQuaternion(this.bakke.kam.quaternion)))[1] - mp[1]), sm = B.form?.type === 'sol' && Math.hypot(mp[0] - sp[0], mp[1] - sp[1]) < mr * 2.2, sd = B.form && sm ? (mp[0] >= sp[0] ? 1 : -1) : 0; m('mlapp', mp[2] < 1 && !(B.form?.grader && Math.abs(B.form.u) > 40) ? sm ? [mp[0] + sd * (mr + 32), mp[1]] : [mp[0], mp[1] + (B.form?.type === 'sol' && mp[1] > sp[1] && Math.hypot(mp[0] - sp[0], mp[1] - sp[1]) < mr * 6 ? mr + 14 : -mr - 12)] : null, ma < -.5 ? 'månen er under horisonten' : 'månen', ''); }
    }
    for (const n of this.merker.keys()) if (!brukt.has(n)) this.merke(n, null); for (const n of this.streker.keys()) if (!brukt.has('/' + n)) this.strek(n, '');
  }
}
