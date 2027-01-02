// Dataene bak vannskille-oppgavene: kartplanet, elvenettet, flatene for hvert hav og veien en dråpe tar.
// Alt er regnet ut på forhånd fra høydedata med kartlagte elver (scripts/ytreoppgaver/vannskiller_*.py).
const RJ = 6371.0072, L0 = 15 * Math.PI / 180, S0 = Math.sin(52 * Math.PI / 180), C0 = Math.cos(52 * Math.PI / 180), G = Math.PI / 180;
// Kartplanet er flatetro med midten i 52 N 15 Ø. Posisjoner er kilometer mot øst og nord.
export function plan(lo, la) { const l = lo * G - L0, s = Math.sin(la * G), c = Math.cos(la * G), k = Math.sqrt(2 / (1 + S0 * s + C0 * c * Math.cos(l))); return [RJ * k * c * Math.sin(l), RJ * k * (C0 * s - S0 * c * Math.cos(l))]; }
export function geo(x, y) { const r = Math.hypot(x, y) + 1e-9, c = 2 * Math.asin(Math.min(1, r / (2 * RJ))), s = Math.sin(c), k = Math.cos(c); return [15 + Math.atan2(x * s, r * C0 * k - y * S0 * s) / G, Math.asin(k * S0 + y * s * C0 / r) / G]; }
// Avstand på jordoverflaten mellom to punkter i kartplanet, i km.
export function avstand(p, q) { const [a, b] = geo(...p), [c, d] = geo(...q), u = Math.sin((d - b) * G / 2), v = Math.sin((c - a) * G / 2); return 2 * RJ * Math.asin(Math.sqrt(u * u + Math.cos(b * G) * Math.cos(d * G) * v * v)); }

const fil = navn => new URL(navn, import.meta.url), V = '?v=1';
async function hent(navn) { const r = await fetch(fil('data/' + navn + V)); if (!r.ok) throw Error('Kartet kunne ikke lastes'); return r; }
const pakkUt = async navn => new Response((await hent(navn)).body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
export const bilde = navn => new Promise((ja, nei) => { const i = new Image(); i.decoding = 'async'; i.onload = () => (i.decode?.() ?? Promise.resolve()).then(() => ja(i), () => ja(i)); i.onerror = () => nei(Error('Kartet kunne ikke lastes')); i.src = fil('bilder/' + navn + V); });
const lager = new Map(), engang = (n, f) => { if (!lager.has(n)) lager.set(n, f().catch(e => { lager.delete(n); throw e; })); return lager.get(n); };

// Elvenettet: lenker fra kilde eller samløp til neste samløp eller kysten.
function lesElver(b) {
  const [n, m] = new Uint32Array(b, 0, 2); let o = 8; const les = (T, k) => { const a = new T(b.slice(o, o + k * T.BYTES_PER_ELEMENT)); o += k * T.BYTES_PER_ELEMENT; return a; };
  const x0 = les(Int16Array, n), y0 = les(Int16Array, n), ant = les(Uint16Array, n), neste = les(Int32Array, n), [hav, felt, a0, a1, z0, z1] = Array.from({ length: 6 }, () => les(Uint8Array, n)), dx = les(Int8Array, m), dy = les(Int8Array, m);
  const N = n + m, x = new Float32Array(N), y = new Float32Array(N), s = new Float32Array(N), start = new Uint32Array(n + 1); let i = 0, j = 0;
  for (let l = 0; l < n; l++) { start[l] = i; let a = x0[l], c = y0[l]; x[i] = a / 4; y[i] = c / 4; i++; for (let k = 0; k < ant[l]; k++, i++, j++) { a += dx[j]; c += dy[j]; x[i] = a / 4; y[i] = c / 4; s[i] = s[i - 1] + Math.hypot(dx[j], dy[j]) / 4; } }
  // Havet ligger i de fire laveste bitene. ut: elva når havet i et annet land enn Norge (1 Sverige, 2 Finland), bare i dataene for Norge.
  start[n] = i; const ut = hav.map(v => v >> 4); hav.forEach((v, l) => { hav[l] = v & 15; }); const areal = v => 2 ** (v / 11), hoyde = v => (v / 4) ** 2 - 30;
  return { n, x, y, s, start, neste, hav, ut, felt, areal0: Float32Array.from(a0, areal), areal: Float32Array.from(a1, areal), z0: Float32Array.from(z0, hoyde), z1: Float32Array.from(z1, hoyde) };
}
// Flatene: hver grenselinje ligger der én gang, og flatene er ringer av slike linjer.
function lesFlater(d) {
  const E = d.enhet, linjer = d.buer.map(b => { const P = new Float32Array(b.length); let x = 0, y = 0; for (let i = 0; i < b.length; i += 2) { x += b[i]; y += b[i + 1]; P[i] = x / E; P[i + 1] = y / E; } return P; });
  const ring = r => { const ut = []; for (const j of r) { const P = linjer[Math.abs(j) - 1]; if (j > 0) for (let i = ut.length ? 2 : 0; i < P.length; i += 2) ut.push(P[i], P[i + 1]); else for (let i = P.length - (ut.length ? 4 : 2); i >= 0; i -= 2) ut.push(P[i], P[i + 1]); } return Float32Array.from(ut); };
  const flate = R => { const ringer = R.map(ring).filter(r => r.length > 5), boks = [Infinity, Infinity, -Infinity, -Infinity]; for (const r of ringer) for (let i = 0; i < r.length; i += 2) { boks[0] = Math.min(boks[0], r[i]); boks[1] = Math.min(boks[1], r[i + 1]); boks[2] = Math.max(boks[2], r[i]); boks[3] = Math.max(boks[3], r[i + 1]); } return { ringer, boks }; };
  const havAv = e => e > 100 ? e - 100 : e ? d.felt[e - 1].hav : 0;
  const sider = d.sider.map(([v, h, land, grense]) => ({ v, h, hv: havAv(v), hh: havAv(h), land, grense })), ender = new Map(), knuter = L => [L[0] + ',' + L[1], L.at(-2) + ',' + L.at(-1)];
  // Et kort vannskille for seg selv, som rundt Isefjorden eller over Magerøya, får merket bit. I oversikten ser det ut som rusk, så det vises først når kartet er zoomet inn.
  sider.forEach((s, i) => { if (s.land && s.hv && s.hh && s.hv !== s.hh) for (const k of knuter(linjer[i])) ender.set(k, (ender.get(k) ?? 0) + 1); });
  sider.forEach((s, i) => { const L = linjer[i]; let l = 0; for (let j = 2; j < L.length; j += 2) l += Math.hypot(L[j] - L[j - 2], L[j + 1] - L[j - 1]); s.bit = l < 200 && knuter(L).every(k => ender.get(k) === 1); });
  return { navn: ['', ...d.hav], linjer, sider, felt: [null, ...d.felt.map(f => ({ ...f, ...flate(f.ringer) }))], hav: [null, ...d.flater.map(flate)], tre: d.tre.map(([x, y, hav]) => ({ x: x / E, y: y / E, hav })), ...(d.norge && { norge: flate(d.norge), avvik: [null, ...d.avvik.map(a => ({ ...a, ...flate(a.ringer) }))], reise: d.reise }) };
}
export function inni({ ringer, boks }, x, y) {
  if (x < boks[0] || y < boks[1] || x > boks[2] || y > boks[3]) return false; let ja = false;
  for (const r of ringer) for (let i = 0, n = r.length, j = n - 2; i < n; j = i, i += 2) if (r[i + 1] > y !== r[j + 1] > y && x < (r[j] - r[i]) * (y - r[i + 1]) / (r[j + 1] - r[i + 1]) + r[i]) ja = !ja;
  return ja;
}
export const hentVann = (elver = 'vannskiller-elver.bin', flater = 'vannskiller-flater.json') => engang(elver, async () => { const [b, f] = await Promise.all([pakkUt(elver), hent(flater).then(r => r.json())]); return new Vann(lesElver(b), lesFlater(f)); });
export const hentRetning = (navn = 'vannskiller-retning.bin') => engang(navn, async () => { const b = await pakkUt(navn), [w, h, d] = new Uint16Array(b, 0, 4), p = new Uint8Array(b, 8), r = new Uint8Array(w * h); for (let i = 0; i < p.length; i++) { r[2 * i] = p[i] & 15; r[2 * i + 1] = p[i] >> 4; } return { w, h, d, r }; });
export const hentJson = navn => engang(navn, async () => (await hent(navn)).json());

const X0 = -2560, Y1 = 2496, DX = [0, 1, 1, 0, -1, -1, -1, 0, 1], DY = [0, 0, 1, 1, 1, 0, -1, -1, -1];
class Vann {
  constructor(elver, flater, x0 = X0, y1 = Y1) { Object.assign(this, { e: elver, x0, y1, ...flater }); }
  // Havet regnet når fra et punkt (0 utenfor området). Samme flater som fargene på kartet.
  havVed(x, y) { for (let k = 1; k < this.hav.length; k++) if (inni(this.hav[k], x, y)) return k; return 0; }
  feltVed(x, y) { for (let k = 1; k < this.felt.length; k++) if (inni(this.felt[k], x, y)) return k; return 0; }
  // Nærmeste punkt i elvenettet som oppfyller et krav til lenken.
  naermest(x, y, krav, liste) {
    const { e } = this; let best = null, min = Infinity;
    const prov = l => { for (let i = e.start[l]; i < e.start[l + 1]; i++) { const d = (e.x[i] - x) ** 2 + (e.y[i] - y) ** 2; if (d < min) { min = d; best = { l, i }; } } };
    if (liste) { for (const l of liste) if (krav(l)) prov(l); } else for (let l = 0; l < e.n; l++) if (krav(l)) prov(l);
    return best && { ...best, d: Math.sqrt(min) };
  }
  // Veien videre langs elvene fra punkt i på lenke l og helt ned: [x, y, fall i meter per km].
  nedover(l, i) { const { e } = this, P = []; while (l >= 0) { const L = e.s[e.start[l + 1] - 1] || 1, fall = Math.max(0, (e.z0[l] - e.z1[l]) / L); for (; i < e.start[l + 1]; i++) { const q = P.at(-1); if (!q || q[0] !== e.x[i] || q[1] !== e.y[i]) P.push([e.x[i], e.y[i], fall]); } l = e.neste[l]; if (l >= 0) i = e.start[l]; } return P; }
  async klargjor() {
    if (this.r) return; const r = await hentRetning(); if (this.r) return; const { e } = this, ruter = new Map();
    for (let l = 0; l < e.n; l++) for (let i = e.start[l]; i < e.start[l + 1]; i++) { // hvilke elver som går gjennom hver rute
      const forst = i === e.start[l], n = forst ? 1 : Math.max(1, Math.ceil((e.s[i] - e.s[i - 1]) / 1.5));
      for (let j = 1; j <= n; j++) { const u = forst ? 1 : j / n, k = this.rute(r, forst ? e.x[i] : e.x[i - 1] + (e.x[i] - e.x[i - 1]) * u, forst ? e.y[i] : e.y[i - 1] + (e.y[i] - e.y[i - 1]) * u), a = ruter.get(k); if (!a) ruter.set(k, [l]); else if (!a.includes(l)) a.push(l); }
    }
    this.ruter = ruter; this.r = r;
  }
  rute(r, x, y) { return Math.floor((this.y1 - y) / r.d) * r.w + Math.floor((x - this.x0) / r.d); }
  midt(k) { const { r } = this; return [this.x0 + (k % r.w + .5) * r.d, this.y1 - (Math.floor(k / r.w) + .5) * r.d]; }
  // Følger ruteretningene fra rute k til en elv eller kysten.
  folg(k) { const { r } = this, K = [k]; for (let n = 0; n < 400; n++) { const v = r.r[k]; if (v === 0 || v > 8) return { K, slutt: v }; k += DY[v] * r.w + DX[v]; K.push(k); } return { K, slutt: 0 }; }
  /* Slipper en dråpe i (x, y). Flatene avgjør havet, og veien starter i nærmeste rute som renner til det samme havet, så farge og vei alltid stemmer.
     Gir { hav, felt, vei: [[x, y, fall] …] } eller null utenfor Europa. */
  slipp(x, y) {
    const { r, e } = this, hav = this.havVed(x, y); if (!hav) return null; const k0 = this.rute(r, x, y), kand = [];
    for (let dy = -4; dy <= 4; dy++) for (let dx = -4; dx <= 4; dx++) { const k = k0 + dy * r.w + dx; if (k < 0 || k >= r.r.length || !r.r[k]) continue; const [a, b] = this.midt(k); kand.push([Math.hypot(a - x, b - y), k]); }
    kand.sort((a, b) => a[0] - b[0]); if (!kand.length || kand[0][0] > 9) return null;
    for (const [, k] of kand) {
      const { K, slutt } = this.folg(k), n = K.at(-1), m = this.midt(n); let hale = null, felt = 0;
      if (slutt === 10) {
        let t = this.naermest(...m, l => e.hav[l] === hav, this.ruter.get(n) ?? []);
        for (let dy = -1; !t && dy <= 1; dy++) for (let dx = -1; !t && dx <= 1; dx++) t = this.naermest(...m, l => e.hav[l] === hav, this.ruter.get(n + dy * r.w + dx) ?? []);
        if (!t) continue; if (K.length === 1) t = this.naermest(x, y, l => l === t.l, [t.l]) ?? t; hale = this.nedover(t.l, t.i); felt = e.felt[t.l];
      } else if (slutt === 9) { if (this.havVed(...m) !== hav) continue; hale = [this.utISjoen(n)]; } else continue;
      const P = [[x, y, 8]]; for (const q of K) { const c = this.midt(q); if (q === K[0] && Math.hypot(c[0] - x, c[1] - y) < r.d * 1.5) continue; P.push([c[0], c[1], 8]); }
      if (slutt === 10 && P.length > 1) P.pop(); return { hav, felt, vei: [...rund(P), ...hale], start: [x, y] };
    }
    const t = this.naermest(x, y, l => e.hav[l] === hav); return t && { hav, felt: e.felt[t.l], vei: [[x, y, 8], ...this.nedover(t.l, t.i)], start: [x, y] };
  }
  utISjoen(k) { const { r } = this; for (let n = 1; n < 4; n++) for (let v = 1; v < 9; v++) { const q = k + n * (DY[v] * r.w + DX[v]); if (r.r[q] === 0) return [...this.midt(q), 4]; } return [...this.midt(k), 4]; }
}
// Runder hjørnene i ruteveien, så den ser ut som en bekk. Endene står fast.
function rund(P) { for (let g = 0; g < 2 && P.length > 2; g++) { const Q = [P[0]]; for (let i = 0; i < P.length - 1; i++) { const a = P[i], b = P[i + 1], m = u => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2]]; if (i) Q.push(m(.25)); if (i < P.length - 2) Q.push(m(.75)); } Q.push(P.at(-1)); P = Q; } return P; }
