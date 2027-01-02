/* Fagsamtale på globusen. Hvert sted starter langt ute med en kort innledning. Så zoomer kartet inn, og spørsmålene kommer ett om gangen.
   start() får et oppsett: steder, tema, kart, figurer og kartlag. krefter.js er oppsettet for indre og ytre krefter, klima/oppsett.js for vær og klima. Se docs/fagsamtale-globus.md. */
import { h } from '../geokampen/felles.js?v=4';
import { lesLand } from '../geokampen/klode.js?v=6';
import { lagSteg } from './svar.js?v=8';

/* O: { steder, tema: [id …] (den siste er blandet), hjem(tema), lagring, Kart, figur, LAG, hekt(X), forklar(rad, r, kart) }.
   hekt gir egne kartlag: { visLag(bruker), forklar(), klikkLag(navn, bruker), sted(), etterStart() }. */
export async function start(O) {

const $ = id => document.getElementById(id), app = $('app'), kort = $('kort'), PAUSE = 45, STEDER = O.steder, { figur, LAG } = O;
const lager = { les(k, r) { try { return JSON.parse(localStorage.getItem(O.lagring + k)) ?? r; } catch { return r; } }, skriv(k, v) { try { localStorage.setItem(O.lagring + k, JSON.stringify(v)); } catch { /* uten lagring */ } } };
const BLANDET = O.tema.at(-1);
const smal = matchMedia('(max-width:760px)'), sok = new URLSearchParams(location.search);
let kart, H = {}, hjemme = O.tema[0], tema = O.tema.includes(sok.get('tema')) ? sok.get('tema') : lager.les('tema', O.standard || O.tema[0]), nylig = lager.les('nylig', []), resultat = lager.les('resultat', {}), na = null, bruker = {}, trekkNr = 0;

// ---- små hjelpere ----
const IKON = { ut: 'M14 4h6v6m0-6-8 8M10 5H5v14h14v-5', lukk: 'm6 6 12 12m0-12L6 18' };
const ikon = n => h('svg', { viewBox: '0 0 24 24', 'aria-hidden': 'true', html: `<path d="${IKON[n]}"/>` });
const jord = (p, km) => `https://earth.google.com/web/@${p[0]},${p[1]},0a,${Math.round(km * 1300)}d,35y,0h,${km < 60 ? 55 : 0}t,0r`;
const felt = () => smal.matches ? { v: 0, t: 48, h: 0, b: Math.round(app.clientHeight * (app.hasAttribute('data-lav') ? .33 : .52)) } : { v: 416, t: 54, h: 12, b: 12 };

// ---- kartet ----
function visLag() {
  if (H.visLag) return H.visLag(bruker);
  const st = na?.steg?.[na.i], q = st?.q, f = st?.ferdig ? q.fasit : null, ute = na?.fase !== 'steg', paa = new Set([...(q?.lag || []), ...(f?.lag || [])]);
  for (const l of LAG) { const v = !ute && (bruker[l] ?? paa.has(l)); if (kart.paaLag[l] !== v) kart.settLag(l, v).catch(() => {}); const b = app.querySelector(`[data-lag="${l}"]`); b?.setAttribute('aria-pressed', String(v)); }
  forklar();
}
function forklar() {
  const st = na?.fase === 'steg' ? na.steg[na.i] : null, rad = [], paa = l => kart.paaLag[l], r = (k, f, t) => h('span', {}, h('i', { class: k, style: `--f:${f}` }), t);
  O.forklar?.(rad, r, paa);
  for (const t of [...(st?.q.tegn || []), ...(st?.ferdig && st.q.fasit?.tegn || [])]) if (t.navn) rad.push(r(t.f && !/^(vei|vannskille)-/.test(t.f) ? 'fl' : '', t.farge, t.navn));
  if (st) rad.push(...(H.forklar?.() || []));
  $('tegnforklaring').replaceChildren(...rad); $('tegnforklaring').hidden = !rad.length;
}
function settKart(k) { kart.settKart(k); for (const b of $('kartvalg').children) b.setAttribute('aria-pressed', String(b.dataset.kart === k)); }
const fly = (se, valg = {}) => kart.fly({ lat: se.p[0], lon: se.p[1], zoom: Math.max(1, kart.kmZoom(se.km)) }, { tak: 2600, ...valg });
const nål = m => ({ lat: m.p[0], lon: m.p[1], farge: m.farge || '#c92a5b', navn: m.navn, ...(m.b ? { type: 'tall', tekst: m.b } : m.fjell ? { type: 'fjell', navn: m.fjell === true ? undefined : m.fjell } : { type: m.type || 'prikk' }), vent: m.vent });
// Håndtegnede linjer får myke svinger. Lange elveløp fra kartdata har nok punkter fra før.
function mykLinje(l, runder = 2) {
  if (l.length < 4 || l.length > 24) return l;
  for (; runder--;) l = [l[0], ...l.slice(1).flatMap((b, i) => { const a = l[i], m = u => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u]; return [m(.25), m(.75)]; }), l.at(-1)];
  return l;
}
async function tegnKart() {
  const st = na?.steg?.[na.i]; if (na?.fase !== 'steg' || !st) return; const q = st.q, f = st.ferdig ? q.fasit : null, T = [...(q.tegn || []), ...(f?.tegn || [])];
  kart.nål([...(q.merk || []), ...(f?.merk || []), ...(st.egne || [])].map(nål)); const flater = T.some(t => t.f) ? await kart.hentFlater().catch(() => ({})) : {}; if (na.steg[na.i] !== st) return;
  kart.tegnFigurer(T.flatMap(t => {
    if (!t.f) return [{ punkter: mykLinje(t.l).flatMap(([a, b]) => [b, a]), strek: t.farge || '#fff', bredde: t.bredde || 3.4, stiplet: t.stiplet, pil: t.pil, ms: t.ms || 900, vent: t.vent }];
    const g = flater[t.f]; if (!g) return []; return g.l ? [{ punkter: g.s[0], strek: t.farge, bredde: t.bredde || 3, ms: t.ms || 2600, vent: t.vent, pil: t.pil }] : [{ ringer: g.s.flat(), fyll: t.farge, dekk: t.dekk ?? .38, strek: t.kant === false || /^(leire|sand)-/.test(t.f) ? null : /^mg-/.test(t.f) ? '#0b3f8f' : t.farge, bredde: /^mg-/.test(t.f) ? 1 : 1.6, kant: false }];
  })); H.tegnet?.([...(q.fronter || []), ...(f?.fronter || [])]); forklar();
}
// Kartet ligger i ro mellom spørsmålene, men finner tilbake hvis eleven har flyttet det langt unna.
function sikte(se) {
  const mål = kart.kmZoom(se.km), borte = !kart.synlig({ lat: se.p[0], lon: se.p[1] }, 40) || kart.zoom > mål * 3 || kart.zoom < mål / 3; if (borte) return fly(se); return Promise.resolve();
}

// ---- valg av sted ----
const passer = s => tema === BLANDET || s.tema === tema;
function trekk() {
  const alle = STEDER.filter(passer), sperret = new Set(nylig.slice(-Math.min(PAUSE, alle.length - 6))), sist = nylig.slice(-2).map(id => STEDER.find(s => s.id === id)?.emne); trekkNr++;
  // Omtrent hver fjerde gang skal eleven finne stedet selv.
  const letEtter = trekkNr % 4 === 3; let liste = alle.filter(s => !sperret.has(s.id) && !!s.finn === letEtter && !sist.includes(s.emne)); if (liste.length < 3) liste = alle.filter(s => !sperret.has(s.id));
  const vekt = s => { const r = resultat[s.id]; return r == null ? 4 : r < .5 ? 2.5 : 1; }; let t = Math.random() * liste.reduce((a, s) => a + vekt(s), 0); return liste.find(s => (t -= vekt(s)) <= 0) || liste[0];
}
// Temaet står i adressen (?tema=ytre), så det følger inngangen eleven brukte.
function settTema(t) { tema = t; lager.skriv('tema', t); for (const b of $('tema').children) b.setAttribute('aria-pressed', String(b.dataset.tema === t)); if (t !== BLANDET) hjemme = t; $('hjem').href = O.hjem(hjemme); const u = new URL(location); if (u.searchParams.get('tema') !== t) { u.searchParams.set('tema', t); history.replaceState(history.state, '', u); } }

// ---- kortet ----
const hel = t => t.replace(/(\p{L})-(\p{L})/gu, '$1\u2011$2');
function hode() {
  const s = na.fase === 'steg' && na.steg[na.i].sted || na.s, n = na.steg.length; if (na.s.finn && !na.base) return ''; // Navnet kommer når stedet er funnet.
  if (na.fase !== 'steg') return h('div', { class: 'hode' }, h('h2', { tabindex: '-1' }, hel(s.navn), s.land ? h('span', {}, ', ' + s.land) : null));
  return h('div', { class: 'hode' }, h('h2', {}, hel(s.navn), s.land ? h('span', {}, ', ' + s.land) : null), n > 1 ? h('ol', { class: 'prikker' }, ...na.steg.map((st, i) => h('li', {}, h('button', { type: 'button', class: (i === na.i ? 'na ' : '') + (st.ferdig ? st.poeng?.() >= .75 ? 'ferdig' : 'halv' : ''), disabled: i > na.lengst, 'aria-label': `Spørsmål ${i + 1} av ${n}`, 'aria-current': i === na.i ? 'step' : null, on: { click: () => visSteg(i) } }, h('i'))))) : null);
}
const knapp = (tekst, klikk, k = 'hoved') => h('button', { type: 'button', class: k.includes('lenke') ? k : 'knapp ' + k, on: { click: klikk } }, tekst);
const tilTopps = () => { kort.scrollTop = 0; kort.querySelector('.sp,h2')?.focus({ preventScroll: true }); };

async function visSted(s, { straks } = {}) {
  lagre(); const v = s.bygg ? { ...s, ...s.bygg() } : s; nylig = [...nylig.filter(i => i !== s.id), s.id].slice(-60); lager.skriv('nylig', nylig); bruker = {};
  history.replaceState(null, '', location.pathname + location.search + '#' + s.id);
  na = { s: v, steg: v.spm.map(q => lagSteg(q, vert)), i: 0, lengst: 0, fase: v.p ? 'intro' : 'steg' }; delete app.dataset.velg; lavt(false); $('tegneflate').hidden = true;
  kart.nål([]); kart.tegnFigurer([]); kart.linje([]); H.tegnet?.([]); settKart(v.kart || 'k'); visLag();
  if (!v.p) { kart.visBoks(null); fly({ p: v.start || [kart.lat * .5 + 8, kart.lon], km: v.fra || 12800 }, { tak: 1500 }); return visSteg(0); }
  const se = { p: v.p, km: v.km, ...v.spm[0].se }; kart.skarpt(se.km <= 80 && !v.grov ? { ...se, foto: v.foto } : null); kart.visBoks({ lat: se.p[0], lon: se.p[1], km: Math.max(se.km * 1.1, 1) });
  const inn = knapp('Zoom inn', () => zoomInn(se)), langt = { p: v.ute || [v.p[0] * .8, v.p[1]], km: v.fra || 11000 };
  figurSted(null); kort.replaceChildren(hode(), h('div', { class: 'steg' }, h('p', { class: 'intro' }, v.intro), h('div', { class: 'bunn' }, knapp('Et annet sted', nytt, 'lenke svak'), inn))); tilTopps();
  await fly(langt, straks ? { ms: 0 } : { tak: 1700 }); await kart.klar; const her = na; setTimeout(() => { if (na === her && na.fase === 'intro') kart.forhent({ lat: se.p[0], lon: se.p[1], zoom: kart.kmZoom(se.km) }); }, 350);
}
async function zoomInn(se) { if (na.fase !== 'intro') return; const her = na; na.fase = 'flyr'; kort.querySelector('.bunn')?.classList.add('skjult'); await fly(se, { tak: 3200 }); if (na !== her) return; kart.visBoks(null); na.fase = 'steg'; visSteg(0, true); }

// På mobil gir kortet mer plass til kartet når svaret skal gis der.
function lavt(paa) { if (app.hasAttribute('data-lav') === paa) return; app.toggleAttribute('data-lav', paa); if (smal.matches) kart.sett(felt(), 420); }
function visSteg(i, framme) {
  const st = na.steg[i], q = st.q; na.fase = 'steg'; na.i = i; na.lengst = Math.max(na.lengst, i); lavt(!!(st.velger || st.tegner) && !st.ferdig && !q.fig && !q.fakta); if (q.kart) settKart(q.kart); if (q.lag || i === 0) bruker = {};
  const base = na.base || (na.s.p && { p: na.s.p, km: na.s.km }); if (!framme) { if (q.se) fly({ p: q.se.p || base.p, km: q.se.km || base.km }); else if (base && i > 0) sikte({ ...base, ...na.steg.slice(0, i).reverse().map(t => t.q.se).find(Boolean) }); }
  const her = { ...base, ...q.se }; kart.skarpt(her.p && her.km <= 80 && !na.s.grov ? { ...her, foto: na.s.foto } : null);
  app.toggleAttribute('data-velg', !!st.velger && !st.ferdig); tegneflate(st); st.el ||= bygg(st); figurEtter(st); oppdater(); tegnKart(); visLag(); tilTopps();
}
function bygg(st) { const q = st.q; return h('div', { class: 'steg' }, q.fakta ? h('p', { class: 'fakta' }, q.fakta) : null, h('p', { class: 'sp', tabindex: '-1' }, q.sp), q.fig ? st.fig = figur(q.fig) : null, st.felt()); }
// En figur som forklarer svaret, kommer først når eleven har svart. Da ligger den over kartet, ved siden av kortet (over det på mobil), og kan legges ned.
// Figurer eleven skal lese av, står i kortet på smale skjermer og når svaret gis i kartet. stor: figuren trenger mer plass og ligger alltid ved siden av kortet.
const bred = matchMedia('(min-width:1180px)'), ved = h('aside', { class: 'ved', hidden: true, 'aria-label': 'Figur' }), vedKnapp = h('button', { type: 'button', class: 'pille', on: { click: () => vedNed(!ved.classList.contains('nede')) } }); app.append(ved);
function vedNed(paa) { ved.classList.toggle('nede', paa); vedKnapp.setAttribute('aria-expanded', String(!paa)); vedKnapp.setAttribute('aria-label', paa ? 'Vis figuren' : 'Skjul figuren'); vedKnapp.replaceChildren(paa ? 'Vis figuren' : ikon('lukk')); }
function figurEtter(st) { if (st.ferdig && st.q.etter && !st.fig) st.fig = figur(st.q.etter); }
function figurSted(st) {
  const f = st?.fig, paa = !!f && (!!st.q.etter || (bred.matches || st.q.stor) && (st.ferdig || !(st.velger || st.tegner))); ved.hidden = !paa; if (!paa) ved.replaceChildren();
  if (paa && f.parentNode !== ved) { ved.replaceChildren(f, vedKnapp); vedNed(false); } else if (f && !paa && f.parentNode !== st.el) st.el.querySelector('.sp').after(f);
}
bred.addEventListener('change', () => { if (na?.fase === 'steg') figurSted(na.steg[na.i]); });
function oppdater() {
  const st = na.steg[na.i], sist = na.i === na.steg.length - 1, s = na.s; st.fig?.classList.toggle('vis', !!st.ferdig); figurSted(st);
  const hoved = st.ferdig ? knapp(sist ? 'Nytt sted' : 'Neste spørsmål', () => sist ? nytt() : visSteg(na.i + 1)) : st.knapp?.();
  const p = na.base || s.p && { p: s.p, km: s.km }, ge = st.ferdig && p ? h('a', { class: 'lenke', href: jord(st.q.se?.p || p.p, st.q.se?.km || p.km), target: '_blank', rel: 'noopener' }, 'Åpne i Google Earth', ikon('ut')) : null;
  kort.replaceChildren(hode(), st.el, h('div', { class: 'bunn' }, ge || knapp('Et annet sted', nytt, 'lenke svak'), ...(st.ferdig ? [] : st.ekstra?.() || []), hoved));
}
// Det svartypene i svar.js får bruke.
const vert = {
  get kart() { return kart; }, get na() { return na; }, oppdater: () => { oppdater(); },
  tegn: () => tegnKart(), rull: e => requestAnimationFrame(() => { const b = kort.getBoundingClientRect(), r = e.getBoundingClientRect(), bunn = kort.querySelector('.bunn')?.offsetHeight || 0; if (r.bottom > b.bottom - bunn) kort.scrollBy({ top: Math.min(r.top - b.top - 10, r.bottom - b.bottom + bunn + 6), behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' }); }),
  // Svaret er gitt: vis fasit i kart og figur.
  ferdig(st) { st.ferdig = true; delete app.dataset.velg; lavt(false); tegneflate(st); figurEtter(st); oppdater(); tegnKart(); visLag(); if (st.q.fasit?.kart) settKart(st.q.fasit.kart); if (st.q.fasit?.se) fly({ ...(na.base || { p: na.s.p, km: na.s.km }), ...st.q.se, ...st.q.fasit.se }); if (st.svarEl) vert.rull(st.svarEl); },
  // Oppgavene i finn.js: stedet eleven fant, bestemmer resten av spørsmålene.
  // funnet: et riktig sted uten egne spørsmål. Da flytter kartet og overskriften seg først når eleven går videre.
  videre(st, v, funnet) { na.s = { ...na.s, navn: v.navn, land: v.land }; na.base = { p: v.p, km: v.km }; if (funnet) st.sted = funnet; na.steg.push(...v.spm.map((q, i) => lagSteg(funnet && !i ? { ...q, se: { ...na.base, ...q.se } } : q, vert))); },
};
function lagre() { if (!na || na.fase !== 'steg') return; const f = na.steg.filter(s => s.ferdig); if (f.length * 2 < na.steg.length) return; resultat[na.s.id] = Math.round(f.reduce((a, s) => a + s.poeng(), 0) / f.length * 100) / 100; lager.skriv('resultat', resultat); }
const nytt = () => visSted(trekk());

// ---- tegning på kartet ----
function tegneflate(st) { const f = $('tegneflate'), paa = !!st.tegner && !st.ferdig && !st.flytter; f.hidden = !paa; kart.strek = st.strek || null; kart.strekPil = !!st.q.vei; kart.be(); }
{ const f = $('tegneflate'); let id = null; const pkt = e => { const r = f.getBoundingClientRect(); return kart.inv(e.clientX - r.left, e.clientY - r.top); }, st = () => na.steg[na.i];
  f.addEventListener('pointerdown', e => { if (e.button || id != null) return; id = e.pointerId; f.setPointerCapture(id); const p = pkt(e); st().strek = p ? [p] : []; kart.strek = st().strek; kart.be(); });
  f.addEventListener('pointermove', e => { if (e.pointerId !== id) return; for (const c of e.getCoalescedEvents?.() || [e]) { const p = pkt(c); if (p) st().strek.push(p); } kart.be(); });
  const slutt = e => { if (e.pointerId !== id) return; id = null; if (st().strek.length < 6) st().strek = kart.strek = null; oppdater(); kart.be(); }; f.addEventListener('pointerup', slutt); f.addEventListener('pointercancel', slutt);
  f.addEventListener('wheel', e => { e.preventDefault(); kart.lag.dispatchEvent(new WheelEvent('wheel', e)); }, { passive: false }); }

// ---- lista over steder ----
function visListe() {
  const d = $('liste'), felt = h('input', { class: 'sok', type: 'search', placeholder: 'Søk', 'aria-label': 'Søk etter sted' }), g = h('div', { class: 'grupper' });
  const tegn = () => { const t = felt.value.toLowerCase().trim(), G = new Map(); for (const s of STEDER) if (passer(s) && (!t || [s.navn, s.land, s.emne].join(' ').toLowerCase().includes(t))) { if (!G.has(s.emne)) G.set(s.emne, []); G.get(s.emne).push(s); }
    g.replaceChildren(...[...G].map(([e, L]) => h('section', {}, h('h3', {}, e), ...L.map(s => { const r = resultat[s.id]; return h('button', { type: 'button', on: { click: () => { d.close(); visSted(s); } } }, h('i', { class: r == null ? '' : r >= .75 ? 'g3' : r >= .4 ? 'g2' : 'g1' }), s.navn + (s.land ? ', ' + s.land : '')); })))); };
  felt.addEventListener('input', tegn); tegn(); d.replaceChildren(h('header', {}, h('h2', { id: 'liste-t' }, 'Steder'), felt, h('button', { type: 'button', class: 'rund', 'aria-label': 'Lukk', on: { click: () => d.close() } }, ikon('lukk'))), g); d.showModal(); if (smal.matches) d.querySelector('.rund').focus();
}

// ---- start ----
const verden = lesLand(await (await fetch('/assets/geography/geokampen/data/land.json?v=1')).json());
kart = new O.Kart($('kart'), { verden, klikk: p => { const st = na?.fase === 'steg' && na.steg[na.i]; if (p && st && !st.ferdig && st.klikk) st.klikk(p); else if (p) H.les?.(p); } });
H = O.hekt?.({ $, h, app, kort, smal, ikon, forklar, get kart() { return kart; }, get na() { return na; } }) || {};
kart.vedFlybilde = paa => { $('flyfoto').hidden = !paa; }; kart.sett(felt(), 0); kart.zoom = 1; addEventListener('resize', () => kart.sett(felt(), 0));
settTema(tema);
$('tema').addEventListener('click', e => { const t = e.target.closest('[data-tema]')?.dataset.tema; if (t && t !== tema) { settTema(t); if (!na || !passer(na.s)) nytt(); } });
$('kartvalg').addEventListener('click', e => { const k = e.target.closest('[data-kart]')?.dataset.kart; if (k) settKart(k); });
$('lag').addEventListener('click', e => { const l = e.target.closest('[data-lag]')?.dataset.lag; if (l && H.klikkLag) H.klikkLag(l, bruker); else if (l) { bruker[l] = !kart.paaLag[l]; if (l === 'plater') bruker.piler = bruker[l]; if (na.fase !== 'steg') kart.settLag(l, bruker[l]).then(forklar), e.target.closest('[data-lag]').setAttribute('aria-pressed', String(bruker[l])); else visLag(); } });
$('lagknapp').addEventListener('click', () => { const a = $('lag').classList.toggle('aapen'); $('lagknapp').setAttribute('aria-expanded', String(a)); });
document.addEventListener('pointerdown', e => { if (!e.target.closest('#lag,#lagknapp')) { $('lag').classList.remove('aapen'); $('lagknapp').setAttribute('aria-expanded', 'false'); } });
$('steder').addEventListener('click', visListe); $('kilder').addEventListener('click', () => $('om').showModal());
for (const d of document.querySelectorAll('dialog')) d.addEventListener('click', e => { if (e.target === d || e.target.closest('[data-lukk]')) d.close(); });
$('lys').addEventListener('click', () => { const m = document.documentElement.dataset.theme !== 'dark'; document.documentElement.dataset.theme = m ? 'dark' : 'light'; try { localStorage.setItem('geoDarkMode', m ? '1' : '0'); } catch { /* uten lagring */ } kart.be(); });
$('inn').addEventListener('click', () => kart.fly({ zoom: kart.zoom * 2 }, { ms: 320 })); $('ut').addEventListener('click', () => kart.fly({ zoom: Math.max(.9, kart.zoom / 2) }, { ms: 320 }));
addEventListener('keydown', e => {
  if (e.ctrlKey || e.metaKey || e.altKey || document.querySelector('dialog[open]') || /INPUT|SELECT|TEXTAREA/.test(e.target.tagName) && e.target.type !== 'checkbox') return;
  if (/^[1-9]$/.test(e.key)) kort.querySelectorAll('.valg:not(:disabled)')[e.key - 1]?.click(); else if (e.key === 'Enter' && e.target.tagName !== 'BUTTON' && e.target.tagName !== 'A' && e.target !== kart.lag) kort.querySelector('.hoved:not(:disabled)')?.click(); else return; e.preventDefault();
});
addEventListener('pagehide', lagre);
const valgt = STEDER.find(s => s.id === decodeURIComponent(location.hash.slice(1))); if (valgt && !passer(valgt)) settTema(valgt.tema);
visSted(valgt || trekk(), { straks: true });
addEventListener('hashchange', () => { const s = STEDER.find(x => x.id === decodeURIComponent(location.hash.slice(1))); if (s && s.id !== na.s.id) { if (!passer(s)) settTema(s.tema); visSted(s); } });
if (/^(localhost|127\.)/.test(location.hostname)) window.fs = { kart, STEDER, visSted, visSteg, zoomInn, get na() { return na; }, fly, tegnKart, visLag, settKart };
}
