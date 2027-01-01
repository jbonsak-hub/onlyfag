/* Havbunnsplata som bøyes ned: banen til oversiden, og stykker av plata langs banen.
   bunn: havbunnens dyp · grop: dypet i gropa (x = 0) · ned: hellingen den ender med (grader) · tykk: tykkelsen · b1, b2: hvor fort den bøyes */
import { klem } from '../trinn/trinn.js?v=2';
import { bland, blend, fro, linje, myk, rekke, ved } from './tegn.js?v=2';
export const SK = 11; // havbunnsskorpa
export function lagPlate({ bunn, grop, ned, tykk, b1 = 300, b2 = 300, farger = ['#4f8a99', '#457d8d', '#3c7080', '#346373', '#2c5665'], skorpe = '#9ac7ba' }) {
  const lag = xb => { const P = []; let x = xb, y = bunn; for (let s = 0; s <= 1100; s += 4) { const f = ned * Math.PI / 180 * myk(0, 1, .5 * klem(s / b2) + .5 * klem(s / b1)); P.push([x, y, f]); x += 4 * Math.cos(f); y += 4 * Math.sin(f); } return P; };
  let xb = -60; for (let i = 0; i < 40; i++) xb += (ved(lag(xb), 0) - grop) * .8; const B = lag(xb), xs = [];
  /** Punktet på oversiden i banelengden s (0 der bøyen starter), med hellingen */
  const pkt = s => { if (s <= 0) return [xb + s, bunn, 0]; const i = Math.min(B.length - 2, Math.floor(s / 4)), u = s / 4 - i, a = B[i], c = B[i + 1]; return [blend(a[0], c[0], u), blend(a[1], c[1], u), blend(a[2], c[2], u)]; };
  /** Punktet n under oversiden */
  const inn = (s, n) => { const [x, y, f] = pkt(s); return [x - n * Math.sin(f), y + n * Math.cos(f)]; }, topp = x => x <= xb ? bunn : ved(B, x), sVed = x => { let a = 0, c = 1000; for (let i = 0; i < 24; i++) { const m = (a + c) / 2; pkt(m)[0] < x ? a = m : c = m; } return a; }, sA = sVed(0);
  const stripe = (n0, n1, s1 = 1040) => { const P = [[-2400, bunn + n0]], Q = [[-2400, bunn + n1]]; for (let s = 0; s <= s1; s += 12) { P.push(inn(s, n0)); Q.push(inn(s, n1)); } return linje([...P, ...Q.reverse()]) + 'Z'; };
  return { bunn, tykk, xb, pkt, inn, topp, sVed, sA, stripe,
    /** Plata før den møter den andre: helt flat fram til x1. Tegnes én gang. */
    flat(b, id, x1) {
      const R = (n0, n1) => `M-2400 ${bunn + n0}H${x1}V${bunn + n1}H-2400Z`, n = tykk - SK, k = 38; let d = '', d2 = '';
      b.p(id + 'skygge', R(tykk, tykk + 10), { fill: '#1d1a26', opacity: .28 }); farger.forEach((v, i) => b.p(id + 'stiv' + i, R(SK + n * i / 5 - .4, SK + n * (i + 1) / 5), { fill: v })); b.p(id + 'seig', R(SK, tykk), { fill: 'url(#pl-seig)', opacity: .5 }); b.p(id + 'skorpe', R(0, SK), { fill: skorpe }); b.p(id + 'sk2', R(SK - 1.3, SK), { fill: '#1e4653', opacity: .4 }); b.p(id + 'sand', R(-2.6, .6), { fill: '#d9c795' });
      for (let i = 0, u = x1 - 12; u > -1400; u -= k, i++) { const g = bunn + 16 + (tykk - 40) * fro(i + 300); d += linje([[u, bunn + 1], [u - 3, bunn + SK - 1]]); d2 += linje([[u - 14, g], [u - 2 + 8 * fro(i), g]]); }
      b.p(id + 'fuger', d, { fill: 'none', stroke: bland(skorpe, '#0d3a44', .55), 'stroke-width': 1.3, opacity: .55 }); b.p(id + 'striper', d2, { fill: 'none', stroke: '#cfeae6', 'stroke-width': 1.3, 'stroke-linecap': 'round', opacity: .26 }); b.p(id + 'kant', `M-2400 ${bunn}H${x1}`, { fill: 'none', stroke: '#e5f4e6', 'stroke-width': 1.1, opacity: .65 });
    },
    /** Tegner plata fram til banelengden e. gli: hvor langt den har flyttet seg. fra: er plata revet av, begynner den her */
    tegn(b, id, e, gli, { a = {}, sand = true, fra } = {}) {
      const [x, y, f] = pkt(e), c = Math.cos(f), s = Math.sin(f), p = (n, d) => [x - s * n + c * d, y + c * n + s * d], n = tykk - SK, sh = gli * 150, k = 38;
      const bak = fra == null ? [p(3000, -5000), p(-3000, -5000)] : (() => { const [X, Y, F] = pkt(fra); return [[X - 500 * Math.sin(F), Y + 500 * Math.cos(F)], [X + 200 * Math.sin(F), Y - 200 * Math.cos(F)]]; })(), v = fra == null ? 3000 : 500;
      b.klipp(id + '-ende', linje([p(fra == null ? -v : -200, 0), p(0, 0), p(20, 6), p(tykk - 22, 6), p(tykk, 0), p(v, 0), ...bak]) + 'Z');
      b.g(id, { 'clip-path': `url(#${id}-ende)`, f: 'plate', ...a }, () => {
        b.fast(id + 'f', () => { b.p(id + 'skygge', stripe(tykk, tykk + 10), { fill: '#1d1a26', opacity: .28 }); farger.forEach((v, i) => b.p(id + 'stiv' + i, stripe(SK + n * i / 5 - .4, SK + n * (i + 1) / 5), { fill: v })); b.p(id + 'seig', stripe(SK, tykk), { fill: 'url(#pl-seig)', opacity: .5 }); b.p(id + 'skorpe', stripe(0, SK), { fill: skorpe, f: 'havbunnsskorpe' }); b.p(id + 'sk2', stripe(SK - 1.3, SK), { fill: '#1e4653', opacity: .4 }); if (sand) b.p(id + 'sand', stripe(-2.6, .6, sA + 30), { fill: '#d9c795' }); });
        // fuger og striper som følger plata, så man ser at den flytter seg
        let d = '', d2 = ''; for (let u = -1400 + sh % k; u < e; u += k) { const i = Math.round((u - sh) / k), g = 16 + (tykk - 40) * fro(i + 300); d += linje([inn(u, 1), inn(u - 3, SK - 1)]); d2 += linje([inn(u + 8, g), inn(u + 20 + 10 * fro(i), g + 9)]); }
        b.p(id + 'fuger', d, { fill: 'none', stroke: bland(skorpe, '#0d3a44', .55), 'stroke-width': 1.3, opacity: .55, f: 'flytter-seg', 'data-gli': gli.toFixed(2) }); b.p(id + 'striper', d2, { fill: 'none', stroke: '#cfeae6', 'stroke-width': 1.3, 'stroke-linecap': 'round', opacity: .26 });
        b.fast(id + 'k', () => b.p(id + 'kant', linje([[-2400, bunn], ...rekke(0, 1020, 85, s => inn(s, 0))]), { fill: 'none', stroke: '#e5f4e6', 'stroke-width': 1.1, opacity: .65 }));
      });
    } };
}
