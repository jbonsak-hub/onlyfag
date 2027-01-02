// Isen over Norden: eleven legger på isen, lar den smelte og finner ut hvor landet stiger fortest i dag.
// Landskapet er ekte. Isen og landet under er regnet ut i landet-stiger-modell.js. Høydene er strukket 80 ganger, og skorpa er tegnet tynnere enn den er.
import { bl, klem, myk, rolig, skriv } from './figur.js?v=1';
import { plasser } from '../kartoppgaver/kart.js?v=k9';
import { bilde, forbered, laan, Landfigur, lapp, lever, pil, piksler } from './landet-stiger-felles.js?v=1';
import { farge, kamera } from './landet-stiger-gl.js?v=1';
import { DX, DY, FELT, havniva, heng, Ismodell, km, les, N, nabois, NORDEN, stig, tykkelse } from './landet-stiger-modell.js?v=1';

const VRI = 15 * Math.PI / 180, MIDT = (([x, y]) => [x + 470 * Math.cos(VRI), y + 470 * Math.sin(VRI)])(km(8.31, 61.64)); // snittet går gjennom Galdhøpiggen
const HB = 900, EX = 80, SKORPE = 165, TYKKEST = 190, GUL = '#ffe27a', OPP = '#ffab2e', IS = '#1d5f8a', NULL = new Float32Array(N * N);
const HIMMEL = ['#d3e2ea', '#9dc0d6', '#4a7ca3'].map(farge), BERG = ['#b98f83', '#8c6a66'].map(farge), MANTEL = ['#77785d', '#4c513f'].map(farge);

const hengt = A => heng(A) * klem(A / 20, 0, 1); // når isen er borte, ligger det ingenting igjen i dalene

let data, kjent = false; // kjent: eleven har sett innledningen om isen
/** Høydene, kartbildet og ismodellen. */
function hentData() {
  return data ??= Promise.all([bilde('norden', 'data'), bilde('norden')]).then(([h, f]) => {
    const leser = (B, H) => { const P = piksler(h, B, H); return (x, y) => { const u = klem((x - NORDEN.x0) / (NORDEN.x1 - NORDEN.x0) * B - .5, 0, B - 1.001), v = klem((NORDEN.y1 - y) / (NORDEN.y1 - NORDEN.y0) * H - .5, 0, H - 1.001), i = u | 0, j = v | 0, p = u - i, q = v - j, g = (i, j) => P[(j * B + i) * 4], s = ((g(i, j) * (1 - p) + g(i + 1, j) * p) * (1 - q) + (g(i, j + 1) * (1 - p) + g(i + 1, j + 1) * p) * q - 127.5) / 127.5; return s * Math.abs(s) * NORDEN.topp; }; };
    const fin = leser(h.naturalWidth / 2 | 0, h.naturalHeight / 2 | 0), grov = leser(68, 42), H = new Float32Array(N * N); for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) H[j * N + i] = Math.max(-400, grov(FELT.x0 + i * DX, FELT.y0 + j * DY));
    return { h, f, fin, grov, modell: new Ismodell(H), nabo: nabois() };
  }).catch(e => { data = null; throw e; });
}

export const isglider = { navn: 'Is', min: 0, maks: 3000, steg: 25, start: 0, les: v => v < 13 ? 'ingen is' : `${Math.round(v / 100) * 100 || 100} m tykk`.replace(/(\d)(\d{3})/, '$1\u202f$2'), ved: (f, v) => f.settIs?.(v) };
const aar = v => { const t = Math.round((20000 - v) / 100) * 100; return t < 100 ? 'i dag' : `${String(t).replace(/(\d+)(\d{3})$/, '$1\u202f$2')} år siden`; };
export const tidsglider = { navn: 'Tid', min: 0, maks: 20000, steg: 50, start: 0, spill: true, sekunder: 14, les: aar, ved: (f, v) => f.settTid?.(v) };

export class Isfigur extends Landfigur {
  constructor(spec) {
    super({ alt: 'Snitt gjennom Norge, Sverige og Finland. Øverst ligger landet, under det jordskorpa og den øverste delen av mantelen.', kilde: 'Høydene er strukket 80 ganger. Kilder', glider: { ...tidsglider }, ...spec, utenZoom: true, v: { kart: 0, A: 0, t: 0, bytte: 1, navn: 1, strek: 0, fa: 0, linjer: 0, nabo: 0 } });
    this.modus = 'legg'; this.Aw = 0; this.tre = laan();
    this.klar = hentData().then(d => { this.d = d; if (this.tre && !this.tre.har('norden')) this.tre.last('norden', d.h, d.f, NORDEN); this.be(); }); this.klar.catch(() => this.feil()); forbered(this.klar, 'india', 'asia', 'data/asia');
  }
  settIs(v) { if (!this.v) return; this.v.A = v; this.be(); }
  settTid(v) { if (!this.v) return; this.v.t = v - 20000; this.be(); }

  // Isen, landet og havet akkurat nå. Når eleven legger på is, siger landet etter med litt forsinkelse.
  tilstand(na) {
    const { v, d } = this, m = d.modell; let s;
    if (this.modus === 'legg') { const a = m.ved(v.A); this.Aw = rolig.matches ? v.A : this.Aw + (v.A - this.Aw) * (1 - Math.exp(-Math.min(60, na - (this.for ?? na)) / 850)); if (Math.abs(v.A - this.Aw) < 3) this.Aw = v.A; else this.be(); s = { ...a, w: m.ved(this.Aw).w, hav: 0, sig: (v.A - this.Aw) / 900 }; }
    else if (this.modus === 'tid') { const f = this.fart(v.t); s = { ...m.ar(v.t), hav: havniva(v.t), sig: -Math.sqrt(klem(f - 2, 0, 200) / 130) }; }
    else s = { D: m.smelt[0].D, w: NULL, A: 3000, hav: 0, sig: 0 };
    this.for = na; if (v.bytte < 1 && this.fra) s = { ...m.bland(this.fra, s, v.bytte), hav: bl(this.fra.hav, s.hav, v.bytte), sig: s.sig * v.bytte };
    return this.naa = s;
  }
  // Hvor godt isen synes. I fasiten til kartet er den borte, og den kommer ikke tilbake på veien til en del uten is.
  get synligIs() { const { v } = this; return this.modus === 'kart' ? 1 - v.fa : v.bytte < 1 && this.fraIs < 1 ? bl(this.fraIs, this.modus === 'legg' && v.A < 50 ? 0 : 1, Math.min(1, v.bytte * 4)) : 1; }
  // Farten der isen var tykkest, i millimeter i året
  fart(t) { const m = this.d.modell, [x, y] = this.sted(TYKKEST), w = t => les(m.ar(t).w, x, y), a = Math.max(-20000, t - 125); return (w(a) - w(a + 250)) / .25; }
  sted(s) { return [MIDT[0] + s * Math.cos(VRI), MIDT[1] + s * Math.sin(VRI)]; }
  nyModus(m, ms = 1300) { if (this.modus !== m) { this.fra = this.naa; this.fraIs = this.modus === 'kart' ? 1 - this.v.fa : 1; this.modus = m; this.v.bytte = this.fra ? 0 : 1; if (m === 'legg') this.Aw = this.v.A; } if (this.v.bytte < 1) this.til({ bytte: 1 }, ms); }

  visUte() { Object.assign(this.v, { kart: 1, bytte: 1, navn: 1, strek: this.del.modus === 'kart' ? 0 : 1, fa: 0, linjer: 0, nabo: 1 }); this.fra = null; this.modus = 'kart'; }
  async inn() { await super.inn(); if (!this.langtUte) kjent = true; }
  async reis() { const m = this.del.modus; if (m === 'kart') return true; this.til({ strek: 0, nabo: 0 }, 900); this.nyModus(m, 1700); return this.til({ kart: 0 }, 4200, u => myk(u)); }
  deloppgave(del, state) {
    this.del = del; this.state = state; this.introtekst = kjent ? '' : del.intro ?? this.spec.intro[1]; this.flatenavn = del.modus === 'kart' ? 'kartet' : 'figuren'; this.nyGlider({ legg: isglider, tid: tidsglider }[del.modus]); this.surface.querySelector('.kart-credit').textContent = del.modus === 'kart' ? 'Kilder' : 'Høydene er strukket 80 ganger. Kilder'; if (this.langtUte) return;
    this.nyModus(del.modus); const kart = del.modus === 'kart'; this.til({ kart: kart ? 1 : 0, strek: 0, navn: 1 }, 2600); this.til({ fa: 0, linjer: 0 }, 400); this.til({ nabo: kart ? 1 : 0 }, kart ? 1900 : 500);
  }
  async vedFasit(vis) {
    const r = ++this.runde, m = this.del.modus; this.glider.stopp(); if (!vis) { this.til({ fa: 0, linjer: 0, nabo: m === 'kart' ? 1 : 0 }, 400); return; }
    if (m === 'legg') { if (this.v.A < 2900 && !await this.gli(3000, 2200, r)) return; if (await this.vent(700)) this.til({ fa: 1 }, 900); }
    if (m === 'tid') { if (this.v.t < -50 && !await this.gli(20000, 3200, r)) return; if (r === this.runde) this.til({ fa: 1 }, 900); }
    if (m === 'kart') { await this.til({ fa: 1, nabo: 0 }, 1100); if (r === this.runde) this.til({ linjer: 1 }, 2200); }
  }
  // Flytter glideren mykt til en verdi
  async gli(maal, ms, r) { const fra = this.glider.verdi; this.v.g = 0; const folg = () => { if (r !== this.runde) return; this.glider.sett(bl(fra, maal, this.v.g)); if (this.spor.has('g')) requestAnimationFrame(folg); }; const ferdig = this.til({ g: 1 }, ms); folg(); await ferdig; if (r !== this.runde) return false; this.glider.sett(maal); return true; }

  // ── Kamera og snitt ───────────────────────────────────────────────────────
  utsyn(B, H) {
    const k = klem(this.v.kart, 0, 1), f = B / H, e = bl(EX, 12, k), sn = [bl(MIDT[0], 0, k), bl(MIDT[1], NORDEN.y0 + 2, k), bl(VRI, 0, k)];
    const kam = kamera({ x: bl(MIDT[0], 60, k), y: bl(MIDT[1], 75, k), yaw: bl(VRI, 0, k), pitch: bl(27, 90, k) * Math.PI / 180, bredde: Math.exp(bl(Math.log(klem(649 * f, 1060, 1480)), Math.log(Math.min(3080, 1960 * f)), k)), sy: bl(.06, 0, k) }, B, H);
    return { B, H, k, kam, sn, ex: e, krum: (1 - k) / 3800, hb: bl(HB, 1700, k), P: (s, z) => kam.pos(sn[0] + s * Math.cos(sn[2]), sn[1] + s * Math.sin(sn[2]), z) };
  }
  // Hvor mye berget er flyttet langs snittet, og hvor mye berg som må unna til sidene
  veggprofil(st, U) {
    const pr = new Float32Array(256 * 4), ds = U.hb * 2 / 255; for (let i = 0; i < 256; i++) { const s = -U.hb + i * ds; pr[i * 4] = les(st.w, U.sn[0] + s * Math.cos(U.sn[2]), U.sn[1] + s * Math.sin(U.sn[2])) * U.ex / 1000; pr[i * 4 + 2] = SKORPE * U.ex / EX; }
    const m = klem(Math.round((TYKKEST + U.hb) / ds), 0, 255); let g = 0; for (let i = m; i < 256; i++) { g += pr[i * 4] * ds; pr[i * 4 + 1] = g; } g = 0; for (let i = m - 1; i >= 0; i--) { g -= pr[i * 4] * ds; pr[i * 4 + 1] = g; } return pr;
  }

  tegn(c, B, H, na) {
    if (!this.d) { c.fillStyle = '#2b76a0'; c.fillRect(0, 0, B, H); return; }
    const st = this.tilstand(na), U = this.utsyn(B, H); this.U = U; if (!this.tre || !this.tegn3d(c, B, H, st, U)) this.tegnFlatt(c, B, H, st, U);
    if (U.k < .3) { c.save(); c.globalAlpha = 1 - U.k / .3; this.merkSnitt(c, B, H, st, U); c.restore(); } if (U.k > .6) { c.save(); c.globalAlpha = klem((U.k - .6) / .3, 0, 1); this.merkKart(c, B, H, st, U); c.restore(); }
  }
  tegn3d(c, B, H, st, U) {
    const b = this.lerret.width, h = this.lerret.height, { kam, sn, k } = U, F = new Float32Array(N * N * 2); for (let i = 0; i < N * N; i++) { F[2 * i] = st.D[i]; F[2 * i + 1] = st.w[i]; }
    const foran = (kam.oye[0] - sn[0]) * Math.sin(sn[2]) - (kam.oye[1] - sn[1]) * Math.cos(sn[2]); let hor = 0; // snittveggen synes først når kameraet er foran den
    for (let r = 0; r <= 1250; r += 90) hor = Math.max(hor, 1 - kam.pos(sn[0] - r * Math.sin(sn[2]), sn[1] + r * Math.cos(sn[2]), -U.krum * r * r)[1] / H);
    const ok = this.tre.tegn({ B: b, H: h, data: 'norden', kam, ex: U.ex, hav: st.hav, snitt: sn, strekk: [U.hb, bl(1250, NORDEN.y1 - NORDEN.y0 - 4, k), bl(.45, 0, k)], felt: { F, n: N, boks: [FELT.x0, FELT.y0, 1 / DX, 1 / DY] }, A: st.A, heng: hengt(st.A), himmel: HIMMEL, horisont: hor, dis: { farge: HIMMEL[0], fra: 300 + k * k * 7000, lengde: 900 }, is: this.synligIs, kart: klem((k - .35) / .4, 0, 1), nabo: { ...this.d.nabo, heng: heng(this.d.nabo.A), is: this.v.nabo * klem((k - .5) / .3, 0, 1) }, lod: 2, krum: U.krum, vegg: foran > 0 && { profil: this.veggprofil(st, U), bunn: -520, topp: 330, L: 110, skorpe: BERG, mantel: MANTEL } });
    if (ok) c.drawImage(this.tre.lerret, 0, 0, B, H); return ok;
  }

  // ── Merker i snittet ──────────────────────────────────────────────────────
  merkSnitt(c, B, H, st, U) {
    const { P, ex } = U, { v, str } = this, z = s => this.d.fin(...this.sted(s)) * ex / 1000, w = s => les(st.w, ...this.sted(s)) * ex / 1000, px = this.px(15, 12), yt = (B / 2) / (P(1, 0)[0] - P(0, 0)[0]), ned = w(TYKKEST) / ex * 1000;
    // Slik lå landet før isen kom
    const a = klem((ned - 25) / 60, 0, 1); if (a > 0) {
      c.save(); c.globalAlpha *= a; c.beginPath(); for (let s = -yt; s <= yt; s += yt / 90) { const [x, y] = P(s, Math.max(0, z(s))); c.lineTo(x, y); } c.lineJoin = 'round'; c.setLineDash([7 * str, 6 * str]); c.strokeStyle = 'rgba(12,26,36,.55)'; c.lineWidth = 4.2 * str; c.stroke(); c.strokeStyle = GUL; c.lineWidth = 2.2 * str; c.stroke(); c.restore();
      const q = klem((ned - 220) / 120, 0, 1); if (q > 0) { const s = this.liten ? -135 : -60, [x, y] = P(s, z(s)); c.save(); c.globalAlpha *= q; skriv(c, 'Landet før isen', x, y - px * 1.7, { px: this.px(13.5, 12), f: GUL, just: 'center' }); c.restore(); }
    }
    for (const [navn, s] of [['Norge', -430], ['Sverige', -20], ['Finland', 430]]) { const [x, y] = P(s, Math.max(0, z(s)) - w(s)); skriv(c, navn, x, y + px * 1.5, { px, just: 'center' }); }
    const kant = -yt + 14 / (P(1, 0)[0] - P(0, 0)[0]), my = P(kant, -SKORPE - w(-yt * .9))[1]; skriv(c, 'Jordskorpa', 12, my - px * 1.1, { px, f: '#f3ddd6' }); skriv(c, 'Mantelen', 12, my + px * 1.35, { px, f: '#e6e8cf' });
    // Hvor mye landet er presset ned, eller hvor fort det stiger
    const [x, y0] = P(TYKKEST, z(TYKKEST)), y1 = P(TYKKEST, z(TYKKEST) - w(TYKKEST))[1];
    if (this.modus === 'legg' && a > 0) { pil(c, x, y0, x, y1, { f: GUL, b: 4 * str, alfa: a }); lapp(c, `rundt ${Math.round(ned / 100) * 100 || 100} m ned`, x, y0 - 7 * str, { px: this.px(14, 12), ay: 1, alfa: a, B }); }
    if (this.modus === 'tid') {
      const f = this.fart(v.t), g = klem((f - 1.5) / 3, 0, 1) * v.bytte, L = (16 + 46 * Math.sqrt(klem(f / 130, 0, 1))) * str; if (g > 0) { pil(c, x, y1 + 2, x, y1 - L, { f: OPP, b: 6 * str, alfa: g }); lapp(c, `stiger ${f < 9.95 ? `${Math.max(1, Math.round(f))} mm` : `${Math.round(f / 10)} cm`} i året`, ...(this.liten ? [x, y1 - L - 7] : [x + 14 * str, y1 - L * .62]), { px: this.px(14, 12), ax: this.liten ? .5 : 0, ay: this.liten ? 1 : .5, alfa: g, B }); }
      lapp(c, aar(v.t + 20000).replace(/^./, m => m.toUpperCase()), 12, 12, { px: this.px(19, 15), ax: 0, ay: 0 });
    }
    this.strom(c, st, U, this.modus === 'legg' ? Math.max(klem(st.sig, -1, 1), v.fa * .85) : Math.min(st.sig, -v.fa * .7));
    if (v.fa > 0 && this.modus !== 'kart') { const [tx, ty] = P(TYKKEST - 20, -SKORPE - w(TYKKEST) - 232); lapp(c, this.modus === 'legg' ? 'Berget siger ut til sidene' : 'Berget siger sakte tilbake', tx, Math.min(ty, H - 20 * str), { px: this.px(14, 12), alfa: v.fa, B }); }
  }
  // Piler som viser hvilken vei berget i mantelen siger. Positiv kraft er ut fra isen.
  strom(c, st, U, kraft) {
    const k = Math.abs(kraft); if (k < .04) return; const ut = kraft > 0, w = les(st.w, ...this.sted(TYKKEST)) * U.ex / 1000, { str } = this; c.save(); c.globalAlpha *= klem(k * 1.6, 0, .95); c.lineCap = 'butt';
    const km = U.P(1, 0)[0] - U.P(0, 0)[0], yt = this.B / 2 / km; // piksler per kilometer, og kilometer til kanten. Hele pila skal synes, også på telefon.
    for (const r of [-1, 1]) for (const [s0, lengst, d0, d1, b] of [[60, 420, 34, 150, 7], [105, 520, 24, 78, 5]]) {
      const s1 = Math.min(lengst, yt - r * TYKKEST - (b * 2.1 * str + (r > 0 ? 4 : 6.2 * this.px(15, 12))) / km), p = [[s0, -SKORPE - w - d0], [s0 * 1.5, -SKORPE - w * .6 - d1 * 1.12], [s1, -SKORPE - d1 * .78]].map(([s, z]) => U.P(TYKKEST + r * s, z)), [a, m, e] = ut ? p : p.slice().reverse(), t1 = .35 + .65 * Math.min(1, k * 1.1), q = t => [0, 1].map(i => (1 - t) ** 2 * a[i] + 2 * t * (1 - t) * m[i] + t * t * e[i]);
      const E = q(t1), F = q(t1 - .06), v = Math.atan2(E[1] - F[1], E[0] - F[0]), h = b * 2.1 * str, skaft = new Path2D(), hode = new Path2D(), L = Math.hypot(h * .5, 0); let forrige; for (let t = 0; t <= t1; t += .03) { const g = q(t); if (Math.hypot(g[0] - E[0], g[1] - E[1]) < L) break; skaft.lineTo(...g); forrige = g; }
      if (!forrige) continue; const o = (x, y) => [E[0] + x * Math.cos(v) - y * Math.sin(v), E[1] + x * Math.sin(v) + y * Math.cos(v)]; hode.moveTo(...o(h, 0)); hode.lineTo(...o(-h * .6, -h * .9)); hode.lineTo(...o(-h * .6, h * .9)); hode.closePath();
      c.strokeStyle = 'rgba(14,22,20,.5)'; c.lineJoin = 'round'; c.lineWidth = (b + 2.6) * str; c.stroke(skaft); c.lineWidth = 2.6 * str; c.stroke(hode); c.strokeStyle = c.fillStyle = '#ffe9c4'; c.lineWidth = b * str; c.stroke(skaft); c.fill(hode);
    } c.restore();
  }

  // ── Kartet ────────────────────────────────────────────────────────────────
  // En lukket linje rundt midten der en verdi som minker utover, er lik niva
  ring(f, niva, [cx, cy], maks = 1600) { const P = []; for (let i = 0; i < 90; i++) { const a = i / 90 * 2 * Math.PI, ca = Math.cos(a), sa = Math.sin(a); let lo = 0, hi = maks; for (let n = 0; n < 16; n++) { const r = (lo + hi) / 2; if (f(cx + r * ca, cy + r * sa) > niva) lo = r; else hi = r; } P.push(lo); } return P.map((_, i) => { let r = 0, w = 0; for (let k = -6; k <= 6; k++) { const g = Math.exp(-k * k / 12); r += g * P[(i + k + 90) % 90]; w += g; } const a = i / 90 * 2 * Math.PI; return [cx + r / w * Math.cos(a), cy + r / w * Math.sin(a)]; }); }
  merkKart(c, B, H, st, U) {
    const { kam } = U, { v, str, d } = this, px = this.px(15, 12), D = d.modell.smelt[0].D, pos = (x, y, z = 0) => kam.pos(x, y, z), is = this.modus === 'kart' ? 1 - v.fa : (1 - v.bytte) * this.fraIs;
    this.isringer ??= [1000, 2000, 2800].map(n => [n, this.ring((x, y) => tykkelse(Math.max(0, les(D, x, y))), n, km(20, 64))]); this.stigringer ??= [8, 6, 4, 2].map(n => [n, this.ring(stig, n, [205, 103])]);
    const linje = (R, z, f, b, alfa) => { c.save(); c.globalAlpha *= alfa; c.beginPath(); for (const q of R) c.lineTo(...pos(...q, z).slice(0, 2)); c.closePath(); c.lineJoin = 'round'; c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = (b + 2) * str; c.stroke(); c.strokeStyle = f; c.lineWidth = b * str; c.stroke(); c.restore(); };
    const paa = (R, grad, tekst, f, bunn, alfa, z = 0) => { const q = R[Math.round(grad / 4) % 90], [x, y] = pos(...q, z); if (x > 20 && x < B - 20 && y > 12 && y < H - 12) lapp(c, tekst, x, y, { px: this.px(13, 12), f, bunn, alfa }); };
    if (is > 0) for (const [n, R] of this.isringer) { linje(R, n * U.ex / 1000, IS, 1.8, is * .8); paa(R, n > 1000 ? 100 : 2, `${String(n).replace(/(\d)(\d{3})/, '$1\u202f$2')} m`, '#fff', IS, is, n * U.ex / 1000); }
    if (v.linjer > 0) { const R = this.isringer[2][1]; c.save(); c.globalAlpha *= v.linjer; c.beginPath(); for (const q of R) c.lineTo(...pos(...q).slice(0, 2)); c.closePath(); c.setLineDash([8 * str, 7 * str]); for (const [f, b] of [['rgba(10,30,45,.55)', 4.4], ['#fff', 2.4]]) { c.strokeStyle = f; c.lineWidth = b * str; c.stroke(); } c.restore(); }
    if (v.linjer > 0) this.stigringer.forEach(([n, R], i) => { const a = klem(v.linjer * 5 - i, 0, 1); linje(R, 0, OPP, 2.6, a); paa(R, this.liten && i % 2 ? 100 : 282, n + ' mm', '#2b1800', OPP, a); }); // på telefon er det ikke plass til alle på samme side
    for (const [navn, lo, la] of [['Norge', 9.7, 60.7], ['Sverige', 14.7, 60.1], ['Finland', 28.4, 62.6]]) { if (v.linjer >= 1) break; const [x, y] = pos(...km(lo, la)); c.save(); c.globalAlpha *= 1 - v.linjer; skriv(c, navn, x, y, { px, just: 'center', f: is > .5 ? '#16384f' : '#fff', halo: is > .5 ? 'rgba(255,255,255,.75)' : undefined }); c.restore(); }
    const merke = this.state?.pek?.p; // navnet på Bottenvika står aldri under merket til eleven
    if (v.linjer > 0) for (const [navn, lo, la, mm, just, i] of [['Bottenvika', 21.6, 64.6, '10 mm', 'center', 0], ['Oslo', 10.75, 59.91, '5 mm', 'left', 2], ['Stavanger', 5.73, 58.97, '1 mm', 'right', 4]]) { const a = klem(v.linjer * 5 - i, 0, 1), [x, y] = pos(...km(lo, la)); c.save(); c.globalAlpha *= a; c.beginPath(); c.arc(x, y, 4.5 * str, 0, 7); c.fillStyle = '#fff'; c.fill(); c.strokeStyle = '#123'; c.lineWidth = 1.5; c.stroke(); c.font = `650 ${px}px Inter, system-ui, sans-serif`; if (just === 'right' && c.measureText(navn + ' ' + mm).width > x - 9 * str - 5) { const X = Math.max(x - 9 * str, c.measureText(navn).width + 5); skriv(c, navn, X, y - px * .6, { px, just }); skriv(c, mm, X, y + px * .65, { px, just }); } else skriv(c, `${navn} ${mm}`, x + { left: 9, right: -9, center: 0 }[just] * str, just !== 'center' ? y : merke && Math.abs(merke[0] / 100 * B - x) < 95 * str && merke[1] / 100 * H < y + 6 ? Math.max(y, merke[1] / 100 * H + 8) + px * 1.25 : y - px * 1.1, { px, just }); c.restore(); }
    // Hva strekene betyr. Står øverst til venstre, der det bare er hav, så merket til eleven og navnene går klar.
    if (v.linjer > 0) { const p = this.px(13.5, 12), h = p * 1.55, l = p * 2.1, R = [['Stiger i året', OPP, 2.6, []], ['Isen var tykkest', '#fff', 2.4, [6 * str, 5 * str]]]; c.save(); c.globalAlpha *= v.linjer; c.font = `650 ${p}px Inter, system-ui, sans-serif`; const b = Math.max(...R.map(q => c.measureText(q[0]).width)) + l + p * 1.9; c.fillStyle = 'rgba(10,24,34,.82)'; c.beginPath(); c.roundRect(10, 10, b, h * 2 + p * .7, p * .5); c.fill();
      R.forEach(([t, f, w, strek], i) => { const y = 10 + p * .35 + h * (i + .5), x = 10 + p * .65; c.setLineDash(strek); c.strokeStyle = f; c.lineWidth = w * str; c.beginPath(); c.moveTo(x, y); c.lineTo(x + l, y); c.stroke(); skriv(c, t, x + l + p * .55, y + .5, { px: p, halo: null }); }); c.restore(); }
    // Her skal landet skjæres igjennom
    if (v.strek > 0) { const a = pos(...this.sted(-760)), b = pos(...this.sted(620)); c.save(); c.globalAlpha *= v.strek; for (const [f, w] of [['#fff', 6], ['#e5322d', 3]]) { c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.strokeStyle = f; c.lineWidth = w * str; c.stroke(); } c.restore(); }
  }
  /** Hvor fort landet stiger der eleven har klikket, hvor tykk isen var og hvor høyt det ligger. p er i prosent av figuren. */
  stigVed(p) { const { U } = this, q = U?.kam.bakke(p[0] / 100 * U.B, p[1] / 100 * U.H); return q ? { v: stig(...q), q, h: this.d.grov(...q), is: tykkelse(Math.max(0, les(this.d.modell.smelt[0].D, ...q))) } : { v: -1, q: [0, 0], h: 0, is: 0 }; }
  // Merket står på samme sted i kartet når vinduet endrer størrelse.
  nyStorrelse() { const p = this.state?.pek?.p, q = p && this.modus === 'kart' && this.stigVed(p).q; super.nyStorrelse(); if (!q) return; const U = this.U = this.utsyn(this.B, this.H), [x, y] = U.kam.pos(...q); this.state.pek.p = this.prosent(x, y); const m = this.surface.querySelector('.kart-merke'); if (m) plasser(m, this.state.pek.p); }

  // ── Uten WebGL: samme snitt og kart som en enkel tegning ──────────────────
  tegnFlatt(c, B, H, st, U) {
    if (U.k > .5) { const [x0, y0] = U.kam.pos(NORDEN.x0, NORDEN.y1, 0), [x1, y1] = U.kam.pos(NORDEN.x1, NORDEN.y0, 0); c.fillStyle = '#1a5c84'; c.fillRect(0, 0, B, H); c.drawImage(this.d.f, x0, y0, x1 - x0, y1 - y0); if (this.v.nabo > 0) { c.beginPath(); for (const R of this.d.nabo.omriss) { R.forEach((q, i) => c[i ? 'lineTo' : 'moveTo'](...U.kam.pos(...q, 0).slice(0, 2))); c.closePath(); } c.fillStyle = `rgba(240,248,252,${.9 * this.v.nabo})`; c.fill(); } return; }
    const g = c.createLinearGradient(0, 0, 0, H * .6); g.addColorStop(0, '#4a7ca3'); g.addColorStop(1, '#d3e2ea'); c.fillStyle = g; c.fillRect(0, 0, B, H); const yt = B / 2 / (U.P(1, 0)[0] - U.P(0, 0)[0]), S = Array.from({ length: 240 }, (_, i) => (i / 239 * 2 - 1) * 1.4 * yt), e = U.ex / 1000, w = S.map(s => les(st.w, ...this.sted(s))), h = S.map(s => this.d.fin(...this.sted(s))), D = S.map(s => les(st.D, ...this.sted(s)));
    const flate = (z, f) => { c.beginPath(); c.moveTo(0, H); S.forEach((s, i) => c.lineTo(U.P(s, z(i))[0], U.P(s, z(i))[1])); c.lineTo(B, H); c.closePath(); c.fillStyle = f; c.fill(); };
    flate(() => st.hav * e, '#3f8fb0'); if (st.A > 0) flate(i => { const g = h[i] - w[i], t = D[i] < 1 ? st.A * Math.sqrt(1 - Math.max(0, D[i]) ** 1.6) + heng(st.A) * Math.max(h[i], -400) - w[i] : -1e4; return t > g && t - g > (st.hav - g) * 1.11 ? t * e : -900; }, '#dcecf5'); flate(i => (h[i] - w[i]) * e, '#a37f76'); flate(i => -SKORPE - w[i] * e, '#62654e');
  }
  dispose() { super.dispose(); if (this.tre !== undefined) lever(); this.tre = undefined; }
}
