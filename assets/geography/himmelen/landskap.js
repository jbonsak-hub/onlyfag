/* Landskapet på skiva under himmelkuppelen: terreng, vann, trær, hus og personen. */
import * as THREE from '/assets/geography/romlab-vendor/three-0.165.0.module.min.js';
import { klem, mykt, mod } from './astro.js?v=1';

export const R = 10;
const hash = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
function stoey(x, y) { const i = Math.floor(x), j = Math.floor(y), f = x - i, g = y - j, a = f * f * (3 - 2 * f), b = g * g * (3 - 2 * g); return (hash(i, j) * (1 - a) + hash(i + 1, j) * a) * (1 - b) + (hash(i, j + 1) * (1 - a) + hash(i + 1, j + 1) * a) * b; }
const fraktal = (x, y) => stoey(x, y) * .55 + stoey(x * 2.1 + 7, y * 2.1) * .3 + stoey(x * 4.3, y * 4.3 + 3) * .15;
const terning = f => () => (f = (f * 16807) % 2147483647) / 2147483647;
const C = h => new THREE.Color(h), bl = (a, b, t) => a.clone().lerp(b, klem(t, 0, 1));

/* vann(x, z): over 0 er vann. topp(x, z, r): høyden på åsene. Sør er +z, øst er +x. */
const bukt = (sgn, bredde, inn) => (x, z) => { const d = sgn * z; return mykt(inn, inn + 3.2, d - Math.abs(x) * bredde + (stoey(x * .7 + 3, z * .7) - .5) * 1.6) - .42; };
const TYPER = {
  skog: {
    vann: bukt(1, .28, 2.6), topp: (x, z, r) => mykt(4.6, 9.2, r) * (.12 + fraktal(x * .42 + 4, z * .42) * .62), gress: ['#64903f', '#789f4b', '#467238'], vinter: ['#8a8a58', '#a39a68', '#6d7048'],
    tre: 'gran', antall: 92, sperre: (x, z) => z > 1.5 && Math.abs(x) < z * 1.5 + 1, hus: [3.5, -2.6, -.5], snoe: [330, 88], jord: '#6b4a32', hav: '#2c6f94'
  },
  fjord: {
    vann: bukt(1, .12, 1.8), topp: (x, z, r) => mykt(5, 9, r) * (.16 + fraktal(x * .5 + 9, z * .5) * .5 + Math.pow(mykt(.42, .85, stoey(x * .55 + 2, z * .55 + 5)), 1.4) * .75 * mykt(1.5, 5, Math.abs(x))), gress: ['#6d9150', '#8aa35a', '#57793f'], vinter: ['#837f58', '#94906a', '#666844'],
    tre: 'gran', antall: 46, sperre: (x, z) => z > 1 && Math.abs(x) < z * 2.4 + 1, hus: [3.2, -2.3, -.6], snoe: [300, 128], topper: .62, jord: '#5c4a3c', hav: '#23608a'
  },
  is: { vann: () => -1, topp: (x, z, r) => mykt(3, 8, r) * Math.pow(fraktal(x * .9, z * .9), 2) * .5, gress: ['#e8f1f8', '#f6fafd', '#cfe0ee'], tre: 'isblokk', antall: 26, sperre: () => false, jord: '#8db4cf', hav: '#1f5f86', evigsno: 1 },
  orken: { vann: () => -1, topp: (x, z, r) => mykt(3, 8, r) * (Math.pow(Math.sin(x * .8 + z * .35 + fraktal(x * .3, z * .3) * 5) * .5 + .5, 1.6) * .42), gress: ['#dcb676', '#e8c98c', '#c79a5c'], tre: 'palme', antall: 13, sperre: (x, z) => Math.hypot(x + 3.4, z + 1.2) > 2.4, pyramider: true, jord: '#a8783f', hav: '#2c7f94' },
  savanne: { vann: () => -1, topp: (x, z, r) => mykt(4, 9, r) * fraktal(x * .35, z * .35) * .34, gress: ['#98893f', '#ab9a50', '#76853a'], tre: 'akasie', antall: 24, sperre: () => false, jord: '#8a4f2c', hav: '#2c7f94' },
  kapp: { vann: bukt(-1, .2, 3), topp: (x, z, r) => mykt(5, 9, r) * (.12 + fraktal(x * .5 + 1, z * .5) * .4) + mykt(1.2, .8, Math.max(Math.abs(x - 5) / 2.7, Math.abs(z - 6.2) / 1.35) + (stoey(x * 1.6, z * 1.6) - .5) * .3) * 1.05, gress: ['#7f9a4c', '#97a95c', '#5f7f40'], tre: 'busk', antall: 60, sperre: (x, z) => z < -1.5 || Math.hypot(x - 6, z - 5.4) < 3, jord: '#7a553a', hav: '#1f7196' }
};
TYPER.sand = { ...TYPER.orken, pyramider: false };
TYPER.kyst = { ...TYPER.skog, gress: ['#94904f', '#a89f61', '#727f42'], vinter: null, tre: 'palme', antall: 24, hus: null, snoe: null, jord: '#8a6240', hav: '#1f7fa3' };
TYPER.sorkyst = { ...TYPER.kyst, vann: bukt(-1, .2, 3), sperre: (x, z) => z < -1.5 && Math.abs(x) < -z * 1.5 + 1, gress: TYPER.kapp.gress, tre: 'busk', antall: 60 };
/* Landskapet på en breddegrad uten eget sted. */
export const landVed = b => b > 76 || b < -62 ? 'is' : b > 63 ? 'fjord' : b > 43 ? 'skog' : b > 33 ? 'kyst' : b > 15 ? 'sand' : b > -18 ? 'savanne' : 'sorkyst';

/* Snø legges på flater som vender opp. uSno går fra 0 til 1. */
function medSno(mat, uSno, grov = 0) {
  mat.onBeforeCompile = s => {
    s.uniforms.uSno = uSno;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vSn;varying vec3 vSp;').replace('#include <begin_vertex>', `#include <begin_vertex>
      mat4 mi=modelMatrix;\n#ifdef USE_INSTANCING\n mi=modelMatrix*instanceMatrix;\n#endif\n vSn=normalize(mat3(mi)*normal);vSp=(mi*vec4(position,1.)).xyz;`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vSn;varying vec3 vSp;uniform float uSno;').replace('#include <color_fragment>', `#include <color_fragment>
      {float n=fract(sin(dot(floor(vSp.xz*${grov ? '1.7' : '9.'}),vec2(12.9,78.2)))*43758.5)*.12+sin(vSp.x*1.9+sin(vSp.z*1.3)*2.)*sin(vSp.z*2.3)*.12;
      float k=smoothstep(0.,.25,uSno*1.35-.2-n-(1.-vSn.y)*${grov ? '1.1' : '.75'});diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.90,.94,1.),k*.95);}`);
  };
  return mat;
}
function flett(deler) {                                                        // slår sammen geometrier med hver sin farge
  const p = [], n = [], c = [];
  for (const [g0, farge, flytt] of deler) {
    const g = g0.index ? g0.toNonIndexed() : g0; if (flytt) g.applyMatrix4(flytt); const f = C(farge), P = g.attributes.position, N = g.attributes.normal;
    for (let i = 0; i < P.count; i++) { p.push(P.getX(i), P.getY(i), P.getZ(i)); n.push(N.getX(i), N.getY(i), N.getZ(i)); c.push(f.r, f.g, f.b); }
  }
  const g = new THREE.BufferGeometry(); for (const [navn, a] of [['position', p], ['normal', n], ['color', c]]) g.setAttribute(navn, new THREE.Float32BufferAttribute(a, 3)); return g;
}
const M = (x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, s = 1) => new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), Array.isArray(s) ? new THREE.Vector3(...s) : new THREE.Vector3(s, s, s));
const kjegle = (r, h, k = 7) => new THREE.ConeGeometry(r, h, k), syl = (a, b, h, k = 6) => new THREE.CylinderGeometry(a, b, h, k), boks = (x, y, z) => new THREE.BoxGeometry(x, y, z), kule = (r, k = 1) => new THREE.IcosahedronGeometry(r, k);
const TRAER = {
  gran: () => flett([[syl(.05, .07, .25), '#6a4a34', M(0, .12)], [kjegle(.36, .62), '#2f5c37', M(0, .5)], [kjegle(.28, .54), '#36683d', M(0, .82, 0, 0, .5)], [kjegle(.18, .46), '#3f7544', M(0, 1.13, 0, 0, 1)]]),
  palme: () => flett([[syl(.045, .075, 1.25), '#8a6a45', M(.06, .62, 0, 0, 0, -.1)], ...[0, 1, 2, 3, 4, 5, 6].map(i => [kjegle(.1, .78, 4), i % 2 ? '#4f8a3e' : '#5f9a48', M(.12 + Math.cos(i * .9) * .32, 1.2 - .05, Math.sin(i * .9) * .32, 0, -i * .9, -Math.PI / 2 - .35, [1, 1, .28])])]),
  akasie: () => flett([[syl(.035, .06, .75), '#6b5138', M(0, .37)], [syl(.02, .035, .45), '#6b5138', M(.13, .78, 0, 0, 0, -.7)], [kule(.5), '#6f8a3a', M(0, .98, 0, 0, 0, 0, [1.1, .24, 1])], [kule(.34), '#7e9945', M(.36, .9, .1, 0, 0, 0, [1, .26, 1])]]),
  busk: () => flett([[kule(.26), '#55783a', M(0, .14, 0, 0, 0, 0, [1.1, .8, 1])], [kule(.17), '#6d8f49', M(.2, .1, .08)]]),
  isblokk: () => flett([[boks(.7, .34, .5), '#cfe6f5', M(0, .08, 0, .3, .4, .25)], [boks(.4, .3, .34), '#e8f5fd', M(.36, .06, .22, -.3, .9, -.2)]])
};
function hus() {
  const tak = new THREE.BufferGeometry(), a = .62, b = .46, h = .42; const v = [-a, 0, b, a, 0, b, 0 + a, h, 0, -a, 0, b, a, h, 0, -a, h, 0, a, 0, -b, -a, 0, -b, -a, h, 0, a, 0, -b, -a, h, 0, a, h, 0];
  tak.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); tak.computeVertexNormals();
  const gavl = new THREE.BufferGeometry(); gavl.setAttribute('position', new THREE.Float32BufferAttribute([.52, 0, .38, .52, 0, -.38, .52, .36, 0, -.52, 0, -.38, -.52, 0, .38, -.52, .36, 0], 3)); gavl.computeVertexNormals();
  return flett([[boks(1.04, .5, .76), '#a8322a', M(0, .25)], [gavl, '#a8322a', M(0, .5)], [tak, '#4b4a4d', M(0, .47)], [boks(.12, .3, .12), '#8a8580', M(-.25, .92)], [boks(.2, .34, .02), '#f2eee4', M(.05, .19, .385)], [boks(1.08, .05, .8), '#77706a', M(0, .02)]]);
}
function person() {
  const jakke = '#e2532d', bukse = '#22344f', hud = '#e9b48f';
  return flett([[syl(.075, .07, .5, 8), bukse, M(-.095, .27)], [syl(.075, .07, .5, 8), bukse, M(.095, .27)], [boks(.13, .07, .22), '#3a2a22', M(-.095, .035, .03)], [boks(.13, .07, .22), '#3a2a22', M(.095, .035, .03)],
    [new THREE.CapsuleGeometry(.17, .32, 4, 12), jakke, M(0, .76, 0, 0, 0, 0, [1.05, 1, .8])], [new THREE.CapsuleGeometry(.055, .4, 3, 8), jakke, M(-.24, .74, .02, 0, 0, -.16)], [new THREE.CapsuleGeometry(.055, .4, 3, 8), jakke, M(.24, .74, .02, 0, 0, .16)],
    [kule(.055, 1), hud, M(-.28, .47, .03)], [kule(.055, 1), hud, M(.28, .47, .03)], [boks(.26, .36, .14), '#31638c', M(0, .82, -.19)], [kule(.145, 2), hud, M(0, 1.2)], [new THREE.SphereGeometry(.155, 14, 8, 0, Math.PI * 2, 0, Math.PI * .5), '#2b4a6b', M(0, 1.22)], [kule(.045, 1), '#f2eee4', M(0, 1.39)]]);
}

export class Landskap {
  constructor() {
    this.gruppe = new THREE.Group(); this.uSno = { value: 0 }; this.uTid = { value: 0 }; this.typer = {};
    this.lysM = new THREE.MeshBasicMaterial({ color: 0x000000 }); this.vannU = { uSol: { value: new THREE.Vector3(0, 1, 0) }, uSolF: { value: C('#fff') }, uHim: { value: C('#8ab') }, uVann: { value: C('#2c6f94') }, uOye: { value: new THREE.Vector3() }, uTid: this.uTid, uLysM: { value: new THREE.Vector3() }, uIsv: { value: 0 } };
    this.person = new THREE.Mesh(person(), new THREE.MeshLambertMaterial({ vertexColors: true })); this.person.castShadow = true; this.person.scale.setScalar(1.6); this.gruppe.add(this.person);
  }
  hent(id) {
    if (this.typer[id]) return this.typer[id];
    const T = TYPER[id], g = new THREE.Group(), NR = 56, NA = 160, p = [], idx = [], fl = [];
    const h = (x, z) => { const r = Math.hypot(x, z), v = T.vann(x, z), t = T.topp(x, z, r) * (1 - mykt(-.32, .05, v)); return v > -.42 ? t * .9 - mykt(-.2, .5, v) * .42 : t; };
    for (let i = 0; i <= NR; i++) for (let j = 0; j <= NA; j++) { const r = R * Math.pow(i / NR, .8), a = j / NA * 2 * Math.PI, x = r * Math.sin(a), z = r * Math.cos(a); p.push(x, h(x, z), z); }
    for (let i = 0; i < NR; i++) for (let j = 0; j < NA; j++) { const a = i * (NA + 1) + j, b = a + NA + 1; idx.push(a, b, a + 1, a + 1, b, b + 1); }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); geo.setIndex(idx); geo.computeVertexNormals();
    const N = geo.attributes.normal, n = p.length / 3, som = new Float32Array(n * 3), vin = new Float32Array(n * 3), col = new Float32Array(n * 3), [g1, g2, g3] = T.gress.map(C), v0 = (T.vinter || T.gress).map(C), sand = C('#cdb98a'), stein = C('#8b867c'), sno = C('#eef4fa');
    for (let i = 0; i < n; i++) {
      const x = p[i * 3], y = p[i * 3 + 1], z = p[i * 3 + 2], f = fraktal(x * .9 + 20, z * .9), q = stoey(x * 3.1, z * 3.1), v = T.vann(x, z);
      for (const [ut, a, b, c] of [[som, g1, g2, g3], [vin, ...v0]]) {
        let k = bl(bl(a, b, f * 1.5 - .3), c, (q - .55) * 1.4); if (!T.evigsno) { k = bl(k, sand, mykt(-.3, -.12, v)); k = bl(k, stein, mykt(.93, .8, N.getY(i)) * .8); }
        if (T.topper) k = bl(k, y > .5 ? sno : stein, mykt(T.topper - .28, T.topper, y)); ut.set([k.r, k.g, k.b], i * 3);
      }
    }
    geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
    const bakke = new THREE.Mesh(geo, medSno(new THREE.MeshLambertMaterial({ vertexColors: true }), this.uSno, 1)); bakke.receiveShadow = true; bakke.castShadow = true; g.add(bakke);
    // Kanten av skiva med jordlag
    const kp = [], kc = [], ki = [], lag = [[0, T.gress[2]], [-.12, T.jord], [-.5, T.jord], [-.52, '#4b3a30'], [-.95, '#3a3d44']];
    for (let j = 0; j <= NA; j++) { const a = j / NA * 2 * Math.PI, x = Math.sin(a), z = Math.cos(a), y0 = h(x * R, z * R), v = T.vann(x * R, z * R) > -.2; lag.forEach(([d, f], k) => { const inn = 1 - Math.max(0, -d - .3) * .16; kp.push(x * R * inn, k ? Math.min(d, y0 - .05) + stoey(j * .4, k) * .05 : y0, z * R * inn); const c = C(v && k < 1 ? '#b9a67c' : f); kc.push(c.r, c.g, c.b); }); }
    for (let j = 0; j < NA; j++) for (let k = 0; k < lag.length - 1; k++) { const a = j * lag.length + k, b = a + lag.length; ki.push(a, a + 1, b, b, a + 1, b + 1); }
    const kg = new THREE.BufferGeometry(); kg.setAttribute('position', new THREE.Float32BufferAttribute(kp, 3)); kg.setAttribute('color', new THREE.Float32BufferAttribute(kc, 3)); kg.setIndex(ki); kg.computeVertexNormals();
    this.kantM ||= new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide, transparent: false }); g.add(new THREE.Mesh(kg, this.kantM));
    const bunn = new THREE.Mesh(new THREE.CircleGeometry(R * .9, 80), new THREE.MeshBasicMaterial({ color: 0x20242b, side: THREE.DoubleSide })); bunn.rotation.x = Math.PI / 2; bunn.position.y = -.94; g.add(bunn);
    // Vann med sola speilet i overflaten
    if (T.vann(0, 9) > 0 || T.vann(0, -9) > 0) {
      const vann = new THREE.Mesh(new THREE.CircleGeometry(R * .998, 96), new THREE.ShaderMaterial({
        uniforms: this.vannU, vertexShader: 'varying vec3 w;void main(){w=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}',
        fragmentShader: `precision highp float;varying vec3 w;uniform vec3 uSol,uSolF,uHim,uVann,uOye,uLysM;uniform float uTid,uIsv;
        float s(vec2 p){return sin(p.x*7.+uTid*1.1+sin(p.y*5.))*.5+sin(p.y*11.-uTid*1.4+sin(p.x*3.)*2.)*.5;}
        void main(){vec3 V=normalize(uOye-w);vec2 g=vec2(s(w.xz+.02)-s(w.xz-.02),s(w.zx*1.3+4.)*.5);vec3 n=normalize(vec3(g.x*.10+g.y*.02,1.,g.y*.05));
        float f=pow(1.-max(dot(n,V),0.),4.);vec3 c=mix(uVann*uLysM,uHim,.22+.68*f);vec3 r=reflect(-V,n);float k=max(dot(r,normalize(uSol)),0.);
        c+=uSolF*(pow(k,240.)*2.2+pow(k,24.)*.22)*step(0.,uSol.y+.02);c=mix(c,vec3(.86,.92,.97)*uLysM,uIsv);gl_FragColor=vec4(c,1.);}` }));
      vann.rotation.x = -Math.PI / 2; vann.position.y = -.09; g.add(vann);
    }
    // Trær og stein
    const r = terning(id.length * 991 + 17), m = new THREE.InstancedMesh(TRAER[T.tre](), medSno(new THREE.MeshLambertMaterial({ vertexColors: true }), this.uSno), T.antall), D = new THREE.Object3D(); let k = 0;
    for (let i = 0; i < 4000 && k < T.antall; i++) {
      const a = r() * 2 * Math.PI, d = 4 + 5.5 * Math.pow(r(), .55), x = Math.sin(a) * d, z = Math.cos(a) * d; if (T.vann(x, z) > -.4 || T.sperre(x, z) || T.hus && Math.hypot(x - T.hus[0], z - T.hus[1]) < 1.2) continue;
      D.position.set(x, h(x, z) - .04, z); D.rotation.set(0, r() * 7, 0); const s = (.62 + r() * .55) * (T.tre === 'busk' ? .8 : 1); D.scale.set(s, s * (.85 + r() * .35), s); D.updateMatrix(); m.setMatrixAt(k, D.matrix); m.setColorAt(k, C('#fff').multiplyScalar(.86 + r() * .24)); k++;
    }
    m.count = k; m.castShadow = true; m.receiveShadow = true; m.frustumCulled = false; g.add(m);
    if (T.hus) {
      const [x, z, v] = T.hus, H = new THREE.Mesh(hus(), medSno(new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }), this.uSno)); H.position.set(x, h(x, z), z); H.rotation.y = v; H.scale.setScalar(1.15); H.castShadow = true; g.add(H);
      for (const [a, b, q, w] of [[-.3, .3, .385, 0], [.33, .3, .385, 0], [-.525, .3, 0, 1]]) { const l = new THREE.Mesh(boks(w ? .01 : .18, .17, w ? .2 : .01), this.lysM); l.position.set(a, b, q); H.add(l); }
    }
    if (T.pyramider) for (const [x, z, s] of [[5, -4.4, 1.9], [7, -1.7, 1.45], [7.6, .6, .8]]) { const q = new THREE.Mesh(new THREE.ConeGeometry(s, s * 1.12, 4), new THREE.MeshLambertMaterial({ color: '#d9b26c', flatShading: true })); q.position.set(x, s * .55, z); q.rotation.y = .75; q.castShadow = true; q.receiveShadow = true; g.add(q); }
    this.gruppe.add(g); g.visible = false;
    return this.typer[id] = { g, som, vin, col, geo, T, sist: -1 };
  }
  /* Snø og gress følger årstida. */
  sett(id, dag) {
    const L = this.hent(id); if (this.naa !== L) { if (this.naa) this.naa.g.visible = false; L.g.visible = true; this.naa = L; this.vannU.uVann.value.set(L.T.hav); }
    let sno = 0; if (L.T.evigsno) sno = .0; else if (L.T.snoe) { const [a, b] = L.T.snoe, l = mod(b - a, 365), t = mod(dag - a, 365); sno = t < l ? mykt(0, 22, t) * mykt(l, l - 26, t) : 0; }
    this.uSno.value = sno; this.vannU.uIsv.value = 0;
    const v = L.T.vinter ? 1 - mykt(105, 150, dag) * mykt(300, 255, dag) : 0;
    if (Math.abs(v - L.sist) > .01) { L.sist = v; for (let i = 0; i < L.col.length; i++) L.col[i] = L.som[i] + (L.vin[i] - L.som[i]) * v; L.geo.attributes.color.needsUpdate = true; }
  }
}
