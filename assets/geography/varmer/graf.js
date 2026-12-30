// Linjediagram med årsviser, gjettepunkt og spredning mellom modellene.
import { faktorer, utbrudd } from './steg.js?v=2';
const NS = 'http://www.w3.org/2000/svg', FRA = 1880, TIL = 2025, SISTE = 2020;
export const tall = (v, n = 1) => (Math.abs(v) < .5 * 10 ** -n ? '' : v < 0 ? '−' : '+') + Math.abs(v).toFixed(n).replace('.', ',');
const el = (navn, attr = {}, ...barn) => { const n = document.createElementNS(NS, navn); for (const [k, v] of Object.entries(attr)) n.setAttribute(k, v); n.append(...barn); return n; };
const klem = (v, a, b) => Math.max(a, Math.min(b, v));

export class Graf {
  // paaAar(år): eleven peker på et år. paaGjett(verdi): eleven flytter gjettepunktet.
  constructor(svg, { paaAar, paaGjett, paaMaal }) {
    Object.assign(this, { svg, paaAar, paaGjett, paaMaal, lag: [], malt: [], aar: SISTE, ferdig: true, gjett: null, laast: false, utbrudd: false, malefram: false });
    new ResizeObserver(() => this.tegn()).observe(svg.parentElement);
    svg.addEventListener('pointermove', e => { if (this.drar) this.dra(e); else if (this.ferdig && !this.gjetter && e.pointerType === 'mouse') this.pek(e); });
    svg.addEventListener('pointerdown', e => {
      if (this.gjetter) { this.drar = true; svg.setPointerCapture(e.pointerId); this.dra(e); this.handtak?.focus({ preventScroll: true }); e.preventDefault(); }
      else if (this.ferdig) this.pek(e);
    });
    for (const n of ['pointerup', 'pointercancel']) svg.addEventListener(n, () => { this.drar = false; });
  }
  get gjetter() { return this.gjett !== null && !this.laast; }
  sett(tilstand) { Object.assign(this, tilstand); this.tegn(); }
  x(a) { return this.v + (a - FRA) / (TIL - FRA) * (this.b - this.v - this.h); }
  y(v) { return this.o + (this.maks - v) / (this.maks - this.min) * (this.H - this.o - this.n); }
  punkt(e) { const r = this.svg.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; }
  pek(e) { const [px] = this.punkt(e); this.paaAar(klem(Math.round(FRA + (px - this.v) / (this.b - this.v - this.h) * (TIL - FRA)), FRA, TIL)); }
  dra(e) { const [, py] = this.punkt(e); this.settGjett(this.maks - (py - this.o) / (this.H - this.o - this.n) * (this.maks - this.min)); }
  settGjett(v) { this.gjett = Math.round(klem(v, -1, 2.2) * 10) / 10; this.flyttHandtak(); this.paaGjett(this.gjett); }
  sti(verdier) { return verdier.map((v, i) => (i ? 'L' : 'M') + this.x(FRA + i).toFixed(1) + ' ' + this.y(v).toFixed(1)).join(''); }
  flate(lav, hoy) { return this.sti(hoy) + lav.map((v, i) => [v, i]).reverse().map(([v, i]) => 'L' + this.x(FRA + i).toFixed(1) + ' ' + this.y(v).toFixed(1)).join('') + 'Z'; }
  tegn() {
    const { svg } = this, r = svg.parentElement.getBoundingClientRect(); if (!r.width || !r.height) return;
    const smal = this.smal = r.width < 520; Object.assign(this, { b: r.width, H: r.height, v: 50, h: smal ? 12 : 136, o: 30, n: 26, min: -1.05, maks: 2.4 });
    svg.setAttribute('viewBox', `0 0 ${this.b} ${this.H}`); this.paaMaal(this.x(FRA), this.b - this.x(TIL)); const D = [];
    for (let v = -1; v <= 2.01; v += .5) D.push(el('line', { x1: this.v, x2: this.x(TIL), y1: this.y(v), y2: this.y(v), class: v ? 'rute' : 'null' }), el('text', { x: this.v - 8, y: this.y(v) + 4, class: 'akse', 'text-anchor': 'end' }, tall(v) === '0,0' ? '0' : tall(v)));
    for (const a of smal ? [1880, 1920, 1960, 2000] : [1880, 1900, 1920, 1940, 1960, 1980, 2000, 2020]) D.push(el('text', { x: this.x(a), y: this.H - 7, class: 'akse', 'text-anchor': 'middle' }, String(a)));
    D.push(el('text', { x: 2, y: 15, class: 'akse tittel' }, '°C varmere eller kaldere enn 1880–1910'));
    this.klipp = el('rect', { x: 0, y: 0, height: this.H }); D.push(el('defs', {}, el('clipPath', { id: 'fram' }, this.klipp)));
    const fram = el('g', { 'clip-path': 'url(#fram)' }), malt = el('path', { d: this.sti(this.malt), class: 'linje malt' });
    this.lag.forEach(l => { if (l.lav) fram.append(el('path', { d: this.flate(l.lav, l.hoy), class: 'spenn', style: `fill:var(${faktorer[l.id].farge})` })); });
    if (this.malefram) fram.append(malt); else D.push(malt);
    this.lag.forEach(l => fram.append(el('path', { d: this.sti(l.snitt), class: 'linje', style: `stroke:var(${faktorer[l.id].farge})` })));
    D.push(fram);
    this.merker = el('g'); D.push(this.merker);
    if (this.utbrudd) { const s = this.lag[0].snitt; utbrudd.forEach(([a, navn], i) => { const j = a - FRA, bunn = Math.min(...s.slice(j, j + 3)), tx = this.x(a + 1), ty = this.y(i % 3 === 1 ? -.78 : -.6); this.merker.append(el('g', { class: 'utbrudd', 'data-aar': a }, el('line', { x1: tx, x2: tx, y1: this.y(bunn) + 5, y2: ty - 13 }), el('text', { x: tx, y: ty, 'text-anchor': !i || smal && i === 2 ? 'start' : 'middle', dx: !i ? (smal ? -8 : -14) : smal && i === 2 ? -10 : 0 }, navn))); }); }
    this.ender = el('g'); this.viser = el('g', { class: 'viser' }); D.push(this.ender, this.viser);
    if (this.gjett !== null) {
      this.handtak = el('g', { class: 'gjett' + (this.laast ? ' laast' : ''), ...(this.laast ? {} : { tabindex: 0, role: 'slider', 'aria-label': 'Gjett temperaturen i 2020', 'aria-orientation': 'vertical', 'aria-valuemin': -1, 'aria-valuemax': 2.2 }) }); D.push(this.handtak); this.flyttHandtak();
      this.handtak.addEventListener('keydown', e => { const d = { ArrowUp: .1, ArrowRight: .1, ArrowDown: -.1, ArrowLeft: -.1, PageUp: .5, PageDown: -.5 }[e.key]; if (d && this.gjetter) { e.preventDefault(); this.settGjett(this.gjett + d); } });
    }
    svg.replaceChildren(...D); svg.classList.toggle('gjetter', this.gjetter); this.visAar();
  }
  flyttHandtak() {
    if (!this.handtak) return; const X = this.x(SISTE), Y = this.y(this.gjett), g = this.handtak; g.setAttribute('aria-valuenow', this.gjett); g.setAttribute('aria-valuetext', tall(this.gjett) + ' grader');
    if (this.laast) { g.replaceChildren(el('path', { d: `M${X} ${Y - 7}l7 7-7 7-7-7z` }), el('text', { x: X - 12, y: Y - 9, 'text-anchor': 'end' }, 'Du gjettet ' + tall(this.gjett))); return; }
    g.replaceChildren(el('path', { class: 'spor', d: `M${X} ${this.y(2.2)}V${this.y(-1)}` }), el('path', { class: 'strek', d: `M${this.x(1895)} ${this.y(0)}Q${this.x(1975)} ${this.y(0)} ${X} ${Y}` }), el('circle', { class: 'treff', cx: X, cy: Y, r: 26 }), el('circle', { cx: X, cy: Y, r: 12 }), el('path', { class: 'pil', d: `M${X - 3.6} ${Y - 2.5}l3.6-3.8 3.6 3.8M${X - 3.6} ${Y + 2.5}l3.6 3.8 3.6-3.8` }), el('text', { x: X - 21, y: Y - 11, 'text-anchor': 'end' }, tall(this.gjett) + ' °C'));
  }
  // Linjene er synlige fram til året når kjøringen spilles av, og hele når den er ferdig.
  visAar() {
    if (!this.klipp) return; const { aar } = this, til = this.gjetter ? FRA : this.ferdig ? TIL : aar; this.klipp.setAttribute('width', Math.max(0, this.x(til) + (this.ferdig ? 3 : 0)));
    this.merker.querySelectorAll('[data-aar]').forEach(g => g.classList.toggle('skjult', this.gjetter || !this.ferdig && +g.dataset.aar + 1 > aar));
    const V = [], E = [], i = Math.round(aar) - FRA; this.viser.replaceChildren(); this.ender.replaceChildren();
    const rader = [{ navn: 'Målt', farge: '--ink', s: this.malt, malt: true }, ...(this.gjetter ? [] : this.lag.map(l => ({ navn: faktorer[l.id].navn, farge: faktorer[l.id].farge, s: l.snitt })))];
    for (const q of rader) {
      const slutt = q.s.length - 1, k = this.ferdig || q.malt && !this.malefram ? slutt : Math.min(i, slutt), snitt = q.s.slice(Math.max(0, k - 4), k + 1).reduce((a, b) => a + b, 0) / Math.min(5, k + 1);
      E.push({ ...q, y: this.y(snitt), x: this.x(FRA + slutt) });
      if (!this.gjetter && (i <= slutt || this.smal)) V.push({ ...q, v: i <= slutt ? q.s[i] : null });
    }
    // I smale figurer står navnene ved tallene øverst, så de ikke ligger oppå kurvene.
    if (this.gjetter || this.ferdig && !this.smal) {
      E.sort((a, b) => a.y - b.y); if (!this.smal) { for (let k = 1; k < E.length; k++) if (E[k].y - E[k - 1].y < 17) E[k].y = E[k - 1].y + 17; }
      for (const e of E) this.ender.append(this.smal ? el('text', { x: this.x(TIL), y: Math.max(44, e.y - 30), class: 'ende', 'text-anchor': 'end' }, el('tspan', { style: `fill:var(${e.farge})` }, '● '), e.navn) : el('text', { x: this.x(TIL) + 8, y: e.y + 4.5, class: 'ende' }, el('tspan', { style: `fill:var(${e.farge})` }, '● '), e.navn));
    }
    if (this.gjetter || !V.length) return;
    const X = this.x(FRA + i); this.viser.append(el('line', { x1: X, x2: X, y1: this.o, y2: this.H - this.n }));
    V.forEach(q => q.v !== null && this.viser.append(el('circle', { cx: X, cy: this.y(q.v), r: 4.5, style: `fill:var(${q.farge})` })));
    const t = el('text', { y: this.o + 14, class: 'avles' }, el('tspan', { class: 'aarstall' }, String(FRA + i))); V.forEach(q => t.append(el('tspan', { x: 0, dy: 18 }, el('tspan', { style: `fill:var(${q.farge})` }, '● '), (q.v === null ? '–' : tall(q.v)) + (this.smal ? '  ' + q.navn : '')))); const hoyre = this.smal || X < this.v + 76, tx = this.smal ? this.v + 8 : hoyre ? X + 9 : X - 9; t.querySelectorAll('tspan[x]').forEach(s => s.setAttribute('x', tx)); t.setAttribute('x', tx); t.setAttribute('text-anchor', hoyre ? 'start' : 'end'); this.viser.append(t);
  }
  settAar(a) { this.aar = a; this.visAar(); }
}
