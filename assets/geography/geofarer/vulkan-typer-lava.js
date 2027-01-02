/* Glødende lava: sprut og steiner i bue, elver som renner nedover terrenget, og lyset de kaster rundt seg. Banene regnes ut på skjermkortet fra tida. */
import * as THREE from '../romlab-vendor/three-0.165.0.module.min.js';
import { STOY } from '../blokk3d/blokk.js?v=3';
import { fro } from '../blokk3d/roeyk.js?v=3';
const type = v => typeof v === 'number' ? 'float' : v.isVector2 ? 'vec2' : v.isVector3 || v.isColor ? 'vec3' : v.isTexture ? 'sampler2D' : 'vec4';
const navn = U => Object.keys(U).map(k => `uniform ${type(U[k])} ${k};`).join(''), pakk = U => Object.fromEntries(Object.entries(U).map(([k, v]) => [k, { value: v }]));
export const settU = (U, v) => { for (const k in v) { const u = U[k]; if (v[k] == null) continue; if (typeof v[k] === 'number' || v[k].isTexture) u.value = v[k]; else u.value.set(...v[k]); } };
/* Fargen på lava: fra nesten svart, via mørkerødt og oransje, til gulhvitt */
export const GLO = `vec3 glo(float v){v=clamp(v,0.,1.2);return vec3(1.,.0,.0)*smoothstep(.02,.5,v)*.9+vec3(.35,.34,.02)*smoothstep(.3,.8,v)+vec3(.5,.5,.34)*smoothstep(.72,1.15,v);}`;

/** Klumper i bue. kast(f, i, o, v, a, liv, str, varm) setter startpunktet, farten, alderen (s), levetida, størrelsen og varmen. */
export class Sprut {
  constructor({ n = 2000, kast, U = {}, hale = .1, tyng = 7, mork = 0, eks }) {
    const g = this.g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]); const F = new Float32Array(n * 4), N = new Float32Array(n); for (let i = 0; i < n; i++) { for (let c = 0; c < 4; c++) F[4 * i + c] = fro(i * 1.31 + c * 97.7 + 9); N[i] = i; } g.setAttribute('fr', new THREE.InstancedBufferAttribute(F, 4)); g.setAttribute('nr', new THREE.InstancedBufferAttribute(N, 1)); if (eks) g.setAttribute('eks', new THREE.InstancedBufferAttribute(eks, 4)); g.instanceCount = n;
    this.U = { uT: { value: 0 }, uAsp: { value: 1 }, uHale: { value: hale }, uTyng: { value: tyng }, uN: { value: n }, uMork: { value: mork }, ...pakk(U) };
    const m = new THREE.ShaderMaterial({ uniforms: this.U, transparent: true, side: THREE.DoubleSide, depthWrite: false, blending: mork ? THREE.NormalBlending : THREE.AdditiveBlending, vertexShader: `attribute vec4 fr;attribute float nr;${eks ? 'attribute vec4 eks;' : ''}float gHale=1.,gPaa=0.;vec3 gP;uniform float uT,uAsp,uHale,uTyng,uN;${navn(U)}varying vec2 vU;varying float vV,vL,vA;
${kast}
void main(){vec3 o,v;float a=0.,liv=1.,str=1.,va=1.;kast(fr,nr,o,v,a,liv,str,va);float dt=min(a,uHale*gHale);vec3 g=vec3(0.,-.5*uTyng,0.);vec3 p=o+v*a+g*a*a,q=o+v*(a-dt)+g*(a-dt)*(a-dt);if(gPaa>.5)p=q=gP;mat4 K=projectionMatrix*viewMatrix*modelMatrix;vec4 P=K*vec4(p,1.),Q=K*vec4(q,1.);
vec2 d=(P.xy/P.w-Q.xy/Q.w)*vec2(uAsp,1.);float L=length(d);d=L>1e-5?d/L:vec2(0.,1.);vec2 n=vec2(-d.y,d.x);float w=str*projectionMatrix[1][1]/P.w;vec4 C=position.y>0.?P:Q;C.xy+=(n*position.x*w+d*position.y*w)*vec2(1./uAsp,1.)*C.w;vU=position.xy;vL=1.+L/(2.*w);vV=va;vA=(a<0.||a>liv||str<=0.)?0.:1.;if(vA<.5)C=vec4(2.,2.,2.,1.);gl_Position=C;}`,
      fragmentShader: `varying vec2 vU;varying float vV,vL,vA;uniform float uMork;${GLO}
void main(){vec2 u=vec2(vU.x,max(0.,abs(vU.y)*vL-(vL-1.)));float r=dot(u,u);float a=exp(-r*3.2)-.04;if(a<=0.)discard;if(uMork>.5){gl_FragColor=vec4(mix(vec3(.055,.05,.05),glo(vV)*1.2,smoothstep(.3,.6,vV)),smoothstep(0.,.25,a));}else gl_FragColor=vec4(glo(vV*(.7+.45*a)),a);
#include <colorspace_fragment>
}` });
    this.m = new THREE.Mesh(g, m); this.m.frustumCulled = false; this.m.renderOrder = 7;
  }
  sett(M, t, v = {}) { this.U.uT.value = t; this.U.uAsp.value = M.W / M.H; settU(this.U, v); }
}

/** Ei elv av lava. sti: [[x, z, bredde], …], hoy(x, z) gir bakken. U.uFront (0–1) er hvor langt den har kommet. */
export function glatt(sti, n = 160) { const P = [], m = sti.length - 1, C = (a, b, c, d, t) => .5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3); for (let i = 0; i <= n; i++) { const s = i / n * m, k = Math.min(m - 1, s | 0), t = s - k, p = j => sti[Math.max(0, Math.min(m, k + j))]; P.push([0, 1, 2].map(q => C(p(-1)[q], p(0)[q], p(1)[q], p(2)[q], t))); } let s = 0; P.forEach((p, i) => { if (i) s += Math.hypot(p[0] - P[i - 1][0], p[1] - P[i - 1][1]); p[3] = s; }); return P; }
/** Avstanden fra et punkt til midten av elva: [avstand, bredde der, hvor langt ned elva (0–1)]. Lenger unna enn maks regnes som uendelig langt, for da går det fort. */
const biter = new WeakMap(), BIT = 9, biteneTil = P => { let l = biter.get(P); if (!l) { l = []; for (let i = 0; i < P.length - 1; i += BIT) { const q = P.slice(i, i + BIT + 1), x = q.map(p => p[0]), z = q.map(p => p[1]); l.push([i, Math.min(P.length - 1, i + BIT), Math.min(...x), Math.max(...x), Math.min(...z), Math.max(...z)]); } biter.set(P, l); } return l; };
export const naerElv = (P, x, z, ut = [0, 0, 0], maks = 1e4) => {
  let b = maks * maks, k = -1, f = 0; for (const [i0, i1, xa, xb, za, zb] of biteneTil(P)) { const ex = x < xa ? xa - x : x > xb ? x - xb : 0, ez = z < za ? za - z : z > zb ? z - zb : 0; if (ex * ex + ez * ez >= b) continue; for (let i = i0; i < i1; i++) { const p = P[i], q = P[i + 1], dx = q[0] - p[0], dz = q[1] - p[1], t = Math.max(0, Math.min(1, ((x - p[0]) * dx + (z - p[1]) * dz) / (dx * dx + dz * dz))), d = (p[0] + dx * t - x) ** 2 + (p[1] + dz * t - z) ** 2; if (d < b) { b = d; k = i; f = t; } } }
  if (k < 0) { ut[0] = 1e4; ut[1] = 1; ut[2] = 0; return ut; } ut[0] = Math.sqrt(b); ut[1] = P[k][2] + (P[k + 1][2] - P[k][2]) * f; ut[2] = (P[k][3] + (P[k + 1][3] - P[k][3]) * f) / P.at(-1)[3]; return ut; };
export class Elv {
  constructor(P, hoy, { over = .8, fart = 9, kald = 1, skala = 1, glod = 1 } = {}) {
    const n = P.length, B = 9, lag = (br, y0) => { const p = new Float32Array(n * B * 3), u = new Float32Array(n * B * 3), I = []; for (let i = 0; i < n; i++) { const a = P[Math.max(0, i - 1)], b = P[Math.min(n - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / l, nz = (b[0] - a[0]) / l; for (let j = 0; j < B; j++) { const v = j / (B - 1) * 2 - 1, w = P[i][2] * br * v, x = P[i][0] + nx * w, z = P[i][1] + nz * w, k = (i * B + j) * 3; p[k] = x; p[k + 1] = hoy(x, z) + y0 * (br > 1 ? 1 : 1 - .55 * v * v); p[k + 2] = z; u[k] = P[i][3]; u[k + 1] = v; u[k + 2] = P[i][2]; if (i < n - 1 && j < B - 1) { const q = i * B + j; I.push(q, q + B, q + 1, q + 1, q + B, q + B + 1); } } } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('uv3', new THREE.BufferAttribute(u, 3)); g.setIndex(I); return g; };
    const L = P.at(-1)[3]; this.U = pakk({ uT: 0, uFront: 1, uL: L, uFart: fart, uKald: kald, uSk: skala, uGl: glod, uLys: 1 }); const V = 'attribute vec3 uv3;varying vec3 vU;void main(){vU=uv3;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', U0 = 'varying vec3 vU;uniform float uT,uFront,uL,uFart,uKald,uSk,uGl,uLys;';
    const m = new THREE.ShaderMaterial({ uniforms: this.U, side: THREE.DoubleSide, vertexShader: V, fragmentShader: `precision highp float;${U0}${STOY}${GLO}
#include <common>
float skorpe(vec2 q){q*=uSk;vec2 c=q*vec2(.1,.2),g=floor(c);float e=9.,e2=9.;for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){vec2 o=g+vec2(x,y),z=o+vec2(kast(o),kast(o+7.))-c;float l=dot(z,z);if(l<e){e2=e;e=l;}else if(l<e2)e2=l;}float k=sqrt(e2)-sqrt(e);return smoothstep(.03,.34,k+.5*(ru(q*.5)-.5));}
void main(){float v=vU.y,u=vU.x,kant=abs(v)+.34*(ru(vec2(u*.11,v*.8+3.))-.47);if(kant>.98)discard;float fr=uFront*uL*1.04,rest=fr-u+6.*(ru(vec2(v*2.,7.))-.5)*2.-5.*v*v;if(rest<0.)discard;
float sp=uFart*(1.-.8*v*v),k=.16,a=fract(uT*k),b=fract(uT*k+.5),w=abs(2.*a-1.);vec2 q=vec2(u,v*vU.z);float s1=skorpe(q-vec2(sp*(a-.5)/k,0.)),s2=skorpe(q-vec2(sp*(b-.5)/k,31.)),s=mix(s1,s2,w),f=u/uL;
float varm=mix(1.08,.5,smoothstep(0.,1.,f*uKald))-.5*s*(.35+.65*smoothstep(0.,.5,f*uKald+.1))-.42*smoothstep(.45,1.,kant)+.22*smoothstep(12.,0.,rest);varm*=.93+.14*ru(vec2(u*.05-uT*.3,v));
vec3 c=mix(vec3(.03,.024,.024)*(.7+.7*s),glo(varm)*1.5,smoothstep(.14,.42,varm));gl_FragColor=vec4(c*uLys,1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}` });
    const h = new THREE.ShaderMaterial({ uniforms: this.U, side: THREE.DoubleSide, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, vertexShader: V, fragmentShader: `${U0}
void main(){float fr=uFront*uL*1.04,r=fr-vU.x,a=exp(-vU.y*vU.y*5.)-.007;a*=smoothstep(-8.,10.,r)*(1.-.55*smoothstep(0.,1.,vU.x/uL*uKald));gl_FragColor=vec4(vec3(1.,.26,.05)*a*.55*uGl*uLys,1.);
#include <colorspace_fragment>
}` });
    this.G = new THREE.Group(); this.a = new THREE.Mesh(lag(1, over), m); this.b = new THREE.Mesh(lag(3.4, over + 1.2), h); this.b.renderOrder = 4; this.a.frustumCulled = this.b.frustumCulled = false; this.G.add(this.a, this.b);
  }
  sett(t, v = {}) { this.U.uT.value = t; settU(this.U, v); this.G.visible = this.U.uFront.value > .003; }
}

/* Mykt lys rundt noe som gløder */
let haloT; export class Halo extends THREE.Sprite {
  constructor(farge = '#ff7a2a', a = .5, dybde = false) { if (!haloT) { const c = document.createElement('canvas'); c.width = c.height = 128; const k = c.getContext('2d'), g = k.createRadialGradient(64, 64, 0, 64, 64, 64); for (let i = 0; i <= 12; i++) { const r = i / 12; g.addColorStop(r, `rgba(255,255,255,${(Math.exp(-r * r * 5) - .0067) * (1 - r)})`); } k.fillStyle = g; k.fillRect(0, 0, 128, 128); haloT = new THREE.CanvasTexture(c); haloT.colorSpace = THREE.SRGBColorSpace; } super(new THREE.SpriteMaterial({ map: haloT, color: farge, transparent: true, opacity: a, depthWrite: false, depthTest: dybde, blending: THREE.AdditiveBlending, toneMapped: false })); this.renderOrder = 8; }
  sett(x, y, z, r, a) { this.position.set(x, y, z); this.scale.set(r * 2, r * 2, 1); this.material.opacity = a; this.visible = a > .004; return this; }
}

/** Magma i snittet: en firkant litt foran snittflata der form(p) gir avstanden til kanten (negativ inni). Seig grøt med krystaller inni, varmt fjell rundt. */
export class Kammer {
  constructor({ x0, y0, x1, y1, z = .7, form, U = {}, ekstra = '', skala = 1 }) {
    this.U = pakk({ uT: 0, uVarm: 1, uSk: skala, uStig: 3, uKb: new THREE.Vector4(x0, y0, x1, y1), ...U }); const g = new THREE.PlaneGeometry(x1 - x0, y1 - y0); g.translate((x0 + x1) / 2, (y0 + y1) / 2, z);
    const m = new THREE.ShaderMaterial({ uniforms: this.U, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1, vertexShader: 'varying vec2 vP;void main(){vP=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `precision highp float;varying vec2 vP;uniform float uT,uVarm,uSk,uStig;uniform vec4 uKb;${navn(U)}${STOY}${GLO}
#include <common>
float smin(float a,float b,float k){float h=clamp(.5+.5*(b-a)/k,0.,1.);return mix(b,a,h)-k*h*(1.-h);}
${form}
void main(){vec2 p=vP,q=p*uSk;float d=form(p)+(ru(q*.16)-.47)*3.4/uSk,w=min(fwidth(d),2.5)+1e-4;float inne=smoothstep(w,-w,d);float n=ru(vec2(q.x*.1,q.y*.07-uT*.02*uStig)),m=ru(q*.45+vec2(0.,-uT*.05*uStig)+9.);vec2 c=q*.62-vec2(0.,uT*.04*uStig),gg=floor(c);vec2 o=vec2(kast(gg),kast(gg+5.))*.5+.25;float kr=smoothstep(.24,.16,length(fract(c)-o)*(.8+.7*kast(gg+2.)))*step(.45,kast(gg+8.));
float v=(.60+.27*smoothstep(.3,.7,n)-.12*smoothstep(.45,.7,m))*uVarm;v-=.34*smoothstep(-5./uSk,0.,d);vec3 f=mix(mix(vec3(.30,.034,.011),vec3(1.06,.20,.020),smoothstep(.16,.58,v)),vec3(1.34,.74,.22),smoothstep(.58,1.04,v));f=mix(f,f*vec3(.46,.32,.28),kr*.6*smoothstep(0.,-4./uSk,d));
float ut=exp(-max(d,0.)*.17*uSk)*.5*uVarm*smoothstep(0.,10./uSk,min(p.x-uKb.x,uKb.z-p.x))*smoothstep(0.,8./uSk,uKb.w-p.y);vec3 col=mix(vec3(1.,.2,.04),f,inne);float a=mix(ut,1.,inne);${ekstra}
gl_FragColor=vec4(col,a);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}` });
    this.m = new THREE.Mesh(g, m); this.m.renderOrder = 2; this.m.frustumCulled = false;
  }
  sett(t, v = {}) { this.U.uT.value = t; settU(this.U, v); }
}
