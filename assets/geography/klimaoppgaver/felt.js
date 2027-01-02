// Værfelt i kartet: fargelag, isobarer og vind som beveger seg, regnet ut i nettleseren fra målte og beregnede verdier i data/.
import { el, hentHoyder, hoydeVed, tall } from '../kartoppgaver/kart.js?v=k8';

export const V = 'v2';
const NS = 'http://www.w3.org/2000/svg';
const klem = (v, a, b) => Math.max(a, Math.min(b, v));
const adresse = navn => new URL('./data/' + navn + '?v=' + V, import.meta.url).href;
const lager = new Map();
const en = (navn, les) => { if (!lager.has(navn)) { const l = les(); l.catch(() => lager.delete(navn)); lager.set(navn, l); } return lager.get(navn); };
export const hentData = navn => en(navn, async () => { const s = await fetch(adresse(navn + '.json')); if (!s.ok) throw new Error('Data mangler: ' + navn); return s.json(); });

// Hvert felt er byte (0–254, 255 = ingen verdi), delta-kodet langs radene og pakket med gzip.
export const hentFelt = navn => en(navn + '.bin', async () => {
  const [d, s] = await Promise.all([hentData(navn), fetch(adresse(navn + '.bin'))]);
  if (!s.ok) throw new Error('Data mangler: ' + navn);
  const byte = new Uint8Array(await new Response((await s.blob()).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer());
  for (let r = 0; r < byte.length; r += d.w) for (let i = 1, sum = byte[r]; i < d.w; i++) byte[r + i] = sum = sum + byte[r + i] & 255;
  let start = 0; const felt = {};
  for (const [k, [lav, hoy, n]] of Object.entries(d.felt)) { felt[k] = { lav, trinn: (hoy - lav) / 254, n, byte: byte.subarray(start, start += n * d.w * d.h) }; }
  return { ...d, felt };
});

// Fargeskalaer: [verdi, farge]. Farger mellom punktene blandes. Alfa styrer hvor mye av terrenget som synes gjennom.
export const skalaer = {
  temp: { enhet: '°C', merker: [-40, -20, 0, 20, 40], farger: [[-50, '#2b1a5e'], [-30, '#33539c'], [-15, '#5f97cf'], [0, '#c4dfee'], [10, '#f6eebc'], [20, '#f6b765'], [30, '#de5a34'], [42, '#7f1424']] },
  sst: { enhet: '°C', merker: [0, 10, 20, 30], farger: [[-2, '#1f2a6b'], [6, '#2f6db3'], [13, '#5fb3cf'], [19, '#d9ecc4'], [24, '#f8cf6a'], [28, '#ea7a35'], [32, '#a81f2b']] },
  avvik: { enhet: '°C', merker: [-4, 0, 4], fortegn: true, farger: [[-6, '#12347e'], [-3, '#3f83c6'], [-.7, '#d5e4ee'], [0, '#eeeeea'], [.7, '#f6dfcf'], [3, '#e0693f'], [6, '#8d0f22'], [8, '#5b0618']] },
  endring: { enhet: '°C', merker: [0, 2, 4], fortegn: true, farger: [[-1.5, '#2d68b0'], [-.2, '#dbe8f0'], [.2, '#f8efd9'], [1, '#f7c66c'], [2, '#ec7a3a'], [3, '#c22f2f'], [4.5, '#6d0f36'], [6, '#36062a']] },
  regn: { enhet: 'mm', rot: true, merker: [25, 100, 250, 500], farger: [[0, '#f5efd800'], [3, '#e9dfae66'], [5, '#cfe3d6'], [9, '#7ec3d8'], [14, '#2f86c5'], [20, '#1f479f'], [28, '#3a1466']] },
  timeregn: { enhet: 'mm i timen', rot: true, merker: [.5, 2, 5], farger: [[0, '#6fb7e800'], [.35, '#6fb7e800'], [.6, '#8fcbeed0'], [1.1, '#3f94d8'], [1.7, '#2456b4'], [2.6, '#4b1a86']] },
  albedo: { enhet: '%', gang: 100, merker: [.1, .3, .5, .7, .9], farger: [[.05, '#0d2140'], [.12, '#24476b'], [.25, '#6a86a0'], [.45, '#aebdc9'], [.7, '#e4ebf0'], [.9, '#ffffff']] },
};
const farge = f => [1, 3, 5, 7].map(i => f.length > i ? parseInt(f.slice(i, i + 2), 16) : 255);
function tabell(navn, lav, trinn) {
  const f = skalaer[navn].farger.map(([v, c]) => [v, farge(c)]), t = new Uint8ClampedArray(256 * 4);
  for (let i = 0; i < 255; i++) {
    const v = lav + i * trinn, k = klem(f.findIndex(q => q[0] >= v), 1, f.length - 1) || f.length - 1, a = v > f.at(-1)[0] ? f.length - 1 : Math.max(1, k), p = klem((v - f[a - 1][0]) / (f[a][0] - f[a - 1][0]), 0, 1);
    for (let c = 0; c < 4; c++) t[i * 4 + c] = f[a - 1][1][c] * (1 - p) + f[a][1][c] * p;
  }
  return t;
}

export class Feltlag {
  // spec: { navn, farge: 'temp', skala: 'temp', alfa, isobarer: 5, vind: true, start }
  constructor(rute, spec, eier) {
    this.rute = rute; this.spec = spec; this.eier = eier; this.t = spec.start ?? 0;
    this.lerret = el('canvas', { class: 'kart-overlegg klima-felt' }); this.vindlerret = el('canvas', { class: 'kart-overlegg klima-vind' });
    rute.svg.before(this.lerret, this.vindlerret);
    this.iso = document.createElementNS(NS, 'g'); rute.under.append(this.iso); this.isonavn = el('div', { class: 'kart-overlegg klima-iso' }); rute.lag.prepend(this.isonavn);
    if (spec.alfa !== undefined) this.lerret.style.opacity = spec.alfa; if (spec.dekk) this.lerret.style.mixBlendMode = 'normal';
    this.klar = Promise.all([hentFelt(spec.navn), rute.info, spec.hav && hentHoyder(rute.id)]).then(([d, kart, H]) => { this.d = d; this.kart = kart; this.hoyder = H; this.oppsett(); this.tegn(); if (spec.vind) this.start(); });
    this.klar.catch(() => eier.feil());
    if (spec.farge && spec.avles !== false) this.avlesing();
  }
  get antall() { return this.d?.tid.length ?? 1; }
  // Brøkdelen av rutenettet hver kolonne og rad i lerretet svarer til.
  oppsett() {
    const { d, kart: { x: [x0, x1], y: [y0, y1] } } = this, W = this.W = this.hoyder ? 840 : 420, H = this.H = Math.round(W / this.rute.forhold);
    const lon = p => (x0 + p * (x1 - x0)) * 360 - 180, lat = p => Math.atan(Math.sinh(Math.PI * (1 - 2 * (y0 + p * (y1 - y0))))) * 180 / Math.PI;
    this.gx = p => { let l = lon(p) - d.v; if (l < 0) l += 360; if (l > 360) l -= 360; return l / d.steg; }; this.gy = p => (d.n - lat(p)) / d.steg;
    this.kol = Float32Array.from({ length: W }, (_, i) => this.gx((i + .5) / W)); this.rad = Float32Array.from({ length: H }, (_, j) => this.gy((j + .5) / H));
    this.lerret.width = W; this.lerret.height = H;
    if (this.hoyder) this.land = this.landmaske(W, H);
    if (this.spec.farge) { const f = d.felt[this.spec.farge]; this.farger = tabell(this.spec.skala ?? this.spec.farge, f.lav, f.trinn); }
  }
  // Havdata skal bare dekke havet. Kysten hentes fra høydene i kartet, som er mer detaljerte enn feltet.
  landmaske(W, H) {
    const M = new Uint8Array(W * H);
    for (let y = 0, o = 0; y < H; y++) for (let x = 0; x < W; x++) M[o++] = hoydeVed(this.hoyder, (x + .5) / W * 100, (y + .5) / H * 100) > 0;
    return M;
  }
  // Verdien i et felt på et sted i rutenettet, interpolert i rom og tid. NaN utenfor feltet og over land i havdata.
  ved(navn, gx, gy, t = this.t) {
    const { d } = this, f = d.felt[navn];
    if (gx < 0 || gy < 0 || gx > d.w - 1 || gy > d.h - 1) return NaN;
    const i = Math.min(d.w - 2, Math.floor(gx)), j = Math.min(d.h - 2, Math.floor(gy)), p = gx - i, q = gy - j, a = Math.min(f.n - 1, Math.floor(t)), b = Math.min(f.n - 1, a + 1), s = t - Math.floor(t);
    const les = n => { const o = (n * d.h + j) * d.w + i, B = f.byte, v = [B[o], B[o + 1], B[o + d.w], B[o + d.w + 1]], w = [(1 - p) * (1 - q), p * (1 - q), (1 - p) * q, p * q]; let S = 0, W = 0; for (let k = 0; k < 4; k++) if (v[k] !== 255) { S += v[k] * w[k]; W += w[k]; } return W > .35 ? S / W : NaN; };
    const A = les(a), v = s && b !== a ? A * (1 - s) + les(b) * s : A;
    return f.lav + v * f.trinn;
  }
  verdi(navn, [u, v], t) { return this.d && this.kart ? this.ved(navn, this.gx(u / 100), this.gy(v / 100), t) : NaN; }
  sett(t) { this.t = klem(t, 0, this.antall - 1); if (this.d && !this.venter) { this.venter = true; requestAnimationFrame(() => { this.venter = false; this.tegn(); }); } }
  tegn() {
    if (!this.d || !this.kart) return;
    const { W, H, spec } = this;
    if (spec.farge) {
      const c = this.lerret.getContext('2d'), bilde = c.createImageData(W, H), D = bilde.data, f = this.d.felt[spec.farge], T = this.farger;
      for (let y = 0, o = 0; y < H; y++) for (let x = 0; x < W; x++, o += 4) {
        const v = this.ved(spec.farge, this.kol[x], this.rad[y]);
        if (Number.isNaN(v) || this.land?.[o >> 2]) continue;
        const k = klem(Math.round((v - f.lav) / f.trinn), 0, 254) * 4; D[o] = T[k]; D[o + 1] = T[k + 1]; D[o + 2] = T[k + 2]; D[o + 3] = T[k + 3];
      }
      c.putImageData(bilde, 0, 0);
    }
    if (spec.isobarer) this.isobarer(spec.isobarer);
    if (spec.vind && this.stille) this.piler();
  }
  // Isobarer med marsjerende firkanter, og L og H der trykket er lavest og høyest.
  isobarer(steg) {
    const n = 150, m = Math.round(n / this.rute.forhold), P = new Float32Array((n + 1) * (m + 1)), hoyde = 1000 / this.rute.forhold;
    for (let j = 0; j <= m; j++) for (let i = 0; i <= n; i++) P[j * (n + 1) + i] = this.ved('trykk', klem(this.gx(i / n), 0, this.d.w - 1), klem(this.gy(j / m), 0, this.d.h - 1));
    // Jevnes litt, så strekene blir rolige.
    for (let g = 0; g < 2; g++) for (const [d, ytre, indre, u] of [[1, m, n, n + 1], [n + 1, n, m, 1]]) for (let a = 0; a <= ytre; a++) { let forrige = P[a * u]; for (let b = 1; b < indre; b++) { const k = a * u + b * d, v = P[k]; P[k] = (forrige + 2 * v + P[k + d]) / 4; forrige = v; } }
    const X = i => i / n * 1000, Y = j => j / m * hoyde; let lav = Infinity, hoy = -Infinity; for (const v of P) { if (v < lav) lav = v; if (v > hoy) hoy = v; }
    const strek = []; const navn = [];
    for (let nivaa = Math.ceil(lav / steg) * steg; nivaa <= hoy; nivaa += steg) {
      const biter = new Map(), kobl = (a, b) => { (biter.get(a) ?? biter.set(a, []).get(a)).push(b); (biter.get(b) ?? biter.set(b, []).get(b)).push(a); }, pkt = new Map();
      const kant = (i, j, ned) => { const a = P[j * (n + 1) + i], b = ned ? P[(j + 1) * (n + 1) + i] : P[j * (n + 1) + i + 1]; if (a < nivaa === b < nivaa) return null; const k = i + ',' + j + ned, s = (nivaa - a) / (b - a); pkt.set(k, ned ? [X(i), Y(j + s)] : [X(i + s), Y(j)]); return k; };
      for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { const e = [kant(i, j, false), kant(i + 1, j, true), kant(i, j + 1, false), kant(i, j, true)].filter(Boolean); if (e.length === 2) kobl(e[0], e[1]); else if (e.length === 4) { kobl(e[0], e[3]); kobl(e[1], e[2]); } }
      const brukt = new Set(); let d = ''; let lengst = [];
      const folg = s => { const linje = [s]; brukt.add(s); for (let na = s; ;) { const ny = biter.get(na).find(k => !brukt.has(k)); if (!ny) break; brukt.add(ny); linje.push(ny); na = ny; } return linje; };
      for (const s of [...[...biter.keys()].filter(k => biter.get(k).length === 1), ...biter.keys()]) { if (brukt.has(s)) continue; const l = folg(s); if (l.length < 6) continue; const lukket = biter.get(l.at(-1)).includes(l[0]) && l.length > 8; d += 'M' + l.map(k => pkt.get(k).map(v => v.toFixed(1)).join(' ')).join('L') + (lukket ? 'Z' : ''); if (l.length > lengst.length) lengst = l; }
      if (d) strek.push([d, nivaa]);
      if (lengst.length > 34) navn.push([pkt.get(lengst[Math.floor(lengst.length * (.32 + nivaa / steg % 3 * .18))]), nivaa]);
    }
    this.iso.replaceChildren(...strek.flatMap(([d, v]) => ['halo', 'isobar'].map(k => { const p = document.createElementNS(NS, 'path'); p.setAttribute('d', d); p.setAttribute('class', k + (v === 1000 ? ' tusen' : '')); return p; })));
    const pos = ([x, y]) => `left:${(x / 10).toFixed(2)}%;top:${(y / hoyde * 100).toFixed(2)}%`;
    const noder = navn.filter(([[x, y]]) => x > 40 && x < 960 && y > 24 && y < hoyde - 24).map(([p, v]) => el('span', { style: pos(p) }, String(v)));
    if (this.spec.senter !== false) for (const [i, j, L] of this.sentre(P, n, m)) noder.push(el('b', { class: L ? 'lavt' : 'hoyt', style: pos([X(i), Y(j)]) }, L ? 'L' : 'H'));
    this.isonavn.replaceChildren(...noder);
  }
  sentre(P, n, m) {
    const ut = [], r = Math.round(n * .12), w = n + 1;
    for (let j = 6; j < m - 5; j++) for (let i = 6; i < n - 5; i++) {
      const v = P[j * w + i]; let lav = true, hoy = true, S = 0, N = 0;
      for (let b = -r; b <= r && (lav || hoy); b += 2) for (let a = -r; a <= r; a += 2) { if (i + a < 0 || j + b < 0 || i + a > n || j + b > m || !a && !b) continue; const q = P[(j + b) * w + i + a]; if (q <= v) lav = false; if (q >= v) hoy = false; S += q; N++; }
      if ((lav || hoy) && Math.abs(S / N - v) > (this.spec.terskel ?? 1.6)) ut.push([i, j, lav]);
    }
    return ut;
  }
  start() {
    this.stille = matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (this.stille) { this.piler(); return; }
    this.synlig = new IntersectionObserver(e => { this.vises = e.at(-1).isIntersecting; if (this.vises && !this.gar) { this.gar = true; requestAnimationFrame(t => this.blaas(t)); } }); this.synlig.observe(this.vindlerret);
  }
  lerretstorrelse() {
    const b = this.rute.rot.clientWidth, s = Math.min(devicePixelRatio || 1, 2) * Math.min(1.6, Math.max(1, this.rute.k)), W = Math.round(b * s), H = Math.round(W / this.rute.forhold), c = this.vindlerret;
    if (c.width !== W || c.height !== H) { c.width = W; c.height = H; } this.px = s; return [c.getContext('2d'), W, H];
  }
  blaas() {
    if (!this.vises || !this.vindlerret.isConnected) { this.gar = false; return; }
    const [c, W, H] = this.lerretstorrelse();
    if (!W) { this.gar = false; return; }
    const N = Math.round(klem(W * H / this.px / this.px / 330, 260, 1500)), fart = (this.spec.fart ?? 1) * W / 1000 * .11, P = this.partikler ??= [];
    while (P.length < N) P.push({ liv: 0 }); P.length = N;
    c.globalCompositeOperation = 'destination-out'; c.fillStyle = 'rgba(0,0,0,.055)'; c.fillRect(0, 0, W, H); c.globalCompositeOperation = 'source-over'; c.lineCap = 'round';
    const grupper = [[], [], []];
    for (const p of P) {
      if (p.liv-- <= 0) { p.x = Math.random(); p.y = Math.random(); p.liv = 40 + Math.random() * 90; }
      const gx = this.gx(p.x), gy = this.gy(p.y), u = this.ved('u', gx, gy), v = this.ved('v', gx, gy);
      if (Number.isNaN(u + v)) { p.liv = 0; continue; }
      const x = p.x + u * fart / W, y = p.y - v * fart / H, s = Math.hypot(u, v); if (s < .4) { p.liv -= 4; continue; }
      grupper[s < 6 ? 0 : s < 14 ? 1 : 2].push([p.x * W, p.y * H, x * W, y * H]); p.x = x; p.y = y; if (x < 0 || y < 0 || x > 1 || y > 1) p.liv = 0;
    }
    const f = this.spec.vindfarge ?? ['#17303c', '#17303c', '#17303c'];
    grupper.forEach((g, i) => { c.beginPath(); for (const [a, b, d, e] of g) { c.moveTo(a, b); c.lineTo(d, e); } c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = (3 + i * .5) * this.px; c.stroke(); c.strokeStyle = f[i]; c.lineWidth = (1.2 + i * .45) * this.px; c.stroke(); });
    requestAnimationFrame(() => this.blaas());
  }
  // Uten bevegelse vises vinden som piler.
  piler() {
    const [c, W, H] = this.lerretstorrelse(); if (!W) return; c.clearRect(0, 0, W, H); const n = Math.round(W / this.px / 38), d = W / n; c.lineCap = 'round';
    for (let j = .5; j * d < H; j++) for (let i = .5; i < n; i++) {
      const x = i * d, y = j * d, gx = this.gx(x / W), gy = this.gy(y / H), u = this.ved('u', gx, gy), v = this.ved('v', gx, gy), s = Math.hypot(u, v); if (!(s > .8)) continue;
      const l = klem(s / 14, .35, 1) * d * .44, a = Math.atan2(-v, u), q = t => [x + Math.cos(a + t) * l, y + Math.sin(a + t) * l], h = (t, r) => [q(0)[0] - Math.cos(a + t) * r, q(0)[1] - Math.sin(a + t) * r];
      for (const [f, b] of [['rgba(255,255,255,.75)', 4], ['#17303c', 1.8]]) { c.beginPath(); c.moveTo(...q(Math.PI)); c.lineTo(...q(0)); c.moveTo(...h(.5, l * .6)); c.lineTo(...q(0)); c.lineTo(...h(-.5, l * .6)); c.strokeStyle = f; c.lineWidth = b * this.px; c.stroke(); }
    }
  }
  tekst(v) { const s = skalaer[this.spec.skala ?? this.spec.farge]; if (s.rot) v = v * v; v *= s.gang ?? 1; return (s.fortegn && v > .05 ? '+' : '') + tall(v, s.enhet === '°C' && this.spec.desimaler ? 1 : Math.abs(v) < 3 && s.rot ? 1 : 0).replace('-', '−') + ' ' + s.enhet; }
  avlesing() {
    const boks = el('span', { class: 'klima-avles', hidden: true, 'aria-hidden': 'true' }), r = this.rute; r.lag.append(boks);
    r.rot.addEventListener('pointermove', e => { const p = r.prosent(e), v = this.verdi(this.spec.farge, p); boks.hidden = e.pointerType === 'touch' && !e.pressure || Number.isNaN(v) || r.k < .6 || Boolean(e.target.closest('button')); if (!boks.hidden) { boks.textContent = this.tekst(v); boks.style.left = p[0] + '%'; boks.style.top = p[1] + '%'; boks.classList.toggle('mot-venstre', p[0] > 82); } });
    r.rot.addEventListener('pointerleave', () => { boks.hidden = true; });
  }
  // Fargeskala med noen få tall.
  skala() {
    const s = skalaer[this.spec.skala ?? this.spec.farge], a = s.farger[0][0], b = s.farger.at(-1)[0], x = v => (v - a) / (b - a) * 100, sted = v => x(s.rot ? Math.sqrt(v) : v);
    const g = s.farger.map(([v, c]) => c + ' ' + x(v).toFixed(1) + '%').join(',');
    return el('div', { class: 'klima-skala', 'aria-label': 'Fargeskala' }, el('i', { style: `background:linear-gradient(90deg,${g})` }), ...s.merker.map(v => el('span', { style: 'left:' + klem(sted(v), 3, 97) + '%' }, (s.fortegn && v > 0 ? '+' : '') + tall(v * (s.gang ?? 1), v % 1 && !s.gang ? 1 : 0).replace('-', '−'))), el('em', { class: s.enhet.length > 4 ? 'lang' : undefined }, s.enhet));
  }
  rydd() { this.synlig?.disconnect(); this.vises = false; }
}
