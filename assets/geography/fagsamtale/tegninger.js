/* Blokkdiagrammene i Fagsamtale. Hver figur har ett eller flere trinn. Teksten i «fasit» vises når svaret er gitt. */
import { FARGER as C, bl, klem, myk, ru, rygger, sus, topp } from './blokk.js?v=7';
const lag = (z, h, F, k = .5) => { const i = Math.floor(z / h), u = z / h - i; return bl(F[((i % F.length) + F.length) % F.length], F[(((i + 1) % F.length) + F.length) % F.length], myk(k, 1, u)); };
const JORD = [[186, 150, 104], [170, 133, 90], [198, 166, 122], [160, 124, 84]], korn = (f, x, z, a = .1) => { const n = 1 - a / 2 + a * sus(x * 1.7, z * 1.7); return [f[0] * n, f[1] * n, f[2] * n]; };
const strek = (f, d, b = .9, m = .45) => { const u = m + (1 - m) * klem(Math.abs(d) / b); return [f[0] * u, f[1] * u, f[2] * u]; };
const mantel = (x, z, y0 = -60, dyp = 60) => korn(bl(C.mantel, C.mantel2, klem((y0 - z) / dyp)), x, z, .12);
const hav = (dekk = .8, dybde = 60, yt = C.dypt) => (x, y, d) => { const f = bl(C.grunt, bl(C.hav, yt, klem((d - 14) / dybde)), klem(d / 16)); return [...f, klem(.42 + d / 16, 0, dekk)]; };
const HAVSNITT = [58, 136, 186, .66];
// Rundkornede steiner i snittet: store der g er stor.
const stein = (x, z, g, F, bunn) => { const i = Math.floor(x / g), j = Math.floor(z / g); for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) { const p = i + a, q = j + b, h = sus(p * 7.13 + .5, q * 5.71 + .5), k = sus(p * 3.7 + 40.5, q * 9.1 + .5), X = (p + .5 + (h - .5) * .5) * g, Z = (q + .5 + (k - .5) * .5) * g, r = g * (.3 + .2 * h), d = Math.hypot(x - X, (z - Z) * 1.15); if (d < r) { const f = F[Math.floor(k * 9.99) % F.length], l = 1.12 - .4 * (d / r) ** 2 + (z - Z) / g * .3; return [f[0] * l, f[1] * l, f[2] * l]; } } return bunn; };
const GRUS = [[150, 142, 130], [176, 164, 144], [128, 116, 104], [190, 172, 138]];
const gress = (x, y, z) => bl(C.gress, C.skog, myk(.45, .62, ru(x / 9, y * 9, 3)));
const fjellfarge = (x, y, z, b, sno) => { let f = bl(gress(x, y), C.fjell, klem(myk(.55, 1.3, b) + myk(sno * .45, sno * .8, z))); f = bl(f, C.stein, .35 * ru(x / 4, y * 20, 2)); return bl(f, C.sno, myk(sno * .86, sno * 1.04, z + 9 * (ru(x / 7, y * 9, 2) - .5) - 5 * myk(1.2, 2.4, b))); };
const std = { x0: 4, lx: 312, dyp: [42, 34] };

// Støyen i en figur som beveger seg, regnes ut én gang.
const rutenett = f => { let F; const w = 330, h = 44; return (x, y) => { if (!F) { F = new Float32Array(w * h); for (let b = 0; b < h; b++) for (let a = 0; a < w; a++) F[b * w + a] = f(a, b / (h - 1)); } const a = klem(x, 0, w - 1.01), b = klem(y * (h - 1), 0, h - 1.01), p = a | 0, q = b | 0, u = a - p, v = b - q, k = q * w + p; return (F[k] * (1 - u) + F[k + 1] * u) * (1 - v) + (F[k + w] * (1 - u) + F[k + w + 1] * u) * v; }; };
// ---------- tsunami: plata sitter fast, slipper og løfter havet ----------
const TS = { grop: 104, kyst: 236 }, tsBunn = rutenett((x, y) => { const s = x < TS.grop ? -40 - 7 * topp(x, TS.grop, 13) : x < TS.kyst ? -47 + 45 * myk(TS.grop, TS.kyst + 12, x) ** .8 : -2 + 24 * myk(TS.kyst, TS.kyst + 66, x); return s + (x > TS.kyst - 6 ? 12 * myk(TS.kyst - 6, 300, x) * ru(x / 22, y * 2.2, 3) : 2.4 * (ru(x / 9, y * 4, 3) - .5)); }), tsGress = rutenett((x, y) => myk(.45, .62, ru(x / 9, y * 9, 3))), tsKorn = rutenett((x, z) => .94 + .12 * sus(x * 1.7, z * 170));
// Hvor mye kanten er dratt ned (−) før skjelvet, og hvor mye den spretter opp etterpå.
const tsRykk = (x, t) => { const kant = topp(x, 126, 25), bak = topp(x, 206, 24); if (x < TS.grop - 3) return 0; const u = t < .42 ? myk(0, .42, t) : 1 - 1.55 * myk(.42, .46, t) + .55 * myk(.5, .72, t); return (-12 * kant + 5 * bak) * u * myk(TS.grop - 1, TS.grop + 13, x); };
const tsBolge = (x, t) => { if (t < .42) return 0; const u = (t - .42) / .58, op = myk(0, .06, u) * 11, sp = u * 210, v = u * 150, d = klem(1 - u * 1.5), naer = klem((128 + v - 170) / 70); return op * (topp(x, 132 - sp, 13 + 12 * u) * (.75 - .3 * u) + topp(x, 132 + Math.min(v, 126), 14 - 6 * naer) * (.7 + .55 * naer) * (1 - myk(.88, 1, u)) - .34 * topp(x, 132, 16) * myk(.1, .3, u) * d - .4 * topp(x, 156 + v * .9, 12) * (1 - myk(.72, .92, u))); };
export const plateflate = x => x < TS.grop ? -47 : -47 - (x - TS.grop) * .3 - (x - TS.grop) ** 2 * .00135;
const tsunami = {
  h: 178, y0: 70, bunn: -100, ...std,
  hoyde: (x, y, t) => tsBunn(x, y) + tsRykk(x, t),
  farge: (x, y, z, b) => z > 1.5 ? bl(bl(C.sand, bl(C.gress, C.skog, tsGress(x, y)), myk(1.5, 5, z)), C.fjell, myk(.7, 1.5, b) * .7) : bl([150, 140, 122], [108, 112, 116], klem(-z / 50)),
  snitt: (x, z, tp) => { const over = x > TS.grop, p = over ? Math.min(tp, plateflate(x)) : tp, n = tsKorn(klem(x, 0, 328), klem(-z / 100)), g = (f, l = 1) => [f[0] * n * l, f[1] * n * l, f[2] * n * l]; if (z > p) return g(lag(z - tp + x * .05, 9, JORD), klem(.35 + (z - p) / 2.6, 0, 1)); const d = p - z; return d < 5 ? g(C.skorpe2) : d < 22 ? g(C.skorpe) : g(bl(C.mantel, C.mantel2, klem((-60 - z) / 60))); },
  lag: [{ z: (x, y, t) => tsBolge(x + 9 * (y - .5), t), farge: (x, y, d, t) => { const f = hav(.84, 44)(x, y, d), w = tsBolge(x + 9 * (y - .5), t); return [...bl(f, [214, 240, 248], .75 * klem((w - 4) / 11)), Math.max(f[3], klem(w / 9, 0, .92))]; }, snitt: HAVSNITT, lys: .6 }],
};
// ---------- havbunn synker under et kontinent ----------
const SBV = [[196, .2, 46, 25], [214, .82, 40, 23], [170, .62, 24, 16]];
const subduksjon = {
  h: 190, y0: 92, bunn: -92, ...std,
  hoyde: (x, y) => { let z = tsBunn(x, y) + 5 * myk(236, 262, x); if (x > TS.grop) z = Math.max(z, -60 + 68 * myk(118, 168, x + 8 * (ru(y * 4, 2, 2) - .5)) ** .9 + 5 * ru(x / 22, y * 2.6, 3) * myk(150, 176, x)); for (const [m, n, h, b] of SBV) { const d = Math.hypot((x - m) / b, (y - n) * 86 / b); z = Math.max(z, h * Math.exp(-(d ** 1.25)) * 1.42 * (.93 + .12 * rygger(Math.atan2((y - n) * 86, x - m) * 2.4, m, 2)) - 5 * Math.exp(-((d / .13) ** 2)) - 60 * myk(1.5, 2.6, d)); } return z; },
  farge: (x, y, z, b) => { if (z < .8) return bl([150, 140, 122], [104, 110, 116], klem(-z / 44)); const f = bl(bl(C.sand, bl(C.gress, C.skog, myk(.45, .62, ru(x / 9, y * 9, 3))), myk(.8, 3.5, z)), [122, 108, 98], myk(.75, 1.5, b) * myk(8, 22, z)); return bl(f, C.sno, myk(30, 37, z + 7 * (rygger(x / 6, y * 9, 2) - .5))); },
  snitt: (x, z, tp) => { const p = x > TS.grop ? Math.min(tp, plateflate(x)) : tp, v = SBV[0][0]; if (z > p) { const k = Math.hypot((x - v - 3) / 15, (z + 24) / 8); if (k < 1 || (Math.abs(x - v) < 2 && z > -24)) return bl([255, 146, 52], C.lava, klem(k * .6)); if (z > -34 - 4 * Math.sin(x / 30)) return korn(lag(z - tp * .3 + x * .05, 9, JORD), x, z); const g = Math.exp(-(((x - v - 8 - (z + 34) * -.5) / 11) ** 2)) * myk(-66, -44, z) ; return bl(mantel(x, z, -50, 60), bl(C.lava, C.magma, .6), .9 * g); } const d = p - z; return d < 4 ? C.skorpe2 : d < 20 ? korn(C.skorpe, x, z, .14) : mantel(x, z, -60, 60); },
  lag: [{ z: (x, y) => .4 * (ru(x / 6, y * 6, 2) - .5), farge: hav(.84, 40), snitt: HAVSNITT }],
};
// ---------- hotspot ----------
const OYER = [[262, 47, 27], [186, 35, 24], [116, 24, 21], [52, 14, 20]];
const hotspot = {
  h: 176, y0: 66, bunn: -102, ...std,
  hoyde: (x, y) => { let z = -30 + 2 * ru(x / 8, y * 5, 3); for (const [m, h, b] of OYER) { const d = Math.hypot((x - m) / b, (y - .17) * 86 / b), k = h * Math.exp(-(d ** 1.25)) * 1.5; z += Math.min(k, h * 1.02 - .5 * Math.max(0, k - h * 1.02)) * (.88 + .2 * rygger(x / 7 + m, y * 9, 2)); } return z; },
  farge: (x, y, z, b) => { if (z < 0) return bl([128, 126, 118], [96, 104, 112], klem(-z / 30)); const i = x > 222 ? 0 : x > 150 ? 1 : 2; return bl([[74, 68, 64], [104, 110, 74], [112, 146, 84]][i], [[196, 74, 40], C.skog, C.gress][i], i ? .5 * ru(x / 5, y * 12, 2) : myk(.63, .74, rygger(x / 6, y * 7, 2)) * myk(4, 20, z)); },
  snitt: (x, z, tp) => { const c = OYER[0][0], kjerne = OYER.find(o => Math.abs(x - o[0]) < o[2] * 1.7); if (z > -31) { const f = korn(kjerne ? lag(z + Math.abs(x - kjerne[0]) * .45, 7, [[104, 98, 94], [92, 86, 84]]) : C.skorpe, x, z, .16); return Math.abs(x - c) < 2.2 ? [255, 138, 46] : Math.abs(x - c) < 3.4 ? [190, 50, 28] : f; } if (Math.abs(x - c) < 2.2 && z > -62) return [255, 138, 46]; if (Math.abs(x - c) < 3.4 && z > -62) return [190, 50, 28]; if (z > -42) return korn(C.skorpe, x, z, .14); if (z > -60) return korn(C.skorpe2, x, z, .1); const w = 13 + 26 * myk(-80, -60, z), g = Math.exp(-(((x - c) / w) ** 2)); return bl(mantel(x, z, -60, 60), bl(C.lava, C.magma, klem(g * 1.3 - .3)), myk(.18, .7, g)); },
  lag: [{ z: (x, y) => .5 * (ru(x / 6, y * 6, 2) - .5), farge: hav(.78, 30), snitt: HAVSNITT }],
};
// ---------- midthavsrygg ----------
const rygg = {
  h: 176, y0: 62, bunn: -106, ...std,
  hoyde: (x, y) => { const d = Math.abs(x - 156); return -14 - 25 * (1 - Math.exp(-d / 62)) + 5 * (rygger(d / 13, y * 3, 3) - .4) * myk(6, 20, d) - 9 * topp(d, 0, 5) + 4 * topp(d, 10, 5); },
  farge: (x, y, z) => { const d = Math.abs(x - 156); return bl(d < 5 ? bl([232, 86, 34], [84, 62, 58], myk(1, 5, d + 4 * (ru(x / 3, y * 14, 2) - .5))) : [84, 78, 78], [176, 170, 156], klem(d / 150)); },
  snitt: (x, z, tp) => { const d = Math.abs(x - 156), dyp = tp - z, L = 9 + d * .19; if (d < 2.4 + dyp * .02 && dyp < 26) return [255, 138, 46]; if (dyp < 9) return korn(bl([104, 92, 92], C.skorpe, klem(d / 90)), x, z, .16); if (dyp < L) return korn(C.skorpe2, x, z, .1); const g = Math.exp(-((d / (10 + (dyp - 9) * .62)) ** 2)); return bl(mantel(x, z, -50, 70), bl(C.lava, C.magma, .5 + .5 * g), .82 * g); },
  lag: [{ z: (x, y) => 4 + .5 * (ru(x / 6, y * 6, 2) - .5), farge: (x, y, d) => [...hav(.62, 40)(x, y, d).slice(0, 3), .56], snitt: [58, 136, 186, .5] }],
};
// ---------- riftdal ----------
const RF = [[78, 0], [104, 1], [208, 1], [234, 0]], rfx = (i, z) => RF[i][0] + (i < 2 ? 1 : -1) * (34 - z) * .34, FALL = [0, 15, 32, 15, 0], rfBit = (x, z) => x < rfx(0, z) ? 0 : x < rfx(1, z) ? 1 : x < rfx(2, z) ? 2 : x < rfx(3, z) ? 3 : 4;
const rfTopp = (x, y) => { const v = 5 * (ru(x / 20, y * 3, 3) - .4), a = i => FALL[i]; let z = 36; const kant = [[80, 15], [106, 17], [206, -17], [232, -15]].map(([m, f]) => f * myk(-4, 4, x - m - 3 * (sus(y * 5, m) - .5))); z -= kant[0] + kant[1] + kant[2] + kant[3]; return z + v * .6; };
const rift = {
  h: 176, y0: 84, bunn: -84, ...std,
  hoyde: (x, y) => { const d = Math.hypot((x - 162) / 19, (y - .5) * 86 / 19); return rfTopp(x, y) + Math.min(34 * Math.exp(-(d ** 1.2)) * 1.25, 30) - 5 * Math.exp(-(((x - 134) / 15) ** 2) - ((y - .3) / .3) ** 2); },
  farge: (x, y, z, b) => { const d = Math.hypot((x - 162) / 19, (y - .5) * 86 / 19), f = bl(bl([190, 178, 104], [134, 152, 80], ru(x / 12, y * 7, 3)), [164, 120, 80], myk(.7, 1.6, b)); return bl(bl([214, 84, 40], [82, 74, 70], klem(d * 5)), f, myk(1.1, 2, d)); },
  snitt: (x, z, tp) => { const i = rfBit(x, z), m = -52 + 24 * topp(x, 156, 52), k = Math.min(...RF.map((_, j) => Math.abs(x - rfx(j, z)))); if (Math.abs(x - 160) < 2 && z > -40) return [255, 138, 46]; if (z < m) return bl(mantel(x, z, -40, 50), bl(C.lava, C.magma, .6), .85 * Math.exp(-(((x - 158) / 26) ** 2) - ((z + 44) / 26) ** 2)); return strek(korn(lag(z + FALL[i], 11, JORD, .7), x, z), k, 1.3, .25); },
  lag: [{ z: (x, y) => x > 112 && x < 160 && Math.abs(y - .3) < .36 ? 5.2 : -99, farge: (x, y, d) => [...bl(C.grunt, C.hav, klem(d / 4)), .92], snitt: [58, 136, 186, .8] }],
};
// ---------- kollisjon mellom to kontinenter ----------
const kfold = (x, z) => z + 30 * topp(x, 166, 48) * Math.sin((x + z * .55) / 9.5) * .55 - 30 * topp(x, 170, 52);
const kollisjon = {
  h: 190, y0: 100, bunn: -86, ...std,
  hoyde: (x, y) => { const m = topp(x, 158, 36); return 8 + 14 * myk(150, 215, x) + 50 * m * (.42 + .72 * rygger(x / 34 + 3, y * 1.9 + 5, 4)) + 3 * ru(x / 14, y * 4, 3); },
  farge: (x, y, z, b) => x > 206 && z < 40 ? bl([190, 168, 124], [164, 142, 104], ru(x / 10, y * 8, 3)) : fjellfarge(x, y, z, b, 42),
  snitt: (x, z) => { const m = -40 - 38 * topp(x, 168, 46); if (z < m) return mantel(x, z, -50, 50); const f = korn(lag(kfold(x, z), 8, JORD, .75), x, z), s = x - (150 + (z - 20) * 1.15); return Math.abs(s) < 1.6 && z > -56 && z < 30 ? strek(f, s, 1.5, .25) : f; },
};
// ---------- kontinentalsokkel ----------
const skProf = x => x < 46 ? 3 + 17 * myk(46, 4, x) : x < 176 ? 3 - 5 * myk(46, 60, x) - 9 * myk(60, 176, x) : -11 - 49 * myk(176, 232, x) - 3 * myk(232, 300, x);
const sokkel = {
  h: 168, y0: 54, bunn: -106, ...std,
  hoyde: (x, y) => { const a = x + 10 * (ru(y * 3, 4, 2) - .5), c = a > 168 && a < 236 ? 7 * (rygger(y * 4.2, a / 60, 2) - .55) * topp(a, 204, 20) : 0; return skProf(a) + c + (x < 44 ? 9 * ru(x / 15, y * 3, 3) * myk(48, 20, x) : ru(x / 9, y * 5, 2)); },
  farge: (x, y, z, b) => z > 1 ? bl(C.sand, gress(x, y), myk(1, 5, z)) : bl(C.sand, [120, 122, 122], klem((-z - 8) / 46)),
  snitt: (x, z, tp) => { const hv = myk(196, 246, x - (z + 60) * .4), moho = -98 + 14 * hv; if (z < moho) return mantel(x, z, -84, 30); const sed = Math.max(3, 24 * topp(x, 172, 42)); if (tp - z < sed && x > 48) return korn(lag(z - tp * .6, 5, [[226, 200, 146], [208, 178, 122]]), x, z); const g = x - (212 + (z + 60) * .6); return strek(korn(g > 0 ? C.skorpe : lag(z + x * .03, 12, JORD), x, z), g, 1.4, .3); },
  lag: [{ z: (x, y) => .4 * (ru(x / 6, y * 6, 2) - .5), farge: hav(.7, 40), snitt: HAVSNITT }],
};
// ---------- elvesving ----------
const svMidt = y => 128 + 96 * y ** 1.7, svProf = d => d < -40 ? 0 : d < -30 ? -31 * myk(-40, -30, d) : d < -18 ? -31 : d < 62 ? -31 + 31 * myk(-22, 62, d) : 0;
const sving = {
  h: 124, y0: 66, bunn: -54, ...std, dyp: [42, 52],
  hoyde: (x, y) => svProf(x - svMidt(y)) + .8 * (ru(x / 8, y * 9, 3) - .5),
  farge: (x, y, z) => { const d = x - svMidt(y); return z > -2.2 && (d < -30 || d > 52) ? bl(C.gress, C.skog, myk(.5, .58, ru(x / 7, y * 12, 3))) : d < -26 ? C.jord2 : bl(C.sand, [206, 176, 122], ru(x / 5, y * 12, 2)); },
  snitt: (x, z, tp) => { const d = x - svMidt(0); if (d > -22 && z > -31 && tp - z > (d > 58 ? 3.4 : 0)) return korn(lag(z * 1.5 - d * .55, 7, [[228, 200, 144], [208, 178, 120]]), x, z); return z < -34 ? korn(C.leire, x, z) : korn(lag(z, 9, JORD), x, z); },
  lag: [{ z: () => -6, farge: (x, y, d) => [...bl([126, 190, 200], [38, 104, 146], klem(d / 22)), .9], snitt: [66, 140, 176, .8] }],
};
// ---------- kroksjø: tre tidspunkter ----------
const KRO = [[[-60, .5], [-10, .5], [40, .5], [86, .62], [104, .9], [132, .97], [162, .96], [186, .88], [198, .62], [240, .5], [330, .5], [380, .5]], [[-60, .5], [-10, .5], [60, .47], [118, .44], [134, .56], [100, .74], [92, .92], [128, 1], [172, 1], [206, .92], [196, .74], [164, .56], [180, .44], [240, .47], [330, .5], [380, .5]]].map(P => { const o = []; for (let i = 1; i < P.length - 2; i++) for (let k = 0; k < 10; k++) { const u = k / 10, [a, b, c, d] = [P[i - 1], P[i], P[i + 1], P[i + 2]], f = j => .5 * (2 * b[j] + (c[j] - a[j]) * u + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * u * u + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * u ** 3); o.push([f(0), f(1) * 82]); } return o; });
const avst = (L, x, y) => { let m = 1e9; for (let i = 1; i < L.length; i++) { const [a, b] = L[i - 1], [c, d] = L[i], u = klem(((x - a) * (c - a) + (y - b) * (d - b)) / ((c - a) ** 2 + (d - b) ** 2 || 1)); m = Math.min(m, Math.hypot(x - a - u * (c - a), y - b - u * (d - b))); } return m; };
const RETT = Array.from({ length: 34 }, (_, i) => [i * 10 - 10, 82 * (.5 - .05 * Math.sin((i * 10 - 60) / 58) * topp(i * 10, 150, 70))]), SJO = KRO[1].filter(([x, y]) => y > .66 * 82);
const kroksjo = i => { const G = 2, w = 160, h = 48, felt = new Float32Array(w * h), sj = new Float32Array(w * h); for (let b = 0; b < h; b++) for (let a = 0; a < w; a++) { const x = a * G, y = b / (h - 1) * 82; felt[b * w + a] = avst(i < 2 ? KRO[i] : RETT, x, y); sj[b * w + a] = i < 2 ? 99 : avst(SJO, x, y); }
  const les = (F, x, y) => { const a = klem(x / G, 0, w - 1.01), b = klem(y * (h - 1), 0, h - 1.01), p = Math.floor(a), q = Math.floor(b), u = a - p, v = b - q, k = q * w + p; return (F[k] * (1 - u) + F[k + 1] * u) * (1 - v) + (F[k + w] * (1 - u) + F[k + w + 1] * u) * v; };
  return { h: 104, y0: 88, bunn: -12, ...std, dyp: [42, 78], dybde: 82, hoyde: (x, y) => Math.min(0, -9 + 9 * myk(5.5, 9, les(felt, x, y)), -7 + 7 * myk(5, 8.5, les(sj, x, y))) + .5 * ru(x / 6, y * 12, 2), farge: (x, y, z) => { const d = les(felt, x, y), k = les(sj, x, y); return z < -1.6 ? C.sand : bl(bl(C.gress, C.skog, myk(.46, .56, ru(x / 8, y * 10, 3))), [176, 190, 110], i === 2 ? .5 * topp(k, 9, 5) : .5 * topp(d, 11, 4)); }, snitt: (x, z) => korn(lag(z, 5, JORD), x, z), lag: [{ z: () => -2.6, farge: (x, y, d) => [...(les(sj, x, y) < 9 && les(felt, x, y) > 12 ? [70, 138, 150] : [62, 142, 190]), .95], snitt: [66, 140, 176, .8] }] }; };
// ---------- sortering der elva møter havet ----------
const dlt = (x, y) => { const front = 128 + 26 * (1 - (2 * y - .7) ** 2); return x < front ? 7 - 7 * myk(20, front, x) : -34 * myk(front, front + 118, x) ** .72; };
const sortering = {
  h: 114, y0: 50, bunn: -60, ...std, lx: 312,
  hoyde: (x, y) => dlt(x, y) - 3 * topp(y - .2 - .12 * Math.sin(x / 26), 0, .045) * myk(150, 120, x) + .5 * ru(x / 5, y * 10, 2),
  farge: (x, y, z) => { const t = klem((x - 120) / 170); return z > .6 ? bl(C.sand, gress(x, y), myk(2, 4.6, z + 2 * (ru(x / 9, y * 6, 2) - .5))) : bl([214, 186, 132], C.leire, myk(.3, .75, t)); },
  snitt: (x, z, tp) => { const bunn = -46 + 5 * Math.sin(x / 60), t = klem((x + z * .9 + 9 * Math.sin(z * .55) - 6) / 240); if (z < bunn) return korn(C.fjell, x, z, .2); const g = Math.floor(Math.max(1.2, 11 * (1 - t) ** 1.7) * 2) / 2, l = myk(.62, .92, t), f = bl(lag(z - tp, 5, [[214, 186, 134], [196, 166, 114]]), lag(z - tp, 3.4, [[156, 174, 186], [138, 156, 170]]), l); return g > 2 ? stein(x, z, g, GRUS, [176, 148, 108]) : korn(f, x, z, .14 * (1 - l) + .04); },
  lag: [{ z: (x, y) => .3 * (ru(x / 6, y * 6, 2) - .5), farge: (x, y, d) => { const f = hav(.74, 36)(x, y, d), s = topp(y, .2, .1 + klem((x - 140) / 400)) * myk(250, 140, x) * .6; return [...bl(f, [196, 184, 150], s), f[3]]; }, snitt: HAVSNITT }, { z: (x, y) => x < 158 && Math.abs(y - .2 - .12 * Math.sin(x / 26)) < .06 ? dlt(x, y) - .6 : -99, farge: () => [92, 156, 190, .95], snitt: [66, 140, 176, .8] }],
};
// ---------- vifte der en fjellelv kommer ut på flat mark ----------
const vifte = {
  h: 156, y0: 104, bunn: -40, ...std, dyp: [42, 50],
  hoyde: (x, y) => { const kl = Math.abs(y - .3 - .05 * Math.sin(x / 13)), fj = 46 * myk(118, 40, x) * (.62 + .5 * rygger(x / 34, y * 2.6 + 1, 4)), d = Math.hypot(x - 104, (y - .3) * 150), k = 20 * klem(1 - d / 170) ** 1.15; return Math.max(fj * (1 - .97 * Math.exp(-((kl / .075) ** 2))), x > 100 ? k : k * (x > 60 ? 1 : .8), 0) + .7 * ru(x / 4, y * 14, 2); },
  farge: (x, y, z, b) => { const d = Math.hypot(x - 104, (y - .3) * 150), a = Math.atan2((y - .3) * 150, x - 104), l = Math.min(...[-.5, -.12, .3, .72].map(m => Math.abs(a - m - .1 * Math.sin(d / 14)) * d)); if (z > 13 && x < 122) return bl(bl([176, 142, 108], [146, 112, 86], rygger(x / 20, y * 4, 3)), [120, 92, 74], myk(1, 2, b)); return x > 98 && d < 172 && l < 1.5 ? [118, 160, 180] : bl(bl([206, 184, 150], [186, 162, 128], ru(x / 6, y * 14, 2)), [218, 200, 168], myk(120, 190, d)); },
  snitt: (x, z, tp) => { const fj = -4 + 44 * myk(120, 40, x) - 26 * myk(96, 150, x); if (z < fj) return korn(lag(z + .3 * x, 14, [[160, 132, 104], [142, 116, 92], [172, 146, 116]]), x, z, .16); const t = klem((x - 84 + 7 * Math.sin(z * .6)) / 190), g = Math.floor(Math.max(1.3, 10 * (1 - t) ** 1.7) * 2) / 2; return g > 2 ? stein(x, z, g, GRUS, [186, 158, 120]) : korn(lag(z - tp, 4, [[214, 192, 152], [198, 174, 134]]), x, z); },
};
// ---------- vannskille ----------
const vannskille = farget => ({
  h: 176, y0: 130, bunn: -26, ...std, dyp: [42, 56],
  hoyde: (x, y) => { const k = 160 + 14 * Math.sin(y * 5), m = Math.exp(-((Math.abs(x - k) / 58) ** 1.35)); return 4 + 68 * m * (.8 + .3 * rygger(x / 40, y * 2.4 + 2, 3)) - (.7 * m + .25) * 13 * (topp(y, .34 + .05 * Math.sin(x / 17), .05) + .9 * topp(y, .78 + .05 * Math.sin(x / 14), .05)) * myk(12, 34, Math.abs(x - k)); },
  farge: (x, y, z, b) => { const k = 160 + 14 * Math.sin(y * 5), d = Math.min(Math.abs(y - .34 - .05 * Math.sin(x / 17)), Math.abs(y - .78 - .05 * Math.sin(x / 14))), f = fjellfarge(x, y, z, b, 92); if (d < .02 && Math.abs(x - k) > 20) return [58, 140, 196]; return farget ? bl(f, x < k ? [64, 150, 226] : [240, 150, 50], Math.abs(x - k) < 1.8 ? 0 : .42) : f; },
  snitt: (x, z) => korn(lag(z + .12 * x, 13, [[150, 144, 134], [136, 130, 122], [160, 152, 140]]), x, z, .16),
});
// ---------- bre, morene og breelvslette ----------
const breelv = {
  h: 148, y0: 100, bunn: -44, ...std, dyp: [42, 48],
  hoyde: (x, y) => { const m = 136 + 12 * (1 - (2 * y - .8) ** 2), vegg = 26 * myk(.7, 1, y) * myk(236, 120, x), hull = topp(y, .32, .06); return vegg * (.75 + .4 * rygger(x / 34, y * 2, 3)) + (x < m ? 3 + 7 * myk(120, 0, x) : 4 - 4 * myk(m, 312, x)) + 14 * topp(x, m, 6.5) * (1 - hull) + .6 * ru(x / 5, y * 12, 2); },
  farge: (x, y, z, b) => { const m = 136 + 12 * (1 - (2 * y - .8) ** 2); if (y > .74 && x < 230 && z > 9) return fjellfarge(x, y, z, b, 44); if (Math.abs(x - m) < 13) return bl([140, 128, 110], [104, 96, 86], ru(x / 2.4, y * 30, 2)); const a = Math.min(...[[.32, .1, 21], [.36, .13, 15], [.28, .12, 27]].map(([k, s, p]) => Math.abs(y - k - s * Math.sin((x - m) / p) * myk(m, m + 70, x)))); return x > m && a < .017 ? [96, 160, 190] : bl(C.sand, [198, 180, 140], ru(x / 7, y * 12, 3)); },
  snitt: (x, z, tp) => { const m = 136 + 12 * (1 - .64); if (z < -16 + 4 * Math.sin(x / 40)) return korn(C.fjell, x, z, .2); if (Math.abs(x - m) < 17 - Math.max(0, z) * .8 || x < m) return stein(x, z, x < m - 14 ? 5 : 4 + 7 * sus(Math.floor(x / 9), Math.floor(z / 9)), GRUS, [120, 106, 90]); const g = Math.floor(Math.max(1.4, 6.5 * (1 - klem((x - m + 8 * Math.sin(z * .6)) / 150))) * 2) / 2; return g > 2 ? stein(x, z, g, [[214, 188, 134], [196, 168, 116], [178, 154, 116]], [188, 160, 110]) : korn(lag(z, 4, [[226, 200, 146], [210, 182, 126]]), x, z); },
  lag: [{ z: (x, y) => { const m = 130 + 12 * (1 - (2 * y - .8) ** 2); return x < m ? 5 + 40 * Math.sqrt(klem((m - x) / 130)) - 10 * ((y - .3) * 1.5) ** 2 : -99; }, farge: (x, y) => { const s = rygger(x / 5, y * 4, 2); return [...bl(C.is, C.isblå, .75 * myk(.72, .9, s) + .25 * myk(60, 130, x)), 1]; }, snitt: (x, z) => [...bl([206, 232, 244], [158, 204, 230], klem((34 - z) / 36)), 1], lys: .8 }],
};
// ---------- landheving: tre tidspunkter ----------
const landheving = i => { const ned = [0, 27, 8][i], hv = [0, -7, 0][i], prof = (x, y) => -26 + 62 * myk(66, 236, x) ** .9 + (12 * ru(x / 30, y * 2.2, 3) - 4) * myk(90, 170, x) - ned * myk(20, 220, x) + (i === 1 ? 4 * topp(x, 34, 26) : 0);
  return { h: 168, y0: 84, bunn: -80, ...std, hoyde: prof, farge: (x, y, z, b) => { const gml = i === 2 && z > hv && z < 21 - 0; const f = i === 0 ? gress(x, y) : i === 1 ? C.fjell : gml ? bl([190, 198, 150], [160, 176, 150], ru(x / 8, y * 8, 2)) : bl(gress(x, y), C.fjell, .35 * myk(.5, .7, ru(x / 12, y * 6, 3))); return z < hv + 1 ? bl(C.sand, [130, 132, 128], klem((hv - z) / 24)) : bl(C.sand, f, myk(hv + 1, hv + 4, z)); },
    snitt: (x, z, tp) => { const d = tp - z; return z < -44 - ned * myk(20, 220, x) + 8 * myk(120, 312, x) ? mantel(x, z, -50, 40) : strek(korn(lag(d + 40, 11, JORD, .7), x, z), d, 1, .6); },
    lag: [{ z: (x, y) => hv + .4 * (ru(x / 6, y * 6, 2) - .5), farge: hav(.82, 34), snitt: HAVSNITT }, ...(i === 1 ? [{ z: (x, y) => x > 88 ? -8 + 52 * Math.sqrt(klem((x - 88) / 224)) - 6 * (y - .5) ** 2 : -99, farge: (x, y) => [...bl(C.is, C.isblå, .4 * myk(.7, .9, rygger(x / 9, y * 5, 2)) + .4 * myk(130, 90, x)), 1], snitt: (x, z) => [...bl([214, 236, 246], [158, 204, 230], klem((40 - z) / 56)), 1] }] : [])] }; };
// ---------- dal gravd av is, med bre, elv og fjord ----------
const daMidt = x => .34 + .06 * Math.sin(x / 46), daElv = x => daMidt(x) + .045 * Math.sin(x / 10) * myk(110, 150, x), isdal = {
  h: 230, y0: 170, bunn: -30, ...std, dyp: [44, 84],
  hoyde: (x, y) => { const m = daMidt(x), d = Math.abs(y - m), v = myk(.1, y < m ? .36 : .3, d), b = 24 * myk(150, 0, x) - 14 * myk(206, 262, x); return b * (1 - v * .5) + v * (y < m ? 9 + 7 * rygger(x / 40, y * 2, 3) : 22 + 46 * rygger(x / 46 + 1.4, y * 1.7 + 4, 4)) * (1.05 - .25 * myk(120, 312, x)) + .8 * ru(x / 6, y * 14, 2); },
  farge: (x, y, z, b) => { const e = Math.abs(y - daElv(x)), f = 122 - 60 * (y - daMidt(x)) ** 2; if (x > f && x < 226 && e < .016) return [92, 160, 188]; if (z < 1.6 && x > 200) return C.sand; if (Math.abs(x - f - 4) < 6 && Math.abs(y - daMidt(x)) < .16) return [146, 134, 116]; return fjellfarge(x, y, z, b * .9, 58); },
  snitt: (x, z) => korn(lag(z + .16 * x, 14, [[150, 144, 134], [136, 130, 122], [160, 152, 140]]), x, z, .16),
  lag: [{ z: x => x > 200 ? -.6 : -99, farge: (x, y, d) => [...bl(C.grunt, C.hav, klem(d / 10)), .94], snitt: HAVSNITT }, { z: (x, y) => { const q = y - daMidt(x), m = 120 - 420 * q * q; return x < m ? 24 * myk(150, 0, x) + 26 * Math.sqrt(klem((m - x) / 90)) - 26 * (q / .26) ** 2 : -99; }, farge: (x, y) => { const s = rygger(x / 5, y * 6, 2), m = Math.abs(y - daMidt(x) - .02); return [...bl(bl(C.is, C.isblå, .75 * myk(.66, .9, s)), [128, 120, 112], .75 * myk(.016, .006, m)), 1]; }, snitt: (x, z) => [...bl([214, 236, 246], [158, 204, 230], klem((40 - z) / 46)), 1] }],
};
// ---------- fjellside som gir regn på den ene siden ----------
const regnside = {
  h: 190, y0: 128, bunn: -22, ...std, dyp: [42, 60],
  hoyde: (x, y) => { const k = 178 + 12 * Math.sin(y * 4), m = Math.exp(-((Math.abs(x - k) / 50) ** 1.5)); return -9 + 11 * myk(52, 78, x + 8 * (ru(y * 4, 7, 2) - .5)) + 66 * m * (.72 + .42 * rygger(x / 36, y * 2.2 + 1, 4)) + 1.6 * ru(x / 14, y * 5, 2); },
  farge: (x, y, z, b) => { const k = 178 + 12 * Math.sin(y * 4), t = myk(-10, 40, x - k), g = bl(bl([92, 146, 78], [54, 104, 62], myk(.4, .6, ru(x / 8, y * 10, 3))), bl([206, 182, 128], [186, 158, 104], ru(x / 9, y * 7, 3)), t); return z < .6 ? C.sand : bl(bl(g, C.fjell, klem(myk(.7, 1.6, b) * .6 + myk(38, 54, z) * .7)), C.sno, myk(52, 60, z + 8 * (ru(x / 7, y * 9, 2) - .5))); },
  snitt: (x, z) => korn(lag(z + .1 * x, 12, JORD), x, z, .12),
  lag: [{ z: (x, y) => x < 100 ? .4 * (ru(x / 6, y * 6, 2) - .5) : -99, farge: hav(.9, 20, C.hav), snitt: HAVSNITT }],
};
// ---------- fjordsjø: fra bre til innsjø ----------
const FS = 214, fsBunn = (x, i) => -4 - 42 * Math.sin(Math.PI * klem((x + 40) / (FS + 40))) ** 1.1 * (x < FS ? 1 : 0) - (x >= FS ? 30 * myk(FS + 4, 312, x) : 0) + (i ? 0 : 0), fsMor = x => 13 * topp(x, FS + 4, 11);
const fjordsjo = i => { const hev = [0, 0, 14][i]; return { h: 176, y0: 104, bunn: -66, ...std, dyp: [42, 58],
  hoyde: (x, y) => { const v = myk(.3, .98, y + .1 * (ru(x / 40, 3, 2) - .5)), b = fsBunn(x, i) + fsMor(x) * (1 - .3 * y); return b * (1 - v * .9) + 38 * v ** 1.25 * (.62 + .5 * rygger(x / 46 + 2, y * 1.5, 4)) + hev; },
  farge: (x, y, z, b) => { if (y < .34 && Math.abs(x - FS - 4) < 24 && z > hev - 22) return bl(i === 2 ? bl(C.gress, C.sand, .35) : C.sand, [190, 164, 118], ru(x / 4, y * 16, 2)); return z < (i === 2 && x > FS ? 1 : hev) ? [120, 122, 118] : fjellfarge(x, y, z - hev, b * .8, i === 0 ? 34 : 46); },
  snitt: (x, z, tp, y) => { const f = fsBunn(x, i) + hev; if (z > f - 1 && !y) return stein(x, z, 5.5, GRUS, [186, 158, 110]); return korn(lag(z + .2 * x, 15, [[150, 144, 134], [136, 130, 122], [160, 152, 140]]), x, z, .16); },
  lag: i === 0 ? [{ z: (x, y) => .3 * (ru(x / 6, y * 6, 2) - .5), farge: hav(.84, 30), snitt: HAVSNITT }, { z: (x, y) => x < FS - 2 ? 3 + 36 * Math.sqrt(klem((FS - 2 - x) / 214)) : -99, farge: (x, y) => [...bl(C.is, C.isblå, .7 * myk(.7, .9, rygger(x / 6, y * 3, 2)) + .2 * topp(y, .42, .08)), 1], snitt: (x, z) => [...bl([214, 236, 246], [150, 200, 228], klem((30 - z) / 70)), 1] }]
    : i === 1 ? [{ z: (x, y) => .3 * (ru(x / 6, y * 6, 2) - .5), farge: hav(.84, 30), snitt: HAVSNITT }]
    : [{ z: x => x < FS + 2 ? 17.5 : -99, farge: (x, y, d) => [...bl([110, 190, 190], [30, 112, 140], klem(d / 24)), .88], snitt: [46, 138, 158, .72] }, { z: (x, y) => x > FS + 6 ? .3 * (ru(x / 6, y * 6, 2) - .5) : -99, farge: hav(.84, 30), snitt: HAVSNITT }] }; };

// ---------- kaldera: vulkanen er skåret gjennom på midten ----------
const KM = 158, KR = 34, kalBunn = 17, kjegle = d => 74 * Math.exp(-((d / 56) ** 1.25)), ASKE = [[150, 132, 118], [118, 104, 98], [172, 150, 128], [132, 112, 100]];
const kaldera = i => { const falt = i === 2, D = (x, y) => Math.hypot(x - KM, y * 105) * (1 + .1 * (ru(Math.atan2(y * 105, x - KM) * 1.6 + 5, 2, 2) - .5));
  return { h: 196, y0: 118, bunn: -76, ...std, dyp: [42, 40], dybde: 105,
    hoyde: (x, y) => { const d = D(x, y), r = .9 + .2 * rygger(Math.atan2(y * 105, x - KM) * 3.2, d / 60, 3), k = kjegle(d) * (d > 8 ? 1 + (r - 1) * myk(8, 22, d) : 1) + 3 * ru(x / 22, y * 4, 3) * myk(60, 110, d); if (!falt) return k - (i ? 13 : 8) * Math.exp(-((d / (i ? 7 : 5)) ** 4)); return d < KR ? Math.min(k, kalBunn + 3 * ru(x / 7, y * 14, 2) + 26 * myk(KR - 7, KR, d)) : k; },
    farge: (x, y, z, b) => { const d = D(x, y), g = gress(x, y), a = bl([128, 112, 102], [98, 88, 84], ru(x / 5, y * 16, 3)); if (falt && d < KR) return bl(bl([176, 158, 132], [150, 134, 114], ru(x / 5, y * 14, 2)), [116, 100, 92], myk(.6, 1.6, b)); const f = bl(g, a, klem(myk(22, 46, z + 10 * (ru(x / 9, y * 10, 2) - .5)) + (i ? .55 : 0) * myk(110, 30, d))); return d < 7 && !falt ? bl(f, C.lava, .8 * myk(7, 3, d)) : f; },
    snitt: (x, z, tp) => {
      const dx = x - KM, kam = Math.hypot(dx / 52, (z + 46) / 17), inne = falt && Math.abs(dx) < KR, ned = falt ? 24 : 0, tak = -30 - (falt ? 13 * myk(KR + 3, KR - 2, Math.abs(dx)) : 0);
      if (kam < 1 && z < tak) { const niva = i === 0 ? 99 : i === 1 ? -45 + 1.4 * Math.sin(x / 6) : -52 + 1.6 * Math.sin(x / 7); if (z > niva) return falt && inne ? korn(lag(z + ned, 9, JORD), x, z, .2) : bl([74, 40, 34], [44, 24, 24], klem((z - niva) / 14)); return bl([255, 160, 62], C.lava, klem(.15 + kam * .75)); }
      if (!falt && Math.abs(dx) < 2.6 + .4 * Math.sin(z / 5) && z > -32) return bl([255, 156, 58], C.lava, Math.abs(dx) / 3.4);
      if (falt && Math.abs(Math.abs(dx) - KR) < 1.1 && z > -44 && z < tp) return [58, 40, 34];
      const u = inne ? z + ned : z, over = kjegle(Math.abs(dx)); return u > 2 ? korn(lag(u - over + Math.abs(dx) * .02, 8, ASKE), x, z, .14) : korn(lag(u + .04 * x, 10, JORD), x, z, .14); },
  }; };

export const BLOKKER = { tsunami, subduksjon, isdal, regnside, hotspot, rygg, rift, kollisjon, sokkel, sving, sortering, vifte, breelv, kroksjo: [0, 1, 2].map(i => () => kroksjo(i)), kaldera: [0, 1, 2].map(i => () => kaldera(i)), landheving: [0, 1, 2].map(i => () => landheving(i)), fjordsjo: [0, 1, 2].map(i => () => fjordsjo(i)), vannskille: [0, 1].map(i => () => vannskille(!!i)) };
