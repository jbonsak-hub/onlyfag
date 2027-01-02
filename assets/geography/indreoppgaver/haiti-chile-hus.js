// To tomme testhus på samme ristebord. Bevegelsen er regnet ut på forhånd (scripts/indreoppgaver/haiti-chile.py) og spilles av her, så den er lik hver gang og kan gå sakte eller baklengs.
import { Lerretsfigur, bl, el, klem, myk, rolig, skriv, sv } from './figur.js?v=1';
import { nyTegner, TALL, se, linse, gang } from './haiti-chile-gl.js?v=1';

let hentet;
export const hentHus = () => hentet ??= (async () => {
  const s = await fetch(new URL('./data/haiti-chile-hus.bin?v=1', import.meta.url)); if (!s.ok) throw Error('Husene kunne ikke hentes');
  const b = new Uint8Array(await new Response(s.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()), n = new DataView(b.buffer).getUint32(0, true), d = JSON.parse(new TextDecoder().decode(b.subarray(4, 4 + n))); let o = 4 + n;
  for (const h of d.hus) {
    const K = h.kropper.length, F = h.n, N = 3 * K * F, lav = b.subarray(o, o + N), hoy = b.subarray(o + N, o + 2 * N), P = h.P = new Float32Array(N), del = [1000, 1000, 800]; o += 2 * N; h.fps = d.fps;
    for (let a = 0; a < 3; a++) for (let k = 0; k < K; k++) { let q = h.start[k * 3 + a], v = 0, j = (a * K + k) * F; for (let f = 0; f < F; f++, j++) { const z = lav[j] | hoy[j] << 8; v += z >> 1 ^ -(z & 1); q += v; P[j] = q / del[a]; } }
    h.kropper = h.kropper.map(([slag, et, nr, bit, hx, hy, tykk]) => ({ slag: d.slag[slag], et, nr, bit, hx, hy, tykk }));
    // Regnet ut med det svake huset til høyre. Her speilvendes alt, så det står til venstre.
    for (let j = 0; j < K * F; j++) { P[j] = -P[j]; P[2 * K * F + j] = -P[2 * K * F + j]; }
    for (const f of h.fuger) { f[2] = -f[2]; f[4] = -f[4]; } for (const q of h.stot) q[1] = -q[1];
  }
  d.hus.reverse(); return d;
})().catch(e => { hentet = null; throw e; });
// Plass og dreining for en kropp, regnet fra bordet. Mykt mellom de lagrede bildene.
export function stilling(h, k, t, ut) {
  const F = h.n, f = klem(t * h.fps, 0, F - 1.001), i = f | 0, u = f - i, K = h.kropper.length, P = h.P;
  for (let a = 0; a < 3; a++) { const o = (a * K + k) * F, p0 = P[o + (i ? i - 1 : 0)], p1 = P[o + i], p2 = P[o + i + 1], p3 = P[o + (i + 2 < F ? i + 2 : F - 1)]; ut[a] = p1 + .5 * u * (p2 - p0 + u * (2 * p0 - 5 * p1 + 4 * p2 - p3 + u * (3 * (p1 - p2) + p3 - p0))); }
  return ut;
}
export const fro = (a, b = 0) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };
export const gq = (a, b) => [a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1], a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0], a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3], a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2]];
export const rx = v => [Math.sin(v / 2), 0, 0, Math.cos(v / 2)], ry = v => [0, Math.sin(v / 2), 0, Math.cos(v / 2)], jamn = (a, b, x) => { const u = klem((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
const DYP = 3.4, NR = [3, 0], DEKKE = [5, 0]; // dybden på husene, og søylen og dekkebiten forstørrelsene følger
export const SLUTT = 11.4, KNEKK = 4.13; // når bordet står stille, og når søylene i første etasje knekker
// Vanlig fart først, sakte film mens hus 1 gir etter, og litt raskere til slutt.
const SAKTE = .27, fart = t => (1 - (1 - SAKTE) * jamn(3.4, 3.75, t) * (1 - jamn(5.3, 6, t))) * (1 + .35 * jamn(6, 7, t));

/* Alt som skal tegnes, som en liste med kasser. Hver ting vet hvilken kropp den hører til. */
export class Husscene {
  constructor(data) {
    this.d = data; this.ting = []; this.klare = []; this.p = [0, 0, 0]; this.q = [0, 0, 0]; this.puffer = [];
    data.hus.forEach((h, nr) => this.bygg(h, nr)); this.n = this.ting.length + this.klare.length + 2; this.tall = new Float32Array((this.n + 40) * TALL); this.puff = new Float32Array(this.puffer.length * 8);
  }
  bygg(h, nr) {
    const K = h.kropper, m = h.mal, svak = nr === 0, zs = DYP / 2 - m.sdyp / 2, zv = DYP / 2 - .105; h.p0 = K.map((_, k) => [...stilling(h, k, 0, [0, 0, 0])]);
    const ny = (o, klar) => (klar ? this.klare : this.ting).push({ h, nr, ...o });
    K.forEach((b, k) => {
      if (!k) return; const r = h.p0[k], s = b.slag, los = h.los[k];
      if (s === 'plate') return ny({ k, z: 0, hz: DYP / 2 + .14, m: [1, 0, 1], r }, true);
      if (s === 'side') {
        // Veggen på siden er seks steiner i bredden. Når den løsner, faller de litt ulikt.
        const n = 6, L = DYP / 2 - m.sdyp; let t0 = 99; for (let f = 0; f < h.n; f += 2) { const q = stilling(h, k, f / h.fps, this.q); if (Math.abs(q[0] - r[0]) > .1 || Math.abs(q[1] - r[1]) > .12) { t0 = f / h.fps - .1; break; } }
        for (let i = 0; i < n; i++) { const a = fro(k, i), c = fro(k + .5, i); ny({ slag: 'side', k, z: -L + (i + .5) * 2 * L / n, hz: L / n * .995, m: [svak ? 2 : 3, fro(k, i + 9), 1], r, t0, lag: a * .11, dz: (c - .5) * .7, dreid: (fro(k, i + 3) - .5) * 1.6, sving: (a - .5) * .5 }); }
        return;
      }
      const stoff = s === 'soyle' || s === 'overligger' || s === 'drager' ? 0 : svak ? 2 : 3, soyle = s === 'soyle', hz = soyle ? m.sdyp / 2 : s === 'drager' ? m.sdyp / 2 : .075;
      // Blokkene som faller ut av veggen, lander foran eller bak huset.
      let tl = los; if (h.faller[k]) for (let f = Math.ceil(los * h.fps); f < h.n; f++) { const q = stilling(h, k, f / h.fps, this.q); if (q[1] < b.hx * .9 + .03 || q[1] < b.hy * 1.3) { tl = f / h.fps; break; } }
      for (const side of [1, -1]) { const a = fro(k, side + 2), z = side * (soyle || s === 'drager' ? zs : zv); ny({ k, z, hz, m: [stoff, soyle ? 0 : fro(k, side), 1], r, los, tl, faller: h.faller[k], ut: side * (.55 + 1.15 * a), vipp: (a > .5 ? 1 : -1) * (fro(k, 5) > .45 ? Math.PI : 0), snu: (fro(k, 8 + side) - .5) * 2.2 }, side > 0 && (soyle || s === 'drager')); }
      if (soyle && los >= 0) for (let i = 0; i < 7; i++) this.flis(h, nr, k, los, i, zs);
    });
    // Sprekkene følger fugene. De store blir bredere.
    for (const [i, j, x1, y1, x2, y2, t, borte, stor, slag] of h.fuger) {
      const vegg = /blokk|overligger|side/.test(slag); if (slag.includes('side') || (svak && vegg && stor < 3)) continue;
      const dx = x2 - x1, dy = y2 - y1, ned = vegg ? zv + .0765 : zs + m.sdyp / 2 + .0015; ny({ slag: 'sprekk', k: i, t, borte: Math.max(borte, t), lx: (x1 + x2) / 2, ly: (y1 + y2) / 2, L: Math.hypot(dx, dy) / 2 + .006, v: Math.atan2(dy, dx), b: klem(.0045 + stor * .0009, .005, .017), z: ned, m: [6, 0, 1], r: h.p0[i] });
    }
    this.jern(h, nr);
    // Støv: fra hvert hardt støt, og fra betong som knuser.
    for (const [t, x, y, s] of h.stot) { const n = s > 800 ? 3 : s > 400 ? 2 : 1; for (let i = 0; i < n; i++) { const a = fro(t * 7 + x, i), c = fro(x * 3 + y, i + 4); this.puffer.push({ nr, t, x, y: Math.max(.1, y), z: (a - .5) * (DYP + 1), r0: .2, r1: klem(.5 + Math.sqrt(s) * .016, .6, 2.1), a: klem(.16 + Math.sqrt(s) * .009, .2, .62), ux: (x > 0 ? 1 : -1) * (.3 + c * 1.1) * klem(Math.abs(x) / 2.2, .2, 1.2), uz: a - .5 > 0 ? .5 + a : -.5 - a, liv: 1.5 + c * 1.9, fro: a, opp: .12 + .3 * c }); } }
    K.forEach((b, k) => { const t = h.los[k]; if (t < 0 || b.slag !== 'soyle') return; const q = [...stilling(h, k, t, [0, 0, 0])]; for (const z of [zs, -zs]) this.puffer.push({ nr, t, x: q[0], y: q[1], z, r0: .07, r1: .5, a: .34, ux: (fro(k, z) - .5) * 1.1, uz: Math.sign(z) * .7, liv: 1.7, fro: fro(k, 3), opp: .1 }); });
  }
  // Små biter som spretter ut når en søyle knuser
  flis(h, nr, k, t0, i, zs) { const q = stilling(h, k, t0, [0, 0, 0]), a = fro(k, i + 20), b = fro(k, i + 40), c = fro(k, i + 60), s = .012 + .03 * c * c, vy = .1 + .8 * b, y0 = q[1] + (c - .5) * .2; this.ting.push({ h, nr, slag: 'flis', k, t0, x: q[0] + (a - .5) * .15, y: y0, z: zs + .08, vx: (a - .5) * 2.6, vy, vz: .35 + 1.7 * b * c + .4 * a, s: [s, s * (.6 + .5 * a), s * (.7 + .6 * b)], tl: (vy + Math.sqrt(vy * vy + 2 * 9.81 * Math.max(.01, y0 - s))) / 9.81, m: [0, 0, 1], r: [a * 9, b * 9], w: 6 + 9 * a, akse: [a - .5, c - .5, b - .5] }); }
  // Jernet: tynne stenger og få bøyler i hus 1, tette bøyler og tykke stenger gjennom hjørnene i hus 2
  jern(h, nr) {
    const K = h.kropper, m = h.mal, svak = nr === 0, zs = DYP / 2 - m.sdyp / 2, r = svak ? .0085 : .0125, bx = m.soyle / 2 - (svak ? .045 : .05), bz = m.sdyp / 2 - .04, finn = f => K.findIndex(f), ny = o => this.ting.push({ h, nr, slag: 'jern', m: [5, 0, 1], r: [0, 0], ...o }), v = nr ? 1 : -1; // v: hvilken ende av huset hjørnet er i
    for (let et = 0; et < 3; et++) for (const c of svak ? [0, 1, 2, 3] : [NR[nr]]) {
      if (!svak && et > 1) continue; const biter = [0, 1, 2, 3, 4].map(b => finn(k => k.slag === 'soyle' && k.et === et && k.nr === c && k.bit === b)), over = finn(k => k.slag === 'plate' && k.et === et && k.nr === [0, 1, 4, 5][c]), px = h.p0[biter[4]][0] - h.p0[over][0];
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
        biter.forEach((k, i) => {
          const til = h.los[k] >= 0 ? h.los[k] : undefined; ny({ k, lx: sx * bx, ly: 0, z: zs + sz * bz, hx: r, hy: K[k].hy + .004, hz: r, til });
          // Over og under en knust bit bøyer jernet seg.
          if (til !== undefined && (et < 2 || i < 4)) this.ting.push({ h, nr, slag: 'bro', m: [5, 0, 1], r: [0, 0], fra: til, ned: i ? biter[i - 1] : 0, opp: i < 4 ? biter[i + 1] : over, sx: sx * bx, nx: i ? 0 : h.p0[k][0], ox: i < 4 ? 0 : px, z: zs + sz * bz, tykk: r, L: K[k].hy * 2, skjev: (fro(k, sx + sz * 3) - .5) * 2, side: sz });
        });
        // Gjennom dekket: i hus 2 går stengene videre opp, i hus 1 stopper de inne i dekket.
        if (et < 2) ny({ k: over, lx: px + sx * bx, ly: svak ? -K[over].hy * .35 : 0, z: zs + sz * bz, hx: r, hy: svak ? K[over].hy * .65 : K[over].hy + .01, hz: r });
      }
      biter.forEach((k, i) => { const b = K[k], n = svak ? [0, 2, 1, 2, 1][i] : Math.round(b.hy * 2 / [.08, .12, .16, .12, .08][i]), til = h.los[k] >= 0 ? h.los[k] : undefined; for (let j = 0; j < n; j++) { const y = -b.hy + (j + .5) * 2 * b.hy / n; for (const sz of [-1, 1]) ny({ k, lx: 0, ly: y, z: zs + sz * (bz + r), hx: bx + r * 2, hy: r * .55, hz: r * .55, til }); for (const sx of [-1, 1]) ny({ k, lx: sx * (bx + r), ly: y, z: zs, hx: r * .55, hy: r * .55, hz: bz + r, til }); } });
    }
    const hp = m.plate / 2;
    for (const n of nr ? [2, 1, 0] : [3, 4, 5]) {
      const k = finn(b => b.slag === 'plate' && b.et === 0 && b.nr === n), b = K[k], q = h.p0[k], inn = v * q[0] - b.hx, kant = 2.6 - (svak ? m.soyle + .05 : .08), ut = Math.min(v * q[0] + b.hx, kant); if (ut <= inn) continue; const mx = v * (inn + ut) / 2 - q[0], L = (ut - inn) / 2, ende = ut === kant;
      if (svak) { ny({ k, lx: mx, ly: -hp + .05, z: zs + .03, hx: L, hy: r, hz: r }); continue; }
      // Dekket og bjelken under: fire stenger med bøyler, og krok i enden
      for (const y of [hp - .045, -hp - .20]) for (const z of [zs - bz, zs + bz]) { ny({ k, lx: mx, ly: y, z, hx: L, hy: r, hz: r }); if (ende) ny({ k, lx: v * ut - q[0], ly: y + (y > 0 ? -.11 : -.13), z, hx: r, hy: y > 0 ? .11 : .13, hz: r }); }
      for (let x = inn + .05; x < Math.min(ut, 2.6 - m.soyle); x += .125) for (const z of [zs - bz - r, zs + bz + r]) ny({ k, lx: v * x - q[0], ly: -.10, z, hx: r * .55, hy: .165, hz: r * .55 });
    }
  }
  /* Fyller lista for tida t. X er hvor langt husene står fra midten. */
  fyll(t, X) {
    const T = this.tall, p = this.p, bord = stilling(this.d.hus[0], 0, t, [0, 0, 0])[0]; let o = 0;
    const sett = (x, y, z, q, hx, hy, hz, m, rx_, ry_, rz) => { T[o] = x; T[o + 1] = y; T[o + 2] = z; T[o + 3] = q[0]; T[o + 4] = q[1]; T[o + 5] = q[2]; T[o + 6] = q[3]; T[o + 7] = hx; T[o + 8] = hy; T[o + 9] = hz; T[o + 10] = m[0]; T[o + 11] = m[1]; T[o + 12] = m[2]; T[o + 13] = 0; T[o + 14] = rx_; T[o + 15] = ry_; T[o + 16] = rz; o += TALL; }, Q = [0, 0, 0, 1], borte = () => { T.fill(0, o, o + TALL); T[o + 1] = -50; T[o + 6] = 1; o += TALL; };
    const en = b => {
      const h = b.h, x0 = (b.nr ? X : -X) + bord, kr = h.kropper[b.k];
      if (b.slag === 'flis') { const u = t - b.t0; if (u < 0) return borte(); const v = Math.min(u, b.tl), l = Math.hypot(...b.akse) || 1, a = b.w * v, s = Math.sin(a / 2) / l; return sett(x0 + b.x + b.vx * v, Math.max(b.s[1], b.y + b.vy * v - 4.905 * v * v), b.z + b.vz * v, [b.akse[0] * s, b.akse[1] * s, b.akse[2] * s, Math.cos(a / 2)], ...b.s, b.m, b.r[0], b.r[1], 0); }
      if (b.slag === 'bro') return this.bro(b, t, x0, sett, borte);
      if (b.slag === 'side') { stilling(h, b.k, t - b.lag, p); const u = jamn(b.t0, b.t0 + .9, t); Q[0] = 0; Q[1] = 0; Q[2] = Math.sin(p[2] / 2); Q[3] = Math.cos(p[2] / 2); return sett(x0 + p[0], p[1], b.z + b.dz * u, u ? gq(ry(b.dreid * u), gq(rx(b.sving * u), Q)) : Q, kr.hx, kr.hy, b.hz, b.m, b.r[0], b.r[1], b.z); }
      stilling(h, b.k, t, p); const c = Math.cos(p[2]), s = Math.sin(p[2]); Q[0] = 0; Q[1] = 0; Q[2] = Math.sin(p[2] / 2); Q[3] = Math.cos(p[2] / 2);
      if (b.slag === 'sprekk') { const u = t - b.t; if (u < 0 || t > b.borte) return borte(); const a = p[2] + b.v, w = b.b * (.45 + .55 * jamn(0, .7, u)); return sett(x0 + p[0] + c * b.lx - s * b.ly, p[1] + s * b.lx + c * b.ly, b.z, [0, 0, Math.sin(a / 2), Math.cos(a / 2)], b.L, w, .0012, b.m, 0, 0, 0); }
      if (b.slag === 'jern') { if (b.til !== undefined && t >= b.til) return borte(); return sett(x0 + p[0] + c * b.lx - s * b.ly, p[1] + s * b.lx + c * b.ly, b.z, Q, b.hx, b.hy, b.hz, b.m, b.lx, b.ly, b.z); }
      let z = b.z, q = Q, k = 1; if (b.los >= 0 && t > b.los) { if (b.faller) { const u = klem((t - b.los) / Math.max(.05, b.tl - b.los), 0, 1), v = u * (1.6 - .6 * u); z += b.ut * v; q = gq(ry(b.snu * v), gq(rx(b.vipp * myk(u)), Q)); } else { k = 1 - .26 * jamn(b.los, b.los + .07, t); z += b.ut * .06 * (1 - k); } }
      sett(x0 + p[0], p[1], z, q, kr.hx * k, kr.hy * k, b.hz * k, b.m, b.r[0], b.r[1], b.z);
    };
    // Bordet og gulvet
    const L = X + 5.3; sett(bord, -.3, 0, Q, L, .3, DYP / 2 + 1.5, [4, 0, 1], 0, 0, 0); sett(0, -1.16, 0, [0, 0, 0, 1], 60, .1, 60, [7, 0, 1], 0, 0, 0);
    for (const b of this.ting) en(b); const fast = o / TALL; for (const b of this.klare) en(b); this.fast = fast; return o / TALL;
  }
  // Jern som står igjen der betongen er knust. Det bukter seg når endene kommer nærmere, og slipper øverst når det dras for langt.
  bro(b, t, x0, sett, borte) {
    if (t < b.fra) return borte(); const h = b.h, a = stilling(h, b.ned, t, [0, 0, 0]), c = stilling(h, b.opp, t, [0, 0, 0]), ka = h.kropper[b.ned], kc = h.kropper[b.opp], ty = b.ned ? ka.hy : ka.hy; const pkt = (q, x, y) => [q[0] + Math.cos(q[2]) * x - Math.sin(q[2]) * y, q[1] + Math.sin(q[2]) * x + Math.cos(q[2]) * y];
    const A = b.ned ? pkt(a, b.sx, ty) : [b.nx + b.sx, 0], C = pkt(c, b.ox + b.sx, -kc.hy), dx = C[0] - A[0], dy = C[1] - A[1], d = Math.hypot(dx, dy); let E = C; if (d > b.L * 1.35) { const v = (b.ned ? a[2] : 0) + b.skjev * .5; E = [A[0] - Math.sin(v) * b.L * .9, A[1] + Math.cos(v) * b.L * .9]; }
    const ex = E[0] - A[0], ey = E[1] - A[1], l = Math.hypot(ex, ey) || .01, bul = Math.sqrt(Math.max(0, b.L * b.L - l * l)) * .42; // én kasse, bøyd litt ut til siden
    sett(x0 + (A[0] + E[0]) / 2 + bul * .5 * b.skjev, (A[1] + E[1]) / 2, b.z + bul * .5, [0, 0, Math.sin(Math.atan2(-ex, ey) / 2), Math.cos(Math.atan2(-ex, ey) / 2)], b.tykk, l / 2 + .005, b.tykk, b.m, 0, 0, 0);
  }
  stov(t, X) {
    const U = this.puff, bord = stilling(this.d.hus[0], 0, t, [0, 0, 0])[0]; let o = 0;
    for (const b of this.puffer) { const u = t - b.t; if (u < 0 || u > b.liv * 2.4) continue; const e = 1 - Math.exp(-u / .75), a = b.a * jamn(0, .16, u) * Math.exp(-u / b.liv) * (1 - jamn(b.liv * 1.5, b.liv * 2.4, u)); if (a < .004) continue; U[o] = (b.nr ? X : -X) + bord * Math.exp(-u) + b.x + b.ux * e * 1.5; U[o + 1] = Math.max(.12, b.y * (1 - .35 * e) + b.opp * u); U[o + 2] = b.z + b.uz * e * 1.1; U[o + 3] = b.r0 + b.r1 * e; U[o + 4] = a; U[o + 5] = b.fro; U[o + 6] = u * (b.fro - .5) * .5; U[o + 7] = 0; o += 8; }
    return o / 8;
  }
}
// Kamera som får en boks til å fylle en rute i bildet
export function kamera(B, H, rute, hjorner, fov, yaw, pitch, mot) {
  const retn = [Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), Math.cos(yaw) * Math.cos(pitch)]; let d = 34, sx = 0, sy = 0, s, vp, oye; const px = ([x, y, z]) => { const w = vp[3] * x + vp[7] * y + vp[11] * z + vp[15]; return [((vp[0] * x + vp[4] * y + vp[8] * z + vp[12]) / w * .5 + .5) * B, (.5 - (vp[1] * x + vp[5] * y + vp[9] * z + vp[13]) / w * .5) * H]; };
  for (let i = 0; i < 14; i++) {
    oye = mot.map((m, k) => m + retn[k] * d); s = se(oye, mot); const P = linse(fov, B / H, 1, 120); P[8] = sx; P[9] = sy; vp = gang(P, s.m);
    const q = hjorner.map(px), x0 = Math.min(...q.map(a => a[0])), x1 = Math.max(...q.map(a => a[0])), y0 = Math.min(...q.map(a => a[1])), y1 = Math.max(...q.map(a => a[1]));
    d *= Math.max((x1 - x0) / rute.b, (y1 - y0) / rute.h); sx -= (rute.x + rute.b / 2 - (x0 + x1) / 2) / B * 2; sy += (rute.y + rute.h - y1 - Math.max(0, rute.h - (y1 - y0)) * .5) / H * 2;
  }
  return { vp, oye, hoyre: s.x, opp: s.y, px };
}
export const MORK = { luft: [.072, .102, .130], gulv: [.19, .235, .275], ramme: '#e8f0f4', strek: 'rgba(232,240,244,.55)', bak: '#121a21' }, LYST = { luft: [.865, .895, .905], gulv: [.475, .51, .53], ramme: '#20323d', strek: 'rgba(32,50,61,.5)', bak: '#dde4e7' };

const sek = v => v.toFixed(2).replace('.', ',') + ' s';
// Delen har `rist: true` (bordet rister når svaret sjekkes) eller `dra: sekunder` (eleven drar i filmen selv).
export class Husfigur extends Lerretsfigur {
  constructor(spec) {
    super({ kilde: 'Forenklet modell. Kilder', alt: 'To tomme testhus på tre etasjer står på det samme ristebordet. Hus 1 har tunge betongtak på tynne søyler og vegger av løse betongblokker. Hus 2 har murvegger med en ramme av betong. To forstørrelser viser jernet inni et hjørne i hvert hus.', fyll: true, fast: false, flatenavn: 'figuren', v: { ring: 0 }, glider: { navn: 'Tid', min: 2.6, maks: 6.4, steg: .01, start: 2.6, spill: true, sekunder: 26, les: sek, ved: (f, v) => f.spol?.(v) }, ...spec });
    this.surface.classList.add('haiti-hus'); this.gl = nyTegner(); this.t = 0; this.ruter[0].data ??= { b: 1500, flat: true }; // settes med en gang, så et svar fra før kan vurderes når eleven kommer tilbake
    this.igjen = el('button', { type: 'button', class: 'haiti-igjen', 'aria-label': 'Rist én gang til', title: 'Rist én gang til' }, sv('svg', { viewBox: '0 0 24 24', 'aria-hidden': 'true' }, sv('path', { d: 'M19.5 12a7.5 7.5 0 1 1-2.4-5.5M17.6 2.6v4.3h-4.3' }))); this.igjen.hidden = true; this.igjen.addEventListener('pointerdown', e => e.stopPropagation()); this.igjen.addEventListener('click', () => this.rist()); this.ruter[0].rot.append(this.igjen);
    hentHus().then(d => { this.scene = new Husscene(d); this.be(); }).catch(() => { this.feil = 'Husene kunne ikke lastes. Prøv å laste siden på nytt.'; this.be(); });
  }
  get lag() { return this.layout ??= this.surface.closest('.land-practice-layout'); }
  deloppgave(del, state) {
    this.del = del; this.apnes = Boolean(state.revealed); this.stopp(); this.igjen.hidden = true; this.v.ring = 0; this.t = 0; this.state = state;
    const dra = del.dra !== undefined; this.glider.node.hidden = !dra; this.surface.classList.toggle('med-glider', dra); if (dra) this.glider.sett(state.tid ?? del.dra); super.deloppgave(del, state);
  }
  rydd() { super.rydd(); this.viser = false; this.folg = false; this.stopp(); this.glider?.stopp(); }
  spol(v) { if (this.del?.dra === undefined) return; this.spor.delete('g'); this.folg = false; this.t = this.state.tid = v; this.rort = performance.now(); this.be(); }
  // Går det tregt, tegnes alt litt grovere så lenge noe beveger seg. Et stille bilde er alltid skarpt.
  maalFart(dt) { if (dt > 0 && dt < .5) { this.snitt = (this.snitt ?? .016) * .9 + dt * .1; if (this.snitt > .034 && (this.skala ?? 1) > .55) { this.skala = (this.skala ?? 1) * .82; this.snitt = .02; } } }
  // Rister fra start. Svaret holdes tilbake til bordet står stille, så eleven ser det selv først.
  rist() {
    this.igjen.hidden = true; if (rolig.matches) { this.t = SLUTT; this.be(); return; }
    this.stopp(); this.t = .05; this.sist = 0; this.gaar = true; this.lever = true; this.lag?.classList.add('haiti-rister'); this.be();
  }
  stopp() { this.gaar = false; this.lever = false; this.lag?.classList.remove('haiti-rister'); }
  vedFasit(vis) {
    const sett = this.apnes; this.apnes = false; if (!this.del) return;
    if (this.del.rist) { if (vis && !sett) this.rist(); else { this.stopp(); this.t = vis ? SLUTT : 0; this.igjen.hidden = !vis || rolig.matches; this.be(); } }
    if (this.del.dra !== undefined) { if (vis) { this.glider.stopp(); this.v.g = this.t; this.folg = true; this.til({ g: KNEKK, ring: 1 }, sett ? 0 : 900); } else this.til({ ring: 0 }, 250); }
  }
  // Hva eleven har klikket på: etasje 0–2 i hus 1, 'hus 2', 'linse' (en forstørrelse) eller null. Svaret lagres på klikket, for filmen kan dras videre etterpå.
  etasje(p) {
    if (p.etasje !== undefined) return p.etasje; if (!this.paa || !this.scene) return null;
    const { paa, t } = this, r = this.ruter[0].rot, B = r.clientWidth, H = r.clientHeight, x = p[0] / 100 * B, y = p[1] / 100 * H, { X, linser } = this.plan(B, H), hus = this.scene.d.hus, q = [0, 0, 0], bord = stilling(hus[0], 0, t, q)[0]; p.sto = t < KNEKK;
    if (this.gl && linser.some(l => x > l.x && x < l.x + l.b && y > l.y && y < l.y + l.h)) return p.etasje = 'linse';
    let nr = null, min = Math.max(26, B * .035); hus.forEach((h, i) => h.kropper.forEach((b, k) => { if (!k || b.slag === 'side') return; stilling(h, k, t, q); const c = Math.cos(q[2]), s = Math.sin(q[2]), x0 = (i ? X : -X) + bord + q[0], [a, d] = paa(x0, q[1]), m = Math.abs(paa(x0, q[1] + 1)[1] - d), ux = (x - a) / m, uy = -(y - d) / m, l = Math.hypot(Math.max(0, Math.abs(ux * c + uy * s) - b.hx), Math.max(0, Math.abs(uy * c - ux * s) - b.hy)) * m; if (l < min) { min = l; nr = i; } }));
    if (nr === null || y > paa((nr ? X : -X) + bord, 0)[1] + 12) return p.etasje = null; if (nr) return p.etasje = 'hus 2'; // navnene under husene er ikke en etasje
    // Dekkene skiller etasjene, også når alt ligger i en haug. Er første etasje klemt flat, er den bare en smal stripe, så da godtas litt over dekket også.
    const h = hus[0], dekke = (et, t) => { const P = h.kropper.flatMap((b, k) => b.slag === 'plate' && b.et === et ? [(stilling(h, k, t, q), paa(bord - X + q[0], q[1] + b.hy))] : []).sort((a, b) => a[0] - b[0]); let i = 1; while (i < P.length - 1 && P[i][0] < x) i++; const [a, b] = [P[i - 1], P[i]]; return bl(a[1], b[1], klem((x - a[0]) / (b[0] - a[0] || 1), 0, 1)); };
    const forst = dekke(0, t), hel = dekke(0, 0), klemt = forst - hel > .35 * (paa(bord - X, 0)[1] - hel); return p.etasje = y > forst - (klemt ? 14 : 2) ? 0 : y > dekke(1, t) - 2 ? 1 : 2;
  }
  plan(B, H) {
    const bred = B / H > 1.62, hl = bred ? Math.min(H * .52, B * .2) : Math.min(H * .30, B * .34), bl_ = bred ? Math.min(B * .172, hl * .95) : hl * 1.12, X = bred ? 3.75 : 3.6, m = Math.round(B * .012) + 2;
    const rute = bred ? { x: bl_ + m * 1.2, y: H * .045, b: B - 2 * bl_ - m * 2.4, h: H * .945 } : { x: m, y: hl + m * 2.1, b: B - 2 * m, h: H - hl - m * 2.6 };
    const linser = bred ? [{ x: m, y: H * .09, b: bl_, h: hl }, { x: B - m - bl_, y: H * .09, b: bl_, h: hl }] : [0, 1].map(i => ({ x: B / 2 + (i ? 1 : -1) * Math.min(B * .25, bl_ * .8 + B * .05) - bl_ / 2, y: m, b: bl_, h: hl }));
    return { bred, X, rute, linser, kant: bred ? [-X - 3.5, X + 3.05] : [-X - 4.1, X + 2.8] };
  }
  tegn(c, B, H, na) {
    const mork = document.body.classList.contains('dark-mode') || document.documentElement.dataset.theme === 'dark', F = mork ? MORK : LYST; c.fillStyle = F.bak; c.fillRect(0, 0, B, H);
    if (!this.scene) return skriv(c, this.feil ?? 'Henter husene …', B / 2, H / 2, { just: 'center', f: F.ramme, halo: null });
    if (this.gaar) { const dt = this.sist ? (na - this.sist) / 1000 : 0; this.sist = na; this.maalFart(dt); this.t = Math.min(SLUTT, this.t + Math.min(.15, dt) * fart(this.t)); if (this.t >= SLUTT) { this.stopp(); this.igjen.hidden = false; } }
    if (this.folg) { this.t = this.state.tid = this.v.g; this.glider.felt.value = this.t; this.glider.ut.textContent = sek(this.t); this.folg = this.spor.has('g'); }
    const t = this.t, { X, rute, linser, bred, kant } = this.plan(B, H), yaw = .21, pitch = .105, hj = []; for (const x of kant) for (const y of [-.55, 8.1]) for (const z of [-1.7, y < 0 ? 3.1 : 1.8]) hj.push([x, y, z]);
    const nokkel = B + 'x' + H; if (this.kamnokkel !== nokkel) { this.kam = kamera(B, H, rute, hj, .36, yaw, pitch, [0, 3.6, 0]); this.kamnokkel = nokkel; } const kam = this.kam;
    // Hjørnet øverst på den ytterste søylen i første etasje. Forstørrelsen følger dekket.
    const bord = stilling(this.scene.d.hus[0], 0, t, [0, 0, 0])[0], punkt = this.scene.d.hus.map((h, i) => { const k = h.over ??= h.kropper.findIndex(b => b.slag === 'plate' && b.et === 0 && b.nr === DEKKE[i]), s = h.soyle ??= h.kropper.findIndex(b => b.slag === 'soyle' && b.et === 0 && b.nr === NR[i] && b.bit === 4), q = stilling(h, k, t, [0, 0, 0]), lx = h.p0[s][0] - h.p0[k][0], ly = -h.mal.plate / 2 - .17; return [(i ? X : -X) + bord + q[0] + Math.cos(q[2]) * lx - Math.sin(q[2]) * ly, q[1] + Math.sin(q[2]) * lx + Math.cos(q[2]) * ly, DYP / 2]; });
    const grovt = (this.skala ?? 1) < 1 && (this.gaar || this.spor.size || na - (this.rort ?? 0) < 250); if (grovt && !this.gaar) { clearTimeout(this.skarpt); this.skarpt = setTimeout(() => this.be(), 300); } const dpr = Math.min(2, devicePixelRatio || 1) * (grovt ? this.skala : 1), R = v => Math.round(v * dpr), lh = Math.max(...linser.map(l => R(l.h))); let ok = false;
    if (this.gl && !this.gl.tapt) {
      const n = this.scene.fyll(t, X), np = this.scene.stov(t, X), syn = [{ vp: kam.vp, oye: kam.oye, hoyre: kam.hoyre, opp: kam.opp, x: 0, y: 0, b: R(B), h: R(H) }];
      linser.forEach((l, i) => { const q = punkt[i], lavt = 1 - jamn(.7, 1.9, q[1]), p = [q[0], q[1] + .3 * lavt, q[2]], y = i ? .42 : -.42, pi = .05 + .4 * lavt, d = 4.3, oye = [p[0] + Math.sin(y) * Math.cos(pi) * d, p[1] + Math.sin(pi) * d, p[2] + Math.cos(y) * Math.cos(pi) * d], s = se(oye, p), hoyde = 1.28; syn.push({ vp: gang(linse(2 * Math.atan(hoyde / 2 / d), l.b / l.h, 2.2, 30), s.m), oye, hoyre: s.x, opp: s.y, x: i * (R(l.b) + 2), y: R(H) + 2, b: R(l.b), h: R(l.h), gjennom: .76 }); });
      ok = this.gl.tegn({ B: R(B), H: R(H) + lh + 2, kasser: this.scene.tall, n, klare: n - this.scene.fast, puff: this.scene.puff, np, syn, luft: F.luft, gulv: F.gulv, halvbredde: X + 6.6, styrke: mork ? 1 : 1.06, stovfarge: mork ? [.60, .585, .55] : [.72, .70, .665] });
      if (ok) c.drawImage(this.gl.lerret, 0, 0, R(B), R(H), 0, 0, B, H);
    }
    const flat = ok ? null : this.flatt(c, B, H, t, rute, X), paa = this.paa = flat ?? ((x, y) => kam.px([x, y, DYP / 2])); // paa: fra meter på forsiden av husene til piksler
    const px = klem(B * .019, 12.5, 16);
    // Forstørrelsene
    if (ok) linser.forEach((l, i) => {
      const [x, y] = kam.px(punkt[i]), s = (kam.px([punkt[i][0], punkt[i][1] + 1, punkt[i][2]])[1] - y) * -.64, rx0 = x - s * l.b / l.h, ry0 = y - s, rb = 2 * s * l.b / l.h, rh = 2 * s, under = l.y + l.h < ry0; c.save(); c.strokeStyle = F.strek; c.lineWidth = 1.2; c.beginPath();
      if (bred) { const hx = i ? l.x : l.x + l.b, qx = i ? rx0 + rb : rx0; c.moveTo(hx, l.y + 6); c.lineTo(qx, ry0); c.moveTo(hx, l.y + l.h - 6); c.lineTo(qx, ry0 + rh); } else if (under) { c.moveTo(l.x + 6, l.y + l.h); c.lineTo(rx0, ry0); c.moveTo(l.x + l.b - 6, l.y + l.h); c.lineTo(rx0 + rb, ry0); }
      c.stroke(); c.strokeStyle = F.ramme; c.lineWidth = 1.6; c.strokeRect(rx0, ry0, rb, rh); c.beginPath(); c.roundRect(l.x, l.y, l.b, l.h, 9); c.shadowColor = 'rgba(0,0,0,.45)'; c.shadowBlur = 14; c.fillStyle = F.bak; c.fill(); c.shadowBlur = 0; c.clip(); c.drawImage(this.gl.lerret, i * (R(l.b) + 2), R(H) + 2, R(l.b), R(l.h), l.x, l.y, l.b, l.h); c.restore(); c.strokeStyle = F.ramme; c.lineWidth = 2; c.beginPath(); c.roundRect(l.x, l.y, l.b, l.h, 9); c.stroke(); skriv(c, 'jernet inni', l.x + l.b / 2, l.y + l.h - px * .95, { just: 'center', px: Math.max(12, px * .92), vekt: 600 });
    });
    for (const i of [0, 1]) { const [x, y] = flat ? flat((i ? X : -X) + bord, -.3) : kam.px([(i ? X : -X) + bord, -.3, DYP / 2 + 1.5]); skriv(c, 'Hus ' + (i + 1), x, y, { just: 'center', px, vekt: 750 }); }
    if (this.v.ring > .01) { const h = this.scene.d.hus[0], q = [0, 0, 0], r = klem(B * .0135, 8, 13); h.topper ??= [0, 1, 2, 3].map(n => h.kropper.findIndex(b => b.slag === 'soyle' && b.et === 0 && b.nr === n && b.bit === 4)); c.save(); c.globalAlpha = this.v.ring; for (const k of h.topper) { stilling(h, k, t, q); const y = h.kropper[k].hy, [a, d] = paa(-X + bord + q[0] - Math.sin(q[2]) * y, q[1] + Math.cos(q[2]) * y); for (const [f, w] of [['rgba(8,20,30,.7)', 5], ['#fff', 2.4]]) { c.strokeStyle = f; c.lineWidth = w; c.beginPath(); c.arc(a, d, r * (1.5 - .5 * this.v.ring), 0, 7); c.stroke(); } } c.restore(); }
    if (this.del?.dra === undefined && (this.gaar || this.t > 0)) this.klokke(c, B, px, F, bred);
  }
  // I smale figurer er det trangt mellom forstørrelsene, så «sakte film» står på en egen linje.
  klokke(c, B, px, F, bred) { const sakte = this.gaar && fart(this.t) < .5, o = { just: 'center', px: px * .95, f: F.ramme, halo: null }; skriv(c, this.t.toFixed(1).replace('.', ',') + ' s' + (sakte && bred ? '  ·  sakte film' : ''), B / 2, px * 1.3, o); if (sakte && !bred) skriv(c, 'sakte film', B / 2, px * 2.6, { ...o, vekt: 500 }); }
  // Uten WebGL: husene rett forfra
  flatt(c, B, H, t, rute, X) {
    const s = Math.min(rute.b / (2 * X + 6), rute.h / 9.3), x0 = rute.x + rute.b / 2, y0 = rute.y + rute.h - .9 * s, p = [0, 0, 0], FA = { soyle: '#cfc8b9', plate: '#b9b2a3', overligger: '#cfc8b9', drager: '#cfc8b9' }; c.save(); c.translate(x0, y0); c.scale(s, -s); const bord = stilling(this.scene.d.hus[0], 0, t, p)[0]; c.fillStyle = '#56636d'; c.fillRect(bord - X - 3.6, -.6, 2 * X + 7.2, .6); c.lineWidth = .012;
    this.scene.d.hus.forEach((h, i) => { h.kropper.forEach((b, k) => { if (!k || b.slag === 'side') return; stilling(h, k, t, p); const kr = h.los[k] >= 0 && t > h.los[k] && !h.faller[k] ? .74 : 1; c.save(); c.translate((i ? X : -X) + bord + p[0], p[1]); c.rotate(p[2]); c.fillStyle = FA[b.slag] ?? (i ? '#a9573c' : '#8b959b'); c.strokeStyle = i ? '#7d3f2b' : '#5f686e'; c.fillRect(-b.hx * kr, -b.hy * kr, 2 * b.hx * kr, 2 * b.hy * kr); if (!FA[b.slag]) c.strokeRect(-b.hx * kr, -b.hy * kr, 2 * b.hx * kr, 2 * b.hy * kr); c.restore(); });
      c.strokeStyle = '#1b1411'; for (const [k, , x1, y1, x2, y2, ts, borte, stor, slag] of h.fuger) { if (t < ts || t > borte || slag.includes('side') || (!i && stor < 3)) continue; stilling(h, k, t, p); c.save(); c.translate((i ? X : -X) + bord + p[0], p[1]); c.rotate(p[2]); c.lineWidth = klem(.01 + stor * .0018, .012, .035); c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke(); c.restore(); } }); c.restore(); return (x, y) => [x0 + x * s, y0 - y * s];
  }
  dispose() { super.dispose(); clearTimeout(this.skarpt); this.stopp(); this.gl?.slipp(); this.gl = null; }
}
