// Isen over Norden og landet under den, i kilometer på et flatetro kart rundt 64° nord og 17° øst.
// Iskanten er tegnet etter de store trekkene i hvordan isen vokste og trakk seg tilbake. Nedbøyningen er regnet ut: én meter ned per 3,6 meter is, med treghet.
import { klem } from '../kartoppgaver/kart.js?v=k9';
const R = 6371, rad = Math.PI / 180, LO0 = 17 * rad, LA0 = 64 * rad;
export const NORDEN = { x0: -1700, x1: 1700, y0: -1050, y1: 1050, topp: 2600 };
export function km(lo, la) { lo = lo * rad - LO0; la *= rad; const k = Math.sqrt(2 / (1 + Math.sin(LA0) * Math.sin(la) + Math.cos(LA0) * Math.cos(la) * Math.cos(lo))); return [R * k * Math.cos(la) * Math.sin(lo), R * k * (Math.cos(LA0) * Math.sin(la) - Math.sin(LA0) * Math.cos(la) * Math.cos(lo))]; }
export function grader(x, y) { const r = Math.hypot(x, y) + 1e-9, c = 2 * Math.asin(r / 2 / R); return [(LO0 + Math.atan2(x * Math.sin(c), r * Math.cos(LA0) * Math.cos(c) - y * Math.sin(LA0) * Math.sin(c))) / rad, Math.asin(Math.cos(c) * Math.sin(LA0) + y * Math.sin(c) * Math.cos(LA0) / r) / rad]; }

// Ismodellens rutenett: N × N punkter med DX og DY kilometer mellom
export const N = 64, FELT = { x0: -1250, x1: 1650, y0: -1200, y1: 1200 }, DX = (FELT.x1 - FELT.x0) / (N - 1), DY = (FELT.y1 - FELT.y0) / (N - 1);
const KANT = {
  fjell: [[8, 59.8], [6.4, 60.4], [6.8, 61.8], [9.5, 62.7], [12.8, 64.7], [14.8, 66.7], [17.3, 68.3], [20.4, 68.9], [20, 67.6], [17.3, 65.8], [14.8, 63.7], [12.7, 62], [10.4, 60.6]],
  tusen: [[8.3, 58.7], [5.6, 59.3], [4.9, 60.7], [6, 62.3], [9.4, 64], [12.3, 65.9], [14.8, 67.9], [19, 69.7], [24.5, 69.9], [24.8, 67.6], [22, 65], [19, 62.8], [16, 60.9], [12.6, 59.5]],
  raet: [[5.3, 61], [6.5, 62.3], [9.2, 63.6], [12, 65.4], [14.3, 67.4], [17, 68.9], [20, 69.8], [24.5, 70.3], [29, 69.8], [32.5, 68.6], [33, 66.5], [31.5, 64.5], [30, 62.7], [26, 61.1], [23.2, 59.9], [20, 59.2], [17, 58.7], [13.7, 58.4], [10.8, 59.2], [8.5, 58.6], [6.6, 59.2], [5.6, 60.1]],
  ute: [[4, 61.5], [6.5, 63.4], [9.5, 65.3], [12.5, 67.5], [15.5, 69.6], [21, 71.2], [28, 71.8], [36, 70], [41, 67.5], [40, 64.5], [37, 62], [32, 59.7], [27, 58.4], [21, 57.2], [16, 56.2], [13, 56.6], [11, 57.6], [8, 57.7], [5.5, 58.6], [4.3, 60]],
  storst: [[2, 62.3], [5, 64.8], [8, 67], [12, 69.3], [17, 71.2], [24, 73.6], [35, 74], [43, 71], [45, 67], [43, 63.5], [38, 60], [32, 57], [27, 54.5], [20, 52.8], [13, 52.5], [9, 55], [6.5, 57], [2, 59], [1, 60.6]],
  dalene: [[7, 61.2], [8.3, 62.3], [11, 63.6], [13.3, 65.4], [15.5, 67.3], [18.5, 68.8], [22.5, 69.4], [27, 69], [29.5, 67.6], [29, 65.5], [27, 63.6], [24, 62], [21, 60.9], [17.5, 60.1], [14, 59.9], [11.5, 60.4], [9, 60.3], [7.5, 60.6]],
  norrland: [[9, 61.9], [11.3, 62.9], [13.3, 64.3], [14.8, 66], [17, 67.9], [20.5, 68.7], [24.5, 68.3], [26, 66.8], [25, 65.1], [22.5, 63.6], [19.5, 62.5], [17, 61.8], [13.5, 61.3], [10.5, 61.3]],
  lappland: [[13, 63.6], [14.2, 65], [15.3, 66.6], [17.3, 68], [20, 68.2], [22.5, 67.3], [22.3, 65.9], [20.5, 64.6], [18, 63.7], [15, 63.2]],
  rest: [[15.2, 65.5], [15.9, 66.7], [17.5, 67.6], [19.1, 67.5], [19.7, 66.7], [18.9, 65.8], [17, 65.3]],
  britisk: [[1, 62], [-2, 61.1], [-4.8, 59.7], [-7.5, 58.2], [-10.3, 56.2], [-11, 53.6], [-10.3, 51.6], [-6.5, 51.8], [-3, 51.9], [-1.3, 53], [.3, 53.3], [1.6, 55], [4.5, 55.8], [8, 55.3], [11, 56.5], [9, 59], [5, 61.5]],
  island: [[-13, 65.4], [-13.2, 64.3], [-16, 63.2], [-19.5, 62.8], [-23, 63.3], [-25.5, 65], [-24.5, 66.8], [-20, 67.3], [-15.8, 67]],
  faroyene: [[-5.9, 62.1], [-6, 61.5], [-6.9, 61.2], [-7.6, 61.7], [-8.1, 62.2], [-7.6, 62.6], [-6.2, 62.6]],
  barents: [[16, 71.2], [15, 74], [10, 77], [12, 80], [30, 82], [55, 81], [66, 77], [62, 73.5], [56, 71.3], [49.5, 70.2], [46, 68.6], [38, 68], [28, 69.5], [20, 70]],
};
// [iskant, midten av isen, tykkelse der]. Først slik isen vokser når eleven legger den på, så slik den smeltet (med år før nå).
const VEKST = [['fjell', [13.6, 64.3], 0], ['fjell', [13.6, 64.3], 420], ['tusen', [15, 64.4], 1100], ['raet', [18, 64], 2000], ['storst', [20, 64], 3000]];
export const SMELT = [['storst', [20, 64], 3000, 20000], ['storst', [20, 64], 2900, 18000], ['ute', [19.6, 64], 2600, 15000], ['raet', [18.8, 64.1], 2250, 12700], ['raet', [18.6, 64.2], 2100, 11700], ['dalene', [18, 64.8], 1650, 11000], ['norrland', [17.7, 65.3], 1150, 10500], ['lappland', [17.4, 66], 650, 10000], ['rest', [17.4, 66.6], 250, 9700], ['rest', [17.4, 66.6], 0, 9500]];

// Hvor langt det er fra midten av isen og ut til kanten i en retning
function rekkevidde([navn, midt]) {
  const [cx, cy] = km(...midt), P = KANT[navn].map(q => { const [x, y] = km(...q); return [Math.atan2(y - cy, x - cx), Math.hypot(x - cx, y - cy)]; }).sort((a, b) => a[0] - b[0]), n = P.length;
  return { cx, cy, r(a) { let k = P.findIndex(p => p[0] > a); if (k < 0) k = n; const p = P[(k + n - 1) % n], q = P[k % n]; let d = q[0] - p[0], e = a - p[0]; if (d <= 0) d += 2 * Math.PI; if (e < 0) e += 2 * Math.PI; const u = klem(e / d, 0, 1); return p[1] + (q[1] - p[1]) * u * u * (3 - 2 * u); } };
}
/* Hvor langt fra midten av isen et punkt ligger: 0 i midten og 1 på kanten. */
function felt(isen, { x0, y0, dx, dy, n } = { ...FELT, dx: DX, dy: DY, n: N }) {
  const { cx, cy, r } = rekkevidde(isen), ut = new Float32Array(n * n); for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const x = x0 + i * dx - cx, y = y0 + j * dy - cy; ut[j * n + i] = Math.min(2.5, Math.hypot(x, y) / r(Math.atan2(y, x))); } return ut;
}
/* All isen på kartet for 20 000 år siden, også i naboområdene (etter isdekket i klimamodellen MPI-ESM1-2-LR). Isen hos naboene er ikke med når nedbøyningen regnes ut.
   F er et rutenett slik tegneprogrammet vil ha det, og omriss er kanten som punkter. */
export function nabois() {
  const B = [SMELT[0], ['britisk', [-1, 57.6]], ['island', [-18.7, 64.9]], ['faroyene', [-6.9, 62]], ['barents', [36, 75]]], n = 96, R = { x0: -1950, y0: -1250, dx: 3700 / (n - 1), dy: 2500 / (n - 1), n }, F = new Float32Array(n * n * 2).fill(2.5); for (let i = 1; i < F.length; i += 2) F[i] = 0;
  for (const b of B) felt(b, R).forEach((D, i) => { F[2 * i] = Math.min(F[2 * i], D); });
  return { F, n, boks: [R.x0, R.y0, 1 / R.dx, 1 / R.dy], A: 950, omriss: B.map(b => { const { cx, cy, r } = rekkevidde(b); return Array.from({ length: 72 }, (_, i) => { const a = i / 36 * Math.PI - Math.PI; return [cx + r(a) * Math.cos(a), cy + r(a) * Math.sin(a)]; }); }) };
}
// Glatting med samme bredde i kilometer begge veier
const glatt = (F, sigma) => {
  const bor = d => { const r = Math.ceil(sigma / d * 2.6), v = Array.from({ length: 2 * r + 1 }, (_, k) => Math.exp(-((k - r) ** 2) / (2 * (sigma / d) ** 2))), s = v.reduce((a, b) => a + b); return [r, v.map(x => x / s)]; }, [p, V] = bor(DX), [q, W] = bor(DY), T = new Float32Array(N * N), U = new Float32Array(N * N);
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { let s = 0; for (let k = -p; k <= p; k++) s += V[k + p] * F[j * N + klem(i + k, 0, N - 1)]; T[j * N + i] = s; } for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { let s = 0; for (let k = -q; k <= q; k++) s += W[k + q] * T[klem(j + k, 0, N - 1) * N + i]; U[j * N + i] = s; } return U;
};
// Isflata over havnivået, før landet gir etter. Er isen liten, følger den fjellene.
export const flate = (D, A, h) => A * (D < 1 ? Math.sqrt(1 - D ** 1.6) : -3 * (D - 1)) + heng(A) * h;
export const heng = A => .95 * (1 - klem(A / 3000, 0, 1)) ** .7;
const TREGE = [.46, 1900, .54, 5200]; // litt av landet gir etter fort, resten siger sakte

/* hoyde: N × N glattede høyder i meter. Gir tilstanden for en istykkelse eller et år: { D, w, A } */
export class Ismodell {
  constructor(hoyde) {
    this.h = hoyde; const steg = ([navn, midt, A]) => { const D = felt([navn, midt]), I = new Float32Array(N * N); for (let i = 0; i < I.length; i++) I[i] = A > 0 && D[i] < 1 ? Math.max(0, flate(D[i], A, hoyde[i]) - hoyde[i]) : 0; const w = glatt(I, 85); for (let i = 0; i < w.length; i++) w[i] /= 3.6; return { D, w, A }; };
    this.vekst = VEKST.map(steg); this.smelt = SMELT.map(s => ({ ...steg(s), t: -s[3] })); this.tid = this.kjor();
  }
  mellom(L, a, n) { let k = 1; while (k < L.length - 1 && L[k][n] < a) k++; const p = L[k - 1], q = L[k]; return [p, q, klem((a - p[n]) / (q[n] - p[n] || 1), 0, 1)]; }
  bland(p, q, u, w = true) { const D = new Float32Array(N * N), W = w && new Float32Array(N * N); for (let i = 0; i < D.length; i++) { D[i] = p.D[i] + (q.D[i] - p.D[i]) * u; if (w) W[i] = p.w[i] + (q.w[i] - p.w[i]) * u; } return { D, w: W, A: p.A + (q.A - p.A) * u }; }
  // Landet når isen har ligget lenge nok til at alt står i ro
  ved(A) { return this.bland(...this.mellom(this.vekst, A, 'A')); }
  // Landet t år fra nå (negativt tall er fortid)
  ar(t) { const s = this.bland(...this.mellom(this.smelt, Math.min(t, -9500), 't'), false), [p, q, u] = this.mellom(this.tid, t, 't'); s.w = new Float32Array(N * N); for (let i = 0; i < s.w.length; i++) s.w[i] = p.w[i] + (q.w[i] - p.w[i]) * u; if (t >= -9500) s.A = 0; return s; }
  kjor() {
    const [a, ta, b, tb] = TREGE, start = this.smelt[0].w, F = start.map(v => v * a), S = start.map(v => v * b), ut = [], dt = 50;
    for (let t = -20000; t <= 5000; t += dt) {
      if (t % 250 === 0) ut.push({ t, w: F.map((v, i) => v + S[i]) });
      const [p, q, u] = this.mellom(this.smelt, Math.min(t, -9500), 't'), fa = 1 - Math.exp(-dt / ta), fb = 1 - Math.exp(-dt / tb), e = t >= -9500 ? 0 : 1;
      for (let i = 0; i < F.length; i++) { const m = e * (p.w[i] + (q.w[i] - p.w[i]) * u); F[i] += (m * a - F[i]) * fa; S[i] += (m * b - S[i]) * fb; }
    }
    return ut;
  }
}
// Jevn avlesing av et rutenett (samme glatting som i tegneprogrammet)
export function les(F, x, y) {
  const a = klem((x - FELT.x0) / DX, 1, N - 2.001), b = klem((y - FELT.y0) / DY, 1, N - 2.001), i = a | 0, j = b | 0, v = t => [(1 - t) ** 3 / 6, (3 * t ** 3 - 6 * t * t + 4) / 6, (-3 * t ** 3 + 3 * t * t + 3 * t + 1) / 6, t ** 3 / 6], p = v(a - i), q = v(b - j); let s = 0;
  for (let n = 0; n < 4; n++) for (let m = 0; m < 4; m++) s += p[m] * q[n] * F[klem(j + n - 1, 0, N - 1) * N + klem(i + m - 1, 0, N - 1)]; return s;
}
// Havnivået i hele verden, i meter under dagens: mye vann lå bundet i isen
const HAV = [[-20000, -125], [-17000, -110], [-14500, -95], [-14000, -78], [-12000, -60], [-10000, -35], [-8000, -12], [-7000, -4], [-4000, -1], [0, 0]];
export const havniva = t => { let k = 1; while (k < HAV.length - 1 && HAV[k][0] < t) k++; const [a, p] = HAV[k - 1], [b, q] = HAV[k]; return p + (q - p) * klem((t - a) / (b - a), 0, 1); };

// Hvor fort landet stiger i dag, i millimeter i året. En glatt flate lagt gjennom målte verdier (Kartverket, SNL, SGU og Lantmäteriet).
export function stig(x, y) { const X = x - 205, Y = y - 103, c = Math.cos(.808), d = Math.sin(.808), a = X * c + Y * d, b = Y * c - X * d; return 12.733 * Math.exp(-.5 * ((a / (662.6 * (1 - .141 * Math.tanh(a / 400)))) ** 2 + (b / (408.2 * (1 - .139 * Math.tanh(b / 300)))) ** 2)) - 2.775; }
// Hvor tykk isen var da den var størst, uten fjellene under
export const tykkelse = D => D < 1 ? 3000 * Math.sqrt(1 - D ** 1.6) : 0;
