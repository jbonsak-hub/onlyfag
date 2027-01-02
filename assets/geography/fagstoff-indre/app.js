/* Fagstoff for indre krefter. Ett stort bilde er innholdsfortegnelsen. Velger man et tema, krymper bildet til et lite «her er du» over teksten.
   Alle temaer har samme form: tekst til venstre, én figur til høyre. Tekstene står i temaer.js, figurene i figurer.js og lenkene i lenker.js. */
import { TEMAER, ORD, TYPER } from './temaer.js?v=3';
import { B, DELER, LYS } from './snitt.js?v=3';
import { FIGUR, fakta, TEGN } from './figurer.js?v=3';
import { LENKER, FORENKLET, USIKKERT, KILDER } from './lenker.js?v=3';
const $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)], app = $('#app'), rot = document.documentElement, rolig = matchMedia('(prefers-reduced-motion: reduce)'), smal = matchMedia('(max-width: 940px)');
const IKON = { lys: '<path d="M20 14.5A8.5 8.5 0 0 1 9.500 4 8.500 8.500 0 1 0 20 14.500z"/>', lukk: '<path d="m6 6 12 12m0-12L6 18"/>', videre: '<path d="M5 12h14M13 6l6 6-6 6"/>', tilbake: '<path d="M19 12H5M11 6l-6 6 6 6"/>', ut: '<path d="M8 16 18 6M9 6h9v9"/>', fil: '<path d="M12 4v11M7 10.500l5 5 5-5M5 20h14"/>', lenke: '<path d="M10 14a4.500 4.500 0 0 0 6.400 0l3-3A4.500 4.500 0 0 0 13 4.600l-1 1M14 10a4.500 4.500 0 0 0-6.400 0l-3 3A4.500 4.500 0 0 0 11 19.400l1-1"/>' };
const ikon = n => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${IKON[n]}</svg>`, trygg = s => s.replace(/&/g, '&amp;');
/** Holder tall og enhet samlet, og gjør [[nøkkel|ord]] til et ord man kan trykke på. */
const sats = s => s.replace(/\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/g, (_, k, t) => `<button type="button" class="ord" data-ord="${k}" aria-expanded="false">${t || k}</button>`).replace(/(\d)–(?=\d)/g, '$1\u2060–\u2060').replace(/(\d) (?=(?:meter|kilometer|km|km\/t|cm|mm|år|mill\.|milliarder|millioner|prosent|000)(?![a-zæøå]))/g, '$1\u00a0').replace(/(\d) (?=\d{3}(?!\d))/g, '$1\u00a0');

// ---- rammen ----
const VERKTOY = [['lenke', 'lenker', 'Lenker og filer'], ['i', 'om', 'Kilder og forenklinger']], knapp = (tekst, k) => VERKTOY.map(([i, d, n]) => `<button type="button" class="${k}${i === 'i' ? ' kilder' : ''}" data-apne="${d}" ${tekst ? '' : `aria-label="${n}" title="${n}"`}>${i === 'i' ? '<em aria-hidden="true">i</em>' : ikon(i)}${tekst ? i === 'i' ? 'Kilder' : n : ''}</button>`), lysknapp = (tekst, k) => `<button type="button" class="${k} lys" ${tekst ? '' : 'aria-label="Mørk modus" title="Mørk modus"'}>${ikon('lys')}${tekst ? 'Mørk modus' : ''}</button>`;
$('.seg').innerHTML = `<a href="#oversikt">Oversikt</a>` + TEMAER.map(t => `<a href="#${t.id}">${t.fane}</a>`).join('');
$('.verktoy').innerHTML = [knapp(0, 'rund')[0], lysknapp(0, 'rund'), knapp(0, 'rund')[1]].join('');
const bunn = () => `<div class="bunn">${knapp(1, 'pille').join('')}${lysknapp(1, 'pille')}</div>`;
$('.snitt').innerHTML = `<div class="bilde"><img src="${new URL('bilder/snitt.webp?v=2', import.meta.url)}" alt="Snitt gjennom jordskorpa fra en vulkanøy i havet, over en midthavsrygg, en dyphavsgrop, vulkaner, en fjellkjede og en riftdal, til en fjord i Norge" width="${B[0]}" height="${B[1]}"><i class="natt"></i><svg class="morke" viewBox="0 0 ${B.join(' ')}" aria-hidden="true"><defs><filter id="uskarp" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="22"/></filter><mask id="lysmaske"><rect width="${B[0]}" height="${B[1]}" fill="#fff"/><g filter="url(#uskarp)"></g></mask></defs><rect width="${B[0]}" height="${B[1]}" fill="#04101b" opacity=".62" mask="url(#lysmaske)"/></svg><svg class="streker" viewBox="0 0 ${B.join(' ')}" aria-hidden="true">${DELER.filter(d => d[4]).map(d => `<path class="under" d="M${d[2]} ${d[3]}L${d[4]} ${d[5]}"/><path d="M${d[2]} ${d[3]}L${d[4]} ${d[5]}"/><path class="under prikk" d="M${d[4]} ${d[5]}h0"/><path class="prikk" d="M${d[4]} ${d[5]}h0"/>`).join('')}</svg><div class="navn">${DELER.map(([n, a, x, y]) => `<a href="#${a}" style="left:${x / B[0] * 100}%;top:${y / B[1] * 100}%">${n}</a>`).join('')}</div></div>`;
$('.oversikt').innerHTML = `<div class="intro"><h2 tabindex="-1">Jordas plater i ett bilde</h2><p>Jordas overflate er delt i plater som flytter seg noen centimeter i året. Der de møtes, går fra hverandre eller glir forbi hverandre, får vi fjellkjeder, vulkaner og jordskjelv.</p></div><ul class="innhold">${TEMAER.map(t => `<li><a href="#${t.id}"><b>${t.t}</b><span>${t.kort || t.sider[0].kort}</span>${ikon('videre')}</a></li>`).join('')}</ul>${bunn()}`;

// ---- temaene ----
const felt = $('.temaer'), laget = {}; let naa = {};
const lenke = l => `<a class="videre" href="${trygg(l.href)}" ${l.ut ? 'target="_blank" rel="noopener"' : 'target="_top"'}>${l.t}${ikon(l.ut ? 'ut' : 'videre')}</a>`;
function lag(t) {
  const e = document.createElement('section'), faner = t.sider && !t.rute; e.className = `tema ${t.id}${t.rute ? ' rute' : ''}`; e.setAttribute('aria-labelledby', 'h-' + t.id);
  e.innerHTML = `<div class="tekstfelt"><a class="plass" href="#oversikt" aria-label="Til oversikten" title="Til oversikten"></a><h2 id="h-${t.id}" tabindex="-1"></h2>${faner ? `<nav class="valg" aria-label="${t.t}">${t.sider.map(s => `<a href="#${t.id}-${s.id}">${s.fane}</a>`).join('')}</nav>` : ''}<div class="innmat" aria-live="off"></div></div><figure class="fig"></figure>${bunn()}`;
  felt.append(e); const fig = FIGUR[t.id]($('.fig', e), e, sats) || {}; return { e, t, fig };
}
/** Fyller tekstfeltet for temaet t, eventuelt for siden s av det. */
function fyll({ e, t }, s) {
  const d = s || t, kort = t.rute && s;
  $('h2', e).innerHTML = kort ? s.t : t.t;
  $('.innmat', e).innerHTML = `${kort ? `<p class="type ${s.type}"><button type="button" class="ord" data-ord="${{ kol: 'kollisjonssone', spr: 'spredningssone', gli: 'glidegrense', hot: 'hotspot' }[s.type]}" aria-expanded="false">${TYPER[s.type]}</button></p>` : d.kort ? `<p class="kort">${d.kort}</p>` : ''}${t.id === 'grenser' && !s ? TEGN : ''}${d.p?.length ? `<div class="tekst">${d.p.map(p => `<p>${sats(p)}</p>`).join('')}</div>` : ''}${kort ? `<dl class="sammen"><div><dt>Landform</dt><dd>${s.form}</dd></div><div><dt>Eksempel</dt><dd>${s.sted}</dd></div></dl>${fakta(s, 1)}` : ''}<div class="lenker">${kort ? `<a class="tilbake" href="#${t.id}">${ikon('tilbake')}Alle sju</a>` : ''}${lenke(d.lenke || t.lenke)}</div>`;
  for (const a of $$('.valg a', e)) a.hash === `#${t.id}-${s?.id}` ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current');
}
function vis(adresse, fokus) {
  const i = adresse.indexOf('-'), id = i < 0 ? adresse : adresse.slice(0, i), t = TEMAER.find(v => v.id === id), s = t?.sider?.find(v => v.id === adresse.slice(i + 1)) || (t?.rute ? null : t?.sider?.[0]), ny = t ? id : 'oversikt', bytte = ny !== naa.id, forrige = naa; lukkOrd();
  if (bytte) laget[forrige.id]?.fig.stopp?.(); naa = { id: ny, side: s?.id }; app.classList.toggle('tema-paa', !!t); app.dataset.tema = naa.id;
  if (bytte && parent !== window) parent.postMessage({ type: 'trinn-del', del: naa.id }, location.origin);
  for (const a of $('.seg').children) { const p = a.hash === '#' + naa.id; p ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'); if (p && bytte) $('.seg').scrollTo({ left: a.offsetLeft - ($('.seg').clientWidth - a.offsetWidth) / 2, behavior: rolig.matches || !forrige.id ? 'auto' : 'smooth' }); }
  $('.snitt').inert = $('.oversikt').inert = !!t; felt.inert = !t; document.title = (t ? (t.rute && s ? s.t : t.t) + ' | ' : '') + 'Fagstoff: indre krefter | OnlyFag';
  if (t) {
    const L = laget[id] ??= lag(t); for (const [k, v] of Object.entries(laget)) v.e.hidden = k !== id; fyll(L, s); L.fig.side?.(s?.id, bytte); if (bytte) L.fig.start?.();
    $('#lysmaske g').innerHTML = (LYS[`${id}-${s?.id}`] || LYS[id]).map(e => `<ellipse cx="${e[0]}" cy="${e[1]}" rx="${e[2]}" ry="${e[3]}"/>`).join('');
    if (fokus && (bytte || t.rute)) { $('h2', L.e).focus({ preventScroll: true }); }
  }
  lokator(); if (smal.matches && (bytte || t?.rute)) scrollTo(0, 0);
  if (fokus && bytte && !t && !document.activeElement?.closest('.topp')) $('.intro h2').focus({ preventScroll: true });
}
/** Regner ut hvor det store bildet skal ligge når det krymper til plassen over teksten. */
function lokator() {
  const p = naa.id && laget[naa.id] && $('.plass', laget[naa.id].e), b = app.clientWidth, h = app.clientHeight; if (!p || smal.matches || !p.offsetWidth) return;
  const a = app.getBoundingClientRect(), r = p.getBoundingClientRect(), s = r.width / b, bw = Math.max(b, h * B[0] / B[1]), e = bw / B[0], topp = parseFloat(getComputedStyle($('.bilde')).top) || 0, fra = topp + 540 * e - r.height / s / 2, til = fra + r.height / s;      // midten av stripa ligger i y = 540, like under havflaten
  for (const [k, v] of [['--ls', s], ['--lx', r.left - a.left + 'px'], ['--ly', r.top - a.top - fra * s + 'px'], ['--lt', fra + 'px'], ['--lb', h - til + 'px'], ['--lr', 9 / s + 'px']]) app.style.setProperty(k, v);
}
addEventListener('hashchange', () => vis(location.hash.slice(1), true)); new ResizeObserver(() => { app.classList.add('uten'); lokator(); lukkOrd(); requestAnimationFrame(() => app.classList.remove('uten')); }).observe(app);

// ---- ord med forklaring. Boksen legger seg ved siden av teksten, aldri oppå det man leser. ----
let ordet = null; const boks = document.createElement('div'); boks.id = 'forklaring'; boks.setAttribute('role', 'status'); boks.hidden = true; app.append(boks);
function visOrd(b) {
  lukkOrd(); ordet = b; const [n, d] = ORD[b.dataset.ord]; boks.innerHTML = `<button type="button" class="lukk" aria-label="Lukk forklaringen">${ikon('lukk')}</button><b>${n}</b><p>${d}</p>`; boks.hidden = false; boks.className = ''; boks.removeAttribute('style'); b.setAttribute('aria-expanded', 'true');
  if (smal.matches) { const r = b.getBoundingClientRect(), t = boks.getBoundingClientRect().top; if (r.bottom > t - 14) scrollBy({ top: r.bottom - t + 40, behavior: rolig.matches ? 'auto' : 'smooth' }); return; }
  const a = app.getBoundingClientRect(), r = b.getBoundingClientRect(), w = boks.offsetWidth, h = boks.offsetHeight, kl = (v, lo, hi) => Math.max(lo, Math.min(hi, v)), midt = r.left - a.left + r.width / 2, y0 = r.top - a.top, kol = b.closest('.tekstfelt'), li = b.closest('.tidslinje li'), over = (li ? $('.tid', li).getBoundingClientRect().top - a.top : y0) - h - 11; let x, y;
  // ved siden av tekstfeltet, eller ved siden av kortet i tidslinja når det ikke er plass over det
  const t = (kol && !b.closest('.norge') ? kol : li)?.getBoundingClientRect(), luft = li ? 10 : 16, side = !t || li && over > 60 ? '' : !li || t.right - a.left + luft + w + 12 <= a.width ? 'venstre' : t.left - a.left - luft - w >= 12 ? 'hoyre' : '';
  if (side) { x = side === 'venstre' ? t.right - a.left + luft : t.left - a.left - luft - w; y = kl(y0 + r.height / 2 - h / 2, felt.offsetTop + 8, a.height - h - 12); boks.className = side; boks.style.setProperty('--p', kl(y0 + r.height / 2 - y, 16, h - 16) + 'px'); }
  else { const venstre = li ? 12 : b.closest('.fig').getBoundingClientRect().left - a.left; x = kl(midt - w / 2, venstre, a.width - w - 12); y = over > 60 ? over : y0 + r.height + 11; boks.className = over > 60 ? 'over' : 'under'; boks.style.setProperty('--p', kl(midt - x, 18, w - 18) + 'px'); }
  boks.style.left = x + 'px'; boks.style.top = y + 'px';
}
function lukkOrd(tilbake) { if (!ordet) return; const b = ordet; b.setAttribute('aria-expanded', 'false'); ordet = null; boks.hidden = true; if (tilbake) b.focus({ preventScroll: true }); }

// ---- vinduene ----
const hode = (id, t) => `<header><h2 id="${id}">${t}</h2><button type="button" class="rund" data-lukk aria-label="Lukk" title="Lukk">${ikon('lukk')}</button></header>`, lenkeliste = l => l.map(([t, h]) => `<li><a href="${trygg(h)}" target="_blank" rel="noopener">${t}</a></li>`).join('');
$('#lenker').innerHTML = hode('lenker-t', 'Lenker og filer') + `<div class="grupper lenkene">${LENKER.map(([t, l, hjelp]) => `<section><h3>${t}</h3>${hjelp ? `<p>${hjelp}</p>` : ''}<ul>${l.map(([n, h, om]) => { const fil = h.endsWith('.kmz'); return `<li><a href="${trygg(h)}" ${fil ? 'download' : 'target="_blank" rel="noopener"'}>${ikon(fil ? 'fil' : 'ut')}<span><b>${n}</b>${om ? `<small>${om}</small>` : ''}</span></a></li>`; }).join('')}</ul></section>`).join('')}</div>`;
$('#om').innerHTML = hode('om-t', 'Kilder og forenklinger') + `<div class="grupper to"><section><h3>Tegnet annerledes enn det er</h3><ul>${FORENKLET.map(t => `<li>${t}</li>`).join('')}</ul></section><section><h3>Ikke avklart</h3><ul>${USIKKERT.map(t => `<li>${t}</li>`).join('')}</ul></section><section><h3>Kilder</h3><dl>${KILDER.map(([t, l]) => `<div><dt>${t}</dt><dd><ul>${lenkeliste(l)}</ul></dd></div>`).join('')}</dl></section></div>`;
const modus = m => { rot.dataset.theme = m ? 'dark' : 'light'; try { localStorage.setItem('geoDarkMode', m ? '1' : '0'); } catch { } };
document.addEventListener('click', e => {
  const b = e.target.closest('[data-ord]'), a = e.target.closest('[data-apne]'); if (b) return b === ordet ? lukkOrd() : visOrd(b); if (e.target.closest('#forklaring .lukk')) return lukkOrd(true); if (!e.target.closest('#forklaring')) lukkOrd();
  if (a) return $('#' + a.dataset.apne).showModal(); if (e.target.closest('[data-lukk]') || e.target.matches('dialog')) return e.target.closest('dialog').close(); if (e.target.closest('.lys')) modus(rot.dataset.theme !== 'dark');
});
addEventListener('keydown', e => { if (e.key === 'Escape' && ordet) lukkOrd(true); });

// ---- i en ramme på geografisiden (trinn/embed.js): den sier fra om mørk modus og hvilket tema som er bedt om, og får vite hvilket tema som vises ----
addEventListener('message', e => { if (e.origin !== location.origin || e.source !== parent || e.data?.type !== 'trinn-host') return; rot.dataset.theme = e.data.dark ? 'dark' : 'light'; if (e.data.del) location.hash = e.data.del; laget[naa.id]?.fig[e.data.visible === false ? 'stopp' : 'start']?.(); });
if (parent !== window) parent.postMessage({ type: 'trinn-klar' }, location.origin);
app.classList.add('uten'); vis(location.hash.slice(1) || new URLSearchParams(location.search).get('del') || ''); if (smal.matches) $('.snitt').scrollLeft = 156; requestAnimationFrame(() => requestAnimationFrame(() => app.classList.remove('uten')));
