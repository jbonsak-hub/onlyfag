/* Avstander i kartet, til å bedømme klikk og streker. */
import { km, vek } from '../geokampen/klode.js?v=6';
import { last } from './kart.js?v=6';
export const rad = Math.PI / 180;
// Det nærmeste punktet på linjestykket a–b, som [øst, nord] i km fra p. Regnet på et plan rundt p.
const naerpunkt = (p, a, b) => { const k = Math.cos(p.lat * rad), A = (a.lon - p.lon + 540) % 360 - 180, B = A + (b.lon - a.lon + 540) % 360 - 180, [x, y] = [A * k * 111.2, (a.lat - p.lat) * 111.2], [u, w] = [B * k * 111.2, (b.lat - p.lat) * 111.2], dx = u - x, dy = w - y, l = dx * dx + dy * dy, t = l ? Math.max(0, Math.min(1, -(x * dx + y * dy) / l)) : 0; return [x + t * dx, y + t * dy]; };
/** Avstand i km fra p til linjestykket a–b. */
export const tilLinje = (p, a, b) => Math.hypot(...naerpunkt(p, a, b));
export const langs = (p, L) => { let m = Infinity; for (let i = 1; i < L.length; i++) m = Math.min(m, tilLinje(p, L[i - 1], L[i])); return L.length === 1 ? km(p, L[0]) : m; };
/** Retningen fra linja til p, som [øst, nord] med lengde 1. */
export const retning = (p, L) => { let b = [Infinity, 0, 0]; for (let i = 1; i < L.length; i++) { const [x, y] = naerpunkt(p, L[i - 1], L[i]), d = Math.hypot(x, y); if (d < b[0]) b = [d, -x / d, -y / d]; } return b.slice(1); };
export const ll = L => L.map(([lat, lon]) => ({ lat, lon }));
export const inni = (r, x, y) => { let p = false; for (let i = 0, j = r.length - 2; i < r.length; j = i, i += 2) if ((r[i + 1] > y) !== (r[j + 1] > y) && x < (r[j] - r[i]) * (y - r[i + 1]) / (r[j + 1] - r[i + 1]) + r[i]) p = !p; return p; };
/** Nærmeste sone i en liste: [avstand, sone]. */
export const naermest = (p, liste) => liste.reduce((b, s) => { const d = s.er?.(p) ? 0 : langs(p, s.ll ??= ll(s.l)); return d < b[0] ? [d, s] : b; }, [Infinity, null]);
/** Avstand til nærmeste plategrense av hvert slag. Grenser mer enn rundt 600 km unna regnes ikke med. */
export async function grenserVed(p) {
  const d = { spredning: Infinity, kollisjon: Infinity, glide: Infinity }, v = vek(p.lon, p.lat);
  for (const g of await last.plater()) for (const s of g.linjer) { const l = s.ll; if (v.reduce((a, x, i) => a + (x - s.c[i]) ** 2, 0) > (s.r + .1) ** 2) continue; for (let i = 2; i < l.length; i += 2) d[g.type] = Math.min(d[g.type], tilLinje(p, { lon: l[i - 2], lat: l[i - 1] }, { lon: l[i], lat: l[i + 1] })); }
  return d;
}
/** Kartflisa p ligger på, som 256 × 256 høyder i meter (negative i havet). Fra de samme høydedataene som kartet bruker. På nivå 4 er det rundt 10 km mellom punktene ved ekvator. */
export async function hoydeflis(p, z = 4) {
  const n = 2 ** z, X = (p.lon + 540) % 360 / 360 * n, Y = Math.max(0, Math.min(n - 1e-6, (1 - Math.asinh(Math.tan(p.lat * rad)) / Math.PI) / 2 * n)), x = Math.floor(X), y = Math.floor(Y);
  const r = await fetch(`https://elevation-tiles-prod.s3.amazonaws.com/terrarium/${z}/${x}/${y}.png`); if (!r.ok) throw Error('Høydene kunne ikke hentes');
  const c = document.createElement('canvas'); c.width = c.height = 256; const t = c.getContext('2d', { willReadFrequently: true }); t.drawImage(await createImageBitmap(await r.blob(), { colorSpaceConversion: 'none' }), 0, 0);
  const d = t.getImageData(0, 0, 256, 256).data, h = new Float32Array(65536); for (let i = 0; i < 65536; i++) h[i] = d[4 * i] * 256 + d[4 * i + 1] + d[4 * i + 2] / 256 - 32768;
  return { h, x: (X - x) * 256, y: (Y - y) * 256, km: 40075 * Math.cos(p.lat * rad) / (256 * n) };
}
/** Er det brei sokkel (0–200 m dypt, også rundt) nærmere enn slakk km fra punktet (x, y) i flisa? */
export function breiSokkel({ h, x, y, km }, slakk) {
  const S = new Float32Array(257 * 257), r = Math.max(2, Math.round(110 / km)), R = Math.max(1, slakk / km), k = v => Math.max(0, Math.min(256, v));
  for (let j = 0; j < 256; j++) for (let i = 0; i < 256; i++) { const v = h[j * 256 + i]; S[(j + 1) * 257 + i + 1] = (v < -2 && v > -215) + S[j * 257 + i + 1] + S[(j + 1) * 257 + i] - S[j * 257 + i]; }
  for (let j = Math.floor(k(y - R)); j < k(y + R + 1); j++) for (let i = Math.floor(k(x - R)); i < k(x + R + 1); i++) {
    const v = h[j * 256 + i]; if (!(v < -2 && v > -215) || Math.hypot(i + .5 - x, j + .5 - y) > R) continue;
    const a = k(i - r), b = k(i + r + 1), c = k(j - r), d = k(j + r + 1); if (S[d * 257 + b] - S[c * 257 + b] - S[d * 257 + a] + S[c * 257 + a] > .5 * (b - a) * (d - c)) return true;
  }
  return false;
}
