/* To kontinenter møtes: Himalaya. India kommer fra venstre (sør), Asia ligger til høyre (nord). Nullpunktet er havflata der kontinentene møtes.
   S: lukk havet lukkes (0–1) · gli plata flytter seg · kol sammenpressing (0–1) · rot skorpa stikker dypere ned · los havbunnen løsner og synker videre · skj skjelv · smelt · pil */
import { klem } from '../trinn/trinn.js?v=1';
import { bland, blend, bolger, fro, linje, myk, rekke, ru, ru3, skyer, ved } from './tegn.js?v=1';
import { fjell, legg } from './land.js?v=1';
import { lagPlate } from './plate.js?v=1';
import { pil } from './subduksjon.js?v=1';
const H = -62, VP = [-470, H], N = 5, W = 86, X0 = -452, AVST = 430; // flakene: antall, lengde, hvor det første starter, og hvor bredt havet er til å begynne med
const P = (x, y, f) => [VP[0] + (x - VP[0]) * f, H + (y - H) * f];
const LAG = ['#8f6f60', '#b58a6b', '#c9a27a', '#a77f66', '#d3b088', '#f2ead2']; // nederst til øverst. Det lyse laget øverst er kalkstein fra havbunnen
export function kollisjon() {
  const PL = lagPlate({ bunn: 44, grop: 62, ned: 34, tykk: 86 }), { inn, pkt, sA } = PL;
  const yFlat = x => blend(-5, 24, myk(-250, -10, x)) + 20 * myk(-10, 60, x); // kontinentkanten før sammenstøtet: land, grunt hav, dypt hav
  const topper = [16, 38, 62, 92, 74];
  // Et punkt i flak i: a langs laget (0 foran, 1 bak), b fra undersiden (0) til oversiden (1)
  const flak = (S, i) => { const k = S.kol, xf = X0 + i * W + W, R = a => .25 + .75 * Math.min(1, a * 2.6); return (a, b) => { const fx = X0 + i * W + a * W, fy = yFlat(fx) + (1 - b) * 27, dx = -196 + i * 52 + a * 118 + b * 5, dy = -topper[i] + 27 * R(a) * (1 - b) + (74 + topper[i] * .62) * (1 - (1 - a) ** 1.55) - 2.5 * Math.sin(a * 9 + i) * b; return [blend(fx, dx, k), blend(fy, dy, k)]; }; };
  const overAsia = (x, S) => -6 - S.kol * (44 * (1 - .55 * myk(420, 900, x)) + 30 * Math.exp(-(((x - 34) / 30) ** 2)) + 9 * ru3(x * .03, 5) * (1 - myk(300, 700, x)));
  const kystA = S => blend(0, 0, S.kol), rotB = (x, S) => 52 + S.rot * 74 * (x < 70 ? Math.exp(-(((x - 70) / 130) ** 2)) : Math.exp(-(((x - 70) / 420) ** 2)));
  const FOK = [[-96, 20], [-28, 42], [44, 62], [96, 24], [-150, 8]];
  return {
    flak, rotB, overAsia,
    bygg(b, S) {
      const dx = -AVST * (1 - S.lukk), k = S.kol, xk = 40 + dx; // xk: der det dype havet begynner
      b.fast('bak', () => { b.p('himmel', 'M-4000 -2600H4200V40H-4000Z', { fill: 'url(#pl-himmel)' }); b.p('sol', 'M220 -560H1180V200H220Z', { fill: 'url(#pl-sol)' }); skyer(b, -90, 13, 3); });
      // landet bak snittet: India til venstre, hav imellom, Asia til høyre
      b.fast('asia', () => b.p('asia1', `M-4000 ${H}H4200V30H-4000Z`, { fill: '#a9a281' }));
      b.p('asiakyst', linje([P(8, -6, 1), ...rekke(.96, .02, 20, f => { const [x, y] = P(8, -4, f); return [x + 8 * f * ru(f * 21, 3), y]; }), VP, [VP[0], 30], [8, 30]]) + 'Z', { fill: 'url(#pl-sjo)', o: 1 - myk(.9, 1, S.lukk) * myk(0, .12, k) });
      b.p('indiab', linje([...rekke(1, .02, 20, f => { const [x, y] = P(-252 + dx, -4, f); return [x + 9 * f * ru(f * 19, 1), y]; }), VP, [-4000, H], [-4000, 30], [-252 + dx, 30]]) + 'Z', { fill: '#9fab74', o: 1 - myk(0, .2, k) });
      b.p('slette', linje([P(-180, -5, 1), ...rekke(.95, .02, 20, f => { const [x, y] = P(-180, -5, f); return [x + 7 * f * ru(f * 23, 2), y]; }), VP, [-4000, H], [-4000, 30], [-180, 30]]) + 'Z', { fill: '#a3ad74', o: myk(0, .2, k) });
      b.fast('dis', () => b.p('dis1', `M-4000 ${H}H4200V${H + 30}H-4000Z`, { fill: 'url(#pl-dis)', opacity: .8 }));
      // fjellmuren bakover i landskapet
      const g = Math.max(.02, k); [.1, .15, .21, .29, .4, .54, .72, .9].forEach((f, j) => { const yb = P(0, -6, f)[1]; b.g('mur' + j, { o: myk(.03, .2, k), transform: `translate(0 ${yb.toFixed(1)}) scale(1 ${g.toFixed(3)}) translate(0 ${-yb.toFixed(1)})`, f: 'fjellkjede' }, () => b.fast('murf' + j, () => { const L = []; for (let i = 0; i < 6; i++) L.push([-120 + i * 44 + 20 * (fro(j * 7 + i) - .5), [44, 76, 110, 138, 128, 104][i] * (.8 + .4 * fro(j * 3 + i))]); L.sort((a, c) => c[1] - a[1]).forEach(([x0, h], i) => legg(b, `mu${j}-${i}-`, fjell({ x: P(x0, 0, f)[0], y: yb + 2, b: 62 * f * (.9 + .4 * fro(i + j)), h: h * f, f: j * 11 + i + 40, sno: h > 100 ? .58 : h > 70 ? .4 : .12, lys: '#a8957f', skygge: '#6f6660', dis: klem((1 - f) * .92) ** 1.25 * .8 }))); })); });
      b.fast('natt', () => b.p('natt1', 'M-4000 -2600H4200V60H-4000Z', { class: 'pl-natt' }));
      b.fast('mantel', () => { b.p('mantel1', 'M-4000 20H4200V2600H-4000Z', { fill: 'url(#pl-mantel)' }); b.p('mantel2', 'M-1800 20H2400V1400H-1800Z', { fill: 'url(#pl-drag)', opacity: .8 }); });
      // havbunnen mellom kontinentene, og plata som allerede har sunket
      const e = sA + 250 + 210 * S.lukk; b.g('havplate', { o: 1 - myk(.35, 1, S.los), transform: `translate(${(95 * S.los).toFixed(1)} ${(120 * S.los).toFixed(1)})` }, () => PL.tegn(b, 'hp', e, S.gli, { sand: false }));
      // platene: stivt berg nederst, skorpe over
      const X = [...rekke(-420, 620, 80, x => x), 800, 1100, 2400], XV = [-2400, -900, ...X.filter(x => x < 90)], XH = X.filter(x => x > -60), stiv = x => rotB(x, S) + 62 + 10 * myk(100, 600, x);
      const kv = x => x + dx * (1 - 0); // India-sida flytter seg med plata
      b.p('stivA', linje([...XH.map(x => [x, Math.max(-4, rotB(x, S) - 1)]), ...[...XH].reverse().map(x => [x, Math.min(stiv(x), x < 40 + 110 * S.rot ? Math.max(PL.topp(Math.max(0, x)) - 1, 40) : 999)])]) + 'Z', { fill: '#77655d', f: 'plata-asia' });
      const ned = x => 52 + 66 + S.rot * 62 * Math.exp(-(((x - 70) / 130) ** 2)), xs = blend(-30, 64, k);
      b.p('stivI', linje([[-2400, 50], ...XV.filter(x => x > -2000 && x < xs).map(x => [kv(x), rotB(x, S) - 1]), [kv(xs), rotB(xs, S) + 4], [kv(xs - 34), ned(xs) - 8], ...XV.filter(x => x > -2000 && x < xs - 40).reverse().map(x => [kv(x), ned(x)]), [-2400, 118]]) + 'Z', { fill: 'url(#pl-stiv)', f: 'plata-india' });
      b.p('stivk', linje([[-2400, 50], ...X.map(x => [x, rotB(x, S) - 1]), ...[...X].reverse().map(x => [x, stiv(x)]), [-2400, 118]]) + 'Z', { fill: 'url(#pl-seig)', opacity: .32 });
      // India: dyp skorpe under flakene
      const xe = blend(24, 120, k); b.p('indias', linje([[-2400, -5], ...rekke(X0, 24, 20, x => [kv(x), blend(yFlat(x) + 26, 22 + 30 * myk(-200, 60, x) * S.rot, k)]), [kv(xe), blend(50, 74 + 30 * S.rot, k)], ...rekke(xe, -420, 26, x => [kv(x), rotB(x, S)]), [-2400, 52]]) + 'Z', { fill: 'url(#pl-skorpe)', f: 'skorpa-india' });
      b.p('indiaf', linje([[-2400, -5], ...rekke(-900, X0 + 2, 6, x => [kv(x), -5]), ...rekke(X0 + 2, -200, 6, x => [kv(x), 23])]) + `L${kv(-200)} 60H-2400Z`, { fill: 'url(#pl-skorpe)' });
      // Asia
      const xa = blend(6, 40, k), A = [...rekke(xa, 620, 74, x => [x, overAsia(x, S)]), [800, overAsia(800, S)], [1100, overAsia(1100, S)], [2400, overAsia(1100, S)]], ab = [...rekke(xa + blend(44, 92, k), 620, 44, x => [x, rotB(x, S)]), [1100, rotB(1100, S)], [2400, 52]];
      b.klipp('kol-asia', linje([...A, ...[...ab].reverse()]) + 'Z'); b.p('asias', linje([...A, ...[...ab].reverse()]) + 'Z', { fill: 'url(#pl-skorpe)', f: 'skorpa-asia' });
      b.g('asial', { 'clip-path': 'url(#kol-asia)' }, () => { for (let i = 0; i < 9; i++) { const q = (i + .6) / 9.2; b.p('al' + i, linje([...rekke(xa, 620, 80, x => { const a = overAsia(x, S), c = rotB(x, S), env = Math.exp(-(((x - 60) / 170) ** 2)) * k; return [x + 24 * q * (1 - 1), blend(a, c, q) + env * (13 - 8 * q) * Math.sin((x + 26 * q) / 15 + i * .2)]; }), [1100, blend(overAsia(1100, S), rotB(1100, S), q)], [2400, blend(-20, 52, q)]]), { fill: 'none', stroke: i % 2 ? '#7d5646' : '#f1d8ab', 'stroke-width': i % 2 ? 1.6 : 5, opacity: i % 2 ? .45 : .32 }); } });
      // flakene, fra sør til nord. Hvert av dem har de samme lagene, med kalksteinen øverst
      b.g('flakene', { transform: `translate(${dx.toFixed(1)} 0)`, f: 'flak' }, () => { for (let i = 0; i < N; i++) { const F = flak(S, i), n = LAG.length, kant = b1 => rekke(0, 1, 12, a => F(a, b1)); b.g('flak' + i, { 'data-x': F(0, 1)[0].toFixed(1), f: 'skyveflak' }, () => { for (let j = 0; j < n; j++) b.p(`fl${i}-${j}`, linje([...kant((j + 1) / n), ...kant(j / n).reverse()]) + 'Z', { fill: LAG[j], stroke: '#6b4c3e', 'stroke-width': .5, 'stroke-opacity': .5, ...(j === n - 1 && { f: 'kalkstein' }) }); b.p('fk' + i, linje(kant(0)), { fill: 'none', stroke: '#4a2f27', 'stroke-width': 2, 'stroke-linecap': 'round', o: .9 * myk(.05, .3, k), f: 'forkastning' }); }); } });
      // terreng og snø oppå flakene
      b.g('sno', { o: myk(.45, .8, k), transform: `translate(${dx.toFixed(1)} 0)` }, () => { for (let i = 1; i < N; i++) { const F = flak(S, i), R = rekke(0, .42, 9, a => { const p = F(a, 1); return [p[0], p[1] - (2.5 + 7 * fro(i * 9 + Math.round(a * 21))) * (a > .01 ? 1 : .6)]; }), U = rekke(.42, .02, 9, a => { const p = F(a, 1); return [p[0], p[1] + (1 + 9 * fro(i * 5 + Math.round(a * 21))) * (1 - a * 1.6)]; }); b.p('sn' + i, linje([...R, ...U]) + 'Z', { fill: '#f7fafb', opacity: [0, .0, .85, 1, 1][i] }); } });
      b.p('gress', linje([[-2400, -5], ...rekke(-900, -250, 20, x => [kv(x), yFlat(x)])]), { fill: 'none', stroke: '#7f8f4e', 'stroke-width': 3.4, 'stroke-linejoin': 'round', o: 1 - myk(0, .3, k) });
      b.p('gress2', linje([[-2400, -5], ...rekke(-900, -200, 20, x => [x, -5])]), { fill: 'none', stroke: '#7f8f4e', 'stroke-width': 3.4, o: myk(0, .3, k) });
      b.p('gress3', linje(A), { fill: 'none', stroke: '#9a9462', 'stroke-width': 3, 'stroke-linejoin': 'round' });
      // vannet mellom dem
      b.g('vann', { o: 1 - myk(0, .16, k) }, () => { const kl = rekke(-252, 44, 22, x => [kv(x), yFlat(x)]); b.p('vann1', linje([[kv(-252), 0], [8, 0], [6, -2], [20, 20], [0, 62], ...rekke(0, kv(44), 6, x => [x, PL.topp(x) - 1]), ...kl.reverse()]) + 'Z', { fill: 'url(#pl-vann)', opacity: .9, f: 'hav' }); });
      // varmt berg nede i skorpa. Det finnes ingen vei opp til overflata
      b.g('granitt', { o: S.smelt, f: 'smelte-i-skorpa' }, () => { b.p('gr0', 'M30 40h150v96h-150z', { fill: 'url(#pl-smelte)', opacity: .8 }); for (const [x, y, rx, ry] of [[88, 92, 15, 5.5], [118, 82, 11, 4.5], [100, 72, 9, 6]]) b.e('ellipse', `gr${x}`, { cx: x, cy: y, rx, ry, fill: '#f6b27a', stroke: '#b5573a', 'stroke-width': 1.3 }); });
      b.g('piler', { o: S.pil }, () => { pil(b, 'kp1', -250, 82, 0, 96); pil(b, 'kp2', 330, 86, 180, 70); });
      b.g('skjelv', { o: S.skj > .001 ? 1 : 0 }, () => FOK.forEach(([x, y], i) => { const u = S.skj * FOK.length - i, v = klem(u), q = u > 0 && u < 2.2 ? Math.sin(klem(u / 2.2) * Math.PI) : 0; b.g('kf' + i, { o: v, transform: `translate(${x} ${y})`, f: 'fokus' }, () => { b.e('circle', 'kfr' + i, { r: (7 + 30 * klem(u / 2.2)).toFixed(1), fill: 'none', stroke: '#ffd257', 'stroke-width': 1.8, o: q * .8 }); b.e('circle', 'kfg' + i, { r: 11, fill: '#ffd257', opacity: .3 }); b.p('kfk' + i, 'M0-7.4 1.9-2.3 7.2-1.9 3 1.5 4.5 6.7 0 3.8-4.5 6.7-3 1.5-7.2-1.9-1.9-2.3Z', { fill: '#ffd257', stroke: '#2a1b12', 'stroke-width': 1.1, 'stroke-linejoin': 'round' }); }); }));
    },
    liv(k, S, t, T) { if (S.kol < .1) { const a = -252 - AVST * (1 - S.lukk); bolger(k, Math.max(a, T.ser[0] - 9), 7, t, { a: 1 - S.kol * 9, bredde: Math.max(1.1, 1.3 / T.s) }); } },
    lever: S => S.kol < .1,
  };
}
