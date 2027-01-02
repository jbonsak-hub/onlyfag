/* En havbunnsplate synker. Samme tegning brukes for Andesfjellene (plata over er et kontinent) og Marianene (plata over er også havbunn).
   Nullpunktet er havflata rett over gropa. Nedover er pluss. Høyder er tegnet rundt fem ganger for store.
   S: boy styrer hele formen: 0 er to plater side om side, 1 er plata ferdig bøyd og gropa ferdig dyp · gli hvor langt plata har sunket videre etter det (enheter) · kile sand som er skrapt av · skj skjelv · vann · smelt · mag · v vulkan · fj fjell og tykk skorpe · pil, piln piler på platene og på den som synker */
import { bland, blend, bolger, fro, gnist, linje, mobil, myk, rekke, royk, ru, skyer, ved } from './tegn.js?v=3';
import { fjell, kjegle, legg } from './land.js?v=3';
import { lagSynkeplate } from './plate.js?v=3';
import { klem } from '../trinn/trinn.js?v=3';

/** Som ved(), men husker hvor den var sist. x-ene kommer stort sett i rekkefølge, så da slipper den å lete. */
const oppslag = P => { let i = 1; const n = P.length - 1; return x => { while (i < n && P[i][0] < x) i++; while (i > 1 && P[i - 1][0] >= x) i--; const a = P[i - 1], b = P[i]; return blend(a[1], b[1], klem((x - a[0]) / (b[0] - a[0]))); }; };
/** Jevn kurve gjennom punktene som aldri svinger forbi dem. Gir høyden i x. */
const jevn = P => { const n = P.length, h = [], d = [], m = []; for (let i = 0; i < n - 1; i++) { h.push(P[i + 1][0] - P[i][0]); d.push((P[i + 1][1] - P[i][1]) / h[i]); } m[0] = d[0]; m[n - 1] = d[n - 2]; for (let i = 1; i < n - 1; i++) m[i] = d[i - 1] * d[i] <= 0 ? 0 : 3 * (h[i - 1] + h[i]) / ((2 * h[i] + h[i - 1]) / d[i - 1] + (h[i] + 2 * h[i - 1]) / d[i]); return x => { let i = 0; while (i < n - 2 && P[i + 1][0] < x) i++; const t = klem((x - P[i][0]) / h[i]), u = t * t, v = u * t; return (2 * v - 3 * u + 1) * P[i][1] + (v - 2 * u + t) * h[i] * m[i] + (3 * u - 2 * v) * P[i + 1][1] + (v - u) * h[i] * m[i + 1]; }; };
// Enden av havbunnsplata i tre former: mot naboen er kanten nesten loddrett og litt buet, så blir den en kile som glir inn under, og til slutt en avrundet tunge
const ENDE = {
  kont: [[[-24, 0], [-14, 1.6], [-8.5, 7], [-6.5, 16], [-5.5, 28], [-2.5, 42], [0, 54], [-1, 63], [-9, 68.5], [-30, 74], [-60, 81], [-90, 85.2], [-125, 86]],
    [[-140, 0], [-104, 1.5], [-74, 6.6], [-47, 15], [-25, 25.5], [-9, 37], [-1, 48.5], [-1.5, 59.5], [-12, 69.5], [-31, 77.3], [-58, 82.5], [-90, 85.3], [-130, 86]],
    [[-156, 0], [-118, 1.4], [-83, 6.2], [-52, 14], [-27, 24], [-8.5, 35], [0, 46], [-4, 57], [-17, 67], [-39, 75.5], [-68, 81.6], [-103, 85], [-145, 86]]],
  hav: [[[-24, 0], [-14, 1.5], [-8, 6.5], [-6, 14], [-4.5, 22], [-2, 30], [0, 37], [-2, 43], [-12, 48], [-38, 59], [-72, 76], [-108, 89], [-150, 92]],
    [[-145, 0], [-108, 1.5], [-77, 7], [-49, 16], [-26, 27.5], [-9, 40], [-1, 52], [-1.5, 63.5], [-12, 74.5], [-32, 83], [-60, 88.6], [-94, 91.4], [-150, 92]],
    [[-160, 0], [-121, 1.4], [-85, 6.6], [-53, 15], [-27, 26], [-8.5, 38], [0, 50], [-4, 61.5], [-18, 72], [-41, 81], [-71, 87.4], [-107, 91], [-150, 92]]] };

export function subduksjon(o) {
  const HAV = !!o.hav, N = HAV ? { bunn: 56, grop: 109, ned: 50, tykk: 92, b1: 420, b2: 330, vx: 206, lengde: 590, ende: ENDE.hav } : { bunn: 44, grop: 82, ned: 31, tykk: 86, vx: 240, lengde: 720, ende: ENDE.kont }, H = -62, VPx = HAV ? 620 : 640;
  const PL = lagSynkeplate({ ...N, ...(HAV && { farger: ['#3e7283', '#376878', '#305d6d', '#295262', '#234857'], skorpe: '#83b3ad' }) }), { inn, sA } = PL; // inn gir stedene i plata når den er ferdig bøyd
  // ---- plata over: overflata, undersiden av skorpa og undersiden av plata. y(a, c) er høyden før og etter at plata under har sunket ----
  const kile = S => S.kile * (1 - (1 - S.boy) ** 2); // sanden skrapes av mens plata går ned
  let sisteS, sisteO, form; const over = S => { if (S === sisteS) return sisteO; const f = S.fj, F = PL.form(S.boy, S.gli), w = F.w, y = (a, c) => blend(a, c, w), K = kile(S), P = HAV
    ? [[-6, F.topp(-6) + .2 + 4 * w], [10, y(53.4, N.grop - 5 - 9 * K)], [34, y(47.6, 84 - 8 * K)], [62, y(44, 62.5)], [94, y(41.6, 48.2)], [128, y(40.4, 41.2)], [170, y(40, 39.1)], [262, y(39.5, 38.4)], [340, 40], [420, 41], [700, 42], [2400, 42]]
    : [[-4, F.topp(-4) + 1.9 * w], [14, y(40.2, N.grop - 7 - 11 * K)], [40, y(25, 50 - 9 * K)], [62, y(10.5, 20)], [79, 0], [92, -7], [130, -11 - 9 * f], [168, -13 - 15 * f], [200, -14 - 21 * f], [240, -15 - 25 * f], [284, -14 - 27 * f], [304, -14 - 46 * f], [320, -14 - 40 * f], [336, -13 - 62 * f], [356, -13 - 38 * f], [374, -12 - 52 * f], [394, -12 - 80 * f], [412, -11 - 56 * f], [428, -11 - 40 * f], [448, -11 - 58 * f], [466, -10 - 50 * f], [492, -10 - 24 * f], [530, -9 - 12 * f], [600, -8 - 2 * f], [720, -7], [2400, -7]], n = P.findIndex(p => p[0] === (HAV ? 700 : 130)), g = jevn(P.slice(0, n + 1)), pkt = x => [x, g(x)]; sisteS = S; return sisteO = [...rekke(P[0][0], 130, 46, pkt), ...(HAV ? rekke(140, 700, 56, pkt) : []), ...P.slice(n + 1)]; };
  // I Marianegropa er plata over så tynn at det stive berget i den følger plata under et stykke ned. Den foten vokser fram bak enden av plata som synker
  const fot = (x, S) => { const v = myk(0, 170, S.boy * PL.L); return (13 + 56 * v) * Math.exp(-(((x - 22 * v) / (60 - 9 * v)) ** 2)); };
  const skB = (x, S, y) => HAV ? (61 + y + Math.hypot(45 - y, 4)) / 2 : blend(50, 58, myk(80, 400, x)) + 30 * S.fj * Math.exp(-(((x - 330) / 150) ** 2)), plB = (x, S) => (HAV ? blend(84, 108, myk(240, 620, x)) + fot(x, S) : blend(98, 132, myk(200, 620, x)) + 20 * S.fj * Math.exp(-(((x - 330) / 190) ** 2)) + 8 * (1 - PL.bøyd(S.boy)) * Math.exp(-((x / 60) ** 2)));
  const X = [...rekke(-4, 560, 94, x => x), 640, 760, 1000, 2400], xToe = S => blend(-22, -4, PL.bøyd(S.boy)); // xToe: der sanden begynner
  const VY = S => HAV ? 39 : ved(over(S), N.vx), VB = HAV ? 96 : 74, VH = S => (HAV ? 76 : 80) * S.v ** .85, kon = u => .3 * (1 - u) + .7 * (1 - u) ** 1.75; // vulkanen: halve bredden ved foten, og høyden
  const kjegleprofil = (S, k) => { const h = VH(S) * k, w = VB * (.35 + .65 * k) * (.5 + .5 * S.v), y = VY(S), r = 5, bakke = oppslag(over(S)), pkt = (s, u) => { const x = N.vx + s * (r + (w - r) * kon(u)); return [x, blend(Math.max(y, bakke(x)), y, u) - h * u]; }; return [...rekke(0, 1, 14, u => pkt(-1, u)), [N.vx, y - h + 3.4 * S.v], ...rekke(1, 0, 14, u => pkt(1, u))]; }; // foten følger bakken, også der den heller
  const smX = N.vx - 2, smY = HAV ? 184 : 158, gang = S => gangkurver(S).map((c, i) => (i ? 'C' : `M${c[0].join(' ')}C`) + c.slice(1).map(p => p.map(v => v.toFixed(1)).join(' ')).join(' ')).join('');
  const KAMMER = HAV ? 52 : 18, naadd = (S, y) => (smY - 4 - y) / (smY - 7 - VY(S) + VH(S)); // magmakammeret, og hvor stor del av veien opp magmaen har gått når den er i høyden y
  const FOKUS = HAV ? [[-26, 3, 0], [44, -2, 0], [104, 4, 0], [158, 26, 0], [226, 24, 1], [292, 28, 1], [352, 24, 1], [428, 28, 2], [492, 24, 2]] : [[-20, 4, 0], [56, -2, 0], [116, 2, 0], [176, 24, 0], [250, 26, 1], [318, 22, 1], [384, 28, 1], [468, 24, 2], [548, 26, 2]];
  const FF = ['#ffd257', '#ff8a5c', '#b58cf0'];

  return {
    /** Der skjelv nr. i starter. x og y flytter punktet litt, så streken fra navnet slutter ved stjerna og ikke oppå den */
    fokus: (i, x = 0, y = 0) => inn(sA + FOKUS[i][0], FOKUS[i][1]).map((v, j) => v + (j ? y : x) * (mobil ? 1.7 : 1)), fjern: (S, i) => fjernvulkaner(S)[i], grop: S => [-3, PL.form(S.boy, S.gli).topp(-3) - 1],
    bygg(b, S) {
      sisteS = null; const O = over(S), F = PL.form(S.boy, S.gli), { w } = F, xt = xToe(S), sand = PL.sand(F, xt), sx = sand.at(-1)[0], bred = blend(26, 24 + 54 * kile(S), w), nyForm = form !== (form = [S.boy, S.gli, S.kile, S.fj].join()); // står formen stille mens noe annet rører seg, blir platene stående som de er
      /** Bunnen av havet i x: sanden på plata som synker, eller plata over */
      const sandY = oppslag(sand), landY = oppslag(O), gulv = x => Math.min(x < sx ? sandY(x) : 1e9, x >= O[0][0] ? landY(x) : 1e9);
      // Uten bevegelse gir trinn.css alt en overgang på 0,01 ms, også formen på strekene og plassen til gruppene. Da ville det gamle stått igjen i ett bilde
      b.fast('ro', () => '<style>.pl-sno{opacity:var(--sno,1)}</style>');
      // himmel, hav og land bak snittflaten
      b.fast('bak', g => {
        b.p('himmel', 'M-4000 -2600H4200V40H-4000Z', { fill: 'url(#pl-himmel)' }); b.p('sol', 'M120 -500H1080V260H120Z', { fill: 'url(#pl-sol)' });
        skyer(b, -96);
        b.p('sjo', `M-4000 ${H}H4200V8H-4000Z`, { fill: 'url(#pl-sjo)' });
        let d = ''; for (let i = 0; i < 150; i++) { const u = fro(i + 20) ** 1.6, y = H + (0 - H) * u, w = 5 + 46 * u * fro(i + 5), x = -1100 + 2000 * fro(i * 1.7); d += `M${x.toFixed(0)} ${y.toFixed(1)}h${w.toFixed(1)}`; } b.p('glitter', d, { stroke: '#eefafa', 'stroke-width': 1, opacity: .34 });
      });
      if (!HAV) landskap(b, S); else oyer(b, S);
      b.fast('natt', () => b.p('natt1', 'M-4000 -2600H4200V60H-4000Z', { class: 'pl-natt' }));
      // mantelen
      b.fast('mantel', () => { b.p('mantel1', 'M-4000 20H4200V2600H-4000Z', { fill: 'url(#pl-mantel)' }); b.p('mantel2', 'M-1800 20H2400V1400H-1800Z', { fill: 'url(#pl-drag)', opacity: .55 }); }); if (nyForm) PL.strøm(b, 'strom', F);
      b.p('glo', `M${smX - 150} ${smY - 78}h300v156h-300z`, { fill: 'url(#pl-smelte)', o: S.smelt * .96, f: 'smelte' });
      if (!HAV) kjeglen(b, S); // vulkanen på land står bak kanten av bakken
      // plata over, med sand og leire som er skrapt av og hoper seg opp ved gropa. Plata som synker, tegnes etterpå: kanten av den er grensen mellom dem, så det blir aldri en glipe
      if (nyForm) plataOver(b, S, O);
      if (nyForm) b.g('kile', { f: 'sandkile' }, () => {
        const n = 5, KT = PL.kontakt(F, xt), len = [0]; for (let i = 1; i < KT.length; i++) len.push(len[i - 1] + Math.hypot(KT[i][0] - KT[i - 1][0], KT[i][1] - KT[i - 1][1]));
        const paa = l => { let i = 1; while (i < len.length - 1 && len[i] < l) i++; const u = klem((l - len[i - 1]) / (len[i] - len[i - 1] || 1)); return [blend(KT[i - 1][0], KT[i][0], u), blend(KT[i - 1][1], KT[i][1], u)]; };
        // flakene skrapes av ett etter ett: det innerste er eldst, og nye kommer til ved gropa
        const dyp = blend(36, 1.13 * (.6 * bred + 4), w), v = 1 - (1 - S.boy) ** 3, del = i => i === 0 ? 0 : i === n ? 1 : i / n * myk((n - 1 - i) * .16, (n - 1 - i) * .16 + .5, v), sp = i => { const f = del(i), A = paa(dyp * f), x = blend(xt - 1, bred, f), y = gulv(x) + .2; return rekke(0, 1, 7, u => [blend(A[0], x, u ** 1.15), blend(A[1] + 1.5, y, u ** .8)]); }, L = rekke(0, n, n, sp);
        for (let i = 0; i < n; i++) { const a = L[i], c = L[i + 1], f = ['#dcc793', '#cdb47c', '#d8c28b', '#c6ab73', '#d2ba82'][i]; b.p('kile' + i, linje([...a, ...rekke(a[7][0], c[7][0], 8, x => [x, gulv(x) + .2]), ...c.slice().reverse()]) + 'Z', { fill: f, stroke: f, 'stroke-width': .8, o: del(i + 1) - del(i) < .002 ? 0 : 1 }); }
        for (let i = 1; i <= n; i++) b.p('kilek' + i, linje(L[i]), { fill: 'none', stroke: '#7f6a41', 'stroke-width': 1.1, 'stroke-linecap': 'round', o: i === n ? .9 : myk(4, 18, Math.hypot(L[i][7][0] - L[i][0][0], L[i][7][1] - L[i][0][1])) });
        b.p('kilet', linje(rekke(xt - 1, bred, 18, x => [x, gulv(x) + .2])), { fill: 'none', stroke: '#7f6a41', 'stroke-width': 1.1, opacity: (.3 + .6 * w).toFixed(2) }); });
      if (nyForm) PL.tegn(b, 'pl', F, xt);
      // havet foran: snittflaten gjennom vannet
      const vann = linje([[-2200, 0], ...(HAV ? [[2400, 0], [2400, 42], ...O.filter(p => p[0] > 130).reverse()] : [[79, 0]]), ...rekke(HAV ? 130 : 78.9, -38, HAV ? 84 : 58, x => [x, gulv(x) + .4]), ...rekke(-52, -430, 27, x => [x, gulv(x) + .4]), [-2200, N.bunn - 2.2]]) + 'Z'; b.p('vannbak', vann, { fill: 'url(#pl-vann)' }); // ellers ville horisonten og mantelen ha skint gjennom som vannrette kanter
      // magmaen: fra stedet der det smelter, gjennom skorpa og opp i vulkanen
      const magma = () => b.g('magma', { o: myk(0, .06, S.mag), f: 'magma' }, () => {
        const d = gang(S), v = 1 - myk(0, 1, S.mag), a = { fill: 'none', 'stroke-linecap': 'round', pathLength: 1, 'stroke-dasharray': '1 1.2' }, farge = [['#f08440', 22, .06], ['#f08440', 17, .08], ['#f08440', 12, .1], ['#a8432a', 7], ['#ffae54', 4.4], ['#ffe29a', 1.5]];
        b.fast('magdefs', () => `<defs>${farge.map(([c], i) => `<linearGradient id="${b.nr}mag${i}" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="${smY - 2}" y2="${smY - 32}"><stop offset="0" stop-color="${c}" stop-opacity="0"/><stop offset="1" stop-color="${c}"/></linearGradient>`).join('')}</defs>`); // nederst går den i ett med det som smelter
        farge.forEach(([, w, opacity = 1], i) => b.p('mag' + (i + 1), d, { ...a, stroke: `url(#${b.nr}mag${i})`, 'stroke-width': w, opacity, 'stroke-dashoffset': (v + Math.max(0, w / 2 - 3.5) / (smY - VY(S) + VH(S))).toFixed(3) })); // gløden rundt stopper der magmaen stopper
        const k = myk(-.02, .22, myk(0, 1, S.mag) - naadd(S, KAMMER)); b.e('ellipse', 'kammer', { cx: N.vx + 1, cy: KAMMER, rx: (23 * k).toFixed(1), ry: ((HAV ? 5 : 8) * k).toFixed(1), fill: 'url(#pl-magma)', stroke: '#a8432a', 'stroke-width': 1.6, o: k });
      });
      b.p('vann', vann, { fill: 'url(#pl-vann)', opacity: HAV ? .8 : .9, f: 'hav' });
      b.fast('straaler', () => { let d = ''; for (let i = 0; i < 16; i++) { const x = -1000 + i * 78 + 30 * fro(i), w = 9 + 22 * fro(i + 4), h = 34 + 16 * fro(i + 7); if (x > (HAV ? 900 : 30)) continue; d += `M${x} 0h${w}l${-h * .5 - 6} ${h}h${-w - 8}Z`; } b.p('straale', d, { fill: '#d8f6f6', opacity: .07 }); });
      if (HAV) kjeglen(b, S, 'url(#pl-vann)'); // skåret gjennom som plata den står på
      const kyst = HAV ? bred : 78, fl = [[kyst, ved(O, kyst)], ...O.filter(p => p[0] > kyst)]; b.p('flate', linje(fl), { fill: 'none', stroke: HAV ? '#dcead2' : '#7f8553', 'stroke-width': HAV ? 1.2 : 3.4, 'stroke-linejoin': 'round', 'stroke-linecap': 'round', opacity: HAV ? .7 : 1 }); if (!HAV) b.p('flate2', linje(fl.map(([x, y]) => [x, y - 1.6])), { fill: 'none', stroke: '#c9c58c', 'stroke-width': 1.1, opacity: .85 });
      magma();
      // piler på platene
      b.g('piler', { o: S.pil, f: 'piler' }, () => { pil(b, 'p1', -206, N.bunn + N.tykk * .55, 0, 104); if (HAV) pil(b, 'p2', 470, 76, 180, 58); else pil(b, 'p2', 470, 84, 180, 84); });
      b.g('pilned', { o: S.piln * myk(sA + 235, sA + 330, F.e) }, () => { const [x, y] = inn(sA + 170, 44); pil(b, 'p3', x, y, PL.pkt(sA + 170)[2] * 180 / Math.PI, 92); }); // pila er der bare når plata har nådd så langt
      // skjelv: stedet der hvert skjelv starter
      b.g('skjelv', { o: S.skj > .001 ? 1 : 0 }, () => FOKUS.forEach(([ds, n, d], i) => { const u = S.skj * (FOKUS.length + 1.2) - i, p = inn(sA + ds, n), v = klem(u), k = u > 0 && u < 2.2 ? Math.sin(klem(u / 2.2) * Math.PI) : 0; b.g('f' + i, { o: v, transform: `translate(${p[0].toFixed(1)} ${p[1].toFixed(1)})${mobil ? ' scale(1.4)' : ''}`, f: 'fokus', 'data-dyp': d, 'data-n': n }, () => { b.e('circle', 'fr' + i, { r: (7 + 26 * klem(u / 2.2)).toFixed(1), fill: 'none', stroke: FF[d], 'stroke-width': 1.8, o: k * .8 }); b.e('circle', 'fg' + i, { r: 11, fill: FF[d], opacity: .28 }); b.p('fk' + i, 'M0-7.4 1.9-2.3 7.2-1.9 3 1.5 4.5 6.7 0 3.8-4.5 6.7-3 1.5-7.2-1.9-1.9-2.3Z', { fill: FF[d], stroke: '#2a1b12', 'stroke-width': 1.1, 'stroke-linejoin': 'round' }); }); }));
      if (o.mer) o.mer(b, S, this);
    },
    liv(k, S, t, T) {
      const [x0, , x1] = T.ser; if (T.vy < 20) bolger(k, Math.max(x0 - 9, -2000), Math.min(x1 + 9, HAV ? 2300 : 78), t, { bredde: Math.max(1.1, 1.3 / T.s) });
      // vann fra plata: dråper som stiger opp i mantelen over
      if (S.vann > .01) for (let i = 0; i < 34; i++) { const ds = (HAV ? 150 : 166) + (HAV ? 120 : 138) * fro(i + 3), [ax, ay] = inn(sA + ds, -2), ty = smY + 8 + 12 * fro(i + 9), u = ((t * (.1 + .05 * fro(i + 2)) + fro(i * 7)) % 1), x = ax + (smX + (fro(i + 4) - .5) * 110 - ax) * u * .6 + 2.4 * Math.sin(u * 9 + i), y = ay + (ty - ay) * u, a = S.vann * Math.min(1, u * 7) * Math.min(1, (1 - u) * 3.4), r = 1.5 + 1.5 * fro(i); k.globalAlpha = a; k.fillStyle = '#aef0ff'; k.beginPath(); k.moveTo(x, y - r * 2.1); k.quadraticCurveTo(x + r * 1.5, y + r * .2, x, y + r * 1.1); k.quadraticCurveTo(x - r * 1.5, y + r * .2, x, y - r * 2.1); k.fill(); }
      k.globalAlpha = 1;
      // små lommer av smeltet berg som samler seg og stiger
      if (S.smelt > .01) for (let i = 0; i < 16; i++) { const u = ((t * .05 + fro(i * 3)) % 1), a0 = fro(i + 60) * 6.28, x = smX + 62 * Math.cos(a0) * (1 - u * .75) * (.5 + .5 * fro(i + 70)), y = smY + 14 * Math.sin(a0) * (1 - u) - 16 * u, r = (3.2 + 4.2 * fro(i + 80)) * (.6 + .6 * u); gnist(k, x, y, r * 2, S.smelt * .8 * Math.sin(u * Math.PI)); }
      if (S.mag > .05) { const P = gangpunkter(S), v = myk(0, 1, S.mag), m = naadd(S, 40), topp = v < m ? .5 * v / m : .5 + .5 * (v - m) / (1 - m); for (let i = 0; i < 9; i++) { const u = (t * .085 + i / 9) % 1; if (u > topp) continue; const p = P(u); gnist(k, p[0], p[1], 6.5, .75 * Math.min(1, S.mag * 1.4)); } }
      const topY = VY(S) - VH(S); if (S.utb > .01) { gnist(k, N.vx, topY + 1, 13, S.utb * .9); royk(k, N.vx + 1, topY - 1, t, { h: HAV ? 74 : 86, b: 17, vind: 54, a: S.utb }); }
      if (S.utb > .01 && o.fjernrok !== false) for (const [x, y, q, a] of fjernvulkaner(S)) royk(k, x, y, t, { n: 12, h: 46 * q, b: 9 * q, vind: 34 * q, a: S.utb * .6 * a, f: q, fart: .06 });
      if (o.liv) o.liv(k, S, t, T);
    },
    lever: S => o.lever?.(S) ?? true,
  };

  /** Plata over, der O er overflata. Den går et stykke inn bak plata som synker, for den tegnes etterpå. */
  function plataOver(b, S, O) {
    const [xa, ya] = O[0], bak = [xa - 12, ya + 16], h = oppslag(O), grense = f => [[bak[0], Math.max(bak[1], f(0, S, h(0)))], ...X.map(x => { const y = h(x); return [x, Math.max(y, f(x, S, y))]; })], skorpe = grense(skB), bunn = grense(plB), flate = [bak, ...O];
    b.klipp('pl-over', linje([...flate, ...[...skorpe].reverse()]) + 'Z');
    b.p('stivo', linje([...skorpe, ...[...bunn].reverse()]) + 'Z', { fill: HAV ? '#4c7f86' : 'url(#pl-stiv)', f: 'plata-over' }); b.p('stivok', linje([...skorpe, ...[...bunn].reverse()]) + 'Z', { fill: 'url(#pl-seig)', opacity: .5 });
    b.p('bunnk', linje(bunn), { fill: 'none', stroke: '#1d1a26', 'stroke-width': 3, opacity: .22 });
    b.p('skorpe', linje([...flate, ...[...skorpe].reverse()]) + 'Z', { fill: HAV ? '#a9c9b2' : 'url(#pl-skorpe)', f: 'skorpa-over' });
    b.g('lagene', { 'clip-path': 'url(#pl-over)' }, () => {
      if (!HAV) { for (let k = 0; k < 8; k++) { const q0 = k / 8 + .03, lag = (q, id, at) => b.p(id, () => { const P = []; for (let x = 0; x <= 1160; x += x < 620 ? 9 : 60) { const a = h(x), c = skB(x, S, a), env = Math.exp(-(((x - 320) / 165) ** 2)), y = blend(a, c, q); P.push([x, y + S.fj * env * 9 * Math.sin((x + k * 9) / 15.5) * (1 - q * .55) + 1.6 * ru(x * .02, k)]); } return linje(P); }, at); lag(q0 + .055, 'lagb' + k, { fill: 'none', stroke: k % 2 ? '#8a6049' : '#f4dcae', 'stroke-width': k % 2 ? 3.4 : 5, opacity: k % 2 ? .28 : .3 }); lag(q0, 'lag' + k, { fill: 'none', stroke: '#6f4b3b', 'stroke-width': .8, opacity: .42 }); } b.fast('stein', () => b.p('stein1', 'M-10 -140H2400V150H-10Z', { fill: 'url(#pl-stein)', opacity: .5 })); }
      b.fast('kornet', () => b.p('korn1', 'M-10 -140H2400V150H-10Z', { fill: 'url(#pl-korn)', opacity: .55 }));
    });
    b.p('skille', linje(skorpe), { fill: 'none', stroke: HAV ? '#234e57' : '#5a4238', 'stroke-width': 1.5, opacity: .55 });
  }

  /** Magmaens vei opp, i to kurver. Den går aldri høyere enn bakken eller vulkanen som er bygd til nå. */
  function gangkurver(S) { const e = VY(S) - VH(S) + 3, h = 40 - e, k = .4 * h / (smY - 98); return [[[smX, smY - 4], [smX + 20, smY - 34], [N.vx - 15, smY - 58], [N.vx - 1, 40]], [[N.vx - 1, 40], [N.vx - 1 + 14 * k, 40 - .4 * h], [N.vx + 3, 40 - .74 * h], [N.vx, e]]]; }
  /** Punktene på veien, for gnistene */
  function gangpunkter(S) { const [a, c] = gangkurver(S), q = (p, u) => [0, 1].map(j => (1 - u) ** 3 * p[0][j] + 3 * (1 - u) ** 2 * u * p[1][j] + 3 * (1 - u) * u * u * p[2][j] + u ** 3 * p[3][j]); return u => u < .5 ? q(a, u * 2) : q(c, u * 2 - 1); }
  /** Snittet gjennom vulkanen: lag på lag av lava og aske. vann: fargen på det som er under havflata */
  function kjeglen(b, S, vann) {
    b.g('vulkan', { o: myk(0, .04, S.v), f: 'vulkan' }, () => {
      const K = [1, .86, .71, .56, .41, .26], F = HAV ? ['#7d6f5f', '#a8917a', '#6f6257', '#9a8570', '#655950', '#8d7a68'] : ['#8a6f5f', '#c7aa88', '#77604f', '#b99b7b', '#6d584c', '#a98d72'];
      const O = over(S), y0 = VY(S), flate = (P, x1 = P[0][0]) => linje([...P, ...rekke(P.at(-1)[0], x1, 16, x => [x, Math.max(y0, ved(O, x)) - .5])]) + 'Z'; // lukket langs bakken under
      const lag = K.map(k => kjegleprofil(S, k)), P = lag[0]; lag.forEach((L, i) => b.p('vk' + i, flate(L), { fill: F[i] })); b.p('vkl', lag.map(L => linje(L)).join(''), { fill: 'none', stroke: '#3d2d27', 'stroke-width': .7, opacity: .5 });
      if (vann) b.p('vkv', flate(P.map(([x, y]) => [x, Math.max(0, y)])), { fill: vann, opacity: .42 }); b.p('vkh', flate(P.slice(15), N.vx), { fill: '#2a1c1c', opacity: .16 });
      if (HAV) { const gr = P.filter(p => p[1] < 3); b.p('vkg', gr.length > 2 ? linje(gr) + 'Z' : '', { fill: '#6f8f5a', opacity: .55 }); b.p('vkk', linje(P), { fill: 'none', stroke: '#d8dcb4', 'stroke-width': 1.4, opacity: .8 }); }
      else { const sn = P.filter(p => p[1] < y0 - VH(S) * .72); b.p('vks', linje(sn), { fill: 'none', stroke: '#f6f8f8', 'stroke-width': 3.6, 'stroke-linejoin': 'round', o: myk(.6, .9, S.v) }); b.p('vkk', linje(P), { fill: 'none', stroke: '#d9c6a0', 'stroke-width': 1, opacity: .6 }); }
    });
  }
  /** Andesfjellene bak snittet: kyst, fjellkjede og vulkaner på rekke mot horisonten */
  function landskap(b, S) {
    const P = (x, y, f) => [VPx + (x - VPx) * f, H + (y - H) * f];
    b.fast('kyst', () => { b.p('slette', linje([[79, 0], ...rekke(1, .02, 24, f => { const [x, y] = P(79, 0, f); return [x + 9 * f * ru(f * 23), y]; }), [VPx, H], [4200, H], [4200, 30], [79, 30]]) + 'Z', { fill: '#b7ab83' }); b.p('slette2', linje([P(520, -7, 1), P(520, -7, .02), [4200, H], [4200, 30], [520, 30]]) + 'Z', { fill: '#93a06f' }); b.p('slette3', `M${VPx - 20} ${H}H4200V${H + 30}H520Z`, { fill: 'url(#pl-dis)' }); b.p('brenning', linje(rekke(1, .05, 24, f => { const [x, y] = P(79, 0, f); return [x + 9 * f * ru(f * 23) - 1, y]; })), { fill: 'none', stroke: '#f3f7ee', 'stroke-width': 1.5, opacity: .75 }); });
    b.fast('haug', () => { [[.5, 300, 30, 9], [.62, 330, 36, 10], [.8, 372, 44, 11], [.95, 455, 52, 10], [.7, 470, 40, 9]].forEach(([f, x, w, h], i) => { const [X, Y] = P(x, -8, f); b.p('haug' + i, `M${X - w} ${Y + 2}Q${X - w * .4} ${Y - h} ${X} ${Y - h}T${X + w} ${Y + 2}Z`, { fill: bland('#a89c74', '#b9cdd6', (1 - f) * .6) }); }); });
    const g = Math.max(.02, S.fj), sno = myk(.3, .75, S.fj).toFixed(2), rekker = b.g('rekker', {}, () => [.13, .19, .27, .37, .5, .66, .84].forEach((f, j) => {
      const yb = P(0, -10, f)[1];
      b.g('kjede' + j, { o: myk(.02, .16, S.fj), transform: `translate(0 ${yb.toFixed(1)}) scale(1 ${g.toFixed(3)}) translate(0 ${-yb.toFixed(1)})`, f: 'fjellkjede' }, () => b.fast('kjedef' + j, () => { const L = []; for (let i = 0; i < 6; i++) { const x0 = 300 + i * 46 + 22 * (fro(j * 9 + i) - .5), h0 = [92, 124, 142, 150, 122, 76][i] * (.78 + .44 * fro(j * 5 + i + 2)); L.push([x0, h0, i]); } for (const [x0, h0, i] of L.sort((a, c) => c[1] - a[1])) { const [x] = P(x0, 0, f); fjell({ x, y: yb + 2, b: 68 * f * (.9 + .35 * fro(i + j)), h: h0 * f, f: j * 13 + i, sno: h0 > 95 ? .42 : .22, dis: klem((1 - f) * .92) ** 1.25 * .85 }).forEach(([d, fill, o], n, alle) => b.p(`fj${j}-${i}-${n}`, d, { fill, ...(o != null && { o }), ...(n > alle.length - 3 && { class: 'pl-sno' }) })); } }));
      if (j > 1) { const V = P(N.vx, -14, f + .03); b.g('rad' + j, { o: myk(.02, .14, S.v), transform: `translate(0 ${V[1].toFixed(1)}) scale(1 ${Math.max(.02, S.v).toFixed(3)}) translate(0 ${-V[1].toFixed(1)})`, f: 'vulkanrekke' }, () => b.fast('radf' + j, () => legg(b, 'rk' + j + '-', kjegle({ x: V[0], y: V[1] + 1, b: 74 * f, h: 84 * f, f: j, bue: 1.5, dis: klem((1 - f) * .9) ** 1.25 * .8 })))); }
    })); if (rekker.sno !== sno) rekker.style.setProperty('--sno', rekker.sno = sno); // snøen kommer først når fjellene er blitt høye
  }
  /** Toppen av vulkanene lenger bak: [x, y, størrelse, hvor mye de ryker] */
  function fjernvulkaner(S) { if (HAV) return o.oyer ? [1, 2, 3].map(i => { const [x, y, q] = OYER[i], u = vokst(S, i); return [x, y - 34 * q * u, q, myk(.5, 1, u)]; }) : []; return [.27, .37, .5, .66, .84].map(f => { const x = VPx + (N.vx - VPx) * (f + .03), y = H + (-14 - H) * (f + .03); return [x, y - 84 * f * S.v, f, 1]; }).slice(1, 4); }
  /** Hvor mye av øy nr. i som har kommet opp av havet. De kommer én etter én, den nærmeste først */
  function vokst(S, i) { return myk(.06 + .1 * i, .46 + .1 * i, S.bue); }
  /** Øybuen bak snittet */
  function oyer(b, S) { if (!o.oyer) return; b.g('oyer', { f: 'oybue' }, () => OYER.slice().reverse().forEach(([x, y, q], i) => b.g('oy' + i, { o: myk(.02, .2, vokst(S, 5 - i)), transform: `translate(${x} ${y}) scale(${Math.max(.02, vokst(S, 5 - i)).toFixed(3)}) translate(${-x} ${-y})` }, () => b.fast('oyf' + i, () => { b.e('ellipse', 'bre' + i, { cx: x, cy: y + .5, rx: 46 * q, ry: 4.2 * q, fill: '#dff1ee', opacity: .75 }); legg(b, 'oyk' + i + '-', kjegle({ x, y, b: 44 * q, h: 34 * q, f: i + 5, sno: 0, bue: 1.35, lys: '#8ba46e', skygge: '#55704f', dis: klem(1 - q) * .8 })); })))); }
}
const OYER = [[300, -12, .86], [376, -23, .7], [443, -32, .56], [500, -40, .44], [547, -46.5, .34], [585, -51.5, .26]];
/** Pil inne i en plate */
export function pil(b, id, x, y, v, l, a = {}) { const w = 8, h = 20, k = 25; b.p(id, `M${-l / 2} ${-w}H${l / 2 - k}V${-h}L${l / 2} 0 ${l / 2 - k} ${h}V${w}H${-l / 2}Q${-l / 2 - 5} 0 ${-l / 2} ${-w}Z`, { fill: '#fff', 'fill-opacity': .93, stroke: '#0b2230', 'stroke-opacity': .3, 'stroke-width': 1.5, 'stroke-linejoin': 'round', transform: `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${v.toFixed(1)})`, ...a }); }
