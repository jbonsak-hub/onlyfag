/* Nytida etter at Atlanterhavet åpnet seg: det høye landet, isen, fjordene, landhevingen og Norge i dag. */
import { bl, klem, myk } from '../blokk3d/blokk.js?v=2';
import { fmt } from '../trinn/trinn.js?v=2';
import { engang } from '../trinn/samle.js?v=2';
import { norge } from './norge.js?v=2';
import { fjord } from './fjord.js?v=2';
import { havnivaa, oslo } from './oslo.js?v=2';
const mobil = innerWidth < 700, AAR = 11300;
/* Steder i siste steg: hva berget er, og når det ble til (millioner år siden) */
const STEDER = [
  { t: 'Galdhøpiggen', p: [61.636, 8.313], ma: 425, f: 'Berget på toppen ble skjøvet mer enn 300 kilometer hit da Norge og Grønland kolliderte.' },
  { t: 'Hornelen', p: [61.856, 5.247], ma: 395, f: 'Sand og grus som elver førte ned fra den gamle fjellkjeden. Lagene ble presset sammen til hardt fjell.' },
  { t: 'Gaustatoppen', p: [59.85, 8.65], ma: 1500, f: 'Sand fra ei strand uten planter og dyr. Noen steder i Telemark ser du fortsatt merkene etter bølgene.' },
  { t: 'Nordmarka', p: [60.12, 10.66], ma: 270, f: 'Størknet magma. Går du på ski her, går du inne i et gammelt magmakammer.' },
  { t: 'Brumunddal', p: [60.92, 10.98], ma: 260, f: 'Rød sandstein. Den er laget av sanddyner fra da Norge var ørken.' },
  { t: 'Slemmestad', p: [59.78, 10.49], ma: 500, f: 'Svart skifer med trilobitter. Den var havbunn da Norge lå langt sør på kloden.' },
  { t: 'Statfjord', p: [61.25, 1.85], ma: 150, f: 'Olje fra plankton som levde i havet her i dinosaurenes tid.' },
  { t: 'Sognefjorden', p: [61.12, 6.3], ma: 1, f: 'En gammel elvedal som isen har gjort over en kilometer dypere.' },
  { t: 'Gjerdrum', p: [60.06, 11.04], ma: .0105, f: 'Gammel havbunn. Leira kom opp av havet da landet steg. Noen steder har regnvann vasket ut saltet, og da kan leira plutselig bli flytende. Det heter kvikkleire.' },
];
export default async function (rigg, ctx, rot) {
  const M = rigg.motor(); let N, F, O, valgt = -1, paaPil = false; const grunn = { hev: 1, grav: 1, nis: 0, hav: 0, sat: 1, gml: 0, skog: 1 };
  const LAST = { 60: async () => { N = await norge(); rot.add(N.G); }, 61: async () => { F = await fjord(); rot.add(F.G); }, 62: async () => { O = await oslo(); rot.add(O.G); } }, klar = engang(LAST, () => ctx.be());
  const puls = u => klem(u - .5 * (1 - u) * (.5 - .5 * Math.cos(u * 37.7))), is = S => puls(klem(S.nis)); // isen kommer og går før den er størst
  const himmel = { topp: '#2f6593', midt: '#a9cbe0', bunn: '#0c1d2b', h: .56 }, kald = { topp: '#39618a', midt: '#c3d6e4', bunn: '#0c1a28', h: .56 };
  const fra = (v, ms) => { for (const k in v) ctx.s[k] = v[k][0]; ctx.sett(Object.fromEntries(Object.entries(v).map(([k, x]) => [k, x[1]])), ms); };
  const pkt = (la, lo, o = 0) => () => { if (!N) return null; const p = N.hoyde(la, lo); p[1] += o; return p; }, oversikt = { x: 14, y: -22, z: -156, d: mobil ? 720 : 790, az: -16, el: 40, fov: 30, bredt: 1.62 };
  const fjK = { x: 10, y: -12, z: -140, d: mobil ? 730 : 760, az: -7, el: 31, fov: 30, bredt: 1.65 }, osK = { x: 12, y: -8, z: -180, d: mobil ? 760 : 800, az: -9, el: 41, fov: 30, bredt: 1.6 };
  const velg = i => { if (!N) return; valgt = i; const s = STEDER[i]; ctx.sett({ ma: s.ma }, 1600); ctx.styr(); M.sett(merker()); const [x, , z] = N.hoyde(...s.p); ctx.flytt({ ...oversikt, x: bl(0, x, .75), z: bl(-150, z, .8) - 10, d: oversikt.d * .7, y: -10 }, 1500); };
  const merker = () => STEDER.map((s, i) => (mobil || innerHeight < 480) && i !== valgt ? { id: 'p' + i, t: '', p: pkt(...s.p), klasse: 'prikk' } : ({ id: 's' + i, t: s.t, p: pkt(...s.p), d: [[-64, -34], [-54, -30], [-30, 34], [-4, -46], [52, -26], [-16, 42], [10, -44], [-58, 26], [60, 6]][i], klasse: i === valgt ? 'pa' : '' }));
  return {
    s0: { ...grunn, fg: 0, fis: 0, ffront: 0, fsjo: 0, fsat: 0, tid: 0 }, klar,
    steg: [
      { t: 'Hvorfor er Norge så høyt?', p: 'Mange forskere mener at landet var slitt ned og ble <b>løftet på nytt</b> etter at Atlanterhavet åpnet seg. Andre mener at fjellene <b>aldri ble helt borte</b>.\nUansett begynte elver å grave daler i det høye landet.',
        s: { ...grunn, scene: 60, ma: 5, klode: 0, hev: 1, grav: .42, sat: 0 }, spor: { hev: [900, 4200, 'myk', 0], grav: [3600, 3600, 'myk', 0], ma: [0, 7000, 'myk', 30], sat: [0, 1], gml: [0, 1] }, ms: 7200, k: { ...oversikt, el: 31, az: -14 }, mms: 2600,
        m: [{ id: 'flate', t: 'Gammel, rolig flate', p: pkt(61.15, 8.9), d: mobil ? [-46, -46] : [30, -56] }],
        styr: [{ type: 'valg', navn: 'Vis', verdi: 0, alt: [{ t: 'Løftet på nytt', v: 0 }, { t: 'Aldri helt borte', v: 1 }], sett: v => v ? fra({ hev: [1, 1], gml: [1, 0], grav: [0, .42], ma: [60, 5] }, 6500) : fra({ hev: [0, 1], gml: [0, 0], grav: [0, .42], ma: [30, 5] }, 6500) }] },
      { t: 'Hele landet under is', p: 'For 2,6 millioner år siden ble klimaet kaldere. Siden har isen kommet og gått, kanskje <b>40–50 ganger</b>.\nFor 20 000 år siden lå den over hele Norge og langt ut i havet. Den var tykkest over Sverige, opptil tre kilometer. Vekten presset landet flere hundre meter ned.',
        s: { scene: 60, ma: .02, nis: 1, hav: -120, grav: .8, hev: 1, gml: 0 }, spor: { nis: [600, 9000, 'lin', 0], ma: [600, 9000, 'ut', 2.6], hav: [5200, 4400], grav: [600, 9000] }, ms: 9600, k: { ...oversikt, el: 34, az: -24 }, mms: 7600,
        m: [{ id: 'is', t: 'Isen er tykkest i øst', p: pkt(61.6, 11.2, 14), d: [-30, -50] }, { id: 'kant', t: 'Iskanten ute i havet', p: pkt(62.6, 3.0, 4), d: [-6, -44] }] },
      { t: 'Isen graver fjordene', p: 'Her rant det ei elv i en dal formet som en V. Isen samlet seg i dalen, og der gled den fortest. Stein som satt fast under isen, skrapte berget dypere for hver istid.\nDa isen smeltet, rant havet inn. En druknet isdal heter en <b>fjord</b>. Dette er Sognefjorden, 1303 meter dyp.',
        s: { scene: 61, ma: .011, fg: 1, fis: 1, ffront: 1, fsjo: 1, fsat: 1 }, spor: { scene: [0, 1], ma: [1200, 11000, 'lin', 2.6], fis: [1400, 2600, 'myk', 0], fg: [3600, 5000, 'myk', 0], ffront: [9000, 3400, 'myk', 0], fsjo: [8600, 400, 'lin', 0], fsat: [11600, 1800, 'myk', 0] }, ms: 13400, k: fjK, mms: 700, inn(c, { hopp, tilbake }) { if (hopp || tilbake) return; rigg.etter(1900, () => c.flytt({ el: 13, y: -2, z: -60, d: fjK.d * .9, az: -4 }, 2600)); rigg.etter(9300, () => c.flytt(fjK, 3600)); },
        m: [{ id: 'v', t: 'Elvedal', p: () => F && ctx.s.fis < .15 ? [F.midt(-30), F.b.hoyde(F.midt(-30), -30), -30] : null, d: [30, -74] }, { id: 'u', t: 'Dalen blir dypere', p: () => F && ctx.s.fg > .25 && ctx.s.ffront < .4 ? [F.midt(0), F.b.hoyde(F.midt(0), 0) + 2, 1] : null, d: [70, 34] }, { id: 'f', t: '1303 meter dypt', p: () => F && ctx.s.ffront > .9 ? [F.midt(0), F.b.hoyde(F.midt(0), 0) + 2, 1] : null, d: [84, 30] }] },
      { t: 'Landet stiger opp av havet', p: 'Isen smeltet, og havet fulgte etter. Ved Oslo sto det <b>221 meter høyere</b> enn i dag, for isen hadde presset landet ned. Så steg landet opp igjen. Det stiger fortsatt, rundt en halv centimeter i året i Oslo.\nDra i spaken. Da isen smeltet, lå Gjerdrum på havbunnen, mens høydene i Nordmarka stakk opp. Leira fra den gamle havbunnen er i dag noe av den beste matjorda på Østlandet.',
        s: { scene: 62, tid: AAR, ma: 0 }, spor: { scene: [0, 1], tid: [1600, 13000, 'lin', 0] }, ms: 14600, k: osK, mms: 1500,
        m: [{ id: 'by', t: 'Oslo', p: () => O && O.punkt(59.913, 10.745), d: [-46, -50], klasse: 'sted' }, { id: 'gj', t: 'Gjerdrum', p: () => O && O.punkt(60.06, 11.04), d: [36, -44] }, { id: 'no', t: 'Nordmarka', p: () => O && O.punkt(60.06, 10.6), d: [-30, -40] }],
        styr: [{ type: 'spill', navn: 'Havnivå', var: 'tid', fra: 0, til: AAR, steg: 50, sek: 13, vis: v => v > AAR - 40 ? 'som i dag' : `${fmt(Math.round(havnivaa(AAR - v)))} meter høyere` }] },
      { t: 'Hva har du under føttene?', p: 'Hele historien ligger i berget. Trykk på et sted.', igjen: false,
        s: { ...grunn, scene: 60, ma: 0 }, spor: { scene: [0, 1], sat: [0, 1], hev: [0, 1], grav: [0, 1], nis: [0, 1], hav: [0, 1] }, k: { ...oversikt, az: -10, el: 45 }, mms: 700, inn() { valgt = -1; ctx.styr(); rigg.etter(700, () => { M.sett(merker()); ctx.be(); }); },
        trykk(c, x, y) { if (!N) return; let b = 46, v = -1; STEDER.forEach((s, i) => { const p = M.punkt(N.hoyde(...s.p)), d = Math.hypot(p[0] - x, p[1] - y); if (d < b) { b = d; v = i; } }); if (v >= 0) velg(v); },
        styr: () => [{ type: 'valg', verdi: valgt, alt: STEDER.map((s, i) => ({ t: s.t, v: i })), sett: velg }, { type: 'html', klasse: 'stedtekst', html: valgt < 0 ? '' : `<p><b>${STEDER[valgt].t}</b> ${STEDER[valgt].f}</p>` }] },
    ],
    vis(n) { N?.vis('isen', n === 60); if (F) F.G.visible = n === 61; if (O) O.G.visible = n === 62; },
    scene(S, n, t, dt, K, i) {
      if (n === 60 && N) { const v = is(S), f = klem(v * 1.6); M.skyggefelt(330, 0, 0, -150); M.lys({ az: -62, el: bl(34, 30, f), styrke: bl(3, 2.9, f), himmel: bl(1.05, 1.15, f), hf: '#cfe3ff', jf: '#4b4640' }); M.bakgrunn(f > .5 ? kald : himmel); N.oppdater({ hev: S.hev, grav: S.grav, is: v, hav: S.hav * v, sat: S.sat, gml: S.gml, skog: S.skog * (1 - f) }, t); }
      if (n === 61 && F) { M.skyggefelt(330, 0, 0, -170); M.lys({ az: -70, el: 36, styrke: 3, himmel: 1.1, hf: '#d3e5ff', jf: '#4b4640' }); M.bakgrunn(S.fis > .4 && S.ffront < .6 ? kald : himmel); F.b.U.uSkog.value = 1 - klem(S.fis * 2) + S.fsat; F.oppdater({ g: S.fg, is: S.fis, front: S.ffront, sjo: S.fsjo, sat: S.fsat }, t); const a = klem((S.fis - .8) * 5) * (1 - klem(S.ffront * 6)); M.piler(a > .01 ? [-230, -130, -30].map((z, j) => { const q = z + ((t * 16 + j * 33) % 100) - 20, x = F.midt(q); return { p: [x, F.b.hoyde(x, q) + F.b.isMesh.visible * 0 + 46 - 8 * klem(-q / F.B), q], r: 180, l: 52, b: 11, farge: '#1f6fb8', a: a * klem((q + 250) / 30) * klem((10 - q) / 30) }; }) : []); paaPil = true; } else if (paaPil) { paaPil = false; M.piler([]); }
      if (n === 62 && O) { const aar = AAR - S.tid; if (i === 3) S.ma = aar / 1e6; M.skyggefelt(330, 0, 0, -190); M.lys({ az: -60, el: 36, styrke: 2.9, himmel: 1.1, hf: '#d3e5ff', jf: '#4b4640' }); M.bakgrunn(aar > 10800 ? kald : himmel); O.b.U.uSkog.value = myk(10900, 9500, aar); O.oppdater({ hav: havnivaa(aar), leire: myk(11300, 10300, aar), isz: bl(-150, -O.B - 90, klem((AAR - aar) / 320)), sat: bl(.25, 1, myk(10800, 3000, aar)) }, t); }
    },
    lever: (S, n) => n === 61 && S.fsjo > 0 || n === 62,
  };
}
