// «Vannskillet i Norge»: fra Djupvatnet til havet, norske elver til hvert sitt hav, og regnet som krysser grensa mot Sverige.
import { bl, el, geo, inni, hentJson, jevn, klem, lagVei, myk, pause, plan, rolig, tidVed, trapes, ut } from './vannskiller-kart.js?v=1';
import { Europakart, koble } from './vannskiller-scener.js?v=1';
import { havnavn, kobleSvar, puls, tall } from './vannskiller-svar.js?v=1';

// Utsnitt i km i kartplanet: hele landet, kartet eleven arbeider med, og det fine kartet over Sør-Norge og Vest-Sverige.
const LANDET = [-720, 560, 640, 2200], SOR = [-600, 660, 60, 1310], FINT = [-660, 540, 159.5, 1640], GEIRANGER = [-470, 1090, -338, 1180], OSTLANDET = [-580, 555, 60, 1265], GRENSA = [-420, 585, 180, 1480];
const SJO = { 2: [3.3, 61.1], 4: [2.6, 62.9], 9: [9.2, 57.95] }, ost = f => f.smal ? [-580, 470, 60, 1265] : OSTLANDET; // på telefon tar knappene mer av kartet
const linje = (c, P) => { c.beginPath(); P.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); };

export class Norgekart extends Europakart {
  constructor(spec) { super({ elver: 'vannskiller-norge-elver.bin', flater: 'vannskiller-norge-flater.json', finere: ['vannskiller-norge.webp', FINT, { land: true, myk: .05 }], ...spec }); this.hele = [-640, 570, 160, 1560]; this.staa(LANDET); }
  // Grensa mot Sverige: de samme linjene som flatene, så streken og rettingen alltid stemmer.
  grensebane() { return this.grenseP ??= (() => { const p = new Path2D(); this.grenselinjer = this.d.linjer.filter((_, i) => this.d.sider[i].grense); for (const L of this.grenselinjer) { p.moveTo(L[0], L[1]); for (let i = 2; i < L.length; i += 2) p.lineTo(L[i], L[i + 1]); } return p; })(); }
  tegnGrense(c, K) { const p = this.grensebane(); this.verden(c, K); c.lineJoin = 'round'; c.lineCap = 'butt'; c.strokeStyle = 'rgba(6,18,30,.6)'; c.lineWidth = 3.6 / K.k; c.stroke(p); c.setLineDash([7 / K.k, 4.5 / K.k]); c.strokeStyle = '#ff6b75'; c.lineWidth = 2 / K.k; c.stroke(p); c.setLineDash([]); }
  tilGrensa(x, y) { this.grensebane(); let m = Infinity; for (const L of this.grenselinjer) for (let i = 2; i < L.length; i += 2) { const ax = L[i - 2], ay = L[i - 1], bx = L[i] - ax, by = L[i + 1] - ay, u = klem(((x - ax) * bx + (y - ay) * by) / (bx * bx + by * by || 1), 0, 1); m = Math.min(m, Math.hypot(ax + u * bx - x, ay + u * by - y)); } return m; }
  // Omtrentlig avstand til sjøen i km, målt i trinn på 10 km. 0 ute i sjøen.
  fraKysten(x, y) { const { bilde, boks } = this.land ?? {}; if (!bilde) return 0; this.maske ??= (() => { const c = document.createElement('canvas'); c.width = 164; c.height = 220; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(bilde, 0, 0, 164, 220); return g.getImageData(0, 0, 164, 220).data; })(); const land = (a, b) => { const i = Math.floor((a - boks[0]) / (boks[2] - boks[0]) * 164), j = Math.floor((boks[3] - b) / (boks[3] - boks[1]) * 220); return i >= 0 && j >= 0 && i < 164 && j < 220 && this.maske[(j * 164 + i) * 4 + 3] > 60; }; for (let r = 0; r <= 40; r += 10) for (let v = 0; v < 16; v++) if (!land(x + r * Math.cos(v / 16 * 6.283), y + r * Math.sin(v / 16 * 6.283))) return r; return 50; }
  // Et felt der vannskillet mellom øst og vest går: havene i nord og vest på den ene siden, Skagerrak, Kattegat og Østersjøen på den andre.
  hovedskille() { const vest = new Set([2, 4, 5]), ost = new Set([3, 9, 10]); return { krav: s => vest.has(s.hv) && ost.has(s.hh) || ost.has(s.hv) && vest.has(s.hh), navn: 'hoved' }; }
  skilt(tekst, x, y, o = {}) { return this.node(el('span', { class: 'vann-skilt liten' }, tekst), x, y, o); }
}

// ── a) Djupvatnet ──
// Skråbildet med veien ut av sjøen, og reisen langs NVEs elvenett til Fredrikstad.
const hentDjup = f => f.djup ??= Promise.all([hentJson('vannskiller-djupvatnet.json'), f.klar]).then(async ([J, d]) => {
  f.skraa = await f.leggSkraa('vannskiller-djupvatnet.webp', J); const P = [], R = d.reise; let x = 0, y = 0; for (let i = 0; i < R.vei.length; i += 2) { x += R.vei[i]; y += R.vei[i + 1]; P.push([x / 20, y / 20, 2]); }
  const s = Float64Array.from(J.vei, q => q[2]), L = s.at(-1), V = f.reiseV = lagVei(P); return { J, V, steder: R.steder, S: { n: s.length, x: Float64Array.from(J.vei, q => q[0]), y: Float64Array.from(J.vei, q => -q[1]), s, t: s.map(q => q / L), L, skala: 97 } };
}).catch(e => { f.djup = null; throw e; });
const HELE = 540; // km fra Djupvatnet til havet
const tilSjoen = f => f.visSkraa(GEIRANGER, 1700, 1050, 700);
export const djup = {
  ute(f) { f.staa(LANDET); f.v.ramme = 1; f.rammeRundt([-455, 1092, -357, 1180], 'ramme'); hentDjup(f); },
  async inn(f) { const t = f.tur, D = await hentDjup(f); if (t !== f.tur) return; f.til({ ramme: 0 }, 1300); f.flytt(GEIRANGER, 4000, trapes(.22, .2)); await pause(3000); if (t !== f.tur) return; f.til({ naer: 1.05 }, 5200, ut); await f.til({ skraa: 1 }, 900); if (t !== f.tur) return; this.sjoen(f, D); this.vent(f, D); },
  async vis(f, state) { const t = f.tur, D = await hentDjup(f); if (t !== f.tur || state.revealed) return; this.vent(f, D, true); },
  // Skiltene i skråbildet, og dråpen som lander i sjøen.
  sjoen(f, D) { const { navn: N } = D.J; f.skilt('Geirangerfjorden', N.Geirangerfjorden[0], -N.Geirangerfjorden[1], { dx: -78, dy: -6, rom: 'skraa' }); f.skilt('Djupvatnet', N.Djupvatnet[0], -N.Djupvatnet[1], { dx: 74, dy: 14, rom: 'skraa' }); f.draape({ vei: D.S, rom: 'skraa', ms: 1, til: 1e-6, vent: 350, str: 1.15 }); },
  // Spørsmålet: kartet over Sør-Norge, der dråpen ligger i Djupvatnet. Kom vi fra skråbildet, trekker kartet seg ut av seg selv.
  async vent(f, D, kart) {
    const t = f.tur, S = this.state; if (kart && !f.noder.some(o => o.rom)) this.sjoen(f, D); f.skilt('Djupvatnet', D.V.x[0], D.V.y[0], { dx: -58, dy: -22 }); const d = f.draape({ vei: D.V, oven: false, spor: true, str: 1.15 }); Object.assign(d, { stoppet: true, u: 0 }); d.ferdig(true); this.d = d; const km = S?.kom; if (km) d.u = tidVed(D.V, km);
    const K = f.knapper([{ tekst: 'Ved Djupvatnet', paa: !kart, ved: () => { this.valgt = true; tilSjoen(f); } }, { tekst: 'Kartet', paa: kart, ved: () => this.tilKart(f) }]); this.K = K; this.valgt = false;
    // Et feil svar får dråpen til å renne et stykke, så eleven ser hvilken vei den tar.
    const se = this.se = new MutationObserver(() => { if (t !== f.tur) { se.disconnect(); return; } if (!this.state.kom && f.ruter[0].lag.querySelector('.kart-merke.feil')) { this.state.kom = 145; this.tilKart(f); const V = D.V, u1 = tidVed(V, 145); Object.assign(d, { stoppet: rolig.matches, t0: performance.now() + 500, fall: 0, ms: 3000, kart: u => u1 * trapes(.15, .3)(u), u: rolig.matches ? u1 : 0 }); f.be(); } }); se.observe(f.ruter[0].lag, { subtree: true, childList: true, attributes: true, attributeFilter: ['class'] });
    if (kart) { f.til({ skraa: 0 }, 500); f.flytt(SOR, f.K ? 1000 : 0); return; } await pause(3600); if (t === f.tur && !this.valgt && !f.viser) this.tilKart(f);
  },
  tilKart(f) { this.valgt = true; this.K?.querySelectorAll('button').forEach((b, i) => b.setAttribute('aria-pressed', String(i === 1))); if ((f.v.skraa ?? 0) < .01 && f.maal_ === SOR) return; f.skjulSkraa(900); f.flytt(SOR, 2600, trapes(.15, .35)); },
  fraSkraa(f) { if (!f.viser) this.tilKart(f); },
  // Er klikket der Glomma når havet?
  ved: (p, r, f) => { const [x, y, k] = f.pekt(p), [a, b] = plan(10.95, 59.19); return Math.hypot(x - a, y - b) < Math.max(24, (matchMedia('(pointer: coarse)').matches ? 24 : 18) / k); },
  // Hvor i landet et feil klikk ligger: 'fjorden' ved Geiranger, 'inne' på land, 'elva' ved Glomma-vassdraget, ellers 'kysten'.
  hvor: (p, f) => f.husk(p, 'hvor', (x, y) => { const V = f.reiseV; if (Math.hypot(x + 440, y - 1158) < 62) return 'fjorden'; let m = Infinity; if (V) for (let i = 0; i < V.n; i++) m = Math.min(m, Math.hypot(V.x[i] - x, V.y[i] - y)); return m < 16 ? 'elva' : f.fraKysten(x, y) > 30 ? 'inne' : 'kysten'; }),
  async fasit(f, vis) {
    const t = ++f.tur, S = this.state, D = await hentDjup(f); if (t !== f.tur) return; f.draaper = []; f.merker = []; f.skiller = null; f.kamerafunk = null; f.sett('skille', 0); f.sett('djup', 0); for (const o of f.noder) o.node.remove(); f.noder = []; this.se?.disconnect();
    if (!vis) { this.vent(f, D, true); return; } this.sjoen(f, D); f.draaper = []; this.strek(f, D); const { V, S: S1 } = D, hele = V.L, skilt = () => f.skilt('Vannskillet', D.J.navn.Dalsnibba[0], -D.J.navn.Dalsnibba[1], { dx: 70, dy: -20, rom: 'skraa' });
    if (S.sett || rolig.matches) { Object.assign(f.draape({ vei: S1, rom: 'skraa', hav: 9, oven: false, str: 1.25 }), { stoppet: true, u: 1 }); Object.assign(f.draape({ vei: V, hav: 9, oven: false, str: 1.1 }), { stoppet: true, u: 1 }); f.sett('djup', 1); skilt(); f.til({ skraa: 0 }, 400); f.flytt(ost(f), 900); this.slutt(f, D); return; } S.sett = true;
    // Ved sjøen: dråpen renner ut i den andre enden, og vannskillet lyser opp mellom sjøen og fjorden.
    if ((f.v.skraa ?? 0) < .9) await tilSjoen(f); if (t !== f.tur) return; f.draape({ vei: S1, rom: 'skraa', hav: 9, str: 1.25, ms: 3400, kart: u => u * (.3 + .7 * u) }); await pause(500); if (t !== f.tur) return; f.til({ djup: 1 }, 1700); await pause(1150); if (t !== f.tur) return; skilt(); await pause(1900); if (t !== f.tur) return;
    // Reisen: kartet følger dråpen nedover dalene og trekker seg ut når den nærmer seg kysten.
    const n = 260, C = Array.from({ length: n + 1 }, (_, i) => { let a = 0, b = 0, m = 0; for (let q = -4; q <= 4; q++) { const s = klem(hele * i / n + q * 11, 0, hele), j = V.s.findIndex(v => v >= s); a += V.x[j]; b += V.y[j]; m++; } return [a / m, b / m]; }), gang = trapes(.1, .14), teller = el('div', { class: 'vann-km', 'aria-hidden': 'true' }, '0 km'); f.over.append(teller); f.noder.push({ node: teller, fast: true });
    const s = () => hele * gang(f.v.reise), fra = f.passe(GEIRANGER, f.B, f.H); f.v.reise = 0; f.kamerafunk = (B, H) => { const u = f.v.reise, e = f.passe(ost(f), B, H), q = klem(s() / hele, 0, 1) * n, i = Math.min(n - 1, Math.floor(q)), c = [0, 1].map(j => bl(C[i][j], C[i + 1][j], q - i)), k1 = e.k * 2.3, a = myk(klem(u / .16, 0, 1)), b = myk(klem((u - .7) / .3, 0, 1)), k = b > 0 ? k1 * (e.k / k1) ** b : fra.k * (k1 / fra.k) ** a, w = b > 0 ? (1 / k - 1 / k1) / (1 / e.k - 1 / k1) : 0; return { x: bl(c[0], e.x, w), y: bl(c[1], e.y, w), k }; };
    const d = f.draape({ vei: V, hav: 9, str: 1.2, oven: false }); d.styr = () => tidVed(V, s() * 1.0005); const igjen = D.steder.slice(1).map(([navn, km]) => ({ navn, km })); f.merker.push(() => { const km = s(), tekst = tall(Math.round(km / hele * HELE)) + ' km'; if (teller.textContent !== tekst) teller.textContent = tekst; while (igjen.length && km >= igjen[0].km - 4) this.sted(f, V, igjen.shift()); });
    f.til({ skraa: 0 }, 900); await f.til({ reise: 1 }, 12000, jevn); if (t !== f.tur) return; f.kamerafunk = null; f.staa(ost(f)); await pause(200); if (t === f.tur) this.slutt(f, D);
  },
  // Navnet på et sted dråpen passerer, til høyre for elva.
  sted(f, V, { navn, km }) { if (navn === 'Øyeren' && f.smal) return; const i = V.s.findIndex(v => v >= Math.min(km, V.L)), o = f.skilt(navn, V.x[i], V.y[i], { dx: 16, hold: false, form: () => ({ vekk: navn === 'Øyeren' && f.smal }) }); o.maal = q => Object.assign(q, { b: 0, h: o.node.offsetHeight / 2 }); o.b = undefined; f.plasserNode(o); },
  // Vannskillet i skråbildet, langs fjellryggen mellom sjøen og fjorden.
  strek(f, D) { f.merker.push(c => { const a = (f.v.skraa ?? 0) * (f.v.djup ?? 0); if (a < .01) return; const K = f.KS; c.save(); c.lineCap = c.lineJoin = 'round'; if (f.v.djup < 1) { c.beginPath(); c.rect(0, 0, f.B * f.v.djup, f.H); c.clip(); } for (const [w, q] of [[11, 'rgba(255,236,180,.16)'], [5.5, 'rgba(255,240,196,.4)'], [2.4, 'rgba(255,253,244,.98)']]) { c.lineWidth = w; c.strokeStyle = q; c.globalAlpha = f.v.skraa; for (const P of D.J.skille) { linje(c, P.map(([x, y]) => f.px(x, -y, K))); c.stroke(); } } c.restore(); }); },
  slutt(f, D) {
    f.skiller = f.hovedskille(); f.sett('sveip', 0); f.sett('skille', 1); f.til({ sveip: 1 }, 1800); f.til({ elvelys: .5 }, 700); if (!f.noder.some(o => o.node.textContent === 'Fredrikstad')) for (const [navn, km] of D.steder.slice(1)) this.sted(f, D.V, { navn, km }); havnavn(f, SJO); puls(f.havnoder.get(9)); f.skilt('Djupvatnet', D.V.x[0], D.V.y[0], { form: () => f.smal ? { dx: -56, dy: 2 } : { dx: 0, dy: -20 } }); f.skilt('Vannskillet', ...plan(7.35, 59.55), { dx: -54, dy: 0 });
    f.knapper([{ tekst: 'Ved Djupvatnet', ved: () => tilSjoen(f) }, { tekst: 'Kartet', paa: true, ved: () => { f.skjulSkraa(900); f.flytt(ost(f), 2200, trapes(.15, .35)); } }, { tekst: 'Følg dråpen igjen', ved: () => { this.state.sett = false; this.fasit(f, true); } }]);
  },
};

// ── c) Grensa ──
const PAA = { 2: [2.9, 61.4], 3: [18.2, 61.4], 4: [6.2, 64.4], 9: [8.9, 57.9], 10: [11.4, 57.3] };
// I en nesten kvadratisk figur faller Nordsjøen utenfor kanten. Da står navnet vest for Skagerrak.
const paa = f => f.px(...plan(...PAA[2]), f.passe(GRENSA, f.B, f.H))[0] < 4 ? { ...PAA, 2: [5.5, 57.45] } : PAA;
export const grensa = {
  vis(f, state) { f.fri = true; f.maksK = 4; f.flytt(GRENSA, 1100); havnavn(f, paa); f.tegnUnder = (c, K) => f.tegnGrense(c, K); f.nokkel = ''; for (const [n, lo, la] of [['Norge', 9.8, 60.4], ['Sverige', 14.9, 61]]) { const o = f.node(el('span', { class: 'vann-land' }, n), ...plan(lo, la), { skjul: true }); o.hold = false; } },
  // Områdene i Norge som sender regnet til Sverige, får farge, og vannskillet lyser opp ved siden av grensa.
  fasit(f, vis) { if (!vis) { f.til({ skille: 0 }, 300); f.tomFarger(); this.merket?.remove(); return; } f.skiller = f.hovedskille(); f.sett('sveip', 0); f.sett('skille', 1); f.til({ sveip: 1 }, 2200); f.d.avvik.forEach((a, i) => { if (a?.til === 'Sverige') f.fyll('o' + i, a.hav, 1600); }); const o = f.skilt('Vannskillet', ...plan(7.6, 62.45), { dx: -14, dy: -22 }); this.merket = o.node; if (f.K.k > f.passe(GRENSA, f.B, f.H).k * 1.2) f.flytt(GRENSA, 1500); },
};
/* Slipp en dråpe i Norge som renner ut i havet gjennom Sverige. Dråpen følger elvene, og havet og landet den ender i, leses av flatene. */
function grenseSvar({ state, kart: f, endret, sjekk }) {
  state.draaper ??= []; const status = el('p', { class: 'vann-status', role: 'status' }), si = (t, ok = null) => { status.textContent = t; status.classList.toggle('riktig', ok === true); }; let vunnet = Boolean(state.revealed), tekst = '';
  const vei = (x, y) => { const d = f.d, hav = d.havVed(x, y); if (!hav) return null; const i = d.avvik.findIndex(a => a && inni(a, x, y)), elv = u => d.naermest(x, y, l => d.e.hav[l] === hav && (u === undefined || d.e.ut[l] === u)); let ut = i < 0 ? 0 : d.avvik[i].til === 'Sverige' ? 1 : 2, n = elv(ut);
    if (!n) { ut = geo(x, y)[0] < 20.55 ? 1 : 2; n = elv(ut) ?? elv(); } // smale striper langs grensa som er for små til å ha sitt eget område. Øst for Treriksrøysa ligger Finland.
    return n && { hav, ut, felt: d.e.felt[n.l], vei: [[x, y, 8], ...d.nedover(n.l, n.i)] }; };
  const vis = (d, s, ferdig) => { const V = lagVei(s.vei); d.fig = f.draape({ vei: V, hav: s.hav, ms: ferdig ? 1 : klem(1600 + V.L * 3.2, 1900, 4600) }); if (ferdig) Object.assign(d.fig, { u: 1, stoppet: true, fall: 0 }); d.fig.framme.then(() => puls(f.havnoder?.get(s.hav))); while (f.draaper.length > 9) f.draaper.shift(); return V; };
  const slipp = (x, y) => {
    if (state.sjekket && !state.revealed) endret(); if (!f.d.havVed(x, y)) { si('Slipp dråpen på land i Norge.'); return; } if (!inni(f.d.norge, x, y)) { si('Der er du ikke i Norge. Slipp dråpen på norsk side av grensa.'); return; } const s = vei(x, y); if (!s) return; const d = { x, y }; state.draaper.push(d); if (state.draaper.length > 9) state.draaper.shift(); vis(d, s);
    const hav = f.d.navn[s.hav], km = f.tilGrensa(x, y); if (s.ut === 1) { tekst = 'Riktig. Dråpen rant gjennom Sverige og ut i ' + hav + '.'; if (vunnet) { si('Denne rant også gjennom Sverige, til ' + hav + '.'); return; } vunnet = state.funnet = true; si(''); endret(); d.fig.framme.then(() => pause(500)).then(() => { if (status.isConnected && f.scene === grensa && !state.revealed) sjekk(); }); return; }
    si(s.ut === 2 ? 'Den rant ut gjennom Finland. Prøv lenger sør.' : km < 20 ? 'Bare ' + tall(Math.max(1, Math.round(km))) + ' kilometer fra Sverige, men den rant likevel til ' + hav + ' på norsk side. Prøv et annet sted langs grensa.' : 'Den rant ' + (s.felt && s.felt !== 6 ? 'med ' + f.d.felt[s.felt].navn + ' ' : '') + 'til ' + hav + ' uten å krysse grensa. ' + (km > 60 ? 'Prøv nærmere Sverige.' : 'Prøv enda nærmere grensa.'));
  };
  const tur = f.tur; f.klikk = (rute, p) => { if (f.d && f.tur === tur) slipp(...f.fraProsent(p)); }; f.ruter.forEach(r => { r.tastatur(); r.rot.classList.add('kan-pekes'); }); f.klar.then(() => { if (f.tur === tur) for (const d of state.draaper) { const s = vei(d.x, d.y); if (s) vis(d, s, true); } });
  return { node: el('div', { class: 'vann-svar' }, status), klar: () => true, riktig: () => Boolean(state.funnet), tekst: () => state.funnet ? tekst || 'Riktig.' : state.draaper.length ? 'Ingen dråpe har krysset grensa ennå. Prøv flere steder langs den.' : 'Klikk på kartet for å slippe en dråpe.', tegn: () => f.be(), visFasit: () => { vunnet = state.funnet = true; tekst = 'Disse to rant gjennom Sverige.'; si(''); for (const [lo, la] of [[11.75, 61.75], [13.55, 64.55]]) { const [x, y] = plan(lo, la), s = vei(x, y); if (s) { const d = { x, y }; state.draaper.push(d); vis(d, s); } } } };
}

const kart = { klasse: Norgekart, alt: 'Relieffkart over Norge og Sverige med elver' };
// Nummeret er feltets plass i data/vannskiller-norge-flater.json. Posisjonen er der merket står.
const ELVER = [[1, 9.8, 61.6], [2, 8.75, 60.05], [3, 6.75, 59.62, -44, 30], [4, 7.9, 62.35, 12, -46], [5, 10.9, 62.95], [6, 12.75, 60.85]], HAVENE = { 2: [3.4, 60.3], 4: [3.7, 63.45], 9: [7.7, 57.75], 10: [11.3, 57.05] }, SVAR = { ved: djup.ved }, feil = (hvor, tekst) => ({ ved: (p, r, f) => djup.hvor(p, f) === hvor, tekst });

export const vannskillerNorge = {
  id: 'vannskille-norge', title: 'Vannskillet i Norge',
  parts: [
    { label: 'Nesten ved fjorden', kart, scene: djup, intro: 'Djupvatnet er en fjellsjø over Geiranger, 1016 meter over havet. Derfra er det mindre enn ni kilometer til Geirangerfjorden.',
      pek: { mal: SVAR, ogsa: [{ ...SVAR, tekst: 'Glomma når havet ved Fredrikstad.' }], tips: [feil('fjorden', 'Fjorden er nærmest, men det ligger et fjell imellom.'), feil('elva', 'Du er på rett vei, men ikke ved havet ennå.'), feil('inne', 'Der er du inne i landet.'), feil('kysten', 'Der når andre elver havet.')], bom: 'Se hvor dråpen renner, og følg elva helt ned til kysten.' },
      prompt: 'En regndråpe lander i Djupvatnet. Hvor når den havet? Klikk på kartet der du tror elva munner ut.',
      answer: 'Vannskillet går over fjellet mellom Djupvatnet og fjorden. Øst for det heller landet slakt mot sørøst, som et skjevt tak. Derfor må dråpen rundt 540 kilometer gjennom Gudbrandsdalen og Mjøsa før den når havet ved Fredrikstad.' },
    { label: 'Norske elver', kart, scene: koble(ELVER, [-610, 560, 80, 1310], { boks: GRENSA, sted: paa }), svar: kobleSvar, koble: { felt: ELVER, hav: HAVENE },
      prompt: 'Et nedbørfelt er hele området som sender regnvannet sitt til den samme elva. Her er seks norske, og ett av dem gir en overraskelse. Dra riktig hav til hvert område.',
      answer: 'Trysilelva kommer fra Femunden i Norge, men når Kattegat ved Göteborg i Sverige. Vannskillet ligger langt mot vest. Derfor er elvene på Østlandet lange, mens de på Vestlandet er korte.' },
    { label: 'Over grensa', kart, scene: grensa, svar: grenseSvar,
      prompt: 'Det meste av grensa mot Sverige ble bestemt i 1751. Den skulle følge fjellryggen, der vannet skiller lag, men gjør ikke det overalt. Slipp en regndråpe i Norge som renner til havet gjennom Sverige.',
      answer: 'De fargede områdene ligger i Norge, men regnet der renner til Sverige. Det største er Femunden og Trysil, der vannet ender i Kattegat. Mange andre steder følger grensa vannskillet tett.' },
  ],
};
