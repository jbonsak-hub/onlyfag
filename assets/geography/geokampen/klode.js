/* Spillbrettet: den samme globusen som på geografiforsiden, med et tegnelag for grenser, land, nåler og ruter.
   Globusen dekker hele flaten. `felt` sier hvor mye av kanten som er dekket av kort, og sentrum flyttes etter det.
   Uten WebGL 2 tegnes landene flatt i tegnelaget, og alt annet virker likt. */
import { flight, turn } from '../physical-globe/camera.js?v=g50';
const RAD = Math.PI / 180, TAU = 2 * Math.PI, klem = (v, a, b) => Math.max(a, Math.min(b, v)), glatt = t => t * t * (3 - 2 * t), ut3 = t => 1 - (1 - t) ** 3;
const ANDEL = .3728, MAKS = 2400, MAKS_DETALJ = 4800;
export const vek = (lon, lat) => { const c = Math.cos(lat * RAD); return [c * Math.cos(lon * RAD), c * Math.sin(lon * RAD), Math.sin(lat * RAD)]; };
export const vinkel = (a, b) => { const x = Math.sin((b.lat - a.lat) * RAD / 2), y = Math.sin((b.lon - a.lon) * RAD / 2); return 2 * Math.asin(Math.min(1, Math.sqrt(x * x + Math.cos(a.lat * RAD) * Math.cos(b.lat * RAD) * y * y))); };
export const km = (a, b) => vinkel(a, b) * 6371;
// Tar bort punkter som ikke synes. Toleransen er i jordradier.
function tynn(v, tol) {
  const n = v.length / 3; if (n < 4) return v; const b = new Uint8Array(n); b[0] = b[n - 1] = 1; const st = [[0, n - 1]];
  if (Math.abs(v[0] - v[n * 3 - 3]) + Math.abs(v[1] - v[n * 3 - 2]) + Math.abs(v[2] - v[n * 3 - 1]) < 1e-9) { const m = n >> 1; b[m] = 1; st.splice(0, 1, [0, m], [m, n - 1]); }
  while (st.length) {
    const [i, j] = st.pop(), x = v[i * 3], y = v[i * 3 + 1], z = v[i * 3 + 2], dx = v[j * 3] - x, dy = v[j * 3 + 1] - y, dz = v[j * 3 + 2] - z, d = dx * dx + dy * dy + dz * dz; let m = tol * tol, k = 0;
    for (let p = i + 1; p < j; p++) { const a = v[p * 3] - x, e = v[p * 3 + 1] - y, f = v[p * 3 + 2] - z, t = d ? klem((a * dx + e * dy + f * dz) / d, 0, 1) : 0, q = (a - t * dx) ** 2 + (e - t * dy) ** 2 + (f - t * dz) ** 2; if (q > m) { m = q; k = p; } }
    if (k) { b[k] = 1; st.push([i, k], [k, j]); }
  }
  const o = []; for (let i = 0; i < n; i++) if (b[i]) o.push(v[i * 3], v[i * 3 + 1], v[i * 3 + 2]); return new Float32Array(o);
}
const TOL = [0, .0011, .00016]; // jordradier: grovt, middels, fullt
// En strek eller ring med tre detaljnivåer og en omsluttende kule.
export class Strek {
  constructor(ll) {
    for (let i = 2; i < ll.length; i += 2) { while (ll[i] - ll[i - 2] > 180) ll[i] -= 360; while (ll[i] - ll[i - 2] < -180) ll[i] += 360; } // over datolinja
    const v = []; let px, py; // tettere punkter på lange rette stykker, så de følger kula
    for (let i = 0; i < ll.length; i += 2) { const x = ll[i], y = ll[i + 1]; if (i) { const n = Math.ceil(Math.max(Math.abs(x - px), Math.abs(y - py)) / 2.5); for (let k = 1; k < n; k++) v.push(...vek(px + (x - px) * k / n, py + (y - py) * k / n)); } v.push(...vek(x, y)); px = x; py = y; }
    this.ll = ll; this.full = new Float32Array(v); let cx = 0, cy = 0, cz = 0; for (let i = 0; i < v.length; i += 3) { cx += v[i]; cy += v[i + 1]; cz += v[i + 2]; } const l = Math.hypot(cx, cy, cz) || 1; this.c = [cx / l, cy / l, cz / l];
    let r = 0; for (let i = 0; i < v.length; i += 3) r = Math.max(r, (v[i] - this.c[0]) ** 2 + (v[i + 1] - this.c[1]) ** 2 + (v[i + 2] - this.c[2]) ** 2); this.r = Math.sqrt(r);
  }
  niva(R) { if (R > 5200) return this.full; const k = R > 760 ? 2 : 1; return (this['n' + k] ??= tynn(this.full, TOL[k])); }
}
const inni = (r, x, y) => { let p = false; for (let i = 0, j = r.length - 2; i < r.length; j = i, i += 2) if ((r[i + 1] > y) !== (r[j + 1] > y) && x < (r[j] - r[i]) * (y - r[i + 1]) / (r[j + 1] - r[i + 1]) + r[i]) p = !p; return p; };

/* Former: { flater: [[ytre, hull …], …], strek, midt: {lat, lon}, vidde } der hver ring er en Strek. */
function lagForm(flater, midt) {
  const f = { flater, midt }; let stor = null, m = -1; for (const p of flater) { const r = p[0].r; if (r > m) { m = r; stor = p[0]; } }
  if (stor) { f.stor = stor; f.midt ||= { lat: Math.asin(stor.c[2]) / RAD, lon: Math.atan2(stor.c[1], stor.c[0]) / RAD }; f.vidde = 2 * Math.asin(Math.min(1, stor.r / 2)); }
  f.boks = flater.map(p => { let a = 999, b = -999, c = 999, d = -999; const l = p[0].ll; for (let i = 0; i < l.length; i += 2) { a = Math.min(a, l[i]); b = Math.max(b, l[i]); c = Math.min(c, l[i + 1]); d = Math.max(d, l[i + 1]); } return [a, b, c, d]; });
  return f;
}
export const iForm = (f, lon, lat) => f.flater.some((p, i) => { const [a, b, c, d] = f.boks[i]; if (lat < c || lat > d) return false; return [lon, lon - 360, lon + 360].some(x => x >= a && x <= b && inni(p[0].ll, x, lat) && !p.slice(1).some(h => [x, x - 360, x + 360].some(y => inni(h.ll, y, lat)))); });

export function lesLand(j) {
  const { scale: [sx, sy], translate: [tx, ty] } = j.transform, buer = j.arcs.map(a => { let x = 0, y = 0; const o = new Float64Array(a.length * 2); a.forEach(([dx, dy], i) => { x += dx; y += dy; o[i * 2] = x * sx + tx; o[i * 2 + 1] = y * sy + ty; }); return o; });
  const brukt = new Map(), ring = refs => { const o = []; for (const r of refs) { const n = r < 0 ? ~r : r, b = buer[n]; brukt.set(n, (brukt.get(n) || 0) + 1); if (r >= 0) for (let i = o.length ? 2 : 0; i < b.length; i++) o.push(b[i]); else for (let i = b.length - (o.length ? 4 : 2); i >= 0; i -= 2) o.push(b[i], b[i + 1]); } return new Strek(o); };
  const les = g => !g.a ? [] : (g.e ? [g.a] : g.a).map(p => p.map(ring));
  const land = j.land.map((l, i) => ({ ...l, a: undefined, nr: i, ...lagForm(les(l), l.a ? null : { lat: l.m[1], lon: l.m[0] }) })), andre = j.andre.map(l => ({ navn: l.n, ...lagForm(les(l)) }));
  for (const l of land) l.senter = l.midt; // Navn og nåler bruker det oppgitte midtpunktet
  for (const l of land) l.punkt = { lat: l.m[1], lon: l.m[0] };
  return { land, andre, grenser: [...brukt].filter(([, n]) => n > 1).map(([n]) => new Strek(buer[n].slice())) };
}
// Elver, innsjøer, hav, fjellkjeder, fylker og delstater. Heltall i titusendels grader, lagret som differanser.
export function lesFormer(j) {
  const pakk = a => { let x = 0, y = 0; const o = new Float64Array(a.length); for (let i = 0; i < a.length; i += 2) { x += a[i]; y += a[i + 1]; o[i] = x / 1e4; o[i + 1] = y / 1e4; } return new Strek(o); };
  return j.map(f => ({ n: f.n, linje: !!f.l, ...lagForm(f.p.map(p => p.map(pakk)), { lat: f.c[1], lon: f.c[0] }) }));
}

export class Klode {
  constructor(el, { verden, klikk, sveip, detalj = false }) {
    Object.assign(this, { el, verden, klikk, sveip, detalj, maks: detalj ? MAKS_DETALJ : MAKS, lat: 22, lon: 12, zoom: 1, felt: { v: 0, t: 0, h: 0, b: 0 }, former: [], farger: new Map(), nåler: [], linjer: [], rolig: matchMedia('(prefers-reduced-motion: reduce)'), grenser: 1, visGrenser: 1, tykk: false, lys: 1, visLys: 1, maske: null, visMaske: 0, laast: false, ramme: null, utsnitt: null });
    this.kart = document.createElement('canvas'); this.lag = document.createElement('canvas'); this.lag.tabIndex = 0; this.lag.setAttribute('role', 'application'); this.lag.setAttribute('aria-label', 'Globus. Dra eller bruk piltastene for å flytte, pluss og minus for å zoome, og Enter for å velge midt i bildet.');
    this.kart.className = 'kl-kart'; this.lag.className = 'kl-lag'; el.append(this.kart, this.lag); this.c = this.lag.getContext('2d'); this.styring();
    this.vakt = new ResizeObserver(() => { this.maal(); this.be(); }); this.vakt.observe(el); this.maal(); this.klar = this.start();
    document.addEventListener('visibilitychange', () => !document.hidden && this.be());
  }
  async start() {
    const gl = new URLSearchParams(location.search).has('utengl') ? null : this.kart.getContext('webgl2', { alpha: true, depth: false, antialias: false, powerPreference: 'high-performance' });
    if (!gl) return this.be();
    try {
      const [{ createTiles }, { composition }, { favourite: f }] = await Promise.all([import('../physical-globe/tiles.js?v=g56'), import('../physical-globe/lab.js?v=g54'), import('../physical-globe/settings.js?v=g39-5450ce57')]);
      this.fliser = createTiles(gl, { canvas: this.kart, radiusFraction: ANDEL, composition, effects: { layers: new Float32Array(f.slice(0, 4).map(v => v / 100)), landStyle: new Float32Array(f.slice(4).map(v => v / 100)), terrainOnly: false }, redraw: () => this.be(), detail: this.detalj });
      this.vedStart?.();
      this.kart.addEventListener('webglcontextlost', e => { e.preventDefault(); this.fliser = null; this.be(); });
    } catch (e) { console.warn('Globusen tegnes uten WebGL 2.', e); }
    this.be();
  }
  // ---- størrelse ----
  maal() {
    const W = this.el.clientWidth, H = this.el.clientHeight; if (!W || !H) return; this.W = W; this.H = H; const f = this.felt;
    this.cx = f.v + (W - f.v - f.h) / 2; this.cy = f.t + (H - f.t - f.b) / 2; this.vb = Math.max(80, W - f.v - f.h); this.vh = Math.max(80, H - f.t - f.b); this.R0 = Math.min(this.vb, this.vh) * .46;
    const hb = Math.ceil(Math.max(this.cx, W - this.cx)), hh = Math.ceil(Math.max(this.cy, H - this.cy)); this.kb = hb * 2; this.kh = hh * 2; const s = this.kart.style; s.left = this.cx - hb + 'px'; s.top = this.cy - hh + 'px'; s.width = this.kb + 'px'; s.height = this.kh + 'px';
    this.dpr = Math.min(2, devicePixelRatio || 1); const b = Math.round(W * this.dpr), h = Math.round(H * this.dpr); if (this.lag.width !== b || this.lag.height !== h) { this.lag.width = b; this.lag.height = h; }
  }
  // Kortene dekker litt av kanten. Sentrum glir til den synlige delen.
  sett(felt, ms = 700) { this.ledig = null; const til = { v: 0, t: 0, h: 0, b: 0, ...felt }; if ('vthb'.split('').every(k => Math.abs(til[k] - (this.feltmaal?.til || this.felt)[k]) < 2)) return; if (this.rolig.matches || !ms || !this.tegnet) { this.felt = til; this.feltmaal = null; this.maal(); } else this.feltmaal = { fra: { ...this.felt }, til, t0: performance.now(), ms }; this.be(); }
  // Når spilleren har zoomet inn og kortet flyttes eller vokser, ligger kartet i ro. `ledig` er det synlige feltet, og sentrum rettes ved neste flytur.
  settStille(felt, ms) { if (!this.brukt || this.zoom < 2.5 || this.reise || this.feltmaal) return this.sett(felt, ms); this.ledig = { v: 0, t: 0, h: 0, b: 0, ...felt }; this.be(); }
  get fri() { return this.ledig || this.felt; }
  // ---- kamera ----
  fly(til, { ms, etter, tak = 1900 } = {}) {
    this.stopp(); this.brukt = false; if (this.ledig) this.sett(this.ledig, ms === 0 ? 0 : 700); const m = { lat: klem(til.lat ?? this.lat, -88, 88), lon: til.lon ?? this.lon, zoom: klem(til.zoom ?? this.zoom, .5, this.maks) }; this.hold(m); this.maalzoom = null;
    if (this.rolig.matches || ms === 0) { Object.assign(this, m); this.be(); etter?.(); return Promise.resolve(); }
    const f = flight({ lat: this.lat, lon: this.lon, zoom: this.zoom }, m, { pace: 460, least: 450, most: tak }); return new Promise(ok => { this.reise = { ...f, ms: ms || f.duration, t0: performance.now(), ferdig: () => { etter?.(); ok(); } }; this.be(); });
  }
  // `ramme` holder kameraet nær ett sted: { lat, lon, h, b, min, maks }, der h og b er halve høyden og bredden i grader. Jo lengre inn man zoomer, desto mer kan kartet flyttes.
  hold(m = this) { const r = this.ramme; if (!r) return m; m.zoom = klem(m.zoom, r.min, r.maks); const a = 1 - r.min / m.zoom + .001, b = r.b * a; m.lat = klem(m.lat, r.lat - r.h * a, r.lat + r.h * a); m.lon = turn(r.lon + klem(turn(m.lon - r.lon), -b, b)); return m; }
  stopp() { const r = this.reise; this.reise = null; this.fart = null; this.maalzoom = null; r?.ferdig(); }
  // Zoomen som gir plass til en vinkel (radianer) fra sentrum og ut.
  plass(v, andel = .8) { return klem(andel * Math.min(this.vb, this.vh) / 2 / (this.R0 * Math.max(1e-5, Math.sin(Math.min(v, 1.35)))), .8, this.maks); }
  // Henter kartet til neste utsnitt mens spilleren leser.
  forhent({ lat, lon, zoom }) { return this.fliser?.prime?.(lat * RAD, lon * RAD, this.R0 * zoom / (Math.min(this.kb, this.kh) * ANDEL)); }
  kmZoom(km) { return klem(Math.min(this.vb, this.vh) * 6371 / km / this.R0, .8, this.maks); }
  tilForm(f, { andel = .62, maks = 60, min = 1 } = {}) { return { ...f.midt, zoom: klem(this.plass(f.vidde || .02, andel), min, maks) }; }
  // Kartutsnittet i hintet. Hele utsnittet får plass i den synlige delen av kartet.
  tilUtsnitt(u, andel = .95) { return { lat: u.lat, lon: u.lon, zoom: klem(andel * 6371 / this.R0 * Math.min(this.vb / u.b, this.vh / u.h), 1, this.maks) }; }
  // Et utsnitt som viser alle punktene. Er de spredt over halve kloden, vises så mye som mulig.
  tilPunkter(p, { andel = .72, maks = 40, min = 1 } = {}) { const s = [0, 0, 0]; for (const q of p) vek(q.lon, q.lat).forEach((v, i) => s[i] += v); const l = Math.hypot(...s); if (l < .02) return { ...p[0], zoom: 1 }; const m = { lat: Math.asin(s[2] / l) / RAD, lon: Math.atan2(s[1], s[0]) / RAD }; return { ...m, zoom: klem(this.plass(Math.max(...p.map(q => vinkel(m, q))), andel), min, maks) }; }
  piksler(a, b) { this.retning(); const p = this.pro(...vek(a.lon, a.lat)), q = this.pro(...vek(b.lon, b.lat)); return Math.hypot(p[0] - q[0], p[1] - q[1]); }
  vis(p, { marg = 60, maks = Math.max(12, this.zoom * 6), min = 1.2, minst = 30, andel = .7 } = {}) {
    this.retning(); const alle = p.every(q => this.synlig(q, marg)), tett = p.length > 1 && Math.max(...p.map(q => this.piksler(p[0], q))) < minst; if (alle && !tett) return Promise.resolve();
    const m = p.length > 1 ? this.tilPunkter(p, { andel: tett ? .25 : andel, maks: 2000, min }) : { ...p[0], zoom: this.zoom }; return this.fly({ ...m, zoom: alle ? Math.max(this.zoom, Math.min(m.zoom, maks)) : Math.min(m.zoom, Math.max(this.zoom, maks)) });
  }
  synlig({ lat, lon }, marg = 26) { const [x, y, z] = this.pro(...vek(lon, lat)), f = this.fri; return z > .12 && x > f.v + marg && x < this.W - f.h - marg && y > f.t + marg && y < this.H - f.b - marg; }
  get skarp() { return !this.fliser || this.fliser.complete; }
  // ---- geometri ----
  retning() { const a = this.lat * RAD, b = this.lon * RAD, sa = Math.sin(a), ca = Math.cos(a), sb = Math.sin(b), cb = Math.cos(b); this.m = [-sb, cb, -sa * cb, -sa * sb, ca, ca * cb, ca * sb, sa]; this.R = this.R0 * this.zoom; }
  pro(x, y, z) { const m = this.m, R = this.R; return [this.cx + (m[0] * x + m[1] * y) * R, this.cy - (m[2] * x + m[3] * y + m[4] * z) * R, m[5] * x + m[6] * y + m[7] * z]; }
  inv(px, py) { const x = (px - this.cx) / this.R, y = (this.cy - py) / this.R, r = x * x + y * y; if (r > 1) return null; const z = Math.sqrt(1 - r), s = Math.sin(this.lat * RAD), c = Math.cos(this.lat * RAD); return { lat: Math.asin(klem(y * c + z * s, -1, 1)) / RAD, lon: turn(this.lon + Math.atan2(x, z * c - y * s) / RAD) }; }
  landVed(p, px, slakk = 13) {
    let best = null, d = slakk; if (px) for (const l of this.verden.land) if (l.k < 2600) { const q = this.pro(...vek(l.punkt.lon, l.punkt.lat)); if (q[2] > .03) { const a = Math.hypot(q[0] - px[0], q[1] - px[1]); if (a < d) { d = a; best = l; } } }
    return best || this.verden.land.find(l => iForm(l, p.lon, p.lat)) || null;
  }
  // ---- styring ----
  styring() {
    const l = this.lag, pk = new Map(); let start = null, flyttet = false, spor = [], tid = 0; const pos = e => { const r = l.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    const midt = () => { const [a, b] = [...pk.values()]; return b ? [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, Math.hypot(a[0] - b[0], a[1] - b[1])] : [a[0], a[1], 0]; };
    l.addEventListener('pointerdown', e => { if (e.button) return; l.setPointerCapture(e.pointerId); if (!pk.size) { start = pos(e); flyttet = false; tid = e.timeStamp; } else flyttet = true; pk.set(e.pointerId, pos(e)); spor = []; if (!this.laast) this.stopp(); this.brukt = true; this.spinn = 0; });
    l.addEventListener('pointermove', e => {
      const p = pos(e); if (!pk.has(e.pointerId)) { if (e.pointerType === 'mouse') this.pek(p); return; }
      if (!flyttet && Math.hypot(p[0] - start[0], p[1] - start[1]) < (e.pointerType === 'mouse' ? 6 : 10)) return; if (!flyttet) { flyttet = true; this.pek(null); } const a = midt(); pk.set(e.pointerId, p); const b = midt(); if (this.laast) return;
      if (a[2] && b[2]) { this.retning(); this.zoomTil(this.zoom * b[2] / a[2], [b[0], b[1]], this.inv(a[0], a[1])); } else { this.flytt(b[0] - a[0], b[1] - a[1]); spor.push([this.lat, this.lon, e.timeStamp]); if (spor.length > 6) spor.shift(); } this.rort?.(); this.be();
    });
    const opp = e => {
      const p = pk.get(e.pointerId); if (!p) return; pk.delete(e.pointerId); if (e.type !== 'pointerup') return;
      if (!flyttet && e.timeStamp - tid < 1200) { const q = this.inv(...p); if (q) this.klikk?.(q, p, e); else this.klikk?.(null, p, e); return; }
      const a = spor[0], b = spor.at(-1); const t = b && b[2] - a[2]; if (!pk.size && t > 12 && e.timeStamp - b[2] < 35 && !this.rolig.matches && !this.laast && Math.hypot(b[0] - a[0], b[1] - a[1]) * RAD * this.R / t > .5) { const g = .16 / this.zoom; this.fart = [klem((b[0] - a[0]) / t, -g, g), klem(turn(b[1] - a[1]) / t, -g, g)]; this.be(); }
    };
    l.addEventListener('pointerup', opp); l.addEventListener('pointercancel', opp); l.addEventListener('pointerleave', () => this.pek(null));
    l.addEventListener('wheel', e => { e.preventDefault(); if (this.laast) return; const d = e.deltaY * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? 300 : 1), g = Math.exp(klem(-d * (e.ctrlKey ? .011 : .0026), -.7, .7)); this.reise && this.stopp(); this.brukt = true; this.spinn = 0; this.fart = null; const p = pos(e), m = this.maalzoom, samme = m && (m.z > this.zoom) === (g > 1) && Math.hypot(p[0] - m.p[0], p[1] - m.p[1]) < 3; this.retning(); this.maalzoom = { z: klem((m?.z || this.zoom) * g, .8, this.maks), p: samme ? m.p : p, g: samme ? m.g : this.inv(...p) }; this.rort?.(); if (this.rolig.matches) { const n = this.maalzoom; this.zoomTil(n.z, n.p, n.g); this.maalzoom = null; } this.be(); }, { passive: false });
    l.addEventListener('keydown', e => {
      const s = 9 / this.zoom, d = { ArrowLeft: [0, -s], ArrowRight: [0, s], ArrowUp: [s, 0], ArrowDown: [-s, 0] }[e.key];
      if (e.key === 'Enter' && !e.repeat) { e.preventDefault(); e.stopPropagation(); this.klikk?.({ lat: this.lat, lon: this.lon }, [this.cx, this.cy], e); return; } if (this.laast) return;
      if (d) this.fly({ lat: this.lat + d[0], lon: this.lon + d[1] / Math.max(.3, Math.cos(this.lat * RAD)) }, { ms: 220 }); else if ('+='.includes(e.key)) this.fly({ zoom: this.zoom * 1.6 }, { ms: 260 }); else if (e.key === '-') this.fly({ zoom: Math.max(.8, this.zoom / 1.6) }, { ms: 260 }); else return; this.spinn = 0; e.preventDefault();
    });
    l.addEventListener('focus', () => this.be()); l.addEventListener('blur', () => this.be());
  }
  flytt(dx, dy) { const k = 1 / (RAD * this.R0 * this.zoom); this.lon = turn(this.lon - dx * k / Math.max(.35, Math.cos(this.lat * RAD))); this.lat = klem(this.lat + dy * k, -88, 88); this.retning(); }
  // Zoomer slik at stedet g blir liggende i punktet p på skjermen. Uten g zoomes det rett inn mot midten.
  zoomTil(z, p, g) { const ut = z < this.zoom; this.zoom = klem(z, .8, this.maks); if (g && !(ut && z < 2.2)) this.fest(g, p); else this.retning(); }
  fest(g, [px, py]) {
    this.R = this.R0 * this.zoom; const x = (px - this.cx) / this.R, y = (this.cy - py) / this.R, r = x * x + y * y; if (r > .97) return this.retning(); const z = Math.sqrt(1 - r), A = Math.hypot(y, z), s = Math.sin(g.lat * RAD) / A;
    if (Math.abs(s) <= 1) { const a = klem((Math.asin(s) - Math.atan2(y, z)) / RAD, -88, 88) * RAD; this.lat = a / RAD; this.lon = turn(g.lon - Math.atan2(x, z * Math.cos(a) - y * Math.sin(a)) / RAD); } this.retning();
  }
  pek(p) { const q = p && this.inv(...p); this.sveip?.(q, p); }
  // ---- det spillet viser ----
  /* farger: Map(form → { fyll, strek, flagg, puls }). Fargene tones inn. */
  farg(par) { const ny = new Map(par), nå = performance.now(); for (const [f, s] of ny) { const g = this.farger.get(f); s.t0 = g && !g.bort ? g.t0 : nå; if (s.flagg && g?.bilde && g.flagg === s.flagg) s.bilde = g.bilde; else if (s.flagg) { const b = new Image(); b.onload = () => { s.bilde = b; s.tb = performance.now(); this.be(); }; b.src = s.flagg; } } for (const [f, s] of this.farger) if (!ny.has(f)) { if (!s.bort) { s.bort = nå; } if (nå - s.bort < 260) ny.set(f, s); } this.farger = ny; this.be(); }
  // former: { liste, fyll, strek, bredde, prikk } som ligger under fargene, for eksempel alle elvene.
  visFormer(v) { this.former = v ? [v] : []; this.be(); }
  // nåler: { lat, lon, type: 'nål'|'prikk'|'ring'|'tall', farge, tekst, navn, side }
  nål(liste) { const nå = performance.now(), gml = this.nåler; this.nåler = liste.map((n, i) => { const g = gml.find(o => o.lat === n.lat && o.lon === n.lon && o.type === n.type); return { ...n, v: vek(n.lon, n.lat), t0: g ? g.t0 : nå + (n.vent || 0) }; }); this.be(); }
  // linjer: { fra, til, farge, stiplet, ms }
  linje(liste) { const nå = performance.now(); this.linjer = liste.map(l => ({ ...l, p: this.storsirkel(l.fra, l.til), t0: nå + (l.vent || 0) })); this.be(); }
  tom() { this.utsnitt = null; this.farger.clear(); this.former = []; this.nåler = []; this.linjer = []; this.maske = null; this.visMaske = 0; this.be(); }
  rydd() { this.utsnitt = null; this.farg([]); this.former = []; this.nåler = []; this.linjer = []; this.maske = null; this.be(); }
  storsirkel(a, b) { const A = vek(a.lon, a.lat), B = vek(b.lon, b.lat), w = Math.acos(klem(A[0] * B[0] + A[1] * B[1] + A[2] * B[2], -1, 1)) || 1e-6, n = Math.max(12, Math.ceil(w * 40)), h = Math.min(.09, w * .05), o = []; for (let i = 0; i <= n; i++) { const t = i / n, s = Math.sin((1 - t) * w) / Math.sin(w), u = Math.sin(t * w) / Math.sin(w), k = 1 + h * Math.sin(Math.PI * t); o.push([(A[0] * s + B[0] * u) * k, (A[1] * s + B[1] * u) * k, (A[2] * s + B[2] * u) * k]); } return o; }
  // ---- tegning ----
  be() { if (this.paa || document.hidden) return; this.paa = requestAnimationFrame(t => { this.paa = 0; this.bilde(t); }); }
  bilde(t) {
    if (!this.W || !this.el.isConnected) return; const dt = Math.min(60, t - (this.sist || t - 16)); this.sist = t; let mer = false, rorer = false;
    if (this.feltmaal) { const f = this.feltmaal, u = klem((t - f.t0) / f.ms, 0, 1), s = glatt(u); for (const k of 'vthb') this.felt[k] = f.fra[k] + (f.til[k] - f.fra[k]) * s; if (u === 1) this.feltmaal = null; this.maal(); mer = rorer = true; }
    if (this.reise) { const r = this.reise, u = klem((t - r.t0) / r.ms, 0, 1), v = r.view(u); this.lat = v.lat; this.lon = turn(v.lon); this.zoom = v.zoom; mer = rorer = true; if (u === 1) { this.reise = null; r.ferdig(); } }
    else if (this.maalzoom) { const m = this.maalzoom, k = 1 - Math.exp(-dt / 85), z = this.zoom * Math.pow(m.z / this.zoom, k); if (Math.abs(Math.log(m.z / z)) < .003) { this.zoomTil(m.z, m.p, m.g); this.maalzoom = null; } else this.zoomTil(z, m.p, m.g); mer = rorer = true; }
    else if (this.fart) { const k = Math.exp(-dt / 330); this.lat = klem(this.lat + this.fart[0] * dt, -88, 88); this.lon = turn(this.lon + this.fart[1] * dt); this.fart[0] *= k; this.fart[1] *= k; if (Math.hypot(...this.fart) < .0006 / this.zoom) this.fart = null; mer = rorer = true; }
    else if (this.spinn && !this.rolig.matches) { this.lon = turn(this.lon + this.spinn * dt / 1000); mer = true; }
    for (const [n, m] of [['visGrenser', 'grenser'], ['visLys', 'lys']]) if (this[n] !== this[m]) { const d = this[m] - this[n]; this[n] = Math.abs(d) < .02 || this.rolig.matches ? this[m] : this[n] + d * (1 - Math.exp(-dt / 130)); mer = true; }
    if (this.ramme && !this.reise) this.hold(); this.retning(); this.kart.style.opacity = this.visLys;
    // Går det tregt, tegnes kartet grovere mens det beveger seg.
    if (rorer) { this.snitt = (this.snitt || 16) * .9 + dt * .1; } else this.snitt = Math.max(16, (this.snitt || 16) * .98);
    const grov = rorer && this.snitt > 26 ? Math.max(.6, this.dpr * .5) : this.dpr;
    if (this.fliser && this.visLys > .01) { this.fliser.draw(this.lat * RAD, this.lon * RAD, this.R / (Math.min(this.kb, this.kh) * ANDEL), { ratio: grov, moving: rorer, dark: document.documentElement.dataset.theme === 'dark' }); if (this.fliser.busy) mer = true; if (!rorer && grov !== this.dpr) mer = true; }
    if (this.overlegg(t)) mer = true; this.tegnet = true; this.etterBilde?.(); if (mer) this.be();
  }
  synes(s) { const [x, y, z] = s.c, m = this.m, d = m[5] * x + m[6] * y + m[7] * z; if (d < -s.r) return false; const px = (m[0] * x + m[1] * y) * this.R + this.cx, py = this.cy - (m[2] * x + m[3] * y + m[4] * z) * this.R, r = s.r * this.R + 4; return px > -r && px < this.W + r && py > -r && py < this.H + r; }
  // Lukket ring. Det som ligger bak horisonten, trekkes ut til kanten av kula.
  ring(c, s) {
    const v = s.niva(this.R), [a, b, e, f, g, h, i, j] = this.m, R = this.R, X = this.cx, Y = this.cy; let forst = true, bak = 0;
    for (let k = 0; k < v.length; k += 3) { const x = v[k], y = v[k + 1], z = v[k + 2]; let px = a * x + b * y, py = e * x + f * y + g * z; if (h * x + i * y + j * z < 0) { const l = Math.hypot(px, py) || 1; px /= l; py /= l; if (++bak % 3 === 2 && k + 3 < v.length) continue; } px = X + px * R; py = Y - py * R; forst ? c.moveTo(px, py) : c.lineTo(px, py); forst = false; }
    c.closePath();
  }
  // Åpen strek. Stykkene bak horisonten hoppes over.
  aapen(c, s) {
    const v = s.niva(this.R), [a, b, e, f, g, h, i, j] = this.m, R = this.R, X = this.cx, Y = this.cy; let paa = false;
    for (let k = 0; k < v.length; k += 3) { const x = v[k], y = v[k + 1], z = v[k + 2]; if (h * x + i * y + j * z < 0) { paa = false; continue; } const px = X + (a * x + b * y) * R, py = Y - (e * x + f * y + g * z) * R; paa ? c.lineTo(px, py) : c.moveTo(px, py); paa = true; }
  }
  sti(c, f) { c.beginPath(); for (const p of f.flater) if (this.synes(p[0])) for (const r of p) f.linje ? this.aapen(c, r) : this.ring(c, r); }
  overlegg(t) {
    const c = this.c; c.setTransform(this.dpr, 0, 0, this.dpr, 0, 0); c.clearRect(0, 0, this.W, this.H); c.lineJoin = c.lineCap = 'round'; let mer = false;
    if (!this.fliser && this.visLys > .01) { c.globalAlpha = this.visLys; c.beginPath(); c.arc(this.cx, this.cy, this.R, 0, TAU); c.fillStyle = '#2f6f8f'; c.fill(); c.fillStyle = '#8fae7c'; for (const l of [...this.verden.land, ...this.verden.andre]) { this.sti(c, l); c.fill('evenodd'); } c.globalAlpha = 1; }
    const g = this.visGrenser * this.visLys; if (g > .01) { c.beginPath(); for (const s of this.verden.grenser) if (this.synes(s)) this.aapen(c, s); c.strokeStyle = `rgba(10,26,38,${(this.tykk ? .8 : .3) * g})`; c.lineWidth = this.tykk ? 5.6 : 2.6; c.stroke(); c.strokeStyle = this.tykk ? `rgba(255,236,150,${g})` : `rgba(255,255,255,${.78 * g})`; c.lineWidth = this.tykk ? 2.8 : klem(.55 + this.zoom * .06, .7, 1.3); c.stroke(); }
    // Maska dekker alt utenfor ett land. Når den slippes, tones resten av verden inn.
    if (this.maske) this.maskeform = this.maske; const mm = this.maske ? 1 : 0; if (this.visMaske !== mm) { const d = mm - this.visMaske; this.visMaske = Math.abs(d) < .012 || this.rolig.matches ? mm : klem(this.visMaske + Math.sign(d) * (t - (this.maskeT || t - 16)) / 900, 0, 1); this.maskeT = t; mer = true; }
    else this.maskeT = 0;
    if (this.visMaske > .01 && this.maskeform) {
      const a = this.visMaske, f = this.maskeform; c.save(); c.globalAlpha = a; c.fillStyle = getComputedStyle(this.el).getPropertyValue('--mork').trim() || '#0d2033'; c.fillRect(0, 0, this.W, this.H); c.globalCompositeOperation = 'destination-out'; c.globalAlpha = 1; this.sti(c, f); c.fill('evenodd'); c.restore();
      this.sti(c, f); c.globalAlpha = a; c.lineWidth = 2.2; c.strokeStyle = getComputedStyle(this.el).getPropertyValue('--kant').trim() || '#fff'; c.stroke(); c.globalAlpha = 1;
    }
    for (const v of this.former) for (const f of v.liste) {
      if (this.farger.has(f) && !this.farger.get(f).bort) continue; const liten = f.vidde * this.R < 7 && !f.linje;
      if (!liten) { this.sti(c, f); if (f.linje) { c.strokeStyle = 'rgba(8,28,44,.5)'; c.lineWidth = v.bredde + 2; c.stroke(); } else if (v.fyll) { c.fillStyle = v.fyll; c.fill('evenodd'); } if (v.strek) { c.strokeStyle = v.strek; c.lineWidth = v.bredde || 1.2; c.stroke(); } }
      if (v.prikk && (liten || v.prikk === 2)) { const [x, y, z] = this.pro(...vek(f.midt.lon, f.midt.lat)); if (z > .02) { c.beginPath(); c.arc(x, y, 5.5, 0, TAU); c.fillStyle = 'rgba(255,255,255,.92)'; c.fill(); c.lineWidth = 2; c.strokeStyle = 'rgba(12,38,54,.85)'; c.stroke(); } }
    }
    for (const [f, s] of this.farger) {
      const inn = klem((t - s.t0) / 320, 0, 1), a = s.bort ? inn * (1 - klem((t - s.bort) / 240, 0, 1)) : inn; if (s.bort && a <= 0) { this.farger.delete(f); mer = true; continue; } if (a < 1 || s.bort) mer = true;
      const puls = s.puls && !this.rolig.matches ? .5 + .5 * Math.sin(t / 260) : 1; if (s.puls && !this.rolig.matches) mer = true; this.sti(c, f);
      if (f.linje) { c.globalAlpha = a; c.strokeStyle = 'rgba(8,28,44,.6)'; c.lineWidth = 8; c.stroke(); c.strokeStyle = s.strek || s.fyll; c.lineWidth = 4.5; c.stroke(); }
      else {
        c.globalAlpha = a * (s.dekk ?? .62) * (.65 + .35 * puls); if (s.fyll) { c.fillStyle = s.fyll; c.fill('evenodd'); }
        if (s.bilde) { const u = klem((t - s.tb) / 420, 0, 1); if (u < 1) mer = true; c.save(); c.clip('evenodd'); c.globalAlpha = a * .92 * u; for (const p of f.flater) { if (!this.synes(p[0])) continue; const b = this.kasse(p[0]); if (b && (b[2] > 3 || b[3] > 3)) { const fh = s.bilde.width / s.bilde.height || 1.5, k = Math.max(b[2] / fh, b[3]); c.drawImage(s.bilde, b[0] + b[2] / 2 - k * fh / 2, b[1] + b[3] / 2 - k / 2, k * fh, k); } } c.restore(); this.sti(c, f); }
        c.globalAlpha = a; if (s.strek) { if (!s.tynn) { c.strokeStyle = 'rgba(8,24,36,.45)'; c.lineWidth = 4; c.stroke(); } c.strokeStyle = s.strek; c.lineWidth = s.tynn ? .9 : 2; c.stroke(); }
        const m = f.punkt || f.midt; if (s.ring !== false && (f.vidde || 0) * this.R < 9 && m) { const [x, y, z] = this.pro(...vek(m.lon, m.lat)); if (z > .02) { c.beginPath(); c.arc(x, y, 9 + puls * 2, 0, TAU); c.lineWidth = 5; c.strokeStyle = 'rgba(8,24,36,.55)'; c.stroke(); c.lineWidth = 3; c.strokeStyle = s.strek || s.fyll || '#fff'; c.stroke(); } }
      }
      c.globalAlpha = 1;
    }
    if (this.egneLag?.(c, t)) mer = true;
    for (const l of this.linjer) {
      const u = this.rolig.matches ? 1 : klem((t - l.t0) / (l.ms || 700), 0, 1), n = ut3(u) * (l.p.length - 1); if (u < 1) mer = true; if (u <= 0) continue;
      for (const [b, f] of [[l.bredde || 5, 'rgba(8,24,36,.42)'], [(l.bredde || 5) - 2.4, l.farge]]) { c.beginPath(); let paa = false; for (let i = 0; i <= Math.ceil(n); i++) { let q = l.p[i]; if (i > n) { const k = n - (i - 1), o = l.p[i - 1]; q = q.map((v, j) => o[j] + (v - o[j]) * k); } const [x, y, z] = this.pro(...q), skjult = z < 0 && Math.hypot(x - this.cx, y - this.cy) < this.R; if (skjult) { paa = false; continue; } paa ? c.lineTo(x, y) : c.moveTo(x, y); paa = true; } c.lineWidth = b; c.strokeStyle = f; if (l.stiplet) c.setLineDash([7, 8]); c.stroke(); c.setLineDash([]); }
    }
    if (this.utsnitt) {
      // `lys` er bare en ramme rundt det første utsnittet i Sett ovenfra. Den krymper, men blir aldri borte.
      const u = this.utsnitt, f = u.lys ? Math.max(1, 22 * 6371 / this.R / u.h) : 1, a = u.h * f / 222.4, b = u.b * f / 222.4 / Math.cos(u.lat * RAD), P = []; for (const [x0, y0, x1, y1] of [[-1, 1, 1, 1], [1, 1, 1, -1], [1, -1, -1, -1], [-1, -1, -1, 1]]) for (let i = 0; i < 12; i++) P.push(this.pro(...vek(u.lon + b * (x0 + (x1 - x0) * i / 12), klem(u.lat + a * (y0 + (y1 - y0) * i / 12), -89, 89))));
      if (P.every(p => p[2] > 0)) { const sti = () => P.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); if (!u.lys) { c.beginPath(); c.rect(0, 0, this.W, this.H); sti(); c.closePath(); c.fillStyle = 'rgba(6,18,28,.42)'; c.fill('evenodd'); } c.beginPath(); sti(); c.closePath(); c.lineWidth = 4.5; c.strokeStyle = 'rgba(6,18,28,.5)'; c.stroke(); c.lineWidth = 2.4; c.strokeStyle = '#ffcb3d'; c.stroke(); }
    }
    // Navnene skal ikke dekke nålene.
    this.vern = this.nåler.filter(n => n.type === 'nål').map(n => [n, ...this.pro(...n.v)]).filter(p => p[3] > .015).map(([n, x, y]) => [n, x - 14, y - 40, 28, 44]);
    this.opptatt = []; for (const n of this.nåler) if (this.tegnNål(c, n, t)) mer = true;
    if (document.activeElement === this.lag && this.lag.matches(':focus-visible') && this.klikk) { c.beginPath(); c.moveTo(this.cx - 12, this.cy); c.lineTo(this.cx + 12, this.cy); c.moveTo(this.cx, this.cy - 12); c.lineTo(this.cx, this.cy + 12); c.lineWidth = 4; c.strokeStyle = 'rgba(8,24,36,.6)'; c.stroke(); c.lineWidth = 2; c.strokeStyle = '#fff'; c.stroke(); }
    return mer;
  }
  kasse(s) { const v = s.niva(this.R); let a = 1e9, b = -1e9, c = 1e9, d = -1e9; for (let i = 0; i < v.length; i += 3) { const [x, y, z] = this.pro(v[i], v[i + 1], v[i + 2]); if (z < 0) continue; a = Math.min(a, x); b = Math.max(b, x); c = Math.min(c, y); d = Math.max(d, y); } return b > a ? [a, c, b - a, d - c] : null; }
  tegnNål(c, n, t) {
    const u = this.rolig.matches ? 1 : klem((t - n.t0) / 380, 0, 1); if (u <= 0) return true; const [x, y, z] = this.pro(...n.v); if (z < .015 || n.type !== 'navn' && (x < -8 || x > this.W + 8 || y < -8 || y > this.H + 40)) return u < 1; let hoyde = 0; c.globalAlpha = Math.min(1, u * 2.5);
    if (n.type === 'navn') { const px = (n.form?.vidde || 1) * this.R; hoyde = px < 42 ? px * .7 + 6 : -1; }
    else if (n.type === 'nål') {
      const f = 1 - ut3(u), yy = y - f * 34; hoyde = 36; c.beginPath(); c.ellipse(x, y, 5 - f * 2, 2.2, 0, 0, TAU); c.fillStyle = 'rgba(6,18,28,.45)'; c.fill();
      c.beginPath(); c.moveTo(x, yy); c.bezierCurveTo(x - 3, yy - 10, x - 12, yy - 14, x - 12, yy - 24); c.arc(x, yy - 24, 12, Math.PI, 0); c.bezierCurveTo(x + 12, yy - 14, x + 3, yy - 10, x, yy); c.closePath(); c.fillStyle = n.farge; c.fill(); c.lineWidth = 2; c.strokeStyle = '#fff'; c.stroke(); c.beginPath(); c.arc(x, yy - 24, 4.4, 0, TAU); c.fillStyle = '#fff'; c.fill();
    } else if (n.type === 'fjell') { const r = .5 + .5 * ut3(u); c.save(); c.translate(x, y); c.scale(r, r); c.beginPath(); c.moveTo(0, -20); c.lineTo(17, 8); c.lineTo(-17, 8); c.closePath(); c.fillStyle = '#5b4636'; c.fill(); c.lineWidth = 2.4; c.strokeStyle = '#fff'; c.stroke(); c.beginPath(); c.moveTo(0, -20); c.lineTo(7.3, -8); c.lineTo(3, -10); c.lineTo(0, -5.5); c.lineTo(-3, -10); c.lineTo(-7.3, -8); c.closePath(); c.fillStyle = '#fff'; c.fill(); c.restore(); hoyde = 24;
    } else if (n.type === 'ring') { c.beginPath(); c.arc(x, y, 12 + (1 - u) * 26, 0, TAU); c.lineWidth = 5.5; c.strokeStyle = 'rgba(6,18,28,.5)'; c.stroke(); c.lineWidth = 3; c.strokeStyle = n.farge; c.stroke(); hoyde = 16; }
    else if (n.type === 'punkt') { const r = (n.valgt ? 12 : 9.5) * (.4 + .6 * ut3(u)); c.globalAlpha *= n.dus ? .55 : 1; c.beginPath(); c.arc(x, y, r + 1.5, 0, TAU); c.fillStyle = 'rgba(6,18,28,.55)'; c.fill(); c.beginPath(); c.arc(x, y, r, 0, TAU); c.fillStyle = '#fff'; c.fill(); c.beginPath(); c.arc(x, y, r - 3.2, 0, TAU); c.fillStyle = n.farge; c.fill(); c.globalAlpha = 1; hoyde = r + 5; }
    else if (n.type === 'tall') { const r = 11.5 * (.4 + .6 * ut3(u)); c.beginPath(); c.arc(x, y, r, 0, TAU); c.fillStyle = n.farge; c.fill(); c.lineWidth = 2; c.strokeStyle = '#fff'; c.stroke(); c.fillStyle = n.blekk || '#fff'; c.font = '800 12px system-ui,sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(n.tekst, x, y + .5); hoyde = 15; }
    else { const r = (n.r || 6) * (.3 + .7 * ut3(u)); c.beginPath(); c.arc(x, y, r, 0, TAU); c.fillStyle = n.farge; c.fill(); c.lineWidth = 2; c.strokeStyle = '#fff'; c.stroke(); hoyde = r + 4; }
    const navn = n.navn?.length > 32 ? n.navn.split(' (')[0] : n.navn; // Lange landlister står bare i teksten.
    if (navn) {
      // Navnet flyttes hvis det dekker et annet navn. Finnes det ingen ledig plass, utelates det.
      c.font = '700 14px system-ui,-apple-system,"Segoe UI",sans-serif'; const b = c.measureText(navn).width + 16, H = 23, merke = hoyde < 0 ? 0 : hoyde, kant = x => klem(x, Math.max(6, this.fri.v + 4), Math.max(6, this.W - this.fri.h - b - 6));
      const over = [kant(x - b / 2), hoyde < 0 ? y - 12 : y - merke - 25], steder = [over, [kant(x - b / 2), y + (n.type === 'nål' ? 8 : merke || 13)], [kant(x + (merke || 4) + 6), y - 12], [kant(x - (merke || 4) - b - 6), y - 12], [kant(x - b / 2), y - merke - 50], [kant(x - b / 2), y + merke + 38], [kant(x + 18), y - 40], [kant(x - 18 - b), y - 40], [kant(x + 18), y + 10], [kant(x - 18 - b), y + 10]];
      const fri = ([a, e]) => e > this.fri.t + 2 && e + H < this.H - this.fri.b && !this.opptatt.some(o => a < o[0] + o[2] + 2 && a + b + 2 > o[0] && e < o[1] + H + 1 && e + H + 1 > o[1]), utenNål = ([a, e]) => !this.vern.some(o => o[0] !== n && a < o[1] + o[3] && a + b > o[1] && e < o[2] + o[4] && e + H > o[2]), p = steder.find(q => fri(q) && utenNål(q)) || steder.find(fri) || (this.opptatt.length ? null : over);
      if (p) { const [xx, yy] = p; this.opptatt.push([xx, yy, b]); c.beginPath(); c.roundRect ? c.roundRect(xx, yy, b, H, 7) : c.rect(xx, yy, b, H); c.fillStyle = n.god ? '#1f7a4d' : 'rgba(9,26,38,.86)'; c.fill(); c.fillStyle = '#fff'; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillText(navn, xx + 8, yy + 12); }
    }
    c.globalAlpha = 1; return u < 1;
  }
}
