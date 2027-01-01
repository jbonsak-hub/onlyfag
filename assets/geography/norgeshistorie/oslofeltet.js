/* Norge for rundt 300–260 millioner år siden: Oslo sprekker, magmaen under vulkanene stivner, og rød sand blåser over Mjøsa. */
import { THREE } from '../blokk3d/motor.js?v=1';
import { bl, klem, myk } from '../blokk3d/blokk.js?v=1';
const mobil = innerWidth < 700, fa = new THREE.Color(), farge = (a, b, u) => '#' + new THREE.Color(a).lerp(fa.set(b), u).getHexString();
export default async function (rigg, ctx) {
  const M = rigg.motor(), lager = {
    30: async () => (await import('./oslofeltet-rift.js?v=1')).rift(),
  }, SC = {}, venter = {};
  const klar = n => lager[n] ? venter[n] ??= lager[n]().then(o => { SC[n] = o; M.S.add(o.G); ctx.be(); return o; }) : null;
  const h = (n, x, z, y = 0) => () => SC[n] ? [x, SC[n].hoyde(x, z) + y, z] : null;
  const steg = [
    { t: 'Oslo sprekker', p: 'Norge lå nå midt inne i <b>Pangea</b>. Der Oslo ligger, ble skorpa strukket til den sprakk. Et langt belte sank ned, og lava fløt ut av sprekkene og la seg som et teppe.\nBeltet heter <b>Oslofeltet</b>.',
      s: { scene: 30, ma: 285, oT: 18 }, ms: 18000, spor: { oT: [0, 18000, 'lin', 0], ma: [0, 18000, 'lin'] }, k: { x: 22, y: -14, z: -140, d: mobil ? 860 : 880, az: -12, el: 23, fov: 30, bredt: 1.3 }, kms: 2600, m: [{ id: 'felt', t: 'Oslofeltet', p: () => ctx.s.oT > 3.6 ? h(30, 10, -150)() : null, d: [-20, -86] }, { id: 'lava', t: 'Lava', p: () => ctx.s.oT > 6.4 ? [66, -25, 1] : null, d: [70, 74] }] },
  ];
  return { s0: { oT: 0 }, k0: steg[0].k, steg, klar,
    vis(n) { for (const k in SC) { const v = +k === n; if (!v && SC[k].G.visible) M.piler([]); SC[k].G.visible = v; } },
    lever: () => false,
    scene(S, n, t) {
      const o = SC[n]; if (!o) return;
      if (n === 30) { const q = myk(3, 7, S.oT); M.skyggefelt(330, 0, -10, -150); M.lys({ az: bl(-52, -66, q), el: bl(40, 27, q), styrke: bl(3.5, 2.7, q), farge: farge('#fff0dc', '#ffd3a6', q), himmel: bl(1.2, .8, q), hf: '#cfe0f4', jf: '#6b5445' }); M.bakgrunn({ topp: farge('#3f6f96', '#2b3f58', q), midt: farge('#d8cfbd', '#d69f74', q), bunn: farge('#14222e', '#17141b', q), h: .56 }); o.oppdater({ T: S.oT }, t, M); }
    } };
}
