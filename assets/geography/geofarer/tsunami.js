/* Tsunami. Det er samme sted hele veien: fra kartet over Det indiske hav, ned til Sumatra og inn i en blokk skåret ut av havbunnen.
   Blokka (0) viser platene og bølgen som dannes. Havet (1) viser vannet under bølgen, kysten (2) hva som skjer på grunt vann, stranda (3) bølgen på land og fjorden (4) Tafjord i 1934. */
import { lagDel, THREE } from '../trinn/rigg.js?v=1';
import { fmt, klem } from '../trinn/trinn.js?v=1';
import { Blokk, bl, klokke, myk, ru } from '../blokk3d/blokk.js?v=1';
import { lagBlokk, regnBolge } from './tsunami-blokk.js?v=1';
import { Felt } from './tsunami-felt.js?v=1';
const HEVS = 2.6; // enheter i bildet for hver meter havbunnen og havflata flytter seg

export default async function lag(rigg) {
  const M = rigg.motor(), A = await lagBlokk(); M.S.add(A.G); A.b.U.uSjo.value = -1e4; A.b.U.uSno.value = 1e4; A.b.Us.uBunn.value = -186;
  const F = new Felt(); F.hent('brudd', 'tsunami-brudd.webp').then(() => rigg.K?.be()); F.hent('land', 'tsunami-kyst.webp'); F.hent('hav', 'tsunami-hav.webp').then(() => rigg.K?.be());
  const teller = Object.assign(document.createElement('div'), { className: 'teller' }); M.el.append(teller); const tell = t => { const h = t || ''; if (teller.textContent !== h) teller.textContent = h; };
  // Ramma på kartet
  const ring = (() => { const { T } = A, a = T.retning * Math.PI / 180, r = (x, z) => { const o = x * Math.sin(a) + z * Math.cos(a), n = x * Math.cos(a) - z * Math.sin(a), c = Math.hypot(o, n) / 6371 || 1e-9, f = T.lat * Math.PI / 180, q = c * 6371, la = Math.asin(Math.cos(c) * Math.sin(f) + n * Math.sin(c) * Math.cos(f) / q), lo = Math.atan2(o * Math.sin(c), q * Math.cos(f) * Math.cos(c) - n * Math.sin(f) * Math.sin(c)); return [T.lon + lo * 180 / Math.PI, la * 180 / Math.PI]; }, l = T.l / 2, b = T.b / 2, P = []; for (const [p, q] of [[[-l, b], [l, b]], [[l, b], [l, -b]], [[l, -b], [-l, -b]], [[-l, -b], [-l, b]]]) for (let i = 0; i < 12; i++) P.push(...r(bl(p[0], q[0], i / 12), bl(p[1], q[1], i / 12))); P.push(...r(-l, b)); return { alt: P, snitt: P.slice(0, 26) }; })();
  const bruddkart = (k, pro, S, t, K) => F.tegn(k, K, { slag: 'brudd', tid: S.brudd, styrke: .24 }), havkart = (k, pro, S, t, K) => F.tegn(k, K, { slag: 'hav', tid: S.tim * 12, styrke: 1.1 + S.tim * .35 });
  let sim = null; const bolge = () => sim ??= regnBolge(A);

  const K0 = { x: 0, y: -66, z: -110, d: 860, az: -21, el: 24, fov: 30, bredt: 1.32 };
  const steg = [
    { t: 'Andre juledag 2004', p: 'Om morgenen 26. desember 2004 slo enorme bølger inn over kystene rundt Det indiske hav. Rundt 228&nbsp;000 mennesker i 14 land døde, 84 av dem fra Norge.\nHvor kom bølgene fra?', kart: { p: [2, 80], km: 9800, boks: { lat: 4.2, lon: 95, km: 900 } } },
    { t: 'To plater møtes under havet', p: 'Utenfor Sumatra presses havbunnsplata i vest, India-plata, ned under Burma-plata i øst. Det går noen få centimeter i året.\nEt sted der en plate synker ned under en annen, kalles en <b>subduksjonssone</b>.', kart: { p: [4.4, 95], km: 1900, lag: { plater: true }, m: [{ t: 'India-plata', p: [3.4, 89.6], klasse: 'plate' }, { t: 'Burma-plata', p: [7.6, 96.2], klasse: 'plate' }, { t: 'Sumatra', p: [2.4, 99], klasse: 'navn' }], figurer: [{ punkter: [89.9, .6, 92.6, 2.7], strek: '#fff', bredde: 5, pil: true, vent: 500, ms: 700 }] } },
    { t: 'Vi skjærer ut et stykke', p: 'Vi løfter ut stykket i ramma og ser det fra siden.\nFølg med på hvor de to platene møtes.', kart: { p: [A.T.lat, A.T.lon], km: 1150, figurer: [{ punkter: ring.snitt, strek: '#ffcb3d', bredde: 4, ms: 900 }, { punkter: ring.alt, strek: '#ff3b30', bredde: 3.4, vent: 900 }] } },
    { t: 'Under havet', p: 'Ute i vest er havet over fire kilometer dypt. Der India-plata bøyer av ned under Burma-plata, går det en lang renne i havbunnen: en <b>dyphavsgrop</b>.\nHøydene og havdypet er tegnet ti ganger for store.', blokk: A.sted, k: K0, kms: 3200, s: { om: 0 }, spor: { om: [900, 2000] }, igjen: false, m: [{ t: 'India-plata', p: [-190, A.yG - 30, 0], klasse: 'plate' }, { t: 'Burma-plata', p: [40, A.yG - 8, 0], klasse: 'plate' }, { t: 'Dyphavsgrop', p: [A.x0, A.yG, 0], d: [-60, -120] }, { t: 'Sumatra', p: [150, 24, -60], d: [20, -60] }] },
    { t: 'Platene har hektet seg fast', p: 'Platene glir ikke jevnt forbi hverandre. De har hektet seg fast, og India-plata drar med seg kanten av Burma-plata ned.\nPlata bøyes som en linjal, og kysten bak løftes litt. Slik holdt det på i flere hundre år.', s: { spenn: 1, aar: 500 }, spor: { spenn: [700, 6500, 'lin'], aar: [700, 6500, 'lin'] }, m: [] },
    { t: 'Så glipper det', p: 'Klokka 07.59 glipper taket. Kanten av Burma-plata spretter opp, noen steder fem meter, mens havbunnen nærmere land synker en meter eller to.\nAlt vannet over blir løftet og senket like mye.', s: { spenn: 0, loft: 1, rist: 1 }, spor: { spenn: [1200, 500, 'ut'], loft: [1250, 600, 'ut'], rist: [1200, 3200, 'ut', 0] }, m: [] },
    { t: 'Bruddet løper nordover', p: 'Skjelvet stopper ikke der det begynner. Bruddet løper nordover langs plategrensen, 2,5 kilometer i sekundet, som en glidelås som åpnes.\nPå knapt ti minutter har havbunnen flyttet seg langs 1300 kilometer.', kart: { p: [8, 94], km: 2100, over: bruddkart }, s: { brudd: 600 }, spor: { brudd: [2200, 11000, 'lin', 0] }, ms: 13200, styr: [{ type: 'spill', navn: 'Etter starten', var: 'brudd', fra: 0, til: 600, sek: 11, vis: v => fmt(v / 60, 1) + ' minutter' }] },
    { t: 'Vannet kan ikke ligge i en haug', p: 'Tyngden drar haugen ned igjen, og vannet presses ut til sidene. Haugen deler seg i to bølger: en vestover mot Sri Lanka og en østover mot Sumatra og Thailand.\nBølgen er tegnet flere tusen ganger for høy.', k: { d: 800, el: 20 }, s: { tid: 30 }, spor: { tid: [1400, 11000, 'lin', 0] }, ms: 12400, styr: [{ type: 'spill', navn: 'Etter starten', var: 'tid', fra: 0, til: 30, sek: 11, vis: v => fmt(v) + ' minutter' }] },
    { t: 'Over hele Det indiske hav', p: 'Bølgen er framme i Banda Aceh etter rundt 20 minutter, i Thailand og på Sri Lanka etter to timer og i Somalia etter sju.\nRødt er høyere enn vanlig havnivå, blått er lavere.', kart: { p: [-4, 76], km: 9300, over: havkart }, s: { tim: 8 }, spor: { tim: [2000, 16000, 'lin', 0] }, ms: 18000, styr: [{ type: 'spill', navn: 'Etter starten', var: 'tim', fra: 0, til: 8, sek: 16, vis: v => { const m = Math.round(v * 12) * 5; return `${m / 60 | 0} t ${m % 60} min`; } }] },
  ];
  const s0 = { scene: 0, om: 1, spenn: 0, aar: 0, loft: 0, rist: 0, brudd: 0, tid: 0, tim: 0 };
  return lagDel({
    rigg, steg, k0: K0, s0, grenser: { az: [-50, 50], el: [-14, 40] }, lever: () => true,
    scene(S, t, dt, K, i) {
      M.skyggefelt(330, 0, 0, -150); M.lys({ az: -58, el: 42, styrke: 2.9 }); M.bakgrunn({}); A.om.vis(S.om, .25 * (1 - S.om), -30 * (1 - S.om)); A.sett(-S.spenn * HEVS + 0, S.aar / 500 * 26);
      const V = A.vann; V.tid(t); V.U.uDef.value = A.b.landM ? -S.spenn * HEVS : 0; V.U.uAmp.value = HEVS * S.loft; if (S.loft > 0) { const B = bolge(), f = klem(S.tid * 60 / B.hver, 0, B.ut.length - 1.001), j = f | 0; V.flate(B.ut[j], B.ut[j + 1], f - j); } else V.flate(A.rolig);
      tell(steg[i].s?.aar ? fmt(S.aar) + ' år' : '');
    },
  });
}
