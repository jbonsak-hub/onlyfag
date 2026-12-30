// Verdenskart (Robinson) med temperaturendring, tegnet fra et rutenett på fem grader.
import { RX, RY, kyst } from './kyst.js?v=1';
import { tall } from './graf.js?v=2';
const B = 72, H = 36, K = 4, BB = B * K, HH = H * K, CB = 480, CH = 244;
const SKALA = [[-4, '#0b2461'], [-2.6, '#1f56a8'], [-1.4, '#5f9fd6'], [-.5, '#bcd8ea'], [0, '#f1f0ec'], [.5, '#f8d9b8'], [1.2, '#f2a26a'], [2, '#dd5a3a'], [3, '#a81c2c'], [4, '#5c0a1e']];
const hex = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
const FARGER = new Uint8ClampedArray(801 * 3);
for (let i = 0; i <= 800; i++) { const v = i / 100 - 4, k = Math.max(1, SKALA.findIndex(s => s[0] >= v)), [a, c] = SKALA[k - 1], [b, d] = SKALA[k], p = (v - a) / (b - a), C = hex(c), D = hex(d); for (let q = 0; q < 3; q++) FARGER[i * 3 + q] = C[q] + (D[q] - C[q]) * p; }
export const fargestripe = `linear-gradient(90deg,${SKALA.map(([v, c]) => `${c} ${((v + 4) / 8 * 100).toFixed(1)}%`).join(',')})`;
const interp = (t, a) => { const i = Math.min(17, Math.floor(a / 5)); return t[i] + (t[i + 1] - t[i]) * (a / 5 - i); };
function breddeFor(y) { const s = Math.abs(y); if (s > 1) return null; let i = 0; while (i < 17 && RY[i + 1] < s) i++; return Math.sign(y) * 5 * (i + (s - RY[i]) / (RY[i + 1] - RY[i])); }
const lager = new Map();
export function hentKart(navn) {
  if (!lager.has(navn)) { const l = (async () => { const s = await fetch(new URL(`./data/${navn}.bin?v=1`, import.meta.url)); if (!s.ok) throw new Error('Kartdata mangler: ' + navn); const b = new Uint8Array(await new Response((await s.blob()).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()); for (let i = B * H; i < b.length; i++) b[i] = b[i] + b[i - B * H] & 255; return b; })(); l.catch(() => lager.delete(navn)); lager.set(navn, l); }
  return lager.get(navn);
}
const LAV = -5, TRINN = 13 / 254;
export class Kart {
  constructor(rot) {
    this.rot = rot; rot.innerHTML = `<canvas width="${CB}" height="${CH}"></canvas><svg viewBox="0 0 1000 507.2" aria-hidden="true"><path class="kyst" d="${kyst}"/><path class="kant" d="${this.omriss()}"/></svg><span class="ingen" hidden>Ingen<br>målinger</span><span class="peker" hidden></span>`; this.ingen = rot.querySelector('.ingen');
    this.c = rot.querySelector('canvas').getContext('2d'); this.bilde = this.c.createImageData(CB, CH); this.felt = new Float32Array(B * H); this.stor = new Float32Array(BB * HH); this.peker = rot.querySelector('.peker'); this.lag = []; this.aar = 2020;
    const P = [], R = 1000 / CB; // piksel → plass i det forstørrede rutenettet
    for (let j = 0; j < CH; j++) { const lat = breddeFor(1 - (j + .5) * R / 253.6); if (lat === null) continue; const w = 500 * interp(RX, Math.abs(lat)); for (let i = 0; i < CB; i++) { const lon = ((i + .5) * R - 500) / w * 180; if (Math.abs(lon) <= 181.5) P.push(j * CB + i, Math.min(HH - 1, Math.floor((90 - lat) / 180 * HH)) * BB + (Math.floor((lon + 180) / 360 * BB) + BB) % BB); } }
    this.P = new Int32Array(P);
    const vis = e => { const r = rot.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height, lat = breddeFor(1 - 2 * y), lon = lat === null ? 999 : (x * 1000 - 500) / (500 * interp(RX, Math.abs(lat))) * 180; if (Math.abs(lon) > 180 || !this.lag.length) { this.peker.hidden = true; return; } this.sted = [x, y, lat, lon]; this.visPeker(); };
    rot.addEventListener('pointermove', vis); rot.addEventListener('pointerdown', vis); rot.addEventListener('pointerleave', () => { this.sted = null; this.peker.hidden = true; });
    this.tegn();
  }
  omriss() { const V = []; for (let a = 90; a >= -90; a -= 5) V.push([a, 1]); for (let a = -90; a <= 90; a += 5) V.push([a, -1]); return 'M' + V.map(([a, s]) => `${(500 + s * 500 * interp(RX, Math.abs(a))).toFixed(1)} ${(253.6 - Math.sign(a) * 253.6 * interp(RY, Math.abs(a))).toFixed(1)}`).join('L') + 'Z'; }
  visPeker() { if (!this.sted) return; const [x, y, lat, lon] = this.sted, r = Math.min(HH - 1, Math.floor((90 - lat) / 180 * HH)), k = Math.floor((lon + 180) / 360 * BB) % BB, v = this.stor[r * BB + k]; this.peker.hidden = false; this.peker.style.left = Math.max(8, Math.min(92, x * 100)) + '%'; this.peker.style.top = y * 100 + '%'; this.peker.classList.toggle('under', y < .2); this.peker.textContent = this.hull?.[r * BB + k] > .5 ? 'Ingen målinger' : tall(v) + ' °C'; }
  // lag: navn på kartdata som legges sammen.
  async sett(lag) { const n = this.nr = (this.nr || 0) + 1, D = await Promise.all(lag.map(hentKart)); if (n !== this.nr) return; this.lag = D; this.rot.classList.toggle('tomt', !lag.length); this.tegn(); }
  // Myk forstørring: glatt B-spline i begge retninger.
  forstorr(felt, stor) {
    if (!this.mel) { this.mel = new Float32Array(BB * H); this.w = [...Array(K)].map((_, k) => { const t = (k + .5) / K - .5, s = t < 0 ? t + 1 : t, o = t < 0 ? -1 : 0; return [o, (1 - s) ** 3 / 6, (3 * s ** 3 - 6 * s * s + 4) / 6, (-3 * s ** 3 + 3 * s * s + 3 * s + 1) / 6, s ** 3 / 6]; }); }
    for (let r = 0; r < H; r++) for (let i = 0; i < BB; i++) { const [o, a, b, c, e] = this.w[i % K], k = (i / K | 0) + o + B; this.mel[r * BB + i] = a * felt[r * B + (k - 1) % B] + b * felt[r * B + k % B] + c * felt[r * B + (k + 1) % B] + e * felt[r * B + (k + 2) % B]; }
    const rad = r => Math.max(0, Math.min(H - 1, r)) * BB;
    for (let j = 0; j < HH; j++) { const [o, a, b, c, e] = this.w[j % K], k = (j / K | 0) + o, r0 = rad(k - 1), r1 = rad(k), r2 = rad(k + 1), r3 = rad(k + 2); for (let i = 0; i < BB; i++) stor[j * BB + i] = a * this.mel[r0 + i] + b * this.mel[r1 + i] + c * this.mel[r2 + i] + e * this.mel[r3 + i]; }
  }
  settAar(a) { this.aar = a; this.tegn(); }
  tegn() {
    const { felt, stor, P } = this; felt.fill(0); let hull = null;
    for (const d of this.lag) { const n = d.length / (B * H), t = Math.max(0, Math.min(n - 1, (this.aar - 1880) / 2)), i = Math.min(n - 2, Math.floor(t)), p = t - i; for (let k = 0, a = i * B * H, b = a + B * H; k < B * H; k++) { const u = d[a + k], v = d[b + k]; if (u === 255 || v === 255) (hull ??= new Uint8Array(B * H))[k] = 1; else felt[k] += (u + (v - u) * p) * TRINN + LAV; } }
    // Ruter uten målinger får verdien til naboene, slik at fargene ikke blekner inn mot dem. Selve hullet blir grått.
    if (hull) { const mangler = hull.slice(); for (let n = 0; n < 8; n++) { const ny = []; for (let k = 0; k < B * H; k++) if (mangler[k]) { const r = k / B | 0, i = k % B; let s = 0, m = 0; for (const q of [r * B + (i + 1) % B, r * B + (i + B - 1) % B, k - B, k + B]) if (q >= 0 && q < B * H && !mangler[q]) { s += felt[q]; m++; } if (m) ny.push([k, s / m]); } for (const [k, v] of ny) { felt[k] = v; mangler[k] = 0; } } this.forstorr(Float32Array.from(hull), this.hull ||= new Float32Array(BB * HH)); } else this.hull = null;
    this.forstorr(felt, stor); const { hull: H1 } = this; this.ingen.hidden = !H1;
    const px = this.bilde.data; for (let q = 0; q < P.length; q += 2) { if (H1 && H1[P[q + 1]] > .5) { const i = P[q] * 4; px[i] = 184; px[i + 1] = 190; px[i + 2] = 188; px[i + 3] = 255; continue; } const f = Math.max(0, Math.min(800, Math.round((stor[P[q + 1]] + 4) * 100))) * 3, i = P[q] * 4; px[i] = FARGER[f]; px[i + 1] = FARGER[f + 1]; px[i + 2] = FARGER[f + 2]; px[i + 3] = 255; }
    this.c.putImageData(this.bilde, 0, 0); this.visPeker();
  }
}
