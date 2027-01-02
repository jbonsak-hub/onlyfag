/* Formen på foldene: hvor laget ligger før og etter dyttet, og hvordan landet ser ut når det er slitt ned. Brukes av fold-gl.js (tegningen) og fold.js (navn og piler).
   Det harde laget er en strimmel som ikke kan strekkes. Når den bøyer seg, blir den derfor kortere bortover, akkurat som et teppe.
   Mål: x på tvers av foldene, y innover i bildet og z opp. Null er dalbunnen når landet er slitt ned. */
export const FORM = { L: 12, B: 7, bunn: -2.7, fra: -.88, hard: .18, topp: 1.02, bratt: .82, aas: .40, N: 1024 };
export const klem = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), myk = (a, b, v) => { v = klem((v - a) / (b - a)); return v * v * (3 - 2 * v); }, mix = (a, b, t) => a + (b - a) * t;
const M = 1200, Z = new Float32Array(M + 1); // folden ferdig brettet: nesten rette sider og runde topper
for (let i = 1; i <= M; i++) { const f = ((i - .5) / M * 4 - 2) * Math.PI; Z[i] = Z[i - 1] + FORM.bratt * Math.tanh(1.4 * Math.sin(f)) / Math.tanh(1.4) * FORM.L / M; }
/** Snittet på tvers av foldene: fire tall for hvert av N punkter (midten av det harde laget, hvor bratt det står, avstanden langs laget, hvor foldet det er).
    fold 0–1. side 1: dyttet kommer fra høyre, −1: fra venstre. Foldene nærmest dyttet kommer først. */
export function snitt(fold, side = 1, ut = new Float32Array(4 * FORM.N)) {
  const { L, N, fra } = FORM, x = new Float32Array(M + 1), z = new Float32Array(M + 1), g = new Float32Array(M + 1), H = L / 2, dX = L / M;
  for (let i = 0; i <= M; i++) { const X = i * dX - H, u = (H - side * X) / L, a = myk(0, 1, fold * 1.55 - .55 * u), k = klem(i + side * 8 * Math.sin(X * Math.PI / 3), 0, M), n = Math.min(M - 1, Math.floor(k)); g[i] = a; z[i] = fra + a * (X < 0 ? 1 : .95) * mix(Z[n], Z[n + 1], k - n); }
  for (let i = 1; i <= M; i++) x[i] = x[i - 1] + Math.sqrt(Math.max(.02 * dX * dX, dX * dX - (z[i] - z[i - 1]) ** 2));
  const W = x[M], W1 = BREDDE, a = side > 0 ? -W1 / 2 : W1 / 2 - W; let j = 0;
  for (let k = 0; k < N; k++) { const q = k / (N - 1) * W; while (j < M - 1 && x[j + 1] < q) j++; const t = (q - x[j]) / (x[j + 1] - x[j] || 1), o = 4 * k; ut[o] = mix(z[j], z[j + 1], t); ut[o + 2] = (j + t) * dX - H; ut[o + 3] = mix(g[j], g[j + 1], t); }
  const d = W / (N - 1); for (let k = 0; k < N; k++) { const p = Math.max(0, k - 1), q = Math.min(N - 1, k + 1); ut[4 * k + 1] = (ut[4 * q] - ut[4 * p]) / ((q - p) * d); }
  return { ut, a, b: a + W, ved: X => { const i = klem((X + H) / dX, 0, M), n = Math.min(M - 1, Math.floor(i)); return a + mix(x[n], x[n + 1], i - n); } }; // ved(X): hvor et punkt på laget ligger nå
}
let BREDDE = 9.5; BREDDE = (() => { const s = snitt(1); return s.b - s.a; })(); FORM.bredde = BREDDE;
/** Det samme som skyggeleggeren regner ut, uten småformene. v: { fold, slit, hell, hav }. */
export function form(v, side) {
  const S = snitt(v.fold, side), { ut, a, b } = S, { N, hard, topp, bunn, aas, fra } = FORM, hell = v.hell || 0, y0 = 3.1, slit = v.slit || 0;
  const lag = (x, y) => { const w = v.fold * slyng(y), u = klem((x + w - a) / (b - a) * (N - 1), 0, N - 1.001), i = Math.floor(u), t = u - i, o = 4 * i, m = k => mix(ut[o + k], ut[o + 4 + k], t); return { z: m(0) + hell * (y - y0) * STUP, bratt: m(1), langs: m(2), c: 1 / Math.hypot(1, m(1)) }; };
  const land = (x, y) => { const q = lag(x, y), h = hard / q.c, t0 = q.z + topp, G = t0 * (1 - slit), r = aas * myk(.15, .85, slit), dz = G + .7 * r - q.z, g = Math.hypot(slit * q.bratt, hell * STUP, .5), ute = Math.max(0, Math.abs(dz) - h) / g, k = 1 - myk(0, .5, ute); return { h: G + r * k, aas: k, q }; };
  return { ...S, lag, land, bunn, fra };
}
export const STUP = .333; // hvor mye foldene heller på langs når hell er 1
export const slyng = y => .16 * Math.sin(y * .62 + .8) + .07 * Math.sin(y * 1.7 + 2);
/** Kameraet. sving: grader til siden (positiv ser på høyre side av blokka), hoyde: grader over bakken, fra: avstand, mot: punktet midt i bildet. b er bredden i bildet ved det punktet. */
export function kamera({ sving, hoyde, mot, b, B, H }) {
  const r = Math.PI / 180, a = sving * r, h = hoyde * r, fra = 34, f = 2 * fra / b, n = [Math.sin(a) * Math.cos(h), -Math.cos(a) * Math.cos(h), Math.sin(h)], hx = [Math.cos(a), Math.sin(a), 0], op = [-n[2] * hx[1], n[2] * hx[0], n[0] * hx[1] - n[1] * hx[0]], oye = mot.map((m, i) => m + n[i] * fra), d = (u, v) => u[0] * v[0] + u[1] * v[1] + u[2] * v[2], A = B / H, naer = 12, fj = 60, z = -(fj + naer) / (fj - naer), w = -2 * fj * naer / (fj - naer);
  // Synsretningen er −n. Radene: høyre, opp, bakover
  const M = new Float32Array(16); for (let i = 0; i < 3; i++) { M[4 * i] = hx[i] * f; M[4 * i + 1] = op[i] * f * A; M[4 * i + 2] = n[i] * z; M[4 * i + 3] = -n[i]; } M[12] = -d(hx, oye) * f; M[13] = -d(op, oye) * f * A; M[14] = -d(n, oye) * z + w; M[15] = d(n, oye);
  return { M, oye, hx, op, pro(x, y, zz) { const p = [x - oye[0], y - oye[1], zz - oye[2]], q = -d(n, p); return [(.5 + d(hx, p) * f / q / 2) * B, H / 2 - d(op, p) * f * A / q / 2 * H, q]; } };
}
