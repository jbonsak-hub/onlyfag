// Jordkloden og kartbiten eleven løfter, tegnet med WebGL2. Gir null når WebGL mangler, og da tegner plata-figur.js de samme bildene flatt i lerretet.
const BRED = 296, HOY = 198; // punkter i høydene

const FLATE = `#version 300 es
in vec2 p; void main() { gl_Position = vec4(p, 0., 1.); }`;

// Kula ses rett ovenfra. Kartbiten ligger på kula med skarpere bilde, så zoomen går uten skjøt fra hele jorda og inn.
const KLODE = `#version 300 es
precision highp float;
uniform vec2 uSenter, uMal, uRute, uBit; uniform float uR, uAlfa, uDemp, uKart, uLys, uDus, uMaks; uniform mat3 uDrei; uniform sampler2D sKlode, sKart;
out vec4 farge;
void main() {
  vec2 d = (vec2(gl_FragCoord.x, uMal.y - gl_FragCoord.y) - uSenter) / uR; d.y = -d.y;
  float r = length(d), kant = clamp((1. - r) * uR + .5, 0., 1.), z = sqrt(max(0., 1. - r * r));
  vec3 n = uDrei * vec3(d, z), f = vec3(0.);
  if (kant > 0.) {
    float l = length(n.xy); vec2 km = n.xy / max(l, 1e-7) * atan(l, n.z) * 6371.;
    vec2 t = vec2(km.x, -km.y) / (2. * uRute), g = (.5 - abs(t)) * 2. * uRute; t += .5;
    vec2 u = vec2(km.x, -km.y) / (2. * uMaks) + .5;
    f = textureGrad(sKlode, u, dFdx(u), dFdy(u)).rgb;
    f = mix(f, textureGrad(sKart, t, dFdx(t), dFdy(t)).rgb, uKart * smoothstep(0., 60., min(g.x, g.y)));
    vec2 b = abs(km) - uBit; f *= mix(1., uDemp, clamp(max(b.x, b.y) * uR / 6371. + .5, 0., 1.)) * uDus;
    float sol = dot(vec3(d, z), normalize(vec3(-.42, .5, .78)));
    f *= mix(1., .16 + 1.12 * smoothstep(-.12, .95, sol), uLys);
    f += vec3(.3, .58, 1.) * pow(1. - z, 3.2) * .75 * uLys * smoothstep(-.35, .6, sol);
  }
  float lys = exp(-max(0., r - 1.) * 17.) * .42 * uLys * (1. - kant) * (.55 + .45 * dot(normalize(d + 1e-5), vec2(-.64, .77)));
  farge = vec4(f * kant + vec3(.3, .58, 1.) * lys, max(kant, lys)) * uAlfa;
}`;

// Kartbiten: et rutenett med ekte høyder, og en tynn kant rundt. Den samme kameraregningen som i plata-data.js.
const ARK_V = `#version 300 es
precision highp float;
in vec4 g; uniform sampler2D sHoyde; uniform vec2 uBit, uMal, uMidt, uAz, uE, uMitt; uniform float uS, uP, uOv, uTykk;
out vec2 km; out float ned, side, dyp;
void main() {
  km = vec2(g.x * 2. - 1., 1. - g.y * 2.) * uBit; side = g.w; ned = g.z;
  float h = textureLod(sHoyde, (g.xy * vec2(${BRED - 1}., ${HOY - 1}.) + .5) / vec2(${BRED}., ${HOY}.), 0.).r * 12.75 - 11.; dyp = h;
  float z = (h + 4.5) * uOv - 4.5 * min(1., uOv) - ned * uTykk; vec2 a = km - uMitt;
  float x = a.x * uAz.x - a.y * uAz.y, y = a.x * uAz.y + a.y * uAz.x, opp = y * uE.y + z * uE.x, w = -y * uE.x + z * uE.y, W = 1. - w * uP;
  gl_Position = vec4((vec2(uMidt.x, uMal.y - uMidt.y) / uMal * 2. - 1.) * W + vec2(x, opp) * uS * 2. / uMal, -w / 4000. * W, W);
}`;
const ARK_F = `#version 300 es
precision highp float;
in vec2 km; in float ned, side, dyp; uniform sampler2D sKart; uniform vec2 uRute; uniform vec4 uStripe; uniform float uDus, uAlfa, uSnitt, uKant;
out vec4 farge;
void main() {
  vec3 f = texture(sKart, vec2(km.x, -km.y) / (2. * uRute) + .5).rgb * uDus;
  if (side > .5) f = mix(f * .8 + vec3(.1, .15, .2) * uKant, vec3(.045, .06, .085), smoothstep(0., .55, ned));
  float b = abs(dot(km - uStripe.xy, uStripe.zw)); f += uSnitt * smoothstep(5., 1., abs(b - 96.)) * vec3(.3, .38, .44);
  float a = uAlfa * (1. - uSnitt * smoothstep(97., 101., b));
  if (a < .004) discard; farge = vec4(f, 1.) * a;
}`;

export function lagGL(bilder) {
  const lerret = document.createElement('canvas'); lerret.setAttribute('aria-hidden', 'true');
  const gl = lerret.getContext('webgl2', { alpha: true, antialias: true, premultipliedAlpha: true, powerPreference: 'high-performance' }); if (!gl) return null;
  const program = (v, f) => {
    const p = gl.createProgram(); for (const [slag, kilde] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const s = gl.createShader(slag); gl.shaderSource(s, kilde); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error(gl.getShaderInfoLog(s)); gl.attachShader(p, s); }
    gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS) && !gl.isContextLost()) throw new Error(gl.getProgramInfoLog(p));
    const u = {}; for (let i = 0, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS) ?? 0; i < n; i++) { const { name } = gl.getActiveUniform(p, i); u[name] = gl.getUniformLocation(p, name); } return { p, u };
  };
  let klode, ark; try { klode = program(FLATE, KLODE); ark = program(ARK_V, ARK_F); } catch { return null; }
  const buffer = (p, navn, data, n) => { const vao = gl.createVertexArray(); gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW); const i = gl.getAttribLocation(p.p, navn); gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, 0, 0); return vao; };
  const firkant = buffer(klode, 'p', new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), 2);

  // Rutenettet: oversiden, og så en kant langs de fire sidene.
  const P = [], I = []; for (let y = 0; y < HOY; y++) for (let x = 0; x < BRED; x++) P.push(x / (BRED - 1), y / (HOY - 1), 0, 0);
  for (let y = 0; y < HOY - 1; y++) for (let x = 0; x < BRED - 1; x++) { const a = y * BRED + x; I.push(a, a + BRED, a + 1, a + 1, a + BRED, a + BRED + 1); }
  const rand = []; for (let x = 0; x < BRED; x++) rand.push([x / (BRED - 1), 0]); for (let y = 1; y < HOY; y++) rand.push([1, y / (HOY - 1)]); for (let x = BRED - 2; x >= 0; x--) rand.push([x / (BRED - 1), 1]); for (let y = HOY - 2; y >= 0; y--) rand.push([0, y / (HOY - 1)]);
  const n0 = P.length / 4; rand.forEach(([x, y], i) => { P.push(x, y, 0, 1, x, y, 1, 1); if (i) { const a = n0 + 2 * i - 2; I.push(a, a + 1, a + 2, a + 2, a + 1, a + 3); } });
  const nett = buffer(ark, 'g', new Float32Array(P), 4); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint32Array(I), gl.STATIC_DRAW);

  const aniso = gl.getExtension('EXT_texture_filter_anisotropic'), flater = [bilder.klode, bilder.kart, bilder.hoyde].map((b, i) => {
    const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, b);
    for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    if (i < 2) { gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); if (aniso) gl.texParameterf(gl.TEXTURE_2D, aniso.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(8, gl.getParameter(aniso.MAX_TEXTURE_MAX_ANISOTROPY_EXT))); } else gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); return t;
  });
  const sett = (u, verdier) => { for (const [n, v] of Object.entries(verdier)) if (u[n] !== undefined) { if (n[0] === 's') gl.uniform1i(u[n], v); else if (!v.length) gl.uniform1f(u[n], v); else if (v.length === 9) gl.uniformMatrix3fv(u[n], false, v); else gl[`uniform${v.length}fv`](u[n], v); } };
  let sist = '';
  return {
    lerret,
    // klode og ark: verdiene til hver av dem, eller null. Uendret bilde tegnes ikke på nytt.
    tegn(B, H, dpr, k, a) {
      if (gl.isContextLost()) return false; const b = Math.round(B * dpr), h = Math.round(H * dpr), nokkel = JSON.stringify([b, h, k, a]); if (nokkel === sist) return true; sist = nokkel;
      if (lerret.width !== b || lerret.height !== h) { lerret.width = b; lerret.height = h; }
      gl.viewport(0, 0, b, h); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      if (k) { gl.disable(gl.DEPTH_TEST); gl.useProgram(klode.p); gl.bindVertexArray(firkant); sett(klode.u, { ...k, uMal: [b, h], sKlode: 0, sKart: 1 }); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); }
      if (a) { gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.useProgram(ark.p); gl.bindVertexArray(nett); sett(ark.u, { ...a, uMal: [b, h], sKart: 1, sHoyde: 2 }); gl.drawElements(gl.TRIANGLES, I.length, gl.UNSIGNED_INT, 0); }
      return true;
    },
    igjen() { sist = ''; },
    rydd() { for (const t of flater) gl.deleteTexture(t); gl.getExtension('WEBGL_lose_context')?.loseContext(); },
  };
}
