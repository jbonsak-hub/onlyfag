/* Fjell og vulkaner i landskapet bak snittflaten. Hver av dem blir noen få flater: lys side, skyggeside, rygger og snø.
   dis er hvor mye lufta mellom oss og fjellet bleker fargene (0 nær, 1 helt borte). */
import { blend, bland, fro, linje } from './tegn.js?v=1';
const DIS = '#b9cdd6';
/** Et foldefjell. x, y: midt på foten. b: halve bredden. h: høyden. sno: hvor stor del av høyden som er hvit. */
export function fjell({ x, y, b, h, f = 1, lys = '#b79a77', skygge = '#7d6555', sno = 0, dis = 0, spiss = 1.22, skjev = 0 }) {
  const q = i => fro(f * 31 + i), n = 9, top = [x + skjev * b, y - h], side = s => Array.from({ length: n + 1 }, (_, i) => { const u = i / n, e = i && i < n ? (q(i + (s > 0 ? 40 : 0)) - .5) * .17 * h * (1 - u * .6) : 0; return [blend(x + s * b, top[0], u) + s * e * .25, y - h * u ** spiss + e * .6]; });
  const V = side(-1), H = side(1).reverse(), R = Array.from({ length: 8 }, (_, j) => { const v = j / 7; return [top[0] + b * (.05 * v + .2 * v * v) + (j ? (j % 2 ? 1 : -1) * b * (.045 + .07 * v) * (.6 + q(j + 70)) : 0), y - h * (1 - v)]; });
  const L = bland(lys, DIS, dis), S = bland(skygge, DIS, dis * .92), ut = [[linje([...V, ...H.slice(1)]) + 'Z', L], [linje([...H, ...[...R].reverse()]) + 'Z', S]];
  for (let s = 0; s < 3; s++) { const a = R[1 + s * 2], e = [a[0] - b * (.26 + .2 * q(s + 90)) * (1 + s * .25), Math.min(y, a[1] + h * (.34 + .16 * q(s + 95)))], m = [blend(a[0], e[0], .5) + b * .03, blend(a[1], e[1], .42)]; ut.push([linje([a, m, e, [e[0] + b * .15, e[1] + h * .05], [a[0] + b * .02, a[1] + h * .16]]) + 'Z', S, .5]); }
  for (let s = 0; s < 2; s++) { const a = R[2 + s * 2], e = [a[0] + b * (.34 + .18 * q(s + 120)), Math.min(y, a[1] + h * (.3 + .2 * q(s + 125)))]; ut.push([linje([a, [blend(a[0], e[0], .55), blend(a[1], e[1], .4)], e, [e[0] - b * .1, e[1] + h * .03]]) + 'Z', L, .34]); }
  if (sno > .02) {
    const ved = (P, v) => { const Y = y - h * (1 - v); for (let i = 1; i < P.length; i++) { const a = P[i - 1], c = P[i]; if ((a[1] - Y) * (c[1] - Y) <= 0 && a[1] !== c[1]) { const u = (Y - a[1]) / (c[1] - a[1]); return [blend(a[0], c[0], u), Y]; } } return P[P.length - 1]; };
    const tak = (P, v, r) => { const a = ved(P, v), c = ved(R, v * .96), m = 6, kant = Array.from({ length: m + 1 }, (_, i) => { const u = i / m; return [blend(a[0], c[0], u), blend(a[1], c[1], u) + (i && i < m ? h * v * (i % 2 ? .3 : -.16) * (.5 + q(i + r)) : 0)]; }), Y = a[1], oppe = P.filter(p => p[1] < Y - .01), ned = R.filter(p => p[1] < c[1] - .01); oppe.sort((p, o) => p[1] - o[1]); return linje([top, ...oppe.filter(p => p !== top), ...kant, ...ned.reverse()]) + 'Z'; };
    ut.push([tak(V, sno, 150), bland('#fbfcfa', DIS, dis * .6)], [tak(H, sno * .9, 170), bland('#b4c6d6', DIS, dis * .7)]);
  }
  return ut;
}
/** En vulkankjegle med bratte sider øverst og slakere nederst */
export function kjegle({ x, y, b, h, f = 1, lys = '#a88c74', skygge = '#6b574d', sno = .3, dis = 0, krater = .07, bue = 1.75 }) {
  const q = i => fro(f * 19 + i), k = b * krater, n = 10, side = (s, d = 1) => Array.from({ length: n + 1 }, (_, i) => { const u = i / n; return [x + s * (k + (b - k) * (1 - u) ** bue) * d, y - h * u + (i && i < n ? (q(i + s * 9) - .5) * h * .022 : 0)]; });
  const V = side(-1), H = side(1).reverse(), L = bland(lys, DIS, dis), S = bland(skygge, DIS, dis * .92), rygg = Array.from({ length: n + 1 }, (_, i) => { const u = i / n; return [x + (k * .2 + b * .16 * (1 - u) ** 1.5) + (i % 2 ? 1 : -1) * b * .018 * (1 - u), y - h * u]; });
  const ut = [[linje([...V, [x - k * .3, y - h * .975], [x + k * .4, y - h * .98], ...H]) + 'Z', L], [linje([...H, ...rygg]) + 'Z', S]];
  for (let j = 0; j < 7; j++) { const a = -.86 + j * .25 + .06 * q(j), g = Array.from({ length: 6 }, (_, i) => { const u = .88 - i * .15 - .1 * q(j + 30); return [x + a * (k + (b - k) * (1 - u) ** bue), y - h * u]; }), w = b * .02; ut.push([linje([...g, ...g.slice().reverse().map(([X, Y], i) => [X + w * (1 + (5 - i) * .7), Y])]) + 'Z', a > .1 ? L : S, a > .1 ? .28 : .4]); }
  if (sno > .02) { const kant = (s, v, r) => { const a = Array.from({ length: 7 }, (_, i) => { const u = i / 6, t = 1 - v * (i % 2 ? 1.25 : .72) * (.72 + .5 * q(i + r)); return [x + s * u * (k + (b - k) * (1 - t) ** bue) * .98, y - h * Math.max(.05, t)]; }); return a; }, sn = (s, v, r) => { const F = (s < 0 ? V : H).filter(p => p[1] < y - h * (1 - v)).sort((a, c) => a[1] - c[1]); return linje([[x, y - h * .978], ...F, ...kant(s, v, r).reverse()]) + 'Z'; }; ut.push([sn(-1, sno, 50), bland('#fbfcfa', DIS, dis * .6)], [sn(1, sno * .92, 60), bland('#b7c8d6', DIS, dis * .7)]); }
  return ut;
}
/** Legger flatene inn i brettet. Brukes i b.fast(...), for de endrer seg aldri. */
export const legg = (b, id, flater) => flater.forEach(([d, fill, o], i) => b.p(id + i, d, { fill, ...(o != null && { o }) }));
