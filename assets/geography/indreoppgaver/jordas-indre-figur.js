// Figuren i «Hvordan vet vi hva som er inni jorda?». Én og samme figur står gjennom alle deloppgavene og glir fra den ene til den neste.
// Denne fila styrer scenene, tidslinja og det eleven drar i. Selve tegningen står i jordas-indre-tegning.js, hullet i -kola.js og steinblokka i -blokk.js.
import { el, klem, rolig } from './figur.js?v=1';
import { tall } from '../kartoppgaver/kart.js?v=k9';
import { GRAD, JORD, KJERNE } from './jordas-indre-baner.js?v=1';
import { blikkMot, blikkSnitt, Klode } from './jordas-indre-klode.js?v=1';
import { SNITT, STASJONER } from './jordas-indre-data.js?v=1';
import { Jordtegning, KM, TOPP } from './jordas-indre-tegning.js?v=1';
import { Kola } from './jordas-indre-kola.js?v=1';
import { Blokk } from './jordas-indre-blokk.js?v=1';

const KULE = KJERNE / JORD, CHILE = 117.7;
/* Slik står figuren i hver scene. Det som ikke er nevnt, har verdien i TOM.
   hull og blokk legger seg over jorda. snitt: 1 hel klode, 0 åpnet. kant: hav og land. st: stasjonene, lp og ls: lampene. fr: bølgefronter. str: S-stråler. kuleA, stein, flyt, indre: kula i midten og det jorda er laget av.
   mf, mv, kf, kv: mantelen og kula som fast eller væske mens eleven prøver. v0–v3: P-stråler uten kule, med kule, med liten kjerne og fra et sterkere skjelv. bunn: plass under jorda. */
const TOM = { hull: 0, blokk: 0, snitt: 0, kant: 1, dreid: 1, ramme: 0, bunn: 46, vinkel: 0, skjelv: 1, st: 0, lp: 0, ls: 0, fr: 0, str: 0, kuleA: 0, stein: 0, flyt: 0, indre: 0, demp: 1, mf: 0, mv: 0, kf: 0, kv: 0, spm: 0, maal: 0, skygge: 0, belte: 0, stoff: 0, navn: 0, norge: 0, v0: 0, v1: 0, v2: 0, v3: 0, fasit: 0, ut: 1 };
const SCENER = {
  hull: { snitt: 'kola', v: { hull: 1, bunn: 76, skjelv: 0 }, kreditt: 'Forenklet: skorpa er tegnet for tykk. Kilder', alt: 'Jorda åpnet på midten, med borehullet på Kola øverst.' },
  blokk: { v: { blokk: 1, skjelv: 0 }, kreditt: 'Forenklet: utregnede bølger i stein og vann. Kilder', alt: 'En rekke av stein, vann og stein, med en målestasjon i den andre enden.' },
  merket: { snitt: 'haiti', v: { bunn: 76, st: 1, lp: 1, ls: 1, fr: 1, spm: 1 }, tid: 26.5, sek: 12, alt: 'Jorda åpnet på midten. Skjelvet på Haiti er øverst, og 19 målestasjoner står rundt kanten.' },
  storrelse: { snitt: 'haiti', v: { st: 1, ls: 1, str: 1, kuleA: 1, maal: 1 }, alt: 'S-bølger fra Haiti går i buer gjennom jorda. En kule i midten stopper dem som treffer den.' },
  stoff: { snitt: 'haiti', v: { st: 1, ls: 1, fr: 1, kuleA: 1, maal: 1, stoff: 1 }, kule: KULE, alt: 'Jorda åpnet på midten, med mantelen ytterst og kjernen i midten.' },
  lehmann: { snitt: 'lehmann', v: { st: 1, lp: 1, kuleA: 1, stein: 1, flyt: 1, demp: .55, v0: 1, belte: 1 }, kule: KULE, alt: 'P-bølger fra New Zealand bøyer av i kjernen. Irkutsk og Sverdlovsk ligger i et belte der ingen av dem kommer opp.' },
  norge: { snitt: 'norge', v: { norge: 1, kuleA: 1, stein: 1, flyt: 1, indre: 1, demp: .5 }, kule: KULE, alt: 'Jorda åpnet på midten med Norge øverst. Skjelvet kan flyttes langs kanten.' },
  spor: { snitt: 'haiti', v: { kuleA: 1, stein: 1, flyt: 1, indre: 1, navn: 1, skjelv: 0, demp: .95 }, kule: KULE, alt: 'Jorda åpnet på midten med skorpe, mantel, ytre kjerne og indre kjerne.' },
};
const UTE = { merket: [[31, -38], [18.443, -72.571]], lehmann: [[-30, 160], [-41.7, 172.2]] }; // innledningene: [midt på kloden, stedet i den røde ramma]
const KREDITT = 'Forenklet: utregnede bølger, og skorpa er tegnet for tykk. Kilder', BILDE = 'Satellittbilde: Sentinel-2 cloudless, EOX. Kilder';
const vent = ms => new Promise(f => setTimeout(f, rolig.matches ? 0 : ms));

export class JordasIndre extends Jordtegning {
  constructor(spec) {
    super({ fyll: true, kilde: KREDITT, ...spec, v: { ...TOM, hull: 1, bunn: 76, skjelv: 0, kule: .25 } });
    this.surface.classList.add('jordas'); this.klode = new Klode(() => { this.sistGl = ''; this.be(); }); this.lerret.before(this.klode.lerret);
    this.kola = new Kola(this); this.blokk = new Blokk(this); this.snitt = 'kola'; this.sett = this.skjelvsted = 'haiti'; this.blikkFra = this.blikkTil = blikkSnitt(SNITT.kola); this.t = 0; this.stasjon = null; this.runde = 0;
    this.lagTidslinje(); this.lagGrep(); this.lagStasjoner(); const { rot } = this.ruter[0]; rot.addEventListener('pointerdown', e => this.trykk(e)); rot.addEventListener('pointermove', e => { const r = rot.getBoundingClientRect(); rot.style.cursor = !this.stknapper.hidden && this.stasjonVed(e.clientX - r.left, e.clientY - r.top) !== null ? 'pointer' : ''; });
  }
  slipp(...navn) { for (const n of navn) { this.spor.get(n)?.ferdig(false); this.spor.delete(n); } }
  skrivUnder(tekst) { const k = this.surface.querySelector('.kart-credit'); if (k && k.textContent !== tekst) k.textContent = tekst; }

  // ── Deloppgavene ──────────────────────────────────────────────────────────
  rydd() {
    super.rydd(); if (!this.grep) return; this.runde++; this.vedStasjon = this.vedKule = this.vedSkjelv = this.vedStart = this.vedSpilt = this.vedSendt = null; this.gar = this.drar = this.zoomer = this.lever = false; this.stasjon = this.domt = this.fokus = this.nyttSett = null;
    for (const n of [this.grep, this.tid, this.stknapper]) n.hidden = true; this.blokk.vis(false); this.kola.rydd();
  }
  /* Den forrige deloppgaven tones ut mens den nye tones inn. gammel: det den forrige trenger for å bli tegnet likt til den er borte. sett og skjelvsted: hvilke stasjoner og hvilket skjelv som tegnes. levende: lampene følger tidslinja.
     Fasiten hører til scenen den ble åpnet i (se fas), så den aldri vises i den neste. */
  deloppgave(del, state) {
    const S = SCENER[del.scene], ny = this.del !== del, mal = { ...TOM, ...S.v }, { v } = this; if (ny) { this.gammel = { scene: this.scene, fasit: v.fasit, snitt: v.snitt < .5 && v.kant > .5 && v.hull < .5 && v.blokk < .5 ? this.snitt : null, sett: this.sett, skjelvsted: this.skjelvsted, levende: this.levende }; v.fasit = 0; } this.del = del; this.state = state; this.scene = del.scene; this.introtekst = del.intro; this.surface.setAttribute('aria-label', S.alt); this.skrivUnder(S.kreditt ?? KREDITT);
    if (S.snitt && S.snitt !== this.snitt) this.byttSnitt(S.snitt); this.blikkFra = this.blikkTil = blikkSnitt(SNITT[this.snitt]); if (S.v.st) { this.sett = S.snitt; this.levende = !!S.tid; } if (mal.skjelv) this.skjelvsted = S.snitt; if (this.scene === 'stoff') this.stoff = this.valgt = null;
    mal.kule = S.kule ?? this.v.kule; if (this.scene === 'storrelse') mal.kule = state.kule ?? 1500 / JORD; if (this.scene === 'norge') mal.vinkel = state.vinkel ?? 64; if (!mal.skjelv) mal.vinkel = v.vinkel; else if (v.skjelv < .01) v.vinkel = mal.vinkel;
    if (this.scene === 'hull') this.kola.klar(state, mal); else this.kola.bort(); if (this.scene === 'blokk') this.blokk.vis(true, state);
    if (S.tid) { this.maks = S.tid * 60; this.fart = this.maks / S.sek; this.tid.hidden = false; this.tid.classList.remove('bare-zoom'); this.felt.max = this.maks; this.felt.setAttribute('aria-label', 'Tid etter skjelvet'); this.stknapper.hidden = false; this.knappnokkel = ''; this.t = state.spilt ? this.maks : 0; if (state.spilt) mal.spm = 0; this.visTid(); }
    this.til(mal, ny ? 700 : 300); this.lever = !['hull', 'merket'].includes(this.scene); if (this.scene === 'storrelse' || this.scene === 'norge') { this.grep.hidden = false; this.grepNavn(mal); } this.be();
  }
  // Et nytt snitt går gjennom andre land. Den gamle kanten tones ut mens den nye tones inn.
  byttSnitt(navn) { this.forrigeSnitt = this.v.snitt < .5 && this.v.kant > .5 ? this.snitt : null; this.snitt = navn; this.v.kant = 0; }

  // ── Innledningen: hele kloden, som åpnes når eleven er klar ───────────────
  introduser(ferdig) {
    this.vedInne = ferdig; this.stans(); for (const n of [this.tid, this.grep, this.stknapper]) n.hidden = true;
    if (this.scene === 'hull') { Object.assign(this.v, TOM, { hull: 1, bunn: 76, skjelv: 0 }); this.kola.start(); this.skrivUnder(BILDE); this.be(); return; }
    const [midt, sted] = UTE[this.scene], { runde, v, gammel: G, sett, skjelvsted, levende } = this; this.sted = sted; this.stednavn = TOPP[this.snitt]; if (G) { this.sett = G.sett; this.skjelvsted = G.skjelvsted; this.levende = G.levende; } this.nyttSett = () => { this.nyttSett = this.forrigeSnitt = null; this.sett = sett; this.skjelvsted = skjelvsted; this.levende = levende; v.vinkel = 0; }; this.blikkFra = blikkMot(midt); this.blikkTil = blikkSnitt(SNITT[this.snitt]); this.lever = false; this.forrigeSnitt = G?.snitt; Object.assign(v, { kant: 0, ramme: 0, dreid: v.hull || v.blokk || v.snitt > .5 ? 0 : 1 });
    this.til({ ...TOM, bunn: SCENER[this.scene].v.bunn ?? TOM.bunn, kule: v.kule, vinkel: v.vinkel, kant: 0, snitt: 1, skjelv: 0, dreid: 0 }, 900).then(() => runde === this.runde && this.nyttSett?.()); vent(650).then(() => runde === this.runde && !this.zoomer && this.til({ ramme: 1 }, 450)); return 'uten zoom';
  }
  async inn() {
    if (this.zoomer) return; this.zoomer = true; const { runde, del, state } = this, ok = () => runde === this.runde;
    if (this.scene === 'hull') await this.kola.reise(ok);
    else { this.stans(); this.til({ ramme: 0 }, 400); this.til({ dreid: 1 }, 1900); await vent(800); if (!ok()) return; this.nyttSett?.(); this.til({ snitt: 0, skjelv: 1 }, 1900); await vent(1100); if (!ok()) return; this.til({ kant: 1 }, 800); await vent(820); }
    if (!ok()) return; this.runde++; this.zoomer = false; this.deloppgave(del, state); this.vedInne?.();
  }

  // ── Tidslinja: spill av og dra ────────────────────────────────────────────
  lagTidslinje() {
    const id = 'jordas-' + Math.random().toString(36).slice(2, 8); this.spill = el('button', { type: 'button', class: 'jordas-spill', 'aria-label': 'Start skjelvet' }, el('i', { 'aria-hidden': 'true' })); this.felt = el('input', { type: 'range', id, min: 0, max: 100, step: 'any', value: 0 }); this.utfelt = el('output', { for: id });
    this.tid = el('div', { class: 'jordas-tid', hidden: true }, this.spill, this.felt, this.utfelt); this.ruter[0].rot.append(this.tid); this.tid.addEventListener('pointerdown', e => e.stopPropagation()); this.spill.addEventListener('click', () => this.gar ? this.pause() : this.start());
    this.felt.addEventListener('input', () => { const v = Number(this.felt.value); if (this.scene === 'hull') this.kola.settZoom(1 - v); else { this.gar = false; this.settT(v); } });
    this.felt.addEventListener('keydown', e => { const d = { ArrowLeft: -1, ArrowDown: -1, ArrowRight: 1, ArrowUp: 1 }[e.key]; if (!d) return; e.preventDefault(); this.felt.value = Number(this.felt.value) + d * (this.scene === 'hull' ? .04 : 60); this.felt.dispatchEvent(new Event('input')); });
  }
  start() { if (this.t >= this.maks - 1) this.t = 0; this.til({ spm: 0 }, 400); this.gar = true; this.sist = null; if (rolig.matches) { this.settT(this.maks); return; } this.visTid(); this.be(); }
  pause() { this.gar = false; this.visTid(); }
  settT(t) { const forst = !this.t && t > 0 && !this.state.spilt; this.t = klem(t, 0, this.maks); if (forst) this.vedStart?.(); if (t > 0 && this.v.spm === 1) this.til({ spm: 0 }, 400); if (this.t >= this.maks - .5) { this.gar = false; if (!this.state.spilt) { this.state.spilt = true; this.vedSpilt?.(); } } this.visTid(); this.be(); }
  visTid() {
    const m = Math.floor(this.t / 60), ferdig = this.t >= this.maks - 1; this.felt.value = this.t; this.felt.style.setProperty('--u', this.t / this.maks * 100 + '%'); this.utfelt.textContent = m + ' min'; this.felt.setAttribute('aria-valuetext', m + ' minutter etter skjelvet');
    this.spill.setAttribute('aria-label', this.gar ? 'Pause' : ferdig ? 'Spill av igjen' : this.t > 0 ? 'Fortsett' : 'Start skjelvet'); this.spill.dataset.ikon = this.gar ? 'pause' : ferdig ? 'igjen' : 'spill'; this.spill.classList.toggle('venter', !this.gar && this.t === 0);
  }
  // Kalles for hvert bilde: flytter tida, og senker kravene hvis maskinen ikke henger med.
  tikk(na) {
    if (this.gar) { const d = this.sist ? Math.min(60, na - this.sist) / 1000 : 0; this.sist = na; if (d) this.settT(this.t + d * this.fart); if (this.gar) this.be(); } else this.sist = null;
    const d = na - (this.forrigeBilde ?? na); this.forrigeBilde = na; if (this.lever && !this.klode.treg && d > 0 && d < 500) { this.tregt = (this.tregt ?? 16) * .97 + d * .03; if (this.tregt > 52) this.klode.treg = true; }
  }

  // ── Stasjonene ────────────────────────────────────────────────────────────
  lagStasjoner() {
    this.stknapper = el('div', { class: 'jordas-stasjoner', role: 'group', 'aria-label': 'Målestasjoner', hidden: true }, ...STASJONER.map((_, i) => i).sort((a, b) => STASJONER[a][1] - STASJONER[b][1]).map(i => { const b = el('button', { type: 'button', 'aria-label': STASJONER[i][0], 'data-st': i }); b.addEventListener('click', () => this.velgStasjon(i)); b.addEventListener('focus', () => { this.fokus = b.matches(':focus-visible') ? i : null; this.be(); }); b.addEventListener('blur', () => { this.fokus = null; this.be(); }); return b; }));
    this.ruter[0].rot.append(this.stknapper);
  }
  // Stasjonen pekeren er på: navnet, eller den nærmeste av lampene.
  stasjonVed(x, y) {
    const n = (this.navneruter ?? []).findIndex(([u, w, b]) => x > u - 4 && x < u + b + 4 && Math.abs(y - w) < 10); if (n >= 0) return n;
    const S = this.skive(), [i, d] = STASJONER.map(([, g], k) => { const p = this.rund(g, S.q * 3.3, S); return [k, Math.hypot(p[0] - x, p[1] - y)]; }).reduce((a, b) => b[1] < a[1] ? b : a); return d < 44 ? i : null;
  }
  velgStasjon(i) { this.stasjon = i; this.be(); this.vedStasjon?.(i); }

  // ── Det eleven drar i: kanten av kula, eller skjelvet ─────────────────────
  lagGrep() {
    this.grep = el('div', { class: 'jordas-grep', role: 'slider', tabindex: '0', hidden: true }); this.ruter[0].rot.append(this.grep); this.grep.addEventListener('pointerdown', e => { e.stopPropagation(); this.dra(e); });
    this.grep.addEventListener('keydown', e => { const n = this.scene === 'norge', d = { ArrowLeft: -1, ArrowRight: 1, ArrowDown: 1, ArrowUp: -1, PageDown: 5, PageUp: -5 }[e.key], ned = n && this.v.vinkel < 0 && !/Left|Right/.test(e.key) ? -1 : 1; if (!d) return; e.preventDefault(); n ? this.settVinkel(Math.round(this.v.vinkel) + d * ned * 2, true) : this.settKule((Math.round(this.v.kule * JORD / 50) + d) * 50 / JORD, true); }); // pil ned flytter knappen nedover
  }
  grepNavn(mal = this.v) {
    const kule = this.scene === 'storrelse', v = kule ? Math.round(mal.kule * JORD) : Math.round(KM(Math.abs(mal.vinkel)));
    for (const [n, x] of Object.entries({ 'aria-label': kule ? 'Hvor stor kula er, fra midten og ut' : 'Hvor langt skjelvet er fra Norge', 'aria-valuemin': kule ? 500 : Math.round(KM(this.naermest)), 'aria-valuemax': kule ? 5500 : 20015, 'aria-valuenow': v, 'aria-valuetext': tall(v) + ' kilometer' })) this.grep.setAttribute(n, x);
  }
  trykk(e) {
    if (e.button || this.zoomer) return; const r = this.ruter[0].rot.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top, S = this.skive();
    if (!this.stknapper.hidden) { const i = this.stasjonVed(x, y); if (i !== null) this.velgStasjon(i); }
    else if (e.pointerType === 'mouse' && !this.grep.hidden) { const g = this.grepsted(); if (Math.hypot(g[0] - x, g[1] - y) < 90 || this.scene === 'storrelse' && Math.hypot(x - S.x, y - S.y) < S.r) this.dra(e); }
  }
  dra(e) {
    if (e.button) return; e.preventDefault(); const r = this.ruter[0].rot.getBoundingClientRect(), S = this.skive(), x0 = e.clientX - r.left, y0 = e.clientY - r.top, [gx, gy] = this.grepsted(), naer = Math.hypot(x0 - gx, y0 - gy) < 34, norge = this.scene === 'norge', d0 = naer ? Math.hypot(x0 - S.x, y0 - S.y) - S.r * this.v.kule : 0;
    this.grep.focus({ preventScroll: true }); this.grep.setPointerCapture(e.pointerId); this.drar = true; this.slipp('kule', 'vinkel'); this.be();
    const flytt = h => { const x = h.clientX - r.left - S.x, y = h.clientY - r.top - S.y; norge ? this.settVinkel(Math.atan2(x, -y) / GRAD) : this.settKule((Math.hypot(x, y) - d0) / S.r); }, slutt = ['pointerup', 'pointercancel', 'lostpointercapture'], slipp = () => { this.grep.removeEventListener('pointermove', flytt); for (const n of slutt) this.grep.removeEventListener(n, slipp); if (!this.drar) return; this.drar = false; norge ? this.settVinkel(this.v.vinkel, true) : this.settKule(this.v.kule, true); };
    this.grep.addEventListener('pointermove', flytt); for (const n of slutt) this.grep.addEventListener(n, slipp); if (!naer) flytt(e);
  }
  settKule(k, ferdig) { this.slipp('kule'); this.v.kule = this.state.kule = klem(Math.round(k * JORD / 10) * 10 / JORD, 500 / JORD, 5500 / JORD); this.grepNavn(); this.be(); this.vedKule?.(ferdig); }
  // Så mange grader fra Norge stopper skjelvet. Da dekker det aldri stasjonen eller navnet.
  get naermest() { const S = this.skive(); return Math.max(14, Math.ceil(Math.acos(1 - Math.max(0, 19 + klem(S.r * .085, 15, 22) * .55 - S.q * 3.3) / S.r) / GRAD)); }
  settVinkel(g, ferdig) { const n = this.naermest; this.slipp('vinkel'); g = ((g + 180) % 360 + 360) % 360 - 180; if (Math.abs(g) < n) g = this.v.vinkel < 0 ? -n : n; this.v.vinkel = this.state.vinkel = g; this.grepNavn(); this.be(); this.vedSkjelv?.(ferdig); }

  // ── Valg som prøves ut i figuren ──────────────────────────────────────────
  // I «stoff» er valg { mantel, kule } med 0 fast og 1 flytende. Bølgen sendes når begge er valgt, og på nytt når eleven bytter.
  prov(valg) {
    if (this.scene === 'stoff') { const { mantel: m, kule: k } = this.valgt = valg; if (m === undefined || k === undefined) this.stoff = null; else if (this.stoff?.mantel !== m || this.stoff.kule !== k) this.stoff = { mantel: m, kule: k, fra: performance.now() }; this.til({ mf: m === 0 ? 1 : 0, mv: m === 1 ? 1 : 0, kf: k === 0 ? 1 : 0, kv: k === 1 ? 1 : 0 }, 450); }
    if (this.scene === 'lehmann') this.til({ v0: valg === undefined ? 1 : 0, v1: valg === 0 ? 1 : 0, v2: valg === 1 ? 1 : 0, v3: valg === 2 ? 1 : 0, kule: valg === 1 ? 2800 / JORD : KULE, indre: valg === 0 ? .6 : 0 }, 650);
  }

  // ── Fasiten ───────────────────────────────────────────────────────────────
  vedFasit(vis) {
    const s = this.scene, a = vis ? 1 : 0, ms = vis ? 900 : 350; this.fasitvist = vis;
    if (s === 'merket') { if (vis && this.t < this.maks) { this.gar = false; this.t = this.maks; this.visTid(); } this.til({ maal: a, skygge: a }, ms); return; }
    if (s === 'storrelse') { this.grep.hidden = vis; if (vis) { this.state.kule = KULE; this.til({ kule: KULE }, 700); } }
    if (s === 'stoff') { if (vis) this.til({ stein: 1, flyt: 1, demp: .88, mf: 0, mv: 0, kf: 0, kv: 0 }, 1500); else { this.til({ stein: 0, flyt: 0, demp: 1 }, 350); this.prov(this.valgt ?? {}); } }
    if (s === 'lehmann') { if (vis) this.til({ v0: 0, v1: 1, v2: 0, v3: 0, kule: KULE, indre: 1 }, 1200); else this.prov(this.state.valg?.[0]); }
    if (s === 'norge') { this.grep.hidden = vis; if (vis) this.til({ vinkel: this.v.vinkel < 0 ? CHILE - 360 : CHILE }, 1100).then(() => { if (this.fasitvist && this.scene === 'norge') this.v.vinkel = CHILE; }); }
    this.til({ fasit: a }, ms);
  }
  dispose() { super.dispose(); this.gar = false; this.runde++; this.klode.rydd(); }
}
