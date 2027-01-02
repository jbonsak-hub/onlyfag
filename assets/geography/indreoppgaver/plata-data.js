// Data, farger og kamera til «Skjelvene avslører plata».
// Rutenettet er kilometer fra midten av kartbiten: u mot høyre, v bort fra eleven, dyp nedover. Se scripts/indreoppgaver/plata.py.
import { bl, klem, myk } from './figur.js?v=1';

export const BIT = [590, 395], RUTE = [975, 575], KLODE = 110 * Math.PI / 180 * 6371, RAD = Math.PI / 180;
export const glatt = (a, b, x) => { const u = klem((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
const sti = n => new URL(n + '?v=1', import.meta.url).href;
const bilde = async n => { const b = new Image(); b.decoding = 'async'; b.src = sti('./bilder/plata-' + n + '.webp'); await b.decode(); return b; };
let lager;
// Skjelvene, snittene og bildene. Lastes én gang, og på nytt hvis det gikk galt.
export const hent = () => lager ??= Promise.all([fetch(sti('./data/plata-data.json')).then(r => { if (!r.ok) throw new Error('Mangler skjelvene'); return r.json(); }), bilde('klode'), bilde('kart'), bilde('hoyde')]).then(([d, klode, kart, hoyde]) => ({ ...d, bilder: { klode, kart, hoyde } })).catch(e => { lager = null; throw e; });

// Fargen viser dypet, fra gult øverst til blått nederst. Den samme i hele oppgaven.
export const RAMPE = [[0, [255, 211, 105]], [70, [255, 173, 79]], [180, [255, 112, 92]], [330, [222, 88, 192]], [500, [158, 116, 255]], [700, [104, 146, 255]]];
export function rgb(d) { const i = Math.max(1, RAMPE.findIndex(r => d <= r[0])), [a, f] = RAMPE[(i < 1 ? RAMPE.length - 1 : i) - 1], [b, g] = RAMPE[i < 1 ? RAMPE.length - 1 : i], u = klem((d - a) / (b - a), 0, 1); return f.map((x, j) => Math.round(bl(x, g[j], u))); }
export const css = (f, a = 1) => `rgba(${f.join(',')},${a})`;

// Små kuler med lys fra venstre, tegnet én gang per farge og størrelse.
const skinn = F => { const c = document.createElement('canvas'); c.width = c.height = 48; const g = c.getContext('2d'), G = g.createRadialGradient(24, 24, 0, 24, 24, 24); G.addColorStop(0, css(F, .55)); G.addColorStop(.35, css(F, .2)); G.addColorStop(1, css(F, 0)); g.fillStyle = G; g.fillRect(0, 0, 48, 48); return c; };
const FARGER = 30, STORR = [1.5, 2, 2.6, 3.3, 4.2, 5.4, 7, 9, 12, 16];
export class Kuler {
  constructor() { this.ark = new Map(); this.skinn = []; }
  hent(dpr) {
    if (this.ark.has(dpr)) return this.ark.get(dpr);
    const c = document.createElement('canvas'), R = STORR.map(r => Math.ceil(r * dpr * 2) + 4), g = c.getContext('2d'); c.width = R.reduce((a, b) => a + b); const rad = R.at(-1); c.height = rad * FARGER; let x = 0; const X = [];
    R.forEach((b, i) => { X.push(x); for (let f = 0; f < FARGER; f++) {
      const F = rgb((f + .5) / FARGER * 700), r = STORR[i] * dpr, cx = x + b / 2, cy = f * rad + b / 2, lys = F.map(q => Math.round(q + (255 - q) * .62)), mork = F.map(q => Math.round(q * .5)), G = g.createRadialGradient(cx - r * .34, cy - r * .38, 0, cx, cy, r * 1.02);
      G.addColorStop(0, css(lys)); G.addColorStop(.38, css(F)); G.addColorStop(.78, css(F.map((q, j) => Math.round(bl(q, mork[j], .35))))); G.addColorStop(1, css(mork)); g.fillStyle = G; g.beginPath(); g.arc(cx, cy, r, 0, 7); g.fill();
    } x += b; });
    const ut = { c, X, R, rad, dpr }; this.ark.set(dpr, ut); return ut;
  }
  // Et svakt skinn rundt kula, i samme farge. Tegnes lagt til det som er der fra før.
  glod(g, x, y, r, dyp) { const f = Math.min(13, dyp / 50 | 0), R = r * 3.4; g.drawImage(this.skinn[f] ??= skinn(rgb(f * 50 + 25)), x - R, y - R, 2 * R, 2 * R); }
  // Tegner en kule med radius r i CSS-piksler.
  tegn(g, A, x, y, r, dyp) { let i = 0; while (i < STORR.length - 1 && STORR[i] < r * .94) i++; const f = Math.min(FARGER - 1, dyp / 700 * FARGER | 0), b = A.R[i], k = r / STORR[i] / A.dpr * b; g.drawImage(A.c, A.X[i], f * A.rad, b, b, x - k / 2, y - k / 2, k, k); }
}

/* Kameraet: e = 90 er rett ovenfra, e = 0 er fra siden. az dreier rundt den loddrette aksen. Ytterst er bildet i riktig målestokk i alle retninger, og bare underveis er det perspektiv.
   Kartets bakerste kant ligger fast øverst, og nærmeste kant følger fingeren. På smale figurer ligger kartet litt til venstre, så dyphavsgropa og dybdeskalaen får plass til høyre. */
export function kamera(B, H, e, az, topp) {
  const se = Math.sin(e * RAD), ce = Math.cos(e * RAD), ca = Math.cos(az * RAD), sa = Math.sin(az * RAD), [U, V] = BIT, halv = Math.abs(U * sa) + Math.abs(V * ca), bred = Math.abs(U * ca) + Math.abs(V * sa);
  const s90 = Math.min((H - 46) / (2 * V), B / 900), s0 = Math.min(B / 900, (H - topp - 22) / 690), y90 = Math.max(12, (H - 2 * V * s90) / 2 - 12), y = bl(topp, y90, myk(se)), p = .00044 * Math.sin(2 * e * RAD);
  const F = halv * se / (1 + halv * ce * p), naer = -halv * se / (1 - halv * ce * p), dypest = (a => a[0] / (1 - a[1] * p))([-(halv - 15) * se - 668 * ce, (halv - 15) * ce - 668 * se]);
  const s1 = Math.min(s0 ** (1 - se) * s90 ** se, (H - 9 - y) / (F - Math.min(naer, dypest))), s = bl(s1, Math.min(s1, B / 2 / bred * (B > 700 ? .97 : 1.3)), glatt(5, 30, Math.abs(az))) * bl(1, 1.12, glatt(5, 30, Math.abs(az))), smal = klem((2 * U - B / s90) / 200, 0, 1), midt = bl(bl(bl(-50, 20, smal), bl(0, 40, smal), se), -50, glatt(5, 30, Math.abs(az)));
  return { e, az, se, ce, ca, sa, s, p, ox: B / 2 + (MIDT[0] - midt) * s, oy: y + s * F };
}
const MIDT = [-65, 0]; // det kameraet dreier rundt
export { MIDT };
// [x, y, størrelse, nærhet] på skjermen for et punkt i rutenettet.
export function se(k, u, v, dyp = 0) { const a = u - MIDT[0], b = v - MIDT[1], x = a * k.ca - b * k.sa, y = a * k.sa + b * k.ca, w = -y * k.ce - dyp * k.se, f = 1 / (1 - w * k.p); return [k.ox + x * k.s * f, k.oy - (y * k.se - dyp * k.ce) * k.s * f, f, w]; }
// Hvor langt inne under kartet punktet ligger sett fra eleven, i km. Negativt når det er fritt. skive: [u0, v0, nu, nv, slark] når bare en skive på 100 km til hver side er igjen.
export function under(k, u, v, dyp, skive) {
  const a = u - MIDT[0], b = v - MIDT[1]; let x = a * k.ca - b * k.sa, y = a * k.sa + b * k.ca;
  if (k.p > 1e-7) { const t = dyp / (k.se / k.p + dyp); x *= 1 - t; y += t * (-k.ce / k.p - y); } else { if (k.se < 1e-3) return -99; y -= dyp * k.ce / k.se; }
  const q = x * k.ca + y * k.sa + MIDT[0], r = -x * k.sa + y * k.ca + MIDT[1], m = Math.min(BIT[0] - Math.abs(q), BIT[1] - Math.abs(r));
  return skive ? Math.min(m, 100 + skive[4] - Math.abs((q - skive[0]) * skive[2] + (r - skive[1]) * skive[3])) : m;
}
// Vinkelen som gjør at den nærmeste kanten ligger i høyden y på skjermen.
export function vinkel(B, H, topp, y) { const f = e => se(kamera(B, H, e, 0, topp), MIDT[0], -BIT[1])[1]; let a = 0, b = 90; for (let i = 0; i < 18; i++) { const m = (a + b) / 2; if (f(m) < y) a = m; else b = m; } return (a + b) / 2; }
