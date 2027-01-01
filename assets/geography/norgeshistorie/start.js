/* Norge i dag, før filmen spoler tilbake. */
import { norge } from './norge.js?v=2';
const mobil = innerWidth < 700;
export default async function (rigg, ctx, rot) {
  const M = rigg.motor(), N = await norge(); rot.add(N.G); let vist = false;
  const k = { x: 14, y: -22, z: -156, d: mobil ? 720 : 790, az: -16, el: 40, fov: 30, bredt: 1.62 };
  return {
    s0: { scene: 1, ma: 0, klode: 0, hev: 1, grav: 1, nis: 0, hav: 0, sat: 1, gml: 0 }, k0: k,
    steg: [{ t: 'Norge i dag', p: 'Dype fjorder, flate vidder og høye fjell. Under havbunnen i vest ligger det olje. Hvordan ble landet slik? Historien begynner for nesten tre milliarder år siden.', neste: 'Spol tilbake', igjen: false,
      s: { scene: 1, ma: 0 }, k, m: [{ id: 'nord', t: 'Nordsjøen', p: () => N.hoyde(60.3, 3.0), klasse: 'navn' }, { id: 'jot', t: 'Jotunheimen', p: () => N.hoyde(61.6, 8.3), d: [-10, -58] }, { id: 'oslo', t: 'Oslo', p: () => N.hoyde(59.91, 10.75), d: [34, -46] }, { id: 'skorpe', t: 'Jordskorpa', p: [-30, -52, 1], klasse: 'navn' }],
      inn(c, { hopp }) { if (!hopp || vist || c.rolig.matches || c.app.dataset.frys) return; vist = true; Object.assign(c.k, { d: 1500, el: 58, az: -64, y: 0 }); c.flytt(k, 5600); } }],
    vis(n) { N.vis('start', n === 1); },
    scene(S, n, t) { if (n !== 1) return; M.skyggefelt(330, 0, 0, -150); M.lys({ az: -62, el: 34, styrke: 3, himmel: 1.05, hf: '#cfe3ff', jf: '#4b4640' }); M.bakgrunn({ topp: '#2f6593', midt: '#a9cbe0', bunn: '#0c1d2b', h: .56 }); N.oppdater({ hev: S.hev, grav: S.grav, is: S.nis, hav: S.hav, sat: S.sat, gml: S.gml }, t); },
    lever: () => false,
  };
}
