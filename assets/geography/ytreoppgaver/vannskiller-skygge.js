// Skarpt relieff når kartet er zoomet inn: høydefliser (Terrain Tiles) hentes for utsnittet, og skyggene regnes ut på skjermkortet.
// Uten nett eller WebGL returnerer tegn() null, og kartet beholder det ferdige bildet.
import { geo } from './vannskiller-data.js?v=1';

const SAL = 40075.017, NX = 24, NY = 14, flis = (z, x, y) => `https://elevation-tiles-prod.s3.amazonaws.com/terrarium/${z}/${x}/${y}.png`;
const VERT = `#version 300 es
in vec2 p; in vec2 t; out vec2 q; void main() { q = t; gl_Position = vec4(p, 0., 1.); }`;
const FRAG = `#version 300 es
precision highp float; precision highp sampler2D; uniform sampler2D h; uniform vec2 stor; uniform float rute; in vec2 q; out vec4 ut;
float les(ivec2 i) { vec4 c = texelFetch(h, clamp(i, ivec2(0), ivec2(stor) - 1), 0); return c.a < .5 ? -9999. : c.r * 65280. + c.g * 255. + c.b * .99609375 - 32768.; }
float hoy(vec2 s) { s -= .5; ivec2 i = ivec2(floor(s)); vec2 f = fract(s); f = f * f * (3. - 2. * f) * .5 + f * .5; return mix(mix(les(i), les(i + ivec2(1, 0)), f.x), mix(les(i + ivec2(0, 1)), les(i + ivec2(1, 1)), f.x), f.y); }
vec2 fall(float d) { return vec2(hoy(q + vec2(d, 0.)) - hoy(q - vec2(d, 0.)), hoy(q + vec2(0., d)) - hoy(q - vec2(0., d))) / (2. * d * rute); }
void main() {
  float z = hoy(q); if (z < -400.) { ut = vec4(0.); return; } vec2 a = fall(.8), b = fall(3.); vec2 g = a * .62 + b * .38; float s = length(g) + 1e-5; g *= 2.6 * pow(s, -.42);
  float l = dot(g, vec2(.68, .73)); float v = .5 + .5 * tanh(l * 1.25) * (l > 0. ? .74 : .9); float m = smoothstep(-30., 2., z); ut = vec4(vec3(v) * m, m);
}`;

export class Skygge {
  constructor(nytt) {
    this.nytt = nytt; const c = this.c = document.createElement('canvas'), gl = this.gl = c.getContext('webgl2', { premultipliedAlpha: true, antialias: false, preserveDrawingBuffer: true }); if (!gl) return;
    const P = gl.createProgram(); for (const [t, k] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]]) { const s = gl.createShader(t); gl.shaderSource(s, k); gl.compileShader(s); gl.attachShader(P, s); } gl.linkProgram(P); if (!gl.getProgramParameter(P, gl.LINK_STATUS)) { this.gl = null; return; }
    gl.useProgram(P); this.U = Object.fromEntries(['stor', 'rute'].map(n => [n, gl.getUniformLocation(P, n)])); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); this.M = new Float32Array((NX + 1) * (NY + 1) * 4); gl.bufferData(gl.ARRAY_BUFFER, this.M.byteLength, gl.DYNAMIC_DRAW); ['p', 't'].forEach((n, i) => { const a = gl.getAttribLocation(P, n); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 16, i * 8); });
    const I = []; for (let y = 0; y < NY; y++) for (let x = 0; x < NX; x++) { const a = y * (NX + 1) + x, b = a + NX + 1; I.push(a, a + 1, b, a + 1, b + 1, b); } this.ant = I.length; gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(I), gl.STATIC_DRAW); gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE);
  }
  // Fliser for utsnittet. Et nytt sett tas i bruk når alle flisene er hentet, og det gamle brukes så lenge.
  hent(z, x0, y0, nx, ny) {
    const { gl } = this, n = 2 ** z, t = gl.createTexture(), A = { z, x0, y0, nx, ny, t, stoppet: false }; gl.bindTexture(gl.TEXTURE_2D, t); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA8, nx * 256, ny * 256); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
    this.venter && (this.venter.stoppet = true); this.venter = A; const L = []; for (let y = 0; y < ny; y++) for (let x = 0; x < nx; x++) L.push([x, y]);
    Promise.all(L.map(async ([x, y]) => { const r = await fetch(flis(z, ((x0 + x) % n + n) % n, y0 + y)); if (!r.ok) throw 0; const b = await createImageBitmap(await r.blob(), { colorSpaceConversion: 'none', premultiplyAlpha: 'none' }); if (A.stoppet) return; gl.bindTexture(gl.TEXTURE_2D, t); gl.texSubImage2D(gl.TEXTURE_2D, 0, x * 256, y * 256, gl.RGBA, gl.UNSIGNED_BYTE, b); b.close(); })).then(() => { if (A.stoppet) { gl.deleteTexture(t); return; } if (this.A) gl.deleteTexture(this.A.t); this.fra = this.A ? 0 : performance.now(); this.A = A; this.venter = null; this.nytt(); }, () => { this.nede = (this.nede ?? 0) + 1; this.venter = null; gl.deleteTexture(t); });
  }
  // Skyggene for utsnittet K på et lerret, og hvor synlige de skal være (0–1).
  tegn(K, B, H, b, h, henter = true) {
    const { gl, M } = this; if (!gl || this.nede > 2) return null; const z = Math.min(10, Math.max(7, Math.round(Math.log2(SAL / 256 * .66 * K.k) - .3))), pkt = []; let x0 = 1, x1 = 0, y0 = 1, y1 = 0;
    for (let j = 0; j <= NY; j++) for (let i = 0; i <= NX; i++) { const [lo, la] = geo(K.x + (i / NX - .5) * B / K.k, K.y - (j / NY - .5) * H / K.k), s = Math.sin(la * Math.PI / 180), mx = lo / 360 + .5, my = .5 - Math.log((1 + s) / (1 - s)) / (4 * Math.PI); pkt.push([mx, my]); x0 = Math.min(x0, mx); x1 = Math.max(x1, mx); y0 = Math.min(y0, my); y1 = Math.max(y1, my); }
    const n = 2 ** z, R = [Math.floor(x0 * n), Math.floor(y0 * n), Math.floor(x1 * n), Math.floor(y1 * n)], dekker = A => A && A.z === z && A.x0 <= R[0] && A.y0 <= R[1] && A.x0 + A.nx > R[2] && A.y0 + A.ny > R[3]; if (henter && !dekker(this.A) && !dekker(this.venter) && (R[2] - R[0] + 1) * (R[3] - R[1] + 1) <= 40) this.hent(z, R[0], R[1], R[2] - R[0] + 1, R[3] - R[1] + 1);
    const A = this.A; if (!A || Math.abs(A.z - z) > 2) return null; if (this.c.width !== b || this.c.height !== h) { this.c.width = b; this.c.height = h; } const m = 2 ** A.z; pkt.forEach(([mx, my], i) => { M[i * 4] = (i % (NX + 1)) / NX * 2 - 1; M[i * 4 + 1] = 1 - Math.floor(i / (NX + 1)) / NY * 2; M[i * 4 + 2] = (mx * m - A.x0) * 256; M[i * 4 + 3] = (my * m - A.y0) * 256; });
    gl.viewport(0, 0, b, h); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.bindTexture(gl.TEXTURE_2D, A.t); gl.bufferSubData(gl.ARRAY_BUFFER, 0, M); gl.uniform2f(this.U.stor, A.nx * 256, A.ny * 256); gl.uniform1f(this.U.rute, SAL * 1000 * Math.cos(geo(K.x, K.y)[1] * Math.PI / 180) / 256 / m); gl.drawElements(gl.TRIANGLES, this.ant, gl.UNSIGNED_SHORT, 0); return { c: this.c, a: Math.min(1, (performance.now() - this.fra) / 500) };
  }
  slipp() { this.gl?.getExtension('WEBGL_lose_context')?.loseContext(); this.gl = null; }
}
