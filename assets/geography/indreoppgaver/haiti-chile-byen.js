// Modellbyene i «To jordskjelv i 2010»: hjemmene som ble ødelagt, og hva folk bygde mellom skjelvene fra 1750 til 2010.
import { Lerretsfigur, bl, klem, rolig, skriv } from './figur.js?v=1';
import { nyTegner, TALL } from './haiti-chile-gl.js?v=1';
import { fro, gq, jamn, kamera, LYST, MORK, rx, ry } from './haiti-chile-hus.js?v=1';

const RET = [0, 0, 0, 1], rz = v => [0, 0, Math.sin(v / 2), Math.cos(v / 2)], tone = (f, k) => f.map(v => v * k), velg = (liste, n, k) => liste[Math.floor(fro(n, k) * liste.length)];
// Lista med kasser som tegnes: plass, dreining, halv størrelse, stoff og hvileplass
class Kasser {
  constructor(maks) { this.maks = maks; this.a = new Float32Array(maks * TALL); this.tom(); }
  tom() { this.n = 0; this.fra(0, 0); }
  // Det som settes etterpå, skaleres (s) og strekkes i høyden (g) fra punktet (x, z) på bakken, og flyttes dx til siden.
  fra(x, z, s = 1, g = 1, dx = 0) { this.ox = x; this.oz = z; this.s = s; this.g = g * s; this.dx = dx; return this; }
  sett(x, y, z, hx, hy, hz, m, q = RET, r = [x, y, z]) { const { a, ox, oz, s, g } = this; if (hx <= 0 || hy <= 0 || hz <= 0 || g < .004 || this.n >= this.maks) return; let o = this.n++ * TALL; a[o++] = ox + (x - ox) * s + this.dx; a[o++] = y * g; a[o++] = oz + (z - oz) * s; for (const v of q) a[o++] = v; a[o++] = hx * s; a[o++] = hy * g; a[o++] = hz * s; a[o++] = m[0]; a[o++] = m[1]; a[o++] = m[2]; a[o++] = m[3] ?? 0; a[o++] = r[0]; a[o++] = r[1]; a[o] = r[2]; }
}

/* ── Husene ───────────────────────────────────────────────────────────────
   Alle har midten i (x, z), er dreid v og varierer med nummeret n. u: fra 0 (helt) til 1 (ødelagt). */
const GLASS = [12, .10, .13, .16], TEIN = [.60, .29, .20], SPREKK = [6, 0, 1];
const PUSS = [[.63, .63, .61], [.60, .59, .57], [.56, .66, .70], [.80, .73, .56], [.77, .62, .57], [.61, .69, .60]], LEIRE = [[.87, .84, .78], [.82, .70, .50], [.76, .54, .42], [.80, .76, .70], [.84, .80, .66]], PANEL = [[.72, .82, .76], [.90, .84, .62], [.90, .89, .85], [.66, .78, .84], [.86, .62, .54], [.80, .76, .86]];
const plass = (x, z, v) => { const c = Math.cos(v), s = Math.sin(v); return (a, b) => [x + c * a + s * b, z - s * a + c * b]; };
const grus = (K, P, n, u, f, bredde) => { for (let j = 0; j < 9; j++) { const a = j / 9 * 6.28 + fro(n, j + 50), r = bredde + .13 * fro(n, j + 60), g = jamn(.3 + .04 * j, .6 + .04 * j, u), b = .028 + .034 * fro(n, j + 70), [X, Z] = P(Math.cos(a) * r, Math.sin(a) * r * .95); K.sett(X, b * .7 * g, Z, b * 1.3 * g, b * .8 * g, b * g, [8, ...tone(f, j % 3 ? .8 : .95)], ry(a * 3)); } };
// Saltak med mønet langs x. Gir de to takflatene.
const saltak = (K, P, R, hx, h, w, a, m, tykk = .015) => { for (const e of [-1, 1]) { const [X, Z] = P(0, e * w / 2); K.sett(X, h + Math.tan(a) * w / 2, Z, hx, tykk, w / Math.cos(a) / 2, m, gq(R, rx(e * a))); } };
const sprekker = (K, P, R, v, n, u, hz, flere = 1) => { const g = jamn(.1, .6, u); for (const [q, y, l, b] of [[.20, .17, .13, .9], [.02, .25, .10, -1.0], [-.22, .12, .11, 1.1]]) { const [X, Z] = P(q * flere, hz + .008); K.sett(X, y, Z, l * g, .0075, .004, SPREKK, gq(R, rz(b + (fro(n, q * 50) - .5) * .5))); } };
const HUS = {
  // Tunge betongtak over vegger av løse blokker. Ødelagt: takene ligger flatt oppå restene. `staar`: bare sprukket og skjevt.
  betong(K, x, z, v, n, u, { f = velg(PUSS, n, 24), staar, et = fro(n, 21) < .42 ? 2 : 1 } = {}) {
    const hx = .31 + .05 * fro(n, 22), hz = .29 + .05 * fro(n, 23), h = .40, heng = staar ? (fro(n, 29) - .5) * .16 * u : 0, R = gq(ry(v), rz(heng)), P = plass(x, z, v); let y = 0;
    for (let e = 0; e < et; e++) {
      const ned = staar ? 0 : jamn(e * .12, .72 + e * .14, u), hh = h * (1 - ned) + .075 * ned, a = (fro(n, 31 + e) - .5) * .34 * ned, d = (fro(n, 33 + e) - .5) * .30 * ned, [X, Z] = P((fro(n, 35 + e) - .5) * .16 * ned - heng * y, 0), hel = 1 - jamn(.05, .4, ned);
      K.sett(X, y + hh / 2, Z, hx * (1 - .10 * ned), hh / 2, hz * (1 - .10 * ned), [8, ...tone(f, 1 - .22 * ned)], R);
      if (hel > 0) { const [dx, dz] = P(-.12 - heng * y, hz + .004); if (!e) K.sett(dx, y + .14, dz, .052, .14 * hel, .006, GLASS, R); for (const w of e ? [-.14, .14] : [.13]) { const [wx, wz] = P(w - heng * y, hz + .004); K.sett(wx, y + .24, wz, .062, .065 * hel, .006, GLASS, R); } const [vx, vz] = P(hx + .004 - heng * y, .02); K.sett(vx, y + .24, vz, .006, .065 * hel, .07, GLASS, R); }
      y += hh; K.sett(X, y + .03, Z, hx + .045, .03, hz + .045, [1, fro(n, 40 + e), 1], gq(R, gq(rx(d), rz(a))), [n, y, e]); y += .06 + Math.abs(a) * hx * .5;
    }
    if (staar) { if (u > .1) sprekker(K, P, R, v, n, u, hz); } else if (u > .25) grus(K, P, n, u, f, .30);
  },
  // Hus av leire eller stein med tak av takstein. u: sprukket og delvis uten tak. fall: veggene raser helt.
  leire(K, x, z, v, n, u, { f = velg(LEIRE, n, 24), tak = TEIN, fall = 0 } = {}) {
    const hx = .33 + .05 * fro(n, 22), hz = .27 + .04 * fro(n, 23), h = .36 * (1 - .74 * jamn(0, .8, fall)), P = plass(x, z, v), heng = (fro(n, 25) - .5) * (.07 * u + .16 * fall), R = gq(ry(v), rz(heng)), a = .50 * (1 - .55 * fall), w = hz + .05, t = tone(tak, .86 + .3 * fro(n, 26)), hel = 1 - jamn(.05, .5, fall);
    K.sett(x, h / 2, z, hx, h / 2, hz, [11, ...tone(f, 1 - .15 * fall)], R); K.sett(x, h + .004, z, hx * .93, .006, hz * .9, [12, .07, .06, .055], R); if (hel > 0) for (const e of [-1, 1]) for (const [y, b] of [[.045, .74], [.115, .36]]) { const [X, Z] = P(e * (hx - .03), 0); K.sett(X, h + y * hel, Z, .03, .036 * hel, hz * b, [11, ...f], R); }
    for (const e of [-1, 1]) {
      const l = w / Math.cos(a) / 2, fram = e > 0, bit = fram ? Math.max(u * (.28 + .34 * fro(n, 27)), fall * .42) : fall * .25, kort = hx + .05, side = (fro(n, 28) > .5 ? 1 : -1) * e, [X, Z] = P(-side * kort * bit, e * (w / 2 + (fram ? .05 * u : 0) + .03 * fall)), syn = fram ? .035 * u : 0; K.sett(X, h + .012 + Math.tan(a) * w / 2 - syn, Z, kort * (1 - bit), .017, l, [10, ...t], gq(R, gq(rz((fro(n, 30 + e) - .5) * .5 * fall), rx(e * (a + (fram ? .10 * u : 0))))));
      const o = Math.max(u, fall); if (fram && o > .3) { const [bx, bz] = P(side * kort * (1 - bit * .9), hz + .10); K.sett(bx, .035 + .1 * (1 - jamn(.3, .8, o)), bz, kort * bit * .8, .013, l * .55, [10, ...tone(t, .9)], gq(ry(v + side * .3), rx(.22))); }
    }
    if (hel > 0) { const [dx, dz] = P(-.10, hz + .004); K.sett(dx, .125 * hel, dz, .05, .125 * hel, .006, [12, .24, .15, .10], R); const [wx, wz] = P(.12, hz + .004); K.sett(wx, .20 * hel, wz, .055, .055 * hel, .006, GLASS, R); const [vx, vz] = P(hx + .004, 0); K.sett(vx, .20 * hel, vz, .006, .055 * hel, .06, GLASS, R); }
    if (u > .1) { sprekker(K, P, R, v, n, u, hz); const g = jamn(.1, .6, u); for (let j = 0; j < 5; j++) { const r = fro(n, j + 50), b = .02 + .026 * fro(n, j + 60), [X, Z] = P((r - .5) * .6, hz + .07 + .11 * fro(n, j + 70)); K.sett(X, b * .6 * g, Z, b * 1.3 * g, b * .7 * g, b * g, [11, ...tone(f, .86)], ry(r * 6)); } } if (fall > .25) grus(K, P, n, fall, f, .36);
  },
  stein(K, x, z, v, n, u) { HUS.leire(K, x, z, v, n, 0, { f: velg([[.74, .71, .64], [.68, .65, .60], [.80, .77, .70]], n, 24), tak: [.40, .31, .25], fall: u }); },
  // Trehus med bratt blikktak og veranda. Gavlen vender fram.
  tre(K, x, z, v, n) {
    const f = PANEL[n % PANEL.length], hvit = [8, .92, .91, .87], t = velg([[.55, .57, .58], [.58, .33, .27], [.50, .55, .53]], n, 24), w = v - Math.PI / 2, R = ry(w), P = plass(x, z, w), L = .24, D = .20, b = .05, h = .42, a = .88, s = D + .05, topp = b + h; K.sett(x, b / 2, z, L + .02, b / 2, D + .02, [8, .56, .54, .50], R); K.sett(x, b + h / 2, z, L, h / 2, D, [9, ...f], R);
    saltak(K, P, R, L + .08, topp - .02, s, a, [10, ...t], .013); const H = Math.tan(a) * D; for (let i = 0; i < 5; i++) { const [X, Z] = P(L - .01, 0); K.sett(X, topp + H * (i + .5) / 5, Z, .012, H / 10, D * (1 - (i + .5) / 5), [9, ...f], R); } const sett = (p, q, y, hx, hy, hz, m, r = R) => { const [X, Z] = P(p, q); K.sett(X, y, Z, hx, hy, hz, m, r); };
    sett(L + .11, 0, b * .55, .11, b * .5, D + .02, [8, .62, .60, .56]); sett(L + .11, 0, b + .265, .125, .010, D + .05, [10, ...t], gq(R, rz(-.24))); for (const q of [-1, -.34, .34, 1]) sett(L + .20, q * D, b + .115, .009, .115, .009, hvit); sett(L + .20, 0, b + .065, .006, .006, D, hvit);
    sett(L + .004, .0, b + .11, .006, .11, .042, GLASS); for (const q of [-.12, .12]) sett(L + .004, q, b + .13, .006, .07, .030, GLASS); for (const q of [-.09, .09]) { sett(L + .003, q, b + .345, .006, .062, .040, hvit); sett(L + .006, q, b + .345, .006, .050, .028, GLASS); }
    for (const q of [-.12, .10]) { const [X, Z] = P(q, D + .004); K.sett(X, b + .25, Z, .036, .070, .006, GLASS, R); }
  },
  // Murvegger i en ramme av armert betong
  ramme(K, x, z, v, n) {
    const et = fro(n, 21) < .5 ? 2 : 1, hx = .32 + .04 * fro(n, 22), hz = .26 + .04 * fro(n, 23), h = .34, R = ry(v), P = plass(x, z, v), mur = [8, ...tone([.62, .29, .20], .9 + .22 * fro(n, 24))], bet = [8, .80, .78, .73], sett = (p, q, y, a, b, c, m) => { const [X, Z] = P(p, q); K.sett(X, y, Z, a, b, c, m, R); }; sett(0, 0, et * h / 2, hx, et * h / 2, hz, mur);
    for (const e of [-1, 1]) for (const d of [-1, 1]) sett(e * (hx - .022), d * (hz - .022), et * h / 2, .030, et * h / 2, .030, bet); sett(0, hz - .018, et * h / 2, .022, et * h / 2, .026, bet); for (let i = 0; i < et; i++) { sett(0, 0, (i + 1) * h - .018, hx + .010, .024, hz + .010, bet); const y = i * h + .175; for (const q of i ? [-.17, .17] : [.17]) { sett(q, hz + .002, y, .074, .070, .006, [8, .92, .91, .88]); sett(q, hz + .005, y, .062, .058, .006, GLASS); } if (!i) sett(-.15, hz + .004, .12, .052, .12, .006, [12, .24, .15, .10]); sett(hx + .004, 0, y, .006, .058, .07, GLASS); } sett(0, 0, .012, hx + .014, .014, hz + .014, bet);
    saltak(K, P, R, hx + .055, et * h, hz + .055, .30, [10, ...velg([[.60, .64, .66], [.50, .58, .54], [.58, .36, .29]], n, 26)], .013); for (const e of [-1, 1]) sett(e * (hx - .03), 0, et * h + .03, .026, .030, hz * .6, mur);
  },
  // Høy blokk med mange tykke vegger
  blokk(K, x, z, v, n) {
    const et = 6 + n % 3, hx = .36, hz = .23, h = .205, R = ry(v), P = plass(x, z, v), f = [[.86, .84, .79], [.80, .72, .60], [.74, .79, .80], [.84, .78, .74]][n % 4], sett = (p, q, y, a, b, c, m) => { const [X, Z] = P(p, q); K.sett(X, y, Z, a, b, c, m, R); }; sett(0, 0, et * h / 2, hx, et * h / 2, hz, [8, ...tone(f, .82)]);
    for (const q of [-1, -.5, 0, .5, 1]) sett(q * (hx - .018), 0, et * h / 2, .022, et * h / 2, hz + .022, [8, ...f]); for (let i = 0; i < et; i++) { sett(0, 0, (i + 1) * h - .012, hx + .004, .014, hz + .012, [8, ...tone(f, .94)]); for (const q of [-.75, -.25, .25, .75]) sett(q * (hx - .018), hz + .003, i * h + .10, .056, .058, .006, GLASS); sett(hx + .006, 0, i * h + .10, .006, .05, .05, GLASS); } sett(.08, 0, et * h + .05, .11, .05, .10, [8, ...tone(f, .9)]);
  },
};
function palme(K, x, z, n) { const h = .42 + .2 * fro(n, 3), l = (fro(n, 4) - .5) * .3; for (let i = 0; i < 3; i++) K.sett(x + l * h * (i + .5) ** 2 / 9, h * (i + .5) / 3, z, .016, h / 6 + .01, .016, [8, .47, .38, .28], rz(-l * (i + .5) / 1.5)); const X = x + l * h; for (let i = 0; i < 8; i++) { const a = i / 8 * 6.28 + n, d = i % 2 ? .62 : .28; K.sett(X + Math.cos(a) * .10, h + .03 - .05 * d, z - Math.sin(a) * .10, .115, .006, .026, [8, ...(i % 2 ? [.24, .42, .20] : [.33, .50, .24])], gq(ry(a), rz(-d))); } }
function lauvtre(K, x, z, n) { const s = .8 + .5 * fro(n, 3); K.sett(x, .08 * s, z, .016, .08 * s, .016, [8, .36, .28, .21]); for (const [y, b, k] of [[.20, .105, .9], [.30, .088, 1.05], [.39, .058, 1.2]]) K.sett(x, y * s, z, b * s, .065 * s, b * s, [8, .27 * k, .40 * k, .22 * k], ry(y * 9 + n)); }

class Modellfigur extends Lerretsfigur {
  constructor(spec) { super({ fyll: true, flatenavn: 'figuren', ...spec }); this.surface.classList.add('haiti-modell'); this.gl = nyTegner(); this.K = new Kasser(spec.maks ?? 5600); this.puff = new Float32Array(8 * 400); this.np = 0; }
  get farger() { return document.body.classList.contains('dark-mode') || document.documentElement.dataset.theme === 'dark' ? MORK : LYST; }
  stov(x, y, z, r, a, n, u) { if (this.np > 395 || a < .01) return; const U = this.puff, o = this.np++ * 8; U[o] = x; U[o + 1] = y; U[o + 2] = z; U[o + 3] = r; U[o + 4] = a; U[o + 5] = fro(n, 2); U[o + 6] = u; U[o + 7] = 0; }
  // Tegner kassene. Uten WebGL blir svaret false, og figuren tegner seg flatt i stedet.
  rom(c, B, H, { rute, hj, yaw, pitch, mot, halvbredde, fov = .3 }) {
    const F = this.farger, nokkel = [B, H, ...Object.values(rute)].join(); if (this.nokkel !== nokkel) { this.kam = kamera(B, H, rute, hj, fov, yaw, pitch, mot); this.nokkel = nokkel; }
    if (!this.gl || this.gl.tapt) return false; const dpr = Math.min(2, devicePixelRatio || 1) * (this.skala ?? 1), b = Math.round(B * dpr), h = Math.round(H * dpr), k = this.kam;
    if (!this.gl.tegn({ B: b, H: h, kasser: this.K.a, n: this.K.n, puff: this.puff, np: this.np, syn: [{ vp: k.vp, oye: k.oye, hoyre: k.hoyre, opp: k.opp, x: 0, y: 0, b, h }], luft: F.luft, gulv: F.gulv, halvbredde, styrke: .9, taake: [halvbredde * .9, halvbredde * 2.1], stovfarge: [.64, .62, .58] })) return false;
    c.drawImage(this.gl.lerret, 0, 0, b, h, 0, 0, B, H); return true;
  }
  // Største plass i ruta: prøver flere tall på rader og tar det som gir størst hus.
  rader(B, H, antall, fra, til, ekstra, pitch) { let best = fra, stor = 0; for (let r = fra; r <= til; r++) { const b = antall.reduce((s, n) => s + Math.ceil(n / r), 0) + ekstra, s = Math.min(B / b, H / ((r + 1) * Math.sin(pitch) + 1)); if (s > stor) { stor = s; best = r; } } return best; }
  rydd() { super.rydd(); this.viser = false; this.glider?.stopp(); }
  dispose() { super.dispose(); this.gl?.slipp(); this.gl = null; }
}

/* ── Hjemmene: ett hus er tusen ødelagte hjem ─────────────────────────────── */
const LAND = [{ navn: 'Haiti', naar: '12. januar kl. 16.53', hus: 105, hjem: '105 000', dode: 'over 100 000 døde' }, { navn: 'Chile', naar: '27. februar kl. 03.34', hus: 81, hjem: '81 000', dode: 'rundt 525 døde' }];
export class Hjemfigur extends Modellfigur {
  constructor(spec) { super({ alt: 'To modellbyer. Hvert hus står for tusen ødelagte hjem: 105 hus i Haiti og 81 i Chile.', v: { falt: 0 }, ...spec }); }
  deloppgave(del, state) { this.apnes = Boolean(state.revealed); this.stans(); this.v.falt = 0; super.deloppgave(del, state); }
  vedFasit(vis) { this.til({ falt: vis ? 1 : 0 }, this.apnes ? 0 : vis ? 4400 : 500, u => u); this.apnes = false; }
  tegn(c, B, H) {
    const F = this.farger, px = klem(B * .0185, 12.5, 17), topp = px * 3.5, bunn = px * 3.7, m = B * .025, pitch = B / H > 1.62 ? .74 : .84, rader = this.rader(B - 2 * m, H - topp - bunn, LAND.map(l => l.hus), 8, 18, 3.4, pitch), kol = LAND.map(l => Math.ceil(l.hus / rader)), b = kol.map(k => k + .9), alt = b[0] + b[1] + 1.6, X = [-alt / 2 + b[0] / 2, alt / 2 - b[1] / 2], d = rader + .9, K = this.K, U = this.v.falt; c.fillStyle = F.bak; c.fillRect(0, 0, B, H); K.tom(); this.np = 0; K.sett(0, -.62, 0, 90, .1, 90, [7, 0, 1]);
    LAND.forEach((l, i) => {
      K.sett(X[i], -.27, 0, b[i] / 2, .25, d / 2, [8, ...(i ? [.47, .45, .38] : [.50, .46, .39])]);
      for (let n = 0; n < l.hus; n++) {
        const k = n % kol[i], r = n / kol[i] | 0, x = X[i] - kol[i] / 2 + .5 + k + (fro(n, i) - .5) * .16, z = -rader / 2 + .5 + r + (fro(n, i + 7) - .5) * .14, v = (fro(n, 3 + i) - .5) * .22, t = klem(U * 1.5 - .34 * (k / kol[i]) - .16 * fro(n, 11), 0, 1), lik = fro(n, 17);
        // Ikke alle gikk samme vei: noen få hus på Haiti står igjen, sprukne, og noen få i Chile har rast helt.
        if (i) { const raser = lik < .07; HUS.leire(K, x, z, v, n, raser ? 0 : jamn(.1, .62, t), { fall: raser ? jamn(.1, .6, t) : 0 }); } else { const u = jamn(.1, .5, t), staar = lik < .13; HUS.betong(K, x, z, v, n, u, { staar }); if (!staar && u > .02 && u < .98) this.stov(x, .18 + .2 * u, z + .2, .28 + .42 * u, .42 * Math.sin(Math.PI * u), n, u); }
      }
    });
    const hj = []; for (const x of [-alt / 2, alt / 2]) for (const z of [-d / 2, d / 2]) for (const y of [-.5, .55]) hj.push([x, y, z]);
    if (!this.rom(c, B, H, { rute: { x: m, y: topp, b: B - 2 * m, h: H - topp - bunn }, hj, yaw: 0, pitch, mot: [0, 0, 0], halvbredde: Math.max(alt, d) / 2 + 2 })) LAND.forEach((l, i) => { for (let n = 0; n < l.hus; n++) this.flatt(c, i ? 'leire' : 'betong', X[i] - kol[i] / 2 + .5 + n % kol[i], -rader / 2 + .5 + (n / kol[i] | 0), 1, U); });
    LAND.forEach((l, i) => {
      const [x] = this.kam.px([X[i], 0, d / 2]), y0 = this.kam.px([X[i], .6, -d / 2])[1], y1 = this.kam.px([X[i], -.52, d / 2])[1], o = { just: 'center', f: F.ramme, halo: null }; skriv(c, l.navn, x, y0 - px * 2.15, { ...o, px: px * 1.25, vekt: 750 }); skriv(c, l.naar, x, y0 - px * .8, { ...o, px, vekt: 550 });
      skriv(c, l.hjem + (B < 560 ? ' hjem' : ' ødelagte hjem'), x, y1 + px * 1.05, { ...o, px: px * 1.12, vekt: 750 }); skriv(c, l.dode, x, y1 + px * 2.5, { ...o, px: px * 1.12, vekt: 750 });
    });
  }
  flatt(c, type, x, z, s, u) { const [X, Y] = this.kam.px([x, 0, z]), m = Math.abs(this.kam.px([x + 1, 0, z])[0] - X) * .33 * s, h = m * 1.1 * (type === 'leire' ? 1 : 1 - .75 * u); c.fillStyle = type === 'leire' ? '#c9a98a' : '#a3a8aa'; c.fillRect(X - m, Y - h, m * 2, h); c.fillStyle = type === 'leire' ? '#8d4a35' : '#d3cdbf'; c.fillRect(X - m * 1.12, Y - h - m * .28, m * 2.24, m * .28); }
}

/* ── Bakover i tida: hva folk bygde, og når det ristet ────────────────────── */
export const SISTE = 1770; // forrige gang et stort skjelv ødela Port-au-Prince
// Årstallet på glideren er svaret. Byen ble ødelagt i 1751 også, så det året får sin egen beskjed, og rett etter 1770 er det bare litt igjen.
export function aarSvar({ state, kart, endret }) {
  if (state.still !== undefined) kart.settVerdi(state.still); kart.vedVerdi = v => { if (v !== state.still) { state.still = v; endret(); } };
  const ok = () => state.still >= SISTE - 2 && state.still <= SISTE + 3, feil = a => a > SISTE + 12 ? 'Du har ikke kommet til et stort skjelv i Port-au-Prince ennå. Dra lenger bakover.' : a > SISTE ? 'Nesten. Skjelvet kom litt før dette. Dra litt lenger bakover.' : a > 1753 ? 'Det kom et skjelv etter dette. Dra litt framover igjen.' : 'Byen ble ødelagt i 1751 også, men det kom et nytt skjelv etter det. Dra litt framover igjen.';
  return { node: null, vent: 'Dra i glideren.', klar: () => state.still !== undefined, riktig: ok, tekst: () => ok() ? 'Riktig.' : feil(state.still), visFasit() { if (!ok()) { state.still = SISTE; kart.settVerdi(SISTE); } }, tegn() {} };
}
const BYER = [
  { navn: 'Port-au-Prince', skjelv: [1751, SISTE], hendt: [[1771, 1790, 'etter skjelvet bygger mange i tre', 'mange bygger i tre'], [1925, 1940, '1925: trehus forbudt på grunn av brannfaren', '1925: trehus forbudt']] },
  { navn: 'Midt-Chile', skjelv: [1822, 1906, 1928, 1939, 1960, 1985], hendt: [[1929, 1936, '1929: de første byggereglene', '1929: første byggeregler'], [1949, 1958, '1949: strengere byggeregler', '1949: strengere regler'], [1972, 1982, '1972: strengere byggeregler', '1972: strengere regler'], [1993, 2003, '1993: strengere byggeregler', '1993: strengere regler']] },
];
const TOMTER = 24, RUIN = 2.1, GAMLE = [[11, 14], [7, 14, 17, 21]]; // GAMLE: trehus og leirhus som står helt til 2010
// Alt som har stått på hver tomt: [{ type, fra, til, falt }]
const tomter = BYER.map((by, b) => Array.from({ length: TOMTER }, (_, n) => {
  const r = k => fro(n * 1.7 + b * 31, k), rang = (n * 7 + 3) % TOMTER, ut = []; let t = rang < 8 ? 1749 : rang < 12 ? 1775 + r(1) * 70 : rang < 16 ? 1850 + r(1) * 70 : rang < 20 ? 1932 + r(1) * 30 : 1965 + r(1) * 38;
  for (let j = 0; t < 2011; j++) {
    const blokk = b && n < 4 && t > 1965, type = b ? blokk ? 'blokk' : t < 1938 ? 'leire' : 'ramme' : t < 1770 ? 'stein' : t < 1925 ? 'tre' : 'betong'; const gammel = GAMLE[b].includes(n); let til = 3000, falt = false;
    if (type === 'tre' && !gammel) til = 1928 + r(j + 2) * 52;  if (type === 'leire' && !gammel && r(30) < .8) til = 1946 + r(j + 3) * 55; if (b && n < 4 && !blokk) til = Math.min(til, 1967 + n * 8.5);
    const fare = b ? { leire: .55, ramme: .04, blokk: 0 }[type] : type === 'stein' ? 1 : 0; for (const q of by.skjelv) if (q > t && q < til && !(b && gammel && q > 1920) && r(q) < fare * (q === 1751 ? .75 : 1)) { til = q; falt = true; break; }
    ut.push({ type, fra: t, til, falt, n: n + j * 29 + b * 200 }); t = til + (falt ? RUIN + .3 + r(j + 9) * 3.5 : 0);
  } return ut;
}));
export class Tidsfigur extends Modellfigur {
  constructor(spec) {
    super({ kilde: 'Byene er tegnet. Kilder', alt: 'To modellbyer, Port-au-Prince og en by i Midt-Chile. Husene og jordskjelvene endrer seg når du drar i årstallet.', maks: 2600, v: { svar: 0 }, glider: { navn: 'År', min: 1750, maks: 2010, steg: 1, start: 2010, les: v => String(v), ved: (f, v) => f.tilAar?.(v) }, ...spec }); this.aar = 2010; this.maal_ = 2010; this.rist = [];
  }
  deloppgave(del, state) { this.state = state; state.sett ??= []; this.rist = []; this.sist = 0; this.lever = false; this.aar = this.maal_ = state.still ?? 2010; this.v.svar = 0; this.apnes = Boolean(state.revealed); this.glider.sett(this.aar); super.deloppgave(del, state); }
  vedFasit(vis) { if (vis) BYER.forEach((by, b) => by.skjelv.forEach((q, i) => { if (b || q >= SISTE) this.funnet(b, i); })); this.til({ svar: vis ? 1 : 0 }, this.apnes ? 0 : vis ? 1400 : 200); this.apnes = false; }
  funnet(b, i) { const k = b + '-' + i; if (!this.state.sett.includes(k)) this.state.sett.push(k); }
  tilAar(v) { this.maal_ = v; if (!this.state) return; if (rolig.matches) { this.passer(this.aar, v); this.rist = []; this.aar = v; } else { this.lever = true; } this.be(); }
  // Går året forbi et skjelv, rister byen, og årstallet blir stående under den.
  passer(a, b) { const na = performance.now(); BYER.forEach((by, s) => by.skjelv.forEach((q, i) => { const g = q + (b < a ? .6 : -.5); if (a !== b && Math.min(a, b) < g && Math.max(a, b) >= g) { this.funnet(s, i); this.rist = this.rist.filter(r => r.s !== s); this.rist.push({ s, i, q, t0: na }); } })); }
  tegn(c, B, H, na) {
    if (this.lever) { const dt = this.sist ? Math.min(.05, (na - this.sist) / 1000) : .016, fra = this.aar, d = this.maal_ - fra; this.sist = na; let ny = fra + d * (1 - Math.exp(-dt / .11)); const maks = 300 * dt; ny = klem(ny, fra - maks, fra + maks); if (Math.abs(this.maal_ - ny) < .03) ny = this.maal_; this.passer(fra, ny); this.aar = ny; this.rist = this.rist.filter(r => na - r.t0 < 1900); if (ny === this.maal_ && !this.rist.length) { this.lever = false; this.sist = 0; } }
    const F = this.farger, bred = B / H > 1.5, px = klem(B * .0185, 12.5, 17), smal = B < 560, Y = this.aar, K = this.K, kol = bred ? 6 : 4, rad = TOMTER / kol, P = 1.16, b = kol * P + .5, d = rad * P + .5, gap = bred ? 1.5 : .7, alt = 2 * b + gap, X = [-alt / 2 + b / 2, alt / 2 - b / 2], lb = px * 2.75, toRader = 7.1 * (lb + px * .3) > B / 2, topp = px * (bred ? 2.3 : 3.0), bunn = px * (smal ? 7.3 : bred ? 5 : 6.4), m = B * .016, pitch = smal || bred ? .60 : .74; c.fillStyle = F.bak; c.fillRect(0, 0, B, H); K.tom(); this.np = 0; K.sett(0, -.62, 0, 90, .1, 90, [7, 0, 1]); const hus = [];
    for (const s of [0, 1]) {
      const r = this.rist.find(r => r.s === s), u = r ? (na - r.t0) / 1000 : 9, dx = u < 1.9 ? .085 * Math.exp(-u / .55) * Math.sin(u * 41) * jamn(0, .08, u) : 0; K.fra(0, 0, 1, 1, dx).sett(X[s], -.27, 0, b / 2, .25, d / 2, [8, ...(s ? [.42, .45, .33] : [.52, .46, .37])]);
      for (let n = 0; n < TOMTER; n++) {
        const k = n % kol, j = n / kol | 0, x = X[s] + (k - kol / 2 + .5) * P + (fro(n, s + 1) - .5) * .18, z = (j - rad / 2 + .5) * P + (fro(n, s + 8) - .5) * .18, v = (fro(n, 3 + s) - .5) * .24, h = tomter[s][n].find(h => Y >= h.fra && Y < h.til + (h.falt ? RUIN : 0)); if (!h) continue;
        const ned = h.falt ? jamn(h.til - .5, h.til, Y) : 0, g = jamn(h.fra, h.fra + 1.6, Y) * (h.falt ? 1 - jamn(h.til + 1.2, h.til + RUIN, Y) : h.til < 2900 ? 1 - jamn(h.til - .9, h.til, Y) : 1); K.fra(x, z, 1.28, g, dx); if (h.type === 'leire') HUS.leire(K, x, z, v, h.n, 0, { fall: ned }); else HUS[h.type](K, x, z, v, h.n, ned); hus.push([h.type, x, z, ned]);
        if (ned > .5 && u < 1.6) this.stov(x + dx, .2 + .25 * u, z + .25, .3 + .55 * u, .66 * jamn(0, .12, u) * (1 - jamn(.5, 1.6, u)), n, u);
      }
      for (let n = 0; n < 11; n++) { const e = fro(n, 60 + s), x = X[s] + (Math.floor(e * (kol + 1)) - kol / 2) * P * .98, z = (Math.floor(fro(n, 70 + s) * (rad + 1)) - rad / 2) * P * .97; K.fra(x, z, 1.15, 1, dx); (s ? lauvtre : palme)(K, x, z, n + s * 40); }
    }
    K.fra(0, 0); const hj = []; for (const x of [-alt / 2, alt / 2]) for (const [y, z] of [[-.5, d / 2], [.5, d / 2], [-.5, -d / 2], [1.75, -d / 2]]) hj.push([x, y, z]);
    if (!this.rom(c, B, H, { rute: { x: m, y: topp, b: B - 2 * m, h: H - topp - bunn }, hj, yaw: 0, pitch, mot: [0, 0, 0], halvbredde: Math.max(alt, d) / 2 + 1.5 })) for (const h of hus) this.flatt(c, ...h);
    const o = { just: 'center', f: F.ramme, halo: null }; c.save(); c.font = `800 ${px * 2.1}px Inter, system-ui, sans-serif`; const br = c.measureText('2000').width; c.restore(); skriv(c, String(Math.round(Y)), B / 2 - br / 2, px * 1.75, { px: px * 2.1, vekt: 800, f: F.ramme, halo: null });
    BYER.forEach((by, s) => {
      const [x] = this.kam.px([X[s], -.5, d / 2]), y1 = this.kam.px([X[s], -.52, d / 2])[1], sett = this.state?.sett ?? []; skriv(c, by.navn, x, y1 + px * 1.15, { ...o, px: px * 1.2, vekt: 750 });
      // Årene da det ristet, på faste plasser. Når svaret er funnet, kommer 2010 også, og streken viser hvor lenge det var stille i Port-au-Prince.
      const lh = px * 1.5, V = this.v.svar, pa = (a, r = 0) => [x + a * (lb + px * .3), y1 + px * 2.8 + r * (lh + px * .28)], sted = toRader ? s ? [[-1.5], [-.5], [.5], [1.5], [-1, 1], [0, 1], [1, 1]] : [[-1.5, 1], [-1.5], [1.5]] : s ? [-3, -2, -1, 0, 1, 2, 3].map(a => [a]) : [[-3], [-2], [3]];
      if (!s && V > 0) { const [a, yy] = pa(...sted[1]), [z] = pa(...sted[2]), l = a + lb / 2, e = bl(l, z - lb / 2, jamn(0, .7, V)); c.strokeStyle = F.strek; c.lineWidth = 2; c.beginPath(); c.moveTo(l, yy); c.lineTo(e, yy); c.stroke(); c.save(); c.globalAlpha = jamn(.45, .85, V); c.font = `750 ${px}px Inter, system-ui, sans-serif`; const t = toRader || !bred ? '240 år' : '240 år uten store skjelv', w = c.measureText(t).width / 2 + px * .5; c.fillStyle = F === MORK ? '#4f6274' : '#dfe6ea'; c.beginPath(); c.roundRect((l + z - lb / 2) / 2 - w, yy - px * .75, 2 * w, px * 1.5, px * .75); c.fill(); skriv(c, t, (l + z - lb / 2) / 2, yy + px * .05, { ...o, px, vekt: 750 }); c.restore(); }
      [...by.skjelv, 2010].forEach((q, i) => { const sist = q === 2010; if (sist ? !V : !sett.includes(s + '-' + i)) return; const r = this.rist.find(r => r.s === s && r.i === i), pop = sist ? jamn(.65, .9, V) : r ? 1 + .35 * Math.exp(-(na - r.t0) / 260) : 1; c.save(); c.translate(...pa(...sted[i])); c.scale(pop, pop); c.fillStyle = '#d23f2b'; c.beginPath(); c.roundRect(-lb / 2, -lh / 2, lb, lh, lh / 2); c.fill(); skriv(c, String(q), 0, px * .06, { just: 'center', px: px * .98, vekt: 750, halo: null }); c.restore(); });
      const e = by.hendt.find(([a, b]) => Y >= a && Y <= b); if (e) { const a = jamn(e[0], e[0] + 1, Y) * (1 - jamn(e[1] - 1, e[1], Y)), yy = y1 + px * (toRader ? 6.0 : 4.4); c.save(); c.globalAlpha = a; this.linjer(c, e[smal ? 3 : 2], px, B / 2 - px).forEach((t, i) => skriv(c, t, x, yy + i * px * 1.2, { ...o, px, vekt: 600 })); c.restore(); }
    });
  }
  linjer(c, t, px, maks) { c.font = `600 ${px}px Inter, system-ui, sans-serif`; const ut = ['']; for (const o of t.split(' ')) { const ny = (ut.at(-1) + ' ' + o).trim(); if (c.measureText(ny).width > maks && ut.at(-1)) ut.push(o); else ut[ut.length - 1] = ny; } return ut; }
  flatt(c, type, x, z, u) { const [X, Y] = this.kam.px([x, 0, z]), m = Math.abs(this.kam.px([x + 1, 0, z])[0] - X) * .4, [f, t, h] = { betong: ['#a3a8aa', '#d3cdbf', 1.1], leire: ['#cdb391', '#8d4a35', 1], stein: ['#b3aca0', '#65503f', 1], tre: ['#b8d1c2', '#8e9394', 1.7], ramme: ['#9d4a33', '#a3aaad', 1.5], blokk: ['#dbd6c9', '#b8b2a4', 4.4] }[type], hh = m * h * (1 - .7 * u); c.fillStyle = f; c.fillRect(X - m, Y - hh, m * 2, hh); c.fillStyle = t; c.fillRect(X - m * 1.12, Y - hh - m * .28, m * 2.24, m * .28); }
}
