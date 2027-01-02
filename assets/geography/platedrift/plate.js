/* Havbunnsplata som bøyes ned: banen til oversiden, og stykker av plata langs banen.
   bunn: havbunnens dyp · grop: dypet i gropa (x = 0) · ned: hellingen den ender med (grader) · tykk: tykkelsen · b1, b2: hvor fort den bøyes */
import { klem } from '../trinn/trinn.js?v=3';
import { bland, blend, fro, linje, myk, rekke, ved } from './tegn.js?v=3';
export const SK = 11; // havbunnsskorpa
/** Regner langs en bane: B har punkter [x, y, helling] for hver fjerde enhet, og før xb er plata flat */
const langs = (B, xb, bunn) => {
  /** Punktet på oversiden i banelengden s (0 der bøyen starter), med hellingen */
  const pkt = s => { if (s <= 0) return [xb + s, bunn, 0]; const i = Math.min(B.length - 2, Math.floor(s / 4)), u = s / 4 - i, a = B[i], c = B[i + 1]; return [blend(a[0], c[0], u), blend(a[1], c[1], u), blend(a[2], c[2], u)]; };
  /** Punktet n under oversiden */
  const inn = (s, n) => { const [x, y, f] = pkt(s); return [x - n * Math.sin(f), y + n * Math.cos(f)]; }, topp = x => x <= xb ? bunn : ved(B, x), sVed = x => { let a = 0, c = 1000; for (let i = 0; i < 24; i++) { const m = (a + c) / 2; pkt(m)[0] < x ? a = m : c = m; } return a; };
  return { pkt, inn, topp, sVed };
};
export function lagPlate({ bunn, grop, ned, tykk, b1 = 300, b2 = 300, farger = ['#4f8a99', '#457d8d', '#3c7080', '#346373', '#2c5665'], skorpe = '#9ac7ba' }) {
  const lag = xb => { const P = []; let x = xb, y = bunn; for (let s = 0; s <= 1100; s += 4) { const f = ned * Math.PI / 180 * myk(0, 1, .5 * klem(s / b2) + .5 * klem(s / b1)); P.push([x, y, f]); x += 4 * Math.cos(f); y += 4 * Math.sin(f); } return P; };
  let xb = -60; for (let i = 0; i < 40; i++) xb += (ved(lag(xb), 0) - grop) * .8; const { pkt, inn, topp, sVed } = langs(lag(xb), xb, bunn), sA = sVed(0);
  const stripe = (n0, n1, s1 = 1040) => { const P = [[-2400, bunn + n0]], Q = [[-2400, bunn + n1]]; for (let s = 0; s <= s1; s += 12) { P.push(inn(s, n0)); Q.push(inn(s, n1)); } return linje([...P, ...Q.reverse()]) + 'Z'; };
  return { bunn, tykk, xb, pkt, inn, topp, sVed, sA, stripe, farger, skorpe,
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

/** Myk kurve gjennom punktene, som punkter */
const gjennom = (P, q = 5) => { const ut = [P[0]]; for (let i = 0; i < P.length - 1; i++) { const a = P[i - 1] || P[i], b = P[i], c = P[i + 1], d = P[i + 2] || c; for (let j = 1; j <= q; j++) { const t = j / q; ut.push([0, 1].map(k => .5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t ** 3))); } } return ut; };
/** Plata som synker, fra den ligger flat kant i kant med naboen, til den er ferdig bøyd. Ett tall, boy (0–1), gir hele formen. Ved 1 er banen den samme som i lagPlate.
    Enden, fugene og strekene ligger fast i plata, så alt flytter seg like langt hele tida: først boy, så gli (i enheter).
    lengde: hvor langt forbi gropa enden er når boy er 1 · ende: enden av plata i tre former, [langs plata, nedover i den] fra oversiden og rundt til undersiden: først mot naboen, så som en kile, så som en tunge */
export function lagSynkeplate({ lengde, ende, ...v }) {
  const PL = lagPlate(v), { bunn, tykk, xb, sA, farger, skorpe } = PL, V = rekke(0, 1400, 350, s => PL.pkt(s)[2]), L = sA + lengde + xb, E = ende.map(P => gjennom(P)), S0 = rekke(0, Math.max(v.b1 || 300, v.b2 || 300), 30, s => s); let F;
  /** Hvor ferdig bøyd plata er. Den bøyes mest i starten, så enden går skrått ned og ikke rett inn i naboen */
  const bøyd = boy => 1 - (1 - boy) ** 8;
  // korte streker i mantelen: [langs den ferdig bøyde plata, nedover fra oversiden, halve lengden, helling]
  const STR = rekke(0, 219, 219, i => { const x = -420 + 1250 * ((i * .618034) % 1), y = 112 + 470 * fro(i * 2.19 + 8) ** .8; let s = x - xb, m = y - bunn; if (s > 0) { m = 1e9; for (let u = 0; u <= 1100; u += 4) { const [a, c] = PL.pkt(u), d = Math.hypot(a - x, c - y); if (d < m) m = d, s = u; } const [a, c, f] = PL.pkt(s); m = (y - c) * Math.cos(f) - (x - a) * Math.sin(f); } return [s, m, 6 + 9 * fro(i * 3.3), .12 + .5 * (fro(i * 4.7) - .5)]; });
  return { ...PL, L, bøyd,
    form(boy, gli = 0) {
      if (F && F.boy === boy && F.gli === gli) return F; const w = bøyd(boy), B = []; let x = xb, y = bunn; for (const f of V) { B.push([x, y, f * w]); x += 4 * Math.cos(f * w); y += 4 * Math.sin(f * w); }
      const a = boy * L, ut = a - xb + gli, e = Math.min(ut, 1380), m = 1 - (1 - klem(a / 190)) ** 2.2, q = myk(40, 300, a), bane = langs(B, xb, bunn), { inn } = bane, N = E[0].map((p, i) => [0, 1].map(k => blend(blend(p[k], E[1][i][k], m), E[2][i][k], q)));
      /** Punkter langs plata, n under oversiden, fram til banelengden s1 */
      const rad = (n, s1) => [[-2400, bunn + n], ...S0.filter(s => s < s1 - 1).map(s => inn(s, n)), inn(s1, n)], nese = N.map(([d, n]) => inn(e + d, n)), over = rad(0, e + N[0][0]), under = rad(tykk, e + N.at(-1)[0]);
      return F = { boy, gli, w, a, ut, e, ...bane, rad, N, nese, under, omriss: [...over, ...nese, ...under.slice().reverse()], ytterst: nese[N.reduce((j, p, i) => p[0] > N[j][0] ? i : j, 0)] };
    },
    /** Oversiden av plata og kanten mot naboen, fra x0 og nedover */
    kontakt(F, x0) { const s0 = F.sVed(x0), s1 = F.e + F.N[0][0]; return [...(s0 < s1 ? rekke(s0, s1, Math.ceil((s1 - s0) / 6), s => F.inn(s, 0)) : [F.inn(s0, 0)]), ...F.nese.filter((p, i) => F.e + F.N[i][0] > Math.max(s0, s1))]; },
    /** Overflata av sanden på plata. Ved xt skrapes den av, og resten blir borte under kilen. */
    sand(F, xt) { const s = F.sVed(xt); return [...F.rad(-2.6, s), ...rekke(3, 24, 7, u => F.inn(s + u, -2.6 * (1 - myk(0, 24, u))))]; },
    /** Streker i mantelen som viker for plata og blir dratt litt med ned */
    strøm(b, id, F) {
      const d = ['', ''], r = tykk / 2, e = Math.min(F.ut, 1500), p = (x, y) => x.toFixed(1) + ' ' + y.toFixed(1);
      STR.forEach(([s, n, l, v], i) => { const N = n - r, D = (N < 0 ? -1 : 1) * Math.hypot(N, (r + 4) * myk(-70, 110, e - s)), q = Math.exp(-Math.max(0, Math.abs(D) - r) / 80), u = Math.max(0, e - s), S = s + .5 * q * u, [x, y] = PL.inn(S, D + r), f = blend(v, PL.pkt(S)[2], myk(0, 120, u) * q ** .6), c = l * Math.cos(f), k = l * Math.sin(f); d[i % 2] += `M${p(x - c, y - k)}Q${p(x + 3.6 * Math.sin(f) + 2, y - 3.6 * Math.cos(f))} ${p(x + c, y + k)}`; });
      b.p(id + 'lys', d[0], { fill: 'none', stroke: '#f3d9bd', 'stroke-width': 1.3, 'stroke-linecap': 'round', opacity: .17 }); b.p(id + 'mork', d[1], { fill: 'none', stroke: '#1f1a22', 'stroke-width': 1.6, 'stroke-linecap': 'round', opacity: .22 });
    },
    /** xt: der sanden på plata blir skrapt av */
    tegn(b, id, F, xt) {
      const { inn, rad, e, ut, omriss } = F, n = tykk - SK, k = 38, band = (n0, n1) => linje([...rad(n0, e + 4), ...rad(n1, e + 4).reverse()]) + 'Z', st = F.sVed(xt), kant = linje([...this.kontakt(F, xt + 14), ...F.under.slice().reverse()]), varm = myk(110, 420, F.a), glo = b.nr + id + '-varm'; // begge fanene har en slik plate, så navnet må være ulikt
      b.fast(id + 'defs', () => `<defs><radialGradient id="${glo}"><stop offset="0" stop-color="#a8654b" stop-opacity=".86"/><stop offset=".4" stop-color="#8f5a4a" stop-opacity=".62"/><stop offset=".72" stop-color="#7b5d53" stop-opacity=".22"/><stop offset="1" stop-color="#7b5d53" stop-opacity="0"/></radialGradient></defs>`);
      for (let i = 0; i < 12; i++) b.p(id + 'skygge' + i, kant, { fill: 'none', stroke: '#1d1a26', 'stroke-width': 41 - 3.4 * i, 'stroke-linejoin': 'round', 'stroke-linecap': 'round', opacity: (.012 + .0009 * i ** 1.6).toFixed(3) });
      b.klipp(id + '-form', linje(omriss) + 'Z');
      b.g(id, { 'clip-path': `url(#${id}-form)`, f: 'plate' }, () => {
        farger.forEach((v, i) => b.p(id + 'stiv' + i, band(SK + n * i / 5 - .4, SK + n * (i + 1) / 5), { fill: v })); b.p(id + 'skorpe', band(0, SK), { fill: skorpe, f: 'havbunnsskorpe' }); b.p(id + 'sk2', band(SK - 1.3, SK), { fill: '#1e4653', opacity: .4 });
        // fuger og streker som ligger fast i plata, så man ser at den flytter seg
        let d = '', d2 = '', d3 = '', d4 = ''; for (let i = 0, u = ut - 12; u > -1100; u -= k, i++) { if (u > e + k) continue; const g = 16 + (tykk - 40) * fro(i + 300); d += linje([inn(u, 1), inn(u - 3, SK - 1)]); d2 += linje([inn(u + 8, g), inn(u + 20 + 10 * fro(i), g + 9)]); for (let j = 0; j < 8; j++) { const h = i * 8 + j, s = u + k * fro(h + .3), t = SK + 3 + (n - 8) * fro(h * 1.7 + 5), l = 6 + 12 * fro(h * 2.3), r = .5 + .5 * (fro(h * 3.1) - .5), z = linje([inn(s, t), inn(s + l * Math.cos(r), t + l * Math.sin(r))]); j % 2 ? d3 += z : d4 += z; } }
        b.p(id + 'lyse', d3, { fill: 'none', stroke: '#dff2ef', 'stroke-width': 1, 'stroke-linecap': 'round', opacity: .12 }); b.p(id + 'morke', d4, { fill: 'none', stroke: '#0d2a33', 'stroke-width': 1.1, 'stroke-linecap': 'round', opacity: .17 });
        b.p(id + 'fuger', d, { fill: 'none', stroke: bland(skorpe, '#0d3a44', .55), 'stroke-width': 1.3, opacity: .55, f: 'flytter-seg', 'data-gli': ut.toFixed(2) }); b.p(id + 'striper', d2, { fill: 'none', stroke: '#cfeae6', 'stroke-width': 1.3, 'stroke-linecap': 'round', opacity: .26 });
        // enden blir varm og bløt når den kommer langt ned
        const [vx, vy] = inn(e + 6, tykk * .52); b.e('circle', id + 'varm', { cx: vx.toFixed(1), cy: vy.toFixed(1), r: 150, fill: `url(#${glo})`, o: varm });
      });
      b.p(id + 'sand', linje([...rad(-2.6, st), inn(st + 5, .6), ...rad(.6, st).reverse()]) + 'Z', { fill: '#d9c795' });
      b.p(id + 'kant', linje([...rad(0, e + F.N[0][0]), ...F.nese.filter((p, i) => i && i < 20 && F.N[i][1] < SK - 2)]), { fill: 'none', stroke: '#e5f4e6', 'stroke-width': 1.1, opacity: .65 });
    } };
}
