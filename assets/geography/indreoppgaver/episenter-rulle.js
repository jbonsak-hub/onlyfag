// Papirstrimmelen fra seismografen i «Hvor startet jordskjelvet?»: kurver, nål og forstørrelsesglass.
import { klem } from '../kartoppgaver/kart.js?v=k9';
import { bl, skriv } from './figur.js?v=1';

export const BLEKK = '#23303a';
const HZ = 50;
// Svake og kraftige utslag trekkes litt nærmere hverandre, så begge synes på samme strimmel.
const samle = v => Math.sign(v) * Math.abs(v) ** .65;

export class Kurve {
  // y: målinger fra −1 til 1, t0: tiden ved den første målingen i sekunder.
  constructor(y, t0 = 0, rett = false) { this.ra = y; this.y = rett ? y : Float32Array.from(y, samle); this.t0 = t0; this.slutt = t0 + y.length / HZ; }
  bit(a, b) { return this.ra.subarray(Math.round((a - this.t0) * HZ), Math.round((b - this.t0) * HZ)); }
  ved(t) { const i = (t - this.t0) * HZ, n = Math.floor(i); return n < 0 || n >= this.y.length - 1 ? 0 : bl(this.y[n], this.y[n + 1], i - n); }
  topp(a, b) { let m = 0; for (let i = Math.max(0, Math.floor((a - this.t0) * HZ)); i < Math.min(this.y.length, (b - this.t0) * HZ); i++) m = Math.max(m, Math.abs(this.y[i])); return m; }
}
export function fraData({ y, t0 }, maks = 32000, rett = false) {
  const b = Uint8Array.from(atob(y), t => t.charCodeAt(0)), d = new DataView(b.buffer); return new Kurve(Float32Array.from({ length: b.length / 2 }, (_, i) => d.getInt16(i * 2, true) / maks), t0, rett);
}
// Elevens egne skjelv: den svake og den kraftige delen av en ekte kurve, flyttet fra hverandre så pausen passer til avstanden.
export function lagKurve(svak, kraftig, p, s, styrke, slutt) {
  const n = svak.length, m = kraftig.length, hale = 5 * HZ;
  return new Kurve(Float32Array.from({ length: Math.ceil(slutt * HZ) }, (_, i) => {
    const a = i - Math.round(p * HZ), b = i - Math.round(s * HZ); if (a < 0) return 0; if (b >= 0) return b < m ? styrke * kraftig[b] * Math.min(1, (m - b) / hale) : 0;
    const k = a % (2 * n - 2); return styrke * svak[k < n ? k : 2 * n - 2 - k]; // blir pausen lang, går den svake delen fram og tilbake
  }));
}

const rund = (c, x, y, b, h, r) => { c.beginPath(); c.roundRect(x, y, b, h, r); };
/* r: { x, y, b, h } på skjermen, pps: piksler per sekund, tPen og xPen: tiden og plassen der nåla skriver nå,
   kurve, farge, bredde på streken, tall: null eller tiden sekundene telles fra, unna og slutt: steder sekundene ikke skal stå, tone: pikslene de toner inn over mens strimmelen går, nal: 0–1 hvor tydelig nåla er. */
export function strimmel(c, r) {
  const { x, y, b, h } = r;
  c.save(); c.shadowColor = 'rgba(0,10,20,.5)'; c.shadowBlur = 16; c.shadowOffsetY = 3; const g = c.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, '#e6dcc4'); g.addColorStop(.1, '#f6efdf'); g.addColorStop(.5, '#fcf8ee'); g.addColorStop(.9, '#f4ecda'); g.addColorStop(1, '#ddd1b6'); c.fillStyle = g; rund(c, x, y, b, h, 5); c.fill(); c.restore();
}
export function rutenett(c, { x, y, b, h, pps, tPen, xPen, tall = null, px = 12, unna = [], slutt = x + b - 20, tone = 0 }) {
  const t = X => tPen - (xPen - X) / pps, X = s => xPen - (tPen - s) * pps, nr = tall ?? 0;
  for (let s = Math.ceil(t(x) - nr); s + nr < t(x + b); s++) {
    const q = X(s + nr), tier = s % 10 === 0, fem = s % 5 === 0; c.fillStyle = tier ? 'rgba(128,96,52,.42)' : fem ? 'rgba(128,96,52,.27)' : 'rgba(128,96,52,.13)'; c.fillRect(q - .5, y + 1, 1, h - 2);
    if (tall !== null && (tier || fem && pps > 13) && s > 0 && q < slutt && !unna.some(u => Math.abs(u - q) < 32)) { c.globalAlpha = tone ? Math.min(1, (slutt - q) / tone) : 1; skriv(c, s + ' s', q, y + h - px * .75, { f: '#6d5a3c', px, vekt: 600, just: 'center', halo: '#f6efdf' }); c.globalAlpha = 1; }
  }
}
export function strek(c, { x, y, b, h, pps, tPen, xPen, kurve, farge, bredde = 1.5, utslag = .42, fra = -Infinity, til = tPen }) {
  const m = y + h * .5, A = h * utslag, t0 = Math.max(fra, tPen - (xPen - x) / pps), t1 = Math.min(til, kurve.slutt), i0 = Math.max(0, Math.floor((t0 - kurve.t0) * HZ)), i1 = Math.min(kurve.y.length - 1, Math.ceil((t1 - kurve.t0) * HZ)), X = s => xPen - (tPen - s) * pps;
  if (til < t0) return;
  c.save(); rund(c, x, y, b, h, 5); c.clip(); c.beginPath(); c.moveTo(Math.max(x, X(t0)), m);
  if (kurve.t0 > t0) c.lineTo(Math.min(xPen, X(kurve.t0)), m);
  for (let i = i0; i <= i1; i++) c.lineTo(X(kurve.t0 + i / HZ), m - kurve.y[i] * A);
  if (til > kurve.slutt) c.lineTo(X(til), m);
  c.strokeStyle = farge; c.lineWidth = bredde; c.lineJoin = 'round'; c.stroke(); c.restore();
}
// Nåla henger i en arm fra høyre kant og følger utslaget.
export function nal(c, { x, y, b, h, xPen, utslag = .42 }, v, a, farge) {
  if (a < .01) return; const m = y + h * .5, sx = x + b - 3, sy = m, px = xPen, py = m - v * h * utslag, v0 = Math.atan2(py - sy, px - sx);
  c.save(); c.globalAlpha = a; c.shadowColor = 'rgba(20,20,20,.4)'; c.shadowBlur = 5; c.shadowOffsetY = 4; c.strokeStyle = '#3d4a55'; c.lineCap = 'round'; c.lineWidth = 4; c.beginPath(); c.moveTo(sx, sy); c.lineTo(px + 10 * Math.cos(v0 + Math.PI), py + 10 * Math.sin(v0 + Math.PI)); c.stroke(); c.shadowColor = 'transparent';
  c.strokeStyle = '#93a3b0'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(sx, sy - 1); c.lineTo(px + 10 * Math.cos(v0 + Math.PI), py - 1 + 10 * Math.sin(v0 + Math.PI)); c.stroke();
  c.fillStyle = farge; c.beginPath(); c.moveTo(px, py); c.lineTo(px + 12 * Math.cos(v0 + Math.PI + .28), py + 12 * Math.sin(v0 + Math.PI + .28)); c.lineTo(px + 12 * Math.cos(v0 + Math.PI - .28), py + 12 * Math.sin(v0 + Math.PI - .28)); c.fill();
  c.fillStyle = '#3d4a55'; c.beginPath(); c.arc(sx, sy, 9, 0, 7); c.fill(); c.fillStyle = '#b9c6d0'; c.beginPath(); c.arc(sx, sy, 3.2, 0, 7); c.fill(); c.restore();
}
// Forstørrelsesglasset viser kurven rundt streken, strukket ut i tid og med større utslag der ristingen er svak.
export function lupe(c, { x, y, R, kurve, t, farge, a }) {
  if (a < .01) return; const halv = 1.5, p = R / halv, topp = kurve.topp(t - halv, t + halv), A = R * Math.min(.62 / Math.max(topp, .004), 7), k = .86 + .14 * a;
  c.save(); c.globalAlpha = a; c.translate(x, y); c.scale(k, k); c.shadowColor = 'rgba(0,8,16,.55)'; c.shadowBlur = 18; c.shadowOffsetY = 5; c.fillStyle = '#fcf8ee'; c.beginPath(); c.arc(0, 0, R, 0, 7); c.fill(); c.shadowColor = 'transparent'; c.save(); c.clip();
  for (let s = Math.ceil((t - halv) * 2) / 2; s < t + halv; s += .5) { c.fillStyle = Number.isInteger(s) ? 'rgba(128,96,52,.34)' : 'rgba(128,96,52,.14)'; c.fillRect((s - t) * p - .5, -R, 1, 2 * R); }
  c.beginPath(); for (let X = -R - 2; X <= R + 2; X += 1) { const v = -kurve.ved(t + X / p) * A; X === -R - 2 ? c.moveTo(X, v) : c.lineTo(X, v); } c.strokeStyle = farge; c.lineWidth = 2.4; c.lineJoin = 'round'; c.stroke();
  c.fillStyle = BLEKK; c.fillRect(-1, -R, 2, 2 * R); c.restore(); c.strokeStyle = '#fff'; c.lineWidth = 4; c.beginPath(); c.arc(0, 0, R, 0, 7); c.stroke(); c.strokeStyle = BLEKK; c.lineWidth = 1.4; c.beginPath(); c.arc(0, 0, R + 2.4, 0, 7); c.stroke(); c.restore();
}
