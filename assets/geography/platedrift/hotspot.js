/* Et hotspot under ei havbunnsplate: Hawaii. Vi ser mot nordøst, så nordvest ligger til venstre.
   Nullpunktet er havflata rett over hotspotet. Nedover er pluss, og 10 enheter er omtrent en kilometer i høyden. Bortover er det mye trangere.
   Søylen av varmt berg står stille. Plata, vulkanene og gangene i dem flytter seg like langt.
   S: sk søylen stiger (0–1) · tr hvor langt steinprøven har kommet opp, trv om den vises · smelt · mag magma gjennom plata · v den første vulkanen · gli hvor mange vulkaner plata har båret bort · for omrisset av øyene slik de var · mal målet fra havbunn til topp · pil */
import { klem } from '../trinn/trinn.js?v=1';
import { bland, blend, bolger, fro, gnist, kurve, linje, myk, rekke, royk, ru, skyer } from './tegn.js?v=1';
import { pil } from './subduksjon.js?v=1';
const H = -27, EL = 4.4, SP = 170, HEL = 82, FOT = 156, ANT = 5; // horisonten, hvor høyt strandlinja går bakover, avstanden mellom vulkanene, hele høyden fra havbunnen, halve bredden ved foten
const SKORPE = 11, FARGER = ['#3e7283', '#376878', '#305d6d', '#295262', '#234857'], PROVE = [316, 184], LUPE = 21;
/** Formen på en skjoldvulkan: bred og slak. u går fra 0 midt på til 1 ved foten. */
const skjold = u => (1 - Math.min(1, Math.abs(u)) ** 1.55) ** 1.25, bredde = g => FOT * (.38 + .62 * g ** .9);
const klokke = (x, m, b) => Math.exp(-(((x - m) / b) ** 2));
// Krystallene i steinprøven: en flate delt i kantede korn
const KORN = (() => { const P = []; for (let i = 0; i < 17; i++) { let b, d = -1; for (let j = 0; j < 14; j++) { const a = fro(i * 31 + j * 7.3) * 6.283, r = .96 * Math.sqrt(fro(i * 17 + j * 3.1 + 5)), p = [r * Math.cos(a), r * Math.sin(a)], m = Math.min(9, ...P.map(q => Math.hypot(q[0] - p[0], q[1] - p[1]))); if (m > d) { d = m; b = p; } } P.push(b); }
  return P.map(p => { let C = rekke(0, 6.283, 40, a => [Math.cos(a), Math.sin(a)]).slice(0, -1); for (const q of P) { if (q === p) continue; const nx = q[0] - p[0], ny = q[1] - p[1], c = (q[0] ** 2 + q[1] ** 2 - p[0] ** 2 - p[1] ** 2) / 2, ut = []; C.forEach((a, k) => { const e = C[(k + 1) % C.length], da = a[0] * nx + a[1] * ny - c, de = e[0] * nx + e[1] * ny - c; if (da <= 0) ut.push(a); if (da * de < 0) { const u = da / (da - de); ut.push([blend(a[0], e[0], u), blend(a[1], e[1], u)]); } }); C = ut; } return { C, m: [0, 1].map(k => C.reduce((s, v) => s + v[k], 0) / C.length) }; }); })();
const KF = ['#a9764f', '#8f8a55', '#b98a63', '#7e6b47', '#c29a72', '#98904f'];

/** Alt som følger av S. V er vulkanene: a alder (i antall plasser bortover), X midten, g vekst, varme om de får magma, fot havbunnen under dem, topp høyeste punkt. */
export function form(S) {
  const loft = myk(.72, 1, S.sk), V = Array.from({ length: ANT }, (_, i) => { const a = S.gli - i, g = i ? myk(-.54, -.04, a) : S.v; return { i, a, g, X: -SP * a, varme: g > 0 ? (1 - myk(.36, .62, a)) * myk(0, .05, g) : 0, sig: g * (3 + 5.5 * klem(a, 0, 3.6)) }; });
  // varmen løfter plata og gjør den tynnere, og vulkanene tynger den ned
  const tung = x => { let s = 0; for (const v of V) if (v.g > 0) s += v.sig * klokke(x, v.X, 104); return s; }, bunn = x => 53 - 8 * loft * klokke(x, 20, 290) + tung(x), under = x => 145 - 21 * loft * klokke(x, -14, 200) + .7 * tung(x);
  for (const v of V) { v.fot = bunn(v.X) + 1.5; const hel = v.fot - HEL * v.g, e = klem(v.a - .3, 0, 3.4); v.slit = klem(e / 2.3); v.topp = hel + 5.2 * e ** 1.45; v.hel = hel; v.b = bredde(v.g); const p = klem(v.fot / (HEL * Math.max(.01, v.g))); v.strand = p < 1 && v.topp < 0 ? v.b * (1 - p ** .8) ** .645 : 0; }
  return { V, bunn, under, loft };
}

export function hotspot() {
  // ---- søylen av varmt berg: ett omriss for hver tone, fra ytterst (u = 0) til innerst (1) ----
  const TUNG = 148, hode = S => { const spre = myk(.74, 1, S.sk); return { y: blend(486, TUNG - 24, klem(S.sk / .84) ** .9), b: blend(56, 214, spre), h: blend(128, 92, spre), spre }; };
  const omriss = (S, u) => { const { y, b, h } = hode(S), B = b * (1 - .5 * u), T = 34 * (1 - .62 * u), n = y + h * (1 - .22 * u), t = y + 10 * u; const R = [[0, t], [B * .5, t + h * .02], [B * .86, t + h * .12], [B, t + h * .33], [B * .8, t + h * .55], [blend(T, B, .34), t + h * .76], [T * 1.35, n + h * .12], [T, n + h * .5], [T * .96, n + h * 1.2], [T * 1.1, n + 420], [T * 1.25, n + 900]], L = R.slice(1).map(([x, v]) => [-x * 1.06, v]).reverse(); return kurve([...L, ...R]) + 'Z'; };
  // magmaens vei opp gjennom plata og vulkanen. Gangen sitter i plata og flytter seg med den.
  const vei = (F, v, kald) => { const y0 = F.under(v.X) + 6, y1 = kald ? Math.max(3.5, v.topp + 2.5) : v.topp + 2.5, s = x => v.X + x; return rekke(0, 1, 26, u => [s(5 * Math.sin(u * 5.2 + v.i) * (1 - u) ** .6), blend(y0, y1, u)]); };
  // øya over vannet: ribber fra toppen ned til stranda, med daler imellom som blir dypere når øya slites ned
  const RIB = Array.from({ length: 11 }, (_, j) => -1.5 + 3 * j / 10), TT = [0, .14, .3, .48, .66, .84, 1];
  const ribbe = (v, j, dal) => { const h = -v.topp, w = v.strand, e = v.slit, th = RIB[Math.floor(j)] + (dal ? .15 : 0) + .1 * (fro(j * 7 + v.i * 13) - .5), s = Math.sin(th), c = Math.cos(th); return TT.map((t, k) => { const ned = dal ? 1 - e * (.3 + .42 * fro(j * 3 + v.i * 5)) * Math.sin(Math.PI * t ** .75) : 1 + .05 * e * Math.sin(t * 9 + j), q = h * (1 - t ** 1.5) ** 1.12 * ned; return [v.X + w * (t * s + .05 * e * (fro(k + j * 11 + v.i * 3) - .5) * Math.sin(Math.PI * t)), -q - EL + EL * t * c]; }); };
  const himmellinje = v => { const h = -v.topp, w = v.strand, e = v.slit, n = 40; return rekke(-1, 1, n, x => { const t = Math.abs(x), r = ru(x * 5.5 + v.i * 9, v.i + 3) * .7 + ru(x * 13 + v.i * 4, v.i + 8) * .3, top = v.varme > .3 ? 2.2 * klokke(t, 0, .05) * v.varme : 0; return [v.X + w * x, -EL - h * (1 - t ** 1.5) ** 1.12 * (1 - e * .34 * (.5 + .5 * r) * Math.sin(Math.PI * Math.min(1, t * 1.08 + .14))) + top]; }); };
  // det av vulkanen som ligger under vann, i snitt. Lagene ligger fast, og omrisset klipper dem.
  const snitt = (v, n = 44) => { const tak = v.a > .5 ? Math.max(0, v.topp) : Math.min(v.topp < 0 ? 0 : v.topp, 60); return [[-v.b, 14], ...rekke(-1, 1, n, x => [v.b * x, Math.max(-HEL * v.g * skjold(x), tak - v.fot)]), [v.b, 14]]; };

  return {
    form, prove: S => blend(PROVE[0], PROVE[1], S.tr), sted: (S, i) => { const v = form(S).V[i]; return [v.X, v.topp]; }, under: S => form(S).under(0),
    bygg(b, S) {
      const F = form(S), { V, bunn, under } = F;
      b.fast('bak', () => {
        b.fast('defs', () => `<defs><linearGradient id="ho-sjo" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="${H}" y2="0"><stop offset="0" stop-color="#b9dbe0"/><stop offset=".22" stop-color="#7fbccb"/><stop offset="1" stop-color="#3d8fae"/></linearGradient><linearGradient id="ho-vann" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="0" y2="72"><stop offset="0" stop-color="#4b9fba"/><stop offset=".35" stop-color="#2f7c9b"/><stop offset="1" stop-color="#174b6c"/></linearGradient>
          <linearGradient id="ho-varm" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="130" y2="640"><stop offset="0" stop-color="#f4ab6c"/><stop offset=".22" stop-color="#e48a53"/><stop offset=".55" stop-color="#c26243"/><stop offset="1" stop-color="#8d4438"/></linearGradient>
          <linearGradient id="ho-straale" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="0" y2="40"><stop offset="0" stop-color="#d8f6f6" stop-opacity=".2"/><stop offset="1" stop-color="#d8f6f6" stop-opacity="0"/></linearGradient><linearGradient id="ho-ung" x2="0" y2="1"><stop offset="0" stop-color="#4b403d"/><stop offset=".42" stop-color="#675547"/><stop offset=".72" stop-color="#74804b"/><stop offset="1" stop-color="#5f7f46"/></linearGradient><linearGradient id="ho-gammel" x2="0" y2="1"><stop offset="0" stop-color="#86a45c"/><stop offset=".5" stop-color="#6b9150"/><stop offset="1" stop-color="#547a45"/></linearGradient></defs>`);
        b.p('himmel', 'M-4000 -2600H4200V40H-4000Z', { fill: 'url(#pl-himmel)', transform: `translate(0 ${H + 62})` }); b.p('sol', 'M60 -470H960V300H60Z', { fill: 'url(#pl-sol)' }); skyer(b, H - 32, 13, 11);
        b.p('sjo', `M-4000 ${H}H4200V6H-4000Z`, { fill: 'url(#ho-sjo)' });
      });
      // øyene: hele øya over vannet
      b.g('oyene', { f: 'oyer' }, () => V.slice().forEach(v => { const o = v.strand > 3 ? 1 : 0, w = v.strand, e = v.slit; b.g('oy' + v.i, { o, f: 'oy', 'data-x': v.X.toFixed(1), 'data-hoyde': Math.max(0, -v.topp).toFixed(1) }, () => {
        b.e('ellipse', 'rev' + v.i, { cx: v.X.toFixed(1), cy: -EL + .6, rx: (w + 9 + 8 * e).toFixed(1), ry: EL + 1.6, fill: '#8fe0d6', o: .2 + .45 * e });
        const L = himmellinje(v), front = rekke(Math.PI / 2, -Math.PI / 2, 24, a => [v.X + w * Math.sin(a), -EL + EL * Math.cos(a)]), d = linje([...L, ...front.slice(1)]) + 'Z', gront = myk(.2, 1.1, v.a); b.klipp('ho-oy' + v.i, d);
        b.p('ou' + v.i, d, { fill: 'url(#ho-ung)' }); b.p('og' + v.i, d, { fill: 'url(#ho-gammel)', o: gront });
        b.g('of' + v.i, { 'clip-path': `url(#ho-oy${v.i})` }, () => { let m1 = '', m2 = '', ly = '', st = ''; for (let j = 0; j < RIB.length - 1; j++) { const A = ribbe(v, j), D = ribbe(v, j, 1), B = ribbe(v, j + 1), hoyre = j > 5; (hoyre ? (s => { m2 += s; }) : (s => { m1 += s; }))(linje([...A, ...D.slice().reverse()]) + 'Z'); ly += linje([...D, ...B.slice().reverse()]) + 'Z'; st += linje(D.slice(1)); }
          b.p('om' + v.i, m1, { fill: '#22301f', o: .1 + .2 * e }); b.p('on' + v.i, m2, { fill: '#1d2a22', o: .16 + .24 * e }); b.p('ol' + v.i, ly, { fill: '#fff3c2', o: .04 + .15 * e }); b.p('os' + v.i, st, { fill: 'none', stroke: '#26351f', 'stroke-width': .7, o: .18 + .22 * e });
          b.p('oh' + v.i, `M${(v.X + w * .1).toFixed(1)} ${v.topp - 12}H${(v.X + w + 9).toFixed(1)}V6H${(v.X + w * .34).toFixed(1)}Z`, { fill: '#16242b', opacity: .13 }); });
        // lava som renner ned mot havet
        b.g('la' + v.i, { o: v.varme * myk(.86, 1, v.g), f: 'lava' }, () => { let d = ''; for (const th of [-.95, -.28, .42, 1.12]) { const s = Math.sin(th), c = Math.cos(th); d += kurve(rekke(.03, 1, 9, t => [v.X + w * t * s + 2.2 * Math.sin(t * 9 + th * 7) * t, v.topp * (1 - t ** 1.5) ** 1.12 - EL + EL * t * c])); } b.p('lb' + v.i, d, { fill: 'none', stroke: '#ff7a2e', 'stroke-width': 4.6, 'stroke-linecap': 'round', opacity: .3 }); b.p('lc' + v.i, d, { fill: 'none', stroke: '#ffb054', 'stroke-width': 1.5, 'stroke-linecap': 'round' }); });
        b.p('sa' + v.i, linje(front), { fill: 'none', stroke: '#f0e6bd', 'stroke-width': 1.1, 'stroke-linecap': 'round', o: .35 + .5 * e });
      }); }));
      b.fast('natt', () => b.p('natt1', 'M-4000 -2600H4200V60H-4000Z', { class: 'pl-natt' }));
      // mantelen og det varme berget
      b.fast('mantel', () => { b.p('mantel1', 'M-4000 96H4200V2600H-4000Z', { fill: 'url(#pl-mantel)' }); b.p('mantel2', 'M-1800 96H2400V1600H-1800Z', { fill: 'url(#pl-drag)', opacity: .8 }); });
      b.g('soyle', { o: myk(0, .06, S.sk), f: 'soyle' }, () => { [0, .18, .36, .54, .72, .9].forEach((u, i) => b.p('sy' + i, omriss(S, u), { fill: 'url(#ho-varm)', opacity: [.2, .24, .3, .36, .42, .5][i] })); b.p('sydrag', omriss(S, .1), { fill: 'url(#pl-drag)', opacity: .5 }); });
      b.p('smelte', 'M-150 96h300v132h-300z', { fill: 'url(#pl-smelte)', o: S.smelt * .96, f: 'smelte' });
      // havet i snitt
      b.fast('hav', () => { b.p('vann', 'M-2400 0H2400V100H-2400Z', { fill: 'url(#ho-vann)', f: 'hav' }); let d = ''; for (let i = 0; i < 30; i++) { const x = -1250 + i * 66 + 30 * fro(i), w = 9 + 22 * fro(i + 4), h = 22 + 18 * fro(i + 7); d += `M${x} 0h${w}l${-h * .5 - 6} ${h}h${-w - 8}Z`; } b.p('straale', d, { fill: 'url(#ho-straale)' }); });
      // vulkanene under vann, i snitt: lag på lag av lava
      for (const v of V) { const P = snitt(v); b.g('vu' + v.i, { o: v.g > .004 ? 1 : 0, transform: `translate(${v.X.toFixed(1)} ${v.fot.toFixed(1)})`, f: 'vulkan', 'data-x': v.X.toFixed(1), 'data-vekst': v.g.toFixed(3), 'data-topp': v.topp.toFixed(1), 'data-varme': v.varme.toFixed(2) }, () => { b.klipp('ho-vu' + v.i, linje(P) + 'Z');
        b.g('vl' + v.i, { 'clip-path': `url(#ho-vu${v.i})` }, () => b.fast('vf' + v.i, () => { for (let k = 14; k > 0; k--) { const g = k / 14, w = bredde(g), f = ['#85705f', '#a48c75', '#74614f', '#95806a'][(k + v.i) % 4]; b.p(`vk${v.i}-${k}`, linje([[-w, 16], ...rekke(-1, 1, 36, x => [w * x, -HEL * g * skjold(x) + .8 * ru(x * 7, k)]), [w, 16]]) + 'Z', { fill: f, stroke: '#3b2f2a', 'stroke-width': .7, 'stroke-opacity': .55 }); } b.p('vs' + v.i, `M8 ${-HEL - 4}H${FOT + 8}V16H24Z`, { fill: '#1a1416', opacity: .16 }); b.p('vt' + v.i, `M${-FOT - 9} ${-HEL - 4}H${FOT + 9}V16H${-FOT - 9}Z`, { fill: 'url(#pl-korn)', opacity: .5 }); }));
        b.p('vo' + v.i, linje(P.slice(1, -1)), { fill: 'none', stroke: '#e6dcc0', 'stroke-width': 1.1, opacity: .55 }); b.p('vr' + v.i, linje(P.slice(1, -1).filter(p => p[1] < v.topp - v.fot + .6)), { fill: 'none', stroke: '#e9dfb8', 'stroke-width': 3.4, 'stroke-linecap': 'round', o: v.a > .5 ? myk(-1, 3, v.topp) : 0, f: 'korallrev' }); });
        b.p('vv' + v.i, linje(P.map(([x, y]) => [x + v.X, y + v.fot])) + 'Z', { fill: 'url(#ho-vann)', o: v.g > .004 ? .36 : 0 }); }
      // plata
      const X = [-2400, -1300, ...rekke(-1000, 640, 110, x => x), 900, 2400], oy = X.map(x => [x, bunn(x)]), uy = X.map(x => [x, under(x)]), baand = (a, c) => linje([...X.map((x, i) => [x, a(oy[i][1], uy[i][1])]), ...X.map((x, i) => [x, c(oy[i][1], uy[i][1])]).reverse()]) + 'Z';
      b.g('plate', { f: 'plate' }, () => { b.p('pskygge', baand((o, u) => u - 1, (o, u) => u + 9), { fill: '#1d1a26', opacity: .24 }); FARGER.forEach((f, i) => b.p('ps' + i, baand((o, u) => blend(o + SKORPE, u, i / 5) - .4, (o, u) => blend(o + SKORPE, u, (i + 1) / 5)), { fill: f })); b.p('pseig', baand((o, u) => o + SKORPE, (o, u) => u), { fill: 'url(#pl-seig)', opacity: .5 }); b.p('pskorpe', baand(o => o, o => o + SKORPE), { fill: '#83b3ad', f: 'havbunnsskorpe' }); b.p('psk2', baand(o => o + SKORPE - 1.3, o => o + SKORPE), { fill: '#1e4653', opacity: .4 }); b.p('psand', baand(o => o - 2, o => o + .8), { fill: '#d9c795', opacity: .9 });
        // fuger og striper som følger plata, så man ser at den flytter seg
        const sh = SP * S.gli, k = 38; let d = '', d2 = ''; for (let m = Math.ceil((sh - 1150) / k); m * k - sh < 700; m++) { const x = m * k - sh, y = bunn(x), q = under(x), g = y + SKORPE + 8 + (q - y - 34) * fro(m + 300); d += linje([[x, y + 1], [x - 3, y + SKORPE - 1]]); d2 += linje([[x + 8, g], [x + 22 + 10 * fro(m), g + 1.5]]); } b.p('pfuger', d, { fill: 'none', stroke: '#48777c', 'stroke-width': 1.3, opacity: .6, f: 'flytter-seg', 'data-gli': sh.toFixed(1) }); b.p('pstriper', d2, { fill: 'none', stroke: '#cfeae6', 'stroke-width': 1.4, 'stroke-linecap': 'round', opacity: .3 }); });
      // magmaen gjennom plata. Når plata har flyttet seg vekk, størkner den i gangen
      for (const v of V) { const P = v.g > .004 || !v.i ? vei(F, v) : null, opp = v.i ? 1 : klem(S.mag), d = P ? linje(P.filter((p, j) => j / 26 <= opp + .001)) : ''; b.p('gs' + v.i, P ? linje(vei(F, v, 1)) : '', { fill: 'none', stroke: '#3a2f33', 'stroke-width': 5, 'stroke-linecap': 'round', o: P ? .78 * (1 - v.varme) * myk(.05, .2, v.g) : 0 }); const o = v.i ? v.varme : v.a < .5 || v.varme > .01 ? myk(0, .05, S.mag) * (v.g > .004 ? v.varme : 1) : 0;
        b.g('mg' + v.i, { o: P ? o : 0, f: 'magma', 'data-x': v.X.toFixed(1) }, () => { const a = { fill: 'none', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }; b.p('ma' + v.i, d, { ...a, stroke: '#f08440', 'stroke-width': 17, opacity: .2 }); b.p('mb' + v.i, d, { ...a, stroke: '#a8432a', 'stroke-width': 6.6 }); b.p('mc' + v.i, d, { ...a, stroke: '#ffae54', 'stroke-width': 4.1 }); b.p('md' + v.i, d, { ...a, stroke: '#ffe29a', 'stroke-width': 1.4 }); const q = myk(.55, .9, v.g); b.e('ellipse', 'mk' + v.i, { cx: v.X.toFixed(1), cy: (v.fot - 30).toFixed(1), rx: (19 * q).toFixed(1), ry: (5.5 * q).toFixed(1), fill: 'url(#pl-magma)', stroke: '#a8432a', 'stroke-width': 1.5, o: q }); }); }
      // slik øyene var mens de fikk magma
      b.g('forr', { o: S.for, f: 'for' }, () => { for (const v of V) b.p('fo' + v.i, () => { const fot = 48.5, p = fot / HEL, w = FOT * (1 - p ** .8) ** .645, h = HEL - fot; return linje(rekke(-1, 1, 40, x => [v.X + w * x, -EL - h * (1 - Math.abs(x) ** 1.5) ** 1.12])); }, { fill: 'none', stroke: '#fff', 'stroke-width': 1.8, 'stroke-dasharray': '5 5', 'stroke-linecap': 'round', o: v.a > .6 && v.a < 3.7 ? .9 : 0 }); });
      b.g('mal', { o: S.mal, f: 'mal' }, () => b.p('mal1', () => { const v = V[0], x = v.X + 168; return `M${x - 9} ${bunn(x).toFixed(1)}h18M${x - 9} ${(v.topp - EL).toFixed(1)}h18M${x} ${bunn(x).toFixed(1)}V${(v.topp - EL).toFixed(1)}`; }, { fill: 'none', stroke: '#fff', 'stroke-width': 2, 'stroke-linecap': 'round' }));
      b.g('piler', { o: S.pil, f: 'piler' }, () => pil(b, 'hp1', -256, 112, 180, 96));
      // en steinprøve på vei opp: høyt trykk nede, lavt trykk øverst
      b.g('prover', { o: S.trv, f: 'steinprove' }, () => { const lupe = (id, y, tr, sm, piler = 1) => b.g(id, { transform: `translate(0 ${y.toFixed(1)})` }, () => { b.e('circle', id + 's', { cx: 1.5, cy: 2.5, r: LUPE + 1, fill: '#1d1216', opacity: .3 }); b.e('circle', id + 'b', { r: LUPE, fill: bland('#4d2c25', '#ffd37c', myk(.02, .6, sm)) }); KORN.forEach((k, i) => { const q = .955 - .15 * sm * (.5 + fro(i + 3)), R = LUPE - .6; b.p(id + 'k' + i, linje(k.C.map(p => [R * (k.m[0] + (p[0] - k.m[0]) * q), R * (k.m[1] + (p[1] - k.m[1]) * q)])) + 'Z', { fill: KF[i % 6], stroke: '#3c241d', 'stroke-width': .5, 'stroke-opacity': .5, 'stroke-linejoin': 'round' }); }); b.e('circle', id + 'r', { r: LUPE, fill: 'none', stroke: '#fff', 'stroke-width': 1.7 });
          b.g(id + 'pp', { o: piler }, () => { for (let n = 0; n < 4; n++) { const l = blend(7, 25, tr), w = blend(1.5, 3.3, tr), h = blend(3.6, 7.6, tr), s = blend(4.6, 9, tr); b.p(id + 'p' + n, `M${(-l).toFixed(1)} ${-w}H${-s}V${-h}L0 0L${-s} ${h}V${w}H${(-l).toFixed(1)}Z`, { fill: '#fff', 'fill-opacity': .95, stroke: '#0b2230', 'stroke-opacity': .35, 'stroke-width': .8, 'stroke-linejoin': 'round', transform: `rotate(${n * 90}) translate(${-LUPE - 3} 0)` }); } }); });
        // den nederste står igjen uten piler til den andre er kommet unna
        lupe('pr0', PROVE[0], 1, 0, S.tr > 0 ? myk(.52, .7, S.tr) : 1); b.g('pr1g', { o: S.tr > 0 ? 1 : 0 }, () => lupe('pr1', blend(PROVE[0], PROVE[1], S.tr), 1 - .9 * S.tr, myk(.62, 1, S.tr))); });
    },
    liv(k, S, t, T) {
      const F = form(S), { V } = F, [x0, , x1] = T.ser, Y = hode(S).y; k.lineCap = 'round';
      // lys som blinker på havet, utenom øyene
      if (T.vy < 0) { k.strokeStyle = '#f2fcfb'; for (let i = 0; i < 130; i++) { const u = fro(i + 20) ** 1.5, y = H + 1 - H * u * .96, w = 3 + 30 * u * (.3 + fro(i + 5)), x = -1150 + 2000 * fro(i * 1.7) + 9 * Math.sin(t * .2 + i); if (x > x1 || x + w < x0 || V.some(v => v.strand > 3 && x + w > v.X - v.strand - 12 && x < v.X + v.strand + 12)) continue; k.globalAlpha = .1 + .5 * (.5 + .5 * Math.sin(t * (.7 + fro(i + 1)) + i * 2.1)) ** 2; k.lineWidth = .7 + .6 * u; k.beginPath(); k.moveTo(x, y); k.lineTo(x + w, y); k.stroke(); } k.globalAlpha = 1; bolger(k, x0 - 9, x1 + 9, t, { bredde: Math.max(1.1, 1.3 / T.s) }); }
      for (const v of V) if (v.strand > 3) { k.strokeStyle = '#fff'; for (const [d, a] of [[2.5, .55], [6, .28]]) { const r = v.strand + d + 1.3 * Math.sin(t * .9 + v.i + d); k.globalAlpha = a * (.7 + .3 * Math.sin(t * 1.1 + d)); k.lineWidth = 1.1; k.beginPath(); k.ellipse(v.X, -EL + .4, r, EL + d * .22, 0, .12, Math.PI - .12); k.stroke(); } k.globalAlpha = 1; }
      // varmt, fast berg som stiger sakte og brer seg ut under plata
      if (S.sk > .02) { const bredt = myk(.74, 1, S.sk), yt = F.under(0) + 16; for (let i = 0; i < 60; i++) { const s = i % 2 ? 1 : -1, u = (t * .034 + fro(i * 3.3)) % 1, r = .15 + .8 * fro(i + 7), q = w => { const o = myk(.6, 1, w); return [s * (25 * r * (1 - .2 * w) + (40 + 150 * r) * o ** 1.25), blend(760, yt + 42 * r, 1 - (1 - Math.min(1, w * 1.42)) ** 1.25) + 16 * o * r]; }, A = q(u), B = q(Math.min(1, u + .028)), a = A[1] < Y + 20 && S.sk < .999 ? 0 : 1; if (!a || u > .62 && bredt < .5) continue; k.globalAlpha = .62 * Math.sin(u * Math.PI) ** .8; k.strokeStyle = i % 3 ? '#ffc08c' : '#ffe0b4'; k.lineWidth = 1.9; k.beginPath(); k.moveTo(...A); k.lineTo(...B); k.stroke(); } k.globalAlpha = 1; }
      // små lommer av smeltet berg rett under plata
      if (S.smelt > .01) for (let i = 0; i < 26; i++) { const u = (t * .05 + fro(i * 3)) % 1, x = (fro(i + 60) - .5) * 170 * (1 - u * .35), y = F.under(x) + 42 * (1 - u) * (.35 + .65 * fro(i + 70)) + 4; gnist(k, x, y, (3.4 + 4 * fro(i + 80)) * (1.1 + u), S.smelt * .8 * Math.sin(u * Math.PI)); }
      for (const v of V) {
        const o = v.varme * (v.i ? 1 : myk(.5, 1, S.mag)); if (o > .02 && v.g > .01) { const P = vei(F, v); for (let i = 0; i < 7; i++) { const u = (t * .11 + i / 7) % 1, n = u * 26, j = Math.min(25, Math.floor(n)); gnist(k, blend(P[j][0], P[j + 1][0], n - j), blend(P[j][1], P[j + 1][1], n - j), 6, .7 * o); }
          gnist(k, v.X, v.topp - (v.strand ? EL : 0), blend(9, 13, v.g), .95 * o);
          if (v.topp > 3) for (let i = 0; i < 26; i++) { const u = (t * .28 + fro(i * 2.3)) % 1, x = v.X + (fro(i + 6) - .5) * (10 + 26 * u) + 2 * Math.sin(u * 12 + i), y = v.topp - 3 - (v.topp - 2) * u; k.globalAlpha = .55 * o * Math.sin(u * Math.PI); k.strokeStyle = '#e8fbff'; k.lineWidth = .8; k.beginPath(); k.arc(x, y, .8 + 1.5 * fro(i) * (.5 + u), 0, 7); k.stroke(); }
          k.globalAlpha = 1; const damp = o * myk(16, 3, v.topp) * (1 - .72 * myk(-4, -26, v.topp)); royk(k, v.X + 1, Math.min(0, v.topp) - 3, t, { h: 62, b: 17, vind: -38, a: damp, n: 26, f: v.i * .3 });
          // lava på vei ned mot havet, og damp der den møter vannet
          if (v.strand > 20) for (const [j, th] of [-.95, -.28, .42, 1.12].entries()) { const s = Math.sin(th), c = Math.cos(th), a = o * myk(.86, 1, v.g); if (a < .02) continue; for (let i = 0; i < 4; i++) { const u = (t * .09 + i / 4 + j * .17) % 1; gnist(k, v.X + v.strand * u * s + 2.2 * Math.sin(u * 9 + th * 7) * u, v.topp * (1 - u ** 1.5) ** 1.12 - EL + EL * u * c, 2.6, .8 * a); } royk(k, v.X + v.strand * s, -EL + EL * c - 1, t, { h: 17, b: 6, vind: -12, a: .7 * a, n: 9, fart: .1, f: j * .23 }); } }
      }
    },
    lever: () => true,
  };
}
