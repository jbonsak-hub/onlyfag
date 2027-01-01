/* Fra dyphavet til havna: havbunnen stiger, og bølgen bremser. Dybden i bildet er tegnet som roten av den virkelige dybden, så den er også et mål på farten.
   Farten er roten av (tyngden × dybden), og høyden følger Greens lov: den øker når dybden minker, omvendt med fjerderoten. */
import { THREE } from '../trinn/rigg.js?v=1';
import { Blokk, bl, klem, klokke, myk, ru, rutenett } from '../blokk3d/blokk.js?v=1';
import { Ting } from '../blokk3d/ting.js?v=1';
import { Vann, felt, fyllFelt } from './tsunami-vann.js?v=1';
import { kurve } from './tsunami-blokk.js?v=1';
const L = 560, B = 210, D0 = 4000, Y0 = 158, N = 1024, STRAND = 172;
const LD = kurve([[-280, Math.log(4000)], [-178, Math.log(4000)], [-150, Math.log(3300)], [-96, Math.log(1000)], [-34, Math.log(260)], [30, Math.log(110)], [92, Math.log(42)], [140, Math.log(12)], [STRAND - 4, Math.log(1.6)], [STRAND, Math.log(1.1)]]);
/** Dybden i meter, farten i km/t og hvor mange ganger høyere bølgen er enn ute på dypet. */
export const dybde = x => x >= STRAND ? 1 : Math.exp(LD(x)), fart = x => Math.sqrt(9.81 * dybde(x)) * 3.6, vekst = x => (D0 / Math.max(5, dybde(x))) ** .25;
const bunnY = x => -Y0 * Math.sqrt(Math.max(0, dybde(x) - 1) / D0);
// Reisetida: piksler per sekund er proporsjonalt med farten
const V0 = 105, TT = new Float32Array(N + 1); { let s = 0; for (let i = 0; i <= N; i++) { const x = -L / 2 + L * i / N; s += L / N / (V0 * fart(Math.min(x, STRAND - 6)) / 713); TT[i] = s; } }
const reise = x => { const f = klem((x + L / 2) / L) * N, i = Math.min(N - 1, f | 0); return bl(TT[i], TT[i + 1], f - i); };
export const SISTE = reise(STRAND + 26), sted = t => { if (t <= 0) return -L / 2 + t * V0; let a = 0, b = N; while (b - a > 1) { const m = (a + b) >> 1; TT[m] < t ? a = m : b = m; } return -L / 2 + L * (a + klem((t - TT[a]) / (TT[b] - TT[a]))) / N; };
// Bølgen som funksjon av tida etter toppen: bratt foran, lang og slak bak, med en dal og en ny topp etterpå
const form = p => p < 0 ? Math.exp(-((p / .42) ** 2)) : 1.0 * Math.exp(-((p / .95) ** 2)) - .42 * klokke(p, 2.1, .55) + .55 * klokke(p, 3.5, .5);
export function lagKyst() {
  const G = new THREE.Group(), kyst = (x, z) => x - 7 * Math.sin(z / 38 + 1) - 3 * Math.sin(z / 17), stoy = rutenett((x, z) => ru(x * .03 + 4, z * .03, 4) - .5, -L / 2, L / 2, -B, 0, 280, 110), fin = rutenett((x, z) => ru(x * .11 + 4, z * .11 + 9, 3) - .5, -L / 2, L / 2, -B, 0, 280, 110);
  const g = (x, z) => { const k = kyst(x, z * myk(-200, 60, x)), q = k - STRAND; if (q < 0) return bunnY(k) + (stoy(x, z) * 9 * myk(0, 90, -q) + fin(x, z) * 3 * myk(0, 60, -q)) * myk(6, 40, -bunnY(k)); const aas = 62 * myk(44, 128, q + 24 * stoy(x, z) + 14 * Math.sin(z / 40)) ** 1.3; return 4.6 * myk(-2, 16, q) + 1.2 * myk(20, 60, q) + aas * (1 + .7 * stoy(x, z)) + fin(x, z) * (1.2 + .12 * aas); };
  const b = new Blokk({ l: L, b: B, dyp: 196, nx: 330, nz: 120, ns: 512, topp: g, flate: { gress: '#86a25a', skog: '#3c6a3a', sand: '#dcc793', bunn: '#9a8f6e' }, lagene: [{ a: '#b59a6e', b: '#9a8259', monster: 'sand', tett: .8 }, { a: '#8d8577', b: '#746d62', monster: 'gneis', tett: .7 }], lag(x, s, t, u) { const o = u[0][0]; u[1][0] = o - 5 - 4 * myk(-180, 60, x); u[1][1] = x; u[2][0] = -1e4; u[2][1] = x; } });
  // Havbunnen er sand og stein, ikke gress: aux gir sand under vann
  b.o.aux = (x, z, y, s, t, v) => { v[1] = y < 2.2 ? .9 : 0; v[0] = y < -14 ? .25 + .6 * myk(.42, .6, stoy(x, z) + .5) : 0; }; b.oppdater({ a: 0 }, 0, false); b.U.uSjo.value = -1e4;
  const h = felt(N, 2), bunn = felt(280, 105, (u, v) => g((u - .5) * L, (v - 1) * B)), vann = new Vann({ x0: -L / 2, x1: L / 2, z0: -B, z1: 0, nx: 900, nz: 60, bunn, h, dyp: 130, klar: 22, sikt: 15, tett: .88, grunn: '#3ea3b3', dypt: '#0f4873', smaa: .8, glans: .7, skum: .8, sideTett: .88, rygg: .35 }); G.add(b.G, vann.G);
  // Fiskelandsby med molo og båter
  const T = [], TAK = ['#55606b', '#6a5148', '#48566a', '#7a4f41', '#5a5f58'], VEGG = ['#efe7d8', '#e3d8c3', '#d9cbb2', '#f2ede3'], r = (i, k) => { const v = Math.sin(i * 91.7 + k * 37.3) * 43758.5; return v - Math.floor(v); }; for (let j = 0, n = 0; j < 3; j++) for (let i = 0; i < 9; i++, n++) { if (r(n, 1) < .12) continue; const z = -14 - i * 21 - 7 * r(n, 2), x = STRAND + 23 + j * 15 + 4 * r(n, 3) + 7 * Math.sin(z / 38 + 1); T.push({ type: 'hus', x, z, b: 9 + 3 * r(n, 4), d: 8 + 3 * r(n, 5), h: 8 + 2.4 * r(n, 6), rot: (r(n, 7) - .5) * .4 + (r(n, 8) < .5 ? 0 : Math.PI / 2), vegg: VEGG[n % 4], tak: TAK[(n * 3) % 5] }); }
  for (let i = 0; i < 130; i++) { const z = -4 - 202 * r(i, 11), x = STRAND + 64 + 42 * r(i, 12) + 7 * Math.sin(z / 38 + 1); T.push({ type: r(i, 13) < .6 ? 'tre' : 'lauv', x, z, b: 7 + 4 * r(i, 14), d: 7 + 4 * r(i, 14), h: 11 + 8 * r(i, 15), rot: 6 * r(i, 16), vegg: ['#2f5b35', '#3c6b3a', '#4d7a41'][i % 3], tak: '#5b4633' }); }
  const ting = new Ting(T, { vindu: [2.6, 2.6] }); ting.oppdater(b); G.add(ting.G);
  const molo = new Ting([{ type: 'boks', x: STRAND - 9, z: -66, b: 44, d: 5, h: 6.4, y: -3.6, vegg: '#a9a59b', tak: '#c4c0b6' }, { type: 'boks', x: STRAND - 29, z: -84, b: 5, d: 40, h: 6.4, y: -3.6, vegg: '#a9a59b', tak: '#c4c0b6' }]); molo.oppdater(b); G.add(molo.G);
  const BAAT = [...Array(7)].map((_, i) => ({ type: 'baat', x: STRAND - 9 - 13 * r(i, 21), z: -76 - 8 * i + 3 * r(i, 22), b: 9, d: 6, h: 5.4, y: 0, rot: r(i, 23) * 1.2 - .6, vegg: ['#f4f1e8', '#2f6f9f', '#f4f1e8', '#c8503a'][i % 4], tak: '#d8c9a6', i })), baater = new Ting(BAAT); G.add(baater.G); const fisk = new Ting([{ type: 'baat', x: -214, z: -46, b: 19, d: 13, h: 12, y: 0, rot: .25, vegg: '#f4f1e8', tak: '#c8503a' }]); G.add(fisk.G);
  let sist = -1;
  const A = { G, b, vann, L, B, g, reise, sted, form, bolge: 0, amp: 4.2,
    flate: (x, tid) => { const q = x > STRAND ? myk(STRAND + 40, STRAND, x) * .4 + .6 : 1; return A.amp * vekst(Math.min(x, STRAND - 8)) * q * form((tid - reise(x)) / 1.5); },
    /** tid: sekunder siden toppen gikk inn fra venstre (−3 er før den kommer) */
    tegn(t, tid) { vann.tid(t); if (tid !== sist) { sist = tid; fyllFelt(h, u => { const x = (u - .5) * L, e = A.flate(x, tid), k = myk(20, 130, x) * klem((form((tid - reise(x) + .25) / 1.5) - form((tid - reise(x) - .25) / 1.5)) * 0 + klokke(tid - reise(x), -.35, .3)); return [x > STRAND + 2 && e < 5 ? Math.min(e, -3) : e, k]; }); }
      const y = A.flate(-214, tid), dy = A.flate(-206, tid) - A.flate(-222, tid); fisk.oppdater(b, (v, o) => { o.y = y - 2.6 + .5 * Math.sin(t * 1.3); o.rz = Math.atan(dy / 16) + .03 * Math.sin(t * 1.1); o.rx = .05 * Math.sin(t * .9 + 1); });
      baater.oppdater(b, (v, o) => { const e = Math.max(A.flate(v.x, tid), b.hoyde(v.x, v.z) + .6), paa = A.flate(v.x, tid) > b.hoyde(v.x, v.z) + .6, inn = tid > reise(v.x) - .4 ? klem((tid - reise(v.x) + .4) / 2.2) : 0; o.x = inn * (20 + 9 * (v.i % 3)); o.y = Math.max(A.flate(v.x + o.x, tid), b.hoyde(v.x + o.x, v.z)) - (paa ? 1 : .2) + .25 * Math.sin(t * 1.7 + v.i); o.rx = inn * (.5 - .3 * (v.i % 4)) + .05 * Math.sin(t * 1.2 + v.i * 2); o.rz = inn * .35 * Math.sin(v.i * 2.1); void e; }); } };
  return A;
}
