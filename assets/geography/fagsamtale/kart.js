/* Kartet i Fagsamtale: globusen fra Geokampen med terrengvisning og kartlag (plategrenser, vulkaner, jordskjelv, flater og linjer).
   Lagene ligger mellom kartet og nålene. Alt annet, også kamera og nåler, kommer fra Klode. */
import { Klode, Strek, vek } from '../geokampen/klode.js?v=6';
const RAD = Math.PI / 180, TAU = 2 * Math.PI, klem = (v, a, b) => Math.max(a, Math.min(b, v)), her = f => new URL('data/' + f, import.meta.url);
export const GRENSER = { spredning: { farge: '#53e9ff', navn: 'Platene går fra hverandre' }, kollisjon: { farge: '#ff7055', navn: 'Platene går mot hverandre' }, glide: { farge: '#ffd557', navn: 'Platene glir sidelengs' } };
export const DYBDE = [{ til: 70, farge: '#ffd84d', navn: '0–70 km' }, { til: 300, farge: '#ff7b35', navn: '70–300 km' }, { til: 999, farge: '#c13bd6', navn: '300–700 km' }];
const linje = a => { let x = 0, y = 0; const o = new Array(a.length); for (let i = 0; i < a.length; i += 2) { x += a[i]; y += a[i + 1]; o[i] = x / 1e4; o[i + 1] = y / 1e4; } return new Strek(o); };
const pakkUt = async r => new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
const hent = async (f, slag) => { const r = await fetch(f); if (!r.ok) throw Error('Kartlaget kunne ikke hentes'); return slag === 'bin' ? pakkUt(r) : r.json(); };

// Hvert lag lastes én gang, også når både kartet og en oppgave spør etter det.
const lager = {};
export const last = {
  plater: () => lager.plater ??= hent(her('plater.json?v=1')).then(j => j.map((g, i) => ({ type: ['spredning', 'kollisjon', 'glide'][i], linjer: g.map(linje) }))),
  piler: () => lager.piler ??= hent(her('piler.json?v=1')).then(j => j.map(([lon, lat, retning, fart, par]) => ({ lon, lat, retning, fart, par, v: vek(lon, lat) }))),
  vulkaner: () => lager.vulkaner ??= hent(her('vulkaner.json?v=1')).then(j => j.map(([lon, lat, hoyde, type, navn]) => ({ lon, lat, hoyde, type, navn, v: vek(lon, lat) }))),
  flater: () => lager.flater ??= hent(her('flater.json?v=2')).then(j => Object.fromEntries(Object.entries(j).map(([k, f]) => [k, { ...f, s: f.l ? f.p.map(linje) : f.p.map(p => p.map(linje)) }]))),
  skjelv: () => lager.skjelv ??= hent(her('skjelv.bin?v=1'), 'bin').then(b => {
    const n = new DataView(b).getUint32(0, true), lo = new Int16Array(b, 4, n), la = new Int16Array(b, 4 + 2 * n, n), d = new Uint16Array(b, 4 + 4 * n, n), m = new Uint8Array(b, 4 + 6 * n, n), v = new Float32Array(3 * n);
    for (let i = 0; i < n; i++) { const [x, y, z] = vek(lo[i] / 90, la[i] / 180); v[3 * i] = x; v[3 * i + 1] = y; v[3 * i + 2] = z; }
    return { n, lon: i => lo[i] / 90, lat: i => la[i] / 180, dybde: d, styrke: m, v };
  }),
};
for (const k in last) { const f = last[k]; last[k] = () => { const p = f(); p.catch(() => delete lager[k]); return p; }; }

export class Kart extends Klode {
  constructor(el, valg) { super(el, { ...valg, detalj: true }); this.data = {}; this.paaLag = { plater: false, piler: false, vulkaner: false, skjelv: false }; this.grenser = this.visGrenser = 0; this.figurer = []; this.boks = null; this.visning = 'k'; this.naer = null; }
  vedStart() { this.settKart(this.visning, true); this.skarpt(this.naer); this.vedKlart?.(); }
  get harTerreng() { return !!this.fliser?.detail; }
  // k: satellittfarger med relieff, t: terreng i høydefarger, s: bare satellitt
  settKart(k, straks) { this.visning = k; this.fliser?.setTerrain(k === 't', straks); this.fliser?.setJoined(k === 'k', straks); this.be(); }
  // Flybilder nær steder der noe lite skal synes, med god margin rundt. null: bare satellittbilder.
  skarpt(se) { this.naer = se; this.maks = se ? 32000 : 4800; this.fliser?.setClose?.(se && { lat: se.p[0] * Math.PI / 180, lon: se.p[1] * Math.PI / 180, km: Math.max(8, se.km * (se.foto ? 5 : 3)), max: 17, from: se.foto }); }
  hentFlater() { return last.flater(); }
  async settLag(navn, paa) {
    this.paaLag[navn] = paa; if (paa && !this.data[navn]) this.data[navn] = await last[navn](); this.lagT = performance.now(); this.be();
  }
  // figurer: { punkter: [lon, lat, …] eller ringer: [[…]], strek, bredde, stiplet, fyll, dekk, pil, vent, ms }
  tegnFigurer(liste) { const nå = performance.now(); this.figurer = liste.map(f => ({ ...f, s: (f.ringer || [f.punkter]).map(r => r instanceof Strek ? r : new Strek([...r])), t0: nå + (f.vent || 0) })); this.be(); }
  visBoks(b) { this.boks = b; this.be(); }
  // Rammen viser utsnittet kartet zoomer inn til. Langt ute blir den ikke mindre enn at den synes.
  tegnBoks(c, t) {
    const b = this.boks, [x, y, z] = this.pro(...vek(b.lon, b.lat)); if (z < .02) return false;
    const s = klem(b.km / 6371 * this.R, 30, 4e3), h = s / 2, puls = this.rolig.matches ? 0 : .5 + .5 * Math.sin(t / 330); if (s > Math.min(this.vb, this.vh) * 1.3) return false;
    for (const [w, f, u] of [[7, 'rgba(8,20,30,.5)', 0], [3.4, '#ff3b30', 0], [2, `rgba(255,59,48,${.55 * (1 - puls)})`, 3 + puls * 9]]) { c.beginPath(); c.roundRect(x - h - u, y - h - u, s + 2 * u, s + 2 * u, 3 + u / 2); c.lineWidth = w; c.strokeStyle = f; c.stroke(); }
    return !this.rolig.matches;
  }
  tegnPil(c, x, y, a, l, farge, b = 4) { const s = Math.sin(a), k = -Math.cos(a), X = x + s * l, Y = y + k * l, p = () => { c.beginPath(); c.moveTo(x - s * l * .0, y - k * l * .0); c.lineTo(X - s * b * 1.6, Y - k * b * 1.6); }; p(); c.lineWidth = b + 3; c.strokeStyle = 'rgba(8,20,30,.65)'; c.stroke(); const spiss = u => { c.beginPath(); c.moveTo(X + s * u, Y + k * u); c.lineTo(X - s * (b * 3 + u) - k * (b * 1.9 + u), Y - k * (b * 3 + u) + s * (b * 1.9 + u)); c.lineTo(X - s * (b * 3 + u) + k * (b * 1.9 + u), Y - k * (b * 3 + u) - s * (b * 1.9 + u)); c.closePath(); }; spiss(2); c.fillStyle = 'rgba(8,20,30,.65)'; c.fill(); p(); c.lineWidth = b; c.strokeStyle = farge; c.stroke(); spiss(0); c.fillStyle = farge; c.fill(); }
  egneLag(c, t) {
    const fly = !!this.fliser?.aerial && this.visning !== 't'; if (fly !== this.flybilde) { this.flybilde = fly; this.vedFlybilde?.(fly); }
    let mer = false; const { plater, piler, vulkaner, skjelv } = this.data, m = this.m, R = this.R, X = this.cx, Y = this.cy, W = this.W, H = this.H;
    for (const f of this.figurer) {
      const u = this.rolig.matches ? 1 : klem((t - f.t0) / (f.ms || 450), 0, 1); if (u < 1) mer = true; if (u <= 0) continue; const syn = f.s.filter(s => this.synes(s)); if (!syn.length) continue;
      if (f.fyll) { c.beginPath(); for (const s of syn) this.ring(c, s); c.globalAlpha = u * (f.dekk ?? .4); c.fillStyle = f.fyll; c.fill('evenodd'); }
      if (f.strek) {
        c.globalAlpha = f.fyll ? u : 1; const b = f.bredde || 3; c.beginPath(); for (const s of syn) f.fyll ? this.ring(c, s) : this.aapen(c, s); const lengde = !f.fyll && u < 1 ? 4000 : 0;
        if (lengde) c.setLineDash([lengde * u, lengde]); if (f.kant !== false) { c.lineWidth = b + 2.4; c.strokeStyle = 'rgba(8,20,30,.6)'; c.stroke(); } if (f.stiplet && !lengde) c.setLineDash([b * 2.4, b * 2.4]); c.lineWidth = b; c.strokeStyle = f.strek; c.stroke(); c.setLineDash([]);
        if (f.pil && u === 1) { const v = syn.at(-1).full, a = this.pro(...v.slice(-6, -3)), e = this.pro(...v.slice(-3)); if (e[2] > 0) this.tegnPil(c, e[0], e[1], Math.atan2(e[0] - a[0], a[1] - e[1]), b * 2, f.strek, b); }
      }
      c.globalAlpha = 1;
    }
    if (this.paaLag.plater && plater) {
      const b = klem(1.6 + Math.log2(this.zoom + 1) * .55, 2, 4.2);
      for (const g of plater) { c.beginPath(); for (const s of g.linjer) if (this.synes(s)) this.aapen(c, s); c.lineWidth = b + 2; c.strokeStyle = 'rgba(8,20,30,.62)'; c.stroke(); c.lineWidth = b; c.strokeStyle = GRENSER[g.type].farge; c.stroke(); }
    }
    if (this.paaLag.skjelv && skjelv) {
      const z = this.zoom, grense = z < 1.6 ? 65 : z < 2.6 ? 60 : z < 4.5 ? 57 : z < 8 ? 54 : 50, stort = klem(.8 + Math.log2(z + 1) * .22, .9, 1.9), sti = DYBDE.map(() => new Path2D()), { v, styrke, dybde, n } = skjelv;
      for (let i = 0; i < n && styrke[i] >= grense; i++) {
        const a = v[3 * i], b = v[3 * i + 1], d = v[3 * i + 2]; if (m[5] * a + m[6] * b + m[7] * d < .02) continue; const x = X + (m[0] * a + m[1] * b) * R, y = Y - (m[2] * a + m[3] * b + m[4] * d) * R; if (x < -9 || y < -9 || x > W + 9 || y > H + 9) continue;
        const r = stort * (1.1 + Math.max(0, styrke[i] - 48) * .1), p = sti[dybde[i] < 70 ? 0 : dybde[i] < 300 ? 1 : 2]; p.moveTo(x + r, y); p.arc(x, y, r, 0, TAU);
      }
      sti.forEach((p, i) => { c.lineWidth = 1.6; c.strokeStyle = 'rgba(20,12,24,.55)'; c.stroke(p); c.globalAlpha = .92; c.fillStyle = DYBDE[i].farge; c.fill(p); c.globalAlpha = 1; });
    }
    if (this.paaLag.vulkaner && vulkaner) {
      const s = klem(3 + Math.log2(this.zoom + 1) * 1.1, 4, 9), p = new Path2D();
      for (const q of vulkaner) { const [x, y, z] = this.pro(...q.v); if (z < .02 || x < -9 || y < -9 || x > W + 9 || y > H + 9) continue; p.moveTo(x, y - s); p.lineTo(x + s * .95, y + s * .7); p.lineTo(x - s * .95, y + s * .7); p.closePath(); }
      c.lineWidth = 2.6; c.strokeStyle = 'rgba(255,255,255,.95)'; c.stroke(p); c.fillStyle = '#d8261c'; c.fill(p);
    }
    if (this.paaLag.piler && piler) {
      const k = klem(.7 + Math.log2(this.zoom + 1) * .22, .8, 1.7);
      for (const q of piler) { const [x, y, z] = this.pro(...q.v); if (z < .1 || x < -40 || y < -40 || x > W + 40 || y > H + 40) continue; const n = vek(q.lon, Math.min(89.9, q.lat + .1)), e = this.pro(...n); this.tegnPil(c, x, y, Math.atan2(e[0] - x, y - e[1]) + q.retning * RAD, k * (12 + q.fart * .32), '#fff', 3 * k); }
    }
    // Streken eleven tegner.
    if (this.strek?.length > 1) { for (const [b, f] of [[8, 'rgba(8,20,30,.55)'], [4.6, '#ffffff'], [2.6, '#c92a5b']]) { c.beginPath(); this.strek.forEach((p, i) => { const [x, y] = this.pro(...vek(p.lon, p.lat)); i ? c.lineTo(x, y) : c.moveTo(x, y); }); c.lineWidth = b; c.strokeStyle = f; c.stroke(); } if (this.strekPil && this.strek.length > 5) { const P = this.strek.map(p => this.pro(...vek(p.lon, p.lat))), e = P.at(-1), a = P.findLast(p => Math.hypot(p[0] - e[0], p[1] - e[1]) > 14) || P[0]; this.tegnPil(c, e[0], e[1], Math.atan2(e[0] - a[0], a[1] - e[1]), 7, '#c92a5b', 4); } }
    if (this.boks && this.tegnBoks(c, t)) mer = true;
    return mer;
  }
}
