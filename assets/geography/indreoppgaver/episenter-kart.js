// Kartet i «Hvor startet jordskjelvet?»: fire satellittkart i samme projeksjon som glir over i hverandre, og ekte avstander på jordkula.
// Kameraet er { x, y, s }: midten i Web Mercator (0–1, lengder øst for datolinja går videre over 1) og piksler per enhet.
import { klem } from '../kartoppgaver/kart.js?v=k9';

const rad = Math.PI / 180, R = 6371, OMKRETS = 40075, V = 1;
const myk = u => u * u * (3 - 2 * u);
export const mx = lo => ((lo + 360) % 360 + 180) / 360, my = la => (1 - Math.asinh(Math.tan(la * rad)) / Math.PI) / 2;
// Steder er [bredde, lengde].
export const sted = (x, y) => [Math.atan(Math.sinh(Math.PI * (1 - 2 * y))) / rad, x * 360 - 180];
export const km = ([a, b], [c, d]) => 2 * R * Math.asin(Math.sqrt(Math.sin((c - a) / 2 * rad) ** 2 + Math.cos(a * rad) * Math.cos(c * rad) * Math.sin((d - b) / 2 * rad) ** 2));
// Stedet r km unna i en retning, i grader fra nord.
export function mot([a, b], r, retning) {
  const d = r / R, f = a * rad, q = retning * rad, la = Math.asin(Math.sin(f) * Math.cos(d) + Math.cos(f) * Math.sin(d) * Math.cos(q));
  return [la / rad, b + Math.atan2(Math.sin(q) * Math.sin(d) * Math.cos(f), Math.cos(d) - Math.sin(f) * Math.sin(la)) / rad];
}
// Stedet som passer best med alle sirklene: [[sted, radius], …]. Små skritt mot minst samlet feil.
export function besteSted(sirkler, fra) {
  let p = [...fra];
  for (let steg = 40; steg > .05; steg /= 2) for (let bedre = true; bedre;) {
    bedre = false; const feil = q => sirkler.reduce((s, [m, r]) => s + (km(q, m) - r) ** 2, 0), na = feil(p);
    for (let g = 0; g < 360; g += 45) { const q = mot(p, steg, g); if (feil(q) < na - 1e-6) { p = q; bedre = true; break; } }
  }
  return p;
}
// Der to sirkler krysser hverandre: ingen, ett eller to steder.
export function krysninger([a, ra], [b, rb]) {
  const ut = [], f = g => km(mot(a, ra, g), b) - rb;
  for (let g = 0, for_ = f(0); g < 360; g += 2) { const na = f(g + 2); if (for_ * na <= 0 && for_ !== na) { let l = g, h = g + 2, fl = for_; for (let i = 0; i < 24; i++) { const m = (l + h) / 2, fm = f(m); if (fl * fm <= 0) h = m; else { l = m; fl = fm; } } ut.push(mot(a, ra, (l + h) / 2)); } for_ = na; }
  return ut;
}

// Skalaen der bildet gir et bestemt antall piksler per km ved en bredde.
export const skala = (pxPerKm, la) => pxPerKm * OMKRETS * Math.cos(la * rad);
export function mellom(a, b, u) {
  const s = a.s * (b.s / a.s) ** u, [n, f, w] = b.s >= a.s ? [b, a, 1 - u] : [a, b, u]; // det nærmeste utsnittet holdes i øyekroken
  return { s, x: n.x - (n.x - f.x) * f.s * w / s, y: n.y - (n.y - f.y) * f.s * w / s };
}

// Merket for et skjelv.
export function stjerne(c, x, y, k, farge = '#ff4a35') {
  c.save(); c.translate(x, y); c.scale(k, k); c.beginPath(); for (let i = 0; i < 16; i++) { const r = i % 2 ? 3.9 : 8.6, v = i * Math.PI / 8; c.lineTo(r * Math.cos(v), r * Math.sin(v)); }
  c.closePath(); c.lineJoin = 'round'; c.strokeStyle = 'rgba(0,0,0,.35)'; c.lineWidth = 4.2; c.stroke(); c.strokeStyle = '#fff'; c.lineWidth = 2.8; c.stroke(); c.fillStyle = farge; c.fill(); c.restore();
}

// navn, hjørner i Web Mercator, og skalaene der bildet toner inn. Se scripts/indreoppgaver/episenter.py.
const LAG = [
  ['verden', .722222, 1.227778, .437329, .764434, 0, 0],
  ['land', .944444, 1.016667, .595549, .660855, 2600, 6000],
  ['kart', .967778, .987222, .625811, .645039, 8000, 17000],
  ['by', .977083, .981111, .633121, .636303, 50000, 120000],
];
export const VERDEN = { x0: LAG[0][1], x1: LAG[0][2], y0: LAG[0][3], y1: LAG[0][4] };

// Ett hentet bilde deles av alle figurene på siden. Kantene tones ut, så overgangen til bildet under ikke synes.
const lager = new Map();
function hent(navn) {
  if (!lager.has(navn)) {
    const bilde = new Image(); bilde.src = new URL(`./bilder/episenter-${navn}.webp?v=${V}`, import.meta.url).href;
    const lofte = bilde.decode().then(() => {
      const t = document.createElement('canvas'), w = t.width = bilde.naturalWidth, h = t.height = bilde.naturalHeight, c = t.getContext('2d'); c.drawImage(bilde, 0, 0);
      if (navn !== 'verden') { c.globalCompositeOperation = 'destination-in'; for (const [a, b, r] of [[w, 0, w], [0, h, h]]) { const g = c.createLinearGradient(0, 0, a, b); g.addColorStop(0, 'transparent'); g.addColorStop(.07, '#000'); g.addColorStop(.93, '#000'); g.addColorStop(1, 'transparent'); c.fillStyle = g; c.fillRect(0, 0, w, h); } }
      return t;
    });
    lofte.catch(() => lager.delete(navn)); lager.set(navn, lofte);
  }
  return lager.get(navn);
}

export class Kartbunn {
  constructor(ved) { this.ved = ved; this.bilder = {}; this.stille = document.createElement('canvas'); this.klar = Promise.all(['verden', 'land', 'kart'].map(n => this.last(n))); }
  last(navn) { return hent(navn).then(b => { if (this.bilder[navn]) return; this.bilder[navn] = b; this.nokkel = ''; this.ved(); }); }
  lagene(c, B, H, { x, y, s }, fin) {
    c.fillStyle = '#0b3157'; c.fillRect(0, 0, B, H); c.imageSmoothingEnabled = true; c.imageSmoothingQuality = fin ? 'high' : 'medium';
    for (const [navn, x0, x1, y0, y1, fra, til] of LAG) {
      const b = this.bilder[navn], a = til ? myk(klem((s - fra) / (til - fra), 0, 1)) : 1; if (!b || !a) continue;
      const X = (x0 - x) * s + B / 2, Y = (y0 - y) * s + H / 2, W = (x1 - x0) * s, h = (y1 - y0) * s; if (X > B || Y > H || X + W < 0 || Y + h < 0) continue;
      // Bare den delen som synes, hentes fra bildet. Da holder store utsnitt seg skarpe og raske.
      const u0 = klem(-X / W, 0, 1), u1 = klem((B - X) / W, 0, 1), v0 = klem(-Y / h, 0, 1), v1 = klem((H - Y) / h, 0, 1);
      c.globalAlpha = a; c.drawImage(b, u0 * b.width, v0 * b.height, Math.max(1, (u1 - u0) * b.width), Math.max(1, (v1 - v0) * b.height), X + u0 * W, Y + v0 * h, (u1 - u0) * W, (v1 - v0) * h); c.globalAlpha = 1;
    }
  }
  // Når kameraet står stille, tegnes kartet én gang og gjenbrukes.
  tegn(c, B, H, kam, stille) {
    if (!stille) { this.lagene(c, B, H, kam, false); return; }
    const d = c.getTransform().a, n = [B, H, d, kam.x, kam.y, kam.s].join(), t = this.stille;
    if (n !== this.nokkel) { this.nokkel = n; t.width = Math.round(B * d); t.height = Math.round(H * d); const q = t.getContext('2d'); q.setTransform(d, 0, 0, d, 0, 0); this.lagene(q, B, H, kam, true); }
    c.drawImage(t, 0, 0, B, H);
  }
}
