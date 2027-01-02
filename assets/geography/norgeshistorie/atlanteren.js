/* Atlanterhavet: Norge og Grønland skiller lag, og havet vokser til i dag. Scene 50–59. */
import { THREE } from '../blokk3d/motor.js?v=3';
import { fmt, klem } from '../trinn/trinn.js?v=3';
import { engang } from '../trinn/samle.js?v=3';
import { bl, myk } from '../blokk3d/blokk.js?v=3';
import { fro } from '../blokk3d/roeyk.js?v=3';
import { atlanter, avstand, B, K, KYST, V } from './atlanteren-blokk.js?v=3';
import { ild } from './atlanteren-ild.js?v=3';
const mobil = innerWidth < 700, APNING = 54, NS = 'http://www.w3.org/2000/svg';
const K0 = { x: -26, y: 4, z: -88, d: mobil ? 620 : 560, az: -4, el: 62, fov: 30, bredt: 1.34 };
const K1 = { x: -31, y: -11, z: -74, d: mobil ? 590 : 508, az: 15, el: 25, fov: 30, bredt: 1.34 };
const K2 = { x: -66, y: -20, z: -72, d: mobil ? 640 : 500, az: 26, el: 28, fov: 30, bredt: 1.5 }; // når havet begynner å vokse
const K3 = { x: -166, y: -20, z: -70, d: mobil ? 900 : 730, az: 29, el: 32, bredt: 1.7 }; // når havet er så bredt som i dag
const F1 = new THREE.Color(), F2 = new THREE.Color(), blandet = (L, u) => { const i = Math.min(L.length - 2, u * (L.length - 1) | 0); return '#' + F1.set(L[i]).lerp(F2.set(L[i + 1]), u * (L.length - 1) - i).getHexString(); };
/* Lyset gjennom scenen: dag, lav sol og kveld */
const LYS = { farge: ['#fff3e0', '#ffe0ba', '#ffcb9a'], hf: ['#cfe4ff', '#c3d0ee', '#94a8d8'], jf: ['#6b5a48', '#625045', '#4e4044'], topp: ['#4d86ba', '#456f9c', '#22365a'], midt: ['#cfe2ee', '#f2dcc0', '#eab083'], bunn: ['#12283a', '#15283a', '#0e1828'] }, lysFor = u => Object.fromEntries(Object.entries(LYS).map(([k, L]) => [k, blandet(L, u)]));
export default async function (rigg, ctx, rot) {
  const M = rigg.motor(); let A = null, I = null, bredt = true; // bredt: er havet bredt nok til at navnet får plass?
  const STED = Array.from({ length: 30 }, (_, i) => ({ z: -1.5 - i * (B - 6) / 29 - 2 * fro(i), dx: 1.6 * (fro(i + 50) - .5), s: .55 + .45 * fro(i * 3 + 2) }));
  const lag = engang([atlanter], a => { rot.add(a.G); a.G.visible = false; I = ild(STED); rot.add(I.G); I.G.visible = false; A = a; ctx.be(); });
  const pa = (...p) => () => A && A.pa(...p);
  // Målestreken fra kyst til kyst
  const maal = document.createElementNS(NS, 'g'); maal.innerHTML = '<path class="u" style="stroke-width:5"/><path class="o" style="stroke-width:2.2"/>'; M.svg.append(maal);
  const strek = a => { maal.style.opacity = a; if (a < .01) return; const q = [A.pa(KYST, 0, 3.4, true), A.pa(0, 0, 3.4)].map(p => M.punkt(p)), [[x, y], [u, v]] = q, d = `M${x.toFixed(1)} ${(y - 7).toFixed(1)}v14M${u.toFixed(1)} ${(v - 7).toFixed(1)}v14M${x.toFixed(1)} ${y.toFixed(1)}L${u.toFixed(1)} ${v.toFixed(1)}`; for (const e of maal.children) e.setAttribute('d', d); };
  // Spilles steget på nytt, toner den gamle streken ut sammen med det gamle bildet, og den nye kommer etterpå
  const strekPaaNytt = () => { const g = maal.cloneNode(true); g.style.opacity = ''; g.setAttribute('class', 'inne'); maal.after(g); void getComputedStyle(g).opacity; M.bort(g); maal.style.transition = 'none'; maal.style.opacity = 0; void getComputedStyle(maal).opacity; maal.style.transition = 'opacity .35s .35s'; setTimeout(() => { maal.style.transition = ''; }, 800); };
  const steg = [
    { t: 'Norge og Grønland skiller lag', p: 'Vi spoler tilbake til rundt 55 millioner år siden. Norge og Grønland hadde hengt sammen i 370 millioner år. Mellom dem lå det hav, og mange steder var det grunt.\nNå ble skorpa strukket til den revnet, og lava fløt ut over land.', k: K1, kms: 1,
      s: { scene: 50, ma: 54, akam: 1, astr: 1, akup: 1, agrav: 1, amag: 1, alava: 1, aild: 1, aapen: 1, aT: 0, akveld: 1 },
      // Kameraet står stille fra pilene kommer: havet skal ikke bli smalere på skjermen mens landene glir fra hverandre
      spor: { ma: [0, 12500, 'lin', 56], akam: [500, 3400, 'myk', 0], akup: [1000, 2900, 'myk', 0], astr: [3800, 4600, 'myk', 0], amag: [4200, 2900, 'inn', 0], aild: [6800, 2400, 'ut', 0], alava: [7100, 5000, 'ut', 0], aapen: [7600, 5000, 'myk', 0], agrav: [8800, 4200, 'myk', 0], aT: [0, 1], akveld: [400, 5000, 'myk', 0] }, ms: 13400,
      m: [{ id: 'gro', t: 'Grønland', p: pa(-545, -110), klasse: 'plate' }, { id: 'nor', t: 'Norge', p: pa(210, -270), klasse: 'plate' }] },
    { t: 'Havet vokser', p: 'Sjøen fylte sprekken, og Grønland gled vestover. Midt i havet steg magma opp og størknet til ny havbunn. Derfor er havbunnen yngst i midten og eldst langs kantene.\nHavet vokser fortsatt 1,5–2 centimeter i året. Kanten av kontinentet som ligger under vann, heter <b>kontinentalsokkelen</b>.', k: K2, kms: 2600,
      s: { scene: 50, ma: 0, akam: 1, astr: 1, akup: 0, agrav: 0, amag: 1, alava: 1, aild: 0, aapen: 1, aT: APNING, akveld: 0 }, spor: { akup: [0, 3000], agrav: [0, 3000], aild: [0, 1800], akveld: [0, 2600], aT: [2400, 12000, 'myk', 0] }, ms: 14600, inn(c, { om }) { if (om && !c.rolig.matches) strekPaaNytt(); },
      m: [{ id: 'gro', t: 'Grønland', p: pa(-560, -190, 0, true), klasse: 'plate' }, { id: 'nor', t: 'Norge', p: pa(210, -270), klasse: 'plate' }, { id: 'km', t: '384 km', p: () => A && A.pa((KYST - A.s.F / K) * .3, 0, 9), klasse: 'tall' }, { id: 'ny', t: 'Ny havbunn', p: () => A && bredt && [A.midt(-340), 2, -88], klasse: 'navn' }, { id: 'sok', t: 'Kontinentalsokkelen', p: pa(-120, -400), d: mobil ? [-46, -56] : [-6, -70] }],
      styr: [{ type: 'spill', navn: 'Tida', var: 'aT', fra: 0, til: APNING, sek: 12, vis: v => v > APNING - .05 ? 'I dag' : `${fmt(APNING - v)} mill. år siden` }] },
  ];
  return {
    s0: { akam: 1, astr: 0, akup: 0, agrav: 0, amag: 0, alava: 0, aild: 0, aapen: 0, aT: 0, akveld: 0 }, k0: K1, steg, klar: () => lag(0),
    vis(n) { if (A) { A.G.visible = n === 50; I.G.visible = n === 50; } if (n !== 50) maal.style.opacity = 0; },
    lever: (S, n, i) => i === 0 || S.aild > .01,
    scene(S, n, t, dt, Kam, i) {
      if (!A) return; if (i === 1) { S.ma = APNING - S.aT; bredt = avstand(S.ma) > (mobil ? 1100 : 640); } if (i === 0 && S.akam < 1) for (const k in K0) M.k[k] = bl(K0[k], M.k[k], S.akam); if (i === 1) { const u = (avstand(S.ma) - 429) / 1060; for (const k in K3) M.k[k] += (K3[k] - K2[k]) * u; }
      const ma = S.ma, gaatt = APNING - ma, F = i === 1 ? (avstand(ma) - 384) * K : S.aapen * 45 * K, mod = i === 1 ? myk(0, 5, gaatt) : 0, kv = S.akveld;
      const Ly = lysFor(kv); M.skyggefelt(330, -60, 0, -90); M.lys({ az: bl(-58, -72, kv), el: bl(36, 19, kv), styrke: bl(2.9, 3.2, kv), farge: Ly.farge, himmel: bl(1.15, 1.15, kv), hf: Ly.hf, jf: Ly.jf }); M.bakgrunn({ topp: Ly.topp, midt: Ly.midt, bunn: Ly.bunn, h: .5, sol: [.14, .5, .6 * kv] });
      A.U.uLava.value.set(S.alava * 30, klem(S.alava * 1.5), S.aild * (.35 + .65 * kv), 1 - myk(0, 12, gaatt)); A.U.uRygg.value = i === 1 ? myk(0, 3, gaatt) * 1.3 : 0; A.U.uStr.value = mod;
      A.oppdater({ F, ma, w1: i === 1 ? (1 - Math.exp(-gaatt / 10)) / (1 - Math.exp(-5.4)) : 0, w2: 1 - myk(0, 3, ma), kup: S.akup * 2.7 * (1 - .22 * S.agrav), grav: S.agrav * 3.4, gz: bl(.1, .585, S.agrav) + .415 * mod, zr: bl(-3, -10.5, myk(0, 9, gaatt)), mod, kb: klem(F * .42, .6, 24), strekk: S.astr, lava: S.alava }, t, { opp: S.amag, styrke: S.amag > 0 ? 1 : 0 });
      const paa = S.aild > .01; I.G.visible = paa; if (paa) I.oppdater(STED.map(s => { const zk = s.z / K + 12, x = A.midt(zk) + s.dx, h = A.hoyde(x / K, zk).h, naa = klem((S.aild * 1.7 - .7 * -s.z / B)), dr = klem(1 + (h + .2) / 1.2); return [x, Math.max(h, 0), s.z, naa * s.s * (.25 + .75 * dr), naa * s.s * (1.1 - .3 * dr)]; }), t, M);
      A.U.uSokk.value = i === 1 ? myk(42, 53, S.aT) : 0; const fl = i === 1 ? myk(.3, 3, S.aT) * (1 - myk(49, 53.5, S.aT)) : 0; const dr = i === 0 ? myk(0, .1, S.astr) * (1 - myk(.8, .97, S.aapen)) : 0; M.piler([{ p: () => A.pa(-566, -430, 5, true), r: 270, l: i ? 50 : 40, b: 11, a: Math.max(fl, dr) }, { p: () => A.pa(170, -450, 7), r: 90, l: 40, b: 11, a: dr }]);
      for (const [id, a] of [['ny', myk(5, 9, S.aT)], ['sok', myk(47, 52, S.aT)]]) { const g = M.merker.get(id); if (g) for (const e of [g.el, g.l]) if (e) e.style.opacity = g.ut ? '' : a > .98 ? '' : a; }
      const m = i === 1 ? 1 : 0; M.kamera(); strek(m); const g = M.merker.get('km'); if (g) { const q = `${fmt(Math.round(avstand(ma)))} km`; if (g.q !== q) { g.q = q; g.el.firstChild.textContent = q; g.w = null; } }
    },
  };
}
