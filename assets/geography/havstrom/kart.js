// Verdenskart i WebGL2 som kan zoomes og rulles rundt jorda. Strøm og vind tegnes som partikler med spor.
// Projeksjonen er sylindrisk. Tallet k går fra Miller-aktig (hele verden) til Mercator (nær), så formene stemmer når man zoomer inn.
import { hent, kyst, fart } from './data.js?v=1';
const R = Math.PI / 180, klem = (v, a, b) => Math.max(a, Math.min(b, v)), myk = t => t < .5 ? 4 * t * t * t : 1 - (2 - 2 * t) ** 3 / 2;
const NORD = 84, SOR = -78, kFor = b => .56 + .44 * klem((Math.log(320) - Math.log(b)) / (Math.log(320) - Math.log(90)), 0, 1);
const Y = (lat, k) => Math.log(Math.tan(Math.PI / 4 + k * lat * R / 2)) / k, Yinv = (y, k) => 2 / k * (Math.atan(Math.exp(k * y)) - Math.PI / 4) / R;
export const rolig = matchMedia('(prefers-reduced-motion: reduce)');

const FELLES = `#version 300 es
precision highp float; precision highp sampler2DArray; precision highp int;
uniform vec4 kam; uniform vec3 str;
float Yp(float lat){ return log(tan(.78539816+kam.w*radians(clamp(lat,-88.,88.))*.5))/kam.w; }
float brett(float l){ return l-360.*floor((l+180.)/360.); }
vec2 pos(vec2 q){ return vec2(str.x*.5+radians(brett(q.x-kam.x))*kam.z, str.y*.5-(Yp(q.y)-kam.y)*kam.z); }
vec4 klipp(vec2 p){ return vec4(p.x/str.x*2.-1., 1.-p.y/str.y*2., 0., 1.); }
struct Felt { vec4 boks; ivec3 dim; };
float les(sampler2DArray t, vec4 boks, ivec3 dim, vec2 q, float lag){
  float x=q.x-boks.x; x-=360.*floor(x/360.); x=x/boks.z-.5; float y=(boks.y-q.y)/boks.z-.5; bool helt=float(dim.x)*boks.z>359.;
  if(!helt && (x<-.5||x>float(dim.x)-.5)) return -1.; if(y<-.5||y>float(dim.y)-.5) return -1.; y=max(y,0.); if(!helt) x=max(x,0.);
  ivec2 i=ivec2(floor(vec2(x,y))); vec2 f=vec2(x,y)-vec2(i); float s=0.,v=0.; int l0=int(lag),l1=min(l0+1,dim.z-1); float fl=fract(lag);
  for(int a=0;a<4;a++){ ivec2 d=ivec2(a&1,a>>1), c=i+d; c.x=helt?(c.x+dim.x)%dim.x:min(c.x,dim.x-1); c.y=min(c.y,dim.y-1); float w=(d.x==1?f.x:1.-f.x)*(d.y==1?f.y:1.-f.y); float p=texelFetch(t,ivec3(c,l0),0).r; if(fl>.001) p=mix(p,texelFetch(t,ivec3(c,l1),0).r,fl); if(p>.002){ s+=w; v+=w*p; } }
  return s>.02?(v/s*255.-1.)/254.:-1.;
}
`;
const FLATE_VS = '#version 300 es\nvoid main(){ vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2); gl_Position=vec4(p*2.-1.,0.,1.); }';
const HAV_FS = FELLES + `uniform sampler2DArray fA,fB,fIs; uniform vec4 bA,bB,bIs; uniform ivec3 dA,dB,dIs; uniform vec3 op; uniform vec2 lagAB; uniform float isLag,demp; uniform sampler2D rA,rB; out vec4 ut;
void main(){ vec2 p=vec2(gl_FragCoord.x,str.y*str.z-gl_FragCoord.y)/str.z; vec2 q; q.x=kam.x+degrees((p.x-str.x*.5)/kam.z); q.y=degrees(2./kam.w*(atan(exp(kam.w*(kam.y-(p.y-str.y*.5)/kam.z)))-.78539816));
  vec3 c=mix(vec3(.036,.094,.157),vec3(.052,.137,.212),smoothstep(-1.,.6,cos(radians(q.y))*1.4-.8));
  if(op.x>.001){ float v=les(fA,bA,dA,q,lagAB.x); if(v>=0.){ vec4 f=texture(rA,vec2(v*.996+.002,.5)); c=mix(c,f.rgb*demp,op.x*f.a); } }
  if(op.y>.001){ float v=les(fB,bB,dB,q,lagAB.y); if(v>=0.){ vec4 f=texture(rB,vec2(v*.996+.002,.5)); c=mix(c,f.rgb*demp,op.y*f.a); } }
  if(op.z>.001){ float v=les(fIs,bIs,dIs,q,isLag); c=mix(c,vec3(.93,.97,1.),smoothstep(.12,.55,v)*op.z*.92); }
  ut=vec4(c,1.); }`;
const LAND_VS = FELLES + 'layout(location=0) in vec2 q; uniform float forskyv; void main(){ vec2 p=vec2(str.x*.5+radians(q.x+forskyv-kam.x)*kam.z, str.y*.5-(Yp(q.y)-kam.y)*kam.z); gl_Position=klipp(p); }';
const LAND_FS = FELLES + `uniform sampler2D bilde,rA; uniform sampler2DArray fA; uniform vec4 bA; uniform ivec3 dA; uniform float lys,opA,lagA; out vec4 ut;
void main(){ vec2 p=vec2(gl_FragCoord.x,str.y*str.z-gl_FragCoord.y)/str.z; float lon=kam.x+degrees((p.x-str.x*.5)/kam.z), lat=degrees(2./kam.w*(atan(exp(kam.w*(kam.y-(p.y-str.y*.5)/kam.z)))-.78539816)); vec2 t=vec2(lon/360.+.5,.5-lat/180.);
  vec3 c=textureGrad(bilde,t,vec2(1./(kam.z*6.2832*str.z),0.),vec2(0.,1./(kam.z*3.1416*str.z))).rgb; float g=dot(c,vec3(.3,.55,.15)); c=mix(vec3(g),c,.62); c=c*lys+vec3(.055,.065,.075); if(opA>.001){ float v=les(fA,bA,dA,vec2(lon,lat),lagA); if(v>=0.){ vec4 f=texture(rA,vec2(v*.996+.002,.5)); c=mix(c,f.rgb,opA*smoothstep(.2,.95,f.a)*.85); } } ut=vec4(c,1.); }`;
const LINJE_FS = '#version 300 es\nprecision highp float; uniform vec4 farge; out vec4 ut; void main(){ ut=farge; }';
const SPOR_VS = FELLES + `uniform sampler2D spor; uniform ivec3 dim; uniform vec4 farge; uniform vec2 form; uniform sampler2DArray fT; uniform vec4 bT; uniform ivec3 dT; uniform int modus; uniform sampler2D rampe; uniform float lagT; out vec4 fg; out float side; out float br;
void main(){ int p=gl_InstanceID%dim.x, s=gl_InstanceID/dim.x, H=dim.y; vec4 A=texelFetch(spor,ivec2(p,(dim.z-s+H)%H),0), B=texelFetch(spor,ivec2(p,(dim.z-s-1+H)%H),0); gl_Position=vec4(2.,2.,2.,1.); fg=vec4(0.); side=0.; br=1.; if(A.z!=B.z||A.w<=0.) return;
  vec2 a=pos(A.xy), b=pos(B.xy), d=a-b; float l=length(d); if(l>str.x*.4) return; d=l>1e-4?d/l:vec2(1.,0.); vec2 n=vec2(-d.y,d.x); bool bak=(gl_VertexID&2)!=0; float t=(float(s)+(bak?1.:0.))/float(H-1), w=mix(form.x,form.y,t)*(.55+.6*A.w)+.7; side=(gl_VertexID&1)!=0?1.:-1.; br=w; vec2 q=(bak?b:a)+n*side*w;
  vec3 c=farge.rgb; if(modus==1){ float v=les(fT,bT,dT,A.xy,lagT); if(v>=0.) c=texture(rampe,vec2(v,.5)).rgb; }
  fg=vec4(c,farge.a*A.w*pow(1.-t,1.15)); gl_Position=klipp(q); }`;
const SPOR_FS = '#version 300 es\nprecision highp float; in vec4 fg; in float side; in float br; out vec4 ut; void main(){ float a=fg.a*clamp((1.-abs(side))*br/.9,0.,1.); ut=vec4(fg.rgb,a); }';
const PIL_VS = FELLES + `uniform sampler2D spor; uniform ivec3 dim; uniform vec4 farge; uniform float stor; out vec4 fg; out float side; out float br;
void main(){ int p=gl_InstanceID, H=dim.y; vec4 A=texelFetch(spor,ivec2(p,dim.z),0), B=texelFetch(spor,ivec2(p,(dim.z-2+H)%H),0); gl_Position=vec4(2.,2.,2.,1.); fg=vec4(0.); side=0.; br=9.; if(A.z!=B.z||A.w<=0.) return; vec2 a=pos(A.xy), d=a-pos(B.xy); float l=length(d); if(l>str.x*.4||l<.05) return; d/=l; vec2 n=vec2(-d.y,d.x), q=gl_VertexID==0?a+d*stor*1.5:gl_VertexID==1?a-d*stor*.5+n*stor*.85:a-d*stor*.5-n*stor*.85; fg=vec4(farge.rgb,farge.a*A.w); gl_Position=klipp(q); }`;

const hex = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
/** Fargeskala: [[plass 0–1, '#rrggbb', dekkevne], …] */
export function skala(S) { const b = new Uint8Array(1024); for (let i = 0; i < 256; i++) { const v = i / 255; let k = S.findIndex(s => s[0] >= v); k = k < 1 ? k < 0 ? S.length - 1 : 1 : k; const [a, c, o = 1] = S[k - 1], [e, d, u = 1] = S[k], p = klem((v - a) / (e - a || 1), 0, 1), C = hex(c), D = hex(d); for (let q = 0; q < 3; q++) b[i * 4 + q] = C[q] + (D[q] - C[q]) * p; b[i * 4 + 3] = 255 * (o + (u - o) * p); } return b; }
/** Farge som tekst for en verdi 0–1 på en av skalaene. */
export const farge = (navn, v, o = 1) => { const b = (farge[navn] ||= skala(SKALA[navn])), i = Math.round(klem(v, 0, 1) * 255) * 4; return `rgba(${b[i]},${b[i + 1]},${b[i + 2]},${o})`; };
export const stripe = S => `linear-gradient(90deg,${S.map(([v, c]) => `${c} ${(v * 100).toFixed(1)}%`).join(',')})`;
export const SKALA = {
  varmkald: [[0, '#2f7dff'], [.22, '#3f9dff'], [.4, '#86cdfb'], [.5, '#e4ecec'], [.58, '#ffc98d'], [.74, '#ff8748'], [1, '#ff4a2b']],
  temp: [[0, '#16245c'], [.12, '#1f4c9c'], [.27, '#2f8fc4'], [.42, '#53bfae'], [.55, '#a9d37c'], [.68, '#f3d56a'], [.82, '#f08d3f'], [.93, '#d6442f'], [1, '#a11d2c']],
  stille: [[0, '#16245c'], [.2, '#1f4c9c'], [.35, '#2f8fc4'], [.5, '#53bfae'], [.6, '#a9d37c'], [.68, '#f3d56a'], [.77, '#f08d3f'], [.86, '#d6442f'], [1, '#a11d2c']],
  avvik: [[0, '#123a8c'], [.18, '#2566c0'], [.34, '#5b9cd8'], [.46, '#2c5b80', .75], [.5, '#1b3a55', .35], [.54, '#80533f', .75], [.64, '#e58a45'], [.8, '#e0482f'], [1, '#8f0f2a']],
  alger: [[0, '#0b1d3a'], [.3, '#0f3356'], [.45, '#14606e'], [.56, '#1f9368'], [.68, '#5cc24d'], [.82, '#c4e04a'], [1, '#fff27a']],
  regn: [[0, '#8a4b12'], [.25, '#c98a3c'], [.42, '#6e5a3c', .8], [.5, '#1b3a55', .2], [.58, '#2c6b70', .8], [.75, '#2fae9f'], [1, '#7ff0d4']]
};

export class Kart {
  constructor(rot, valg = {}) {
    this.rot = rot; this.valg = valg; this.c = document.createElement('canvas'); this.o = document.createElement('canvas'); this.navn = document.createElement('div'); this.navn.className = 'navn'; this.c.setAttribute('aria-hidden', 'true'); this.o.setAttribute('aria-hidden', 'true'); rot.prepend(this.c, this.o, this.navn);
    const g = this.g = this.c.getContext('webgl2', { antialias: true, stencil: true, alpha: false, powerPreference: 'high-performance' }); if (!g) throw new Error('webgl'); this.x = this.o.getContext('2d');
    this.kam = { lon: 0, lat: 8, b: 360 }; this.felt = {}; this.tegnere = new Set(); this.merker = []; this.urort = true; this.bunn = [{ op: 0 }, { op: 0 }]; this.isOp = 0; this.landlys = .72; this.demp = 1; this.tid = 0; this.ramper = {};
    const prog = (v, f) => { const p = g.createProgram(); for (const [t, s] of [[g.VERTEX_SHADER, v], [g.FRAGMENT_SHADER, f]]) { const q = g.createShader(t); g.shaderSource(q, s); g.compileShader(q); if (!g.getShaderParameter(q, g.COMPILE_STATUS)) throw new Error(g.getShaderInfoLog(q)); g.attachShader(p, q); } g.linkProgram(p); if (!g.getProgramParameter(p, g.LINK_STATUS)) throw new Error(g.getProgramInfoLog(p)); const u = {}; for (let i = 0; i < g.getProgramParameter(p, g.ACTIVE_UNIFORMS); i++) { const n = g.getActiveUniform(p, i).name; u[n] = g.getUniformLocation(p, n); } return { p, u }; };
    this.pr = { hav: prog(FLATE_VS, HAV_FS), landform: prog(LAND_VS, LINJE_FS), land: prog(FLATE_VS, LAND_FS), spor: prog(SPOR_VS, SPOR_FS), pil: prog(PIL_VS, SPOR_FS) };
    this.tom = g.createVertexArray(); this.tomFelt = this.feltTekstur({ w: 1, h: 1, n: 1, d: new Uint8Array(1), vest: 0, nord: 0, steg: 1 }); for (const n in SKALA) this.rampe(n, SKALA[n]);
    this.strom = new Partikler(this, 20, { px: 1.75, ref: 1, pot: .62 }); this.vind = new Partikler(this, 12, { px: 2.5, ref: 9, pot: .7 });
    this.lytt(); new ResizeObserver(() => this.mal()).observe(rot); this.mal();
    new IntersectionObserver(e => { this.synlig = e.at(-1).isIntersecting; this.start(); }).observe(rot); document.addEventListener('visibilitychange', () => this.start()); this.klar = this.last();
  }
  async last() {
    const g = this.g; const [[ant, pkt]] = await Promise.all([kyst(), this.bilde('land-liten.webp')]); const T = [], L = []; let s = 0; for (const n of ant) { for (let i = 1; i < n - 1; i++) T.push(s, s + i, s + i + 1); for (let i = 0; i < n - 1; i++) { const a = s + i, b = a + 1; if (pkt[2 * a + 1] > -88 && pkt[2 * b + 1] > -88) L.push(a, b); } s += n; }
    this.kyst = g.createVertexArray(); g.bindVertexArray(this.kyst); g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, pkt, g.STATIC_DRAW); g.enableVertexAttribArray(0); g.vertexAttribPointer(0, 2, g.FLOAT, false, 0, 0);
    this.trekanter = [g.createBuffer(), T.length]; this.streker = [g.createBuffer(), L.length]; for (const [b, d] of [[this.trekanter[0], T], [this.streker[0], L]]) { g.bindBuffer(g.ELEMENT_ARRAY_BUFFER, b); g.bufferData(g.ELEMENT_ARRAY_BUFFER, new Uint32Array(d), g.STATIC_DRAW); } g.bindVertexArray(null); this.tegnPaaNytt();
  }
  async bilde(navn) { const s = await fetch(new URL('../milankovitch/' + navn + '?v=1', import.meta.url)), b = await createImageBitmap(await s.blob()), g = this.g, t = g.createTexture(); g.bindTexture(g.TEXTURE_2D, t); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA8, g.RGBA, g.UNSIGNED_BYTE, b); g.generateMipmap(g.TEXTURE_2D); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.LINEAR_MIPMAP_LINEAR); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_S, g.REPEAT); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE); const gammel = this.landbilde; this.landbilde = t; if (gammel) g.deleteTexture(gammel); this.landnavn = navn; this.tegnPaaNytt(); }
  rampe(navn, S) { const g = this.g, t = g.createTexture(); g.bindTexture(g.TEXTURE_2D, t); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA8, 256, 1, 0, g.RGBA, g.UNSIGNED_BYTE, skala(S)); for (const q of [g.TEXTURE_MIN_FILTER, g.TEXTURE_MAG_FILTER]) g.texParameteri(g.TEXTURE_2D, q, g.LINEAR); for (const q of [g.TEXTURE_WRAP_S, g.TEXTURE_WRAP_T]) g.texParameteri(g.TEXTURE_2D, q, g.CLAMP_TO_EDGE); this.ramper[navn] = t; }
  feltTekstur(f) { const g = this.g, t = g.createTexture(); g.bindTexture(g.TEXTURE_2D_ARRAY, t); g.pixelStorei(g.UNPACK_ALIGNMENT, 1); g.texImage3D(g.TEXTURE_2D_ARRAY, 0, g.R8, f.w, f.h, f.n, 0, g.RED, g.UNSIGNED_BYTE, f.d); for (const q of [g.TEXTURE_MIN_FILTER, g.TEXTURE_MAG_FILTER]) g.texParameteri(g.TEXTURE_2D_ARRAY, q, g.NEAREST); return { t, boks: [f.vest, f.nord, f.steg, 0], dim: [f.w, f.h, f.n] }; }
  async last_(navn) { const f = await hent(navn); return f.gl ||= this.feltTekstur(f); }
  /** Hva som ligger på havet: { felt, lag, rampe, styrke } eller null. Går mykt over fra det forrige. */
  async havbunn(b) { const nr = this.bunnNr = (this.bunnNr || 0) + 1; const t = b && await this.last_(b.felt); if (nr !== this.bunnNr) return; const [a, c] = this.bunn; if (b && a.t === t && a.rampe === b.rampe) { a.lag = b.lag || 0; a.maal = b.styrke ?? 1; } else { this.bunn = [{ t, rampe: b?.rampe, over: b?.over, lag: b?.lag || 0, op: 0, maal: b ? b.styrke ?? 1 : 0 }, { ...a, maal: 0 }]; } this.tegnPaaNytt(); }
  async is(paa) { if (paa) this.isT = await this.last_('vinter'); this.isMaal = paa ? 1 : 0; this.tegnPaaNytt(); }
  mal() { const r = this.rot.getBoundingClientRect(); if (!r.width || !r.height) return; this.W = r.width; this.H = r.height; this.d = Math.min(2, devicePixelRatio || 1); for (const c of [this.c, this.o]) { c.width = Math.round(this.W * this.d); c.height = Math.round(this.H * this.d); } if (this.urort && this.maal) this.kam = this.tilKamera(this.maal); this.beregn(); this.strom.antall(); this.vind.antall(); this.tegnPaaNytt(); }
  /** Største utsnitt i grader. På høye skjermer fyller kartet minst 78 % av høyden, og resten av verden nås ved å dra. */
  get bmaks() { const k = kFor(360); return Math.min(360, this.W * (Y(NORD, k) - Y(SOR, k)) / R / (.78 * this.H)); }
  beregn() { const k = this.kam; k.b = klem(k.b, 6, this.bmaks); this.k = kFor(k.b); this.s = this.W / (k.b * R); const h = this.H / this.s / 2, n = Y(NORD, this.k) - h, s = Y(SOR, this.k) + h; let y = Y(klem(k.lat, SOR, NORD), this.k); y = n > s ? klem(y, s, n) : (n + s) / 2; this.Y0 = y; k.lat = Yinv(y, this.k); k.lon = ((k.lon + 180) % 360 + 360) % 360 - 180; }
  /** Skjermplass for et sted. */
  xy(lon, lat) { let d = lon - this.kam.lon; d -= 360 * Math.floor((d + 180) / 360); return [this.W / 2 + d * R * this.s, this.H / 2 - (Y(lat, this.k) - this.Y0) * this.s]; }
  sted(x, y) { const lon = this.kam.lon + (x - this.W / 2) / this.s / R; return [((lon + 180) % 360 + 360) % 360 - 180, Yinv(this.Y0 - (y - this.H / 2) / this.s, this.k)]; }
  /** Et utsnitt [vest, sør, øst, nord] som får plass i figuren. Øst kan være over 180. */
  tilKamera([v, s, o, n], luft = 1) { let b = o - v; for (let i = 0; i < 12; i++) { const k = kFor(b), h = (Y(n, k) - Y(s, k)) / R; b = Math.max((o - v) * luft, h * luft * this.W / this.H); if (b > this.bmaks) { b = this.bmaks; break; } } const k = kFor(b); return { lon: (v + o) / 2, lat: Yinv((Y(n, k) + Y(s, k)) / 2, k), b }; }
  vis(boks, ms = 1500) { this.maal = boks; this.urort = true; this.onKamera?.(); const til = this.tilKamera(boks); if (!this.W) return Promise.resolve(); if (!ms || rolig.matches) { this.kam = til; this.flytur = null; this.beregn(); this.tegnPaaNytt(); return Promise.resolve(); } const fra = { ...this.kam }; let d = til.lon - fra.lon; d -= 360 * Math.round(d / 360); return new Promise(ok => { this.flytur?.ok(); this.flytur = { fra, til, d, t: 0, ms, ok }; this.start(); }); }
  bryt() { this.urort = false; this.flytur?.ok(); this.flytur = null; this.onKamera?.(); }
  zoom(f, x = this.W / 2, y = this.H / 2) { const [lo, la] = this.sted(x, y); this.bryt(); this.kam.b = klem(this.kam.b * f, 8, this.bmaks); this.beregn(); const [a, b] = this.xy(lo, la); this.flytt(a - x, b - y); }
  flytt(dx, dy) { this.kam.lon += dx / this.s / R; this.kam.lat = Yinv(this.Y0 - dy / this.s, this.k); this.beregn(); this.tegnPaaNytt(); }
  lytt() {
    const el = this.rot, P = new Map(); let sum = 0, t0 = 0, avst = 0; const loc = e => { const r = el.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    el.addEventListener('pointerdown', e => { if (e.target.closest('button,input,a')) return; if (e.button) return; P.set(e.pointerId, loc(e)); if (P.size === 1) { sum = 0; t0 = performance.now(); this.drar = this.valg.grip?.(...loc(e)) || null; } if (P.size === 2) { const [a, b] = [...P.values()]; avst = Math.hypot(a[0] - b[0], a[1] - b[1]); } try { el.setPointerCapture(e.pointerId); } catch { /* borte */ } });
    el.addEventListener('pointermove', e => { const p = loc(e), f = P.get(e.pointerId); if (!f) { this.valg.svev?.(...p); return; } P.set(e.pointerId, p); sum += Math.hypot(p[0] - f[0], p[1] - f[1]); if (this.drar) { this.drar(...p); this.tegnPaaNytt(); return; } if (P.size === 2) { const [a, b] = [...P.values()], q = Math.hypot(a[0] - b[0], a[1] - b[1]); if (avst > 0 && q > 0 && !this.last2) this.zoom(avst / q, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2); avst = q; } else if (sum > 5 && !this.fast) { this.bryt(); this.flytt(f[0] - p[0], f[1] - p[1]); } });
    const slutt = e => { if (!P.has(e.pointerId)) return; const p = P.get(e.pointerId); P.delete(e.pointerId); if (this.drar) { this.drar = null; this.valg.slipp?.(...p); return; } if (e.type === 'pointerup' && !P.size && sum < 8 && performance.now() - t0 < 700) this.klikk(...p); }; el.addEventListener('pointerup', slutt); el.addEventListener('pointercancel', slutt);
    el.addEventListener('wheel', e => { if (this.fast) return; e.preventDefault(); this.zoom(Math.exp(klem(e.deltaY, -120, 120) * .0022), ...loc(e)); }, { passive: false });
    el.addEventListener('keydown', e => { if (e.target !== el) return; const n = { ArrowLeft: [-60, 0], ArrowRight: [60, 0], ArrowUp: [0, -60], ArrowDown: [0, 60] }[e.key]; if (this.valg.tast?.(e)) { e.preventDefault(); return; } if (n && !this.fast) { e.preventDefault(); this.bryt(); this.flytt(...n); } else if ('+-'.includes(e.key) && !this.fast) this.zoom(e.key === '+' ? .7 : 1.4); else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); this.klikk(this.W / 2, this.H / 2); } });
  }
  klikk(x, y) { const [lo, la] = this.sted(x, y); if (la < NORD + 4 && la > SOR - 4) this.valg.klikk?.(lo, la, x, y); }
  /** Navn og knapper oppå kartet: { id, tekst, lon, lat, klasse, trykk, under } */
  settNavn(L) { this.merker = L; const bygd = L.map(m => { const e = document.createElement(m.trykk ? 'button' : 'span'); if (m.trykk) { e.type = 'button'; e.addEventListener('click', () => m.trykk(m)); } e.className = m.klasse || ''; e.dataset.id = m.id || ''; e.innerHTML = m.tekst; m.el = e; return e; }); this.navn.replaceChildren(...bygd); this.maalt = false; this.tegnPaaNytt(); }
  tegnPaaNytt() { this.skitten = true; this.start(); }
  start() { if (this.gaar || document.hidden || this.synlig === false) return; this.gaar = true; let f = performance.now(); const runde = n => { if (document.hidden || this.synlig === false) { this.gaar = false; return; } const ekte = Math.min(.25, (n - f) / 1000), dt = Math.min(.05, ekte); f = n; if (this.flytur) this.flytur.t += (ekte - dt) * 1000; const mer = this.steg(dt); if (mer) requestAnimationFrame(runde); else this.gaar = false; }; requestAnimationFrame(runde); }
  steg(dt) {
    let mer = false; this.tid += dt; const F = this.flytur; if (F) { F.t += dt * 1000; const t = myk(klem(F.t / F.ms, 0, 1)); this.kam = { lon: F.fra.lon + F.d * t, lat: F.fra.lat + (F.til.lat - F.fra.lat) * t, b: Math.exp(Math.log(F.fra.b) + (Math.log(F.til.b) - Math.log(F.fra.b)) * t) }; this.beregn(); this.skitten = mer = true; if (F.t >= F.ms) { this.flytur = null; F.ok(); } }
    for (const b of this.bunn) if (Math.abs((b.maal || 0) - b.op) > .004) { b.op += klem((b.maal || 0) - b.op, -dt * 2.2, dt * 2.2); this.skitten = mer = true; } if (Math.abs((this.isMaal || 0) - this.isOp) > .004) { this.isOp += klem((this.isMaal || 0) - this.isOp, -dt * 2, dt * 2); this.skitten = mer = true; }
    for (const p of [this.strom, this.vind]) if (p.steg(dt)) { this.skitten = true; mer = mer || !rolig.matches || p.varm > 0; } for (const t of this.tegnere) if (t.steg?.(dt)) this.skitten = mer = true;
    if (this.skitten) { this.skitten = false; this.tegn(); } return mer;
  }
  felles(p) { const g = this.g; g.useProgram(p.p); g.uniform4f(p.u.kam, this.kam.lon, this.Y0, this.s, this.k); g.uniform3f(p.u.str, this.W, this.H, this.d); }
  feltInn(p, enhet, T, B, D, f) { const g = this.g; f ||= this.tomFelt; g.activeTexture(g.TEXTURE0 + enhet); g.bindTexture(g.TEXTURE_2D_ARRAY, f.t); g.uniform1i(p.u[T], enhet); g.uniform4fv(p.u[B], f.boks); g.uniform3iv(p.u[D], f.dim); }
  bildeInn(p, enhet, navn, t) { const g = this.g; g.activeTexture(g.TEXTURE0 + enhet); g.bindTexture(g.TEXTURE_2D, t); g.uniform1i(p.u[navn], enhet); }
  tegn() {
    const g = this.g; if (!this.W || g.isContextLost()) return; g.viewport(0, 0, this.c.width, this.c.height); g.clear(g.COLOR_BUFFER_BIT | g.STENCIL_BUFFER_BIT); g.disable(g.BLEND); g.disable(g.STENCIL_TEST); g.bindVertexArray(this.tom);
    const h = this.pr.hav, [a, b] = this.bunn; this.felles(h); this.feltInn(h, 0, 'fA', 'bA', 'dA', b.t); this.feltInn(h, 1, 'fB', 'bB', 'dB', a.t); this.feltInn(h, 2, 'fIs', 'bIs', 'dIs', this.isT); this.bildeInn(h, 3, 'rA', this.ramper[b.rampe] || this.ramper.temp); this.bildeInn(h, 4, 'rB', this.ramper[a.rampe] || this.ramper.temp); g.uniform3f(h.u.op, b.t ? b.op : 0, a.t ? a.op : 0, this.isT ? this.isOp : 0); g.uniform2f(h.u.lagAB, b.lag || 0, a.lag || 0); g.uniform1f(h.u.isLag, 1); g.uniform1f(h.u.demp, this.demp); g.drawArrays(g.TRIANGLES, 0, 3);
    g.enable(g.BLEND); g.blendFuncSeparate(g.SRC_ALPHA, g.ONE_MINUS_SRC_ALPHA, g.ONE, g.ONE); this.strom.tegn();
    if (this.kyst) { const f = this.pr.landform; this.felles(f); g.bindVertexArray(this.kyst); const halv = this.kam.b / 2, rundt = [-360, 0, 360].filter(o => this.kam.lon - halv < 200 + o && this.kam.lon + halv > -200 + o);
      if (this.landbilde) { g.enable(g.STENCIL_TEST); g.stencilMask(1); g.stencilFunc(g.ALWAYS, 0, 1); g.stencilOp(g.KEEP, g.KEEP, g.INVERT); g.colorMask(false, false, false, false); g.bindBuffer(g.ELEMENT_ARRAY_BUFFER, this.trekanter[0]); for (const o of rundt) { g.uniform1f(f.u.forskyv, o); g.drawElements(g.TRIANGLES, this.trekanter[1], g.UNSIGNED_INT, 0); } g.colorMask(true, true, true, true); g.stencilOp(g.KEEP, g.KEEP, g.KEEP); g.stencilFunc(g.EQUAL, 1, 1); const l = this.pr.land; this.felles(l); this.bildeInn(l, 0, 'bilde', this.landbilde); g.uniform1f(l.u.lys, this.landlys); const A = this.bunn[0]; this.feltInn(l, 1, 'fA', 'bA', 'dA', A.t); this.bildeInn(l, 2, 'rA', this.ramper[A.rampe] || this.ramper.temp); g.uniform1f(l.u.opA, A.t && A.over ? A.op : 0); g.uniform1f(l.u.lagA, A.lag || 0); g.bindVertexArray(this.tom); g.disable(g.BLEND); g.drawArrays(g.TRIANGLES, 0, 3); g.enable(g.BLEND); g.disable(g.STENCIL_TEST); if (this.kam.b < 110 && this.landnavn !== 'land.webp' && !this.lasterLand) { this.lasterLand = true; this.bilde('land.webp').catch(() => {}); } }
      this.felles(f); g.bindVertexArray(this.kyst); g.bindBuffer(g.ELEMENT_ARRAY_BUFFER, this.streker[0]); g.uniform4f(f.u.farge, .82, .9, .94, .5); for (const o of rundt) { g.uniform1f(f.u.forskyv, o); g.drawElements(g.LINES, this.streker[1], g.UNSIGNED_INT, 0); } g.bindVertexArray(this.tom); }
    this.vind.tegn();
    const x = this.x; x.setTransform(this.d, 0, 0, this.d, 0, 0); x.clearRect(0, 0, this.W, this.H); for (const t of this.tegnere) t.tegn?.(x, this); this.plasserNavn();
  }
  plasserNavn() { for (const m of this.merker) { const [x, y] = this.xy(...(this.W < 600 && m.smal || [m.lon, m.lat])); if (!m.br) { m.br = m.el.offsetWidth; m.ho = m.el.offsetHeight; } const inne = x > -4 && x < this.W + 4 && y > -4 && y < this.H + 4 && !m.skjult, X = m.fri ? x - m.br / 2 : klem(x - (m.venstre ? m.br : m.hoyre ? 0 : m.br / 2), 6, Math.max(6, this.W - m.br - 6)), Yy = y - (m.over ? m.ho + 6 : m.under ? -6 : m.ho / 2); m.el.style.transform = `translate(${X.toFixed(1)}px,${Yy.toFixed(1)}px)`; m.el.classList.toggle('borte', !inne); if (m.trykk) m.el.tabIndex = inne ? 0 : -1; } }
}

class Partikler {
  constructor(kart, H, valg) { this.k = kart; this.H = H; Object.assign(this, { px: 1, ref: 1, pot: .6, farge: [.93, .97, 1, .8], bredde: [1.15, .3], modus: 0, tett: 1 }, valg); this.N = 0; this.paa = false; this.op = 0; this.lag = 0; this.hode = 0; this.teller = 0; this.varm = 0; }
  /** felt: { w, h, d … } fra data.js, eller null for å slå av. */
  sett(felt, valg = {}) { const ny = felt !== this.felt; Object.assign(this, valg); if (felt) this.felt = felt; this.paa = !!felt; if (ny && felt || valg.nullstill) this.fyll(); this.antall(); this.varm = 70; this.k.tegnPaaNytt(); }
  antall() { const { W, H } = this.k; if (!W || !this.felt) return; const n = Math.round(klem(W * H / 88, 700, 4200) * this.tett); if (n === this.N) return; this.N = n; this.lon = new Float32Array(n); this.lat = new Float32Array(n); this.alder = new Float32Array(n); this.liv = new Float32Array(n); this.id = new Float32Array(n); this.rad = new Float32Array(n * 4); const g = this.k.g; if (this.t) g.deleteTexture(this.t); this.t = g.createTexture(); g.bindTexture(g.TEXTURE_2D, this.t); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA32F, n, this.H, 0, g.RGBA, g.FLOAT, new Float32Array(n * this.H * 4)); for (const q of [g.TEXTURE_MIN_FILTER, g.TEXTURE_MAG_FILTER]) g.texParameteri(g.TEXTURE_2D, q, g.NEAREST); this.fyll(); }
  fyll() { for (let i = 0; i < this.N; i++) this.ny(i, true); this.varm = 70; }
  ny(i, spredt) { const k = this.k, ut = [0, 0]; for (let f = 0; f < 9; f++) { const [lo, la] = k.sted((Math.random() * 1.1 - .05) * k.W, (Math.random() * 1.1 - .05) * k.H); if (la < NORD && la > SOR && fart(this.felt, lo, la, ut, this.lag)) { this.lon[i] = lo; this.lat[i] = la; this.liv[i] = 1.4 + Math.random() * 2.6; this.alder[i] = spredt ? Math.random() * this.liv[i] : 0; this.id[i] = (this.id[i] + 1) % 4096; return; } } this.liv[i] = .4 + Math.random(); this.alder[i] = 0; this.lat[i] = 99; this.id[i] = (this.id[i] + 1) % 4096; }
  steg(dt) {
    const maal = this.paa ? 1 : 0; if (this.op !== maal) this.op += klem(maal - this.op, -dt * 2.5, dt * 2.5); if (!this.felt || !this.N || this.op <= 0 && !this.paa) return false; if (rolig.matches) { if (this.varm <= 0) return false; for (let i = 0; i < 70; i++) this.gaa(1 / 60); this.varm = 0; this.op = maal; return true; }
    this.rest = Math.min(.05, (this.rest || 0) + dt); while (this.rest >= 1 / 60) { this.rest -= 1 / 60; this.gaa(1 / 60); } return true;
  }
  gaa(dt) {
    const k = this.k, ut = [0, 0], q = k.s * R, g = k.g; if (++this.teller % 3 === 0) this.hode = (this.hode + 1) % this.H;
    for (let i = 0; i < this.N; i++) {
      let a = 0; if ((this.alder[i] += dt) > this.liv[i]) this.ny(i); if (this.lat[i] < 90) { if (!fart(this.felt, this.lon[i], this.lat[i], ut, this.lag)) this.ny(i); else { const v = Math.hypot(ut[0], ut[1]), px = this.px * Math.pow(v / this.ref, this.pot), c = Math.cos(this.lat[i] * R), d = px / q / (v || 1) * dt * 60; this.lon[i] += ut[0] * d; this.lat[i] += ut[1] * d * c; const [x, y] = k.xy(this.lon[i], this.lat[i]); if (x < -40 || x > k.W + 40 || y < -40 || y > k.H + 40) this.ny(i); else a = klem(Math.min(this.alder[i] * 3, (this.liv[i] - this.alder[i]) * 2), 0, 1) * klem(.34 + v / this.ref * 1.6, 0, 1); } }
      const j = i * 4; this.rad[j] = this.lon[i]; this.rad[j + 1] = this.lat[i]; this.rad[j + 2] = this.id[i]; this.rad[j + 3] = a;
    }
    g.activeTexture(g.TEXTURE0); g.bindTexture(g.TEXTURE_2D, this.t); g.texSubImage2D(g.TEXTURE_2D, 0, 0, this.hode, this.N, 1, g.RGBA, g.FLOAT, this.rad);
  }
  tegn() {
    if (!this.t || !this.felt || this.op < .01) return; const k = this.k, g = k.g, p = k.pr.spor; k.felles(p); k.bildeInn(p, 0, 'spor', this.t); k.feltInn(p, 1, 'fT', 'bT', 'dT', this.fargefelt?.gl); k.bildeInn(p, 2, 'rampe', k.ramper.varmkald); g.uniform3i(p.u.dim, this.N, this.H, this.hode); const [r, gg, b, a] = this.farge; g.uniform4f(p.u.farge, r, gg, b, a * this.op); g.uniform2f(p.u.form, ...this.bredde); g.uniform1i(p.u.modus, this.fargefelt?.gl ? this.modus : 0); g.uniform1f(p.u.lagT, this.lagT ?? 1); g.bindVertexArray(k.tom); g.drawArraysInstanced(g.TRIANGLE_STRIP, 0, 4, this.N * (this.H - 1));
    if (this.pil) { const q = k.pr.pil; k.felles(q); k.bildeInn(q, 0, 'spor', this.t); g.uniform3i(q.u.dim, this.N, this.H, this.hode); g.uniform4f(q.u.farge, r, gg, b, Math.min(1, a * 1.15) * this.op); g.uniform1f(q.u.stor, this.pil); g.drawArraysInstanced(g.TRIANGLES, 0, 3, this.N); }
  }
}
