/* Røyk, aske, skyer, gnister og steiner. Hver dott er en firkant som alltid vender mot kameraet og lyssettes som en klump.
   Banene regnes ut fra tida, så et utbrudd kan spilles fram og tilbake og ser likt ut hver gang. */
import * as THREE from '../romlab-vendor/three-0.165.0.module.min.js';
import { bl, klem, myk, STOY } from './blokk.js?v=1';
const V = `attribute vec3 sted;attribute vec4 data;attribute vec4 far;varying vec2 vU;varying vec4 vF;varying vec3 vD;varying vec3 vL;uniform vec3 uSol;
void main(){vU=position.xy*2.;vF=far;vD=data.yzw;vec4 p=modelViewMatrix*vec4(sted,1.);float a=data.w*6.28+data.z*0.;float c=cos(a),s=sin(a);p.xy+=mat2(c,s,-s,c)*position.xy*2.*data.x;vL=normalize((viewMatrix*vec4(uSol,0.)).xyz);vL.xy=mat2(c,-s,s,c)*vL.xy;gl_Position=projectionMatrix*p;}`;
const F = `precision highp float;varying vec2 vU;varying vec4 vF;varying vec3 vD;varying vec3 vL;uniform vec3 uSolF,uSky,uGlo;uniform float uTid;${STOY}
#include <common>
void main(){float r=length(vU);if(r>1.)discard;vec2 q=vU*1.7+vD.z*37.;float n=ru(q+uTid*.05),m=ru(q*2.3+9.);float d=r+.55*(n-.47)+.22*(m-.47);float a=1.-smoothstep(.42,.86,d);if(a<.01)discard;
vec3 N=normalize(vec3(vU+1.1*(vec2(ru(q+vec2(.12,0.)),ru(q+vec2(0.,.12)))-n)*-5.,sqrt(max(0.,1.-r*r))+.25));float l=clamp(dot(N,vL)*.45+.55,0.,1.);l=mix(l,l*l,.6);
vec3 c=vF.rgb*(uSky*(.55+.35*N.y)+uSolF*l*vD.x*1.5);c+=uGlo*vD.y*(.6+1.3*smoothstep(.35,.7,m))*(1.-.6*r);
gl_FragColor=vec4(c,a*vF.a);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`;
export class Dotter {
  constructor(maks = 2000) {
    this.maks = maks; const g = this.g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-.5, -.5, 0, .5, -.5, 0, .5, .5, 0, -.5, .5, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]); this.p = new Float32Array(maks * 3); this.d = new Float32Array(maks * 4); this.f = new Float32Array(maks * 4);
    const b = (a, n) => new THREE.InstancedBufferAttribute(new Float32Array(maks * n), n).setUsage(THREE.DynamicDrawUsage); g.setAttribute('sted', this.P = b(0, 3)); g.setAttribute('data', this.D = b(0, 4)); g.setAttribute('far', this.Fa = b(0, 4)); this.U = { uSol: { value: new THREE.Vector3(-.5, .6, .5) }, uSolF: { value: new THREE.Color('#fff1dc') }, uSky: { value: new THREE.Color('#a9bccd') }, uGlo: { value: new THREE.Color(3.2, .75, .08) }, uTid: { value: 0 } };
    this.m = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: this.U, vertexShader: V, fragmentShader: F, transparent: true, depthWrite: false })); this.m.frustumCulled = false; this.m.renderOrder = 6; this.n = 0; this.orden = new Uint16Array(maks); this.z = new Float32Array(maks);
  }
  /** Legg til en dott: sted, radius, dekk 0–1, farge [r, g, b] lineært, lys 0–1 (hvor mye sol den får), glød 0–1, frø 0–1. */
  legg(x, y, z, r, dekk, f, lys = 1, glo = 0, fro = 0) { const i = this.n; if (i >= this.maks || dekk < .012 || r <= 0) return; this.p[3 * i] = x; this.p[3 * i + 1] = y; this.p[3 * i + 2] = z; this.d[4 * i] = r; this.d[4 * i + 1] = lys; this.d[4 * i + 2] = glo; this.d[4 * i + 3] = fro; this.f[4 * i] = f[0]; this.f[4 * i + 1] = f[1]; this.f[4 * i + 2] = f[2]; this.f[4 * i + 3] = dekk; this.n++; }
  /** Sorterer bakfra og fram og sender til skjermkortet. */
  ferdig(kam, t = 0) { const { n, p, z, orden } = this, e = kam.matrixWorldInverse.elements; for (let i = 0; i < n; i++) { z[i] = e[2] * p[3 * i] + e[6] * p[3 * i + 1] + e[10] * p[3 * i + 2]; orden[i] = i; } const o = orden.subarray(0, n).sort((a, b) => z[a] - z[b]); for (let k = 0; k < n; k++) { const i = o[k]; for (let c = 0; c < 3; c++) this.P.array[3 * k + c] = p[3 * i + c]; for (let c = 0; c < 4; c++) { this.D.array[4 * k + c] = this.d[4 * i + c]; this.Fa.array[4 * k + c] = this.f[4 * i + c]; } } for (const a of [this.P, this.D, this.Fa]) { a.clearUpdateRanges(); a.addUpdateRange(0, n * a.itemSize); a.needsUpdate = true; } this.g.instanceCount = n; this.m.visible = n > 0; this.U.uTid.value = t; this.n = 0; }
}
/* Glødende steiner og lavasprut med hale */
export class Gnister {
  constructor(maks = 600) { this.maks = maks; const g = this.g = new THREE.BufferGeometry(); this.P = new THREE.BufferAttribute(new Float32Array(maks * 6), 3).setUsage(THREE.DynamicDrawUsage); this.C = new THREE.BufferAttribute(new Float32Array(maks * 8), 4).setUsage(THREE.DynamicDrawUsage); g.setAttribute('position', this.P); g.setAttribute('color', this.C); this.m = new THREE.LineSegments(g, new THREE.LineBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false })); this.m.frustumCulled = false; this.m.renderOrder = 7; this.n = 0; }
  legg(a, b, f, s) { const i = this.n; if (i >= this.maks) return; this.P.array.set(a, 6 * i); this.P.array.set(b, 6 * i + 3); this.C.array.set([...f, s], 8 * i); this.C.array.set([f[0], f[1] * .4, 0, 0], 8 * i + 4); this.n++; }
  ferdig() { this.g.setDrawRange(0, this.n * 2); this.P.needsUpdate = this.C.needsUpdate = true; this.m.visible = this.n > 0; this.n = 0; }
}
export const fro = i => { const x = Math.sin(i * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); };
/** Askesøyle: et = { x, y, z, h: høyde, r: radius ved krateret, n, fart, vind: [x, z], styrke 0–1, paraply 0–1, glo } */
export function soyle(D, e, t) {
  const { x, y, z, h, r = 5, n = 700, styrke = 1, vind = [0, 0], paraply = 1, glo = 1, tid = 11 } = e; if (styrke <= .01) return; const mork = e.mork || [.19, .18, .18], lys = e.lys || [.46, .45, .45];
  for (let i = 0; i < n; i++) { const a = fro(i), b = fro(i + 991), c = fro(i + 4217), u = (t / tid + i / n * 1.618) % 1; if (b > styrke * 1.02) continue; const opp = .62, S = u < opp ? u / opp : 1, H = h * (1 - (1 - S) ** 1.8), k = H / h, bred = r + h * (.05 + .17 * k ** 1.3) * k, an = a * 6.283 + u * 1.5, ra = Math.sqrt(c) * bred; let X = x + Math.cos(an) * ra + vind[0] * k * k * h * .25, Y = y + H + (b - .5) * r * .8, Z = z + Math.sin(an) * ra + vind[1] * k * k * h * .25, R = r * 1.1 + bred * (.52 + .3 * b), dekk = myk(0, .03, u) * .96;
    if (u > opp) { const w = (u - opp) / (1 - opp), ut = h * .62 * paraply * Math.sqrt(w) * (.35 + .65 * Math.sqrt(c)); X = x + Math.cos(an) * (bred * .8 * Math.sqrt(c) + ut) + vind[0] * h * (.25 + w * .9); Z = z + Math.sin(an) * (bred * .8 * Math.sqrt(c) + ut) * .8 + vind[1] * h * (.25 + w * .9); Y = y + h * (1 + .05 * Math.sin(an * 3) + .13 * (1 - w) * (b - .3)) + (b - .5) * h * .07; R *= 1 + .5 * w; dekk *= 1 - myk(.45, 1, w); }
    const g = bl(0, 1, k), sol = klem(.62 + .5 * Math.cos(an - 2.3) * Math.sqrt(c) + .15 * k, .2, 1.1); D.legg(X, Y, Z, R, dekk, [bl(mork[0], lys[0], g), bl(mork[1], lys[1], g), bl(mork[2], lys[2], g)], sol, glo * (1 - myk(0, .16, k)) * .9, a); }
}
/** Steiner i bue: hver har sin egen bane. */
export function steiner(G, e, t, grunn) { const { x, y, z, n = 60, fart = 30, tyng = 16, sprett = .5, tid = 3.4, styrke = 1 } = e; for (let i = 0; i < n; i++) { const a = fro(i + 77), b = fro(i + 313), c = fro(i + 1409), fase = t / tid + a, k = Math.floor(fase), u = fase - k, q = fro(i * 3.1 + k * 17.7); if (c > styrke) continue; const an = q * 6.283, v = fart * (.55 + .55 * b), sp = sprett * (.25 + .9 * fro(i + k * 5.3)), vx = Math.cos(an) * v * sp, vz = Math.sin(an) * v * sp, vy = v, s = u * tid, P = w => [x + vx * w, y + vy * w - tyng * w * w / 2, z + vz * w], p = P(s); if (p[1] < (grunn?.(p[0], p[2]) ?? -1e9)) continue; const l = 1 - .75 * u; G.legg(p, P(Math.max(0, s - .16)), [1.6 * l, .62 * l * l, .12 * l], 1); } }
