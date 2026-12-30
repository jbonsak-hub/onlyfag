// WebGL2-laget: programmer, teksturer, flisvis utregning, fargelegging og sammensetting.
import {QUAD_VS, TILE_VS, iterateFS, COLOR_FS, LAYER_FS, COPY_FS, PROBE_FS} from './shaders.js?v=1';
import {FORMULAS, TEX_W} from './math.js?v=1';

export const TILE = 32, LUT_SIZE = 2048;
const PROBE = [48, 32];

export class Gpu {
  constructor(canvas) {
    const gl = canvas.getContext('webgl2', {alpha: false, antialias: false, depth: false, stencil: false, desynchronized: false, powerPreference: 'high-performance'});
    if (!gl) throw Error('WebGL2 mangler');
    this.gl = gl; this.canvas = canvas;
    this.parallel = gl.getExtension('KHR_parallel_shader_compile');
    this.maxSize = gl.getParameter(gl.MAX_TEXTURE_SIZE);
    const info = gl.getExtension('WEBGL_debug_renderer_info');
    this.software = /swiftshader|llvmpipe|software|basic render/i.test(info ? gl.getParameter(info.UNMASKED_RENDERER_WEBGL) : '');
    this.programs = new Map(); this.pool = []; this.bytes = 0; this.uniforms = new WeakMap();
    this.fbo = gl.createFramebuffer(); this.vao = gl.createVertexArray();
    gl.disable(gl.DITHER); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
    this.lut = gl.createTexture();
    this.color = this.program('color', QUAD_VS, COLOR_FS);
    this.layer = this.program('layer', QUAD_VS, LAYER_FS);
    this.copy = this.program('copy', QUAD_VS, COPY_FS);
    this.probeProgram = this.program('probe', QUAD_VS, PROBE_FS);
    this.probeTex = this.texture(PROBE[0], PROBE[1], 'data');
  }

  // Programmer lages i bakgrunnen der nettleseren støtter det.
  program(key, vs, fs) {
    let p = this.programs.get(key);
    if (p) return p;
    const gl = this.gl, id = gl.createProgram(), shaders = [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]].map(([type, source]) => {
      const s = gl.createShader(type); gl.shaderSource(s, source); gl.compileShader(s); gl.attachShader(id, s); return s;
    });
    gl.linkProgram(id);
    p = {id, key, shaders, ready: false, at: {}};
    this.programs.set(key, p);
    return p;
  }
  iterator(formula, mode, bla) {
    return this.program(`i${formula}${mode}${bla}`, TILE_VS, iterateFS(FORMULAS.indexOf(formula), mode, bla));
  }
  isReady(p) { return p.ready || !this.parallel || this.gl.getProgramParameter(p.id, this.parallel.COMPLETION_STATUS_KHR); }
  use(p) {
    const gl = this.gl;
    if (!p.ready) {
      if (!gl.getProgramParameter(p.id, gl.LINK_STATUS)) {
        if (gl.isContextLost()) throw Error('Konteksten gikk tapt');
        throw Error(`Shader ${p.key}: ${gl.getProgramInfoLog(p.id)} ${p.shaders.map(s => gl.getShaderInfoLog(s)).join(' ')}`);
      }
      p.shaders.forEach(s => gl.deleteShader(s)); p.shaders = [];
      const n = gl.getProgramParameter(p.id, gl.ACTIVE_UNIFORMS);
      for (let i = 0; i < n; i++) { const u = gl.getActiveUniform(p.id, i); p.at[u.name] = gl.getUniformLocation(p.id, u.name); }
      p.ready = true;
    }
    gl.useProgram(p.id);
    return p.at;
  }

  // ------------------------------------------------------------ teksturer
  texture(w, h, kind) {
    const at = this.pool.findIndex(t => t.w === w && t.h === h && t.kind === kind);
    if (at >= 0) return this.pool.splice(at, 1)[0];
    const gl = this.gl, id = gl.createTexture(), levels = kind === 'color' ? Math.floor(Math.log2(Math.max(w, h))) + 1 : 1;
    gl.bindTexture(gl.TEXTURE_2D, id);
    gl.texStorage2D(gl.TEXTURE_2D, levels, kind === 'color' ? gl.RGBA8 : gl.RG32UI, w, h);
    const filter = kind === 'color' ? gl.LINEAR : gl.NEAREST;
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filter);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, kind === 'color' ? gl.LINEAR_MIPMAP_LINEAR : filter);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    const bytes = w * h * (kind === 'color' ? 5.4 : 8);
    this.bytes += bytes;
    return {id, w, h, kind, bytes};
  }
  release(t) {
    if (!t) return;
    this.pool.push(t);
    while (this.pool.length > 6) this.drop(this.pool.shift());
  }
  drop(t) { this.gl.deleteTexture(t.id); this.bytes -= t.bytes; }
  trim() { while (this.pool.length) this.drop(this.pool.shift()); }
  target(tex) {
    const gl = this.gl; tex ||= this.screen;
    gl.bindFramebuffer(gl.FRAMEBUFFER, tex ? this.fbo : null);
    if (tex) gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex.id, 0);
    gl.viewport(0, 0, tex ? tex.w : this.canvas.width, tex ? tex.h : this.canvas.height);
  }
  bind(unit, tex, at) { const gl = this.gl; gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, tex); gl.uniform1i(at, unit); }

  setPalette(bytes) {
    const gl = this.gl;
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, this.lut);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.SRGB8_ALPHA8, LUT_SIZE, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, bytes);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT);
  }

  // Referansebane og BLA-tabell fra arbeideren.
  upload(data) {
    const gl = this.gl, make = (pixels, rows) => {
      const id = gl.createTexture();
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, id);
      gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA32F, TEX_W, rows);
      gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, TEX_W, rows, gl.RGBA, gl.FLOAT, pixels);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
      return id;
    };
    return {orbit: make(data.orbit, data.rows), bla: data.table ? make(data.table, data.tableRows) : null, M: data.M, levels: data.levels};
  }
  freeReference(ref) { this.gl.deleteTexture(ref.orbit); if (ref.bla) this.gl.deleteTexture(ref.bla); }

  // ------------------------------------------------------------ utregning
  // Rekkefølgen på flisene: innenfra og ut fra fokus.
  tiles(w, h, fx, fy) {
    const gl = this.gl, nx = Math.ceil(w / TILE), ny = Math.ceil(h / TILE), list = [];
    const cx = fx * nx - .5, cy = fy * ny - .5;
    for (let y = 0; y < ny; y++) for (let x = 0; x < nx; x++) list.push([x, y, (x - cx) ** 2 + (y - cy) ** 2]);
    list.sort((a, b) => a[2] - b[2]);
    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(list.flatMap(t => [t[0], t[1]])), gl.STATIC_DRAW);
    return {buffer, count: list.length};
  }
  freeTiles(t) { this.gl.deleteBuffer(t.buffer); }
  clearData(tex) { const gl = this.gl; this.target(tex); gl.disable(gl.SCISSOR_TEST); gl.clearBufferuiv(gl.COLOR, 0, new Uint32Array(4)); }

  // Regner ut flis [from, from + count) i en bildebuffer.
  iterate(job, tex, from, count) {
    const gl = this.gl, at = this.use(job.program);
    this.target(tex);
    gl.disable(gl.BLEND);
    gl.bindVertexArray(this.vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, job.tiles.buffer);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 8, from * 8);
    gl.vertexAttribDivisor(0, 1);
    gl.uniform3f(at.uGrid, tex.w, tex.h, TILE);
    gl.uniform2f(at.uHalf, job.half[0], job.half[1]);
    gl.uniform2f(at.uOff, job.off[0], job.off[1]);
    gl.uniform2f(at.uJit, job.jitter[0], job.jitter[1]);
    gl.uniform1f(at.uFlip, job.flip); gl.uniform1i(at.uMax, job.maxIter);
    gl.uniform1f(at.uStep, job.step);
    if (at.uC) gl.uniform2f(at.uC, job.c[0], job.c[1]);
    if (at.uK) gl.uniform2f(at.uK, job.julia[0], job.julia[1]);
    if (at.uOrbit) {
      this.bind(0, job.ref.orbit, at.uOrbit);
      if (at.uBla) this.bind(1, job.ref.bla, at.uBla);
      gl.uniform1i(at.uCritical, job.critical);
      gl.uniform1i(at.uM ?? null, job.ref.M); gl.uniform1i(at.uLevels ?? null, job.ref.levels);
      gl.uniform1i(at.uStepE ?? null, job.stepE);
    }
    gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, count);
    gl.disableVertexAttribArray(0);
  }
  fence() { const gl = this.gl, s = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0); gl.flush(); return s; }
  done(sync) {
    const gl = this.gl;
    if (gl.getSyncParameter(sync, gl.SYNC_STATUS) !== gl.SIGNALED && !gl.isContextLost()) return false;
    gl.deleteSync(sync); return true;
  }

  quad(at, x0 = 0, y0 = 0, x1 = 1, y1 = 1) { const gl = this.gl; gl.uniform4f(at.uRect, x0, y0, x1, y1); gl.bindVertexArray(null); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); }

  // ------------------------------------------------------------ farger
  colorize(samples, tex, tone, mipmaps = true) {
    const gl = this.gl, at = this.use(this.color);
    this.target(tex); gl.disable(gl.BLEND);
    for (let i = 0; i < 8; i++) this.bind(i, (samples[i] || samples[0]).id, at['uD' + i]);
    this.bind(8, this.lut, at.uLut);
    gl.uniform1i(at.uN, Math.min(8, samples.length));
    gl.uniform3f(at.uNorm, tone.floor, 1 / tone.width, tone.gain);
    gl.uniform4f(at.uTone, tone.density, tone.phase, tone.relief, tone.edge);
    gl.uniform3fv(at.uInside, tone.inside); gl.uniform3fv(at.uEdge, tone.edgeColor);
    gl.uniform2f(at.uLight, Math.cos(tone.light), Math.sin(tone.light));
    gl.uniform1f(at.uLutSize, LUT_SIZE);
    this.quad(at);
    if (mipmaps && tex) { gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tex.id); gl.generateMipmap(gl.TEXTURE_2D); }
  }

  // ------------------------------------------------------------ sammensetting
  begin(background) { const gl = this.gl; this.target(null); gl.clearColor(...background, 1); gl.clear(gl.COLOR_BUFFER_BIT); }
  // rect: [x0, y0, x1, y1] i andeler av skjermen, y oppover.
  drawLayer(tex, rect, feather = 0, alpha = 1) {
    const gl = this.gl, at = this.use(this.layer);
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    this.bind(0, tex.id, at.uTex);
    gl.uniform1f(at.uFeather, feather); gl.uniform1f(at.uAlpha, alpha); gl.uniform2f(at.uAspect, tex.w / tex.h, 1);
    this.quad(at, ...rect);
    gl.disable(gl.BLEND);
  }
  // Tegner skjermbildet over i en tekstur i stedet for på lerretet.
  snapshot(draw) {
    const gl = this.gl, tex = this.texture(this.canvas.width, this.canvas.height, 'color');
    this.screen = tex; draw(); this.screen = null;
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tex.id); gl.generateMipmap(gl.TEXTURE_2D);
    return tex;
  }
  drawExact(tex) { const at = this.use(this.copy); this.bind(0, tex.id, at.uTex); this.quad(at); }

  // ------------------------------------------------------------ måling av bildet
  probe(tex) {
    const gl = this.gl, at = this.use(this.probeProgram);
    this.target(this.probeTex); gl.disable(gl.BLEND);
    this.bind(0, tex.id, at.uD0); gl.uniform2f(at.uCells, PROBE[0], PROBE[1]);
    this.quad(at);
    const buffer = gl.createBuffer(), n = PROBE[0] * PROBE[1];
    gl.bindBuffer(gl.PIXEL_PACK_BUFFER, buffer);
    gl.bufferData(gl.PIXEL_PACK_BUFFER, n * 16, gl.STREAM_READ);
    gl.readPixels(0, 0, PROBE[0], PROBE[1], gl.RGBA_INTEGER, gl.UNSIGNED_INT, 0);
    gl.bindBuffer(gl.PIXEL_PACK_BUFFER, null);
    const sync = this.fence();
    return () => {                    // gir null til resultatet er klart
      if (!this.done(sync)) return null;
      const raw = new Uint32Array(n * 4);
      gl.bindBuffer(gl.PIXEL_PACK_BUFFER, buffer);
      gl.getBufferSubData(gl.PIXEL_PACK_BUFFER, 0, raw);
      gl.bindBuffer(gl.PIXEL_PACK_BUFFER, null); gl.deleteBuffer(buffer);
      const f = new Float32Array(raw.buffer), out = new Float32Array(n);
      for (let i = 0; i < n; i++) out[i] = f[4 * i];
      return out;
    };
  }
  readPixels(tex) {
    const gl = this.gl, out = new Uint8ClampedArray(tex.w * tex.h * 4);
    this.target(tex); gl.readPixels(0, 0, tex.w, tex.h, gl.RGBA, gl.UNSIGNED_BYTE, out);
    return out;
  }
  readData(tex) {
    const gl = this.gl, out = new Uint32Array(tex.w * tex.h * 4);
    this.target(tex); gl.readPixels(0, 0, tex.w, tex.h, gl.RGBA_INTEGER, gl.UNSIGNED_INT, out);
    return out;
  }
}
