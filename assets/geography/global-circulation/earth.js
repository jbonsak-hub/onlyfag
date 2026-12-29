'use strict';
/* The shared globe. Steps describe the picture they want as target values; the globe eases towards them,
   so camera, air, clouds and map layers always move continuously from one step to the next. */
(() => {
  const { clamp, lerp, ease, random, M, data: D, shaders: S } = LS, RAD = Math.PI / 180, TAU = Math.PI * 2, FOV = 26 * RAD;
  const BASE = {
    lon: 10, lat: 12, size: .68, pitch: 0, x: 0, y: 0, curve: 1, spin: 0, fade: 1,
    sunMix: 0, sunLon: -60, sunLat: 0, disc: 0, beamA: 0, beamB: 0, beamLat: 60, clouds: 0, film: 0, grid: 0,
    fieldAlpha: 0, zones: 0, pickMix: 0, belt: 0, season: 0, month: 0,
    hadley: 0, ferrel: 0, polar: 0, one: 0, air: 0, tubes: 0, bend: 0, reveal: 1, shift: 0,
    cloudsLow: 0, cloudsMid: 0, rain: 0, wind: 0, real: 0, aloft: 0, trades: 0, westerlies: 0, easterlies: 0, heat: 0, rot: 0,
    trees: 0, treePick: 0, patch: 0, lift: 0, east: 0, west: 0
  };
  const FIXED = { field: 1, pick: 0, belts: [0, 90], rate: 2.6 };
  // Sinking and rising latitudes, top of each cell (globe radii; about 60 times higher than in reality).
  const TOP = { one: .185, hadley: .20, ferrel: .165, polar: .125 };
  const ANDES = [-90, 14, -34, -58];

  /* Stylised plants from a few primitives: position, normal, colour. */
  function plant(build) {
    const pos = [], nor = [], col = [], idx = [];
    const add = (p, n, c) => { pos.push(...p); nor.push(...n); col.push(...c.map(v => v / 255)); return pos.length / 3 - 1; };
    const lathe = (profile, sides, color, [x, y, z] = [0, 0, 0], wobble = 0, seed = 1) => { const r = random(seed), rows = profile.map(([rad, h], i) => { const a = profile[Math.max(0, i - 1)], b = profile[Math.min(profile.length - 1, i + 1)], slope = Math.atan2(b[1] - a[1], b[0] - a[0]); const row = []; for (let k = 0; k <= sides; k++) { const t = k / sides * TAU, w = 1 + (r() - .5) * wobble; row.push(add([x + Math.cos(t) * rad * w, y + h, z + Math.sin(t) * rad * w], [Math.cos(t) * Math.sin(slope), -Math.cos(slope), Math.sin(t) * Math.sin(slope)], color)); } return row; }); for (let i = 0; i + 1 < rows.length; i++) for (let k = 0; k < sides; k++) idx.push(rows[i][k], rows[i + 1][k], rows[i][k + 1], rows[i][k + 1], rows[i + 1][k], rows[i + 1][k + 1]); };
    const ball = (x, y, z, rx, ry, color, sides = 7, seed = 1) => lathe(Array.from({ length: 6 }, (_, i) => { const a = -Math.PI / 2 + i / 5 * Math.PI; return [Math.max(.001, Math.cos(a) * rx), Math.sin(a) * ry]; }), sides, color, [x, y, z], .16, seed);
    const cone = (x, y, z, r, h, color, sides = 8) => lathe([[r, 0], [.001, h]], sides, color, [x, y, z]);
    const trunk = (x, z, r, h, color = [112, 82, 58]) => lathe([[r, 0], [r * .7, h]], 5, color, [x, 0, z]);
    const blade = (x, z, angle, w, h, lean, color) => { const c = Math.cos(angle), s = Math.sin(angle), n = [-s, .5, c]; const a = add([x - c * w, 0, z - s * w], n, color), b = add([x + c * w, 0, z + s * w], n, color), t = add([x + lean * s, h, z - lean * c], n, color.map(v => Math.min(255, v * 1.25))); idx.push(a, b, t, b, a, t); };
    build({ ball, cone, trunk, blade, lathe }); return [new Float32Array(pos), new Float32Array(nor), new Float32Array(col), new Uint16Array(idx)];
  }
  const PLANTS = {
    1: [1.25, plant(p => { p.trunk(0, 0, .055, .72, [104, 78, 56]); p.ball(0, .86, 0, .44, .30, [30, 112, 50], 8, 3); p.ball(.27, .70, .12, .30, .22, [46, 134, 58], 7, 5); p.ball(-.25, .74, -.13, .31, .22, [24, 98, 46], 7, 7); p.ball(-.05, .62, .27, .27, .18, [58, 146, 62], 7, 9); })],
    2: [1.0, plant(p => { p.trunk(0, 0, .035, .60, [124, 92, 58]); p.lathe([[.02, .50], [.50, .62], [.44, .70], [.02, .74]], 9, [134, 148, 52], [0, 0, 0], .14, 4); for (let i = 0; i < 9; i++) p.blade(Math.cos(i * 2.4) * (.2 + i * .035), Math.sin(i * 2.4) * (.2 + i * .035), i, .03, .24, .06, [208, 178, 70]); })],
    3: [1.0, plant(p => { p.lathe([[.62, 0], [.40, .10], [.16, .17], [.001, .19]], 9, [226, 186, 116], [0, 0, 0], .2, 2); p.lathe([[.38, 0], [.22, .08], [.001, .12]], 8, [238, 204, 138], [.42, 0, .2], .2, 6); })],
    4: [.92, plant(p => { p.lathe([[.03, 0], [.11, .18], [.13, .45], [.07, .85], [.001, 1.05]], 7, [62, 98, 60], [-.2, 0, 0], .08, 2); p.trunk(.24, .05, .04, .25); p.ball(.24, .40, .05, .27, .20, [134, 148, 96], 7, 4); })],
    5: [.80, plant(p => { for (let i = 0; i < 16; i++) p.blade(Math.cos(i * 2.4) * .045 * i, Math.sin(i * 2.4) * .045 * i, i * 1.3, .04, .26 + (i % 4) * .06, .1, [186, 190, 92]); })],
    6: [1.0, plant(p => { p.trunk(0, 0, .06, .45); p.ball(0, .68, 0, .38, .36, [104, 172, 66], 8, 2); p.ball(.17, .52, .14, .24, .20, [128, 190, 76], 7, 8); })],
    7: [1.05, plant(p => { p.trunk(0, 0, .05, .25, [98, 74, 56]); p.cone(0, .16, 0, .32, .48, [30, 92, 74]); p.cone(0, .42, 0, .25, .42, [36, 106, 82]); p.cone(0, .67, 0, .17, .38, [46, 120, 90]); })],
    8: [.60, plant(p => { p.ball(0, .08, 0, .30, .14, [150, 140, 110], 7, 3); p.ball(.32, .06, .12, .20, .11, [128, 134, 96], 6, 5); p.ball(-.24, .06, .22, .17, .13, [176, 172, 178], 5, 9); for (let i = 0; i < 6; i++) p.blade(Math.cos(i) * .3, Math.sin(i) * .3, i, .03, .16, .04, [170, 122, 88]); })]
  };

  class Earth {
    constructor(canvas) {
      this.canvas = canvas; this.v = { ...BASE }; this.t = { ...BASE }; this.now = { ...FIXED }; this.time = 0; this.W = 1; this.H = 1; this.quality = 1; this.rate = 2.6; this.mode = 'three'; this.ready = new Set(); this.start();
      canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); this.lost = true; });
      canvas.addEventListener('webglcontextrestored', () => { this.lost = false; this.start(); for (const [name, img] of this.images) this.accept(name, img); LS.app?.wake(); });
    }
    start() {
      const g = this.g = new LS.GL(this.canvas), gl = g.gl; this.images ||= new Map(); this.p = {};
      for (const [k, s] of Object.entries(S)) if (s.vertex) this.p[k] = g.program(k, s.vertex, s.fragment);
      const grid = (nx, ny, lo) => { const xy = new Float32Array((nx + 1) * (ny + 1) * 2), index = new Uint32Array(nx * ny * 6); let o = 0; for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) { xy[o++] = lerp(lo, 1, i / nx); xy[o++] = lerp(lo, 1, j / ny); } o = 0; for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const a = j * (nx + 1) + i, b = a + nx + 1; index.set([a, a + 1, b, b, a + 1, b + 1], o); o += 6; } return [xy, index]; };
      const [ball, ballIndex] = grid(200, 100, -1); this.globe = g.mesh([[ball, 2]], ballIndex); const [sheet, sheetIndex] = grid(280, 360, 0); this.patch = g.mesh([[sheet, 2]], sheetIndex);
      const ring = [], ringIndex = []; for (let j = 0; j < 2; j++) for (let i = 0; i <= 48; i++) ring.push(i / 48 * TAU, j); for (let i = 0; i < 48; i++) ringIndex.push(i, i + 1, i + 49, i + 49, i + 1, i + 50); this.tube = g.mesh([[new Float32Array(ring), 2]], new Uint16Array(ringIndex));
      // Arrow: position along the length, angle around, radius. The shaft widens into a cone at the tip.
      const profile = [[0, .001], [.004, .85], [.03, 1], ...Array.from({ length: 13 }, (_, i) => [.08 + i * .046, 1]), [.645, 1], [.65, 2.35], [.74, 1.85], [.84, 1.2], [.94, .5], [1, .001]], shape = [], shapeIndex = [], sides = 14;
      profile.forEach(([s, r]) => { for (let k = 0; k <= sides; k++) shape.push(s, k / sides * TAU, r); }); for (let i = 0; i + 1 < profile.length; i++) for (let k = 0; k < sides; k++) { const a = i * (sides + 1) + k, b = a + sides + 1; shapeIndex.push(a, b, a + 1, a + 1, b, b + 1); }
      const arrows = list => g.mesh([[new Float32Array(shape), 3]], new Uint16Array(shapeIndex), [[new Float32Array(list.flatMap(a => a.slice(0, 4))), 4], [new Float32Array(list.flatMap(a => a.slice(4))), 4]]);
      const circuit = (slots, counts) => slots.flatMap((slot, i) => [-1, 1].flatMap(side => Array.from({ length: counts[i] }, (_, k) => [slot, side * Math.PI / 2, k / counts[i] + (side < 0 ? .5 / counts[i] : 0), 0, .30, 0, 1, 0])));
      this.arrowsOne = arrows(this.listOne = circuit([0, 1], [7, 7])); this.arrowsThree = arrows(this.listThree = circuit([0, 1, 2, 3, 4, 5], [3, 3, 3, 3, 3, 3]));
      this.belts = [[28, 5, -.46], [34, 57, .56], [83, 65, -.80], [14, 62, 0]].map(([from, to, drift], kind) => { const n = [12, 11, 7, 8][kind], list = [1, -1].flatMap(h => Array.from({ length: n }, (_, k) => [h * from * RAD, h * to * RAD, k / n * TAU + (h < 0 ? Math.PI / n : 0), drift, 0, k / n, [1, 1, .85, 1.5][kind], kind])); return { mesh: arrows(list), n: list.length }; });
      const quad = new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]); this.puffVao = gl.createVertexArray(); gl.bindVertexArray(this.puffVao); const q = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, q); gl.bufferData(gl.ARRAY_BUFFER, quad, gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
      this.puffBuffer = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, this.puffBuffer); for (const [k, at] of [[1, 0], [2, 16]]) { gl.enableVertexAttribArray(k); gl.vertexAttribPointer(k, 4, gl.FLOAT, false, 32, at); gl.vertexAttribDivisor(k, 1); } gl.bindVertexArray(null);
      this.tex = { ramp: g.texture(ramps(), { mip: false, wrap: false }), puff: g.texture(puffImage(), { wrap: false }) }; const blank = (v, o = {}) => g.texture({ data: new Uint8Array(o.gray ? [v] : [v, v, v]), width: 1, height: 1 }, { mip: false, ...o });
      this.blank = blank(0); this.blankGray = blank(0, { gray: true }); this.blankLayers = g.texture({ data: new Uint8Array(12), width: 1, height: 1 }, { gray: true, mip: false, layers: 12 });
      this.windSetup(); this.puffList ||= makePuffs(); this.plants = null; if (D.zones) this.plantTrees();
    }
    /* Images arrive in any order; a layer stays blank until its image is there. */
    accept(name, img) {
      const g = this.g; this.images.set(name, img);
      if (name === 'zones') { D.zones ||= D.pixels(img); this.tex.zones = g.texture(D.zones, { gray: true, nearest: true }); this.plantTrees(); }
      else if (name === 'relief' || name === 'andes-relief') { const p = D.pixels(img); D[name] = p; this.tex[name] = g.texture(p, { gray: true, wrap: name === 'relief' }); }
      else if (name === 'temperature' || name === 'rain') { const m = D.months(D.pixels(img)); D[name === 'rain' ? 'P' : 'T'] = m; this.tex[name] = g.texture(m, { gray: true, mip: false, layers: 12 }); }
      else if (name === 'radiation') { D.R = D.pixels(img, 3); this.tex.radiation = g.texture(D.R, { mip: false }); }
      else if (name === 'rain-year') { D.Y = D.pixels(img); this.tex['rain-year'] = g.texture(D.Y, { gray: true, mip: false }); }
      else if (name === 'wind') { const w = D.W = D.months(D.pixels(img, 2)), n = w.width * w.height * 2, y = new Float32Array(n); for (let m = 0; m < 12; m++) for (let i = 0; i < n; i++) y[i] += w.data[m * n + i] / 12; D.WY = { ...w, data: y }; } else if (name === 'jet') D.J = D.pixels(img, 2);
      else if (name === 'clouds') this.tex.clouds = g.texture(D.pixels(img), { gray: true }); else this.tex[name] = g.texture(img, { wrap: name !== 'andes' });
      this.ready.add(name);
    }
    need(...names) { return Promise.all(names.map(n => D.load(n, async () => { const img = await D.image((n === 'earth' && this.small ? 'earth-small' : n) + '.webp'); this.accept(n, img); LS.app?.wake(); }))); }
    startFilm() {
      if (this.film) { this.film.play().catch(() => {}); return; }
      const v = this.film = document.createElement('video'); v.muted = true; v.loop = true; v.playsInline = true; v.preload = 'auto'; v.crossOrigin = 'anonymous'; v.append(...[['clouds.mp4', 'video/mp4'], ['clouds.webm', 'video/webm']].map(([f, type]) => LS.el('source', { src: D.url(f), type }))); v.playbackRate = .5; v.play().catch(() => {});
      this.filmTex = [0, 1].map(() => this.g.texture({ data: new Uint8Array([0]), width: 1, height: 1 }, { gray: true, mip: false })); this.filmFrame = -1; this.filmMix = 0;
    }
    stopFilm() { this.film?.pause(); }
    filmStep(dt) {
      const v = this.film; if (!v || v.readyState < 2) return; const n = Math.floor(v.currentTime * 24); this.filmMix = Math.min(1, this.filmMix + dt * 12);
      if (n !== this.filmFrame) { this.filmFrame = n; this.filmTex.reverse(); const gl = this.g.gl; gl.activeTexture(gl.TEXTURE0 + 15); gl.bindTexture(gl.TEXTURE_2D, this.filmTex[1]); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1); gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, gl.RED, gl.UNSIGNED_BYTE, v); this.filmSeen = (this.filmSeen || 0) + 1; this.filmMix = 0; }
    }

    /* Targets */
    set(values, { jump = false, rate = 2.6 } = {}) {
      const next = { ...BASE, ...values }; for (const k in FIXED) { if (k === 'field' && next.field && next.field !== this.now.field) this.nextField = next.field; else if (values[k] !== undefined && k !== 'field') this.now[k] = values[k]; delete next[k]; }
      if (values.mode && values.mode !== this.mode) this.nextMode = values.mode; delete next.mode; if (values.lon === undefined) next.lon = this.t.lon; this.t = next; this.rate = rate; if (jump) this.jump();
    }
    tweak(values) { for (const k in values) if (k === 'field') { if (values.field !== this.now.field) this.nextField = values.field; else this.nextField = 0; } else if (k in FIXED) this.now[k] = values[k]; else this.t[k] = values[k]; }
    jump() { if (this.nextMode) { this.mode = this.nextMode; this.nextMode = null; } if (this.nextField) { this.now.field = this.nextField; this.nextField = 0; } Object.assign(this.v, this.t); }
    turn(dLon, dLat = 0) { this.v.lon += dLon; this.t.lon += dLon; const lat = clamp(this.t.lat + dLat, -75, 75); this.v.lat += lat - this.t.lat; this.t.lat = lat; }
    resize(W, H, dpr) { this.W = W; this.H = H; this.dpr = dpr; const w = Math.round(W * dpr), h = Math.round(H * dpr); if (this.canvas.width !== w || this.canvas.height !== h) { this.canvas.width = w; this.canvas.height = h; } }
    update(dt) {
      const { v, t } = this; this.time += dt; t.lon += t.spin * dt; v.lon += t.spin * dt;
      while (t.lon - v.lon > 180) v.lon += 360; while (t.lon - v.lon < -180) v.lon -= 360;
      for (const k in t) if (k !== 'spin' && !(this.nextMode && (k === 'air' || k === 'tubes')) && !(this.nextField && k === 'fieldAlpha')) v[k] = Math.abs(t[k] - v[k]) < 1e-5 ? t[k] : ease(v[k], t[k], k === 'curve' ? 2.2 : k === 'reveal' ? 1.6 : this.rate, dt);
      // A change of cells or colour scale fades out first.
      if (this.nextMode) { v.air = ease(v.air, 0, 9, dt); v.tubes = ease(v.tubes, 0, 9, dt); if (Math.max(v.air, v.tubes) < .04) { this.mode = this.nextMode; this.nextMode = null; } }
      if (this.nextField) { v.fieldAlpha = ease(v.fieldAlpha, 0, 9, dt); if (v.fieldAlpha < .04) { this.now.field = this.nextField; this.nextField = 0; } }
      if (v.wind > .01 || v.aloft > .01) this.windStep(dt); if (this.film && !this.film.paused) this.filmStep(dt); this.camera();
    }

    camera() {
      const { v, W, H } = this, aspect = W / H, t = Math.tan(FOV / 2), near = Math.min(1, aspect), round = 1 / Math.sin(Math.atan(v.size * t * near)), flat = Math.max(Math.PI * 1.03 / (t * aspect), Math.PI / 2 * 1.10 / t), k = clamp(v.curve), D0 = Math.exp(lerp(Math.log(flat), Math.log(round), k * k * (3 - 2 * k)));
      const a = v.lat * RAD * k, c = [0, 0, 1 - k], back = M.turnX(-a), tip = v.pitch * RAD, orbit = M.times(M.times(M.move(0, 0, -(D0 - 1)), M.turnX(-tip)), M.move(0, 0, -1)), view = M.times(M.times(orbit, M.turnX(a)), M.move(-c[0], -c[1], -c[2])), lens = M.lens(FOV, aspect, Math.max(.05, D0 - 1.75), D0 + 3.5), dir = p => M.apply(back, M.apply(M.turnX(tip), p)).slice(0, 3);
      this.VP = M.times(M.times(M.move(v.x, v.y, 0), lens), view); const o = M.apply(M.turnX(tip), [0, 0, D0 - 1]), e = M.apply(back, [o[0], o[1], o[2] + 1]); this.eye = [e[0] + c[0], e[1] + c[1], e[2] + c[2]]; this.right = [1, 0, 0]; this.up = dir([0, 1, 0]); const f = dir([0, 0, -1]), lx = t * aspect, ly = t; this.lensSize = [lx, ly];
      this.front = [0, 1, 2].map(i => f[i] - this.right[i] * v.x * lx - this.up[i] * v.y * ly); const l = Math.hypot(.52, .50, .69); this.key = dir([-.52 / l, .50 / l, .69 / l]);
      const s = v.sunLon * RAD, d = v.sunLat * RAD; this.sun = [Math.cos(d) * Math.sin(s), Math.sin(d), Math.cos(d) * Math.cos(s)]; this.cells();
      const R = Math.tan(Math.asin(Math.min(.99, 1 / D0))) / t * H / 2; this.radius = R; this.center = [W / 2 * (1 + v.x), H / 2 * (1 - v.y)];
    }
    cells() {
      const { v } = this, s = v.shift * RAD, r = d => d * RAD, m = s * .55, gap = .010, c = [];
      if (this.mode === 'one') { for (let i = 0; i < 4; i++) c.push([gap, r(88.5), TOP.one, 0], [-gap, r(-88.5), TOP.one, 0]); this.show = c.map((_, i) => [v.one, i < 2 ? v.one : 0]); }
      else { const h = [[s + gap, r(30) + m - gap, TOP.hadley, 0], [s - gap, r(-30) + m + gap, TOP.hadley, 0]]; c.push(...h, [r(60) + m * .5 - gap, r(30) + m + gap, TOP.ferrel, 0], [r(-60) + m * .5 + gap, r(-30) + m - gap, TOP.ferrel, 0], [r(60) + m * .5 + gap, r(88.5), TOP.polar, 0], [r(-60) + m * .5 - gap, r(-88.5), TOP.polar, 0], ...h); this.show = [v.hadley, v.hadley, v.ferrel, v.ferrel, v.polar, v.polar, v.hadley, v.hadley].map((a, i) => [a, i < 6 ? a : 0]); }
      this.cellList = c;
    }
    direction(lon, lat) { const k = Math.max(this.v.curve, .001), l = (((lon - this.v.lon + 180) % 360 + 360) % 360 - 180) * RAD, p = lat * RAD; return [Math.cos(k * p) * Math.sin(k * l), Math.sin(k * p), Math.cos(k * p) * Math.cos(k * l)]; }
    /* Screen position of a point on or above the ground; `front` is false when the globe hides it. */
    project(lon, lat, h = 0) {
      const k = Math.max(this.v.curve, .001), n = this.direction(lon, lat), p = [n[0] * (1 / k + h), n[1] * (1 / k + h), n[2] * (1 / k + h) + 1 - 1 / k], c = M.apply(this.VP, p), e = this.eye; let front = true;
      if (k > .5) { const d = [p[0] - e[0], p[1] - e[1], p[2] - e[2]], A = d[0] ** 2 + d[1] ** 2 + d[2] ** 2, B = d[0] * e[0] + d[1] * e[1] + d[2] * e[2], C = e[0] ** 2 + e[1] ** 2 + e[2] ** 2 - .997, q = B * B - A * C; front = q <= 0 || (-B - Math.sqrt(q)) / A > .999; }
      return { x: (c[0] + 1) / 2 * this.W, y: (1 - c[1]) / 2 * this.H, front, face: (n[0] * (e[0] - p[0]) + n[1] * (e[1] - p[1]) + n[2] * (e[2] - p[2])) / Math.hypot(e[0] - p[0], e[1] - p[1], e[2] - p[2]) };
    }
    /* Whether a 30° block can be seen from here. */
    inView(lon, lat) { if (this.v.curve < .9) return true; const n = this.direction(lon, lat), e = this.eye, d = Math.hypot(...e); return Math.acos(clamp((n[0] * e[0] + n[1] * e[1] + n[2] * e[2]) / d, -1, 1)) < Math.acos(Math.min(1, 1 / d)) + .5; }
    /* Longitude and latitude under a screen point, or null outside the map. */
    pick(px, py) {
      const x = px / this.W * 2 - 1, y = 1 - py / this.H * 2, [lx, ly] = this.lensSize, e = this.eye, d = [0, 1, 2].map(i => this.front[i] + this.right[i] * x * lx + this.up[i] * y * ly); let l, p;
      if (this.v.curve > .5) { const A = d[0] ** 2 + d[1] ** 2 + d[2] ** 2, B = d[0] * e[0] + d[1] * e[1] + d[2] * e[2], C = e[0] ** 2 + e[1] ** 2 + e[2] ** 2 - 1, q = B * B - A * C; if (q < 0) return null; const t = (-B - Math.sqrt(q)) / A, n = [0, 1, 2].map(i => e[i] + d[i] * t); p = Math.asin(clamp(n[1], -1, 1)); l = Math.atan2(n[0], n[2]); }
      else { const t = (1 - e[2]) / d[2]; l = e[0] + d[0] * t; p = e[1] + d[1] * t; if (Math.abs(l) > Math.PI || Math.abs(p) > Math.PI / 2) return null; }
      return [(((l / RAD + this.v.lon + 180) % 360) + 360) % 360 - 180, p / RAD];
    }
    /* A point on the centre line of one cell in the cross-section at the edge of the globe. s runs from 0 at the foot of the rising air. */
    cellPoint(slot, s, side = 1, out = 0) {
      const c = this.cellList[slot], W = Math.abs(c[1] - c[0]) - .05, h0 = .032, h1 = c[2] - .012, r = Math.min(.085, .44 * (c[2] - .044)), a = h1 - h0 - 2 * r, b = W - 2 * r, q = Math.PI / 2 * r, P = 2 * (a + b) + 4 * q; let u = ((s % 1) + 1) % 1 * P, x, h;
      if (u < a) { x = 0; h = h0 + r + u; } else if ((u -= a) < q) { x = r - r * Math.cos(u / r); h = h1 - r + r * Math.sin(u / r); } else if ((u -= q) < b) { x = r + u; h = h1; } else if ((u -= b) < q) { x = W - r + r * Math.sin(u / r); h = h1 - r + r * Math.cos(u / r); } else if ((u -= q) < a) { x = W; h = h1 - r - u; } else if ((u -= a) < q) { x = W - r + r * Math.cos(u / r); h = h0 + r - r * Math.sin(u / r); } else if ((u -= q) < b) { x = W - r - u; h = h0; } else { u -= b; x = r - r * Math.sin(u / r); h = h0 + r - r * Math.cos(u / r); }
      const phi = c[0] + Math.sign(c[1] - c[0]) * (x + .025); return { ...this.project(this.v.lon + side * 90, phi / RAD, h + out), lat: phi / RAD, h };
    }

    /* How far round the loop the air has come at the end of each branch: up, across, down, back. */
    branches(slot = 0) { const c = this.cellList[slot], W = Math.abs(c[1] - c[0]) - .05, H = c[2] - .044, r = Math.min(.085, .44 * H), a = H - 2 * r, b = W - 2 * r, q = Math.PI / 2 * r, P = 2 * (a + b) + 4 * q; return [(a + q) / P, (a + 1.6 * q + b) / P, (2 * a + 2.8 * q + b) / P, 1]; }

    /* Wind */
    windSetup() {
      const n = this.windN = 2600, len = this.windLen = 26; this.windTex = this.g.floats(n, len + 1); this.windNow = new Float32Array(n * 4); this.windAge = new Float32Array(n); this.windLife = new Float32Array(n); this.windHead = 0; this.windClock = 0; this.rnd = random(5);
      for (let i = 0; i < n; i++) { this.windPlace(i); this.windAge[i] = this.rnd() * this.windLife[i]; } for (let k = 0; k <= len; k++) this.g.row(this.windTex, k, n, this.windNow);
    }
    windPlace(i) { const r = this.rnd, w = this.windNow, box = this.windBox; let lat, lon; if (box) { lon = lerp(box[0], box[1], r()); lat = lerp(box[2], box[3], r()); } else { lon = r() * 360 - 180; lat = Math.asin(r() * 1.99 - .995) / RAD; } if (this.v.aloft > .5 && D.J) for (let k = 0; k < 7 && Math.hypot(D.sample(D.J, lon, lat, 0, 0) - 128, D.sample(D.J, lon, lat, 0, 1) - 128) / 1.4 < 14 + r() * 40; k++) { lon = r() * 360 - 180; lat = Math.asin(r() * 1.99 - .995) / RAD; } w[i * 4] = lon * RAD; w[i * 4 + 1] = lat * RAD; w[i * 4 + 2] = 0; w[i * 4 + 3] = 0; this.windAge[i] = 0; this.windLife[i] = 2.4 + r() * 3.4; this.windFresh?.push(i); }
    /* Idealised belts: towards low pressure, turned by the rotation of the earth. */
    beltWind(lat, rot = this.v.rot, shift = this.v.shift) {
      const eq = shift, a = lat - eq, h = Math.sign(a) || 1, d = Math.abs(a), edges = [0, 30, 60, 90].map((e, i) => Math.abs(e - [1, .45, .7, 0][i] * shift * h)); edges[0] = 0; const k = d < edges[1] ? 0 : d < edges[2] ? 1 : 2, x = (d - edges[k]) / Math.max(1, edges[k + 1] - edges[k]), m = Math.sin(Math.PI * clamp(x)) ** .6;
      const [u, v] = [[-6.4, -4.6], [7.2, 4.4], [-5.4, -3.8]][k], still = 1 - rot * .12; return [u * m * rot, v * m * h * still];
    }
    realWind(lon, lat, month = this.v.month) { if (this.windYear) return [0, 1].map(c => (D.sample(D.WY, lon, lat, 0, c) - 128) / 8); const m = ((month % 12) + 12) % 12, a = Math.floor(m), b = (a + 1) % 12, f = m - a, g = c => (lerp(D.sample(D.W, lon, lat, a, c), D.sample(D.W, lon, lat, b, c), f) - 128) / 8; return [g(0), g(1)]; }
    windStep(dt) {
      const { v, windNow: w, windN: n } = this, real = D.W ? v.real : 0, aloft = v.aloft, k = .019, high = aloft > .5 && D.J, fast = high ? 55 : 11; this.windFresh = [];
      for (let i = 0; i < n; i++) {
        const o = i * 4, lon = w[o] / RAD, lat = w[o + 1] / RAD; let u = 0, s = 0;
        if (high) { u = (D.sample(D.J, lon, lat, 0, 0) - 128) / 1.4; s = (D.sample(D.J, lon, lat, 0, 1) - 128) / 1.4; }
        else { if (real < 1) { const a = this.beltWind(lat); u += a[0] * (1 - real); s += a[1] * (1 - real); } if (real > 0) { const a = this.realWind(lon, lat); u += a[0] * real; s += a[1] * real; } }
        const speed = Math.hypot(u, s), c = high ? .0034 : k; w[o + 1] += s * c * dt; w[o] += u * c * dt / Math.max(.18, Math.cos(w[o + 1])); this.windAge[i] += dt; const q = this.windAge[i], L = this.windLife[i]; w[o + 2] = clamp(q / .5) * clamp((L - q) / .7); w[o + 3] = clamp(speed / fast) * (u < 0 ? -1 : 1);
        if (q > L || Math.abs(w[o + 1]) > 1.555) this.windPlace(i);
      }
      this.windClock += dt; let write = false; while (this.windClock > 1 / 30) { this.windClock -= 1 / 30; this.windHead = (this.windHead + 1) % this.windLen; write = true; }
      if (write) this.g.row(this.windTex, this.windHead, n, w); this.g.row(this.windTex, this.windLen, n, w);
      // New particles must not drag a line across the map from where the old one died.
      if (this.windFresh.length) { const gl = this.g.gl, col = new Float32Array((this.windLen + 1) * 4); gl.activeTexture(gl.TEXTURE0 + 15); gl.bindTexture(gl.TEXTURE_2D, this.windTex); for (const i of this.windFresh) { for (let j = 0; j <= this.windLen; j++) col.set(w.subarray(i * 4, i * 4 + 4), j * 4); gl.texSubImage2D(gl.TEXTURE_2D, 0, i, 0, 1, this.windLen + 1, gl.RGBA, gl.FLOAT, col); } }
    }

    plantTrees() {
      const N = 27000, spots = {}, r = random(9), gold = Math.PI * (3 - Math.sqrt(5)); for (let i = 0; i < N; i++) {
        const z = 1 - 2 * (i + .5) / N, lat = Math.asin(z) / RAD + (r() - .5) * .9, lon = ((i * gold / RAD + (r() - .5) * 1.1) % 360 + 540) % 360 - 180, at = (y, x) => D.zones.data[clamp(Math.floor((90 - y) / 180 * D.zones.height), 0, D.zones.height - 1) * D.zones.width + Math.floor(((x + 180) / 360 % 1 + 1) % 1 * D.zones.width)], k = at(lat, lon); if (!PLANTS[k] || at(lat + .6, lon) !== k || at(lat - .6, lon) !== k) continue; if (r() > { 1: 1, 2: .34, 3: .26, 4: .72, 5: .5, 6: .72, 7: .8, 8: .3 }[k]) continue;
        const tone = .84 + r() * .32; (spots[`${k},${Math.floor((lon + 180) / 30)},${Math.floor((lat + 90) / 30)}`] ||= []).push([lon * RAD, lat * RAD, .0205 * PLANTS[k][0] * (.78 + r() * .44), r(), r() * TAU, tone, tone * (.96 + r() * .08), tone]);
      }
      this.plants = Object.entries(spots).map(([key, list]) => { const k = key.split(',')[0], [pos, nor, col, idx] = PLANTS[k][1]; return { kind: Number(k), n: list.length, middle: [0, 1].map(i => list.reduce((s, a) => s + a[i], 0) / list.length / RAD), mesh: this.g.mesh([[pos, 3], [nor, 3], [col, 3]], idx, [[new Float32Array(list.flatMap(a => a.slice(0, 4))), 4], [new Float32Array(list.flatMap(a => a.slice(4))), 4]]) }; });
    }
    height(lon, lat) { const p = D['andes-relief']; if (!p) return 0; const x = (lon - ANDES[0]) / (ANDES[2] - ANDES[0]), y = (ANDES[1] - lat) / (ANDES[1] - ANDES[3]); if (x < 0 || x > 1 || y < 0 || y > 1) return 0; return Math.max(0, (p.data[Math.min(p.height - 1, Math.floor(y * p.height)) * p.width + Math.min(p.width - 1, Math.floor(x * p.width))] / 255 - .125) / .875) ** 2 * this.v.lift; }

    drawPuffs(common) {
      const { v, g } = this, gl = g.gl, sets = { low: v.cloudsLow, mid: v.cloudsMid, east: v.east, west: v.west }; if (Math.max(...Object.values(sets)) < .01) return; const e = this.eye, list = [], s = v.shift * RAD;
      for (const p of this.puffList) { const a = sets[p.set]; if (a < .01) continue; const grow = LS.smooth(p.o * .5, p.o * .5 + .5, a); if (grow < .02) continue; const lat = p.lat + (p.set === 'low' ? s : p.set === 'mid' ? s * .28 : 0), base = p.set === 'east' || p.set === 'west' ? p.ground * v.lift : 0, h = base + p.h * (.35 + .65 * grow), n = this.direction(p.lon / RAD, lat / RAD), k = Math.max(v.curve, .001), q = [n[0] * (1 / k + h), n[1] * (1 / k + h), n[2] * (1 / k + h) + 1 - 1 / k]; list.push([(q[0] - e[0]) ** 2 + (q[1] - e[1]) ** 2 + (q[2] - e[2]) ** 2, p, lat, h, grow]); }
      list.sort((a, b) => b[0] - a[0]); const buf = new Float32Array(list.length * 8); list.forEach(([, p, lat, h, grow], i) => buf.set([p.lon, lat, h, p.r * (.4 + .6 * grow) * (1 + .03 * Math.sin(this.time * .7 + p.turn * 9)), Math.min(1, a4(sets[p.set]) * p.a), p.shade, p.turn + this.time * .02, p.light], i * 8));
      gl.bindBuffer(gl.ARRAY_BUFFER, this.puffBuffer); gl.bufferData(gl.ARRAY_BUFFER, buf, gl.DYNAMIC_DRAW); g.use(this.p.puffs, common, { uPuff: this.tex.puff, uCamX: this.right, uCamY: this.up }); gl.bindVertexArray(this.puffVao); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, list.length); gl.bindVertexArray(null);
    }

    draw() {
      if (this.lost) return; const { g, v, p, tex, now } = this, gl = g.gl, T = k => tex[k] || this.blank, film = v.film > .02 && this.filmSeen > 1; if (!this.VP) this.camera();
      gl.viewport(0, 0, this.canvas.width, this.canvas.height); gl.clearColor(.03, .06, .11, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      const c = { uVP: this.VP, uEye: this.eye, uKey: this.key, uView: v.lon * RAD, uCurve: v.curve, uTime: this.time, uPixel: [this.W / 2, this.H / 2] }, sun = { uSun: this.sun, uSunMix: v.sunMix };
      const patch = v.patch > .5 && tex.andes && tex['andes-relief'], cloudA = film ? this.filmTex[0] : tex.clouds || this.blankGray, cloudB = film ? this.filmTex[1] : tex.clouds || this.blankGray, cloud = { uCloudA: cloudA, uCloudB: cloudB, uFilm: film ? this.filmMix : 0, uClouds: tex.clouds ? v.clouds : 0 };
      const month = ((v.month % 12) + 12) % 12, q = Math.floor(month / 3), haveSeason = tex['season-' + q] && tex['season-' + (q + 1) % 4], fieldTex = { 1: 'radiation', 2: 'radiation', 3: 'temperature', 4: 'rain', 5: 'rain-year' }[now.field], fieldAlpha = tex[fieldTex] ? v.fieldAlpha : 0, glint = lerp(1, .16, LS.smooth(.85, 1.5, v.size));
      const s = this.sun, hit = lat => { const l = v.sunLon * RAD; return [Math.cos(lat) * Math.sin(l), Math.sin(lat), Math.cos(lat) * Math.cos(l)]; }, beams = [[...hit(0), v.beamA], [...hit(v.beamLat * RAD), v.beamB]]; this.beamHit = beams;
      // Space
      gl.disable(gl.DEPTH_TEST); const mid = M.apply(this.VP, [s[0] * 3.4, s[1] * 3.4, s[2] * 3.4]); g.use(p.sky, c, sun, { uRight: this.right, uUp: this.up, uFront: this.front, uLens: this.lensSize, uGlow: LS.smooth(.8, 1, v.curve), uSpin: -v.lon * RAD * .35, uDisc: this.discAt ? [...this.discAt, v.disc] : [mid[0], mid[1], .16, v.disc] }); g.gl.bindVertexArray(g.none); gl.drawArrays(gl.TRIANGLES, 0, 3);
      // Ground
      gl.enable(gl.DEPTH_TEST); gl.depthMask(true); gl.enable(gl.CULL_FACE); gl.cullFace(gl.BACK);
      g.use(p.surface, c, sun, cloud, { uEarth: T('earth'), uSeasonA: T('season-' + q), uSeasonB: T('season-' + (q + 1) % 4), uSeason: LS.smooth(0, 1, month / 3 - q), uSeasonMix: haveSeason ? v.season : 0, uRelief: tex.relief || this.blankGray, uZones: tex.zones || this.blankGray, uRamp: tex.ramp, uRadiation: T('radiation'), uRainYear: tex['rain-year'] || this.blankGray, uTemp: tex.temperature || this.blankLayers, uRain: tex.rain || this.blankLayers, uBeam: beams, uBeamSize: .13, uMonth: month, uField: now.field, uFieldAlpha: fieldAlpha, uZoneAlpha: tex.zones ? v.zones : 0, uZoneColor: ZONES, uPick: now.pick, uPickMix: v.pickMix, uGrid: v.grid, uFade: v.fade, uGlint: glint, uHole: patch ? [ANDES[0] + .2, ANDES[2] - .2, ANDES[1] - .2, ANDES[3] + .2] : [0, 0, 0, 0], uBelt: [...now.belts, v.belt] }); this.globe.draw();
      if (patch) { gl.disable(gl.CULL_FACE); g.use(p.patch, c, { uImage: T('andes'), uEarth: T('earth'), uHeights: tex['andes-relief'], uRainYear: tex['rain-year'] || this.blankGray, uRamp: tex.ramp, uBox: ANDES, uLift: v.lift, uFieldAlpha: now.field === 5 ? fieldAlpha : 0, uGrid: v.grid, uFade: v.fade, uGlint: glint }); this.patch.draw(); }
      gl.disable(gl.CULL_FACE);
      if (v.trees > .01 && this.plants) for (const k of this.plants) { if (!this.inView(...k.middle)) continue; g.use(p.trees, c, { uGrow: v.trees, uPick: now.pick, uPickMix: v.treePick, uKind: k.kind, uLift: patch ? v.lift : 0, uSize: 1, uBox: ANDES, uHeights: tex['andes-relief'] || this.blankGray }); k.mesh.draw(k.n); }
      // Arrows
      const cells = { uCells: this.cellList, uShow: this.show }; gl.enable(gl.CULL_FACE);
      if (v.tubes > .01) { const one = this.mode === 'one'; g.use(p.arrow, c, cells, { uKind: 0, uSize: .021, uAlpha: v.tubes, uTurn: .11, uReveal: v.reveal, uSheen: 0, uRot: 0 }); (one ? this.arrowsOne : this.arrowsThree).draw((one ? this.listOne : this.listThree).length); }
      [v.trades, v.westerlies, v.easterlies, v.heat].forEach((a, i) => { if (a < .01) return; g.use(p.arrow, c, cells, { uKind: 1, uSize: .0215, uAlpha: a, uTurn: .16, uReveal: 1, uSheen: 1, uRot: v.rot, uTint: BELTS }); this.belts[i].mesh.draw(this.belts[i].n); }); gl.disable(gl.CULL_FACE);
      gl.depthMask(false);
      if (cloud.uClouds > .01) { gl.enable(gl.CULL_FACE); g.use(p.clouds, c, sun, cloud); this.globe.draw(); gl.disable(gl.CULL_FACE); }
      const px = clamp(Math.min(this.W, this.H) / 640, .62, 1.7);
      if (v.wind > .01 || v.aloft > .01) { const high = v.aloft > .5; g.use(p.wind, c, { uTrail: this.windTex, uHead: this.windHead, uLength: this.windLen, uSize: lerp(2.15, 1.75, v.curve) * px, uAlpha: Math.max(v.wind, v.aloft) * .95, uHeight: high ? .045 : .010, uWay: high ? 0 : v.real, uSwell: high ? .9 : 0, uSlow: high ? [.42, .66, 1] : [.80, .92, 1], uFast: high ? [1, .52, .84] : [1, 1, 1] }); g.strip(this.windLen * 2, this.windN); }
      if (v.air > .01) { g.use(p.air, c, cells, { uTurn: .13, uBend: v.bend, uSpread: 1, uReveal: v.reveal, uSize: 2.5 * px, uAlpha: v.air }); g.strip(28, this.mode === 'one' ? 2200 : 2600); }
      if (Math.max(v.east, v.west) > .01 && tex['andes-relief']) { g.use(p.crossing, c, { uBox: ANDES, uCrest: CREST, uHeights: tex['andes-relief'], uLift: v.lift, uAlpha: 1, uSize: 2.3 * px, uTurn: .085, uSides: [v.east, v.west] }); g.strip(32, 1100); }
      this.drawPuffs(c);
      if (v.rain > .01) { const s1 = v.shift * RAD; g.use(p.rain, c, { uRings: [[s1, 0, v.cloudsLow, 24], [s1, 0, v.cloudsLow, 24], [60 * RAD + s1 * .28, 0, v.cloudsMid, 13], [-60 * RAD + s1 * .28, 0, v.cloudsMid, 13]], uAlpha: v.rain * .8 }); g.strip(4, 2600); }
      for (const b of beams) if (b[3] > .01) { gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); g.use(p.beam, c, { uBeam: b, uSun: s, uBeamSize: .13, uReach: 3.2 }); this.tube.draw(); }
      gl.depthMask(true); gl.bindVertexArray(null);
    }
  }
  const a4 = a => LS.smooth(0, .35, a), ZONES = D.zoneColors.map(c => c.map(x => x / 255)), BELTS = [[1, .66, .20], [.36, .84, .72], [.72, .66, 1], [1, .42, .22]];

  // Lanes of air over South America: start and end longitude, latitude, width; longitude of the crest, drift in latitude, unused, side.
  const crest = lat => { const k = [[14, -76], [4, -76], [-6, -78.2], [-13, -73.5], [-17, -69.6], [-22, -67.6], [-30, -69.8], [-38, -71.2], [-47, -72.9], [-56, -70]]; let i = 0; while (i < k.length - 2 && lat < k[i + 1][0]) i++; return lerp(k[i][1], k[i + 1][1], clamp((k[i][0] - lat) / (k[i][0] - k[i + 1][0]))); };
  const CREST = Array.from({ length: 16 }, (_, i) => crest(14 - i * 4.8));

  function makePuffs() {
    const r = random(21), out = [];
    const tower = (set, lon, lat, size, tall, count, shade, ground = 0) => { for (let j = 0; j < count; j++) { const t = ((j + r() * .7) / count) ** 1.25, wide = 1 - .62 * t + (t > .82 && tall > 1.3 ? .34 : 0), a = r() * TAU, d = Math.sqrt(r()) * wide * size, x = Math.cos(a) * d, y = Math.sin(a) * d; out.push({ set, lon: lon + x / Math.cos(lat), lat: lat + y * .7, h: size * .95 + t * tall * size * 1.5, r: size * (.66 - .20 * t) * (.8 + r() * .45), a: .9, shade, light: clamp(.30 + .62 * t - .28 * x / size + (r() - .5) * .14), turn: r() * TAU, o: .4 * t + r() * .45, ground }); } };
    for (let i = 0; i < 24; i++) tower('low', (i + .5) / 24 * TAU - Math.PI + (r() - .5) * .09, (r() - .5) * .07, 0.047 + r() * .020, 1.2 + r() * .5, 26, .9);
    for (const h of [1, -1]) for (let i = 0; i < 13; i++) tower('mid', (i + .5) / 13 * TAU - Math.PI + (r() - .5) * .12, h * (60 + (r() - .5) * 4) * RAD, .042 + r() * .018, .75 + r() * .3, 20, .85);
    // Clouds on the side of the Andes that faces the wind.
    for (let i = 0; i < 20; i++) { const lat = 4 - i * 1.15, lon = crest(lat) + 2.4 + r() * 2.4; tower('east', lon * RAD, lat * RAD, .024 + r() * .010, .8, 16, .9, .20); }
    for (let i = 0; i < 9; i++) { const lat = -1 - r() * 9, lon = -70 + r() * 14; tower('east', lon * RAD, lat * RAD, .018 + r() * .010, .9, 13, .8, 0); }
    for (let i = 0; i < 16; i++) { const lat = -37.5 - i * 1.05, lon = crest(lat) - 1.0 - r() * 1.7; tower('west', lon * RAD, lat * RAD, .020 + r() * .009, .75, 15, .9, .10); }
    for (const p of out) if (p.set === 'east' || p.set === 'west') p.h += .010; return out;
  }
  /* One puff: a soft, slightly ragged ball. Red carries cover, green a little internal relief. */
  function puffImage() {
    const n = 128, data = new Uint8Array(n * n * 3), r = random(4), g = Array.from({ length: 4 }, (_, o) => { const s = 5 << o; return { s, v: Float32Array.from({ length: (s + 1) ** 2 }, r) }; });
    const noise = (x, y) => g.reduce((sum, { s, v }, o) => { const X = x * s, Y = y * s, i = Math.floor(X), j = Math.floor(Y), f = LS.smooth(0, 1, X - i), h = LS.smooth(0, 1, Y - j), at = (a, b) => v[Math.min(b, s) * (s + 1) + Math.min(a, s)]; return sum + ((at(i, j) * (1 - f) + at(i + 1, j) * f) * (1 - h) + (at(i, j + 1) * (1 - f) + at(i + 1, j + 1) * f) * h) * .5 ** o; }, 0) / 1.875;
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const u = (x + .5) / n * 2 - 1, v = (y + .5) / n * 2 - 1, k = noise((x + .5) / n * .98, (y + .5) / n * .98), d = Math.hypot(u, v) + (k - .5) * .38, o = (y * n + x) * 3, rim = LS.smooth(1, .86, Math.hypot(u, v)); data[o] = 255 * LS.smooth(.92, .38, d) * rim; data[o + 1] = 255 * k; } return { data, width: n, height: n };
  }
  /* Colour scales: absorbed sunlight, net radiation, temperature, precipitation. */
  const SCALES = LS.scales = [
    [[0, 30, 28, 74], [.20, 78, 44, 132], [.42, 176, 58, 110], [.62, 236, 108, 62], [.80, 255, 184, 60], [1, 255, 238, 120]],
    [[0, 26, 74, 158], [.28, 88, 146, 212], [.46, 206, 224, 236], [.5, 240, 238, 230], [.56, 250, 216, 176], [.74, 238, 128, 66], [1, 186, 44, 34]],
    [[0, 58, 48, 140], [.25, 54, 110, 196], [.45, 116, 190, 226], [.56, 226, 238, 222], [.68, 252, 222, 128], [.82, 244, 146, 66], [1, 184, 40, 40]],
    [[0, 240, 218, 164], [.14, 236, 216, 156], [.26, 214, 222, 158], [.40, 134, 200, 158], [.56, 52, 158, 172], [.74, 30, 98, 172], [1, 40, 40, 122]]
  ];
  LS.scale = (row, x) => { const s = SCALES[row]; let i = 0; while (i < s.length - 2 && x > s[i + 1][0]) i++; const f = clamp((x - s[i][0]) / (s[i + 1][0] - s[i][0])); return [1, 2, 3].map(k => lerp(s[i][k], s[i + 1][k], f)); };
  function ramps() { const data = new Uint8Array(256 * 8 * 3); for (let y = 0; y < 8; y++) for (let x = 0; x < 256; x++) data.set(LS.scale(Math.min(y, 3), x / 255), (y * 256 + x) * 3); return { data, width: 256, height: 8 }; }
  Object.assign(LS, { Earth, RAD, crest });
})();
