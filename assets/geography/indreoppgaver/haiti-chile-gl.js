// Tegner testhusene i 3D: tusenvis av små kasser med lys, skygge og støv. Ingen bibliotek, bare WebGL 2.
// Uten WebGL 2 gir `nyTegner()` null, og figuren tegner husene rett forfra i stedet.
const KASSE = `#version 300 es
layout(location=0) in vec3 hj; layout(location=1) in vec3 nv; layout(location=2) in vec3 p; layout(location=3) in vec4 q; layout(location=4) in vec3 h; layout(location=5) in vec4 m; layout(location=6) in vec3 r;
uniform mat4 u_vp; out vec3 v_v, v_n, v_l, v_ln, v_r; flat out vec3 v_h; flat out vec4 v_m;
vec3 drei(vec4 q, vec3 v) { return v + 2. * cross(q.xyz, cross(q.xyz, v) + q.w * v); }
void main() { vec3 l = hj * h; v_v = p + drei(q, l); v_n = drei(q, nv); v_l = l; v_ln = nv; v_h = h; v_r = r + l; v_m = m; gl_Position = u_vp * vec4(v_v, 1.); }`;
const DYBDE = `#version 300 es
precision mediump float; void main() {}`;
// Stoffer: 0 betong, 1 dekke, 2 betongblokk, 3 murstein, 4 stål, 5 jern i betongen, 6 sprekk, 7 gulv. Fra 8 er resten av stoffet en farge (rød, grønn, blå): 8 puss og jord, 9 trepanel, 10 taktekke, 11 leire, 12 glass
const LYS = `#version 300 es
precision highp float; precision highp sampler2DShadow;
in vec3 v_v, v_n, v_l, v_ln, v_r; flat in vec3 v_h; flat in vec4 v_m; out vec4 ut;
uniform vec3 u_oye, u_sol, u_luft, u_gulv; uniform float u_klar, u_styrke; uniform mat4 u_sm, u_hm[4]; uniform vec3 u_hd[4]; uniform sampler2DShadow u_s, u_h; uniform vec2 u_taake;
float tall(vec3 p) { p = fract(p * vec3(.1031, .1030, .0973)); p += dot(p, p.yzx + 33.33); return fract((p.x + p.y) * p.z); }
float stoy(vec3 p) { vec3 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(mix(tall(i), tall(i + vec3(1, 0, 0)), f.x), mix(tall(i + vec3(0, 1, 0)), tall(i + vec3(1, 1, 0)), f.x), f.y), mix(mix(tall(i + vec3(0, 0, 1)), tall(i + vec3(1, 0, 1)), f.x), mix(tall(i + vec3(0, 1, 1)), tall(i + vec3(1, 1, 1)), f.x), f.y), f.z); }
float sol(vec3 v, vec3 n) { vec4 a = u_sm * vec4(v + n * .022, 1.); vec3 c = a.xyz * .5 + .5; if (c.z > 1. || c.x < .002 || c.x > .998 || c.y < .002 || c.y > .998) return 1.; c.z -= .0009; float s = 0.; for (int i = 0; i < 4; i++) for (int j = 0; j < 4; j++) s += texture(u_s, vec3(c.xy + (vec2(i, j) - 1.5) * 1.35 / 2048., c.z)); return s / 16.; }
// Himmellyset kommer fra fire kanter. Hvert dybdebilde er grovt, så skyggene blir myke.
float himmel(int k, vec3 v, vec3 n) { vec4 a = u_hm[k] * vec4(v + n * .1, 1.); vec3 c = a.xyz * .5 + .5; if (c.z > 1. || c.x < 0. || c.x > 1. || c.y < 0. || c.y > 1.) return 1.; vec2 o = vec2(float(k & 1), float(k >> 1)); c.z -= .004; float s = 0., e = 1.5 / 320.;
  for (int i = 0; i < 5; i++) { vec2 d = i == 4 ? vec2(0) : vec2(i & 1, i >> 1) * 2. - 1.; vec2 t = clamp(c.xy + d * e, .004, .996); s += texture(u_h, vec3((t + o) * .5, c.z)); } return s / 5.; }
void main() {
  vec3 n = normalize(v_n), a; float stoff = v_m.x, fro = v_m.y, glans = 0., tone = v_m.z; vec3 al = abs(v_ln);
  vec2 f = al.z > .5 ? v_l.xy : al.y > .5 ? v_l.xz : v_l.zy, fh = al.z > .5 ? v_h.xy : al.y > .5 ? v_h.xz : v_h.zy; float kant = min(fh.x - abs(f.x), fh.y - abs(f.y)), px = length(fwidth(v_v)) * .7 + 1e-5;
  if (stoff < 1.5) { float s = stoy(v_r * 2.3 + fro) * .5 + stoy(v_r * 9. + fro) * .3 + stoy(v_r * 34.) * .2; a = mix(vec3(.60, .575, .53), vec3(.79, .765, .71), s); if (stoff > .5) a *= .93; a *= 1. - .10 * smoothstep(.62, .8, stoy(vec3(v_r.x * 7., v_r.y * 1.1, v_r.z * 7.))); a = mix(a * 1.1, a, smoothstep(0., .014 + px, kant)); }
  else if (stoff < 2.5) { float s = stoy(v_r * 19.) * .6 + stoy(v_r * 55.) * .4; a = mix(vec3(.44, .46, .475), vec3(.63, .645, .65), s) * (.86 + .26 * fro); float fu = 1. - smoothstep(.007, .007 + px, kant); a = mix(a, vec3(.69, .68, .65), fu * .55 * tone);
    if (al.y > .5) { vec2 g = abs(vec2(abs(f.x) - fh.x * .48, f.y)) - vec2(fh.x * .34, fh.y * .55); a *= mix(.16, 1., smoothstep(-px, px, max(g.x, g.y))); } }
  else if (stoff < 3.5) { vec2 u = al.z > .5 ? v_r.xy : al.y > .5 ? v_r.xz : v_r.zy; vec2 b = u / vec2(.2325, .0816667); b.y += 1e-3; float rad = floor(b.y); b.x += .5 * mod(rad, 2.); vec2 i = floor(b), g = fract(b); float s = tall(vec3(i, 3. + floor(fro * 0.))), t = tall(vec3(i.yx, 9.)); a = mix(vec3(.50, .215, .145), vec3(.71, .35, .235), s); a = mix(a, vec3(.60, .33, .25), t * .4); a *= .88 + .24 * stoy(v_r * 42.);
    vec2 e = min(g, 1. - g) * vec2(.2325, .0816667); float d = min(e.x, e.y), m = 1. - smoothstep(.0045, .0045 + px * 1.1, d); a = mix(a, vec3(.70, .655, .595), m * (1. - .45 * smoothstep(.012, .05, px))); }
  else if (stoff < 4.5) { a = vec3(.30, .345, .385) * (.92 + .12 * stoy(v_r * vec3(2., 30., 30.))); glans = .35; a = mix(a * 1.5, a, smoothstep(0., .03 + px, kant)); if (al.y < .5) { float s = step(.5, fract((v_r.x + v_r.y * (al.z > .5 ? 1. : 0.) + v_r.z * (al.z > .5 ? 0. : 1.)) * 1.6)); if (v_h.y > .1 && v_l.y > v_h.y - .11) a = mix(vec3(.085, .095, .105), vec3(.86, .63, .13), s); } }
  else if (stoff < 5.5) { a = vec3(.93, .40, .12); glans = .5; }
  else if (stoff < 6.5) { ut = vec4(vec3(.05, .042, .038), 1.); return; }
  else if (stoff < 7.5) { a = u_gulv * (.97 + .05 * stoy(v_r * 1.4)); }
  else { a = v_m.yzw; float s = stoy(v_r * 6.) * .6 + stoy(v_r * 21.) * .4;
    if (stoff < 8.5) a *= .88 + .22 * s;
    else if (stoff < 9.5) { float y = (al.y > .5 ? v_r.z : v_r.y) / .145, g = fract(y), k = tall(vec3(floor(y), floor(v_r.x * .31 + 7.), 2.)), w = px / .145; a *= .90 + .12 * k + .06 * stoy(v_r * vec3(5., 60., 5.)); a *= mix(.52, 1., smoothstep(0., .13 + w, g)); a *= 1. + .10 * smoothstep(.72, 1., g); }
    else if (stoff < 10.5) { float x = al.y > .5 ? v_l.x : v_l.x + v_l.z, z = v_l.z / .27, b = .5 + .5 * cos(x * 29.), r = fract(z); a *= (.62 + .46 * b) * mix(.70, 1., smoothstep(0., .16, r)) * (.86 + .26 * tall(vec3(floor(x * 4.61), floor(z), 5.))); }
    else if (stoff < 11.5) { float t = stoy(v_r * 1.7); a *= .74 + .34 * s + .16 * t; a *= 1. - .16 * smoothstep(.60, .86, stoy(v_r * vec3(3., 11., 3.))); a = mix(a * .82, a, smoothstep(0., .05 + px, kant)); }
    else { a *= .8 + .5 * smoothstep(-1., 1., f.y / max(fh.y, 1e-3)); glans = .5; } }
  a = pow(a, vec3(2.2)); vec3 oye = normalize(u_oye - v_v); float ns = max(0., dot(n, u_sol)), sk = ns > 0. ? sol(v_v, n) : 0.; vec3 lys = vec3(1., .93, .82) * 2.9 * ns * sk;
  vec3 hf[4]; hf[0] = vec3(.70, .80, .95) * 1.05; hf[1] = vec3(.66, .74, .86) * .62; hf[2] = vec3(.95, .88, .78) * .34; hf[3] = vec3(.66, .78, .95) * .46;
  for (int k = 0; k < 4; k++) { float nd = max(0., dot(n, u_hd[k]) * .8 + .2); lys += hf[k] * nd * himmel(k, v_v, n); }
  lys += vec3(.075, .08, .09); vec3 c = a * lys * u_styrke; if (glans > 0.) c += glans * pow(max(0., dot(n, normalize(u_sol + oye))), 40.) * sk * vec3(1., .95, .85);
  if (stoff > 6.5 && stoff < 7.5) { float l = length(v_v.xz * vec2(.62, 1.)); c = mix(c, pow(u_luft, vec3(2.2)), smoothstep(u_taake.x, u_taake.y, l)); ut = vec4(pow(c, vec3(1. / 2.2)), 1.); return; }
  c = c * (1. + c * .12) / (1. + c * .62); ut = vec4(pow(c, vec3(1. / 2.2)), u_klar); }`;
const STOV = `#version 300 es
layout(location=0) in vec2 hj; layout(location=1) in vec4 p; layout(location=2) in vec4 m; uniform mat4 u_vp; uniform vec3 u_hoyre, u_opp; out vec2 v_u; flat out vec4 v_m;
void main() { float a = m.y * 6.28 + m.z; vec2 k = mat2(cos(a), sin(a), -sin(a), cos(a)) * hj; v_u = hj; v_m = m; gl_Position = u_vp * vec4(p.xyz + (u_hoyre * k.x + u_opp * k.y) * p.w, 1.); }`;
const STOVF = `#version 300 es
precision highp float; in vec2 v_u; flat in vec4 v_m; out vec4 ut; uniform vec3 u_farge;
float tall(vec2 p) { vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float stoy(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(tall(i), tall(i + vec2(1, 0)), f.x), mix(tall(i + vec2(0, 1)), tall(i + 1.), f.x), f.y); }
void main() { float r = length(v_u); if (r > 1.) discard; vec2 q = v_u * 2.1 + v_m.y * 37.; float s = stoy(q) * .6 + stoy(q * 2.3) * .28 + stoy(q * 5.1) * .12, a = v_m.x * smoothstep(1., .1, r) * smoothstep(.18, .78, s + .32 * (1. - r)); vec3 c = u_farge * (.86 + .22 * s + .12 * v_u.y); ut = vec4(c * a, a); }`;
const kube = (() => { const v = []; for (const [n, a, b] of [[[1, 0, 0], [0, 1, 0], [0, 0, 1]], [[-1, 0, 0], [0, 0, 1], [0, 1, 0]], [[0, 1, 0], [0, 0, 1], [1, 0, 0]], [[0, -1, 0], [1, 0, 0], [0, 0, 1]], [[0, 0, 1], [1, 0, 0], [0, 1, 0]], [[0, 0, -1], [0, 1, 0], [1, 0, 0]]]) for (const [s, t] of [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]]) v.push(...n.map((x, i) => x + a[i] * s + b[i] * t), ...n); return new Float32Array(v); })();
// Små matriser, lagret kolonne for kolonne
export const gang = (a, b) => { const o = new Float32Array(16); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { let s = 0; for (let k = 0; k < 4; k++) s += a[k * 4 + j] * b[i * 4 + k]; o[i * 4 + j] = s; } return o; };
const minus = (a, b) => a.map((x, i) => x - b[i]), kryss = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], prikk = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], norm = a => { const l = Math.hypot(...a) || 1; return a.map(x => x / l); };
export function se(oye, mot, opp = [0, 1, 0]) { const z = norm(minus(oye, mot)), x = norm(kryss(opp, z)), y = kryss(z, x); return { m: new Float32Array([x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -prikk(x, oye), -prikk(y, oye), -prikk(z, oye), 1]), x, y, z }; }
export const linse = (fov, forhold, n, f) => { const t = 1 / Math.tan(fov / 2); return new Float32Array([t / forhold, 0, 0, 0, 0, t, 0, 0, 0, 0, (f + n) / (n - f), -1, 0, 0, 2 * f * n / (n - f), 0]); };
const flat = (b, h, n, f) => new Float32Array([1 / b, 0, 0, 0, 0, 1 / h, 0, 0, 0, 0, -2 / (f - n), 0, 0, 0, -(f + n) / (f - n), 1]);
export const TALL = 17; // tall per kasse: plass 3, dreining 4, halv størrelse 3, stoff 4, hvileplass 3

export function nyTegner() {
  const lerret = document.createElement('canvas'), gl = lerret.getContext('webgl2', { antialias: true, alpha: false, powerPreference: 'high-performance', preserveDrawingBuffer: true }); if (!gl) return null;
  const program = (v, f) => { const p = gl.createProgram(); for (const [t, k] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const s = gl.createShader(t); gl.shaderSource(s, k); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS) && !gl.isContextLost()) throw Error(gl.getShaderInfoLog(s)); gl.attachShader(p, s); } gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS) && !gl.isContextLost()) throw Error(gl.getProgramInfoLog(p)); const u = new Map(); return { p, u: n => { if (!u.has(n)) u.set(n, gl.getUniformLocation(p, n)); return u.get(n); } }; };
  let hoved, dybde, stov; try { hoved = program(KASSE, LYS); dybde = program(KASSE, DYBDE); stov = program(STOV, STOVF); } catch (e) { console.warn('Husene tegnes uten 3D:', e.message); return null; }
  const buf = (data, maal = gl.ARRAY_BUFFER) => { const b = gl.createBuffer(); gl.bindBuffer(maal, b); if (data) gl.bufferData(maal, data, gl.STATIC_DRAW); return b; }, kb = buf(kube), ib = buf(null), sb = buf(new Float32Array([-1, -1, 1, -1, 1, 1, -1, -1, 1, 1, -1, 1])), pb = buf(null);
  const vao = fra => { const v = gl.createVertexArray(); gl.bindVertexArray(v); gl.bindBuffer(gl.ARRAY_BUFFER, kb); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 24, 0); gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 24, 12); peker(fra); return v; };
  const peker = fra => { gl.bindBuffer(gl.ARRAY_BUFFER, ib); let o = fra * TALL * 4; for (const [i, n] of [[2, 3], [3, 4], [4, 3], [5, 4], [6, 3]]) { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, TALL * 4, o); gl.vertexAttribDivisor(i, 1); o += n * 4; } };
  const va = vao(0), vs = gl.createVertexArray(); gl.bindVertexArray(vs); gl.bindBuffer(gl.ARRAY_BUFFER, sb); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 8, 0); gl.bindBuffer(gl.ARRAY_BUFFER, pb); for (const i of [1, 2]) { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, 4, gl.FLOAT, false, 32, (i - 1) * 16); gl.vertexAttribDivisor(i, 1); } gl.bindVertexArray(null);
  const skyggekart = str => { const t = gl.createTexture(), f = gl.createFramebuffer(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, str, str); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE], [gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, t, 0); gl.drawBuffers([gl.NONE]); gl.bindFramebuffer(gl.FRAMEBUFFER, null); return { t, f, str }; };
  const ss = skyggekart(2048), sh = skyggekart(640); let plass = 0, splass = 0;
  // Lysene ser på hele scenen. HD[0] er rett ovenfra, så forfra, fra venstre og fra høyre.
  const SOL = norm([-.52, .78, .62]), HD = [[.02, 1, .12], [.1, .5, .86], [-.86, .5, .2], [.86, .5, .2]].map(norm);
  const lysmatrise = (r, b) => gang(flat(b, b * .62, 1, 60), se(r.map((x, i) => x * 30 + [0, 2.5, 0][i]), [0, 2.5, 0], Math.abs(r[1]) > .9 ? [0, 0, -1] : [0, 1, 0]).m);
  return {
    lerret, gl, get tapt() { return gl.isContextLost(); },
    /* kasser: Float32Array med TALL tall per kasse, n i alt, og de siste `klare` er de som kan bli gjennomsiktige. puff: [x, y, z, r, dekning, frø, drei, 0]. syn: [{ vp, oye, x, y, b, h, gjennom }] i piksler fra øverst til venstre. */
    tegn({ B, H, kasser, n, klare = 0, puff, np = 0, syn, luft, gulv, halvbredde = 11, styrke = 1, stovfarge = [.66, .64, .6], taake = [5, 15] }) {
      if (gl.isContextLost()) return false; if (lerret.width !== B || lerret.height !== H) { lerret.width = B; lerret.height = H; }
      gl.bindBuffer(gl.ARRAY_BUFFER, ib); if (plass < n) { plass = Math.ceil(n * 1.2); gl.bufferData(gl.ARRAY_BUFFER, plass * TALL * 4, gl.DYNAMIC_DRAW); } gl.bufferSubData(gl.ARRAY_BUFFER, 0, kasser, 0, n * TALL);
      const sm = lysmatrise(SOL, halvbredde), hm = HD.map(r => lysmatrise(r, halvbredde)); gl.enable(gl.DEPTH_TEST); gl.disable(gl.BLEND); gl.enable(gl.CULL_FACE); gl.useProgram(dybde.p); gl.bindVertexArray(va); gl.colorMask(false, false, false, false);
      gl.bindFramebuffer(gl.FRAMEBUFFER, ss.f); gl.viewport(0, 0, ss.str, ss.str); gl.clear(gl.DEPTH_BUFFER_BIT); gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(1.5, 2); gl.uniformMatrix4fv(dybde.u('u_vp'), false, sm); gl.drawArraysInstanced(gl.TRIANGLES, 0, 36, n);
      gl.bindFramebuffer(gl.FRAMEBUFFER, sh.f); gl.viewport(0, 0, sh.str, sh.str); gl.clear(gl.DEPTH_BUFFER_BIT); gl.polygonOffset(2, 2); hm.forEach((m, k) => { const s = sh.str / 2; gl.viewport((k & 1) * s, (k >> 1) * s, s, s); gl.uniformMatrix4fv(dybde.u('u_vp'), false, m); gl.drawArraysInstanced(gl.TRIANGLES, 0, 36, n); });
      gl.disable(gl.POLYGON_OFFSET_FILL); gl.colorMask(true, true, true, true); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, B, H); gl.clearColor(...luft, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.enable(gl.SCISSOR_TEST);
      if (np) { gl.bindBuffer(gl.ARRAY_BUFFER, pb); if (splass < np) { splass = np * 2; gl.bufferData(gl.ARRAY_BUFFER, splass * 32, gl.DYNAMIC_DRAW); } gl.bufferSubData(gl.ARRAY_BUFFER, 0, puff, 0, np * 8); }
      for (const s of syn) {
        gl.viewport(s.x, H - s.y - s.h, s.b, s.h); gl.scissor(s.x, H - s.y - s.h, s.b, s.h); gl.useProgram(hoved.p); const u = hoved.u; gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, ss.t); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, sh.t); gl.uniform1i(u('u_s'), 0); gl.uniform1i(u('u_h'), 1);
        gl.uniformMatrix4fv(u('u_vp'), false, s.vp); gl.uniform3fv(u('u_oye'), s.oye); gl.uniform3fv(u('u_sol'), SOL); gl.uniform3fv(u('u_luft'), luft); gl.uniform3fv(u('u_gulv'), gulv); gl.uniform1f(u('u_styrke'), styrke); gl.uniform2fv(u('u_taake'), taake); gl.uniform1f(u('u_klar'), 1); gl.uniformMatrix4fv(u('u_sm'), false, sm); hm.forEach((m, k) => { gl.uniformMatrix4fv(u(`u_hm[${k}]`), false, m); gl.uniform3fv(u(`u_hd[${k}]`), HD[k]); });
        gl.bindVertexArray(va); gl.disable(gl.BLEND); gl.depthMask(true); const fast = s.gjennom ? n - klare : n; peker(0); gl.drawArraysInstanced(gl.TRIANGLES, 0, 36, fast);
        if (s.gjennom && klare) { gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false); gl.uniform1f(u('u_klar'), 1 - s.gjennom); peker(n - klare); gl.drawArraysInstanced(gl.TRIANGLES, 0, 36, klare); peker(0); gl.depthMask(true); }
        if (np) { gl.useProgram(stov.p); gl.bindVertexArray(vs); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false); gl.disable(gl.CULL_FACE); gl.uniformMatrix4fv(stov.u('u_vp'), false, s.vp); gl.uniform3fv(stov.u('u_hoyre'), s.hoyre); gl.uniform3fv(stov.u('u_opp'), s.opp); gl.uniform3fv(stov.u('u_farge'), stovfarge); gl.drawArraysInstanced(gl.TRIANGLES, 0, 6, np); gl.depthMask(true); gl.enable(gl.CULL_FACE); }
      }
      gl.disable(gl.SCISSOR_TEST); gl.disable(gl.BLEND); gl.bindVertexArray(null); return true;
    },
    slipp() { gl.getExtension('WEBGL_lose_context')?.loseContext(); },
  };
}
