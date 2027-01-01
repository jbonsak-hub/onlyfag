/* Lavafontener og damp langs sprekken. Dråpene går i bue og regnes ut på skjermkortet fra tida, så alt ser likt ut hver gang. */
import { bl, klem, myk } from '../blokk3d/blokk.js?v=1';
import { THREE } from '../blokk3d/motor.js?v=1';
import { Dotter, fro } from '../blokk3d/roeyk.js?v=1';
const mobil = innerWidth < 700, HODE = '\n#include <common>\n', HALE = '\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}';
/** steder: [{ z: i enheter, styrke 0–1 }] langs sprekken. */
export function ild(steder) {
  const n = steder.length, per = mobil ? 70 : 150, G = new THREE.Group(), U = { uTid: { value: 0 }, uS: { value: steder.map(() => new THREE.Vector4(0, -50, 0, 0)) }, uPx: { value: 1 } };
  const lag = (ant, vs, fs) => { const g = new THREE.BufferGeometry(), F = new Float32Array(ant * 4), I = new Float32Array(ant); for (let i = 0; i < ant; i++) { I[i] = i % n; for (let k = 0; k < 4; k++) F[4 * i + k] = fro(i * 4 + k + 13); } g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(ant * 3), 3)); g.setAttribute('fr', new THREE.BufferAttribute(F, 4)); g.setAttribute('nr', new THREE.BufferAttribute(I, 1));
    const m = new THREE.Points(g, new THREE.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, vertexShader: `attribute vec4 fr;attribute float nr;uniform vec4 uS[${n}];uniform float uTid,uPx;varying vec3 vC;float kast(float p){return fract(sin(p*127.1+11.7)*43758.5453);}void main(){vec4 S=uS[int(nr)];vec3 p=S.xyz;float a=S.w,str;${vs}gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);gl_PointSize=a<.01?0.:str*uPx/gl_Position.w;if(a<.01)gl_Position=vec4(9.,9.,9.,1.);}`, fragmentShader: `precision highp float;varying vec3 vC;${HODE}void main(){float r=length(gl_PointCoord-.5)*2.;if(r>1.)discard;${fs}${HALE}` })); m.frustumCulled = false; m.renderOrder = 7; G.add(m); return m; };
  // Dråpene: høyden avgjør hvor lenge de er i lufta
  lag(n * per, `float h0=10.5*a*(.18+.82*fr.y*fr.y),T=sqrt(8.*h0/13.),c=uTid/T+fr.x,k=floor(c),u=fract(c),an=6.2832*kast(k*3.1+fr.z*91.),w=kast(k*7.7+fr.w*53.);float t=u*T;p.y+=6.5*T*t-6.5*t*t;p.x+=cos(an)*w*h0*.42*u;p.z+=sin(an)*w*h0*.55*u+(fr.w-.5)*4.6;str=.85+.6*fr.z;vC=mix(mix(vec3(5.,2.5,.7),vec3(4.,1.05,.12),smoothstep(0.,.35,u)),vec3(1.3,.13,.01),smoothstep(.35,1.,u));`, `gl_FragColor=vec4(vC,(1.-r*r)*.95);`);
  // Skinnet rundt hver fontene
  lag(n, `str=(26.+10.*fr.x)*(.55+.45*a);p.y+=3.2*a;vC=vec3(1.,.36,.07)*a*(.82+.18*sin(uTid*(5.+4.*fr.y)+fr.x*40.));`, `float g=exp(-r*r*4.2)-.015;gl_FragColor=vec4(vC*1.25,max(g,0.)*.62);`);
  const D = new Dotter(mobil ? 260 : 520); D.U.uSolF.value.set('#ffd9b0'); D.U.uSky.value.set('#8e9bb4'); G.add(D.m);
  return { G, D,
    /** S: [x, y, z, styrke, damp] for hvert sted */
    oppdater(S, t, M, { lys = 1 } = {}) {
      U.uTid.value = t; U.uPx.value = M.H * M.P / (2 * Math.tan(M.k.fov * Math.PI / 360)); S.forEach((s, i) => U.uS.value[i].set(s[0], s[1], s[2], s[3]));
      const nn = mobil ? 7 : 13; for (let k = 0; k < S.length; k++) { const [x, y, z, a, d] = S[k]; if (d < .03) continue; for (let j = 0; j < nn; j++) { const i = k * nn + j, p = fro(i + 77), q = fro(i * 3 + 5), T = 7 + 4 * p, u = (t / T + fro(i * 7 + 1)) % 1, opp = 1 - (1 - u) ** 1.7, r = bl(1.5, 8.5, opp) * (.7 + .6 * q) * bl(.6, 1, d); D.legg(x + (p - .5) * 3 + opp * 21 + 3 * Math.sin(u * 5 + i), y + 2 + opp * (20 + 9 * q) * bl(.5, 1, d), z + (q - .5) * 5 - opp * 9, r, d * .34 * myk(0, .1, u) * (1 - myk(.45, 1, u)), [.72, .71, .73], .75 + .25 * p, a * lys * .8 * (1 - myk(0, .34, u)), q); } }
      M.kamera(); D.ferdig(M.kam, t);
    } };
}
