/* Sør-Norge i 3D med ekte terreng, fra før landet ble løftet og fram til i dag. Brukes i det første steget og gjennom hele Nytida.
   Snittet går langs 59,7° nord, fra Nordsjøen til Sverige. Høydene er tegnet 12 ganger for store, jordskorpa 2,5 ganger for tykk. */
import { Blokk, bl, klem, klokke, myk, ru, rutenett, rygger } from '../blokk3d/blokk.js?v=3';
import { hentSted } from '../blokk3d/steder.js?v=3';
const L = 560, mobil = innerWidth < 700; export const K = L / 640, OV = 12, B = 400 * K, m = K * OV / 1000, KM = K * 2.5; // enheter per km, per meter høyde og per km ned i skorpa
const RAD = Math.PI / 180;
/** Stedet på blokka for en breddegrad og lengdegrad. */
export const sted = (lat, lon) => { const a = 61.5 * RAD, b = lat * RAD, d = (lon - 7.5) * RAD, c = Math.acos(Math.sin(a) * Math.sin(b) + Math.cos(a) * Math.cos(b) * Math.cos(d)), k = c < 1e-6 ? 1 : c / Math.sin(c); return [6371 * K * k * Math.cos(b) * Math.sin(d), -B / 2 - 6371 * K * k * (Math.cos(a) * Math.sin(b) - Math.sin(a) * Math.cos(b) * Math.cos(d))]; };
/* Største verdi i et vindu, og så en myk utjevning: den gamle, rolige flata som dalene er gravd ned i */
function flate(H, n, k, r, s) {
  const gaa = (A, f) => { const U = new Float32Array(A.length); for (let j = 0; j < k; j++) for (let i = 0; i < n; i++) U[j * n + i] = f(A, i, j); return U; }, kl = (v, a) => v < 0 ? 0 : v > a ? a : v;
  const mx = gaa(gaa(H, (A, i, j) => { let v = -1e9; for (let q = -r; q <= r; q++) v = Math.max(v, A[j * n + kl(i + q, n - 1)]); return v; }), (A, i, j) => { let v = -1e9; for (let q = -r; q <= r; q++) v = Math.max(v, A[kl(j + q, k - 1) * n + i]); return v; });
  const W = Array.from({ length: 2 * s + 1 }, (_, q) => Math.exp(-(((q - s) / s * 2) ** 2) / 2)), W0 = W.reduce((a, b) => a + b), glatt = A => gaa(gaa(A, (A, i, j) => { let v = 0; for (let q = -s; q <= s; q++) v += A[j * n + kl(i + q, n - 1)] * W[q + s]; return v / W0; }), (A, i, j) => { let v = 0; for (let q = -s; q <= s; q++) v += A[kl(j + q, k - 1) * n + i] * W[q + s]; return v / W0; }); return glatt(mx);
}
const sokkel = x => 1 - myk(-196, -116, x); // 1 ute i Nordsjøen, 0 på land
const bokk = x => { const u = (x + 282) / 31, i = Math.floor(u), f = u - i; return (f < .9 ? f / .9 : (1 - f) / .1) * (1 - .25 * i % 2); }; // skråstilte blokker: slak side og bratt forkastning
let P, sist; const eiere = {};
export const norge = () => P ??= (async () => {
  const T = await hentSted('norge'), [n, k] = T.n, H = new Float32Array(T.H); for (let i = 0; i < H.length; i++) if (H[i] < 14 && H[i] > -30) H[i] = -260; // fjordene er for smale til å ha dyp i dataene
  const G = flate(H, n, k, 4, 7);
  const les = A => (x, z) => { const a = klem((x + L / 2) / L) * (n - 1), c = klem(1 + z / B) * (k - 1), p = Math.min(n - 2, a | 0), q = Math.min(k - 2, c | 0), f = a - p, w = c - q, i = q * n + p; return (A[i] * (1 - f) + A[i + 1] * f) * (1 - w) + (A[i + n] * (1 - f) + A[i + n + 1] * f) * w; };
  const ekte = les(H), jevn0 = les(G), X = [-L / 2, L / 2, -B, 0, 320, 160], jevn = rutenett((x, z) => { const v = jevn0(x, z); return v > 0 ? v * .86 + 60 * (ru(x * .05, z * .05) - .5) : Math.max(v, ekte(x, z)); }, ...X), real = rutenett(ekte, ...X), grunn = rutenett((x, z) => Math.sqrt(klem((jevn0(x, z) + 540) / 170)), ...X); // isen slutter der sokkelen stuper ned mot dyphavet
  // Resten av den gamle fjellkjeden: skarpe fjell oppå den rolige flata, høyest der landet er høyest. De ligger på skrå fra sørvest mot nordøst, slik kjeden gjorde.
  const gamle = rutenett((x, z) => { const v = jevn0(x, z); if (v <= 0) return 0; const a = (x - z * .55) * .017, c = (z + x * .55) * .012; return myk(40, 1000, v) * (200 + 3900 * rygger(a + .4 * ru(c * 2, a * 2), c + 4.3, 5) ** 1.15); }, ...X);
  // Iskappa begynner i høyfjellet og vokser til den dekker alt fra Sverige til kanten av sokkelen. Den er tykkest i øst. Formen er lik for alle punkter i et bilde, så den regnes ut én gang.
  let iN, iX, iZ, iA, iB, iH; const ujevn = rutenett((x, z) => (130 * m * (ru(x * .028, z * .05) - .5) + 1.2 * (ru(x * .11, z * .11) - .5)) * klem(grunn(x, z) * 2.5), ...X);
  const isflate = (x, z, i) => { if (i <= 0) return -1e4; if (i !== iN) { iN = i; const u = Math.pow(i, .8); iX = bl(36, 185, u); iZ = bl(-185, -240, u); iA = 1 / bl(40, 560, u); iB = 1 / bl(36, 560, u); iH = bl(1900, 3050, u); } const a = (x - iX) * iA, b = (z - iZ) * iB, q = 1 - a * a - b * b; return q > 0 ? iH * Math.sqrt(q) : -1e4; }, trykk = (x, z, i) => i <= 0 ? 0 : 620 * i * klem(isflate(x, z, i) / 2900);
  const hoyde = (x, z, s) => { const p = jevn(x, z), r = real(x, z), land = p > 0 ? p * bl(.3, 1, s.hev) + (s.gml && gamle(x, z) * s.gml) : p, v = bl(land, p > 0 ? Math.max(r, bl(-260, -1400, klem(s.grav * 4 - 2.4))) : r, s.grav); return (v - trykk(x, z, s.is)) * m; }; // de dype fjordene kommer til slutt, ellers ser de ut som svarte hull i dalene
  const b = new Blokk({ l: L, b: B, dyp: 126, nx: mobil ? 220 : 340, nz: mobil ? 100 : 180, teppe: T.bilde, topp: hoyde, aux: (x, z, y, s, t, v) => { if (s.gml > 0) v[0] = klem(s.gml * 9) * myk(500, 1700, gamle(x, z) * bl(.46, 1, s.gml) + 250 * (ru(x * .09, z * .09) - .5)); }, // bart fjell på de gamle toppene
    lagene: [{ a: '#a9b1af', b: '#8b9697', monster: 'lag', tett: 1.5 }, { a: '#d8d2bd', b: '#b9b199', monster: 'kalk', tett: 1.6 }, { a: '#3a3b42', b: '#24252b', monster: 'skifer' }, { a: '#e3c98f', b: '#c9a964', monster: 'sand' }, { a: '#b5674a', b: '#8f4a36', monster: 'sand' }, { a: '#54464a', b: '#3c3136', monster: 'basalt' }, { a: '#c98a78', b: '#a8685c', monster: 'korn', tett: .7 }, { a: '#8f9a86', b: '#6d7a70', monster: 'gneis', tett: 1.2 }, { a: '#b98f83', b: '#8c6a66', monster: 'gneis' }, { a: '#8e5d4b', b: '#6d4336', monster: 'mantel', kant: 2 }],
    lag(x, s, t, ut) {
      const h = ut[0][0], sk = sokkel(x), ned = trykk(x, 0, s.is) * m, y = -ned - 4 * sk, v = (i, d) => { ut[i][0] = Math.min(ut[i - 1][0], d); ut[i][1] = x; };
      const blokk = sk > 0 ? bokk(x) * 7 * klokke(x, -236, 46) : 0, topp = y - 16 * sk + blokk; // toppen av de skråstilte blokkene
      v(1, sk > .01 ? Math.min(h, y - 6.5 * sk) : h); v(2, sk > .01 ? Math.min(h, y - 11.5 * sk + blokk * .35) : h); v(3, sk > .01 ? Math.min(h, topp) : h); v(4, sk > .01 ? topp - 3.2 * sk : h); v(5, sk > .01 ? topp - 9.5 * sk : h);
      const o = klokke(x, 130, 15), of = Math.abs(x - 130) < 31 ? 1 : 0; v(6, h - 2.6 * of * klokke(x, 118, 13)); v(7, h - of * (2 + 17 * klokke(x, 138, 11)));
      v(8, h - 5.5 * myk(-112, -84, x) * (1 - myk(-26, 6, x)) * (.7 + .5 * ru(x * .03, 2)) - .01); v(9, -KM * bl(bl(24, 30, myk(-250, -110, x)), 39, klokke(x, 20, 105)) + KM * 3 * o - ned); ut[10][0] = -1e4; ut[10][1] = x;
    },
    hav: { topp: (x, z, s) => s.hav * m, dyp: 14, farge: '#124f78', snitt: .78, tett: .8 }, is: { tykk: (x, z, s, t, h) => { const e = isflate(x, z, s.is), g = grunn(x, z); if (e < 0 || g <= 0) return 0; return Math.max(0, ((e - 620 * s.is * klem(e / 2900)) * m - Math.max(h, s.hav * m - 30)) * g + (e > h / m ? ujevn(x, z) : 0)); }, snitt: true }, flate: { klar: 2.4, gress: '#72835a', skog: '#375a3b' } });
  // Grønt helt ned til stranda: her er landet så lavt at sandstripa ellers dekket halve Østlandet
  const M = b.landM, foer = M.onBeforeCompile; M.onBeforeCompile = (s, r) => { foer(s, r); s.fragmentShader = s.fragmentShader.replace('smoothstep(1.,3.6,y-uSjo+2.*(n2-.5))', 'smoothstep(.1,.75,y-uSjo+.5*(n2-.5))'); }; M.customProgramCacheKey = () => 'norge';
  b.U.uTeppeMin.value.set(-.5, .6); b.Uv.uSkum.value = 0; b.G.visible = false; const o = { b, G: b.G, sted, hoyde: (lat, lon) => { const [x, z] = sted(lat, lon); return [x, b.hoyde(x, z), z]; },
    /** Stedet der iskanten møter havet i nordvest, akkurat nå. */
    iskant() { for (let i = 0; i <= 80 && sist; i++) { const u = i / 80, x = bl(-250, -130, u), z = bl(-346, -226, u), h = b.hoyde(x, z), d = b.o.is.tykk(x, z, sist, 0, h); if (d > .4) return [x, Math.max(h + d, sist.hav * m), z]; } return null; }, vis(eier, paa) { eiere[eier] = paa; b.G.visible = Object.values(eiere).some(Boolean); },
    /** s: hev og grav 0–1, is 0–1, hav i meter, sat 0–1 (satellittbildet), gml 0–1 (rester av den gamle fjellkjeden oppå landet) */
    oppdater(s, t) { b.U.uSjo.value = s.hav * m; b.U.uTeppeA.value = s.sat; b.U.uSkog.value = s.skog ?? 1; b.oppdater(sist = { hev: s.hev, grav: s.grav, is: s.is, hav: s.hav, gml: s.gml || 0 }, t); } };
  return o;
})();
