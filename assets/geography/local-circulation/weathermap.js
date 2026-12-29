/* Pressure field, isobars and wind over a real map. Coordinates are kilometres east and
   north of the map centre; heights run from 0 (ground) to 1 (upper troposphere). */
LS.WeatherMap = class {
  static size = { north: [5200, 3900], south: [6400, 4800] };
  static places = {
    north: { Oslo: [376, 9], Bergen: [73, 44], Trondheim: [318, 397], Tromsø: [575, 1139], Reykjavik: [-1221, 707], London: [-286, -936], Dublin: [-679, -687], København: [536, -446], Stockholm: [792, 10], Helsinki: [1137, 201], Berlin: [635, -787], Færøyene: [-561, 269], Riga: [1199, -156], Bodø: [445, 845] },
    south: { Sydney: [203, 235], Melbourne: [-355, -209], Adelaide: [-946, 69], Hobart: [-136, -766], Brisbane: [399, 940], Wellington: [2117, -882], Christchurch: [1880, -1078] }
  };
  constructor(hemi = 'north') { this.hemi = hemi; this.systems = []; this.yaw = 0; this.tilt = 0; this.scale = .2; this.cx = 0; this.cy = 0; this.ox = 0; this.oy = 0; this.lift = 1500; this.half = [2600, 1950]; }
  get sign() { return this.hemi === 'north' ? 1 : -1; }
  set(systems) { this.systems = systems; this.contour(); }
  pressure(x, y) { let p = 1013; for (const s of this.systems) p += s.a * Math.exp(-((x - s.x) ** 2 + (y - s.y) ** 2) / (2 * s.r * s.r)); return p; }
  gradient(x, y) { let gx = 0, gy = 0; for (const s of this.systems) { const dx = x - s.x, dy = y - s.y, k = -s.a * Math.exp(-(dx * dx + dy * dy) / (2 * s.r * s.r)) / (s.r * s.r); gx += k * dx; gy += k * dy; } return [gx, gy]; }
  /* Wind in m/s. hPa/km -> geostrophic speed uses f = 1.2e-4 and air density 1.25; near the
     ground it is reduced and turned about 22 degrees towards low pressure. */
  wind(x, y, z = 0) {
    const [gx, gy] = this.gradient(x, y), k = .1 / (1.25 * 1.2e-4), s = this.sign, ground = Math.max(0, 1 - z / .5), along = (.62 + .2 * (1 - ground)) * k * (1 - .35 * z), cross = .25 * k * Math.cos(Math.PI * Math.min(1, z));
    let u = -s * gy * along - gx * cross, v = s * gx * along - gy * cross; const m = Math.hypot(u, v), cap = 24; if (m > cap) { const q = (cap + (m - cap) * .25) / m; u *= q; v *= q; } return [u, v];
  }
  contour() {
    const [w, h] = LS.WeatherMap.size[this.hemi], step = 80, nx = Math.ceil(w / step), ny = Math.ceil(h / step), at = [], X = i => -w / 2 + i * step, Y = j => -h / 2 + j * step;
    for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) at.push(this.pressure(X(i), Y(j)));
    let lo = Infinity, hi = -Infinity; for (const v of at) { lo = Math.min(lo, v); hi = Math.max(hi, v); }
    this.lines = [];
    for (let level = Math.ceil(lo / 5) * 5; level <= hi; level += 5) {
      const segments = new Map(), link = (a, b) => { for (const [p, q] of [[a, b], [b, a]]) { if (!segments.has(p.k)) segments.set(p.k, { p, to: [] }); segments.get(p.k).to.push(q.k); } }, L = level + 1e-4;
      const edge = (i, j, di, dj) => { const a = at[j * (nx + 1) + i], b = at[(j + dj) * (nx + 1) + i + di], f = (L - a) / (b - a); return { k: i + ',' + j + ',' + di, x: X(i + di * f), y: Y(j + dj * f) }; };
      for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
        const a = at[j * (nx + 1) + i] > L, b = at[j * (nx + 1) + i + 1] > L, c = at[(j + 1) * (nx + 1) + i + 1] > L, d = at[(j + 1) * (nx + 1) + i] > L, e = [];
        if (a !== b) e.push(edge(i, j, 1, 0)); if (b !== c) e.push(edge(i + 1, j, 0, 1)); if (c !== d) e.push(edge(i, j + 1, 1, 0)); if (d !== a) e.push(edge(i, j, 0, 1));
        if (e.length === 2) link(e[0], e[1]); else if (e.length === 4) { link(e[0], e[1]); link(e[2], e[3]); }
      }
      const used = new Set(), walk = start => { const out = []; let k = start; while (k && !used.has(k)) { used.add(k); const node = segments.get(k); out.push([node.p.x, node.p.y]); k = node.to.find(q => !used.has(q)); } return out; };
      const ends = [...segments].filter(([, v]) => v.to.length === 1).map(([k]) => k);
      for (const k of ends) if (!used.has(k)) { const l = walk(k); if (l.length > 3) this.lines.push({ level, points: l, closed: false }); }
      for (const k of segments.keys()) if (!used.has(k)) { const l = walk(k); if (l.length > 5) { l.push(l[0]); this.lines.push({ level, points: l, closed: true }); } }
    }
  }
  matrix() { const c = Math.cos(this.yaw), s = Math.sin(this.yaw), k = this.scale, f = Math.cos(this.tilt), z = Math.sin(this.tilt) * this.lift * k, ox = this.ox - (this.cx * c - this.cy * s) * k, oy = this.oy + (this.cx * s + this.cy * c) * f * k; return [k * c, -k * s, 0, ox, -k * s * f, -k * c * f, -z, oy]; }
  screen(x, y, z = 0, m = this.matrix()) { return [m[0] * x + m[1] * y + m[2] * z + m[3], m[4] * x + m[5] * y + m[6] * z + m[7]]; }
  ground(px, py) { const m = this.matrix(), d = m[0] * m[5] - m[1] * m[4], x = px - m[3], y = py - m[7]; return [(x * m[5] - y * m[1]) / d, (y * m[0] - x * m[4]) / d]; }
  cover(W, H, zoom = 1) { const [w, h] = LS.WeatherMap.size[this.hemi]; return Math.max(W / w, H / h) * zoom; }
  drawMap(c, { dark, slab = 0, u = 1 }) {
    const img = LS.images['map-' + this.hemi], m = this.matrix(), [hw, hh] = this.half, corners = [[-hw, -hh], [hw, -hh], [hw, hh], [-hw, hh]].map(([x, y]) => this.screen(x, y, 0, m));
    const poly = pts => { c.beginPath(); pts.forEach((p, i) => (i ? c.lineTo(...p) : c.moveTo(...p))); c.closePath(); };
    if (slab > .01) { const t = 20 * u * slab; for (const [i, j, color] of [[0, 1, dark ? '#1c3b49' : '#6ea0b2'], [1, 2, dark ? '#173240' : '#5a8da0'], [3, 0, dark ? '#173240' : '#5a8da0']]) { c.fillStyle = color; poly([corners[i], corners[j], [corners[j][0], corners[j][1] + t], [corners[i][0], corners[i][1] + t]]); c.fill(); } }
    c.save(); poly(corners); c.clip(); c.fillStyle = dark ? '#234755' : '#bcd9e2'; c.fill();
    const [w, h] = LS.WeatherMap.size[this.hemi]; if (img) { const kx = w / img.width, ky = h / img.height, a = this.screen(-w / 2, h / 2, 0, m); c.save(); c.transform(m[0] * kx, m[4] * kx, -m[1] * ky, -m[5] * ky, a[0], a[1]); c.globalAlpha = dark ? .62 : .95; c.drawImage(img, 0, 0); c.restore(); }
    c.restore(); this.clip = corners;
  }
  drawIsobars(c, { dark, u = 1, alpha = 1, labels = true, bounds }) {
    const m = this.matrix(); c.save(); c.beginPath(); this.clip.forEach((p, i) => (i ? c.lineTo(...p) : c.moveTo(...p))); c.closePath(); c.clip(); c.lineJoin = 'round'; c.strokeStyle = dark ? '#e2ebe8' : '#22383f'; const marks = [];
    for (const line of this.lines) { c.globalAlpha = alpha * (line.level % 10 ? .62 : .85); c.lineWidth = (line.level % 10 ? 1.15 : 1.7) * u; const pts = line.points.map(([x, y]) => this.screen(x, y, 0, m)); c.beginPath(); pts.forEach((p, i) => (i ? c.lineTo(...p) : c.moveTo(...p))); c.stroke(); line.screen = pts; }
    if (labels) { c.font = LS.font(11.5 * u, 650); c.textAlign = 'center'; c.textBaseline = 'middle'; for (const line of this.lines) { const pts = line.screen, inside = pts.map((p, i) => [p, i]).filter(([p]) => p[0] > bounds[0] + 26 * u && p[0] < bounds[2] - 26 * u && p[1] > bounds[1] + 16 * u && p[1] < bounds[3] - 16 * u); if (inside.length < 6) continue; for (let k = 0; k < 9; k++) { const [p, i] = inside[Math.floor(inside.length * ((.37 + k * .11 + line.level * .013) % 1))]; if (marks.some(q => Math.hypot(q[0] - p[0], q[1] - p[1]) < 46 * u) || this.avoid?.some(q => Math.hypot(q[0] - p[0], q[1] - p[1]) < q[2])) continue; marks.push(p); const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)]; let q = Math.atan2(b[1] - a[1], b[0] - a[0]); if (q > Math.PI / 2) q -= Math.PI; if (q < -Math.PI / 2) q += Math.PI; c.save(); c.translate(...p); c.rotate(q); c.globalAlpha = alpha; c.lineWidth = 4.5 * u; c.strokeStyle = dark ? '#2a4a50' : '#e4eee6'; c.strokeText(line.level, 0, 0); c.fillStyle = dark ? '#eef5f2' : '#1d3238'; c.fillText(line.level, 0, 0); c.restore(); break; } } }
    c.restore();
  }
};
/* Local compass bearing: meridians converge on the map, so north is not always straight up. */
LS.WeatherMap.prototype.bearing = function (x, y, east, north) { const p = this.hemi === 'north' ? [-x, 3298 - y] : [x, y + 5785]; return (LS.bearing(east, north) - LS.bearing(...p) + 360) % 360; };
LS.WeatherMap.prototype.northAt = function (x, y) { return LS.bearing(...(this.hemi === 'north' ? [-x, 3298 - y] : [x, y + 5785])); };
/* A drifting field of surface wind streaks for the map seen from above. */
LS.Streaks = class {
  constructor(map, n, seed = 9) { this.map = map; this.rnd = LS.random(seed); this.air = new LS.Trails(n, 18, 1 / 30); this.box = [-2600, -1950, 2600, 1950]; }
  fill() { for (let i = 0; i < this.air.n; i++) this.spawn(i, true); }
  spawn(i, first) { const r = this.rnd, b = this.box; this.air.place(i, LS.lerp(b[0], b[2], r()), LS.lerp(b[1], b[3], r())); this.air.life[i] = 2 + r() * 4; this.air.age[i] = first ? r() * this.air.life[i] : 0; }
  update(dt) { const a = this.air, b = this.box; for (let i = 0; i < a.n; i++) { a.age[i] += dt; const [u, v] = this.map.wind(a.x[i], a.y[i]); a.x[i] += u * 17 * dt; a.y[i] += v * 17 * dt; if (a.age[i] > a.life[i] || a.x[i] < b[0] || a.x[i] > b[2] || a.y[i] < b[1] || a.y[i] > b[3]) this.spawn(i); } a.tick(dt); }
  draw(c, { dark, u, alpha = 1, heads = true }) {
    const a = this.air, color = dark ? '#bfe6f2' : '#14466b', calm = i => Math.hypot(...this.map.wind(a.x[i], a.y[i])) < 1.6; a.project(this.map.matrix());
    const still = Array.from({ length: a.n }, (_, i) => calm(i)); a.stroke(c, { colors: [color], bucket: i => (still[i] ? -1 : 0), width: 2.3 * u, alpha: .8 * alpha, stride: 3 }); if (!heads) return;
    c.save(); c.fillStyle = color; c.globalAlpha = .9 * alpha; c.beginPath();
    for (let i = 0; i < a.n; i++) { if (still[i]) continue; const k = 5 * a.n, x = a.screen[i * 2], y = a.screen[i * 2 + 1], dx = x - a.screen[(k + i) * 2], dy = y - a.screen[(k + i) * 2 + 1], d = Math.hypot(dx, dy), g = Math.min(1, a.age[i] * 2.5, Math.max(0, a.life[i] - a.age[i]) * 2.5) * Math.min(1, d / (3 * u)) * 4.4 * u; if (d < .6 || g < .5) continue; const p = dx / d, q = dy / d; c.moveTo(x + p * g * 1.3, y + q * g * 1.3); c.lineTo(x - p * g * .8 - q * g * .85, y - q * g * .8 + p * g * .85); c.lineTo(x - p * g * .8 + q * g * .85, y - q * g * .8 - p * g * .85); c.closePath(); } c.fill(); c.restore();
  }
};
/* Draggable H and L letters: real buttons, so they also work with touch and arrow keys. */
LS.handle = (app, map, system, { limit, change, label }) => {
  const b = LS.el('button', { type: 'button', class: 'system ' + system.type, 'aria-label': label || (system.type === 'L' ? 'Lavtrykk. Flytt med piltastene.' : 'Høytrykk. Flytt med piltastene.') }, system.type);
  const move = (x, y) => { const l = limit(); system.x = LS.clamp(x, l[0], l[2]); system.y = LS.clamp(y, l[1], l[3]); map.contour(); change?.(); app.wake(); };
  let grab = null;
  b.addEventListener('pointerdown', e => { if (e.button) return; e.preventDefault(); b.focus({ preventScroll: true }); const [x, y] = app.point(e), g = map.ground(x, y); grab = { id: e.pointerId, dx: system.x - g[0], dy: system.y - g[1] }; b.setPointerCapture(e.pointerId); b.classList.add('held'); });
  b.addEventListener('pointermove', e => { if (grab?.id !== e.pointerId) return; const g = map.ground(...app.point(e)); move(g[0] + grab.dx, g[1] + grab.dy); });
  for (const t of ['pointerup', 'pointercancel']) b.addEventListener(t, () => { grab = null; b.classList.remove('held'); });
  b.addEventListener('keydown', e => { const d = { ArrowLeft: [-100, 0], ArrowRight: [100, 0], ArrowUp: [0, 100], ArrowDown: [0, -100] }[e.key]; if (!d) return; e.preventDefault(); e.stopPropagation(); move(system.x + d[0], system.y + d[1]); });
  b.place = () => { const [x, y] = map.screen(system.x, system.y); b.style.transform = `translate(${x}px,${y}px) translate(-50%,-50%)`; };
  return b;
};
