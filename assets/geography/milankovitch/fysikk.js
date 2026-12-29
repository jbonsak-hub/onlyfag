/* Sollys, bane og en enkel modell for isen.
   Vinkler: solas lengde er 0° ved vårjevndøgn og 90° ved midtsommer i nord.
   «plass» er hvor i banen midtsommer i nord faller, målt fra punktet nærmest sola: 0° = nærmest, 180° = lengst unna. */
export const RAD = Math.PI / 180;
const SOL = 1361;               // W/m² i jordas middelavstand
const AE = 149.5979;            // mill. km
export const klem = (v, a, b) => Math.min(b, Math.max(a, v));
export const rund = v => ((v % 360) + 360) % 360;
export const mykt = (a, b, v) => { const t = klem((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const tall = [0, 1, 2, 3].map(n => new Intl.NumberFormat('nb-NO', { minimumFractionDigits: n, maximumFractionDigits: n }));
export const fmt = (v, n = 0) => tall[n].format(v);

export const NAA = { e: .0167, helning: 23.44, plass: 167 };
export const GRENSER = { e: [0, .058], helning: [22.1, 24.5], plass: [0, 360] };

/** Avstand til sola (middelavstand = 1) når solas lengde er `lengde`. */
export const avstand = (b, lengde) => (1 - b.e * b.e) / (1 + b.e * Math.cos((lengde - 90 + b.plass) * RAD));
export const naer = b => AE * (1 - b.e), fjern = b => AE * (1 + b.e);

/** Døgnmiddel av sollyset øverst i atmosfæren, W/m². */
export function doegn(b, bredde, lengde) {
  const f = bredde * RAD, d = Math.asin(Math.sin(b.helning * RAD) * Math.sin(lengde * RAD));
  const H = Math.acos(klem(-Math.tan(f) * Math.tan(d), -1, 1)), r = avstand(b, lengde);
  return SOL / (Math.PI * r * r) * (H * Math.sin(f) * Math.sin(d) + Math.cos(f) * Math.cos(d) * Math.sin(H));
}
export const sommersol = b => doegn(b, 65, 90);
export const soltimer = b => 24 / Math.PI * Math.acos(klem(-Math.tan(65 * RAD) * Math.tan(b.helning * RAD), -1, 1));

/** Solas lengde etter brøkdelen `t` av et år, regnet fra vårjevndøgn (Keplers lov). */
export function lengdeVed(b, t) {
  const k = Math.sqrt((1 - b.e) / (1 + b.e)), ny = l => (l - 90 + b.plass) * RAD;
  const E0 = 2 * Math.atan(k * Math.tan(ny(0) / 2)), M = E0 - b.e * Math.sin(E0) + 2 * Math.PI * t;
  let E = M;
  for (let i = 0; i < 6; i++) E -= (E - b.e * Math.sin(E) - M) / (1 - b.e * Math.cos(E));
  return rund(2 * Math.atan2(Math.sin(E / 2), k * Math.cos(E / 2)) / RAD + 90 - b.plass);
}
/** Brøkdelen av året ved midtsommer i nord. */
export function midtsommer(b) {
  const k = Math.sqrt((1 - b.e) / (1 + b.e)), M = l => { const E = 2 * Math.atan(k * Math.tan((l - 90 + b.plass) * RAD / 2)); return E - b.e * Math.sin(E); };
  return (((M(90) - M(0)) / (2 * Math.PI)) % 1 + 1) % 1;
}

/** Under denne grensa rekker ikke all snøen i nord å smelte om sommeren. */
export const grense = co2 => 466 - 77 * Math.log(co2 / 280);

/** Hvor stor del av istidsisen som får plass i det klimaet sommersola gir. */
export const likevekt = (q, co2) => klem((grense(co2) - q) / 26, 0, 1);

/** Isen etter `aar` tusen år. Den vokser langsomt og smelter raskt. */
export function nyIs(is, q, co2, aar) {
  const maal = likevekt(q, co2), over = q - grense(co2);
  const treg = maal > is ? 15 : 3.5 + 6 / (1 + Math.max(0, over) / 12);
  return is + (maal - is) * (1 - Math.exp(-aar / treg));
}
export const havfall = is => Math.round(is * 130 / 5) * 5;
export const kjoeling = is => is * 6;
/** CO₂ i lufta gjennom istidene, anslått fra ismengden: 280 ppm i varme tider, ned mot 185 på det kaldeste. */
export const istidsCo2 = is => 280 - 95 * is;

/* Klimahistorien: Berger (1978) for banen, LR04 for isen. */
export async function hentHistorie() {
  const svar = await fetch('/assets/astronomy-prototypes/milankovitch-data.json');
  if (!svar.ok) throw Error('data');
  const { orbital, proxy } = await svar.json();
  const bane = t => {
    const p = klem(t + 800, 0, orbital.length - 1), i = Math.min(Math.floor(p), orbital.length - 2), f = p - i, a = orbital[i], b = orbital[i + 1];
    const w = a[2] + f * (rund(b[2] - a[2] + 180) - 180);
    return { e: a[1] + f * (b[1] - a[1]), helning: a[3] + f * (b[3] - a[3]), plass: rund(90 - w) };
  };
  const isotop = t => {
    if (t <= proxy[0][0]) return proxy[0][1];
    if (t >= 0) return proxy.at(-1)[1];
    let lo = 0, hi = proxy.length - 1;
    while (hi - lo > 1) { const m = (lo + hi) >> 1; if (proxy[m][0] <= t) lo = m; else hi = m; }
    const a = proxy[lo], b = proxy[hi];
    return a[1] + (b[1] - a[1]) * (t - a[0]) / (b[0] - a[0]);
  };
  const is = t => klem((isotop(t) - 3.32) / (5.02 - 3.32), 0, 1);
  const rader = [];
  for (let t = -800; t <= 0; t++) rader.push({ t, q: sommersol(bane(t)), is: is(t) });
  return { bane, is, rader, sol: t => sommersol(bane(t)) };
}

/* Felles fargeskala: blått der snøen overlever sommeren, gull der den smelter. */
const SKALA = [[-45, [38, 110, 205]], [-22, [92, 160, 232]], [-4, [178, 212, 242]], [3, [238, 232, 208]], [20, [250, 208, 118]], [52, [244, 160, 48]], [100, [218, 88, 28]]];
export function farge(q, co2) {
  const d = klem(q - grense(co2), -45, 100);
  let i = 1; while (d > SKALA[i][0]) i++;
  const [a, A] = SKALA[i - 1], [b, B] = SKALA[i], f = (d - a) / (b - a);
  return A.map((v, k) => v + (B[k] - v) * f);
}
export const css = c => `rgb(${c.map(Math.round).join(' ')})`;
