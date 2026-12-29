'use strict';
/* Small WebGL 2 layer: programs, textures, matrices. No external dependencies. */
(() => {
  const M = {
    identity: () => [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1],
    // Column-major, like WebGL expects.
    times(a, b) { const o = new Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3]; return o; },
    move: (x, y, z) => [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, x, y, z, 1],
    turnX(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, 0, c, s, 0, 0, -s, c, 0, 0, 0, 0, 1]; },
    turnY(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, -s, 0, 0, 1, 0, 0, s, 0, c, 0, 0, 0, 0, 1]; },
    lens(fov, aspect, near, far) { const f = 1 / Math.tan(fov / 2), n = 1 / (near - far); return [f / aspect, 0, 0, 0, 0, f, 0, 0, 0, 0, (far + near) * n, -1, 0, 0, 2 * far * near * n, 0]; },
    apply(m, [x, y, z]) { const w = m[3] * x + m[7] * y + m[11] * z + m[15]; return [(m[0] * x + m[4] * y + m[8] * z + m[12]) / w, (m[1] * x + m[5] * y + m[9] * z + m[13]) / w, (m[2] * x + m[6] * y + m[10] * z + m[14]) / w, w]; }
  };
  class GL {
    constructor(canvas) {
      const gl = this.gl = canvas.getContext('webgl2', { antialias: true, alpha: false, powerPreference: 'high-performance' });
      if (!gl) throw new Error('webgl2'); this.units = new Map(); this.none = gl.createVertexArray();
      gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
      this.aniso = gl.getExtension('EXT_texture_filter_anisotropic');
    }
    program(name, vertex, fragment) {
      const gl = this.gl, p = gl.createProgram();
      for (const [type, body] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]]) { const s = gl.createShader(type); gl.shaderSource(s, '#version 300 es\nprecision highp float;precision highp int;precision highp sampler2D;precision highp sampler2DArray;\n' + body); gl.compileShader(s); gl.attachShader(p, s); p[type] = s; }
      gl.linkProgram(p);
      if (!gl.getProgramParameter(p, gl.LINK_STATUS) && !gl.isContextLost()) throw new Error(name + ': ' + (gl.getShaderInfoLog(p[gl.VERTEX_SHADER]) || gl.getShaderInfoLog(p[gl.FRAGMENT_SHADER]) || gl.getProgramInfoLog(p)));
      const uniforms = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); let unit = 0;
      for (let i = 0; i < n; i++) { const u = gl.getActiveUniform(p, i), id = u.name.replace('[0]', ''), at = gl.getUniformLocation(p, u.name), sampler = u.type === gl.SAMPLER_2D || u.type === gl.SAMPLER_2D_ARRAY; uniforms[id] = { at, type: u.type, array: u.size > 1, unit: sampler ? unit++ : -1 }; }
      gl.useProgram(p); for (const u of Object.values(uniforms)) if (u.unit >= 0) gl.uniform1i(u.at, u.unit);
      return { id: p, uniforms };
    }
    use(program, ...values) {
      const gl = this.gl; gl.useProgram(program.id);
      for (const set of values) for (const k in set) {
        const u = program.uniforms[k], v = set[k]; if (!u || v === undefined) continue;
        if (u.unit >= 0) { gl.activeTexture(gl.TEXTURE0 + u.unit); gl.bindTexture(u.type === gl.SAMPLER_2D ? gl.TEXTURE_2D : gl.TEXTURE_2D_ARRAY, v); }
        else if (u.type === gl.FLOAT) u.array ? gl.uniform1fv(u.at, v) : gl.uniform1f(u.at, v);
        else if (u.type === gl.FLOAT_VEC2) gl.uniform2fv(u.at, v.flat ? v.flat() : v); else if (u.type === gl.FLOAT_VEC3) gl.uniform3fv(u.at, v.flat ? v.flat() : v); else if (u.type === gl.FLOAT_VEC4) gl.uniform4fv(u.at, v.flat ? v.flat() : v);
        else if (u.type === gl.FLOAT_MAT4) gl.uniformMatrix4fv(u.at, false, v); else gl.uniform1i(u.at, v);
      }
    }
    mesh(attributes, index, instances) {
      const gl = this.gl, vao = gl.createVertexArray(); gl.bindVertexArray(vao); let slot = 0; const buffers = [];
      const add = (list, divisor) => { for (const [data, size] of list) { const b = gl.createBuffer(); buffers.push(b); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW); gl.enableVertexAttribArray(slot); gl.vertexAttribPointer(slot, size, gl.FLOAT, false, 0, 0); gl.vertexAttribDivisor(slot, divisor); slot++; } };
      add(attributes, 0); if (instances) add(instances, 1);
      const b = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, b); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, index, gl.STATIC_DRAW); gl.bindVertexArray(null);
      const type = index instanceof Uint32Array ? gl.UNSIGNED_INT : gl.UNSIGNED_SHORT;
      return { vao, buffers, count: index.length, draw: n => { gl.bindVertexArray(vao); n === undefined ? gl.drawElements(gl.TRIANGLES, index.length, type, 0) : n && gl.drawElementsInstanced(gl.TRIANGLES, index.length, type, 0, n); gl.bindVertexArray(null); } };
    }
    // Vertices made entirely in the shader from gl_VertexID and gl_InstanceID.
    strip(count, instances) { const gl = this.gl; gl.bindVertexArray(this.none); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, count, instances); }
    texture(source, { gray = false, mip = true, nearest = false, wrap = true, layers = 0 } = {}) {
      const gl = this.gl, t = gl.createTexture(), target = layers ? gl.TEXTURE_2D_ARRAY : gl.TEXTURE_2D; gl.activeTexture(gl.TEXTURE0 + 15); gl.bindTexture(target, t);
      const [inner, format] = gray ? [gl.R8, gl.RED] : [gl.RGB8, gl.RGB]; gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
      if (layers) gl.texImage3D(target, 0, inner, source.width, source.height, layers, 0, format, gl.UNSIGNED_BYTE, source.data);
      else if (source.data) gl.texImage2D(target, 0, inner, source.width, source.height, 0, format, gl.UNSIGNED_BYTE, source.data); else gl.texImage2D(target, 0, inner, format, gl.UNSIGNED_BYTE, source);
      gl.texParameteri(target, gl.TEXTURE_WRAP_S, wrap ? gl.REPEAT : gl.CLAMP_TO_EDGE); gl.texParameteri(target, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(target, gl.TEXTURE_MAG_FILTER, nearest ? gl.NEAREST : gl.LINEAR); gl.texParameteri(target, gl.TEXTURE_MIN_FILTER, nearest ? gl.NEAREST : mip ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR);
      if (mip && !nearest) { gl.generateMipmap(target); if (this.aniso) gl.texParameterf(target, this.aniso.TEXTURE_MAX_ANISOTROPY_EXT, 4); }
      return t;
    }
    floats(width, height) { const gl = this.gl, t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + 15); gl.bindTexture(gl.TEXTURE_2D, t); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA32F, width, height); for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, gl.NEAREST); return t; }
    row(texture, y, width, data, rows = 1) { const gl = this.gl; gl.activeTexture(gl.TEXTURE0 + 15); gl.bindTexture(gl.TEXTURE_2D, texture); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, y, width, rows, gl.RGBA, gl.FLOAT, data); }
  }
  Object.assign(LS, { GL, M });
})();
