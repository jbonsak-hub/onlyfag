/* Askesøyler og damp som er bygd av valker, slik de ser ut i virkeligheten: hundrevis av ujevne kuler som stiger, ruller og breier seg ut.
   Alt regnes ut på skjermkortet fra tida, så prosessoren har nesten ingenting å gjøre, og bildet er likt hver gang. Valkene kaster skygge på hverandre og på bakken. */
import * as THREE from '../romlab-vendor/three-0.165.0.module.min.js';
import { fro } from '../blokk3d/roeyk.js?v=1';

/** Støy i tre retninger som kan gjentas i det uendelige: rgb er hellingen, a er verdien. */
let T3; export function stoy3() {
  if (T3) return T3; const N = 64, L = 8, C = N / L, V = new Float32Array(N ** 3), g = new Float32Array(L ** 3 * 3), F = new Float32Array(C), W = new Float32Array(C);
  for (let i = 0; i < L ** 3; i++) { const z = 2 * fro(i * 1.37 + 3) - 1, a = fro(i * 2.11 + 71) * 6.2832, r = Math.sqrt(1 - z * z); g[3 * i] = r * Math.cos(a); g[3 * i + 1] = r * Math.sin(a); g[3 * i + 2] = z; }
  for (let i = 0; i < C; i++) { const u = F[i] = (i + .5) / C; W[i] = u * u * u * (u * (u * 6 - 15) + 10); }
  const P = (x, y, z, a, b, c) => { const k = 3 * (((z & 7) * L + (y & 7)) * L + (x & 7)); return g[k] * a + g[k + 1] * b + g[k + 2] * c; };
  for (let z = 0, n = 0; z < N; z++) for (let y = 0; y < N; y++) for (let x = 0; x < N; x++, n++) { const i = x / C | 0, j = y / C | 0, k = z / C | 0, a = F[x % C], b = F[y % C], c = F[z % C], u = W[x % C], v = W[y % C], w = W[z % C];
    const e = (q, r) => { const s = P(i, j + q, k + r, a, b - q, c - r), t = P(i + 1, j + q, k + r, a - 1, b - q, c - r); return s + (t - s) * u; }, p = e(0, 0), q = e(1, 0), r = e(0, 1), s = e(1, 1), A = p + (q - p) * v, B = r + (s - r) * v; V[n] = (A + (B - A) * w) * 1.45; }
  const D = new Uint8Array(N ** 3 * 4), M = N - 1, at = (x, y, z) => V[((z & M) * N + (y & M)) * N + (x & M)], b8 = v => Math.max(0, Math.min(255, Math.round((v * .5 + .5) * 255)));
  for (let z = 0, n = 0; z < N; z++) for (let y = 0; y < N; y++) for (let x = 0; x < N; x++, n += 4) { const s = C / 2 / 4; D[n] = b8((at(x + 1, y, z) - at(x - 1, y, z)) * s); D[n + 1] = b8((at(x, y + 1, z) - at(x, y - 1, z)) * s); D[n + 2] = b8((at(x, y, z + 1) - at(x, y, z - 1)) * s); D[n + 3] = b8(at(x, y, z)); }
  T3 = new THREE.Data3DTexture(D, N, N, N); T3.format = THREE.RGBAFormat; T3.type = THREE.UnsignedByteType; T3.minFilter = THREE.LinearMipmapLinearFilter; T3.magFilter = THREE.LinearFilter; T3.wrapS = T3.wrapT = T3.wrapR = THREE.RepeatWrapping; T3.generateMipmaps = true; T3.needsUpdate = true; return T3;
}
/* Ei kule av like store trekanter, med delte hjørner */
const kuler = {}; function kule(d) {
  if (kuler[d]) return kuler[d]; const g = new THREE.IcosahedronGeometry(1, d), p = g.attributes.position.array, m = new Map(), P = [], I = []; for (let i = 0; i < p.length; i += 3) { const k = [p[i], p[i + 1], p[i + 2]].map(v => Math.round(v * 4096)).join(); let n = m.get(k); if (n === undefined) { m.set(k, n = P.length / 3); P.push(p[i], p[i + 1], p[i + 2]); } I.push(n); } return kuler[d] = { P: new Float32Array(P), I: new Uint16Array(I) };
}
const HODE = `
precision highp sampler3D;uniform sampler3D uSt;uniform float uT,uKnute;attribute vec4 fr;attribute float nr;varying vec3 vQ,vNv,vD;varying vec4 vFa;varying vec2 vGl;
vec4 st(vec3 q){vec4 a=textureLod(uSt,q*.125,0.);return vec4((a.rgb-.5)*8.,a.a*2.-1.);}
mat3 vri(vec3 k,float a){float c=cos(a),s=sin(a),o=1.-c;return mat3(c+k.x*k.x*o,k.y*k.x*o+k.z*s,k.z*k.x*o-k.y*s,k.x*k.y*o-k.z*s,c+k.y*k.y*o,k.z*k.y*o+k.x*s,k.x*k.z*o+k.y*s,k.y*k.z*o-k.x*s,c+k.z*k.z*o);}
`;
const LAG = `
vec3 sSted,sAkse=vec3(0.,0.,1.);float sR,sRull=0.,sGlo=0.;vec4 sFa;bane(fr,nr,sSted,sR,sFa,sGlo,sAkse,sRull);
vec3 d0=position,dd=vri(sAkse,sRull)*d0,q0=d0*uKnute+fr.xyz*23.;vec4 n0=st(q0),n1=st(q0*2.1+3.7);float b0=sqrt(n0.w*n0.w+.006),b1=sqrt(n1.w*n1.w+.01),hh=.74+.5*b0+.14*b1;
vec3 gg=(n0.w/b0*.5*n0.xyz+n1.w/b1*.14*2.1*n1.xyz)*uKnute;gg-=dot(gg,d0)*d0;mat3 vr=vri(sAkse,sRull);vec3 nv=normalize(vr*(d0*hh-gg));
`;
/** { n, detalj, bane: GLSL, U: {…}, knute } . bane(f, i, sted, R, farge, glo, akse, rull): f er fire tilfeldige tall for valken, i er nummeret. */
export class Skyer {
  constructor({ n = 400, detalj = 5, bane, U = {}, knute = 1.5, skygge = true, kant = .2 }) {
    const k = kule(detalj), g = this.g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(k.P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(k.P, 3)); g.setIndex(new THREE.BufferAttribute(k.I, 1)); const F = new Float32Array(n * 4), R = new Float32Array(n); for (let i = 0; i < n; i++) { for (let c = 0; c < 4; c++) F[4 * i + c] = fro(i * 1.7 + c * 311.3 + 5); R[i] = i; } g.setAttribute('fr', new THREE.InstancedBufferAttribute(F, 4)); g.setAttribute('nr', new THREE.InstancedBufferAttribute(R, 1)); g.instanceCount = n;
    this.U = { uSt: { value: stoy3() }, uT: { value: 0 }, uKnute: { value: knute }, uN: { value: n }, uKant: { value: kant }, uMyk: { value: .5 }, uSol: { value: new THREE.Vector3(-.6, .5, .5) }, uSolF: { value: new THREE.Color(2.6, 2.4, 2.1) }, uGlo: { value: new THREE.Color(2.6, .62, .1) } }; for (const [a, v] of Object.entries(U)) this.U[a] = { value: v };
    const m = new THREE.MeshLambertMaterial(), d = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking }); m.alphaToCoverage = true; const navn = Object.keys(U).map(a => { const v = U[a]; return `uniform ${typeof v === 'number' ? 'float' : v.isVector2 ? 'vec2' : v.isVector3 || v.isColor ? 'vec3' : 'vec4'} ${a};`; }).join('');
    const topp = HODE + 'uniform float uN;' + navn + bane;
    m.onBeforeCompile = s => { Object.assign(s.uniforms, this.U); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + topp).replace('#include <beginnormal_vertex>', LAG + 'vec3 objectNormal=nv;vNv=nv;vD=vr*d0;vQ=q0;vFa=sFa;vGl=vec2(sGlo,min(b0*1.6,1.));').replace('#include <begin_vertex>', 'vec3 transformed=sSted+dd*sR*hh;');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
precision highp sampler3D;uniform sampler3D uSt;uniform float uKant,uT,uKnute,uMyk;uniform vec3 uSol,uSolF,uGlo;varying vec3 vQ,vNv,vD;varying vec4 vFa;varying vec2 vGl;float sB;vec3 wN;vec4 st(vec3 q){vec4 a=texture(uSt,q*.125);return vec4((a.rgb-.5)*8.,a.a*2.-1.);}`)
        .replace('#include <normal_fragment_maps>', `wN=normalize(vNv);{vec4 b=st(vQ*4.7+1.9),c=st(vQ*10.+5.3);vec3 g=sign(b.w)*b.xyz*.085*4.7+sign(c.w)*c.xyz*.03*10.;g-=dot(g,wN)*wN;wN=normalize(wN-g*uMyk);normal=normalize((viewMatrix*vec4(wN,0.)).xyz);sB=smoothstep(0.,.6,vGl.y)*.5+smoothstep(0.,.4,abs(b.w))*.33+smoothstep(0.,.4,abs(c.w))*.17;}
          diffuseColor.rgb=vFa.rgb*mix(.66,1.06,sB);float sK=dot(normalize((viewMatrix*vec4(vD,0.)).xyz),normalize(vViewPosition));diffuseColor.a=smoothstep(0.,uKant,sK+.22*(sB-.5));
          totalEmissiveRadiance+=vFa.rgb*uSolF*(.05+.13*pow(dot(wN,uSol)*.5+.5,1.5))*(.5+.5*sB)+uGlo*vGl.x*pow(1.-sB,2.)*2.5;`); };
    d.onBeforeCompile = s => { Object.assign(s.uniforms, this.U); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + topp).replace('#include <begin_vertex>', LAG + 'vec3 transformed=sSted+dd*sR*hh;'); };
    m.customProgramCacheKey = d.customProgramCacheKey = () => bane; this.m = new THREE.Mesh(g, m); this.m.customDepthMaterial = d; this.m.castShadow = this.m.receiveShadow = skygge; this.m.frustumCulled = false; this.n = n;
  }
  /** Sola og fargen på den hentes fra motoren. */
  sol(M) { this.U.uSol.value.copy(M.sol.position).sub(M.sol.target.position).normalize(); this.U.uSolF.value.copy(M.sol.color).multiplyScalar(M.sol.intensity); }
  sett(t, v = {}) { this.U.uT.value = t; for (const k in v) { const u = this.U[k]; if (typeof v[k] === 'number') u.value = v[k]; else u.value.set(...v[k]); } }
}

/* Tynn røyk, damp, støv og askefall: myke, gjennomsiktige skyer. Formen er tegnet én gang, så hvert punkt på skjermen er billig. */
let T2; function dott() {
  if (T2) return T2; stoy3(); const D3 = T3.image.data, N = 256, D = new Uint8Array(N * N * 4), st = (x, y, z) => { const f = v => { v = v * 8 % 64; return v < 0 ? v + 64 : v; }, a = f(x), b = f(y), c = f(z), i = a | 0, j = b | 0, u = a - i, v = b - j, k = (c | 0) * 4096, q = (x, y) => D3[(k + (y & 63) * 64 + (x & 63)) * 4 + 3] / 127.5 - 1; return (q(i, j) * (1 - u) + q(i + 1, j) * u) * (1 - v) + (q(i, j + 1) * (1 - u) + q(i + 1, j + 1) * u) * v; }, H = new Float32Array(N * N), A = new Float32Array(N * N);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const X = x / N * 4, Y = y / N * 4, kx = ((x % 128) / 128 * 2 - 1) * 1.06, ky = ((y % 128) / 128 * 2 - 1) * 1.06, r = Math.hypot(kx, ky), z = ((x / 128 | 0) + 2 * (y / 128 | 0)) * 2.3 + .7, n = .62 * st(X * .8, Y * .8, z) + .3 * st(X * 1.7, Y * 1.7, z + 3) + .16 * st(X * 3.6, Y * 3.6, z + 5), d = r + .42 * n; A[y * N + x] = Math.max(0, Math.min(1, (.86 - d) / .5)) * Math.max(0, Math.min(1, (1 - r) * 6)); H[y * N + x] = Math.sqrt(Math.max(0, 1 - r * r)) * .5 - .34 * n; }
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const k = y * N + x, h = (a, b) => H[Math.min(N - 1, Math.max(0, b)) * N + Math.min(N - 1, Math.max(0, a))], gx = (h(x + 1, y) - h(x - 1, y)) * 26, gy = (h(x, y + 1) - h(x, y - 1)) * 26, l = 1 / Math.hypot(gx, gy, 1), a = A[k]; D[4 * k] = (-gx * l * .5 + .5) * 255; D[4 * k + 1] = (-gy * l * .5 + .5) * 255; D[4 * k + 2] = 255 * l; D[4 * k + 3] = 255 * a * a * (3 - 2 * a); }
  T2 = new THREE.DataTexture(D, N, N); T2.minFilter = THREE.LinearMipmapLinearFilter; T2.magFilter = THREE.LinearFilter; T2.generateMipmaps = true; T2.needsUpdate = true; return T2;
}
/** Som Skyer, men gjennomsiktig. bane(f, i, sted, R, farge, lys, vri, strekk): farge.a er hvor tett den er, lys er hvor mye sol den får, strekk er høyden delt på bredden. uLava er et sted som lyser. */
export class Slor {
  constructor({ n = 100, bane, U = {}, pluss = false }) {
    const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]); const F = new Float32Array(n * 4), R = new Float32Array(n); for (let i = 0; i < n; i++) { for (let c = 0; c < 4; c++) F[4 * i + c] = fro(i * 1.9 + c * 211.3 + 2); R[i] = i; } g.setAttribute('fr', new THREE.InstancedBufferAttribute(F, 4)); g.setAttribute('nr', new THREE.InstancedBufferAttribute(R, 1)); g.instanceCount = n;
    this.U = { uD: { value: dott() }, uT: { value: 0 }, uN: { value: n }, uSol: { value: new THREE.Vector3(-.6, .5, .5) }, uSolF: { value: new THREE.Color(1, .9, .8) }, uHim: { value: new THREE.Color('#a9bccd') }, uLava: { value: new THREE.Vector4(0, 0, 0, 1) }, uLavaF: { value: new THREE.Color(0, 0, 0) } }; for (const [a, v] of Object.entries(U)) this.U[a] = { value: v };
    const navn = Object.keys(U).map(a => { const v = U[a]; return `uniform ${typeof v === 'number' ? 'float' : v.isVector2 ? 'vec2' : v.isVector3 || v.isColor ? 'vec3' : 'vec4'} ${a};`; }).join('');
    const m = new THREE.ShaderMaterial({ uniforms: this.U, transparent: true, depthWrite: false, blending: pluss ? THREE.AdditiveBlending : THREE.NormalBlending, vertexShader: `attribute vec4 fr;attribute float nr;uniform float uT,uN;uniform vec3 uSol;uniform vec4 uLava;${navn}varying vec2 vU,vS;varying vec3 vL,vK;varying vec4 vF;varying float vLy,vA;
${bane}
void main(){vec3 p;float R=0.,ly=1.,vr=0.,sk=1.;vec4 fa=vec4(.5);bane(fr,nr,p,R,fa,ly,vr,sk);float a=vr+fr.x*6.28*step(sk,1.5),c=cos(a),s=sin(a);mat2 m=mat2(c,s,-s,c);vec4 P=modelViewMatrix*vec4(p,1.);vec2 q=position.xy*vec2(1.,sk);P.xy+=m*q*R;gl_Position=projectionMatrix*P;if(R<=0.||fa.a<.004)gl_Position=vec4(2.,2.,2.,1.);
vU=(position.xy*.47+.5)*.5+.5*floor(vec2(fr.y*2.,fr.z*2.));vL=(viewMatrix*vec4(uSol,0.)).xyz;vL.xy=vL.xy*m;vec3 e=uLava.xyz-p;float l=length(e);vK=(viewMatrix*vec4(e/l,0.)).xyz;vK.xy=vK.xy*m;vA=1./(1.+l*l/(uLava.w*uLava.w));vF=fa;vLy=ly;vS=position.xy;}`,
      fragmentShader: `uniform sampler2D uD;uniform vec3 uSolF,uHim,uLavaF;varying vec2 vU,vS;varying vec3 vL,vK;varying vec4 vF;varying float vLy,vA;
#include <common>
void main(){vec4 d=texture2D(uD,vU);float a=d.a*vF.a;if(a<.004)discard;vec3 N=normalize(vec3(d.rg*2.-1.,d.b+.15));vec3 c=vF.rgb*(uHim*(.6+.4*N.y)+uSolF*vLy*pow(dot(N,normalize(vL))*.5+.5,1.6)+uLavaF*vA*pow(dot(N,normalize(vK))*.5+.5,1.4));gl_FragColor=vec4(c,a);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}` });
    this.m = new THREE.Mesh(g, m); this.m.frustumCulled = false; this.m.renderOrder = 6;
  }
  sol(M, k = 1) { this.U.uSol.value.copy(M.sol.position).sub(M.sol.target.position).normalize(); this.U.uSolF.value.copy(M.sol.color).multiplyScalar(M.sol.intensity * .42 * k); }
  sett(t, v = {}) { this.U.uT.value = t; for (const k in v) { const u = this.U[k]; if (v[k] == null) continue; if (typeof v[k] === 'number') u.value = v[k]; else u.value.set(...v[k]); } }
}
