// Visningsmotoren. Hvert ferdige bilde («lag») beholder rådata, slik at farger,
// lys og kantutjevning kan endres uten ny utregning. Under zoom og panorering
// tegnes lagene forskjøvet og skalert i full bildefrekvens mens nye regnes ut.
import {BITS, MIN_SPAN, fromNum, toNum, precisionFor} from './math.js?v=1';
import {Gpu, TILE} from './gpu.js?v=1';
import {lut, normalize, toLinear, PALETTES} from './palettes.js?v=1';

export const conformal = f => f === 'mandelbrot' || f === 'julia';
export const MAX_SPAN = {mandelbrot: 9, ship: 9, feather: 12, julia: 9};
const DIRECT = 5e-6, EXTENDED = 1e-28, MAX_ITER = 5e5, clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const jitter = k => k ? [((k * .7548776662466927) % 1) - .5, ((k * .5698402909980532) % 1) - .5] : [0, 0];
const mobile = matchMedia('(pointer:coarse)').matches;
// Samme «verden»: lagene kan vises sammen. Epoken holdes fast mens Julias c glir.
const same = (a, b) => a.formula === b.formula && a.epoch === b.epoch;
const sameC = (a, b) => a.juliaRe === b.juliaRe && a.juliaIm === b.juliaIm;

export class Renderer {
  constructor(canvas, worker, notify, makeBackend = c => new Gpu(c)) {
    this.canvas = canvas; this.worker = worker; this.notify = notify; this.makeBackend = makeBackend;
    this.view = {formula: 'mandelbrot', re: 0n, im: 0n, span: 4, juliaRe: 0, juliaIm: 0, epoch: 0};
    this.look = {palette: 'classic', density: 1, phase: 0, relief: .6, light: 2.36, cycle: 0};
    this.quality = 'auto'; this.fixedIterations = 0; this.iterationHint = 0;
    this.motion = null; this.layers = []; this.refs = []; this.pendingRef = null; this.serial = 0;
    this.cost = 0; this.raf = 0; this.last = 0; this.tone = null; this.goalTone = null;
    this.lens = null; this.ghost = null; this.paused = false; this.busy = false;
    this.start();
    canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); this.lost = true; });
    canvas.addEventListener('webglcontextrestored', () => { this.lost = false; this.start(); this.resize(); });
    this.wake();
  }
  start() {
    this.gpu = this.makeBackend(this.canvas);
    this.layers = []; this.refs = []; this.pendingRef = null; this.current = null; this.fences = []; this.probes = []; this.tileCache = new Map();
    this.chunk = this.gpu.software ? 48 : 192; this.colorVersion = 1; this.dirty = true; this.ghost = null; this.lensLayer = null;
    this.cost = this.gpu.software ? 1500 : 0;           // millisekunder per megapiksel, måles underveis
    this.applyPalette();
    this.gpu.iterator(this.view.formula, 0, 0);
  }

  // ------------------------------------------------------------ innstillinger
  applyPalette() {
    const p = PALETTES.find(p => p.id === this.look.palette) || PALETTES[0];
    this.gpu.setPalette(lut(p));
    this.inside = toLinear(p.inside); this.edge = toLinear(p.edge); this.recolor();
  }
  setLook(changes) {
    Object.assign(this.look, changes);
    if ('palette' in changes) this.applyPalette(); else this.recolor();
  }
  recolor() { this.colorVersion++; this.dirty = true; this.wake(); }
  setIterations(n) { this.fixedIterations = n; this.restart(); }
  setQuality(q) { this.quality = q; this.resize(); }
  restart() { this.abort(); this.layers.forEach(l => { l.stale = true; }); this.wake(); }

  resize() {
    const box = this.canvas.getBoundingClientRect(), dpr = Math.min(window.devicePixelRatio || 1, mobile ? 2.5 : 3);
    if (!box.width || !box.height) return;
    const limit = this.quality === 'full' ? 9e6 : this.gpu.software ? .7e6 : mobile ? 2.6e6 : 5.4e6;
    let w = box.width * dpr, h = box.height * dpr;
    const f = Math.min(1, Math.sqrt(limit / (w * h)), this.gpu.maxSize / Math.max(w, h));
    w = Math.max(16, Math.round(w * f)); h = Math.max(16, Math.round(h * f));
    this.css = [box.width, box.height];
    if (w !== this.canvas.width || h !== this.canvas.height) { this.canvas.width = w; this.canvas.height = h; this.gpu.trim(); this.dirty = true; }
    const budget = (mobile ? 110 : 230) * 1e6;
    this.targetSamples = this.gpu.software ? 3 : clamp(Math.floor(budget / (w * h * 8)), 2, 8);
    this.wake();
  }

  // ------------------------------------------------------------ bevegelse
  // Skjermpunkt (andel fra midten, bredden = 1, y nedover) til tall i planet.
  sign(v = this.view) { return v.formula === 'ship' ? 1 : -1; }
  pointAt(fx, fy, v = this.view) { return {re: v.re + fromNum(fx * v.span), im: v.im + fromNum(fy * v.span * this.sign(v))}; }
  fraction(clientX, clientY) {
    const r = this.canvas.getBoundingClientRect();
    return [(clientX - r.left) / r.width - .5, (clientY - r.top - r.height / 2) / r.width];
  }
  clampSpan(s) { return clamp(s, MIN_SPAN, MAX_SPAN[this.view.formula]); }
  place(anchor, fx, fy, span) {
    this.view.span = span;
    this.view.re = anchor.re - fromNum(fx * span); this.view.im = anchor.im - fromNum(fy * span * this.sign());
  }
  zoomBy(factor, fx = 0, fy = 0, rate = 13) {
    const from = this.motion?.kind === 'zoom' ? this.motion.goal : this.view.span;
    this.motion = {kind: 'zoom', anchor: this.pointAt(fx, fy), fx, fy, goal: this.clampSpan(from * factor), rate};
    this.wake();
  }
  panBy(dx, dy) {
    if (this.motion && this.motion.kind !== 'drag') this.motion = null;
    this.view.re -= fromNum(dx * this.view.span); this.view.im -= fromNum(dy * this.view.span * this.sign());
    this.moved = performance.now(); this.wake();
  }
  glide(vx, vy) { if (Math.hypot(vx, vy) > .05) { this.motion = {kind: 'glide', vx, vy}; this.wake(); } }
  slide(dx, dy) { this.motion = {kind: 'slide', left: 1, dx, dy}; this.wake(); }
  pinch(anchor, fx, fy, span) { this.motion = null; this.place(anchor, fx, fy, this.clampSpan(span)); this.moved = performance.now(); this.wake(); }
  // Zoom så lenge pekeren holdes nede; retningen kan styres underveis.
  hold(fx, fy, direction) { this.motion = {kind: 'hold', fx, fy, direction, speed: this.motion?.kind === 'hold' ? this.motion.speed : 0}; this.wake(); }
  stop() { this.motion = null; this.wake(); }

  // Hopp til et nytt sted. Det forrige bildet toner ut mens det nye regnes ut.
  jump(v, iterations = 0, period = 0) {
    this.chunk = Math.min(this.chunk, this.gpu.software ? 32 : 192);
    this.fade(); this.motion = null; this.abort();
    const now = this.view, julia = v.formula === 'julia', world = v.formula === now.formula && (!julia || sameC(v, now));
    if (!world || Math.abs(Math.log2(v.span / now.span)) > 3 || Math.abs(toNum(v.re - now.re)) > 3 * v.span) this.clearLayers();
    this.view = {formula: v.formula, re: v.re, im: v.im, span: v.span, juliaRe: julia ? v.juliaRe : now.juliaRe, juliaIm: julia ? v.juliaIm : now.juliaIm, epoch: now.epoch + (world ? 0 : 1)};
    this.iterationHint = iterations; this.snapTone = true; this.wake();
    this.flightReference = period ? {re: v.re, im: v.im, span: v.span, period, maxIter: iterations} : null;
  }
  fade() {
    if (!this.layers.length && !this.ghost) return;
    const lens = this.lens; this.lens = null;
    const tex = this.gpu.snapshot(() => this.compose());
    this.lens = lens;
    if (this.ghost) this.gpu.release(this.ghost.tex);
    this.ghost = {tex, alpha: 1};
  }
  // Ny Julia-konstant uten å slippe bildet: det gamle vises til det nye er klart.
  setJulia(re, im) { this.view.juliaRe = re; this.view.juliaIm = im; this.changed = performance.now(); this.wake(); }
  morph(on) { this.morphing = on ? {angle: Math.atan2(this.view.juliaIm, this.view.juliaRe), radius: Math.max(.25, Math.hypot(this.view.juliaRe, this.view.juliaIm))} : null; this.wake(); }
  clearLayers() { this.layers.forEach(l => this.free(l)); this.layers = []; }

  // Flytur: zoomer til målet med jevn fart i oktaver per sekund.
  fly(v, {iterations = 0, period = 0, speed = 0} = {}) {
    const now = this.view, julia = v.formula === 'julia', here = v.formula === now.formula && (!julia || sameC(v, now)), distance = here ? Math.hypot(toNum(v.re - now.re), toNum(v.im - now.im)) : Infinity;
    if (!(distance < now.span * .75) || v.span > now.span) {
      const wide = clamp(here ? Math.max(distance * 2.6, v.span) : Infinity, 0, v.formula === 'mandelbrot' ? 4.2 : 3.4);
      const home = !here || wide > 2.5;
      const start = {...v, span: wide};
      if (home) { start.re = fromNum(v.formula === 'mandelbrot' ? -.6 : v.formula === 'ship' ? -.45 : 0); start.im = fromNum(v.formula === 'ship' ? -.4 : 0); }
      this.jump(start);
    } else { this.abort(); this.motion = null; }
    const from = {...this.view}, octaves = Math.log2(from.span / v.span);
    this.iterationHint = 0; this.snapTone = true;
    this.flightReference = {re: v.re, im: v.im, span: v.span, period, maxIter: iterations};
    if (octaves < .05) return this.jump(v, iterations, period);
    this.motion = {kind: 'flight', to: v, at: 0, octaves, iterations, period, dx: toNum(from.re - v.re) / from.span, dy: toNum(from.im - v.im) / from.span, from: from.span,
      speed: 0, wanted: speed || clamp(octaves / 30, 1.1, 3), settle: Math.min(4, octaves * .7)};
    this.paused = false; this.wake();
  }
  flightView(at) {
    const m = this.motion, u = clamp(at / m.settle, 0, 1), keep = 1 - u * u * (3 - 2 * u), span = m.from * 2 ** -at;
    return {...this.view, span, re: m.to.re + fromNum(m.dx * keep * span), im: m.to.im + fromNum(m.dy * keep * span)};
  }
  get flying() { return this.motion?.kind === 'flight'; }

  advance(dt) {
    const m = this.motion, v = this.view;
    if (this.morphing && v.formula === 'julia') {
      const c = this.morphing; c.angle += dt * .12;
      v.juliaRe = c.radius * Math.cos(c.angle); v.juliaIm = c.radius * Math.sin(c.angle); this.changed = performance.now();
    }
    if (!m) return performance.now() - Math.max(this.moved || 0, this.changed || 0) < 90;
    if (m.kind === 'zoom') {
      const left = Math.log(m.goal / v.span), step = left * (1 - Math.exp(-dt * m.rate));
      if (Math.abs(left) < .002) { this.place(m.anchor, m.fx, m.fy, m.goal); this.motion = null; } else this.place(m.anchor, m.fx, m.fy, v.span * Math.exp(step));
    } else if (m.kind === 'glide') {
      v.re -= fromNum(m.vx * dt * v.span); v.im -= fromNum(m.vy * dt * v.span * this.sign());
      const k = Math.exp(-dt * 4.2); m.vx *= k; m.vy *= k;
      if (Math.hypot(m.vx, m.vy) < .012) this.motion = null;
    } else if (m.kind === 'slide') {
      const step = Math.min(m.left, m.left * (1 - Math.exp(-dt * 14)) + .002); m.left -= step;
      v.re += fromNum(m.dx * step * v.span); v.im += fromNum(m.dy * step * v.span * this.sign());
      if (m.left <= 0) this.motion = null;
    } else if (m.kind === 'hold') {
      m.speed += (this.pace(1.7) - m.speed) * (1 - Math.exp(-dt * 4));
      const p = this.pointAt(m.fx, m.fy); this.place(p, m.fx, m.fy, this.clampSpan(v.span * 2 ** (-m.speed * dt * m.direction)));
    } else if (m.kind === 'flight') {
      if (this.paused) return false;
      const end = m.octaves - m.at, wanted = Math.min(this.pace(m.wanted), Math.max(.12, end * .9));
      m.speed += (wanted - m.speed) * (1 - Math.exp(-dt * 2.2)); m.at += m.speed * dt;
      if (m.at >= m.octaves - .002) { v.re = m.to.re; v.im = m.to.im; v.span = m.to.span; this.motion = null; this.iterationHint = Math.max(this.iterationHint, m.iterations); this.notify({landed: true}); } else Object.assign(v, this.flightView(m.at));
    }
    return true;
  }
  // Farten holdes innenfor det maskinen rekker, slik at zoomen er skarp og jevn.
  pace(wanted) {
    const newest = this.layers.at(-1), behind = newest ? Math.log2(newest.span / this.view.span) : 0;
    const time = Math.max(.02, this.cost * this.pixels(true) / 1e6 / 1000);
    return clamp(Math.min(wanted, .8 / time), .1, wanted) * clamp(1.6 - behind, .15, 1);
  }
  pixels(moving) { const n = this.canvas.width * this.canvas.height; return moving ? n * this.navigationScale() ** 2 : n; }
  navigationScale() {
    const full = this.cost * this.canvas.width * this.canvas.height / 1e6;
    // Under en flytur regnes bildene på forhånd og kan få bedre tid.
    const time = this.flying ? 380 : 110;
    return full > time ? clamp(Math.sqrt(time / full), .3, 1) : 1;
  }

  // ------------------------------------------------------------ hva skal regnes ut
  goal() {
    const m = this.motion, v = this.view;
    if (!m) return v;
    if (m.kind === 'zoom') { const s = {...v, span: m.goal}; s.re = m.anchor.re - fromNum(m.fx * m.goal); s.im = m.anchor.im - fromNum(m.fy * m.goal * this.sign()); return s; }
    const time = clamp(this.cost * this.pixels(true) / 1e9, .02, 1.2);
    if (m.kind === 'flight') {
      // Neste nøkkelbilde ligger foran utsnittet, slik at det er ferdig i tide.
      const newest = this.layers.filter(l => same(l, v)).reduce((a, l) => Math.min(a, l.span), Infinity);
      const lead = clamp(m.speed * time * 1.3, .12, .9), ahead = Number.isFinite(newest) ? Math.log2(m.from / newest) : m.at;
      if (ahead > m.at + lead + .35) return null;
      return this.flightView(Math.min(m.octaves, Math.max(m.at + .05, ahead + lead)));
    }
    if (m.kind === 'hold') { const s = this.clampSpan(v.span * 2 ** (-m.speed * m.direction * time)), p = this.pointAt(m.fx, m.fy); return {...v, span: s, re: p.re - fromNum(m.fx * s), im: p.im - fromNum(m.fy * s * this.sign())}; }
    if (m.kind === 'glide') return {...v, re: v.re - fromNum(m.vx * time * .6 * v.span), im: v.im - fromNum(m.vy * time * .6 * v.span * this.sign())};
    return v;
  }
  iterations(span) {
    if (this.fixedIterations) return this.fixedIterations;
    const depth = Math.max(0, Math.log2(4 / span));
    return Math.min(MAX_ITER, Math.round(Math.max(500 + 70 * depth, this.iterationHint)));
  }

  // Finner en brukbar referanse, og bestiller en bedre når det lønner seg.
  referenceFor(g, step, maxIter) {
    const extended = step <= EXTENDED, bla = conformal(g.formula) && step < 3e-7, p = precisionFor(step);
    const diagonal = g.span * .5 * Math.hypot(1, this.canvas.height / this.canvas.width);
    let best = null, upgrade = true;
    for (const r of this.refs) {
      if (r.formula !== g.formula || (g.formula === 'julia' && !sameC(r, g)) || r.extended !== extended || r.p < p || (r.maxIter < maxIter && !r.ended)) continue;
      const off = Math.hypot(toNum(g.re - r.re), toNum(g.im - r.im)), reach = off + diagonal;
      if (off > g.span * 5 || (r.bla && reach > r.cmax)) continue;
      const better = !best || (r.bla && !best.bla) || r.cmax < best.cmax;
      if (better) { best = r; upgrade = bla && (!r.bla || r.cmax > 40 * reach); }
    }
    if ((!best || upgrade) && !this.pendingRef) {
      const target = this.flightReference, inFlight = target && same(g, this.view) && Math.hypot(toNum(g.re - target.re), toNum(g.im - target.im)) < g.span * 3;
      const anchor = inFlight ? target : this.motion?.anchor || g;
      const off = Math.hypot(toNum(g.re - anchor.re), toNum(g.im - anchor.im)), id = ++this.serial;
      const limit = Math.max(maxIter, inFlight ? target.maxIter : 0);
      const q = {type: 'reference', id, formula: g.formula, juliaRe: g.juliaRe, juliaIm: g.juliaIm, re: anchor.re, im: anchor.im, maxIter: Math.round(limit * 1.5), extended, bla,
        p: Math.min(BITS, inFlight ? precisionFor(Math.min(step, target.span / this.canvas.width)) : precisionFor(step) + 48), cmax: (off + diagonal) * 1.6, period: inFlight ? target.period : 0};
      this.pendingRef = {...q, since: performance.now()};
      this.worker.postMessage(q);
    }
    return best;
  }
  receive(m) {
    const q = this.pendingRef;
    if (!q || m.id !== q.id) return;
    this.pendingRef = null;
    if (m.type === 'error') { this.notify({error: m.message}); return; }
    this.refs.unshift({formula: q.formula, juliaRe: q.juliaRe, juliaIm: q.juliaIm, re: q.re, im: q.im, p: m.p, maxIter: m.maxIter, ended: m.ended || q.period > 0,
      extended: q.extended, bla: !!m.table, cmax: q.cmax, critical: m.critical, gpu: this.gpu.upload(m), length: m.length});
    while (this.refs.length > 5) { const r = this.refs.pop(); if (this.current?.ref === r || this.exporting === r) { this.refs.push(r); break; } this.gpu.freeReference(r.gpu); }
    this.wake();
  }

  mode(step) { return this.gpu.cpu || step > DIRECT ? 0 : step > EXTENDED ? 1 : 2; }
  begin(g, scale, samples) {
    const w = Math.max(16, Math.round(this.canvas.width * scale)), h = Math.max(16, Math.round(this.canvas.height * scale)), step = g.span / w;
    const maxIter = this.iterations(g.span), mode = this.mode(step);
    const ref = mode ? this.referenceFor(g, step, maxIter) : null;
    if (mode && !ref) return null;
    const program = this.gpu.iterator(g.formula, mode, ref?.bla ? 1 : 0);
    // Gjør neste program klart før grensen passeres.
    if (step < DIRECT * 200) this.gpu.iterator(g.formula, 1, 0);
    if (step < 1e-5 && conformal(g.formula)) this.gpu.iterator(g.formula, 1, 1);
    if (step < EXTENDED * 1e6) this.gpu.iterator(g.formula, 2, conformal(g.formula) ? 1 : 0);
    if (!this.gpu.isReady(program)) return null;
    const e = mode === 2 ? Math.floor(Math.log2(step)) : 0, m = this.motion, flip = -this.sign(g);
    const job = {program, half: [w / 2, h / 2], off: ref ? [toNum(g.re - ref.re) / step, toNum(g.im - ref.im) / step] : [0, 0], flip, maxIter, step: mode === 2 ? step / 2 ** e : step, stepE: e,
      c: [toNum(g.re), toNum(g.im)], julia: [g.juliaRe, g.juliaIm], ref: ref?.gpu, critical: ref?.critical || 0, tiles: this.tileList(w, h, m?.fx || 0, -(m?.fy || 0) * w / h), jitter: [0, 0], world: g};
    return {...g, w, h, job, ref, maxIter, samples: [], color: null, version: 0, wanted: samples, tile: 0, working: null, complete: false, began: performance.now(), scale};
  }
  tileList(w, h, fx, fy) {
    const q = v => Math.round(clamp(v, -.5, .5) * 4) / 4, key = `${w}x${h}@${q(fx)},${q(fy)}`;
    let t = this.tileCache.get(key);
    if (!t) {
      t = this.gpu.tiles(w, h, .5 + q(fx), .5 + q(fy)); this.tileCache.set(key, t);
      if (this.tileCache.size > 24) { const [k, old] = this.tileCache.entries().next().value; this.gpu.freeTiles(old); this.tileCache.delete(k); }
    }
    return t;
  }
  free(l) { l.samples.forEach(t => this.gpu.release(t)); if (l.working) this.gpu.release(l.working); if (l.color) this.gpu.release(l.color); l.samples = []; l.working = l.color = null; }
  abort() { if (this.current && !this.layers.includes(this.current)) this.free(this.current); else if (this.current?.working) { this.gpu.release(this.current.working); this.current.working = null; } this.current = null; }
  matches(l, v) { return l && same(l, v) && sameC(l, v) && l.span === v.span && l.re === v.re && l.im === v.im; }

  plan(moving) {
    const g = this.goal(), c = this.current;
    if (!g) return;
    if (c) {
      const ratio = Math.log2(c.span / g.span), off = Math.hypot(toNum(c.re - g.re), toNum(c.im - g.im)) / g.span;
      if (same(c, g) && !sameC(c, g) && moving && !c.complete) return;   // la bildet bli ferdig mens c glir
      const useful = same(c, g) && sameC(c, g) && !c.stale && (moving ? Math.abs(ratio) < 1.3 && off < .7 && !(c.complete && !this.matches(c, g)) : this.matches(c, g) && (c.complete ? c.scale === 1 && c.maxIter >= this.iterations(g.span) * .75 : true));
      if (useful) return;
      this.abort();
    }
    const top = this.layers.find(l => this.matches(l, g) && !l.stale && l.w === this.canvas.width && l.h === this.canvas.height && l.maxIter >= this.iterations(g.span) * .75);
    if (top) { if (!moving && top.samples.length < this.targetSamples) { top.wanted = this.targetSamples; top.tile = 0; this.current = top; } return; }
    const scale = moving ? this.navigationScale() : 1, near = moving && this.layers.some(l => this.matches(l, g) && !l.stale && l.w >= this.canvas.width * scale - 1);
    if (near) return;
    const fast = this.cost * this.pixels(moving) / 1e6;
    this.current = this.begin({formula: g.formula, re: g.re, im: g.im, span: g.span, juliaRe: g.juliaRe, juliaIm: g.juliaIm, epoch: g.epoch}, scale, moving ? (fast < 14 ? 3 : fast < 40 ? 2 : 1) : this.targetSamples);
  }

  // Sender passe store porsjoner til GPU-en. Størrelsen følger målt tempo.
  work() {
    this.fences = this.fences.filter(f => {
      if (!this.gpu.done(f.sync)) return true;
      const ms = performance.now() - Math.max(f.at, this.finishedAt || 0); this.finishedAt = performance.now();
      const slow = this.gpu.software ? 160 : 42;
      if (ms > slow) this.chunk = Math.max(16, Math.floor(Math.min(this.chunk, f.count) * clamp(slow * .6 / ms, .1, .8)));
      else if (f.full && ms < slow * .57) this.chunk = Math.min(20000, Math.ceil(this.chunk * 2));
      f.then?.(); return false;
    });
    const c = this.current;
    if (!c || this.fences.length > 1) return;
    if (!c.working && c.samples.length < c.wanted) {
      c.working = this.gpu.texture(c.w, c.h, 'data'); this.gpu.clearData(c.working); c.tile = 0; c.job.jitter = jitter(c.samples.length); c.sampleBegan = performance.now();
    }
    if (!c.working || c.tile >= c.job.tiles.count) return;
    const n = Math.min(this.chunk, c.job.tiles.count - c.tile);
    this.gpu.iterate(c.job, c.working, c.tile, n);
    c.tile += n;
    const last = c.tile >= c.job.tiles.count, tex = c.working;
    this.fences.push({sync: this.gpu.fence(), at: performance.now(), count: n, full: n === this.chunk, then: last ? () => this.finished(c, tex) : null});
    // Vis framdriften, men ikke bruk regnekraften på å tegne den i hvert bilde.
    if (!c.samples.length && performance.now() - (this.shownAt || 0) > (this.gpu.software ? 250 : 60)) { this.shownAt = performance.now(); this.dirty = true; }
  }
  finished(c, tex) {
    if (c.working !== tex) return;       // avbrutt underveis
    c.samples.push(tex); c.working = null; this.dirty = true; c.version = 0;
    // Halvannen bildeperiode er ventetid på skjermen, ikke regnetid.
    const ms = Math.max(1.5, performance.now() - c.sampleBegan - 25) / (c.w * c.h / 1e6);
    this.cost = this.cost ? this.cost * .5 + ms * .5 : ms;
    if (c.samples.length === 1) {
      c.complete = true; this.layers.push(c); this.prune();
      this.probes.push({read: this.gpu.probe(tex), layer: c});
    }
    if (c.samples.length >= c.wanted) { this.current = null; this.recheck = true; }
  }
  prune() {
    const newest = this.layers.at(-1), keep = [newest];
    for (const l of this.layers.slice(0, -1).reverse()) {
      const covered = keep.some(k => same(k, l) && !l.stale && k.w / k.span >= l.w / l.span * .95 && Math.abs(toNum(k.re - l.re)) + l.span / 2 <= k.span / 2 * 1.0001 && Math.abs(toNum(k.im - l.im)) + l.span / 2 * l.h / l.w <= k.span / 2 * k.h / k.w * 1.0001);
      const replaced = !sameC(l, newest) || (l.stale && this.matches(l, newest));
      const far = this.flying && Math.log2(l.span / this.view.span) > 3.2;
      if (covered || replaced || far || !same(l, newest) || keep.length >= (mobile ? 5 : 7)) this.free(l); else keep.unshift(l);
    }
    // Bare det øverste laget trenger alle prøvene til kantutjevningen.
    for (const l of keep) if (l !== newest) while (l.samples.length > 2) { this.gpu.release(l.samples.pop()); l.version = 0; }
    this.layers = keep.sort((a, b) => a.began - b.began);
  }

  // ------------------------------------------------------------ farger
  measure(dt) {
    this.probes = this.probes.filter(p => {
      const data = p.read();
      if (!data) return true;
      if (!same(p.layer, this.view)) return false;
      const n = normalize(data, p.layer.span);
      if (n) { this.goalTone = n; if (!this.tone || this.snapTone) { this.tone = {...n}; this.snapTone = false; this.colorVersion++; this.dirty = true; } }
      if (!this.fixedIterations) this.adapt(data, p.layer);
      this.recheck = true;                // taket kan være hevet: planlegg på nytt
      return false;
    });
    const a = this.tone, b = this.goalTone;
    if (a && b && (a.floor !== b.floor || a.width !== b.width || a.gain !== b.gain)) {
      const k = 1 - Math.exp(-dt * 2.6), close = Math.abs(a.floor - b.floor) < b.width * .002 && Math.abs(Math.log(a.width / b.width)) < .003 && Math.abs(a.gain - b.gain) < .001;
      if (close) this.tone = {...b}; else { a.floor += (b.floor - a.floor) * k; a.width *= (b.width / a.width) ** k; a.gain += (b.gain - a.gain) * k; }
      this.colorVersion++; this.dirty = true;
    }
    if (this.look.cycle && !this.paused) { this.look.phase = (this.look.phase + dt * this.look.cycle) % 1; this.colorVersion++; this.dirty = true; }
  }
  // Flere steg når mange piksler ennå er uavklart like under grensen. Hevingen
  // stopper når den ikke lenger avklarer noe særlig, eller når ventetiden blir lang.
  adapt(data, layer) {
    const out = data.filter(x => x > 0).sort(), high = out[Math.floor(out.length * .985)] || 0;
    let open = 0; for (const x of data) if (x === -2) open++;
    const last = this.raised, again = last && this.matches(last, layer) && layer.maxIter > last.maxIter;
    const near = out.length ? open > data.length * .002 && high > layer.maxIter * .3 : open > data.length * .9;
    const worth = !again || !out.length || open < last.open * .8, time = this.cost * layer.w * layer.h / 1e9;
    if (near && worth && layer.maxIter < MAX_ITER && (time < 2.5 || !out.length)) {
      this.raised = {...layer, samples: null, open}; this.iterationHint = layer.maxIter * (out.length ? 2.2 : 4);
    } else this.iterationHint = near ? layer.maxIter : Math.max(high * 3.2, high ? 0 : this.iterationHint);
  }
  toneNow() {
    const t = this.tone || {floor: 1, width: 1, gain: .3}, l = this.look;
    return {...t, density: l.density, phase: l.phase, relief: l.relief, edge: 1, light: l.light, inside: this.inside, edgeColor: this.edge};
  }
  paint(l, tone) {
    if (l.version === this.colorVersion && !(l === this.current && !l.complete)) return;
    const samples = l.complete ? l.samples : l.working ? [l.working] : [];
    if (!samples.length) return;
    l.color ??= this.gpu.texture(l.w, l.h, 'color');
    this.gpu.colorize(samples, l.color, tone); l.version = this.colorVersion;
  }

  // ------------------------------------------------------------ sammensetting
  rect(l) {
    const v = this.view, k = l.span / v.span, x = .5 + toNum(l.re - v.re) / v.span, a = this.canvas.width / this.canvas.height;
    const y = .5 - toNum(l.im - v.im) / v.span * a * this.sign(), hh = k * (l.h / l.w) * a / 2;
    return [x - k / 2, y - hh, x + k / 2, y + hh];
  }
  compose() {
    const tone = this.toneNow(), v = this.view, gpu = this.gpu;
    const exact = !this.ghost && this.layers.find(l => this.matches(l, v) && !l.stale && l.w === this.canvas.width && l.h === this.canvas.height);
    const partial = this.current && !this.current.complete && this.current.tile ? [this.current] : [];
    const draw = exact && !partial.length ? [exact] : [...this.layers, ...partial].filter(l => same(l, v)).sort((a, b) => a.w / a.span - b.w / b.span || a.began - b.began);
    const visible = draw.map(l => [l, this.rect(l)]).filter(([l, r]) => r[2] > 0 && r[3] > 0 && r[0] < 1 && r[1] < 1 && r[2] - r[0] < 300 && r[2] - r[0] > .01);
    for (const [l] of visible) this.paint(l, tone);
    const lens = this.lens && this.paintLens(tone);
    gpu.begin(this.inside.map(x => Math.sqrt(x)));
    if (exact && !partial.length) gpu.drawExact(exact.color);
    else for (const [l, r] of visible) if (l.color) gpu.drawLayer(l.color, r, r[0] > .001 || r[1] > .001 || r[2] < .999 || r[3] < .999 ? .05 : 0);
    if (this.ghost) gpu.drawLayer(this.ghost.tex, [0, 0, 1, 1], 0, this.ghost.alpha);
    if (lens) gpu.drawLayer(...lens);
  }

  // Lupen viser Julia-mengden til punktet under pekeren.
  setLens(lens) { this.lens = lens; this.dirty = true; if (!lens && this.lensLayer) { this.gpu.release(this.lensLayer.data); this.gpu.release(this.lensLayer.color); this.lensLayer = null; } this.wake(); }
  paintLens(tone) {
    const {box, re, im} = this.lens, k = this.canvas.width / this.css[0], w = Math.max(16, Math.round(box.width * k)), h = Math.max(16, Math.round(box.height * k));
    const program = this.gpu.iterator('julia', 0, 0);
    if (!this.gpu.isReady(program)) { this.dirty = true; return null; }
    let l = this.lensLayer;
    if (l && (l.data.w !== w || l.data.h !== h)) { this.gpu.release(l.data); this.gpu.release(l.color); l = null; }
    l ??= {data: this.gpu.texture(w, h, 'data'), color: this.gpu.texture(w, h, 'color')};
    const step = 3.3 / w;
    this.gpu.iterate({program, half: [w / 2, h / 2], off: [0, 0], jitter: [0, 0], flip: 1, maxIter: 260, step, c: [0, 0], julia: [re, im], tiles: this.tileList(w, h, 0, 0), world: {formula: 'julia', re: 0n, im: 0n, span: 3.3, juliaRe: re, juliaIm: im}}, l.data, 0, Math.ceil(w / TILE) * Math.ceil(h / TILE));
    this.gpu.colorize([l.data], l.color, {...tone, floor: 1, width: 5, gain: .3});
    this.lensLayer = l;
    const H = this.css[1], W = this.css[0];
    return [l.color, [box.left / W, 1 - (box.top + box.height) / H, (box.left + box.width) / W, 1 - box.top / H]];
  }

  wake() { if (!this.raf && !this.lost) this.raf = requestAnimationFrame(t => this.tick(t)); }
  tick(t) {
    this.raf = 0;
    if (this.lost || !this.css) return;
    const dt = clamp((t - this.last) / 1000, .001, .05); this.last = t;
    const before = this.view.span, moving = this.advance(dt);
    if (moving) this.dirty = true;
    this.plan(moving); this.recheck = false; this.work(); this.measure(dt);
    if (this.ghost) {
      if (this.layers.length || this.ghost.alpha < 1) this.ghost.alpha -= dt * 2.8;
      this.dirty = true;
      if (this.ghost.alpha <= 0) { this.gpu.release(this.ghost.tex); this.ghost = null; }
    }
    if (this.dirty) { this.dirty = false; this.compose(); }
    const c = this.current, busy = !!(c || this.fences.length || this.pendingRef || this.probes.length || this.recheck);
    this.busy = busy || moving || !!this.motion;
    this.notify({progress: c ? (c.samples.length + (c.working ? c.tile / c.job.tiles.count : 0)) / c.wanted : 1, first: !!c && !c.complete, busy, moving});
    if (busy || moving || this.ghost || this.probes.length || this.dirty || (this.motion && !this.paused) || (this.look.cycle && !this.paused) || (this.tone && this.goalTone && this.tone.width !== this.goalTone.width)) this.wake();
  }

  // ------------------------------------------------------------ bilde til fil
  async image(width, height, samples, progress) {
    const v = {...this.view}, step = v.span / width, gpu = this.gpu, block = 512, tone = this.toneNow(), maxIter = this.iterations(v.span);
    const mode = this.mode(step), wait = () => new Promise(r => setTimeout(r, 4));
    let ref = null;
    while (mode && !(ref = this.referenceFor(v, step, maxIter))) await wait();
    this.exporting = ref;
    const program = gpu.iterator(v.formula, mode, ref?.bla ? 1 : 0), e = mode === 2 ? Math.floor(Math.log2(step)) : 0;
    while (!gpu.isReady(program)) await wait();
    const canvas = document.createElement('canvas'); canvas.width = width; canvas.height = height;
    const out = canvas.getContext('2d'), blocks = Math.ceil(width / block) * Math.ceil(height / block), color = gpu.texture(block, block, 'color'), data = Array.from({length: samples}, () => gpu.texture(block, block, 'data'));
    const tiles = this.tileList(block, block, 0, 0); let done = 0;
    for (let y = 0; y < height; y += block) for (let x = 0; x < width; x += block) {
      for (let s = 0; s < samples; s++) {
        const job = {program, half: [width / 2 - x, height / 2 - y], off: ref ? [toNum(v.re - ref.re) / step, toNum(v.im - ref.im) / step] : [0, 0], flip: -this.sign(v), maxIter, step: mode === 2 ? step / 2 ** e : step, stepE: e,
          c: [toNum(v.re), toNum(v.im)], julia: [v.juliaRe, v.juliaIm], ref: ref?.gpu, critical: ref?.critical || 0, tiles, jitter: jitter(s), world: v};
        for (let at = 0; at < tiles.count; at += this.chunk) {
          gpu.iterate(job, data[s], at, Math.min(this.chunk, tiles.count - at));
          const f = gpu.fence(); while (!gpu.done(f)) await wait();
          if (this.lost) throw Error('Grafikken ble avbrutt');
        }
      }
      gpu.colorize(data, color, tone, false);
      const raw = gpu.readPixels(color), image = new ImageData(block, block);
      for (let r = 0; r < block; r++) image.data.set(raw.subarray((block - 1 - r) * block * 4, (block - r) * block * 4), r * block * 4);
      for (let i = 3; i < image.data.length; i += 4) image.data[i] = 255;
      out.putImageData(image, x, height - y - block);
      progress(++done / blocks);
    }
    data.forEach(t => gpu.drop(t)); gpu.drop(color); this.exporting = null; this.dirty = true; this.wake();
    return canvas;
  }
}
