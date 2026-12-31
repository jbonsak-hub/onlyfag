/* Kartet i Fagsamtale om vær og klima: globusen med værlag. Et værkart beskrives med ett objekt:
   d: datasett (se felt.js), farge: feltet som skal ha farger, iso: avstand mellom isobarene i hPa, HL: vis høytrykk og lavtrykk,
   vind/strom: 1 for bevegelse, fortid: reise bakover i tid (se fortid/scener.js) med strommer: 1 for havstrømmer,
   t: tidspunkt (måned eller nummer i datasettet), sol: tidspunkt i UTC for dag og natt, baner: orkanbaner, bare: 'hav' | 'land', alfa. */
import { Strek, vek } from '../../geokampen/klode.js?v=6';
import { Kart } from '../kart.js?v=6';
import { hentBaner, hentKyst, hentVaer } from './felt.js?v=4';
import { Fortid, tegnBreddegrad, tegnNavn, tegnStrom } from '../../fortid/fortid.js?v=1';
import { alder, SCENER } from '../../fortid/scener.js?v=1';
import { glattTrykk, SKALA, solretning, Vaerlag } from './vaerlag.js?v=4';
const RAD = Math.PI / 180, TAU = 2 * Math.PI, klem = (v, a, b) => Math.max(a, Math.min(b, v));
const FELT_AV = { temp: 'temp', regn: 'regn', aar: 'regn', sst: 'sst', avvik: 'ninotemp', regnendring: 'ninoregn', endring: 'endring', albedo: 'albedo', is: 'havis', flom: 'delta' };
const skrift = (px, v = 700) => `${v} ${px}px system-ui,-apple-system,"Segoe UI",sans-serif`;

export class VaerKart extends Kart {
  constructor(el, valg) { super(el, valg); this.vaer = new Vaerlag(el, this.lag); this.spes = null; this.tid = 0; this.kystvis = 0; }
  /** Viser et værkart (eller null). Gir tilbake datasettet som tidslinja gjelder for. */
  async settVaer(q) {
    const nr = this.vnr = (this.vnr || 0) + 1; this.spes = q; if (!q?.fortid) this.visFortid(null); else return this.startFortid(q, nr); if (!q) { this.vaer.sett({}); this.felter = null; this.bane = null; this.merker = null; this.graa(0); this.be(); return null; }
    const eget = q.d ? await hentVaer(q.d) : null, [d, f, s, b, kyst] = await Promise.all([eget, q.farge && !eget?.felt[q.farge] ? hentVaer(FELT_AV[q.farge]) : null, q.strom ? hentVaer('strom') : null, q.baner ? hentBaner() : null, this.kyst || hentKyst()]); if (nr !== this.vnr) return undefined;
    this.kyst ||= kyst.map(r => new Strek(r)); const vd = q.vind ? d?.felt.u ? d : await hentVaer(q.vd || 'vind') : null, td = q.iso || q.HL ? d?.felt.trykk ? d : await hentVaer('vind') : null; if (nr !== this.vnr) return undefined;
    const farge = q.farge && (d?.felt[q.farge] || f?.felt[q.farge]), skala = q.farge && q.skala || (q.farge === 'regn' && !f && d?.tid.length !== 12 ? 'timeregn' : q.farge);
    if (q.t != null) this.tid = q.t; this.felter = { farge, skala: SKALA[skala], trykk: td?.felt.trykk, u: vd?.felt.u, v: vd?.felt.v, su: s?.felt.u, sv: s?.felt.v }; this.bane = b && b.filter(o => q.baner === true || q.baner.includes(o.hav) || q.baner.includes(o.navn)).map(o => ({ ...o, s: new Strek(o.bane.flatMap(p => [p[0], p[1]])) }));
    this.data_ = q.farge === 'flom' ? { flom: true, tid: Array.from({ length: 11 }, (_, i) => i) } : [d, f, vd, td].find(x => x && x.tid.length > 1) || null; this.vaer.sett({ felt: farge, skala, alfa: q.alfa ?? (skala === 'is' ? 1 : skala === 'timeregn' ? .9 : .8), bare: q.bare || (/^(sst|avvik)$/.test(q.farge) ? 'hav' : null), trykk: td?.felt.trykk, iso: q.iso, morkIso: !!farge && !/^(is|timeregn|flom|lavt)$/.test(skala), u: s ? s.felt.u : vd?.felt.u, v: s ? s.felt.v : vd?.felt.v, slag: s ? 'strom' : 'vind', sol: q.sol ? solretning(Date.parse(q.sol)) : null, flom: q.farge === 'flom' ? this.tid : undefined, t: this.tid });
    this.graa(farge && !/^(is|timeregn|flom|lavt)$/.test(skala) ? 1 : 0); this.merket = null; this.be(); return this.data_;
  }
  // Jorda før i tida ligger som et eget lag over kartet. Uten WebGL blir dagens kart stående, og tidslinja er borte.
  async startFortid(q, nr) {
    this.vaer.sett({}); this.felter = null; this.bane = null; this.merker = null; this.graa(0); if (!this.fortid) { const c = document.createElement('canvas'); c.className = 'kl-vaer kl-fortid'; this.el.insertBefore(c, this.lag); this.fortid = new Fortid(c); }
    const ok = await this.fortid.klar; if (nr !== this.vnr) return undefined; if (!ok) { this.spes = null; this.be(); return null; } const s = SCENER[q.fortid]; if (q.t != null) this.tid = q.t; this.visFortid(s); this.be(); return this.data_ = { fortid: s, tid: s.tid };
  }
  visFortid(s) { this.reise_ = s; this.fortid?.lerret.classList.toggle('paa', !!s); }
  // Under et fargefelt blir kartet grått, så fargene betyr det tegnforklaringen sier.
  graa(paa) { this.kart.classList.toggle('graa', !!paa); this.kystvis = paa; }
  settTid(t) { this.tid = t; const o = this.vaer.oppsett; o.t = t; if (this.spes?.farge === 'flom') o.flom = t; if (this.spes?.solaar) { o.sol = solretning(Date.UTC(2026, 0, 16, 12) + t * 30.44 * 864e5); } this.be(); }
  /** Det kartet viser i et punkt: { temp, regn, trykk, u, v … } */
  lesHer(p) { const f = this.felter; if (!f) return null; const t = this.tid, u = f.su?.les(p.lon, p.lat) ?? f.u?.les(p.lon, p.lat, t), v = f.sv?.les(p.lon, p.lat) ?? f.v?.les(p.lon, p.lat, t); return { verdi: f.farge?.les(p.lon, p.lat, t), skala: f.skala, trykk: this.spes.iso ? f.trykk?.les(p.lon, p.lat, t) : null, u, v, strom: !!f.su }; }
  // Høytrykk og lavtrykk er de laveste og høyeste punktene i trykkfeltet. Tallene på isobarene settes langs linjer ut fra dem.
  finnMerker() {
    const f = this.felter?.trykk; if (!f) return null; glattTrykk(f); const q = this.spes, i0 = f.n === 12 ? ((this.tid % 12) + 12) % 12 : klem(this.tid, 0, f.n - 1), nk = Math.round(i0 * 3) + ':' + this.zoom.toFixed(1); if (this.merket === nk) return this.merker; this.merket = nk;
    const { w, h, glatt: g } = f, a = Math.floor(i0), b = f.n === 12 ? (a + 1) % 12 : Math.min(f.n - 1, a + 1), u = i0 - a, P = (i, j) => { const k = j * w + (f.helt ? (i + w) % w : klem(i, 0, w - 1)); return g[a * w * h + k] * (1 - u) + g[b * w * h + k] * u; }, r = Math.round((q.radius || (f.helt ? 13 : 7)) / f.steg), ut = [], tall = [], st = Math.max(1, Math.round(r / 5));
    for (let j = 2; j < h - 2; j++) { const la = f.nord - j * f.steg; if (Math.abs(la) > 80) continue; const rx = Math.round(r / Math.max(.35, Math.cos(la * RAD))); for (let i = f.helt ? 0 : 3; i < w - (f.helt ? 1 : 3); i++) {
      const v = P(i, j); let L = v < P(i - 1, j) && v <= P(i + 1, j) && v < P(i, j - 1) && v <= P(i, j + 1), H = v > P(i - 1, j) && v >= P(i + 1, j) && v > P(i, j - 1) && v >= P(i, j + 1); if (!L && !H) continue; let S = 0, N = 0; for (let y = -r; y <= r && (L || H); y += st) for (let x = -rx; x <= rx; x += st) { if (j + y < 0 || j + y >= h || !x && !y || !f.helt && (i + x < 0 || i + x >= w)) continue; const e = P(i + x, j + y); if (e < v) L = false; if (e > v) H = false; S += e; N++; }
      if ((L || H) && Math.abs(S / N - v) > (q.terskel ?? 2.2)) ut.push({ L, lon: f.vest + i * f.steg, lat: la, hPa: v }); } }
    ut.sort((a, b) => a.L ? a.hPa - b.hPa : b.hPa - a.hPa); for (let i = 0; i < ut.length; i++) for (let j = ut.length - 1; j > i; j--) if (ut[i].L === ut[j].L && Math.hypot((ut[i].lon - ut[j].lon) * Math.cos(ut[i].lat * RAD), ut[i].lat - ut[j].lat) < (q.radius || 9)) ut.splice(j, 1);
    if (q.iso) for (const m of ut) for (const ret of [205, 65]) { let sist = null; for (let k = 1; k < 26; k++) { const la = m.lat + Math.cos(ret * RAD) * k * .8, lo = m.lon + Math.sin(ret * RAD) * k * .8 / Math.max(.3, Math.cos(la * RAD)), v = f.les(lo, la, i0); if (v == null) break; if (sist != null && Math.floor(v / q.iso) !== Math.floor(sist / q.iso)) { const n = Math.max(Math.floor(v / q.iso), Math.floor(sist / q.iso)) * q.iso; if (n % (q.iso < 5 ? q.iso * 2 : 10) === 0) tall.push({ lon: lo, lat: la, n }); } sist = v; } }
    return this.merker = { ut, tall };
  }
  tegnFront(c, f) {
    const P = []; let L = 0; const v = f.s.full; for (let i = 0; i < v.length; i += 3) { const p = this.pro(v[i], v[i + 1], v[i + 2]); if (p[2] < .03) return; P.push([p[0], p[1], L += i ? Math.hypot(p[0] - P.at(-1)[0], p[1] - P.at(-1)[1]) : 0]); }
    const F = { kald: '#2f7bf0', varm: '#e6402e', okk: '#a63bd6' }[f.front], sd = f.side || 1, sti = () => { c.beginPath(); P.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); }; sti(); c.lineWidth = 7; c.strokeStyle = 'rgba(8,20,30,.55)'; c.stroke(); const s = 8.5, avst = 34; let j = 1;
    for (let l = 20, k = 0; l < L - 8; l += avst, k++) { while (P[j][2] < l) j++; const a = P[j - 1], b = P[j], u = (l - a[2]) / (b[2] - a[2] || 1), x = a[0] + (b[0] - a[0]) * u, y = a[1] + (b[1] - a[1]) * u, r = Math.atan2(b[1] - a[1], b[0] - a[0]); c.save(); c.translate(x, y); c.rotate(r); c.scale(1, sd); c.beginPath(); if (f.front === 'kald' || f.front === 'okk' && k % 2) { c.moveTo(-s, 0); c.lineTo(0, s * 1.55); c.lineTo(s, 0); } else c.arc(0, 0, s, 0, Math.PI); c.closePath(); c.fillStyle = F; c.fill(); c.lineWidth = 1.3; c.strokeStyle = 'rgba(8,20,30,.7)'; c.stroke(); c.restore(); }
    sti(); c.lineWidth = 3.6; c.strokeStyle = F; c.stroke();
  }
  egneLag(c, t) {
    if (this.reise_) { const s = this.reise_, a = alder(s, this.tid), q = this.spes, st = !!(q.strommer && s.strommer); this.fortid.tegn(this, a, { belte: s.belte }); for (const [b, n] of s.linjer || []) tegnBreddegrad(c, this, b, n); if (st) tegnStrom(c, this, a, s.strommer, t, this.rolig.matches); tegnNavn(c, this, a, s.navn, this.W < 700 ? 13 : 15); return st && !this.rolig.matches; }
    let mer = this.vaer.tegn(this, t); const q = this.spes;
    if (this.kystvis && this.kyst) { c.beginPath(); for (const s of this.kyst) if (this.synes(s) && s.r * this.R > 2) this.ring(c, s); c.lineWidth = klem(.7 + this.zoom * .05, .8, 1.5); c.strokeStyle = 'rgba(14,30,44,.72)'; c.stroke(); }
    if (this.bane) for (const o of this.bane) {
      const v = o.s.ll, P = []; for (let i = 0; i < v.length; i += 2) { const p = this.pro(...vek(v[i], v[i + 1])); P.push(p); } for (const [e, f] of [[2.4, 'rgba(8,20,30,.55)'], [0, null]]) for (let i = 1; i < P.length; i++) { const a = P[i - 1], b = P[i]; if (a[2] < .02 || b[2] < .02) continue; const h = o.bane[i][2], b2 = klem((1008 - h) / 13, 1.4, 5.4); c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.lineWidth = b2 + e; c.strokeStyle = f || (h < 940 ? '#ff3d6e' : h < 970 ? '#ff8a3c' : '#ffd84d'); c.stroke(); }
      if (P[0][2] > .02) { c.beginPath(); c.arc(P[0][0], P[0][1], 4, 0, TAU); c.fillStyle = '#fff'; c.fill(); c.lineWidth = 1.6; c.strokeStyle = 'rgba(8,20,30,.8)'; c.stroke(); }
    }
    if (super.egneLag(c, t)) mer = true;
    for (const f of this.fronter || []) this.tegnFront(c, f);
    if (q && (q.HL || q.iso) && this.felter) { const M = this.finnMerker(); if (M) {
      c.textAlign = 'center'; c.textBaseline = 'middle'; const opptatt = []; if (q.HL !== 0) for (const m of M.ut) { const [x, y, z] = this.pro(...vek(m.lon, m.lat)); if (z < .16 || x < this.felt.v + 8 || x > this.W - 14 || y < this.felt.t || y > this.H - this.felt.b) continue; opptatt.push([x, y]); c.font = skrift(27, 850); c.lineWidth = 6; c.lineJoin = 'round'; c.strokeStyle = 'rgba(255,255,255,.95)'; const b = m.L ? 'L' : 'H'; c.strokeText(b, x, y); c.fillStyle = m.L ? '#d3222f' : '#1559c7'; c.fillText(b, x, y); }
      c.font = skrift(11.5, 700); for (const m of M.tall) { const [x, y, z] = this.pro(...vek(m.lon, m.lat)); if (z < .25 || opptatt.some(o => Math.hypot(o[0] - x, o[1] - y) < 26) || x < this.felt.v + 16 || x > this.W - 20) continue; opptatt.push([x, y]); c.beginPath(); c.roundRect(x - 16, y - 8, 32, 16, 5); c.fillStyle = 'rgba(10,26,38,.8)'; c.fill(); c.fillStyle = '#fff'; c.fillText(m.n, x, y + .5); }
    } }
    return mer;
  }
  settFronter(L) { this.fronter = (L || []).map(f => ({ ...f, s: new Strek(f.l.flatMap(([a, b]) => [b, a])) })); this.be(); }
}
