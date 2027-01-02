// Figuren i «Hvor startet jordskjelvet?»: kart med tre målestasjoner, bølger, sirkler og papirstrimmelen fra seismografen.
import { bl, el, jevn, klem, Lerretsfigur, myk, rolig, skriv } from './figur.js?v=1';
import { tall } from '../kartoppgaver/kart.js?v=k9';
import { By } from './episenter-by.js?v=1';
import { blink, glass } from './episenter-glass.js?v=1';
import { besteSted, Kartbunn, km, krysninger, mellom, mot, mx, my, skala, sted, stjerne, VERDEN } from './episenter-kart.js?v=1';
import { BLEKK, fraData, lagKurve, lupe, nal, rutenett, strek, strimmel } from './episenter-rulle.js?v=1';

// Målestasjonene fra GeoNet. Tidene er sekunder etter at skjelvet startet: [fasit, tidligst, senest] for når de to bølgene kom, og når utslaget var størst.
// t0: der strimmelen begynner. vei: retningen avstanden skrives i, sett fra stasjonen.
export const ST = {
  LTZ: { navn: 'Lake Taylor', sted: [-42.7833, 172.2708], farge: '#e8590c', p: [17.2, 16.1, 18.3], s: [29.4, 28.6, 30.5], topp: 33.1, t0: 10, vei: 66, langs: .6 },
  TRCS: { navn: 'Timaru', sted: [-44.4045, 171.2445], farge: '#c2187a', p: [27.3, 26.2, 28.6], s: [45.6, 44.8, 46.5], topp: 47.8, t0: 18, vei: 100, langs: .36 },
  RPZ: { navn: 'Rata Peaks', sted: [-43.7146, 171.0539], farge: '#1668d6', p: [23.1, 21.6, 24.6], s: [39.5, 38.8, 40.5], topp: 43.6, t0: 15, vei: 318, langs: .62 },
};
const NR = Object.keys(ST), VINDU = 40, ANTALL = 8; // sekunder på strimmelen, og kilometer per sekund pause
export const SKJELV = [-43.58, 172.68];
const FART_P = 6, FART_S = 24 / 7; // km i sekundet. Da blir pausen ett sekund for hver åttende kilometer.
export const fasitrad = st => (ST[st].s[0] - ST[st].p[0]) * ANTALL;
const UTSNITT = { alle: { m: [-43.42, 171.98], b: 430, h: 366 }, ring: { m: [-43.08, 172.1], b: 410, h: 322 }, by: { m: [-43.565, 172.43], b: 74, h: 25 } };
const RAMME = [-33.6, 165.2, -48, 179.6], LUFT = 10;
const sek = v => tall(Math.round(v * 10) / 10, 1), hele = v => tall(Math.round(v)), bredde = (c, tekst, px) => { c.font = `700 ${px}px Inter, system-ui, sans-serif`; return c.measureText(tekst).width; };
const dekker = (p, q) => p[0] < q[1] && p[1] > q[0] && p[2] < q[3] && p[3] > q[2]; // to felter [x0, x1, y0, y1] som ligger oppå hverandre
const data = fetch(new URL('./data/episenter-data.json?v=1', import.meta.url)).then(r => { if (!r.ok) throw new Error('Mangler målingene'); return r.json(); });

/* Deloppgavene velger scene: lek (egne skjelv), les (strimmel med to streker), ring (bare kartet, med målebånd), by (to skjelv ved byen, med fasit «maal» eller «snitt»). st: stasjonen som leses av. med: stasjonene som er lest av før. */
export class Episenter extends Lerretsfigur {
  constructor(spec) {
    super({ fyll: true, fast: false, kilde: 'Målinger: GeoNet (CC BY 3.0 NZ). Kilder', ...spec, v: { kz: 1, rulle: 0, opptak: 1, lupe: 0, ramme: 0, ute: 0, grense: 0, geonet: 0, kryss: 0, puls: 0, sveip: 0, navn: 0, p: 0, s: 0, strek: 0, o_LTZ: 0, o_TRCS: 0, o_RPZ: 0, by: 0, to: 0, maal: 0, snitt: 0, bolge: 0, glass: 0, ring: 0, vri: 0, ...Object.fromEntries(NR.map(n => ['r_' + n, fasitrad(n)])) } });
    this.surface.classList.add('episenter'); this.flatenavn = 'kartet'; this.mal = 'alle'; this.lest = {}; this.egne = [];
    this.kart = new Kartbunn(() => this.be()); this.kart.klar.catch(() => this.feil());
    data.then(d => { this.kurver = Object.fromEntries(NR.map(n => [n, fraData(d.kurver[n])])); this.grense = d.plategrense; const { p, s } = ST.LTZ; this.biter = [this.kurver.LTZ.bit(p[0], s[0] - .3), this.kurver.LTZ.bit(s[0], 58)];
      this.by = new By(this, Object.fromEntries(['CBGS10', 'CBGS11'].map(n => [n, fraData(d.kurver[n], 32000 * .57, true)]))); if (this.visBy) this.by.felt.hidden = false; this.be(); }).catch(() => this.feil());
    this.lagStreker(); this.maaling();
  }

  // ── Plassering ────────────────────────────────────────────────────────────
  get B() { return this.ruter[0].rot.clientWidth; }
  get H() { return this.ruter[0].rot.clientHeight; }
  get liten() { return this.B < 520; }
  // Skrift og merker vokser med figuren, så de kan leses på storskjerm.
  get str() { return this.liten ? 1 : klem(Math.min(this.B / 906, this.H / 470), 1, 1.5); }
  px(stor, liten = 13) { return this.liten ? liten : stor * this.str; }
  rulleH(H = this.H) { return klem(H * .3, 104, 240); }
  rulle(B = this.B, H = this.H) { const h = this.rulleH(H), m = this.liten ? 6 : LUFT; return { x: m, b: B - 2 * m, h, y: bl(H + 16, H - h - m, this.v.rulle) }; }
  utsnitt(navn, B, H) {
    if (navn === 'ute') { const s = Math.max(B / (VERDEN.x1 - VERDEN.x0), H / (VERDEN.y1 - VERDEN.y0)) * 1.002, b = B / 2 / s, h = H / 2 / s; return { s, x: klem(.92, VERDEN.x0 + b, VERDEN.x1 - b), y: klem(.595, VERDEN.y0 + h, VERDEN.y1 - h) }; }
    const { m: [la, lo], b, h } = UTSNITT[navn]; let fri = navn === 'ring' ? H : H - this.rulleH(H) - LUFT, ppk = Math.min(B / b, fri / h); if (navn === 'by') { ppk = Math.min(B / b, H / (h + 12)); fri = Math.min(fri, H - 12 * ppk); } const s = skala(ppk, la); return { s, x: mx(lo), y: my(la) + (H - fri) / 2 / s };
  }
  punkt([la, lo]) { const k = this.kam; return [(mx(lo) - k.x) * k.s + this.B / 2, (my(la) - k.y) * k.s + this.H / 2]; }
  fra([u, v]) { const k = this.kam; return sted(k.x + (u / 100 * this.B - this.B / 2) / k.s, k.y + (v / 100 * this.H - this.H / 2) / k.s); }
  pxPerKm(la) { return this.kam.s / skala(1, la); }
  gaa(mal, ms) { this.fraKam = this.kam ?? this.utsnitt(mal, this.B || 900, this.H || 480); this.mal = mal; this.v.kz = 0; return this.til({ kz: 1 }, ms); }

  // ── Deloppgavene ──────────────────────────────────────────────────────────
  rydd() {
    if (this.scene === 'les') this.v['r_' + this.st] = this.radius(this.st); // sirkelen går videre fra den størrelsen den har
    super.rydd(); this.vedStrek = this.vedSkjelv = null; this.dom = null; this.runde = (this.runde ?? 0) + 1; this.bolger = null; this.skjelv = null; this.forrige = null; this.lever = false; if (this.felt) this.felt.hidden = true; this.by?.rydd(); this.visBy = false; this.v.lupe = 0; this.peker = null;
  }
  static utsnitt = { ring: 'ring', by: 'by' };
  deloppgave(del, state) {
    const ny = this.del !== del; this.del = del; this.state = state; this.scene = del.scene; this.st = del.st ?? 'LTZ'; const med = del.med ?? [], les = del.scene === 'les', by = del.scene === 'by', { v } = this;
    Object.assign(v, { sveip: 0, puls: 0 }); if (ny) this.egne = [];
    this.aktive = by ? [] : les || del.scene === 'ring' ? [...med, this.st] : [this.st]; if (by || this.st === 'RPZ') this.kart.last('by').catch(() => {});
    const mal = { ramme: 0, ute: 0, grense: 0, geonet: 0, glass: 0, kryss: 0, navn: 0, strek: 0, maal: 0, snitt: 0, by: by ? 1 : 0, to: 0 }; for (const n of NR) mal['o_' + n] = med.includes(n) || del.scene === 'ring' && n === this.st ? 1 : 0; if (les || del.scene === 'ring') mal.ring = mal.vri = med.length ? 1 : 0;
    for (const n of this.aktive) if (!les || n !== this.st) { if (v['o_' + n] < .01) { this.spor.delete('r_' + n); v['r_' + n] = this.avstand(n); } else mal['r_' + n] = this.avstand(n); }
    this.til(mal, 450);
    const sted = Episenter.utsnitt[del.scene] ?? 'alle', langt = [sted, this.mal].includes('by'), inne = this.inne = this.mal !== sted || v.kz < 1 ? this.gaa(sted, langt ? 2800 : 1100) : Promise.resolve(true);
    if (by) { this.visByen(inne); return; }
    if (les) { const S = ST[this.st]; state.p ??= S.t0 + 3.1; state.s ??= S.t0 + 6.1; }
    this.nyStrimmel(del.scene === 'ring' ? null : les ? this.st : 'lek', les && !state.tegnet);
    if (del.scene === 'lek') { const r = this.ruter[0]; this.klikk = (_, p) => this.klikkSkjelv(p); r.tastatur(); r.rot.classList.add('kan-pekes'); }
    this.be();
  }
  // Strimmelen byttes: den gamle glir ned, den nye glir opp, og første gang skriver nåla hele målingen mens eleven ser på.
  async nyStrimmel(innhold, tegn) {
    const runde = this.runde, { v } = this;
    if (this.innhold !== innhold && v.rulle > 0) { await this.til({ rulle: 0 }, 260); if (runde !== this.runde) return; }
    this.innhold = innhold; if (!innhold) return;
    if (this.scene === 'les') { for (const n of ['p', 's', 'strek']) this.spor.delete(n); Object.assign(v, { p: this.state.p, s: this.state.s, strek: 0 }); }
    v.opptak = tegn ? 0 : 1; await this.til({ rulle: 1 }, 420); if (runde !== this.runde) return;
    if (this.scene !== 'les') return;
    await data.catch(() => {}); if (tegn && runde === this.runde) await this.til({ opptak: 1 }, 2700, jevn);
    if (runde === this.runde) this.visStreker();
  }
  async visByen(inne) {
    const runde = this.runde; this.be(); if (this.innhold !== 'by' && this.v.rulle > 0) { await this.til({ rulle: 0 }, 300); if (runde !== this.runde) return; }
    this.innhold = 'by'; await inne; await data.catch(() => {}); if (runde !== this.runde) return;
    this.visBy = true; this.by?.vis(this.del.fasit === 'snitt' ? { s10: true, s11: true } : this.state.spilt ??= {}); if (this.by) this.by.felt.hidden = false; this.til({ to: 1 }, 500); this.til({ rulle: this.viser && this.del.fasit === 'snitt' ? 0 : 1 }, 450);
  }
  visStreker() { this.state.tegnet = true; this.felt.hidden = false; this.v.opptak = 1; this.til({ strek: 1, ['o_' + this.st]: 1 }, 350); this.flyttStreker(); }

  // ── Innledningen ──────────────────────────────────────────────────────────
  // Et klikk i kartet zoomer inn så lenge eleven ikke har kommet fram til spørsmålet.
  get klikk() { return this.ventes ? () => this.inn() : this.svarklikk; }
  set klikk(f) { this.svarklikk = f; }
  introduser(ferdig) {
    // Byttes deloppgaven mens kameraet er på vei inn, fortsetter det rett dit.
    if (this.zoomer) { this.zoomer = this.ventes = false; ferdig(); return; }
    this.ventes = true; this.vedInne = ferdig; this.stans(); this.runde++; if (this.felt) this.felt.hidden = true; Object.assign(this.v, { kz: 1, rulle: 0, ramme: 1, ute: 1, grense: 1 }); this.innhold = null; for (const n of NR) this.v['o_' + n] = 0; Object.assign(this.v, { by: 0, to: 0, snitt: 0, maal: 0, glass: 0 }); this.mal = 'ute'; this.zoomer = false; this.lever = false; this.be();
  }
  async inn() {
    if (this.zoomer) return; this.zoomer = true; const runde = this.runde, { del, state } = this;
    await Promise.race([this.kart.klar, new Promise(videre => setTimeout(videre, 3000))]).catch(() => {}); if (runde !== this.runde) return;
    const by = del.scene === 'by', ms = by ? 4600 : 3600; this.til({ ramme: 0, grense: 0 }, 1300); if (!by) this.til({ ute: 0 }, ms, u => myk(klem((u - .5) / .42, 0, 1)));
    await this.gaa(Episenter.utsnitt[del.scene] ?? 'alle', ms); if (runde !== this.runde) return;
    this.zoomer = this.ventes = false; this.runde++; this.deloppgave(del, state); this.vedInne?.();
  }

  // ── Egne skjelv ───────────────────────────────────────────────────────────
  klikkSkjelv([u, v]) { if (v / 100 * this.H < this.rulle().y - 4 && this.kurver) { this.lagSkjelv(this.fra([u, v])); this.vedSkjelv?.(null); } }
  // stille: svaret skal ikke få beskjed, fordi skjelvet bare vises fram i fasiten.
  lagSkjelv(her, stille = false) {
    if (!this.kurver) return; const d = Math.max(3, km(her, ST[this.st].sted)), tp = d / FART_P, ts = d / FART_S, slutt = ts + 14, f = this.skjelv;
    if (f) { this.forrige = { kurve: f.kurve, ved: this.tau(f) }; if (this.forrige.ved > f.ts) this.husk(f); }
    this.skjelv = { her, d, tp, ts, pause: ts - tp, slutt, fart: Math.max(12, slutt / 5.5), start: performance.now(), kurve: lagKurve(...this.biter, tp, ts, klem((40 / d) ** .8, .22, 1), slutt + 25), meldt: stille };
    // Skjelv som ville havnet under stjerna eller tallet til det nye, forsvinner.
    const ny = this.skjelvfelt(this.skjelv).felt; this.egne = this.egne.filter(e => !this.skjelvfelt(e).felt.some(p => ny.some(q => dekker(p, q)))); this.lever = true; this.be();
  }
  tau(s, na = performance.now()) { return rolig.matches ? s.slutt : Math.min(s.slutt, (na - s.start) / 1000 * s.fart); }
  husk(s) { if (s.husket) return; s.husket = true; this.egne = [...this.egne, s].slice(-7); }

  // Mens eleven leter med mus eller trådkors, måles avstanden til stasjonen hele tida.
  maaling() {
    const r = this.ruter[0].rot, til = p => { this.peker = p; this.be(); };
    r.addEventListener('pointermove', e => { if (this.scene !== 'ring' || e.pointerType === 'touch') return; const q = r.getBoundingClientRect(); til(this.fra([(e.clientX - q.left) / q.width * 100, (e.clientY - q.top) / q.height * 100])); });
    for (const h of ['pointerleave', 'blur']) r.addEventListener(h, () => this.peker && til(null));
    r.addEventListener('keydown', () => this.scene === 'ring' && requestAnimationFrame(() => { const k = r.querySelector('.kart-kors'); if (k && !k.hidden) til(this.fra([parseFloat(k.style.left), parseFloat(k.style.top)])); }));
  }

  // ── Strekene eleven drar ──────────────────────────────────────────────────
  lagStreker() {
    this.grep = Object.fromEntries([['p', 'P: der den første ristingen kommer'], ['s', 'S: der den kraftige ristingen begynner']].map(([n, navn]) => {
      const b = el('div', { class: 'episenter-strek', role: 'slider', tabindex: '0', 'aria-label': navn, 'data-strek': n }); b.addEventListener('focus', () => { this.aktiv = n; if (b.matches(':focus-visible')) this.til({ lupe: 1 }, 150); }); b.addEventListener('blur', () => this.til({ lupe: 0 }, 200));
      b.addEventListener('keydown', e => { const d = { ArrowLeft: -.1, ArrowRight: .1, ArrowDown: -.1, ArrowUp: .1, PageDown: -1, PageUp: 1 }[e.key]; if (!d) return; e.preventDefault(); e.stopPropagation(); this.aktiv = n; this.flytt(n, this.state[n] + d * (e.shiftKey ? 10 : 1)); this.til({ lupe: 1 }, 150); this.vedStrek?.(true); }); return [n, b];
    }));
    this.felt = el('div', { class: 'episenter-felt', hidden: true }, this.grep.p, this.grep.s); this.ruter[0].rot.append(this.felt);
    this.felt.addEventListener('pointerdown', e => {
      if (e.button) return; e.stopPropagation(); e.preventDefault(); const r0 = this.felt.getBoundingClientRect(), t = h => this.tid(h.clientX - r0.left), her = e.clientX - r0.left, P = this.xAv(this.v.p), S = this.xAv(this.v.s), n = Math.abs(her - P) < Math.abs(her - S) || her < P ? 'p' : 's', slark = Math.abs(her - (n === 'p' ? P : S)) < 26 * this.str ? her - (n === 'p' ? P : S) : 0;
      this.aktiv = n; this.grep[n].focus({ preventScroll: true }); this.felt.setPointerCapture(e.pointerId); this.til({ lupe: 1 }, 130); this.flytt(n, this.tid(her - slark));
      const dra = h => { this.flytt(n, t({ clientX: h.clientX - slark })); this.vedStrek?.(false); }, slipp = () => { this.felt.removeEventListener('pointermove', dra); this.til({ lupe: 0 }, 260); this.vedStrek?.(true); };
      this.felt.addEventListener('pointermove', dra); for (const n2 of ['pointerup', 'pointercancel']) this.felt.addEventListener(n2, slipp, { once: true });
    });
  }
  pps() { return this.rulle().b / VINDU; }
  xAv(t) { return (t - ST[this.st].t0) * this.pps(); }
  tid(x) { return ST[this.st].t0 + x / this.pps(); }
  flytt(n, t) {
    const S = ST[this.st], st = this.state; t = Math.round(t * 20) / 20; this.spor.delete('p'); this.spor.delete('s');
    // P skyver S foran seg, så S alltid står til høyre. Begge stopper der flagget når kanten av strimmelen.
    const flagg = 27 * this.str / this.pps(), siste = S.t0 + VINDU - flagg;
    if (n === 'p') { st.p = klem(t, S.t0 + flagg, siste - 1); st.s = Math.max(st.s, st.p + 1); } else st.s = klem(t, st.p + .5, siste);
    this.v.p = st.p; this.v.s = st.s; st['rort_' + n] = true; this.flyttStreker(); this.be();
  }
  glidTil(p, s) { Object.assign(this.state, { p, s, rort_p: true, rort_s: true }); this.til({ p, s }, 900).then(() => this.flyttStreker()); }
  flyttStreker() { if (!this.felt || this.felt.hidden) return; for (const n of ['p', 's']) { const b = this.grep[n], t = this.v[n] - ST[this.st].t0; b.style.left = this.xAv(this.v[n]) + 'px'; b.setAttribute('aria-valuemin', '0'); b.setAttribute('aria-valuemax', VINDU); b.setAttribute('aria-valuenow', t.toFixed(1)); b.setAttribute('aria-valuetext', sek(t) + ' sekunder'); } }
  // Avstanden fra en stasjon slik eleven har lest den av, eller fasiten hvis hen har hoppet over. radius: størrelsen sirkelen har akkurat nå.
  avstand(st) { const l = this.scene === 'les' && st === this.st ? this.state : this.lest[st]; return l ? (l.s - l.p) * ANTALL : fasitrad(st); }
  radius(st) { return this.scene === 'les' && st === this.st && !this.felt.hidden ? (this.v.s - this.v.p) * ANTALL : this.v['r_' + st]; }
  sirkler(navn = this.aktive) { return navn.map(n => [ST[n].sted, this.avstand(n)]); }
  kryss() { const k = krysninger(...this.sirkler(['LTZ', 'TRCS'])); return k.length === 2 ? k : krysninger(...['LTZ', 'TRCS'].map(n => [ST[n].sted, fasitrad(n)])); }
  beste() { return besteSted(this.sirkler(NR), SKJELV); }

  // ── Fasiten ───────────────────────────────────────────────────────────────
  // Glir til nye verdier og gir true bare hvis alle kom fram. Bytter eleven del eller lukker fasiten på veien, skal ikke neste steg starte.
  glid(maal, ms, f) { return this.til(maal, ms, f).then(l => l.every(Boolean)); }
  vedFasit(vis) {
    const { v, del } = this; if (!vis) { Object.assign(v, { sveip: 0, puls: 0 }); this.bolger = null; if (!this.skjelv) this.lever = false; this.til({ navn: 0, kryss: 0, geonet: 0, glass: 0, grense: 0, maal: 0, ...del.scene === 'ring' && { ring: 0 } }, 250); if (v.snitt > 0) this.glid({ snitt: 0 }, 400).then(ok => ok && this.visBy && this.til({ rulle: 1 }, 400)); return; }
    if (del.scene === 'lek') { this.til({ navn: 1 }, 500); if (this.skjelv && this.tau(this.skjelv) > 1) this.lagSkjelv(this.skjelv.her, true); }
    if (del.scene === 'ring') { v.sveip = v.ring = 0; this.til({ sveip: 1, ring: 1 }, 4200, myk); }
    if (del.fasit === 'maal') { this.by?.spillResten(); this.til({ maal: 1 }, 600); }
    // Snittet og glasset kommer først når kameraet er framme.
    const runde = this.runde, framme = gjor => this.inne.then(() => runde === this.runde && this.viser && gjor());
    if (del.fasit === 'snitt') { v.bolge = 0; if (this.innhold === 'by') this.til({ rulle: 0 }, 350); framme(() => this.glid({ snitt: 1 }, 700).then(ok => ok && this.til({ bolge: 1 }, 3600, jevn))); }
    if (del.klikk === 'to') { v.puls = 0; this.til({ kryss: 1, grense: 1 }, 400); this.til({ puls: 3 }, 3900, jevn); }
    if (del.klikk === 'tre') framme(() => { this.glid({ geonet: 1 }, 500).then(ok => ok && this.til({ glass: 1 }, 900)); if (!rolig.matches) { this.bolger = { her: SKJELV, start: performance.now() + 250 }; this.lever = true; } });
  }

  // ── Tegningen ─────────────────────────────────────────────────────────────
  tegn(c, B, H, na) {
    const { v } = this, mal = this.utsnitt(this.mal, B, H), stille = v.kz >= 1; this.kam = stille ? mal : mellom(this.fraKam, mal, v.kz); this.kart.tegn(c, B, H, this.kam, stille);
    if (v.grense > .01) this.tegnGrense(c, B, H); if (v.ramme > .01) this.tegnRamme(c, B, H);
    const a = (1 - v.ute) * (1 - v.by); if (a > .01) { c.globalAlpha = a; if (this.scene === 'ring') this.tegnBaand(c); this.tegnSirkler(c); this.tegnBolger(c, B, H, na); this.tegnStasjoner(c, na); this.tegnSteder(c); c.globalAlpha = 1; if (v.glass > .01) glass(this, c, B, H, v.glass, NR.map(n => [ST[n].sted, this.radius(n), ST[n].farge]), SKJELV, this.state.sted); }
    if (v.by > .01) this.by?.tegnKart(c, B, H, na); if (v.snitt > .01) this.by?.tegnSnitt(c, B, H, na);
    if (v.rulle > .01 && this.innhold) this.innhold === 'by' ? this.by?.tegnStrimmel(c, this.rulle(B, H), na) : this.tegnStrimmel(c, B, H, na);
    if (this.visBy) { this.by?.plasser(); if (!this.by?.gar) this.lever = false; }
    if (!stille) this.flyttBrikker();
    const r = this.rulle(), f = this.felt; if (!f.hidden) { f.style.cssText = `left:${r.x}px;top:${r.y}px;width:${r.b}px;height:${r.h}px`; this.flyttStreker(); }
  }
  bane(c, pts, lukk) { c.beginPath(); pts.forEach((p, i) => { const [x, y] = this.punkt(p); i ? c.lineTo(x, y) : c.moveTo(x, y); }); if (lukk) c.closePath(); }
  // Streker som tegnes etter dette, har et opphold der navnene på stasjonene står.
  utenomNavn(c) { const px = this.px(15), str = this.str; c.beginPath(); c.rect(0, 0, this.B, this.H); for (const n of this.aktive ?? []) { const [x, y] = this.punkt(ST[n].sted), b = bredde(c, ST[n].navn, px); c.roundRect(x - 20 * str - b, y - px * .72, b + 8 * str, px * 1.44, px * .4); } c.clip('evenodd'); }
  tegnGrense(c) {
    if (!this.grense) return; const { grense, kryss } = this.v, P = []; for (let i = 0; i < this.grense.length; i += 2) P.push(this.punkt([this.grense[i + 1], this.grense[i]]));
    // Endene tones ut, for grensa fortsetter.
    const farge = (rgb, a) => { const g = c.createLinearGradient(0, P[0][1], 0, P.at(-1)[1]); for (const [u, k] of [[.01, 0], [.13, 1], [.88, 1], [.99, 0]]) g.addColorStop(u, `rgba(${rgb},${a * k})`); return g; };
    c.save(); c.globalAlpha = grense; c.lineJoin = 'round'; c.beginPath(); P.forEach(([x, y], i) => { const n = P[i + 1]; i && n ? c.quadraticCurveTo(x, y, (x + n[0]) / 2, (y + n[1]) / 2) : i ? c.lineTo(x, y) : c.moveTo(x, y); });
    c.strokeStyle = farge('30,6,0', .45); c.lineWidth = 6 * this.str; c.stroke(); c.strokeStyle = farge('255,138,92', 1); c.lineWidth = 2.6 * this.str; c.stroke();
    if (kryss > .01) { c.globalAlpha = grense * kryss; const px = this.px(15), m = this.B * (this.liten ? .13 : .27), [x, y] = P.filter(q => q[1] < this.H - this.rulleH() - 40).reduce((a, q) => Math.abs(q[0] - m) < Math.abs(a[0] - m) ? q : a); skriv(c, 'Plategrensa', Math.max(x - px * 2.3, px * 3.4), y - px * 1.6, { px, vekt: 700, just: 'center' }); } c.restore();
  }
  tegnRamme(c, B, H) {
    const a = this.v.ramme, [n, v, s, o] = RAMME, [x0, y0] = this.punkt([n, v]), [x1, y1] = this.punkt([s, o]), px = this.px(16); c.save(); c.globalAlpha = a; c.strokeStyle = 'rgba(0,0,0,.4)'; c.lineWidth = 6; c.strokeRect(x0, y0, x1 - x0, y1 - y0); c.strokeStyle = '#ff3b30'; c.lineWidth = 3; c.strokeRect(x0, y0, x1 - x0, y1 - y0);
    skriv(c, 'New Zealand', (x0 + x1) / 2, y1 + px * 1.15, { px: px + 1, just: 'center', vekt: 700 }); const P = this.punkt([-25, 134]), Q = this.punkt([-24, 203]); skriv(c, 'Den australske plata', P[0], P[1], { px, just: 'center' }); skriv(c, 'Stillehavsplata', Math.min(Q[0], B - 12 - px * 3.7), Q[1], { px, just: 'center' });
    c.restore();
  }
  retning(n) { return n === 'LTZ' ? bl(90, ST[n].vei, this.v.vri) : ST[n].vei; }
  hel(n) { return n === 'LTZ' ? this.v.ring : 1; }
  // Linja fra en stasjon ut til sirkelen, og stedet på den der avstanden står.
  linje(n) {
    const S = ST[n], vei = this.retning(n) + (this.scene === 'ring' ? this.v.sveip * 360 : 0), [x, y] = this.punkt(S.sted), [X, Y] = this.punkt(mot(S.sted, this.radius(n), vei)), k = Math.max(S.langs, this.px(48, 42) / (Math.hypot(X - x, Y - y) || 1)), baand = 1 - klem(this.hel(n) * 8, 0, 1), d = this.px(21, 19), lx = x + (X - x) * k, ly = y + (Y - y) * k;
    const dekket = (this.scene === 'ring' && this.state.steder || []).some(p => { const [a, b] = this.punkt(p); return Math.abs(a - lx) < 44 * this.str && Math.abs(b - ly + d) < 26 * this.str; }); // står et merke oppå lappen, legger den seg under linja
    return { vei, x, y, X, Y, baand, lapp: [lx, ly + (dekket ? d : -d) * baand] };
  }
  tegnSirkler(c) {
    const { v } = this, vis = NR.filter(n => v['o_' + n] > .01), b = this.px(3.2, 2.6), g = c.globalAlpha; c.save();
    // Rundt Lake Taylor står det først bare et målebånd. Sirkelen kommer når eleven har funnet steder som passer: linja feier rundt og tegner den.
    for (const n of vis) {
      const S = ST[n], r = this.radius(n), k = this.hel(n), fra = this.retning(n), P = Array.from({ length: Math.ceil(k * 120) + 1 }, (_, i) => mot(S.sted, r, fra + Math.min(i * 3, k * 360))); if (k < .003) continue;
      c.globalAlpha = g * v['o_' + n] * klem(k * 5 - 4, 0, 1); this.bane(c, P, true); c.fillStyle = S.farge + '14'; c.fill(); c.save(); this.utenomNavn(c); c.globalAlpha = g * v['o_' + n] * klem((r * this.pxPerKm(S.sted[0]) / this.str - 24) / 24, 0, 1); this.bane(c, P, k > .999); c.lineCap = c.lineJoin = 'round'; c.strokeStyle = 'rgba(255,255,255,.92)'; c.lineWidth = b + 2.6; c.stroke(); c.strokeStyle = S.farge; c.lineWidth = b; c.stroke(); c.restore();
    }
    for (const n of vis) {
      const S = ST[n], { vei, x, y, X, Y, baand, lapp } = this.linje(n), q = this.px(8, 7);
      c.globalAlpha = g * v['o_' + n]; c.setLineDash([6, 5]); c.beginPath(); c.moveTo(x, y); c.lineTo(X, Y); c.strokeStyle = 'rgba(255,255,255,.95)'; c.lineWidth = 3.4 * this.str; c.stroke(); c.strokeStyle = S.farge; c.lineWidth = 2 * this.str; c.stroke(); c.setLineDash([]);
      if (baand > 0) { c.globalAlpha = g * v['o_' + n] * baand; c.lineCap = 'round'; for (const [f, w] of [['rgba(255,255,255,.95)', 6], [S.farge, 3]]) { c.strokeStyle = f; c.lineWidth = w * this.str; c.beginPath(); c.moveTo(X, Y - q); c.lineTo(X, Y + q); c.stroke(); } c.lineCap = 'butt'; c.globalAlpha = g * v['o_' + n]; }
      if (v.sveip > 0 && v.sveip < 1) { c.fillStyle = '#fff'; c.beginPath(); c.arc(X, Y, 6 * this.str, 0, 7); c.fill(); c.fillStyle = S.farge; c.beginPath(); c.arc(X, Y, 3.6 * this.str, 0, 7); c.fill(); }
      if (v.sveip > 0 && v.sveip < 1) c.globalAlpha *= klem((Math.abs(vei % 360 - 270) - 14) / 14, 0, 1); // tallet viker for navnet på stasjonen når linja feier forbi
      this.lapp(c, hele(this.radius(n)) + ' km', ...lapp, S.farge);
    }
    c.restore();
  }
  lapp(c, tekst, x, y, farge, px = this.px(14, 12.5)) { const b = bredde(c, tekst, px) + px, h = px * 1.6; x = Math.min(x, this.B - b / 2 - 5); c.fillStyle = farge; c.strokeStyle = '#fff'; c.lineWidth = 1.5; c.beginPath(); c.roundRect(x - b / 2, y - h / 2, b, h, h / 2); c.fill(); c.stroke(); skriv(c, tekst, x, y + .5, { px, vekt: 700, just: 'center', halo: null }); }
  // Den raske bølgen er en tynn ring, den trege er tykk.
  ringer(c, her, t, B, navn = 0, igjen = 9) {
    const ring = (r, b, a, farge) => { if (r <= 0 || a <= .01) return; const P = Array.from({ length: 90 }, (_, i) => mot(her, r, i * 4)); this.bane(c, P, true); c.strokeStyle = farge; c.globalAlpha = a; c.lineWidth = b * this.str; c.stroke(); };
    const k = this.str / this.pxPerKm(her[0]), rp = t * FART_P, rs = t * FART_S, ap = klem(1.25 - rp / 520, .12, 1), as = klem(1.3 - rs / 420, .1, 1); c.save(); const g = c.globalAlpha *= klem(igjen / 5, 0, 1); navn *= klem(((rp - rs) * this.pxPerKm(her[0]) / this.str - 24) / 24, 0, 1); // navnene kommer når det er plass mellom ringene
    for (const [d, a] of [[0, .95], [5, .4], [10, .18]]) ring(rp - d * k, d ? 1.4 : 2.2, a * ap * g, '#eafaff');
    for (const [d, b, a] of [[0, 5, .95], [9, 3.6, .5], [18, 2.6, .28], [27, 2, .14]]) ring(rs - d * k, b, a * as * g, '#ffe9b0');
    if (navn > .01) {
      const px = this.px(15), vei = this.navneside(her, B);
      for (const [r, n] of [[rp, 'P-bølge'], [rs, 'S-bølge']]) { const b = bredde(c, n, px), [x, y] = this.navnested(...this.punkt(mot(her, r, vei)), vei, b), rom = Math.min(x - 5, B - 5 - x - b); if (r < 14 || rom < 0) continue; c.globalAlpha = g * navn * klem(rom / 16, 0, 1); skriv(c, n, x, y, { px, vekt: 700 }); }
    }
    c.restore();
  }
  // Der navnet på en bølge begynner når ringen er kommet til (u, v): ved siden av ringen, eller rett over eller under den.
  navnested(u, v, vei, b) { const s = Math.sin(vei * Math.PI / 180), side = Math.abs(s) < .3 ? 0 : Math.sign(s), k = this.str; return side ? [u + side * 9 * k - (side < 0 ? b : 0), v - 4] : [u - b / 2, v + (vei ? 15 : -15) * k]; }
  // Navnene følger ringene i den retningen der de får best plass: innenfor kartet, over strimmelen og utenom stasjonene.
  navneside(her, B) {
    const [x, y] = this.punkt(her), b = this.px(66, 58), k = this.str, bunn = this.rulle().y - 12 * k, hindre = NR.map(n => [...this.punkt(ST[n].sted), n === this.st ? 1.75 * b : 13 * k]); let best = 60, flest = -1;
    for (const vei of [60, 120, 300, 240, 180, 0]) {
      let n = 0; for (let r = 40; r < 200; r += 8) { const [a, v] = this.navnested(x + r * k * Math.sin(vei * Math.PI / 180), y - r * k * Math.cos(vei * Math.PI / 180), vei, b); if (a > 5 && a + b < B - 5 && v > 12 * k && v < bunn) n += hindre.some(([X, Y, w]) => a < X + 14 * k && a + b > X - w && Math.abs(v - Y) < 20 * k) ? -3 : 1; }
      if (n > flest) { flest = n; best = vei; }
    }
    return best;
  }
  tegnBolger(c, B, H, na) {
    const s = this.skjelv, b = this.bolger; let gar = false;
    if (this.scene === 'lek') {
      // De tidligere skjelvene viker mens bølgene med navn går over kartet i fasiten.
      const str = this.str, g = c.globalAlpha; c.globalAlpha = g * (1 - (s ? this.v.navn * klem((s.slutt - this.tau(s, na)) / 4, 0, 1) : 0)); for (const e of this.egne) if (e !== s) { const [x, y] = this.punkt(e.her); stjerne(c, x, y, .8 * str); this.pausetall(c, e); } c.globalAlpha = g;
      if (s) {
        const t = this.tau(s, na), ferdig = t >= s.slutt, [x, y] = this.punkt(s.her); if (!ferdig) { gar = true; this.ringer(c, s.her, t, B, this.v.navn, s.slutt - t); } stjerne(c, x, y, str * (ferdig ? 1 : 1 + .5 * Math.exp(-t / 4) * Math.sin(t * 3) ** 2));
        if (t > s.ts) this.pausetall(c, s); if (ferdig) this.husk(s); if (t > s.ts + .5 && !s.meldt) { s.meldt = true; setTimeout(() => s === this.skjelv && this.vedSkjelv?.(s)); }
      }
    }
    if (b) { const t = (na - b.start) / 1000 * 10; if (t > 62) this.bolger = null; else { gar = true; if (t > 0) this.ringer(c, b.her, t, B, 0, 62 - t); } }
    if (!gar) this.lever = false;
  }
  // Det første ledige stedet for et tall ved et punkt: til høyre, til venstre, under, over eller på skrå. tatt: felter [x0, x1, y0, y1] der det alt står noe.
  ledig(c, tekst, px, [x, y], luft, opp, tatt) {
    const b = bredde(c, tekst, px), h = px * .62, v = klem(y, px, this.H - px), hoyre = x + luft, venstre = x - luft - b, midt = x - b / 2;
    return [[hoyre, v], [venstre, v], [midt, y + opp], [midt, y - opp], ...[hoyre, venstre].flatMap(u => [[u, y + opp * .8], [u, y - opp * .8]])].find(([u, w]) => u > 4 && u + b < this.B - 5 && w > h && w < this.H - h && !tatt.some(q => dekker([u, u + b, w - h, w + h], q)));
  }
  navnefelt(c) { const [x, y] = this.punkt(ST[this.st].sted), px = this.px(15), h = px * .62; return [x - 20 * this.str - bredde(c, ST[this.st].navn, px), x + 12 * this.str, y - h, y + h]; }
  // Et eget skjelv på kartet: teksten med pausen, stedet den står, og feltene stjerna og teksten fyller.
  skjelvfelt(s) {
    const { c, str } = this, px = this.px(14), [x, y] = this.punkt(s.her), t = hele(s.pause) + ' s', r = 9 * str, h = px * .62, [u, v] = this.ledig(c, t, px, [x, y], 11.5 * str, 18 * str, [this.navnefelt(c)]) ?? [x + 11.5 * str, y];
    return { t, sted: [u, v], felt: [[x - r, x + r, y - r, y + r], [u - 3, u + bredde(c, t, px) + 3, v - h, v + h]] };
  }
  pausetall(c, s) { const { t, sted } = this.skjelvfelt(s); skriv(c, t, ...sted, { px: this.px(14), vekt: 700 }); }
  // Hvor mye det rister på en stasjon akkurat nå, 0–1.
  risting(n, na) {
    if (this.scene === 'lek' && this.skjelv && n === this.st) { const t = this.tau(this.skjelv, na); return t < this.skjelv.slutt ? this.skjelv.kurve.topp(t - .6, t) : 0; }
    if (this.bolger) { const t = (na - this.bolger.start) / 1000 * 10, d = km(this.bolger.her, ST[n].sted), p = t - d / FART_P, s = t - d / FART_S; return s > 0 ? Math.exp(-s / 7) : p > 0 ? .28 : 0; }
    if (this.innhold === n && this.v.opptak > 0 && this.v.opptak < 1) { const t = ST[n].t0 + VINDU * this.v.opptak; return this.kurver?.[n].topp(t - .6, t) ?? 0; } return 0;
  }
  tegnStasjoner(c, na) {
    const px = this.px(15), str = this.str;
    for (const n of NR) {
      const S = ST[n], paa = this.aktive?.includes(n), q = this.risting(n, na), [X, Y] = this.punkt(S.sted), x = X + (q > .02 ? Math.sin(na / 17) * 4.5 * q : 0), y = Y + (q > .02 ? Math.cos(na / 23) * 2.5 * q : 0), r = (paa ? 10 : 7) * str; c.save(); if (!paa) c.globalAlpha *= .8;
      if (q > .02) { c.fillStyle = S.farge; const g = c.globalAlpha; c.globalAlpha = g * .28 * q; c.beginPath(); c.arc(X, Y, (15 + 15 * q) * str, 0, 7); c.fill(); c.globalAlpha = g; }
      c.shadowColor = 'rgba(0,0,0,.5)'; c.shadowBlur = 5; c.shadowOffsetY = 1.5; c.beginPath(); c.moveTo(x, y - r); c.lineTo(x + r * .95, y + r * .72); c.lineTo(x - r * .95, y + r * .72); c.closePath(); c.fillStyle = paa ? S.farge : '#e9eef2'; c.fill(); c.shadowColor = 'transparent'; c.strokeStyle = paa ? '#fff' : '#42525f'; c.lineWidth = (paa ? 2.2 : 1.4) * str; c.lineJoin = 'round'; c.stroke();
      if (paa) { skriv(c, S.navn, X - 16 * str, Y, { px, vekt: 700, just: 'right' }); } c.restore();
    }
  }
  // Målebånd fra stasjonen til det eleven peker på, og til stedene som er valgt. Tallene holder seg unna navnet, lappen, merkene og hverandre. De står stille mens eleven peker, og det som havner under tallet ved pekeren, viker.
  tegnBaand(c) {
    const { v } = this, str = this.str, px = this.px(15), h = px * .62, steder = this.state.steder ?? [], fra = ST[this.st].sted, [x, y] = this.punkt(fra), g = c.globalAlpha * v.o_LTZ, merker = steder.map(p => this.punkt(p)), P = this.peker && !this.viser ? this.punkt(this.peker) : null, igjen = 1 - klem(v.ring * 8, 0, 1);
    const baand = (p, a, luft) => ({ p: this.punkt(p), a: g * a, luft: luft * str, tekst: hele(km(p, fra)) + ' km' }), valgt = igjen > .01 ? steder.map(p => baand(p, igjen, 18)).reverse() : [], pek = P && !merker.some(([a, b]) => Math.hypot(a - P[0], b - P[1]) < 26) ? baand(this.peker, .92, 14) : null;
    c.save(); c.setLineDash([5 * str, 5 * str]); for (const { p, a } of [...valgt, ...pek ? [pek] : []]) { c.globalAlpha = a; c.beginPath(); c.moveTo(x, y); c.lineTo(...p); c.strokeStyle = 'rgba(8,20,30,.55)'; c.lineWidth = 4 * str; c.stroke(); c.strokeStyle = '#fff'; c.lineWidth = 1.9 * str; c.stroke(); }
    const [lx, ly] = this.linje(this.st).lapp, opptatt = [[lx - 30 * str, lx + 30 * str, ly - 12 * str, ly + 12 * str], this.navnefelt(c), ...merker.map(([a, b]) => [a - 14, a + 14, b - 14, b + 14])], ute = [];
    const plasser = (b, tatt, reserve) => { const u = this.ledig(c, b.tekst, px, b.p, b.luft, 27 * str, tatt) ?? reserve; return u && { ...b, u, felt: [u[0] - 4, u[0] + bredde(c, b.tekst, px) + 4, u[1] - h, u[1] + h] }; };
    for (const b of valgt) { const t = plasser(b, [...opptatt, ...ute.map(q => q.felt)]); if (t) ute.push(t); } const foran = pek && plasser(pek, opptatt, [pek.p[0] + pek.luft, pek.p[1]]);
    for (const { u, a, tekst } of [...ute.filter(q => !foran || !dekker(q.felt, foran.felt)), ...foran ? [foran] : []]) { c.globalAlpha = a; skriv(c, tekst, ...u, { px, vekt: 700 }); } c.restore();
  }
  tegnSteder(c) {
    const { v } = this;
    if (v.kryss > .01) for (const p of this.kryss()) { const [x, y] = this.punkt(p), u = v.puls % 1; c.save(); this.utenomNavn(c); c.globalAlpha *= v.kryss; c.strokeStyle = '#fff'; c.lineWidth = 3 * this.str; c.beginPath(); c.arc(x, y, 15 * this.str, 0, 7); c.stroke(); if (v.puls > 0 && v.puls < 3) { c.globalAlpha *= 1 - u; c.beginPath(); c.arc(x, y, (15 + 26 * u) * this.str, 0, 7); c.stroke(); } c.restore(); }
    if (v.geonet > .01) { const g = c.globalAlpha; c.globalAlpha = g * v.geonet; blink(c, ...this.punkt(SKJELV), (.6 + .4 * v.geonet) * this.str); c.globalAlpha = g; }
  }
  tegnStrimmel(c, B, H, na) {
    const r = this.rulle(B, H), { v } = this, liten = this.liten, px = this.px(14), str = this.str; strimmel(c, r); if (!this.kurver) return;
    if (this.innhold === 'lek') {
      // Så mange sekunder er det plass til på strimmelen. Lange pauser trenger flere, for pila skal begynne til høyre for navnet på stasjonen.
      const s = this.skjelv, xPen = r.x + r.b - (liten ? 46 : 74), sekunder = Math.max(54, ((s?.pause ?? 0) + 14.5) / (1 - (bredde(c, ST[this.st].navn, px) + 20) / (xPen - r.x))), pps = (xPen - r.x) / sekunder, t = s ? this.tau(s, na) : 0, q = { ...r, pps, tPen: t, xPen }; c.save(); c.beginPath(); c.roundRect(r.x, r.y, r.b, r.h, 5); c.clip(); rutenett(c, q);
      if (this.forrige) strek(c, { ...q, kurve: this.forrige.kurve, farge: ST[this.st].farge, tPen: this.forrige.ved + t, til: this.forrige.ved });
      strek(c, { ...q, kurve: s?.kurve ?? { y: [], t0: 0, slutt: 0 }, farge: ST[this.st].farge, fra: this.forrige ? 0 : -Infinity }); c.restore();
      if (s) { const X = T => xPen - (t - T) * pps; if (t > s.tp) this.merkestrek(c, r, X(s.tp), 'p', 1, v.navn > .5 ? 'P' : ''); if (t > s.ts) this.merkestrek(c, r, X(s.ts), 's', 1, v.navn > .5 ? 'S' : ''); if (t > s.tp) this.pause(c, r, X(s.tp), X(Math.min(t, s.ts)), hele(Math.min(t, s.ts) - s.tp) + ' s', 1, t < s.ts); }
      nal(c, q, s && t < s.slutt ? s.kurve.ved(t) : 0, 1, ST[this.st].farge);
    } else {
      const S = ST[this.innhold], K = this.kurver[this.innhold], u = v.opptak, xP = bl(r.x + r.b - (liten ? 46 : 74), r.x + r.b, myk(klem((u - .86) / .14, 0, 1))), q = { ...r, pps: r.b / VINDU, tPen: S.t0 + VINDU * u, xPen: xP, kurve: K, farge: S.farge, bredde: this.px(1.5, 1.25) }; c.save(); c.beginPath(); c.roundRect(r.x, r.y, r.b, r.h, 5); c.clip(); const X = t => r.x + (t - S.t0) * q.pps; rutenett(c, { ...q, tall: S.t0, px: this.px(13, 12), unna: v.strek > .3 ? [X(v.p) - 12 * str, X(v.s) + 12 * str] : [], tone: 20 * (1 - u), slutt: r.x + r.b - 28 - bredde(c, S.navn, px) }); c.restore(); strek(c, q);
      nal(c, q, u < 1 ? K.ved(q.tPen) : 0, 1 - klem((u - .86) / .12, 0, 1), S.farge);
      if (v.strek > .01) { const xp = X(v.p), xs = X(v.s), d = v.s - v.p; this.merkestrek(c, r, xp, 'p', v.strek, 'P'); this.merkestrek(c, r, xs, 's', v.strek, 'S'); this.pause(c, r, xp, xs, `${sek(d)} s × 8 = ${hele(d * ANTALL)} km`, v.strek);
        if (v.lupe > .01) { const R = klem(B * .07, 52, 72 * str), t = v[this.aktiv]; lupe(c, { x: klem(X(t), r.x + R, r.x + r.b - R), y: Math.max(R + 6, r.y - R - 8), R, kurve: K, t, farge: S.farge, a: v.lupe }); } }
    }
    // Navnet på stasjonen viker når S dras bort i hjørnet der det står.
    const S = ST[this.st], lek = this.innhold === 'lek', navn = bredde(c, S.navn, px); c.save(); if (!lek) c.globalAlpha = 1 - v.strek * klem((this.xAv(v.s) + 39 * str - (r.b - 10 - navn)) / (10 * str), 0, 1); skriv(c, S.navn, lek ? r.x + 10 : r.x + r.b - 10, lek ? r.y + px * 1.05 : r.y + r.h - px * .9, { px, f: S.farge, vekt: 700, just: lek ? 'left' : 'right', halo: '#f8f2e4' }); c.restore();
  }
  merkestrek(c, r, x, n, a, bokstav) {
    if (x < r.x - 1 || x > r.x + r.b + 1) return; const str = this.str, h = this.px(26, 24), b = (n === 's' ? 3.4 : 1.9) * str, w = 27 * str, paa = this.aktiv === n && this.v.lupe > .3; c.save(); c.globalAlpha = a; c.fillStyle = BLEKK; c.fillRect(x - b / 2, r.y + (bokstav ? 5 : 20), b, r.h - 10 - (bokstav ? 0 : 15));
    if (bokstav) { const y = r.y + r.h - h / 2 - 5; c.shadowColor = 'rgba(0,0,0,.35)'; c.shadowBlur = 5; c.shadowOffsetY = 2; c.fillStyle = this.dom?.[n] === undefined ? BLEKK : this.dom[n] ? '#1b8a50' : '#cf3b30'; const f = n === 'p' ? -1 : 1, X = x + f * (w / 2 - b / 2); c.beginPath(); c.roundRect(X - w / 2, y - h / 2, w, h, n === 'p' ? [7, 0, 0, 7] : [0, 7, 7, 0]); c.fill(); c.shadowColor = 'transparent'; if (paa) { c.strokeStyle = '#fff'; c.lineWidth = 2; c.stroke(); } skriv(c, bokstav, X, y + .5, { px: 15 * str, vekt: 800, just: 'center', halo: null }); } c.restore();
  }
  // Pausen mellom de to bølgene som en pil med tall. Er det trangt, står tallet til høyre for strekene.
  pause(c, r, x0, x1, tekst, a, teller = false) {
    const px = this.px(15), y = r.y + px * 1.15, b = bredde(c, tekst, px), plass = x1 - x0 > b + 26; if (x1 < r.x + 4) return; c.save(); c.globalAlpha = a; c.strokeStyle = c.fillStyle = BLEKK; c.lineWidth = 1.7;
    const A = Math.max(x0, r.x), pil = (x, d) => { c.beginPath(); c.moveTo(x, y); c.lineTo(x + 7 * d, y - 4); c.lineTo(x + 7 * d, y + 4); c.fill(); }; if (x1 - A > 16) { c.beginPath(); c.moveTo(A + 3, y); c.lineTo(x1 - 3, y); c.stroke(); if (x0 > r.x) pil(x0 + 2, 1); pil(x1 - 3, -1); }
    let x = plass && !teller ? (A + x1) / 2 : x1 + b / 2 + 12; if (teller && !plass || x + b / 2 > r.x + r.b - 6) x = x0 - b / 2 - 12; if (teller && plass) x = (A + x1) / 2; c.fillStyle = '#f9f3e6'; c.beginPath(); c.roundRect(x - b / 2 - 6, y - px * .78, b + 12, px * 1.56, 5); c.fill(); skriv(c, tekst, x, y + .5, { px, vekt: 700, f: BLEKK, just: 'center', halo: null }); c.restore();
  }
  dispose() { super.dispose(); this.runde++; }
}
