/* En økt er én spillers runde. Den lokale økta trekker og retter i nettleseren,
   den felles økta snakker med quizserveren. Resten av spillet merker ikke forskjell. */
import { lager } from './felles.js?v=6';
const LOKAL = /^(127\.0\.0\.1|localhost)$/.test(location.hostname), API = LOKAL ? '/monster' : 'https://onlyfag-geography-scores.jack-bonsak.workers.dev/monster';
export const MELDING = { not_found: 'Fant ikke quizen. Sjekk koden.', invalid_name: 'Bruk et kort navn uten lenker, @ eller vinkelparenteser.', invalid_config: 'Oppsettet kan ikke brukes. Velg færre oppgaver.', invalid_answer: 'Svaret kunne ikke registreres. Prøv igjen.', expired: 'Runden er utløpt. Start på nytt.', retry: 'Runden er åpen et annet sted. Last inn siden på nytt.', rate_limited: 'Mange spiller fra samme nett akkurat nå. Vent litt og prøv igjen.' };
export const forklar = e => MELDING[e?.code] || 'Fikk ikke kontakt med quizserveren. Prøv igjen.';
export const KODE = /^[MG][23456789A-HJ-NP-Z]{5}$/;
export async function api(sti, kropp, nokkel, signal) {
  const slutt = AbortSignal.timeout(20000), r = await fetch(API + sti, { cache: 'no-store', method: kropp ? 'POST' : 'GET', signal: signal && AbortSignal.any ? AbortSignal.any([signal, slutt]) : slutt, headers: { ...(kropp ? { 'Content-Type': 'application/json' } : {}), ...(nokkel ? { Authorization: 'Bearer ' + nokkel } : {}) }, body: kropp ? JSON.stringify(kropp) : undefined });
  const d = await r.json(); if (!r.ok) throw Object.assign(Error(d.error), { code: d.error }); return d;
}
export const nyNokkel = () => Array.from(crypto.getRandomValues(new Uint8Array(32)), x => x.toString(16).padStart(2, '0')).join('');
// Hva serveren kan. En eldre server kjenner bare de ti første øvelsene, uten område og nivå.
let kan; export const evner = () => kan ||= api('/evner').catch(e => { if (e.code !== 'not_found') kan = null; return { eldre: true }; });

export const motor = (() => { let p; return () => p ||= import('./motor.js?v=6').catch(e => { p = null; throw e; }); })();

// Hint med innhold: et utsnitt, et navn eller en verdensdel. I GeoGrid er hintet en liste med trekk.
const fast = t => !!t && typeof t === 'object' && !Array.isArray(t);

export class LokalOkt {
  /* oppsett: { fro, omrade, niva, antall: { øvelse: antall } } */
  static async ny(oppsett, lagret) { const m = await motor(), { deck, layout } = m.lagDeck({ counts: oppsett.antall, omrade: oppsett.omrade, niva: oppsett.niva }, oppsett.fro); return new LokalOkt(m, oppsett, deck, layout, lagret); }
  constructor(m, oppsett, deck, layout, l) { Object.assign(this, { m, oppsett, deck, layout, nr: l?.nr || 0, poeng: l?.poeng || 0, deler: l?.deler || {}, brukt: l?.brukt || 0, logg: l?.logg || [], startet: Date.now(), hintTrekk: l?.hint, utkast: l?.utkast, id: oppsett.fro }); this.lagre(); }
  get neste() { const q = this.deck[this.nr]; return q ? { mode: q.mode, question: { ...q.public, ...(fast(this.hintTrekk) ? { hint: this.m.visHint(this.hintTrekk) } : q.mode === 'geogrid' && this.hintTrekk ? { hintMoves: this.hintTrekk } : {}) } } : null; }
  get ferdig() { return this.nr >= this.deck.length; }
  get ms() { return this.brukt + (this.pause ? 0 : Date.now() - this.startet); }
  get hintBrukt() { return !!this.hintTrekk; }
  lagre() { lager.skriv('runde', this.ferdig ? null : { oppsett: this.oppsett, nr: this.nr, poeng: this.poeng, deler: this.deler, brukt: this.ms, logg: this.logg, slo: this.slo, hint: this.hintTrekk, utkast: this.utkast }); }
  lagreUtkast(v) { this.utkast = v; this.lagre(); }
  async hint(trekk, forhold) { const q = this.deck[this.nr], utsnitt = q.mode === 'mapwiz' || q.mode === 'streetview'; if (utsnitt) this.utkast = null; this.hintTrekk = utsnitt || q.public.skjult || q.public.tips ? this.m.lagHint(q, forhold) : trekk || true; this.lagre(); return this.hintTrekk; }
  kanHint() { return true; }
  async svar(svar, hopp) {
    const q = this.deck[this.nr], r = hopp ? { ...this.m.fasit(q), points: 0, skipped: true } : this.m.rett(q, svar, q.mode === 'geogrid' ? (Array.isArray(this.hintTrekk) ? this.hintTrekk : undefined) : fast(this.hintTrekk) ? this.hintTrekk : !!this.hintTrekk); if (r.retry) return r;
    r.points = Math.round(r.points); this.poeng += r.points; this.deler[q.mode] = (this.deler[q.mode] || 0) + r.points; this.nr++; this.hintTrekk = null; this.utkast = null; if (this.ferdig) { this.brukt = this.ms; this.pause = true; } return r;
  }
  huske(p) { this.logg.push(p); this.lagre(); }
}
export class FellesOkt {
  constructor(quiz, nokkel, t) { Object.assign(this, { quiz, kode: quiz.code, id: quiz.code, layout: quiz.layout, nokkel, logg: lager.les('logg:' + quiz.code, []) }); this.ta(t); const u = lager.les('utkast:' + this.kode); this.utkast = u?.nr === this.nr ? u.v : null; }
  ta(t) { this.nr = t.index; this.poeng = t.score; this.neste = t.next; this.ferdig = t.finished; this.grunnMs = t.elapsed; this.mottatt = Date.now(); this.hintBrukt = !!t.hintUsed; this.spiller = t.player; this.navn = t.nickname; if (t.countries) this.land = t.countries; }
  get ms() { return this.grunnMs + (this.ferdig ? 0 : Date.now() - this.mottatt); }
  lagreUtkast(v) { this.utkast = v; lager.skriv('utkast:' + this.kode, { nr: this.nr, v }); }
  async hint(trekk, forhold) { const kropp = { index: this.nr, ...(trekk ? { moves: trekk } : {}), ...(forhold ? { forhold } : {}) }, send = () => api('/' + this.kode + '/hint', kropp, this.nokkel), t = await send().catch(e => { if (e.code) throw e; return send(); }); this.hintBrukt = !!t.hintUsed; this.neste = t.next; if (t.next?.question.hint?.utsnitt) this.lagreUtkast(null); return t.next?.question.hintMoves || true; }
  // En eldre server har ikke kartutsnittet i MapWiz og Street View.
  async kanHint(m) { return !!(await evner()).utsnitt?.includes(m); }
  async svar(svar, hopp) { const nr = this.nr, t = await api('/' + this.kode + '/answer', { index: nr, answer: svar, skip: !!hopp }, this.nokkel); if (t.index === nr) { this.neste = t.next; return { retry: true }; } this.ta(t); this.utkast = null; lager.skriv('utkast:' + this.kode, null); return t.last; }
  huske(p) { this.logg.push(p); lager.skriv('logg:' + this.kode, this.logg); }
}
