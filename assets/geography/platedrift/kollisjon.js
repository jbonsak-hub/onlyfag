/* To kontinenter møtes: Himalaya. India kommer fra venstre (sør), Asia ligger til høyre (nord). Nullpunktet er havflata der plata til India bøyes ned under Asia.
   India er én plate hele veien: tykt kontinent, en kant der skorpa tynnes ut, havbunn, og det som alt har sunket under Asia. Hvert punkt i plata har et fast sted: X langs plata (0 er der havbunnen begynner) og dybden. Derfor følger alle lag og merker med når den flytter seg, like fort overalt.
   S: lukk havet lukkes (0–1) · kol sammenpressing (0–1) · rot skorpa stikker dypere ned · los havbunnen som har sunket, strekkes, ryker og synker · skj skjelv · smelt · fos fossilet · pil · mal */
import { klem } from '../trinn/trinn.js?v=3';
import { bland, blend, bolger, fro, linje, myk, rekke, ru, ru3, skyer, ved } from './tegn.js?v=3';
import { fjell, legg } from './land.js?v=3';
import { pil } from './subduksjon.js?v=3';
const H = -62, TOPP = -5, HAVB = 44, AVST = 300, FOT = 15, GROP = 62, VENST = -1500, HELL = 34 * Math.PI / 180;

/* ---------- plata til India før noe er presset sammen: oversiden, kalksteinen, undersiden av skorpa og undersiden av plata ---------- */
const topp0 = X => -5 + 7 * myk(-235, -175, X) + 7 * myk(-180, -60, X) + 35 * myk(-88, 0, X), kalkT = X => 13 * myk(-205, -150, X) - 13 * myk(-60, 12, X), moho0 = X => 66 - 11 * myk(-190, 25, X), bunn0 = X => 138 - 8 * myk(-200, 60, X), nM = X => moho0(X) - HAVB, nB = X => bunn0(X) - HAVB;
/* ---------- flakene: hvor forkastningene når overflata, hvor langt hvert flak glir, og når det begynner. Nr. 5 er grensen mot Asia. En forkastning er bratt øverst og flater ut nederst (QD) ---------- */
const F = [0, -475, -365, -250, -135], SLIPP = [0, 30, 48, 60, 64, 26], START = [0, .5, .34, .17, 0, 0], VAR = .5, RAMPE = 115, PP = 2.2, QD = .74, QT = .3, VID = 30, BRATT = [0, .62, 1, 1.5, 2.1];
const LAG = [0, .07, .16, .27, .4, QD], FARGE = ['#f5d884', '#c99f72', '#a67d64', '#d0a97f', '#b58a6b', '#96705d']; // dybden i skorpa og fargen. Øverst kalkstein fra havbunnen, gulere enn snøen så den synes på toppen
const qt = X => -kalkT(X) / 71, AQ = F.map((x, j) => j ? QD - qt(x) : 1), qF = (j, X) => { const r = (X - F[j]) / RAMPE; return r >= 1 ? QD : QD - AQ[j] * (1 - Math.max(-.7, r)) ** PP; }, xF = (j, q) => F[j] + RAMPE * (1 - klem((QD - q) / AQ[j], 0, 9) ** (1 / PP));
/* ---------- banen plata følger: rett fram, så ned under Asia. e: 0 bratt ned, 1 bare litt ned (d) og så flatt ---------- */
const DS = 8, lagBane = (x, e, d) => { const P = []; let y = HAVB; for (let s = 0; s <= 1400; s += DS) { const t = klem(s / 300), f = blend(HELL * myk(0, 300, s), Math.atan(d * 6 * t * (1 - t) / 300), e); P.push([x, y, f]); x += DS * Math.cos(f); y += DS * Math.sin(f); } return P; };
const XA = (() => { const P = lagBane(0, 0, 0), i = P.findIndex(p => p[1] > GROP), a = P[i - 1], c = P[i]; return -blend(a[0], c[0], (GROP - a[1]) / (c[1] - a[1])); })();
const bane = (e, d) => { const P = lagBane(blend(XA, -150, e), e, d), x0 = P[0][0]; return { x0,
  at(s) { if (s <= 0) return [x0 + s, HAVB, 0]; const i = Math.min(P.length - 2, Math.floor(s / DS)), u = s / DS - i, a = P[i], c = P[i + 1]; return [blend(a[0], c[0], u), blend(a[1], c[1], u), blend(a[2], c[2], u)]; },
  s(x) { if (x <= x0) return x - x0; let i = Math.min(P.length - 2, Math.floor((x - x0) / DS)); while (i < P.length - 2 && P[i + 1][0] < x) i++; return (i + (x - P[i][0]) / (P[i + 1][0] - P[i][0])) * DS; },
  y(x) { return x <= x0 ? HAVB : this.at(this.s(x))[1]; } }; };
const BA = bane(0, 0), XN = 95, WN = 112, RN = 52, XT = 520, NESE = 70, DRA = 46; // der plata ryker, hvor langt strekken går, hvor rund bruddkanten blir, og enden av plata
/* ---------- grensen mellom platene: [x, y, andel av veien ned] før og etter sammenpressingen. K går gjennom skorpa, N gjennom det stive berget under ---------- */
const punkt = (L, u) => { let i = 1; while (i < L.length - 1 && L[i][2] < u) i++; const a = L[i - 1], c = L[i], t = klem((u - a[2]) / (c[2] - a[2])); return [blend(a[0], c[0], t), blend(a[1], c[1], t)]; };
const KA = [[86, -6, 0], [77, -4, .07], [70, 0, .13], [56, 13, .27], [40, 27, .42], [22, 43, .58], [8, 55, .72], [-2, 61.5, .84], [7, 63.5, .92], [16, 67, 1]];
const KB = [[58, -50, 0], [62, -44, .07], [66, -38, .13], [76, -25, .27], [90, -8, .42], [109, 15, .58], [129, 39, .72], [151, 63, .84], [170, 82, .92], [190, 101, 1]];
const NA = rekke(0, 1, 8, u => { const x = blend(16, 112, u); return [x, BA.y(x), u]; }), NB = rekke(0, 1, 8, u => [blend(190, 342, u), blend(101, 168, u ** .96), u]), KY = KA.slice(0, 8).map(q => [q[0], q[1]]).reverse();
const K = (S, u) => { const a = punkt(KA, u), c = punkt(KB, u), e = myk(0, 1, S.kol); return [blend(a[0], c[0], e), blend(a[1], c[1] - 16 * (1 - S.rot) * myk(0, 1, u), e)]; }, N = (S, u) => { const a = punkt(NA, u), c = punkt(NB, u), e = myk(0, 1, S.kol); return [blend(a[0], c[0], e), blend(a[1], c[1] - 16 * (1 - S.rot) * (1 - u), e)]; };
/* ---------- Asia: overflata, undersiden av skorpa og undersiden av plata ---------- */
const overA = (x, S) => blend(-6 - 4 * myk(90, 240, x) + 1.5 * ru(x * .02, 3) * myk(100, 200, x), -50 - 5 * ru3(x * .03, 5) * myk(60, 100, x) * (1 - .6 * myk(260, 620, x)) - 7 * Math.exp(-(((x - 105) / 40) ** 2)) + 6 * myk(500, 1100, x), myk(0, 1, S.kol));
const mohoA = (x, S) => 66 + 36 * S.rot * Math.exp(-(((x - 200) / (x < 200 ? 200 : 460)) ** 2)), lab = (x, e, r) => blend(blend(104, 138, myk(120, 560, x)), 140 + 29 * r * Math.exp(-(((x - 230) / (x < 230 ? 200 : 330)) ** 2)), e);
/* ---------- landet bak snittet: f er 1 helt framme og 0 ved horisonten. BUKT er buktene og nesene langs hver av kystene ---------- */
const XV = -560, BUE = 78, bak = (x, y, f) => [XV + (x - XV) * f + 4 * BUE * f * (1 - f), H + (y - H) * f], RF = rekke(1, 0, 48, f => f ** 1.3), BUKT = [3, 23].map(i => RF.map(f => f * (1 - f) * (95 * ru(f * 4.3 + i * .37, i) + 26 * ru(f * 11, i + 4))));
const FF = [.1, .14, .19, .25, .33, .43, .56, .72, .9]; // avstandene fjellene bak står i
const MAL = [-262, 236], FOSSIL = -62, LUPE = 31; // der tykkelsen på skorpa måles, der fossilet ligger i kalksteinen, og hvor stor lupa er
const HAVF = ['#4f8a99', '#457d8d', '#3c7080', '#346373', '#2c5665'], LANDF = ['#8b7263', '#826a5d', '#7a6357', '#725c53', '#6a564e'], SAND = ['#d8c596', '#c6b07f', '#d2bd8c', '#bea877', '#cdb886'];
const STRIPER = rekke(0, 157, 157, i => [-1305 + 11.6 * i + 8 * fro(i * 1.7), .12 + .78 * fro(i * 2.3 + 1), 9 + 13 * fro(i * 3.1)]), KORN = rekke(0, 219, 219, i => [-1034 + 1030 * fro(i * 1.91 + 2), .02 + .7 * fro(i * 2.77 + 5), 2 + 5 * fro(i)]); // merker som sitter fast i berget
/** Bildet går alltid gjennom de samme stillingene i samme rekkefølge: havet lukkes, den sunkne havbunnen ryker, skorpa presses sammen. Det gjelder også når noen blar videre før et steg er ferdig, og alle tallene går mot målet samtidig. losVed: hvor langt los minst er kommet når kol er kommet til k, etter tidene i steg 3 */
const losVed = k => { const v = t => myk(0, 4400, t); return (v(590 + 6700 * (.5 - Math.sin(Math.asin(1 - 2 * klem(k)) / 3))) - v(590)) / (1 - v(590)); }, orden = ({ lukk, kol, rot, los }) => { const v = myk(.85, 1, lukk); return { lukk, kol: kol * v, rot, los: Math.max(los * v, losVed(kol * v)) }; };
/** Hvor tydelig lupa, målene og pilene er. Når et steg spilles av igjen, rekker de så vidt å komme tilbake før de skal bort, og da skal de ikke synes */
const syn = v => klem((v - .1) / .9);
/** Den første delen (f) av en strek */
const delAv = (P, f) => { const m = klem(f) * (P.length - 1), i = Math.floor(m); return i >= P.length - 1 ? P : [...P.slice(0, i + 1), [blend(P[i][0], P[i + 1][0], m - i), blend(P[i][1], P[i + 1][1], m - i)]]; };
const motsatt = P => [...P].reverse(), flate = (...L) => linje(L.flat()) + 'Z', bue = (n, f) => rekke(0, Math.PI / 2, n, f);

export function kollisjon() {
  let G = { sig: '' };
  /** Alt som følger av tallene i S. Regnes ut én gang for hvert bilde. */
  const form = S => {
    const sig = [S.lukk, S.kol, S.rot, S.los].join(); if (sig === G.sig) return G; S = orden(S);
    const l = S.lukk, k = S.kol, p = S.los, u = [0, 1, 2, 3, 4, 5].map(j => j ? myk(0, 1, (k - START[j]) / VAR) : 0), a = SLIPP.map((v, j) => v * u[j]), A = [0, 1, 2, 3, 4].map(i => a.slice(i + 1).reduce((s, v) => s + v, 0));
    const sh = FOT - AVST * (1 - l) + A[0], e = myk(.36, 1, p), B = bane(e, 42 * S.rot), s0 = B.s(sh), s0A = BA.s(sh), nu = myk(0, .38, p), rel = myk(.38, 1, p), t2 = klem((p - .38) / .62), nc = blend(43, 80, rel), mm = .6 * myk(.05, .7, k), hv = myk(.5, 1, l), kE = myk(0, 1, k), Xe = 70 * myk(0, .3, k), bb = 1 - myk(0, .5, k);
    const hev = X => -Math.max(0, topp0(X) + 3) * hv * (1 - myk(-95, -25, X));
    /** Høyden til et punkt i skorpa før flakene har flyttet seg. q: 0 rett under kalksteinen, 1 nederst i skorpa */
    const yb = (X, q) => { const o = kalkT(X), t = blend(topp0(X) + hev(X) * (1 - mm), TOPP, mm) + o; return q < 0 ? t + 71 * q : blend(t, blend(moho0(X), 66, mm), q); };
    /** Hvor tykk plata er, når den strekkes (nu) og bruddkantene blir runde igjen (rel) */
    const smal = X => { const d = Math.abs(X - XN), z = d / WN, v = (XT - X) / NESE; return blend(1 - nu * (z < 1 ? (1 - z * z) ** 3 : 0), d < RN ? Math.sqrt(1 - (1 - d / RN) ** 2) : 1, rel) * (v < 1 ? Math.sqrt(Math.max(0, 1 - (1 - v) ** 2)) : 1); };
    /** Punktet X, n i plata. n er dybden under havbunnen. side 1: den delen som løsner og synker */
    const plate = (X, n, side = 0) => {
      const sg = myk(-1, 1, (X - XN) / WN), [x, y, f] = side ? BA.at(s0A + X + DRA * nu * (1 - (1 - sg) * (1 - rel)) + 620 * t2 ** 2) : B.at((X > 0 ? s0 + X : B.s(X + sh)) + DRA * nu * sg * (1 - rel)), c = myk(-140, 180, X), m = side ? 43 + (n - 43) * smal(X) : nc + (n - nc) * smal(X);
      return [x - m * Math.sin(f) * c, y + m * blend(1, Math.cos(f), c) + (side ? 170 * t2 ** 2 : 0)]; };
    // ---- flakene: forkastning j ligger mellom flak j−1 og flak j. Flaket over løftes akkurat så mye som formen på forkastningen krever, så det blir verken glipe eller overlapp ----
    const bz = x => (B.y(x) - HAVB) * bb, fi = (j, x) => { const X = x - FOT; return yb(X, qF(j, X)) + bz(x); }, L = (j, x) => u[j] ? fi(j, x - A[j]) - fi(j, x - A[j - 1]) : 0;
    const gx0 = blend(-70, -240, myk(0, .9, k)), loft = x => -46 * myk(.03, 1, k) * myk(gx0, 12, x) - 25 * myk(.12, 1, k) * Math.exp(-(((x + 48) / 62) ** 2));
    /** Punktet X, q i flak i. Før en forkastning når opp til punktet, bøyes lagene i en fold */
    const pos = (X, q, i) => {
      if (!k) { const x = X + sh; return [x, yb(X, q) + B.y(x) - HAVB]; }
      let x = X + FOT + a[5], V = 0; const w = []; for (let j = 1; j <= 4; j++) { if (!u[j]) { w.push(0); continue; } const d = X - xF(j, q), ut = Math.min(u[j], QT * klem((QD - q) / AQ[j])), h = (ut * (d > VID ? 0 : d < -VID ? 1 : 1 - myk(-VID, VID, d)) + (j > i ? u[j] - ut : 0)) / u[j]; w.push(1 - h); x += a[j] * h; }
      for (let j = 1; j <= 4; j++) if (w[j - 1]) V += w[j - 1] * L(j, x); return [x, yb(X, q) + bz(X + FOT) - V + loft(x)]; };
    const hvilket = (X, q) => { let i = 0; while (i < 4 && xF(i + 1, q) <= X) i++; return i; };
    /** En lagflate fra venstre til høyre. Der den krysser en forkastning, følger den forkastningen opp */
    const lagflate = q => { const qv = typeof q === 'function' ? q : () => q; if (!k) return [VENST, ...rekke(-240, 0, 26, x => x)].map(X => pos(X, qv(X), 0)); const kx = [0, 1, 2, 3, 4].map(j => j ? Math.min(Xe, xF(j, qv(F[j]))) : 0), ut = [pos(VENST, qv(VENST), 0)];
      for (let i = 0; i <= 4; i++) { const x0 = i ? kx[i] : -540, x1 = i < 4 ? kx[i + 1] : Xe; if (i) { const f = ut[ut.length - 1], s = f[0] - pos(x0, qv(x0), i)[0]; if (s > 2) for (let m = 1; m < 5; m++) { const x = f[0] - s * m / 5; let V = 0; for (let j = 1; j < i; j++) V += L(j, x); ut.push([x, fi(i, x - A[i - 1]) - V + loft(x)]); } } const n = i ? 12 : 7; if (x1 > x0) for (let m = 0; m <= n; m++) { const X = blend(x0, x1, m / n); ut.push(pos(X, qv(X), i)); } } return ut; };
    /** Forkastning j: langs bunnen av flaket fra høyre, og så opp mot overflata. Den vokser fram nedenfra */
    const forkastning = j => { const bunn = rekke(j < 4 ? F[j + 1] + RAMPE : Math.max(Xe, F[4] + RAMPE + a[4]), F[j] + RAMPE + a[j], 18, X => pos(X, QD, j)), opp = rekke(QD, qt(F[j]) - .02, 20, q => pos(xF(j, q), q, j - 1)), v = klem((u[j] - .05) / (QT - .05)); return v > 0 ? [...bunn, ...delAv(opp, v)] : delAv(bunn, u[j] / .05); };
    // ---- landoverflata: det som stikker ut over foten av hvert flak, er slitt bort. Det gir en bratt framside og en slak bakside langs lagene ----
    const T = k ? [pos(VENST, 0, 0)] : lagflate(qt), topper = [];
    if (k) for (let i = 0; i <= 4; i++) {
      const n = i ? 16 : 8, x0 = i ? F[i] : -540, x1 = i < 4 ? F[i + 1] : 0, P = rekke(x0, x1, n, X => [...pos(X, qt(X), i), X]); let m = 0, zt = 0;
      if (i) { const C = T[T.length - 1], over = q => q[1] - (C[1] - BRATT[i] * (q[0] - C[0])); while (m < n && over(P[m]) < -.01) m++; let Q = P[0]; if (m) { const r = P[m - 1], c = P[m], t = klem(over(r) / (over(r) - over(c))), h = C[1] - (Q = [0, 1, 2].map(j => blend(r[j], c[j], t)))[1]; for (let j = 1; j < 7; j++) { const z = j / 7; T.push([blend(C[0], Q[0], z) + h * .05 * (fro(j + i * 9) - .2) * (1 - z), blend(C[1], Q[1], z) + h * .07 * (fro(j * 3 + i * 5) - .35)]); } T.push(Q); zt = (Q[2] - x0) / (x1 - x0); } topper.push(Q); }
      for (; m <= n; m++) { const [x, y, X] = P[m], z = (X - x0) / (x1 - x0); T.push([x, y + (i && m < n ? u[i] * myk(0, .2, z - zt) * (1.1 + 1.1 * ru(X * .11, i) + [0, 1, 2, 5, 6][i] * Math.max(0, 1 - Math.abs(z - .62) / .09)) : 0)]); } }
    // ---- kanten av India mot Asia: fra overflata og ned langs grensen ----
    const Kp = rekke(0, 1, 24, v => K(S, v)), Np = rekke(0, 1, 12, v => N(S, v)), fot = T[T.length - 1], tilK = q => ved(Kp.map(r => [r[1], r[0]]), q[1]) - q[0], kant = [plate(6, 0)];
    if (k) for (let X = 4, f = fot, g = tilK(f); X <= Xe && g > 0; X += 4) { const q = pos(X, qt(X), 4), h = tilK(q), t = h < 0 ? g / (g - h) : 1; T.push(f = [blend(f[0], q[0], t), blend(f[1], q[1], t)]); g = h; } const ende = T[T.length - 1]; // overflata fortsetter under sanda helt til den møter Asia
    if (rel) { const q = plate(XN, 43), e = Np[12], dx = (q[0] + 5 - e[0]) * rel, dy = (q[1] + 2 - e[1]) * rel; Np.forEach((r, i) => { r[0] += dx * i / 12; r[1] += dy * i / 12; }); } // Asia dekker stubben helt ut
    if (k) { const R = Kp.filter(q => q[1] > ende[1] + 1), bunn = Kp[20][1], gap = R.length ? tilK(ende) : 0; kant.length = 0; for (const [x, y] of R) { const r = klem((bunn - y) / (bunn - ende[1] || 1)); kant.push([x - gap * r + 7 * (1 - r), y]); } }
    // ---- sand og leire foran Asia ----
    const K0 = punkt(KA, .07), K1 = punkt(KB, .05), xa = blend(K0[0], K1[0], kE), ya = blend(blend(38, -10, myk(0, 1, .18 + .82 * l)), K1[1] - 1, kE), xt = blend(blend(-34, -86, l), fot[0] - 2, myk(0, .55, k)), yt = k ? ved(T, xt) : xt > ende[0] ? B.y(xt) : Math.min(B.y(xt), ved(T, xt));
    const kile = x => { const s = klem((x - xt) / (xa - xt)); return blend(yt, ya, s ** .8) - 2.4 * (1 - .6 * kE) * Math.abs(Math.sin((xa - x) / 17 * Math.PI)) * myk(0, .12, s) * (1 - myk(.9, 1, s)); };
    // ---- havet: fra der landet i India går under vann, til sanda eller kysten av Asia ----
    let sjo = null; if (!k) { const over = x => Math.min(x < ende[0] ? ved(T, x) : 99, x > xt ? kile(x) : 99, x > 8 ? ved(KY, x) : 99); let X = -235, h = 82; while (X < 0 && topp0(X) + hev(X) + B.y(X + sh) - HAVB <= 0) X++; while (h > X + sh && over(h) <= 0) h--; if (h > X + sh + 1) sjo = [X + sh, h]; }
    /** Hvor stor del av plata Asia har lagt seg over i X, målt nedover i plata. Havbunnsskorpa på stubben blir klemt ned like mye, så den alltid ligger langs grensen mellom platene */
    const G0 = [[Np[0][0] - 34, B.y(Np[0][0] - 34)], ...Np], dekt = X => { const a = plate(X, 0), c = plate(X, nB(X)); let t = 0; for (let i = 0; i < 4; i++) t = klem((ved(G0, blend(a[0], c[0], t)) - a[1]) / (c[1] - a[1] || 1)); return t; };
    return G = { sig, S, k, p, u, sh, s0, B, rel, kE, dekt, plate, pos, lagflate, forkastning, hvilket, T, topper, kile, xt, xa, ya, yt, kant, Kp, Np, sjo };
  };
  const slutt = form({ lukk: 1, kol: 1, rot: 1, los: 1 }), FOK = [[2, 24], [3, 10], [1, 22], [4, 25], [0, .3]].map(([j, i]) => j ? slutt.forkastning(j)[i] : K({ kol: 1, rot: 1 }, i)); // skjelvene ligger på forkastningene og på grensen mot Asia
  const fossilet = S => form(S).pos(FOSSIL, -7 / 71, 4), lupeVed = S => { const [x, y] = fossilet(S); return [x + 74, y - 34]; };
  /** Berget: alt som bare avhenger av formen */
  const berget = (b, S, g) => {
    const { k, p, u, sh, rel, kE, plate, pos, T, sjo, Kp, Np } = g, J = Np[0], Q = Np[12];
    // ---- landet bak snittet: et sund mellom to kyster som løper innover mot horisonten ----
    { const w = sjo ? sjo[1] - sjo[0] : 0, hx = sjo ? sjo[1] : -62, m = klem(w / 110), sand = bland('#cbbb8c', '#9ca775', myk(.04, .5, k)), kyst = (x, d, v) => RF.map((f, j) => { const q = bak(x, 0, f); return [q[0] - d * (f + .2 * (1 - f)) + blend(BUKT[0][j], BUKT[1][j], v), q[1]]; }), hoyre = kyst(hx, 0, 0), venstre = kyst(hx, w, m), fylt = (P, x) => flate(P, [[-4000, H], [-4000, 30], [x, 30]]), fs = fylt(hoyre, hx);
      b.p('sand-b', fylt(kyst(84, 0, 0), 84), { fill: sand }); b.p('sjob', fs, { fill: 'url(#pl-sjo)', o: w > 0 ? 1 : 0 }); if (w) b.klipp('kol-sjo', fs);
      b.g('glitter', { o: w > 0 ? 1 : 0, 'clip-path': 'url(#kol-sjo)' }, () => b.fast('glitter1', () => b.p('glitter2', rekke(0, 129, 129, i => { const v = fro(i + 20) ** 1.5; return `M${(-700 + 790 * fro(i * 1.7)).toFixed(0)} ${(H * (1 - v)).toFixed(1)}h${(4 + 34 * v * fro(i + 5)).toFixed(1)}`; }).join(''), { fill: 'none', stroke: '#eefafa', 'stroke-width': .9, opacity: .32 })));
      b.p('sand-i', fylt(venstre, hx - w), { fill: sand }); b.p('indiab', fylt(kyst(hx, hx - Math.min(hx - w - 5, -212 + sh), m), -212 + sh), { fill: '#97a66c' });
      b.p('brott', linje(venstre) + linje(hoyre), { fill: 'none', stroke: '#eef3e6', 'stroke-width': 1.2, o: .6 * myk(0, 40, w) }); }
    b.fast('dis', () => b.p('dis1', `M-4000 ${H}H4200V${H + 30}H-4000Z`, { fill: 'url(#pl-dis)', opacity: .8 }));
    // ---- fjellkjeden bakover i landskapet. Hvert fjell hører til et av flakene, og vokser og flytter seg i samme takt som flaket i snittet ----
    b.g('kjede', { o: k > 0 ? 1 : 0, f: 'fjellkjede' }, () => FF.forEach((f, j) => { const y0 = bak(0, -6, f)[1]; for (let i = 3; i >= 0; i--) { const q = g.topper[i], s = slutt.topper[i], v = klem((TOPP - q[1]) / (TOPP - s[1])); b.g(`fk${j}-${i}`, { o: myk(0, .05, v), transform: `translate(${((q[0] - s[0]) * f).toFixed(1)} ${y0.toFixed(1)}) scale(1 ${Math.max(.01, v).toFixed(3)}) translate(0 ${(-y0).toFixed(1)})` }, () => {
      const sno = [0, 0, .36, .5][i], n = i ? 2 : 1; for (let m = 0; m < n; m++) { const z = j * 7 + i * 3 + m * 11, h = (TOPP - s[1]) * (.84 + .34 * fro(z + 2)) * (m ? .8 : 1), x = s[0] + m * 34 + 22 * (fro(z) - .5), id = `fj${j}-${i}-${m}-`; let del; const lag = () => del ??= fjell({ x: bak(x, 0, f)[0], y: y0 + 2, b: [48, 60, 72, 80][i] * (.9 + .3 * fro(z + 5)) * f, h: h * f, f: z + 40, sno, lys: ['#9aa070', '#aa9a76', '#b59a7a', '#b79a77'][i], skygge: ['#6f7b52', '#7c735a', '#7c685a', '#7d6555'][i], dis: klem((1 - f) * .92) ** 1.25 * .8, skjev: -.1 });
        b.fast(id + 'b', () => legg(b, id, sno ? lag().slice(0, -2) : lag())); if (sno) b.g(id + 's', { o: myk(.45, .85, v) }, () => b.fast(id + 's1', () => legg(b, id + 's', lag().slice(-2)))); } }); } }));
    b.fast('natt', () => b.p('natt1', 'M-4000 -2600H4200V60H-4000Z', { class: 'pl-natt' }));
    b.fast('mantel', () => { b.p('mantel1', 'M-4000 20H4200V2600H-4000Z', { fill: 'url(#pl-mantel)' }); b.p('mantel2', 'M-1800 20H2400V1400H-1800Z', { fill: 'url(#pl-drag)', opacity: .8 }); });
    // ---- vannet i snittet, og sanda bak: plata og Asia ligger foran, så kantene passer alltid ----
    b.p('vann', 'M-2400 0H90V84H-2400Z', { fill: 'url(#pl-vann)', o: sjo ? 1 : 0, f: 'hav' });
    { const ned = [[J[0] + 8, 130], [g.xt - 8, 130], [g.xt - 8, g.yt + 3]], W = flate(rekke(g.xt, g.xa, 24, x => [x, g.kile(x)]), Kp.map(([x, y]) => [x + 8, y]), ned), D = blend(17, 4.6, kE), halve = Kp.filter((q, i) => i <= 20 && !(i % 2)), skive = v => [[Kp[0][0] + 14 - v, Kp[0][1] - 26], ...halve.map(([x, y], i) => [x - v * (1 - .8 * kE * i / 10), y]), [Kp[20][0] - v * (1 - .8 * kE), 130]];
      b.klipp('kol-kile', W); b.g('kile', { 'clip-path': 'url(#kol-kile)', f: 'sandkile' }, () => { for (let i = 0; i < 11; i++) b.p('skive' + i, flate(skive(i * D), [[-260, 130], [-260, -90]]), { fill: SAND[i % 5], stroke: '#7f6a41', 'stroke-width': .9, 'stroke-linejoin': 'round' }); }); }
    // ---- plata til India: stivt berg. Fargen går mykt fra kontinent til havbunn og følger med plata. Stubben som blir igjen etter bruddet, går over i det stive berget ----
    const ov = p < .38 ? 4 : 0, v0 = Math.min(-200, g.B.x0 - sh), XI = [VENST, ...rekke(v0, -20, Math.ceil((-20 - v0) / 15), x => x), ...bue(16, v => blend(-14, XN, Math.sin(v))), ...(ov ? [XN + ov] : [])], XS = p < 1 ? [...(ov ? [XN - ov] : []), ...bue(15, v => XN + (1 - Math.cos(v)) * 120), 260, 320, 380, 430, ...bue(10, v => XT - NESE + NESE * Math.sin(v))] : [];
    const akse = X => { const [x, y, f] = g.B.at(g.s0 + X), c = myk(-140, 180, X); return [x - 45 * Math.sin(f) * c, y + 45]; };
    const grad = (id, c0, c1, P, R, o0 = 1) => { const n = b.e('linearGradient', id, { id: b.nr + id, gradientUnits: 'userSpaceOnUse', x1: P[0].toFixed(1), y1: P[1].toFixed(1), x2: R[0].toFixed(1), y2: R[1].toFixed(1) }); if (!n.e.firstChild) n.e.innerHTML = `<stop offset="0" stop-color="${c0}" stop-opacity="${o0}"/><stop offset="1" stop-color="${c1}"/>`; return `url(#${b.nr + id})`; };
    const halv = (id, Xs, side) => b.g(id, { f: 'plate' }, () => {
      const P0 = akse(-70), P1 = akse(40), R = [0, 1, 2, 3, 4, 5].map(i => Xs.map(X => plate(X, i ? blend(nM(X), nB(X), i / 5) : X > -40 ? .6 : nM(X) - 2, side))); // det stive berget går helt opp under den grønne havbunnsskorpa, så det aldri blir glipe når den blir borte
      HAVF.forEach((c, i) => { const u = ov && !side ? XN + ov + .8 * i : 0, ytre = u ? [[...R[i].slice(0, -1), plate(u, blend(nM(u), nB(u), i / 5))], [...R[5].slice(0, -1), plate(u, nB(u))]] : [R[i], R[5]]; b.p(id + 'stiv' + i, flate(ytre[0], motsatt(ytre[1])), { fill: side ? c : grad('gs' + i, LANDF[i], c, P0, P1) }); }); // hvert lag går helt ned, og det neste ligger over og litt lenger ut: da blir det aldri en sprekk mellom dem, og ingen skjøt der de to delene av plata møtes
      let d = ''; for (const [X, r, v] of STRIPER) { if (side ? X < XN + 6 || X > XT - 40 : X > XN - 26 || X + sh < -920) continue; d += linje([plate(X, blend(nM(X), nB(X), r), side), plate(X + v, blend(nM(X), nB(X), r) + 1.5, side)]); } b.p(id + 'striper', d, { fill: 'none', stroke: '#e2efe9', 'stroke-width': 1.3, 'stroke-linecap': 'round', opacity: .2, f: 'flytter-seg' });
    });
    /** Den grønne havbunnsskorpa, med fuger og en lys kant øverst */
    const havskorpe = (id, Xs, side, fill, ned = () => 0) => { const P = Xs.map(X => plate(X, ned(X), side)); b.p(id, flate(P, motsatt(Xs.map(X => plate(X, Math.min(nB(X), ned(X) + nM(X)), side)))), { fill }); let d = ''; for (let X = 14; X < XT - 20; X += 36) if (side ? X > XN + 5 : X < XN - 5) d += linje([plate(X, ned(X) + 1, side), plate(X - 3, ned(X) + 10, side)]); b.p(id + 'f', d, { fill: 'none', stroke: '#4f7e7b', 'stroke-width': 1.3, opacity: .5 }); b.p(id + 'k', linje(P.filter((q, i) => Xs[i] > 0 && (side ? Xs[i] >= XN : Xs[i] <= XN))), { fill: 'none', stroke: '#e5f4e6', 'stroke-width': 1.1, opacity: .55 }); };
    b.g('skygge', { opacity: .2, fill: 'none', stroke: '#1d1a26', 'stroke-width': 14, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' }, () => { const r = myk(0, .3, rel), P = XI.filter(X => X <= XN + 2 - 50 * r).map(X => plate(X, nB(X) + 3)), e = P[P.length - 1]; b.p('skygge1', linje(P), { stroke: grad('gsk', '#1d1a26', '#1d1a26', e, [e[0] - 1 - 190 * r, e[1]], 0) }); b.p('skygge2', () => linje(XS.map(X => plate(X, nB(X) + 3, 1))), { stroke: grad('gsk2', '#1d1a26', '#1d1a26', plate(XN - ov + 14 * r, nB(XN), 1), plate(XN + 1 + 95 * r, nB(XN), 1), 0), o: p < 1 ? 1 : 0 }); }); // ved bruddet blir skyggen borte litt etter litt på begge sidene
    b.g('sank0', { o: p < 1 ? 1 : 0 }, () => { halv('sank', XS, 1); havskorpe('hs1', XS, 1, '#9ac7ba'); });
    halv('ind', XI, 0);
    const xg = k ? pos(-212, 0, 3)[0] : -212 + sh; // så langt går gresset
    // ---- skorpa: hele flaten, og lagene oppå. Alt klippes til landoverflata og kanten mot Asia ----
    const moho = XI.map(X => plate(X, nM(X))), kropp = flate(T, g.kant, motsatt(moho.filter((q, i) => k ? q[0] < J[0] + 6 : XI[i] < 6))); b.klipp('kol-india', kropp); b.p('kropp', kropp, { fill: '#a57e68', f: 'skorpa-india' });
    const lin = [qt, ...LAG].map(g.lagflate), sole = lin[6], se = sole[sole.length - 1], DY = [-1100, -860, ...rekke(-640, J[0] + 6, 56, x => x)].map(x => { const a = x < se[0] ? ved(sole, x) : se[1] + (x - se[0]) * .12; return [x, a, ved(moho, x) - a]; });
    b.g('lagene', { 'clip-path': 'url(#kol-india)' }, () => {
      [[.22, '#c49c7c', 5, .34], [.42, '#7a5546', 1, .4], [.6, '#8b6655', 6, .3], [.8, '#7a5546', 1, .35]].forEach(([v, c, w, o], j) => b.p('dyp' + j, linje(DY.map(([x, a, h]) => [x, a + h * v + (1 + .04 * h) * Math.sin((x - sh) / 23 + v * 5) * Math.sin(v * Math.PI)])), { fill: 'none', stroke: c, 'stroke-width': w, opacity: o }));
      const L = lin.map(q => linje(q)), ned = linje(motsatt(sole), 'L') + 'Z'; FARGE.forEach((c, j) => b.p('lag' + j, L[j] + ned, { fill: c, ...(!j && { f: 'kalkstein' }) })); b.p('lagstrek', L.slice(1).join(''), { fill: 'none', stroke: '#5f4234', 'stroke-width': .7, opacity: .5 }); // hvert lag går ned til bunnen av flakene, og det neste ligger over
      const d = ['', '']; KORN.forEach(([X, q, v], i) => { if (X + sh < -920) return; const f = g.hvilket(X, q), a = pos(X, q, f); const c = pos(X + v, q + .004, f); if (Math.abs(c[1] - a[1]) < 9) d[i % 2] += linje([a, c]); }); d.forEach((v, i) => b.p('korn' + i, v, { fill: 'none', stroke: i ? '#fff1d8' : '#4a352b', 'stroke-width': 1.5, 'stroke-linecap': 'round', opacity: i ? .3 : .25 }));
      for (let j = 1; j <= 4; j++) b.p('fork' + j, () => linje(g.forkastning(j)), { fill: 'none', stroke: '#3c241d', 'stroke-width': 2, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', o: u[j] > 0 ? .9 : 0, f: 'skyveflak', 'data-x': pos(F[j], qt(F[j]), j)[0].toFixed(1) }); // data-x: der flaket når overflata
      b.p('omriss', linje(T.filter(q => q[0] > xg - 14)), { fill: 'none', stroke: '#4c372d', 'stroke-width': 2, opacity: .5 });
    });
    { const b1 = blend(54, 34, myk(0, .3, k)), Xg = (k ? Math.min(0, J[0] - sh + 40 * kE) : 0) - 4 - b1; havskorpe('hs0', [Xg, ...XI.filter(X => X > Xg)], 0, grad('gk', '#9ac7ba', '#9ac7ba', akse(Xg), akse(Xg + b1), 0), k ? X => g.dekt(X) * nB(X) : undefined); } // begynner mykt ved foten av kontinentkanten
    b.p('mohoi', linje(moho.filter(q => q[0] < J[0])), { fill: 'none', stroke: grad('gm', '#5a4238', '#5a4238', akse(14), akse(-60), 0), 'stroke-width': 1.5, opacity: .45 });
    // ---- Asia ligger over, og rører seg bare når det presses sammen ----
    if (b.asia !== k + '/' + rel + '/' + S.rot) { b.asia = k + '/' + rel + '/' + S.rot;
      const xs = [...rekke(Kp[0][0], 620, 56, x => x), 760, 1000, 2400], labA = x => lab(x, kE, S.rot) + (Q[1] - lab(Q[0], kE, S.rot)) * Math.exp(-(x - Q[0]) / 70), mx = [...rekke(J[0], J[0] + 260, 16, x => x), 620, 900, 1400, 2400], MA = x => mohoA(x, S) + (J[1] - mohoA(J[0], S)) * Math.exp(-(x - J[0]) / 50), O = xs.map(x => [x, overA(x, S)]), M = mx.map(x => [x, MA(x)]);
      b.p('stivA', flate(M.map(([x, y]) => [x, y - 1]), [2400, 1400, 900, ...rekke(700, Q[0], 20, x => x)].filter(x => x >= Q[0]).map(x => [x, labA(x)]), motsatt(Np)), { fill: 'url(#pl-stiv)', f: 'plata-asia' });
      b.p('bunna', linje([...Np, ...[...rekke(Q[0] + 12, 700, 20, x => x), 900, 1400, 2400].map(x => [x, labA(x)])]), { fill: 'none', stroke: '#1d1a26', 'stroke-width': 3, 'stroke-linejoin': 'round', opacity: .22 });
      const As = flate(O, motsatt(M), motsatt(Kp)); b.klipp('kol-asia', As); b.p('asias', As, { fill: 'url(#pl-skorpe)', f: 'skorpa-asia' });
      b.g('asial', { 'clip-path': 'url(#kol-asia)' }, () => { const R = [...rekke(-10, 620, 58, x => x), 900, 2400].map(x => { const t = overA(Math.max(x, Kp[0][0]), S); return [x, t, (x < J[0] ? blend(J[1], 66, klem((J[0] - x) / 120) * (1 - kE)) : MA(x)) - t, k * 9 * Math.exp(-(((x - 150) / 150) ** 2))]; });
        for (let i = 0; i < 8; i++) { const lag = q => linje(R.map(([x, t, h, v]) => [x, t + h * q + v * Math.sin((x + i * 9) / 15.5) * (1 - q * .55) + 1.6 * ru(x * .02, i)])), q0 = i / 8 + .03; const d = lag(q0); b.p('alb' + i, d, { transform: 'translate(0 4.6)', fill: 'none', stroke: i % 2 ? '#8a6049' : '#f4dcae', 'stroke-width': i % 2 ? 3.4 : 5, opacity: i % 2 ? .28 : .3 }); b.p('al' + i, d, { fill: 'none', stroke: '#6f4b3b', 'stroke-width': .8, opacity: .42 }); }
        b.fast('steina', () => { b.p('steina1', 'M-10 -140H2400V150H-10Z', { fill: 'url(#pl-stein)', opacity: .5 }); b.p('steina2', 'M-10 -140H2400V150H-10Z', { fill: 'url(#pl-korn)', opacity: .5 }); }); });
      b.p('mohoa', linje(M), { fill: 'none', stroke: '#5a4238', 'stroke-width': 1.5, opacity: .55 });
      b.fast('gh', () => { b.e('linearGradient', 'gg', { id: b.nr + 'gg', gradientUnits: 'userSpaceOnUse', x1: 0, x2: 0, y1: -46, y2: -12 }).e.innerHTML = '<stop offset="0" stop-color="#b8a882"/><stop offset="1" stop-color="#7f8f4e"/>'; });
      b.p('gress2', linje([[O[0][0] + 5, blend(O[0][1], O[1][1], .5)], ...O.slice(1)]), { fill: 'none', stroke: `url(#${b.nr}gg)`, 'stroke-width': 3.2, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' });
    }
    // ---- grensen mellom platene. Den tegnes bare der de ligger inntil hverandre ----
    { const Y = XI.filter(X => X > -2).map(X => plate(X, 0)), n = Np.findIndex(([x, y], i) => i && ved(Y, x) - y > 5); b.p('sutur', linje([...Kp, ...(n < 0 ? Np : Np.slice(0, n))]), { fill: 'none', stroke: '#3c241d', 'stroke-width': 1.8, opacity: .6 }); }
    // ---- gress, snø og omriss ----
    b.p('gress', linje(T.filter(q => q[0] < xg)), { fill: 'none', stroke: `url(#${b.nr}gg)`, 'stroke-width': 3.2, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' });
    b.p('sno', () => { const P = T.filter(q => q[0] > -190).map(([x, y]) => [x, y, klem((-70 - y) * .1, 0, 2.2)]); return flate(P.map(([x, y, d]) => [x, y - .6 * klem(d)]), motsatt(P).map(([x, y, d]) => [x, y + d])); }, { fill: '#fafcfc', o: myk(.3, .7, k) });
  };
  return {
    form, mal: MAL, fossil: S => { const [x, y] = lupeVed(S); return [x + LUPE, y]; }, kalk: S => form(S).pos(-156, -6 / 71, 3), synker: S => { const g = form(S); return g.p < .03 ? g.plate(245, 46, 1) : null; },
    bygg(b, S) {
      const g = form(S), { T, sh } = g, ferdig = myk(.9, 1, g.k); // skjelvene og det varme berget hører til de ferdige fjellene, og skal bort før fjellene krymper når noen går tilbake
      b.fast('bak', () => { b.p('himmel', 'M-4000 -2600H4200V40H-4000Z', { fill: 'url(#pl-himmel)' }); b.p('sol', 'M220 -560H1180V200H220Z', { fill: 'url(#pl-sol)' }); skyer(b, -96, 13, 3); b.p('asia1', `M-4000 ${H}H4200V30H-4000Z`, { fill: '#a8a67c' }); });
      if (b.berg !== g.sig) { b.berg = g.sig; berget(b, g.S, g); }
      // ---- et fossil av et sjødyr i kalksteinen på toppen, sett gjennom lupe ----
      b.g('fossil', { o: syn(S.fos), f: 'lupe' }, () => {
        const [x, y] = fossilet(S), [cx, cy] = lupeVed(S), a = Math.atan2(cy - y, cx - x), e = [cx - LUPE * Math.cos(a), cy - LUPE * Math.sin(a)];
        b.p('fo-s1', linje([[x, y], e]), { stroke: '#06131f', 'stroke-width': 4, opacity: .6 }); b.p('fo-s2', linje([[x, y], e]), { stroke: '#fff', 'stroke-width': 1.8 }); b.e('circle', 'fo-pr', { transform: `translate(${x.toFixed(1)} ${y.toFixed(1)})`, r: 3, fill: '#fff', stroke: '#06131f', 'stroke-width': 1.3, f: 'fossil' });
        b.g('fo-lupe', { transform: `translate(${cx.toFixed(1)} ${cy.toFixed(1)})` }, () => b.fast('fo-inni', () => {
          b.e('circle', 'fo-ring', { r: LUPE, fill: '#f3d684', stroke: '#fff', 'stroke-width': 3.2 }); b.p('fo-korn', [...Array(34)].map((_, i) => { const v = i * 2.4, r = (LUPE - 5) * Math.sqrt((i + .5) / 34); return `M${(r * Math.cos(v)).toFixed(1)} ${(r * Math.sin(v)).toFixed(1)}h${(1 + 2 * fro(i)).toFixed(1)}`; }).join(''), { stroke: '#b08a3c', 'stroke-width': 1.5, 'stroke-linecap': 'round', opacity: .6 });
          b.g('fo-dyr', { transform: 'rotate(24) scale(2.9)' }, () => { b.p('fo0', 'M0-7.400C4-7.400 5.600-4.600 5.500-1.700 5.400 3 3.100 7.300 0 8.100-3.100 7.300-5.400 3-5.500-1.700-5.600-4.600-4-7.400 0-7.400Z', { fill: '#9c7a4a', stroke: '#4c2f1c', 'stroke-width': .8, 'stroke-linejoin': 'round' }); b.p('fo1', 'M-5.400-1.900Q0 .5 5.400-1.900M-5.300-.3Q0 2 5.300-.3M-5.050 1.300Q0 3.500 5.050 1.300M-4.600 2.900Q0 4.900 4.600 2.900M-3.800 4.500Q0 6.200 3.800 4.500M-1.700-7Q-1.500 0-1 7.400M1.700-7Q1.500 0 1 7.400', { fill: 'none', stroke: '#4c2f1c', 'stroke-width': .6, 'stroke-linecap': 'round' }); b.p('fo2', 'M-3.700-4.300q1-.9 1.500.5M3.700-4.300q-1-.9-1.500.5', { fill: 'none', stroke: '#2f1b0e', 'stroke-width': .9, 'stroke-linecap': 'round' }); });
        })); });
      // ---- varmt berg nede i skorpa. Ingen vei opp til overflata ----
      b.g('granitt', { o: S.smelt * ferdig, f: 'smelte-i-skorpa' }, () => b.fast('granitt1', () => { b.p('gr0', 'M18 8h150v100h-150z', { fill: 'url(#pl-smelte)', opacity: .8 }); for (const [x, y, rx, ry] of [[88, 67, 15, 5.5], [116, 55, 11, 4.5], [72, 48, 9, 5]]) b.e('ellipse', `gr${x}`, { cx: x, cy: y, rx, ry, fill: '#f6b27a', stroke: '#b5573a', 'stroke-width': 1.3 }); }));
      b.g('mal', { o: syn(S.mal), f: 'tykkelse' }, () => { const m = (id, x, y0, y1) => b.p(id, `M${x - 9} ${y0.toFixed(1)}h18M${x - 9} ${y1.toFixed(1)}h18M${x} ${y0.toFixed(1)}V${y1.toFixed(1)}`, { fill: 'none', stroke: '#fff', 'stroke-width': 2.4, 'stroke-linecap': 'round' }); m('mal1', MAL[0], ved(T, MAL[0]) + 2, g.plate(MAL[0] - sh, nM(MAL[0] - sh))[1]); m('mal2', MAL[1], overA(MAL[1], g.S) + 2, mohoA(MAL[1], g.S)); });
      b.g('piler', { o: syn(S.pil), f: 'piler' }, () => { pil(b, 'kp1', -120 + sh, 98, 0, 96); pil(b, 'kp2', 262, 90, 180, 66); });
      b.g('skjelv', { o: S.skj > .001 ? ferdig : 0 }, () => FOK.forEach(([x, y], i) => { const u = S.skj * (FOK.length + 1.3) - i, n = klem(u), h = u > 0 && u < 2.2 ? Math.sin(klem(u / 2.2) * Math.PI) : 0; b.g('kf' + i, { o: n, transform: `translate(${x.toFixed(1)} ${y.toFixed(1)})`, f: 'fokus' }, () => { b.e('circle', 'kfr' + i, { r: (7 + 30 * klem(u / 2.2)).toFixed(1), fill: 'none', stroke: '#ffd257', 'stroke-width': 1.8, o: h * .8 }); b.e('circle', 'kfg' + i, { r: 11, fill: '#ffd257', opacity: .3 }); b.p('kfk' + i, 'M0-7.4 1.9-2.3 7.2-1.9 3 1.5 4.5 6.7 0 3.8-4.5 6.7-3 1.5-7.2-1.9-1.9-2.3Z', { fill: '#ffd257', stroke: '#2a1b12', 'stroke-width': 1.1, 'stroke-linejoin': 'round' }); }); }));
    },
    liv(k, S, t, T) { const j = form(S).sjo; if (j) bolger(k, Math.max(j[0], T.ser[0] - 9), j[1], t, { bredde: Math.max(1.1, 1.3 / T.s) }); },
    lever: S => !!form(S).sjo, fokus: i => FOK[i],
  };
}
