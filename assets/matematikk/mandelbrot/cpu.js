// Reserve for nettlesere uten WebGL2: samme grensesnitt som Gpu, men flisene
// regnes i arbeidere med f64 og fargelegges i JavaScript.
import {precisionFor} from './math.js?v=1';
import {TILE} from './gpu.js?v=1';

export class Cpu {
  constructor(canvas) {
    this.canvas = canvas; this.ctx = canvas.getContext('2d', {alpha: false});
    if (!this.ctx) throw Error('Nettleseren kan ikke tegne fraktalen');
    this.cpu = true; this.software = true; this.maxSize = 4096; this.serial = 0; this.jobs = new Map();
    this.workers = Array.from({length: Math.max(1, Math.min(8, (navigator.hardwareConcurrency || 4) - 1))}, () => {
      const w = new Worker(new URL('./worker.js?v=1', import.meta.url), {type: 'module'});
      w.onmessage = e => this.receive(e.data); w.load = 0; return w;
    });
    this.waiting = [];
  }
  program() { return {}; } iterator() { return {}; } isReady() { return true; }
  texture(w, h, kind) {
    if (kind === 'data') return {w, h, kind, nu: new Float32Array(w * h), slope: new Float32Array(w * h), angle: new Float32Array(w * h)};
    const c = document.createElement('canvas'); c.width = w; c.height = h; return {w, h, kind, canvas: c};
  }
  release() {} drop() {} trim() {} freeReference() {} freeTiles() {} upload() { return {}; }
  setPalette(bytes) { this.lut = Float32Array.from(bytes, v => { v /= 255; return v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }); }
  clearData(t) { t.nu.fill(0); }
  tiles(w, h, fx, fy) {
    const nx = Math.ceil(w / TILE), ny = Math.ceil(h / TILE), list = [];
    for (let y = 0; y < ny; y++) for (let x = 0; x < nx; x++) list.push([x, y, (x - fx * nx + .5) ** 2 + (y - fy * ny + .5) ** 2]);
    return {list: list.sort((a, b) => a[2] - b[2]), count: list.length};
  }
  iterate(job, tex, from, count) {
    const g = job.world, step = job.step;
    for (const [tx, ty] of job.tiles.list.slice(from, from + count)) {
      const x = tx * TILE, y = ty * TILE, w = Math.min(TILE, tex.w - x), h = Math.min(TILE, tex.h - y), id = ++this.serial;
      this.jobs.set(id, tex); this.last = id;
      this.waiting.push({type: 'tile', id, x, y, w, h, formula: g.formula, re: g.re, im: g.im, juliaRe: g.juliaRe, juliaIm: g.juliaIm, step, flip: job.flip, maxIter: job.maxIter,
        p: precisionFor(step), cmax: step * Math.hypot(tex.w, tex.h) * .6, offX: job.jitter[0] - job.half[0], offY: job.jitter[1] - job.half[1]});
    }
    this.feed();
  }
  feed() { for (const w of this.workers) while (w.load < 2 && this.waiting.length) { const m = this.waiting.shift(); m.worker = 0; w.load++; w.postMessage(m); (w.ids ??= new Set()).add(m.id); } }
  receive(m) {
    const w = this.workers.find(w => w.ids?.has(m.id)); if (w) { w.ids.delete(m.id); w.load--; }
    const t = this.jobs.get(m.id); this.jobs.delete(m.id);
    if (t && m.nu) for (let y = 0; y < m.h; y++) for (const k of ['nu', 'slope', 'angle']) t[k].set(m[k].subarray(y * m.w, (y + 1) * m.w), (m.y + y) * t.w + m.x);
    this.feed();
  }
  fence() { return {last: this.last}; }
  done(f) { for (const id of this.jobs.keys()) if (id <= f.last) return false; return true; }

  // Samme regnestykke som SHADE i shaders.js.
  colorize(samples, tex, tone) {
    const {w, h} = tex, ctx = tex.canvas.getContext('2d'), image = ctx.createImageData(w, h), out = image.data, L = this.lut, size = L.length / 4;
    const lx = Math.cos(tone.light), ly = Math.sin(tone.light), n = samples.length, density = tone.gain * tone.density, inv = 1 / tone.width;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const i = y * w + x, k = 4 * ((h - 1 - y) * w + x);
      if (!samples[0].nu[i]) continue;
      let r = 0, g = 0, b = 0;
      for (const s of samples) {
        const nu = s.nu[i];
        if (nu < 0) { r += tone.inside[0]; g += tone.inside[1]; b += tone.inside[2]; continue; }
        const q0 = (nu - tone.floor) * inv, q = 1 + Math.abs(q0), t = Math.sign(q0) * Math.log2(q) * density + tone.phase, slope = 2 ** s.slope[i];
        const j = 4 * (Math.floor((t - Math.floor(t)) * size) % size), de = 1.4427 / Math.max(slope, 1e-12), a = s.angle[i], l = Math.cos(a) * lx + Math.sin(a) * ly;
        const f = Math.max(0, Math.min(1, (de - .15) / 2.35)), fade = f * f * (3 - 2 * f), m = 1 + (((.62 + .38 * fade) * (.38 + 1.12 * (l + 1.35) / 2.35)) - 1) * tone.relief;
        const shine = tone.relief * fade * .2 * Math.max(l, 0) ** 6, edge = 1 - Math.exp(-de * 1.4);
        const mix = (c, e) => { c *= m; c += shine * (.03 + c); return (e + c * .2) * (1 - edge) + c * edge; };
        r += mix(L[j], tone.edgeColor[0]); g += mix(L[j + 1], tone.edgeColor[1]); b += mix(L[j + 2], tone.edgeColor[2]);
      }
      out[k] = encode(r / n); out[k + 1] = encode(g / n); out[k + 2] = encode(b / n); out[k + 3] = 255;
    }
    ctx.putImageData(image, 0, 0);
  }
  begin(c) { this.ctx.globalAlpha = 1; this.ctx.fillStyle = `rgb(${c.map(v => Math.round(v * 255))})`; this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height); }
  drawLayer(t, [x0, y0, x1, y1], feather = 0, alpha = 1) { const W = this.canvas.width, H = this.canvas.height; this.ctx.globalAlpha = Math.max(0, alpha); this.ctx.drawImage(t.canvas, x0 * W, (1 - y1) * H, (x1 - x0) * W, (y1 - y0) * H); this.ctx.globalAlpha = 1; }
  drawExact(t) { this.ctx.drawImage(t.canvas, 0, 0); }
  snapshot(draw) { draw(); const t = this.texture(this.canvas.width, this.canvas.height, 'color'); t.canvas.getContext('2d').drawImage(this.canvas, 0, 0); return t; }
  probe(t) { const n = t.nu.length, step = Math.max(1, Math.floor(n / 1536)), out = new Float32Array(Math.floor(n / step)); for (let i = 0; i < out.length; i++) out[i] = t.nu[i * step]; return () => out; }
  readPixels(t) { const d = t.canvas.getContext('2d').getImageData(0, 0, t.w, t.h).data, out = new Uint8ClampedArray(d.length); for (let y = 0; y < t.h; y++) out.set(d.subarray(y * t.w * 4, (y + 1) * t.w * 4), (t.h - 1 - y) * t.w * 4); return out; }
}
const TABLE = Uint8Array.from({length: 4097}, (_, i) => { const v = i / 4096; return Math.round(255 * (v <= .0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - .055)); });
const encode = v => TABLE[Math.max(0, Math.min(4096, Math.round(v * 4096)))];
