/* En havbunnsplate synker. Samme tegning brukes for Andesfjellene (plata over er et kontinent) og Marianene (plata over er også havbunn).
   Nullpunktet er havflata rett over gropa. Nedover er pluss. Høyder er tegnet rundt fem ganger for store.
   S: syn hvor langt ned plata har nådd (0–1) · gli hvor langt den har flyttet seg · kile sand som er skrapt av · skj skjelv · vann · smelt · mag · v vulkan · fj fjell og tykk skorpe · pil ·
   flat 1 når begge platene ligger flate, kant i kant, og 0 når den ene er bøyd ned */
import { bland, blend, bolger, fro, gnist, linje, myk, rekke, royk, ru, skyer, ved } from './tegn.js?v=2';
import { fjell, kjegle, legg } from './land.js?v=2';
import { lagPlate } from './plate.js?v=2';
import { klem } from '../trinn/trinn.js?v=2';

export function subduksjon(o) {
  const HAV = !!o.hav, N = HAV ? { bunn: 56, grop: 109, ned: 50, tykk: 92, b1: 420, b2: 330, vx: 206, lengde: 590 } : { bunn: 44, grop: 82, ned: 31, tykk: 86, vx: 240, lengde: 625 }, H = -62, VPx = HAV ? 620 : 640;
  const PL = lagPlate({ ...N, ...(HAV && { farger: ['#3e7283', '#376878', '#305d6d', '#295262', '#234857'], skorpe: '#83b3ad' }) }), { pkt, inn, topp, sA } = PL, slutt = S => blend(sA + 46, sA + N.lengde, S.syn);
  // ---- plata over: overflata, undersiden av skorpa og undersiden av plata ----
  const over = S => { const f = S.fj, v = S.v; return HAV
    ? [[-6, N.grop], [10, N.grop - 5 - 9 * S.kile], [34, 84 - 8 * S.kile], [62, 62], [96, 46], [130, 40], [150, 39], [262, 38], [330, 41], [420, 40], [700, 42], [2400, 42]]
    : [[-4, N.grop], [14, N.grop - 7 - 11 * S.kile], [40, 50 - 9 * S.kile], [62, 20], [79, 0], [92, -7], [130, -11 - 9 * f], [168, -13 - 15 * f], [200, -14 - 21 * f], [240, -15 - 25 * f], [284, -14 - 27 * f], [304, -14 - 46 * f], [320, -14 - 40 * f], [336, -13 - 62 * f], [356, -13 - 38 * f], [374, -12 - 52 * f], [394, -12 - 80 * f], [412, -11 - 56 * f], [428, -11 - 40 * f], [448, -11 - 58 * f], [466, -10 - 50 * f], [492, -10 - 24 * f], [530, -9 - 12 * f], [600, -8 - 2 * f], [720, -7], [2400, -7]]; };
  const skB = (x, S) => HAV ? 53 : blend(50, 58, myk(80, 400, x)) + 30 * S.fj * Math.exp(-(((x - 330) / 150) ** 2)), plB = (x, S) => HAV ? blend(84, 108, myk(240, 620, x)) : blend(98, 132, myk(200, 620, x)) + 20 * S.fj * Math.exp(-(((x - 330) / 190) ** 2));
  const X = [...rekke(-4, 560, 94, x => x), 640, 760, 1000, 2400];
  const VY = S => HAV ? 39 : ved(over(S), N.vx), VB = HAV ? 96 : 74, VH = S => (HAV ? 76 : 80) * S.v ** .85, kon = u => .3 * (1 - u) + .7 * (1 - u) ** 1.75; // vulkanen: halve bredden ved foten, og høyden
  const kjegleprofil = (S, k) => { const h = VH(S) * k, w = VB * (.35 + .65 * k) * (.5 + .5 * S.v), y = VY(S), r = 5; return [...rekke(0, 1, 14, u => [N.vx - r - (w - r) * kon(u), y - h * u]), [N.vx, y - h + 3.4 * S.v], ...rekke(1, 0, 14, u => [N.vx + r + (w - r) * kon(u), y - h * u])]; };
  const smX = N.vx - 2, smY = HAV ? 184 : 158, gang = S => gangkurver(S).map((c, i) => (i ? 'C' : `M${c[0].join(' ')}C`) + c.slice(1).map(p => p.map(v => v.toFixed(1)).join(' ')).join(' ')).join('');
  const FOKUS = HAV ? [[-26, 3, 0], [44, -2, 0], [104, 4, 0], [158, 26, 0], [226, 24, 1], [292, 28, 1], [352, 24, 1], [428, 28, 2], [492, 24, 2]] : [[-20, 4, 0], [56, -2, 0], [116, 2, 0], [176, 24, 0], [250, 26, 1], [318, 22, 1], [384, 28, 1], [468, 24, 2], [548, 26, 2]];
  const FF = ['#ffd257', '#ff8a5c', '#b58cf0'];

  return {
    fokus: i => inn(sA + FOKUS[i][0], FOKUS[i][1]), fjern: (S, i) => fjernvulkaner(S)[i],
    bygg(b, S) {
      const O = over(S), e = slutt(S);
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
      b.fast('mantel', () => { b.p('mantel1', 'M-4000 20H4200V2600H-4000Z', { fill: 'url(#pl-mantel)' }); b.p('mantel2', 'M-1800 20H2400V1400H-1800Z', { fill: 'url(#pl-drag)', opacity: .8 }); });
      b.p('glo', `M${smX - 150} ${smY - 78}h300v156h-300z`, { fill: 'url(#pl-smelte)', o: S.smelt * .96, f: 'smelte' });
      PL.tegn(b, 'pl', e, S.gli);
      // plata over
      const oo = plataOver(b, '', S, O, topp);
      // sand og leire som blir skrapt av og hoper seg opp ved gropa
      b.g('kile', { f: 'sandkile' }, () => { const w = 24 + 54 * S.kile, n = 5, yo = x => ved(O, x) + .3, sp = i => { const a = .6 * w * i / n, c = w * i / n, A = [a - 4 * (1 - i / n), topp(a) - .3], C = [c - 5 * (1 - i / n), yo(c)]; return rekke(0, 1, 6, u => [blend(A[0], C[0], u ** 1.15), blend(A[1], C[1], u ** .8)]); };
        for (let i = 0; i < n; i++) { const a = sp(i), c = sp(i + 1), x0 = a[6][0], x1 = c[6][0]; b.p('kile' + i, linje([...a, ...rekke(x0, x1, 3, x => [x, yo(x)]), ...c.reverse()]) + 'Z', { fill: ['#dcc793', '#cdb47c', '#d8c28b', '#c6ab73', '#d2ba82'][i], stroke: '#7f6a41', 'stroke-width': 1.1, 'stroke-linejoin': 'round' }); } });
      // magmaen: fra stedet der det smelter, gjennom skorpa og opp i vulkanen
      kjeglen(b, S);
      const magma = () => b.g('magma', { o: myk(0, .06, S.mag), f: 'magma' }, () => { const d = gang(S), a = { fill: 'none', 'stroke-linecap': 'round', pathLength: 1, 'stroke-dasharray': '1 1.2', 'stroke-dashoffset': (1 - myk(0, 1, S.mag)).toFixed(3) }; b.p('mag1', d, { ...a, stroke: '#f08440', 'stroke-width': 17, opacity: .2 }); b.p('mag2', d, { ...a, stroke: '#a8432a', 'stroke-width': 7 }); b.p('mag3', d, { ...a, stroke: '#ffae54', 'stroke-width': 4.4 }); b.p('mag4', d, { ...a, stroke: '#ffe29a', 'stroke-width': 1.5 }); const k = myk(.45, .8, S.mag); b.e('ellipse', 'kammer', { cx: N.vx + 1, cy: HAV ? 52 : 18, rx: (23 * k).toFixed(1), ry: ((HAV ? 5 : 8) * k).toFixed(1), fill: 'url(#pl-magma)', stroke: '#a8432a', 'stroke-width': 1.6, o: k }); });
      if (!HAV) magma();
      // havet foran: snittflaten gjennom vannet
      const vann = HAV ? [[-2200, 0], [2400, 0], [2400, 42], ...oo.slice().reverse()] : [[-2200, 0], [79, 0], ...oo.filter(p => p[0] < 79).reverse()], bunnv = []; for (let x = -4; x > -420; x -= 14) bunnv.push([x, topp(x) - 2]); bunnv.push([-2200, N.bunn - 2]);
      b.p('vann', linje([...vann, ...bunnv]) + 'Z', { fill: 'url(#pl-vann)', opacity: HAV ? .8 : .9, f: 'hav' });
      if (HAV) magma();
      b.fast('straaler', () => { let d = ''; for (let i = 0; i < 16; i++) { const x = -1000 + i * 78 + 30 * fro(i), w = 9 + 22 * fro(i + 4), h = 34 + 16 * fro(i + 7); if (x > (HAV ? 900 : 30)) continue; d += `M${x} 0h${w}l${-h * .5 - 6} ${h}h${-w - 8}Z`; } b.p('straale', d, { fill: '#d8f6f6', opacity: .07 }); });
      b.g('flaten', { o: 1 - S.flat }, () => flatelinje(b, '', oo)); b.g('for', { o: S.flat, f: 'flate-plater' }, () => b.fast('for1', () => flatePlater(b, S)));
      // piler på platene
      b.g('piler', { o: S.pil, f: 'piler' }, () => { pil(b, 'p1', -206, N.bunn + N.tykk * .55, 0, 104); if (HAV) pil(b, 'p2', 470, 76, 180, 58); else pil(b, 'p2', 470, 84, 180, 84); });
      b.g('pilned', { o: S.piln }, () => { const a = pkt(blend(sA + 40, e - 150, klem(S.syn * 1.3))); const n = [a[0] - 44 * Math.sin(a[2]), a[1] + 44 * Math.cos(a[2])]; pil(b, 'p3', n[0], n[1], a[2] * 180 / Math.PI, 92); });
      // skjelv: stedet der hvert skjelv starter
      b.g('skjelv', { o: S.skj > .001 ? 1 : 0 }, () => FOKUS.forEach(([ds, n, d], i) => { const u = S.skj * FOKUS.length - i, p = inn(sA + ds, n), v = klem(u), k = u > 0 && u < 2.2 ? Math.sin(klem(u / 2.2) * Math.PI) : 0; b.g('f' + i, { o: v, transform: `translate(${p[0].toFixed(1)} ${p[1].toFixed(1)})`, f: 'fokus', 'data-dyp': d, 'data-n': n }, () => { b.e('circle', 'fr' + i, { r: (7 + 26 * klem(u / 2.2)).toFixed(1), fill: 'none', stroke: FF[d], 'stroke-width': 1.8, o: k * .8 }); b.e('circle', 'fg' + i, { r: 11, fill: FF[d], opacity: .28 }); b.p('fk' + i, 'M0-7.4 1.9-2.3 7.2-1.9 3 1.5 4.5 6.7 0 3.8-4.5 6.7-3 1.5-7.2-1.9-1.9-2.3Z', { fill: FF[d], stroke: '#2a1b12', 'stroke-width': 1.1, 'stroke-linejoin': 'round' }); }); }));
      if (o.mer) o.mer(b, S, this);
    },
    liv(k, S, t, T) {
      const [x0, , x1] = T.ser; if (T.vy < 20) bolger(k, Math.max(x0 - 9, -2000), Math.min(x1 + 9, HAV ? 2300 : 78), t, { bredde: Math.max(1.1, 1.3 / T.s) });
      // vann fra plata: dråper som stiger opp i mantelen over
      if (S.vann > .01) for (let i = 0; i < 34; i++) { const ds = (HAV ? 150 : 166) + (HAV ? 120 : 138) * fro(i + 3), [ax, ay] = inn(sA + ds, -2), ty = smY + 8 + 12 * fro(i + 9), u = ((t * (.1 + .05 * fro(i + 2)) + fro(i * 7)) % 1), x = ax + (smX + (fro(i + 4) - .5) * 110 - ax) * u * .6 + 2.4 * Math.sin(u * 9 + i), y = ay + (ty - ay) * u, a = S.vann * Math.min(1, u * 7) * Math.min(1, (1 - u) * 3.4), r = 1.5 + 1.5 * fro(i); k.globalAlpha = a; k.fillStyle = '#aef0ff'; k.beginPath(); k.moveTo(x, y - r * 2.1); k.quadraticCurveTo(x + r * 1.5, y + r * .2, x, y + r * 1.1); k.quadraticCurveTo(x - r * 1.5, y + r * .2, x, y - r * 2.1); k.fill(); }
      k.globalAlpha = 1;
      // små lommer av smeltet berg som samler seg og stiger
      if (S.smelt > .01) for (let i = 0; i < 16; i++) { const u = ((t * .05 + fro(i * 3)) % 1), a0 = fro(i + 60) * 6.28, x = smX + 62 * Math.cos(a0) * (1 - u * .75) * (.5 + .5 * fro(i + 70)), y = smY + 14 * Math.sin(a0) * (1 - u) - 16 * u, r = (3.2 + 4.2 * fro(i + 80)) * (.6 + .6 * u); gnist(k, x, y, r * 2, S.smelt * .8 * Math.sin(u * Math.PI)); }
      if (S.mag > .05) { const P = gangpunkter(S); for (let i = 0; i < 9; i++) { const u = (t * .085 + i / 9) % 1; if (u > S.mag * 1.02) continue; const p = P(u); gnist(k, p[0], p[1], 6.5, .75 * Math.min(1, S.mag * 1.4)); } }
      const topY = VY(S) - VH(S); if (S.utb > .01) { gnist(k, N.vx, topY + 1, 13, S.utb * .9); royk(k, N.vx + 1, topY - 1, t, { h: HAV ? 74 : 86, b: 17, vind: 54, a: S.utb }); }
      if (S.utb > .01 && o.fjernrok !== false) for (const [x, y, q] of fjernvulkaner(S)) royk(k, x, y, t, { n: 12, h: 46 * q, b: 9 * q, vind: 34 * q, a: S.utb * .6 * (HAV ? S.bue : 1), f: q, fart: .06 });
      if (o.liv) o.liv(k, S, t, T);
    },
    lever: S => o.lever?.(S) ?? true,
  };

  /** Plata over. O er overflata, lav gir oversiden av plata under, som den aldri går lavere enn. n skiller den flate utgaven fra den vanlige. */
  function plataOver(b, n, S, O, lav) {
    const grense = f => X.map(x => [x, Math.max(ved(O, x), Math.min(f(x, S), lav(x) - .5))]), skorpe = grense(skB), bunn = grense(plB), flate = O.filter(p => p[0] >= -4);
    b.klipp('pl-over' + n, linje([...flate, ...[...skorpe].reverse()]) + 'Z');
    b.p('stivo' + n, linje([...skorpe, ...[...bunn].reverse()]) + 'Z', { fill: HAV ? '#4c7f86' : 'url(#pl-stiv)', f: 'plata-over' }); b.p('stivok' + n, linje([...skorpe, ...[...bunn].reverse()]) + 'Z', { fill: 'url(#pl-seig)', opacity: .5 });
    b.p('bunnk' + n, linje(bunn), { fill: 'none', stroke: '#1d1a26', 'stroke-width': 3, opacity: .22 });
    b.p('skorpe' + n, linje([...flate, ...[...skorpe].reverse()]) + 'Z', { fill: HAV ? '#a9c9b2' : 'url(#pl-skorpe)', f: 'skorpa-over' });
    b.g('lagene' + n, { 'clip-path': `url(#pl-over${n})` }, () => {
      if (!HAV) { for (let k = 0; k < 8; k++) { const q0 = k / 8 + .03, lag = (q, id, at) => b.p(id, () => { const P = []; for (let x = 0; x <= 1160; x += x < 620 ? 9 : 60) { const a = ved(O, x), c = Math.min(skB(x, S), lav(x)), env = Math.exp(-(((x - 320) / 165) ** 2)), y = blend(a, c, q); P.push([x, y + S.fj * env * 9 * Math.sin((x + k * 9) / 15.5) * (1 - q * .55) + 1.6 * ru(x * .02, k)]); } return linje(P); }, at); lag(q0 + .055, 'lagb' + n + k, { fill: 'none', stroke: k % 2 ? '#8a6049' : '#f4dcae', 'stroke-width': k % 2 ? 3.4 : 5, opacity: k % 2 ? .28 : .3 }); lag(q0, 'lag' + n + k, { fill: 'none', stroke: '#6f4b3b', 'stroke-width': .8, opacity: .42 }); } b.fast('stein' + n, () => b.p('stein1' + n, 'M-10 -140H2400V150H-10Z', { fill: 'url(#pl-stein)', opacity: .5 })); }
      b.fast('kornet' + n, () => b.p('korn1' + n, 'M-10 -140H2400V150H-10Z', { fill: 'url(#pl-korn)', opacity: .55 }));
    });
    b.p('skille' + n, linje(skorpe), { fill: 'none', stroke: HAV ? '#234e57' : '#5a4238', 'stroke-width': 1.5, opacity: .55 });
    return flate;
  }
  /** Før eleven har svart på hvem som synker: begge platene ligger flate, kant i kant */
  function flatePlater(b, S0) {
    const S = { ...S0, fj: 0, kile: 0, v: 0 }, O = HAV ? [[-4, 41], [150, 40], [330, 41], [700, 42], [2400, 42]] : [[-4, 42], [12, 40], [34, 27], [56, 9], [79, 0], ...over(S).filter(p => p[0] > 79)];
    b.p('for-sjo', 'M-2400 0H2400V9H-2400Z', { fill: '#3f8ba8' }); b.p('for-luft', 'M-2400 8H2400V21H-2400Z', { fill: 'url(#pl-himmel)' }); b.p('for-natt', 'M-2400 0H2400V60H-2400Z', { class: 'pl-natt' });
    b.p('for-mantel', 'M-4000 20H4200V2600H-4000Z', { fill: 'url(#pl-mantel)' }); b.p('for-mantel2', 'M-1800 20H2400V1400H-1800Z', { fill: 'url(#pl-drag)', opacity: .8 });
    PL.flat(b, 'for-pl', -5.5); const oo = plataOver(b, '0', S, O, () => 1e4);
    b.p('for-vann', linje([[-2200, 0], ...(HAV ? [[2400, 0]] : [[79, 0]]), ...oo.filter(p => HAV || p[0] < 79).reverse(), [-5, N.bunn - 2], [-2200, N.bunn - 2]]) + 'Z', { fill: 'url(#pl-vann)', opacity: HAV ? .8 : .9 });
    flatelinje(b, '0', oo);
  }
  function flatelinje(b, n, oo) { b.p('flate' + n, linje(oo.filter(p => p[0] >= (HAV ? 0 : 78))), { fill: 'none', stroke: HAV ? '#dcead2' : '#7f8553', 'stroke-width': HAV ? 1.2 : 3.4, 'stroke-linejoin': 'round', opacity: HAV ? .7 : 1 }); if (!HAV) b.p('flate2' + n, linje(oo.filter(p => p[0] >= 78).map(([x, y]) => [x, y - 1.6])), { fill: 'none', stroke: '#c9c58c', 'stroke-width': 1.1, opacity: .85 }); }

  /** Magmaens vei opp, i to kurver. Den går aldri høyere enn bakken eller vulkanen som er bygd til nå. */
  function gangkurver(S) { const e = VY(S) - VH(S) + 3, h = 40 - e, k = .4 * h / (smY - 98); return [[[smX, smY - 4], [smX + 20, smY - 34], [N.vx - 15, smY - 58], [N.vx - 1, 40]], [[N.vx - 1, 40], [N.vx - 1 + 14 * k, 40 - .4 * h], [N.vx + 3, 40 - .74 * h], [N.vx, e]]]; }
  /** Punktene på veien, for gnistene */
  function gangpunkter(S) { const [a, c] = gangkurver(S), q = (p, u) => [0, 1].map(j => (1 - u) ** 3 * p[0][j] + 3 * (1 - u) ** 2 * u * p[1][j] + 3 * (1 - u) * u * u * p[2][j] + u ** 3 * p[3][j]); return u => u < .5 ? q(a, u * 2) : q(c, u * 2 - 1); }
  /** Snittet gjennom vulkanen: lag på lag av lava og aske */
  function kjeglen(b, S) {
    b.g('vulkan', { o: myk(0, .04, S.v), f: 'vulkan' }, () => {
      const K = [1, .86, .71, .56, .41, .26], F = HAV ? ['#7d6f5f', '#a8917a', '#6f6257', '#9a8570', '#655950', '#8d7a68'] : ['#8a6f5f', '#c7aa88', '#77604f', '#b99b7b', '#6d584c', '#a98d72'];
      K.forEach((k, i) => b.p('vk' + i, linje(kjegleprofil(S, k)) + 'Z', { fill: F[i], stroke: '#3d2d27', 'stroke-width': .7, 'stroke-opacity': .5 }));
      const P = kjegleprofil(S, 1); b.p('vkh', linje(P.slice(15).concat([[N.vx, VY(S)]])) + 'Z', { fill: '#2a1c1c', opacity: .16 });
      if (HAV) { const gr = P.filter(p => p[1] < 3); b.p('vkg', gr.length > 2 ? linje(gr) + 'Z' : '', { fill: '#6f8f5a', opacity: .55 }); b.p('vkk', linje(P), { fill: 'none', stroke: '#d8dcb4', 'stroke-width': 1.4, opacity: .8 }); }
      else { const sn = P.filter(p => p[1] < VY(S) - VH(S) * .72); b.p('vks', linje(sn), { fill: 'none', stroke: '#f6f8f8', 'stroke-width': 3.6, 'stroke-linejoin': 'round', o: myk(.6, .9, S.v) }); b.p('vkk', linje(P), { fill: 'none', stroke: '#d9c6a0', 'stroke-width': 1, opacity: .6 }); }
    });
  }
  /** Andesfjellene bak snittet: kyst, fjellkjede og vulkaner på rekke mot horisonten */
  function landskap(b, S) {
    const P = (x, y, f) => [VPx + (x - VPx) * f, H + (y - H) * f];
    b.fast('kyst', () => { b.p('slette', linje([[79, 0], ...rekke(1, .02, 24, f => { const [x, y] = P(79, 0, f); return [x + 9 * f * ru(f * 23), y]; }), [VPx, H], [4200, H], [4200, 30], [79, 30]]) + 'Z', { fill: '#b7ab83' }); b.p('slette2', linje([P(520, -7, 1), P(520, -7, .02), [4200, H], [4200, 30], [520, 30]]) + 'Z', { fill: '#93a06f' }); b.p('slette3', `M${VPx - 20} ${H}H4200V${H + 30}H520Z`, { fill: 'url(#pl-dis)' }); b.p('brenning', linje(rekke(1, .05, 24, f => { const [x, y] = P(79, 0, f); return [x + 9 * f * ru(f * 23) - 1, y]; })), { fill: 'none', stroke: '#f3f7ee', 'stroke-width': 1.5, opacity: .75 }); });
    b.fast('haug', () => { [[.5, 300, 30, 9], [.62, 330, 36, 10], [.8, 372, 44, 11], [.95, 455, 52, 10], [.7, 470, 40, 9]].forEach(([f, x, w, h], i) => { const [X, Y] = P(x, -8, f); b.p('haug' + i, `M${X - w} ${Y + 2}Q${X - w * .4} ${Y - h} ${X} ${Y - h}T${X + w} ${Y + 2}Z`, { fill: bland('#a89c74', '#b9cdd6', (1 - f) * .6) }); }); });
    const g = Math.max(.02, S.fj);
    [.13, .19, .27, .37, .5, .66, .84].forEach((f, j) => {
      const yb = P(0, -10, f)[1];
      b.g('kjede' + j, { o: myk(.02, .16, S.fj), transform: `translate(0 ${yb.toFixed(1)}) scale(1 ${g.toFixed(3)}) translate(0 ${-yb.toFixed(1)})`, f: 'fjellkjede' }, () => b.fast('kjedef' + j, () => { const L = []; for (let i = 0; i < 6; i++) { const x0 = 300 + i * 46 + 22 * (fro(j * 9 + i) - .5), h0 = [92, 124, 142, 150, 122, 76][i] * (.78 + .44 * fro(j * 5 + i + 2)); L.push([x0, h0, i]); } for (const [x0, h0, i] of L.sort((a, c) => c[1] - a[1])) { const [x] = P(x0, 0, f); legg(b, `fj${j}-${i}-`, fjell({ x, y: yb + 2, b: 68 * f * (.9 + .35 * fro(i + j)), h: h0 * f, f: j * 13 + i, sno: h0 > 95 ? .42 : .22, dis: klem((1 - f) * .92) ** 1.25 * .85 })); } }));
      if (j > 1) { const V = P(N.vx, -14, f + .03); b.g('rad' + j, { o: myk(0, .05, S.v), transform: `translate(0 ${V[1].toFixed(1)}) scale(1 ${Math.max(.02, S.v).toFixed(3)}) translate(0 ${-V[1].toFixed(1)})`, f: 'vulkanrekke' }, () => b.fast('radf' + j, () => legg(b, 'rk' + j + '-', kjegle({ x: V[0], y: V[1] + 1, b: 74 * f, h: 84 * f, f: j, bue: 1.5, dis: klem((1 - f) * .9) ** 1.25 * .8 })))); }
    });
  }
  function fjernvulkaner(S) { if (HAV) return o.oyer ? OYER.slice(1, 4).map(([x, y, q]) => [x, y - 34 * q * S.bue, q]) : []; return [.27, .37, .5, .66, .84].map(f => { const x = VPx + (N.vx - VPx) * (f + .03), y = H + (-14 - H) * (f + .03); return [x, y - 84 * f * S.v, f]; }).slice(1, 4); }
  /** Øybuen bak snittet */
  function oyer(b, S) { if (!o.oyer) return; b.g('oyer', { f: 'oybue' }, () => OYER.slice().reverse().forEach(([x, y, q], i) => b.g('oy' + i, { o: myk(.55, .75, S.bue), transform: `translate(0 ${y}) scale(1 ${Math.max(.02, S.bue).toFixed(3)}) translate(0 ${-y})` }, () => b.fast('oyf' + i, () => { b.e('ellipse', 'bre' + i, { cx: x, cy: y + .5, rx: 46 * q, ry: 4.2 * q, fill: '#dff1ee', opacity: .75 }); legg(b, 'oyk' + i + '-', kjegle({ x, y, b: 44 * q, h: 34 * q, f: i + 5, sno: 0, bue: 1.35, lys: '#8ba46e', skygge: '#55704f', dis: klem(1 - q) * .8 })); })))); }
}
const OYER = [[300, -12, .86], [376, -23, .7], [443, -32, .56], [500, -40, .44], [547, -46.5, .34], [585, -51.5, .26]];
/** Pil inne i en plate */
export function pil(b, id, x, y, v, l, a = {}) { const w = 8, h = 20, k = 25; b.p(id, `M${-l / 2} ${-w}H${l / 2 - k}V${-h}L${l / 2} 0 ${l / 2 - k} ${h}V${w}H${-l / 2}Q${-l / 2 - 5} 0 ${-l / 2} ${-w}Z`, { fill: '#fff', 'fill-opacity': .93, stroke: '#0b2230', 'stroke-opacity': .3, 'stroke-width': 1.5, 'stroke-linejoin': 'round', transform: `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${v.toFixed(1)})`, ...a }); }
