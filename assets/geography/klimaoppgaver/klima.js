// Figurene i oppgavene til vær og klima: værkart med tid, bilder, tegninger og diagrammer.
import { Terrengkart, el, klem, plasser, sv, tall } from '../kartoppgaver/kart.js?v=k7';
import { p } from '../kartoppgaver/utsnitt.js?v=k7';
import { Feltlag, V, hentData } from './felt.js?v=v3';
import { Graf } from './graf.js?v=v3';

export const bilde = navn => new URL('./bilder/' + navn + '.webp?v=' + V, import.meta.url).href;
const kilder = new URL('./KILDER.html', import.meta.url).href;
const spillikon = () => sv('svg', { viewBox: '0 0 16 16', 'aria-hidden': 'true' }, sv('path', { class: 'spill', d: 'M4 2.5v11l9-5.5z' }), sv('path', { class: 'pause', d: 'M4 2.5h3v11H4zM9 2.5h3v11H9z' }));
export const tidtekst = iso => { const d = new Date(iso + ':00Z'), del = Object.fromEntries(new Intl.DateTimeFormat('nb-NO', { timeZone: 'Europe/Oslo', day: 'numeric', month: 'long', hour: '2-digit', hourCycle: 'h23' }).formatToParts(d).map(x => [x.type, x.value])); return `${del.day}. ${del.month} kl. ${del.hour}`; };

// Glider under figuren. `tid` gir i tillegg en spill av-knapp.
class Glider {
  constructor(figur, s) {
    this.figur = figur; this.s = s; const id = 'klima-' + Math.random().toString(36).slice(2, 8);
    this.felt = el('input', { type: 'range', id, min: s.min ?? 0, max: s.maks, step: s.steg ?? (s.spill ? .1 : 1), value: s.start ?? s.min ?? 0, 'aria-label': s.navn ?? 'Tid' }); this.ut = el('output', { for: id });
    this.node = el('div', { class: 'kart-glider klima-glider' }, s.spill && this.spillknapp(), s.navn && el('label', { for: id }, s.navn), this.felt, this.ut);
    this.felt.addEventListener('input', () => { this.stopp(); this.oppdater(true); });
  }
  get verdi() { return Number(this.felt.value); }
  sett(v, bruker = false) { this.felt.value = v; this.oppdater(bruker); }
  oppdater(bruker) { const v = this.verdi; const t = this.s.les?.(v) ?? ''; this.ut.textContent = t; this.felt.setAttribute('aria-valuetext', t); this.s.ved?.(this.figur, v); if (bruker) this.figur.vedVerdi?.(v); }
  spillknapp() {
    this.knapp = el('button', { type: 'button', class: 'klima-spill', 'aria-label': 'Spill av', 'aria-pressed': 'false' }, spillikon());
    this.knapp.addEventListener('click', () => this.gar ? this.stopp() : this.gaa()); return this.knapp;
  }
  gaa() {
    const maks = Number(this.felt.max), fart = maks / (this.s.sekunder ?? 7); let sist = performance.now(), v = this.verdi >= maks - .01 ? Number(this.felt.min) : this.verdi; this.gar = true; this.knapp.setAttribute('aria-pressed', 'true'); this.knapp.setAttribute('aria-label', 'Pause');
    const bilde = na => { if (!this.gar || !this.node.isConnected) return; v = Math.min(maks, v + (na - sist) / 1000 * fart); sist = na; this.sett(v, true); if (v >= maks) this.stopp(); else requestAnimationFrame(bilde); }; requestAnimationFrame(bilde);
  }
  stopp() { if (!this.gar) return; this.gar = false; this.knapp.setAttribute('aria-pressed', 'false'); this.knapp.setAttribute('aria-label', 'Spill av'); }
}

export class Klimafigur extends Terrengkart {
  constructor(spec) {
    super({ maksZoom: spec.tegn ? 1 : 6, kilde: 'Kilder', ...spec });
    this.flatenavn = spec.tegn ? 'tegningen' : spec.src ? 'bildet' : 'kartet';
    this.surface.classList.add('klimafigur'); this.surface.classList.toggle('dempet', spec.dempet ?? Boolean(spec.vaer)); this.surface.classList.toggle('lyst', Boolean(spec.lyst));
    const kreditt = this.surface.querySelector('.kart-credit'); kreditt.href = spec.kildelenke ?? kilder;
    if (spec.vaer) { this.vaer = this.nyttFelt(spec.vaer); if (spec.vaer.farge && spec.vaer.visSkala !== false) this.surface.querySelector('.kart-kilde').prepend(this.vaer.skala()); }
    const s = spec.tid ? { spill: true, ...spec.tid } : spec.glider;
    if (s) {
      if (spec.tid) { const les = s.les; Object.assign(s, { maks: s.maks ?? 1, les: v => les ? les(v) : this.vaer?.d ? this.tidtekst(v) : '', ved: (f, v) => { this.felter?.forEach(q => q.sett(v)); this.graf?.settTid(spec.graf.tid ? spec.graf.tid(v) : v); spec.tid.ved?.(this, v); } }); }
      this.glider = new Glider(this, s); this.flate.after(this.glider.node); this.surface.classList.add('med-glider');
      if (spec.tid && this.vaer) this.vaer.klar.then(() => { if (!spec.tid.maks) this.glider.felt.max = this.vaer.antall - 1; this.glider.sett(spec.tid.start ?? 0); }).catch(() => {}); else this.glider.oppdater();
    }
    if (spec.graf) { this.graf = new Graf(spec.graf, this); (this.glider?.node ?? this.flate).after(el('div', { class: 'klima-strip' }, this.graf.rot)); this.surface.classList.add('med-strip'); if (this.glider) this.glider.oppdater(); }
    if (spec.drivere) this.drivere(spec.drivere);
  }
  tidtekst(v) { const t = this.vaer.d.tid, a = t[Math.round(v)]; if (!/^\d{4}-/.test(a)) return a; const d = new Date(new Date(t[0] + ':00Z').getTime() + v * (new Date(t[1] + ':00Z') - new Date(t[0] + ':00Z'))); return tidtekst(d.toISOString().slice(0, 13)); }
  nyttFelt(spec, rute = this.ruter[spec.r ?? 0]) { const f = new Feltlag(rute, spec, this); (this.felter ??= []).push(f); return f; }
  settVerdi(v) { this.glider?.stopp(); this.glider?.sett(v); if (!this.glider) this.settHav?.(v); }
  async tegnLag(lag, hvor = 'over') {
    if (lag.vaer) {
      const f = this.nyttFelt(lag.vaer), linje = this.surface.querySelector('.kart-kilde'), sk = linje && lag.vaer.farge && !this.surface.querySelector('.klima-skala') && f.skala(); if (sk) linje.prepend(sk);
      this.fasitnoder?.push({ remove: () => { f.rydd(); this.felter = this.felter.filter(q => q !== f); for (const n of [f.lerret, f.vindlerret, f.iso, f.isonavn, sk]) if (n) n.remove(); } }); return;
    }
    if (lag.verdi !== undefined) { this.settVerdi(lag.verdi); return; }
    if (lag.orkaner) return this.orkaner(lag, hvor);
    return super.tegnLag(lag, hvor);
  }
  fasit(vis, lag = []) {
    super.fasit(vis, lag.filter(l => !l.graf)); this.surface.classList.toggle('viser-fasit', Boolean(vis));
    if (this.graf && Boolean(this.graf.fasitlag) !== Boolean(vis)) this.graf.fasit(vis ? lag.filter(l => l.graf) : null);
  }
  rydd() { super.rydd(); this.vedVerdi = null; }
  // Orkanbaner: én linje per orkan, tykkere jo lavere trykket er. Prikken viser hvor den ble dannet.
  async orkaner({ orkaner, navn = [] }, hvor) {
    const rute = this.ruter[0], g = sv('g', { class: 'orkaner' }); rute[hvor].append(g); this.fasitnoder?.push(g);
    const [data] = await Promise.all([hentData('orkaner'), rute.info]); if (!g.isConnected) return;
    for (const o of data) {
      if (orkaner !== true && !orkaner.includes(o.hav) && !orkaner.includes(o.navn)) continue;
      const P = o.bane.map(([lo, la, hPa]) => [...p(rute.id, lo, la), hPa]).filter(q => Number.isFinite(q[0])), xy = q => (q[0] * 10).toFixed(1) + ' ' + rute.sy(q[1]).toFixed(1);
      const biter = [[]]; for (const q of P) { const s = biter.at(-1); if (s.length && Math.abs(s.at(-1)[0] - q[0]) > 40) biter.push([]); biter.at(-1).push(q); }
      for (const b of biter) if (b.length > 1) g.append(sv('path', { class: 'halo', d: 'M' + b.map(xy).join('L'), style: 'stroke-width:5' }));
      for (const b of biter) for (let i = 1; i < b.length; i++) g.append(sv('path', { class: 'strek', d: `M${xy(b[i - 1])}L${xy(b[i])}`, style: `stroke:#b3122f;stroke-width:${klem((1008 - b[i][2]) / 16, 1, 4.2).toFixed(1)}` }));
      g.append(sv('circle', { cx: P[0][0] * 10, cy: rute.sy(P[0][1]), r: 5, class: 'start' }));
      if (navn.includes(o.navn)) { const t = el('span', { class: 'kart-tekst' }, o.navn), v = P[Math.floor(P.length * .55)]; plasser(t, v); rute.lag.append(t); this.fasitnoder?.push(t); }
    }
  }
  // Drivbøyer: banen tegnes fram til dagen glideren viser. Ett punkt hver tredje dag.
  drivere(valg) {
    const rute = this.ruter[0], g = sv('g', { class: 'drivere' }), farger = ['#c4124f', '#0a5fd0', '#a34f00']; rute.under.append(g);
    hentData('drivere').then(alle => {
      const D = valg.map((i, n) => ({ P: alle[i].bane.map(([lo, la]) => p(rute.id, lo, la)), farge: farger[n], halo: sv('path', { class: 'halo', style: 'stroke-width:5.5' }), strek: sv('path', { class: 'strek', style: `stroke:${farger[n]};stroke-width:3` }), node: el('span', { class: 'klima-boye', style: '--f:' + farger[n] }) }));
      for (const d of D) { g.append(d.halo, d.strek); rute.lag.append(d.node); }
      this.boye = dag => { for (const d of D) { const t = klem(dag / 3, 0, d.P.length - 1), i = Math.min(d.P.length - 2, Math.floor(t)), f = t - i, q = [0, 1].map(k => d.P[i][k] * (1 - f) + d.P[i + 1][k] * f), b = 'M' + [...d.P.slice(0, i + 1), q].map(([u, v]) => (u * 10).toFixed(1) + ' ' + rute.sy(v).toFixed(1)).join('L'); d.halo.setAttribute('d', b); d.strek.setAttribute('d', b); plasser(d.node, q); } };
      this.boye(this.glider?.verdi ?? 1e4);
    }).catch(() => this.feil());
  }
  get staar() { return true; }
  dispose() { super.dispose(); this.glider?.stopp(); this.felter?.forEach(f => f.rydd()); this.graf?.rydd(); }
}

export class Graffigur {
  constructor(spec) {
    this.spec = spec; this.staar = true; this.svarnoder = []; this.flatenavn = 'diagrammet'; let n = 0;
    this.grafer = spec.grafer.map(g => { const G = new Graf(g, this, n); n += G.felt.length; return G; }); this.ruter = this.grafer.flatMap(g => g.felt);
    this.flate = el('div', { class: 'graf-rutenett' + (this.grafer.length > 1 ? ' flere' : ''), style: '--kol:' + (spec.kol ?? 1) + ';--smal:' + (spec.smal ?? Math.min(2, spec.kol ?? 1)) }, ...this.grafer.map(g => g.rot));
    this.surface = el('figure', { class: 'graf-flate', role: 'group', 'aria-label': spec.alt ?? '', style: spec.hoyde ? '--ghoyde:' + spec.hoyde : '' }, this.flate);
    if (spec.glider) { this.glider = new Glider(this, spec.glider); this.flate.after(this.glider.node); this.surface.classList.add('med-glider'); this.glider.oppdater(); }
    this.surface.append(el('figcaption', { class: 'kart-kilde' }, el('a', { class: 'kart-credit', href: kilder, target: '_blank', rel: 'noopener' }, spec.kilde ?? 'Kilder')));
  }
  settVerdi(v) { this.glider?.sett(v); }
  fasit(vis, lag = []) { if (Boolean(this.viser) === Boolean(vis)) return; this.viser = vis; if (vis) for (const l of lag) if (l.verdi !== undefined) this.settVerdi(l.verdi); for (const g of this.grafer) g.fasit(vis ? lag : null); this.surface.classList.toggle('viser-fasit', Boolean(vis)); }
  rydd() { this.fasit(false); this.svarnoder.forEach(n => n.remove()); this.svarnoder = []; this.ruter.forEach(r => { r.rot.classList.remove('kan-pekes'); delete r.rot.dataset.mal; }); this.klikk = null; this.vedVerdi = null; }
  visJord() {} sendTheme() {}
  dispose() { this.grafer.forEach(g => g.rydd()); }
}
