/* Tradle: gjett landet ut fra det landet eksporterer.
   Data bygges av scripts/tradle/. Se docs/tradle.md. */
import { Varekart } from './varekart.js?v=1';
import { Globus } from './globus.js?v=1';
import { TEKST } from './tekst.js?v=1';

const $ = (s, r = document) => r.querySelector(s), ROT = new URL('.', import.meta.url), MAKS = 6, KURS = 10.75, BOM = 5;
const lager = { les(k, d) { try { return JSON.parse(localStorage.getItem('tradle2_' + k)) ?? d; } catch { return d; } }, skriv(k, v) { try { localStorage.setItem('tradle2_' + k, JSON.stringify(v)); } catch {} } };
const h = (tag, att = {}, ...barn) => { const e = document.createElement(tag); for (const [k, v] of Object.entries(att)) { if (v == null || v === false) continue; if (k === 'on') for (const [n, f] of Object.entries(v)) e.addEventListener(n, f); else if (k === 'html') e.innerHTML = v; else if (k in e && k !== 'list' && k !== 'style' && typeof v !== 'string') e[k] = v; else e.setAttribute(k, v === true ? '' : v); } e.append(...barn.flat().filter(b => b != null && b !== false)); return e; };
const bland = (a, r = Math.random) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const froe = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const norm = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/ø/g, 'o').replace(/æ/g, 'ae').replace(/[^a-z0-9]/g, '');

let D, L, V, IK, MER, G, VK, spr = 'no', T = TEKST.no, S = null, valgt = -1, treff = [], treffNr = -1, timer = 0;
const f = (m, v = {}) => m.replace(/\{(\w+)\}/g, (_, k) => v[k]);
const navn = i => spr === 'en' ? L[i].e : L[i].n, kort = i => spr !== 'en' && L[i].o || navn(i), den = i => spr === 'en' && /^(United|Bahamas|Central|Republic|Comoros|Dominican|Faroe|Gambia|Maldives|Marshall|Netherlands|Philippines|Solomon|Seychelles|DR )/.test(L[i].e) ? 'the ' + L[i].e : kort(i).includes('.') ? navn(i) : kort(i), stor = s => s[0].toUpperCase() + s.slice(1), vare = v => spr === 'en' ? V[v].e : V[v].n;
const vareLiten = v => { const s = vare(v); return /^(IT|TV|PC)/.test(s) ? s : s[0].toLowerCase() + s.slice(1); };
const tall = (x, d = 0) => x.toLocaleString(spr === 'en' ? 'en-GB' : 'nb-NO', { minimumFractionDigits: d, maximumFractionDigits: d });
const pst = a => { const p = a * 100; return (p >= 9.95 || p < .05 ? tall(p, 0) : tall(p, 1)) + (spr === 'en' ? '%' : ' %'); };
const penger = mill => { const x = mill * (spr === 'en' ? 1 : KURS), [v, e] = x >= 1e6 ? [x / 1e6, T.bill] : x >= 1000 ? [x / 1000, T.mrd] : [x, T.mill], t = tall(v, v < 10 ? 1 : 0); return spr === 'en' ? '$' + t + ' ' + e : t + ' ' + e; };
const perPerson = l => { const x = L[l].t * 1e6 / L[l].b * (spr === 'en' ? 1 : KURS), r = x > 1e5 ? 1e4 : x > 1e4 ? 1e3 : x > 1000 ? 100 : 10; return spr === 'en' ? '$' + tall(Math.round(x / r) * r) : tall(Math.round(x / r) * r) + '\u00a0kr'; };
const avst = (a, b) => { if (a === b) return 0; if (a < b) [a, b] = [b, a]; return D.avst[a * (a - 1) / 2 + b]; };
// Kompassretning på kartet (loksodrom), så «sørøst» betyr lenger sør og lenger øst.
const retning = (a, b) => { const r = Math.PI / 180, [x0, y0] = L[a].m, [x1, y1] = L[b].m; let d = ((x1 - x0 + 540) % 360) - 180; const p = y => Math.log(Math.tan(Math.PI / 4 + y * r / 2)); return (Math.atan2(d * r, p(y1) - p(y0)) / r + 360) % 360; };
const likhet = (a, b) => { const m = new Map(); const A = L[a].x, B = L[b].x; let s = 0; for (let i = 0; i < A.length; i += 2) m.set(A[i], A[i + 1]); for (let i = 0; i < B.length; i += 2) s += Math.min(B[i + 1], m.get(B[i]) || 0); return s / 1e4; };
const SKALA = [[0, [176, 18, 32]], [700, [222, 60, 38]], [2200, [244, 112, 58]], [4800, [250, 166, 84]], [9000, [252, 214, 128]], [20000, [255, 244, 206]]];
const farge = km => { let i = 1; while (i < SKALA.length - 1 && km > SKALA[i][0]) i++; const [a, A] = SKALA[i - 1], [b, B] = SKALA[i], t = Math.min(1, (km - a) / (b - a)); return A.map((v, k) => Math.round(v + (B[k] - v) * t)); };
const GRONN = [31, 157, 87], css = c => `rgb(${c.join()})`, gl = (c, a = .8) => [...c.map(v => v / 255), a];
const flagg = (i, k = '') => h('i', { class: 'flagg ' + k, style: `--x:${i % 14};--y:${Math.floor(i / 14)}`, 'aria-hidden': 'true' });
const ikon = v => { const s = h('span', { class: 'ik', 'aria-hidden': 'true', html: `<svg viewBox="0 0 24 24"><path d="${IK[V[v].i]}"/></svg>` }); s.dataset.kat = D.kat[V[v].k]; return s; };
const dagNr = () => { const d = new Date(); return Math.round((Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) - Date.UTC(2026, 11, 29)) / 864e5); };
const mobil = () => matchMedia('(max-width:760px),(pointer:coarse) and (max-height:500px)').matches;

// ---------- valg av land og varer ----------
const basseng = alle => L.map((l, i) => i).filter(i => alle ? L[i].v : L[i].v === 1);
function dagens(n) { const b = basseng(false), runde = Math.floor((n - 1) / b.length); return bland(b, froe(77004 + runde))[((n - 1) % b.length + b.length) % b.length]; }
function trekk(liste, nokkel, behold) { let sett = lager.les(nokkel, []); const kan = liste.filter(i => !sett.includes(i)); const v = (kan.length ? kan : liste)[Math.floor(Math.random() * (kan.length || liste.length))]; sett = [v, ...sett.filter(i => i !== v)].slice(0, behold); lager.skriv(nokkel, sett); return v; }
const TOPPVARER = 'olje bensin gass kull uran fersk-fisk frossen-fisk fiskefilet reker storfekjott lam melk ost blomster bananer avokado sitrus epler kaffe te krydder hvete mais ris soya olivenolje palmeolje sukker kakao sjokolade vin brennevin ol tobakk jernmalm kobbermalm bauksitt gull diamanter kobber aluminium medisin vaksiner parfyme sminke naturgummi tommer trevarer papirmasse bomull ull tepper tskjorter joggesko vesker mobiler pc chips solceller batterier klokker leker mobler biler motorsykler fly skip turisme transport finans it'.split(' ');

// ---------- start ----------
async function start() {
  const hent = n => fetch(new URL('data/' + n, ROT)).then(r => { if (!r.ok) throw new Error(n); return r.json(); });
  spr = window.QuizLanguage?.language || (() => { try { return localStorage.getItem('onlyfag-geo-language') === 'en' ? 'en' : 'no'; } catch { return 'no'; } })(); T = TEKST[spr] || TEKST.no;
  try { [D, IK] = await Promise.all([hent('data.json?v=1'), hent('ikoner.json?v=1')]); } catch (e) { $('.t-kart').append(h('p', { class: 't-feil', role: 'alert' }, T.lastFeil)); return; }
  L = D.land; V = D.varer; const b = atob(D.d); D.avst = new Uint16Array(b.length / 2); for (let i = 0; i < D.avst.length; i++) D.avst[i] = b.charCodeAt(i * 2) | b.charCodeAt(i * 2 + 1) << 8;
  L.forEach(l => { l.sok = [l.n, l.e, ...l.a].map(norm); });
  document.documentElement.style.setProperty('--flagg', `url("${new URL('data/flagg.webp?v=1', ROT)}")`);
  VK = new Varekart($('.t-kart'), { data: D, ikoner: IK, tekst: { vare, pst, andre: k => T.andre[k], annetOm: () => T.annetOm, om: v => spr === 'en' ? V[v].q : V[v].s } });
  G = new Globus($('.t-globus'), { midt: L.map(l => l.m), km2: L.map(l => l.k), navn, bilde: new URL('../physical-globe/earth-relief-standard.webp', ROT).href, id: new URL('data/id.png?v=1', ROT).href, klikk: klikkLand });
  bygg(); velgModus(ønsket());
  mer(); // import, historie og kunder hentes mens første runde spilles
  addEventListener('quiz-language-change', e => { spr = e.detail?.language || window.QuizLanguage?.language || 'no'; T = TEKST[spr] || TEKST.no; bygg(); tegn(); visKart(); });
}
let merL, uten = false; const mer = () => merL ||= fetch(new URL('data/mer.json?v=1', ROT)).then(r => r.json()).then(m => (MER = m)).catch(() => { merL = null; uten = true; });
const ønsket = () => { const q = location.hash.slice(1), m = lager.les('modus', null); return T.modus[q] ? q : T.modus[m] ? m : mobil() ? 'rad' : 'dag'; };

function bygg() {
  document.documentElement.lang = spr === 'en' ? 'en' : 'nb';
  $('.t-modus').replaceChildren(...Object.keys(T.modus).map(m => h('button', { type: 'button', 'data-modus': m, title: T.modusTitler[m], 'aria-pressed': String(S?.modus === m), on: { click: () => velgModus(m, true) } }, T.modus[m])));
  $('#kilder-knapp').textContent = T.kilder; $('.t-tilbake').textContent = T.oversikt; $('#geoMenuButton').title = T.meny.slice(2);
  G.lag.setAttribute('aria-label', T.globus); $('.t-kart .vk').setAttribute('aria-label', T.varekart);
  $('#kilder h2').textContent = T.kilder; $('#kilder button').textContent = T.lukk; $('#kilder div').innerHTML = T.kildeTekst.map(p => `<p>${f(p, { aar: D.aar, v: V.length })}</p>`).join('');
}
function velgModus(m, klikk) {
  if (klikk) { lager.skriv('modus', m); if (S?.modus === m && m !== 'dag' && !S.ferdig && !S.gjett.length) return; }
  document.body.dataset.modus = m; for (const b of $('.t-modus').children) b.setAttribute('aria-pressed', String(b.dataset.modus === m)); ny(m);
}
function ny(modus) {
  clearTimeout(timer); valgt = -1; stopp(); document.body.dataset.phase = 'ready';
  const alle = lager.les('alle', false); S = { modus, gjett: [], hint: 0, ferdig: false, vant: false, fane: 'ut', aar: D.aar, se: null, bonus: null };
  if (modus === 'dag') { S.nr = dagNr(); S.fasit = dagens(S.nr); const l = lager.les('dag', null); if (l?.nr === S.nr) { S.gjett = l.gjett; S.hint = l.hint; S.ferdig = l.ferdig; S.vant = l.vant; S.bonus = l.bonus; if (S.ferdig && !S.bonus) S.bonus = { nr: 0, poeng: 0, svar: null }; } }
  if (modus === 'fritt') S.fasit = trekk(basseng(alle), 'sett', alle ? 90 : 55);
  if (modus === 'rad') { S.rad = 0; S.fasit = trekk(basseng(alle), 'sett', alle ? 90 : 55); S.valg = firesvar(); }
  if (modus === 'topp') { S.vare = trekk(TOPPVARER.map(i => V.findIndex(v => v.i === i)).filter(i => i >= 0), 'varer', 40); S.fem = V[S.vare].t.slice(0, 10).filter((_, i) => !(i % 2)); S.funnet = []; S.fasit = -1; }
  $('.t-felt input').value = ''; lukkListe(); ordne(); globusStart(); tegn(true); visKart(true);
  if (S.ferdig && modus !== 'topp') mer().then(() => S.ferdig && (tegn(), fasitGlobus()));
}
// Svarene ligner mer på hverandre jo lenger rekka blir.
function firesvar() {
  const alle = lager.les('alle', false), p = basseng(alle).filter(i => i !== S.fasit).sort((a, b) => likhet(S.fasit, b) - likhet(S.fasit, a)), n = p.length, vid = Math.max(9, Math.round(n * Math.max(.12, .75 - S.rad * .07)));
  return bland([S.fasit, ...bland(p.slice(0, vid)).slice(0, 3)]);
}
// Kart og globus bytter plass i Topp 5, der kartet er selve oppgaven.
function ordne() { const topp = S.modus === 'topp', g = $('.t-globus'), v = $('.vk'); topp ? $('.t-scene').append(g) : $('.t-globusplass').prepend(g); g.classList.toggle('stor', topp); $('.t-kart').hidden = topp; v && (v.hidden = topp); G.maal(); }
function globusStart() { G.ruter = []; G.pil = null; G.merk([]); G.farg(new Map()); if (!S.ferdig) G.flyTil(15, 24, 1, 700); }

// ---------- kart og faner ----------
const profil = () => { const i = S.se ?? S.fasit; if (S.se == null && S.fane === 'inn' && MER) return MER[i].m; if (S.se == null && S.fane === 'tid' && S.aar !== D.aar && MER) return MER[i].h[S.aar] || L[i].x; return L[i].x; };
function visKart(forst) {
  if (S.modus === 'topp') return topplinje(); const i = S.se ?? S.fasit, tot = S.se == null && S.fane === 'inn' && MER ? MER[i].it : L[i].t, kjent = S.ferdig || S.se != null;
  VK.vis(profil(), { forst, delt: S.se != null && !S.ferdig ? L[S.fasit].x : null, info: v => {
    if (S.fane !== 'ut' && S.se == null) return null; const a = L[i].x, k = a.indexOf(v), kr = k % 2 ? null : a[k + 1] / 1e4 * tot; if (!kjent) return kr ? f(T.verdi, { a: penger(kr), aar: D.aar }) : null;
    const t = V[v].t, r = t.findIndex((x, n) => !(n % 2) && x === i), and = kr / V[v].w; return r >= 0 ? f(r ? T.nrVerden : T.storst, { n: r / 2 + 1, p: pst(t[r + 1] / 1000) }) : f(T.avVerden, { p: pst(and) });
  } });
  topplinje();
}
function topplinje() {
  const t = $('.t-topp'), i = S.fasit; if (S.modus === 'topp') { t.replaceChildren(); t.hidden = true; $('.t-tid').hidden = true; return; } t.hidden = false;
  const sum = (n, m) => h('span', { class: 't-sum' }, h('span', { class: 'merke' }, n + ' '), h('b', {}, penger(m)));
  if (S.se != null) t.replaceChildren(h('button', { type: 'button', class: 't-se', on: { click: () => se(null) } }, '← ' + (S.ferdig ? f(T.tilbake2, { n: navn(i) }) : T.tilbake)), h('strong', { class: 't-hvem' }, flagg(S.se), navn(S.se)), !S.ferdig && h('span', { class: 't-felles' }, T.felles) || '');
  else if (S.ferdig && S.modus !== 'rad' && S.bonus?.nr >= 3) t.replaceChildren(h('div', { class: 't-faner', role: 'group' }, ['ut', 'inn', 'tid'].filter(k => k !== 'tid' || MER && Object.keys(MER[i].h).length > 1).map(k => h('button', { type: 'button', 'aria-pressed': String(S.fane === k), on: { click: () => fane(k) } }, T.faner[k]))), S.fane === 'tid' ? h('span', { class: 't-sum' }, h('b', {}, String(S.aar))) : sum(S.fane === 'inn' ? T.faner.inn + ' ' + D.aar : T.faner.ut + ' ' + D.aar, S.fane === 'inn' && MER ? MER[i].it : L[i].t));
  else t.replaceChildren(sum(S.fane === 'inn' ? T.faner.inn + ' ' + D.aar : S.fane === 'tid' ? T.faner.ut + ' ' + S.aar : f(T.samlet, { aar: D.aar }), S.fane === 'inn' && MER ? MER[i].it : L[i].t));
  if (S.fane === 'tid' && S.se == null && S.bonus?.nr < 3) t.replaceChildren(h('span', { class: 't-sum' }, T.faner.ut + ' ', h('b', {}, String(S.aar))));
  tidslinje();
}
function tidslinje() {
  const e = $('.t-tid'), vis = S.ferdig && S.fane === 'tid' && S.se == null && S.bonus?.nr >= 3 && MER; e.hidden = !vis; if (!vis) return;
  const aar = [...Object.keys(MER[S.fasit].h).map(Number), D.aar];
  e.replaceChildren(h('button', { type: 'button', class: 't-spill', on: { click: () => S.gaar ? stopp(true) : spillTid(aar) } }, S.gaar ? T.pause : T.spillAv), h('div', { class: 't-aar', role: 'group', 'aria-label': T.faner.tid }, aar.map(a => h('button', { type: 'button', 'aria-pressed': String(a === S.aar), on: { click: () => { stopp(); S.aar = a; visKart(); } } }, String(a)))));
}
function spillTid(aar) { S.gaar = true; let i = S.aar === D.aar ? 0 : aar.indexOf(S.aar) + 1; const steg = () => { S.aar = aar[i++]; if (i >= aar.length) S.gaar = false; visKart(); if (S.gaar) timer = setTimeout(steg, 1500); }; steg(); }
function stopp(tegnPaa) { clearTimeout(timer); if (S) S.gaar = false; if (tegnPaa) tidslinje(); }
function fane(k) { stopp(); S.fane = k; if (k === 'tid') S.aar = MER ? Number(Object.keys(MER[S.fasit].h)[0]) : D.aar; else S.aar = D.aar; visKart(); fasitGlobus(); tegn(); if (k === 'tid') spillTid([...Object.keys(MER[S.fasit].h).map(Number), D.aar]); }
function se(i) { S.se = S.se === i ? null : i; visKart(); tegn(); if (S.se != null) G.fly(S.se); else if (S.ferdig) fasitGlobus(); }

// ---------- gjetting ----------
function klikkLand(i) {
  if (S.ferdig) return;
  if (S.modus === 'rad') { const n = S.valg.indexOf(i); if (n >= 0 && !S.svart) svarRad(i); return; }
  velgLand(i);
}
function velgLand(i) { valgt = i; $('.t-felt input').value = navn(i); lukkListe(); $('.t-felt button').disabled = false; const g = $('.t-felt button'); g.classList.remove('puls'); void g.offsetWidth; g.classList.add('puls'); }
function finn(q) { const n = norm(q); if (!n) return []; const r = []; L.forEach((l, i) => { const s = Math.min(...l.sok.map(x => x === n ? 0 : x.startsWith(n) ? 1 : x.includes(n) && n.length > 1 ? 3 : 9)); const delt = s > 1 && navn(i).split(/[ -]/).some(o => norm(o).startsWith(n)) ? 2 : s; if (delt < 9) r.push([delt, navn(i), i]); }); return r.sort((a, b) => a[0] - b[0] || a[1].localeCompare(b[1], spr === 'en' ? 'en' : 'nb')).map(x => x[2]); }
function visListe() {
  const inp = $('.t-felt input'), l = $('.t-liste'); valgt = -1; treff = finn(inp.value).filter(i => !brukt(i)).slice(0, 6); treffNr = treff.length ? 0 : -1; $('.t-felt button').disabled = !treff.length;
  l.replaceChildren(...treff.map((i, n) => h('li', { role: 'option', id: 'treff' + n, 'aria-selected': String(n === treffNr), on: { pointerdown: e => { e.preventDefault(); velgLand(i); if (mobil()) inp.blur(); } } }, flagg(i), navn(i)))); l.hidden = !treff.length; inp.setAttribute('aria-expanded', String(!!treff.length)); inp.setAttribute('aria-activedescendant', treff.length ? 'treff0' : '');
}
function lukkListe() { $('.t-liste').hidden = true; $('.t-felt input').setAttribute('aria-expanded', 'false'); treff = []; treffNr = -1; }
const brukt = i => S.modus === 'topp' ? S.funnet.includes(i) || S.gjett.includes(i) : S.gjett.includes(i);
function send(e) {
  e?.preventDefault(); const inp = $('.t-felt input'); let i = valgt >= 0 ? valgt : treffNr >= 0 ? treff[treffNr] : finn(inp.value)[0]; if (!inp.value.trim()) return inp.focus();
  if (i == null) return meld(f(T.ukjent, { n: inp.value.trim() })); if (brukt(i)) return meld(f(T.brukt, { n: navn(i) }));
  valgt = -1; inp.value = ''; lukkListe(); $('.t-felt button').disabled = true; document.body.dataset.phase = 'playing'; S.modus === 'topp' ? gjettTopp(i) : gjett(i); if (!S.ferdig && !mobil()) inp.focus();
}
function meld(t) { const m = $('.t-meld'); m.textContent = t; m.hidden = !t; }
function gjett(i) {
  S.gjett.push(i); S.se = null; S.nyest = true; if (i === S.fasit || S.gjett.length >= MAKS) { S.ferdig = true; S.vant = i === S.fasit; S.bonus = { nr: 0, poeng: 0, svar: null }; if (S.modus === 'dag') statistikk(); }
  lagre(); tegn(); visKart(); const km = avst(i, S.fasit); $('.t-les').textContent = navn(i) + ': ' + (S.vant ? T.riktig : (km ? tall(km) + ' km ' : T.nabo + ', ') + T.himmel[Math.round(retning(i, S.fasit) / 45) % 8]) + (S.ferdig && !S.vant ? '. ' + T.landetVar + ' ' + den(S.fasit) : '');
  if (S.ferdig) mer().then(() => { tegn(); fasitGlobus(true); }); else { gjettGlobus(); G.fly(i, { zoom: Math.max(1, Math.min(G.zoom, 1.6)) }); }
}
const lagre = () => S.modus === 'dag' && lager.skriv('dag', { nr: S.nr, gjett: S.gjett, hint: S.hint, ferdig: S.ferdig, vant: S.vant, bonus: S.bonus && { ...S.bonus, svar: null } });
function statistikk() { const s = lager.les('stat', { spilt: 0, vant: 0, rekke: 0, maks: 0, sist: 0, ford: [0, 0, 0, 0, 0, 0] }); if (s.sist === S.nr) return; s.spilt++; if (S.vant) { s.vant++; s.rekke = s.sist === S.nr - 1 ? s.rekke + 1 : 1; s.maks = Math.max(s.maks, s.rekke); s.ford[S.gjett.length - 1]++; } else s.rekke = 0; s.sist = S.nr; lager.skriv('stat', s); }
function gjettGlobus() {
  const m = new Map(), k = []; S.gjett.forEach((i, n) => { const c = i === S.fasit ? GRONN : farge(avst(i, S.fasit)); m.set(i, gl(c)); k.push({ land: i, tekst: String(n + 1), farge: css(c) }); }); G.farg(m); G.merk(k);
  const s = S.gjett.at(-1); G.pil = s != null && !S.ferdig && s !== S.fasit ? { land: s, grader: retning(s, S.fasit) } : null;
}
// Når landet er funnet, viser globusen de største handelspartnerne.
function fasitGlobus(ny) {
  if (S.modus === 'topp' || !S.ferdig) return; const i = S.fasit, m = new Map(); m.set(i, gl(GRONN, .85)); G.pil = null; S.gjett.forEach(g => g !== i && m.set(g, gl(farge(avst(g, i)), .45)));
  const inn = S.fane === 'inn', p = inn ? MER?.[i].s : L[i].p, vis = S.modus === 'rad' ? false : S.bonus?.nr > 0 || S.bonus?.svar != null; G.merk([{ land: i, farge: css(GRONN) }]);
  if (vis && p?.length) { const st = p[1]; for (let k = 0; k < Math.min(10, p.length); k += 2) m.set(p[k], gl([58, 111, 214], .5)); G.handel(i, Array.from({ length: Math.min(5, p.length / 2) }, (_, k) => ({ til: p[k * 2], b: 1.4 + 4.2 * Math.sqrt(p[k * 2 + 1] / st), farge: inn ? '#ffd166' : '#7fe0a8' })), inn); const [a, b] = [L[i].m, L[p[0]].m], d = ((b[0] - a[0] + 540) % 360) - 180; G.flyTil(a[0] + d * .3, a[1] + (b[1] - a[1]) * .3, .86); }
  else { G.ruter = []; G.fly(i, { zoom: 1, ms: 1400 }); }
  G.farg(m);
}

// ---------- på rad ----------
function svarRad(i) {
  if (S.svart != null) return; document.body.dataset.phase = 'playing'; S.svart = i; S.ferdig = true; S.vant = i === S.fasit; if (S.vant) S.rad++; const r = lager.les('rekord', 0); S.nyRekord = !S.vant && S.rad > r || S.nyRekord; if (S.rad > r) { lager.skriv('rekord', S.rad); S.nyRekord = true; }
  tegn(); visKart(); const m = new Map(); m.set(S.fasit, gl(GRONN)); if (!S.vant) m.set(i, gl([200, 40, 45])); G.farg(m); G.merk(S.valg.map((l, n) => ({ land: l, tekst: String(n + 1), farge: l === S.fasit ? css(GRONN) : '#888' }))); G.fly(S.fasit, { zoom: 1 }); $('.t-neste')?.focus({ preventScroll: true });
}
function nesteRad() { const rad = S.vant ? S.rad : 0, ny = S.vant && S.nyRekord; Object.assign(S, { gjett: [], ferdig: false, svart: null, rad, nyRekord: ny, se: null, fane: 'ut', fasit: trekk(basseng(lager.les('alle', false)), 'sett', lager.les('alle', false) ? 90 : 55) }); S.valg = firesvar(); globusStart(); tegn(); visKart(true); }
function radGlobus() {
  G.merk(S.valg.map((l, n) => ({ land: l, tekst: String(n + 1), farge: '#e7eef0' })));
  const r = Math.PI / 180, v = S.valg.map(l => L[l].m).reduce((s, [x, y]) => [s[0] + Math.cos(y * r) * Math.cos(x * r), s[1] + Math.cos(y * r) * Math.sin(x * r), s[2] + Math.sin(y * r)], [0, 0, 0]); G.flyTil(Math.atan2(v[1], v[0]) / r, Math.atan2(v[2], Math.hypot(v[0], v[1])) / r, 1, 900);
}

// ---------- topp 5 ----------
function gjettTopp(i) {
  meld(''); if (S.fem.includes(i)) S.funnet.push(i); else S.gjett.push(i); S.siste = i; if (S.funnet.length === 5 || S.gjett.length >= BOM) { S.ferdig = true; S.vant = S.funnet.length === 5; } tegn(); toppGlobus(); if (S.ferdig) G.flyTil(L[S.fem[0]].m[0], Math.max(-20, L[S.fem[0]].m[1] * .6), 1); else G.fly(i, { zoom: Math.max(1, Math.min(G.zoom, 1.6)) });
}
function toppGlobus() {
  const m = new Map(), k = [], t = V[S.vare].t; if (S.ferdig) for (let n = 0; n < t.length; n += 2) m.set(t[n], gl(n < 10 ? GRONN : [58, 111, 214], Math.max(.3, .9 - n * .03)));
  S.gjett.forEach(i => m.has(i) || m.set(i, gl([190, 58, 52], .85))); S.fem.forEach((i, n) => { if (S.funnet.includes(i) || S.ferdig) { m.set(i, gl(S.funnet.includes(i) ? GRONN : [214, 90, 60], .85)); k.push({ land: i, tekst: String(n + 1), farge: css(GRONN) }); } }); G.farg(m); G.merk(k);
}

// ---------- bonus ----------
function bonus() {
  const B = S.bonus, i = S.fasit; if (B.oppg?.nr === B.nr) return B.oppg; const M = MER[i], r = froe(i * 31 + B.nr * 7 + (S.nr || 0)); let o;
  if (B.nr === 0) { const p = L[i].p, topp = p[0], m = p[1], andre = []; for (let k = 4; k < p.length; k += 2) if (p[k + 1] < m * .7) andre.push(p[k]); const store = ['USA', 'CHN', 'DEU', 'IND', 'JPN', 'FRA', 'BRA', 'GBR', 'ZAF', 'TUR', 'AUS'].map(k => L.findIndex(l => l.i === k)).filter(k => k !== i && !p.includes(k)); const feil = [...bland(andre, r).slice(0, 3), ...bland(store, r)].slice(0, 3); o = { q: f(T.bKunde, { l: den(i) }), land: true, svar: topp, valg: bland([topp, ...feil], r), fasit: () => f(T.fKunde, { k: stor(den(topp)), p: pst(m / 1000) }) }; }
  if (B.nr === 1) { const m = M.m, topp = m[0], a = m[1], feil = []; for (const k of bland('biler bensin olje mobiler medisin industrimaskiner hvete ris gass bukser stal turisme transport fly lastebiler plastrastoff chips pc gull skip'.split(' '), r)) { const v = V.findIndex(x => x.i === k), n = m.indexOf(v), d = n >= 0 && !(n % 2) ? m[n + 1] : 0; if (v !== topp && d < a * .6 && V[v].k !== V[topp].k) feil.push(v); } o = { q: f(T.bImport, { l: den(i) }), svar: topp, valg: bland([topp, ...feil.slice(0, 3)], r), fasit: () => f(T.fImport, { v: vare(topp), p: pst(a / 1e4) }) }; }
  if (B.nr === 2) {
    const g = M.h[1995] || M.h[2000], aar = M.h[1995] ? 1995 : 2000, x = L[i].x, rr = L[i].r; const naa = v => { const n = x.indexOf(v); return n >= 0 && !(n % 2) ? x[n + 1] : 0; };
    if (g && g[1] > 900 && (g[0] !== x[0] || !(rr[2] > 60))) { const topp = g[0], feil = []; for (let k = 0; k < x.length && feil.length < 3; k += 2) { const n = g.indexOf(x[k]), d = n >= 0 && !(n % 2) ? g[n + 1] : 0; if (x[k] !== topp && d < g[1] * .6) feil.push(x[k]); } o = { q: f(T.bFor, { l: den(i) }).replace('1995', aar), svar: topp, valg: bland([topp, ...feil], r), aar, fasit: () => f(T.fFor, { v: vare(topp), p: pst(g[1] / 1e4) }).replace('1995', aar) + f(T.fForNa, { p: pst(naa(topp) / 1e4) }) }; }
    else { const [v, , a] = rr, p = a / 1000, r5 = q => Math.max(1, Math.round(q * 100)), s = r5(p), alt = s >= 50 ? [Math.round(s * .3), Math.round(s * .6)] : s >= 25 ? [Math.round(s * .3), Math.min(90, s * 2)] : [Math.max(1, Math.round(s * .25)), Math.min(90, Math.round(s * 3 + 4))]; o = { q: f(T.bAndel, { v: vareLiten(v), l: den(i) }), tall: true, svar: s, valg: [s, ...new Set(alt.filter(q => q !== s))].sort((a, b) => a - b), fasit: () => f(T.fAndel, { l: stor(den(i)), p: pst(p) }) }; }
  }
  o.nr = B.nr; o.fra = spr; return B.oppg = o;
}
function svarBonus(v) { const B = S.bonus, o = bonus(); if (B.svar != null) return; B.svar = v; if (v === o.svar) B.poeng++; if (B.nr === 0) fasitGlobus(); if (B.nr === 1) { S.fane = 'inn'; visKart(); } if (B.nr === 2 && o.aar) { S.fane = 'tid'; S.aar = o.aar; visKart(); } tegn(); $('.t-neste')?.focus({ preventScroll: true }); }
function nesteBonus(slutt) { const B = S.bonus; B.nr = slutt ? 3 : B.nr + 1; B.svar = null; B.oppg = null; S.fane = 'ut'; S.aar = D.aar; if (slutt) B.hoppet = true; lagre(); visKart(); tegn(); fasitGlobus(); }

// ---------- panelet ----------
const HINT = [() => { const ref = L.findIndex(l => l.i === (L[S.fasit].i === 'NOR' ? 'SWE' : 'NOR')); return f(T.hPerson, { a: perPerson(S.fasit), l: navn(ref), b: perPerson(ref) }); }, () => { const p = L[S.fasit].p.filter((_, i) => !(i % 2)).slice(0, 3).map(kort); return f(T.hKunder, { k: p.join(', ') }); }, () => f(T.hDel, { d: T.del[L[S.fasit].c] }), () => f(T.hBokstav, { b: navn(S.fasit)[0] })];
function rad(i, n) {
  const km = avst(i, S.fasit), rett = i === S.fasit, c = rett ? GRONN : farge(km), lik = likhet(i, S.fasit), gr = retning(i, S.fasit), sett = S.se === i;
  return h('button', { type: 'button', class: 'tradle-row' + (rett ? ' rett' : '') + (S.nyest && n === S.gjett.length - 1 ? ' ny' : ''), 'aria-pressed': String(sett), title: f(T.visDem, { n: den(i) }), on: { click: () => !rett && se(i) } },
    h('span', { class: 'nr', style: `--c:${css(c)};--k:${!rett && km > 2500 ? '#2b1c08' : '#fff'}` }, String(n + 1)), flagg(i), h('span', { class: 'navn' }, kort(i)),
    rett ? h('span', { class: 'km' }, '✓') : [h('span', { class: 'km' }, km ? tall(km) + ' km' : T.nabo), h('span', { class: 'pil', role: 'img', 'aria-label': T.himmel[Math.round(gr / 45) % 8], style: `--g:${gr.toFixed(0)}deg`, html: '<svg viewBox="0 0 24 24"><path d="M12 3 5 11h4.6v9h4.8v-9H19z"/></svg>' }), h('span', { class: 'lik', title: T.likeForklart }, h('i', { style: `width:${(lik * 100).toFixed(0)}%` }), h('b', {}, (lik * 100).toFixed(0) + (spr === 'en' ? '%' : ' %')))]);
}
function tegn(forst) {
  const p = $('.t-spill-felt'), m = S.modus, spm = $('.t-spm'), felt = $('.t-felt'), hist = $('#tradleHistory'), under = $('.t-under'); meld(''); document.body.dataset.ferdig = S.ferdig ? '1' : '0';
  $('.t-niva').replaceChildren(); $('.t-niva').hidden = !(m === 'fritt' || m === 'rad') || S.ferdig || S.gjett.length > 0 || S.rad > 0;
  if (!$('.t-niva').hidden) { const a = lager.les('alle', false); $('.t-niva').append(...[[false, T.kjente], [true, T.alle]].map(([v, t]) => h('button', { type: 'button', 'aria-pressed': String(a === v), on: { click: () => { if (a !== v) { lager.skriv('alle', v); ny(m); } } } }, t, h('small', {}, String(basseng(v).length))))); }
  felt.hidden = S.ferdig || m === 'rad'; $('.t-felt input').placeholder = T.skriv; $('.t-felt input').setAttribute('aria-label', T.skriv.replace(' …', '')); $('.t-felt button').textContent = T.gjett;
  hist.replaceChildren(); under.replaceChildren(); spm.hidden = false; spm.className = 't-spm';
  if (m === 'topp') tegnTopp(spm, hist, under); else if (m === 'rad') tegnRad(spm, hist, under);
  else {
    if (!S.ferdig) {
      spm.replaceChildren(T.spm); const n = S.gjett.length;
      if (n) hist.append(h('div', { class: 't-hode', 'aria-hidden': 'true' }, h('span', {}, n === MAKS - 1 ? T.siste : f(T.forsok, { n: n + 1, m: MAKS })), h('span', {}, T.avstand), h('span', {}, T.like)), ...S.gjett.map(rad));
      const igjen = HINT.length - S.hint; under.append(...HINT.slice(0, S.hint).map(x => h('p', { class: 't-hintlinje' }, x())), igjen ? h('button', { type: 'button', class: 't-hint', on: { click: () => { S.hint++; document.body.dataset.phase = 'playing'; lagre(); tegn(); } } }, S.hint ? f(T.hintIgjen, { n: igjen }) : T.hint) : '');
    } else tegnFasit(spm, hist, under);
  }
  S.nyest = false; kunder(); requestAnimationFrame(() => G.maal());
}
function hode(i, over) { return [h('img', { class: 'stortflagg', src: '/assets/geography/map-symbols/countries/' + L[i].f, alt: '' }), h('span', {}, h('small', {}, over), h('strong', {}, navn(i)))]; }
function tegnFasit(spm, hist, under) {
  const i = S.fasit, n = S.gjett.length; spm.className = 't-spm fasit' + (S.vant ? ' vant' : ''); spm.replaceChildren(...hode(i, S.vant ? n === 1 ? T.riktigPa1 : f(T.riktigPa, { n }) : T.landetVar));
  const spor = h('div', { class: 't-spor' }, S.gjett.map(g => { const km = avst(g, i); return h('button', { type: 'button', class: 'tradle-row spor', title: navn(g) + (g === i ? '' : ' · ' + (km ? tall(km) + ' km' : T.nabo)), 'aria-pressed': String(S.se === g), style: `--c:${css(g === i ? GRONN : farge(km))}`, on: { click: () => g !== i && se(g) } }, flagg(g)); }), h('button', { type: 'button', class: 't-del', on: { click: del } }, T.delRes)); hist.append(spor);
  under.append(h('p', { class: 't-hvorfor' }, spr === 'en' ? L[i].w : L[i].h)); const B = S.bonus; if (uten && !MER) B.nr = 3; else if (!MER) return;
  if (B.nr < 3) {
    if (B.oppg && B.oppg.fra !== spr) B.oppg = null; const o = bonus(), sv = B.svar;
    under.append(h('div', { class: 't-bonus' }, h('div', { class: 't-bhode' }, h('small', {}, f(T.bonus, { n: B.nr + 1 })), sv == null && h('button', { type: 'button', class: 't-hopp', on: { click: () => nesteBonus(true) } }, T.hopp)), h('strong', {}, o.q),
      h('div', { class: 't-valg' + (o.tall ? ' tall' : '') }, o.valg.map(v => h('button', { type: 'button', disabled: sv != null, class: sv == null ? '' : v === o.svar ? 'rett' : v === sv ? 'feil' : 'ute', on: { click: () => svarBonus(v) } }, o.land ? flagg(v) : o.tall ? '' : ikon(v), h('span', {}, o.land ? kort(v) : o.tall ? pst(v / 100).replace(/[,.]0(?=\D)/, '') : vare(v))))),
      sv != null && h('div', { class: 't-bsvar' }, h('p', { role: 'status' }, h('b', {}, (sv === o.svar ? T.ja : T.bommet) + ' '), o.fasit()), h('button', { type: 'button', class: 't-neste', on: { click: () => nesteBonus() } }, T.neste))));
  } else {
    const st = lager.les('stat', null), linje = []; if (!B.hoppet) linje.push(f(T.bonusSum, { n: B.poeng })); if (S.modus === 'dag' && st) linje.push(st.rekke > 1 ? f(T.dagerPaRad, { n: st.rekke }) : '', f(T.vunnet, { v: st.vant, s: st.spilt }));
    under.append(h('div', { class: 't-slutt' }, h('p', {}, linje.filter(Boolean).join(' · ') || ' '), h('button', { type: 'button', class: 't-neste', on: { click: () => S.modus === 'dag' ? velgModus('fritt', true) : ny(S.modus) } }, S.modus === 'dag' ? T.spillFritt : T.nytt)));
    if (S.modus === 'dag') under.append(h('p', { class: 't-imorgen' }, T.nyImorgen));
  }
}
function kunder() {
  const k = $('.t-kunder'), i = S.fasit, vis = S.ferdig && S.modus !== 'topp' && S.modus !== 'rad' && MER && (S.bonus.nr > 0 || S.bonus.svar != null) && S.se == null; k.hidden = !vis; if (!vis) return; const inn = S.fane === 'inn', p = inn ? MER[i].s : L[i].p;
  k.replaceChildren(h('small', {}, inn ? T.selgere : T.kunder), ...Array.from({ length: Math.min(4, p.length / 2) }, (_, n) => h('span', { title: navn(p[n * 2]) }, flagg(p[n * 2]), pst(p[n * 2 + 1] / 1000).replace(/[,.]\d/, ''))));
}
function tegnRad(spm, hist, under) {
  spm.replaceChildren(T.spmRad); const r = Math.max(S.rad, lager.les('rekord', 0)); hist.append(h('div', { class: 't-poeng' }, h('span', {}, T.paRad + ' ', h('b', {}, String(S.rad))), h('span', {}, T.rekord + ' ', h('b', {}, String(r)))));
  hist.append(h('div', { class: 't-valg fire' }, S.valg.map((v, n) => h('button', { type: 'button', disabled: S.svart != null, class: 'tradle-row ' + (S.svart == null ? '' : v === S.fasit ? 'rett' : v === S.svart ? 'feil' : 'ute'), on: { click: () => svarRad(v) } }, h('kbd', {}, String(n + 1)), flagg(v), h('span', {}, kort(v))))));
  if (S.svart != null) under.append(h('div', { class: 't-bsvar' }, h('p', { role: 'status' }, h('b', {}, (S.vant ? T.riktig : f(T.detVar, { n: den(S.fasit) }) + ' ' + (S.nyRekord && S.rad ? f(T.nyRekord, { n: S.rad }) : f(T.ferdigRad, { n: S.rad }))) + ' '), spr === 'en' ? L[S.fasit].w : L[S.fasit].h), h('button', { type: 'button', class: 't-neste', on: { click: nesteRad } }, S.vant ? T.neste : T.igjen)));
  else radGlobus();
}
function tegnTopp(spm, hist, under) {
  spm.className = 't-spm vare'; spm.replaceChildren(ikon(S.vare), h('span', {}, f(T.spmTopp, { v: vareLiten(S.vare) }))); const t = V[S.vare].t, st = t[1];
  hist.append(h('ol', { class: 't-fem' }, S.fem.map((i, n) => { const a = t[n * 2 + 1], f1 = S.funnet.includes(i), vis = f1 || S.ferdig; return h('li', { class: f1 ? 'funnet' + (S.siste === i ? ' ny' : '') : vis ? 'glapp' : '', style: `--a:${(a / st * 100).toFixed(1)}%` }, h('span', { class: 'nr' }, String(n + 1)), h('span', { class: 'sl' }, h('i'), vis ? [flagg(i), h('span', { class: 'navn' }, kort(i))] : h('span', { class: 'navn' }, '?')), h('b', {}, pst(a / 1000))); })));
  const igjen = BOM - S.gjett.length; if (S.gjett.length) under.append(h('p', { class: 't-bom' }, S.gjett.map(i => { const r = t.findIndex((x, n) => !(n % 2) && x === i); return h('span', {}, flagg(i), navn(i), h('small', {}, r >= 0 ? f(T.bomNr, { n: r / 2 + 1 }) : T.bomUt)); })));
  if (!S.ferdig) under.append(h('p', { class: 't-liv', 'aria-label': igjen === 1 ? T.bom1 : f(T.bom, { n: igjen }) }, igjen === 1 ? T.bom1 : f(T.bom, { n: igjen })));
  else under.append(h('div', { class: 't-bsvar' }, h('p', { role: 'status' }, h('b', {}, (S.vant ? T.alleFem : f(T.fant, { n: S.funnet.length })) + ' '), spr === 'en' ? V[S.vare].q : V[S.vare].s), h('button', { type: 'button', class: 't-neste', on: { click: () => ny('topp') } }, T.nyVare)));
}
async function del(e) {
  const rute = g => g === S.fasit ? '🟩🟩🟩🟩🟩 🎉' : (() => { const n = Math.floor(Math.max(0, 1 - avst(g, S.fasit) / 20000) * 10), p = '⬆️ ↗️ ➡️ ↘️ ⬇️ ↙️ ⬅️ ↖️'.split(' ')[Math.round(retning(g, S.fasit) / 45) % 8]; return '🟩'.repeat(Math.floor(n / 2)) + (n % 2 ? '🟨' : '') + '⬛'.repeat(5 - Math.ceil(n / 2)) + ' ' + p; })();
  const t = `Tradle ${S.modus === 'dag' ? '#' + S.nr : ''} ${S.vant ? S.gjett.length : 'X'}/${MAKS}${S.hint ? ' 💡' + S.hint : ''}\n${S.gjett.map(rute).join('\n')}\nhttps://onlyfag.no/geografi/tradle.html`, b = e.currentTarget; try { if (mobil() && navigator.share) return await navigator.share({ text: t }); await navigator.clipboard.writeText(t); b.textContent = T.kopiert; setTimeout(() => { b.textContent = T.delRes; }, 1600); } catch {}
}

// ---------- hendelser ----------
const temaknapp = $('.map-theme-toggle'), meny = $('#geoMenu'), menyknapp = $('#geoMenuButton');
function settTema(m) { document.documentElement.dataset.theme = m ? 'dark' : 'light'; document.body.classList.toggle('dark-mode', m); temaknapp?.setAttribute('aria-pressed', String(m)); }
const erMork = () => { try { return localStorage.getItem('geoDarkMode') === '1'; } catch { return false; } };
temaknapp?.addEventListener('click', () => { const m = document.documentElement.dataset.theme !== 'dark'; settTema(m); try { localStorage.setItem('geoDarkMode', m ? '1' : '0'); } catch {} });
addEventListener('storage', e => (e.key === 'geoDarkMode' || e.key === null) && settTema(erMork())); settTema(erMork());
menyknapp.addEventListener('click', () => { meny.showModal(); menyknapp.setAttribute('aria-expanded', 'true'); });
meny.addEventListener('close', () => menyknapp.setAttribute('aria-expanded', 'false')); meny.addEventListener('click', e => { if (e.target === meny || e.target.closest('#geoMenuClose')) meny.close(); });
$('.t-felt').addEventListener('submit', send);
$('.t-felt input').addEventListener('input', visListe); $('.t-felt input').addEventListener('blur', () => setTimeout(lukkListe, 120)); $('.t-felt input').addEventListener('focus', e => { if (e.target.value && valgt < 0) visListe(); });
$('.t-felt input').addEventListener('keydown', e => { if (!treff.length) return; if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); treffNr = (treffNr + (e.key === 'ArrowDown' ? 1 : -1) + treff.length) % treff.length; [...$('.t-liste').children].forEach((l, n) => l.setAttribute('aria-selected', String(n === treffNr))); e.target.setAttribute('aria-activedescendant', 'treff' + treffNr); } else if (e.key === 'Escape') lukkListe(); });
addEventListener('keydown', e => { if (S?.modus === 'rad' && S.svart == null && /^[1-4]$/.test(e.key) && !e.ctrlKey && !e.metaKey && !e.altKey && !document.querySelector('dialog[open]')) svarRad(S.valg[e.key - 1]); });
$('#kilder-knapp').addEventListener('click', () => $('#kilder').showModal()); $('#kilder').addEventListener('click', e => { if (e.target === e.currentTarget || e.target.matches('button')) e.currentTarget.close(); });
new MutationObserver(() => G?.be()).observe(document.body, { attributes: true, attributeFilter: ['class'] });
document.addEventListener('visibilitychange', () => { if (!document.hidden && G) { G.be(); if (S?.modus === 'dag' && S.nr !== dagNr() && (S.ferdig || !S.gjett.length)) ny('dag'); } });
start();
// Til testene.
window.__tradle = { get S() { return S; }, get D() { return D; }, get G() { return G; }, ny, velgModus, gjett: i => S.modus === 'topp' ? gjettTopp(i) : gjett(i), land: k => L.findIndex(l => l.i === k), sett(i) { S.fasit = i; S.gjett = []; S.hint = 0; S.ferdig = false; if (S.modus === 'rad') S.valg = firesvar(); globusStart(); tegn(); visKart(true); } };
