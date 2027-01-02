// Veiene jordskjelvbølgene tar gjennom jorda, regnet ut i nettleseren. Farten nedover er fra jordmodellen AK135.
// Alle steder er i jordradier fra sentrum, med skjelvet øverst: x mot høyre, y oppover. Avstander er grader langs overflata, tider er sekunder.
export const JORD = 6371, KJERNE = 3480, INDRE = 1220, GRAD = Math.PI / 180;
export const PF = '#79cfff', SF = '#ffcb47'; // fargene på P- og S-bølger i alle figurene

// Fart i km/s ved hver radius. Mantelen er glattet litt, så bølgefronten blir jevn (se scripts/indreoppgaver/jordas-indre.py).
const M = {
  r: [6371, 6311, 6251, 6191, 6121, 6051, 5971, 5891, 5811, 5731, 5651, 5571, 5471, 5371, 5171, 4971, 4771, 4571, 4371, 4171, 3971, 3771, 3621, 3480],
  p: [8.03, 8.093, 8.184, 8.314, 8.522, 8.788, 9.147, 9.535, 9.937, 10.345, 10.722, 11.018, 11.27, 11.452, 11.764, 12.049, 12.314, 12.561, 12.797, 13.027, 13.254, 13.477, 13.604, 13.662],
  s: [4.477, 4.496, 4.525, 4.571, 4.657, 4.784, 4.977, 5.203, 5.451, 5.713, 5.958, 6.145, 6.289, 6.376, 6.508, 6.625, 6.73, 6.828, 6.92, 7.008, 7.096, 7.184, 7.241, 7.282],
};
const YTRE = [[5000, 5.6], [3480, 8], [3271, 8.329], [3071, 8.663], [2871, 8.956], [2621, 9.269], [2371, 9.534], [2121, 9.753], [1871, 9.941], [1621, 10.108], [1371, 10.255], [1220, 10.289], [5, 10.5]];
const INNE = [[1220, 11.043], [871, 11.143], [471, 11.227], [5, 11.262]];
const STIGER = { p: 1.47089 / JORD, s: 1.58206 / JORD }; // så mye øker farten per kilometer hvis mantelen hadde fortsatt under kjernegrensa
const SKORPE = { p: 3.1, s: 4.2 }; // sekunder bølgen taper i den trege skorpa i begge ender

const mellom = (tab, r) => { const i = Math.max(1, tab.findIndex(q => q[0] <= r)), [a, b] = [tab[i - 1], tab[i]], u = (a[0] - r) / (a[0] - b[0]); return [r, a[1] + (b[1] - a[1]) * u]; };
const utsnitt = (tab, ute, inne) => [mellom(tab, ute), ...tab.filter(q => q[0] < ute - 1 && q[0] > inne + 1), mellom(tab, inne)];
// Mellom to punkter i tabellen er farten v = A·r^(1−q). Da finnes vei og tid med en formel, og e = r/v avgjør hvor strålen snur.
const biter = tab => tab.slice(1).map(([r2, v2], i) => { const [r1, v1] = tab[i], q = 1 - Math.log(v1 / v2) / Math.log(r1 / r2); return { q, A: v1 / r1 ** (1 - q), e1: r1 / v1, e2: r2 / v2 }; });

/* Lagene fra overflata og innover. kjerne: radien på den ytre kjernen. indre: radien på den indre, 0 for ingen.
   S-bølger stopper i kjernen. fast: så mye tregere S hadde gått enn P hvis kjernen var fast. */
function lagene({ bolge, kjerne, indre, fast }) {
  const mantel = M.r.map((r, i) => [r, M[bolge][i]]), bunn = mantel.at(-1)[1]; for (const r of [3000, 2500, 2000, 1500, 1000, 500, 100, 5]) mantel.push([r, bunn + (KJERNE - r) * STIGER[bolge]]);
  const ut = biter(utsnitt(mantel, JORD, kjerne)), grense = ut.at(-1).e2; if (bolge === 's' && !fast) return { lag: ut, grense, stopp: true };
  const k = tab => bolge === 's' ? tab.map(([r, v]) => [r, v / fast]) : tab;
  const ytre = biter(k(utsnitt(YTRE, kjerne, indre || 5))), inne = indre ? biter(k(utsnitt(INNE, indre, 5))) : [];
  return { lag: [...ut, ...ytre, ...inne], grense, mot: indre ? ytre.at(-1).e2 : 0, inn: indre ? inne[0].e1 : 0 };
}

function straale({ lag, stopp }, p) {
  const ned = []; let t = 0, d = 0, snur = false;
  for (const l of lag) {
    if (p >= l.e1) { snur = true; break; } // spretter tilbake i grensa
    const s1 = Math.sqrt(l.e1 ** 2 - p * p), a1 = Math.acos(p / l.e1), videre = p < l.e2, s2 = videre ? Math.sqrt(l.e2 ** 2 - p * p) : 0, a2 = videre ? Math.acos(p / l.e2) : 0;
    ned.push({ l, t, d, s1, a1 }); t += (s1 - s2) / l.q; d += (a1 - a2) / l.q; if (!videre) { snur = true; break; }
  }
  const opp = snur || !stopp; return { p, ned, halv: t, T: opp ? 2 * t : t, D: opp ? 2 * d : d, stopp: !opp };
}
// Avstand fra skjelvet (radianer) og radius (km) etter t sekunder langs strålen.
function sted(b, t) {
  const opp = t > b.halv, u = opp ? b.T - t : t; let k = 0; while (k + 1 < b.ned.length && b.ned[k + 1].t <= u) k++;
  const { l, t: t0, d, s1, a1 } = b.ned[k], s = Math.max(0, s1 - l.q * (u - t0)), e = Math.hypot(s, b.p), v = d + (a1 - Math.acos(Math.min(1, b.p / e))) / l.q; return [opp ? b.D - v : v, (e * l.A) ** (1 / l.q)];
}

/* En vifte av stråler fra skjelvet, sortert fra rett ned til langs overflata. Bare høyre side: venstre er speilbildet.
   Hver stråle har stedene for hvert dt-te sekund (X, Y), stedet den ender (slutt), tida T og avstanden D i grader. stopp: den endte i kjernen. gjennom: den har vært i kjernen. */
export function vifte({ bolge = 'p', kjerne = KJERNE, indre = 0, fast = 0, dt = 8, n = 70 } = {}) {
  const jord = lagene({ bolge, kjerne, indre, fast }), v0 = JORD / jord.lag[0].e1, vinkel = p => Math.asin(p * v0 / JORD), ik = vinkel(jord.grense), ii = indre ? vinkel(jord.mot) : 0, vinkler = [], fyll = (a, b, n, f) => { for (let i = 0; i < n; i++) vinkler.push(a + (b - a) * f((i + .5) / n)); };
  const mot = u => 1 - (1 - u) ** 2, fra = u => u ** 1.6, begge = u => u * u * (3 - 2 * u); // tettere stråler der veien endrer seg fort
  if (indre) { const a = vinkel(jord.inn); fyll(.002, a, n * .35 | 0, mot); fyll(a, ii, 6, u => u); fyll(ii, ik, n * .6 | 0, begge); } else fyll(.002, ik, jord.stopp ? n * .4 | 0 : n * .8 | 0, mot);
  fyll(ik, Math.PI / 2, n, fra);
  const straaler = vinkler.map(i => {
    const b = straale(jord, Math.sin(i) * JORD / v0), m = Math.ceil(b.T / dt) + 1, X = new Float32Array(m), Y = new Float32Array(m);
    for (let j = 0; j < m; j++) { const [d, r] = sted(b, Math.min(b.T, j * dt)); X[j] = r / JORD * Math.sin(d); Y[j] = r / JORD * Math.cos(d); }
    return { X, Y, T: b.T, siste: b.T - (m - 2) * dt, D: b.D / GRAD, slutt: [X[m - 1], Y[m - 1]], stopp: b.stopp, gjennom: i < ik, inne: i < ii };
  });
  return { bolge, kjerne, dt, straaler, sist: straaler.find(s => !s.gjennom).D };
}
// De strålene i vifta som kommer opp nærmest disse avstandene (grader).
export const velg = (v, grader, slag = () => true) => ({ ...v, straaler: grader.map(g => v.straaler.filter(slag).reduce((a, b) => Math.abs(b.D - g) < Math.abs(a.D - g) ? b : a)) });
// Den samme vifta når en kule med radius r (i jordradier) stopper alt som treffer den.
export const stans = (v, r) => ({ ...v, straaler: v.straaler.map(s => {
  for (let j = 1, for_ = 1; j < s.X.length; j++) { const na = Math.hypot(s.X[j], s.Y[j]); if (na < r) { const u = (for_ - r) / (for_ - na); return { ...s, T: Math.min(s.T, (j - 1 + u) * v.dt), slutt: [s.X[j - 1] + (s.X[j] - s.X[j - 1]) * u, s.Y[j - 1] + (s.Y[j] - s.Y[j - 1]) * u], stopp: true, biter: j }; } for_ = na; }
  return s;
}) });
// Stedet på en stråle etter t sekunder. Gir null når bølgen er kommet fram.
export function paa(s, dt, t) { if (t < 0 || t > s.T) return null; const j = Math.min(s.X.length - 2, Math.floor(t / dt)), u = Math.min(1, (t - j * dt) / (j === s.X.length - 2 ? s.siste : dt)); return [s.X[j] + (s.X[j + 1] - s.X[j]) * u, s.Y[j] + (s.Y[j + 1] - s.Y[j]) * u]; }

/* Bølgefronten etter t sekunder: en eller flere linjer med punkter [x, y] på høyre side.
   Linja deles der bølgene er revet fra hverandre, og slutter nøyaktig i overflata eller i kjernen. */
export function front(v, t) {
  const linjer = []; let na = null; const S = v.straaler;
  const ende = (a, b) => { if (a.stopp !== b.stopp || Math.hypot(b.slutt[0] - a.slutt[0], b.slutt[1] - a.slutt[1]) > .3) return null; const u = (t - a.T) / (b.T - a.T || 1), x = a.slutt[0] + (b.slutt[0] - a.slutt[0]) * u, y = a.slutt[1] + (b.slutt[1] - a.slutt[1]) * u, k = Math.hypot(...a.slutt) / (Math.hypot(x, y) || 1); return [x * k, y * k]; };
  for (let i = 0; i < S.length; i++) {
    const q = paa(S[i], v.dt, t), forrige = S[i - 1];
    if (q) {
      if (!na) { linjer.push(na = []); const e = forrige && forrige.T < t && ende(forrige, S[i]); if (e) na.push(e); }
      else { const s = na.at(-1); if (Math.hypot(q[0] - s[0], q[1] - s[1]) > .16) linjer.push(na = []); }
      na.push(q);
    } else if (na) { const e = ende(S[i], forrige); if (e) na.push(e); na = null; }
  }
  return linjer.filter(l => l.length > 1);
}

// Når den første bølgen rett fra skjelvet kommer til en stasjon så mange grader unna. Null hvis ingen kommer.
export function ankomst(v, grader) {
  let best = null; const S = v.straaler, naer = S.at(-1); if (grader < naer.D) return naer.T * grader / naer.D + SKORPE[v.bolge]; // like ved skjelvet
  for (let i = 1; i < S.length; i++) {
    const a = S[i - 1], b = S[i]; if (a.stopp || b.stopp || a.gjennom !== b.gjennom || (a.D - grader) * (b.D - grader) > 0) continue;
    const t = a.T + (b.T - a.T) * ((grader - a.D) / (b.D - a.D || 1)) + SKORPE[v.bolge]; if (best === null || t < best) best = t;
  }
  return best;
}
// Den siste bølgen som går klar av en kjerne med denne radien, kommer opp her (grader fra skjelvet).
export function kant(kjerne, bolge = 's') { const j = lagene({ bolge, kjerne, indre: 0, fast: 0 }); return straale(j, j.grense * 1.0000001).D / GRAD; }
