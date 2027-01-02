// To sjokoladeplater som bøyes på midten: en fra kjøleskapet, som knekker, og en fra lomma, som siger. Tegnet som små flater i rommet, med lys fra venstre.
import { klem, skriv } from './figur.js?v=1';
import { css, RAD } from './plata-data.js?v=1';

// Mål i millimeter, omtrent: lengde, bredde, tykkelse, hvor høyt rutene står, antall ruter, avstand fra midten til støttene og høyden på dem.
const L = 300, BR = 108, T = 12, KUL = 11, NX = 6, NZ = 3, A = 116, HOY = 46, G = 980;
const PSI = 20 * RAD, ALFA = 27 * RAD, CP = Math.cos(PSI), SP = Math.sin(PSI), CA = Math.cos(ALFA), SA = Math.sin(ALFA);
const enhet = v => { const l = Math.hypot(...v) || 1; return v.map(x => x / l); }, LYS = enhet([-.5, .76, -.42]), SYN = [0, SA, -CA], HALV = enhet(LYS.map((x, i) => x + SYN[i]));
const hash = n => (Math.sin(n * 127.1 + 311.7) * 43758.5453 % 1 + 1) % 1, BRUN = [104, 60, 36], TRE = [158, 146, 132];
const TAALER = 26, MAKS = HOY - 6; // hvor langt ned den kalde tåler å bli trykket, og hvor langt den varme kan sige

export class Sjokolade {
  constructor() { this.plater = [{ kald: true, navn: 'Fra kjøleskapet', f: '#a9d8f5' }, { kald: false, navn: 'Fra lomma', f: '#ffc596' }]; this.plater.forEach(p => this.ny(p)); }
  ny(p) { Object.assign(p, { mal: 0, boy: 0, auto: false, brutt: 0, fi: [0, 0], vf: [0, 0], smuler: [], tatt: false }); }
  ferdig(p) { return p.kald ? p.brutt > .7 : p.boy > MAKS - 2; }
  // Trykk midten n millimeter ned.
  trykk(p, n) { if (p.brutt) return; if (!p.kald) { p.mal = Math.max(p.mal, klem(n, 0, MAKS)); return; } p.mal = klem(n, 0, TAALER) * .13; if (n >= TAALER) this.knekk(p); }
  knekk(p) { p.brutt = 1e-4; p.smuler = Array.from({ length: 22 }, (_, i) => { const a = hash(i) * 2 - 1, b = hash(i + 50), c = hash(i + 90) * 2 - 1; return { x: a * 7, y: HOY + 6 + b * 14, z: c * BR * .48, vx: a * 150 + Math.sign(a) * 20, vy: 60 + b * 210, vz: c * 50, r: 1.6 + hash(i + 7) * 3.1, a: b * 6, va: a * 14 }; }); }
  slipp(p) { if (p.kald && !p.brutt) p.mal = 0; }
  // Flytter alt dt sekunder fram. Gir true så lenge noe er i bevegelse.
  steg(dt) {
    let liv = false;
    for (const p of this.plater) {
      if (p.auto) { p.kraft = (p.kraft ?? 0) + dt * (p.kald ? 52 : 34); this.trykk(p, p.kraft); if (p.brutt || p.kraft >= MAKS) { p.auto = false; p.kraft = 0; } else liv = true; }
      const d = p.mal - p.boy; if (Math.abs(d) > .05) { p.boy += d * (1 - Math.exp(-dt / (p.kald ? .03 : .13))); liv = true; } else p.boy = p.mal;
      if (!p.brutt) continue; p.brutt += dt; if (p.brutt > 2.4) continue; liv = true; const maks = Math.asin(HOY / (A + 3));
      for (let n = 0; n < 4; n++) { const t = dt / 4; for (const i of [0, 1]) { p.vf[i] += 9.6 * (1 + i * .12) * t; p.fi[i] += p.vf[i] * t; if (p.fi[i] > maks) { p.fi[i] = maks; p.vf[i] *= p.vf[i] > .5 ? -.24 : 0; } }
        for (const s of p.smuler) { if (s.ro) continue; s.vy -= G * t; s.x += s.vx * t; s.y += s.vy * t; s.z += s.vz * t; s.a += s.va * t; if (s.y < s.r) { s.y = s.r; if (s.vy > -60) s.ro = true; s.vy *= -.28; s.vx *= .55; s.vz *= .55; s.va *= .4; } } }
    }
    return liv;
  }
  // Uten bevegelse: rett til slutten.
  hopp(p) { this.trykk(p, MAKS); p.boy = p.mal; if (p.brutt) for (let i = 0; i < 150; i++) this.steg(1 / 60); }

  // ── Mål på skjermen ───────────────────────────────────────────────────────
  // Ved siden av hverandre når det er bredt nok, ellers over hverandre. Navnet står 169 mm over bordet, og beina går 50 mm nedenfor midten.
  plass(B, H) { const ved = Math.min(B / 2 / 346, H / 262), over = Math.min(B / 346, (H / 2 - 24) / 219), stabel = over > ved, k = Math.min(1.5, stabel ? over : ved), y = H * .25 + 4.5 + 59.5 * k; return { k, sted: stabel ? [[B / 2, y], [B / 2, y + H / 2]] : [[B * .253, H * .5 + 60 * k], [B * .747, H * .5 + 60 * k]] }; }
  grep(i, B, H) { const { k, sted } = this.plass(B, H), [x, y] = sted[i], p = this.plater[i], h = p.brutt ? HOY : HOY + T + KUL - p.boy; return [x, y - (h * CA + 46) * k]; }

  // ── Tegningen ─────────────────────────────────────────────────────────────
  tegn(c, B, H) { const { k, sted } = this.plass(B, H); this.plater.forEach((p, i) => this.tegnEn(c, p, ...sted[i], k)); }
  // Punktet s mm fra midten og h mm over undersiden, i plata sitt eget plan.
  form(p) {
    if (p.brutt) return (s, h, v = s < 0 ? -1 : 1) => { const a = p.fi[v < 0 ? 0 : 1], ca = Math.cos(a), sa = Math.sin(a), q = s - v * A; return [v * (A + 1.5) + q * ca - v * h * sa, HOY + v * q * sa + h * ca]; };
    const TH = p.boy / (A * .655), n = 40, ds = L / 2 / n, X = [0], Y = [0], V = [0]; for (let i = 1; i <= n; i++) { const r = Math.min(1, (i - .5) * ds / A), a = TH * (1 - (1 - r) ** (p.kald ? 2 : 2.5)); X.push(X[i - 1] + Math.cos(a) * ds); Y.push(Y[i - 1] + Math.sin(a) * ds); const q = Math.min(1, i * ds / A); V.push(TH * (1 - (1 - q) ** (p.kald ? 2 : 2.5))); }
    let j = X.findIndex(x => x >= A); if (j < 1) j = n; const ya = Y[j];
    return (s, h) => { const v = s < 0 ? -1 : 1, q = Math.min(n - 1e-6, Math.abs(s) / ds), i = q | 0, u = q - i, a = V[i] + (V[i + 1] - V[i]) * u; return [v * (X[i] + (X[i + 1] - X[i]) * u) - v * Math.sin(a) * h, HOY + Y[i] + (Y[i + 1] - Y[i]) * u - ya + Math.cos(a) * h]; };
  }
  tegnEn(c, p, cx, cy, k) {
    // Fra rommet til skjermen: først en liten dreining, så skrått ovenfra med litt perspektiv.
    const rom = ([x, y], z) => [x * CP + z * SP, y, -x * SP + z * CP], ned = ([x, y, z]) => { const d = z * CA - y * SA, f = k / (1 + d * .0007); return [cx + x * f, cy - (y * CA + z * SA) * f, d]; };
    const flater = [], legg = (P, f, { glans = .3, skarp = 22, min = .3, snu = 1 } = {}) => {
      const [a, b, , d] = P, u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [d[0] - a[0], d[1] - a[1], d[2] - a[2]], n = enhet([u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]].map(q => q * snu));
      const S = P.map(ned), flate = (S[1][0] - S[0][0]) * (S[3][1] - S[0][1]) - (S[1][1] - S[0][1]) * (S[3][0] - S[0][0]); if (flate * snu < 0) return; const l = Math.max(0, n[0] * LYS[0] + n[1] * LYS[1] + n[2] * LYS[2]), g = Math.max(0, n[0] * HALV[0] + n[1] * HALV[1] + n[2] * HALV[2]) ** skarp * glans;
      flater.push([S.reduce((q, s) => q + s[2], 0) / 4, S, f.map((q, i) => Math.min(255, q * (min + .98 * l) + [255, 226, 196][i] * g))]);
    };
    const mal = () => { flater.sort((a, b) => b[0] - a[0]); for (const [, S, f] of flater) { c.beginPath(); S.forEach((s, i) => i ? c.lineTo(s[0], s[1]) : c.moveTo(s[0], s[1])); c.closePath(); c.fillStyle = c.strokeStyle = css(f.map(Math.round)); c.fill(); c.lineWidth = .7; c.stroke(); } flater.length = 0; };
    const boks = (x0, x1, y0, y1, z0, z1, f, v) => { const P = (x, y, z) => rom([x, y], z); legg([P(x0, y1, z0), P(x1, y1, z0), P(x1, y1, z1), P(x0, y1, z1)], f, { ...v, snu: -1 }); legg([P(x0, y0, z0), P(x1, y0, z0), P(x1, y1, z0), P(x0, y1, z0)], f, { ...v, snu: -1 }); legg([P(x0, y0, z1), P(x0, y0, z0), P(x0, y1, z0), P(x0, y1, z1)], f, { ...v, snu: -1 }); legg([P(x1, y0, z0), P(x1, y0, z1), P(x1, y1, z1), P(x1, y1, z0)], f, { ...v, snu: -1 }); };

    // Lyset på bordet og skyggen under plata.
    const flekk = (x, y, rx, ry, f, a) => { c.save(); c.translate(x, y); c.scale(rx, ry); const g = c.createRadialGradient(0, 0, 0, 0, 0, 1); g.addColorStop(0, css(f, a)); g.addColorStop(.55, css(f, a * .5)); g.addColorStop(1, css(f, 0)); c.fillStyle = g; c.fillRect(-1, -1, 2, 2); c.restore(); };
    flekk(cx, cy, 225 * k, 92 * k, p.kald ? [96, 128, 156] : [158, 108, 72], .5); flekk(cx + 10 * k, cy + 3 * k, 168 * k, 46 * k, [6, 8, 12], .78);
    for (const v of [1, -1]) { boks(v * A - 8, v * A + 8, 0, HOY, -BR / 2 - 9, BR / 2 + 9, TRE, { glans: .05, min: .24 }); mal(); }

    const form = this.form(p), glatt_ = p.kald ? { glans: .34, skarp: 30 } : { glans: .3, skarp: 9 }, l = L / NX, w = BR / NZ, inn = p.kald ? 6.5 : 8.5, kul = p.kald ? KUL : KUL - 2, tagg = (v, j, h) => p.brutt ? v * (1.2 + hash(j * 7 + h * 3) * 4.6) : 0;
    for (let i = 0; i < NX; i++) {
      const s0 = -L / 2 + i * l, s1 = s0 + l, v = i < NX / 2 ? -1 : 1, P = (s, h, z) => rom(form(s, h, v), z), kant0 = i === NX / 2, kant1 = i === NX / 2 - 1;
      for (let j = 0; j < NZ; j++) {
        const z0 = -BR / 2 + j * w, z1 = z0 + w, e0 = kant0 ? s0 + tagg(1, j, 1) : s0, e1 = kant1 ? s1 + tagg(-1, j, 1) : s1, f0 = kant0 ? s0 + tagg(1, j + 1, 1) : s0, f1 = kant1 ? s1 + tagg(-1, j + 1, 1) : s1, O = T + kul, d = .8;
        legg([P(e0, T, z0), P(e1, T, z0), P(f1, T, z1), P(f0, T, z1)], BRUN.map(q => q * .62), { glans: .04, snu: -1 });
        for (const [x0, x1] of [[s0 + inn, (s0 + s1) / 2], [(s0 + s1) / 2, s1 - inn]]) { legg([P(x0, O, z0 + inn), P(x1, O, z0 + inn), P(x1, O, z1 - inn), P(x0, O, z1 - inn)], BRUN, { ...glatt_, snu: -1 }); }
        legg([P(s0 + d, T, z0 + d), P(s1 - d, T, z0 + d), P(s1 - inn, O, z0 + inn), P(s0 + inn, O, z0 + inn)], BRUN, { ...glatt_, snu: -1 });
        legg([P(s0 + d, T, z1 - d), P(s0 + d, T, z0 + d), P(s0 + inn, O, z0 + inn), P(s0 + inn, O, z1 - inn)], BRUN, { ...glatt_, snu: -1 });
        legg([P(s1 - d, T, z0 + d), P(s1 - d, T, z1 - d), P(s1 - inn, O, z1 - inn), P(s1 - inn, O, z0 + inn)], BRUN, { ...glatt_, snu: -1 });
        if (i === 0) legg([P(s0, 0, z1), P(s0, 0, z0), P(s0, T, z0), P(s0, T, z1)], BRUN, { glans: .1, snu: -1 }); if (i === NX - 1) legg([P(s1, 0, z0), P(s1, 0, z1), P(s1, T, z1), P(s1, T, z0)], BRUN, { glans: .1, snu: -1 });
        // Bruddet: lyst og ru.
        if (p.brutt && (kant0 || kant1)) for (let n = 0; n < 4; n++) for (let m = 0; m < 2; m++) { const za = z0 + n * w / 4, zb = za + w / 4, ha = m * T / 2, hb = ha + T / 2, s = (z, h) => (kant0 ? s0 : s1) + tagg(kant0 ? 1 : -1, j, 1) + (hash(z * 3.1 + h * 5.7) - .5) * 3, f = [150, 100, 66].map(q => q * (.78 + hash(j * 31 + n * 7 + m) * .4)); legg(kant1 ? [P(s(za, ha), ha, za), P(s(zb, ha), ha, zb), P(s(zb, hb), hb, zb), P(s(za, hb), hb, za)] : [P(s(zb, ha), ha, zb), P(s(za, ha), ha, za), P(s(za, hb), hb, za), P(s(zb, hb), hb, zb)], f, { glans: 0, min: .6, snu: -1 }); }
      }
      for (const [x0, x1] of [[s0, (s0 + s1) / 2], [(s0 + s1) / 2, s1]]) legg([P(kant0 && x0 === s0 ? x0 + tagg(1, 0, 1) : x0, 0, -BR / 2), P(kant1 && x1 === s1 ? x1 + tagg(-1, 0, 1) : x1, 0, -BR / 2), P(kant1 && x1 === s1 ? x1 + tagg(-1, 0, 1) : x1, T, -BR / 2), P(kant0 && x0 === s0 ? x0 + tagg(1, 0, 1) : x0, T, -BR / 2)], BRUN.map(q => q * .9), { glans: .08, min: .34, snu: -1 });
    }
    mal();
    for (const s of p.smuler) { const [x, y] = ned(rom([s.x, s.y], s.z)), r = s.r * k; c.save(); c.translate(x, y); c.rotate(s.a); c.fillStyle = '#54301d'; c.beginPath(); c.moveTo(-r, -r * .6); c.lineTo(r * .7, -r); c.lineTo(r, r * .5); c.lineTo(-r * .4, r); c.closePath(); c.fill(); c.fillStyle = '#94613e'; c.beginPath(); c.moveTo(-r, -r * .6); c.lineTo(r * .7, -r); c.lineTo(r * .2, r * .1); c.closePath(); c.fill(); c.restore(); }
    skriv(c, p.navn, cx, cy - (HOY * CA + 128) * k, { px: klem(15 * k, 14, 18), just: 'center', vekt: 750, f: p.f });
  }
}
