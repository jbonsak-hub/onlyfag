/* Dyr fra havet i ordovicium, bygd av enkle former: trilobitter, blekkspruter med rett skall og sjøliljer. Alle er tegnet etter fossiler, fargene er gjettet. */
import { THREE } from '../blokk3d/motor.js?v=3';
import { bl, klem, myk } from '../blokk3d/blokk.js?v=3';
const C = h => { const c = new THREE.Color(h); return [c.r, c.g, c.b]; }, mik = (a, b, t) => a.map((v, i) => bl(v, b[i], klem(t)));
/** Samler flere former i én geometri. sving er hvor mye punktet vaier. */
class Form {
  constructor() { this.p = []; this.n = []; this.c = []; this.s = []; this.i = []; }
  rute(nu, nv, f) { const o = this.p.length / 3, e = 1e-3; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const u = i / nu, v = j / nv, q = f(u, v), a = f(Math.min(1, u + e), v), b = f(Math.max(0, u - e), v), c = f(u, Math.min(1, v + e)), d = f(u, Math.max(0, v - e)), x = [a.p[0] - b.p[0], a.p[1] - b.p[1], a.p[2] - b.p[2]], y = [c.p[0] - d.p[0], c.p[1] - d.p[1], c.p[2] - d.p[2]], n = [y[1] * x[2] - y[2] * x[1], y[2] * x[0] - y[0] * x[2], y[0] * x[1] - y[1] * x[0]], L = Math.hypot(...n) || 1; this.p.push(...q.p); this.n.push(...(L > 1e-9 ? n.map(v => v / L) : [0, 1, 0])); this.c.push(...q.c); this.s.push(q.s || 0); } for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const k = o + j * (nu + 1) + i; this.i.push(k, k + nu + 1, k + 1, k + 1, k + nu + 1, k + nu + 2); } return this; }
  /** Rør langs en kurve: k(u) gir punktet, r(u) tykkelsen. */
  ror(k, r, farge, { n = 14, m = 7, s = () => 0 } = {}) { return this.rute(n, m, (u, v) => { const a = k(u), b = k(Math.min(1, u + .01)), c = k(Math.max(0, u - .01)), t = [b[0] - c[0], b[1] - c[1], b[2] - c[2]], L = Math.hypot(...t) || 1, T = t.map(w => w / L), h = Math.abs(T[1]) > .9 ? [1, 0, 0] : [0, 1, 0], x = [T[1] * h[2] - T[2] * h[1], T[2] * h[0] - T[0] * h[2], T[0] * h[1] - T[1] * h[0]], X = Math.hypot(...x) || 1, A = x.map(w => w / X), B = [T[1] * A[2] - T[2] * A[1], T[2] * A[0] - T[0] * A[2], T[0] * A[1] - T[1] * A[0]], w = v * Math.PI * 2, R = r(u); return { p: a.map((q, i) => q + R * (Math.cos(w) * A[i] + Math.sin(w) * B[i])), c: typeof farge === 'function' ? farge(u, v) : farge, s: s(u) }; }); }
  kule(x, y, z, rx, ry, rz, farge, n = 12) { return this.rute(n, n, (u, v) => { const a = u * Math.PI * 2, b = (v - .5) * Math.PI; return { p: [x + rx * Math.cos(a) * Math.cos(b), y + ry * Math.sin(b), z + rz * Math.sin(a) * Math.cos(b)], c: typeof farge === 'function' ? farge(u, v) : farge }; }); }
  geo() { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3)); g.setAttribute('sving', new THREE.Float32BufferAttribute(this.s, 1)); g.setIndex(this.i); return g; }
}
/** Materiale der alt med sving over 0 bølger i vannet. */
function stoff(tid, { ru = .55, amp = .12 } = {}) { const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: ru, side: THREE.DoubleSide }); m.onBeforeCompile = s => { s.uniforms.uTid = tid; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float sving;uniform float uTid;').replace('#include <begin_vertex>', `#include <begin_vertex>
  {float f=uTid*1.7;
  #ifdef USE_INSTANCING
  f+=instanceMatrix[3][0]*.13+instanceMatrix[3][2]*.17;
  #endif
  transformed+=vec3(.25*sin(f*1.1+position.z*5.),sin(f+position.x*2.6+position.z*9.),.8*sin(f*.9+position.x*2.+position.y*7.))*sving*${amp.toFixed(3)};}`); }; return m; }

/* Trilobitt: hodeskjold med øyne, ledd i midten, haleskjold og en høy rygg langs midten. Lengden er 1,6, hodet vender mot -z. */
function trilobitt() {
  const F = new Form(), A = C('#9a7448'), B = C('#5b4026'), L = C('#d2b07c'), bredde = t => t < .28 ? .5 * Math.sqrt(Math.max(0, 1 - ((.28 - t) / .28) ** 2)) : t < .74 ? .5 - .09 * (t - .28) / .46 : .41 * Math.sqrt(Math.max(0, 1 - ((t - .74) / .26) ** 2)), LEDD = 11;
  const hoy = (t, v) => { const w = bredde(t) / .5, a = Math.abs(v), kropp = .15 * Math.pow(Math.max(0, 1 - a ** 2.6), .55) * Math.pow(w, .7), akse = t < .28 ? .1 * Math.max(0, 1 - (v / .34) ** 2) * myk(.02, .1, t) * (1 - .55 * myk(.24, .28, t)) : .085 * Math.max(0, 1 - (v / .31) ** 2) * (1 - .6 * myk(.74, 1, t)), q = (t - .28) / .46 * LEDD, led = t > .285 && t < .74 ? .024 * (1 - Math.abs((q % 1) * 2 - 1) ** 3) : t >= .74 ? .009 * Math.sin((t - .74) * 130) : 0, oye = .075 * Math.exp(-(((t - .165) / .036) ** 2) - (((a - .56) / .1) ** 2)); return kropp + akse + led * (1 - a ** 6) + oye; };
  F.rute(44, 132, (u, t) => { const v = u * 2 - 1, q = (t - .28) / .46 * LEDD, tagg = t > .28 && t < .74 ? 1 + .05 * ((q % 1) - .5) : 1, a = Math.abs(v), fure = t > .285 && t < .74 ? Math.abs((q % 1) * 2 - 1) ** 5 : 0, oye = Math.exp(-(((t - .165) / .034) ** 2) - (((a - .56) / .09) ** 2)); let c = mik(A, L, .5 * Math.exp(-(((a - .0) / .2) ** 2)) + .25 * Math.sin(t * 40 + a * 9)); c = mik(c, B, .75 * fure + .5 * Math.exp(-(((a - .34) / .05) ** 2)) + .4 * myk(.86, 1, a)); c = mik(c, [.02, .015, .01], oye * 1.5); return { p: [v * bredde(t) * tagg, hoy(t, v), (t - .5) * 1.6], c }; });
  for (const s of [-1, 1]) { F.ror(u => [s * (.47 + .07 * u), .035 - .02 * u, (-.24 + .56 * u - .02) * 1], u => .034 * (1 - u) + .004, mik(A, B, .3), { n: 8, m: 6 }); F.ror(u => [s * (.1 + .34 * u + .12 * u * u), .05 + .1 * Math.sin(u * 2.4), -.78 - .62 * u + .12 * u * u], u => .011 * (1 - .7 * u), B, { n: 12, m: 5, s: u => u * u * .7 }); }
  return F.geo();
}
/* Blekksprut med rett skall. Spissen av skallet er i x = 0, åpningen i x = 3,4 og armene foran. */
function blekksprut() {
  const F = new Form(), lys = C('#eadfbf'), brun = C('#8a4f2c'), mork = C('#4d2a1b'), hud = C('#b5563a'), hud2 = C('#e6a184'), R = u => .245 * Math.pow(u, .9) + .004;
  F.ror(u => [3.4 * u, 0, 0], R, (u, v) => { const opp = .5 + .5 * Math.sin(v * Math.PI * 2), st = Math.sin(u * 46 + 2.2 * Math.cos(v * 12.566)), sm = Math.sin(u * 210); return mik(mik(lys, brun, (st > .15 ? .85 : .12) * (.35 + .65 * opp)), mork, .1 * (sm > .6) + .15 * (u > .985)); }, { n: 150, m: 28 });
  F.ror(u => [3.34 + .1 * u, 0, 0], u => .25 - .05 * u, mork, { n: 2, m: 24 });
  F.ror(u => [3.34 + .52 * u, .0, 0], u => .2 * Math.sqrt(Math.max(.02, 1 - (u * .86) ** 3)), (u, v) => mik(hud, hud2, .5 - .5 * Math.sin(v * 6.283) + .2 * Math.sin(u * 40 + v * 30)), { n: 14, m: 22 });
  for (const s of [-1, 1]) { F.kule(3.56, .05, s * .165, .075, .075, .05, C('#f3ead2')); F.kule(3.575, .05, s * .2, .045, .05, .026, [.01, .01, .012]); }
  F.ror(u => [3.5 + .2 * u, -.2 - .06 * u, 0], u => .075 - .02 * u, hud2, { n: 6, m: 12 });
  for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2 + .3, l = i % 5 === 2 ? 1.5 : .95 + .2 * Math.sin(i * 7), y = Math.sin(a), z = Math.cos(a), b = .5 + .5 * Math.sin(i * 3.7); F.ror(u => [3.74 + l * u * (1 - .1 * u), y * (.1 + .2 * u + .1 * u * u) - .3 * b * u * u, z * (.1 + .24 * u) + .08 * Math.sin(u * 5 + i)], u => .05 * (1 - u) ** .8 + .007, (u, v) => mik(hud, hud2, .75 - .7 * Math.sin(v * 6.283 + a) * .6), { n: 18, m: 8, s: u => u * u }); }
  return F.geo();
}
/* Sjølilje: stilk med ledd og en krone av fjærlignende armer. Høyden er omtrent 1. */
function sjolilje() {
  const F = new Form(), A = C('#d9b98a'), B = C('#8f5a4a'), K = C('#e0896a'); F.ror(u => [.05 * Math.sin(u * 3), .72 * u, .04 * Math.sin(u * 4 + 1)], u => .016 + .004 * (Math.sin(u * 90) > 0), (u) => mik(A, B, .5 + .5 * Math.sin(u * 90)), { n: 60, m: 6, s: u => u * u * .5 }); F.kule(.007, .755, -.035, .05, .055, .05, K, 10);
  for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283, c = Math.cos(a), s = Math.sin(a); F.ror(u => [.007 + c * (.04 + .2 * Math.sin(u * 1.9)), .78 + .33 * u - .05 * u * u, -.035 + s * (.04 + .2 * Math.sin(u * 1.9))], u => .019 * (1 - .75 * u), (u) => mik(K, A, .3 + .5 * Math.sin(u * 60)), { n: 26, m: 5, s: u => .5 + u }); } return F.geo();
}
const M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), P = new THREE.Vector3(), SK = new THREE.Vector3();
/** Flere like dyr. sett(i, x, y, z, rx, ry, rz, skala) plasserer dyr nummer i. */
class Flokk { constructor(geo, mat, n) { const m = this.m = new THREE.InstancedMesh(geo, mat, n); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); this.n = n; } sett(i, x, y, z, rx, ry, rz, s) { E.set(rx, ry, rz, 'YXZ'); this.m.setMatrixAt(i, M4.compose(P.set(x, y, z), Q.setFromEuler(E), typeof s === 'number' ? SK.set(s, s, s) : SK.set(...s))); } ferdig() { this.m.instanceMatrix.needsUpdate = true; } }
export function lagDyr() { const tid = { value: 0 }, G = new THREE.Group(), T = new Flokk(trilobitt(), stoff(tid, { ru: .42, amp: .05 }), 11), B = new Flokk(blekksprut(), stoff(tid, { ru: .38, amp: .11 }), 4), S = new Flokk(sjolilje(), stoff(tid, { ru: .7, amp: .07 }), 22); G.add(T.m, B.m, S.m); return { G, tid, T, B, S }; }
