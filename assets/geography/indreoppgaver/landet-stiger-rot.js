// Fjellet har rot: et snitt rett nord gjennom Mount Everest, fra slettene i India til Tibet. Landskapet er ekte.
// Skorpa er 35 km tykk i sør og 70 km i nord (Hetényi m.fl. 2006), rundt 55 under de høyeste toppene. Når berg slites bort, løfter rota fjellet, så det må slites bort rundt 5,5 km for hver kilometer fjellet blir lavere.
import { bl, klem, myk, skriv } from './figur.js?v=1';
import { bilde, kartpunkt, laan, Landfigur, lapp, lever, pil, piksler, ramme, tegnKart, underveis } from './landet-stiger-felles.js?v=1';
import { farge, kamera } from './landet-stiger-gl.js?v=1';

const ASIA = { x0: -640, x1: 700, y0: -14, y1: 440, topp: 9000 }, EVEREST = [86.925, 27.988], EX = 4, SX = 30, HEV = 1 - 1 / 5.5, N = 48, FX = (ASIA.x1 - ASIA.x0) / (N - 1), FY = (ASIA.y1 - ASIA.y0) / (N - 1), TIBET = 250, INDIA = -300, GUL = '#ffe27a', OPP = '#ffab2e';
const HIMMEL = ['#dbe6ea', '#a3c4d8', '#4f81a8'].map(farge), BERG = ['#b98f83', '#8c6a66'].map(farge), MANTEL = ['#77785d', '#4c513f'].map(farge);
const km = v => v.toFixed(1).replace('.', ','), glatt = (x, a, b) => myk(klem((x - a) / (b - a), 0, 1));
/** Hvor dypt jordskorpa går, i kilometer, s kilometer nord for Mount Everest. */
const bunn = s => 35 + 35 * glatt(s, -190, 140);

let data;
function hentData() {
  return data ??= Promise.all([bilde('asia', 'data'), bilde('asia')]).then(([h, f]) => {
    const leser = (B, H) => { const P = piksler(h, B, H); return (x, y) => { const u = klem((x - ASIA.x0) / (ASIA.x1 - ASIA.x0) * B - .5, 0, B - 1.001), v = klem((ASIA.y1 - y) / (ASIA.y1 - ASIA.y0) * H - .5, 0, H - 1.001), i = u | 0, j = v | 0, p = u - i, q = v - j, g = (i, j) => P[(j * B + i) * 4], s = ((g(i, j) * (1 - p) + g(i + 1, j) * p) * (1 - q) + (g(i, j + 1) * (1 - p) + g(i + 1, j + 1) * p) * q - 127.5) / 127.5; return s * Math.abs(s) * ASIA.topp; }; };
    // Slitasjen følger hvor høyt landet ligger i store trekk: 1 i fjellene og på høysletta, 0 på slettene
    const fin = leser(h.naturalWidth, h.naturalHeight), grov = leser(20, 7), F = new Float32Array(N * N); for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) F[j * N + i] = glatt(grov(ASIA.x0 + i * FX, ASIA.y0 + j * FY), 250, 4300);
    let t = 0; for (let s = 130; s < 400; s += 2) t += fin(s, 0) / 135; return { h, f, fin, slites: F, hoyt: t / 1000 };
  }).catch(e => { data = null; throw e; });
}
export const slitglider = { navn: 'Slitt bort', min: 0, maks: 5, steg: .1, start: 0, spill: true, sekunder: 7, les: v => v < .05 ? '0 km' : km(v) + ' km', ved: (f, v) => f.settSlitt?.(v) };

export class Rotfigur extends Landfigur {
  constructor(spec) {
    super({ alt: 'Snitt fra slettene i India, gjennom Himalaya og inn i Tibet. Jordskorpa er mye tykkere under fjellene enn under slettene.', kilde: 'Høydene er strukket fire ganger. Kilder', glider: slitglider, ...spec, v: { reise: 1, inne: 1, ramme: 0, slitt: 0, fa: 0 } });
    this.tre = laan(); this.kartlag = [{ navn: 'india', midt: [86.9, 27], km: [5200, 2700] }];
    this.klar = Promise.all([hentData().then(d => { this.d = d; if (this.tre && !this.tre.har('asia')) this.tre.last('asia', d.h, d.f, ASIA); this.be(); }), bilde('india').then(b => { this.kartlag[0].img = b; this.be(); })]); this.klar.catch(() => this.feil());
  }
  settSlitt(v) { if (!this.v) return; this.v.slitt = v; this.be(); }
  langt() { const { B, H } = this; return { sted: [86.9, 27], s: Math.max(H / 2640, B / 5100), rot: 0 }; }
  inne() { const { B, H } = this; return { sted: EVEREST, s: Math.max(H / 1000, B / 1900), rot: 0 }; }
  visUte() { Object.assign(this.v, { reise: 0, inne: 0, ramme: 1, fa: 0 }); }
  async reis() { this.til({ ramme: 0 }, 800); const r = this.runde; this.til({ reise: 1 }, 2600); if (!await this.vent(1300) || r !== this.runde) return false; await this.til({ inne: 1 }, 1300); return true; }
  deloppgave(del, state) { this.del = del; this.state = state; this.nyGlider(slitglider); if (this.langtUte) return; Object.assign(this.v, { reise: 1, inne: 1, ramme: 0, fa: 0 }); this.be(); }
  async vedFasit(vis) {
    const r = ++this.runde; this.glider.stopp(); if (!vis) { this.til({ fa: 0 }, 400); return; }
    if (this.v.slitt < 4.9) { const fra = this.glider.verdi; this.v.g = 0; const folg = () => { if (r !== this.runde) return; this.glider.sett(bl(fra, 5, this.v.g)); if (this.spor.has('g')) requestAnimationFrame(folg); }, f = this.til({ g: 1 }, 3000); folg(); await f; if (r !== this.runde) return; this.glider.sett(5); } this.til({ fa: 1 }, 900);
  }

  // Hvor mye som er slitt bort på et sted i snittet, i kilometer
  slit(s) { const u = klem((s - ASIA.x0) / FX, 0, N - 1.001), i = u | 0, j = Math.round(-ASIA.y0 / FY), F = this.d.slites; return this.v.slitt * bl(F[j * N + i], F[j * N + i + 1], u - i); }
  utsyn(B, H) { const b = klem(440 * B / H, 540, 940), kam = kamera({ x: SX, y: 0, z: -92, yaw: 0, pitch: .38, bredde: b }, B, H); return { b, kam, P: (s, z) => kam.pos(s, 0, z) }; }
  tegn(c, B, H) {
    const { v } = this;
    if (v.inne < 1) { const k = underveis(this.langt(), this.inne(), v.reise); c.fillStyle = '#2b76a0'; c.fillRect(0, 0, B, H); tegnKart(c, B, H, this.kartlag, k); if (v.ramme > 0 && this.kartlag[0].img) { const [x, y] = kartpunkt(B, H, k, 86.9, 28.6); ramme(c, x, y, 420 * k.s, 840 * k.s, v.ramme, 26); for (const [n, lo, la] of [['Himalaya', 78.8, 31.2], ['Tibet', 93, 32.4], ['India', 78.5, 22.5], ['Kina', 105, 34.5]]) lapp(c, n, ...kartpunkt(B, H, k, lo, la), { px: this.px(14, 12), B, alfa: v.ramme, bunn: 'rgba(10,24,34,.55)' }); } }
    if (v.inne > 0 && this.d) { c.save(); c.globalAlpha = v.inne; const U = this.utsyn(B, H); if (!this.tegn3d(c, B, H, U)) this.tegnFlatt(c, B, H, U); this.merk(c, B, H, U); c.restore(); }
  }
  tegn3d(c, B, H, U) {
    if (!this.tre) return false; const { kam } = U, { slites } = this.d, F = new Float32Array(N * N * 2), pr = new Float32Array(1024), hb = 570, e = EX; for (let i = 0; i < N * N; i++) { F[2 * i] = 9; F[2 * i + 1] = slites[i] * this.v.slitt * (1 - HEV) * 1000; }
    let g = 0; const ds = hb * 2 / 255; for (let i = 0; i < 256; i++) { const s = SX - hb + i * ds, a = this.slit(s), w = -a * HEV * e; g += w * ds; pr.set([w, g, bunn(s) * e, a * 1000], i * 4); } const midt = pr[127 * 4 + 1]; for (let i = 0; i < 256; i++) pr[i * 4 + 1] = (pr[i * 4 + 1] - midt) * .35;
    let hor = 0; for (let r = 0; r <= 420; r += 30) hor = Math.max(hor, 1 - kam.pos(SX, r, -r * r / 9000)[1] / H);
    const ok = this.tre.tegn({ B: this.lerret.width, H: this.lerret.height, data: 'asia', kam, ex: e, hav: -9000, snitt: [SX, 0, 0], strekk: [hb, 424, .25], felt: { F, n: N, boks: [ASIA.x0, ASIA.y0, 1 / FX, 1 / FY] }, himmel: HIMMEL, horisont: hor, dis: { farge: HIMMEL[0], fra: 90, lengde: 300 }, lod: 1, krum: 1 / 9000, kant: [.6, .62, .52], vegg: { profil: pr, bunn: -350, topp: 70, L: 70, flyt: 1, skorpe: BERG, mantel: MANTEL } });
    if (ok) c.drawImage(this.tre.lerret, 0, 0, B, H); return ok;
  }
  linje(c, U, f) { c.beginPath(); for (let s = SX - U.b * .56; s <= SX + U.b * .56; s += 3) c.lineTo(...U.P(s, f(s)).slice(0, 2)); }
  merk(c, B, H, U) {
    const { P } = U, { v, str } = this, a = klem(v.slitt / .6, 0, 1), px = this.px(15, 12), h = s => this.d.fin(s, 0) / 1000, naa = s => (h(s) - this.slit(s) * (1 - HEV)) * EX, rot = s => (-bunn(s) + this.slit(s) * HEV) * EX, tib = Math.min(TIBET, SX + U.b * .355), ind = Math.max(INDIA, SX - U.b * .38);
    // Slik var fjellet og rota før slitasjen
    if (a > 0) { c.save(); c.globalAlpha *= a; c.setLineDash([7 * str, 6 * str]); c.lineJoin = 'round'; for (const f of [s => h(s) * EX, s => -bunn(s) * EX]) for (const [q, w] of [['rgba(12,26,36,.55)', 3.6], [GUL, 1.9]]) { this.linje(c, U, f); c.strokeStyle = q; c.lineWidth = w * str; c.stroke(); } c.restore(); }
    // Hvor tykk skorpa er, og hvor høyt Tibet ligger
    for (const s of [ind, tib]) { const [x, y0] = P(s, naa(s)), y1 = P(s, rot(s))[1], t = bunn(s) - this.slit(s), o = 5 * str; c.save(); c.lineCap = 'round'; for (const [f, w] of [['rgba(10,24,34,.5)', 4], ['#fff', 1.8]]) { c.strokeStyle = f; c.lineWidth = w * str; c.beginPath(); c.moveTo(x - o, y0 + 3); c.lineTo(x + o, y0 + 3); c.moveTo(x, y0 + 3); c.lineTo(x, y1 - 2); c.moveTo(x - o, y1 - 2); c.lineTo(x + o, y1 - 2); c.stroke(); } c.restore(); lapp(c, `${Math.round(t)} km tykk`, x, (y0 + y1) / 2 + px * .7, { px: this.px(15, 12), B }); }
    for (const [n, s, d] of [['India', ind, 0], ['Himalaya', -4, 0], ['Tibet', tib, 0]]) { const [x, y] = P(s, n === 'Himalaya' ? naa(s) * .2 : naa(s)); skriv(c, n, x + (n === 'Himalaya' ? 0 : 10 * str), y + px * (1.25 + d), { px, just: n === 'Himalaya' ? 'center' : 'left' }); }
    const top = this.d.hoyt - v.slitt * (1 - HEV), [tx, ty] = P(tib, this.d.hoyt * EX); lapp(c, `${km(top)} km over havet`, tx, ty - 15 * str, { px: this.px(15, 12), ay: 1, B });
    const my = P(SX - U.b / 2 + 20, -35 * EX)[1]; skriv(c, 'Jordskorpa', ...P(SX, -30 * EX).slice(0, 2), { px, f: '#f3ddd6', just: 'center' }); skriv(c, 'Mantelen', 12, my + px * 1.35, { px, f: '#e6e8cf' });
    if (v.fa > 0) { c.save(); c.globalAlpha *= v.fa; for (const s of [tib - 110, tib + 105]) { const [x, y0] = P(s, -bunn(s) * EX - 26), y1 = P(s, rot(s) + 3)[1]; if (x < B - 12 * str) pil(c, x, y0, x, y1, { f: OPP, b: 6 * str }); } const [x, y] = P(tib, -70 * EX - 14); lapp(c, `rota ${km(v.slitt * HEV)} km opp`, x, y, { px: this.px(14, 12), B, ay: .5 }); lapp(c, `${km(v.slitt * (1 - HEV))} km lavere`, tx, ty - 15 * str - this.px(15, 12) * 2.1, { px: this.px(14, 12), ay: 1, B, f: GUL }); c.restore(); }
  }
  // Uten WebGL: samme snitt som en enkel tegning
  tegnFlatt(c, B, H, U) {
    const g = c.createLinearGradient(0, 0, 0, H * .4); g.addColorStop(0, '#4f81a8'); g.addColorStop(1, '#dbe6ea'); c.fillStyle = g; c.fillRect(0, 0, B, H);
    const flate = (f, q) => { this.linje(c, U, f); c.lineTo(B, H); c.lineTo(0, H); c.closePath(); c.fillStyle = q; c.fill(); };
    for (const [y, q] of [[330, '#c3d0d0'], [190, '#a9b6ad'], [70, '#8f9883']]) flate(s => this.d.fin(s, y) / 1000 * EX + y * .3, q);
    flate(s => (this.d.fin(s, 0) / 1000 - this.slit(s) * (1 - HEV)) * EX, '#a37f76'); flate(s => (-bunn(s) + this.slit(s) * HEV) * EX, '#62654e');
  }
  dispose() { super.dispose(); if (this.tre !== undefined) lever(); this.tre = undefined; }
}
