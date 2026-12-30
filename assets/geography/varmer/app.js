import { Graf, tall } from './graf.js?v=2';
import { Kart, fargestripe } from './kart.js?v=2';
import { faktorer, steg, svar } from './steg.js?v=2';
const $ = s => document.querySelector(s), rolig = matchMedia('(prefers-reduced-motion: reduce)');
const BYGG = ['sol', 'vulkan', 'ozon', 'areal', 'partikler', 'drivhus'], NULL = Array(141).fill(0);
const snitt = (s, a, b) => s.slice(a - 1880, b - 1879).reduce((x, y) => x + y, 0) / (b - a + 1);
let D, graf, kart, nr = 0, modus = 'ett', aar = 2020, spiller = 0, vist = NULL, tween = 0;
const gjett = {}, sett = new Set(['malt']), paa = new Set();

function visAar(a) { aar = a; graf.settAar(a); kart.settAar(Math.min(a, modus === 'ett' && steg[nr].id === 'malt' ? 2025 : 2020)); $('#aar').value = Math.round(a); $('#aar').setAttribute('aria-valuetext', String(Math.round(a))); $('#kartaar').textContent = Math.min(Math.round(a), modus === 'ett' && steg[nr].id === 'malt' ? 2025 : 2020); }
function stopp() { cancelAnimationFrame(spiller); spiller = 0; $('#spill').setAttribute('aria-pressed', 'false'); $('#spill').setAttribute('aria-label', 'Spill av'); }
// Tegner linjene fram gjennom årene mens kartet følger med.
function spill() {
  stopp(); const til = modus === 'ett' && steg[nr].id === 'malt' ? 2025 : 2020, hvil = modus === 'ett' && steg[nr].aar || 2020, varighet = 5600;
  if (rolig.matches) { graf.ferdig = true; visAar(hvil); return; }
  graf.ferdig = false; $('#spill').setAttribute('aria-pressed', 'true'); $('#spill').setAttribute('aria-label', 'Pause'); let start = null;
  const g = t => { start ??= t; const p = Math.min(1, (t - start) / varighet); if (p === 1) graf.ferdig = true; visAar(1880 + p * (til - 1880)); if (p < 1) spiller = requestAnimationFrame(g); else { stopp(); visAar(hvil); } };
  spiller = requestAnimationFrame(g);
}
const fyll = t => t.replace(/\{tall:(\w+)\}/g, (_, k) => tall(D.tall[k]).replace('+', ''));

function visSteg(n, { kjor = false } = {}) {
  stopp(); nr = n; const s = steg[n], id = s.id, kjent = id === 'malt' || sett.has(id), gjetter = !kjent && s.for && id !== 'alt';
  document.querySelectorAll('#steg button').forEach((b, i) => { b.setAttribute('aria-pressed', i === n); b.classList.toggle('sett', sett.has(steg[i].id)); });
  $('#tittel').textContent = s.tittel; $('#tekst').innerHTML = (kjent ? s.tekst : [s.for]).map(t => `<p>${fyll(t)}</p>`).join('');
  $('#hjelp').hidden = !gjetter; $('#kjor').hidden = kjent; const neste = $('#neste'); neste.hidden = !kjent; neste.textContent = n < steg.length - 1 ? 'Neste: ' + steg[n + 1].navn : 'Sett sammen selv';
  const lag = !kjent || id === 'malt' ? [] : (id === 'alt' ? ['natur', 'alt'] : [id]).map(k => ({ id: k, ...D.serier[k] }));
  graf.sett({ lag, malefram: id === 'malt', gjett: id in gjett ? gjett[id] : gjetter ? 0 : null, laast: kjent, utbrudd: id === 'vulkan' && kjent, ferdig: true });
  const laster = kart.sett(!kjent ? [] : [id]); $('#styring').inert = !kjent; $('#styring').classList.toggle('av', !kjent); visAar(s.aar ?? 2020);
  if (kjor) laster.then(() => { if (steg[nr].id === id) spill(); }).catch(feil); else laster.catch(feil);
  history.replaceState(null, '', '#' + id);
}
function byggRader() {
  const mm = $('#rader'), S = v => (v + .8) / 2.5 * 100;
  mm.innerHTML = BYGG.map(id => `<button type="button" data-f="${id}" aria-pressed="false" style="--f:var(${faktorer[id].farge})"><i class="bryter"></i><span>${faktorer[id].navn}</span><span class="stolpe"><i style="left:${Math.min(S(0), S(D.serier[id].siste))}%;width:${Math.max(.8, Math.abs(S(D.serier[id].siste) - S(0)))}%"></i></span><b>${tall(D.serier[id].siste)}</b></button>`).join('')
    + `<div class="sum" style="--f:var(--alt)"><span>Modellene</span><span class="stolpe"><i id="sumstolpe"></i></span><b id="sumtall"></b></div><div class="sum" style="--f:var(--ink)"><span>Målt</span><span class="stolpe"><i style="left:${S(0)}%;width:${S(D.tall.malt) - S(0)}%"></i></span><b>${tall(D.tall.malt)}</b></div>`;
  mm.addEventListener('click', e => { const b = e.target.closest('[data-f]'); if (!b) return; paa.has(b.dataset.f) ? paa.delete(b.dataset.f) : paa.add(b.dataset.f); visSum(true); });
  byggRader.S = S;
}
function visSum(myk) {
  stopp(); cancelAnimationFrame(tween); const mal = NULL.map((_, i) => [...paa].reduce((a, k) => a + D.serier[k].snitt[i], 0)), fra = vist, v = snitt(mal, 2011, 2020), S = byggRader.S;
  document.querySelectorAll('#rader [data-f]').forEach(b => b.setAttribute('aria-pressed', paa.has(b.dataset.f)));
  $('#sumtall').textContent = tall(v); Object.assign($('#sumstolpe').style, { left: Math.min(S(0), S(v)) + '%', width: Math.max(paa.size ? .8 : 0, Math.abs(S(v) - S(0))) + '%' }); $('#dom').textContent = svar(paa);
  const tegn = p => { vist = mal.map((m, i) => fra[i] + (m - fra[i]) * p); graf.sett({ lag: [{ id: 'sum', snitt: vist }], malefram: false, gjett: null, utbrudd: false, ferdig: true }); };
  kart.sett([...paa]).catch(feil);
  if (!myk || rolig.matches) return tegn(1);
  let start = null; const g = t => { start ??= t; const p = Math.min(1, (t - start) / 600); tegn(1 - (1 - p) ** 3); if (p < 1) tween = requestAnimationFrame(g); }; tween = requestAnimationFrame(g);
}
function settModus(m) {
  modus = m; cancelAnimationFrame(tween); document.querySelector('main').dataset.modus = m; document.querySelectorAll('.modus button').forEach(b => b.setAttribute('aria-pressed', b.dataset.modus === m));
  if (m === 'ett') return visSteg(nr);
  $('#styring').inert = false; $('#styring').classList.remove('av'); visSum(false); visAar(2020); history.replaceState(null, '', '#sett-sammen');
}
function feil() { $('#melding').textContent = 'Dataene kunne ikke lastes. Last siden på nytt.'; }

async function start() {
  const hent = n => fetch(new URL(`./data/${n}.json?v=1`, import.meta.url)).then(s => { if (!s.ok) throw new Error(n); return s.json(); });
  const [M, O] = await Promise.all([hent('modeller'), hent('malt')]); D = M;
  D.tall = { malt: snitt(O.verdier, 2011, 2020), malt10: snitt(O.verdier, 2016, 2025) }; for (const [k, s] of Object.entries(D.serier)) D.tall[k] = s.siste;
  $('#skala').style.background = fargestripe;
  graf = new Graf($('#graf'), { paaAar: a => { if (spiller) stopp(); graf.ferdig = true; visAar(a); }, paaGjett: v => { gjett[steg[nr].id] = v; }, paaMaal: (v, h) => { const s = $('#styring').style; s.setProperty('--fra', v - 11 + 'px'); s.setProperty('--til', h - 11 + 'px'); } }); graf.malt = O.verdier; kart = new Kart($('#kart'));
  $('#steg').innerHTML = steg.map(s => `<button type="button" aria-pressed="false"${faktorer[s.id] ? ` style="--f:var(${faktorer[s.id].farge})"` : ' style="--f:var(--ink)"'}><i></i>${s.navn}</button>`).join('');
  $('#steg').addEventListener('click', e => { const b = e.target.closest('button'); if (b) visSteg([...$('#steg').children].indexOf(b)); });
  $('#kjor').addEventListener('click', () => { sett.add(steg[nr].id); visSteg(nr, { kjor: true }); $('#spill').focus({ preventScroll: true }); });
  $('#neste').addEventListener('click', () => { if (nr === steg.length - 1) settModus('sammen'); else visSteg(nr + 1); });
  document.querySelector('.modus').addEventListener('click', e => { const b = e.target.closest('button'); if (b) settModus(b.dataset.modus); });
  $('#spill').addEventListener('click', () => { if (spiller) { stopp(); graf.ferdig = true; visAar(aar); } else spill(); });
  $('#aar').addEventListener('input', e => { stopp(); graf.ferdig = true; visAar(+e.target.value); });
  byggRader(); $('#melding').textContent = '';
  const h = location.hash.slice(1), i = steg.findIndex(s => s.id === h);
  if (h === 'sett-sammen') settModus('sammen'); else visSteg(Math.max(0, i), { kjor: i < 1 });
}
$('#kilder').addEventListener('click', () => $('#om').showModal());
$('#om').addEventListener('click', e => { if (e.target === $('#om')) $('#om').close(); });
$('#full').addEventListener('click', () => { document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen?.(); });
$('#tema').addEventListener('click', () => { const r = document.documentElement, m = r.dataset.theme !== 'dark'; r.dataset.theme = m ? 'dark' : 'light'; try { localStorage.setItem('geoDarkMode', m ? '1' : '0'); } catch {} });
start().catch(e => { console.error(e); feil(); });
