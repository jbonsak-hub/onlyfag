/* Norge for rundt 300–260 millioner år siden: Oslo sprekker, magmaen under vulkanene stivner, og rød sand blåser over Mjøsa. */
import { THREE } from '../blokk3d/motor.js?v=3';
import { fmt } from '../trinn/trinn.js?v=3';
import { engang } from '../trinn/samle.js?v=3';
import { bl, klem, myk } from '../blokk3d/blokk.js?v=3';
const mobil = innerWidth < 700, fa = new THREE.Color(), farge = (a, b, u) => '#' + new THREE.Color(a).lerp(fa.set(b), u).getHexString();
export default async function (rigg, ctx, rot) {
  const M = rigg.motor(), lager = {
    30: async () => (await import('./oslofeltet-rift.js?v=3')).rift(),
    31: async () => (await import('./oslofeltet-nordmarka.js?v=3')).nordmarka(),
    32: async () => (await import('./oslofeltet-ski.js?v=3')).ski(), // nærbildet som hører til steget i Nordmarka
    33: async () => (await import('./oslofeltet-orken.js?v=3')).orken(),
  }, SC = {}; let naer = null, kSist = null, dratt = false; // naer: viser vi skiløperen nå? null når steget nettopp er åpnet. kSist: kameraet i forrige bilde. dratt: eleven har dratt spaken bort fra skiløperen
  const klar = engang(lager, (o, n) => { SC[n] = o; rot.add(o.G); ctx.be(); if (n === 31) klar(32).catch(() => {}); });
  const h = (n, x, z, y = 0) => () => SC[n] ? [x, SC[n].hoyde(x, z) + y, z] : null;
  // INN: dit kameraet går på vei ned mot snøen. NAER: kameraet ved skisporet
  const INN = { x: 8, y: 6, z: 0, d: 190, el: 9 }, NAER = { x: 10, y: 22, z: -45, d: mobil ? 620 : 600, az: -12, el: 7.5, fov: 30, bredt: 1.3 };
  const steg = [
    { t: 'Oslo sprekker', p: 'For rundt 300 millioner år siden ble skorpa strukket til den sprakk der Oslo ligger i dag. Et langt belte sank ned, og lava fløt ut av sprekkene og la seg som et teppe.\nBeltet heter <b>Oslofeltet</b>.',
      s: { scene: 30, ma: 285, oT: 18, klode: 0 }, ms: 19400, spor: { klode: [0, 1900], oT: [1400, 18000, 'lin', 0], ma: [1400, 18000, 'lin'] }, k: { x: 22, y: -14, z: -140, d: mobil ? 860 : 880, az: -12, el: 23, fov: 30, bredt: 1.3 }, kms: 2600, m: [{ id: 'felt', t: 'Oslofeltet', p: () => ctx.s.oT > 3.6 ? h(30, 10, -150)() : null, d: [-20, -86] }, { id: 'lava', t: 'Lava', p: () => ctx.s.oT > 6.4 ? [66, -25, 1] : null, d: [70, 74] }] },
    { t: 'På ski i et magmakammer', p: 'Noen kilometer under vulkanene lå det store rom med magma. Der størknet den sakte til stein.\nSiden har regn, elver og is slitt bort rundt 4 kilometer berg. Går du på ski i Nordmarka nord for Oslo, går du inne i et gammelt <b>magmakammer</b>.',
      s: { scene: 31, ma: 270, ofast: 1, oslitt: 4, osno: 1, onaer: 1 }, ms: 18800, spor: { ma: [0, 10], ofast: [800, 4200, 'myk', 0], oslitt: [5200, 8000, 'myk', 0], osno: [11600, 2400, 'myk', 0], onaer: [15200, 3600, 'lin', 0] }, k: { x: 20, y: 24, z: -130, d: mobil ? 860 : 880, az: -13, el: 10, fov: 30, bredt: 1.3 }, kms: 2200, inn() { naer = null; dratt = false; },
      styr: [{ type: 'spill', navn: 'Slitt bort', var: 'oslitt', fra: 0, til: 4, sek: 8, vis: v => fmt(v, 1) + ' km' }],
      m: [{ id: 'nord', t: 'Nordmarka', p: () => ctx.s.oslitt > 3.6 && !naer ? h(31, 10, -150)() : null, d: [10, -80] }, { id: 'kammer', t: 'Magmakammer', p: () => ctx.s.ofast < .8 ? [-4, -20, 1] : null }, { id: 'fast', t: 'Størknet magma', p: () => naer ? [20, -84, 0] : ctx.s.ofast >= .8 ? [-4, -20, 1] : null }, { id: 'for', t: 'Bakken den gangen', p: () => ctx.s.oslitt > 1.2 && SC[31] && !naer ? [-150, SC[31].gammel(-150, 0), 1] : null, d: [-10, -34], klasse: 'navn' }] },
    { t: 'Ørken ved Mjøsa', p: 'For rundt 260 millioner år siden lå Norge like langt nord som Sahara ligger i dag. Her var det ørken, og vinden la opp røde sanddyner.\nSanden er blitt til stein, og den ligger fortsatt ved Brumunddal.',
      s: { scene: 33, ma: 260, odyne: 300 }, ms: 24000, spor: { ma: [0, 10], odyne: [0, 24000, 'lin', 0] }, k: { x: 14, y: -22, z: -130, d: mobil ? 820 : 850, az: -16, el: 17, fov: 30, bredt: 1.3 }, kms: 2200,
      m: [{ id: 'dyne', t: 'Sanddyner', p: h(33, 60, -120), d: [0, -84] }, { id: 'stein', t: 'Sandstein', p: [60, -48, 1] }] },
  ];
  return { s0: { oT: 0, ofast: 0, oslitt: 0, osno: 0, onaer: 0, odyne: 0 }, k0: steg[0].k, steg, klar: n => n === 31 && ctx.s.onaer > .5 ? Promise.all([klar(31), klar(32)]) : klar(n), // går man rett til sluttbildet, må skiløperen være lastet
    vis(n) { for (const k in SC) { const v = +k === n; if (n === 31 && (k === '31' || k === '32')) continue; if (!v && SC[k].G.visible) M.piler([]); SC[k].G.visible = v; } },
    lever: (S, n) => n === 33 || n === 31 && naer,
    scene(S, n, t) {
      const o = SC[n]; if (!o) return;
      if (n === 30) { const q = myk(3, 7, S.oT); M.skyggefelt(330, 0, -10, -150); M.lys({ az: bl(-52, -66, q), el: bl(40, 27, q), styrke: bl(3.5, 2.7, q), farge: farge('#fff0dc', '#ffd3a6', q), himmel: bl(1.2, .8, q), hf: '#cfe0f4', jf: '#6b5445' }); M.bakgrunn({ topp: farge('#3f6f96', '#2b3f58', q), midt: farge('#d8cfbd', '#d69f74', q), bunn: farge('#14222e', '#17141b', q), h: .56 }); o.oppdater({ T: S.oT }, t, M); }
      if (n === 31) {
        // Skiløperen vises bare når alt er slitt bort. Dras spaken tilbake, kommer blokka fram igjen, og når spaken er helt til høyre, går kameraet inn på nytt
        if (S.oslitt < 3.95) { if (S.onaer) { S.onaer = 0; dratt = true; } } else if (dratt) { dratt = false; ctx.sett({ onaer: 1 }, 3600, 'lin'); }
        const e = klem(S.oslitt / 3.95), N = SC[32], ny = !!N && S.onaer > .5; if (!N && naer === null && S.onaer > .5) { o.G.visible = false; return; } // gikk rett hit: vent på skiløperen
        if (naer !== null && ny !== naer) { const k = { ...M.k }; Object.assign(M.k, kSist); M.slipp(); M.kryss(700); rigg.merker(steg[1].m, 450); Object.assign(M.k, k); } // det gamle bildet fryses med det gamle kameraet
        S.ma = e > 0 ? 270 * (1 - e) : 270; M.k.y += 66 * (1 - e); M.k.el += 6 * (1 - e); M.k.d *= 1 + .07 * (1 - e);
        const bak = { topp: farge('#3b4f6c', '#3f77a8', e), midt: farge('#d3a784', '#d3e3ee', e), bunn: farge('#17161d', '#0f202e', e), h: .56 };
        if (ny) { const z = 1 - myk(.36, 1, S.onaer); Object.assign(M.k, NAER); M.k.d *= Math.exp(1.2 * z); M.k.y += 60 * z; M.k.el += 3 * z; M.skyggefelt(520, 60, 0, -260); M.lys({ az: -104, el: 21, styrke: 3.3, farge: '#ffe2bd', himmel: 1.25, hf: '#b9d2f2', jf: '#7d8ea6' }); M.bakgrunn(bak); N.oppdater(t); }
        else { const z = myk(0, .66, S.onaer), d = M.k.d; for (const [k, v] of Object.entries(INN)) M.k[k] = bl(M.k[k], v, z); M.k.d = d * (INN.d / d) ** z; M.skyggefelt(330, 0, 10, -160); M.lys({ az: -58, el: 30, styrke: 3.2, farge: '#ffe9cf', himmel: 1.1, hf: '#cfe0f4', jf: '#6b5a50' }); M.bakgrunn(bak); o.oppdater({ fast: S.ofast, km: 4 * e, vinter: S.osno * myk(.8, 1, e) }, t, M); }
        naer = ny; kSist = { ...M.k }; o.G.visible = !ny; if (N) N.G.visible = ny;
      }
      if (n === 33) { M.skyggefelt(320, 0, -10, -150); M.lys({ az: 84, el: 17, styrke: 3.6, farge: '#ffc98e', himmel: .95, hf: '#e9c8b4', jf: '#7a4a34' }); M.bakgrunn({ topp: '#7a6f7c', midt: '#eec197', bunn: '#1c1216', h: .56, sol: [.3, .62, .5] }); o.oppdater({ f: S.odyne }, t); }
    } };
}
