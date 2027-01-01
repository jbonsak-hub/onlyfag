/* To kontinenter møtes: Himalaya. India kommer fra venstre (sør), Asia ligger til høyre (nord). Nullpunktet er havflata ved kysten av Asia.
   Skorpa til India deles i fire flak av skrå forkastninger. Et flak som glir oppover en forkastning, løftes like mye som det flyttes, så flakene ligger alltid tett inntil hverandre.
   S: lukk havet lukkes (0–1) · gli plata flytter seg · kol sammenpressing (0–1) · rot skorpa stikker dypere ned · los havbunnen som har sunket, løsner · skj skjelv · smelt · fos fossilet · pil */
import { klem } from '../trinn/trinn.js?v=2';
import { blend, bolger, fro, linje, myk, rekke, ru, ru3, skyer, ved } from './tegn.js?v=2';
import { fjell, legg } from './land.js?v=2';
import { lagPlate } from './plate.js?v=2';
import { pil } from './subduksjon.js?v=2';
const H = -62, VP = [-520, H], AVST = 430, TAN = .532, TOPP = -5, BUNN = 58, P = (x, y, f) => [VP[0] + (x - VP[0]) * f, H + (y - H) * f];
const FX = [0, -440, -330, -220, -110, 0], LOFT = [0, 14, 20, 23, 23, 0], SKYV = LOFT.map((h, i) => i === 5 ? 34 : h / TAN); // hvor forkastningene starter, hvor mye hvert flak løftes og skyves
/** Toppen av sandhaugen foran Asia */
const sandY = (x, S) => blend(blend(44, 9, S.lukk), 62, klem((4 - x) / (.62 * (30 + 56 * S.lukk))) ** .8);
const MAL = [-262, 236]; // der tykkelsen på skorpa måles
const FOSSIL = -53, LUPE = 31; // der fossilet ligger i kalksteinen, og hvor stor lupa er
const LAG = [[38, '#96705d'], [20, '#b58a6b'], [14, '#d0a97f'], [8, '#a67d64'], [3.4, '#c99f72'], [.4, '#f5d884']]; // undersiden av hvert lag, og fargen. Øverst kalkstein fra havbunnen, gulere enn snøen så den synes på toppen
export function kollisjon() {
  const PL = lagPlate({ bunn: 44, grop: 62, ned: 34, tykk: 86 }), { inn, sA } = PL;
  const kant = x => blend(0, 26, myk(-250, -10, x)) + 24 * myk(-10, 62, x); // kontinentkanten: land, grunt hav, dypt hav
  // Alt som følger av S: hvor langt hvert flak er løftet (R) og flyttet (D), og hvor forkastningene når overflata (v)
  const stilling = S => { const k = S.kol, dx = -AVST * (1 - S.lukk), u = [0, 1, 2, 3, 4, 5].map(j => j ? myk(0, 1, (k - [0, .46, .32, .18, .03, 0][j]) / .54) : 0), R = [], D = []; for (let i = 0, r = 0; i <= 5; i++) { r += LOFT[i] * u[i]; R.push(r); let d = 0; for (let j = i + 1; j <= 5; j++) d += SKYV[j] * u[j]; D.push(d); } const v = FX.map((x, i) => i ? x + D[i - 1] : -1e4), m = 1 - myk(.05, .6, k);
    const fold = x => { let i = 0; while (i < 5 && v[i + 1] <= x) i++; if (!i || i > 4) return 0; const t = (x - v[i]) / (v[i + 1] - v[i]); return [0, 7, 9, 10, 10][i] * u[i] * Math.sin(Math.PI * t ** .62); };
    return { k, dx, u, R, D, v, fold, m, bunn: x => rotB(x, S), pt: (X, Y, i) => { const x = X + D[i]; return [x + dx, Y - R[i] + kant(X) * m - fold(x) * (1 - klem((Y - TOPP) / 62) * .7)]; } }; };
  const rotB = (x, S) => BUNN + S.rot * 50 * (x < 60 ? Math.exp(-(((x - 60) / 150) ** 2)) : Math.exp(-(((x - 60) / 460) ** 2))), plB = (x, S) => 138 + S.rot * 40 * (x < 60 ? Math.exp(-(((x - 60) / 170) ** 2)) : Math.exp(-(((x - 60) / 480) ** 2)));
  const overA = (x, S) => -6 - S.kol * (43 * (1 - .5 * myk(460, 1000, x)) + 7 * ru3(x * .035, 5) * (1 - myk(260, 620, x)) + 15 * Math.exp(-(((x - 62) / 40) ** 2)));
  // Landoverflata over flakene: bratt front, topp og slak bakside på hvert flak
  const terreng = q => { const { u, R, v, dx, k } = q, T = [[-2400, TOPP], [v[1] - 260 + dx, TOPP]], y = (x, i) => q.pt(x - q.D[i], TOPP, i)[1]; for (let i = 1; i <= 4; i++) { const w = v[i + 1] - v[i], e = u[i], n = u[i + 1] ?? 0, ned = (i < 4 ? 15 * n : 24 * u[5]); T.push([v[i] - w * .05 + dx, y(v[i] - w * .05, i - 1) + (i > 1 ? 15 * e : 0)], [v[i] + w * .07 + dx, blend(y(v[i], i - 1), y(v[i] + w * .16, i), .55)], [v[i] + w * .17 + dx, y(v[i] + w * .17, i) + .4], [v[i] + w * .27 + dx, y(v[i] + w * .27, i) + 2 * e], [v[i] + w * .4 + dx, y(v[i] + w * .4, i) + 3.4 * e], [v[i] + w * .52 + dx, y(v[i] + w * .52, i) + 2 * e], [v[i] + w * .72 + dx, y(v[i] + w * .72, i) + 11 * e + ned * .4]); } if (k < .999) T.push(q.pt(0, TOPP, 4), ...rekke(0, 1, 6, a => { const p = q.pt(a * 82, blend(TOPP, 38, a), 4); return [p[0], Math.min(p[1], p[0] < 0 ? PL.topp(p[0]) + 1 : 999, q.bunn(p[0]) - 2)]; })); else T.push([v[5] + dx, y(v[5], 4) + 26]); return T; };
  const lupeVed = S => { const [x, y] = stilling(S).pt(FOSSIL, -4, 4); return [x + 66, y - 58]; }; // midten av lupa
  const FOK = [[-134, 2], [-66, 6], [-8, 2], [52, 30], [-176, 12]];
  return {
    stilling, rotB, terreng, overA, mal: MAL, fossil: S => { const [x, y] = lupeVed(S); return [x, y + LUPE + 13]; }, kalk: S => stilling(S).pt(-160, -3, 3),
    bygg(b, S) {
      const q = stilling(S), { k, dx, R, D, v } = q, T = terreng(q), fast = myk(0, .2, k);
      b.fast('bak', () => { b.p('himmel', 'M-4000 -2600H4200V40H-4000Z', { fill: 'url(#pl-himmel)' }); b.p('sol', 'M220 -560H1180V200H220Z', { fill: 'url(#pl-sol)' }); skyer(b, -96, 13, 3); b.p('asia1', `M-4000 ${H}H4200V30H-4000Z`, { fill: '#a9a281' }); });
      // landet bak snittet: India til venstre, havet imellom, Asia til høyre
      b.p('sjob', linje([...rekke(1, .02, 20, f => { const [x, y] = P(8, -4, f); return [x + 8 * f * ru(f * 21, 3), y]; }), VP, [-4000, H], [-4000, 30], [8, 30]]) + 'Z', { fill: 'url(#pl-sjo)', o: 1 - fast });
      b.p('indiab', linje([...rekke(1, .02, 20, f => { const [x, y] = P(-246 + dx, -4, f); return [x + 9 * f * ru(f * 19, 1), y]; }), VP, [-4000, H], [-4000, 30], [-246 + dx, 30]]) + 'Z', { fill: '#9fab74', o: 1 - fast });
      b.p('slette', linje([...rekke(1, .02, 20, f => { const [x, y] = P(-150, -5, f); return [x + 7 * f * ru(f * 23, 2), y]; }), VP, [-4000, H], [-4000, 30], [-150, 30]]) + 'Z', { fill: '#a3ad74', o: fast });
      b.fast('dis', () => b.p('dis1', `M-4000 ${H}H4200V${H + 30}H-4000Z`, { fill: 'url(#pl-dis)', opacity: .8 }));
      // fjellmuren bakover i landskapet
      const g = Math.max(.02, k).toFixed(3); [.1, .15, .21, .29, .4, .54, .72, .9].forEach((f, j) => { const yb = P(0, -6, f)[1].toFixed(1); b.g('mur' + j, { o: myk(.03, .2, k), transform: `translate(0 ${yb}) scale(1 ${g}) translate(0 ${-yb})`, f: 'fjellkjede' }, () => b.fast('murf' + j, () => { const L = []; for (let i = 0; i < 6; i++) L.push([-150 + i * 46 + 20 * (fro(j * 7 + i) - .5), [30, 54, 80, 104, 96, 80][i] * (.8 + .4 * fro(j * 3 + i))]); L.sort((a, c) => c[1] - a[1]).forEach(([x0, h], i) => legg(b, `mu${j}-${i}-`, fjell({ x: P(x0, 0, f)[0], y: +yb + 2, b: 60 * f * (.9 + .4 * fro(i + j)), h: h * f, f: j * 11 + i + 40, sno: h > 78 ? .56 : h > 50 ? .38 : .1, lys: '#a8957f', skygge: '#6f6660', dis: klem((1 - f) * .92) ** 1.25 * .8 }))); })); });
      b.fast('natt', () => b.p('natt1', 'M-4000 -2600H4200V60H-4000Z', { class: 'pl-natt' }));
      b.fast('mantel', () => { b.p('mantel1', 'M-4000 20H4200V2600H-4000Z', { fill: 'url(#pl-mantel)' }); b.p('mantel2', 'M-1800 20H2400V1400H-1800Z', { fill: 'url(#pl-drag)', opacity: .8 }); });
      // havbunnen mellom kontinentene og plata som har sunket
      b.g('havplate', { o: 1 - myk(.45, 1, S.los), transform: `translate(${(80 * S.los).toFixed(1)} ${(130 * S.los).toFixed(1)})` }, () => PL.tegn(b, 'hp', sA + 200 + 260 * S.lukk, S.gli, { sand: false, ...(S.los > 0 && { fra: sA + 14 }) }));
      // stivt berg under skorpa. De to platene møtes langs en skrå grense
      const X = [-2400, -900, ...rekke(-520, 620, 76, x => x), 900, 1300, 2400], gr = blend(0, 1, k), gx = y => blend(58 - (y - 50) * .5, 196 + (y - 90) * .9, gr) + dx, Xi = X.filter(x => x < gx(100)), Xa = X.filter(x => x > 40);
      b.p('stivA', linje([[gx(54) - dx, 54], ...Xa.map(x => [x, rotB(x, S) - 1]), ...[...Xa].reverse().map(x => [x, Math.min(plB(x, S), blend(PL.topp(x) - 1, 999, myk(.3, .7, S.los)))]), ...(k > .3 ? [[gx(plB(120, S)) - dx, plB(120, S)]] : [])]) + 'Z', { fill: 'url(#pl-stiv)', f: 'plata-asia' });
      b.p('stivI', linje([...Xi.map(x => [x, rotB(x, S) - 1]), [gx(56), 56], [gx(132 + 34 * S.rot), 132 + 34 * S.rot], ...Xi.filter(x => x < gx(140) - 10).reverse().map(x => [x, plB(x, S)])]) + 'Z', { fill: 'url(#pl-stiv)', f: 'plata-india' });
      b.p('stivg', linje([[gx(56), 56], [gx(132 + 34 * S.rot), 132 + 34 * S.rot]]), { fill: 'none', stroke: '#2a1b1a', 'stroke-width': 2.4, o: .55 * myk(.2, .8, S.lukk) });
      b.p('stivk', linje([...X.map(x => [x, rotB(x, S) - 1]), ...[...X].reverse().map(x => [x, plB(x, S)])]) + 'Z', { fill: 'url(#pl-seig)', o: .34 * (k > 0 ? 1 : .6) });
      // sand og leire som er skrapt av havbunnen. Haugen vokser mens havet lukkes, og klemmes opp til slutt
      b.g('sand', { o: 1 - myk(.02, .2, k), f: 'sandkile' }, () => { const w = 30 + 56 * S.lukk, n = 5, sp = i => { const a = 4 - w * i / n, c = 4 - w * .62 * i / n, p = [a, PL.topp(Math.min(a, -2))], o = [c, sandY(c, S)]; return rekke(0, 1, 6, u => [blend(p[0], o[0], u ** 1.15), blend(p[1], o[1], u ** .85)]); }; for (let i = 0; i < n; i++) { const a = sp(i), c = sp(i + 1); b.p('sand' + i, linje([...a, ...c.reverse()]) + 'Z', { fill: ['#dcc793', '#cdb47c', '#d8c28b', '#c6ab73', '#d2ba82'][i], stroke: '#7f6a41', 'stroke-width': 1.1, 'stroke-linejoin': 'round' }); } });
      // India: hele skorpa som én flate, og lagene i flakene oppå
      const xe = blend(70, 250, k), bunn = rekke(xe, -520, 34, x => [x + dx, rotB(x, S)]), kropp = linje([...T, ...(k > .5 ? [[190, -30]] : []), [xe + dx, BUNN - 4], ...bunn, [-2400, BUNN]]) + 'Z';
      b.klipp('kol-india', kropp); b.p('kropp', kropp, { fill: 'url(#pl-skorpe)', f: 'skorpa-india' });
      b.g('indial', { 'clip-path': 'url(#kol-india)' }, () => {
        for (let j = 1; j < 7; j++) b.p('dyp' + j, linje(rekke(-900, 220, 90, x => { const r = R[4] * (x < 20 ? Math.exp(-(((x - 20) / 150) ** 2)) : 1), a = 38 - r, c = rotB(x, S); return [x + dx, blend(a, c, j / 7) + 1.6 * ru(x * .03, j) + k * 3 * Math.sin(x / 21 + j)]; })), { fill: 'none', stroke: j % 2 ? '#7a5546' : '#efd3a6', 'stroke-width': j % 2 ? 1.3 : 4, opacity: j % 2 ? .4 : .22 });
        for (let i = 0; i <= 4; i++) { const nr = (x0, x1, Y) => rekke(x0, x1, i ? 12 : 16, x => q.pt(x, Y, i)), L = Y => i ? FX[i] + (Y - TOPP) / TAN : -900, Rr = Y => FX[i + 1] + (Y - TOPP) / TAN; b.g('flak' + i, { f: i ? 'skyveflak' : 'forland', 'data-x': (v[i] + dx).toFixed(1) }, () => { LAG.forEach(([y1, farge], j) => { const y0 = LAG[j + 1]?.[0] ?? TOPP; b.p(`fl${i}-${j}`, linje([...nr(L(y0), Rr(y0), y0), ...nr(L(y1), Rr(y1), y1).reverse()]) + 'Z', { fill: farge, stroke: '#5f4234', 'stroke-width': .6, 'stroke-opacity': .55, ...(j === 5 && { f: 'kalkstein' }) }); }); }); }
        b.fast('steini', () => b.p('steini1', 'M-2400 -140H300V150H-2400Z', { fill: 'url(#pl-stein)', opacity: .34 }));
        for (let i = 1; i <= 4; i++) b.p('fork' + i, linje(rekke(-46, 46, 14, Y => q.pt(FX[i] + (Y - TOPP) / TAN, Y, i - 1))), { fill: 'none', stroke: '#3c241d', 'stroke-width': 2.2, 'stroke-linecap': 'round', o: .9 * myk(.05, .3, q.u[i]), f: 'forkastning' });
      });
      // Asia ligger over den skrå grensen
      const s0 = blend(12, v[5] - 2, k), yb = blend(61, rotB(200, S), k), som = rekke(1, 0, 12, u => { const y = blend(blend(16, -58, k), yb, u); return [blend(blend(6, -3, u ** 1.4), blend(v[5] - 2, gx(yb) - dx, .32 * u + .68 * u ** 1.25), k), y]; }), A = [...rekke(s0, 620, 80, x => [x, overA(x, S)]), [900, overA(900, S)], [1300, overA(1300, S)], [2400, overA(1300, S)]], AK = som;
      const Ab = [[2400, BUNN], [1300, rotB(1300, S)], ...rekke(900, 220, 30, x => [x, rotB(x, S)])], As = linje([...A, ...Ab, ...AK]) + 'Z'; b.klipp('kol-asia', As); b.p('asias', As, { fill: 'url(#pl-skorpe)', f: 'skorpa-asia' });
      b.g('asial', { 'clip-path': 'url(#kol-asia)' }, () => { for (let i = 0; i < 9; i++) { const n = (i + .5) / 9; b.p('al' + i, linje([...rekke(0, 620, 84, x => [x, blend(overA(x, S), rotB(x, S), n) + k * (11 - 6 * n) * Math.exp(-(((x - 60) / 190) ** 2)) * Math.sin((x + 30 * n) / 16)]), [1300, blend(overA(1300, S), rotB(1300, S), n)], [2400, blend(overA(1300, S), BUNN, n)]]), { fill: 'none', stroke: i % 2 ? '#7d5646' : '#f4dfb6', 'stroke-width': i % 2 ? 1.5 : 5, opacity: i % 2 ? .45 : .34 }); } b.fast('steina', () => b.p('steina1', 'M-10 -140H2400V150H-10Z', { fill: 'url(#pl-stein)', opacity: .4 })); });
      b.p('sutur', linje([[s0, overA(s0, S)], ...[...AK].reverse()]), { fill: 'none', stroke: '#3c241d', 'stroke-width': 2, o: .8 * k });
      // gress på slettene, og snø på toppene
      const TT = T.filter(p => p[0] < (k > .5 ? v[1] + dx : -240 + dx)); b.p('gress', linje([...TT, [(k > .5 ? v[1] - 4 : -246) + dx, TOPP]]), { fill: 'none', stroke: '#7f8f4e', 'stroke-width': 3.2, 'stroke-linejoin': 'round' });
      b.p('gress3', linje(A), { fill: 'none', stroke: '#9a9462', 'stroke-width': 3, 'stroke-linejoin': 'round' });
      b.p('sno', () => { const TS = [...T.filter(p => p[0] < v[5] + dx), [v[5] + 3, overA(v[5] + 3, S)]], a = [], c = []; for (let x = v[2]; x < v[5] + 2; x += 3.2) { const y = ved(TS, x), f = [2, 3, 4].findLast(i => v[i] <= x) ?? 2, d = klem((-34 - y) * .25, 0, 9) * (.45 + 1.1 * fro(Math.round(x / 3.2) + 7)) * myk(.55, .68, (x - v[f]) / (v[f + 1] - v[f])); a.push([x, y - 1.2 * klem(d)]); c.push([x, y + d]); } return linje([...a, ...c.reverse()]) + 'Z'; }, { fill: '#fafcfc', o: myk(.4, .75, k) });
      b.p('omriss', linje(T), { fill: 'none', stroke: '#4c372d', 'stroke-width': 1, opacity: .5 });
      // vannet mellom dem
      const bunnen = x => Math.min(PL.topp(Math.min(x, -2)), x - dx <= 82 ? ved(T, x) : 999, sandY(x, S)), fot = Math.min(4, 82 + dx);
      b.p('vann', () => { const y = bunnen(3); return linje([[-246 + dx, 0], [9, 0], ...[[6, 16], [2, 40], [-3, 61]].filter(p => p[1] < y), ...(fot < 4 ? rekke(4, fot, 24, x => [x, bunnen(x)]) : []), ...rekke(fot, -246 + dx, 40, x => [x, bunnen(x)])]) + 'Z'; }, { fill: 'url(#pl-vann)', o: .9 * (1 - myk(0, .14, k)), f: 'hav' });
      // et fossil av et sjødyr i kalksteinen på toppen, sett gjennom lupe
      b.g('fossil', { o: S.fos, f: 'lupe' }, () => {
        const [x, y] = q.pt(FOSSIL, -4, 4), [cx, cy] = lupeVed(S), a = Math.atan2(cy - y, cx - x), e = [cx - LUPE * Math.cos(a), cy - LUPE * Math.sin(a)];
        b.p('fo-s1', linje([[x, y], e]), { stroke: '#06131f', 'stroke-width': 4, opacity: .6 }); b.p('fo-s2', linje([[x, y], e]), { stroke: '#fff', 'stroke-width': 1.8 }); b.e('circle', 'fo-pr', { transform: `translate(${x.toFixed(1)} ${y.toFixed(1)})`, r: 3, fill: '#fff', stroke: '#06131f', 'stroke-width': 1.3, f: 'fossil' });
        b.g('fo-lupe', { transform: `translate(${cx.toFixed(1)} ${cy.toFixed(1)})` }, () => b.fast('fo-inni', () => {
          b.e('circle', 'fo-ring', { r: LUPE, fill: '#f3d684', stroke: '#fff', 'stroke-width': 3.2 }); b.p('fo-korn', [...Array(34)].map((_, i) => { const v = i * 2.4, r = (LUPE - 5) * Math.sqrt((i + .5) / 34); return `M${(r * Math.cos(v)).toFixed(1)} ${(r * Math.sin(v)).toFixed(1)}h${(1 + 2 * fro(i)).toFixed(1)}`; }).join(''), { stroke: '#b08a3c', 'stroke-width': 1.5, 'stroke-linecap': 'round', opacity: .6 });
          b.g('fo-dyr', { transform: 'rotate(24) scale(2.9)' }, () => { b.p('fo0', 'M0-7.400C4-7.400 5.600-4.600 5.500-1.700 5.400 3 3.100 7.300 0 8.100-3.100 7.300-5.400 3-5.500-1.700-5.600-4.600-4-7.400 0-7.400Z', { fill: '#9c7a4a', stroke: '#4c2f1c', 'stroke-width': .8, 'stroke-linejoin': 'round' }); b.p('fo1', 'M-5.400-1.900Q0 .5 5.400-1.900M-5.300-.3Q0 2 5.300-.3M-5.050 1.300Q0 3.500 5.050 1.300M-4.600 2.900Q0 4.900 4.600 2.900M-3.800 4.500Q0 6.200 3.800 4.500M-1.700-7Q-1.500 0-1 7.400M1.700-7Q1.500 0 1 7.400', { fill: 'none', stroke: '#4c2f1c', 'stroke-width': .6, 'stroke-linecap': 'round' }); b.p('fo2', 'M-3.700-4.300q1-.9 1.500.5M3.700-4.300q-1-.9-1.500.5', { fill: 'none', stroke: '#2f1b0e', 'stroke-width': .9, 'stroke-linecap': 'round' }); });
        })); });
      // varmt berg nede i skorpa. Ingen vei opp til overflata
      b.g('granitt', { o: S.smelt, f: 'smelte-i-skorpa' }, () => { b.p('gr0', 'M20 24h150v100h-150z', { fill: 'url(#pl-smelte)', opacity: .8 }); for (const [x, y, rx, ry] of [[88, 82, 15, 5.5], [118, 70, 11, 4.5], [72, 62, 9, 5]]) b.e('ellipse', `gr${x}`, { cx: x, cy: y, rx, ry, fill: '#f6b27a', stroke: '#b5573a', 'stroke-width': 1.3 }); });
      b.g('mal', { o: S.mal, f: 'tykkelse' }, () => { const m = (id, x, y0, y1) => b.p(id, `M${x - 9} ${y0.toFixed(1)}h18M${x - 9} ${y1.toFixed(1)}h18M${x} ${y0.toFixed(1)}V${y1.toFixed(1)}`, { fill: 'none', stroke: '#fff', 'stroke-width': 2.4, 'stroke-linecap': 'round' }); m('mal1', MAL[0], TOPP + 2, rotB(MAL[0], S)); m('mal2', MAL[1], overA(MAL[1], S) + 2, rotB(MAL[1], S)); });
      b.g('piler', { o: S.pil, f: 'piler' }, () => { pil(b, 'kp1', blend(-420, -190, S.lukk) , 98, 0, 96); pil(b, 'kp2', 262, 98, 180, 70); });
      b.g('skjelv', { o: S.skj > .001 ? 1 : 0 }, () => FOK.forEach(([x, y], i) => { const u = S.skj * FOK.length - i, n = klem(u), h = u > 0 && u < 2.2 ? Math.sin(klem(u / 2.2) * Math.PI) : 0; b.g('kf' + i, { o: n, transform: `translate(${x} ${y})`, f: 'fokus' }, () => { b.e('circle', 'kfr' + i, { r: (7 + 30 * klem(u / 2.2)).toFixed(1), fill: 'none', stroke: '#ffd257', 'stroke-width': 1.8, o: h * .8 }); b.e('circle', 'kfg' + i, { r: 11, fill: '#ffd257', opacity: .3 }); b.p('kfk' + i, 'M0-7.4 1.9-2.3 7.2-1.9 3 1.5 4.5 6.7 0 3.8-4.5 6.7-3 1.5-7.2-1.9-1.9-2.3Z', { fill: '#ffd257', stroke: '#2a1b12', 'stroke-width': 1.1, 'stroke-linejoin': 'round' }); }); }));
    },
    liv(k, S, t, T) { if (S.kol < .1) bolger(k, Math.max(-246 - AVST * (1 - S.lukk), T.ser[0] - 9), 9, t, { a: 1 - S.kol * 9, bredde: Math.max(1.1, 1.3 / T.s) }); },
    lever: S => S.kol < .1, fokus: i => FOK[i],
  };
}
