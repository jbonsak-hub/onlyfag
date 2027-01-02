// Jordkloden og kartene i «To jordskjelv i 2010». Hvert land har sitt eget plan med kilometer fra et midtpunkt, så målestokken er helt lik på begge kartene.
// Bildene og tallene lages av scripts/indreoppgaver/haiti-chile.py.
import { Lerretsfigur, bl, el, jevn, klem, myk, rolig, skriv, ut } from './figur.js?v=1';

const RAD = Math.PI / 180, V = 1, BERG = '#ff5a43', jamn = (a, b, x) => { const u = klem((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
const MIDT = { haiti: [-72.6, 18.6], chile: [-72.7, -36.1] };
// Lengde og bredde -> kilometer øst og nord for midtpunktet
export function km(land, [lo, la]) { const [a, b] = MIDT[land], l = (lo - a) * RAD, f = la * RAD, g = b * RAD, c = Math.acos(klem(Math.sin(g) * Math.sin(f) + Math.cos(g) * Math.cos(f) * Math.cos(l), -1, 1)), k = 6371 * (c < 1e-9 ? 1 : c / Math.sin(c)); return [k * Math.cos(f) * Math.sin(l), k * (Math.cos(g) * Math.sin(f) - Math.sin(g) * Math.cos(f) * Math.cos(l))]; }
const PAP = [-72.338, 18.543], CONCE = [-73.05, -36.827], FART = 3; // bruddet løper omtrent 3 km i sekundet
/* Bruddene er tegnet der etterskjelvene (USGS, ../google-earth/jordskjelv-m5-1994-2023.kmz) og målingene sier at berget skled, med myke kanter siden grensene ikke er nøyaktige.
   start: episenteret. byen: navn, sted og når det ristet kraftig der, i sekunder etter at skjelvet startet. */
export const SKJELV = {
  haiti: { land: 'haiti', start: [-72.571, 18.443], flate: [[-72.53, 18.37], [-72.55, 18.52], [-72.72, 18.53], [-72.93, 18.50], [-72.97, 18.36], [-72.75, 18.35]], by: { navn: 'Port-au-Prince', p: PAP, rister: [9, 32] } },
  chile: { land: 'chile', start: [-72.898, -36.122], flate: [[-74.75, -38.2], [-74.45, -37.4], [-74.15, -36.5], [-73.75, -35.6], [-73.3, -34.7], [-72.95, -34.05], [-71.75, -34.05], [-71.95, -34.8], [-72.3, -35.7], [-72.6, -36.5], [-72.8, -37.3], [-73.1, -38.2]], by: { navn: 'Concepción', p: CONCE, rister: [24, 85] } },
  nytt: { land: 'haiti', start: [-73.482, 18.433], flate: [[-73.42, 18.35], [-73.44, 18.50], [-73.75, 18.50], [-74.1, 18.46], [-74.14, 18.34], [-73.8, 18.35]] },
};
// Hjørnene rundes av, for ingen vet nøyaktig hvor bruddet stanset.
const rund = F => F.flatMap((p, i) => { const q = F[(i + 1) % F.length]; return [[bl(p[0], q[0], .25), bl(p[1], q[1], .25)], [bl(p[0], q[0], .75), bl(p[1], q[1], .75)]]; });
for (const q of Object.values(SKJELV)) { q.s = km(q.land, q.start); q.f = rund(rund(q.flate.map(p => km(q.land, p)))); if (q.by) q.b = km(q.land, q.by.p); q.lengst = Math.max(...q.f.map(p => Math.hypot(p[0] - q.s[0], p[1] - q.s[1]))) + 8; }
export const VARER = 105; // sekunder glideren går over
const KART = { haiti: [-330, 330, -330, 330], chile: [-330, 330, -330, 330], sor: [-218, 92, -86, 54], conce: [-128, 74, -150, 50] }, SKARPT = { haiti: 'sor', chile: 'conce' };
const bilder = {}, hent = navn => bilder[navn] ??= (() => { const b = new Image(); b.decoding = 'async'; b.src = new URL(`./bilder/haiti-chile-${navn}.webp?v=${V}`, import.meta.url).href; b.klar = b.decode().then(() => { b.ok = true; }, () => { bilder[navn] = null; }); return b; })();
let tallene; export const hentTall = () => tallene ??= fetch(new URL('./data/haiti-chile-kart.json?v=' + V, import.meta.url)).then(r => r.ok ? r.json() : Promise.reject(Error('Tallene kunne ikke hentes'))).then(d => { const b = Uint8Array.from(atob(d.folk), c => c.charCodeAt(0)), q = new Int16Array(b.buffer), n = q.length / 2; return { n, x: Float32Array.from(q.subarray(0, n), v => v / 50), y: Float32Array.from(q.subarray(n), v => v / 50) }; }).catch(e => { tallene = null; throw e; });

// Hvor langt et punkt er innenfor (pluss) eller utenfor (minus) en flate, i kilometer
function inne([x, y], F) { let d = 1e9, i_ = false; for (let i = 0, j = F.length - 1; i < F.length; j = i++) { const [a, b] = F[i], [c, e] = F[j], u = c - a, v = e - b, t = klem(((x - a) * u + (y - b) * v) / (u * u + v * v), 0, 1); d = Math.min(d, Math.hypot(x - a - u * t, y - b - v * t)); if (b > y !== e > y && x < (c - a) * (y - b) / (e - b) + a) i_ = !i_; } return i_ ? d : -d; }
// En myk maske for bruddflaten: { lerret, x0, y1, km per piksel }
function maske(q) {
  if (q.maske) return q.maske; const xs = q.f.map(p => p[0]), ys = q.f.map(p => p[1]), stor = Math.max(...ys) - Math.min(...ys) > 200, k = stor ? 2 : .25, m = stor ? 22 : 5, x0 = Math.min(...xs) - m, y1 = Math.max(...ys) + m, b = Math.ceil((Math.max(...xs) + m - x0) / k), h = Math.ceil((y1 - Math.min(...ys) + m) / k), L = el('canvas', { width: b, height: h }), c = L.getContext('2d'), I = c.createImageData(b, h);
  for (let j = 0; j < h; j++) for (let i = 0; i < b; i++) I.data[(j * b + i) * 4 + 3] = 255 * jamn(-m * .5, m * .7, inne([x0 + (i + .5) * k, y1 - (j + .5) * k], q.f)); c.putImageData(I, 0, 0); return q.maske = { lerret: L, x0, y1, k, b, h, flate: el('canvas', { width: b, height: h }) };
}
// Bruddet etter t sekunder, med lys kant der det akkurat nå sprekker
function brudd(c, q, t, P, s, styrke = 1) {
  const M = maske(q), o = M.flate.getContext('2d'), r = t * FART, x = (q.s[0] - M.x0) / M.k, y = (M.y1 - q.s[1]) / M.k; if (r <= 0) return; o.globalCompositeOperation = 'source-over'; o.clearRect(0, 0, M.b, M.h);
  const R = Math.max(1, r / M.k), myk_ = Math.min(R, (M.k > 1 ? 16 : 3) / M.k), g = o.createRadialGradient(x, y, 0, x, y, R), glo = 1 - jamn(q.lengst, q.lengst + 26, r), v = `rgba(255,${bl(74, 88, glo)},${bl(52, 62, glo)},${.60 * styrke})`; g.addColorStop(0, v); g.addColorStop(klem(1 - 2.2 * myk_ / R, 0, .98), v); if (glo > 0) g.addColorStop(klem(1 - .9 * myk_ / R, 0, .99), `rgba(255,${bl(74, 205, glo)},${bl(52, 130, glo)},${bl(.6, .95, glo) * styrke})`); g.addColorStop(1, 'rgba(255,90,60,0)');
  o.fillStyle = r > q.lengst + 26 ? v : g; o.fillRect(0, 0, M.b, M.h); o.globalCompositeOperation = 'destination-in'; o.drawImage(M.lerret, 0, 0); const [X, Y] = P([M.x0, M.y1]); c.drawImage(M.flate, X, Y, M.b * M.k * s, M.h * M.k * s);
}
function stjerne(c, [x, y], r) { c.save(); c.translate(x, y); c.beginPath(); for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8 - Math.PI / 2, k = i % 2 ? r * .46 : r; c.lineTo(Math.cos(a) * k, Math.sin(a) * k); } c.closePath(); c.lineJoin = 'round'; c.lineWidth = r * .42; c.strokeStyle = 'rgba(40,8,4,.85)'; c.stroke(); c.fillStyle = '#fff'; c.fill(); c.restore(); }
function bymerke(c, [x, y], r, u) { if (u >= 0) for (const d of [0, .5]) { const f = (u + d) % 1; c.beginPath(); c.arc(x, y, r * (1.2 + 3.6 * f), 0, 7); c.lineWidth = 2; c.strokeStyle = `rgba(255,255,255,${.9 * (1 - f)})`; c.stroke(); } c.beginPath(); c.arc(x, y, r, 0, 7); c.fillStyle = '#fff'; c.fill(); c.lineWidth = Math.max(1.6, r * .42); c.strokeStyle = '#10202b'; c.stroke(); }
// Kule med lys fra øvre venstre side
function kule(c, x, y, r) {
  if (r < .5) return; c.save(); const sk = c.createRadialGradient(x + r * .16, y + r * .22, r * .6, x + r * .16, y + r * .22, r * 1.28); sk.addColorStop(0, 'rgba(2,8,16,.55)'); sk.addColorStop(1, 'rgba(2,8,16,0)'); c.fillStyle = sk; c.beginPath(); c.arc(x + r * .16, y + r * .22, r * 1.28, 0, 7); c.fill();
  const g = c.createRadialGradient(x - r * .38, y - r * .42, r * .04, x - r * .1, y - r * .1, r * 1.12); for (const [u, f] of [[0, '#fff6d8'], [.2, '#ffd67a'], [.52, '#f59b33'], [.82, '#c85f18'], [1, '#7c3410']]) g.addColorStop(u, f); c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); c.restore();
}

// Zoom mellom to utsnitt [x, y, høyde i km]. Gir piksler per km og en funksjon fra kilometer til piksler.
function utsnitt(r, n, fra, til) { const h = fra[2] * (til[2] / fra[2]) ** n, W = (1 / h - 1 / fra[2]) / (1 / til[2] - 1 / fra[2]), cx = bl(fra[0], til[0], W), cy = bl(fra[1], til[1], W), s = r.h / h; return { s, P: ([x, y]) => [r.x + r.b / 2 + (x - cx) * s, r.y + r.h / 2 - (y - cy) * s], km: (X, Y) => [cx + (X - r.x - r.b / 2) / s, cy - (Y - r.y - r.h / 2) / s] }; }
const RADIUS = 30, folketall = n => { const m = Math.round(n / 1e5) / 10; return n >= 995e3 ? String(m).replace('.', ',') + (m === 1 ? ' million' : ' millioner') : n >= 1e4 ? (Math.round(n / 1e4) * 10) + ' 000' : n ? String(n) : 'Ingen'; };

/* spec: { scene? }. Delen velger scenen: 'klode' (kulene og de to firkantene), 'brudd' (to kart side om side) eller 'nytt' (Haiti i 2021 med alle som bor der). */
export class Kartfigur extends Lerretsfigur {
  constructor(spec) {
    super({ alt: 'Jordkloden med Haiti og Chile.', kilde: 'Satellittbilder: EOX og NASA. Kilder', fyll: true, flatenavn: 'kartet', v: { inn: 0, kuler: 0, dode: 0, delt: 0, naer: 0, nytt: 0, ring: 0 }, glider: { navn: 'Tid', min: 0, maks: VARER, steg: .2, start: 0, spill: true, sekunder: 12, les: v => Math.round(v) + ' s', ved: (f, v) => f.spol?.(v) }, ...spec });
    this.surface.classList.add('haiti-kart'); this.tid = 0; for (const n of ['klode', 'haiti', 'chile']) hent(n).klar.then(() => this.be());
  }
  get lag() { return this.layout ??= this.surface.closest('.land-practice-layout'); }
  spol(v) { this.tid = v; if (this.tilstand) this.tilstand.tid = v; this.be(); }
  deloppgave(del, state) {
    const fra = this.del?.scene; this.del = del; this.tilstand = state; this.apnes = Boolean(state.revealed); this.venter = false; const S = del.scene, tid = S === 'brudd';
    this.glider.node.hidden = !tid; this.surface.classList.toggle('med-glider', tid); this.glider.sett(tid ? state.tid ?? 0 : 0); if (S !== 'klode') for (const n of ['sor', 'conce']) hent(n).klar.then(() => this.be());
    const ms = fra && fra !== S ? 1300 : 0; Object.assign(this.v, { naer: 0, dode: 0, ring: 0, inn: 1, nytt: 1 });
    if (S === 'nytt') this.ringklar(); else this.til({ delt: tid ? 1 : 0, kuler: S === 'klode' ? 2 : 0 }, ms); super.deloppgave(del, state);
  }
  rydd() { super.rydd(); this.viser = false; this.glider?.stopp(); }
  // Først hele kloden. Eleven zoomer selv inn på de to firkantene, og så vokser kulene fram.
  introduser(ferdig) {
    const knapp = this.lag?.querySelector('.land-practice-intro button'); if (knapp && this.del.scene !== 'nytt') knapp.textContent = 'Zoom inn på firkantene'; this.ferdig = ferdig; this.stans(); this.glider.node.hidden = true; this.surface.classList.remove('med-glider'); Object.assign(this.v, { inn: 0, kuler: 0, delt: 0, nytt: 0 }); if (this.ring) this.ring.hidden = true; this.venter = true; this.lever = true; this.be();
  }
  async inn() {
    if (!this.venter) return; this.venter = false; this.lever = false; const del = this.del; await this.til({ inn: 1, nytt: 1 }, 1800); if (this.del !== del || !this.surface.isConnected) return; this.ferdig?.();
    if (del.scene === 'nytt') return this.ringklar();
    if (del.scene === 'brudd') { this.glider.node.hidden = false; this.surface.classList.add('med-glider'); this.til({ delt: 1 }, 1300); } else this.til({ kuler: 2 }, 2600, jevn);
  }
  vedFasit(vis) { const ms = this.apnes ? 0 : 1; this.apnes = false; const S = this.del?.scene; if (S === 'klode') this.til({ dode: vis ? 1 : 0 }, ms * (vis ? 1500 : 300)); if (S === 'brudd') { if (vis) { this.glider.stopp(); if (this.tid < VARER * .8) this.glider.sett(VARER); } this.til({ naer: vis ? 1 : 0 }, ms * (vis ? 1900 : 900)); } if (S === 'nytt') { this.til({ ring: vis ? 1 : 0 }, ms * 700); if (this.ring) this.ring.hidden = vis; } }
  // Hvor på kloden et sted ligger, og hvor stor kloden er
  klode(B, H) { const R = bl(Math.min(H * .43, B * .43), Math.min(H * .655, B * .62), this.v.inn), x = bl(B * .5, B * (B > 560 ? .43 : .42), this.v.inn), y = H / 2, a = -9 * RAD; return { R, x, y, pro: ([lo, la]) => { const l = (lo + 72.5) * RAD, f = la * RAD; return [x + R * Math.cos(f) * Math.sin(l), y - R * (Math.sin(f) * Math.cos(a) - Math.cos(f) * Math.sin(a) * Math.cos(l))]; } }; }
  tegn(c, B, H) { c.fillStyle = '#050b13'; c.fillRect(0, 0, B, H); const px = klem(B * .0165, 12.5, 15.5); if (this.del?.scene === 'nytt') return this.tegnNytt(c, B, H, px); if (this.v.delt < 1) this.tegnKlode(c, B, H, px); if (this.v.delt > 0) this.tegnKart(c, B, H, px); }
  rute(B, H, i, K) { const d = myk(klem(this.v.delt, 0, 1)), m = MIDT[i ? 'chile' : 'haiti'], [x, y] = K.pro(m), a = K.R / 6371 * 600, g = Math.round(B * .006) + 2, b = (B - g) / 2; return { x: bl(x - a / 2, i ? b + g : 0, d), y: bl(y - a / 2, 0, d), b: bl(a, b, d), h: bl(a, H, d) }; }
  tegnKlode(c, B, H, px) {
    const K = this.klode(B, H), { v } = this, b = bilder.klode, synlig = 1 - jamn(0, .8, v.delt), smal = B < 560; c.save(); c.globalAlpha = synlig;
    const g = c.createRadialGradient(K.x, K.y, K.R * .96, K.x, K.y, K.R * 1.1); g.addColorStop(0, 'rgba(92,156,226,.5)'); g.addColorStop(.35, 'rgba(70,130,205,.18)'); g.addColorStop(1, 'rgba(60,120,200,0)'); c.fillStyle = g; c.beginPath(); c.arc(K.x, K.y, K.R * 1.1, 0, 7); c.fill();
    if (b?.ok) c.drawImage(b, K.x - K.R * 642 / 640, K.y - K.R * 642 / 640, K.R * 2 * 642 / 640, K.R * 2 * 642 / 640); c.restore();
    for (const i of [0, 1]) { const r = this.rute(B, H, i, K), puls = this.venter && !rolig.matches ? (performance.now() / 1500) % 1 : 1; c.save(); c.globalAlpha = 1 - jamn(.25, 1, v.delt); c.strokeStyle = '#ff3d5e'; c.lineWidth = 2.4; c.strokeRect(r.x, r.y, r.b, r.h); if (puls < 1) { const o = 14 * ut(puls); c.globalAlpha = (1 - puls) * .9; c.lineWidth = 2; c.strokeRect(r.x - o, r.y - o, r.b + 2 * o, r.h + 2 * o); } c.restore(); }
    const nede = jamn(.55, 1, v.inn), vis = 1 - jamn(0, .22, v.delt), navn = nede * vis; if (vis <= 0) return; const stor = klem(H * .0195, 5.6, 9.5), h = K.pro(SKJELV.haiti.start), q = K.pro(SKJELV.chile.start), a = K.R / 6371 * 300 + 8, k0 = jamn(0, .5, v.kuler), k1 = jamn(.9, 2, v.kuler);
    c.save(); c.globalAlpha = navn; kule(c, h[0] - a - stor - 2, h[1], stor * k0); if (k1 > 0 || v.kuler > .7) { const r = stor * jamn(.6, .9, v.kuler) * bl(1, 8, k1); kule(c, q[0] - a - r - 2, q[1], r); if (k1 > .98) skriv(c, smal ? '500 ganger mer' : 'rundt 500 ganger mer energi', q[0] - a - r - 2, q[1] - r - px * .95, { px, just: 'center', f: '#ffe2a6' }); } c.restore();
    // Landene har navn hele tida. Dato og styrke kommer når eleven har zoomet inn.
    c.save(); for (const [p, n, d, s] of [[h, 'Haiti', '12. januar', '7,0'], [q, 'Chile', '27. februar', '8,8']]) { c.globalAlpha = vis; skriv(c, n, p[0] + a + 3, p[1] - px * .62 * nede, { px: px * 1.18, vekt: 750 }); c.globalAlpha = navn; skriv(c, smal ? 'styrke ' + s : d + ', styrke ' + s, p[0] + a + 3, p[1] + px * .72, { px, vekt: 600 }); } c.restore();
    if (v.dode > 0) this.dode(c, B, H, px, h, q, smal);
  }
  // Én prikk er 500 mennesker. Lyse prikker: 100 000. Svake: de neste 100 000, som er usikre.
  dode(c, B, H, px, h, q, smal) {
    const u = this.v.dode, a = smal ? 4.1 : klem(H * .0148, 5.4, 7.4), n = 20, b = n * a, T = smal ? ['over 100 000', 'døde', 'rundt 525 døde', '1 prikk = 500'] : ['trolig over 100 000 døde', 'noen mener over 200 000', 'rundt 525 døde', '1 prikk = 500 mennesker']; c.save(); c.font = `650 ${px}px Inter, system-ui, sans-serif`; const hb = Math.max(b, ...T.map(t => c.measureText(t).width)) / 2 + (smal ? 8 : 12), X = B - hb - (smal ? 5 : 10), x = X - b / 2, y = smal ? 10 : Math.max(14, h[1] - b * .56), r = a * .34; c.fillStyle = `rgba(5,11,19,${.72 * jamn(0, .3, u)})`; c.beginPath(); c.roundRect(X - hb, y - 10, 2 * hb, b + px * 3.2 + 14, 10); c.fill(); for (let i = 0; i < 400; i++) { const j = i / n | 0, f = jamn(j / n * .75, j / n * .75 + .2, u); if (!f) continue; c.globalAlpha = f * (i < 200 ? .95 : .3); c.fillStyle = '#eef3f6'; c.beginPath(); c.arc(x + (i % n + .5) * a, y + (j + .5) * a, r, 0, 7); c.fill(); }
    const t = jamn(.55, .9, u); c.globalAlpha = t; skriv(c, T[0], X, y + b + px * 1.05, { px, just: 'center', halo: null }); skriv(c, T[1], X, y + b + px * 2.3, { px, just: 'center', vekt: 550, halo: null, f: '#c3cdd4' });
    const Y = q[1] + (smal ? 2 : 0); c.globalAlpha = .72 * t; c.fillStyle = '#050b13'; c.beginPath(); c.roundRect(X - hb, Y - px * 1.1, 2 * hb, px * 4.6, 10); c.fill(); c.globalAlpha = t; c.fillStyle = '#eef3f6'; c.beginPath(); c.arc(X, Y, r, 0, 7); c.fill(); skriv(c, T[2], X, Y + px * 1.15, { px, just: 'center', halo: null }); skriv(c, T[3], X, Y + px * 2.5, { px: Math.max(12, px * .88), just: 'center', vekt: 550, f: '#9fb0bb', halo: null }); c.restore();
  }
  tegnKart(c, B, H, px) {
    const { v } = this, K = this.klode(B, H), n = myk(v.naer), klar = jamn(.72, 1, v.delt), t = this.tid;
    for (const i of [0, 1]) {
      const q = i ? SKJELV.chile : SKJELV.haiti, r = this.rute(B, H, i, K), { s, P } = utsnitt(r, n, i ? [0, 24, 600] : [0, 0, 600], i ? [-27, -50, 190] : [11, -12, 190]);
      c.save(); c.globalAlpha = jamn(0, .3, v.delt); c.beginPath(); c.rect(r.x, r.y, r.b, r.h); c.clip(); this.land(c, q.land, P, s); brudd(c, q, t, P, s);
      if (klar > 0) {
        c.globalAlpha = klar; const e = P(q.s), b = P(q.b), ri = q.by.rister, u = t > ri[0] && t < ri[1] && t < VARER ? t * .22 % 1 : -1;
        if (n > .5 && !i) { const a = jamn(.75, 1, v.naer), mx = (e[0] + b[0]) / 2 - px * .2, my = (e[1] + b[1]) / 2 + px * .1; c.save(); c.globalAlpha = a; c.setLineDash([5, 4]); c.lineWidth = 2; c.strokeStyle = '#fff'; c.beginPath(); c.moveTo(...e); c.lineTo(...b); c.stroke(); c.restore(); c.save(); c.globalAlpha = a; skriv(c, '25 km', mx + 2, my + px * 1.25, { px }); c.restore(); }
        stjerne(c, e, px * .62); bymerke(c, b, px * .34, u); this.navn(c, q, i, r, e, b, px, n);
        const S = P(km('chile', [-70.66, -33.45])); if (i && n < .9 && S[0] < r.x + r.b - 6) { c.save(); c.globalAlpha = klar * (1 - n); bymerke(c, S, px * .28, -1); skriv(c, 'Santiago', S[0] - px * .7, S[1] + px * .1, { px, vekt: 600, just: 'right' }); c.restore(); }
        this.maalestokk(c, r, s, px);
      }
      c.restore();
    }
  }
  navn(c, q, i, r, e, b, px, n) {
    // Er det for trangt til høyre for Port-au-Prince, står navnet over punktet og «start» under stjernen.
    const bred = r.b > 260, trang = !i && r.b < 300, o = { px: px * 1.08, vekt: 750 }; c.font = `750 ${px * 1.08}px Inter, system-ui, sans-serif`; const for_ = Math.max(0, b[0] + px * .8 + c.measureText(q.by.navn).width + 8 - r.x - r.b);
    skriv(c, q.by.navn, b[0] + px * .8 - for_, b[1] + px * (i ? .2 : trang ? -1.65 : -.15), o); if (i) skriv(c, 'start', e[0] + px * .95, e[1], { px, vekt: 600 }); else skriv(c, 'start', e[0] - px * (trang ? .5 : .1), e[1] + px * (trang ? 1.5 : -1.3), { px, vekt: 600, just: 'center' });
    skriv(c, (i ? 'Chile' : 'Haiti') + (bred ? i ? ', styrke 8,8' : ', styrke 7,0' : i ? ' 8,8' : ' 7,0'), r.x + px * .9, r.y + px * 1.25, { px: px * 1.15, vekt: 750 });
  }
  maalestokk(c, r, s, px, L = s * 100 > Math.min(r.b * .6, 260) ? 50 : 100) { const x = r.x + px * .9, y = r.y + r.h - px * 1.0, b = L * s; for (const [f, w] of [['rgba(8,20,30,.75)', 5], ['#fff', 2]]) { c.strokeStyle = f; c.lineWidth = w; c.beginPath(); c.moveTo(x, y - 5); c.lineTo(x, y); c.lineTo(x + b, y); c.lineTo(x + b, y - 5); c.stroke(); } skriv(c, L + ' km', x + b + 6, y - 3, { px: Math.max(12, px * .92), vekt: 600 }); }
  // ── Haiti i 2021 ──────────────────────────────────────────────────────────
  nyttUtsnitt(B, H) { const r = { x: 0, y: 0, b: B, h: H }, h = Math.max(124, 246 * H / B); return { ...utsnitt(r, myk(this.v.nytt), [0, 0, Math.min(620, 655 * H / B)], [-57, -21, h]), h }; }
  ringklar() {
    const rot = this.ruter[0].rot; if (!this.ring) {
      this.ring = el('button', { type: 'button', class: 'haiti-ring' }, this.tall = el('span')); rot.append(this.ring);
      const flytt = (x, y) => { const B = rot.clientWidth, H = rot.clientHeight, u = this.nyttUtsnitt(B, H), r = RADIUS * u.s + 3; this.flyttRing(u.km(klem(x, r, B - r), klem(y, r, H - r))); }; // hele ringen holder seg i kartet, så tallet alltid synes
      this.ring.addEventListener('pointerdown', e => { if (e.button) return; e.stopPropagation(); e.preventDefault(); this.ring.focus({ preventScroll: true }); this.ring.setPointerCapture(e.pointerId); const k = rot.getBoundingClientRect(), m = this.ring.getBoundingClientRect(), dx = e.clientX - m.left - m.width / 2, dy = e.clientY - m.top - m.height / 2, dra = h => flytt(h.clientX - dx - k.left, h.clientY - dy - k.top), slutt = () => { this.ring.removeEventListener('pointermove', dra); this.ring.classList.remove('dras'); }; this.ring.classList.add('dras'); this.ring.addEventListener('pointermove', dra); this.ring.addEventListener('pointerup', slutt, { once: true }); this.ring.addEventListener('pointercancel', slutt, { once: true }); });
      this.ring.addEventListener('keydown', e => { const v = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]; if (!v) return; e.preventDefault(); const [x, y] = this.midt; const s = this.nyttUtsnitt(rot.clientWidth, rot.clientHeight).s * (e.shiftKey ? 2 : 8.5), q = this.nyttUtsnitt(rot.clientWidth, rot.clientHeight).P([x, y]); flytt(q[0] + v[0] * s, q[1] + v[1] * s); });
    }
    this.ring.hidden = this.viser || false; this.flyttRing(this.tilstand.ring ?? [-45, Math.max(-83, 11 - this.nyttUtsnitt(rot.clientWidth, rot.clientHeight).h / 2)]); hentTall().then(d => { this.folk = d; this.flyttRing(this.midt); }).catch(() => {});
  }
  // Ringen fester seg til stedet der et skjelv startet når den er nær nok.
  flyttRing(p) { for (const q of [SKJELV.haiti, SKJELV.nytt]) if (Math.hypot(p[0] - q.s[0], p[1] - q.s[1]) < 6) p = [...q.s]; this.midt = this.tilstand.ring = p; this.tall.textContent = this.folk ? folketall(this.tell(p)) + ' bor her' : '…'; this.ring.setAttribute('aria-label', 'Ring med 30 kilometer radius. ' + (this.folk ? folketall(this.tell(p)) + ' mennesker bor innenfor. ' : '') + 'Flytt med piltastene.'); this.be(); }
  tell([x, y]) { const { n, x: X, y: Y } = this.folk; let t = 0; for (let i = 0; i < n; i++) if ((X[i] - x) ** 2 + (Y[i] - y) ** 2 < RADIUS * RADIUS) t++; return t * 2000; }
  tegnNytt(c, B, H, px) {
    const { v } = this, u = this.nyttUtsnitt(B, H), { s, P } = u, klar = jamn(.8, 1, v.nytt); this.land(c, 'haiti', P, s); c.fillStyle = `rgba(4,12,20,${.34 * klar})`; c.fillRect(0, 0, B, H);
    if (this.folk && klar > 0) { const { n, x, y } = this.folk, r = klem(s * .36, 1, 1.7), d = r * 2; c.globalAlpha = klar; c.fillStyle = '#ffe7a3'; for (let i = 0; i < n; i++) { const [X, Y] = P([x[i], y[i]]); if (X > -3 && Y > -3 && X < B + 3 && Y < H + 3) c.fillRect(X - r, Y - r, d, d); } c.globalAlpha = 1; }
    if (v.nytt < 1) { const w = 246, h = u.h, [X, Y] = P([-57 - w / 2, -21 + h / 2]); c.save(); c.globalAlpha = 1 - jamn(.75, 1, v.nytt); c.strokeStyle = '#ff3d5e'; c.lineWidth = 2.4; c.strokeRect(X, Y, w * s, h * s); const puls = this.venter && !rolig.matches ? (performance.now() / 1500) % 1 : 1; if (puls < 1) { const o = 14 * ut(puls); c.globalAlpha = (1 - puls) * .9; c.strokeRect(X - o, Y - o, w * s + 2 * o, h * s + 2 * o); } c.restore(); }
    c.save(); c.globalAlpha = klar; for (const q of [SKJELV.haiti, SKJELV.nytt]) brudd(c, q, 1e3, P, s, .9); c.restore();
    // Ringene ligger under navnene, så streken ikke går over dem: den eleven drar i, og de to i fasiten.
    const ring = e => { c.beginPath(); c.arc(e[0], e[1], RADIUS * s, 0, 7); c.fillStyle = 'rgba(255,255,255,.1)'; c.fill(); for (const [f, w] of [['rgba(8,20,30,.55)', 5.5], ['#fff', 2.5]]) { c.strokeStyle = f; c.lineWidth = w; c.stroke(); } };
    if (this.ring && !this.ring.hidden) ring(P(this.midt));
    if (v.ring > 0 && this.folk) for (const q of [SKJELV.haiti, SKJELV.nytt]) { const e = P(q.s); c.save(); c.globalAlpha = v.ring; ring(e); skriv(c, folketall(this.tell(q.s)) + ' bor her', e[0], Math.max(px * 1.2, e[1] - RADIUS * s - px), { px: px * 1.1, vekt: 750, just: 'center' }); c.restore(); }
    c.save(); c.globalAlpha = klar; const by = P(SKJELV.haiti.b); bymerke(c, by, px * .34, -1); skriv(c, 'Port-au-Prince', by[0] - px * .7, by[1] - px * .75, { px: px * 1.05, vekt: 750, just: 'right' });
    for (const [q, a, st] of [[SKJELV.haiti, '2010', '7,0'], [SKJELV.nytt, '2021', '7,2']]) { const e = P(q.s); stjerne(c, e, px * .62); skriv(c, B < 560 ? a : a + ', styrke ' + st, e[0], e[1] + px * 1.45, { px, vekt: 700, just: 'center' }); } this.maalestokk(c, { x: 0, y: 0, b: B, h: H }, s, px, 50); c.restore();
    // Tallet står over ringen, eller øverst i den når det ikke er plass over. Det holder seg inne i kartet.
    if (this.ring && !this.ring.hidden) { const e = P(this.midt), d = RADIUS * s * 2, t = this.tall, b = t.offsetWidth / 2 + 4, h = t.offsetHeight + 5; Object.assign(this.ring.style, { left: e[0] + 'px', top: e[1] + 'px', width: d + 'px', height: d + 'px' }); Object.assign(t.style, { left: d / 2 + klem(e[0], b, B - b) - e[0] + 'px', top: (e[1] - d / 2 - h < 3 ? 5 : -h) + 'px' }); }
  }
  land(c, land, P, s) { const tegn = (navn, a) => { const b = bilder[navn], [x0, x1, y0, y1] = KART[navn]; if (!b?.ok || a <= 0) return; const [X, Y] = P([x0, y1]), ga = c.globalAlpha; c.globalAlpha = ga * a; c.drawImage(b, X, Y, (x1 - x0) * s, (y1 - y0) * s); c.globalAlpha = ga; }; tegn(land, 1); tegn(SKARPT[land], jamn(.8, 1.5, s)); }
}
