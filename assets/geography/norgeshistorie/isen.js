/* Nytida etter at Atlanterhavet åpnet seg: det høye landet, isen, fjordene, landhevingen og Norge i dag. */
import { THREE } from '../blokk3d/motor.js?v=3';
import { bl, klem, myk } from '../blokk3d/blokk.js?v=3';
import { fmt, skala } from '../trinn/trinn.js?v=3';
import { engang } from '../trinn/samle.js?v=3';
import { norge } from './norge.js?v=3';
import { fjord } from './fjord.js?v=3';
import { havnivaa, oslo } from './oslo.js?v=3';
import { tidstekst } from './tid.js?v=3';
const mobil = innerWidth < 700, AAR = 11300;
/* Steder i siste steg: hva berget er, og når det ble til (millioner år siden). n står under navnet når stedet er valgt, så det er klart hva tida øverst gjelder. */
const STEDER = [
  { t: 'Galdhøpiggen', p: [61.636, 8.313], ma: 425, n: 'Skjøvet hit', f: 'Berget på toppen ble skjøvet mer enn 300 kilometer hit da Norge og Grønland kolliderte.' },
  { t: 'Hornelen', p: [61.856, 5.247], ma: 395, n: 'Sand og grus', f: 'Sand og grus som elver førte ned fra den gamle fjellkjeden. Lagene ble presset sammen til hardt fjell.' },
  { t: 'Gaustatoppen', p: [59.85, 8.65], ma: 1500, n: 'Strand', f: 'Sand fra ei strand uten planter og dyr. Noen steder i Telemark ser du fortsatt merkene etter bølgene.' },
  { t: 'Nordmarka', p: [60.12, 10.66], ma: 270, n: 'Magma', f: 'Størknet magma. Går du på ski her, går du inne i et gammelt magmakammer.' },
  { t: 'Brumunddal', p: [60.92, 10.98], ma: 260, n: 'Ørken', f: 'Rød sandstein. Den er laget av sanddyner fra da Norge var ørken.' },
  { t: 'Slemmestad', p: [59.78, 10.49], ma: 500, n: 'Havbunn', f: 'Svart skifer med trilobitter. Den var havbunn da Norge lå langt sør på kloden.' },
  { t: 'Statfjord', p: [61.25, 1.85], ma: 150, n: 'Plankton i havet', f: 'Olje fra plankton som levde i havet her i dinosaurenes tid.' },
  { t: 'Sognefjorden', p: [61.12, 6.3], ma: 1, n: 'Isen gravde her', f: 'En gammel elvedal som isen har gjort over en kilometer dypere.' },
  { t: 'Gjerdrum', p: [60.06, 11.04], ma: .0105, n: 'Havbunn', f: 'Gammel havbunn. Leira kom opp av havet da landet steg. Noen steder har regnvann vasket ut saltet, og da kan leira plutselig bli flytende. Det heter kvikkleire.' },
];
export default async function (rigg, ctx, rot) {
  const M = rigg.motor(); let N, F, O, valgt = -1, navn = '', paaPil = false; const grunn = { hev: 1, grav: 1, nis: 0, hav: 0, sat: 1, gml: 0, skog: 1 };
  const LAST = { 60: async () => { N = await norge(); rot.add(N.G); }, 61: async () => { F = await fjord(); rot.add(F.G); }, 62: async () => { O = await oslo(); rot.add(O.G); } }, klar = engang(LAST, () => ctx.be());
  const puls = u => klem(u - .5 * (1 - u) * (.5 - .5 * Math.cos(u * 37.7))), is = S => puls(klem(S.nis)); // isen kommer og går før den er størst
  /* Himmelen over landet: 0 = mild, 1 = kald. Fargen glir, så bildet ikke blinker når isen kommer og går. */
  const fa = new THREE.Color(), fb = new THREE.Color(), farge = (a, b, u) => '#' + fa.set(a).lerp(fb.set(b), u).getHexString(), luft = u => M.bakgrunn({ topp: farge('#2f6593', '#39618a', u), midt: farge('#a9cbe0', '#c3d6e4', u), bunn: farge('#0c1d2b', '#0c1a28', u), h: .56 });
  const pkt = (la, lo, o = 0) => () => { if (!N) return null; const p = N.hoyde(la, lo); p[1] += o; return p; }, oversikt = { x: 14, y: -22, z: -156, d: mobil ? 720 : 790, az: -16, el: 40, fov: 30, bredt: 1.62 };
  /* De to forklaringene i «Hvorfor er Norge så høyt?»: 0 = slitt flatt og løftet på nytt, 1 = rester av den gamle fjellkjeden */
  const hoydenavn = v => [{ id: 'flate' + v, t: v ? 'Rester av den gamle fjellkjeden' : 'Gammel, rolig flate', p: v ? pkt(61.5, 8.3) : pkt(61.15, 8.9), d: mobil ? [-46, -46] : v ? [20, -64] : [30, -56] }];
  const forklaring = v => { rigg.nyttSteg(); M.slipp(); M.kryss(600); const [a, b] = v ? [{ hev: 1, gml: 1, grav: 0, ma: 60 }, { gml: .16, grav: .42, ma: 5 }] : [{ hev: 0, gml: 0, grav: 0, ma: 30 }, { hev: 1, grav: .42, ma: 5 }]; ctx.sett(a); rigg.etter(1000, () => ctx.sett(b, 6200)); rigg.merker(hoydenavn(v), v ? 700 : 2400); };
  const fjK = { x: 10, y: -12, z: -140, d: mobil ? 730 : 760, az: -7, el: 31, fov: 30, bredt: 1.65 }, osK = { x: 12, y: -8, z: -180, d: mobil ? 760 : 800, az: -9, el: 41, fov: 30, bredt: 1.6 };
  /* Siste steg: navnene på stedene. Kameraet går bare litt nærmere det valgte stedet, så resten av landet fortsatt er med. Navn som ville havnet under kloden, tida eller kortet, tones bort. */
  const KI = { ...oversikt, az: -10, el: 45 }, D = [[-64, -34], [-54, -30], [-30, 34], mobil ? [-84, -36] : [-42, -36], mobil ? [-100, -34] : [-44, -34], [-16, 42], [10, -44], [-58, 26], mobil ? [-30, 42] : [60, 6]], smaa = mobil || innerHeight < 480, siden = ma => tidstekst(ma).join(' ');
  /* Skiltet til det valgte stedet er bredere. Da glir det til en egen plass, så det ikke dekker punktet sitt eller navnene rundt. Navn som likevel ville ligget under, tones bort. */
  const DV = D.map((d, i) => !mobil && { 2: [-54, 36], 3: [-30, -38], 5: [24, 42], 8: [102, -30] }[i] || d), plass = D.map(d => [...d]); let forrige = -1, byttet = -1e9;
  const glid = () => { const u = ctx.rolig.matches ? 1 : myk(0, 320, performance.now() - byttet), f = skala() / (M.sk || 1); plass.forEach((p, i) => { const v = i === valgt ? u : i === forrige ? 1 - u : 0; p[0] = bl(D[i][0], DV[i][0], v) * f; p[1] = bl(D[i][1], DV[i][1], v) * f; }); }; // f: avstanden følger størrelsen på skiltet, også på storskjerm
  const boks = i => { const s = STEDER[i], q = skala(), [v, , h] = M.fri, [x, y] = M.punkt(N.hoyde(...s.p)), pa = i === valgt, d = (pa ? DV : D)[i], b = (Math.max(s.t.length * 3.9, pa ? (s.n + siden(s.ma)).length * 2.9 + 15 : 0) + 12) * q; return [klem(x + d[0] * q, v + b + 8, M.W - h - b - 8), y + d[1] * q, b, (pa ? 20 : 14) * q]; }; // midten, halve bredden og halve høyden
  const velg = i => { if (!N) return; if (i !== valgt) { forrige = valgt; byttet = performance.now(); } valgt = i; const s = STEDER[i], [x, , z] = N.hoyde(...s.p); ctx.sett({ ma: s.ma }, 1600); ctx.styr(); navngi(); ctx.flytt({ ...KI, x: bl(KI.x, x, .24), z: bl(KI.z, z, .3), d: KI.d * .87, y: -18 }, 1500); };
  const skjult = (s, i) => { const q = skala(), [v, t, h, b] = M.fri, [x, y] = M.punkt(N.hoyde(...s.p)), w = smaa ? 8 : (s.t.length * 4.3 + 14) * q; if (x < v || x > M.W - h || y < t || y > M.H - b) return true; const X = Math.min(M.W - h - 8, (smaa ? x : x + D[i][0] * q) + w), Y = (smaa ? y : y + D[i][1] * q) - 14 * q; return X > M.W - (smaa ? 112 : 172 * q) && Y < (smaa ? 212 : 292 * q); };
  const navngi = () => { glid(); const V = valgt >= 0 && !smaa && boks(valgt), under = i => { const b = boks(i); return Math.abs(b[0] - V[0]) < b[2] + V[2] && Math.abs(b[1] - V[1]) < b[3] + V[3]; }, bort = STEDER.map((s, i) => i !== valgt && (skjult(s, i) || V && under(i))), nye = valgt + bort.join(); if (nye === navn) return; navn = nye;
    M.sett(STEDER.map((s, i) => bort[i] ? null : smaa && i !== valgt ? { id: 'p' + i, t: '', p: pkt(...s.p), klasse: 'prikk' } : { id: 's' + i, t: i === valgt ? `${s.t}<small style="color:#4a3a0c">${s.n} for ${siden(s.ma)}</small>` : s.t, p: pkt(...s.p), d: plass[i], klasse: i === valgt ? 'pa' : '' }).filter(Boolean));
    STEDER.forEach((s, i) => M.merker.get('s' + i)?.el.classList.toggle('pa', i === valgt)); };
  return {
    s0: { ...grunn, fg: 0, fis: 0, ffront: 0, fsjo: 0, fsat: 0, tid: 0 }, klar,
    steg: [
      { t: 'Hvorfor er Norge så høyt?', p: 'Mange forskere mener at landet var slitt ned og ble <b>løftet på nytt</b> etter at Atlanterhavet åpnet seg. Andre mener at fjellene <b>aldri ble helt borte</b>.\nUansett begynte elver å grave daler i det høye landet.',
        s: { ...grunn, scene: 60, ma: 5, klode: 0, hev: 1, grav: .42, sat: 0 }, spor: { hev: [900, 4200, 'myk', 0], grav: [3600, 3600, 'myk', 0], ma: [0, 7000, 'myk', 30], sat: [0, 1], gml: [0, 1] }, ms: 7200, k: { ...oversikt, el: 31, az: -14 }, mms: 2600,
        m: hoydenavn(0),
        styr: [{ type: 'valg', navn: 'Vis', verdi: 0, alt: [{ t: 'Løftet på nytt', v: 0 }, { t: 'Aldri helt borte', v: 1 }], sett: forklaring }] },
      { t: 'Hele landet under is', p: 'For 2,6 millioner år siden ble klimaet kaldere. Siden har isen kommet og gått, kanskje <b>40–50 ganger</b>.\nFor 20 000 år siden lå den over hele Norge og langt ut i havet. Den var tykkest over Sverige, opptil tre kilometer. Vekten presset landet flere hundre meter ned.',
        s: { scene: 60, ma: .02, nis: 1, hav: -120, grav: .8, hev: 1, gml: 0 }, spor: { nis: [600, 9000, 'lin', 0], ma: [600, 9000, 'ut', 2.6], hav: [5200, 4400], grav: [600, 9000] }, ms: 9600, k: { ...oversikt, el: 34, az: -24, ...mobil && { x: -22, d: 790 } }, mms: 7600,
        m: [{ id: 'is', t: 'Isen er tykkest i øst', p: pkt(61.6, 11.2, 14), d: [mobil ? -56 : -30, -50] }, { id: 'kant', t: 'Iskanten ute i havet', p: () => N && N.iskant(), d: [-30, mobil ? -40 : -54] }] },
      { t: 'Isen graver fjordene', p: 'Her rant det ei elv i en dal formet som en V. Isen samlet seg i dalen, og der gled den fortest. Stein som satt fast under isen, skrapte berget dypere for hver istid.\nDa isen smeltet, rant havet inn. En druknet isdal heter en <b>fjord</b>. Dette er Sognefjorden, 1303 meter dyp.',
        s: { scene: 61, ma: .011, fg: 1, fis: 1, ffront: 1, fsjo: 1, fsat: 1 }, spor: { scene: [0, 1], ma: [1600, 8400, 'lin', 2.6], fis: [1700, 4300, 'myk', 0], fg: [5300, 4500, 'myk', 0], ffront: [10000, 3400, 'myk', 0], fsjo: [9700, 300, 'lin', 0], fsat: [12700, 1800, 'myk', 0] }, ms: 14500, k: fjK, mms: 700, inn(c, { hopp, tilbake }) { if (hopp || tilbake) return; rigg.etter(4300, () => c.flytt({ el: 13, y: -2, z: -60, d: fjK.d * .9, az: -4 }, 2600)); rigg.etter(10300, () => c.flytt(fjK, 3600)); },
        m: [{ id: 'v', t: 'Elvedal', p: () => F && ctx.s.fis < .3 ? [F.elv(-30), F.b.hoyde(F.elv(-30), -30), -30] : null, d: [44, -74] }, { id: 'u', t: 'Dalen blir dypere', p: () => F && ctx.s.fg > .25 && ctx.s.ffront < .06 ? [F.midt(0), F.b.hoyde(F.midt(0), 0) + 2, 1] : null, d: [70, 34] }, { id: 'f', t: '1303 meter dypt', p: () => F && ctx.s.ffront > .9 ? [F.midt(0), F.b.hoyde(F.midt(0), 0) + 2, 1] : null, d: [84, 30] }] },
      { t: 'Landet stiger opp av havet', p: 'Isen smeltet, og havet fulgte etter. Ved Oslo sto det <b>221 meter høyere</b> enn i dag, for isen hadde presset landet ned. Så steg landet opp igjen. Det stiger fortsatt, rundt en halv centimeter i året i Oslo.\nDra i spaken. Da isen smeltet, lå Gjerdrum på havbunnen, mens høydene i Nordmarka stakk opp. Leira fra den gamle havbunnen er i dag noe av den beste matjorda på Østlandet.',
        s: { scene: 62, tid: AAR, ma: 0 }, spor: { scene: [0, 1], tid: [1500, 13500, 'inn', 0] }, ms: 15000, k: osK, mms: 1500,
        m: [{ id: 'by', t: 'Oslo', p: () => O && O.punkt(59.913, 10.745), d: mobil ? [54, 30] : [-46, -50], klasse: 'sted' }, { id: 'gj', t: 'Gjerdrum', p: () => O && O.punkt(60.06, 11.04), d: [36, -44] }, { id: 'no', t: 'Nordmarka', p: () => O && O.punkt(60.06, 10.6), d: [-30, -40] }],
        styr: [{ type: 'spill', navn: 'Havnivå', var: 'tid', fra: 0, til: AAR, steg: 50, sek: 13, vis: v => v > AAR - 40 ? 'som i dag' : `${fmt(Math.round(havnivaa(AAR - v)))} meter høyere` }] },
      { t: 'Hva har du under føttene?', p: 'Hele historien ligger i berget. Trykk på et sted.', igjen: false,
        s: { ...grunn, scene: 60, ma: 0 }, spor: { scene: [0, 1], sat: [0, 1], hev: [0, 1], grav: [0, 1], nis: [0, 1], hav: [0, 1] }, k: KI, mms: 700, inn(c, { hopp }) { valgt = forrige = -1; navn = null; c.styr(); rigg.etter(hopp ? 0 : 700, () => { navn = ''; c.be(); }); },
        trykk(c, x, y) { if (!N) return; let b = 46, v = -1; STEDER.forEach((s, i) => { const p = M.punkt(N.hoyde(...s.p)), d = Math.hypot(p[0] - x, p[1] - y); if (d < b) { b = d; v = i; } }); if (v >= 0) velg(v); },
        styr: () => [{ type: 'valg', verdi: valgt, alt: STEDER.map((s, i) => ({ t: s.t, v: i })), sett: velg }, { type: 'html', klasse: 'stedtekst', html: valgt < 0 ? '' : `<p><b>${STEDER[valgt].t}</b> ${STEDER[valgt].f}</p>` }] },
    ],
    vis(n) { N?.vis('isen', n === 60); if (F) F.G.visible = n === 61; if (O) O.G.visible = n === 62; },
    scene(S, n, t, dt, K, i) {
      if (n === 60 && N) { const v = is(S), f = klem(v * 1.6); M.skyggefelt(330, 0, 0, -150); M.lys({ az: -62, el: bl(34, 30, f), styrke: bl(3, 2.9, f), himmel: bl(1.05, 1.15, f), hf: '#cfe3ff', jf: '#4b4640' }); luft(myk(0, 1, f)); N.oppdater({ hev: S.hev, grav: S.grav, is: v, hav: S.hav * v, sat: S.sat, gml: S.gml, skog: S.skog * (1 - f) }, t); if (i === 4 && navn !== null) navngi(); }
      if (n === 61 && F) { M.skyggefelt(330, 0, 0, -170); M.lys({ az: -70, el: 36, styrke: 3, himmel: 1.1, hf: '#d3e5ff', jf: '#4b4640' }); luft(myk(.1, .8, S.fis) * (1 - myk(.2, 1, S.ffront))); F.b.U.uSkog.value = 1 - klem(S.fis * 2) + S.fsat; F.oppdater({ g: S.fg, is: S.fis, front: S.ffront, sjo: S.fsjo, sat: S.fsat }, t); if (S.ffront > 0 || S.ma < .018) S.ma = bl(.018, .011, S.ffront) * (1 - S.fsat); // isen smelter på slutten av siste istid, og satellittbildet er fra i dag
        S.nis = klem((.1 - S.ma) / .07) * (1 - .55 * S.ffront) * (1 - S.fsat); // isen på den lille kloden smelter samtidig
        const a = klem((S.fis - .8) * 5) * (1 - klem(S.ffront * 6)); M.piler(a > .01 ? [0, 1, 2, 3].map(j => { const l = F.B - 30, q = -F.B + 20 + (t * 20 + j * l / 4) % l, x = F.midt(q); return { p: [x, F.isTopp(x, q) + 1.5, q], r: 180, l: 74, b: 17, farge: '#1f6fb8', a: a * klem((q + F.B - 20) / 40) * klem((-10 - q) / 40) }; }) : []); paaPil = true; } else if (paaPil) { paaPil = false; M.piler([]); }
      if (n === 62 && O) { const aar = AAR - S.tid; if (i === 3) { S.ma = aar / 1e6; S.nis = .45 * myk(7000, 11300, aar); } M.skyggefelt(330, 0, 0, -190); M.lys({ az: -60, el: 36, styrke: 2.9, himmel: 1.1, hf: '#d3e5ff', jf: '#4b4640' }); luft(myk(9600, 11200, aar)); O.b.U.uSkog.value = myk(10900, 9500, aar); O.oppdater({ hav: havnivaa(aar), leire: myk(11300, 10300, aar), isz: bl(-150, -O.B - 90, klem((AAR - aar) / 320)), sat: bl(.25, 1, myk(10800, 3000, aar)) }, t); }
    },
    lever: (S, n) => n === 61 && S.fsjo > 0 || n === 62,
  };
}
