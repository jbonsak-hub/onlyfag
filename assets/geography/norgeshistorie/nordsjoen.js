/* Nordsjøen: et delta av sand, svart slam i dypet, olje som dannes og olje som fanges. Scene 40–49. */
import { THREE } from '../blokk3d/motor.js?v=1';
import { fmt, klem } from '../trinn/trinn.js?v=1';
import { bl, myk } from '../blokk3d/blokk.js?v=1';
import { Draaper, Plankton, vannsnitt } from './nordsjoen-liv.js?v=1';
import { KM, nordsjoblokk, SLUTT } from './nordsjoen-blokk.js?v=1';
const mobil = innerWidth < 700, KJOKKEN = -182; // stedet der vi måler hvor varmt det svarte laget er
const K1 = { x: 0, y: -40, z: -92, d: 860, az: -24, el: 31, fov: 30, bredt: 1.4 };
export default async function (rigg, ctx) {
  const M = rigg.motor(); let A = null; const lag = () => A ??= (v => { M.S.add(v.G); v.V = vannsnitt(v.b); v.P = new Plankton(v.b); v.D = new Draaper(); v.G.add(v.P.m, v.D.m); return v; })(nordsjoblokk());
  const pa = (i, x, o = 0) => () => A && [x, A.flate(i, x) + o, 1];
  const steg = [
    { t: 'Et grunt hav med sand', p: 'Der Nordsjøen er i dag, lå det et grunt og varmt hav. Store elver førte med seg sand og bygde land utover i havet, et <b>delta</b>.\nSanden la seg lag på lag. Den blir viktig senere.', k: K1, s: { scene: 40, ma: 170, bdelta: .84, bsand: 1, bstrekk: 0, bslam: 0, bt: 0, bkam: 1, bvarme: 0, bvann: 0 }, spor: { ma: [0, 1], bdelta: [700, 8000, 'lin', .02], bsand: [900, 8200, 'lin', .12] }, ms: 9000, m: [{ id: 'hav', t: 'Grunt hav', p: () => [-190, 2, -196], klasse: 'navn' }, { id: 'del', t: 'Delta', p: () => [88, 3, -96], klasse: 'navn' }, { id: 'san', t: 'Sand', p: pa(7, 40, -2), d: [64, 62] }] },
    { t: 'Svart slam', p: 'Skorpa ble strukket til den brast i store blokker. De veltet som bøker i en hylle, og midten sank.\nDødt plankton dalte ned i dypet. Der manglet vannet oksygen, så det råtnet nesten ikke. Det ble liggende som svart slam.', k: { x: -14, y: -32, z: 0, d: 330, az: -7, el: 8, bredt: 1.3 }, kms: 1, s: { ma: 150, bdelta: .84, bsand: 1, bstrekk: 1, bslam: 1, bt: 0, bkam: 1, bmork: 1, bliv: 1, bfall: 1, bvarme: 0, bvann: 0 }, spor: { bmork: [3600, 3600], bliv: [5200, 2600], bfall: [7000, 600], ma: [0, 4000, 'lin'], bdelta: [0, 500], bsand: [0, 500], bstrekk: [700, 4200], bslam: [7000, 7000, 'lin', 0], bkam: [4200, 3600, 'myk', 0] }, ms: 14000, m: [] },
    { t: 'Slik blir slammet til olje', p: 'Ny leire la seg oppå, lag på lag, og presset det svarte slammet dypere ned. For hver kilometer ble det rundt 35 grader varmere.\nVed 60–130 grader ble restene av planktonet til olje.', k: { x: -4, y: -74, z: -40, d: 780, az: -10, el: 13, bredt: 1.35 }, kms: 2600, s: { ma: 0, bdelta: .84, bsand: 1, bstrekk: 1, bslam: 1, bt: 145, bkam: 1, bmork: 0, bliv: 0, bfall: 1, bvarme: 1, bvann: 0 }, spor: { bmork: [0, 3000], bliv: [0, 1200], bt: [1800, 12000, 'lin', 0], bvarme: [3800, 2500], ma: [0, 14000, 'lin', 145] }, ms: 14000, m: [], styr: [{ type: 'spill', navn: 'Det svarte laget', var: 'bt', fra: 0, til: SLUTT, sek: 12, vis: () => A ? (v => `${fmt(v.d, 1)} km nede, ${fmt(v.T)} °C`)(A.slam(KJOKKEN)) : '' }] },
    { t: 'Fanget under havbunnen', p: 'Olje er lettere enn vann. Derfor steg den opp gjennom små hull i sandsteinen, helt til den møtte tett leire.\nDer ligger den fanget i en <b>felle</b>, med gass øverst og vann under.', k: { x: -116, y: -26, z: 0, d: 250, az: -9, el: 9, bredt: 1.2 }, kms: 3000, s: { ma: 0, bdelta: .84, bsand: 1, bstrekk: 1, bslam: 1, bt: 145, bkam: 1, bmork: 0, bliv: 0, bvarme: 0, bvann: 1 }, spor: { ma: [0, 400], bt: [0, 400] }, ms: 9000, m: [] },
  ];
  return {
    s0: { bmork: 0, bliv: 0, bfall: 0, bdelta: .02, bsand: .12, bstrekk: 0, bslam: 0, bt: 0, bkam: 1, bvarme: 0, bvann: 0 }, k0: K1, steg,
    vis(n) { if (A) A.G.visible = n === 40; },
    lever: () => true,
    scene(S, n, t, dt, K, i) {
      lag(); A.G.visible = true; if (i === 1 && S.bkam < 1) for (const k in K1) M.k[k] = bl(K1[k], K[k], S.bkam); if (i === 2) S.ma = SLUTT - S.bt;
      M.skyggefelt(330, 0, 0, -120); M.lys({ az: -58, el: 38, styrke: 2.9 }); M.bakgrunn({});
      A.Us.uVann.value = S.bvann; A.Us.uVarme.value = S.bvarme; A.Us.uModen.value = myk(0, 1, S.bvarme); A.Us.uFelle.value.set(-186, -80, -200, -200);
      A.V.uMork.value = S.bmork; A.V.uSno.value = S.bliv; A.P.sett(S.bliv, S.bfall); A.D.ferdig();
      A.oppdater({ delta: S.bdelta, sand: S.bsand, strekk: S.bstrekk, slam: S.bslam, t: S.bt }, t);
    },
  };
}
