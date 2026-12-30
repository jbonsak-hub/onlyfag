// Diagrammer av måleserier. Hvert felt i en graf virker som en kartrute for svartypene: klikk, brikker og fasit bruker prosent av tegneflata.
import { el, klem, sv, tall } from '../kartoppgaver/kart.js?v=k7';

const FARGE = { t: 'var(--g-varm)', p: 'var(--g-vann)', c: 'var(--g-tre)', n: 'var(--g-noytral)' };
export const farge = f => FARGE[f] ?? f ?? FARGE.t;
export const MND = ['jan', 'feb', 'mars', 'april', 'mai', 'juni', 'juli', 'aug', 'sep', 'okt', 'nov', 'des'];
const fint = v => tall(v, Math.abs(v) < 10 && v % 1 ? Math.abs(v) < 1 ? 2 : 1 : 0).replace('-', '−');
const tekst = (x, y, innhold, anker = 'start', klasse = '') => { const t = sv('text', { x, y, 'text-anchor': anker, class: klasse }); t.textContent = innhold; return t; };

let nr = 0;
class Felt {
  constructor(graf, spec, indeks) {
    this.graf = graf; this.spec = spec; this.indeks = indeks; this.data = true; this.eier = graf.eier; this.info = Promise.resolve(true); this.k = 1; this.minK = 1;
    this.svg = sv('svg', { 'aria-hidden': 'true' }); this.lag = el('div', { class: 'graf-lag' }); this.over = sv('g');
    this.rot = el('div', { class: 'graf-felt', style: 'flex:' + (spec.del ?? 1) }, this.svg, this.lag);
    this.rot.addEventListener('click', e => { if (!e.target.closest('button') && this.kanPekes) this.eier.klikk?.(this, this.prosent(e)); });
    this.rot.addEventListener('pointermove', e => graf.pek(this.x(this.prosent(e)[0]), this)); this.rot.addEventListener('pointerleave', () => graf.pek(null));
  }
  get kanPekes() { return this.rot.classList.contains('kan-pekes'); }
  get forhold() { return this.B / this.H || 1; }
  // Omregning mellom verdier og prosent av tegneflata
  px(x) { const [a, b] = this.graf.x; return (x - a) / (b - a) * 100; }
  py(y) { const [a, b] = this.spec.y; return (b - y) / (b - a) * 100; }
  x(p) { const [a, b] = this.graf.x; return a + p / 100 * (b - a); }
  prosent(e) { const r = this.lag.getBoundingClientRect(); return [klem((e.clientX - r.left) / r.width * 100, 0, 100), klem((e.clientY - r.top) / r.height * 100, 0, 100)]; }
  avstand(a, b) { return Math.hypot(a[0] - b[0], a[1] - b[1]); }
  iX([a, b], p) { const x = this.x(p[0]); return x >= a && x <= b; }
  tastatur() {
    if (this.rot.tabIndex === 0) return;
    let p = 50; this.rot.tabIndex = 0; this.rot.setAttribute('role', 'application'); this.rot.setAttribute('aria-label', 'Diagram. Flytt streken med piltastene og trykk Enter for å sette merket.');
    this.rot.addEventListener('keydown', e => { const n = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (n) { p = klem(p + n * (e.shiftKey ? 8 : 1.5), 0, 100); this.graf.pek(this.x(p), this); e.preventDefault(); } else if (e.key === 'Enter') { this.eier.klikk?.(this, [p, 50]); e.preventDefault(); } });
    this.rot.addEventListener('blur', () => this.graf.pek(null));
  }
  tegn(venstre, sist) {
    const W = this.rot.clientWidth, H = this.rot.clientHeight, s = this.spec, X0 = venstre, o = s.navn || s.enhet ? 24 : 8, n = sist ? 21 : 7, hoyre = s.hoyre ?? 12;
    if (!W || H < 30) return;
    this.B = W - X0 - hoyre; this.H = H - o - n; const X = x => X0 + this.px(x) / 100 * this.B, Y = y => o + this.py(y) / 100 * this.H; this.X = X; this.Y = Y;
    this.svg.setAttribute('viewBox', `0 0 ${W} ${H}`); this.svg.replaceChildren(); this.lag.style.cssText = `left:${X0}px;top:${o}px;width:${this.B}px;height:${this.H}px`;
    const g = this.svg, [lav, hoy] = s.y;
    for (const b of s.baand ?? []) g.append(sv('rect', { x: X(b.x[0]), width: X(b.x[1]) - X(b.x[0]), y: o, height: this.H, class: 'baand', ...(b.farge && { style: 'fill:' + b.farge }) }));
    let steg = s.steg ?? [.05, .1, .2, .5, 1, 2, 5, 10, 20, 50, 100, 200, 500, 1000].find(q => (hoy - lav) / q <= Math.max(2, this.H / 30)) ?? 2000; while (this.H / ((hoy - lav) / steg) < 13) steg *= 2;
    if (s.akse !== false) for (let v = Math.ceil(lav / steg - 1e-9) * steg; v <= hoy + 1e-9; v += steg) g.append(sv('line', { x1: X0, x2: W - hoyre, y1: Y(v), y2: Y(v), class: Math.abs(v) < 1e-9 ? 'null' : 'rute' }), tekst(X0 - 6, Y(v) + 4, s.desimaler ? tall(v, s.desimaler) : fint(Math.round(v * 100) / 100 || 0), 'end'));
    const { merker = [], loddrett } = this.graf.spec.x, smal = this.B / Math.max(1, merker.length) < 34;
    // Lange navn på aksen: hopp over dem som ville kollidert, men behold den første og den siste.
    const bredde = t => t.length * 6.2, midt = (v, t) => klem(X(v), X0 + (t.length > 3 ? 8 : 2), W - Math.max(14, t.length > 5 ? bredde(t) / 2 + 2 : 0)), plass = (v, t) => { const m = midt(v, t); return [m - bredde(t) / 2, m + bredde(t) / 2]; }, siste = merker.length > 1 ? plass(...merker.at(-1))[0] : Infinity; let hittil = -Infinity;
    const faarPlass = (v, t, i) => { const [a, b] = plass(v, t); if (a < hittil + 7 || i && i < merker.length - 1 && b > siste - 7) return false; hittil = b; return true; };
    merker.forEach(([v, t], i) => { if (loddrett) g.append(sv('line', { x1: X(v), x2: X(v), y1: o, y2: o + this.H, class: 'rute' })); if (sist && (!smal || i % Math.ceil(34 / (this.B / merker.length)) === 0) && (t.length < 4 || faarPlass(v, t, i))) g.append(tekst(midt(v, t), H - 6, t, 'middle')); });
    if (s.enhet) g.append(tekst(X0 - 6, 11, s.enhet, 'end', 'enhet')); if (s.navn) g.append(tekst(X0 + 2, 12, s.navn, 'start', 'navn'));
    const klipp = 'klipp' + ++nr, inne = sv('g', { 'clip-path': `url(#${klipp})` }), navn = sv('g'); this.navn = navn; g.append(sv('clipPath', { id: klipp }, sv('rect', { x: X0 - 3, y: 0, width: this.B + 6, height: H })), inne, navn);
    this.over = sv('g'); for (const q of s.serier) this.serie(q, inne); g.append(this.over);
    for (const l of s.linjer ?? []) this.linje(l, g);
    (s.forklaring ?? []).forEach(([f, t], i) => g.append(sv('rect', { x: X0 + 12, y: o + 12 + i * 22, width: 12, height: 12, rx: 3, style: 'fill:' + farge(f) }), tekst(X0 + 31, o + 22.5 + i * 22, t, 'start', 'navn halo')));
    this.graf.fasitlag?.forEach(l => (l.r ?? 0) === this.indeks && this.merk(l));
    this.peker = sv('g', { class: 'peker', visibility: 'hidden' }, sv('line', { y1: o, y2: o + this.H })); g.append(this.peker); this.tidspeker = sv('line', { class: 'tid', y1: o, y2: o + this.H, visibility: 'hidden' }); g.append(this.tidspeker);
    this.rot.classList.toggle('lav', this.H < 60);
  }
  serie(q, g) {
    const { X, Y } = this, [xa, xb] = this.graf.x, b = q.type ? 0 : Infinity, d = (q.data ?? []).filter(p => p[1] !== null && p[1] !== undefined && p[0] >= xa - b && p[0] <= xb + b), f = farge(q.farge);
    if (q.type === 'soyle') { const b = Math.max(1.5, this.B / (this.graf.x[1] - this.graf.x[0]) * (q.bredde ?? .72)), nul = Y(Math.max(0, this.spec.y[0])); for (const [x, y, c] of d) { const h = nul - Y(y), r = Math.min(3, b / 3, Math.abs(h)); if (h) g.append(sv('path', { class: 'soyle', style: 'fill:' + farge(c ?? q.farge), d: `M${X(x) - b / 2} ${nul}v${-(h - r)}q0 ${-r} ${r} ${-r}h${b - 2 * r}q${r} 0 ${r} ${r}v${h - r}z` })); } }
    else if (q.type === 'vind') for (const [x, , r, v] of d.map(p => [p[0], 0, p[1], p[2]])) { const y = this.svg.viewBox.baseVal.height / 2, s = q.stor ?? 1; g.append(sv('path', { class: 'vindpil', d: 'M0 -8L0 8M-4 3L0 8L4 3', transform: `translate(${X(x)} ${this.Y(this.spec.y[0]) - this.H / 2}) rotate(${r}) scale(${klem((v ?? 5) / 8, .75, 1.6) * s})`, 'data-y': y })); }
    else if (q.type === 'prikk') for (const [x, y] of d) g.append(sv('circle', { cx: X(x), cy: Y(y), r: q.r ?? 3.4, class: 'prikk', style: 'fill:' + f }));
    else {
      const maks = q.hull ?? Infinity; let bane = ''; d.forEach(([x, y], i) => { bane += (i && x - d[i - 1][0] <= maks ? 'L' : 'M') + X(x).toFixed(1) + ' ' + Y(y).toFixed(1); });
      if (q.flate) g.append(sv('path', { d: bane + `L${X(d.at(-1)[0])} ${Y(this.spec.y[0])}L${X(d[0][0])} ${Y(this.spec.y[0])}Z`, class: 'areal', style: 'fill:' + f }));
      g.append(sv('path', { d: bane, class: 'linje', style: `stroke:${f};stroke-width:${q.tykk ?? 2.2}${q.stiplet ? ';stroke-dasharray:6 5' : ''}` })); if (q.punkt) for (const [x, y] of d) g.append(sv('circle', { cx: X(x), cy: Y(y), r: 3, class: 'prikk', style: 'fill:' + f }));
    }
    if (q.navn && q.ved !== undefined) { const p = d.reduce((a, b) => Math.abs(b[0] - q.ved) < Math.abs(a[0] - q.ved) ? b : a); this.navn.append(tekst(X(p[0]), Y(p[1]) - (q.loft ?? 9), q.navn, q.anker ?? 'middle', 'navn halo')); }
  }
  linje(l, g) {
    const { X, Y } = this, x0 = X(this.graf.x[0]), x1 = X(this.graf.x[1]);
    if (l.y !== undefined) { const a = l.x ? X(l.x[0]) : x0, b = l.x ? X(l.x[1]) : x1; g.append(sv('line', { x1: a, x2: b, y1: Y(l.y), y2: Y(l.y), class: 'merke', style: l.farge ? 'stroke:' + farge(l.farge) : '' })); if (l.tekst) g.append(tekst(l.anker === 'start' ? a + 4 : l.anker === 'middle' ? (a + b) / 2 : b - 4, Y(l.y) + (l.under ? 15 : -6), l.tekst, l.anker ?? 'end', 'navn halo')); }
    else { const h = X(l.x) > x0 + this.B * .72; g.append(sv('line', { x1: X(l.x), x2: X(l.x), y1: this.Y(this.spec.y[1]), y2: this.Y(this.spec.y[0]), class: 'merke' })); if (l.tekst) g.append(tekst(X(l.x) + (h ? -5 : 5), this.Y(this.spec.y[1]) + (l.ned ?? 12), l.tekst, h ? 'end' : 'start', 'navn halo')); }
  }
  merk(l) {
    if (l.serie) this.serie(l.serie, this.over);
    if (l.x && Array.isArray(l.x) && l.y === undefined) { const a = this.X(l.x[0]), b = this.X(l.x[1]); this.over.append(sv('rect', { x: a, width: b - a, y: this.Y(this.spec.y[1]), height: this.H, class: 'fasitbaand' })); if (l.tekst) this.over.append(tekst(klem((a + b) / 2, this.X(this.graf.x[0]) + l.tekst.length * 3.6, this.X(this.graf.x[1]) - l.tekst.length * 3.6), this.Y(this.spec.y[1]) + (l.ned ?? 14), l.tekst, 'middle', 'navn halo')); }
    else if (l.x !== undefined || l.y !== undefined) this.linje(l, this.over);
    if (l.pil) { const [[a, b], [c, d]] = l.pil, x0 = this.X(a), y0 = this.Y(b), x1 = this.X(c), y1 = this.Y(d), v = Math.atan2(y1 - y0, x1 - x0), h = t => `${x1 - Math.cos(v + t) * 9} ${y1 - Math.sin(v + t) * 9}`; this.over.append(sv('path', { class: 'fasitpil', d: `M${x0} ${y0}L${x1} ${y1}M${h(.5)}L${x1} ${y1}L${h(-.5)}` })); if (l.navn) this.over.append(tekst(x0 + (l.dx ?? 0), y0 + (l.dy ?? -5), l.navn, l.anker ?? 'middle', 'navn halo')); }
  }
  vis(x) { const s = x === null || x < this.graf.x[0] || x > this.graf.x[1]; this.peker?.setAttribute('visibility', s ? 'hidden' : 'visible'); if (!s && this.X) for (const k of ['x1', 'x2']) this.peker.firstChild.setAttribute(k, this.X(x)); }
  visTid(x) { if (!this.tidspeker || !this.X) return; const s = x < this.graf.x[0] || x > this.graf.x[1]; this.tidspeker.setAttribute('visibility', s ? 'hidden' : 'visible'); for (const k of ['x1', 'x2']) this.tidspeker.setAttribute(k, this.X(x)); }
}

// spec: { navn, x: { min, maks, merker, les }, felt: [{ y, enhet, navn, serier, linjer, baand, del }] }
export class Graf {
  constructor(spec, eier, forste = 0) {
    this.spec = spec; this.eier = eier; this.forste = forste; this.x = [spec.x.min, spec.x.maks];
    this.felt = spec.felt.map((f, i) => new Felt(this, f, forste + i));
    this.avles = el('div', { class: 'graf-avles', hidden: true, 'aria-hidden': 'true' });
    this.rot = el('div', { class: 'graf' }, spec.navn && el('strong', { class: 'graf-navn' }, spec.navn), ...this.felt.map(f => f.rot), this.avles);
    this.maling = new ResizeObserver(() => this.tegn()); this.maling.observe(this.rot);
  }
  get marg() { return this.spec.marg ?? Math.max(30, ...this.felt.map(f => f.spec.akse === false ? 0 : Math.max(...f.spec.y.map(v => fint(v).length)) * 7.2 + 12, ...this.felt.map(f => (f.spec.enhet?.length ?? 0) * 7 + 10))); }
  tegn() { const m = this.marg; this.felt.forEach((f, i) => f.tegn(m, i === this.felt.length - 1)); if (this.tid !== undefined) this.settTid(this.tid); }
  sett(i, endring) { Object.assign(this.felt[i].spec, endring); this.tegn(); }
  fasit(lag) { this.fasitlag = lag; this.tegn(); }
  settTid(x) { this.tid = x; this.felt.forEach(f => f.visTid(x)); }
  pek(x, felt) {
    const kart = x === null || !this.spec.x.les; this.felt.forEach(f => f.vis(x));
    this.avles.hidden = kart; if (kart) return;
    const rader = this.felt.flatMap(f => f.spec.serier.filter(s => s.les !== false).map(s => { const d = (s.data ?? []).filter(p => p[1] !== null && p[1] !== undefined); if (!d.length) return null; const p = d.reduce((a, b) => Math.abs(b[0] - x) < Math.abs(a[0] - x) ? b : a); return { p, s, f }; })).filter(Boolean);
    if (!rader.length) { this.avles.hidden = true; return; }
    const naer = rader.reduce((a, b) => Math.abs(b.p[0] - x) < Math.abs(a.p[0] - x) ? b : a).p[0]; this.felt.forEach(f => f.vis(naer));
    this.avles.replaceChildren(el('b', {}, this.spec.x.les(naer)), ...rader.filter(r => Math.abs(r.p[0] - naer) <= (this.spec.x.slakk ?? .6)).map(r => el('span', {}, el('i', { style: 'background:' + farge(r.s.farge) }), r.s.type === 'vind' ? 'Vind fra ' + himmelretning(r.p[1]) + (r.p[2] ? ', ' + tall(r.p[2]) + ' m/s' : '') : (r.s.lesnavn ? r.s.lesnavn + ' ' : '') + (r.f.spec.desimaler ? tall(r.p[1], r.f.spec.desimaler + 1) : fint(r.p[1])) + ' ' + (r.f.spec.enhet ?? ''))));
    const v = this.felt[0].X(naer), h = v > this.rot.clientWidth * .6; this.avles.style.left = v + (h ? -10 : 10) + 'px'; this.avles.classList.toggle('mot-venstre', h); this.avles.style.top = (felt?.rot.offsetTop ?? 0) + 22 + 'px';
  }
  rydd() { this.maling.disconnect(); }
}
export const himmelretning = g => ['nord', 'nordøst', 'øst', 'sørøst', 'sør', 'sørvest', 'vest', 'nordvest'][Math.round(g / 45) % 8];

// Klimadiagram: temperatur øverst og nedbør nederst, med felles måneder.
export function klimadiagram(k, { navn, t = [-40, 40], p = [0, 400], steg = [20, 200] } = {}) {
  return { navn, x: { min: -.5, maks: 11.5, merker: MND.map((m, i) => [i, m[0].toUpperCase()]), les: i => MND[i][0].toUpperCase() + MND[i].slice(1) },
    felt: [...(k.t && t ? [{ y: t, steg: steg[0], enhet: '°C', serier: [{ data: k.t.map((v, i) => [i, v]), farge: 't' }] }] : []), ...(k.p && p ? [{ y: p, steg: steg[1], enhet: 'mm', serier: [{ type: 'soyle', data: k.p.map((v, i) => [i, v]), farge: 'p' }] }] : [])] };
}
