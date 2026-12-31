/* Leser værfeltene og gir verdier fra dem. Alle filene er byte pakket med gzip og delta-kodet langs radene.
   data/ og klimaoppgaver/data/ har 0–254 som verdi og 255 som «ingen verdi». havstrom/data/ har 1–255 og 0 som «ingen verdi». Se docs/fagsamtale-globus.md. */
const EGNE = ['regn', 'temp', 'vind', 'bris', 'dager', 'larry', 'hernan', 'bergen', 'sunndal', 'juli18', 'hans23', 'florence', 'ciara', 'santaana', 'lytton', 'havis', 'delta', 'nederland', 'endring'], HAVET = { sst: ['temp', 0], strom: ['strom', 0], ninotemp: ['nino-temp', 0], ninovind: ['nino-vind', 0], ninoregn: ['regn', 0] };
const klem = (v, a, b) => Math.max(a, Math.min(b, v)), lager = new Map(), sti = (m, f) => new URL(m + f, import.meta.url);
const huske = (n, f) => { if (!lager.has(n)) { const p = f(); p.catch(() => lager.delete(n)); lager.set(n, p); } return lager.get(n); };
const json = u => huske(String(u), async () => { const r = await fetch(u); if (!r.ok) throw Error('Mangler ' + u); return r.json(); });
async function bin(u, w) { const r = await fetch(u); if (!r.ok) throw Error('Mangler ' + u); const b = new Uint8Array(await new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()); for (let i = 0; i < b.length; i++) if (i % w) b[i] = b[i] + b[i - 1] & 255; return b; }

/* Et felt: { w, h, n, vest, nord, steg, helt, d: byte, verdi(byte), tom: byten som betyr «ingen verdi» }. n er antall tidspunkter. */
class Felt {
  constructor(o) { Object.assign(this, o); this.helt = this.w * this.steg > 358; this.k = (this.hoy - this.lav) / 254; }
  tall(b) { return this.lav + (b - (this.tom ? 0 : 1)) * this.k; }
  // Bilineær verdi, også mellom to tidspunkter. null utenfor kartet og der det ikke er data.
  les(lon, lat, t = 0) {
    const { w, h, d, n, tom } = this; let x = (((lon - this.vest) % 360 + 360) % 360) / this.steg, y = (this.nord - lat) / this.steg; if (!this.helt && x > w - 1) { if (x > 360 / this.steg - .6) x = 0; else return null; } if (y < -.6 || y > h - .4) return null; y = klem(y, 0, h - 1);
    const i = Math.min(w - 1, Math.floor(x)), j = Math.min(h - 2, Math.floor(y)), a = x - i, b = y - j, i2 = i + 1 < w ? i + 1 : this.helt ? 0 : i, t0 = Math.floor(t), f = t - t0, en = k => { const o = ((k % n + n) % n) * w * h; let s = 0, v = 0; for (const [q, g] of [[o + j * w + i, (1 - a) * (1 - b)], [o + j * w + i2, a * (1 - b)], [o + (j + 1) * w + i, (1 - a) * b], [o + (j + 1) * w + i2, a * b]]) if (d[q] !== tom && g) { v += d[q] * g; s += g; } return s > .3 ? this.tall(v / s) : null; };
    const A = en(t0); if (!f || A == null) return A; const B = en(t0 + 1); return B == null ? A : A + (B - A) * f;
  }
}
// Strøm og vind fra havmodulen er lagret med rotskala.
class Fart extends Felt { tall(b) { const q = (b - 128) / 127; return Math.sign(q) * q * q * this.fart; } }

/** Et datasett: { navn, tid: [tekst], felt: { temp, regn, trykk, u, v … } } */
export const hentVaer = navn => huske('v:' + navn, async () => {
  if (HAVET[navn]) {
    const [fil] = HAVET[navn], m = (await json(sti('../../havstrom/data/', 'meta.json?v=1')))[fil], d = await bin(sti('../../havstrom/data/', fil + '.bin?v=1'), m.w), f = {}, N = m.w * m.h, lag = (i, n, K = Felt, x) => new K({ w: m.w, h: m.h, n, vest: m.vest + m.steg / 2, nord: m.nord - m.steg / 2, steg: m.steg, tom: 0, d: d.subarray(i * N, (i + n) * N), ...x });
    if (navn === 'sst') f.sst = lag(0, 1, Felt, { lav: m.skala[0][0], hoy: m.skala[0][1] }); else if (navn === 'ninoregn') f.regnendring = lag(0, 1, Felt, { lav: -1, hoy: 1 });
    else if (navn === 'ninotemp') { const n = m.n / 2; f.avvik = lag(0, n, Felt, { lav: m.skala[0][0], hoy: m.skala[0][1] }); f.sst = lag(n, n, Felt, { lav: m.skala[1][0], hoy: m.skala[1][1] }); }
    else { const n = m.n / 2; if (n === 1) { f.u = lag(0, 1, Fart, { fart: m.fart, lav: 0, hoy: 1 }); f.v = lag(1, 1, Fart, { fart: m.fart, lav: 0, hoy: 1 }); } else { const flet = q => { const o = new Uint8Array(n * N); for (let i = 0; i < n; i++) o.set(d.subarray((2 * i + q) * N, (2 * i + q + 1) * N), i * N); return new Fart({ ...lag(0, n), fart: m.fart, lav: 0, hoy: 1, d: o }); }; f.u = flet(0); f.v = flet(1); } }
    return { navn, tid: m.tid || [''], felt: f };
  }
  const mappe = EGNE.includes(navn) ? './data/' : '../../klimaoppgaver/data/', v = EGNE.includes(navn) ? '?v=1' : '?v=v2', m = await json(sti(mappe, navn + '.json' + v)), d = await bin(sti(mappe, navn + '.bin' + v), m.w), f = {}; let o = 0;
  for (const [k, [lav, hoy, n]] of Object.entries(m.felt)) f[k] = new Felt({ w: m.w, h: m.h, n, vest: m.v, nord: m.n, steg: m.steg, tom: 255, lav, hoy, d: d.subarray(o, o += n * m.w * m.h) });
  return { navn, tid: m.tid, felt: f };
});
export const hentBaner = () => json(sti('../../klimaoppgaver/data/', 'orkaner.json?v=v2'));
export const hentSerier = () => json(sti('../../klimaoppgaver/data/', 'serier.json?v=v2'));
export const hentStasjoner = () => json(sti('./data/', 'stasjoner.json?v=1'));
/** Kystlinjene fra havmodulen: en liste med ringer [lon, lat, …]. */
export const hentKyst = () => huske('kyst', async () => { const b = new Uint8Array(await new Response((await fetch(sti('../../havstrom/data/', 'kyst.bin?v=1'))).body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()), v = new DataView(b.buffer), n = v.getUint32(0, true); let p = 4, sum = 0; const ant = []; for (let i = 0; i < n; i++, p += 4) { ant.push(v.getUint32(p, true)); sum += ant[i]; } const ut = []; let k = 0; for (const a of ant) { let x = 0, y = 0; const r = []; for (let i = 0; i < a; i++, k++) { x += v.getInt16(p + 2 * k, true); y += v.getInt16(p + 2 * (sum + k), true); r.push(x / 90, y / 90); } ut.push(r); } return ut; });

/** Er punktet på land? Regnes ut fra kystlinjene. */
export async function paaLand({ lon, lat }) { let inne = false; for (const r of await hentKyst()) for (let i = 0, j = r.length - 2; i < r.length; j = i, i += 2) if ((r[i + 1] > lat) !== (r[j + 1] > lat) && Math.abs(r[i] - r[j]) < 180 && lon < (r[j] - r[i]) * (lat - r[i + 1]) / (r[j + 1] - r[i + 1]) + r[i]) inne = !inne; return inne; }

export const rot = v => v * v;
/** Klimaet i et punkt, lest ut av månedskartene: t og p er tolv tall. */
export async function klimaI(p) { const [T, R] = await Promise.all([hentVaer('temp'), hentVaer('regn')]), m = [...Array(12).keys()], t = m.map(i => T.felt.temp.les(p.lon, p.lat, i)), n = m.map(i => rot(R.felt.regn.les(p.lon, p.lat, i))); return { t, p: n, aar: n.reduce((a, b) => a + b, 0), kald: Math.min(...t), varm: Math.max(...t) }; }
export const MND = 'januar februar mars april mai juni juli august september oktober november desember'.split(' ');
export const RETNING = ['nord', 'nordøst', 'øst', 'sørøst', 'sør', 'sørvest', 'vest', 'nordvest'];
export const fra = (u, v) => RETNING[Math.round(((Math.atan2(-u, -v) * 180 / Math.PI) + 360) % 360 / 45) % 8];
