/* Jorda før i tida: kontinentene flyttes tilbake dit de lå, med målte platerotasjoner (Torsvik mfl. 2008).
   Kameraet er det samme som i Klode: ortografisk, med sentrum (cx, cy) og radius R i piksler. Tida er i millioner år før nå.
   Himalaya, landbrua ved Panama og isen på Antarktis og Grønland følger egne tidspunkter. Andre fjell er tegnet som i dag. */
const RAD = Math.PI / 180, klem = (v, a, b) => Math.max(a, Math.min(b, v)), mykt = (a, b, v) => { v = klem((v - a) / (b - a), 0, 1); return v * v * (3 - 2 * v); }, her = f => new URL('data/' + f, import.meta.url);
export const vek = (lon, lat) => { const a = lat * RAD, b = lon * RAD, c = Math.cos(a); return [c * Math.cos(b), c * Math.sin(b), Math.sin(a)]; };
export const PLATER = ['eur', 'nam', 'grn', 'sam', 'afr', 'ara', 'ind', 'aus', 'ant', 'car'];

let data; // rotasjonene og bildene hentes én gang
const bilde = async (f, v = 1) => createImageBitmap(await (await fetch(her(`${f}.webp?v=${v}`))).blob(), { colorSpaceConversion: 'none', premultiplyAlpha: 'none' });
export const hentPoler = async () => { const r = await fetch(her('poler.json?v=1')); if (!r.ok) throw Error('Platene kunne ikke hentes'); const j = await r.json(); poler = Object.fromEntries(j.plater.map((n, i) => [n, j.q[i]])); tider = j.tid; };
export const hent = () => { data ??= Promise.all([hentPoler(), bilde('hoyde'), bilde('skygge'), bilde('plater'), bilde('omraader')]).then(([, ...b]) => b); data.catch(() => { data = null; }); return data; };
let poler = null, tider = null;
/** Rotasjonen fra dagens plass til plassen for t millioner år siden, som kvaternion. */
export function rotasjon(plate, t) {
  const q = poler?.[plate]; if (!q || t <= 0) return [1, 0, 0, 0]; let i = 1; while (i < tider.length - 1 && tider[i] < t) i++; const u = klem((t - tider[i - 1]) / (tider[i] - tider[i - 1]), 0, 1), a = q.slice(4 * i - 4, 4 * i), b = q.slice(4 * i, 4 * i + 4), s = a.reduce((n, x, k) => n + x * b[k], 0) < 0 ? -1 : 1, r = a.map((x, k) => x * (1 - u) + s * b[k] * u), l = Math.hypot(...r); return r.map(x => x / l);
}
const vri = ([w, x, y, z], [a, b, c]) => { const p = y * c - z * b + w * a, q = z * a - x * c + w * b, r = x * b - y * a + w * c; return [a + 2 * (y * r - z * q), b + 2 * (z * p - x * r), c + 2 * (x * q - y * p)]; };
/** Kamera for et vanlig lerret med hele eller deler av jordkula. km er høyden på utsnittet. */
export function kamera({ W, H, dpr = 1, lat, lon, km = 13400 }) { const a = lat * RAD, b = lon * RAD, sa = Math.sin(a), ca = Math.cos(a), sb = Math.sin(b), cb = Math.cos(b), cx = W / 2, cy = H / 2, R = H * 6371 / km; return { W, H, dpr, cx, cy, R, lat, lon, pro: (x, y, z) => [cx + R * (cb * y - sb * x), cy - R * (ca * z - sa * (cb * x + sb * y)), ca * (cb * x + sb * y) + sa * z] }; }
/** Hvor et sted lå: enhetsvektoren til [lon, lat] på en plate for t millioner år siden. */
export const flytt = (plate, lon, lat, t) => plate ? vri(rotasjon(plate, t), vek(lon, lat)) : vek(lon, lat);
export const bredde = v => Math.asin(klem(v[2], -1, 1)) / RAD;
// Kolonnevis matrise fra jordas akser tilbake til dagens plass på plata.
const matrise = ([w, x, y, z]) => [1 - 2 * (y * y + z * z), 2 * (x * y - w * z), 2 * (x * z + w * y), 2 * (x * y + w * z), 1 - 2 * (x * x + z * z), 2 * (y * z - w * x), 2 * (x * z - w * y), 2 * (y * z + w * x), 1 - 2 * (x * x + y * y)];

const VS = `#version 300 es
void main(){ gl_Position = vec4(gl_VertexID == 1 ? 3. : -1., gl_VertexID == 2 ? 3. : -1., 0, 1); }`;
const FS = `#version 300 es
precision highp float;
uniform vec2 uSenter, uLat; uniform float uR, uLon, uH, uT, uLod, uBelte, uDekk; uniform mat3 uRot[10]; uniform sampler2D uHoyde, uSkygge, uPlate, uOmr; uniform vec4 uBro[8];
out vec4 ut; const float PI = 3.14159265;
float hash(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float sus(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y); }
float ru(vec2 p){ return .5 * sus(p) + .3 * sus(p * 2.1 + 7.) + .2 * sus(p * 4.3 + 19.); }
vec3 tint(float t){ vec3 c = mix(vec3(.400,.585,.365), vec3(.590,.715,.440), smoothstep(0., .18, t)); c = mix(c, vec3(.835,.795,.575), smoothstep(.14, .40, t)); c = mix(c, vec3(.790,.655,.455), smoothstep(.36, .62, t)); c = mix(c, vec3(.655,.500,.385), smoothstep(.58, .84, t)); return mix(c, vec3(.560,.460,.420), smoothstep(.82, 1., t)); }
vec3 hav(float d){ vec3 c = mix(vec3(.560,.800,.865), vec3(.455,.715,.825), smoothstep(0., 200., d)); c = mix(c, vec3(.265,.545,.720), smoothstep(200., 1700., d)); c = mix(c, vec3(.150,.400,.605), smoothstep(1500., 4000., d)); return mix(c, vec3(.090,.290,.500), smoothstep(3800., 6000., d)); }
float meter(float k){ k = (k * 255. - 128.) / 127.; return k * abs(k) * 6000.; }
float felt(vec2 q, vec2 m, vec2 r){ vec2 p = abs((q - m) / r); return 1. - pow(pow(p.x, 3.) + pow(p.y, 3.), 1. / 3.); }
void main(){
  vec2 p = (vec2(gl_FragCoord.x, uH - gl_FragCoord.y) - uSenter) / uR; p.y = -p.y; float r2 = dot(p, p); if (r2 >= 1.) discard; float z = sqrt(1. - r2), kant = clamp((1. - sqrt(r2)) * uR, 0., 1.);
  float la = asin(clamp(p.y * uLat.y + z * uLat.x, -1., 1.)), lo = uLon + atan(p.x, z * uLat.y - p.y * uLat.x); vec3 n = vec3(cos(la) * cos(lo), cos(la) * sin(lo), sin(la)); float lat = la * 180. / PI;
  float best = -6000., lys = .5, land = 0., is = 0., fjern = smoothstep(.5, 4., uT); vec2 ved = vec2(0); int plate = 0;
  for (int i = 0; i < 11; i++) {
    int k = i == 0 ? 0 : i == 1 ? 6 : i == 2 ? 5 : i == 3 ? 4 : i == 4 ? 1 : i == 5 ? 2 : i == 6 ? 9 : i == 7 ? 3 : i == 8 ? 7 : i == 9 ? 8 : -1; if (k < 0 && fjern >= 1.) break;
    vec3 v = k < 0 ? n : uRot[k] * n; vec2 g = vec2(atan(v.y, v.x), asin(clamp(v.z, -1., 1.))) * 180. / PI, uv = vec2(g.x / 360. + .5, .5 - g.y / 180.);
    int id = int(textureLod(uPlate, uv, 0.).r * 255. + .5);
    // Kantene av Asia og India som siden er presset sammen under Tibet
    if ((k == 0 || k == 6) && uT > 1.) { float f = (k == 0 ? felt(g, vec2(84., 26.5), vec2(14.5, 6.8)) : felt(g, vec2(83.5, 33.), vec2(13., 9.2))) + .22 * (ru(g * .55 + 3.) - .5); float h = mix(mix(-6000., -500., smoothstep(-.42, -.1, f)), 40., smoothstep(-.1, .02, f)) + 260. * max(0., f) * ru(g * .8); if (h > best && id != k + 1) { best = h; ved = g; lys = .5; plate = k + 1; } }
    // I Karibia har platene bare flyttet seg litt. Dybdene fra naboplata tetter sprekken mellom dem.
    if (id != k + 1) { if ((k == 1 || k == 3 || k == 9) && (id == 2 || id == 4 || id == 10) && uT < 22.) best = max(best, mix(min(-120., meter(textureLod(uHoyde, uv, uLod).r)), -6000., smoothstep(9., 22., uT))); continue; }
    float h = meter(textureLod(uHoyde, uv, uLod).r), s = textureLod(uSkygge, uv, uLod).r; vec3 o = textureLod(uOmr, uv, 0.).rgb;
    if (k < 0 && h > 0.) h = mix(h, -4000., fjern);
    float gammel = smoothstep(14., 48., uT) * o.r; h = mix(h, min(h, 180. + h * .07), gammel); s = mix(s, .5, gammel * .9);
    if (o.b > .02) { if (g.x < -74. && g.x > -90. && g.y < 14.) { float ned = 70. * smoothstep(2.8, 3.6, uT) + 260. * smoothstep(3.4, 6.5, uT) + 700. * smoothstep(6., 11., uT) + 1300. * smoothstep(10., 15., uT); h -= ned * smoothstep(.05, .6, o.b) * (.75 + .5 * ru(g * 1.4)); s = mix(s, .5, smoothstep(5., 13., uT) * o.b); } else h = mix(h, -6000., o.b * smoothstep(9., 17., uT)); }
    if (h > best) { best = h; lys = s; ved = g; plate = k + 1; } if (h > 0.) break;
  }
  // Grunne områder som bandt kontinentene sammen før de gled fra hverandre
  for (int i = 0; i < 4; i++) { vec4 a = uBro[2 * i], b = uBro[2 * i + 1]; if (a.w <= 0.) continue; vec3 d = b.xyz - a.xyz; float u = clamp(dot(n - a.xyz, d) / dot(d, d), 0., 1.), e = length(n - a.xyz - d * u) * 57.3; best = max(best, mix(-6000., -60., a.w * smoothstep(6.5, 2.2, e + 2. * (ru(vec2(lo, la) * 14.) - .5)))); }
  land = smoothstep(-6., 6., best);
  if (plate == 9) { float g = 1. - smoothstep(33.2, 34.8, uT), s = clamp((-ved.y - 63.) / 24., 0., 1.) * .8 + .2 * ru(ved * vec2(.12, .4)); is = smoothstep(1.02 - g * 1.25, 1.12 - g * 1.25, s) * step(.001, g); }
  if (plate == 3 && ved.y > 59. && ved.x < -23. || plate == 3 && ved.y > 68.) is = 1. - smoothstep(2.5, 3.3, uT);
  float line = mix(5300., 700., pow(abs(lat) / 90., 1.4)) + 900. * smoothstep(3., 34., uT); is = max(is, smoothstep(line, line + 900., best) * .9);
  vec3 bakke = tint(pow(clamp(best / 5200., 0., 1.), .72)); bakke = mix(bakke, vec3(.93, .965, .99), is); float l = mix(.5, lys, plate == 9 && is > .5 ? .35 : .8); bakke *= mix(vec3(.42,.45,.55), vec3(1.10,1.08,1.03), clamp(l * 1.7, 0., 1.)) * (l > .55 ? 1. + (l - .55) * .25 : 1.);
  vec3 c = mix(hav(max(0., -best)), bakke, land);
  if (uBelte > 0.) { float a = abs(lat), b = smoothstep(14., 17., a) * smoothstep(33., 30., a); c = mix(c, vec3(.97, .76, .33), b * uBelte * mix(.07, .66, land * (1. - is))); }
  c *= mix(.62, 1., pow(z, .5)); ut = vec4(c, 1) * kant * uDekk;
}`;

export class Fortid {
  constructor(lerret = document.createElement('canvas')) { this.lerret = lerret; const gl = this.gl = new URLSearchParams(location.search).has('utengl') ? null : lerret.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false, depth: false }); lerret.addEventListener('webglcontextlost', e => { e.preventDefault(); this.gl = null; }); this.klar = gl ? hent().then(b => this.last(b)) : hent().then(() => false); this.nokkel = ''; }
  last([hoyde, skygge, plate, omr]) {
    const gl = this.gl; if (!gl) return false; const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, FS]]) { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(x)); gl.attachShader(p, x); } gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(p));
    gl.useProgram(p); const u = this.u = {}; for (let i = 0, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i < n; i++) { const a = gl.getActiveUniform(p, i).name; u[a.replace('[0]', '')] = gl.getUniformLocation(p, a); } gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE);
    [[hoyde, 'uHoyde', 1], [skygge, 'uSkygge', 1], [plate, 'uPlate', 0], [omr, 'uOmr', 2]].forEach(([b, navn, m], i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.texImage2D(gl.TEXTURE_2D, 0, m === 2 ? gl.RGBA8 : gl.R8, m === 2 ? gl.RGBA : gl.RED, gl.UNSIGNED_BYTE, b); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, m ? gl.LINEAR : gl.NEAREST); if (m === 1) gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, m === 1 ? gl.LINEAR_MIPMAP_LINEAR : m ? gl.LINEAR : gl.NEAREST); gl.uniform1i(u[navn], i); });
    this.bredde = hoyde.width; gl.bindVertexArray(gl.createVertexArray()); this.ferdig = true; return true;
  }
  /** Tegner jorda slik den så ut for t millioner år siden. k: { W, H, dpr, cx, cy, R, lat, lon }. o: { belte, dekk } */
  tegn(k, t, o = {}) {
    const gl = this.gl; if (!gl || !this.ferdig) return; const D = Math.min(k.dpr, 1.5), W = Math.round(k.W * D), H = Math.round(k.H * D), n = [W, H, k.cx, k.cy, k.R, k.lat, k.lon, t, o.belte || 0, o.dekk ?? 1].join(); if (n === this.nokkel) return; this.nokkel = n;
    if (this.lerret.width !== W || this.lerret.height !== H) { this.lerret.width = W; this.lerret.height = H; } const u = this.u, a = k.lat * RAD; gl.viewport(0, 0, W, H); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniform2f(u.uSenter, k.cx * D, k.cy * D); gl.uniform2f(u.uLat, Math.sin(a), Math.cos(a)); gl.uniform1f(u.uR, k.R * D); gl.uniform1f(u.uLon, k.lon * RAD); gl.uniform1f(u.uH, H); gl.uniform1f(u.uT, t); gl.uniform1f(u.uLod, Math.max(0, Math.log2(this.bredde / (2 * Math.PI * k.R * D)) - .3)); gl.uniform1f(u.uBelte, o.belte || 0); gl.uniform1f(u.uDekk, o.dekk ?? 1);
    gl.uniformMatrix3fv(u.uRot, false, PLATER.flatMap(p => matrise(rotasjon(p, t)))); const bro = (p, a1, q, b1, s) => [...flytt(p, ...a1, t), s, ...flytt(q, ...b1, t), s]; gl.uniform4fv(u.uBro, [...bro('sam', [-68, -54.5], 'ant', [-57.5, -63.5], mykt(28, 41, t)), ...bro('aus', [146.5, -43], 'ant', [156, -68.5], mykt(32, 39, t)), ...bro('grn', [-40, 82], 'eur', [30, 79], mykt(48, 64, t)), ...bro('grn', [-58, 80], 'nam', [-88, 80.5], mykt(48, 64, t))]); gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
}

// ---- navn og havstrømmer oppå kloden (vanlig lerret) ----
const skrift = (px, v = 700) => `${v} ${px}px system-ui,-apple-system,"Segoe UI",sans-serif`;
/** Navn som følger kontinentet: { t, p: [lat, lon], plate, fra, til } */
export function tegnNavn(c, k, t, navn, px = 15) {
  c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round';
  for (const n of navn || []) { if (n.fra != null && t > n.fra || n.til != null && t < n.til) continue; const [x, y, z] = k.pro(...flytt(n.plate, n.p[1], n.p[0], t)); const lav = n.z ?? .3; if (z < lav) continue; const s = n.px || px; c.globalAlpha = klem((z - lav) / .12, 0, 1); c.font = skrift(s, n.prikk ? 750 : 700); let Y = y; const v = k.felt?.v || 0, b2 = c.measureText(n.t).width / 2; if (x - b2 < v || x + b2 > k.W - 4 || y > k.H - (k.felt?.b || 0) - 6) { c.globalAlpha = 1; continue; } if (n.prikk) { c.beginPath(); c.arc(x, y, 6, 0, 7); c.fillStyle = '#c92a5b'; c.fill(); c.lineWidth = 2.4; c.strokeStyle = '#fff'; c.stroke(); Y = y - 19; } c.lineWidth = 4; c.strokeStyle = 'rgba(10,28,42,.78)'; c.strokeText(n.t, x, Y); c.fillStyle = '#fff'; c.fillText(n.t, x, Y); c.globalAlpha = 1; }
}
/** Breddegrader: ekvator og ørkenbeltene. */
export function tegnBreddegrad(c, k, lat, tekst, farge = 'rgba(255,255,255,.8)') {
  c.beginPath(); let paa = false, siste = null; for (let lo = -180; lo <= 180; lo += 3) { const [x, y, z] = k.pro(...vek(k.lon + lo, lat)); if (z < 0) { paa = false; continue; } paa ? c.lineTo(x, y) : c.moveTo(x, y); paa = true; siste = [x, y]; } c.setLineDash([7, 6]); c.lineWidth = 1.6; c.strokeStyle = farge; c.stroke(); c.setLineDash([]);
  if (tekst && siste) { const q = k.pro(...vek(k.lon + 44, lat)); c.font = skrift(12.5, 700); c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineWidth = 3.6; c.lineJoin = 'round'; c.strokeStyle = 'rgba(10,28,42,.75)'; c.strokeText(tekst, q[0], q[1] - 9); c.fillStyle = '#fff'; c.fillText(tekst, q[0], q[1] - 9); }
}
const STI = new WeakMap(), glatt = l => { let s = STI.get(l); if (!s) { const V = l.map(([a, b]) => vek(b, a)), P = i => V[klem(i, 0, V.length - 1)]; s = []; for (let i = 0; i < V.length - 1; i++) for (let u = 0; u < 1; u += .125) { const a = P(i - 1), b = P(i), d = P(i + 1), e = P(i + 2), q = [0, 1, 2].map(n => .5 * (2 * b[n] + (d[n] - a[n]) * u + (2 * a[n] - 5 * b[n] + 4 * d[n] - e[n]) * u * u + (3 * b[n] - a[n] - 3 * d[n] + e[n]) * u ** 3)), L = Math.hypot(...q); s.push(q.map(x => x / L)); } s.push(V.at(-1)); STI.set(l, s); } return s; };
const VARM = [235, 88, 52], KALD = [56, 132, 226];
/** Havstrømmer: { l: [[lat, lon], …], varm: 0–1, bredde, styrke: tall eller t => 0–1, ring }. na er klokka i ms. Skjematisk, ikke målt. */
export function tegnStrom(c, k, t, strommer, na, rolig) {
  for (const s of strommer || []) {
    const kraft = typeof s.styrke === 'function' ? s.styrke(t) : s.styrke ?? 1; if (kraft < .02) continue; const q = s.plate ? rotasjon(s.plate, t) : null, P = glatt(s.l).map(v => k.pro(...(q ? vri(q, v) : v))), b = (s.bredde || 11) * (.35 + .65 * kraft), v = typeof s.varm === 'function' ? s.varm(t) : s.varm ?? 1, f = VARM.map((x, i) => Math.round(KALD[i] + (x - KALD[i]) * v)), biter = []; let bit = null;
    for (const p of P) { if (p[2] < .03) { bit = null; continue; } if (!bit) biter.push(bit = []); bit.push(p); }
    c.lineCap = 'round'; c.lineJoin = 'round'; c.globalAlpha = Math.min(1, kraft * 1.6);
    const sti = () => { c.beginPath(); for (const q of biter) q.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); };
    const ende = biter.at(-1), e = ende?.at(-1), synlig = !s.ring && ende && P.at(-1)[2] >= .03 && ende.length > 3, a = synlig && ende[ende.length - 4], w = synlig && Math.atan2(e[1] - a[1], e[0] - a[0]), spiss = u => { c.save(); c.translate(e[0], e[1]); c.rotate(w); c.beginPath(); c.moveTo(b * 1.5 + u, 0); c.lineTo(-b * .35 - u * .6, b * 1.15 + u); c.lineTo(-b * .35 - u * .6, -b * 1.15 - u); c.closePath(); c.restore(); };
    sti(); c.lineWidth = b + 3; c.strokeStyle = 'rgba(8,22,36,.42)'; c.stroke(); if (synlig) { spiss(2); c.fillStyle = 'rgba(8,22,36,.42)'; c.fill(); } sti(); c.lineWidth = b; c.strokeStyle = `rgb(${f})`; c.stroke(); if (synlig) { spiss(0); c.fillStyle = `rgb(${f})`; c.fill(); }
    sti(); c.setLineDash([b * 1.1, b * 2.7]); c.lineDashOffset = rolig ? 0 : -na / 1000 * (22 + 46 * kraft); c.lineWidth = Math.max(1.6, b * .26); c.strokeStyle = 'rgba(255,255,255,.88)'; c.stroke(); c.setLineDash([]); c.globalAlpha = 1;
  }
}
export { mykt, klem };
