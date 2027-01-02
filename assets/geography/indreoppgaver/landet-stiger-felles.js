// Felles for figurene i «Hvorfor flytter stranda seg?»: bilder, størrelser, kartkamera og 3D-tegneren som deles mellom scenene.
import { bl, klem, Lerretsfigur, rolig, skriv } from './figur.js?v=1';
import { nyttLandskap } from './landet-stiger-gl.js?v=1';
export const ROD = '#e5322d', rad = Math.PI / 180, R = 6371;

const lager = new Map();
/** Henter et bilde én gang og gir et løfte om det. */
export function bilde(navn, mappe = 'bilder') {
  const n = mappe + '/' + navn; if (!lager.has(n)) lager.set(n, new Promise((ok, nei) => { const b = new Image(); b.decoding = 'async'; b.onload = () => b.decode().then(() => ok(b), () => ok(b)); b.onerror = () => { lager.delete(n); nei(new Error('Mangler ' + n)); }; b.src = new URL(`./${mappe}/landet-stiger-${navn}.webp?v=1`, import.meta.url).href; }));
  return lager.get(n);
}
/** Henter bildene til neste del mens eleven arbeider, så innledningen der ikke begynner med en tom flate. «data/x» ligger i data-mappa. */
export const forbered = (klar, ...navn) => klar.then(() => navn.forEach(n => bilde(...n.split('/').reverse()).catch(() => {})), () => {});
/** Kartbilde med myke kanter, så lagene glir over i hverandre. */
export const mykt = async navn => { const b = await bilde(navn), B = b.naturalWidth, H = b.naturalHeight, k = document.createElement('canvas'); k.width = B; k.height = H; const c = k.getContext('2d'); c.drawImage(b, 0, 0); c.globalCompositeOperation = 'destination-in'; for (const [x, y] of [[B, 0], [0, H]]) { const g = c.createLinearGradient(0, 0, x, y); g.addColorStop(0, 'transparent'); g.addColorStop(.13, '#000'); g.addColorStop(.87, '#000'); g.addColorStop(1, 'transparent'); c.fillStyle = g; c.fillRect(0, 0, B, H); } return k; };
/** Pikslene i et bilde som tall, for høyder som er lagret i bildefiler. */
export function piksler(b, B = b.naturalWidth, H = b.naturalHeight) { const k = document.createElement('canvas'); k.width = B; k.height = H; const c = k.getContext('2d', { willReadFrequently: true, colorSpace: 'srgb' }); c.imageSmoothingQuality = 'high'; c.drawImage(b, 0, 0, B, H); return c.getImageData(0, 0, B, H).data; }

// Én 3D-tegner deles av alle figurene. Den frigis når eleven har gått videre til noe annet.
let gl, brukere = 0, pause;
export function laan() { clearTimeout(pause); brukere++; if (gl === undefined || gl?.tapt) gl = nyttLandskap(); return gl; }
export function lever() { brukere--; clearTimeout(pause); pause = setTimeout(() => { if (!brukere && gl) { gl.frigi(); gl = undefined; } }, 12000); }

// ── Flatetro kart (Lambert) rundt et midtpunkt. Nord er opp i midten ────────
export function fram(lo, la, [a, b]) { lo = (lo - a) * rad; la *= rad; b *= rad; const k = Math.sqrt(2 / (1 + Math.sin(b) * Math.sin(la) + Math.cos(b) * Math.cos(la) * Math.cos(lo))); return [R * k * Math.cos(la) * Math.sin(lo), R * k * (Math.cos(b) * Math.sin(la) - Math.sin(b) * Math.cos(la) * Math.cos(lo))]; }
export function tilbake(x, y, [a, b]) { b *= rad; const r = Math.hypot(x, y) + 1e-9, c = 2 * Math.asin(klem(r / 2 / R, 0, 1)); return [a + Math.atan2(x * Math.sin(c), r * Math.cos(b) * Math.cos(c) - y * Math.sin(b) * Math.sin(c)) / rad, Math.asin(Math.cos(c) * Math.sin(b) + y * Math.sin(c) * Math.cos(b) / r) / rad]; }
// Hvor mye nord heller i et kart, sett fra et punkt (radianer mot høyre)
export const skjev = (sted, midt) => { const [x, y] = fram(...sted, midt), [u, v] = fram(sted[0], sted[1] + .01, midt); return Math.atan2(u - x, v - y); };

/* Kartlag: { bilde, midt: [lengde, bredde], km: [bredde, høyde], fra: piksler per km der laget begynner å synes, til: der det synes helt }.
   Kameraet: { sted: [lengde, bredde], s: piksler per km, rot: hvor mye nord heller mot høyre }. */
export function tegnKart(c, B, H, lag, kam) {
  for (const l of lag) {
    if (!l.img) continue; const a = l.fra ? klem((Math.log(kam.s) - Math.log(l.fra)) / (Math.log(l.til) - Math.log(l.fra)), 0, 1) : 1; if (a <= 0) continue;
    const [x, y] = fram(...kam.sted, l.midt); c.save(); c.globalAlpha = a; c.imageSmoothingQuality = 'high'; c.translate(B / 2, H / 2); c.rotate(kam.rot - skjev(kam.sted, l.midt)); c.scale(kam.s, kam.s); c.drawImage(l.img, -l.km[0] / 2 - x, y - l.km[1] / 2, l.km[0], l.km[1]); c.restore();
  }
}
export function kartpunkt(B, H, kam, lo, la) { const [x, y] = fram(lo, la, kam.sted), a = kam.rot, X = x * Math.cos(a) + y * Math.sin(a), Y = y * Math.cos(a) - x * Math.sin(a); return [B / 2 + X * kam.s, H / 2 - Y * kam.s]; }
/* Kameraet på veien fra ett sted til et annet. Målet glir jevnt mot midten mens kartet vokser like mye i hvert øyeblikk. */
export function underveis(a, b, u) { if (u <= 0) return a; if (u >= 1) return b; const s = a.s * (b.s / a.s) ** u, [x, y] = fram(...a.sted, b.sted), k = (1 - u) * a.s / s; return { s, sted: tilbake(x * k, y * k, b.sted), rot: bl(a.rot, b.rot, u) }; }
/** Rød ramme rundt et sted, aldri mindre enn `minst` piksler. */
export function ramme(c, x, y, b, h, alfa = 1, minst = 26) { b = Math.max(b, minst); h = Math.max(h, minst); c.save(); c.globalAlpha = alfa; c.lineJoin = 'round'; c.strokeStyle = 'rgba(255,255,255,.95)'; c.lineWidth = 6; c.strokeRect(x - b / 2, y - h / 2, b, h); c.strokeStyle = ROD; c.lineWidth = 3; c.strokeRect(x - b / 2, y - h / 2, b, h); c.restore(); }

// ── Tegnehjelp ──────────────────────────────────────────────────────────────
/** Mørk, avrundet merkelapp. ax, ay sier hvilken kant som ligger i punktet (0 venstre/øverst, 1 høyre/nederst). */
export function lapp(c, tekst, x, y, { px = 14, ax = .5, ay = .5, f = '#fff', bunn = 'rgba(10,24,34,.82)', vekt = 700, alfa = 1, B } = {}) {
  if (alfa <= 0) return null; c.save(); c.globalAlpha *= alfa; c.font = `${vekt} ${px}px Inter, system-ui, sans-serif`; const b = c.measureText(tekst).width + px * 1.15, h = px * 1.75; let X = x - b * ax; const Y = y - h * ay; if (B) X = klem(X, 5, B - b - 5);
  c.fillStyle = bunn; c.beginPath(); c.roundRect(X, Y, b, h, h * .32); c.fill(); skriv(c, tekst, X + b / 2, Y + h * .53, { f, px, vekt, just: 'center', halo: null }); c.restore(); return [X, Y, b, h];
}
/** Pil med myk kant. */
export function pil(c, x0, y0, x1, y1, { f = '#fff', b = 4, hode = 3.1, kant = 'rgba(8,20,30,.55)', alfa = 1 } = {}) {
  const L = Math.hypot(x1 - x0, y1 - y0); if (L < 1 || alfa <= 0) return; const a = Math.atan2(y1 - y0, x1 - x0), h = Math.min(b * hode, L * .62); c.save(); c.globalAlpha *= alfa; c.translate(x0, y0); c.rotate(a); c.beginPath(); c.moveTo(0, -b / 2); c.lineTo(L - h, -b / 2); c.lineTo(L - h, -h * .52); c.lineTo(L, 0); c.lineTo(L - h, h * .52); c.lineTo(L - h, b / 2); c.lineTo(0, b / 2); c.closePath(); c.lineJoin = 'round'; if (kant) { c.strokeStyle = kant; c.lineWidth = Math.max(2, b * .55); c.stroke(); } c.fillStyle = f; c.fill(); c.restore();
}

/* Figurene arver dette: størrelser, et rundenummer som stopper gamle animasjoner, og innledningen med kart. */
export class Landfigur extends Lerretsfigur {
  constructor(spec) { super({ fyll: true, fast: false, kilde: 'Kilder', ...spec }); this.surface.classList.add('landstig'); this.runde = 0; }
  get B() { return this.ruter[0].rot.clientWidth; }
  get H() { return this.ruter[0].rot.clientHeight; }
  get liten() { return this.B < 520; }
  // Skrift og merker vokser med figuren, så de kan leses på storskjerm.
  get str() { return this.liten ? 1 : klem(Math.min(this.B / 906, this.H / 470), 1, 1.5); }
  px(stor, liten = 13) { return this.liten ? liten : stor * this.str; }
  rydd() { super.rydd(); this.runde = (this.runde ?? 0) + 1; this.lever = false; this.felt?.remove(); this.felt = null; }
  // Venter, men gir seg hvis eleven har gått videre
  async vent(ms) { const r = this.runde; if (!rolig.matches) await new Promise(f => setTimeout(f, ms)); return r === this.runde; }
  introduser(ferdig) { this.vedInne = ferdig; this.stans(); this.runde++; this.langtUte = true; this.zoomer = false; this.visUte(); this.be(); return this.spec.utenZoom ? 'uten zoom' : undefined; }
  async inn() {
    if (this.zoomer || !this.langtUte) return; this.zoomer = true; const r = this.runde; await Promise.race([this.klar?.catch(() => {}), new Promise(f => setTimeout(f, 3000))]); if (r !== this.runde) return;
    if (!await this.reis() || r !== this.runde) return; this.zoomer = false; this.langtUte = false; this.deloppgave(this.del, this.state); this.vedInne?.();
  }
  // Glideren kan bytte rolle mellom deloppgavene
  nyGlider(s) { const g = this.glider; if (!g) return; g.stopp(); g.node.hidden = !s; this.surface.classList.toggle('med-glider', Boolean(s)); if (!s) return; g.s = s; Object.assign(g.felt, { min: s.min ?? 0, max: s.maks, step: s.steg ?? 1 }); g.node.querySelector('label').textContent = s.navn; g.felt.setAttribute('aria-label', s.navn); if (g.knapp) g.knapp.hidden = !s.spill; g.sett(s.start ?? s.min ?? 0); }
  dispose() { this.runde++; super.dispose(); }
}
