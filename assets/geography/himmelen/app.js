import * as A from './astro.js?v=1';
import { Scene, fasebane } from './scene.js?v=2';
import { landVed } from './landskap.js?v=1';
import { OPPDRAG } from './oppdrag.js?v=1';

const $ = id => document.getElementById(id), alle = s => [...document.querySelectorAll(s)], { fmt, klem, mod, STEDER } = A, stor = t => t[0].toUpperCase() + t.slice(1);
const rolig = matchMedia('(prefers-reduced-motion: reduce)'), sceneEl = $('scene'), hent = id => STEDER.find(x => x.id === id);
const CADIZ = { id: 'cadiz', navn: 'Cádiz', br: 36.53, lo: -6.29, land: 'kyst' };
/* Nymånene i 2027: dag i året, om skyggen treffer jorda og hva slags formørkelse det blir. */
const NY = [[6.85, 0], [36.66, 'ring'], [66.4, 0], [96, 0], [125.46, 0], [154.82, 0], [184.13, 0], [213.42, 'total'], [242.74, 0], [272.11, 0], [301.57, 0], [331.14, 0], [360.84, 0]];
const knute = dag => 321.3 - .0465 * dag;

const s = {
  modus: 'dognet', del: 'dognet', dag: 171.5, tid: 9, fase: 45, u: -2.3, nt: 0, helning: A.HELNING, oye: false, ekte: false, flat: false, sted: hent('oslo'), br: hent('oslo').br, stedsnavn: 'Oslo', spiller: null, malt: [0, 0], vent: 0
};
let scene, q, sist = 0, oppgave = 0, loest = new Set(), kjede = null, skjul = new Set(), svart = false;
const sett = (id, t) => { const e = $(id); if (e.textContent !== t) e.textContent = t; };

// ── Hva de to bildene viser ──────────────────────────────────────────────────
function stilling() {
  const d = s.del; let dag = s.dag, tid = s.tid, fase = s.fase;
  if (d === 'manen') dag = 79.6; if (d === 'sol') { dag = 213.37; tid = 8.25 + (s.u < 0 ? s.u * 66 : s.u * 73) / 2.03 / 60; fase = 0; } if (d === 'maane') { dag = 353.95; tid = 23.45 + s.u * 34 / 60; fase = 180 + Math.asin(s.u * .32 / 5.2) / A.RAD; }
  if (d === 'hvorfor') { const i = Math.min(11, Math.floor(s.nt)), r = s.nt - i; dag = NY[i][0] + (NY[i + 1][0] - NY[i][0]) * r; tid = 12; fase = mod(r * 360, 360); }
  s.visdag = mod(dag, 365.25); s.vistid = tid; s.visfase = fase;
  return A.stilling({ dag: s.visdag, tid, br: s.br, fase, helning: s.helning });
}
const treff = () => { const i = Math.round(s.nt); return Math.abs(s.nt - i) < .02 ? NY[i][1] : 0; };
// Blikket holder horisonten i bildet så lenge sola eller månen også er med
const opp = h => Math.max(klem(h * .3 + 13, 15, 27), h - 27);
function bilder() {
  const d = s.del, sorv = s.br < -.01, alt = A.hoyde(q.sol), az = A.retning(q.sol), mAlt = A.hoyde(q.maane); let rom = { vis: 'klode' }, bakke = {};
  if (d === 'dognet') bakke = { dagbue: skjul.has('bue') ? 0 : 1, sollapp: skjul.has('bue') ? 0 : 1, timer: !skjul.has('bue'), blikk: [az, opp(alt)] };
  if (d === 'aret') { const v = Math.sin(q.lengde * A.RAD); if (s.helning > 3) s.malt = [Math.min(s.malt[0], v), Math.max(s.malt[1], v)]; rom.vis = 'bane'; bakke = { dagbue: 1, arc: skjul.has('arc') ? 0 : .85, belte: skjul.has('arc') ? null : s.malt, straale: s.straale !== false, sollapp: skjul.has('tall') ? 0 : 1, blikk: [s.br < -23.44 || s.br < q.dek && Math.abs(s.br) < 23.44 ? 0 : 180, opp(90 - Math.abs(s.br - Math.sign(s.br || 1) * 23.44))] }; }
  if (d === 'manen') { rom.vis = 'maane'; bakke = { dagbue: .55, maane: !skjul.has('maane'), mbue: 1, maanelapp: 1, sollapp: 0, solnavn: 1, maaneR: .6, landdag: 135, kikkert: !skjul.has('kikkert') && !skjul.has('maane'), blikk: mAlt > 0 ? [A.retning(q.maane), opp(mAlt)] : [sorv ? 0 : 180, 24] }; }
  if (d === 'sol') { rom = { vis: 'sol', u: s.u }; bakke = { dagbue: .4, maane: 1, stor: 1.55, maaneR: .76, form: { type: 'sol', u: s.u, v: s.u * .05 }, blikk: [az, opp(alt)], maanelapp: 1 }; }
  if (d === 'maane') { rom = { vis: 'maaneskygge', v: -1.03 }; bakke = { dagbue: 0, maane: 1, maaneR: .8, form: { type: 'maane', u: s.u, v: -1.03, skygge: 2.31 }, blikk: [A.retning(q.maane), opp(mAlt)], maanelapp: 1 }; }
  if (d === 'hvorfor') { const f = mod(s.visfase + 180, 360) - 180, K = knute(s.visdag), b = s.flat ? 0 : Math.sin((q.lengde + f - K) * A.RAD), t = treff(), dv = mykt0(Math.abs(b), .1); rom = { vis: 'plan', knute: K, baneh: s.flat ? 0 : 28, skygge: s.flat ? 1 : 1 - A.mykt(.2, .42, Math.abs(b)) }; bakke = { dagbue: .35, maane: 1, stor: 1.55, maaneR: t === 'ring' && !s.flat ? .64 : .76, form: { type: 'sol', grader: true, u: f, v: b * 5.2 * dv }, blikk: [az, opp(alt)], maanelapp: 1 }; }
  if (s.helning < 12) bakke.landdag = 118;                                       // uten helning er det samme årstid hele året
  if (skjul.has('kuppel')) rom.skjulKuppel = true; s.rom = rom; s.bakke = bakke;
}
const mykt0 = (v, g) => A.mykt(g * .55, g * 1.5, v);

// ── Tekst ────────────────────────────────────────────────────────────────────
const dl = () => A.daglengde(q.dek, s.br), h12 = () => 90 - Math.abs(s.br - q.dek);
function tekstRom() {
  const alt = A.hoyde(q.sol), L = q.lengde, n = s.sted.id ? s.sted.navn : 'personen', N = stor(n), f = s.visfase, pol = A.halvdag(q.dek, s.br), nord = s.br >= 0;
  if (s.del === 'dognet') {
    if (pol > 179) return `${nord ? 'Nordpolen' : 'Sørpolen'} heller mot sola. ${N === 'Nordpolen' ? 'Den' : N} er i sollyset hele døgnet mens jorda dreier.`; if (pol < 1) return `${nord ? 'Nordpolen' : 'Sørpolen'} heller bort fra sola. ${N === 'Nordpolen' ? 'Den' : N} er i skyggen hele døgnet mens jorda dreier.`;
    if (Math.abs(alt) < 5) return s.tid < 12 ? `Jorda dreier mot øst. Nå dreier ${n} inn i sollyset.` : `Jorda dreier mot øst. Nå dreier ${n} ut av sollyset.`;
    return alt > 0 ? `Jorda dreier mot øst, og ${n} er på siden som vender mot sola.` : `${N} er på nattsiden. Sola lyser på den andre siden av jorda.`;
  }
  if (s.del === 'aret') {
    if (s.helning < 3) return 'Aksen står rett opp. Da har jorda samme stilling mot sola hele året.';
    const naer = (a, b) => Math.abs(mod(L - a + 180, 360) - 180) < b; if (naer(90, 24)) return 'Nordpolen heller mot sola. Det er sommer i nord og vinter i sør.'; if (naer(270, 24)) return 'Nordpolen heller bort fra sola. Det er vinter i nord og sommer i sør.'; if (naer(0, 14) || naer(180, 14)) return 'Aksen heller verken mot eller bort fra sola. Dag og natt er omtrent like lange overalt.';
    return 'Aksen peker samme vei hele året. ' + (L < 90 ? 'Nordpolen vender seg mer og mer mot sola.' : L < 180 ? 'Nordpolen heller mindre og mindre mot sola.' : L < 270 ? 'Nordpolen vender seg mer og mer bort fra sola.' : 'Nordpolen heller mindre og mindre bort fra sola.');
  }
  if (s.del === 'manen') {
    if (s.ekte) return 'Så langt unna er månen: 30 jordkloder på rad.'; const a = Math.abs(mod(f + 180, 360) - 180);
    return a < 12 ? 'Månen er på samme side som sola. Den lyse halvdelen vender bort fra oss.' : a > 168 ? 'Månen er på motsatt side av sola. Hele den lyse halvdelen vender mot oss.' : a < 80 ? 'Sola lyser på halve månen. Vi ser bare en smal kant av den lyse siden.' : a < 101 ? 'Sola lyser på halve månen. Vi ser halvparten av den lyse siden.' : 'Sola lyser på halve månen. Vi ser det meste av den lyse siden.';
  }
  if (s.ekte) return s.del === 'hvorfor' ? s.flat ? 'Riktig avstand, men uten helning. Skyggen ville truffet jorda ved hver nymåne.' : 'Riktig avstand og helning, 5°. Månen er så langt unna at skyggen lett bommer.' : 'Riktig avstand: 30 jordkloder på rad. Skyggen når så vidt fram.';
  if (s.del === 'sol') return Math.abs(s.u) > 2.05 ? 'Månen er nesten midt mellom sola og jorda.' : 'Månen kaster skygge på jorda. Den mørke kjernen treffer bare et lite område.';
  if (s.del === 'maane') { const D = scene?.bakke.dekket || 0; return D <= 0 ? 'Jorda kaster en lang skygge bort fra sola. Månen er like utenfor.' : D < 1 ? `Månen går ${s.u < 0 ? 'inn i' : 'ut av'} skyggen av jorda.` : 'Hele månen er inne i skyggen av jorda.'; }
  if (Math.abs(s.nt - Math.round(s.nt)) > .02) return 'Månen går en runde rundt jorda til neste nymåne.'; if (s.flat) return 'Uten helning går månen midt mellom jorda og sola hver gang. Skyggen treffer alltid.';
  return treff() ? 'Månen er midt mellom jorda og sola. Skyggen treffer jorda.' : `Månebanen heller. Månen går ${Math.sin((q.lengde - knute(s.visdag)) * A.RAD) > 0 ? 'over' : 'under'} linja mellom jorda og sola, og skyggen bommer.`;
}
function tekstBakke() {
  const pol = A.halvdag(q.dek, s.br), sorv = s.br < q.dek - .01, h = h12();
  if (s.del === 'dognet') {
    if (Math.abs(s.br) > 89.5) return q.dek * s.br > 0 ? 'Sola går rundt i samme høyde hele døgnet. Den går aldri ned.' : 'Sola er under horisonten hele døgnet.'; if (pol > 179) return 'Sola går rundt hele himmelen uten å gå ned. Det er midnattssol.'; if (pol < 1) return 'Sola kommer ikke over horisonten. Det er mørketid.';
    if (skjul.has('bue')) return ''; const o = A.retning(A.himmelpunkt(q.dek, -pol, s.br)); return `Sola står opp i ${A.himmelretning(o)}, ${h > 87 ? 'er nesten rett over hodet' : `er høyest i ${sorv ? 'nord' : 'sør'}`} klokka 12 og går ned i ${A.himmelretning(360 - o)}.`;
  }
  if (s.del === 'aret') {
    if (h < 0) return 'Sola er under horisonten hele døgnet.'; if (h < 2.5) return 'Sola er så vidt over horisonten midt på dagen.'; const k = 1 / Math.sin(h * A.RAD); if (skjul.has('tall')) return '';
    return h > 72 ? `Sola ${h > 84 ? 'står nesten rett over hodet' : `når ${fmt(h)}° over horisonten`}. Lyset treffer et lite område og varmer mye.` : `Sola når ${fmt(h)}° over horisonten. Sollyset spres over et ${fmt(k, 1)} ganger så stort område som når sola er rett over hodet.`;
  }
  const mAlt = A.hoyde(q.maane);
  if (s.del === 'manen') {
    const t = A.maanetider(q, s.br), f = A.fasenavn(s.visfase), kl = v => String(Math.round(v) % 24).padStart(2, '0'), naa = mAlt < 0 ? 'Nå er den under horisonten.' : `Nå står den i ${A.himmelretning(A.retning(q.maane))}.`;
    if (f === 'nymåne') return 'Nymånen følger sola over himmelen. Vi ser den ikke.'; if (Math.abs(s.br) > 89) return stor(f) + '.'; return `${stor(f)}. Månen står opp omtrent kl. ${kl(t.opp)} og går ned omtrent kl. ${kl(t.ned)}. ${naa}`;
  }
  const D = scene?.bakke.dekket || 0;
  if (s.del === 'sol') return D <= 0 ? 'Månen er like ved sola på himmelen, men vi ser den ikke. Den mørke siden vender mot oss.' : D > .9995 ? 'Månen dekker hele sola. Det blir mørkt midt på formiddagen, og koronaen, gassen rundt sola, blir synlig.' : D > .9 ? 'Bare en smal kant av sola er igjen. Lyset blir raskt svakere.' : `Månen dekker ${fmt(Math.max(1, D * 100))} % av sola. Uten solbriller for formørkelser er det farlig å se.`;
  if (s.del === 'maane') return D <= 0 ? 'Fullmånen lyser som vanlig.' : D < 1 ? 'Jordskyggen dekker en del av månen. Kanten er rund fordi jorda er rund.' : 'Månen blir rød. Litt rødt lys fra sola bøyes gjennom lufta rundt jorda og treffer månen.';
  if (Math.abs(s.nt - Math.round(s.nt)) > .02) return ''; const t = treff(); return s.flat ? 'Sola ville blitt formørket et sted på jorda hver måned.' : t === 'total' ? 'Total solformørkelse. Månen dekker sola i Sør-Spania og Nord-Afrika.' : t === 'ring' ? 'Ringformet solformørkelse i Chile og Argentina. Månen er litt lenger unna og dekker ikke hele sola.' : 'Nymånen passerer over sola på himmelen. Vi merker ingenting.'.replace('over', Math.sin((q.lengde - knute(s.visdag)) * A.RAD) > 0 ? 'over' : 'under');
}
const norsk = (t) => { const m = Math.round(mod(t, 24) * 60) % 1440; return `${String(Math.floor(m / 60)).padStart(2, '0')}.${String(m % 60).padStart(2, '0')}`; };
function skriv() {
  const d = s.del; sett('rom-t', tekstRom()); sett('bakke-t', tekstBakke());
  sett('naa', skjul.has('tid') ? '' : d === 'dognet' || d === 'aret' ? `${s.stedsnavn} · ${A.dato(s.visdag)} kl. ${A.klokke(s.vistid)}` : d === 'manen' ? `${s.stedsnavn} kl. ${A.klokke(s.vistid)}` : d === 'sol' ? `Cádiz i Spania · 2. august 2027 kl. ${norsk(s.vistid + 2.53)}` : d === 'maane' ? `Oslo · ${s.vistid + .245 >= 24 ? '21' : '20'}. desember 2029 kl. ${norsk(s.vistid + .245)}` : `${Math.abs(s.nt - Math.round(s.nt)) < .02 ? 'Nymåne ' : ''}${A.dato(s.visdag)} 2027`);
  $('tall').hidden = d !== 'aret' || skjul.has('tall'); sett('t-dag', dl() === 24 ? '24 timer' : dl() === 0 ? '0 timer' : A.varighet(dl())); sett('t-hoyde', h12() < 0 ? 'under horisonten' : `${fmt(h12())}°`);
  $('kikkert').hidden = !s.bakke.kikkert; if (s.bakke.kikkert) sett('fasenavn', A.fasenavn(s.visfase));
  for (const [k, v, t] of [['tid', s.tid, A.klokke(s.tid)], ['dag', mod(s.dag, 365.25), A.dato(s.dag)], ['fase', s.fase / 360 * A.MND, `${fmt(s.fase / 360 * A.MND)} døgn etter nymåne`], ['u', s.u, d === 'sol' ? `sola er ${fmt((scene?.bakke.dekket || 0) * 100)} % dekket` : `${fmt((scene?.bakke.dekket || 0) * 100)} % i skygge`], ['nt', s.nt, Math.abs(s.nt - Math.round(s.nt)) < .02 ? A.dato(NY[Math.round(s.nt)][0]) : '']]) {
    const e = $('s-' + k); if (e.closest('.spak').hidden) continue; if (document.activeElement !== e || s.spiller === k || kjede) e.value = v; sett('v-' + k, t); e.setAttribute('aria-valuetext', t);
  }
  spor();
}
// Sporet i glideren viser natt og dag, daglengden gjennom året og hvor mye av månen som er lys
let sporNavn = '';
function spor() {
  const n = [s.del, Math.round(s.visdag / 2), s.br.toFixed(1), s.helning.toFixed(1)].join(); if (n === sporNavn) return; sporNavn = n; const bl = (a, b, t) => `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * t)).join()})`, G = (N, f) => `linear-gradient(90deg,${Array.from({ length: N + 1 }, (_, i) => f(i / N)).join()})`;
  $('s-tid').style.setProperty('--spor', G(48, x => { const a = A.hoyde(A.himmelpunkt(q.dek, (x * 24 - 12) * 15, s.br)); return a > 0 ? bl([240, 150, 80], [128, 190, 232], klem(a / 14, 0, 1)) : bl([240, 150, 80], [28, 44, 84], klem(-a / 9, 0, 1)); }));
  $('s-dag').style.setProperty('--spor', G(36, x => { const d = A.daglengde(A.deklinasjon(A.sollengde(x * 365), s.helning), s.br) / 24; return d < .5 ? bl([44, 70, 128], [122, 178, 190], d * 2) : bl([122, 178, 190], [250, 196, 74], d * 2 - 1); }));
  if (s.del === 'sol' || s.del === 'maane') $('s-u').style.setProperty('--spor', G(40, x => { const u = Math.abs(x * 2 - 1) * umaks(); return s.del === 'sol' ? bl([22, 30, 54], [135, 192, 232], klem(u / 1.9, 0, 1)) : bl([176, 62, 30], [226, 222, 204], klem((Math.hypot(u, 1.03) - 1.31) / 2, 0, 1)); }));
  $('s-fase').style.setProperty('--spor', G(24, x => bl([44, 54, 76], [240, 238, 220], (1 - Math.cos(x * 2 * Math.PI)) / 2)));
}

// ── Styring ──────────────────────────────────────────────────────────────────
function spill(k) { s.spiller = k; s.vent = 0; alle('[data-spill]').forEach(b => { const p = b.dataset.spill === k; b.setAttribute('aria-pressed', String(p)); b.setAttribute('aria-label', p ? 'Pause' : 'Spill av'); }); }
alle('[data-spill]').forEach(b => b.addEventListener('click', () => { const k = b.dataset.spill; if (s.spiller === k) return spill(null); kjede = null; if (k === 'u' && s.u >= umaks() - .01) s.u = -umaks(); if (k === 'nt') s.nt = s.nt >= 11.99 ? 0 : Math.round(s.nt); spill(k); }));
const umaks = () => s.del === 'sol' ? 2.4 : 4.6;
for (const k of ['tid', 'dag', 'fase', 'u', 'nt']) $('s-' + k).addEventListener('input', e => { const v = +e.target.value; spill(null); kjede = null; if (k === 'nt') kjede = lag([{ hopp: v }, .7]); else s[k] = k === 'fase' ? v / A.MND * 360 : v; });
function velgSted(id) { const p = hent(id); s.sted = p; s.br = p.br; s.stedsnavn = p.navn; merkSted(); }
function merkSted() { alle('[data-sted]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.sted === s.sted.id))); }
function bredde(br) {
  if (s.modus === 'formorkelser' || s.modus === 'oppdrag') return; const p = STEDER.find(x => Math.abs(x.br - br) < 1.6); if (p) return velgSted(p.id);
  s.br = br; s.sted = { id: '', navn: '', br, lo: s.sted.lo, land: landVed(br) }; s.stedsnavn = `${fmt(Math.abs(br))}° ${br < 0 ? 'sør' : 'nord'}`; merkSted();
}
alle('[data-sted]').forEach(b => b.addEventListener('click', () => { velgSted(b.dataset.sted); if (scene) scene.bakke.blikk.fritt = false; }));
const trykk = (sel, v) => alle(sel).forEach(b => b.setAttribute('aria-pressed', String(Object.values(b.dataset)[0] === String(v))));
function akse(v) { trykk('[data-akse]', v); kjede = lag([{ helning: +v }, 1.2]); }
alle('[data-akse]').forEach(b => b.addEventListener('click', () => akse(b.dataset.akse)));
alle('[data-oye]').forEach(b => b.addEventListener('click', () => oye(b.dataset.oye === '1'))); function oye(v) { s.oye = v; trykk('[data-oye]', v ? 1 : 0); if (scene) { scene.bakke.blikk.fritt = false; } }
const bryter = (id, k) => $(id).addEventListener('click', () => { s[k] = !s[k]; $(id).setAttribute('aria-pressed', String(s[k])); }); bryter('ekte', 'ekte'); bryter('flat', 'flat');

const DELER = { dognet: { spaker: ['tid', 'dag'] }, aret: { spaker: ['dag', 'tid'] }, manen: { spaker: ['fase', 'tid'] }, sol: { spaker: ['u'] }, maane: { spaker: ['u'] }, hvorfor: { spaker: ['nt'] } };
function visDel(d) {
  s.del = d; kjede = null; spill(null); s.ekte = s.flat = false; $('ekte').setAttribute('aria-pressed', 'false'); $('flat').setAttribute('aria-pressed', 'false'); s.helning = A.HELNING; trykk('[data-akse]', A.HELNING); s.straale = true;
  const form = ['sol', 'maane', 'hvorfor'].includes(d); alle('.spak').forEach(e => { const i = DELER[d].spaker.indexOf(e.dataset.spak); e.hidden = i < 0; e.style.order = i; e.classList.toggle('stor', i === 0); }); $('spaker').dataset.antall = DELER[d].spaker.length;
  $('steder').hidden = form; $('steg').hidden = !form; $('akse').hidden = d !== 'aret'; $('ekte').hidden = !(d === 'manen' || form); $('flat').hidden = d !== 'hvorfor'; trykk('[data-steg]', d);
  if (form) { s.sted = d === 'maane' ? hent('oslo') : CADIZ; s.br = s.sted.br; s.stedsnavn = s.sted.navn; const m = umaks(); $('s-u').min = -m; $('s-u').max = m; s.u = -m; s.nt = 0; $('u-navn').textContent = d === 'sol' ? 'Månen forbi sola' : 'Gjennom skyggen'; }
  else if (s.sted.id === 'cadiz' || !s.sted) velgSted('oslo'); if (d === 'aret') { const v = Math.sin(A.sollengde(s.dag) * A.RAD); s.malt = [v, v]; } sporNavn = ''; scene?.nullstill();
}
function velgModus(m) {
  s.modus = m; document.querySelector('main').dataset.modus = m; alle('.modus button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.modus === m))); skjul = new Set(); const opp = m === 'oppdrag'; $('oppdrag').hidden = !opp; $('styring').hidden = $('tekst').hidden = opp; oye(false);
  if (opp) return visOppdrag(oppgave); if (m === 'dognet') { s.dag = 171.5; s.tid = 2; } if (m === 'aret') { s.dag = 354.5; s.tid = 12; } if (m === 'manen') { s.fase = 45; s.tid = 18; } visDel(m === 'formorkelser' ? 'sol' : m); if (!['formorkelser'].includes(m) && !s.sted.id) velgSted('oslo'); merkSted();
  if (!rolig.matches) spill(DELER[s.del].spaker[0]);
}
alle('.modus button').forEach(b => b.addEventListener('click', () => { velgModus(b.dataset.modus); history.replaceState(null, '', '#' + b.dataset.modus); }));
alle('[data-steg]').forEach(b => b.addEventListener('click', () => { visDel(b.dataset.steg); if (!rolig.matches) spill(DELER[s.del].spaker[0]); }));

// En kjede av overganger: [mål, sekunder, mål, sekunder …]
const lag = l => { const k = []; for (let i = 0; i < l.length; i += 2) k.push({ til: l[i], varer: l[i + 1], u: 0 }); return k; };
function kjoer(dt) {
  const k = kjede?.[0]; if (!k) return; if (!k.fra) { const t = k.til; if (t.del) { visDel(t.del); kjede = [k, ...restkjede]; if (t.del === 'sol') s.u = t.u; } if ('oye' in t) oye(t.oye); if ('hopp' in t) { k.til = { nt: t.hopp }; k.hopp = [s.visdag, NY[t.hopp][0]]; } k.fra = {}; for (const n in k.til) if (typeof k.til[n] === 'number') k.fra[n] = s[n]; }
  k.u = Math.min(1, k.u + (rolig.matches ? 1 : dt / k.varer)); const f = k.u * k.u * (3 - 2 * k.u); if (k.hopp) { if (k.u >= 1) s.nt = k.til.nt; } else for (const n in k.fra) s[n] = k.fra[n] + (k.til[n] - k.fra[n]) * f;
  if (k.u >= 1) { kjede.shift(); restkjede = kjede.slice(1); if (!kjede.length) { kjede = null; s.dag = mod(s.dag, 365.25); s.tid = mod(s.tid, 24.0001); s.fase = mod(s.fase, 360.0001); } }
}
let restkjede = [];
const FART = { tid: 1.5, dag: 15, fase: 14 };
function gaa(dt) {
  const k = s.spiller; if (!k) return; if (s.vent > 0) { s.vent -= dt; return; }
  if (k === 'tid') { s.tid += dt * FART.tid; if (s.tid >= 24) { s.tid -= 24; if (s.modus === 'dognet') s.dag = mod(s.dag, 365.25); } }
  else if (k === 'dag') { s.dag += dt * FART.dag; if (s.dag >= 365.25) s.dag -= 365.25; } else if (k === 'fase') { s.fase += dt * FART.fase; if (s.fase >= 360) s.fase -= 360; }
  else if (k === 'u') { const m = umaks(), naer = s.del === 'sol' ? .16 + Math.min(1, Math.abs(s.u) / .5) * .84 : .45 + Math.min(1, Math.max(0, Math.abs(s.u) - 1) / 1.5) * .55; s.u += dt * (s.del === 'sol' ? .42 : .8) * naer; if (s.u >= m) { s.u = m; spill(null); } }
  else if (k === 'nt') { const i = Math.floor(s.nt + 1e-6); s.nt += dt / 2.6; if (Math.floor(s.nt + 1e-6) > i) { s.nt = i + 1; s.vent = NY[i + 1][1] ? 2.6 : 1.1; if (s.nt >= 12) spill(null); } }
}

// ── Oppdrag ──────────────────────────────────────────────────────────────────
function visOppdrag(n) {
  oppgave = n; svart = false; const o = OPPDRAG[n]; visDel(o.del); skjul = new Set([...(o.skjul || []), 'svar']); s.straale = !!o.straale; for (const k in o.start) if (k === 'sted') velgSted(o.start.sted); else if (k === 'oye') oye(true); else s[k] = o.start[k]; if (!o.start.oye) oye(false); if (o.del === 'aret') { const v = Math.sin(A.sollengde(s.dag) * A.RAD); s.malt = [v, v]; }
  sett('spm', o.spm); sett('svar', ''); $('svar').className = 'svar'; $('hint').hidden = false; $('igjen').hidden = true; $('neste').hidden = !loest.has(n); $('neste').textContent = n === OPPDRAG.length - 1 ? 'Til første' : 'Neste';
  $('prikker').innerHTML = OPPDRAG.map((_, i) => `<i class="${loest.has(i) ? 'gjort ' : ''}${i === n ? 'naa' : ''}"></i>`).join(''); $('prikker').setAttribute('aria-label', `Oppdrag ${n + 1} av ${OPPDRAG.length}`); const rekke = o.svar.map((t, i) => [o.fast ? i : Math.random(), i, t]).sort((x, y) => x[0] - y[0]); $('valg').innerHTML = rekke.map(([, i, t]) => `<button type="button" data-i="${i}">${t}</button>`).join('');
}
function visSvar() { const o = OPPDRAG[oppgave]; skjul = new Set(); if (o.start.sted) velgSted(o.start.sted); if (s.del !== o.del) visDel(o.del); for (const k in o.start) if (!['sted', 'oye'].includes(k)) s[k] = o.start[k]; s.straale = o.del === 'aret'; if (o.del === 'aret') { const v = Math.sin(A.sollengde(s.dag) * A.RAD); s.malt = [v, v]; s.helning = A.HELNING; } kjede = lag(o.vis); restkjede = kjede.slice(1); }
$('valg').addEventListener('click', e => {
  const b = e.target.closest('button'), o = OPPDRAG[oppgave]; if (!b || svart) return; if (+b.dataset.i !== o.rett) { b.classList.add('feil'); b.disabled = true; return sett('svar', o.hint); }
  svart = true; loest.add(oppgave); b.classList.add('rett'); alle('#valg button').forEach(x => { x.disabled = true; }); sett('svar', o.fasit); $('svar').className = 'svar rett'; $('hint').hidden = true; $('neste').hidden = $('igjen').hidden = false; $('prikker').children[oppgave].classList.add('gjort'); visSvar();
});
$('hint').addEventListener('click', () => sett('svar', OPPDRAG[oppgave].hint)); $('igjen').addEventListener('click', visSvar);
$('neste').addEventListener('click', () => { if (oppgave === OPPDRAG.length - 1) loest.clear(); visOppdrag((oppgave + 1) % OPPDRAG.length); });

// ── Klokka ───────────────────────────────────────────────────────────────────
let treg = 0, ant = 0, tekstTid = -1e3;
function steg(naa) {
  requestAnimationFrame(steg); if (document.hidden || !sceneEl.clientWidth) { sist = naa; return; } const dt = klem((naa - sist) / 1000, 0, .06); sist = naa; bilde(dt, naa);
  if (scene?.klar && dt > 0) { treg += dt; if (++ant === 45) { const snitt = treg / ant; if (snitt > .034 && scene.tetthet > 1) { scene.tetthet = Math.max(1, scene.tetthet - .5); scene.maal(); } treg = ant = 0; } }
}
function bilde(dt, naa = performance.now()) { kjoer(dt); gaa(dt); q = stilling(); bilder(); scene?.tegn(dt, { ...s, dag: s.visdag, tid: s.vistid, fase: s.visfase }, q); if (naa - tekstTid > 90) { tekstTid = naa; skriv(); } }

$('kilder').addEventListener('click', () => $('om').showModal()); $('om').addEventListener('click', e => { if (e.target === $('om')) $('om').close(); });
$('tema').addEventListener('click', () => { const m = document.documentElement.dataset.theme !== 'dark'; document.documentElement.dataset.theme = m ? 'dark' : 'light'; try { localStorage.setItem('geoDarkMode', m ? '1' : '0'); } catch {} });
if (!document.documentElement.requestFullscreen) $('full').hidden = true; $('full').addEventListener('click', () => document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen());
rolig.addEventListener('change', () => { if (rolig.matches) spill(null); });
alle('[data-mfase]').forEach(e => { const f = +e.dataset.mfase; e.insertAdjacentHTML('afterbegin', `<svg viewBox="-10 -10 20 20" aria-hidden="true"><circle r="8.5"/>${f % 360 ? `<path d="${f === 180 ? 'M-8.5 0a8.5 8.5 0 1 0 17 0a8.5 8.5 0 1 0-17 0' : fasebane(f, 8.5)}"/>` : ''}</svg>`); });

const fraLenke = () => { const m = location.hash.slice(1); return alle('.modus button').some(b => b.dataset.modus === m) && m; }; velgModus(fraLenke() || 'dognet'); addEventListener('hashchange', () => { const m = fraLenke(); if (m && m !== s.modus) velgModus(m); }); q = stilling(); bilder(); skriv();
try { scene = new Scene(sceneEl, rolig.matches); scene.vedBredde = bredde; await scene.last(); sett('melding', ''); } catch (e) { console.error(e); sett('melding', 'Nettleseren klarer ikke å vise 3D-figuren.'); }
requestAnimationFrame(t => { sist = t; steg(t); });
window.himmelen = { s, A, NY, OPPDRAG, get scene() { return scene; }, get q() { return q; }, get kjede() { return kjede; }, velgModus, visDel, visOppdrag, velgSted, bredde, spill, oye, bilde, skriv };
