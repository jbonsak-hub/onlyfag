// Kartet i vannskille-oppgavene: relieff av Europa, elver som glitrer, havets farger over landet og dråper som renner til sjøen.
// Et stille lerret (kart, farger, elver, vannskiller) tegnes bare når noe endrer seg, og et levende lerret over det har dråper og glimt.
import { bl, el, jevn, klem, Lerretsfigur, myk, rolig, ut } from '../indreoppgaver/figur.js?v=1';
import { avstand, bilde, geo, hentJson, hentVann, inni, plan } from './vannskiller-data.js?v=1';
import { Skygge } from './vannskiller-skygge.js?v=1';

export { avstand, bl, el, geo, inni, jevn, klem, myk, plan, rolig, ut };
// Ett hav, én farge i hele oppgaven. Fargene er prøvd for vanlige former for fargeblindhet, og navnet står alltid der fargen brukes.
export const HAV = { 1: '#2f86ea', 2: '#f7d354', 3: '#b795ff', 4: '#3cc4cf', 5: '#eef4f8', 6: '#f8703f', 7: '#4bd8a4', 8: '#c2387a', 9: '#f8703f', 10: '#c2387a' }; // 9 Skagerrak og 10 Kattegat står bare på kartet over Norge, der 6 og 8 ikke er med
export const pause = ms => new Promise(r => setTimeout(r, rolig.matches ? 0 : ms));
const rgba = (h, a) => `rgba(${parseInt(h.slice(1, 3), 16)},${parseInt(h.slice(3, 5), 16)},${parseInt(h.slice(5, 7), 16)},${a})`;
export const blandet = (h, g, u) => '#' + [1, 3, 5].map(i => Math.round(bl(parseInt(h.slice(i, i + 2), 16), parseInt(g.slice(i, i + 2), 16), u)).toString(16).padStart(2, '0')).join('');
const KLASSER = [600, 1500, 4000, 10000, 30000, 90000, 270000, Infinity], BREDDE = [.4, .55, .8, 1.15, 1.65, 2.3, 3.1];
export const EUROPA = [-2250, -1800, 2950, 2410, 0, .22]; // fra Atlanterhavet til Kaspihavet, så alle havene er med også i en smal figur. I en bred figur går den ekstra plassen mest til Atlanterhavet, for lenger øst er det ikke noe kart.

// Jevn fart med myk start og stopp: a og b er andelene av tida som går til å øke og minke farten.
export const trapes = (a, b) => { const v = 1 / (1 - (a + b) / 2); return u => u < a ? v * u * u / (2 * a) : u < 1 - b ? v * (u - a / 2) : 1 - v * (1 - u) ** 2 / (2 * b); };
// Veien til en dråpe: avstand langs veien, og tida den bruker. Den renner fortest der det er bratt.
export function lagVei(P) {
  const n = P.length, x = new Float64Array(n), y = new Float64Array(n), s = new Float64Array(n), t = new Float64Array(n);
  for (let i = 0; i < n; i++) { x[i] = P[i][0]; y[i] = P[i][1]; if (i) { const d = Math.hypot(x[i] - x[i - 1], y[i] - y[i - 1]); s[i] = s[i - 1] + d; t[i] = t[i - 1] + d / (1 + 1.5 * Math.min(1, Math.sqrt((P[i][2] ?? 1) / 9))); } }
  const T = t[n - 1] || 1; for (let i = 0; i < n; i++) t[i] /= T; return { n, x, y, s, t, L: s[n - 1] };
}
const sok = (a, v) => { let i = 0, j = a.length - 1; while (i < j - 1) { const m = i + j >> 1; if (a[m] <= v) i = m; else j = m; } return i; };
export const tidVed = (V, km) => { if (km >= V.L) return 1; const i = sok(V.s, km); return bl(V.t[i], V.t[i + 1], klem((km - V.s[i]) / (V.s[i + 1] - V.s[i] || 1), 0, 1)); };
const ved = (V, liste, v) => { if (V.n < 2) return { i: 0, x: V.x[0], y: V.y[0], s: 0, r: 0 }; const i = sok(liste, v), u = klem((v - liste[i]) / (liste[i + 1] - liste[i] || 1), 0, 1); return { i, x: bl(V.x[i], V.x[i + 1], u), y: bl(V.y[i], V.y[i + 1], u), s: bl(V.s[i], V.s[i + 1], u), r: Math.atan2(V.y[i + 1] - V.y[i], V.x[i + 1] - V.x[i]) }; };

export class Vannkart extends Lerretsfigur {
  constructor(spec) {
    super({ fyll: true, kilde: 'Kilder', elver: undefined, flater: undefined, ...spec, v: { kam: 1, skille: 0, sveip: 1, dempe: 0, ...spec.v } });
    this.flatenavn = 'kartet'; this.surface.classList.add('vann-kart'); this.ruter[0].data ??= { b: 1500, flat: true }; // settes med en gang, så et tidligere svar kan vurderes når oppgaven åpnes igjen
    this.grunn = el('canvas', { 'aria-hidden': 'true' }); this.g = this.grunn.getContext('2d'); this.lerret.before(this.grunn); this.bland = document.createElement('canvas');
    this.over = el('div', { class: 'vann-over' }); this.ruter[0].rot.append(this.over);
    this.rort = performance.now(); this.ruter[0].rot.addEventListener('pointermove', () => this.vekk()); this.ruter[0].rot.addEventListener('keydown', () => this.vekk());
    this.tur = 0; this.maal_ = EUROPA; this.bilder = []; this.noder = []; this.baner = new Map(); this.glimt = []; this.nullstill();
    this.peker();
    // Trådkorset for tastatur hører bare til delene der eleven klikker i kartet. rydd() tar det bort, og svardelen ber om det igjen.
    const r = this.ruter[0], korset = r.tastatur.bind(r); r.tastatur = () => { if (!r.sikte) { korset(); r.sikte = ['tabindex', 'role', 'aria-label'].map(n => [n, r.rot.getAttribute(n)]); } for (const [n, v] of r.sikte) r.rot.setAttribute(n, v); };
    this.klar = Promise.all([hentVann(spec.elver, spec.flater), bilde(spec.bunn ?? 'vannskiller-hav.webp').then(i => { this.bunn = { bilde: i, boks: spec.bunnboks ?? [-4200, -2900, 4200, 3300] }; }), this.leggBilde(spec.kart ?? 'vannskiller-europa.webp', spec.kartboks ?? [-2600, -2150, 3500, 2500], { land: !spec.finere, rand: .02 }), ...(spec.finere ? [this.leggBilde(...spec.finere)] : [])]).then(([d]) => { this.d = d; for (const o of this.bilder) if (o.myk && o.land) this.leggSjo(o); this.surface.classList.add('klart'); this.be(); return d; });
    this.klar.catch(() => this.feil?.());
  }
  // ── Kamera: et utsnitt i km [x0, y0, x1, y1] som alltid får plass, samme hvilken form figuren har. Femte tall er marg i piksler, sjette er hvor mye av ledig bredde som flyttes mot vest. Kartbildet av Europa slutter like over Nordkapp, så ledig høyde går mot sør ──
  passe(b, B, H) { if (typeof b === 'function') b = b(B, H); if (b.k) return b; const m = b[4] ?? 0, k = Math.min((B - 2 * m) / (b[2] - b[0]), (H - 2 * m) / (b[3] - b[1])); return { x: (b[0] + b[2]) / 2 - (b[5] ?? 0) * Math.max(0, B / k - b[2] + b[0]), y: (b[1] + b[3]) / 2 - (b[5] ? .37 * Math.max(0, H / k - b[3] + b[1]) : 0), k }; }
  kamera(B, H) {
    if (this.kamerafunk) return this.kamerafunk(B, H); const b = this.passe(this.maal_, B, H), u = this.v.kam; if (u >= 1 || !this.fra_) return b; const a = this.passe(this.fra_, B, H), k = a.k * (b.k / a.k) ** u, w = Math.abs(Math.log(b.k / a.k)) < .03 ? u : (1 / k - 1 / a.k) / (1 / b.k - 1 / a.k);
    return { x: bl(a.x, b.x, w), y: bl(a.y, b.y, w), k };
  }
  flytt(boks, ms = 1100, f = myk) { this.fra_ = { ...this.K ?? this.passe(this.maal_, 900, 450) }; this.maal_ = boks; this.v.kam = 0; return this.til({ kam: 1 }, ms, f); }
  staa(boks) { this.spor.get('kam')?.ferdig(false); this.spor.delete('kam'); this.maal_ = boks; this.v.kam = 1; this.be(); }
  px(x, y, K = this.K) { return [(x - K.x) * K.k + this.B / 2, (K.y - y) * K.k + this.H / 2]; }
  // Skråbildet: et bilde i perspektiv som dekker figuren når v.skraa er 1. Punkter i det er piksler i bildet, med y oppover.
  async leggSkraa(navn, { bilde: [w, h], midt }) { const b = await bilde(navn); return { bilde: b, w, h, midt }; }
  skraakamera(B, H) { const { w, h, midt } = this.skraa, z = this.v.naer ?? 1, k = Math.max(B / w, H / h) * z, m = (v, c, halv, maks) => klem(c + (v - c) * (1 - 1 / z), halv, maks - halv); return { k, x: m(midt[0], w / 2, B / 2 / k, w), y: -m(midt[1], h / 2, H / 2 / k, h) }; }
  km(px, py) { const { K } = this; return [K.x + (px - this.B / 2) / K.k, K.y - (py - this.H / 2) / K.k]; }
  async leggBilde(navn, boks, { land = false, myk: kant = 0, rand = kant, vis = [0, 1] } = {}) {
    let b = await bilde(navn); if (rand) b = this.mykKant(b.naturalWidth, b.naturalHeight, rand, g => g.drawImage(b, 0, 0));
    const o = { bilde: b, boks, land, vis, myk: kant, bredde: boks[2] - boks[0] }; this.bilder.push(o); this.bilder.sort((p, q) => q.bredde - p.bredde); this.nokkel = ''; this.be(); return o;
  }
  // Myke kanter, så nærbildet går over i kartet rundt.
  mykKant(w, h, kant, mal) {
    const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'), m = kant * w; mal(g); g.globalCompositeOperation = 'destination-in';
    for (const [x0, y0, x1, y1] of [[0, 0, m, 0], [w, 0, w - m, 0], [0, 0, 0, m], [0, h, 0, h - m]]) { const q = g.createLinearGradient(x0, y0, x1, y1); q.addColorStop(0, 'rgba(0,0,0,0)'); q.addColorStop(.5, 'rgba(0,0,0,.5)'); q.addColorStop(1, '#000'); g.fillStyle = q; g.fillRect(0, 0, w, h); } return c;
  }
  // Et finere kart over en del av landet trenger sin egen sjø under seg, ellers stikker den grove kysten fram i fjordene.
  leggSjo(o) { const { bilde: b, boks: B } = this.bunn, [x0, y0, x1, y1] = o.boks, kx = b.naturalWidth / (B[2] - B[0]), ky = b.naturalHeight / (B[3] - B[1]), w = 400, h = Math.round(w * (y1 - y0) / (x1 - x0)); o.sjo = { boks: o.boks, bilde: this.mykKant(w, h, o.myk, g => g.drawImage(b, (x0 - B[0]) * kx, (B[3] - y1) * ky, (x1 - x0) * kx, (y1 - y0) * ky, 0, 0, w, h)) }; }
  // ── Tilstand ──
  // Alt som hører til én deloppgave, tas bort her, så ingenting blir hengende igjen i den neste.
  nullstill() {
    this.tur++; this.draaper = []; this.farger = []; this.framhevet = []; this.lyst = []; this.skiller = null; this.merker = []; this.tegnOver = null; this.tegnUnder = null; this.kamerafunk = null; this.kanter = null; this.par = null; this.glimtkrav = null; this.vedSlipp = null; this.fri = false;
    for (const n of this.noder) n.node.remove(); this.noder = []; for (const k of ['skille', 'dempe', 'skraa']) this.sett(k, 0); for (const k of ['sveip', 'naer', 'elvelys']) this.sett(k, 1); this.glimt = []; this.nokkel = ''; this.lagrede?.clear(); if (this.gml) this.gml.ved = -1e9;
  }
  sett(k, v) { this.spor.get(k)?.ferdig(false); this.spor.delete(k); this.v[k] = v; }
  rydd() { super.rydd(); this.nullstill(); this.scene = null; for (const [n] of this.ruter[0].sikte ?? []) this.ruter[0].rot.removeAttribute(n); }
  // En scene har vis (spørsmålet), fasit (når svaret er åpnet), og ute/inn når stedet skal introduseres først.
  // Den som ser på, har gjort noe: vannet glitrer en stund til.
  vekk() { const sov = performance.now() - this.rort > 40000; this.rort = performance.now(); if (sov) this.be(); }
  deloppgave(del, state) { this.vekk(); const s = this.scene = del.scene, t = this.tur; if (s) s.state = state; this.introtekst = del.intro ?? null; this.venterInn = false; this.klar.then(() => { if (this.tur === t) this.venterInn ? s.ute(this) : s.vis(this, state, del); }); this.be(); }
  vedFasit(vis) { this.vekk(); const s = this.scene; this.klar.then(() => { if (s && this.scene === s && Boolean(this.viser) === vis) s.fasit?.(this, vis); }); }
  introduser(ferdig) { this.venterInn = true; this.vedInne = ferdig; }
  inn() { const s = this.scene, t = this.tur; if (!this.venterInn || this.zoomer === t) return; this.zoomer = t; this.klar.then(() => s.inn(this)).then(() => { if (this.tur === t) { this.venterInn = false; this.vedInne?.(); } }, () => { this.zoomer = 0; }); }
  // ── Noder over kartet: havnavn, merker og byer. De følger kartet når det flytter seg ──
  // form gir plassen på nytt når figuren skifter form, som når en telefon snus: { x, y, dx, dy, vend, vekk }.
  node(node, x, y, { dx = 0, dy = 0, hold = 6, skjul = false, rom = '', vend = false, form } = {}) { const o = { node, x, y, dx, dy, hold, skjul, rom, vend, form, ...form?.() }; this.noder.push(o); this.over.append(node); if (this.K) this.plasserNode(o); return o; }
  // Knappene nede til venstre skal ikke dekke navn: navnene flyttes opp over dem.
  knapperute() { const n = this.knappenode; if (!n?.isConnected) return null; if (!this.knappeboks && n.offsetWidth) this.knappeboks = [n.offsetLeft + n.offsetWidth + 6, n.offsetTop - 3]; return this.knappeboks; }
  get smal() { return (this.ruter?.[0].rot.clientWidth || 999) < 420; }
  get hoy() { const r = this.ruter?.[0].rot; return Boolean(r) && r.clientWidth < r.clientHeight * 1.5; } // figuren er nesten like høy som den er bred
  plasserNode(o) {
    const K = o.rom ? this.KS : this.K, { B, H } = this; if (!B || !K) return; let [x, y] = this.px(o.x, o.y, K); const u = this.skraa ? this.v.skraa ?? 0 : 0;
    if (o.b === undefined) o.maal ? o.maal(o) : Object.assign(o, { b: o.node.offsetWidth / 2, h: o.node.offsetHeight / 2 });
    // Et navn som kan stå på begge sider av prikken, bytter side når kartet ligger stille. Blir det trangt underveis, tones det bort så lenge.
    const { b, h } = o, flyr = this.v.kam < 1, trangt = o.vend && x + o.dx + b + o.hold > B, snu = flyr && o.snu !== undefined ? o.snu : trangt; if (o.vend && snu !== o.snu) { o.snu = snu; o.node.classList.toggle('venstre', snu); }
    let ute = Boolean(o.vekk) || (o.rom ? u < .7 : u > .3 || (o.skjul || flyr) && (x < -24 || y < -24 || x > B + 24 || y > H + 24) || flyr && trangt && !snu); x += snu ? -o.dx : o.dx; y += o.dy; if (o.hold !== false) { x = klem(x, b + o.hold, B - b - o.hold); y = klem(y, h + o.hold, H - h - o.hold); const q = this.knapperute(); if (q && x - b < q[0] && y + h > q[1]) y = q[1] - h; } ute ||= o.skjul && this.dekket(x, y, b, h); if (ute !== Boolean(o.ute)) { o.ute = ute; o.node.classList.toggle('ute', ute); } o.X = x; o.Y = y; o.node.style.translate = `${(x - b).toFixed(1)}px ${(y - h).toFixed(1)}px`;
  }
  dekket() { return false; }
  // ── Tegning ──
  nyStorrelse() { super.nyStorrelse(); this.maalOpp(); this.nokkel = ''; this.knappeboks = null; for (const o of this.noder) { Object.assign(o, o.form?.()); o.b = o.h = undefined; } }
  verden(c, K, dpr = this.dpr) { c.setTransform(dpr * K.k, 0, 0, -dpr * K.k, dpr * (this.B / 2 - K.x * K.k), dpr * (this.H / 2 + K.y * K.k)); }
  legg(c, o, K, alfa = 1) { const [x0, y0, x1, y1] = o.boks, a = this.px(x0, y1), b = this.px(x1, y0); if (b[0] < 0 || b[1] < 0 || a[0] > this.B || a[1] > this.H) return false; c.globalAlpha = alfa; c.drawImage(o.bilde, a[0], a[1], b[0] - a[0], b[1] - a[1]); c.globalAlpha = 1; return true; }
  flatebane(f) { return f.bane ??= (() => { const p = new Path2D(); for (const r of f.ringer) { p.moveTo(r[0], r[1]); for (let i = 2; i < r.length; i += 2) p.lineTo(r[i], r[i + 1]); p.closePath(); } return p; })(); }
  // Elvene som baner, delt etter størrelse. hva: 'alle', 'f3' (et nedbørfelt), 'h2' (alt som renner til et hav) eller 'o1' (et område ved grensa).
  elver(hva) {
    if (!this.baner.has(hva)) {
      const { e } = this.d, t = hva[0], n = Number(hva.slice(1)), B = KLASSER.slice(1).map(() => new Path2D());
      for (let l = 0; l < e.n; l++) {
        if (t === 'f' && e.felt[l] !== n || t === 'h' && e.hav[l] !== n || t === 'o' && !this.iOmraade(n, l)) continue; const p = B[KLASSER.findIndex((_, i) => e.areal[l] < KLASSER[i + 1])], a = e.start[l], b = e.start[l + 1] - 1; p.moveTo(e.x[a], e.y[a]);
        for (let i = a + 1; i < b; i++) p.quadraticCurveTo(e.x[i], e.y[i], (e.x[i] + e.x[i + 1]) / 2, (e.y[i] + e.y[i + 1]) / 2); p.lineTo(e.x[b], e.y[b]);
      }
      this.baner.set(hva, B);
    }
    return this.baner.get(hva);
  }
  // Elver i et område i Norge som sender regnet sitt ut av landet (o1, o2 …).
  iOmraade(n, l) { const { e, avvik } = this.d, m = e.start[l] + e.start[l + 1] - 1 >> 1; return inni(avvik[n], e.x[m], e.y[m]); }
  // Alle elvene delt i ruter, så bare det som er i bildet, må tegnes når kartet er zoomet inn.
  elveruter() {
    return this.ruteliste ??= (() => { const { e } = this.d, M = new Map(); for (let l = 0; l < e.n; l++) { const a = e.start[l], b = e.start[l + 1] - 1, m = a + b >> 1, n = Math.floor(e.x[m] / 560) + ',' + Math.floor(e.y[m] / 560), i = KLASSER.findIndex((_, i) => e.areal[l] < KLASSER[i + 1]); let o = M.get(n); if (!o) M.set(n, o = { boks: [1e9, 1e9, -1e9, -1e9], B: KLASSER.slice(1).map(() => new Path2D()) }); const p = o.B[i], q = o.boks; p.moveTo(e.x[a], e.y[a]); for (let j = a; j <= b; j++) { q[0] = Math.min(q[0], e.x[j]); q[1] = Math.min(q[1], e.y[j]); q[2] = Math.max(q[2], e.x[j]); q[3] = Math.max(q[3], e.y[j]); if (j > a && j < b) p.quadraticCurveTo(e.x[j], e.y[j], (e.x[j] + e.x[j + 1]) / 2, (e.y[j] + e.y[j + 1]) / 2); } p.lineTo(e.x[b], e.y[b]); } return [...M.values()]; })();
  }
  strekElver(c, hva, farge, { styrke = 1, glod = .2, min = this.minste(), tykk = 1 } = {}) {
    const { K: { x, y, k } } = this, hx = this.B / 2 / k + 9 / k, hy = this.H / 2 / k + 9 / k, L = hva === 'alle' && k > .28 ? this.elveruter().filter(({ boks: b }) => b[0] < x + hx && b[2] > x - hx && b[1] < y + hy && b[3] > y - hy).map(o => o.B) : [this.elver(hva)], v = klem((k / .11) ** .42, .8, 4) * tykk; c.lineCap = c.lineJoin = 'round'; if (this.lett) { glod = 0; min = Math.min(3, min + (k > 1 ? 0 : 1)); }
    for (let i = min; i < BREDDE.length; i++) { const w = BREDDE[i] * v; if (glod && i > 2) { c.strokeStyle = rgba(farge, glod * styrke); c.lineWidth = w * 3 / k; for (const B of L) c.stroke(B[i]); } c.strokeStyle = rgba(farge, styrke * klem(.38 + i * .12, 0, 1)); c.lineWidth = Math.max(.5, w) / k; for (const B of L) c.stroke(B[i]); }
  }
  minste() { const { k } = this.K; return k < .16 ? 2 : k < .42 ? 1 : 0; }
  skillebane(krav, nokkel) { const grov = this.K.k < .35, n = 's' + nokkel + grov; if (!this.baner.has(n)) { const p = new Path2D(); this.d.linjer.forEach((L, i) => { const s = this.d.sider[i]; if (!s.land || !s.hv || !s.hh || s.hv === s.hh || grov && s.bit || !krav(s)) return; p.moveTo(L[0], L[1]); for (let j = 2; j < L.length; j += 2) p.lineTo(L[j], L[j + 1]); }); this.baner.set(n, p); } return this.baner.get(n); }
  stilleLag() {
    const u = this.tegnetSkraa = this.skraa ? this.v.skraa ?? 0 : 0; if (u < 1) this.kartlag(); if (u > 0) { const { g: c, KS: K, skraa: s } = this; c.setTransform(this.dpr, 0, 0, this.dpr, 0, 0); c.imageSmoothingQuality = 'high'; c.globalAlpha = u; c.drawImage(s.bilde, (0 - K.x) * K.k + this.B / 2, K.y * K.k + this.H / 2, s.w * K.k, s.h * K.k); c.globalAlpha = 1; }
  }
  // Helt nær bakken trengs ikke elver og farger. Grensa følger størrelsen på figuren, så en stor skjerm viser det samme som en liten.
  get naerBakken() { return this.K.k > (this.fri ? 6 : 4) * this.stor; }
  get stor() { return Math.max(1, this.B / 900, this.H / 470); }
  kartlag() {
    const { g: c, K, B, H, dpr, v } = this; c.setTransform(dpr, 0, 0, dpr, 0, 0); c.fillStyle = '#0a1e34'; c.fillRect(0, 0, B, H); c.imageSmoothingQuality = 'high';
    if (this.bunn) this.legg(c, this.bunn, K);
    // Kartbildene, fra det største utsnittet til det minste. Dekker et nærbilde hele flaten, hoppes de grovere over.
    const syn = this.bilder.map(o => { const w = o.bredde * K.k, a = o.land ? 1 : klem((w - 60) / 240, 0, 1) * (o.alfa ?? 1), [x0, y0] = this.px(o.boks[0], o.boks[3]), [x1, y1] = this.px(o.boks[2], o.boks[1]), m = (x1 - x0) * .16; return { o, a, dekker: a === 1 && !o.land && x0 + m < 0 && y0 + m < 0 && x1 - m > B && y1 - m > H }; }), forst = Math.max(0, syn.findLastIndex(s => s.dekker));
    syn.forEach((s, i) => { if (i >= forst && s.a > 0) { if (s.o.sjo) this.legg(c, s.o.sjo, K, s.a); this.legg(c, s.o, K, s.a); } });
    const land = this.land = this.bilder.find(o => o.land); if (!this.d || !land || this.naerBakken) return;
    const paa = (b, alfa = 1, maate = 'source-over') => { if (alfa < .004) return; c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = Math.min(1, alfa); c.globalCompositeOperation = maate; c.drawImage(b, 0, 0); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; }, fh = this.framhevet, felt = f => this.flatebane(this.d.felt[f]);
    // Fine skygger fra høydedata når kartet er zoomet inn. Nærbildene har sine egne.
    if (K.k > 1.25 && this.fri) { const s = (this.skygge ??= new Skygge(() => { this.nokkel = ''; this.be(); })).tegn(K, B, H, this.grunn.width, this.grunn.height, !this.lett); if (s) { const a = s.a * klem((K.k - 1.25) / .4, 0, 1); paa(s.c, .85 * a, 'hard-light'); if (s.a < 1) { this.nokkel = ''; this.be(); } } }
    // Resten av landet blir mørkere, så feltene i oppgaven trer fram.
    if (v.dempe > .01) paa(this.lag('mork' + fh, w => { w.fillStyle = '#071422'; w.setTransform(1, 0, 0, 1, 0, 0); w.fillRect(0, 0, this.grunn.width, this.grunn.height); this.verden(w, K); w.globalCompositeOperation = 'destination-out'; for (const f of fh) w.fill(felt(f), 'evenodd'); }, true), .56 * v.dempe);
    // Farger på landet: de som er ferdige, ligger i ett lag, og de som vokser fram, tegnes hver for seg.
    const F = this.farger.map(f => ({ f, u: v[f.n] ?? 1 })).filter(q => q.u > .002), G = new Map(); for (const q of F) { const n = q.f.fra && q.u < 1 ? q.f.n : q.u; G.has(n) ? G.get(n).push(q.f) : G.set(n, [q.f]); }
    const grupper = [...G].map(([n, L]) => ({ L, n: typeof n === 'string' ? '' : L.map(f => f.n).join(), u: typeof n === 'string' ? v[n] : n })), male = (w, { L, n, u }) => { for (const f of L) { this.verden(w, K); w.save(); if (!n) this.sirkel(w, f, u); w.fillStyle = HAV[f.hav]; w.fill(this.flatebane(f.flate), 'evenodd'); w.restore(); } };
    for (const g of grupper) { const b = this.lag(g.n && 'farge' + g.n, w => male(w, g), true), a = g.n ? g.u : klem(g.u * 3, 0, 1); paa(b, .7 * a, 'color'); paa(b, .34 * a, 'soft-light'); paa(b, .2 * a); }
    paa(this.lag('elver', w => { this.verden(w, K); this.strekElver(w, 'alle', '#a8d9f4', { styrke: .8, glod: .1 }); }), (v.elvelys ?? 1) * (1 - .45 * v.dempe));
    if (v.dempe > .01 && fh.length) paa(this.lag('felt' + fh, w => { this.verden(w, K); for (const f of fh) this.strekElver(w, 'f' + f, '#c9ecff', { glod: .22, tykk: 1.15 }); }), v.dempe);
    for (const g of grupper) paa(this.lag(g.n && 'felver' + g.n, w => { for (const f of g.L) { this.verden(w, K); w.save(); if (!g.n) this.sirkel(w, f, g.u); this.strekElver(w, f.elver, blandet(HAV[f.hav], '#ffffff', f.sterk ? .42 : .3), { glod: f.sterk ? .34 : .28, tykk: f.sterk ? 1.25 : 1.12 }); w.restore(); } }), klem(g.u * 2, 0, 1));
    const omriss = (w, L, a, b) => { this.verden(w, K); w.lineJoin = 'round'; for (const f of L) { const p = felt(f); w.strokeStyle = 'rgba(6,18,30,.5)'; w.lineWidth = (b + 2.5) / K.k; w.stroke(p); w.strokeStyle = `rgba(232,244,252,${a})`; w.lineWidth = b / K.k; w.stroke(p); } };
    if (v.dempe > .01 && fh.length) { paa(this.lag('omriss' + fh, w => omriss(w, fh, .8, 1.5), true), v.dempe); const L = fh.filter(f => f === this.valgtFelt || f === this.overFelt); if (L.length) paa(this.lag('', w => omriss(w, L, 1, 3), true)); }
    if (v.skille > .01 && this.skiller) { // vannskillene, klippet ved kysten så de bare går over land
      const S = this.skiller, s = klem((K.k / .11) ** .3, 1, 2.2), b = this.lag('skille' + S.navn, w => { const p = this.skillebane(S.krav, S.navn); this.verden(w, K); w.lineCap = w.lineJoin = 'round'; for (const [l, f] of this.lett ? [[2.1, 'rgba(255,253,244,.98)']] : [[11, 'rgba(255,236,180,.13)'], [5.5, 'rgba(255,240,196,.34)'], [2.1, 'rgba(255,253,244,.98)']]) { w.lineWidth = l * s / K.k; w.strokeStyle = f; w.stroke(p); } }, true);
      c.save(); c.setTransform(1, 0, 0, 1, 0, 0); if (v.sveip < 1) { c.beginPath(); c.rect(0, 0, b.width * v.sveip, b.height); c.clip(); } paa(b, v.skille); c.restore();
    }
    this.kant(c); this.tegnUnder?.(c, K);
  }
  /* Et lag som er ferdig tegnet, brukes om igjen så lenge kartet står stille. Mens kartet flytter seg, tegnes laget i et felles kladdelerret med færre detaljer.
     paaLand = true klipper laget ved kysten. */
  lag(navn, tegn, paaLand = false) {
    const { K, dpr, grunn: { width: b, height: h } } = this, M = this.lagrede ??= new Map(), fast = navn && !this.lett, n = [K.x, K.y, K.k, b, h].join(), gml = fast ? M.get(navn) : null; if (gml?.n === n) return gml.c;
    const c = fast ? gml?.c ?? document.createElement('canvas') : this.bland; if (c.width !== b || c.height !== h) { c.width = b; c.height = h; } const w = c.getContext('2d'); w.setTransform(1, 0, 0, 1, 0, 0); w.globalCompositeOperation = 'source-over'; w.clearRect(0, 0, b, h); tegn(w);
    if (paaLand) this.klippLand(w, K); if (fast) { M.delete(navn); M.set(navn, { c, n }); while (M.size > 9) M.delete(M.keys().next().value); } return c;
  }
  // Klipper et lag ved kysten. Har kartet et finere utsnitt, kommer kysten derfra der det finnes, og fra det grove kartet utenfor.
  klippLand(w, K) {
    const { land, dpr, B, H } = this; w.setTransform(dpr, 0, 0, dpr, 0, 0); w.globalCompositeOperation = 'destination-in'; if (!land.sjo) { if (!this.legg(w, land, K)) w.clearRect(0, 0, B, H); return; }
    const M = this.kyst ??= { c: document.createElement('canvas') }, { width: b, height: h } = this.grunn, n = [K.x, K.y, K.k, b, h].join(); if (M.n !== n) { M.n = n; if (M.c.width !== b || M.c.height !== h) { M.c.width = b; M.c.height = h; } const g = M.c.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, b, h); g.setTransform(dpr, 0, 0, dpr, 0, 0); this.legg(g, this.bilder[0], K); g.globalCompositeOperation = 'destination-out'; this.legg(g, land.sjo, K); g.globalCompositeOperation = 'source-over'; this.legg(g, land, K); }
    w.setTransform(1, 0, 0, 1, 0, 0); w.drawImage(M.c, 0, 0);
  }
  sirkel(c, f, u) { if (!f.fra || u >= 1) return; c.beginPath(); c.arc(f.fra[0], f.fra[1], f.r * ut(u) + 1, 0, 7); c.clip(); }
  // Kartet blir borte i mørket øst for Ural og langt ute i Atlanterhavet, og der kartbildet slutter i nord og sør.
  kant(c) {
    const { dpr, B, H } = this; c.setTransform(dpr, 0, 0, dpr, 0, 0); for (const [p, q] of [[2400, 2500], [-2050, -2150]]) { const a = this.px(0, p)[1], b = this.px(0, q)[1]; if (q > p ? a <= 0 : a >= H) continue; const g = c.createLinearGradient(0, a, 0, b); g.addColorStop(0, 'rgba(8,23,40,0)'); g.addColorStop(.5, 'rgba(8,23,40,.6)'); g.addColorStop(1, 'rgb(8,23,40)'); c.fillStyle = g; q > p ? c.fillRect(0, -1, B, a + 1) : c.fillRect(0, a, B, H - a + 1); }
    for (const [p, q] of this.kanter ?? [[2450, 3400], [-3200, -4150]]) { const a = this.px(p, 0)[0], b = this.px(q, 0)[0], x = q > p ? a : -1, w = q > p ? this.B - a + 1 : a + 1; if (w <= 0) continue; const g = c.createLinearGradient(a, 0, b, 0); g.addColorStop(0, 'rgba(8,23,40,0)'); g.addColorStop(.35, 'rgba(8,23,40,.3)'); g.addColorStop(.8, 'rgba(8,23,40,.93)'); g.addColorStop(1, 'rgb(8,23,40)'); c.fillStyle = g; c.fillRect(x, 0, w, H); }
  }
  maalOpp() { const r = this.ruter?.[0].rot; this.B = r?.clientWidth; this.H = r?.clientHeight; }
  nyttBilde(na) { this.maalOpp(); super.nyttBilde(na); }
  tegn(c, B, H, na) {
    const P = this.scene?.state?.pek; if (P && this.K) this.pekt(P.p);
    const dpr = this.dpr = Math.min(2, devicePixelRatio || 1), K0 = this.K, K = this.K = this.kamera(B, H), { v } = this, b = Math.round(B * dpr), h = Math.round(H * dpr);
    if (this.grunn.width !== b || this.grunn.height !== h) { this.grunn.width = b; this.grunn.height = h; this.nokkel = ''; }
    this.KS = this.skraa ? this.skraakamera(B, H) : null; const drar = na - (this.frittVed ?? -1e9) < 130; this.lett = v.kam < 1 || Boolean(this.kamerafunk) || drar; this.glans = rolig.matches ? 0 : klem((this.rort + 45000 - na) / 1500, 0, 1); const nokkel = [K.x, K.y, K.k, v.skraa, v.naer, this.lett, v.skille, v.sveip, v.dempe, v.elvelys, this.bilder.length, Boolean(this.bunn), Boolean(this.d), this.farger.map(f => f.n + (v[f.n] ?? 1).toFixed(3)).join(), this.framhevet.join(), this.valgtFelt, this.overFelt, this.skiller?.navn, this.stilleNokkel ?? ''].join('|');
    if (nokkel !== this.nokkel) { const flyttet = nokkel.split('|', 6).join() !== (this.nokkel ?? '').split('|', 6).join(); this.nokkel = nokkel; this.skifte(K0, na); this.stilleLag(); if (flyttet) { for (const o of this.noder) this.plasserNode(o); if (P?.km) { P.p = P.pk = this.prosent(...this.px(...P.km)); const m = this.ruter[0].lag.querySelector('.kart-merke'); if (m) { m.style.left = P.p[0] + '%'; m.style.top = P.p[1] + '%'; } } } }
    const dt = Math.min(50, na - (this.forrige ?? na)); this.forrige = na; this.lever = drar; this.merkFri(); if (!this.d) return;
    const o = this.gml ? 1 - (na - this.gml.ved) / (this.gml.K ? 280 : 450) : 0; if (o > 0 && !(v.skraa > .01)) { const Q = this.gml.K ?? K, s = K.k / Q.k; c.globalAlpha = Math.min(1, o); c.drawImage(this.gml.c, (Q.x - K.x) * K.k + (1 - s) * B / 2, (K.y - Q.y) * K.k + (1 - s) * H / 2, B * s, H * s); c.globalAlpha = 1; this.lever = true; }
    if (this.glans && !this.naerBakken && !(v.skraa > .5)) { this.tegnGlimt(c, dt); this.lever = true; }
    for (const d of this.draaper) this.tegnSpor(c, d, na); for (const d of this.draaper) this.tegnDraape(c, d, na);
    for (const m of this.merker) m(c, na); this.tegnOver?.(c, na);
  }
  // Mens kartet flytter seg, tegnes det med færre detaljer. Det forrige bildet tones ut over det nye, så skiftet ikke synes.
  skifte(K, na) { if (this.lett === this.lettSist) return; this.lettSist = this.lett; if (!K || !this.d || rolig.matches) return; const { width: b, height: h } = this.grunn, G = this.gml ??= { c: document.createElement('canvas') }; if (G.c.width !== b || G.c.height !== h) { G.c.width = b; G.c.height = h; } G.c.getContext('2d').drawImage(this.grunn, 0, 0); G.K = this.tegnetSkraa > .5 ? null : { ...K }; G.ved = na; }
  // ── Glimt: små lysstreker som følger strømmen ──
  glimtliste() {
    const { e } = this.d, n = this.glimtnokkel = this.framhevet.join() + '|' + this.lyst.join() + '|' + this.minste(); if (this.glimtL?.n === n) return this.glimtL; const L = [], V = []; let s = 0; const min = KLASSER[Math.max(2, this.minste())], F = this.framhevet.length && this.v.dempe > .5 ? new Set(this.framhevet) : null;
    for (let l = 0; l < e.n; l++) { if (e.areal[l] < min || F && !F.has(e.felt[l])) continue; s += (e.s[e.start[l + 1] - 1] || 0) * (1 + Math.log2(e.areal[l] / min)); L.push(l); V.push(s); } return this.glimtL = { n, L, V, s };
  }
  tegnGlimt(c, dt) {
    const G = this.glimtliste(), { e } = this.d, { k } = this.K, N = Math.round(klem(this.B * this.H / 2200, 90, 210)); if (!G.L.length) return; if (this.glimtL !== this.glimtFor) { this.glimtFor = this.glimtL; }
    while (this.glimt.length < N) this.glimt.push({ liv: Math.random() * 2600, l: -1 }); const fart = 30 / k / 1000, len = 11 / k; c.lineCap = 'round';
    for (const g of this.glimt) {
      g.liv -= dt; if (g.l < 0 || g.liv <= 0) { const q = Math.random() * G.s, i = Math.min(G.L.length - 1, sok(G.V, q) + 1), l = G.L[i]; g.l = l; g.s = Math.random() * (e.s[e.start[l + 1] - 1] || 0); g.i = e.start[l]; g.maks = g.liv = 1300 + Math.random() * 1900; continue; }
      g.s += fart * dt; let L = e.s[e.start[g.l + 1] - 1] || 0; while (g.s > L) { g.s -= L; g.l = e.neste[g.l]; if (g.l < 0) break; g.i = e.start[g.l]; L = e.s[e.start[g.l + 1] - 1] || 0; } if (g.l < 0) continue;
      const a = e.start[g.l], b = e.start[g.l + 1] - 1; g.i = Math.max(a, Math.min(g.i, b - 1)); while (g.i < b - 1 && e.s[g.i + 1] < g.s) g.i++; const i = g.i, u = (g.s - e.s[i]) / (e.s[i + 1] - e.s[i] || 1), x = bl(e.x[i], e.x[i + 1], u), y = bl(e.y[i], e.y[i + 1], u), [px, py] = this.px(x, y); if (px < -9 || py < -9 || px > this.B + 9 || py > this.H + 9) { g.liv = Math.min(g.liv, 200); continue; }
      const t0 = Math.max(0, g.s - len); let j = i; while (j > a && e.s[j] > t0) j--; const w = klem((t0 - e.s[j]) / (e.s[j + 1] - e.s[j] || 1), 0, 1), [qx, qy] = this.px(bl(e.x[j], e.x[j + 1], w), bl(e.y[j], e.y[j + 1], w)), lys = Math.sin(Math.PI * klem(g.liv / g.maks, 0, 1)), st = klem(.7 + Math.log2(e.areal[g.l] / 4000) * .16, .7, 1.7);
      c.strokeStyle = `rgba(236,250,255,${(.72 * lys * this.glans).toFixed(3)})`; c.lineWidth = 1.25 * st; c.beginPath(); c.moveTo(qx, qy); if (j + 1 <= i) { for (let m = j + 1; m <= i; m++) { const r = this.px(e.x[m], e.y[m]); c.lineTo(r[0], r[1]); } } c.lineTo(px, py); c.stroke();
    }
  }
  // ── Dråper ──
  /* En dråpe som faller og renner langs en vei. vent = ms før den faller, til = andel av veien den renner, kart(u) = egen framdrift, rom 'skraa' = veien ligger i skråbildet. d.framme er et løfte. */
  draape({ vei, hav = 0, ms = 3000, farge = hav ? HAV[hav] : '#8fd3f8', vent = 0, oven = true, til = 1, str = 1, spor = true, kontur = false, kart, rom = '' }) {
    const V = vei.s ? vei : lagVei(vei), na = performance.now(), d = { V, hav, farge, lys: blandet(farge, '#ffffff', .62), t0: na + vent, fall: oven ? 420 : 0, ms: Math.max(1, ms), til, str, spor, kontur, rom, kart, u: 0 }; d.framme = new Promise(r => { d.ferdig = r; }); if (rolig.matches) { d.u = kart ? kart(1) : til; d.stoppet = true; d.ferdig(true); } this.draaper.push(d); this.be(); return d;
  }
  // Hvor langt dråpen er kommet (0–1 i tid langs veien).
  framdrift(d, na) { if (d.stoppet) return d.u; if (d.styr) { if ((d.u = d.styr()) >= 1) { d.stoppet = true; d.slutt = na; d.ferdig(true); } return d.u; } const t = na - d.t0 - d.fall; if (t <= 0) return 0; const u = Math.min(1, t / d.ms); d.u = d.kart ? d.kart(u) : d.til * (u < 1 && d.til === 1 ? u * (1.12 - .12 * u) : u); if (u >= 1 || d.u >= 1) { d.stoppet = true; d.slutt = na; d.ferdig(true); } return d.u; }
  // Kameraet dråpen hører til, hvor mange piksler en enhet langs veien er, og hvor synlig den er.
  ramme(d) { const u = this.skraa ? this.v.skraa ?? 0 : 0, K = d.rom ? this.KS : this.K; return { K, sk: d.rom ? K.k * d.V.skala : K.k, s: (d.rom ? 1.15 : klem((K.k / .11) ** .2, .85, 1.5)) * d.str, a: (d.alfa ?? 1) * (d.rom ? u : 1 - u) }; }
  tegnSpor(c, d, na) {
    const u = this.framdrift(d, na), { V } = d, { K, sk, s, a: synlig } = this.ramme(d); if (!d.stoppet || na - (d.slutt ?? -1e9) < 1000) this.lever = true; if (!d.spor || u <= 0 || synlig < .01) return; const q = ved(V, V.t, u); c.lineCap = c.lineJoin = 'round';
    const bane = (fra, til_) => { c.beginPath(); let forst = true, lx = 0, ly = 0; for (let i = fra; i <= til_; i++) { const px = (V.x[i] - K.x) * K.k + this.B / 2, py = (K.y - V.y[i]) * K.k + this.H / 2; if (!forst && i < til_ && Math.abs(px - lx) + Math.abs(py - ly) < 1.4) continue; if (forst) c.moveTo(px, py); else c.lineTo(px, py); forst = false; lx = px; ly = py; } const e = this.px(q.x, q.y, K); c.lineTo(e[0], e[1]); };
    bane(0, q.i); for (const [w, a, f] of d.kontur ? [[8, .42, '#04101d'], [5, .9, d.farge], [2.1, .98, d.lys]] : [[10, .16, d.farge], [5, .5, d.farge], [2.1, .98, d.lys]]) { c.strokeStyle = rgba(f, a * synlig); c.lineWidth = w * s; c.stroke(); }
    if (!d.stoppet) { const hale = 70 / sk; let j = q.i; while (j > 0 && V.s[j] > q.s - hale) j--; const [ax, ay] = this.px(V.x[j], V.y[j], K), [bx, by] = this.px(q.x, q.y, K), g = c.createLinearGradient(ax, ay, bx + .01, by); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(1, `rgba(255,255,255,${.95 * synlig})`); bane(j, q.i); c.strokeStyle = g; c.lineWidth = 3.4 * s; c.stroke(); }
    // Når dråpen er framme, renner vannet videre: små glimt følger veien.
    if (d.stoppet && this.glans) { this.lever = true; const fart = 46 / sk, L = q.s, n = Math.max(1, Math.round(L * sk / 90)); for (let i = 0; i < n; i++) { const p = ((na / 1000 * fart) + L * i / n) % L, a = ved(V, V.s, p), b = ved(V, V.s, Math.max(0, p - 9 / sk)), [x, y] = this.px(a.x, a.y, K), [x1, y1] = this.px(b.x, b.y, K), m = Math.sin(Math.PI * p / L); c.strokeStyle = `rgba(255,255,255,${.85 * m * synlig * this.glans})`; c.lineWidth = 2 * s; c.beginPath(); c.moveTo(x1, y1); c.lineTo(x, y); c.stroke(); } }
  }
  ringer(c, x, y, t, farge, r = 26, a = 1) { if (t < 0 || t > 1) return; for (const o of [0, .22]) { const u = klem((t - o) / (1 - o), 0, 1); if (!u) continue; c.strokeStyle = rgba(farge, .85 * (1 - u) * a); c.lineWidth = 2.4 * (1 - u) + .4; c.beginPath(); c.ellipse(x, y, r * ut(u) + 2, (r * ut(u) + 2) * .62, 0, 0, 7); c.stroke(); } }
  tegnDraape(c, d, na) {
    const { V } = d, { K, a } = this.ramme(d); if (a < .01) return; const t = na - d.t0, [sx, sy] = this.px(V.x[0], V.y[0], K); if (t < 0 && !d.stoppet) { this.lever = true; return; } const R = (d.rom ? 6.4 : 5.4) * d.str;
    if (!d.stoppet && t < d.fall) { const u = (t / d.fall) ** 2; this.drop(c, sx, sy - 74 * (1 - u), R * (.8 + .2 * u), -Math.PI / 2, d, klem(t / 90, 0, 1) * a); return; }
    if (d.fall && !rolig.matches) this.ringer(c, sx, sy, (t - d.fall) / 700, d.farge, 22, a);
    if (d.stoppet && d.u >= 1) { const q = ved(V, V.t, 1), [x, y] = this.px(q.x, q.y, K); this.ringer(c, x, y, (na - (d.slutt ?? -1e9)) / 950, d.farge, 34, a); this.prikk(c, sx, sy, d, a); return; }
    const q = ved(V, V.t, d.u), [x, y] = this.px(q.x, q.y, K); this.prikk(c, sx, sy, d, a); this.drop(c, x, y, R, q.r, d, a);
  }
  prikk(c, x, y, d, a = 1) { c.fillStyle = `rgba(6,18,30,${.55 * a})`; c.beginPath(); c.arc(x, y, 5.4, 0, 7); c.fill(); c.fillStyle = rgba(d.farge, a); c.beginPath(); c.arc(x, y, 4.2, 0, 7); c.fill(); c.fillStyle = `rgba(255,255,255,${.9 * a})`; c.beginPath(); c.arc(x - 1.1, y - 1.2, 1.2, 0, 7); c.fill(); }
  // En dråpe med glans og glød. r = retningen den renner (radianer, y oppover).
  drop(c, x, y, R, r, d, alfa) {
    const g = c.createRadialGradient(x, y, 0, x, y, R * 3); g.addColorStop(0, rgba(d.farge, .6 * alfa)); g.addColorStop(1, rgba(d.farge, 0)); c.fillStyle = g; c.beginPath(); c.arc(x, y, R * 3, 0, 7); c.fill();
    c.save(); c.translate(x, y); c.rotate(-r); c.globalAlpha = alfa; const f = c.createRadialGradient(R * .15, -R * .3, R * .1, 0, 0, R * 1.25); f.addColorStop(0, '#fff'); f.addColorStop(.35, d.lys); f.addColorStop(1, d.farge); c.fillStyle = f; c.beginPath(); c.moveTo(-R * 2.1, 0); c.bezierCurveTo(-R * 1, -R * .55, -R * .62, -R, R * .1, -R); c.arc(R * .1, 0, R, -Math.PI / 2, Math.PI / 2); c.bezierCurveTo(-R * .62, R, -R * 1, R * .55, -R * 2.1, 0); c.fill(); c.strokeStyle = 'rgba(6,18,30,.45)'; c.lineWidth = 1; c.stroke(); c.restore();
    c.fillStyle = `rgba(255,255,255,${.95 * alfa})`; c.beginPath(); c.ellipse(x - R * .28, y - R * .34, R * .3, R * .2, -.6, 0, 7); c.fill();
  }
  // ── Farger på landet ──
  // Et felt (f) eller alt land til et hav (h) fylles mykt, fra munningen og oppover elvene.
  fyll(hva, hav, ms = 1300, sterk = false) {
    const t = hva[0], i = Number(hva.slice(1)), flate = t === 'f' ? this.d.felt[i] : t === 'o' ? this.d.avvik[i] : this.d.hav[i], n = 'fyll' + hva, gml = this.farger.find(f => f.n === n); if (gml && !gml.bort) return Promise.resolve(true); if (gml) this.farger.splice(this.farger.indexOf(gml), 1); let fra = null, r = 0;
    if (t === 'f') { fra = flate.munn; const b = flate.boks; r = Math.max(...[[b[0], b[1]], [b[2], b[1]], [b[0], b[3]], [b[2], b[3]]].map(([x, y]) => Math.hypot(x - fra[0], y - fra[1]))); } this.farger.push({ n, hav, flate, fra, r, elver: hva, sterk }); this.v[n] = 0; return this.til({ [n]: 1 }, ms, t === 'f' ? jevn : myk);
  }
  tomFarger(ms = 400) { const F = [...this.farger]; if (!F.length) return; for (const f of F) f.bort = true; this.til(Object.fromEntries(F.map(f => [f.n, 0])), ms).then(() => { this.farger = this.farger.filter(f => !F.includes(f)); this.be(); }); }
  // ── Klikk, hjul og drag. Et trykk uten bevegelse er et klikk ──
  peker() {
    const rot = this.ruter[0].rot, P = new Map(); let start = null, flyttet = false, klype = null; const sted = e => { const r = rot.getBoundingClientRect(); return [e.clientX - r.left - rot.clientLeft, e.clientY - r.top - rot.clientTop]; };
    rot.addEventListener('pointerdown', e => { if (e.button || e.target.closest('button')) return; P.set(e.pointerId, sted(e)); if (P.size === 1) { start = { p: sted(e), K: { ...this.K } }; flyttet = false; } else if (this.fri && P.size === 2) { const [a, b] = [...P.values()]; klype = { d: Math.hypot(a[0] - b[0], a[1] - b[1]), m: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], K: { ...this.K } }; flyttet = true; } });
    addEventListener('pointermove', this.vedFlytt = e => {
      if (!P.has(e.pointerId)) return; P.set(e.pointerId, sted(e)); const p = sted(e); if (klype && P.size === 2) { const [a, b] = [...P.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]), m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; this.zoom(klype.K.k * d / klype.d, klype.m, klype.K, m); return; }
      if (!start || Math.hypot(p[0] - start.p[0], p[1] - start.p[1]) < (e.pointerType === 'mouse' ? 4 : 9) && !flyttet) return; flyttet = true; if (this.fri && this.kanFlyttes() && P.size === 1) { const { K } = start; this.frittKamera({ x: K.x - (p[0] - start.p[0]) / K.k, y: K.y + (p[1] - start.p[1]) / K.k, k: K.k }); }
    });
    const slipp = e => { if (!P.has(e.pointerId)) return; P.delete(e.pointerId); if (P.size < 2) klype = null; if (P.size) { start = { p: [...P.values()][0], K: { ...this.K } }; return; } if (e.type === 'pointerup' && start && !flyttet && this.d) { const r = this.ruter[0].rot, p = sted(e); if (p[0] >= 0 && p[1] >= 0 && p[0] <= r.clientWidth && p[1] <= r.clientHeight) this.trykk(p); } start = null; };
    addEventListener('pointerup', slipp); addEventListener('pointercancel', slipp); this.vedOpp = slipp;
    rot.addEventListener('wheel', e => { if (!this.fri || !this.d) return; e.preventDefault(); const p = sted(e), K = this.K; this.zoom(K.k * Math.exp(-klem(e.deltaY * (e.deltaMode ? 16 : 1), -120, 120) * .0032), p, K, p); this.vedZoom?.(); }, { passive: false });
  }
  trykk(p) { if (this.venterInn) { this.inn(); return; } if (this.v.skraa > .3 && this.scene?.fraSkraa) { this.scene.fraSkraa(this); return; } const q = this.prosent(...p); this.klikk?.(this.ruter[0], q); }
  helt() { return this.passe(this.hele ?? EUROPA, this.B, this.H); }
  kanFlyttes() { return this.K.k > this.helt().k * 1.04; }
  // Når kartet kan flyttes, tar det imot fingeren selv. Ellers ruller siden.
  merkFri() { const n = Boolean(this.fri && this.K && this.kanFlyttes()); if (n !== this.erFri) { this.erFri = n; this.ruter[0].rot.classList.toggle('vann-fri', n); } }
  zoom(k, p, K, til) { const a = this.helt(); k = klem(k, a.k, (this.maksK ?? 4) * this.stor); const x = K.x + (p[0] - this.B / 2) / K.k, y = K.y - (p[1] - this.H / 2) / K.k; this.frittKamera({ x: x - (til[0] - this.B / 2) / k, y: y + (til[1] - this.H / 2) / k, k }); }
  // Kartet kan ikke dras ut av Europa.
  frittKamera(K) { const a = this.helt(), b = this.hele ?? EUROPA, u = klem(Math.log(K.k / a.k) / .7, 0, 1), hx = this.B / 2 / K.k, hy = this.H / 2 / K.k, lim = (v, m, p0, p1, h) => p1 - p0 > 2 * h ? klem(v, p0 + h, p1 - h) : m; this.staa({ k: K.k, x: bl(a.x, lim(K.x, a.x, b[0] - 300, b[2] + 500, hx), u), y: bl(a.y, lim(K.y, a.y, b[1] - 150, b[3] + 150, hy), u) }); this.frittVed = performance.now(); if (rolig.matches) { clearTimeout(this.frittTid); this.frittTid = setTimeout(() => this.be(), 160); } } // uten bevegelse må det siste, fulle bildet bestilles
  // Posisjonen til et klikk (prosent av figuren) i km.
  fraProsent([u, v]) { return this.km(u / 100 * this.B, v / 100 * this.H); }
  // Stedet eleven har pekt på: [x, y] i km og målestokken da. Det lagres med svaret, så vurderingen blir den samme når kartet har flyttet seg eller oppgaven åpnes igjen.
  pekt(p) { const P = this.scene?.state?.pek; if (!P || P.p !== p) return [...this.fraProsent(p), this.K.k]; if (P.pk !== p) { P.km = this.fraProsent(p); P.k = this.K.k; P.pk = p; } return [...P.km, P.k]; }
  husk(p, navn, regn) { const P = this.scene?.state?.pek, H = P?.p === p ? P.husk ??= {} : {}; if (this.d && this.K) H[navn] = regn(...this.pekt(p)); return H[navn]; }
  dispose() { clearTimeout(this.frittTid); removeEventListener('pointermove', this.vedFlytt); removeEventListener('pointerup', this.vedOpp); removeEventListener('pointercancel', this.vedOpp); this.skygge?.slipp(); super.dispose(); }
}
export { hentJson };
