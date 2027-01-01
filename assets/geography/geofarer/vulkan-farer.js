/* Hva som kommer ut av en vulkan, hvor fort det går og hvor langt det når. */
import { vesuv } from './vulkan-farer-vesuv.js?v=1';
export default async function (rigg, ctx) {
  const M = rigg.motor(), A = await vesuv(M); M.S.add(A.G);
  const S0 = { fOm: 1, fR5: 0, fR15: 0, fRod: 0, fLys: 1, fMin: -1, fFall: 0, fGammel: 1 }, K0 = { x: -6, y: 22, z: -190, d: 330, az: -8, el: 9, fov: 30, bredt: 1.4 };
  const steg = [
    { t: 'Dag', p: 'Prøve', k: K0, s: { scene: 20, fMin: -1, fLys: 0, fR5: 1, fR15: 1 } },
    { t: 'Morgen', p: 'Prøve', k: { x: -10, y: 24, z: -205, d: 300, az: -6, el: 14 }, s: { fMin: -1, fLys: 1, fR5: 0, fR15: 0 } },
    { t: 'Prøve', p: 'Prøve', k: { x: -10, y: 24, z: -205, d: 300, az: -6, el: 14 }, s: { scene: 20, fMin: 3.2, fFall: 1 }, spor: { fMin: [0, 9000, 'lin', 0] }, ms: 9000, styr: [{ type: 'spill', navn: 'Tid', var: 'fMin', fra: 0, til: 8, sek: 20, vis: v => v.toFixed(1) }] },
    { t: 'Prøve 2', p: 'Prøve', k: { x: 60, y: 14, z: -200, d: 190, az: 24, el: 7 }, s: { fMin: 4.5 }, spor: { fMin: [0, 9000, 'lin', 1] }, ms: 9000 },
  ];
  return { s0: S0, k0: K0, steg, vis(n) { A.G.visible = n === 20; }, lever: S => S.fMin > 0, scene(S, n, t) { if (n === 20) A.oppdater(S, t); } };
}
