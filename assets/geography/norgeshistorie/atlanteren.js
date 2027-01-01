/* Atlanterhavet: Norge og Grønland skiller lag, og havet vokser til i dag. Scene 50–59. */
import { THREE } from '../blokk3d/motor.js?v=1';
import { fmt, klem } from '../trinn/trinn.js?v=1';
import { bl, myk } from '../blokk3d/blokk.js?v=1';
import { fro } from '../blokk3d/roeyk.js?v=1';
import { atlanter, avstand, B, K, KYST, V } from './atlanteren-blokk.js?v=1';
import { ild } from './atlanteren-ild.js?v=1';
const mobil = innerWidth < 700, APNING = 54, NS = 'http://www.w3.org/2000/svg';
const K0 = { x: -32, y: -4, z: -92, d: mobil ? 690 : 640, az: -6, el: 56, fov: 30, bredt: 1.34 };
const K1 = { x: -36, y: -18, z: -72, d: mobil ? 590 : 480, az: 17, el: 25, fov: 30, bredt: 1.34 };
const K2 = { x: -214, y: -14, z: -66, d: mobil ? 800 : 640, az: 34, el: 29, fov: 30, bredt: 1.7 };
const farge = (a, b, u) => '#' + new THREE.Color(a).lerp(new THREE.Color(b), u).getHexString();
export default async function (rigg, ctx) {
  const M = rigg.motor(); let A = null, I = null, venter = null;
  const STED = Array.from({ length: 30 }, (_, i) => ({ z: -1.5 - i * (B - 6) / 29 - 2 * fro(i), dx: 1.6 * (fro(i + 50) - .5), s: .55 + .45 * fro(i * 3 + 2) }));
  const lag = () => venter ??= atlanter().then(a => { M.S.add(a.G); a.G.visible = false; I = ild(STED); M.S.add(I.G); I.G.visible = false; A = a; ctx.be(); });
  const pa = (...p) => () => A && A.pa(...p);
  // Målestreken fra kyst til kyst
  const maal = document.createElementNS(NS, 'g'); maal.innerHTML = '<path class="u" style="stroke-width:5"/><path class="o" style="stroke-width:2.2"/>'; M.svg.append(maal);
  const strek = a => { maal.style.opacity = a; if (a < .01) return; const q = [A.pa(KYST, 0, 3.4, true), A.pa(0, 0, 3.4)].map(p => M.punkt(p)), [[x, y], [u, v]] = q, d = `M${x.toFixed(1)} ${(y - 7).toFixed(1)}v14M${u.toFixed(1)} ${(v - 7).toFixed(1)}v14M${x.toFixed(1)} ${y.toFixed(1)}L${u.toFixed(1)} ${v.toFixed(1)}`; for (const e of maal.children) e.setAttribute('d', d); };
  const steg = [
    { t: 'Norge og Grønland skiller lag', p: 'Norge og Grønland hadde hengt sammen siden kollisjonen nesten 400 millioner år tidligere. Havet mellom dem var grunt.\nFor rundt 55 millioner år siden ble skorpa strukket til den revnet. Lava fløt ut over land, og sjøen trengte inn.', k: K1, kms: 1,
      s: { scene: 50, ma: 54, akam: 1, astr: 1, akup: 1, agrav: 1, amag: 1, alava: 1, aild: 1, aapen: 1, aT: 0, akveld: 1 },
      spor: { ma: [0, 10500, 'lin', 56], akam: [300, 4600, 'myk', 0], astr: [1400, 5200, 'myk', 0], akup: [1800, 3200, 'myk', 0], amag: [2200, 2800, 'inn', 0], aild: [4700, 2200, 'ut', 0], alava: [4900, 5000, 'ut', 0], agrav: [7000, 4200, 'myk', 0], aapen: [6200, 4800, 'myk', 0], aT: [0, 1], akveld: [0, 4200, 'myk', .25] }, ms: 11600,
      m: [{ id: 'gro', t: 'Grønland', p: pa(-560, -300), klasse: 'plate' }, { id: 'nor', t: 'Norge', p: pa(210, -270), klasse: 'plate' }] },
    { t: 'Havet vokser', p: 'Grønland gled vestover. I sprekken midt i havet steg magma opp og størknet til ny havbunn. Derfor er havbunnen yngst i midten og eldst langs kantene.\nHavet vokser fortsatt, 1,5–2 centimeter i året.', k: K2, kms: 2600,
      s: { scene: 50, ma: 0, akam: 1, astr: 1, akup: 0, agrav: 0, amag: 1, alava: 1, aild: 0, aapen: 1, aT: APNING, akveld: 0 }, spor: { akup: [0, 3000], agrav: [0, 3000], aild: [0, 1800], akveld: [0, 2600], aT: [2400, 12000, 'myk', 0] }, ms: 14600,
      m: [{ id: 'gro', t: 'Grønland', p: pa(-585, -300, 0, true), klasse: 'plate' }, { id: 'nor', t: 'Norge', p: pa(210, -270), klasse: 'plate' }, { id: 'km', t: '384 km', p: () => A && (a => [a[0], a[1], a[2]])(A.pa((KYST - A.s.F / K) / 2, 0, 3.4)), klasse: 'tall' }],
      styr: [{ type: 'spill', navn: 'Tida', var: 'aT', fra: 0, til: APNING, sek: 12, vis: v => v > APNING - .05 ? 'I dag' : `${fmt(APNING - v)} mill. år siden` }] },
  ];
  return {
    s0: { akam: 1, astr: 0, akup: 0, agrav: 0, amag: 0, alava: 0, aild: 0, aapen: 0, aT: 0, akveld: 0 }, k0: K1, steg, klar: () => lag(),
    vis(n) { if (A) { A.G.visible = n === 50; I.G.visible = n === 50; } if (n !== 50) maal.style.opacity = 0; },
    lever: (S, n, i) => i === 0 || S.aild > .01,
    scene(S, n, t, dt, Kam, i) {
      lag(); if (!A) return; if (i === 1) S.ma = APNING - S.aT; if (i === 0 && S.akam < 1) for (const k in K0) M.k[k] = bl(K0[k], M.k[k], S.akam);
      const ma = S.ma, gaatt = APNING - ma, F = i === 1 ? (avstand(ma) - 384) * K : S.aapen * 45 * K, mod = i === 1 ? myk(0, 5, gaatt) : 0, kv = S.akveld;
      M.skyggefelt(330, -60, 0, -90); M.lys({ az: bl(-58, -74, kv), el: bl(36, 15, kv), styrke: bl(2.9, 2.3, kv), farge: farge('#fff3e0', '#ffc28a', kv), himmel: bl(1.15, .74, kv), hf: farge('#cfe4ff', '#8fa6d6', kv), jf: farge('#6b5a48', '#4a3c40', kv) });
      M.bakgrunn({ topp: farge('#4d86ba', '#1d3050', kv), midt: farge('#cfe2ee', '#e9ab7c', kv), bunn: farge('#12283a', '#0c1624', kv), h: .5, sol: [.14, .5, .75 * kv] });
      A.U.uLava.value.set(S.alava * 30, klem(S.alava * 1.5), S.aild * (.35 + .65 * kv), 1 - myk(0, 12, gaatt)); A.U.uRygg.value = i === 1 ? myk(0, 3, gaatt) * 1.3 : 0;
      A.oppdater({ F, ma, w1: i === 1 ? (1 - Math.exp(-gaatt / 10)) / (1 - Math.exp(-5.4)) : 0, w2: 1 - myk(0, 3, ma), kup: S.akup * 2.5 * (1 - .5 * S.agrav), grav: S.agrav * 3.4, gz: bl(.1, .68, S.agrav) + .32 * mod, gb: 7, zr: bl(-3, -10.5, myk(0, 9, gaatt)), mod, kb: klem(F * .42, .6, 24), strekk: S.astr, lava: S.alava }, t, { opp: S.amag, styrke: S.amag > 0 ? 1 : 0 });
      const paa = S.aild > .01; I.G.visible = paa; if (paa) I.oppdater(STED.map(s => { const zk = s.z / K + 12, x = A.midt(zk) + s.dx, h = A.hoyde(x / K, zk).h, naa = klem((S.aild * 1.7 - .7 * -s.z / B)), dr = klem(1 + (h + .2) / 1.2); return [x, Math.max(h, 0), s.z, naa * s.s * (.25 + .75 * dr), naa * s.s * (1.1 - .3 * dr)]; }), t, M);
      const m = i === 1 ? 1 : 0; M.kamera(); strek(m); const g = M.merker.get('km'); if (g) { const q = `${fmt(Math.round(avstand(ma)))} km`; if (g.q !== q) { g.q = q; g.el.firstChild.textContent = q; g.w = null; } }
    },
  };
}
