/* Byene rundt Vesuv i blå time. Lysene ligger der satellittbildet viser bebyggelse, og de i faresonen får en varmere farge.
   data/vulkan-bylys.bin: kartet er delt i ruter på 10 enheter. Først antallet lys i hver rute, så tre byte per lys (sted i ruta, styrke og farge). */
import { bl, myk } from '../blokk3d/blokk.js?v=2';
import { fro } from './vulkan-farer-sky.js?v=2';
import { THREE, mobil } from './vulkan-farer-land.js?v=2';
const { sin, cos, min, max, PI } = Math, MORK = new THREE.Color('#0c1630'), DIS = new THREE.Color('#6a7aa6'), GR = 240, RX = -1200, RZ = -1400, TX = 560, TZ = 438;
/** GLSL: lyset på bakken rundt husene, og lysene som speiler seg i havet som lange striper mot den som ser. Trenger suf() og uAsR. */
export const BYLYS = `uniform sampler2D uByT;uniform float uBy,uSone,uBla;uniform vec3 uBaandF,uBaandR;
vec3 byt(vec2 p){vec2 q=(p-uAsR.xy)/uAsR.zw,e=smoothstep(vec2(0.),vec2(.012),q)*smoothstep(vec2(0.),vec2(.012),1.-q);return texture2D(uByT,clamp(q,0.,1.)).rgb*e.x*e.y;}
vec3 bybakke(vec2 p,vec3 f){vec3 b=byt(p);return(f*.5+.012)*mix(b.r*vec3(1.,.60,.27),(b.r-b.b)*vec3(.62,.50,.36)+b.b*vec3(1.35,.50,.13),uSone);}
vec3 blaahim(vec3 r){float h=max(r.y,0.),a=pow(.5+.5*dot(uBaandR.xz,normalize(r.xz)),4.);vec3 m=uTaake.rgb,c=mix(m,max(uHimF*2.-m,0.),1.-exp(-h*8.));c=mix(c,uBaandF*vec3(.5,2.3,9.5),.85*a*exp(-h*15.));c=mix(c,uBaandF*vec3(1.1,1.6,1.9),.9*a*exp(-h*22.));return mix(c,uBaandF,.8*a*exp(-h*48.));}
vec3 speil(vec3 w){vec2 v=w.xz-cameraPosition.xz;float D=length(v);v/=D;vec2 n=vec2(-v.y,v.x);float u=dot(w.xz,n),l=log(D)*46.,b1=suf(vec2(u*.5+uTidH*.10,l-uTidH*.5)),b2=suf(vec2(u*1.9-uTidH*.16,l*2.6-uTidH*.9)),b=b1*.6+b2*.4,s=0.;
  for(int i=0;i<14;i++){float k=float(i)+.3+.6*b2,d=.42*k*k+.3*k;s+=byt(w.xz+v*d+n*(b-.5)*(.4+.04*d)).g*(k*.84+.3)*exp(-d/24.)*(1.-smoothstep(22.,80.,d));}
  float y=clamp(normalize(cameraPosition-w).y,0.,1.),fr=pow(1.-y,3.);return(blaahim(vec3(v.x,y*1.5+.05+.09*(b-.3),v.y))*(.70+.25*b)+vec3(1.,.40,.10)*(1.-exp(-s*1.5))*.85*uBy*(.12+1.9*b*b))*fr;}`;
export async function byer(M, { H, L, B, sone, K }) {
  const r = await fetch(new URL('data/vulkan-bylys.bin?v=1', import.meta.url)), R = new Uint8Array(await new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()), A = new Uint16Array(R.buffer, 0, GR * GR), N0 = (R.length - GR * GR * 2) / 3, D = R.subarray(GR * GR * 2), G = new THREE.Group(), pos = [], dat = [];
  const inni = (x, z) => x > -L / 2 && x < L / 2 && z > -B && z < 0, W = new Float32Array(TX * TZ), Q = new Float32Array(TX * TZ), Ky = new Float32Array(TX * TZ), hav = (x, z) => inni(x, z) && H(x, z) <= .02;
  for (let c = 0, i = 0; c < GR * GR; c++) for (let e = i + A[c]; i < e; i++) { const x = RX + 10 * (c % GR + (D[i] + .5) / 256), z = RZ + 10 * ((c / GR | 0) + (D[i + N0] + .5) / 256), d = D[i + 2 * N0], st = [.5, 1, 2.1, 4.6][d >> 6], paa = inni(x, z), s = paa && sone(x, z);
    if (paa) { const k = (min(TZ - 1, (z + B) / B * TZ | 0)) * TX + min(TX - 1, (x + L / 2) / L * TX | 0); W[k] += st; if (s) Q[k] += st; if (hav(x + 2.4, z + 1) || hav(x - 1, z + 2.6) || hav(x + 2, z + 4.4)) Ky[k] += st * .6 + .9 * (st > 2) * fro(i + 7) * st; }
    if (!mobil || i & 1) { pos.push(x, paa ? H(x, z) + .3 : .4, z); dat.push(st * (.65 + .7 * fro(i + 3)), (d & 63) / 63, fro(i + 91), s ? 1 : 0); } }
  // Lyset fra alle lampene samlet: bredt utover bakken, og skarpere langs stranda til speilingen i havet
  const jevn = (F, r, n) => { const T = new Float32Array(F.length); for (let g = 0; g < n; g++) { for (let j = 0; j < TZ; j++) { let s = 0; const o = j * TX; for (let i = -r; i < TX; i++) { s += i + r < TX ? F[o + i + r] : 0; if (i - r - 1 >= 0) s -= F[o + i - r - 1]; if (i >= 0) T[o + i] = s / (2 * r + 1); } } for (let i = 0; i < TX; i++) { let s = 0; for (let j = -r; j < TZ; j++) { s += j + r < TZ ? T[(j + r) * TX + i] : 0; if (j - r - 1 >= 0) s -= T[(j - r - 1) * TX + i]; if (j >= 0) F[j * TX + i] = s / (2 * r + 1); } } } return F; };
  jevn(W, 2, 2); jevn(Q, 2, 2); jevn(Ky, 1, 1); const bt = new Uint8Array(TX * TZ * 4); for (let i = 0; i < TX * TZ; i++) { bt[4 * i] = min(255, 150 * W[i] ** .8); bt[4 * i + 2] = min(255, 150 * Q[i] ** .8); bt[4 * i + 1] = 255 * (1 - Math.exp(-5 * Ky[i])); } const T = new THREE.DataTexture(bt, TX, TZ); T.minFilter = T.magFilter = THREE.LinearFilter; T.needsUpdate = true;
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('data', new THREE.Float32BufferAttribute(dat, 4)); const U = { uF: { value: 1 }, uP: { value: 1 }, uT: { value: 0 }, uA: { value: 0 }, uS: { value: 0 }, uD: { value: .0006 } };
  const lys = new THREE.Points(g, new THREE.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, vertexShader: `attribute vec4 data;uniform float uF,uP,uT,uA,uS,uD;varying vec3 vF;varying float vH;
    void main(){vec4 p=viewMatrix*vec4(position,1.);float d=max(-p.z,1.),I=data.x*uF/(d*6.2);I*=smoothstep(data.z*.8,data.z*.8+.2,uA);gl_Position=projectionMatrix*p;gl_Position.z-=.0006*gl_Position.w;float s=clamp(1.15+1.75*sqrt(I),1.5,8.);gl_PointSize=s*uP;vH=smoothstep(2.6,5.,s);
    vec3 f=data.y<.5?mix(vec3(1.,.36,.07),vec3(1.,.62,.27),data.y*2.):mix(vec3(1.,.62,.27),vec3(.80,.90,1.),data.y*2.-1.);f=mix(f,data.w>.5?mix(f,vec3(1.,.29,.035),.8)*1.35:mix(f,vec3(1.,.74,.48),.35)*.74,uS);
    vF=f*min(1.5,.16+I*.85)*min(1.,pow(230./d,1.25))*(.86+.14*sin(uT*(1.2+3.*data.z)+data.z*50.))*exp(-pow(d*uD,2.));}`, fragmentShader: `precision highp float;varying vec3 vF;varying float vH;
    void main(){float r=length(gl_PointCoord-.5)*2.;if(r>1.)discard;float k=1.-r;vec3 c=vF*mix(k*1.25,k*k*k*.5+smoothstep(.34,.12,r)*1.1,vH);gl_FragColor=vec4(c,1.);
    #include <colorspace_fragment>
    }` })); lys.frustumCulled = false; lys.renderOrder = 4; G.add(lys);
  // Fjellene langt bak, i to lag som blir blekere med avstanden
  const fjell = [[560, 30, 3.1, .42], [760, 43, 9.7, .66]].map(([r, h, f, blek], n) => { const P = [], V = [], I = [], m = 260; for (let i = 0; i <= m; i++) { const u = i / m, a = bl(-70, 86, u) * PI / 180, s = k => { const q = u * k + f, j = Math.floor(q), e = q - j, w = e * e * (3 - 2 * e); return fro(j + f * 31) * (1 - w) + fro(j + 1 + f * 31) * w; }, y = h * myk(0, .16, u) * (1 - myk(.82, 1, u)) * (.38 + .62 * s(5) + .3 * (s(17) - .5) + .16 * (s(43) - .5) + .07 * (s(120) - .5)); P.push(-20 + sin(a) * r, -3, -230 - cos(a) * r, -20 + sin(a) * r, max(0, y), -230 - cos(a) * r); V.push(0, 1); if (i < m) I.push(2 * i, 2 * i + 2, 2 * i + 1, 2 * i + 1, 2 * i + 2, 2 * i + 3); }
    const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); q.setAttribute('v', new THREE.Float32BufferAttribute(V, 1)); q.setIndex(I); const mat = new THREE.ShaderMaterial({ uniforms: { uM: { value: new THREE.Color() }, uL: { value: new THREE.Color() } }, side: THREE.DoubleSide, vertexShader: 'attribute float v;varying float w;void main(){w=v;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}', fragmentShader: `varying float w;uniform vec3 uM,uL;void main(){gl_FragColor=vec4(mix(uM,uL,w*w),1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      }` }), e = new THREE.Mesh(q, mat); e.renderOrder = -3 - n; e.userData = blek; G.add(e); return e; });
  return { G, T, oppdater(S, t, { tett }) { const paa = S.fLys > 3.5 || S.fBy > .004; G.visible = paa; if (!paa) return; lys.visible = S.fBy > .004; U.uF.value = M.H / 2 / Math.tan(M.kam.fov * PI / 360); U.uP.value = M.P; U.uT.value = t; U.uA.value = S.fBy; U.uS.value = S.fSone; U.uD.value = tett; for (const e of fjell) { e.material.uniforms.uM.value.set('#7c86a6'); e.material.uniforms.uL.value.copy(MORK).lerp(DIS, e.userData); } } };
}
