/* Urtida: de eldste steinene i Finnmark, den første fjellkjeden i Sør-Norge og sletta den ble slitt ned til. */
import { Blokk, bl, klem, klokke, myk, ru, rutenett, rygger } from '../blokk3d/blokk.js?v=3';
import { Dotter } from '../blokk3d/roeyk.js?v=3';
import { engang } from '../trinn/samle.js?v=3';
import { slette } from './slette.js?v=3';
const mobil = innerWidth < 700, L = 560, B = 330, ROER = [[-120, -6, 1], [-62, -4, .7], [-176, -40, .8], [-96, -70, .9]];
/* Et mørkt hav med bare øyer. I snittet strømmer varmt, jernrikt vann ut av havbunnen, og jernet legger seg i striper. */
function urhav() {
  const N = [-L / 2, L / 2, -B, 0, mobil ? 200 : 320, mobil ? 100 : 160], oy = rutenett((x, z) => { const a = klokke(x, 150, 74) * klokke(z, -120, 78), c = klokke(x, 20, 30) * klokke(z, -250, 34), d = klokke(x, -210, 34) * klokke(z, -230, 40), e = klokke(x, 262, 50) * klokke(z, -20, 60); const q = Math.max(a, .62 * c, .58 * d, .68 * e); return 62 * myk(.1, .95, q) + q * (26 * rygger(x * .02, z * .02) + 12 * ru(x * .05, z * .05)) - 6 + 4 * (ru(x * .05, z * .05) - .5); }, ...N);
  const b = new Blokk({ l: L, b: B, dyp: 138, nx: N[4], nz: N[5], topp: (x, z, s) => { let h = oy(x, z) - 46; for (const [a, c, r] of ROER) { const d = Math.hypot(x - a, z - c); if (d < 20) h += 15 * r * Math.exp(-((d / 5.5) ** 2)); } return h; },
    lagene: [{ a: '#a8402f', b: '#454b58', monster: 'lag', tett: 4.2 }, { a: '#54464a', b: '#3c3136', monster: 'basalt' }, { a: '#a79a98', b: '#77696a', monster: 'gneis', tett: 1.2 }, { a: '#8e5d4b', b: '#6d4336', monster: 'mantel', kant: 2 }],
    lag(x, s, t, ut) { const h = ut[0][0]; ut[1][0] = h - 11 * s.jern * (1 - myk(-30, 60, x)) * (.8 + .4 * ru(x * .03, 1)) - .01; ut[2][0] = Math.min(ut[1][0], bl(-92, h - 1, myk(20, 92, x))); ut[3][0] = -112 + 5 * Math.sin(x * .02); ut[4][0] = -1e4; for (let i = 1; i < 5; i++) ut[i][1] = x; },
    hav: { topp: (x, z, s, t) => .9 * Math.sin(x * .05 + t * .9) + .7 * Math.sin(z * .07 - t * .7 + x * .02), dyp: 46, farge: '#25493f', snitt: .78, tett: .85 }, flate: { gress: '#77706a', skog: '#77706a', fjell: '#7d746f', fjell2: '#4f4946', sand: '#6b625c', bunn: '#3b3a36', klar: 7 } });
  b.U.uSkog.value = 0; b.U.uGrunt.value.set('#4f7f6a'); b.U.uDypt.value.set('#15302c'); b.vM.uniforms.uA.value.set('#5f9580'); b.vM.uniforms.uB.value.set('#173b38'); b.U.uSjo.value = 0; b.G.visible = false; return b;
}
export default async function (rigg, ctx, rot) {
  const M = rigg.motor(); let U, D, R; const LAST = { 10: async () => { U = urhav(); D = new Dotter(700); U.G.add(D.m); rot.add(U.G); }, 11: async () => { R = await slette(); rot.add(R.G); } }, klar = engang(LAST, () => ctx.be());
  const hav = { x: 4, y: -36, z: -96, d: mobil ? 690 : 720, az: -19, el: 19, fov: 30, bredt: 1.55 }, fj = { x: 6, y: -34, z: -120, d: mobil ? 720 : 760, az: -17, el: 25, fov: 30, bredt: 1.58 };
  let dyp = '', merk = false, under = false; const mx = innerWidth < 700 || innerHeight < 480 ? -165 : 150, mantelen = { id: 'mantel', t: 'Mantelen', p: () => R ? [mx, R.mantel(mx, ctx.s) - 15, 1] : null, klasse: 'navn' }; const prove = { id: 'granitt', t: '', p: () => R ? [-52, R.prove(ctx.s), 1] : null, d: [70, 40], klasse: 'pa' }, visProve = S => { if (!R || !merk) return; const h = R ? R.b.hoyde(-52, 0) : 0, km = Math.max(0, Math.round((h - R.prove(S)) * .25)), t = km ? `Granitt, ca. ${km} km nede` : 'Granitten er kommet til overflata'; if (t !== dyp) { dyp = t; prove.t = t; M.sett(under ? [prove, mantelen] : [prove]); } };
  return {
    s0: { jern: .2, kl: 0, sl: 0, hav: 0, slam: 0, is2: 0 }, klar,
    steg: [
      { t: 'De eldste steinene', p: 'Jorda er over halvannen milliard år gammel når de eldste steinene i Norge blir til. De aller eldste ligger i <b>Finnmark</b>. Sør-Norge finnes ikke ennå.\nHavet er fullt av jern fra varme kilder på bunnen. Jernet legger seg i striper og blir til <b>jernmalm</b>, som den ved Kirkenes.',
        s: { scene: 10, ma: 2900, klode: 0, jern: 1 }, spor: { ma: [0, 1300, 'ut', 0], jern: [1200, 7000, 'lin', .15] }, ms: 8200, k: hav, mms: 1900,
        m: [{ id: 'vann', t: 'Varmt, jernrikt vann', p: [-120, -14, 0], d: [-10, -66] }, { id: 'malm', t: 'Jernmalm', p: () => U ? [-214, U.hoyde(-214, 0) - 4, 1] : null, d: [26, 50] }, { id: 'land', t: 'Bart fjell, ingen planter', p: () => U ? [146, U.hoyde(146, -120), -120] : null, d: [10, -52] }] },
      { t: 'En glemt fjellkjede', p: 'For en milliard år siden ble Sør-Norge klemt sammen. Jordskorpa ble tykkere, og en bred fjellkjede reiste seg.\nDypt nede i fjellene størknet smeltet stein, <b>magma</b>, til <b>granitt</b>. Monolitten i Vigelandsparken er hogd ut av slik granitt.',
        s: { scene: 11, ma: 1000, kl: 1, sl: 0 }, spor: { scene: [0, 1], ma: [0, 1800], kl: [900, 6400, 'myk', 0], sl: [0, 1] }, ms: 7400, k: fj, mms: 5200, inn(c, { hopp }) { merk = under = false; dyp = ''; rigg.etter(hopp ? 50 : 5300, () => { merk = true; c.be(); }); } },
      { t: 'Slitt ned til en slette', p: 'Regn, frost og elver slet på fjellene i flere hundre millioner år. Jordskorpa flyter på den tunge, seige mantelen, omtrent som en båt. Når lasten på toppen blir borte, stiger den. Slik kom stein fra dypet helt opp til overflata. Den kaller vi <b>grunnfjell</b>.\nTil slutt var nesten hele Norge ei flat og bar slette.',
        s: { scene: 11, ma: 550, sl: 1, kl: 1 }, spor: { sl: [700, 8600, 'myk', 0], ma: [700, 8600, 'lin'] }, ms: 9600, k: { ...fj, y: -44, el: 27 }, inn(c) { merk = under = true; dyp = ''; rigg.etter(60, () => { dyp = ''; c.be(); }); } },
    ],
    vis(n) { if (U) U.G.visible = n === 10; R?.vis('urtid', n === 11); },
    scene(S, n, t, dt, K, i) {
      if (n === 10 && U) { M.skyggefelt(330, 0, 0, -140); M.lys({ az: -58, el: 24, styrke: 2.9, farge: '#ffd9b0', himmel: .95, hf: '#d9b79c', jf: '#2c2a2a' }); M.bakgrunn({ topp: '#4d3a3f', midt: '#d39a6e', bunn: '#141214', h: .54, sol: [.3, .66, .7] }); U.Uv.uHimmel.value.set('#d9a784'); U.oppdater({ jern: S.jern }, t, true);
        M.kamera(); for (const [j, [x, z, r]] of ROER.entries()) { if (z < -20) continue; const y0 = -31 + 13 * (r - .7); for (let q = 0; q < 26; q++) { const u = (q / 26 + t * .07 * (.8 + r * .3)) % 1, h = u * 34; D.legg(x + 5 * Math.sin(u * 5 + j + t * .4) * u + 10 * u * u, y0 + h, z + 6, 1.6 + 7.5 * u, .8 * (1 - u) * klem(u * 12), [.10, .07, .06], .9, 0, j * 31 + q); } } D.ferdig(M.kam, t); }
      if (n === 11 && R) { M.skyggefelt(330, 0, 0, -150); M.lys({ az: -60, el: 30, styrke: 3, farge: '#fff0dc', himmel: 1, hf: '#dfe2ea', jf: '#4b4038' }); M.bakgrunn({ topp: '#5f7f9d', midt: '#d7cdbd', bunn: '#15161b', h: .55 }); R.oppdater({ kl: S.kl, sl: S.sl, hav: S.hav, slam: S.slam, is: S.is2 }, t); visProve(S); }
    },
    lever: (S, n) => n === 10,
  };
}
