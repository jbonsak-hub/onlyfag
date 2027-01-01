/* Atlanterhavet: Norge og Grønland skiller lag, og havet vokser til i dag. Scene 50–59. */
import { THREE } from '../blokk3d/motor.js?v=1';
import { fmt, klem } from '../trinn/trinn.js?v=1';
import { bl, myk } from '../blokk3d/blokk.js?v=1';
import { atlanter, avstand, K } from './atlanteren-blokk.js?v=1';
const mobil = innerWidth < 700, APNING = 54;
const K1 = { x: -30, y: -22, z: -84, d: mobil ? 640 : 560, az: 16, el: 31, fov: 30, bredt: 1.34 };
const K2 = { x: -176, y: -30, z: -84, d: mobil ? 900 : 860, az: 33, el: 30, fov: 30, bredt: 1.7 };
export default async function (rigg, ctx) {
  const M = rigg.motor(); let A = null, venter = null;
  const lag = () => venter ??= atlanter().then(a => { M.S.add(a.G); a.G.visible = false; A = a; ctx.be(); });
  const pa = (...p) => () => A && A.pa(...p);
  const steg = [
    { t: 'Norge og Grønland skiller lag', p: 'Norge og Grønland hadde hengt sammen siden kollisjonen nesten 400 millioner år tidligere. Havet mellom dem var grunt.\nFor rundt 55 millioner år siden ble skorpa strukket til den revnet. Lava fløt ut over land, og sjøen trengte inn.', k: K1,
      s: { scene: 50, ma: 54, akup: .3, agrav: 1, ags: 1, alava: 1, aglo: .6, aapen: 1, aT: 0 }, spor: { ma: [0, 9000, 'lin', 56], akup: [800, 3200, 'myk', 0], agrav: [5600, 3600, 'myk', 0], ags: [5600, 4200, 'lin', 0], alava: [3200, 5200, 'ut', 0], aglo: [3200, 900, 'inn', 0], aapen: [6000, 3600, 'myk', 0], aT: [0, 1] }, ms: 10000,
      m: [{ id: 'gro', t: 'Grønland', p: pa(-470, -250), klasse: 'navn' }, { id: 'nor', t: 'Norge', p: pa(170, -250), klasse: 'navn' }] },
    { t: 'Havet vokser', p: 'Grønland gled vestover. I sprekken midt i havet steg magma opp og størknet til ny havbunn. Derfor er havbunnen yngst i midten og eldst langs kantene.\nHavet vokser fortsatt, 1,5–2 centimeter i året.', k: K2, kms: 2600,
      s: { scene: 50, ma: 0, akup: 0, agrav: 0, ags: 1, alava: 1, aglo: 0, aapen: 1, aT: APNING }, spor: { akup: [0, 3000], agrav: [0, 3000], aglo: [0, 2600], aT: [2400, 12000, 'myk', 0] }, ms: 14600,
      m: [{ id: 'gro', t: 'Grønland', p: pa(-470, -250, 0, true), klasse: 'navn' }, { id: 'nor', t: 'Norge', p: pa(170, -250), klasse: 'navn' }],
      styr: [{ type: 'spill', navn: 'Tida', var: 'aT', fra: 0, til: APNING, sek: 12, vis: v => v > APNING - .05 ? 'I dag' : `${fmt(APNING - v)} mill. år siden` }] },
  ];
  return {
    s0: { akup: 0, agrav: 0, ags: 0, alava: 0, aglo: 0, aapen: 0, aT: 0 }, k0: K1, steg, klar: () => lag(),
    vis(n) { if (A) A.G.visible = n === 50; },
    lever: () => true,
    scene(S, n, t, dt, Kam, i) {
      lag(); if (!A) return; if (i === 1) S.ma = APNING - S.aT; const ma = S.ma, F = i === 1 ? (avstand(ma) - 384) * K : S.aapen * 45 * K, ung = myk(0, 9, APNING - ma);
      M.skyggefelt(330, -60, 0, -90); M.lys({ az: -58, el: 36, styrke: 2.9 }); M.bakgrunn({});
      A.U.uLava.value.set(S.alava * 30, klem(S.alava * 1.3), S.aglo, 1 - myk(0, 12, APNING - ma)); A.U.uRygg.value = i === 1 ? myk(0, 3, APNING - ma) : S.aapen * .6;
      A.oppdater({ F, ma, w1: i === 1 ? (1 - Math.exp(-(APNING - ma) / 10)) / (1 - Math.exp(-5.4)) : 0, w2: 1 - myk(0, 3, ma), kup: S.akup * 2.6, grav: S.agrav * 3.4, gz: S.ags, gb: 7, zr: bl(-1.6, -10.5, myk(0, 10, APNING - ma)), ax: ung, kb: klem(F * .42, .6, 24), strekk: S.alava, lava: S.alava }, t);
    },
  };
}
