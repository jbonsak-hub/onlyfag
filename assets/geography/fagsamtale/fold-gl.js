/* Blokka med foldede lag, tegnet på skjermkortet. Overflata og alle sidene farges av den samme regelen: hvor i lagpakka punktet ligger.
   Derfor følger det harde laget alltid fra undergrunnen og opp i ryggen, uansett hvor mye som er slitt bort. Formen kommer fra fold-form.js.
   Hvert bilde: landet regnes ut som et høydekart (to runder), så lys og skygge, og til slutt blokka. Ingenting tegnes når ingenting endrer seg. */
import { FORM, STUP, snitt } from './fold-form.js?v=1';
const { N, hard, topp, bunn, aas, B } = FORM, NX = 360, NY = 220, t = n => n.toFixed(4);
const FELLES = `#version 300 es
precision highp float; precision highp sampler2D;
uniform sampler2D uP, uS; uniform vec2 uX; uniform float uFold, uSlit, uHell, uHav, uGro, uOyer;
float ru(vec2 p){ return texture(uS, p).r; }
float ru4(vec2 p){ return .5 * texture(uS, p).r + .27 * texture(uS, p * 2.03 + .13).g + .15 * texture(uS, p * 4.1 + .37).r + .08 * texture(uS, p * 8.3 + .71).g; }
vec4 prof(float x){ float u = clamp((x - uX.x) / (uX.y - uX.x), 0., 1.) * ${t(N - 1.001)}; int i = int(u); return mix(texelFetch(uP, ivec2(i, 0), 0), texelFetch(uP, ivec2(i + 1, 0), 0), fract(u)); }
// Midten av det harde laget: høyde, hvor bratt det står, avstand langs laget, hvor foldet det er
vec4 lag(vec2 p){ vec4 q = prof(p.x + uFold * (.16 * sin(p.y * .62 + .8) + .07 * sin(p.y * 1.7 + 2.))); q.x += uHell * (p.y - 3.1) * ${t(STUP)}; return q; }
// Hvor i lagpakka: 0 midt i det harde laget, 1 og -1 kantene av det, 2 den gamle overflata, -2 bunnen
float niva(float z, vec4 q){ float h = ${t(hard)} * sqrt(1. + q.y * q.y), d = z - q.x; return d > h ? 1. + (d - h) / (${t(topp)} - h) : d < -h ? -1. - (-d - h) / max(q.x - h - ${t(bunn)}, .3) : d / h; }
vec3 lin(vec3 c){ return c * c * (c * .305 + .682) + c * .0125; }
`;
const TRE = `#version 300 es
in vec2 p; out vec2 v; void main(){ v = p * .5 + .5; gl_Position = vec4(p, 0., 1.); }`;
// 1: de store formene
const GRUNN = FELLES + `in vec2 v; out vec4 ut; uniform float uY;
vec2 land(vec2 p){ vec4 q = lag(p); float h = ${t(hard)} * sqrt(1. + q.y * q.y), G = (q.x + ${t(topp)}) * (1. - uSlit); if (uHell > 0.) G = mix(G, 0., smoothstep(.9, 1., uSlit));
  float r = ${t(aas)} * smoothstep(.15, .85, uSlit) * (.94 + .36 * (ru(p * vec2(.004, .006) + .3) - .5)) * mix(1., 1.08 * smoothstep(.34, .55, ru(vec2(p.x * .0035 + .137, p.y * .0068 + .55))), uOyer), dz = G + .7 * r - q.x, g = sqrt(uSlit * uSlit * q.y * q.y + uHell * uHell * ${t(STUP * STUP)} + .25), a = max(0., abs(dz) - h) / g, k = 1. - smoothstep(0., .5, a);
  return vec2(G + r * k + uSlit * .05 * (ru4(p * .012) - .5) - uOyer * uSlit * .26 * (1. - k), k); }
void main(){ vec2 p = vec2(mix(uX.x, uX.y, v.x), v.y * ${t(B)}), e = vec2(.02, 0.), a = land(p); ut = vec4(a.x, (land(p + e).x - land(p - e).x) / .04, (land(p + e.yx).x - land(p - e.yx).x) / .04, a.y); }`;
// 2: bekkedaler ned fra ryggene. Hver bølge ligger på tvers av høydekurvene og viskes ut der det er flatt
const DALER = FELLES + `in vec2 v; out vec4 ut; uniform sampler2D uG;
vec2 hash(vec2 c){ return fract(sin(vec2(dot(c, vec2(127.1, 311.7)), dot(c, vec2(269.5, 183.3)))) * 43758.5453); }
float bekk(vec2 p, vec2 n, float f){ vec2 c = floor(p * f), s = p * f - c; float a = 0., w = 0.; for (int j = -1; j < 3; j++) for (int i = -1; i < 3; i++) { vec2 o = vec2(i, j), h = hash(c + o) * .5 + .25, d = s - o - h; float k = exp(-dot(d, d) * 2.2); a += cos(dot(d, n) * 6.2832 + hash(c + o + 7.).x * 1.5) * k; w += k; } return a / w; }
float hoyde(vec2 p){ vec4 g = texture(uG, vec2((p.x - uX.x) / (uX.y - uX.x), p.y / ${t(B)})); float b = length(g.yz); vec2 n = vec2(-g.z, g.y) / max(b, .001), m = p + .16 * vec2(ru(p * .02), ru(p * .02 + .5)); float s = min(b, 1.6) * max(smoothstep(.05, .5, uSlit), .34 * uFold), u = (1. - .5 * smoothstep(.7, 1., uSlit)) * (1. - .6 * uOyer); return g.x + s * (.052 * bekk(m, n, 1.5) * (.35 + .65 * u) + .024 * bekk(m + 3.7, n, 3.4) * u + .009 * bekk(m + 9.1, n, 7.5) * u * u); }
void main(){ vec2 p = vec2(mix(uX.x, uX.y, v.x), v.y * ${t(B)}), e = vec2(.012, 0.); float k = texture(uG, v).w; ut = vec4(hoyde(p), (hoyde(p + e) - hoyde(p - e)) / .024, (hoyde(p + e.yx) - hoyde(p - e.yx)) / .024, k); }`;
// 3: skygge og hvor åpent det er
const LYS = FELLES + `in vec2 v; out vec4 ut; uniform sampler2D uH; uniform vec3 uSol;
void main(){ vec2 m = vec2(1. / (uX.y - uX.x), ${t(1 / B)}); float h = max(texture(uH, v).x, uHav), s = 1.; vec2 d = uSol.xy / length(uSol.xy); float st = uSol.z / length(uSol.xy);
  for (int i = 1; i < 26; i++) { float l = .03 * float(i) + .0016 * float(i * i); vec2 q = v + d * l * m; if (q.x < 0. || q.x > 1. || q.y < 0. || q.y > 1.) break; s = min(s, 1. + (h + l * st - max(texture(uH, q).x, uHav)) / l * 5.5); }
  float a = 0.; for (int i = 0; i < 12; i++) { float w = float(i) * 2.39996, l = .10 + .055 * float(i); vec2 q = clamp(v + vec2(cos(w), sin(w)) * l * m, 0., 1.); a += clamp((max(texture(uH, q).x, uHav) - h) / l, 0., 1.2); }
  ut = vec4(clamp(s, 0., 1.), 1. - clamp(a / 12. * 1.5, 0., .8), 0., 1.); }`;
// Blokka
const VEGG = `#version 300 es
precision highp float; precision highp sampler2D;
in vec3 p; out vec3 w; flat out int del; uniform mat4 uM; uniform sampler2D uH; uniform vec2 uX; uniform float uHav, uGammel;
uniform sampler2D uP; uniform float uFold, uHell;
void main(){ float x = mix(uX.x, uX.y, p.x), y = p.y * ${t(B)}, h = textureLod(uH, clamp(p.xy, vec2(.0007), vec2(.9993)), 0.).x; del = int(p.z + .5); float z = max(h, uHav); if (del == 1) z = ${t(bunn)}; if (del == 3) z = h;
  if (del == 4) { float u = clamp((x + uFold * .1775 - uX.x) / (uX.y - uX.x), 0., 1.) * ${t(N - 1.001)}; int i = int(u); z = max(h, mix(texelFetch(uP, ivec2(i, 0), 0).x, texelFetch(uP, ivec2(i + 1, 0), 0).x, fract(u)) + ${t(topp)} - uHell * ${t(3.1 * STUP)}); }
  w = vec3(x, y, z); gl_Position = uM * vec4(w, 1.); }`;
const FARGE = FELLES + `in vec3 w; flat in int del; out vec4 ut; uniform int uDel; uniform sampler2D uH, uL; uniform vec3 uSol, uOye; uniform float uPuls, uSpok, uKalk, uPx, uDemp;
const vec3 LEIRE = vec3(.50, .575, .625), HARD = vec3(.90, .665, .325), ELDST = vec3(.415, .385, .445), KALK = vec3(.655, .63, .61);
float strek(float a, float b){ return 1. - smoothstep(b * .5, b * .5 + 1., abs(a) / max(fwidth(a), 1e-5)); }
// Fargen på steinen. q: laget her, s: nivået, x: langs laget
vec3 stein(float s, vec4 q, vec2 r, float tett){ vec3 c; float k = .55 * ru4(r * .35) + .45 * ru4(r * .035 + .2);
  if (s > 1.) { c = LEIRE * (.90 + .22 * k); float l = s * 5. + .35 * (ru(vec2(q.z * .05, s * .4)) - .5); c *= 1. - .13 * tett * smoothstep(.28, .5, abs(fract(l) - .5)) - .05 * tett * step(.5, fract(l * .5)); }
  else if (s > -1.) { c = HARD * (.90 + .20 * k); float l = s * 1.5 + .5; c *= 1. - .10 * tett * smoothstep(.4, .5, abs(fract(l) - .5)); if (tett < .9) { float m = ru(r * .13 + .3), o = ru(r * .05 + .6); c *= .80 + .42 * smoothstep(.25, .75, .5 * m + .5 * o) - .16 * smoothstep(.3, .5, abs(fract(s * 2.6 + .8 * (o - .5)) - .5)); } c += tett * .11 * (smoothstep(.6, .85, ru(r * .46)) - smoothstep(.6, .85, ru(r * .46 + .5))); }
  else { float kb = smoothstep(-1.30, -1.32, s) * smoothstep(-1.50, -1.48, s); c = mix(ELDST, KALK, kb) * (.88 + .24 * k); float l = s * 8. + .3 * (ru(vec2(q.z * .05, s * .5)) - .5); c *= 1. - .15 * tett * (1. - kb) * smoothstep(.28, .5, abs(fract(l) - .5)); }
  return lin(c); }
vec3 himmel(vec3 n){ return mix(vec3(.40, .38, .35), vec3(.62, .67, .74), n.z * .5 + .5); }
vec3 film(vec3 c){ c = (c * (2.51 * c + .03)) / (c * (2.43 * c + .59) + .14); return pow(clamp(c, 0., 1.), vec3(1. / 2.2)); }
float puls(float l){ return exp(-pow((l - uPuls) / .42, 2.)); }
void main(){
  vec2 uv = vec2((w.x - uX.x) / (uX.y - uX.x), w.y / ${t(B)}); vec4 H = texture(uH, clamp(uv, vec2(.0007), vec2(.9993))); vec4 q = lag(w.xy); vec3 c;
  if (uDel == 3) { // det som er slitt bort
    float s = niva(w.z, q), h = smoothstep(1.06, .94, abs(s)), kant = max(strek(abs(s) - 1., 1.5 * uPx) * step(.42, fract(q.z * 3.2)), 0.), rand = strek(s - 2., 1.4 * uPx) * step(.42, fract(q.z * 3.2)); float a = mix(.10, .34, h) * smoothstep(2.02, 1.98, s) ; vec3 f = mix(vec3(.62, .70, .78), vec3(.98, .74, .36), h); f = mix(f, vec3(.82, .52, .14), kant); a = max(a, kant * .9); f = mix(f, vec3(.42, .52, .62), rand * (1. - kant)); a = max(a, rand * .7); f += vec3(.3, .25, .1) * puls(abs(q.z)) * h; a *= uSpok * smoothstep(0., .03, w.z - H.x); ut = vec4(f * a, a); return; }
  if (uDel == 0) { // landet
    vec3 n = normalize(vec3(-H.yz, 1.)); vec4 L = texture(uL, uv); float h = H.x, s = niva(h, q); vec2 r = w.xy * .9;
    c = stein(s, q, r + 3., .55) * .96; float br = length(H.yz), stn = ru4(w.xy * .021 + .2), fn = ru(w.xy * .11), fn2 = ru(w.xy * .27 + .4), fm = ru(w.xy * .055 + .7);
    // skog i åsene, åkrer der det er flatt
    float rygg = H.w, skog = smoothstep(.10, .30, rygg + br * .5 + (stn - .5) * .5);
    vec2 a = mat2(.96, .28, -.28, .96) * (w.xy + .22 * vec2(ru(w.xy * .021), ru(w.xy * .021 + .4))) * vec2(4.2, 2.1); a.x += .37 * floor(a.y); vec2 id = floor(a), fr = abs(fract(a) - .5); float tilf = fract(sin(dot(id, vec2(12.9898, 78.233))) * 43758.5453), hekk = smoothstep(.40, .50, max(fr.x, fr.y));
    vec3 eng = mix(vec3(.44, .53, .29), vec3(.56, .60, .36), fm), aker = mix(mix(vec3(.49, .58, .33), vec3(.65, .67, .42), smoothstep(.2, .8, tilf)), vec3(.75, .69, .48), step(.84, tilf)); aker = mix(aker, vec3(.35, .45, .25), hekk * .5) * (.92 + .16 * fn); aker = mix(eng * (.9 + .2 * fn), aker, smoothstep(.55, 1., uGro) * (1. - uOyer)); skog = max(skog, smoothstep(.60, .68, stn + .10 * (fn2 - .5)) * .9);
    vec3 tre = mix(vec3(.16, .265, .155), vec3(.30, .395, .20), smoothstep(.3, .72, stn * .6 + fn * .4)) * (.74 + .52 * fn2);
    aker = mix(aker, vec3(.50, .48, .40), smoothstep(.02, -.04, h - uHav) * step(-5., uHav)); vec3 gr = mix(lin(aker), lin(tre), skog * smoothstep(-.02, .03, h - uHav)); float fjell = smoothstep(1.02, .70, abs(s) + .8 * (fm - .5) + .75 * (fn2 - .5) + .35 * (fn - .5)) * smoothstep(.6, .95, rygg) * smoothstep(.12, .34, fm + .22 * (fn2 - .5));
    c = mix(c, gr, uGro * (1. - .86 * fjell)); float elv = 0.;
    float sno = smoothstep(1.28, 1.62, h + .5 * (stn - .5) + .18 * (fn - .5)) * smoothstep(1.5, .75, br) * smoothstep(.75, 1., uFold); c = mix(c, vec3(.86, .91, .96), sno);
    c += vec3(1., .62, .16) * .9 * puls(1.45 + w.y * .75) * smoothstep(1.2, .7, abs(s)) * smoothstep(.5, .9, rygg);
    float d = max(0., dot(n, uSol)); vec3 lys = vec3(1.50, 1.40, 1.22) * d * mix(.42, 1., L.r) + himmel(n) * .98 * mix(.55, 1., L.g);
    if (h < uHav) { float dyp = uHav - h; vec2 b = vec2(ru(w.xy * .07) - .5, ru(w.xy * .07 + .5) - .5) * .07 + vec2(ru(w.xy * .19) - .5, ru(w.xy * .19 + .3) - .5) * .06; vec3 m = normalize(vec3(b, 1.)), o = normalize(uOye - w), hv = normalize(uSol + o); float gj = exp(-dyp * 3.4), fr2 = pow(1. - max(dot(m, o), 0.), 4.); vec3 v = mix(lin(vec3(.10, .37, .56)), lin(vec3(.38, .71, .76)), exp(-dyp * mix(2.2, 6.5, uOyer))); float hs = smoothstep(1.1, .8, abs(s)) * uOyer * smoothstep(.5, .9, H.w); c = mix(v, c * mix(vec3(.62, .86, .88), vec3(.86, .88, .72), hs), max(gj * .7, .66 * hs)); lys = vec3(1.50, 1.40, 1.22) * max(0., uSol.z) * mix(.55, 1., L.r) + himmel(m) * .9; c *= lys; c += vec3(.55, .68, .82) * fr2 * .5 + vec3(1.2, 1.1, .9) * pow(max(dot(m, hv), 0.), 140.) * .8; c = mix(c, vec3(.85, .93, .95), .55 * smoothstep(.028, .006, dyp) * (1. - .6 * hs)); }
    else c *= lys;
  } else { // sidene
    bool foran = uDel == 1; float z = w.z; vec3 n = foran ? vec3(0., -1., 0.) : vec3(1., 0., 0.); float s = niva(z, q); vec2 r = foran ? vec2(q.z, s * .8) : vec2(w.y, z);
    c = stein(s, q, r, 1.); float kant = max(strek(s - 1., 1.3 * uPx), strek(s + 1., 1.3 * uPx)); c = mix(c, lin(vec3(.30, .22, .14)), kant * .75);
    c *= 1. - .55 * uDemp * smoothstep(.94, 1.06, abs(s)); c += vec3(1., .62, .16) * .85 * puls(foran ? min(abs(q.z), 6. - abs(q.z)) : 99.) * smoothstep(1.05, .9, abs(s));
    float jord = smoothstep(.055 + .02 * fn_(), 0., H.x - z); c = mix(c, mix(lin(vec3(.36, .28, .20)), lin(vec3(.24, .36, .16)), smoothstep(.03, .0, H.x - z)), jord * uGro * (1. - smoothstep(1.1, .8, abs(s)) * .7));
    float ly = (foran ? 1.06 : .70) * mix(.72, 1., smoothstep(${t(bunn)}, .2, z)); if (z > H.x + .004 && uHav > H.x + .004) { float d = (uHav - z) / max(uHav - H.x, .001); c = mix(lin(vec3(.34, .68, .80)), lin(vec3(.10, .38, .58)), d); ly = foran ? 1.05 : .75; c = mix(c, vec3(.8, .93, 1.), .5 * smoothstep(.035, 0., uHav - z)); } c *= ly;
  }
  ut = vec4(film(c), 1.);
}`.replace('fn_()', 'ru(vec2(w.x + w.y, 0.) * .9)');
// Skyggen under blokka
const SK_V = `#version 300 es
in vec2 p; out vec2 v; uniform mat4 uM; uniform vec2 uX; void main(){ v = vec2(mix(uX.x - 1.4, uX.y + 1.4, p.x * .5 + .5), mix(-1.4, ${t(B + 1.4)}, p.y * .5 + .5)); gl_Position = uM * vec4(v, ${t(bunn - .02)}, 1.); }`;
const SK_F = `#version 300 es
precision highp float; in vec2 v; out vec4 ut; uniform vec2 uX; uniform float uSkygge; void main(){ vec2 d = max(vec2(uX.x - v.x, -v.y), vec2(v.x - uX.y, v.y - ${t(B)})); float l = length(max(d, 0.)); ut = vec4(0., 0., 0., uSkygge * pow(max(0., 1. - l / 1.4), 2.2)); }`;

/** Ruglete bilde som går rundt uten skjøt, laget én gang. To uavhengige felt i rødt og grønt. */
function sus(n = 256) { const a = new Uint8Array(n * n * 4); let f = 11; const r = () => (f = f * 16807 % 2147483647) / 2147483647; for (let k = 0; k < 2; k++) { const g = Float32Array.from({ length: n * n }, r), h = new Float32Array(n * n); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { let s = 0; for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) s += g[(y + j + n) % n * n + (x + i + n) % n] * (2 - Math.abs(i)) * (2 - Math.abs(j)); h[y * n + x] = s / 16; } let lo = 1, hi = 0; for (const v of h) { lo = Math.min(lo, v); hi = Math.max(hi, v); } for (let i = 0; i < n * n; i++) a[4 * i + k] = (h[i] - lo) / (hi - lo) * 255; } return a; }

/** Lager tegneren på et lerret. Gir null når skjermkortet mangler det som trengs. */
export function foldGL(L) {
  const g = new URLSearchParams(location.search).has('utengl') ? null : L.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: true, powerPreference: 'high-performance' }); if (!g || !g.getExtension('EXT_color_buffer_float') && !g.getExtension('EXT_color_buffer_half_float')) return null;
  let P, T, V, F, FG, tapt = false, sist = null, nokkel = '';
  const prog = (v, f) => { const p = g.createProgram(), u = {}; for (const [s, k] of [[g.VERTEX_SHADER, v], [g.FRAGMENT_SHADER, f]]) { const x = g.createShader(s); g.shaderSource(x, k); g.compileShader(x); if (!g.getShaderParameter(x, g.COMPILE_STATUS) && !g.isContextLost()) throw Error(g.getShaderInfoLog(x)); g.attachShader(p, x); } g.bindAttribLocation(p, 0, 'p'); g.linkProgram(p); for (let i = 0, n = g.getProgramParameter(p, g.ACTIVE_UNIFORMS) || 0; i < n; i++) { const a = g.getActiveUniform(p, i).name; u[a] = g.getUniformLocation(p, a); } g.useProgram(p); for (const [k, e] of [['uP', 0], ['uS', 1], ['uG', 2], ['uH', 3], ['uL', 4]]) if (u[k]) g.uniform1i(u[k], e); return { p, u }; };
  const tekstur = (e, w, h, i, f, t, d, gl) => { const x = g.createTexture(); g.activeTexture(g.TEXTURE0 + e); g.bindTexture(g.TEXTURE_2D, x); g.texImage2D(g.TEXTURE_2D, 0, i, w, h, 0, f, t, d); for (const [k, v] of [[g.TEXTURE_WRAP_S, e === 1 ? g.REPEAT : g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, e === 1 ? g.REPEAT : g.CLAMP_TO_EDGE], [g.TEXTURE_MAG_FILTER, gl ? g.LINEAR : g.NEAREST], [g.TEXTURE_MIN_FILTER, gl ? g.LINEAR : g.NEAREST]]) g.texParameteri(g.TEXTURE_2D, k, v); return x; };
  const mal = (e, w, h, i, t) => { const x = tekstur(e, w, h, i, g.RGBA, t, null, true), f = g.createFramebuffer(); g.bindFramebuffer(g.FRAMEBUFFER, f); g.framebufferTexture2D(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0, g.TEXTURE_2D, x, 0); return { e, x, f, w, h }; }, flater = k => { const F = [mal(2, 640 * k, 420 * k, g.RGBA16F, g.HALF_FLOAT), mal(3, 900 * k, 600 * k, g.RGBA16F, g.HALF_FLOAT), mal(4, 640 * k, 420 * k, g.RGBA8, g.UNSIGNED_BYTE)]; g.bindFramebuffer(g.FRAMEBUFFER, null); return F; };
  function bygg() {
    P = { grunn: prog(TRE, GRUNN), daler: prog(TRE, DALER), lys: prog(TRE, LYS), blokk: prog(VEGG, FARGE), skygge: prog(SK_V, SK_F) };
    T = { prof: tekstur(0, N, 1, g.RGBA32F, g.RGBA, g.FLOAT, null, false), sus: tekstur(1, 256, 256, g.RGBA8, g.RGBA, g.UNSIGNED_BYTE, sus(), true) }; g.generateMipmap(g.TEXTURE_2D); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.LINEAR_MIPMAP_LINEAR);
    F = flater(1); FG = null;
    const nett = (p, i) => { const a = g.createVertexArray(); g.bindVertexArray(a); g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array(p), g.STATIC_DRAW); const n = i ? 3 : 2; g.enableVertexAttribArray(0); g.vertexAttribPointer(0, n, g.FLOAT, false, 0, 0); if (i) { g.bindBuffer(g.ELEMENT_ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ELEMENT_ARRAY_BUFFER, new Uint32Array(i), g.STATIC_DRAW); } return { a, n: i ? i.length : p.length / 2 }; };
    const top = [], ti = []; for (let j = 0; j <= NY; j++) for (let i = 0; i <= NX; i++) top.push(i / NX, j / NY, 0); for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) { const q = j * (NX + 1) + i; ti.push(q, q + 1, q + NX + 1, q + 1, q + NX + 2, q + NX + 1); }
    const remse = (n, f, a, b) => { const p = [], t = []; for (let i = 0; i <= n; i++) { const [x, y] = f(i / n); p.push(x, y, a, x, y, b); if (i < n) { const q = 2 * i; t.push(q, q + 2, q + 1, q + 1, q + 2, q + 3); } } return nett(p, t); };
    V = { flate: nett([-1, -1, 3, -1, -1, 3]), kvad: nett([-1, -1, 1, -1, -1, 1, 1, -1, 1, 1, -1, 1]), topp: nett(top, ti), foran: remse(NX, u => [u, 0], 1, 0), hoyre: remse(NY, u => [1, u], 1, 0), venstre: remse(NY, u => [0, u], 1, 0), spok: remse(NX, u => [u, 0], 3, 4) };
  }
  bygg(); L.addEventListener('webglcontextlost', e => { e.preventDefault(); tapt = true; }); L.addEventListener('webglcontextrestored', () => { bygg(); nokkel = ''; tapt = false; if (sist) K.tegn(sist); });
  const pass = (p, f) => { g.useProgram(p.p); g.bindFramebuffer(g.FRAMEBUFFER, f.f); g.viewport(0, 0, f.w, f.h); g.bindVertexArray(V.flate.a); g.drawArrays(g.TRIANGLES, 0, 3); };
  const K = {
    /** v: fold, slit, hell, hav, gro, puls, spok, demp. M: 4×4-matrise, oye: hvor en ser fra, sol: retning, side, W, H: piksler. grov: halv oppløsning på høydekartet, mens noe beveger seg på en treg maskin. */
    tegn(o) {
      sist = o; if (tapt || g.isContextLost()) return; const { v, M, oye, sol, side, W, H } = o, S = snitt(v.fold, side); g.activeTexture(g.TEXTURE0); g.bindTexture(g.TEXTURE_2D, T.prof); g.texSubImage2D(g.TEXTURE_2D, 0, 0, 0, N, 1, g.RGBA, g.FLOAT, S.ut); g.disable(g.DEPTH_TEST); g.disable(g.BLEND);
      const felles = p => { g.useProgram(p.p); const u = p.u, s = (k, x) => u[k] && g.uniform1f(u[k], x); u.uX && g.uniform2f(u.uX, S.a, S.b); s('uFold', v.fold); s('uSlit', v.slit); s('uHell', v.hell); s('uHav', v.hav); s('uGro', v.gro); s('uOyer', v.oyer || 0); u.uSol && g.uniform3f(u.uSol, ...sol); };
      const ny = [v.fold, v.slit, v.hell, v.hav, v.oyer || 0, ...sol].map(x => x.toFixed(5)).join() + !!o.grov; if (ny !== nokkel) { nokkel = ny; const f = o.grov ? FG ??= flater(.5) : F; for (const { e, x } of f) { g.activeTexture(g.TEXTURE0 + e); g.bindTexture(g.TEXTURE_2D, x); } felles(P.grunn); pass(P.grunn, f[0]); felles(P.daler); pass(P.daler, f[1]); felles(P.lys); pass(P.lys, f[2]); }
      g.bindFramebuffer(g.FRAMEBUFFER, null); g.viewport(0, 0, W, H); g.clearColor(0, 0, 0, 0); g.clearDepth(1); g.clear(g.COLOR_BUFFER_BIT | g.DEPTH_BUFFER_BIT);
      g.enable(g.BLEND); g.blendFunc(g.ONE, g.ONE_MINUS_SRC_ALPHA); let p = P.skygge; g.useProgram(p.p); g.uniformMatrix4fv(p.u.uM, false, M); g.uniform2f(p.u.uX, S.a, S.b); g.uniform1f(p.u.uSkygge, o.skygge ?? .34); g.bindVertexArray(V.kvad.a); g.drawArrays(g.TRIANGLES, 0, 6);
      g.disable(g.BLEND); g.enable(g.DEPTH_TEST); p = P.blokk; felles(p); g.uniformMatrix4fv(p.u.uM, false, M); g.uniform3f(p.u.uOye, ...oye); g.uniform1f(p.u.uPuls, v.puls ?? -9); g.uniform1f(p.u.uSpok, v.spok || 0); g.uniform1f(p.u.uDemp, v.demp || 0); g.uniform1f(p.u.uPx, o.px || 1);
      const del = (n, m) => { g.uniform1i(p.u.uDel, n); g.bindVertexArray(m.a); g.drawElements(g.TRIANGLES, m.n, g.UNSIGNED_INT, 0); }; del(0, V.topp); del(1, V.foran); del(2, oye[0] > 0 ? V.hoyre : V.venstre);
      if (v.spok > .01) { g.enable(g.BLEND); g.blendFunc(g.ONE, g.ONE_MINUS_SRC_ALPHA); g.depthMask(false); del(3, V.spok); g.depthMask(true); }
    },
    fjern() { tapt = true; g.getExtension('WEBGL_lose_context')?.loseContext(); },
  };
  return K;
}
