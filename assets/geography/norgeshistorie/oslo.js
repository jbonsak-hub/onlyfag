/* Oslofjorden og Romerike da isen smeltet og havet sto 221 meter høyere. Landet og satellittbildet er ekte. */
import { Blokk, bl, klem, myk, ru, rutenett } from '../blokk3d/blokk.js?v=3';
import { hentSted } from '../blokk3d/steder.js?v=3';
import { innsjoer } from './innsjo.js?v=3';
const L = 560, mobil = innerWidth < 700, OV = 6.5, RAD = Math.PI / 180;
/* Omtrent hvor mye høyere havet sto ved Oslo: [år siden, meter] */
const KURVE = [[0, 0], [1000, 5], [2000, 11], [3000, 19], [4000, 29], [5000, 40], [6000, 50], [7000, 62], [8000, 78], [9000, 105], [10000, 150], [10500, 175], [11000, 205], [11300, 221]];
export const havnivaa = aar => { for (let i = 1; i < KURVE.length; i++) if (aar <= KURVE[i][0]) { const [a, h] = KURVE[i - 1], [b, j] = KURVE[i]; return bl(h, j, (aar - a) / (b - a)); } return 221; };
export async function oslo() {
  const T = await hentSted('oslo'), K = L / T.l, B = T.b * K, m = K * OV / 1000, N = [-L / 2, L / 2, -B, 0, mobil ? 220 : 340, mobil ? 120 : 170];
  const sted = (lat, lon) => [(lon - T.lon) * 111.32 * Math.cos(lat * RAD) * K, -B / 2 - (lat - T.lat) * 111.2 * K], h0 = rutenett((x, z) => { const v = T.h(x / L + .5, 1 + z / B); return v < 2 ? -60 : v; }, ...N), leire = rutenett((x, z) => { const v = T.h(x / L + .5, 1 + z / B); return v < 2 ? 22 : 62 * (1 - myk(90, 215, v)) * (.55 + .7 * ru(x * .04, z * .04)); }, ...N), kant = rutenett((x, z) => 150 * (ru(x * .0115 + 5, 2) - .5) + 30 * (ru(x * .05, 7) - .5) + 9 * (ru(x * .05, z * .05) - .5), ...N); // iskanten går i buer
  const b = new Blokk({ l: L, b: B, dyp: 58, nx: N[4], nz: N[5], teppe: T.bilde, topp: (x, z, s) => (h0(x, z) - leire(x, z) * (1 - s.leire)) * m,
    lagene: [{ a: '#aeb5b0', b: '#8f9a9a', monster: 'lag', tett: 2.4 }, { a: '#c98a78', b: '#a8685c', monster: 'korn', tett: .8 }, { a: '#b98f83', b: '#8c6a66', monster: 'gneis', tett: 1.1 }], lag(x, s, t, ut) { const h = ut[0][0]; ut[1][0] = h - leire(x, 0) * s.leire * m - .01; ut[2][0] = x < -108 ? -1e3 : Math.min(ut[1][0], x < -101 ? bl(-60, h, (x + 108) / 7) : 1e3); for (const i of [1, 2, 3]) ut[i][1] = x; ut[3][0] = -1e4; },
    hav: { topp: (x, z, s) => s.hav * m, dyp: 12, farge: '#14567c', snitt: .78, tett: .85 }, is: { tykk: (x, z, s, t, h) => { const f = s.isz + kant(x, z), u = (f - z) / 190; return u <= 0 ? 0 : Math.max(0, (s.hav + 60 + 620 * Math.sqrt(klem(u))) * m - h); }, snitt: true }, flate: { sand: '#b3ada0', gress: '#8a9a5c', skog: '#4a7040', klar: 2.6, bunn: '#8f8d80' } });
  b.Uv.uSkum.value = .12; b.G.visible = false; await innsjoer(b, 'oslo', '#3b86a3'); let sist = null; return { b, G: b.G, B, m, sted,
    /** Stedet på bakken, eller null når det fortsatt ligger under isen. */
    punkt: (lat, lon, o = 0) => { const [x, z] = sted(lat, lon); return sist && sist.isz + kant(x, z) > z - 3 ? null : [x, b.hoyde(x, z) + o, z]; }, oppdater(s, t) { b.U.uSjo.value = s.hav * m; b.U.uTeppeA.value = s.sat; b.oppdater(sist = { hav: s.hav, leire: s.leire, isz: s.isz }, t); } };
}
