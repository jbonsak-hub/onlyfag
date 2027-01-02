/* Oljeplattformen og borestrengen. Plattformen er bygd av enkle former i ett nett: fire betongskaft, dekk, boligblokk, boretårn, kraner og helikopterdekk.
   Den er tegnet mange ganger større enn en ekte plattform. */
import { klem, myk } from '../blokk3d/blokk.js?v=3';
import { THREE } from '../blokk3d/motor.js?v=3';
import { fro } from '../blokk3d/roeyk.js?v=3';
const SLUTT = '#include <tonemapping_fragment>\n#include <colorspace_fragment>';

/** Hvor på plattformen boretårnet står. */
export const TAARN = { x: 2.1, z: 2.7 };
export function plattform() {
  const P = [], N = [], F = [], farge = new THREE.Color(), Q = new THREE.Matrix4(), opp = new THREE.Vector3(0, 1, 0), v = new THREE.Vector3();
  const legg = (g, f, m) => { const h = g.index ? g.toNonIndexed() : g; if (m) h.applyMatrix4(m); farge.set(f); P.push(...h.attributes.position.array); N.push(...h.attributes.normal.array); for (let i = 0; i < h.attributes.position.count; i++) F.push(farge.r, farge.g, farge.b); };
  const boks = (x, y, z, b, h, d, f, r = 0) => legg(new THREE.BoxGeometry(b, h, d), f, Q.makeRotationY(r).setPosition(x, y + h / 2, z));
  const ror = (x, y, z, r0, r1, h, f, n = 18) => legg(new THREE.CylinderGeometry(r1, r0, h, n), f, Q.makeTranslation(x, y + h / 2, z));
  const stav = (a, b, r, f) => { const p = new THREE.Vector3(...a), q = new THREE.Vector3(...b), d = q.clone().sub(p), l = d.length(); legg(new THREE.BoxGeometry(r, l, r), f, new THREE.Matrix4().compose(p.add(q).multiplyScalar(.5), new THREE.Quaternion().setFromUnitVectors(opp, d.normalize()), v.set(1, 1, 1))); };
  const gitter = (x, z, y0, y1, b0, b1, k, f, r = .2) => { const s = (y, sx, sz) => { const u = (y - y0) / (y1 - y0), b = (b0 + (b1 - b0) * u) / 2; return [x + sx * b, y, z + sz * b]; }; for (const [a, c] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) stav(s(y0, a, c), s(y1, a, c), r, f); for (let i = 0; i < k; i++) { const a = y0 + (y1 - y0) * (1 - (1 - i / k) ** 1.15), c = y0 + (y1 - y0) * (1 - (1 - (i + 1) / k) ** 1.15); for (const [p, q] of [[[-1, 1], [1, 1]], [[1, 1], [1, -1]], [[-1, -1], [-1, 1]], [[1, -1], [-1, -1]]]) { stav(s(a, ...p), s(c, ...q), r * .6, f); stav(s(a, ...q), s(c, ...p), r * .6, f); stav(s(c, ...p), s(c, ...q), r * .6, f); } } };
  const BET = '#b9b6ad', GRA = '#8d979e', MORK = '#59646c', HVIT = '#eef1f1', GUL = '#e7a92a', ROD = '#b8432f';
  for (const x of [-5.4, 5.4]) for (const z of [-3.6, 3.6]) { ror(x, -7.6, z, 1.75, 1.12, 12.4, BET); ror(x, 4.6, z, 1.15, 1.7, 1, '#a9a69d'); } // skaftene
  boks(0, 5.6, 0, 19, .7, 11.4, MORK); boks(0, 6.3, 0, 18.2, 1.9, 10.6, GRA); for (let i = -4; i < 5; i++) boks(i * 2.05, 6.3, 5.33, .22, 1.9, .12, MORK); boks(0, 8.2, 0, 19, .35, 11.4, '#6d7880'); // dekket
  boks(-6.9, 8.55, -.6, 4.2, 5.2, 8, HVIT); for (let e = 0; e < 4; e++) for (let i = 0; i < 6; i++) boks(-8.4 + i * .6, 9.1 + e * 1.18, 3.42, .34, .5, .06, '#3d5566'); for (let e = 0; e < 4; e++) for (let i = 0; i < 7; i++) boks(-4.77, 9.1 + e * 1.18, -3.9 + i * 1.02, .06, .5, .5, '#3d5566'); // boligblokka
  ror(-7.4, 13.9, -.2, 2.9, 2.9, .28, '#3f6b56', 30); ror(-7.4, 14.18, -.2, 1.9, 1.9, .03, '#e9eef0', 30); ror(-7.4, 14.2, -.2, 1.62, 1.62, .03, '#3f6b56', 30); boks(-7.95, 14.22, -.2, .26, .03, 1.6, '#f4f7f7'); boks(-6.85, 14.22, -.2, .26, .03, 1.6, '#f4f7f7'); boks(-7.4, 14.22, -.2, 1, .03, .26, '#f4f7f7'); // helikopterdekk
  boks(-2.1, 8.55, 1.9, 3.6, 2.6, 5.6, '#a7b0b5'); boks(-2.1, 11.15, 1.4, 3, 1.1, 3.6, GRA); boks(-2, 8.55, -3.4, 3.4, 3.5, 3.4, '#98a3a9'); boks(6.4, 8.55, 1.8, 5, 2.2, 6, '#a3acb1'); boks(6.9, 10.75, .6, 3.4, 1.5, 3, HVIT); boks(6.4, 8.55, -3.6, 4.4, 3.2, 3, GRA); ror(5, 10.75, 3.6, .55, .55, 2.6, '#c9cfd2'); ror(6.5, 10.75, 3.6, .55, .55, 2.6, '#c9cfd2'); ror(8, 10.75, 3.6, .4, .4, 3.6, '#c9cfd2');
  boks(TAARN.x, 8.55, TAARN.z, 4.4, 2.3, 5, ROD); gitter(TAARN.x, TAARN.z, 10.85, 24.5, 3.8, 1.05, 7, '#d9dde0', .26); boks(TAARN.x, 24.5, TAARN.z, 1.5, .5, 1.5, ROD); boks(TAARN.x, 13, TAARN.z, .5, 1.5, .5, GUL); // boretårnet, langt framme, så det står nær borestrengen i snittet
  for (const [x, z, r, l] of [[-3.5, 5, .55, 7.5], [8.7, -4.3, -2.3, 6.5]]) { ror(x, 8.5, z, .5, .42, 3.8, GUL, 10); boks(x, 12.2, z, 1.25, 1.2, 1.25, GUL, r); const a = [x, 12.6, z], c = [x + Math.cos(r) * l, 16.6, z + Math.sin(r) * l]; stav(a, c, .36, GUL); stav([x, 14.5, z], c, .12, MORK); stav([x, 12.4, z], [x, 14.6, z], .3, GUL); stav(c, [c[0], 11, c[2]], .07, MORK); }
  stav([9.2, 8.6, 3.4], [17.4, 18.2, 6.4], .3, '#c3c9cc'); stav([9.2, 8.6, 4.8], [17.4, 18.2, 6.4], .3, '#c3c9cc'); stav([9.2, 10.4, 4.1], [17.4, 18.2, 6.4], .3, '#c3c9cc'); for (let i = 1; i < 8; i++) { const u = i / 8, x = 9.2 + 8.2 * u, y = 8.6 + 9.6 * u, k = 1 - u; stav([x, y, 3.4 + 3 * u], [x, y, 4.8 + 1.6 * u], .16, '#c3c9cc'); stav([x, y, 3.4 + 3 * u], [x, y + 1.8 * k, 4.1 + 2.3 * u], .16, '#c3c9cc'); stav([x, y, 4.8 + 1.6 * u], [x, y + 1.8 * k, 4.1 + 2.3 * u], .16, '#c3c9cc'); } // fakkelbommen
  for (let i = 0; i < 4; i++) { boks(-8.6 + i * 1.25, 7, 5.75, .95, .5, .5, '#e5662a'); } for (const i of [0, 5, 6, 7, 8]) boks(-1 + i * 1.1, 8.55, 5.1, .9, .5 + .5 * fro(i), .7, [ROD, '#3e6f9a', HVIT, GUL][i % 4]); // livbåter og kontainere
  for (const z of [-5.6, 5.6]) for (let i = 0; i < 20; i++) stav([-9.4 + i * .99, 8.55, z], [-9.4 + i * .99, 9.25, z], .07, GUL); for (const z of [-5.6, 5.6]) stav([-9.4, 9.25, z], [9.4, 9.25, z], .09, GUL);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(F, 3));
  const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .78, metalness: .05 })); m.castShadow = m.receiveShadow = true; const G = new THREE.Group(); G.add(m); return G;
}

/** Borestrengen foran snittet: et stålrør med en krone nederst. Oljen stiger opp inne i røret etterpå. */
export class Bor {
  constructor(tid) {
    this.U = { uTid: tid, uTopp: { value: 9 }, uNed: { value: 0 }, uOlje: { value: -1e3 }, uBunn: { value: -50 } };
    this.m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.ShaderMaterial({ uniforms: this.U, transparent: true, depthWrite: false, vertexShader: 'uniform float uTopp,uNed;varying vec2 vP;void main(){float y=mix(uNed-.9,uTopp,position.y+.5);vP=vec2(position.x*2.6,y);gl_Position=projectionMatrix*modelViewMatrix*vec4(vP.x,y,0.,1.);}', fragmentShader: `precision highp float;varying vec2 vP;uniform float uTid,uTopp,uNed,uOlje,uBunn;
      #include <common>
      void main(){float x=abs(vP.x),y=vP.y,e=fwidth(vP.x)*1.1,for1=step(uBunn*.34,y),for2=step(uBunn*.68,y),b=.36+.12*for2+.14*for1,a=1.-smoothstep(b-e,b,x);float k=clamp(1.-x/b,0.,1.);vec3 c=mix(vec3(.16,.19,.21),vec3(.93,.95,.96),smoothstep(0.,.75,k*(.72+.28*smoothstep(.1,-.1,vP.x))));c*=1.-.28*step(.86,fract(y/3.2));
        float o=smoothstep(.05,-.05,y-uOlje)*(1.-smoothstep(b*.52-e,b*.52+e*.5,x));c=mix(c,mix(vec3(.05,.018,.004),vec3(.50,.19,.03),smoothstep(.35,.9,sin(y*1.5-uTid*5.)*.5+.5)*.8),o);
        float d=y-uNed;if(d<1.1){float kr=.30+.52*smoothstep(1.1,.25,d)*smoothstep(-.9,-.1,d)+.02;a=1.-smoothstep(kr-e,kr,x);float w=sin((d*2.2+vP.x*1.6)*5.+uTid*9.);c=mix(vec3(.28,.25,.20),vec3(.86,.72,.42),.5+.5*w*(1.-x));}
        gl_FragColor=vec4(c,a*step(uNed-.9,y));
      ${SLUTT}
      }` })); this.m.frustumCulled = false; this.m.renderOrder = 9; this.m.visible = false;
  }
  /** Spissen er i høyden ned, og oljen har nådd opp til høyden olje. */
  sett(x, topp, ned, bunn, olje = -1e3) { this.m.visible = ned < topp - .2; this.m.position.set(x, 0, .9); this.U.uTopp.value = topp; this.U.uNed.value = ned; this.U.uBunn.value = bunn; this.U.uOlje.value = olje; }
}
