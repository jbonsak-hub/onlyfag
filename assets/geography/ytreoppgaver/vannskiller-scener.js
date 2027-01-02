// Scenene i «Tre dråper, tre hav»: hva kartet viser i hver deloppgave, og hva som skjer når fasiten åpnes.
import { bl, blandet, el, EUROPA, HAV, hentJson, jevn, klem, lagVei, myk, pause, plan, rolig, tidVed, trapes, ut, Vannkart } from './vannskiller-kart.js?v=1';
import { havnavn, kmtekst, puls } from './vannskiller-svar.js?v=1';

// Prikken skal ligge i havet. Navnet står til høyre for den.
const HAVSTED = { 1: [-15, 46.5], 2: [2.6, 56.8, 18], 3: [20.2, 59, 40], 4: [2, 66.5], 5: [38, 72.3], 6: [12, 38.6], 7: [34.4, 43.2], 8: [51, 39.9, 41, 0, true] };
const HAVHOY = { 8: [50.4, 42.4, 41, 0, true] }, HAVSMAL = { 3: [20.6, 59.6, 24] }; // i en høy figur og på telefon, så navnene ikke dekker hverandre
const velg = (f, ...k) => Object.fromEntries(k.map(i => [i, f.smal && HAVSMAL[i] || f.hoy && HAVHOY[i] || HAVSTED[i]]));
const ALLE = f => velg(f, 1, 2, 3, 4, 5, 6, 7, 8);
const ALPENE = [-620, -950, 160, -430], ELVENE = [-1500, -1440, 1650, 720];
const linje = (c, P) => { c.beginPath(); P.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); };

export class Europakart extends Vannkart {
  constructor(spec) { super({ ...spec }); this.hele = EUROPA; this.staa(EUROPA); }
  erLand(x, y) { const { d } = this; return !d?.r || d.r.r[d.rute(d.r, x, y)] > 0; }
  // Land på kartbildet, også der kartet ikke har elver, som på Island og i Tyrkia.
  erLandIBildet(x, y) { const { bilde: b, boks: [x0, y0, x1, y1] } = this.bilder.find(o => o.land), g = this.prikk_ ??= Object.assign(document.createElement('canvas'), { width: 1, height: 1 }).getContext('2d', { willReadFrequently: true }); if (x > x1) return true; g.clearRect(0, 0, 1, 1); g.drawImage(b, (x - x0) / (x1 - x0) * b.width, (y1 - y) / (y1 - y0) * b.height, 1, 1, 0, 0, 1, 1); return g.getImageData(0, 0, 1, 1).data[3] > 127; }
  // Hint ved feil hav: elva i feltet lyser opp, og en klar dråpe renner det første stykket.
  vinkElv(f) { const e = this.d.e; let best = -1; for (let l = 0; l < e.n; l++) if (e.felt[l] === f && (best < 0 || this.lengdeNed(l) > this.lengdeNed(best))) best = l; if (best < 0) return; const gml = this.draaper.find(d => d.hint); if (gml) this.draaper.splice(this.draaper.indexOf(gml), 1); const d = this.draape({ vei: this.d.nedover(best, e.start[best]), ms: 2600, oven: false, til: .82 }); d.hint = true; d.framme.then(async () => { await pause(900); for (let i = 1; i <= 12; i++) { d.alfa = 1 - i / 12; this.be(); await pause(30); } this.draaper = this.draaper.filter(q => q !== d); this.be(); }); }
  lengdeNed(l) { const { e } = this.d; this.ned_ ??= new Map(); if (!this.ned_.has(l)) { let s = 0; for (let q = l; q >= 0; q = e.neste[q]) s += e.s[e.start[q + 1] - 1] || 0; this.ned_.set(l, s); } return this.ned_.get(l); }
  knapper(liste) { const n = el('div', { class: 'vann-knapper', role: 'group', 'aria-label': 'Utsnitt' }, ...liste.map(k => { const b = el('button', { type: 'button', 'aria-pressed': String(Boolean(k.paa)) }, k.tekst); b.addEventListener('click', () => { n.querySelectorAll('button').forEach(q => q.setAttribute('aria-pressed', String(q === b))); k.ved(); }); return b; })); this.over.append(n); this.knappenode = n; this.knappeboks = null; for (const o of this.noder) this.plasserNode(o); this.noder.push({ node: n, hold: false, fast: true }); return n; }
  plasserNode(o) { if (!o.fast) super.plasserNode(o); }
  // Skiltet med avstanden står over paret, midt på streken eller under paret, der det ikke dekker et havnavn. w er halve bredden.
  skiltplass(p, a, b, D, w) {
    const x = klem((a[0] + b[0]) / 2, w + 4, this.B - w - 4), Y = [Math.min(a[1], b[1]) - 24, (a[1] + b[1]) / 2, Math.max(a[1], b[1]) + 24].map(y => klem(y, 16, this.H - 16)), dekker = i => i === 1 && D < 2 * w + 40 || this.noder.some(o => o.skjul && !o.ute && Math.abs(o.X - x) < o.b + w + 3 && Math.abs(o.Y - Y[i]) < o.h + 14);
    if (!this.lett && dekker(p.plass ?? 0)) p.plass = Math.max(0, [0, 1, 2].findIndex(i => !dekker(i))); return [x, Y[p.plass ?? 0]];
  }
  // Havnavnene viker for oversiktskartet nede til høyre, som kommer når kartet er zoomet inn.
  dekket(x, y, b, h) { const w = Math.min(190, this.B * .34); return Boolean(this.mini?.isConnected) && this.K.k > this.helt().k * 1.75 && x + b > this.B - w - 16 && y + h > this.H - w * .8 - 16; }
  // Kartet flyr til stedet og går over i skråbildet. Velger eleven noe annet underveis, blir kartet stående.
  async visSkraa(boks, ms, vent, inn) { const t = this.tur, s = this.skraavalg = (this.skraavalg ?? 0) + 1; this.flytt(boks, ms, trapes(.2, .25)); await pause(vent); if (t === this.tur && s === this.skraavalg) await this.til({ skraa: 1 }, inn); }
  skjulSkraa(ms) { this.skraavalg = (this.skraavalg ?? 0) + 1; this.til({ skraa: 0 }, ms); }
  rammeRundt(boks, n) { this.merker.push(c => { const a = this.v[n]; if (!(a > .01)) return; const [x0, y0] = this.px(boks[0], boks[3]), [x1, y1] = this.px(boks[2], boks[1]); c.globalAlpha = a; c.lineJoin = 'round'; c.strokeStyle = '#04101dcc'; c.lineWidth = 5; c.strokeRect(x0, y0, x1 - x0, y1 - y0); c.strokeStyle = '#ff4b3a'; c.lineWidth = 2.6; c.strokeRect(x0, y0, x1 - x0, y1 - y0); c.globalAlpha = 1; }); }
  punkt(x, y, { farge = '#ff4b3a', r = 6, n } = {}) { this.merker.push(c => { const a = n ? this.v[n] ?? 0 : 1; if (a < .01) return; const [px, py] = this.px(x, y); c.globalAlpha = a; c.fillStyle = '#04101dcc'; c.beginPath(); c.arc(px, py, r + 2.5, 0, 7); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(px, py, r + 1, 0, 7); c.fill(); c.fillStyle = farge; c.beginPath(); c.arc(px, py, r - 1.2, 0, 7); c.fill(); c.globalAlpha = 1; }); }
  // ── Byer ──
  // side: 'v' = navnet til venstre for merket, 'o' = over, 'h' = til høyre og litt opp, så elva under synes, ellers til høyre.
  by(n, x, y, side) { const o = this.node(n, x, y, { hold: false }); o.maal = q => Object.assign(q, side === 'o' ? { b: n.offsetWidth / 2, h: n.offsetHeight - 8.5 } : { b: side === 'v' ? n.offsetWidth - 15 : 15, h: n.offsetHeight / 2 }); o.b = undefined; this.plasserNode(o); return o; }
  // ── Dråper eleven slipper selv ──
  visDraape(d, s, ferdig = false) { const V = lagVei(s.vei), ms = ferdig ? 0 : klem(1500 + V.L * 1.35, 1700, 5200); d.fig = this.draape({ vei: V, hav: s.hav, ms, felt: s.felt }); if (ferdig) Object.assign(d.fig, { u: 1, stoppet: true, fall: 0 }); d.fig.valg = d; d.fig.framme.then(() => puls(this.havnoder?.get(s.hav))); this.draaper = this.draaper.filter(q => !q.valg || this.holdt(q.valg)); this.siste = d; }
  holdt(d) { const s = this.scene?.state?.draaper; return !s || s.includes(d) || d === this.siste; }
  // Går nærmere det beste paret når den siste dråpen er framme, eller har rent ut av bildet.
  async naermere(b, minst, vent) {
    const t = this.nt = (this.nt ?? 0) + 1, tur = this.tur, far = this.K.k < this.helt().k * 2.2; await Promise.race([far && !vent ? this.siste?.fig.framme : pause(vent ?? 1300), pause(5600)]); await pause(far ? 350 : 0); if (t !== this.nt || tur !== this.tur) return;
    const w = Math.max(minst, b.d * 5.2), x = (b.a.x + b.b.x) / 2, y = (b.a.y + b.b.y) / 2, h = w * .42, K = this.passe([x - w / 2, y - h / 2, x + w / 2, y + h / 2], this.B, this.H); if (K.k > this.helt().k * 1.15) await this.flytt(K, 1500);
  }
}

// ── a) Lunghinpasset ──
// Nærbildene, skråbildet og de tre veiene: V er veien på kartet helt til havet, S er starten på veien i skråbildet.
const hentPass = f => f.pass ??= (async () => {
  const [J] = await Promise.all([hentJson('vannskiller-lunghin.json'), f.klar]), [mx, my] = f.midt = J.midt, rundt = (b, h) => [mx - b / 2, my - h / 2, mx + b / 2, my + h / 2];
  const [skraa] = await Promise.all([f.leggSkraa('vannskiller-pass.webp', J.pass), ...[[3, 600, 400], [2, 190, 126], [1, 60, 40]].map(([i, b, h]) => f.leggBilde(`vannskiller-lunghin-${i}.webp`, rundt(b, h), { myk: .1 }))]); f.skraa = skraa; f.passboks = rundt(13, 9);
  return J.veier.map(v => {
    let x = 0, y = 0; const P = [], e = f.d.e; for (let i = 0; i < v.vei.length; i += 2) { x += v.vei[i]; y += v.vei[i + 1]; P.push([mx + x / 100, my + y / 100, 9]); }
    const felt = f.d.felt.findIndex(q => q?.navn === v.navn), [ex, ey] = P.at(-1), n = f.d.naermest(ex, ey, l => e.felt[l] === felt && e.areal[l] > 900), Q = J.pass.veier[v.navn], s = Float64Array.from(Q, q => q[2]), L = s.at(-1);
    return { navn: v.navn, hav: f.d.felt[felt].hav, V: lagVei([...P, ...f.d.nedover(n.l, n.i + 1)]), S: { n: Q.length, x: Float64Array.from(Q, q => q[0]), y: Float64Array.from(Q, q => -q[1]), s, t: s.map(q => q / L), L, skala: 125 } };
  });
})().catch(e => { f.pass = null; throw e; });
const RENN = { Rhinen: [4.3, 5200, 'mot nord', 0, -26], Donau: [4.7, 5000, 'mot øst', 50, 10], Po: [2.45, 3300, 'mot sør', 54, 0] }, UTE = 190; // km dråpene renner før eleven svarer, og tida de bruker
const tilPasset = f => f.visSkraa(f.passboks, 1900, 1250, 650);
export const passet = {
  navn(f) { if (!f.noder.some(o => o.node.matches('.vann-hav'))) havnavn(f, ALLE); },
  ute(f) { f.staa(EUROPA); f.v.ramme = 1; f.rammeRundt(ALPENE, 'ramme'); this.navn(f); hentPass(f); },
  async inn(f) { const t = f.tur; await hentPass(f); if (t !== f.tur) return; f.til({ ramme: 0 }, 1300); f.flytt(f.passboks, 4300, trapes(.22, .2)); await pause(3250); if (t !== f.tur) return; f.til({ naer: 1.05 }, 3600, ut); await f.til({ skraa: 1 }, 900); if (t === f.tur) this.regn(f, true); },
  async vis(f, state) { this.state = state; const t = f.tur; this.navn(f); await hentPass(f); if (t !== f.tur || state.revealed) return; if (!f.K || f.K.k < .01) f.staa(EUROPA); await tilPasset(f); if (t === f.tur) this.regn(f, true); },
  // Tre dråper faller side om side og renner hver sin vei ned fra passet.
  async regn(f) {
    const t = f.tur, veier = await hentPass(f); if (t !== f.tur) return; f.draaper = []; this.skilt(f);
    for (const [i, v] of veier.entries()) { const [km, ms, retning, dx, dy] = RENN[v.navn], til = km / v.S.L, d = f.draape({ vei: v.S, rom: 'skraa', str: 1.1, ms, vent: 250 + i * 360, kart: u => til * (1 - (1 - u) ** 1.55) }); d.framme.then(() => { if (t !== f.tur || this.state?.revealed) return; const s = v.S, j = s.s.findIndex(q => q >= km); f.node(el('span', { class: 'vann-skilt liten' }, retning), s.x[j], s.y[j], { dy, rom: 'skraa', form: () => ({ dx: f.smal && !dx ? -46 : dx }) }); }); const k = f.draape({ vei: v.V, oven: false }); Object.assign(k, { stoppet: true, u: tidVed(v.V, 3) }); k.ute = v; }
    f.knapper([{ tekst: 'Ved passet', paa: true, ved: () => tilPasset(f) }, { tekst: 'Følg elvene', ved: () => this.folg(f) }]);
  },
  skilt(f) { const [x, y] = f.skraa.midt; if (!f.noder.some(o => o.skilt)) f.node(el('span', { class: 'vann-skilt' }, 'Lunghinpasset'), x, -y, { dx: 66, dy: -74, rom: 'skraa' }).skilt = true; f.merker.push(c => { const a = f.v.skraa; if (a < .01) return; const [px, py] = f.px(x, -y, f.KS); c.strokeStyle = `rgba(255,255,255,${.85 * a})`; c.lineWidth = 1.6; linje(c, [[px + 42, py - 60], [px + 6, py - 9]]); c.stroke(); }); },
  // Kartet trekker seg ut, og dråpene renner et stykke til, så eleven kan følge elvene resten av veien selv.
  folg(f) { f.skjulSkraa(700); f.flytt(ELVENE, 3200, trapes(.15, .35)); const na = performance.now(); for (const d of f.draaper) if (d.ute) { const V = d.V; Object.assign(d, { stoppet: rolig.matches, t0: na + 300, fall: 0, ms: 2900, kart: u => tidVed(V, 3 * (UTE / 3) ** u), til: 1, u: rolig.matches ? tidVed(V, UTE) : d.u }); } f.be(); },
  async fasit(f, vis) {
    const t = ++f.tur, S = this.state ?? {}, veier = await hentPass(f); if (t !== f.tur) return; f.draaper = []; f.merker = []; f.skiller = null; f.kamerafunk = null; f.sett('skille', 0); for (const o of f.noder) if (!o.node.matches('.vann-hav')) o.node.remove(); f.noder = f.noder.filter(o => o.node.isConnected); this.navn(f);
    if (!vis) { await tilPasset(f); if (t === f.tur) this.regn(f); return; }
    if (S.sett || rolig.matches) { for (const v of veier) Object.assign(f.draape({ vei: v.V, hav: v.hav, oven: false }), { stoppet: true, u: 1 }); f.til({ skraa: 0 }, 400); f.flytt(ELVENE, 900); this.slutt(f); return; } S.sett = true;
    if ((f.v.skraa ?? 0) < .9) await tilPasset(f); if (t !== f.tur) return; this.skilt(f);
    for (const v of veier) { const km = 3 / v.S.L; f.draape({ vei: v.S, rom: 'skraa', hav: v.hav, str: 1.25, ms: 2700, kart: u => km * u * (.35 + .65 * u) }); } await pause(3000); if (t !== f.tur) return;
    // Reisen: kartet trekker seg ut i jevn fart, og dråpene øker farten like mye, så de ser ut til å renne like fort hele veien.
    const T = 9800, E = trapes(.1, .3), S1 = Math.max(...veier.map(v => v.V.L)), ender = () => [f.passe(f.passboks, f.B, f.H), f.passe(ELVENE, f.B, f.H)], skala = (a, b, u) => a.k * (b.k / a.k) ** E(u), km = () => { const [a, b] = ender(), u = f.v.reise; return bl(3 * a.k, S1 * 1.004 * b.k, u) / skala(a, b, u); };
    f.v.reise = 0; f.kamerafunk = () => { const [a, b] = ender(), k = skala(a, b, f.v.reise), w = (1 / k - 1 / a.k) / (1 / b.k - 1 / a.k); return { x: bl(a.x, b.x, w), y: bl(a.y, b.y, w), k }; };
    for (const v of veier) f.draape({ vei: v.V, hav: v.hav, str: 1.15, oven: false }).styr = () => tidVed(v.V, km()); for (const d of f.draaper) if (d.styr) d.framme.then(() => t === f.tur && puls(f.havnoder.get(d.hav))); f.til({ skraa: 0 }, 1100); await f.til({ reise: 1 }, T, jevn); if (t !== f.tur) return;
    f.kamerafunk = null; f.staa(ELVENE); await pause(250); if (t === f.tur) this.slutt(f);
  },
  slutt(f) { f.skiller = { krav: q => [2, 6, 7].includes(q.hv) && [2, 6, 7].includes(q.hh), navn: 'tre' }; f.sett('sveip', 0); f.sett('skille', 1); f.v.pass = 0; f.punkt(...f.midt, { n: 'pass' }); f.til({ sveip: 1 }, 1700); f.til({ pass: 1, elvelys: .42 }, 700); for (const [n, lo, la, dx, dy] of [['Rhinen', 7.6, 50.35, 34, 4], ['Donau', 20.3, 45.2, 0, 20], ['Po', 10.6, 45.05, 0, -16]]) f.node(el('span', { class: 'vann-skilt liten' }, n), ...plan(lo, la), { dx, dy }); f.knapper([{ tekst: 'Følg dråpene igjen', ved: () => { this.state.sett = false; this.fasit(f, true); } }]); },
};

// ── b) og c) Koble felt og hav ──
// Elvenavn som ville havnet oppå hverandre når kartet trekker seg ut, glir litt fra hverandre på veien.
const spreNavn = (f, boks) => {
  const K = f.passe(boks, f.B, f.H), N = f.noder.filter(o => o.node.matches('.vann-felt')).map(o => ({ o, x: (o.x - K.x) * K.k + o.dx, y: (K.y - o.y) * K.k + o.dy, b: o.node.offsetWidth, m: 0 })).sort((a, b) => a.x - b.x);
  N.forEach((b, i) => { for (const a of N.slice(0, i)) { const over = (a.b + b.b) / 2 + 5 - (b.x + b.m - a.x - a.m); if (over > 0 && Math.abs(a.y - b.y) < 29) { a.m -= over / 2; b.m += over / 2; } } }); for (const { o, m } of N) o.node.style.marginLeft = m + 'px';
};
// alle: kartet til slutt, der alt land får farge: { boks, sted: figur => ({ hav: [lengde, bredde] }) }, eller true for hele Europa.
export const koble = (felt, boks, alle) => ({
  vis(f, state) { this.state = state; f.framhevet = felt.map(q => q[0]); f.til({ dempe: 1 }, 700); f.flytt(boks, 1100); },
  async fasit(f, vis) {
    const t = ++f.tur; if (!vis) { f.til({ skille: 0 }, 300); return; } const nr = new Set(felt.map(q => q[0]));
    const slutt = alle === true ? { boks: EUROPA, sted: ALLE } : alle; if (!alle) { f.skiller = { krav: s => nr.has(s.v) && nr.has(s.h), navn: 'b' }; f.sett('sveip', 0); f.sett('skille', 1); await f.til({ sveip: 1 }, 1700); return; }
    // Hele Europa: først trekker kartet seg ut, så får alt land farge, og til slutt lyser vannskillene opp fra vest til øst.
    // Åpnes fasiten på nytt, er kartet alt trukket ut og farget. Da kommer vannskillene med en gang.
    const lys = () => { f.skiller = { krav: () => true, navn: 'alle' }; f.sett('sveip', 0); f.sett('skille', 1); }, farget = () => f.farger.filter(q => q.n.startsWith('fyllh')); if (farget().length) { lys(); f.til({ sveip: 1 }, 2400); return; }
    await pause(500); if (t !== f.tur) return; for (const o of f.noder) if (o.node.matches('.vann-hav:not(.brikke)') || f.smal && alle === true) o.node.remove(); else if (o.node.matches('.brikke')) { o.node.classList.add('borte'); o.node.disabled = true; } f.noder = f.noder.filter(o => o.node.isConnected); for (const o of f.noder) if (o.node.matches('.vann-felt')) o.form = () => ({ vekk: f.smal && alle === true }); havnavn(f, slutt.sted); spreNavn(f, slutt.boks); f.til({ dempe: 0 }, 1300); await f.flytt(slutt.boks, 1600); if (t !== f.tur) return; f.framhevet = []; const H = Object.keys(slutt.sted(f)).map(Number);
    lys(); Promise.all(H.map(k => f.fyll('h' + k, k, 1500))).then(() => { const F = farget(); if (F.length) { f.farger = F; f.be(); } }); await pause(900); if (t === f.tur) f.til({ sveip: 1 }, 2400);
  },
});

// ── d) Slipp en regndråpe ──
export const slipp = {
  vis(f, state) {
    this.state = state; f.fri = true; f.maksK = 4.2; havnavn(f, ALLE); f.flytt(EUROPA, 1000); f.par = null; f.mini = el('button', { type: 'button', class: 'vann-mini' }, 'Hele Europa'); f.mini.hidden = true; f.mini.addEventListener('click', () => { f.nt++; f.flytt(EUROPA, 1400); }); f.over.append(f.mini); f.noder.push({ node: f.mini, fast: true });
    f.tegnOver = (c, na) => { // streken mellom de to nærmeste dråpene, og et lite oversiktskart når vi er tett på
      const p = f.par; if (p) { const a = f.px(p.a.x, p.a.y), b = f.px(p.b.x, p.b.y), D = Math.hypot(a[0] - b[0], a[1] - b[1]); for (const q of [a, b]) { c.strokeStyle = '#fff'; c.lineWidth = 2; c.beginPath(); c.arc(...q, 10, 0, 7); c.stroke(); } if (D > 24) { const u = 12 / D; c.setLineDash([5, 5]); c.strokeStyle = '#fff'; c.lineWidth = 2; linje(c, [[bl(a[0], b[0], u), bl(a[1], b[1], u)], [bl(b[0], a[0], u), bl(b[1], a[1], u)]]); c.stroke(); c.setLineDash([]); } const t = kmtekst(p.d) + ' km'; c.font = '700 14px Inter, system-ui, sans-serif'; const w = c.measureText(t).width / 2 + 9, [X, Y] = f.skiltplass(p, a, b, D, w); c.fillStyle = '#071828e0'; c.beginPath(); c.roundRect(X - w, Y - 13, 2 * w, 26, 13); c.fill(); c.fillStyle = '#fff'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(t, X, Y + .5); }
      f.minikart(c, na);
    };
  },
  fasit(f, vis) { const p = f.par; if (!vis) { f.til({ skille: 0 }, 300); return; } f.skiller = { krav: () => true, navn: 'alle' }; f.sett('sveip', 1); f.til({ skille: 1 }, 1400); if (p) f.naermere(p, 250, 250); },
};
// Oversikt nede i hjørnet: hele Europa med veiene dråpene har tatt.
Europakart.prototype.minikart = function (c) {
  const a = klem((this.K.k / this.helt().k - 1.5) / .5, 0, 1), L = this.bilder.find(o => o.land); if (this.mini && this.mini.hidden !== a < .5) this.mini.hidden = a < .5; if (a <= 0 || !L) return; const w = Math.min(190, this.B * .34), h = w * .8, x0 = this.B - w - 10, y0 = this.H - h - 10, [X0, Y0, X1, Y1] = [-2150, -1950, 2900, 2090], k = w / (X1 - X0), X = x => x0 + (x - X0) * k, Y = y => y0 + (Y1 - y) * k;
  c.save(); c.globalAlpha = a; c.shadowColor = '#020a14'; c.shadowBlur = 12; c.fillStyle = '#12304b'; c.beginPath(); c.roundRect(x0, y0, w, h, 9); c.fill(); c.shadowBlur = 0; c.clip(); const b = L.boks; c.drawImage(L.bilde, X(b[0]), Y(b[3]), (b[2] - b[0]) * k, (b[3] - b[1]) * k); c.lineJoin = c.lineCap = 'round';
  for (const d of this.draaper) { const n = d.V.n; c.strokeStyle = d.farge; c.lineWidth = 2; c.beginPath(); let forst = true, lx = 0, ly = 0; for (let i = 0; i < n && d.V.t[i] <= d.u; i++) { const px = X(d.V.x[i]), py = Y(d.V.y[i]); if (!forst && Math.abs(px - lx) + Math.abs(py - ly) < 1) continue; forst ? c.moveTo(px, py) : c.lineTo(px, py); forst = false; lx = px; ly = py; } c.stroke(); if (!d.stoppet) { c.fillStyle = '#fff'; c.beginPath(); c.arc(lx, ly, 2.6, 0, 7); c.fill(); } }
  const r = [X(this.K.x) - this.B / 2 / this.K.k * k, Y(this.K.y) - this.H / 2 / this.K.k * k, this.B / this.K.k * k, this.H / this.K.k * k]; c.strokeStyle = '#ff4b3a'; c.lineWidth = 2; c.strokeRect(...r); c.restore(); c.strokeStyle = `rgba(255,255,255,${.4 * a})`; c.lineWidth = 1; c.beginPath(); c.roundRect(x0, y0, w, h, 9); c.stroke();
};

// ── e) Der tre hav møtes ──
const TRE = [[5.48, 47.95, 'ved landsbyen Récourt i Frankrike'], [9.67, 46.41, 'ved Lunghinpasset i Sveits, der de tre dråpene falt'], [16.68, 50.06, 'ved fjellet Klepáč, på grensa mellom Tsjekkia og Polen'], [33.87, 55.87, 'ved Sytsjovka vest i Russland'], [37.36, 61.06, 'ved Atleka nordvest i Russland'], [12.2, 62.79, 'ved Skarddørsjøane, på grensa mellom Norge og Sverige'], [23.8, 68.83, 'på grensa mellom Norge og Finland']];
export const trehav = {
  steder: f => f.d.tre.map(p => ({ ...p, navn: TRE.map(q => [Math.hypot(...plan(q[0], q[1]).map((v, i) => v - [p.x, p.y][i])), q[2]]).sort((a, b) => a[0] - b[0])[0][1] })),
  naer(f, p, slakk = 1) { return f.husk(p, 'naer' + slakk, (x, y, k) => { const g = Math.max((matchMedia('(pointer: coarse)').matches ? 20 : 14) / k, 45) * slakk; return this.steder(f).map(s => ({ ...s, d: Math.hypot(s.x - x, s.y - y) })).sort((a, b) => a.d - b.d).find(s => s.d < g) ?? null; }); },
  vis(f, state) { this.state = state; this.valgt = null; f.fri = true; f.maksK = 2.4; f.flytt(EUROPA, 1000); for (const k of [1, 2, 3, 4, 5, 6, 7, 8]) f.fyll('h' + k, k, state.revealed ? 0 : 900); f.skiller = { krav: () => true, navn: 'alle' }; f.sett('sveip', 1); f.til({ skille: 1 }, 900); havnavn(f, ALLE); f.d.klargjor(); },
  async fasit(f, vis) {
    const t = ++f.tur; f.merker = []; f.draaper = []; if (!vis) { if (f.K.k > f.helt().k * 1.1) f.flytt(EUROPA, 1000); f.be(); return; } const S = this.steder(f), valgt = this.valgt ??= this.state.pek && this.naer(f, this.state.pek.p) || S[1]; f.v.ring = 0; f.til({ ring: 1 }, 900);
    f.merker.push(c => { for (const s of S) { const [x, y] = f.px(s.x, s.y), a = f.v.ring, meg = s.x === valgt.x; c.globalAlpha = a; for (const [w, q] of [[5, '#04101dcc'], [meg ? 3 : 2, '#fff']]) { c.strokeStyle = q; c.lineWidth = w; c.beginPath(); c.arc(x, y, (meg ? 15 : 9) * (1.6 - .6 * a), 0, 7); c.stroke(); } c.globalAlpha = 1; } }); await f.d.klargjor(); if (t !== f.tur || !f.viser) return;
    // Kartet går nær stedet, tre dråper faller side om side, og så trekker det seg ut mens de renner.
    if (!rolig.matches) { await pause(700); if (t !== f.tur || !f.viser) return; await f.flytt({ x: valgt.x, y: valgt.y, k: f.helt().k * 3.4 }, 1700); if (t !== f.tur || !f.viser) return; } let nr = 0;
    for (const h of valgt.hav) { let s = null; for (let r = 12; r < 90 && !s; r += 8) for (let v = 0; v < 24 && !s; v++) { const x = valgt.x + r * Math.cos(v / 24 * 6.283), y = valgt.y + r * Math.sin(v / 24 * 6.283); if (f.d.havVed(x, y) === h) s = f.d.slipp(x, y); } if (s) { const V = lagVei([[valgt.x, valgt.y, 9], ...s.vei]); f.draape({ vei: V, hav: h, farge: blandet(HAV[h], '#ffffff', .5), kontur: true, vent: nr++ * 220, ms: klem(3200 + V.L * 1.5, 3600, 6800) }).framme.then(() => t === f.tur && puls(f.havnoder?.get(h))); } }
    await pause(1500); if (t === f.tur && f.viser) f.flytt(EUROPA, 3600, trapes(.15, .4));
  },
};

// ── f) Volga ──
const KASPIHAVET = [[47.7, 45.5], [49, 46.3], [51, 46.8], [52.7, 46.6], [52.6, 45.5], [51, 45], [50.2, 44.5], [50.6, 43.6], [51.3, 42.9], [52.3, 42.2], [52.5, 41.2], [52.7, 40], [53.3, 39], [53.5, 37.3], [51.8, 36.9], [50.3, 37.6], [49.2, 38.6], [49.9, 40], [49.4, 40.9], [48.7, 42], [47.8, 43.1], [47.6, 44]]; // grovt omriss, der dampen stiger
const damp = {}, dampbilde = () => { const c = document.createElement('canvas'), g = (c.width = c.height = 64, c.getContext('2d')), q = g.createRadialGradient(32, 32, 0, 32, 32, 32); for (const [i, a] of [[0, 1], [.25, .8], [.5, .38], [.75, .1], [1, 0]]) q.addColorStop(i, `rgba(240,249,255,${a})`); g.fillStyle = q; g.fillRect(0, 0, 64, 64); return c; };
// Hele Volga-feltet med den nordlige delen av Kaspihavet. Er figuren bred, vises mer av Europa i vest.
const VOLGA = (B, H) => { const k = Math.min(B / 2450, H / 2760), x = 2120; return { k, x: Math.min(x, 3420 - B / 2 / k), y: 480 }; }, KASPI = (B, H) => { const k = Math.min(B / 1700, H / 1500); return { k, x: Math.min(2750, 3480 - B / 2 / k), y: -560 }; };
export const volga = {
  vis(f, state) { this.state = state; f.kanter = [[3080, 3500], [-3200, -4150]]; f.flytt(VOLGA, 1300); const i = f.d.felt.findIndex(q => q?.navn === 'Volga'); f.framhevet = [i]; f.til({ dempe: 1 }, 700); f.fyll('f' + i, 8, 1500); havnavn(f, { 7: [34.4, 43.1], 8: [50.7, 42.2], 3: [19.8, 57.6] }); this.start(f, i, state.revealed); },
  start(f, i, ferdig) { const e = f.d.e; let l = -1, m = 0; for (let q = 0; q < e.n; q++) if (e.felt[q] === i && e.x[e.start[q]] < 1260 && f.lengdeNed(q) > m) { m = f.lengdeNed(q); l = q; } if (l < 0) return; const d = f.draape({ vei: f.d.nedover(l, e.start[l]), hav: 8, ms: ferdig ? 1 : 6500, vent: ferdig ? 0 : 900, str: 1.15 }); d.framme.then(() => puls(f.havnoder?.get(8))); this.d = d; },
  // Vannet stiger opp fra innsjøen som damp: myke dotter som løfter seg fra vannflaten og driver av sted.
  fasit(f, vis) {
    f.merker = []; if (!vis) { f.flytt(VOLGA, 1100); return; } f.flytt(KASPI, 2000); f.v.damp = 0; f.til({ damp: 1 }, 2600); const P = [], ring = KASPIHAVET.map(q => plan(...q)), inne = (x, y) => ring.reduce((p, [ax, ay], j) => { const [bx, by] = ring[(j + 1) % ring.length]; return (ay > y) !== (by > y) && x < (bx - ax) * (y - ay) / (by - ay) + ax ? !p : p; }, false); for (let i = 0; P.length < 130 && i < 4000; i++) { const x = 2400 + (i * .754877) % 1 * 800, y = -1300 + (i * .569840) % 1 * 1400; if (inne(x, y)) P.push({ x, y, o: (i * .618034) % 1, v: .7 + (i * .37) % .6, r: .7 + (i * .731) % .7 }); }
    const S = damp.bilde ??= dampbilde(); f.merker.push((c, na) => { f.lever ||= f.glans > 0; const t = rolig.matches ? 2 : na / 1000, m = klem(f.K.k / .25, .7, 1.6); for (const p of P) { const u = (t * .16 * p.v + p.o) % 1, [x, y] = f.px(p.x, p.y), r = (16 + u * 42) * p.r * m, a = f.v.damp * .2 * Math.sin(Math.PI * u) ** .8; c.globalAlpha = a; c.drawImage(S, x + u * u * 46 * m - r, y - u * 84 * m - r * .8, 2 * r, 1.6 * r); } c.globalAlpha = 1; });
  },
};

// ── g) Basel 1986 ──
const RHINEN = [-930, -740, -60, 190], BASEL = [7.6, 47.56];
export const basel = {
  ute(f) { f.staa(EUROPA); f.v.ramme = 1; f.rammeRundt([-900, -720, -110, 130], 'ramme'); },
  async inn(f) { f.til({ ramme: 0 }, 1400); const t = f.tur; await f.flytt(RHINEN, 2600); if (t === f.tur) this.paa(f); },
  paa(f) { const i = f.d.felt.findIndex(q => q?.navn === 'Rhinen'); f.framhevet = [i]; f.til({ dempe: 1 }, 900); const [x, y] = plan(...BASEL); f.punkt(x, y, { r: 9 }); if (!this.merket?.isConnected) { this.merket = el('span', { class: 'vann-skilt liten' }, 'Basel'); f.node(this.merket, x, y, { dx: -44, hold: false }); } havnavn(f, q => q.smal ? {} : { 2: [2.7, 52.95] }); },
  vis(f, state) { this.state = state; if (f.surface.closest('.introduserer')) return; f.flytt(RHINEN, f.K ? 1300 : 0); this.paa(f); },
  async fasit(f, vis) {
    const t = f.tur; f.draaper = []; for (const o of f.noder) o.node.classList.remove('rammet'); if (!vis) { f.be(); return; } const [x, y] = plan(...BASEL), i = f.framhevet[0], n = f.d.naermest(x, y, l => f.d.e.felt[l] === i && f.d.e.areal[l] > 20000), V = lagVei([[x, y, 2], ...f.d.nedover(n.l, n.i + 1)]), d = f.draape({ vei: V, farge: '#ff3b2e', ms: 7000, oven: false, str: 1.5 });
    const byer = f.noder.filter(o => o.node.classList.contains('vann-by')), tatt = new Set(); f.merker.push(() => { if (f.tur !== t) return; for (const o of byer) { if (tatt.has(o)) continue; let m = Infinity; for (let j = 0; j < V.n && V.t[j] <= d.u; j++) m = Math.min(m, Math.hypot(V.x[j] - o.x, V.y[j] - o.y)); if (m < 26) { tatt.add(o); o.node.classList.add('rammet'); } } });
  },
};
