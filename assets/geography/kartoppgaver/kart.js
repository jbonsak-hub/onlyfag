// Terrengkart til oppgavene: zoom, punkter, linjer, profil, linjal og fasit tegnet rett i kartet.
// Posisjoner er prosent av kartet: [0, 0] er øverst til venstre, [100, 100] nederst til høyre.
import { Omland } from './omland.js?v=k9';
import { intro } from './intro.js?v=k9';

const V = 'k7';
const mappe = new URL('./kart/', import.meta.url);
export const url = navn => new URL(navn + '?v=' + V, mappe).href;
const NS = 'http://www.w3.org/2000/svg';

export function el(tag, attrs = {}, ...barn) {
  const node = document.createElement(tag);
  for (const [navn, verdi] of Object.entries(attrs)) if (verdi !== undefined && verdi !== false) node.setAttribute(navn, verdi === true ? '' : verdi);
  node.append(...barn.filter(b => b !== null && b !== undefined && b !== false));
  return node;
}
export const sv = (tag, attrs = {}, ...barn) => {
  const node = document.createElementNS(NS, tag);
  for (const [navn, verdi] of Object.entries(attrs)) node.setAttribute(navn, verdi);
  node.append(...barn);
  return node;
};
export const klem = (v, a, b) => Math.max(a, Math.min(b, v));

const lager = new Map();
function hent(navn, les) {
  if (!lager.has(navn)) {
    const lofte = fetch(url(navn)).then(svar => { if (!svar.ok) throw new Error('Kartdata mangler: ' + navn); return les(svar); });
    lofte.catch(() => lager.delete(navn));
    lager.set(navn, lofte);
  }
  return lager.get(navn);
}
export const hentJson = navn => hent(navn + '.json', svar => svar.json());

// Høydene ligger som gzip av delta-kodede heltall, rad for rad.
export async function hentHoyder(id) {
  const { hoyder: { w, h, e } } = await hentJson(id);
  return hent(id + '.bin', async svar => {
    const strom = (await svar.blob()).stream().pipeThrough(new DecompressionStream('gzip'));
    const byte = new Uint8Array(await new Response(strom).arrayBuffer());
    const n = w * h;
    const verdier = new Float32Array(n);
    for (let y = 0, i = 0; y < h; y++) {
      for (let x = 0, sum = 0; x < w; x++, i++) {
        sum += (byte[i] | byte[n + i] << 8) << 16 >> 16;
        verdier[i] = sum * e;
      }
    }
    return { w, h, verdier };
  });
}
export function hoydeVed({ w, h, verdier }, u, v) {
  const x = klem(u / 100 * w - .5, 0, w - 1.001), y = klem(v / 100 * h - .5, 0, h - 1.001);
  const i = Math.floor(x), j = Math.floor(y), p = x - i, q = y - j, a = j * w + i;
  return (verdier[a] * (1 - p) + verdier[a + 1] * p) * (1 - q) + (verdier[a + w] * (1 - p) + verdier[a + w + 1] * p) * q;
}

export const tall = (verdi, desimaler = 0) => verdi.toLocaleString('nb-NO', { minimumFractionDigits: desimaler, maximumFractionDigits: desimaler });
export function lengdetekst(km) {
  if (km < 1) return tall(Math.round(km * 1000)) + ' m';
  return tall(km < 10 ? Math.round(km * 10) / 10 : Math.round(km), km < 10 ? 1 : 0) + ' km';
}
const heltekst = km => Number.isInteger(km) ? tall(km) + ' km' : lengdetekst(km);

const grenser = {
  convergent: { farge: 'var(--kart-kollisjon)', navn: 'Kollisjonsgrense' },
  divergent: { farge: 'var(--kart-spredning)', navn: 'Spredningsgrense' },
  transform: { farge: 'var(--kart-glide)', navn: 'Glidegrense' },
  other: { farge: 'var(--kart-annen)', navn: 'Annen grense' },
};
const RAUMA = '#0b63d6', LAGEN = '#b3381d';
const skjelvfarge = d => d < 70 ? '#ffb347' : d < 300 ? '#ff5a4f' : '#7d2bd6';

class Rute {
  constructor(eier, spec, indeks) {
    this.eier = eier; this.id = spec.id; this.indeks = indeks; this.forhold = spec.forhold ?? 1.2;
    this.k = 1; this.x = 0; this.y = 0;
    if (spec.foto) { this.foto(spec); return; }
    // Ruta kan også vise et bilde (src) eller en tegning (tegn) i stedet for et kart.
    const flat = spec.src || spec.tegn;
    this.bilde = spec.tegn ? el('div', { class: 'kart-tegning' }, spec.tegn()) : el('img', { src: spec.src ?? url(spec.id + '.webp'), alt: '', draggable: 'false', decoding: 'async' });
    this.svg = sv('svg', { viewBox: '0 0 1000 ' + 1000 / this.forhold, 'aria-hidden': 'true' });
    this.under = sv('g'); this.over = sv('g'); this.svg.append(this.under, this.over);
    this.lag = el('div', { class: 'kart-lag' });
    this.innhold = el('div', { class: 'kart-innhold' }, this.bilde, this.svg, this.lag);
    this.rot = el('div', { class: 'kart-rute', style: 'aspect-ratio:' + this.forhold }, this.innhold);
    if (spec.navn) this.rot.append(el('span', { class: 'kart-navn' }, spec.navn));
    this.info = flat ? Promise.resolve({ b: spec.b ?? 1500, flat: true }) : hentJson(spec.id);
    this.info.then(d => { this.data = d; this.start(); this.skarpt(); this.malestokk(); }).catch(() => eier.feil());
    if (!eier.spec.fast && !eier.spec.ruter && !flat) this.omland = new Omland(this, url, el);
    this.minK = this.omland?.minK ?? 1;
    if (!eier.spec.fast) this.styring();
  }

  // Et fotografi eller utsiktsbilde i galleriet. Trykk åpner bildet stort, sammen med et kart over samme sted.
  foto(spec) {
    const sti = navn => new URL('./bilder/' + navn + '.webp?v=' + V, import.meta.url).href;
    this.erFoto = true; this.forhold = 1.5; this.info = Promise.resolve(null); this.minK = 1;
    this.bilde = el('img', { src: sti(spec.foto + '-l'), srcset: `${sti(spec.foto + '-l')} 640w, ${sti(spec.foto)} 1500w`, sizes: '(max-width: 48rem) 46vw, 28vw', alt: spec.alt ?? '', draggable: 'false', decoding: 'async' });
    this.svg = sv('svg', { viewBox: '0 0 1000 ' + 1000 / this.forhold, 'aria-hidden': 'true' });
    this.under = sv('g'); this.over = sv('g'); this.svg.append(this.under, this.over);
    this.lag = el('div', { class: 'kart-lag' });
    this.innhold = el('div', { class: 'kart-innhold' }, this.bilde, this.svg, this.lag);
    const knapp = storknapp('Se bilde ' + spec.navn + ' i stor utgave');
    this.rot = el('div', { class: 'kart-rute er-foto', style: 'aspect-ratio:' + this.forhold }, this.innhold, el('span', { class: 'kart-navn' }, spec.navn), knapp);
    const apne = () => visStort(this.eier.surface, { bilde: sti(spec.foto), alt: spec.alt, kreditt: spec.kreditt, tittel: this.eier.fasitnoder && spec.sted || (spec.navn.length > 1 ? spec.navn : 'Bilde ' + spec.navn), tekst: this.eier.fasitnoder && spec.tekst, kart: spec.id && { id: spec.id, jord: spec.jord, alt: 'Kart over det samme stedet.' } }, knapp);
    knapp.addEventListener('click', apne);
    this.rot.addEventListener('click', e => { if (e.target.closest('button')) return; const mal = this.rot.querySelector('.svar-mal.venter'); if (mal) mal.click(); else apne(); });
  }

  // Kartet starter langt ute når stedet skal introduseres, så eleven ser hvor i verden det er før zoomingen inn på den røde firkanten.
  start() {
    const km = this.eier.venter && this.eier.ute;
    if (!km || this.startet || !this.data || !this.rot.clientWidth || !this.omland) return;
    this.startet = true; this.zoom(klem(this.bredde() / km, this.minK, 1));
  }
  // Skarpere fliser legges over kartet når eleven zoomer inn.
  skarpt() {
    const d = this.data?.d, b = this.rot.clientWidth, h = this.rot.clientHeight;
    if (!d || !b) return;
    const trengs = b * this.k * Math.min(devicePixelRatio || 1, 2) > this.data.b * 1.1;
    if (!trengs) { if (this.fliser) this.flislag.hidden = true; return; }
    if (!this.fliser) { this.fliser = new Set(); this.flislag = el('div', { class: 'kart-overlegg' }); this.bilde.after(this.flislag); }
    this.flislag.hidden = false;
    for (let y = 0; y < d; y++) for (let x = 0; x < d; x++) {
      const v = this.x + x / d * b * this.k, o = this.y + y / d * h * this.k;
      if (this.fliser.has(y * d + x) || v > b || o > h || v + b * this.k / d < 0 || o + h * this.k / d < 0) continue;
      this.fliser.add(y * d + x);
      this.flislag.append(el('img', { src: url(`${this.id}-d${y}${x}.webp`), alt: '', draggable: 'false', decoding: 'async', style: `left:${x / d * 100}%;top:${y / d * 100}%;width:${100.06 / d}%;height:${100.06 / d}%` }));
    }
  }

  sy(v) { return v / 100 * 1000 / this.forhold; }
  geo([u, v]) {
    const { x: [x0, x1], y: [y0, y1] } = this.data;
    const x = x0 + u / 100 * (x1 - x0), y = y0 + v / 100 * (y1 - y0);
    return [x * 360 - 180, Math.atan(Math.sinh(Math.PI * (1 - 2 * y))) * 180 / Math.PI];
  }
  avstand(a, b) {
    if (this.data.flat) return Math.hypot(a[0] - b[0], (a[1] - b[1]) / this.forhold);
    const [l1, f1, l2, f2] = [...this.geo(a), ...this.geo(b)].map(g => g * Math.PI / 180);
    const s = Math.sin((f2 - f1) / 2) ** 2 + Math.cos(f1) * Math.cos(f2) * Math.sin((l2 - l1) / 2) ** 2;
    return 2 * 6371 * Math.asin(Math.sqrt(s));
  }
  bredde() {
    const { x: [x0, x1] } = this.data;
    return (x1 - x0) * 40075 * Math.cos(this.geo([50, 50])[1] * Math.PI / 180);
  }

  flytt() {
    if (this.eier.venter && !this.startet) this.start();
    const b = this.rot.clientWidth, h = this.rot.clientHeight;
    if (this.k < 1 && b) [this.x, this.y] = this.omland.klem(this.k, this.x, this.y, b, h);
    else { this.x = klem(this.x, b * (1 - this.k), 0); this.y = klem(this.y, h * (1 - this.k), 0); }
    this.innhold.style.transform = this.k === 1 ? '' : `translate(${this.x}px,${this.y}px) scale(${this.k})`;
    this.innhold.style.setProperty('--k', this.k);
    this.rot.classList.toggle('zoomet', this.k !== 1);
    this.omland?.flytt(); this.skarpt();
    this.eier.zoomet();
    this.malestokk();
  }
  zoom(faktor, px = this.rot.clientWidth / 2, py = this.rot.clientHeight / 2) {
    const k = klem(this.k * faktor, this.minK, this.eier.spec.maksZoom ?? (this.data?.d > 1 ? 3 * this.data.d : 5)), f = k / this.k;
    this.x = px - (px - this.x) * f; this.y = py - (py - this.y) * f; this.k = k;
    this.flytt();
  }
  nullstill() { this.k = 1; this.x = this.y = 0; this.flytt(); }
  // Knappene stopper alltid innom hele kartet. Utenfor kartet går de i større steg og glir mykt.
  steg(inn) {
    const til = inn ? (this.k < 1 ? Math.min(1, this.k * 2.4) : this.k * 1.6) : this.k > 1.01 ? Math.max(1, this.k / 1.6) : this.k / 2.4 < this.minK * 1.6 ? this.minK : this.k / 2.4;
    if (this.k >= 1 && til >= 1) this.zoom(til / this.k); else this.gli(til);
  }
  gli(til, ms = 420 + 260 * Math.abs(Math.log(til / this.k))) {
    const mal = klem(til, this.minK, 1), fra = this.k, start = performance.now(), nr = this.gliing = (this.gliing ?? 0) + 1;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) { this.zoom(mal / fra); if (mal === 1) this.nullstill(); return; }
    const bilde = na => {
      if (nr !== this.gliing) return;
      const t = klem((na - start) / ms, 0, 1), e = t * t * (3 - 2 * t);
      this.zoom(t === 1 ? mal / this.k : fra * (mal / fra) ** e / this.k);
      if (t < 1) requestAnimationFrame(bilde); else if (mal === 1) this.nullstill();
    };
    requestAnimationFrame(bilde);
  }
  prosent(hendelse) {
    const r = this.innhold.getBoundingClientRect();
    return [klem((hendelse.clientX - r.left) / r.width * 100, 0, 100), klem((hendelse.clientY - r.top) / r.height * 100, 0, 100)];
  }

  styring() {
    const fingre = new Map();
    let flyttet = 0, avstand = 0;
    const lokal = e => { const r = this.rot.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    this.rot.addEventListener('wheel', e => {
      if (this.eier.spec.maksZoom === 1 || e.deltaY > 0 && (this.k <= this.minK || this.k === 1 && !e.ctrlKey && kanRulle(this.rot))) return;
      e.preventDefault(); this.gliing = -1;
      this.zoom(Math.exp(-klem(e.deltaY, -120, 120) * .0022), ...lokal(e));
    }, { passive: false });
    this.rot.addEventListener('pointerdown', e => {
      if (e.target.closest('button, .kart-handtak') || e.button) return;
      fingre.set(e.pointerId, lokal(e)); flyttet = fingre.size > 1 ? 99 : 0;
      this.gliing = -1;
      if (this.k !== 1 || fingre.size > 1) this.rot.setPointerCapture(e.pointerId);
      if (fingre.size === 2) { const [a, b] = [...fingre.values()]; avstand = Math.hypot(a[0] - b[0], a[1] - b[1]); }
    });
    this.rot.addEventListener('pointermove', e => {
      const for_ = fingre.get(e.pointerId);
      if (!for_) return;
      const na = lokal(e);
      flyttet += Math.hypot(na[0] - for_[0], na[1] - for_[1]);
      fingre.set(e.pointerId, na);
      if (fingre.size === 2) {
        const [a, b] = [...fingre.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]);
        this.x += (na[0] - for_[0]) / 2; this.y += (na[1] - for_[1]) / 2;
        this.zoom(d / avstand, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2); avstand = d;
      } else if (this.k !== 1 && flyttet > 5) {
        this.x += na[0] - for_[0]; this.y += na[1] - for_[1]; this.flytt();
      }
    });
    const slipp = e => {
      const var_ = fingre.delete(e.pointerId);
      if (!var_ || e.type !== 'pointerup' || flyttet >= 8 || fingre.size) return;
      const r = this.innhold.getBoundingClientRect(), slakk = this.k < .6 ? 22 : 0;
      if (e.clientX < r.left - slakk || e.clientX > r.right + slakk || e.clientY < r.top - slakk || e.clientY > r.bottom + slakk) return;
      if (this.k < .6) this.eier.inn(); else this.eier.klikk?.(this, this.prosent(e));
    };
    this.rot.addEventListener('pointerup', slipp);
    this.rot.addEventListener('pointercancel', slipp);
  }

  // Tastatur: piltaster flytter trådkorset, Enter setter merket.
  tastatur() {
    if (this.rot.tabIndex === 0) return;
    let p = [50, 50];
    const kors = el('span', { class: 'kart-kors', 'aria-hidden': 'true', hidden: true });
    this.lag.append(kors);
    this.rot.tabIndex = 0;
    this.rot.setAttribute('role', 'application');
    this.rot.setAttribute('aria-label', 'Kart. Flytt trådkorset med piltastene og trykk Enter for å sette merket.');
    this.rot.addEventListener('keydown', e => {
      const steg = e.shiftKey ? 8 : 2, d = { ArrowLeft: [-steg, 0], ArrowRight: [steg, 0], ArrowUp: [0, -steg], ArrowDown: [0, steg] }[e.key];
      if (d) { p = [klem(p[0] + d[0], 0, 100), klem(p[1] + d[1], 0, 100)]; kors.hidden = false; plasser(kors, p); e.preventDefault(); }
      else if (e.key === 'Enter' && !kors.hidden) { this.eier.klikk?.(this, p); e.preventDefault(); }
    });
    this.rot.addEventListener('blur', () => { kors.hidden = true; });
  }

  malestokk() {
    if (!this.data || this.data.flat || !this.maal) return;
    const perPx = this.bredde() / this.rot.clientWidth / this.k;
    if (!Number.isFinite(perPx) || perPx <= 0) return;
    this.maal.hidden = perPx * this.rot.clientWidth > 8000; // målestokken varierer for mye med breddegraden
    const maks = perPx * 110, tier = 10 ** Math.floor(Math.log10(maks)), km = [5, 2, 1].map(n => n * tier).find(n => n <= maks);
    this.maal.style.width = km / perPx + 'px';
    this.maal.textContent = heltekst(km);
  }
}
let teller = 0;
const storknapp = navn => el('button', { type: 'button', class: 'kart-stort', 'aria-label': navn }, sv('svg', { viewBox: '0 0 16 16', 'aria-hidden': 'true' }, sv('path', { d: 'M9.5 2H14v4.5M14 2 9 7M6.5 14H2V9.5M2 14l5-5' })));

// Stort bilde i et eget vindu, med kart over samme sted når det finnes.
export function visStort(vert, { bilde, alt = '', tittel, tekst, kreditt, kart }, tilbake) {
  let terreng;
  const flate = el('div', { class: 'stor-flate' }), foto = el('img', { src: bilde, alt }), lukk = el('button', { type: 'button', class: 'stor-lukk', 'aria-label': 'Lukk' }, '×');
  const dialog = el('dialog', { class: 'stor-dialog', 'aria-label': tittel });
  const faner = kart ? ['Bilde', 'Kart'].map((navn, i) => { const k = el('button', { type: 'button' }, navn); k.addEventListener('click', () => vis(i)); return k; }) : [];
  const vis = i => {
    faner.forEach((k, n) => k.setAttribute('aria-pressed', String(n === i)));
    if (i) terreng ??= new Terrengkart(kart);
    flate.replaceChildren(i ? terreng.surface : foto); dialog.classList.toggle('viser-kart', i === 1);
  };
  dialog.append(el('div', { class: 'stor-topp' }, el('strong', {}, tittel), faner.length > 0 && el('div', { class: 'stor-faner', role: 'group', 'aria-label': 'Visning' }, ...faner), kreditt && el('span', { class: 'stor-kreditt' }, kreditt), lukk), flate, ...(tekst ? [el('p', { class: 'stor-tekst' }, tekst)] : []));
  vis(0); lukk.addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', e => { e.stopPropagation(); if (e.target === dialog) dialog.close(); });
  dialog.addEventListener('close', () => { terreng?.dispose(); dialog.remove(); tilbake?.focus({ preventScroll: true }); });
  vert.append(dialog); dialog.showModal();
}
const kanRulle = node => {
  for (let n = node.parentElement; n; n = n.parentElement) {
    const rot = n === document.scrollingElement;
    if (n.scrollHeight > n.clientHeight + 2 && (rot || /auto|scroll/.test(getComputedStyle(n).overflowY))) return true;
  }
  return false;
};
export const plasser = (node, [u, v]) => { node.style.left = u + '%'; node.style.top = v + '%'; };
// Plassen kan også være en funksjon av figuren, når figuren selv vet hvor ting er.
export const plassI = (kart, node, pos) => { if (typeof pos !== 'function') { plasser(node, pos); return pos; } const p = pos(kart); plasser(node, p); kart.bevegelige?.push([node, pos]); return p; };

// Profil: høyde langs en linje, eventuelt med jordskjelv i dypet.
export class Profil {
  constructor({ dyp = false, topp, bunn, enhet = 'm' } = {}) {
    this.valg = { dyp, topp, bunn, enhet };
    this.svg = sv('svg', { class: 'kart-profil', role: 'img', 'aria-label': 'Høydeprofil langs linja' });
    this.rot = el('div', { class: 'kart-strip' }, this.svg);
    this.maling = new ResizeObserver(() => this.tegn());
    this.maling.observe(this.rot);
    this.rot.addEventListener('pointermove', e => this.pek(e));
    this.rot.addEventListener('pointerleave', () => this.pek(null));
  }
  sett(serier) { this.serier = serier.filter(s => s.punkter?.length); this.tegn(); }
  tegn() {
    const W = this.rot.clientWidth, H = this.rot.clientHeight;
    if (!W || !H || !this.serier) return;
    const { dyp } = this.valg, v = dyp ? 56 : 46, o = dyp ? 12 : 20, n = 24, hoyre = 14, b = W - v - hoyre, h = H - o - n;
    this.svg.setAttribute('viewBox', `0 0 ${W} ${H}`); this.svg.replaceChildren();
    if (!this.serier.length) return;
    const L = Math.max(...this.serier.map(s => s.punkter.at(-1)[0]));
    let lav = Math.min(...this.serier.flatMap(s => s.punkter.map(p => p[1]))), hoy = Math.max(...this.serier.flatMap(s => s.punkter.map(p => p[1])));
    if (dyp) { lav = -dyp * 1000; hoy = 40000; }
    hoy = this.valg.topp ?? hoy; lav = this.valg.bunn ?? lav;
    const spenn = Math.max(hoy - lav, 1), steg = [2, 5, 10, 20, 50, 100, 200, 500, 1000, 2000, 4000, 5000, 100000, 200000].find(s => spenn / s <= (h > 210 ? 6 : 4.2)) ?? 200000;
    if (this.valg.topp === undefined && !dyp) { hoy += spenn * .08; lav -= spenn * .04; }
    const X = s => v + s / L * b, Y = m => o + (hoy - m) / (hoy - lav) * h;
    this.X = X; this.Y = Y; this.L = L; this.felt = { v, b, o, h };
    for (let m = Math.ceil(lav / steg) * steg || 0; m <= hoy; m += steg) {
      this.svg.append(sv('line', { x1: v, x2: W - hoyre, y1: Y(m), y2: Y(m), class: m === 0 ? 'null' : 'rute' }),
        tekst(v - 6, Y(m) + 4, dyp ? tall(Math.abs(m) / 1000) + (m ? ' km' : '') : tall(m), 'end'));
    }
    const kmsteg = [.02, .05, .1, .2, .5, 1, 2, 5, 10, 20, 50, 100, 200, 500, 1000].find(s => L / s <= Math.max(3, W / 90)) ?? 2000;
    for (let s = 0; s <= L + 1e-6; s += kmsteg) this.svg.append(tekst(X(s), H - 7, s === 0 ? '0' : heltekst(s), s === 0 ? 'start' : 'middle'));
    this.svg.append(tekst(v - 6, 11, dyp ? '' : 'moh.', 'end', 'enhet'));
    for (const serie of this.serier) {
      const p = serie.punkter;
      if (dyp) {
        const topplinje = p.map(([s, m]) => `${X(s).toFixed(1)},${(Y(0) - m / 1000 * 1.6).toFixed(1)}`);
        this.svg.append(sv('polygon', { points: `${X(0)},${Y(0) + 14} ${topplinje.join(' ')} ${X(L)},${Y(0) + 14}`, class: 'terreng' }));
        if (this.plate) {
          const { punkter, navn, ved } = this.plate;
          this.svg.append(sv('polyline', { points: punkter.map(([s, d]) => `${X(s).toFixed(1)},${Y(-d * 1000).toFixed(1)}`).join(' '), class: 'plate', style: `stroke-width:${(Y(-75000) - Y(0)).toFixed(1)}` }), tekst(X(ved[0]), Y(-ved[1] * 1000), navn, 'middle', 'navn'));
        }
        for (const [s, d] of serie.skjelv ?? []) this.svg.append(sv('circle', { cx: X(s), cy: Y(-d * 1000), r: 2.6, fill: skjelvfarge(d), class: 'skjelv' }));
        continue;
      }
      const linje = p.map(([s, m]) => `${X(s).toFixed(1)},${Y(m).toFixed(1)}`).join(' ');
      if (serie.hav) this.svg.append(sv('polygon', { points: `${X(0)},${Y(0)} ` + p.map(([s, m]) => `${X(s).toFixed(1)},${Y(Math.min(0, m)).toFixed(1)}`).join(' ') + ` ${X(L)},${Y(0)}`, class: 'vann' }));
      if (!serie.strek) this.svg.append(sv('polygon', { points: `${X(p[0][0])},${o + h} ${linje} ${X(p.at(-1)[0])},${o + h}`, class: 'terreng' }));
      this.svg.append(sv('polyline', { points: linje, class: 'kant', ...(serie.farge && { style: 'stroke:' + serie.farge }) }));
      if (serie.navn) this.svg.append(tekst(X(serie.navnVed ?? p.at(-1)[0] * .5), Y(p[Math.floor(p.length * .5)][1]) - (serie.loft ?? 10), serie.navn, 'middle', 'navn'));
    }
    if (this.tittel) this.svg.append(tekst(W - hoyre - 4, o + 12, this.tittel, 'end', 'navn'));
    if (this.ender) this.svg.append(tekst(v + 4, o + 12, this.ender[0], 'start', 'navn'), tekst(W - hoyre - 4, o + 12, this.ender[1], 'end', 'navn'));
    for (const [s, navn] of this.steder ?? []) this.svg.append(tekst(X(s), o + 12, navn, 'middle', 'navn'));
    for (const m of this.merker ?? []) this.svg.append(sv('line', { x1: X(m.s), x2: X(m.s), y1: o, y2: o + h, class: 'merke' }), tekst(X(m.s) + (m.hoyre ? -5 : 5), o + (m.ned ?? 12), m.tekst, m.hoyre ? 'end' : 'start', 'navn'));
    this.peker = sv('g', { class: 'peker', visibility: 'hidden' }, sv('line', { y1: o, y2: o + h }), sv('circle', { r: 4.5 }), tekst(0, 0, '', 'start', 'navn'));
    this.svg.append(this.peker);
  }
  pek(e) {
    if (!this.peker || !this.serier?.length || this.valg.dyp) return;
    if (!e) { this.peker.setAttribute('visibility', 'hidden'); this.vedPek?.(null); return; }
    const r = this.rot.getBoundingClientRect(), p = this.serier[0].punkter, s = klem((e.clientX - r.left - this.felt.v) / this.felt.b, 0, 1) * p.at(-1)[0];
    this.vis(s); this.vedPek?.(s / p.at(-1)[0]);
  }
  vis(s) {
    const p = this.serier[0].punkter, i = klem(p.findIndex(q => q[0] >= s), 0, p.length - 1), x = this.X(p[i][0]), y = this.Y(p[i][1]);
    const [l, c, t] = this.peker.children;
    l.setAttribute('x1', x); l.setAttribute('x2', x); c.setAttribute('cx', x); c.setAttribute('cy', y);
    t.textContent = tall(Math.round(p[i][1])) + ' m'; const h = x > this.felt.v + this.felt.b * .8;
    t.setAttribute('x', x + (h ? -8 : 8)); t.setAttribute('y', klem(y - 9, this.felt.o + 11, this.felt.o + this.felt.h - 4)); t.setAttribute('text-anchor', h ? 'end' : 'start');
    this.peker.setAttribute('visibility', 'visible');
  }
}
function tekst(x, y, innhold, anker = 'start', klasse = '') {
  const t = sv('text', { x, y, 'text-anchor': anker, class: klasse }); t.textContent = innhold; return t;
}

export class Terrengkart {
  constructor(spec) {
    this.spec = spec;
    [this.ute, this.introtekst] = spec.intro ?? (spec.ruter || !spec.id ? [] : intro[spec.id] ?? []);
    const liste = spec.ruter ?? [{ id: spec.id, src: spec.src, tegn: spec.tegn, forhold: spec.forhold }];
    this.ruter = liste.map((r, i) => new Rute(this, r, i));
    const kol = spec.kol ?? 1, rad = Math.ceil(liste.length / kol);
    this.flate = el('div', { class: 'kart-ruter', style: '--kol:' + kol }, ...this.ruter.map(r => r.rot));
    this.surface = el('figure', { class: 'kart-flate', style: `--forhold:${(spec.forhold ?? 1.2) * kol / rad}` }, this.flate);
    if (kol === 3) this.surface.classList.add('tre-kol', ...(rad === 1 ? ['en-rad'] : []));
    this.surface.setAttribute('aria-label', spec.alt ?? '');
    this.surface.setAttribute('role', 'group');
    if (liste.length === 1 && !spec.fast && spec.maksZoom !== 1) this.knapper();
    if (spec.linjal || spec.profil) this.tegnelinje();
    if (spec.elveprofil) this.elver();
    if (spec.hav) this.havglider();
    if (spec.skyv) this.skyveglider();
    if (spec.bilde) {
      const bilde = new URL('./utsikt/' + spec.bilde + '.webp?v=' + V, import.meta.url).href, knapp = storknapp('Se bildet i stor utgave');
      const ramme = el('div', { class: 'kart-utsikt' }, el('img', { src: bilde, alt: spec.bildeAlt ?? '' }), knapp);
      ramme.addEventListener('click', () => visStort(this.surface, { bilde, alt: spec.bildeAlt, tittel: 'Utsikten' }, knapp));
      this.kartdel = el('div', { class: 'kart-del' }, this.flate); this.surface.append(ramme, this.kartdel);
      this.surface.classList.add('med-utsikt');
    }
    if (spec.snitt) this.snittrute();
    this.svarnoder = [];
    this.punkter = (spec.punkter ?? []).map(p => this.punkt(p));
    for (const lag of spec.lag ?? []) this.tegnLag(lag, 'under');
    this.bunntekst();
    this.endring = new ResizeObserver(() => this.ruter.forEach(r => r.flytt()));
    this.endring.observe(this.flate);
  }

  feil() {
    if (this.surface.querySelector('.kart-feil')) return;
    this.flate.append(el('p', { class: 'kart-feil', role: 'status' }, 'Kartet kunne ikke lastes. Prøv å åpne deloppgaven på nytt.'));
  }

  knapper() {
    const r = this.ruter[0];
    r.maal = el('span', { class: 'kart-maal', 'aria-hidden': 'true' });
    const inn = el('button', { type: 'button', 'aria-label': 'Zoom inn' }, '+'), ut = el('button', { type: 'button', 'aria-label': 'Zoom ut' }, '−');
    this.hjem = el('button', { type: 'button', 'aria-label': 'Vis hele kartet', hidden: true }, '⌂');
    inn.addEventListener('click', () => r.steg(true)); ut.addEventListener('click', () => r.steg(false)); this.hjem.addEventListener('click', () => r.k < 1 ? this.inn() : r.nullstill());
    this.ut = ut;
    r.rot.append(r.maal, el('div', { class: 'kart-zoom', role: 'group', 'aria-label': 'Kartutsnitt' }, inn, ut, this.hjem));
  }
  zoomet() {
    if (!this.hjem) return;
    const { k, minK } = this.ruter[0];
    this.hjem.hidden = k === 1; this.ut.disabled = k <= minK * 1.001;
    if (this.verden) this.verden.textContent = k < .6 ? 'Zoom inn på firkanten' : 'Vis hvor i verden';
    if (this.venter && this.ruter[0].startet && k >= 1) { this.venter = false; this.vedInne?.(); }
  }
  // Introduksjonen: kartet ligger langt ute til eleven zoomer inn. `ferdig` kalles når kartet er inne, eller med en gang hvis det ikke går an å zoome ut.
  introduser(ferdig) {
    const r = this.ruter[0];
    if (!this.hjem || !this.ute || r.minK > .75) {
      if (!this.spec.intro) return ferdig();
      this.vedInne = ferdig; return 'uten zoom';
    }
    this.vedInne = ferdig;
    if (this.klar) return;
    this.venter = true; r.start();
    this.klar = r.info.then(() => { r.start(); return r.omland.last(); });
    this.klar.catch(() => { this.venter = false; this.vedInne(); });
  }
  // Én rolig bevegelse fra verden og inn til stedet. Kartene hentes først, så bildet ikke hakker underveis.
  async inn() {
    const r = this.ruter[0];
    if (!this.klar && this.vedInne) return this.vedInne();
    if (!this.venter) return r.gli(1);
    if (this.zoomerInn) return;
    this.zoomerInn = true; this.surface.classList.add('zoomer-inn');
    try { await r.info; } catch { return; }
    await Promise.race([this.klar, new Promise(videre => setTimeout(videre, 2500))]);
    if (this.venter) r.gli(1, 900 + 430 * Math.log(1 / r.k));
  }
  // Glir ut til et kart der byer og land har navn, og tilbake igjen.
  visVerden() {
    const r = this.ruter[0]; if (!r.data) return;
    r.gli(r.k < .6 ? 1 : Math.min(.4, r.bredde() / (this.ute ?? (r.bredde() > 300 ? 6000 : 1000))));
  }

  bunntekst() {
    const { jord, kilde } = this.spec, linje = el('figcaption', { class: 'kart-kilde' });
    if (jord) {
      const [lo, la, meter, tilt = 0, retning = 0] = jord;
      this.jord = el('a', { href: `https://earth.google.com/web/@${la},${lo},0a,${meter}d,35y,${retning}h,${tilt}t,0r`, target: '_blank', rel: 'noopener' }, 'Åpne i Google Earth', sv('svg', { class: 'kart-ut', viewBox: '0 0 12 12', 'aria-hidden': 'true' }, sv('path', { d: 'M3 9l6-6M4.2 3H9v4.8' })));
      this.jord.hidden = Boolean(this.spec.jordSkjult);
      linje.append(this.jord);
    }
    if (this.hjem && this.ruter[0].minK < .3) { this.verden = el('button', { type: 'button', class: 'kart-verden' }, 'Vis hvor i verden'); this.verden.addEventListener('click', () => this.visVerden()); linje.append(this.verden); }
    linje.append(el('a', { class: 'kart-credit', href: new URL('./KILDER.html', import.meta.url).href, target: '_blank', rel: 'noopener' }, kilde ?? 'Kilder'));
    (this.kartdel ?? this.surface).append(linje);
  }

  punkt({ pos, navn, r = 0, klasse = '', knapp, tittel }) {
    const node = el(knapp ? 'button' : 'span', { class: 'kart-punkt ' + klasse, ...(knapp && { type: 'button' }), title: tittel }, navn ?? '');
    plasser(node, pos); this.ruter[r].lag.append(node);
    return node;
  }

  // Fasitlag og faste lag: linjer, piler, flater, tekster, skjelv, plategrenser og dråper.
  async tegnLag(lag, hvor = 'over') {
    const rute = this.ruter[lag.r ?? 0], g = sv('g'), noder = [g];
    rute[hvor].append(g);
    this.fasitnoder?.push(...noder);
    const samle = node => { rute.lag.append(node); (hvor === 'over' ? this.fasitnoder : noder)?.push(node); return node; };
    const bane = pts => 'M' + pts.map(([u, v]) => (u * 10).toFixed(1) + ' ' + rute.sy(v).toFixed(1)).join('L');
    const strek = (d, farge, valg = {}) => g.append(sv('path', { d, class: 'halo', style: `stroke-width:${(valg.bredde ?? 3) + 3}` }),
      sv('path', { d, class: 'strek', style: `stroke:${farge};stroke-width:${valg.bredde ?? 3}${valg.stiplet ? ';stroke-dasharray:7 6' : ''}`, ...(valg.klasse && { pathLength: 1 }) }));
    const animer = () => g.lastChild.classList.add('drape');
    if (lag.grense) {
      const data = await rute.info.catch(() => null);
      if (!data || !g.isConnected) return;
      const [a, b, c, d] = lag.boks ?? [-5, -5, 105, 105];
      for (const [type, plater, pts] of data.grenser) {
        if (!lag.grense.includes(type) || lag.plater && plater !== lag.plater || !pts.some(([u, v]) => u >= a && v >= b && u <= c && v <= d)) continue;
        strek(bane(pts), lag.farge ?? grenser[type]?.farge ?? grenser.other.farge, { stiplet: type === 'transform' });
      }
    }
    if (lag.linje) strek(bane(lag.linje), lag.farge ?? 'var(--kart-fasit)', lag);
    if (lag.flate) g.append(sv('path', { d: bane(lag.flate) + 'Z', class: 'flate', style: lag.farge ? `stroke:${lag.farge};fill:${lag.farge}` : '' }));
    if (lag.sirkel) g.append(sv('circle', { cx: lag.sirkel[0] * 10, cy: rute.sy(lag.sirkel[1]), r: lag.sirkel[2] * 10, class: 'flate', style: lag.farge ? `stroke:${lag.farge};fill:${lag.farge}` : '' }));
    if (lag.blikk) {
      // Vifte som viser hva du ser fra et punkt: [u, v, retning i grader, lengde].
      const id = 'blikk' + ++teller, [u, v, retning, lengde] = lag.blikk, x = u * 10, y = rute.sy(v), r = lengde * 10, kant = t => { const a = (retning + t) * Math.PI / 180; return `${(x + Math.sin(a) * r).toFixed(1)} ${(y - Math.cos(a) * r).toFixed(1)}`; };
      g.append(sv('radialGradient', { id, class: 'blikk-farge' + (lag.riktig ? ' riktig' : ''), gradientUnits: 'userSpaceOnUse', cx: x, cy: y, r }, ...[[0, .8], [.55, .5], [1, 0]].map(([offset, a]) => sv('stop', { offset, 'stop-opacity': a }))));
      g.append(sv('path', { class: 'blikk', style: `fill:url(#${id})`, d: `M${x.toFixed(1)} ${y.toFixed(1)}L${kant(-24)}A${r} ${r} 0 0 1 ${kant(24)}Z` }));
    }
    if (lag.pil) {
      const [[u0, v0], [u1, v1]] = lag.pil, x0 = u0 * 10, y0 = rute.sy(v0), x1 = u1 * 10, y1 = rute.sy(v1), a = Math.atan2(y1 - y0, x1 - x0), s = lag.stor ?? 1;
      const p = (l, t) => `${(x1 + Math.cos(a) * l - Math.sin(a) * t).toFixed(1)} ${(y1 + Math.sin(a) * l + Math.cos(a) * t).toFixed(1)}`, L = Math.hypot(x1 - x0, y1 - y0);
      g.append(sv('path', { class: 'pil', d: `M${p(0, 0)}L${p(-34 * s, 21 * s)}L${p(-34 * s, 9 * s)}L${p(-L, 9 * s)}L${p(-L, -9 * s)}L${p(-34 * s, -9 * s)}L${p(-34 * s, -21 * s)}Z`, style: lag.farge ? 'fill:' + lag.farge : '' }));
    }
    if (lag.tekst) { const t = samle(el('span', { class: 'kart-tekst' + (lag.svak ? ' svak' : '') }, lag.tekst)); plasser(t, lag.pos); }
    if (lag.bildetekst) samle(el('p', { class: 'kart-bildetekst', style: 'margin:0' }, el('strong', {}, lag.bildetekst[0]), lag.bildetekst[1]));
    if (lag.topp) plasser(samle(el('span', { class: 'kart-topp', title: 'Toppen' })), lag.topp);
    if (lag.bilde) samle(el('img', { class: 'kart-overlegg', src: url(lag.bilde), alt: '' }));
    if (lag.felt || lag.elver) {
      const d = await hentJson('sornorge-vann').catch(() => null);
      if (!d || !g.isConnected) return;
      if (lag.elver) { strek(bane(d.elver.rauma.linje), RAUMA, { bredde: 4 }); strek(bane(d.elver.lagen.linje), LAGEN, { bredde: 4 }); }
      else {
        const felt = el('img', { class: 'kart-overlegg', src: url('sornorge-felt.webp'), alt: '' }); rute.svg.before(felt); this.fasitnoder?.push(felt);
        strek(bane(d.vannskille), '#ffe14d', { bredde: 3.5 });
        for (const vei of Object.values(d.drape)) { strek(bane(vei), 'var(--kart-vann)', { bredde: 3.5, klasse: 'drape' }); animer(); }
      }
    }
    if (lag.plate) {
      this.profil.plate = this.spec.profil.plate; if (this.profil.serier) this.profil.tegn();
      this.fasitnoder?.push({ remove: () => { this.profil.plate = null; this.profil.tegn(); } });
    }
    if (lag.drape) strek(bane(lag.drape), lag.farge ?? 'var(--kart-vann)', { bredde: 3.5, klasse: 'drape' }), animer();
    if (lag.skjelv) {
      const d = await hentJson(lag.skjelv + '-skjelv').catch(() => null);
      if (!d || !g.isConnected) return;
      const lerret = el('canvas', { class: 'kart-overlegg', width: 1500, height: Math.round(1500 / rute.forhold) }), c = lerret.getContext('2d');
      for (const [u, v, dybde] of d.kart.sort((a, b) => a[2] - b[2])) {
        c.beginPath(); c.arc(u * 15, v / 100 * lerret.height, dybde >= 300 ? 6 : 4.5, 0, 7); c.fillStyle = skjelvfarge(dybde); c.fill(); c.lineWidth = 1; c.strokeStyle = 'rgba(20,20,30,.55)'; c.stroke();
      }
      samle(lerret);
      const forklaring = el('ul', { class: 'kart-forklaring', 'aria-label': 'Skjelvdybde' }, ...[[30, 'under 70 km'], [100, '70–299 km'], [400, '300 km og dypere']].map(([n, t]) => el('li', {}, el('i', { style: 'background:' + skjelvfarge(n) }), t)));
      rute.rot.append(forklaring); (hvor === 'over' ? this.fasitnoder : noder)?.push(forklaring);
    }
  }

  fasit(vis, lag = []) {
    if (Boolean(this.fasitnoder) === Boolean(vis)) return;
    if (vis) { this.fasitnoder = []; for (const l of lag) this.tegnLag(l); }
    else { this.fasitnoder.forEach(n => n.remove()); this.fasitnoder = null; }
  }

  // Gjør kartet klart for neste deloppgave.
  rydd() {
    this.fasit(false);
    this.svarnoder.forEach(n => n.remove()); this.svarnoder = [];
    this.ruter.forEach(r => r.rot.classList.remove('kan-pekes'));
    this.klikk = this.ruter.length > 1 && this.linjeTil ? rute => this.linjeTil(rute.indeks) : null;
  }
  visJord() { if (this.jord) this.jord.hidden = false; }

  // Ferdige profiler under kartet, til oppgaver der de skal kobles til linjer i kartet.
  snittrute() {
    this.snittnoder = [];
    const rute = el('div', { class: 'kart-snitt' });
    const profiler = this.spec.snitt.map(() => {
      const profil = new Profil(); this.snittnoder.push(el('div', { class: 'kart-snittboks' }, profil.rot)); rute.append(this.snittnoder.at(-1)); return profil;
    });
    this.flate.after(rute); this.surface.classList.add('med-snitt');
    hentJson('snitt').then(d => this.spec.snitt.forEach((navn, i) => {
      const { punkter } = d[navn]; profiler[i].ender = ['Vest', 'Øst']; if (navn === 'himalaya') profiler[i].ender = ['Sør', 'Nord'];
      profiler[i].sett([{ punkter, hav: true }]);
    })).catch(() => this.feil());
    this.profiler = profiler;
  }

  // Linje med to håndtak: måler avstand og tegner profilen direkte.
  tegnelinje() {
    const s = this.spec.linjal ?? this.spec.profil, r = s.r ?? 0;
    this.linje = { r, a: [...s.fra], b: [...s.til] };
    const lag = sv('g'); let rute = this.ruter[r];
    const halo = sv('path', { class: 'halo', style: 'stroke-width:6' }), strek = sv('path', { class: 'strek', style: `stroke:var(--kart-linje);stroke-width:3` });
    lag.append(halo, strek); rute.svg.append(lag);
    const prikk = el('span', { class: 'kart-prikk', hidden: true }), etikett = el('span', { class: 'kart-lengde' });
    rute.lag.append(prikk); if (this.spec.linjal) rute.lag.append(etikett);
    if (s.strip !== false && !this.spec.linjal || this.spec.linjal?.strip) {
      this.profil = new Profil({ dyp: s.dyp, topp: s.topp, bunn: s.bunn }); this.flate.after(this.profil.rot); this.surface.classList.add(s.dyp ? 'med-dyp' : 'med-strip');
      if (s.fast) { this.profil.ender = s.ender; this.profil.steder = s.steder; }
      this.profil.vedPek = t => { prikk.hidden = t === null; if (t !== null) plasser(prikk, [this.linje.a[0] + (this.linje.b[0] - this.linje.a[0]) * t, this.linje.a[1] + (this.linje.b[1] - this.linje.a[1]) * t]); };
      this.strid = 0;
    }
    const oppdater = async () => {
      const { a, b } = this.linje, d = `M${a[0] * 10} ${rute.sy(a[1])}L${b[0] * 10} ${rute.sy(b[1])}`;
      halo.setAttribute('d', d); strek.setAttribute('d', d);
      if (!rute.data) await rute.info.catch(() => null);
      if (!rute.data) return;
      const km = rute.avstand(a, b); this.linje.km = km;
      if (this.spec.linjal) { etikett.textContent = lengdetekst(km); 
        // Etiketten står ved siden av linja, aldri under håndtakene.
        const dx = b[0] - a[0], dy = (b[1] - a[1]) / rute.forhold, l = Math.hypot(dx, dy) || 1, n = dx * dy > 0 || !dx ? [Math.abs(dy) / l, -Math.abs(dx) / l] : [-Math.abs(dy) / l, -Math.abs(dx) / l];
        plasser(etikett, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]);
        etikett.style.setProperty('--dx', n[0] * (etikett.offsetWidth / 2 + 16) + 'px'); etikett.style.setProperty('--dy', n[1] * (etikett.offsetHeight / 2 + 16) + 'px');
      }
      if (this.profil) {
        const merke = ++this.strid, id = rute.id, skjelv = s.dyp && await hentJson(id + '-skjelv').catch(() => null), H = await hentHoyder(id).catch(() => null);
        if (merke !== this.strid || !H) return;
        const N = 260, p = [];
        for (let i = 0; i <= N; i++) p.push([km * i / N, hoydeVed(H, a[0] + (b[0] - a[0]) * i / N, a[1] + (b[1] - a[1]) * i / N)]);
        this.linje.punkter = p;
        this.profil.sett([{ punkter: p, hav: s.hav, skjelv: skjelv?.snitt }]);
      }
    };
    const flytt = this.flyttLinje = (nr, p) => { this.linje[nr] = p; plasser(this.handtak[nr], p); oppdater(); };
    if (!s.fast) {
      this.handtak = {};
      for (const nr of ['a', 'b']) {
        const h = this.handtak[nr] = el('button', { type: 'button', class: 'kart-handtak', 'aria-label': `Endepunkt ${nr === 'a' ? 1 : 2}. Flytt med piltastene.` });
        plasser(h, this.linje[nr]); rute.lag.append(h);
        h.addEventListener('pointerdown', e => { h.setPointerCapture(e.pointerId); e.stopPropagation(); e.preventDefault(); h.focus({ preventScroll: true }); });
        h.addEventListener('pointermove', e => { if (h.hasPointerCapture(e.pointerId)) this.dra(nr, e); });
        h.addEventListener('keydown', e => {
          const n = e.shiftKey ? 3 : .5, d = { ArrowLeft: [-n, 0], ArrowRight: [n, 0], ArrowUp: [0, -n], ArrowDown: [0, n] }[e.key];
          if (!d) return; e.preventDefault(); const p = this.linje[nr]; flytt(nr, [klem(p[0] + d[0], 0, 100), klem(p[1] + d[1], 0, 100)]);
        });
      }
    } else if (s.ender) { this.punkt({ pos: s.fra, navn: s.ender[0], r }); this.punkt({ pos: s.til, navn: s.ender[1], r }); }
    // I et galleri viser et trykk på et kart eller bokstaven profilen der. Linja flyttes også når et håndtak dras inn i kartet.
    const visRute = i => { if (this.ruter.length > 1) this.ruter.forEach((q, n) => q.knapp?.setAttribute('aria-pressed', String(n === i))); if (this.profil && this.ruter.length > 1) this.profil.tittel = this.spec.ruter[i].navn; };
    if (this.ruter.length > 1) this.ruter.forEach((q, i) => {
      const navn = this.spec.ruter[i].navn;
      q.knapp = el('button', { type: 'button', class: 'kart-navn', 'aria-label': 'Vis høydeprofil for ' + navn }, navn);
      q.knapp.addEventListener('click', () => this.linjeTil(i)); q.rot.querySelector('.kart-navn').replaceWith(q.knapp); q.rot.classList.add('kan-velges');
    });
    visRute(r);
    this.dra = (nr, e) => {
      const ny = this.ruter.find(q => { const k = q.rot.getBoundingClientRect(); return e.clientX >= k.left && e.clientX <= k.right && e.clientY >= k.top && e.clientY <= k.bottom; });
      if (ny && ny !== rute) this.linjeTil(ny.indeks); else flytt(nr, rute.prosent(e));
    };
    this.linjeTil = i => {
      visRute(i); rute = this.ruter[i]; this.linje.r = i; rute.svg.append(lag); rute.lag.append(prikk, etikett, ...(this.handtak ? Object.values(this.handtak) : []));
      const [a, b] = s.per?.[i] ?? [this.linje.a, this.linje.b]; this.linje.a = [...a]; this.linje.b = [...b];
      if (this.handtak) { plasser(this.handtak.a, a); plasser(this.handtak.b, b); } oppdater();
    };
    oppdater();
  }

  elver() {
    this.profil = new Profil({ topp: 660, bunn: 0 }); this.flate.after(this.profil.rot); this.surface.classList.add('med-strip');
    hentJson('sornorge-vann').then(({ elver }) => {
      this.profil.sett([{ punkter: elver.lagen.punkter, strek: true, farge: LAGEN, navn: 'Gudbrandsdalslågen, Vorma og Glomma', loft: 22, navnVed: 285 }, { punkter: elver.rauma.punkter, strek: true, farge: RAUMA, navn: 'Rauma', navnVed: 62 }]);
    }).catch(() => this.feil());
  }

  // Havnivå: alt terreng under valgt høyde fylles med vann.
  havglider() {
    const s = this.spec.hav, rute = this.ruter[0], id = 'hav-' + Math.random().toString(36).slice(2, 7);
    const glider = el('input', { type: 'range', id, min: s.min, max: s.maks, step: s.steg ?? 5, value: s.start ?? s.min }), ut = el('output', { for: id });
    const lerret = el('canvas', { class: 'kart-overlegg' }); rute.svg.before(lerret);
    this.flate.after(el('div', { class: 'kart-glider' }, el('label', { for: id }, s.navn ?? 'Havnivå'), glider, ut)); this.surface.classList.add('med-glider');
    let H, venter = false;
    const tegn = () => {
      venter = false; const m = Number(glider.value); ut.textContent = tall(m) + ' m over dagens'; 
      if (!H) return;
      if (lerret.width !== H.w) { lerret.width = H.w; lerret.height = H.h; }
      const c = lerret.getContext('2d'), d = c.createImageData(H.w, H.h);
      if (m > s.min) for (let i = 0; i < H.w * H.h; i++) {
        const t = m - H.verdier[i];
        if (t > 0) { const f = Math.min(1, t / 90); d.data[4 * i] = 96 - 56 * f; d.data[4 * i + 1] = 160 - 58 * f; d.data[4 * i + 2] = 205 - 45 * f; d.data[4 * i + 3] = Math.min(1, t / 3) * (190 + 50 * f); }
      }
      c.putImageData(d, 0, 0);
    };
    glider.addEventListener('input', () => { if (!venter) { venter = true; requestAnimationFrame(tegn); } });
    this.settHav = m => { glider.value = m; glider.dispatchEvent(new Event('input')); };
    tegn(); hentHoyder(rute.id).then(h => { rute.H = H = h; tegn(); }).catch(() => this.feil());
  }

  // Skyver en plate tilbake langs en forhåndsberegnet rotasjon.
  skyveglider() {
    const s = this.spec.skyv, rute = this.ruter[0], id = 'skyv-' + Math.random().toString(36).slice(2, 7);
    const hull = el('img', { class: 'kart-overlegg', src: url(s.hull + '.webp'), alt: '', hidden: true }), brikke = el('img', { class: 'kart-overlegg kart-brikke', src: url(s.bilde + '.webp'), alt: '' });
    rute.svg.before(hull, brikke);
    const glider = el('input', { type: 'range', id, min: 0, max: 100, step: 1, value: 0, 'aria-label': s.navn });
    this.flate.after(el('div', { class: 'kart-glider' }, el('span', {}, s.venstre), glider, el('span', {}, s.hoyre))); this.surface.classList.add('med-glider');
    let M;
    const tegn = () => {
      const t = Number(glider.value) / 100; hull.hidden = t === 0;
      if (!M) return;
      const p = t * (M.length - 1), i = Math.min(M.length - 2, Math.floor(p)), f = p - i, m = M[i].map((v, n) => v * (1 - f) + M[i + 1][n] * f), b = rute.rot.clientWidth, h = rute.rot.clientHeight;
      // Matrisen er gitt i andeler av kartet; gjøres om til piksler.
      brikke.style.transform = `matrix(${m[0]},${m[1] * h / b},${m[2] * b / h},${m[3]},${m[4] * b},${m[5] * h})`;
    };
    glider.addEventListener('input', tegn);
    new ResizeObserver(tegn).observe(rute.rot);
    hentJson(s.data).then(d => { M = d.matriser; tegn(); }).catch(() => this.feil());
  }

  dispose() { this.endring.disconnect(); this.profil?.maling.disconnect(); this.profiler?.forEach(p => p.maling.disconnect()); }
  sendTheme() {}
}
