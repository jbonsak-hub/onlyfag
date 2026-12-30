// Badeender som driver med gjennomsnittsstrømmen, 1 % av vinden og små tilfeldige sidesprang.
import { fart } from './data.js?v=1';
const R = Math.PI / 180, FARGE = ['#ffd23c', '#ff6b57', '#7ddc6a', '#6cc2ff'];
const DIFF = Math.sqrt(2 * 3000 * 43200), VINDDEL = .01, DT = 43200;
function tilfeldig(s) { return () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function figur(farge, px) {
  const c = document.createElement('canvas'), d = 2, s = px * d; c.width = c.height = s; const x = c.getContext('2d'); x.scale(s / 24, s / 24); x.lineJoin = 'round'; x.strokeStyle = '#1b2a33'; x.lineWidth = 1.5;
  x.fillStyle = '#ff8f2e'; x.beginPath(); x.moveTo(17, 8); x.lineTo(22.6, 9.6); x.lineTo(17, 11.4); x.closePath(); x.fill(); x.stroke();
  x.fillStyle = farge; x.beginPath(); x.moveTo(2.2, 12); x.quadraticCurveTo(5, 14, 9.5, 12.6); x.bezierCurveTo(9.4, 9.8, 8.6, 3.4, 13.6, 3.4); x.bezierCurveTo(19.4, 3.4, 19, 10, 16.8, 12.2); x.bezierCurveTo(21.6, 17.4, 16.8, 20.8, 11.4, 20.8); x.bezierCurveTo(5, 20.8, 1.6, 17.4, 2.2, 12); x.closePath(); x.fill(); x.stroke();
  x.fillStyle = '#14212a'; x.beginPath(); x.arc(14.8, 7.4, 1.15, 0, 7); x.fill(); return c;
}
export class Ender {
  constructor(strom, vind, valg = {}) { this.strom = strom; this.vind = vind; this.L = []; this.dag = 0; this.tempo = 20; this.gaar = false; this.maks = Infinity; this.spor = true; this.px = 17; Object.assign(this, valg); this.bilde = FARGE.map(f => figur(f, 40)); }
  /** Slipper n ender rundt et sted. farge = nr. 0–3. Gir false hvis stedet er på land. */
  slipp(lon, lat, n = 100, farge = 0, bredde = .35, fro = 7) {
    const u = [0, 0]; if (!fart(this.strom, lon, lat, u)) return false; const r = tilfeldig(fro + farge * 101), g = () => Math.sqrt(-2 * Math.log(r() + 1e-9)) * Math.cos(6.2832 * r());
    for (let i = 0; i < n; i++) { let a = lon, b = lat; for (let f = 0; f < 6; f++) { const p = lon + g() * bredde / Math.cos(lat * R), q = lat + g() * bredde; if (fart(this.strom, p, q, u)) { a = p; b = q; break; } } this.L.push({ lon: a, lat: b, farge, land: 0, ut: this.dag, g, spor: [a, b], fase: r() * 6.28 }); }
    return true;
  }
  tom() { this.L = []; this.dag = 0; this.rest = 0; this.gaar = false; }
  steg(dt) { if (!this.gaar) return false; this.rest = (this.rest || 0) + dt * this.tempo; let n = 0; while (this.rest >= .5 && n++ < 90) { this.rest -= .5; this.halvdogn(); if (this.dag >= this.maks) { this.dag = this.maks; this.gaar = false; this.ferdig?.(); break; } } this.endret?.(); return true; }
  halvdogn() {
    this.dag += .5; const u = [0, 0], w = [0, 0], nr = Math.round(this.dag * 2);
    for (const a of this.L) { if (a.land) continue; fart(this.strom, a.lon, a.lat, u); fart(this.vind, a.lon, a.lat, w); const c = Math.max(.12, Math.cos(a.lat * R)), lo = a.lon + ((u[0] + VINDDEL * w[0]) * DT + DIFF * a.g()) / 111320 / c, la = a.lat + ((u[1] + VINDDEL * w[1]) * DT + DIFF * a.g()) / 111320; if (la > 83 || la < -77) continue; a.lon = (lo + 540) % 360 - 180; a.lat = la; if (!fart(this.strom, a.lon, a.lat, u)) { a.land = this.dag; this.landet?.(a); } if (nr % 6 === 0 || a.land) { a.spor.push(a.lon, a.lat); if (a.spor.length > 260) a.spor.splice(0, 2); } }
  }
  tegn(x, k) {
    const n = this.L.length, hopp = Math.max(1, Math.ceil(n / 140)); x.lineWidth = 1.1; x.lineJoin = 'round';
    if (this.spor) for (let f = 0; f < 4; f++) { x.strokeStyle = FARGE[f]; x.globalAlpha = .26; x.beginPath(); for (let i = 0; i < n; i += hopp) { const a = this.L[i]; if (a.farge !== f) continue; let px = null; for (let j = 0; j < a.spor.length; j += 2) { const [X, Y] = k.xy(a.spor[j], a.spor[j + 1]); px === null || Math.abs(X - px) > k.W / 2 ? x.moveTo(X, Y) : x.lineTo(X, Y); px = X; } } x.stroke(); }
    x.globalAlpha = 1; const s = this.px * (k.W < 600 ? .85 : 1); for (const a of this.L) { const [X, Y] = k.xy(a.lon, a.lat); if (X < -20 || X > k.W + 20 || Y < -20 || Y > k.H + 20) continue; x.save(); x.translate(X, Y); if (!a.land) x.rotate(Math.sin(k.tid * 2.4 + a.fase) * .16); if (a.land) x.globalAlpha = .95; x.drawImage(this.bilde[a.farge], -s / 2, -s / 2, s, s); x.restore(); }
  }
}
export { FARGE, figur };
