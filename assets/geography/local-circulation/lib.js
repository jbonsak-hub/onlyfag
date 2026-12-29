'use strict';
/* Lokal sirkulasjon: shared drawing and maths helpers. No external dependencies. */
const LS = { scenes: [], images: {} };
(() => {
  const TAU = Math.PI * 2;
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  const lerp = (a, b, t) => a + (b - a) * t;
  const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
  const ease = (value, target, rate, dt) => target + (value - target) * Math.exp(-rate * dt);
  const mix = (a, b, t) => a.map((v, i) => lerp(v, b[i], t));
  const css = (c, alpha = 1) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${alpha})`;
  const font = (px, weight = 650) => `${weight} ${px}px "Segoe UI",system-ui,-apple-system,sans-serif`;
  function random(seed) {
    let a = seed >>> 0;
    return () => { a = (a + 0x6d2b79f5) >>> 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }

  const C = {
    warm: [217, 92, 40], cool: [34, 98, 158], low: [206, 45, 40], high: [32, 84, 184],
    ink: [25, 62, 58], paper: [255, 254, 251], green: [35, 91, 72],
    pressure: [214, 104, 38], coriolis: [116, 78, 176], friction: [120, 96, 62]
  };
  // Seven steps from cold to warm air, shared by every cross-section.
  const heat = Array.from({ length: 7 }, (_, i) => css(mix(C.cool, C.warm, i / 6)));

  function layer(w, h, dpr, paint) {
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(w * dpr)); canvas.height = Math.max(1, Math.round(h * dpr));
    const ctx = canvas.getContext('2d'); ctx.scale(dpr, dpr); paint(ctx); return canvas;
  }

  /* Tracers with a short history. Trails are redrawn from data each frame, so they stay
     crisp while the camera moves and disappear by catching up with their own head. */
  class Trails {
    constructor(n, len, step = 1 / 30) {
      this.n = n; this.len = len; this.step = step; this.clock = 0; this.head = 0;
      this.x = new Float32Array(n); this.y = new Float32Array(n); this.z = new Float32Array(n);
      this.life = new Float32Array(n); this.age = new Float32Array(n); this.heat = new Float32Array(n);
      this.hist = new Float32Array(n * len * 3); this.screen = new Float32Array(n * (len + 1) * 2);
    }
    place(i, x, y, z = 0) {
      this.x[i] = x; this.y[i] = y; this.z[i] = z;
      for (let k = 0; k < this.len; k++) { const o = (k * this.n + i) * 3; this.hist[o] = x; this.hist[o + 1] = y; this.hist[o + 2] = z; }
    }
    tick(dt) {
      this.clock += dt;
      while (this.clock >= this.step) {
        this.clock -= this.step; this.head = (this.head + 1) % this.len;
        for (let i = 0; i < this.n; i++) { const o = (this.head * this.n + i) * 3; this.hist[o] = this.x[i]; this.hist[o + 1] = this.y[i]; this.hist[o + 2] = this.z[i]; }
      }
    }
    project(m) {
      const { n, len, hist, screen } = this;
      const put = (o, x, y, z) => { screen[o] = m[0] * x + m[1] * y + m[2] * z + m[3]; screen[o + 1] = m[4] * x + m[5] * y + m[6] * z + m[7]; };
      for (let i = 0; i < n; i++) put(i * 2, this.x[i], this.y[i], this.z[i]);
      for (let k = 0; k < len; k++) {
        const slot = ((this.head - k + len) % len) * n;
        for (let i = 0; i < n; i++) { const o = (slot + i) * 3; put(((k + 1) * n + i) * 2, hist[o], hist[o + 1], hist[o + 2]); }
      }
    }
    stroke(ctx, { colors, bucket, width = 2, alpha = .8, stride = 1 }) {
      const { n, len, screen } = this;
      const groups = colors.map(() => []);
      for (let i = 0; i < n; i++) { const b = bucket(i); if (b >= 0) groups[b].push(i); }
      ctx.save(); ctx.lineCap = 'round';
      colors.forEach((color, c) => {
        if (!groups[c].length) return;
        ctx.strokeStyle = color;
        for (let k = len - stride; k >= 0; k -= stride) {
          const f = 1 - k / len; ctx.globalAlpha = alpha * f * f; ctx.lineWidth = width * (.45 + .55 * f); ctx.beginPath();
          for (const i of groups[c]) { const a = (k * n + i) * 2, b = ((k + stride) * n + i) * 2; if (Math.abs(screen[a] - screen[b]) + Math.abs(screen[a + 1] - screen[b + 1]) < .05) continue; ctx.moveTo(screen[a], screen[a + 1]); ctx.lineTo(screen[b], screen[b + 1]); }
          ctx.stroke();
        }
      });
      ctx.restore();
    }
    dots(ctx, { colors, bucket, radius, alpha = 1 }) {
      const groups = colors.map(() => []);
      for (let i = 0; i < this.n; i++) { const b = bucket(i); if (b >= 0) groups[b].push(i); }
      ctx.save(); ctx.globalAlpha = alpha;
      colors.forEach((color, c) => {
        ctx.fillStyle = color; ctx.beginPath();
        for (const i of groups[c]) { const r = radius * Math.min(1, this.age[i] * 2.5, Math.max(0, this.life[i] - this.age[i]) * 2.5); if (r < .15) continue; const x = this.screen[i * 2], y = this.screen[i * 2 + 1]; ctx.moveTo(x + r, y); ctx.arc(x, y, r, 0, TAU); }
        ctx.fill();
      });
      ctx.restore();
    }
  }
  const FLAT = [1, 0, 0, 0, 0, 1, 0, 0];

  /* Curves and arrows */
  function curve(points, steps = 14) {
    const out = [];
    for (let i = 0; i < points.length - 1; i++) {
      const p0 = points[Math.max(0, i - 1)], p1 = points[i], p2 = points[i + 1], p3 = points[Math.min(points.length - 1, i + 2)];
      for (let s = 0; s < steps; s++) {
        const t = s / steps, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(a => .5 * (2 * p1[a] + (p2[a] - p0[a]) * t + (2 * p0[a] - 5 * p1[a] + 4 * p2[a] - p3[a]) * t2 + (3 * p1[a] - p0[a] - 3 * p2[a] + p3[a]) * t3)));
      }
    }
    out.push(points.at(-1)); return out;
  }
  function arrow(ctx, points, { color = '#235b48', width = 5, head = width * 3, reveal = 1, alpha = 1, halo = 'rgba(255,254,251,.9)', haloWidth = 4 } = {}) {
    if (reveal <= .01 || alpha <= .01) return;
    const lengths = [0];
    for (let i = 1; i < points.length; i++) lengths.push(lengths[i - 1] + Math.hypot(points[i][0] - points[i - 1][0], points[i][1] - points[i - 1][1]));
    const total = lengths.at(-1) * reveal; if (total < 2) return;
    head = Math.min(head, total * .7);
    const at = d => { let i = 1; while (i < lengths.length - 1 && lengths[i] < d) i++; const f = clamp((d - lengths[i - 1]) / (lengths[i] - lengths[i - 1] || 1)); return [lerp(points[i - 1][0], points[i][0], f), lerp(points[i - 1][1], points[i][1], f)]; };
    const tip = at(total), neck = at(total - head * .82), angle = Math.atan2(tip[1] - neck[1], tip[0] - neck[0]);
    const line = () => { ctx.beginPath(); ctx.moveTo(...points[0]); for (let i = 1; i < points.length && lengths[i] < total - head * .82; i++) ctx.lineTo(...points[i]); ctx.lineTo(...neck); };
    const tipPath = grow => { const w = head * .5 + grow, l = head + grow * 1.6, bx = tip[0] - Math.cos(angle) * (head + grow * .4), by = tip[1] - Math.sin(angle) * (head + grow * .4); ctx.beginPath(); ctx.moveTo(bx + Math.cos(angle) * (l + grow * .6), by + Math.sin(angle) * (l + grow * .6)); ctx.lineTo(bx - Math.sin(angle) * w, by + Math.cos(angle) * w); ctx.lineTo(bx + Math.sin(angle) * w, by - Math.cos(angle) * w); ctx.closePath(); };
    ctx.save(); ctx.globalAlpha *= alpha; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    if (halo) { ctx.strokeStyle = ctx.fillStyle = halo; ctx.lineWidth = width + haloWidth; line(); ctx.stroke(); tipPath(haloWidth / 2); ctx.fill(); }
    ctx.strokeStyle = ctx.fillStyle = color; ctx.lineWidth = width; line(); ctx.stroke(); tipPath(0); ctx.fill();
    ctx.restore();
  }
  function roundRect(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); }
  function pill(ctx, text, x, y, { size = 14, align = 'center', color = css(C.ink), bg = 'rgba(255,254,251,.93)', dot = null, alpha = 1, bounds = null } = {}) {
    if (alpha <= .01) return null;
    ctx.save(); ctx.globalAlpha *= alpha; ctx.font = font(size);
    const pad = size * .62, dotW = dot ? size * .95 : 0, w = ctx.measureText(text).width + pad * 2 + dotW, h = size * 1.75;
    let left = align === 'center' ? x - w / 2 : align === 'right' ? x - w : x, top = y - h / 2;
    if (bounds) { left = clamp(left, bounds[0], bounds[2] - w); top = clamp(top, bounds[1], bounds[3] - h); }
    ctx.shadowColor = 'rgba(20,45,45,.2)'; ctx.shadowBlur = 5; ctx.shadowOffsetY = 1; ctx.fillStyle = bg; roundRect(ctx, left, top, w, h, h * .36); ctx.fill(); ctx.shadowColor = 'transparent';
    if (dot) { ctx.fillStyle = dot; ctx.beginPath(); ctx.arc(left + pad + size * .28, top + h / 2, size * .3, 0, TAU); ctx.fill(); }
    ctx.fillStyle = color; ctx.textBaseline = 'middle'; ctx.textAlign = 'left'; ctx.fillText(text, left + pad + dotW, top + h / 2 + size * .04);
    ctx.restore(); return [left, top, w, h];
  }
  function letter(ctx, text, x, y, size, alpha = 1) {
    if (alpha <= .01) return;
    ctx.save(); ctx.globalAlpha *= alpha; ctx.font = font(size, 800); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
    ctx.strokeStyle = 'rgba(255,254,251,.96)'; ctx.lineWidth = size * .2; ctx.strokeText(text, x, y); ctx.fillStyle = css(text === 'L' ? C.low : C.high); ctx.fillText(text, x, y); ctx.restore();
  }

  /* Soft clouds built from pre-rendered puffs */
  const puffs = {};
  function puff(name, color) {
    return puffs[name] ||= layer(128, 128, 1, ctx => { const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, css(color, .96)); g.addColorStop(.42, css(color, .82)); g.addColorStop(.74, css(color, .28)); g.addColorStop(1, css(color, 0)); ctx.fillStyle = g; ctx.fillRect(0, 0, 128, 128); });
  }
  const white = () => puff('white', [255, 255, 255]), grey = () => puff('grey', [138, 156, 170]), dark = () => puff('dark', [92, 110, 128]);
  class Cloud {
    constructor(seed, width = 1, count = 22) {
      const r = random(seed); this.width = width;
      this.puffs = Array.from({ length: count }, (_, i) => { const x = ((i + .5) / count * 2 - 1) * width, dome = Math.sqrt(Math.max(.05, 1 - (x / width) ** 2)); return { x: x + (r() - .5) * .16, y: -r() * dome * .62, r: .2 + dome * (.14 + r() * .16), p: r() * TAU, o: r() }; }).sort((a, b) => a.y - b.y);
    }
    draw(ctx, x, y, size, { grow = 1, shade = 0, alpha = 1, time = 0 } = {}) {
      if (grow <= .01 || alpha <= .01) return;
      ctx.save();
      const paint = (sprite, dy, scale, a) => { ctx.globalAlpha = alpha * a; for (const p of this.puffs) { const g = smooth(p.o * .55, p.o * .55 + .45, grow); if (!g) continue; const s = p.r * size * scale * g, wob = Math.sin(time * .5 + p.p) * size * .012; ctx.drawImage(sprite, x + p.x * size * (.6 + .4 * grow) - s + wob, y + (p.y * g + dy) * size - s, s * 2, s * 2); } };
      paint(shade > .5 ? dark() : grey(), .1, 1.1, .5 + shade * .35); paint(white(), 0, 1, 1 - shade * .35); if (shade) paint(grey(), .12, .8, shade * .5);
      ctx.restore();
    }
  }
  function rain(ctx, x, y, w, h, time, amount, size = 1) {
    if (amount <= .01) return;
    const r = random(11); ctx.save(); ctx.strokeStyle = 'rgba(46,104,150,.62)'; ctx.lineWidth = 1.5 * size; ctx.lineCap = 'round'; ctx.globalAlpha = amount; ctx.beginPath();
    for (let i = 0; i < 46; i++) { const px = x + (r() - .5) * w, f = (r() + time * (.75 + r() * .35)) % 1, len = 11 * size; ctx.moveTo(px - f * h * .1, y + f * (h - len)); ctx.lineTo(px - f * h * .1 - len * .1, y + f * (h - len) + len); }
    ctx.stroke(); ctx.restore();
  }

  /* Landscape */
  function ridge(ctx, W, bottom, y, amp, seed, fill, { from = 0, to = 1, rough = 1, taper = 0 } = {}) {
    const r = random(seed), ph = Array.from({ length: 7 }, () => r() * TAU);
    ctx.fillStyle = fill; ctx.beginPath(); ctx.moveTo(from * W, bottom);
    for (let i = 0; i <= 120; i++) { const t = lerp(from, to, i / 120); let v = 0; for (let k = 0; k < 7; k++) v += Math.sin(t * (2.1 + k * 2.7 * rough) * 2 + ph[k]) / (1 + k * 1.15); const top = y - v * amp * .5; ctx.lineTo(t * W, taper ? lerp(bottom, top, 1 - smooth(1 - taper, 1, i / 120)) : top); }
    ctx.lineTo(to * W, bottom); ctx.closePath(); ctx.fill();
  }
  function spruce(ctx, x, y, h, color, trunk = '#5b4a38') {
    ctx.fillStyle = trunk; ctx.fillRect(x - h * .025, y - h * .12, h * .05, h * .13); ctx.fillStyle = color;
    ctx.beginPath(); for (let k = 0; k < 4; k++) { const top = y - h + k * h * .2, base = top + h * (.32 + k * .03), w = h * (.11 + k * .055); ctx.moveTo(x, top); ctx.lineTo(x + w, base); ctx.quadraticCurveTo(x, base - h * .05, x - w, base); ctx.closePath(); } ctx.fill();
  }
  function sun(ctx, x, y, r, { glow = 1, color = [255, 206, 84] } = {}) {
    const g = ctx.createRadialGradient(x, y, r * .6, x, y, r * 4.2); g.addColorStop(0, `rgba(255,232,150,${.62 * glow})`); g.addColorStop(.35, `rgba(255,226,140,${.2 * glow})`); g.addColorStop(1, 'rgba(255,226,140,0)');
    ctx.fillStyle = g; ctx.fillRect(x - r * 4.2, y - r * 4.2, r * 8.4, r * 8.4);
    const d = ctx.createRadialGradient(x - r * .3, y - r * .3, 0, x, y, r); d.addColorStop(0, '#fff4c4'); d.addColorStop(1, css(color)); ctx.fillStyle = d; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
  }

  /* One overturning cell in a vertical cross-section, in pixels. Rising air above `warm`,
     sinking air above `cool`; the stream function keeps the flow continuous. */
  function cellFlow(x, z, warm, cool, height) {
    const L = cool - warm, a = Math.PI * (x - warm) / L, b = Math.PI * clamp(z / height);
    return [-Math.sin(a) * Math.cos(b) * Math.abs(L) / height * Math.sign(L), Math.cos(a) * Math.sin(b)];
  }

  const compass = ['nord', 'nordøst', 'øst', 'sørøst', 'sør', 'sørvest', 'vest', 'nordvest'];
  // Bearing in degrees, clockwise from north, of a vector (east, north).
  const bearing = (east, north) => (Math.atan2(east, north) * 180 / Math.PI + 360) % 360;
  const direction = deg => compass[Math.round((((deg % 360) + 360) % 360) / 45) % 8];
  const angleDiff = (a, b) => ((a - b + 540) % 360) - 180;

  Object.assign(LS, { TAU, clamp, lerp, smooth, ease, mix, css, font, random, C, heat, layer, Trails, FLAT, curve, arrow, roundRect, pill, letter, Cloud, puffSprites: { white, grey, dark }, rain, ridge, spruce, sun, cellFlow, bearing, direction, angleDiff });

  /* Small DOM helpers for the explanation panel */
  LS.el = (tag, props = {}, ...children) => { const e = document.createElement(tag); for (const [k, v] of Object.entries(props)) { if (k === 'class') e.className = v; else if (k === 'html') e.innerHTML = v; else if (k.startsWith('on')) e.addEventListener(k.slice(2), v); else if (v !== null && v !== undefined && v !== false) e.setAttribute(k, v === true ? '' : v); } e.append(...children.filter(c => c !== null && c !== undefined)); return e; };
  LS.segment = (label, options, value, change) => {
    const box = LS.el('div', { class: 'segment', role: 'group', 'aria-label': label });
    for (const [id, text] of options) box.append(LS.el('button', { type: 'button', 'data-value': id, 'aria-pressed': String(id === value), onclick: () => { box.set(id); change(id); } }, text));
    box.set = id => box.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.value === id)));
    return box;
  };
  LS.slider = (label, { min, max, step = 1, value, format, input }) => {
    const id = 'r' + Math.random().toString(36).slice(2, 8), out = LS.el('output', { for: id }, format(value)), range = LS.el('input', { id, type: 'range', min, max, step, value, 'aria-valuetext': format(value) });
    const box = LS.el('div', { class: 'slider' }, LS.el('label', { for: id }, label), out, range);
    const fill = () => range.style.setProperty('--at', (range.value - min) / (max - min)); fill();
    box.show = v => { range.value = v; fill(); out.textContent = format(v); range.setAttribute('aria-valuetext', format(v)); };
    range.addEventListener('input', () => { const v = Number(range.value); box.show(v); input(v); }); box.range = range; return box;
  };
})();
