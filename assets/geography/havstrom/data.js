// Henter rutenettene i data/ (gzip av byte, delta-kodet langs radene) og leser verdier fra dem.
const rot = new URL('./data/', import.meta.url), V = '?v=1', lager = new Map();
const meta = fetch(new URL('meta.json' + V, rot)).then(s => s.json());
async function pakkUt(navn) { const s = await fetch(new URL(navn + '.bin' + V, rot)); if (!s.ok) throw new Error('Mangler data: ' + navn); return new Uint8Array(await new Response((await s.blob()).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()); }
const huske = (navn, lag) => { if (!lager.has(navn)) { const l = lag(); l.catch(() => lager.delete(navn)); lager.set(navn, l); } return lager.get(navn); };
/** Et rutenett: { w, h, n, d } der d har n lag etter hverandre. 0 betyr «ingen verdi» (land). */
export const hent = navn => huske(navn, async () => { const [m, d] = await Promise.all([meta.then(m => m[navn]), pakkUt(navn)]); for (let i = 0; i < d.length; i++) if (i % m.w) d[i] = d[i] + d[i - 1] & 255; return { navn, ...m, d }; });
export const linjer = () => huske('linjer', () => fetch(new URL('linjer.json' + V, rot)).then(s => s.json()));
/** Kystlinjene som ringer: [antall punkter per ring, Float32Array med lengde og bredde]. */
export const kyst = () => huske('kyst', async () => { const b = await pakkUt('kyst'), v = new DataView(b.buffer), n = v.getUint32(0, true), ant = new Uint32Array(n); let p = 4, sum = 0; for (let i = 0; i < n; i++, p += 4) sum += ant[i] = v.getUint32(p, true); const ut = new Float32Array(sum * 2); let x = 0, y = 0, k = 0; for (const a of ant) { x = y = 0; for (let i = 0; i < a; i++, k++) { x += v.getInt16(p + 2 * k, true); y += v.getInt16(p + 2 * (sum + k), true); ut[2 * k] = x / 90; ut[2 * k + 1] = y / 90; } } return [ant, ut]; });
const FART = new Float32Array(256); for (let i = 1; i < 256; i++) { const q = (i - 128) / 127; FART[i] = Math.sign(q) * q * q; }
/** Strøm eller vind i et punkt, i m/s. Skriver [u, v] til ut og gir false der det er land. lag: hvilket par i tidsserien. */
export function fart(f, lon, lat, ut, lag = 0) {
  const { w, h, d, steg } = f, helt = w * steg > 359; let x = (lon - f.vest) / steg - .5, y = (f.nord - lat) / steg - .5; if (helt) x = (x % w + w) % w; else { x = ((lon - f.vest) % 360 + 360) % 360 / steg - .5; if (x < -.5 || x > w - .5) return false; x = Math.max(0, Math.min(w - 1, x)); }
  if (y < 0 || y > h - 1) return false; const i = Math.floor(x), j = Math.min(h - 2, Math.floor(y)), a = x - i, b = y - j, i2 = i + 1 < w ? i + 1 : helt ? 0 : i, o = lag * 2 * w * h, p = o + w * h, A = j * w + i, B = j * w + i2, C = A + w, D = B + w;
  const wa = d[o + A] ? (1 - a) * (1 - b) : 0, wb = d[o + B] ? a * (1 - b) : 0, wc = d[o + C] ? (1 - a) * b : 0, wd = d[o + D] ? a * b : 0, s = wa + wb + wc + wd; if (s < .5) { ut[0] = ut[1] = 0; return false; }
  ut[0] = (FART[d[o + A]] * wa + FART[d[o + B]] * wb + FART[d[o + C]] * wc + FART[d[o + D]] * wd) / s * f.fart; ut[1] = (FART[d[p + A]] * wa + FART[d[p + B]] * wb + FART[d[p + C]] * wc + FART[d[p + D]] * wd) / s * f.fart; return true;
}
/** Verdien i et punkt på skalaen til laget, eller null. */
export function verdi(f, lon, lat, lag = 0, skala = 0) {
  const x = Math.floor(((lon - f.vest) % 360 + 360) % 360 / f.steg), y = Math.floor((f.nord - lat) / f.steg); if (x >= f.w || y < 0 || y >= f.h) return null; const q = f.d[lag * f.w * f.h + y * f.w + x], [a, b] = f.skala[skala]; return q ? a + (q - 1) / 254 * (b - a) : null;
}
export const km = (a, b, c, d) => { const r = Math.PI / 180, s = Math.sin((d - b) * r / 2) ** 2 + Math.cos(b * r) * Math.cos(d * r) * Math.sin((c - a) * r / 2) ** 2; return 12742 * Math.asin(Math.sqrt(s)); };
export const tall = (v, d = 0) => (v < 0 && Math.abs(v) >= .5 / 10 ** d ? '−' : '') + Math.abs(v).toFixed(d).replace('.', ',').replace(/\B(?=(\d{3})+(?!\d))(?<!,\d*)/g, ' ');
