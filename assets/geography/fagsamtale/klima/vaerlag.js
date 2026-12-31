/* Værlaget på globusen: fargefelt, isobarer, natt og partikler for vind eller havstrøm. Tegnes i et eget WebGL-lerret mellom kartet og tegnelaget.
   Kameraet er det samme som i Klode: ortografisk, med sentrum (cx, cy) og radius R i piksler. */
import { hentKyst } from './felt.js?v=3';
const RAD = Math.PI / 180, klem = (v, a, b) => Math.max(a, Math.min(b, v));

// Fargeskalaer: [verdi, farge]. rot: verdien er lagret som kvadratrot (nedbør). Alfa i fargen lar kartet synes gjennom.
export const SKALA = {
  temp: { navn: 'Temperatur', enhet: '°C', merker: [-40, -20, 0, 20, 40], farger: [[-55, '#2b1a5e'], [-30, '#33539c'], [-15, '#5f97cf'], [0, '#c4dfee'], [10, '#f6eebc'], [20, '#f6b765'], [30, '#de5a34'], [42, '#7f1424']] },
  // To smalere skalaer: en som viser fronter om vinteren, og en for varme sommerdager.
  tempfront: { navn: 'Temperatur', enhet: '°C', merker: [-10, 0, 10], farger: [[-14, '#23306f'], [-7, '#3a68b0'], [-1, '#7db3dc'], [3, '#cfe5ef'], [6, '#f7efc4'], [9, '#f7be68'], [12, '#e5763c'], [17, '#a02c2c']] },
  tempsommer: { navn: 'Temperatur', enhet: '°C', merker: [10, 20, 30, 40], farger: [[4, '#3f74b8'], [11, '#8ec0de'], [17, '#dcebee'], [21, '#f7eebd'], [25, '#f8c66e'], [29, '#ee8740'], [34, '#cc3b2c'], [41, '#7a1026'], [47, '#3a0620']] },
  regn: { navn: 'Nedbør', enhet: 'mm i måneden', rot: 1, merker: [25, 100, 250, 500], farger: [[0, '#f0dfae'], [3, '#eddca8'], [5, '#cfe3d0'], [9, '#7ec3d8'], [14, '#2f86c5'], [20, '#1f479f'], [28, '#3a1466']] },
  aar: { navn: 'Nedbør', enhet: 'mm i året', rot: 1, merker: [250, 1000, 4000], farger: [[0, '#f0dfae'], [13, '#eddca8'], [20, '#cfe3d0'], [32, '#7ec3d8'], [45, '#2f86c5'], [63, '#1f479f'], [84, '#3a1466']] },
  timeregn: { navn: 'Regn eller snø', enhet: 'mm i timen', rot: 1, merker: [.5, 2, 5], farger: [[0, '#8fcbee00'], [.3, '#8fcbee00'], [.55, '#9fd4f2cc'], [1.1, '#3f94d8'], [1.7, '#2456b4'], [2.6, '#4b1a86']] },
  sst: { navn: 'Havtemperatur', enhet: '°C', merker: [0, 10, 20, 30], farger: [[-2, '#1f2a6b'], [6, '#2f6db3'], [13, '#5fb3cf'], [19, '#d9ecc4'], [24, '#f8cf6a'], [28, '#ea7a35'], [32, '#a81f2b']] },
  avvik: { navn: 'Forskjell fra vanlig', enhet: '°C', merker: [-4, 0, 4], fortegn: 1, farger: [[-6, '#12347e'], [-3, '#3f83c6'], [-.7, '#d5e4ee'], [0, '#eeeeea'], [.7, '#f6dfcf'], [3, '#e0693f'], [6, '#8d0f22']] },
  regnendring: { navn: 'Regn under El Niño', enhet: '', merker: [], tekst: ['tørrere enn vanlig', 'våtere enn vanlig'], farger: [[-1, '#7a4310'], [-.4, '#cf9a55'], [-.12, '#efe6d600'], [.12, '#dfeaf000'], [.4, '#5aa7d6'], [1, '#123f86']] },
  endring: { navn: 'Endring i temperatur', enhet: '°C', merker: [0, 2, 4], fortegn: 1, farger: [[-1.5, '#2d68b0'], [-.2, '#dbe8f0'], [.2, '#f8efd9'], [1, '#f7c66c'], [2, '#ec7a3a'], [3, '#c22f2f'], [4.5, '#6d0f36'], [6, '#36062a']] },
  albedo: { navn: 'Andel sollys som sendes tilbake', enhet: '%', gang: 100, merker: [.1, .3, .5, .7, .9], farger: [[.05, '#0d2140'], [.12, '#24476b'], [.25, '#6a86a0'], [.45, '#aebdc9'], [.7, '#e4ebf0'], [.9, '#ffffff']] },
  is: { navn: 'Havis', enhet: '', merker: [], enkel: 1, farger: [[0, '#ffffff00'], [.13, '#ffffff00'], [.2, '#eaf6fdd0'], [.7, '#f8fcff'], [1, '#ffffff']] },
  lavt: { navn: 'Lavere enn havet', enhet: '', merker: [], enkel: 1, farger: [[0, '#1c6fd0'], [1, '#1c6fd0']] },
  flom: { navn: 'Under vann', enhet: '', merker: [], enkel: 1, farger: [[0, '#1c6fd0'], [1, '#1c6fd0']] },
};
const hex = f => { const n = f.length > 7 ? f : f + 'ff'; return [1, 3, 5, 7].map(i => parseInt(n.slice(i, i + 2), 16)); };
/** Fargen til en verdi på skalaen: [r, g, b, a] i byte. */
export function farge(s, v) { const F = s.farger; if (v <= F[0][0]) return hex(F[0][1]); for (let i = 1; i < F.length; i++) if (v <= F[i][0]) { const u = (v - F[i - 1][0]) / (F[i][0] - F[i - 1][0]), a = hex(F[i - 1][1]), b = hex(F[i][1]); return a.map((x, k) => x + (b[k] - x) * u); } return hex(F.at(-1)[1]); }

const VS = `#version 300 es
void main(){ gl_Position = vec4(gl_VertexID == 1 ? 3. : -1., gl_VertexID == 2 ? 3. : -1., 0, 1); }`;
const FS = `#version 300 es
precision highp float; precision highp int; precision highp sampler2DArray;
uniform vec2 uSenter, uLat; uniform float uR, uLon, uH, uDpr;
uniform sampler2DArray uFelt, uTrykk; uniform sampler2D uRampe, uMaske;
uniform vec4 uGitter, uGitter2; uniform vec3 uTid, uTid2; uniform vec2 uSkala, uRamp; uniform float uFarge, uHav, uIso, uNatt, uFlom; uniform vec3 uSol; uniform vec4 uIsofarge;
out vec4 ut;
const float PI = 3.14159265;
// Myk avlesning (kubisk B-spline) med fire oppslag.
float myk(sampler2DArray T, vec2 p, vec2 s, float lag){
  vec2 q = p - .5, f = fract(q); q -= f; vec2 f2 = f*f, f3 = f2*f, w0 = (1.-f)*(1.-f)*(1.-f)/6., w1 = (4.-6.*f2+3.*f3)/6., w3 = f3/6., w2 = 1.-w0-w1-w3, g0 = w0+w1, g1 = w2+w3, h0 = (q-.5+w1/g0)/s, h1 = (q+1.5+w3/g1)/s;
  return (texture(T, vec3(h0.x,h0.y,lag)).r*g0.x + texture(T, vec3(h1.x,h0.y,lag)).r*g1.x)*g0.y + (texture(T, vec3(h0.x,h1.y,lag)).r*g0.x + texture(T, vec3(h1.x,h1.y,lag)).r*g1.x)*g1.y;
}
// g: vest, nord, steg, 1 når feltet går rundt hele jorda. Gir verdi og hvor synlig feltet er (0 utenfor kanten).
vec2 les(sampler2DArray T, vec4 g, vec3 t, float lon, float lat){
  vec2 s = vec2(textureSize(T, 0).xy); float dx = mod(lon - g.x, 360.), x = dx / g.z, y = (g.y - lat) / g.z, a = (g.y > 80. ? 1. : step(-.6, y)) * (g.y - s.y * g.z < -80. ? 1. : step(y, s.y - .4)); if (g.w < .5) { if (x > s.x) return vec2(0); float k = min(min(x, s.x - 1. - x), min(y, s.y - 1. - y)) * g.z; a = smoothstep(0., 1.6, k); if (a <= 0.) return vec2(0); }
  vec2 p = vec2(x, y) + .5; float v = myk(T, p, s, t.x); if (t.z > 0.) v = mix(v, myk(T, p, s, t.y), t.z); return vec2(v, a);
}
void legg(vec3 c, float a){ ut = vec4(c * a, a) + ut * (1. - a); }
void main(){
  ut = vec4(0); vec2 p = (vec2(gl_FragCoord.x, uH - gl_FragCoord.y) - uSenter) / uR; p.y = -p.y; float r2 = dot(p, p); if (r2 >= 1.) discard; float z = sqrt(1. - r2), kant = clamp((1. - sqrt(r2)) * uR, 0., 1.);
  float la = asin(clamp(p.y * uLat.y + z * uLat.x, -1., 1.)), lo = uLon + atan(p.x, z * uLat.y - p.y * uLat.x), lat = la * 180. / PI, lon = lo * 180. / PI;
  float land = uHav != 0. ? texture(uMaske, vec2(lon / 360. + .5, .5 - lat / 180.)).r : 0.;
  if (uFarge > 0.) {
    vec2 v = les(uFelt, uGitter, uTid, lon, lat); float q = uSkala.x + v.x * uSkala.y, a = v.y; if (uHav > 0.) a *= 1. - smoothstep(.35, .65, land); else if (uHav < 0.) a *= smoothstep(.35, .65, land);
    if (uFlom >= 0.) a *= smoothstep(uFlom + .12, uFlom - .12, q);
    vec4 c = texture(uRampe, vec2((q - uRamp.x) / uRamp.y, .5)); if (c.a > 0.) legg(c.rgb, c.a * a * uFarge);
  }
  if (uNatt > 0.) { vec3 n = vec3(cos(la) * cos(lo), cos(la) * sin(lo), sin(la)); float s = dot(n, uSol); legg(vec3(.012, .03, .085), uNatt * smoothstep(.07, -.12, s)); }
  if (uIso > 0.) {
    vec2 v = les(uTrykk, uGitter2, uTid2, lon, lat); float f = v.x / uIso, d = max(fwidth(f), .0012 * uDpr), e = abs(fract(f - .5) - .5) / d / uDpr, sv = v.y * smoothstep(.0, .12, z) * smoothstep(.22, .05, d) * smoothstep(.0016 * uDpr, .0034 * uDpr, fwidth(f));
    float mork = smoothstep(2.1, .9, e), lys = smoothstep(1.15, .35, e); legg(vec3(.03, .09, .15), mork * (uIsofarge.r > .5 ? .5 : 0.) * sv * uIsofarge.a); legg(uIsofarge.rgb, lys * sv * uIsofarge.a);
  }
  ut *= kant;
}`;
const PVS = `#version 300 es
precision highp float; precision highp int;
layout(location=0) in vec2 aH; uniform highp sampler2D uSpor; uniform int uN, uL, uHode; uniform float uDel, uR, uDpr, uBred; uniform vec2 uSenter, uFlate; uniform vec3 uX, uY, uZ; out float vA; out float vT;
vec4 rad(int i, int k){ return texelFetch(uSpor, ivec2(i, (uHode - k + 4 * uL) % uL), 0); }
vec3 pro(vec3 v){ return vec3(uSenter + vec2(dot(uX, v), -dot(uY, v)) * uR, dot(uZ, v)); }
void main(){
  int i = gl_InstanceID % uN, k = gl_InstanceID / uN; vec4 A = rad(i, k + 1), B = rad(i, k); gl_Position = vec4(2, 2, 2, 1); vA = 0.; vT = 0.; if (floor(A.w) != floor(B.w) || B.w < 1.) return;
  vec3 a = A.xyz, b = B.xyz; if (k == 0) b = mix(a, b, uDel); if (k == uL - 2) a = mix(a, b, uDel); vec3 q = pro(a), s = pro(b); if (min(q.z, s.z) < .04) return;
  vec2 d = s.xy - q.xy; float l = length(d); if (l < .001 || l > 90. * uDpr) return; d /= l; float u = (float(k) + 1. - aH.x) / float(uL - 1), hale = 1. - u; vec2 n = vec2(-d.y, d.x) * aH.y * uBred * uDpr * (.45 + .55 * hale) * .5, x = mix(q.xy, s.xy, aH.x) + n + d * (aH.x * 2. - 1.) * .4;
  gl_Position = vec4(x.x / uFlate.x * 2. - 1., 1. - x.y / uFlate.y * 2., 0, 1); vA = hale * hale * fract(B.w) * smoothstep(.04, .2, s.z); vT = aH.y;
}`;
const PFS = `#version 300 es
precision mediump float; in float vA; in float vT; uniform vec4 uF; out vec4 ut; void main(){ float a = vA * uF.a * smoothstep(1., .55, abs(vT)); ut = vec4(uF.rgb * a, a); }`;

// Trykket er lagret i trinn på under en halv hPa. Det glattes, ellers blir isobarene hakkete.
export function glattTrykk(f) {
  if (f.glatt) return f.glatt; const { w, h, n, d } = f, a = new Float32Array(d.length), b = new Float32Array(w), K = [.07, .24, .38, .24, .07], runder = Math.max(2, Math.round(2.2 / f.steg)); for (let i = 0; i < d.length; i++) a[i] = f.tall(d[i]);
    for (let r = 0; r < Math.min(6, runder); r++) for (let k = 0; k < n; k++) { const o = k * w * h; for (let j = 0; j < h; j++) { const q = o + j * w; for (let i = 0; i < w; i++) { let s = 0; for (let m = -2; m <= 2; m++) s += K[m + 2] * a[q + (f.helt ? (i + m + w) % w : klem(i + m, 0, w - 1))]; b[i] = s; } a.set(b, q); } for (let i = 0; i < w; i++) { const kol = new Float32Array(h); for (let j = 0; j < h; j++) { let s = 0; for (let m = -2; m <= 2; m++) s += K[m + 2] * a[o + klem(j + m, 0, h - 1) * w + i]; kol[j] = s; } for (let j = 0; j < h; j++) a[o + j * w + i] = kol[j]; } }
  return f.glatt = a;
}
const MAKS = 2600, HALE = 34, TAKT = 1 / 30;
export class Vaerlag {
  constructor(el, foer) {
    this.lerret = document.createElement('canvas'); this.lerret.className = 'kl-vaer'; el.insertBefore(this.lerret, foer); this.oppsett = {}; this.tekst = new Map(); this.rolig = matchMedia('(prefers-reduced-motion: reduce)');
    const gl = new URLSearchParams(location.search).has('utengl') ? null : this.lerret.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false, depth: false }); this.gl = gl; if (gl) this.start();
    this.lerret.addEventListener('webglcontextlost', e => { e.preventDefault(); this.gl = null; });
  }
  program(v, f) { const gl = this.gl, p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(x)); gl.attachShader(p, x); } gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(p)); const u = {}; for (let i = 0, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i < n; i++) { const a = gl.getActiveUniform(p, i).name; u[a] = gl.getUniformLocation(p, a); } return { p, u }; }
  start() {
    const gl = this.gl; this.flate = this.program(VS, FS); this.strek = this.program(PVS, PFS); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); this.tomVao = gl.createVertexArray(); this.vao = gl.createVertexArray(); gl.bindVertexArray(this.vao); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, -1, 0, 1, 1, -1, 1, 1]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    const tekstur = (mål, min = gl.LINEAR, s = gl.CLAMP_TO_EDGE) => { const t = gl.createTexture(); gl.bindTexture(mål, t); gl.texParameteri(mål, gl.TEXTURE_MIN_FILTER, min); gl.texParameteri(mål, gl.TEXTURE_MAG_FILTER, min); gl.texParameteri(mål, gl.TEXTURE_WRAP_S, s); gl.texParameteri(mål, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); return t; }; this.tekstur = tekstur;
    this.spor = tekstur(gl.TEXTURE_2D, gl.NEAREST); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA32F, MAKS, HALE, 0, gl.RGBA, gl.FLOAT, null); this.maske = tekstur(gl.TEXTURE_2D, gl.LINEAR, gl.REPEAT); gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, 1, 1, 0, gl.RED, gl.UNSIGNED_BYTE, new Uint8Array(1)); this.tomt = tekstur(gl.TEXTURE_2D_ARRAY); gl.texImage3D(gl.TEXTURE_2D_ARRAY, 0, gl.R8, 1, 1, 1, 0, gl.RED, gl.UNSIGNED_BYTE, new Uint8Array(1));
    this.p = { lon: new Float32Array(MAKS), lat: new Float32Array(MAKS), tid: new Float32Array(MAKS), liv: new Float32Array(MAKS), id: new Uint32Array(MAKS), rad: new Float32Array(MAKS * 4) }; this.hode = 0; this.rest = 0;
  }
  // Landmaska lages av kystlinjene første gang et havkart vises.
  async lagMaske() { if (this.harMaske || !this.gl) return; this.harMaske = true; const R = await hentKyst(), W = 4096, H = 2048, c = new OffscreenCanvas(W, H), x = c.getContext('2d', { willReadFrequently: true }); x.fillStyle = '#fff'; for (const s of [0, -W, W]) { x.beginPath(); for (const r of R) { for (let i = 0; i < r.length; i += 2) { const a = s + (r[i] + 180) / 360 * W, b = (90 - r[i + 1]) / 180 * H; i ? x.lineTo(a, b) : x.moveTo(a, b); } x.closePath(); } x.fill('evenodd'); } const gl = this.gl, d = x.getImageData(0, 0, W, H).data, b = new Uint8Array(W * H); for (let i = 0; i < b.length; i++) b[i] = d[4 * i + 3]; gl.bindTexture(gl.TEXTURE_2D, this.maske); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1); gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, W, H, 0, gl.RED, gl.UNSIGNED_BYTE, b); }
  // Hull i dataene fylles fra naboene, så kysten kan klippes skarpt av maska.
  fyll(f, runder = 14) { const { w, h, n } = f, d = f.d.slice(), T = f.tom; for (let k = 0; k < n; k++) { const o = k * w * h; for (let r = 0; r < runder; r++) { const ny = []; for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const q = o + j * w + i; if (d[q] !== T) continue; let s = 0, m = 0; for (const [a, b] of [[i - 1, j], [i + 1, j], [i, j - 1], [i, j + 1]]) { if (b < 0 || b >= h) continue; const v = d[o + b * w + (a + w) % w]; if (v !== T) { s += v; m++; } } if (m) ny.push(q, Math.round(s / m)); } if (!ny.length) break; for (let i = 0; i < ny.length; i += 2) d[ny[i]] = ny[i + 1]; } } return d; }
  last(f, hull) { if (f.tekstur) return f.tekstur; const gl = this.gl, t = this.tekstur(gl.TEXTURE_2D_ARRAY, gl.LINEAR, f.helt ? gl.REPEAT : gl.CLAMP_TO_EDGE); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1); gl.texImage3D(gl.TEXTURE_2D_ARRAY, 0, gl.R8, f.w, f.h, f.n, 0, gl.RED, gl.UNSIGNED_BYTE, hull ? this.fyll(f) : f.d); return f.tekstur = t; }
  lastTrykk(f) {
    if (f.trykktekstur) return f.trykktekstur; const gl = this.gl, a = glattTrykk(f), { w, h, n } = f; const t = this.tekstur(gl.TEXTURE_2D_ARRAY, gl.LINEAR, f.helt ? gl.REPEAT : gl.CLAMP_TO_EDGE); gl.texImage3D(gl.TEXTURE_2D_ARRAY, 0, gl.R16F, w, h, n, 0, gl.RED, gl.FLOAT, a); return f.trykktekstur = t;
  }
  rampe(navn) { if (this.tekst.has(navn)) return this.tekst.get(navn); const gl = this.gl, s = SKALA[navn], F = s.farger, a = F[0][0], b = F.at(-1)[0], d = new Uint8Array(1024); for (let i = 0; i < 256; i++) d.set(farge(s, a + (b - a) * i / 255).map(Math.round), i * 4); const t = this.tekstur(gl.TEXTURE_2D); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, 256, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, d); const r = { t, a, b: b - a }; this.tekst.set(navn, r); return r; }

  /* o: { felt, skala, alfa, bare: 'hav' | 'land', trykk, iso, isofarge, u, v, slag: 'vind' | 'strom', sol: [x, y, z], flom } eller {} når ingenting skal vises. t (tiden) kan endres fritt. */
  sett(o) { const p = this.oppsett; if (o.u !== p.u || o.slag !== p.slag) this.nullstill = true; this.fra = p.felt && o.felt !== p.felt ? performance.now() : this.fra; this.oppsett = o; if (!p.felt && o.felt) this.synlig = 0; if (o.bare) this.lagMaske(); }
  get tomt_() { const o = this.oppsett; return !o.felt && !o.iso && !o.u && !o.sol; }
  tegn(k, t) {
    const o = this.oppsett, gl = this.gl; if (!gl) return false; const vis = this.tomt_ ? 0 : 1; this.lerret.style.visibility = vis ? '' : 'hidden'; if (!vis) { this.sist = 0; return false; }
    const W = Math.round(k.W * k.dpr), H = Math.round(k.H * k.dpr); if (this.lerret.width !== W || this.lerret.height !== H) { this.lerret.width = W; this.lerret.height = H; } gl.viewport(0, 0, W, H); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    const dt = Math.min(.08, (t - (this.sist || t - 16)) / 1000); this.sist = t; const m = this.rolig.matches ? 1 : Math.min(1, (this.synlig || 0) + dt / .45); this.synlig = m; let mer = m < 1;
    if (o.felt || o.iso || o.sol) {
      const { p, u } = this.flate; gl.useProgram(p); gl.bindVertexArray(this.tomVao); const a = k.lat * RAD; gl.uniform2f(u.uSenter, k.cx * k.dpr, k.cy * k.dpr); gl.uniform2f(u.uLat, Math.sin(a), Math.cos(a)); gl.uniform1f(u.uR, k.R * k.dpr); gl.uniform1f(u.uLon, k.lon * RAD); gl.uniform1f(u.uH, H); gl.uniform1f(u.uDpr, k.dpr);
      const bind = (e, mål, x, n) => { gl.activeTexture(gl.TEXTURE0 + e); gl.bindTexture(mål, x); gl.uniform1i(u[n], e); }, tid = (f, navn) => { const n = f.n, v = f.rundt ?? (n === 12) ? ((o.t || 0) % n + n) % n : klem(o.t || 0, 0, n - 1), i = Math.floor(v); gl.uniform3f(u[navn], i, n === 12 ? (i + 1) % n : Math.min(n - 1, i + 1), v - i); }, gitter = (f, navn) => gl.uniform4f(u[navn], f.vest, f.nord, f.steg, f.helt ? 1 : 0);
      bind(0, gl.TEXTURE_2D_ARRAY, this.tomt, 'uFelt'); bind(1, gl.TEXTURE_2D_ARRAY, this.tomt, 'uTrykk'); bind(2, gl.TEXTURE_2D, this.maske, 'uRampe'); bind(3, gl.TEXTURE_2D, this.maske, 'uMaske'); gl.uniform1f(u.uFarge, 0); gl.uniform1f(u.uFlom, o.flom ?? -1); gl.uniform1f(u.uHav, o.bare === 'hav' ? 1 : o.bare === 'land' ? -1 : 0);
      if (o.felt) { const f = o.felt; bind(0, gl.TEXTURE_2D_ARRAY, this.last(f, !!o.bare), 'uFelt'); gitter(f, 'uGitter'); tid(f, 'uTid'); const r = this.rampe(o.skala); bind(2, gl.TEXTURE_2D, r.t, 'uRampe'); gl.uniform2f(u.uSkala, f.lav - (f.tom ? 0 : f.k), 255 * f.k); gl.uniform2f(u.uRamp, r.a, r.b); gl.uniform1f(u.uFarge, (o.alfa ?? .78) * m); }
      gl.uniform1f(u.uIso, 0); if (o.iso && o.trykk) { const f = o.trykk; bind(1, gl.TEXTURE_2D_ARRAY, this.lastTrykk(f), 'uTrykk'); gitter(f, 'uGitter2'); tid(f, 'uTid2'); gl.uniform1f(u.uIso, o.iso); gl.uniform4f(u.uIsofarge, ...(o.morkIso ? [.05, .13, .22, .8 * m] : [1, .93, .62, .95 * m])); }
      gl.uniform1f(u.uNatt, o.sol ? .78 * m : 0); if (o.sol) gl.uniform3f(u.uSol, ...o.sol); gl.drawArrays(gl.TRIANGLES, 0, 3);
    }
    if (o.u && o.v) { this.driv(k, dt, o); mer = !this.rolig.matches; }
    return mer;
  }
  // ---- partikler ----
  ny(i, k) { const P = this.p; for (let n = 0; n < 12; n++) { const x = Math.random() * k.W, y = Math.random() * k.H, q = k.inv(x, y); if (!q) continue; P.lon[i] = q.lon; P.lat[i] = q.lat; P.id[i] = P.id[i] % 4000 + 1; P.tid[i] = 0; P.liv[i] = 1.3 + Math.random() * 2.6; return true; } P.liv[i] = 0; P.id[i] = P.id[i] % 4000 + 1; return false; }
  steg(k, o, h) {
    const P = this.p, N = this.antall, m = k.m, R = k.R, fart = (o.slag === 'strom' ? 88 : 7.2) * h / R, T = o.t || 0, d = P.rad; let i = 0;
    for (; i < N; i++) {
      let lo = P.lon[i], la = P.lat[i], u = null, v = null; P.tid[i] += h; if (P.tid[i] < P.liv[i]) { u = o.u.les(lo, la, T); v = o.v.les(lo, la, T); }
      if (u == null || v == null) { if (!this.ny(i, k)) { d[4 * i + 3] = 0; continue; } lo = P.lon[i]; la = P.lat[i]; } else { if (o.slag === 'strom') { const s = Math.hypot(u, v), g = s > 1e-3 ? Math.min(1.1, .12 + s ** .7) / s : 0; u *= g; v *= g; if (s < .012) P.tid[i] += h * 3; } la += v * fart / RAD; lo += u * fart / RAD / Math.max(.05, Math.cos(la * RAD)); if (Math.abs(la) > 88.5) { P.liv[i] = 0; la = klem(la, -88.5, 88.5); } P.lon[i] = lo; P.lat[i] = la; }
      const c = Math.cos(la * RAD), x = c * Math.cos(lo * RAD), y = c * Math.sin(lo * RAD), z = Math.sin(la * RAD), px = (m[0] * x + m[1] * y) * R + k.cx, py = k.cy - (m[2] * x + m[3] * y + m[4] * z) * R; if (m[5] * x + m[6] * y + m[7] * z < 0 || px < -30 || py < -30 || px > k.W + 30 || py > k.H + 30) P.liv[i] = 0;
      d[4 * i] = x; d[4 * i + 1] = y; d[4 * i + 2] = z; d[4 * i + 3] = P.id[i] + klem(Math.min(P.tid[i] / .35, (P.liv[i] - P.tid[i]) / .5), 0.02, .98);
    }
    this.hode = (this.hode + 1) % HALE; const gl = this.gl; gl.bindTexture(gl.TEXTURE_2D, this.spor); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, this.hode, MAKS, 1, gl.RGBA, gl.FLOAT, d);
  }
  driv(k, dt, o) {
    const gl = this.gl, stille = this.rolig.matches; const synlig = Math.min(k.W * k.H, Math.PI * k.R * k.R), N = Math.round(klem(synlig / (o.slag === 'strom' ? 480 : 620), 220, MAKS)); if (this.nullstill || !this.antall) { for (let i = 0; i < MAKS; i++) { this.ny(i, k); this.p.tid[i] = Math.random() * this.p.liv[i]; } this.nullstill = false; } this.antall = N; gl.activeTexture(gl.TEXTURE0);
    // Ved redusert bevegelse tegnes strekene ferdig og står stille.
    if (stille) { const nk = [k.lat, k.lon, k.R, k.W, k.H, o.t].map(v => (v || 0).toFixed(3)).join(); if (nk !== this.stillbilde) { this.stillbilde = nk; for (let i = 0; i < N; i++) { this.ny(i, k); this.p.liv[i] = 9; } for (let i = 0; i < HALE; i++) this.steg(k, o, TAKT); } this.rest = TAKT; }
    else { this.rest += dt; let n = 0; while (this.rest >= TAKT && n++ < 3) { this.rest -= TAKT; this.steg(k, o, TAKT); } if (n > 3) this.rest = 0; }
    const { p, u } = this.strek, m = k.m, D = k.dpr; gl.useProgram(p); gl.bindVertexArray(this.vao); gl.bindTexture(gl.TEXTURE_2D, this.spor); gl.uniform1i(u.uSpor, 0); gl.uniform1i(u.uN, N); gl.uniform1i(u.uL, HALE); gl.uniform1i(u.uHode, this.hode); gl.uniform1f(u.uDel, klem(this.rest / TAKT, 0, 1)); gl.uniform1f(u.uR, k.R * D); gl.uniform1f(u.uDpr, D); gl.uniform2f(u.uSenter, k.cx * D, k.cy * D); gl.uniform2f(u.uFlate, this.lerret.width, this.lerret.height); gl.uniform3f(u.uX, m[0], m[1], 0); gl.uniform3f(u.uY, m[2], m[3], m[4]); gl.uniform3f(u.uZ, m[5], m[6], m[7]);
    for (const [b, f] of [[3.6, [.02, .07, .13, .5]], [1.9, [1, 1, 1, .95]]]) { gl.uniform1f(u.uBred, b); gl.uniform4f(u.uF, ...f); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, N * (HALE - 1)); }
  }
}
/** Retningen til sola (enhetsvektor) på et tidspunkt i UTC, god nok til å tegne dag og natt. */
export function solretning(t) { const n = t / 864e5 - 10957.5, L = (280.46 + .9856474 * n) * RAD, g = (357.528 + .9856003 * n) * RAD, l = L + (1.915 * Math.sin(g) + .02 * Math.sin(2 * g)) * RAD, e = 23.439 * RAD, d = Math.asin(Math.sin(e) * Math.sin(l)), ra = Math.atan2(Math.cos(e) * Math.sin(l), Math.cos(l)), st = (18.697374558 + 24.06570982441908 * n) * 15 * RAD, lo = ra - st; return [Math.cos(d) * Math.cos(lo), Math.cos(d) * Math.sin(lo), Math.sin(d)]; }
