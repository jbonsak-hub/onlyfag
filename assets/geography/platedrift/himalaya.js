/* Himalaya: to kontinenter møtes. */
import { lagFane, zoomTil, mobil } from './tegn.js?v=1';
import { kollisjon } from './kollisjon.js?v=1';
export default rigg => {
  const D = kollisjon();
  return lagFane(rigg, D, {
    s0: { lukk: 0, gli: 0, kol: 0, rot: 0, los: 0, skj: 0, smelt: 0, fos: 0, pil: 0, mal: 0 }, k0: { x: -60, y: 30, d: 760 },
    steg: [
      { t: 'Havdyr på verdens tak', p: '<b>Himalaya</b> har de høyeste fjellene på jorda. Mount Everest er 8849 meter høyt.\nLikevel er det kalkstein med fossiler av sjødyr på toppen. Hvordan kom havbunnen dit opp?', kart: { p: [20, 82], km: 10500, boks: { lat: 30, lon: 84, km: 2900 } }, inn: zoomTil(rigg, { p: [27.5, 85], km: 3300, lag: { plater: true }, m: [{ t: 'Den indiske plata', p: [18, 88], klasse: 'plate' }, { t: 'Den eurasiske plata', p: [38.5, 88], klasse: 'plate' }, { t: 'Mount Everest', p: [27.99, 86.93], d: [62, -62] }], figurer: [{ punkter: [80, 15.5, 81.5, 24.5], strek: '#fff', bredde: 6, pil: true, vent: 300, ms: 800 }] }) },
      { t: 'To som ikke vil synke', p: 'Havbunnen mellom India og Asia sank ned, og for 60–50 millioner år siden møttes kontinentene. Det kalles en <b>kontinentkollisjon</b>.\nBegge er tykke og lette, så ingen av dem kan synke dypt.', s: { lukk: 1, gli: 2.9, pil: 1 }, spor: { lukk: [400, 5600], gli: [400, 5600] }, ms: 6200, k: { x: -60, y: 40, d: 760 }, m: [{ t: 'India', p: S => [-330 - 406 * (1 - S.lukk), -24], klasse: 'plate', over: true }, { t: 'Asia', p: [230, -24], klasse: 'plate' }] },
      { t: 'Folder og flak', p: 'Berget gir etter. Lagene bøyes til folder, og store flak skyves over hverandre. Det kalles <b>fjellkjedefolding</b>.\nDet lyse laget er kalkstein fra havbunnen. Følg det helt til toppen.', s: { kol: 1, rot: .55, los: 1, pil: 0, fos: 1 }, spor: { kol: [300, 7000], rot: [300, 7000], los: [800, 5200], fos: [0, 400] }, ms: 7600, k: { x: -44, y: -4, d: 500 }, m: [{ t: 'Kalkstein', p: S => D.fossil(S), d: [-96, -46] }] },
      { t: 'Fjell over, fjell under', p: 'Skorpa er blitt tykk både oppover og nedover. Under fjellene stikker den dypt ned, omtrent som undersiden av et isfjell.\nHer er skorpa opptil 70 kilometer tykk, dobbelt så mye som vanlig.', s: { rot: 1, fos: 0, mal: 1 }, spor: { rot: [300, 3600], mal: [3700, 700] }, ms: 4500, k: { x: -10, y: 30, d: 660 }, mms: 3800, m: [{ t: '35 km', p: S => [D.mal[0], 30], d: mobil ? [6, 42] : [-46, 0], klasse: 'tall fri' }, { t: '70 km', p: S => [D.mal[1], 30], d: [46, 0], klasse: 'tall fri' }] },
      { t: 'Skjelv, men nesten ingen vulkaner', p: 'Platene presser fortsatt, og det gir kraftige jordskjelv.\nHer synker det ikke lenger våt havbunn. Derfor dannes det lite magma, og den blir liggende og størkne nede i skorpa.', s: { skj: 1, smelt: 1, mal: 0 }, spor: { skj: [300, 3800, 'lin'], smelt: [3600, 2000], mal: [0, 400] }, ms: 5800, k: { x: 20, y: 34, d: 560 }, m: [{ t: 'Skjelv', p: D.fokus(1), d: [-34, 96], vent: 1900 }, { t: 'Litt magma', p: [112, 84], d: [90, 60], vent: 4300 }] },
      { t: 'Fjellkjede og høyslette', p: 'Himalaya er en 2500 kilometer lang bue av snødekte topper. Bak ligger Tibet, ei høyslette rundt 5000 meter over havet.\nHøye, brede fjell uten vulkaner og uten dyphavsgrop tyder på at to kontinenter har møttes.', kart: { p: [29.6, 84.5], km: 2400, m: [{ t: 'Himalaya', p: [28.9, 83.2], d: [-74, 66] }, { t: 'Tibet', p: [32.8, 87.5] }] } },
    ],
  });
};
