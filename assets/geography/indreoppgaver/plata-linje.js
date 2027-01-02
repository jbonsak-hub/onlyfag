// Linja eleven legger langs skjelvene: kurven gjennom de tre punktene, og rettingen mot de ekte skjelvene. Punktene er [km fra dyphavsgropa, km ned].
import { klem } from './figur.js?v=1';
import { tall } from '../kartoppgaver/kart.js?v=k9';

export const STARTLINJE = [[95, 250], [330, 170], [600, 300]], FASITLINJE = [[10, 27], [152, 52], [541, 656]], NAER = 40, GRENSE = [[-90, 860], [4, 715]];

// Rette streker med en rund sving som går nøyaktig gjennom det midterste punktet.
export function kurve([p, m, q], L = 75) {
  const enhet = (a, b) => { const x = b[0] - a[0], y = b[1] - a[1], l = Math.hypot(x, y) || 1; return [x / l, y / l, l]; }, a = enhet(m, p), b = enhet(m, q), l = Math.min(L, .45 * a[2], .45 * b[2]);
  const c = [m[0] - l * (a[0] + b[0]) / 4, m[1] - l * (a[1] + b[1]) / 4], u = enhet(c, p), v = enhet(c, q), e = [c[0] + l * u[0], c[1] + l * u[1]], f = [c[0] + l * v[0], c[1] + l * v[1]], ut = [p];
  for (let i = 0; i <= 14; i++) { const t = i / 14, s = 1 - t; ut.push([s * s * e[0] + 2 * s * t * c[0] + t * t * f[0], s * s * e[1] + 2 * s * t * c[1] + t * t * f[1]]); } ut.push(q); return ut;
}
export function avstand(K, x, d) { let m = 1e9; for (let i = 1; i < K.length; i++) { const [a, b] = K[i - 1], ux = K[i][0] - a, uy = K[i][1] - b, t = klem(((x - a) * ux + (d - b) * uy) / (ux * ux + uy * uy || 1), 0, 1); m = Math.min(m, Math.hypot(x - a - t * ux, d - b - t * uy)); } return m; }

// Skjelvene i skiva deles i tre: øverst, midt på og nederst. Linja må følge alle tre. De få skjelvene i plata over teller ikke.
// Følger linja minst 91 av 100 skjelv i alt, er den også riktig. Det går bare når den begynner ved gropa og når helt ned.
export function dom(P, S) {
  const K = kurve(P), n = [0, 0, 0], t = [0, 0, 0]; let treff = 0;
  for (const [x, d] of S) { const ja = avstand(K, x, d) < NAER; treff += ja; if (d < 70 && x > 250 || d < 90 && x > 330) continue; const i = d < 70 ? 0 : d < 420 ? 1 : 2; n[i]++; t[i] += ja; }
  const [topp, midt, bunn] = t.map((a, i) => a / n[i]), dypest = Math.max(P[0][1], P[1][1], P[2][1]), start = P[0][1] < P[2][1] ? P[0] : P[2], ok = bunn >= .85 && (topp >= .8 && midt >= .75 || treff > .91 * S.length);
  const tips = bunn < .85 ? dypest < 560 ? 'Linja stopper for tidlig. Den må helt ned til de dypeste skjelvene.' : 'De dypeste skjelvene ligger utenfor linja.'
    : topp < .8 ? topp < .3 || start[0] > 55 ? 'Linja må begynne oppe ved dyphavsgropa.' : 'Øverst ligger skjelvene ganske flatt. Flytt det midterste punktet dit båndet bøyer nedover.' : 'Midt på treffer linja dårlig. Flytt det midterste punktet litt.';
  return { ok, treff, andel: [topp, midt, bunn], tekst: ok ? `Riktig. Linja følger ${tall(treff)} av ${tall(S.length)} skjelv.` : `Linja følger ${tall(treff)} av ${tall(S.length)} skjelv. ${tips}` };
}
