// Byen i «Hvor startet jordskjelvet?»: to skjelv målt av samme måler, og bakken sett fra siden når fasiten åpnes.
import { bl, el, klem, rolig, skriv } from './figur.js?v=1';
import { km, mot, stjerne } from './episenter-kart.js?v=1';
import { rutenett, strek, strimmel } from './episenter-rulle.js?v=1';

const SENTRUM = [-43.531, 172.636], MAALER = [-43.5312, 172.6197], SEKUNDER = 32, FART = 5, P = 6, S = 24 / 7, TETT = 1.15; // TETT: sekunder mellom ringene
// start: når skjelvet startet, regnet i sekunder fra begynnelsen av kurven. topp: største utslag i kurven, som andel av g.
export const TO = {
  s10: { dato: '4. september 2010', aar: '2010', styrke: 'styrke 7,1', sted: [-43.527, 172.168], dyp: 10, farge: '#6a46d8', lys: '#cfc2ff', start: -3.5, kraft: 1.35, topp: .15, avstand: 'rundt 40 km' },
  s11: { dato: '22. februar 2011', aar: '2011', styrke: 'styrke 6,2', sted: [-43.58, 172.68], dyp: 5, farge: '#d3131f', lys: '#ffd0c2', start: 1.1, kraft: 1, topp: .53, avstand: 'rundt 6 km' },
};
const TOPP = .57, BEGGE = Object.keys(TO);

export class By {
  constructor(figur, kurver) {
    this.f = figur; this.kurver = { s10: kurver.CBGS10, s11: kurver.CBGS11 }; this.gang = {};
    this.knapper = Object.fromEntries(BEGGE.map(n => {
      const b = el('button', { type: 'button', class: 'episenter-spill', style: `--f:${TO[n].farge}`, 'aria-label': `Spill av skjelvet ${TO[n].dato}, ${TO[n].styrke}` }, el('span', { class: 'episenter-pil', 'aria-hidden': 'true' }), TO[n].dato);
      for (const h of ['pointerdown', 'keydown']) b.addEventListener(h, e => e.stopPropagation()); b.addEventListener('click', e => { e.stopPropagation(); this.spill(n); }); return [n, b];
    }));
    this.felt = el('div', { class: 'episenter-knapper', role: 'group', 'aria-label': 'Spill av skjelvene', hidden: true }, ...Object.values(this.knapper)); figur.ruter[0].rot.append(this.felt);
  }
  rydd() { this.felt.hidden = true; this.spilt = null; for (const n of BEGGE) if (this.gang[n]) this.gang[n] = { ferdig: true }; }
  // spilt: hvilke skjelv som alt er spilt av i denne deloppgaven. Kurvene deres står ferdig tegnet.
  vis(spilt) { this.spilt = spilt; for (const n of BEGGE) this.gang[n] = spilt[n] ? { ferdig: true } : null; }
  tid(n, na = performance.now()) { const g = this.gang[n]; return !g ? -Infinity : g.ferdig ? SEKUNDER : TO[n].start - .2 + (na - g.start) / 1000 * FART; }
  spill(n) { if (this.spilt) this.spilt[n] = true; this.gang[n] = rolig.matches ? { ferdig: true } : { start: performance.now() }; this.f.lever = true; this.f.be(); }
  spillResten() { for (const n of BEGGE) if (!this.gang[n]) this.spill(n); }
  get gar() { return BEGGE.some(n => this.gang[n] && !this.gang[n].ferdig); }

  // ── Kartet ────────────────────────────────────────────────────────────────
  tegnKart(c, B, H, na) {
    const { f } = this, { v } = f, liten = f.liten, ppk = f.pxPerKm(SENTRUM[0]); c.save();
    if (v.snitt > .01) for (const n of BEGGE) this.avstand(c, n, v.snitt * v.to);
    for (const n of BEGGE) { const t = this.tid(n, na) - TO[n].start; if (this.gang[n]?.ferdig || t < 0) continue; if (this.tid(n, na) >= SEKUNDER) { this.gang[n] = { ferdig: true }; continue; } this.ringer(c, n, t, ppk); }
    // Måleren rister, og gløden rundt den viser hvor kraftig.
    let q = 0, farge = '#fff'; for (const n of BEGGE) if (!this.gang[n]?.ferdig) { const t = this.tid(n, na), k = t > 0 ? this.kurver[n].topp(t - .7, t + .1) : 0; if (k > q) { q = k; farge = TO[n].farge; } }
    const [X, Y] = f.punkt(MAALER), a = v.to, r = f.px(10, 8), x = X + Math.sin(na / 17) * 15 * q, y = Y + Math.cos(na / 23) * 8 * q;
    if (q > .01) { c.globalAlpha = .34; c.fillStyle = farge; c.beginPath(); c.arc(X, Y, (10 + 78 * q) * f.str, 0, 7); c.fill(); }
    c.globalAlpha = a; c.save(); c.shadowColor = 'rgba(0,0,0,.5)'; c.shadowBlur = 5; c.shadowOffsetY = 1.5; c.beginPath(); c.moveTo(x, y - r); c.lineTo(x + r * .95, y + r * .72); c.lineTo(x - r * .95, y + r * .72); c.closePath(); c.fillStyle = '#fff'; c.fill(); c.restore(); c.strokeStyle = '#23303a'; c.lineWidth = 2; c.lineJoin = 'round'; c.stroke();
    skriv(c, 'Christchurch', X, Y - r - f.px(14, 11), { px: f.px(18, 15), vekt: 750, just: 'center' });
    for (const n of BEGGE) { const [sx, sy] = f.punkt(TO[n].sted), t = this.gang[n]?.ferdig ? 99 : this.tid(n, na) - TO[n].start; c.globalAlpha = n === 's11' ? v.by : a; stjerne(c, sx, sy, f.px(1.4, 1.15) * (t > 0 && t < 30 ? 1 + .6 * Math.exp(-t / 3) * Math.sin(t * 2.2) ** 2 : 1), TO[n].farge); }
    c.restore();
  }
  // Ringene er kurven lagt ut over kartet: hver ring er så kraftig at den passer med utslaget når den når måleren, og den svekkes på veien.
  ringer(c, n, t, ppk) {
    const { f } = this, s = TO[n], d = km(s.sted, MAALER), ring = (r, b, a) => { f.bane(c, Array.from({ length: 90 }, (_, i) => mot(s.sted, r, i * 4)), true); c.globalAlpha = a; c.lineWidth = b * f.str; c.stroke(); };
    c.strokeStyle = s.lys; if (t * P < 120) ring(t * P, 1.4, .5 / (1 + t * P / 30));
    for (let ut = .3; ut < t; ut += TETT) { const r = (t - ut) * S; if (r > 95) continue; const T = s.start + ut + d / S, A = this.kurver[n].topp(T - TETT * .6, T + TETT * .6) * (d + 6) / (r + 6); if (A > .012) ring(r, Math.min(.7 + 10.5 * A, 9), klem(.16 + 1.5 * A, 0, .95)); }
  }
  avstand(c, n, a) {
    const { f } = this, s = TO[n], [x, y] = f.punkt(s.sted), [X, Y] = f.punkt(MAALER), px = f.px(14, 12.5); c.save(); c.globalAlpha = a; c.setLineDash([7, 5]); c.beginPath(); c.moveTo(x, y); c.lineTo(X, Y); c.strokeStyle = 'rgba(255,255,255,.95)'; c.lineWidth = 4 * f.str; c.stroke(); c.strokeStyle = s.farge; c.lineWidth = 2.4 * f.str; c.stroke(); c.setLineDash([]);
    if (n === 's10') f.lapp(c, s.avstand, bl(x, X, .5), bl(y, Y, .5), s.farge, px); else f.lapp(c, s.avstand, x + f.px(52, 46), y - f.px(32, 25), s.farge, px); c.restore();
  }

  // ── Strimmelen: to papirbiter med samme skala ─────────────────────────────
  tegnStrimmel(c, r, na) {
    const { f } = this, { v } = f, liten = f.liten, mellomrom = liten ? 5 : 8, b = (r.b - mellomrom) / 2, px = f.px(14.5, 12.5);
    BEGGE.forEach((n, i) => {
      const s = TO[n], q = { ...r, x: r.x + i * (b + mellomrom), b }, pps = b / SEKUNDER, t = this.tid(n, na); strimmel(c, q); c.save(); c.beginPath(); c.roundRect(q.x, q.y, q.b, q.h, 5); c.clip(); rutenett(c, { ...q, pps, tPen: 0, xPen: q.x });
      // I fasiten viser et felt hvor store utslagene var i 2010.
      if (v.maal > .01) { const A = TO.s10.topp / TOPP * .44 * q.h, m = q.y + q.h / 2; c.globalAlpha = v.maal; c.fillStyle = 'rgba(106,70,216,.2)'; c.fillRect(q.x, m - A, q.b, 2 * A); c.fillStyle = 'rgba(106,70,216,.75)'; for (const k of [-A, A]) c.fillRect(q.x, m + k - .7, q.b, 1.4); if (i) skriv(c, 'så mye i 2010', q.x + q.b - 8, m + A + px * .75, { px: px - .5, f: TO.s10.farge, vekt: 700, just: 'right', halo: '#fbf6ea' }); c.globalAlpha = 1; }
      c.restore();
      if (t > 0) { strek(c, { ...q, pps, tPen: Math.min(t, SEKUNDER), xPen: q.x + Math.min(t, SEKUNDER) * pps, kurve: this.kurver[n], farge: s.farge, bredde: f.px(1.7, 1.3), utslag: .44 }); if (t < SEKUNDER) { const X = q.x + t * pps, Y = q.y + q.h / 2 - this.kurver[n].ved(t) * .44 * q.h; c.fillStyle = s.farge; c.beginPath(); c.arc(X, Y, 4, 0, 7); c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 1.6; c.stroke(); } }
      skriv(c, `${liten ? s.aar : s.dato}, ${s.styrke}`, q.x + q.b - 9, q.y + px * 1.1, { px, f: s.farge, vekt: 700, just: 'right', halo: '#fbf6ea' });
      if (!i) skriv(c, 'Målt midt i byen', q.x + 9, q.y + q.h - px * .95, { px: px - 1, f: '#6d5a3c', vekt: 600, halo: '#f6efdf' });
    });
  }

  // ── Bakken sett fra siden, i samme målestokk som kartet rett over ─────────
  snittH(B, H, ppk) { return Math.max(this.f.rulleH(H) + 4, 11.8 * ppk); }
  tegnSnitt(c, B, H, na) {
    const { f } = this, { v } = f, liten = f.liten, ppk = f.pxPerKm(SENTRUM[0]), h = this.snittH(B, H, ppk), y0 = bl(H + 20, H - h, v.snitt), px = f.px(15); if (y0 > H) return;
    c.save(); const g = c.createLinearGradient(0, y0, 0, y0 + h); g.addColorStop(0, '#8b6d4b'); g.addColorStop(.18, '#75593e'); g.addColorStop(1, '#3d2d23'); c.shadowColor = 'rgba(0,8,16,.6)'; c.shadowBlur = 14; c.shadowOffsetY = -3; c.fillStyle = g; c.fillRect(0, y0, B, H - y0 + 20); c.shadowColor = 'transparent'; c.beginPath(); c.rect(0, y0, B, H - y0); c.clip();
    this.steiner(c, B, y0, h); c.fillStyle = '#7fae5e'; c.fillRect(0, y0, B, 3.5); const kyst = f.punkt([SENTRUM[0], 172.752])[0]; c.fillStyle = '#3f8fc6'; c.fillRect(kyst, y0, B - kyst, 3.5);
    // Bølgene fra hvert startpunkt: tykke ved starten, tynne lenger unna.
    for (const n of BEGGE) { const s = TO[n], t = this.gang[n]?.ferdig ? 0 : this.tid(n, na) - s.start, front = t > 0 ? t * S : v.bolge * 44, x = f.punkt(s.sted)[0], y = y0 + s.dyp * ppk; c.strokeStyle = s.lys; for (let r = 2; r < front; r += liten ? 4 : 2.6) { const k = s.kraft / (1 + r / 7) * klem((front - r) / 3, 0, 1); c.globalAlpha = klem(k * 1.35, 0, .95) * v.snitt; c.lineWidth = .6 + 6.5 * k; c.beginPath(); c.arc(x, y, r * ppk, 0, 7); c.stroke(); } }
    c.restore(); c.save(); c.globalAlpha = v.snitt;
    for (const n of BEGGE) {
      const s = TO[n], [x, ye] = f.punkt(s.sted), y = y0 + s.dyp * ppk; c.setLineDash([3, 4]); c.beginPath(); c.moveTo(x, ye + 8); c.lineTo(x, y); c.strokeStyle = 'rgba(0,0,0,.5)'; c.lineWidth = 4; c.stroke(); c.strokeStyle = '#fff'; c.lineWidth = 1.8; c.stroke(); c.setLineDash([]);
      const t = `${s.dyp} km ned`, q = f.px(14, 12.5); c.font = `700 ${q}px Inter, system-ui, sans-serif`; f.lapp(c, t, x + f.px(19, 15) + (c.measureText(t).width + q) / 2, y, s.farge, q); stjerne(c, x, y, f.px(1.5, 1.15), s.farge);
    }
    this.hus(c, f.punkt(SENTRUM)[0], y0 + 1, f.px(1.15, .8)); c.globalAlpha = klem(v.snitt * 5 - 4, 0, 1); skriv(c, 'Bakken sett fra siden', B - (liten ? 8 : 12), H - px * .95, { px: px - 1, vekt: 600, f: '#f1e7da', just: 'right' }); c.restore();
  }
  steiner(c, B, y0, h) {
    if (!this.korn) { let s = 7; const t = () => (s = s * 16807 % 2147483647) / 2147483647; this.korn = Array.from({ length: 420 }, () => [t(), t() ** .9, .5 + 1.7 * t(), t() > .5]); }
    for (const [u, w, r, lys] of this.korn) { c.fillStyle = lys ? 'rgba(255,226,186,.13)' : 'rgba(20,8,0,.2)'; c.beginPath(); c.ellipse(u * B, y0 + 5 + w * h, r * 1.7, r, 0, 0, 7); c.fill(); }
  }
  hus(c, x, y, k) {
    c.save(); c.translate(x, y); c.scale(k, k); c.fillStyle = '#fff'; c.strokeStyle = '#23303a'; c.lineWidth = 1.3; c.lineJoin = 'round';
    for (const [u, b, h, spiss] of [[-25, 10, 8, 1], [-14, 7, 15, 0], [-6, 9, 21, 0], [4, 7, 13, 0], [12, 10, 8, 1]]) { c.beginPath(); c.moveTo(u, 0); c.lineTo(u, -h); if (spiss) c.lineTo(u + b / 2, -h - 5); c.lineTo(u + b, -h); c.lineTo(u + b, 0); c.closePath(); c.fill(); c.stroke(); }
    c.restore();
  }
  plasser() { const { f } = this; if (this.felt.hidden) return; this.felt.style.fontSize = f.px(14.4, 12.8) + 'px'; for (const n of BEGGE) { const b = this.knapper[n], [x, y] = f.punkt(TO[n].sted), w = b.offsetWidth || 150; b.style.left = klem(x - w / 2, 6, f.B - w - 6) + 'px'; b.style.top = y + f.px(18, 14) + 'px'; } }
}
