/* Skyer av aske, støv og damp. Hver dott er et bilde av en sky som er regnet ut i 3D på forhånd, med lyset fra fem kanter hver for seg (data/vulkan-sky.webp).
   Derfor kan sola stå hvor den vil, og dottene kan rulle. De skygger for hverandre og for bakken. Alt regnes ut fra tida, så bildet er likt hver gang. */
import * as THREE from '../romlab-vendor/three-0.165.0.module.min.js';
export const fro = i => { const x = Math.sin(i * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); };
const RUTE = 256, ANT = 8;
/* Bildet har én kolonne for hver sky og seks rader: lys fra høyre, venstre, over, under og forfra, og hvor tett skya er. Her legges de i to teksturer. */
let ark; export const hentArk = () => ark ??= (async () => {
  const b = new Image(); b.src = new URL('data/vulkan-sky.webp?v=1', import.meta.url).href; await b.decode(); const c = document.createElement('canvas'), W = c.width = RUTE * ANT; c.height = RUTE * 6; const k = c.getContext('2d', { willReadFrequently: true }); k.drawImage(b, 0, 0); const rad = n => k.getImageData(0, n * RUTE, W, RUTE).data, lag = R => { const D = new Uint8Array(W * RUTE * 4); R.forEach((r, n) => { if (r) for (let i = 0; i < D.length; i += 4) D[i + n] = r[i]; }); const T = new THREE.DataTexture(D, W, RUTE, THREE.RGBAFormat); T.minFilter = THREE.LinearMipmapLinearFilter; T.magFilter = THREE.LinearFilter; T.generateMipmaps = true; T.anisotropy = 2; T.needsUpdate = true; return T; };
  return [lag([rad(0), rad(1), rad(2), rad(3)]), lag([rad(4), rad(5)])];
})();
const V = `attribute vec4 sted,data,lys;attribute vec2 sky;varying vec2 vU,vQ;varying vec4 vA;varying vec3 vL,vP;varying vec3 vB;uniform vec3 uSol;
void main(){float c=cos(data.x),s=sin(data.x);vec2 p=position.xy,q=mat2(c,s,-s,c)*p*sted.w*2.3;vec3 h=vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0]),o=vec3(viewMatrix[0][1],viewMatrix[1][1],viewMatrix[2][1]);
vP=sted.xyz+h*q.x+o*q.y;vec3 l=(viewMatrix*vec4(uSol,0.)).xyz;vL=vec3(mat2(c,-s,s,c)*l.xy,l.z);vU=p+.5;vQ=p;float v=data.y;vU.x=(vU.x+v)/${ANT}.;vA=vec4(clamp(lys.x+dot(sky,q/sted.w),0.,1.),lys.yzw);vB=vec3(data.zw,sted.w);gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.);}`;
const F = `precision highp float;varying vec2 vU,vQ;varying vec4 vA;varying vec3 vL,vP,vB;uniform sampler2D uA,uB,uH;uniform vec4 uHR,uTaake;uniform vec3 uSolF,uHim,uJord,uF0,uF1,uGlo;uniform float uMyk,uTaakeD,uFlat;uniform vec2 uBunn;
#include <common>
void main(){vec2 e=texture2D(uB,vU).rg;float a=smoothstep(vB.y,vB.y+.5*(1.-vB.y)+.12,e.g)*(1.-min(1.,vB.y*2.4)*smoothstep(.16,.44,length(vQ)));if(a<.006)discard;vec4 k=texture2D(uA,vU);vec3 w=vL*vL;
float bu=1.,l=w.x*(vL.x>0.?k.r:k.g)+w.y*(vL.y>0.?k.b:k.a)+w.z*(vL.z>0.?e.r*.9:.55*(1.-e.g)+.12);l=mix(l,e.r*e.r*.78,uFlat);
if(uMyk>0.){float h=texture2D(uH,(vP.xz-uHR.xy)/uHR.zw).r;a*=smoothstep(-.02,uMyk*vB.z,vP.y-h);bu=1.-uBunn.x*(1.-smoothstep(0.,uBunn.y,vP.y-h+2.*(e.r-.5)));}
vec3 f=mix(uF0,uF1,vA.z),c=f*(uSolF*l*vA.x*.62+uHim*(.35*k.b+.65*e.r*e.r)*vA.y+uJord*k.a*(.4+.6*vA.y));
c=c*bu+uGlo*vA.w*pow(1.-e.r,1.5)*3.;
float d=distance(cameraPosition,vP);c=mix(c,uTaake.rgb,(1.-exp(-pow(d*uTaakeD,2.)))*uTaake.a);
gl_FragColor=vec4(c,a*vB.x);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`;
/** sky = await Puff.lag({ maks, felt: { x, z, y, r }, grunn: { T, x, z, l, b } }). felt er området skyggene regnes ut for, grunn er høydene de legger seg mykt mot. */
export class Puff {
  static async lag(o) { const p = new Puff(o); [p.U.uA.value, p.U.uB.value] = await hentArk(); return p; }
  constructor({ maks = 2000, felt = { x: 0, y: 0, z: 0, r: 300 }, grunn = null, ruter = 96 }) {
    this.maks = maks; this.felt = felt; this.N = ruter; const g = this.g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-.5, -.5, 0, .5, -.5, 0, .5, .5, 0, -.5, .5, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]);
    this.d = new Float32Array(maks * 14); const B = this.B = new THREE.InstancedInterleavedBuffer(new Float32Array(maks * 14), 14).setUsage(THREE.DynamicDrawUsage); ['sted', 'data', 'lys'].forEach((n, i) => g.setAttribute(n, new THREE.InterleavedBufferAttribute(B, 4, i * 4))); g.setAttribute('sky', new THREE.InterleavedBufferAttribute(B, 2, 12));
    const C = (...v) => ({ value: new THREE.Color(...v) }); this.U = { uA: { value: null }, uB: { value: null }, uH: { value: grunn?.T || null }, uHR: { value: new THREE.Vector4(grunn?.x || 0, grunn?.z || 0, grunn?.l || 1, grunn?.b || 1) }, uMyk: { value: grunn ? .5 : 0 }, uSol: { value: new THREE.Vector3(-.6, .5, .5) }, uSolF: C(2.6, 2.4, 2.1), uHim: C(.5, .6, .75), uJord: C(.2, .17, .14), uF0: C(.15, .147, .147), uF1: C(.46, .457, .46), uGlo: C(1.6, .35, .05), uTaake: { value: new THREE.Vector4(.6, .7, .8, 0) }, uTaakeD: { value: 1 / 1500 }, uFlat: { value: .58 }, uBunn: { value: new THREE.Vector2(0, 8) } };
    this.m = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: this.U, vertexShader: V, fragmentShader: F, transparent: true, depthWrite: false })); this.m.frustumCulled = false; this.m.renderOrder = 6; this.n = 0; this.nokler = new Uint32Array(maks);
    this.acc = new Float32Array(ruter * ruter); this.topp = new Float32Array(ruter * ruter); this.S = new THREE.DataTexture(new Uint8Array(ruter * ruter).fill(255), ruter, ruter, THREE.RedFormat); this.S.minFilter = this.S.magFilter = THREE.LinearFilter; this.S.unpackAlignment = 1; this.S.needsUpdate = true; this.sA = new THREE.Vector4(); this.sB = new THREE.Vector4(); this.tett = 1.25; this.gulv = .1; this.jevn = .8;
  }
  /** Sted, radius, dekk 0–1, farge (0 mørk, 1 lys), glød 0–1, vridning, hvilken sky (0–5 tett, 6–7 tynn), hvor mye av kanten som er tæret bort 0–1. */
  legg(x, y, z, r, dekk, tone = .5, glo = 0, rot = 0, sky = 0, tynn = .1) { const i = this.n * 14, d = this.d; if (this.n >= this.maks || dekk < .012 || r < .05) return; d[i] = x; d[i + 1] = y; d[i + 2] = z; d[i + 3] = r; d[i + 4] = rot; d[i + 5] = sky; d[i + 6] = dekk; d[i + 7] = tynn; d[i + 8] = 1; d[i + 9] = 1; d[i + 10] = tone; d[i + 11] = glo; this.n++; }
  /** Regner ut skyggene, sorterer bakfra og fram og sender til skjermkortet. */
  ferdig(M) {
    const { n, d, N, acc, topp, nokler, felt: f, U } = this, c = 2 * f.r / N, s = U.uSol.value.copy(M.sol.position).sub(M.sol.target.position).normalize(); U.uSolF.value.copy(M.sol.color).multiplyScalar(M.sol.intensity); acc.fill(0);
    // To retninger på tvers av sollyset
    const l = Math.hypot(s.x, s.z) || 1, ax = -s.z / l, az = s.x / l, bx = -s.x * s.y / l, by = l, bz = -s.z * s.y / l, u0 = f.x * ax + f.z * az - f.r, v0 = f.x * bx + f.y * by + f.z * bz - f.r; this.sA.set(ax / (2 * f.r), 0, az / (2 * f.r), -u0 / (2 * f.r)); this.sB.set(bx / (2 * f.r), by / (2 * f.r), bz / (2 * f.r), -v0 / (2 * f.r));
    const les = (F, a, b) => { a = a < 0 ? 0 : a > N - 1.01 ? N - 1.01 : a; b = b < 0 ? 0 : b > N - 1.01 ? N - 1.01 : b; const i = a | 0, j = b | 0, u = a - i, v = b - j, k = j * N + i; return (F[k] * (1 - u) + F[k + 1] * u) * (1 - v) + (F[k + N] * (1 - u) + F[k + N + 1] * u) * v; };
    for (let i = 0, k = 0; i < n; i++, k += 14) { const D = d[k] * s.x + d[k + 1] * s.y + d[k + 2] * s.z; nokler[i] = Math.max(0, Math.min(1048575, (4000 - D) * 131 | 0)) * 4096 + i; } const o = nokler.subarray(0, n).sort(), e = M.kam.matrixWorldInverse.elements, [hx, hy, hz, ox, oy, oz] = [e[0], e[4], e[8], e[1], e[5], e[9]];
    for (let q = 0; q < n; q++) { const k = (o[q] & 4095) * 14, x = d[k], y = d[k + 1], z = d[k + 2], r = d[k + 3], a = (x * ax + z * az - u0) / c - .5, b = (x * bx + y * by + z * bz - v0) / c - .5; const g = r * .55, sm = les(acc, a, b), A = this.gulv, t = this.tett * 1.1, v = w => A + (1 - A) * Math.exp(-w * t), s0 = v(sm), vh = v(les(acc, a + (hx * ax + hz * az) * g / c, b + (hx * bx + hy * by + hz * bz) * g / c)), vo = v(les(acc, a + (ox * ax + oz * az) * g / c, b + (ox * bx + oy * by + oz * bz) * g / c)); d[k + 8] = s0; d[k + 12] = (vh - s0) / .55; d[k + 13] = (vo - s0) / .55; const R = Math.max(1.5, r * 1.7 / c), R2 = 1 / (R * R), w = d[k + 6] * Math.min(1, r / c) * .42; for (let j = Math.max(0, Math.ceil(b - R)), J = Math.min(N - 1, b + R); j <= J; j++) for (let i = Math.max(0, Math.ceil(a - R)), I = Math.min(N - 1, a + R); i <= I; i++) { const e = 1 - ((i - a) ** 2 + (j - b) ** 2) * R2; if (e > 0) acc[j * N + i] += e * w; } }
    // Jevner ut lyset mellom nabodotter, så skya får store lyse og mørke flater i stedet for at hver dott lever sitt eget liv
    const NX = 32, NY = 14, V = this.jV ??= new Float32Array(NX * NX * NY), W = this.jW ??= new Float32Array(NX * NX * NY), cj = 2 * f.r / NX, X0 = f.x - f.r, Y0 = f.y - cj * 2.5, Z0 = f.z - f.r; V.fill(0); W.fill(0); const rute = (k, g) => { let a = (d[k] - X0) / cj - .5, b = (d[k + 1] - Y0) / cj - .5, e = (d[k + 2] - Z0) / cj - .5; a = a < 0 ? 0 : a > NX - 1.01 ? NX - 1.01 : a; b = b < 0 ? 0 : b > NY - 1.01 ? NY - 1.01 : b; e = e < 0 ? 0 : e > NX - 1.01 ? NX - 1.01 : e; const i = a | 0, j = b | 0, l = e | 0, u = a - i, v = b - j, w = e - l, q = (l * NY + j) * NX + i; return g(q, (1 - u) * (1 - v) * (1 - w), u * (1 - v) * (1 - w), (1 - u) * v * (1 - w), u * v * (1 - w), (1 - u) * (1 - v) * w, u * (1 - v) * w, (1 - u) * v * w, u * v * w); }, P2 = NX * NY;
    for (let k = 0; k < n * 14; k += 14) { const s = d[k + 8], vekt = d[k + 6] * d[k + 3]; rute(k, (q, a, b, c, e, g, h, i, j) => { const z = (q, w) => { w *= vekt; V[q] += w * s; W[q] += w; }; z(q, a); z(q + 1, b); z(q + NX, c); z(q + NX + 1, e); z(q + P2, g); z(q + P2 + 1, h); z(q + P2 + NX, i); z(q + P2 + NX + 1, j); }); }
    for (let k = 0; k < n * 14; k += 14) { const m = rute(k, (q, a, b, c, e, g, h, i, j) => { const z = (q, w) => w * V[q] / (W[q] || 1); return z(q, a) + z(q + 1, b) + z(q + NX, c) + z(q + NX + 1, e) + z(q + P2, g) + z(q + P2 + 1, h) + z(q + P2 + NX, i) + z(q + P2 + NX + 1, j); }); d[k + 8] += (m - d[k + 8]) * this.jevn; }
    const S = this.S.image.data; for (let i = 0; i < S.length; i++) S[i] = 255 * Math.exp(-acc[i] * this.tett * .8); this.S.needsUpdate = true;
    // Himmellyset: dotter langt under toppen av skya får lite
    topp.fill(-1e3); const x0 = f.x - f.r, z0 = f.z - f.r; for (let k = 0; k < n * 14; k += 14) { const r = d[k + 3], a = (d[k] - x0) / c - .5, b = (d[k + 2] - z0) / c - .5, R = Math.max(1, r * .7 / c), h = d[k + 1] + r * .5 * d[k + 6]; for (let j = Math.max(0, Math.ceil(b - R)), J = Math.min(N - 1, b + R); j <= J; j++) for (let i = Math.max(0, Math.ceil(a - R)), I = Math.min(N - 1, a + R); i <= I; i++) { const q = j * N + i; if (topp[q] < h) topp[q] = h; } }
    for (let k = 0; k < n * 14; k += 14) { const a = (d[k] - x0) / c - .5, b = (d[k + 2] - z0) / c - .5, r = d[k + 3]; d[k + 9] = 1 / (1 + Math.max(0, les(topp, a, b) - d[k + 1] - r * .5) / (r * 1.6 + 6)); }
    for (let i = 0, k = 0; i < n; i++, k += 14) { const D = e[2] * d[k] + e[6] * d[k + 1] + e[10] * d[k + 2] + e[14]; nokler[i] = Math.max(0, Math.min(1048575, (8000 + D) * 131 | 0)) * 4096 + i; } nokler.subarray(0, n).sort(); const A = this.B.array; for (let q = 0, k = 0; q < n; q++) { const i = (o[q] & 4095) * 14; for (let c = 0; c < 14; c++) A[k++] = d[i + c]; } this.B.clearUpdateRanges(); this.B.addUpdateRange(0, n * 14); this.B.needsUpdate = true; this.g.instanceCount = n; this.m.visible = n > 0; this.sist = n; this.n = 0;
  }
}
/** Himmelen: fargene øverst og ved horisonten, skyer i et tak som forsvinner mot horisonten, og lyset rundt sola. */
export function himmel() {
  const C = h => ({ value: new THREE.Color(h) }), U = { uInv: { value: new THREE.Matrix4() }, uK: { value: new THREE.Vector3() }, uTopp: C('#3f7fbd'), uMidt: C('#cfe0ea'), uSkyF: C('#fff'), uGlod: C('#ffd9a0'), uSolR: { value: new THREE.Vector3(0, 1, 0) }, uD: { value: new THREE.Vector4(.3, .1, 0, .3) }, uBaand: C('#000'), uStj: { value: 0 } };
  const m = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ uniforms: U, depthWrite: false, depthTest: false, vertexShader: 'varying vec3 vD;uniform mat4 uInv;uniform vec3 uK;void main(){vec4 p=uInv*vec4(position.xy,1.,1.);vD=p.xyz/p.w-uK;gl_Position=vec4(position.xy,1.,1.);}', fragmentShader: `precision highp float;varying vec3 vD;uniform vec3 uTopp,uMidt,uSkyF,uGlod,uSolR,uBaand;uniform vec4 uD;uniform float uStj;
    float ka(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}float su(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(ka(i),ka(i+vec2(1,0)),f.x),mix(ka(i+vec2(0,1)),ka(i+vec2(1,1)),f.x),f.y);}
    #include <common>
    void main(){vec3 d=normalize(vD);float h=max(d.y,0.);vec3 c=mix(uMidt,uTopp,1.-exp(-h*uD.w*10.));float s=max(dot(d,uSolR),0.);c+=uGlod*(pow(s,6.)*.35+pow(s,40.)*.5)*uD.z*(1.-.5*smoothstep(0.,.5,h));
    if(uBaand.r>0.){float a=pow(.5+.5*dot(normalize(uSolR.xz),normalize(d.xz)),4.);c=mix(c,uBaand*vec3(.5,2.3,9.5),.85*a*exp(-h*15.));c=mix(c,uBaand*vec3(1.1,1.6,1.9),.9*a*exp(-h*22.));c=mix(c,uBaand,.8*a*exp(-h*48.));}
    if(uStj>0.&&d.y>.02){vec2 g=vec2(atan(d.x,-d.z),asin(d.y))*70.,i=floor(g);float k=ka(i);if(k>.90)c+=vec3(.9,.95,1.)*uStj*smoothstep(.02,.35,d.y)*smoothstep(.10+.05*fract(k*77.),.0,length(fract(g)-.5-(vec2(ka(i+3.),ka(i+9.))-.5)*.7))*(.15+.85*fract(k*91.)*fract(k*91.));}
    if(d.y>.004&&uD.x>0.){vec2 q=d.xz/(d.y+.09)*uD.y*6.+uD.z*3.;float n=0.,a=.5;for(int i=0;i<5;i++){n+=a*su(q);q=q*2.07+vec2(3.1,1.7);a*=.5;}float w=smoothstep(.42,.78,n)*uD.x*smoothstep(.0,.16,d.y);c=mix(c,uSkyF*(.75+.5*n),w);}
    c+=(ka(gl_FragCoord.xy)-.5)/200.;gl_FragColor=vec4(c,1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    }` })); m.frustumCulled = false; m.renderOrder = -20; return { m, U, /** d: [hvor mye skyer, hvor store, lys rundt sola, hvor fort det mørkner oppover]. baand er et varmt bånd i horisonten der sola er, stj er stjerner */ sett(M, topp, midt, skyF, glod, d, baand, stj = 0) { baand ? U.uBaand.value.copy(baand) : U.uBaand.value.set(0); U.uStj.value = stj; M.kamera(); const k = M.kam; U.uInv.value.multiplyMatrices(k.matrixWorld, k.projectionMatrixInverse); U.uK.value.copy(k.position); U.uTopp.value.copy(topp); U.uMidt.value.copy(midt); U.uSkyF.value.copy(skyF); U.uGlod.value.copy(glod); U.uD.value.set(...d); U.uSolR.value.copy(M.sol.position).sub(M.sol.target.position).normalize(); } };
}
/** Skyggen på bakken: legges inn i skyggeleggingen til landskapet. */
export const SKYGGE = { u: 'uniform sampler2D uSkyT;uniform vec4 uSkyA,uSkyB;uniform float uSkyS;', f: 'float skySk(vec3 p){vec2 q=vec2(dot(p,uSkyA.xyz)+uSkyA.w,dot(p,uSkyB.xyz)+uSkyB.w);if(q.x<0.||q.y<0.||q.x>1.||q.y>1.)return 1.;return mix(1.,texture2D(uSkyT,q).r,uSkyS);}' };
