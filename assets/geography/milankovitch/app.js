import * as F from './fysikk.js?v=2';
import { Scene } from './scene.js?v=2';
import { Graf } from './graf.js?v=2';
import { OPPDRAG } from './oppdrag.js?v=2';

const $ = id => document.getElementById(id), alle = s => [...document.querySelectorAll(s)], { fmt, klem, NAA } = F;
const rolig = matchMedia('(prefers-reduced-motion: reduce)'), sceneEl = $('scene');
const s = {
  modus: 'proev', bane: { ...NAA }, co2: 280, is: 0, aar: 0, fokus: 'e', ekte: false,
  gaar: !rolig.matches, t: .1, lengde: 90, dag: 200, stille: 0, t0: -130, spiller: false, periode: 140
};
let scene, H, graf, glid = null, sist = 0, oppgave = 0, loest = new Set(), spak = null, paaplass = false;
const q = () => F.sommersol(s.bane), G0 = 415, G1 = 585, del = v => klem((v - G0) / (G1 - G0), 0, 1);

// ── Tekst ────────────────────────────────────────────────────────────────────
function aarsak() {
  const { e, helning, plass } = s.bane, c = Math.cos(plass * F.RAD), sted = c > .4 ? 'nær sola' : c < -.4 ? 'langt fra sola' : 'midt imellom';
  const diff = 2 * e * 149.6, naa = s.modus === 'historie' ? 'oversikt' : s.fokus;
  if (naa === 'helning') return helning >= 23.7 ? 'Jorda heller mye. Sola står høyere og er lenger oppe om sommeren i nord.' : helning <= 23 ? 'Jorda heller lite. Sola står lavere og er kortere oppe om sommeren i nord.' : 'Jo mer jorda heller, desto mer sol får nord om sommeren.';
  if (e < .006) return naa === 'plass' ? 'Banen er nesten en sirkel. Da spiller det ingen rolle hvor i banen det er sommer.' : 'Banen er nesten en sirkel. Avstanden til sola er omtrent lik hele året.';
  if (naa === 'plass') return `Jordaksen dreier rundt som en snurrebass. Nå er det midtsommer i nord når jorda er ${sted}.`;
  if (naa === 'oversikt') return `${e > .032 ? 'Oval bane' : 'Litt oval bane'} og ${fmt(helning, 1)}° helning. Jorda er ${sted} ved midtsommer i nord.`;
  return `Avstanden til sola varierer med ${fmt(diff)} mill. km gjennom året. Jorda er ${sted} ved midtsommer i nord.`;
}
function virkning() {
  if (s.modus === 'historie') return fortelling();
  const Q = q(), g = F.grense(s.co2), maal = F.likevekt(Q, s.co2);
  if (Q < g) return s.is < maal - .03 ? 'Vintersnøen rekker ikke å smelte om sommeren. Den blir til is, og isen vokser.' : s.is > maal + .03 ? 'Somrene er litt varmere. Isen minker, men forsvinner ikke.' : 'Isen har sluttet å vokse. Like mye smelter som det som kommer til.';
  return s.is > .03 ? 'All vintersnøen smelter om sommeren, og iskanten trekker seg tilbake.' : Q - g < 18 ? 'Vintersnøen smelter så vidt om sommeren. Det skal lite til før noe blir liggende.' : 'Vintersnøen smelter hver sommer. Det blir ingen istid.';
}
const KAPITLER = [
  [-133, 'Istid. Norge ligger under is, men sommersola i nord er på vei opp.'], [-126, 'Sterk sommersol. Isen smelter fort.'], [-119, 'Varm tid mellom to istider. Det er omtrent like lite is som i dag.'],
  [-108, 'Svak sommersol. Snøen overlever sommeren i Canada og i norske fjell, og isen begynner å vokse.'], [-74, 'Sommersola går opp og ned. Isen minker litt og vokser litt mer.'], [-66, 'Ny svak sommersol. Isen vokser kraftig.'],
  [-29, 'Sommersola tar seg opp. Men isdekkene sender mye sollys tilbake, og det er lite CO₂ i lufta. Jorda holder seg kald.'], [-18, 'Siste istid på det kaldeste. Mye av havvannet er bundet i isen, og Nordsjøen er stort sett land.'],
  [-10, 'Sommersola blir sterk igjen, og isen smelter.'], [1, 'Mellomistiden vi lever i. Sommersola har blitt svakere i 11 000 år, men ikke nok til en ny istid.']
];
function fortelling() {
  if (s.t0 >= -140) return KAPITLER.find(k => s.t0 < k[0])[1];
  const d = H.is(s.t0 + 3) - H.is(s.t0 - 3), i = H.is(s.t0);
  return d < -.14 ? 'Sommersola har blitt sterk, og isen smelter fort.' : i < .2 ? 'Varm tid mellom to istider. Lite is i nord.' : d > .05 ? 'Isen vokser.' : i > .75 ? 'Full istid. Isen dekker Nord-Europa og Canada.' : 'Isdekkene er store, men ikke på sitt største.';
}
const sett = (id, t) => { const e = $(id); if (e.textContent !== t) e.textContent = t; };
function klima() {
  const i = s.is, hav = F.havfall(i), k = F.kjoeling(i) - (s.co2 > 300 ? 1.3 : 0);
  sett('k-is', i < .02 ? 'som i dag' : `${fmt(i * 100)} % av siste istid`); sett('k-hav', hav < 3 ? 'som i dag' : `ca. ${fmt(hav)} m lavere`); sett('k-temp', Math.abs(k) < .3 ? 'som før industrien' : `ca. ${fmt(Math.max(1, Math.round(Math.abs(k))))} °C ${k > 0 ? 'kaldere' : 'varmere'}`);
  const Q = q(), m = $('maaler').style; m.setProperty('--p', del(Q)); m.setProperty('--i', Math.abs(Q - 478) < 13 ? 0 : 1); m.setProperty('--g', del(F.grense(s.co2))); m.setProperty('--q', F.css(F.farge(Q, s.co2))); sett('verdi', fmt(Q));
  sett('aarsak', aarsak()); sett('virkning', virkning());
  if (s.modus === 'historie') sett('tid', s.t0 > -.4 ? 'I dag' : `For ${fmt(Math.round(-s.t0) * 1000)} år siden`);
  else sett('tid', s.aar >= 1 ? `Etter ${fmt(Math.floor(s.aar) * 1000)} år` : '');
}
// ── Spaker: fargen i sporet viser hvilken sommersol hver stilling gir ─────────
const SPAK = { e: v => 'eksentrisitet ' + fmt(v, 3), helning: v => fmt(v, 1) + '°', plass: v => { const c = Math.cos(v * F.RAD); return 'sommer ' + (c > .4 ? 'nær sola' : c < -.4 ? 'langt fra sola' : 'midt imellom'); } };
function spaker() {
  for (const k of ['e', 'helning', 'plass']) {
    const [a, b] = F.GRENSER[k], el = $('s-' + k), st = []; for (let i = 0; i <= 24; i++) st.push(F.css(F.farge(F.sommersol({ ...s.bane, [k]: a + (b - a) * i / 24 }), s.co2)));
    el.style.setProperty('--spor', `linear-gradient(90deg,${st.join(',')})`); if (document.activeElement !== el || glid) el.value = s.bane[k];
    const t = SPAK[k](s.bane[k]); sett('v-' + k, t); el.setAttribute('aria-valuetext', `${t}. Sommersol i nord ${fmt(q())} watt per kvadratmeter`);
  }
  const st = []; for (let i = 0; i <= 20; i++) st.push(F.css(F.farge(G0 + (G1 - G0) * i / 20, s.co2)));
  $('maaler').style.setProperty('--skala', `linear-gradient(0deg,${st.join(',')})`); $('maaler').style.setProperty('--skala-h', `linear-gradient(90deg,${st.join(',')})`); $('maaler').style.setProperty('--n', del(F.sommersol(NAA)));
}
function fokus(k) { if (s.fokus === k) return; s.fokus = k; scene?.nullstillBlikk(); valgtSpak(); }
function valgtSpak() { $('aar').hidden = s.modus === 'historie' || s.fokus === 'helning'; alle('.spak').forEach(e => { e.classList.toggle('valgt', e.dataset.fokus === s.fokus); const laas = !!(s.modus === 'oppdrag' && OPPDRAG[oppgave].enSpak && spak && spak !== e.dataset.fokus); e.classList.toggle('laast', laas); e.querySelector('input').disabled = laas; }); }
function endret() { s.aar = 0; paaplass = false; spaker(); klima(); }
function glidTil(bane, varer = 1.5) {
  const fra = { ...s.bane }, til = { ...bane }; if (Math.abs(til.plass - fra.plass) > 180 && til.plass < 360) til.plass += til.plass < fra.plass ? 360 : -360;
  if (rolig.matches) { s.bane = { ...bane }; endret(); return; }
  glid = { fra, til, slutt: bane, u: 0, varer };
}
for (const k of ['e', 'helning', 'plass']) {
  const el = $('s-' + k); el.addEventListener('input', () => { glid = null; s.bane[k] = +el.value; s.stille = k === 'e' ? 0 : 3.2; spak = k; fokus(k); valgtSpak(); endret(); });
  el.closest('.spak').addEventListener('pointerdown', () => { if (!el.disabled) fokus(k); }); el.addEventListener('focus', () => fokus(k));
}
const BANER = { idag: NAA, kjolig: { e: .045, helning: 22.3, plass: 180 }, varm: { e: .045, helning: 24.3, plass: 0 } };
alle('[data-bane]').forEach(b => b.addEventListener('click', () => { fokus('e'); s.stille = 4; glidTil(BANER[b.dataset.bane]); }));
function co2(v) { s.co2 = v; alle('[data-co2]').forEach(b => b.setAttribute('aria-pressed', String(+b.dataset.co2 === v))); endret(); }
alle('[data-co2]').forEach(b => b.addEventListener('click', () => co2(+b.dataset.co2)));
const aarKnapp = () => { const b = $('aar'); b.setAttribute('aria-pressed', String(s.gaar)); b.setAttribute('aria-label', s.gaar ? 'Stopp året' : 'La året gå'); };
$('aar').addEventListener('click', () => { s.gaar = !s.gaar; s.stille = 0; aarKnapp(); });
$('ekte').addEventListener('click', () => { s.ekte = !s.ekte; $('ekte').setAttribute('aria-pressed', String(s.ekte)); });

// ── Deler ────────────────────────────────────────────────────────────────────
function velgModus(m) {
  s.modus = m; document.querySelector('main').dataset.modus = m; glid = null; spill(false);
  alle('.modus button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.modus === m)));
  $('oppdrag').hidden = m !== 'oppdrag'; $('historie').hidden = m !== 'historie'; $('styring').hidden = m === 'historie'; document.querySelector('.tekst').hidden = m === 'oppdrag';
  document.querySelector('.forvalg').hidden = m === 'oppdrag'; document.querySelector('.styring .rad').hidden = m === 'oppdrag'; $('tid').hidden = false;
  scene?.nullstillBlikk(); spak = null; scene && (scene.sted = null);
  if (m === 'historie') { s.co2 = 280; s.fokus = 'oversikt'; if (H) { graf ||= new Graf($('graf'), H, t => { spill(false); tidspunkt(t); }); graf.sett(s.periode); tidspunkt(s.t0); if (!rolig.matches) spill(true); } }
  else if (m === 'oppdrag') visOppdrag(oppgave);
  else { s.fokus = 'e'; s.bane = { ...NAA }; s.is = 0; co2(280); }
  valgtSpak(); spaker(); klima();
}
alle('.modus button').forEach(b => b.addEventListener('click', () => velgModus(b.dataset.modus)));

// ── Klimahistorien ───────────────────────────────────────────────────────────
function tidspunkt(t) { s.t0 = t; s.bane = H.bane(t); s.is = H.is(t); s.co2 = F.istidsCo2(s.is); $('tidspunkt').value = t; graf?.flytt(t); klima(); $('tidspunkt').setAttribute('aria-valuetext', `${$('tid').textContent}. ${$('virkning').textContent}`); }
function spill(v) { s.spiller = v && !!H; const b = $('spill'); b.setAttribute('aria-pressed', String(s.spiller)); b.setAttribute('aria-label', s.spiller ? 'Pause' : 'Spill av'); }
$('spill').addEventListener('click', () => { if (!s.spiller && s.t0 > -.6) tidspunkt(-s.periode); spill(!s.spiller); });
$('tidspunkt').addEventListener('input', e => { spill(false); tidspunkt(+e.target.value); });
alle('[data-periode]').forEach(b => b.addEventListener('click', () => {
  s.periode = +b.dataset.periode; alle('[data-periode]').forEach(x => x.setAttribute('aria-pressed', String(x === b))); $('tidspunkt').min = -s.periode; graf.sett(s.periode); tidspunkt(s.periode === 140 ? -138 : -800); if (!rolig.matches) spill(true);
}));

// ── Oppdrag ──────────────────────────────────────────────────────────────────
function visOppdrag(n) {
  oppgave = n; const o = OPPDRAG[n]; spak = null; glid = null; s.bane = { ...o.start.bane }; s.is = o.start.is; s.fokus = o.start.fokus; s.stille = 0; co2(280);
  sett('spm', o.spm); sett('svar', ''); $('svar').className = 'svar'; $('hint').hidden = false; $('igjen').hidden = !o.maal; $('neste').hidden = !loest.has(n); $('neste').textContent = n === OPPDRAG.length - 1 ? 'Til første' : 'Neste';
  document.querySelector('.styring .rad').hidden = !o.co2; scene && (scene.sted = o.sted || null); $('prikker').innerHTML = OPPDRAG.map((_, i) => `<i class="${loest.has(i) ? 'gjort ' : ''}${i === n ? 'naa' : ''}"></i>`).join(''); $('prikker').setAttribute('aria-label', `Oppdrag ${n + 1} av ${OPPDRAG.length}`);
  $('valg').innerHTML = (o.svar || []).map((t, i) => `<button type="button" data-i="${i}">${t}</button>`).join(''); o.ferdig = false; o.stoppet = ''; valgtSpak();
}
function loes() {
  const o = OPPDRAG[oppgave]; o.ferdig = true; loest.add(oppgave); const t = typeof o.fasit === 'function' ? o.fasit({ ...s, spak }) : o.fasit; sett('svar', t); $('svar').className = 'svar rett'; $('hint').hidden = true; $('neste').hidden = false; $('igjen').hidden = !o.maal;
  $('prikker').children[oppgave].classList.add('gjort'); if (o.vis) { s.stille = 5; fokus(Object.keys(o.vis)[0]); glidTil({ ...s.bane, ...o.vis }, 2.4); }
}
$('valg').addEventListener('click', e => {
  const b = e.target.closest('button'), o = OPPDRAG[oppgave]; if (!b || o.ferdig) return;
  if (+b.dataset.i === o.rett) { b.classList.add('rett'); alle('#valg button').forEach(x => { x.disabled = true; }); loes(); } else { b.classList.add('feil'); b.disabled = true; sett('svar', o.hint); }
});
$('hint').addEventListener('click', () => sett('svar', OPPDRAG[oppgave].hint));
$('igjen').addEventListener('click', () => visOppdrag(oppgave));
$('neste').addEventListener('click', () => { if (oppgave === OPPDRAG.length - 1) loest.clear(); visOppdrag((oppgave + 1) % OPPDRAG.length); });
function sjekkOppdrag() {
  const o = OPPDRAG[oppgave], t = { ...s, spak, q: q(), grense: F.grense(s.co2), likevekt: F.likevekt(q(), s.co2) }; if (o.ferdig || !o.maal) return;
  if (o.maal(t)) loes(); else { const m = o.stopp?.(t) || ''; if (m || o.stoppet) sett('svar', m); o.stoppet = m; }
}

// ── Klokka ───────────────────────────────────────────────────────────────────
const MND = ['januar', 'februar', 'mars', 'april', 'mai', 'juni', 'juli', 'august', 'september', 'oktober', 'november', 'desember'], DAGER = [31, 59, 90, 120, 151, 181, 212, 243, 273, 304, 334, 366];
let treg = 0, ant = 0, tekstTid = 0, hold = 0;
function steg(naa) {
  requestAnimationFrame(steg); if (document.hidden || !sceneEl.clientWidth) { sist = naa; return; }
  const dt = klem((naa - sist) / 1000, 0, .06); sist = naa;
  if (glid) { glid.u = Math.min(1, glid.u + dt / glid.varer); const f = F.mykt(0, 1, glid.u); for (const k in glid.fra) s.bane[k] = glid.fra[k] + (glid.til[k] - glid.fra[k]) * f; s.bane.plass = F.rund(s.bane.plass); if (glid.u === 1) { s.bane = { ...glid.slutt }; glid = null; } endret(); }
  if (s.modus === 'historie') { if (s.spiller) { const t = Math.min(0, s.t0 + dt * (s.periode === 140 ? 4.6 : 17)); tidspunkt(t); if (t >= 0) spill(false); } }
  else if (!paaplass) {
    const maal = F.likevekt(q(), s.co2), aar = dt * 4.2; s.is = F.nyIs(s.is, q(), s.co2, aar); s.aar += aar; if (Math.abs(s.is - maal) < .006) { s.is = maal; paaplass = true; }
    if (s.modus === 'oppdrag') sjekkOppdrag();
  }
  // Året går, men stopper ved midtsommer når helning, presesjon eller historien vises
  s.stille = Math.max(0, s.stille - dt); const vent = s.modus === 'historie' || s.fokus === 'helning' || s.stille > 0 || !s.gaar && rolig.matches; hold = F.klem(hold + (vent ? dt : -dt) * 1.6, 0, 1);
  if (vent) { const m = F.midtsommer(s.bane), d = ((m - s.t + 1.5) % 1) - .5; s.t += d * (rolig.matches ? 1 : 1 - Math.exp(-5 * dt)); } else if (s.gaar) s.t = (s.t + dt / 12) % 1;
  s.t = (s.t + 1) % 1; s.lengde = F.lengdeVed(s.bane, s.t); const doy = (79 + s.t * 365.25) % 365.25, dag = (doy - 25 + 365.25) % 365.25; s.dag = dag + (200 - dag) * (vent ? F.mykt(0, 1, hold) : 0);
  sett('maaned', MND[DAGER.findIndex(d => doy < d)]);
  if (naa - tekstTid > 120) { tekstTid = naa; klima(); }
  scene?.tegn(dt, { ...s, gaar: s.gaar && !vent, fokus: s.modus === 'historie' ? 'oversikt' : s.fokus });
  // Tregere maskiner får færre bildepunkter
  if (scene?.klar && dt > 0) { treg += dt; if (++ant === 45) { const snitt = treg / ant; if (snitt > .034 && scene.tetthet > 1) { scene.tetthet = Math.max(1, scene.tetthet - .5); scene.maal(); } treg = ant = 0; } }
}

$('kilder').addEventListener('click', () => $('om').showModal()); $('om').addEventListener('click', e => { if (e.target === $('om')) $('om').close(); });
$('tema').addEventListener('click', () => { const m = document.documentElement.dataset.theme !== 'dark'; document.documentElement.dataset.theme = m ? 'dark' : 'light'; try { localStorage.setItem('geoDarkMode', m ? '1' : '0'); } catch {} });
if (!document.documentElement.requestFullscreen) $('full').hidden = true;
$('full').addEventListener('click', () => document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen());
rolig.addEventListener('change', () => { if (rolig.matches) { s.gaar = false; spill(false); aarKnapp(); } });

F.hentHistorie().then(h => { H = h; if (s.modus === 'historie') velgModus('historie'); }).catch(() => { document.querySelector('[data-modus=historie].modus button, .modus [data-modus=historie]').disabled = true; });
aarKnapp(); velgModus('proev');
try { scene = new Scene(sceneEl, rolig.matches); await scene.last(); sett('melding', ''); } catch (e) { console.error(e); sett('melding', 'Nettleseren klarer ikke å vise 3D-figuren.'); }
requestAnimationFrame(t => { sist = t; steg(t); });
window.milankovitch = { s, F, get scene() { return scene; }, get H() { return H; }, velgModus, visOppdrag, tidspunkt, spill, endret, glidTil };
