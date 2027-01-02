/* Nordsjøen: et delta av sand, svart slam i dypet, olje som dannes og olje som fanges. Scene 40. */
import { fmt, klem } from '../trinn/trinn.js?v=3';
import { bl, myk } from '../blokk3d/blokk.js?v=3';
import { fro } from '../blokk3d/roeyk.js?v=3';
import { nordsjoblokk } from './nordsjoen-blokk.js?v=3';
import { Draaper, Plankton, vannsnitt } from './nordsjoen-liv.js?v=3';
import { Lupe, PLANKTON, SANDKORN } from './nordsjoen-lupe.js?v=3';
import { Bor, plattform, TAARN } from './nordsjoen-plattform.js?v=3';
const mobil = innerWidth < 700, MAALT = 22, VARMT = 95, TOPP = 66, BRONN = 84, SLUTT = 145, PZ = -7.2, DEKK = 6.2; // stedet der temperaturen måles, tida der steg 4 slutter, toppen av fella, stedet det bores, hvor langt bak snittet plattformen står, og hvor høyt borestrengen går
const K1 = { x: 20, y: -58, z: -112, d: 940, az: 26, el: 31, fov: 30, bredt: 1.2 };
export default async function (rigg, ctx, rot) {
  const M = rigg.motor(), kort = ctx.app.querySelector('.kort'), oliven = { value: 0 }; let A = null, tid = 0, hvil = 0, fart = 1, kT = 0, sistSteg = -1;
  new ResizeObserver(() => { kT = kort.offsetTop; }).observe(kort);
  const lag = () => { const v = nordsjoblokk(), b = v.b; rot.add(v.G); v.dyp = v.dypkurve(MAALT); v.V = vannsnitt(b); v.P = new Plankton(b); v.D = new Draaper(); v.pl = plattform(); v.bor = new Bor(b.tid); v.G.add(v.P.m, v.D.m, v.pl, v.bor.m); v.L1 = new Lupe(M, rot, PLANKTON, b.tid); v.L2 = new Lupe(M, rot, SANDKORN, b.tid, { uOlje: { value: 0 } }); return v; };
  const s = () => ctx.s, naar = (f, p) => () => A && f(s()) ? p(s()) : null, flate = (i, x, o = 0) => [x, A.flate(i, x) + o, 1], grader = () => 5 + 35 * A.dyp(s().bt);
  const ALT = { bdelta: .84, bsand: 1, bstrekk: 1, bslam: 1, bt: SLUTT, bkam: 1, bmork: 0, bliv: 0, bfall: 1, blupe: 0, bvarme: 0, bvann: 0, bfyll: 0, bplatt: 0, bbor: 0, bopp: 0, bkorn: 0, bkornolje: 0 };
  const steg = [
    { t: 'Elver fyller havet med sand', p: 'Der Nordsjøen er i dag, lå det et grunt og varmt hav. Store elver førte med seg sand og bygde land utover i havet, et <b>delta</b>.\nSanden la seg lag på lag. Den blir viktig senere.', k: K1,
      s: { ...ALT, scene: 40, ma: 170, bstrekk: 0, bslam: 0, bt: 0 }, spor: { ma: [0, 1], bdelta: [700, 8000, 'lin', .02], bsand: [900, 8200, 'lin', .12] }, ms: 9000,
      m: [{ id: 'bhav', t: 'Grunt hav', p: () => [-120, 1, -206], klasse: 'navn' }, { id: 'bdel', t: 'Delta', p: naar(S => S.bdelta > .5, () => [70, 4, -88]), klasse: 'navn' }, { id: 'bsan', t: 'Sand', p: () => A && [30, (A.flate(6, 30) + A.flate(9, 30)) / 2, 1], d: [58, 66] }] },
    { t: 'Havbunnen synker', p: 'Jordskorpa ble strukket til den brast i store blokker. De veltet som bøker i en hylle, og midten sank.\nDer ble Nordsjøen et dypt hav.', k: K1,
      s: { ...ALT, ma: 150, bslam: 0, bt: 0 }, spor: { ma: [300, 5000, 'lin'], bdelta: [0, 500], bsand: [0, 500], bstrekk: [700, 5200], bslam: [0, 300], bt: [0, 1] }, ms: 6000,
      m: [{ id: 'bdyp', t: 'Dypt hav', p: naar(S => S.bstrekk > .8, () => [6, 1, -96]), klasse: 'navn' }, { id: 'bspr', t: 'Sprekk', p: naar(S => S.bstrekk > .5, () => [A.sprekk(3, -42), -42, 1]), d: [66, 44] }] },
    { t: 'Dødt plankton blir til svart slam', p: 'Plankton er bitte små alger og dyr. Når de døde, dalte de ned i dypet. Der manglet vannet oksygen, så de råtnet nesten ikke, men ble liggende som <b>svart slam</b>.', k: mobil ? { x: -12, y: -22, z: 0, d: 190, az: 10, el: 5, bredt: 1.1 } : { x: -10, y: -36, z: 0, d: 235, az: 10, el: 5, bredt: 1.1 }, kms: 1,
      s: { ...ALT, ma: 150, bt: 0, bmork: 1, bliv: 1, blupe: 1 }, spor: { ma: [0, 500], bstrekk: [0, 500], bslam: [4800, 7400, 'lin', 0], bkam: [700, 3800, 'myk', 0], bmork: [300, 3400], bliv: [1700, 2600], bfall: [3100, 800, 'myk', 0], blupe: [4300, 900, 'ut', 0] }, ms: 12200,
      m: [{ id: 'bpla', t: 'Plankton', p: () => A?.L1.m.visible && A.L1.x ? ned(A.L1.x, A.L1.y + A.L1.r + 2) : null, klasse: 'navn ned' }, { id: 'boks', t: 'Uten oksygen', p: naar(S => S.bmork > .98 && S.bkam > .9, () => [20, -26, 1]), klasse: 'navn' }, { id: 'bsla', t: 'Svart slam', p: naar(S => S.bslam > .4, () => [-34, (A.flate(5, -34) + A.flate(6, -34)) / 2, 1]), d: [54, 62] }] },
    { t: 'Slik blir slammet til olje', p: 'Ny leire la seg oppå, lag på lag, og presset det svarte slammet dypere ned. For hver kilometer ble det rundt 35 grader varmere.\nVed 60–130 grader ble restene av planktonet til olje. Det svarte laget kalles derfor <b>kildebergart</b>.', k: { x: 66, y: mobil ? -58 : -74, z: 0, d: 505, az: 9, el: 12, bredt: 1.1 }, kms: 2800,
      s: { ...ALT, ma: 50, bt: VARMT, bvarme: 1 }, spor: { ma: [0, 1, 'lin', 145], bt: [2200, 12000, 'lin', 0], bvarme: [3800, 4000], bmork: [0, 3000], bliv: [0, 1200], blupe: [0, 500], bstrekk: [0, 600], bslam: [0, 600], bkam: [0, 600] }, ms: 14200,
      m: [{ id: 'bkal', t: '5 °C', p: naar(() => grader() < 60, () => maalt()), d: [0, 74], klasse: 'tall' }, { id: 'bvar', t: '60 °C', p: naar(() => grader() >= 60, () => maalt()), d: [0, 74], klasse: 'pa tall' }, { id: 'bolj', t: 'Olje', p: naar(() => grader() > 92, () => { const y = A.flate(6, TOPP) - 17; return [A.sprekk(3, y), y, 1]; }), d: [66, 26] }],
      styr: [{ type: 'spill', navn: 'Svart slam', var: 'bt', fra: 0, til: VARMT, sek: 12, vis: v => A ? `${fmt(A.dyp(v), 1)} km nede` : '' }] },
    { t: 'Fanget under havbunnen', p: 'Olje er lettere enn vann. Derfor steg den opp gjennom sandsteinen, helt til den møtte tett leire.\nDer ligger den fanget i en <b>felle</b>, med gass øverst og vann under. Mange steder må plattformene bore to–tre kilometer ned for å nå den.', k: { x: 108, y: -28, z: 0, d: 270, az: 9, el: 8, bredt: 1.1 }, kms: 3000,
      s: { ...ALT, ma: 0, bvann: 1, bfyll: 1, bplatt: 1, bbor: 1, bopp: 1 }, spor: { ma: [0, 1], bt: [2000, 9000, 'lin'], bvarme: [0, 2600], bvann: [1600, 1600], bfyll: [4200, 7000], bplatt: [10600, 2600], bbor: [13000, 2800, 'myk'], bopp: [15800, 2200, 'lin'], bkorn: [0, 1, 'lin', 0], bkornolje: [0, 1, 'lin', 0] }, ms: 18000,
      m: [{ id: 'blei', t: 'Tett leire', p: naar(S => S.bvann > .9 && S.bkorn < .05, () => [126, A.flate(4, 126) + 2, 1]), klasse: 'navn' }, { id: 'bgas', t: 'Gass', p: naar(S => S.bfyll > .75, S => [70, A.flate(6, 70) - 1.8, 1]), d: [-54, -34] }, { id: 'bol2', t: 'Olje', p: naar(S => S.bfyll > .4, () => [99, A.flate(6, 99) - 2.2, 1]), d: [34, -56] }, { id: 'bvan', t: 'Vann', p: naar(S => S.bfyll > .4, () => [104, A.flate(9, 104) + 4, 1]), d: [52, 48] }],
      styr: [{ type: 'sporsmal', t: 'Hvordan ligger oljen i steinen?', alt: [{ t: 'Som en innsjø i en hule' }, { t: 'I små hull mellom sandkornene', rett: true }], svar: 'Sandstein er sandkorn som er kittet sammen. Mellom kornene er det små hull, og oljen ligger i dem, som vann i en svamp.', etter: c => { c.sett({ bkorn: 1 }, 900); rigg.etter(900, () => c.sett({ bkornolje: 1 }, 5000)); } }] },
  ];
  const maalt = () => [MAALT, (A.flate(5, MAALT) + A.flate(6, MAALT)) / 2, 1];
  // Et sted i 3D som ligger bak punktet (x, y) på skjermen, så merkelapper kan festes til lupa
  const ned = (x, y) => { const k = M.kam, e = k.matrixWorld.elements, P = k.projectionMatrixInverse.elements, a = 2 * x / M.W - 1, b = 1 - 2 * y / M.H, w = 1 / (P[11] + P[15]), vx = (P[0] * a + P[12]) * w, vy = (P[5] * b + P[13]) * w, vz = P[14] * w, d = 200 / -vz; return [e[12] + d * (e[0] * vx + e[4] * vy + e[8] * vz), e[13] + d * (e[1] * vx + e[5] * vy + e[9] * vz), e[14] + d * (e[2] * vx + e[6] * vy + e[10] * vz)]; };

  /* Dråpene: fra det svarte laget ned i sanden, langs taket av sanden og opp mot toppen av fella. Noen kommer fra dypet og følger sprekken. */
  const DR = Array.from({ length: mobil ? 150 : 230 }, (_, i) => { const dyp = i % 5 < 2; return { dyp, x: dyp ? -10 + 60 * fro(i + 7) : 104 + 62 * fro(i * 1.3 + 3) ** .8, f: fro(i * 2.1 + 5), o: .7 + 2.6 * fro(i * 3.7 + 11) ** 1.6, r: .62 + .5 * fro(i + 31), v: .8 + .45 * fro(i * 1.9 + 17), g: dyp && i % 3 === 0 ? 1 : 0, s: fro(i * 4.3 + 2) * 6.28, a: fro(i * 5.1 + 29) }; });
  function draaper(S, styrke, nivaa) {
    if (styrke < .01) return; const str = bl(1, 1.65, myk(260, 480, M.k.d)) * (mobil ? 1.15 : 1), front = myk(54, 118, 5 + 35 * A.dyp(S.bt)) * 1.25, yF = A.flate(6, TOPP) - 1.2;
    for (const d of DR) {
      const T = A.grader(d.x), sterk = myk(60, 84, T - 10 * (d.a - .5)); if (sterk < .01) continue; const sl = d.dyp ? 54.5 - d.x : d.x - TOPP, l1 = 5 + 4 * d.a, l2 = Math.max(0, sl), l3 = d.dyp ? 46 : 0, l = l1 + l2 + l3, q = (d.f + tid * 7.5 * d.v / l) % 1 * l, u = q / l; let x = d.x, y, dekk = myk(0, .9, q) * sterk * styrke; const skj = .35 * Math.sin(q * 1.5 + d.s);
      if (q < l1) { const k = q / l1; y = bl(A.flate(5, x) * (.55 - .4 * d.a) + A.flate(6, x) * (.45 + .4 * d.a), A.flate(6, x) - d.o, k * k * (3 - 2 * k)); }
      else if (q < l1 + l2) { x += (d.dyp ? 1 : -1) * (q - l1); y = A.flate(6, x) - d.o + skj; }
      else { const k = (q - l1 - l2) / l3, y0 = A.flate(6, 53) - 2; y = bl(y0, yF, k); x = A.sprekk(3, y) + .9 * skj + .5; }
      if (d.dyp) dekk *= myk(front, front - .1, u); if (y > nivaa && x > 62) dekk *= myk(nivaa + 1.6, nivaa, y); dekk *= myk(1, .97, u); A.D.legg(x, y, 1.1, d.r * str, dekk, d.g * myk(.2, .5, S.bfyll));
    }
  }
  function lupene(S) {
    const { W, H } = M, [v, , h, bu] = M.fri; if (S.blupe > .004) { const sm = W < 700, hoy = sm ? H - bu : kT || 300, r = sm ? Math.min(70, (hoy - 46) * .2) : klem(Math.min((v - 24) / 2, (hoy - 54 - 30) / 2), 50, 132), x = sm ? 14 + r : 12 + (v - 12) / 2, y = sm ? 56 + r : 54 + (hoy - 54 - 26) / 2; A.L1.sett(x, y, r, S.blupe); const p = M.punkt([-44, -5, 1]); A.L1.pek(p[0], p[1], sm ? 9 : 13); } else A.L1.skjul();
    if (S.bkorn > .004) { const sm = W < 700, r = sm ? 72 : klem(H * .19, 84, 150); A.L2.sett(W - h - r - (sm ? 10 : 22), H - bu - r - (sm ? 10 : 22), r, S.bkorn); A.L2.U.uOlje.value = S.bkornolje; const p = M.punkt([90, A.flate(6, 90) - 5, 1]); A.L2.pek(p[0], p[1], sm ? 6 : 9); } else A.L2.skjul();
  }
  return {
    s0: { ...ALT, bdelta: .02, bsand: .12, bstrekk: 0, bslam: 0, bt: 0, bfall: 0 }, k0: K1, steg,
    vis(n) { if (!A) return; A.G.visible = n === 40; if (n !== 40) { A.L1.skjul(); A.L2.skjul(); } },
    lever: () => fart > .002,
    scene(S, n, t, dt, K, i) {
      A ??= lag(); A.G.visible = true; if (i !== sistSteg) { sistSteg = i; hvil = 0; kT = kort.offsetTop; }
      // Bildet lever litt etter at animasjonen er ferdig, og faller så til ro
      hvil += dt; fart = ctx.rolig.matches ? 0 : 1 - myk(45, 49, hvil); tid += dt * fart;
      if (i === 2 && S.bkam < 1) for (const k in K1) M.k[k] = k === 'd' ? K1.d * (K.d / K1.d) ** S.bkam : bl(K1[k], K[k], S.bkam); if (i === 0) { const u = 1 - S.bdelta / .84; M.k.az += 7 * u; M.k.d *= 1 + .05 * u; } if (i > 2) S.ma = SLUTT - S.bt; M.kamera();
      const sol = myk(0, 60, S.bt); if (i === 4) M.skyggefelt(70, BRONN, 0, -14); else M.skyggefelt(330, 0, 0, -120); M.lys({ az: bl(-122, -48, sol), el: 40, styrke: 2.9 }); M.bakgrunn({});
      const top = A.flate(6, TOPP), ow = bl(top + .6, top - 13, S.bfyll), go = bl(top + 1, top - 5.2, myk(.45, 1, S.bfyll)); A.Us.uVann.value = S.bvann; A.Us.uVarme.value = S.bvarme; A.Us.uModen.value = Math.max(S.bvarme, S.bvann * .7); A.Us.uFelle.value.set(50, 168, go, ow);
      A.b.Uv.uSkum.value = 1 - .85 * myk(0, .05, S.bstrekk) + .55 * myk(.7, 1, S.bstrekk); A.V.uMork.value = S.bmork; A.V.uSno.value = S.bliv; A.P.sett(S.bliv, S.bfall);
      if (A.oppdater({ delta: S.bdelta, sand: S.bsand, strekk: S.bstrekk, slam: S.bslam, t: S.bt }, tid)) hvil = 0;
      draaper(S, i === 3 ? 1 : i === 4 ? 1 - .65 * myk(0, 1, S.bplatt) : 0, ow); A.D.ferdig();
      const p = S.bplatt, u = 1 - (1 - p) ** 2.4; A.pl.visible = p > .002; // Kameraet ser litt fra høyre. Tårnet står derfor litt til venstre for brønnen, så det kommer rett over borestrengen på skjermen
      A.pl.position.set(BRONN - TAARN.x + (PZ + TAARN.z - .9) * .225 + 74 * (1 - u), 2.6 * (1 - myk(.72, 1, p)) + .12 * Math.sin(tid * 1.7) * (1 - myk(.8, 1, p)), PZ - 200 * (1 - u));
      const bunn = top - 9.5; A.bor.sett(BRONN, DEKK, bl(DEKK, bunn, S.bbor), bunn, S.bbor > .999 ? bl(bunn - 1, DEKK + 1, S.bopp) : -1e3);
      lupene(S); if (i === 3) { const T = grader(), t2 = `${fmt(Math.round(T))} °C`; for (const id of ['bkal', 'bvar']) { const e = M.merker.get(id); if (e && e.el.firstChild.textContent !== t2) { e.el.firstChild.textContent = t2; e.w = null; } } }
    },
  };
}
