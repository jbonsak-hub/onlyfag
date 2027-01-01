/* Fagstoff for indre krefter: ett snitt gjennom jordskorpa er innholdsfortegnelsen, og alle temaene har samme form. */
import { TEMAER, ORD } from './temaer.js?v=1';
import { B, DELER, LYS } from './snitt.js?v=1';
const $ = (s, e = document) => e.querySelector(s), app = $('#app'), rot = document.documentElement, rolig = matchMedia('(prefers-reduced-motion: reduce)');
const IKON = { lys: '<path d="M20 14.5A8.5 8.5 0 0 1 9.5 4 8.5 8.5 0 1 0 20 14.5z"/>', lukk: '<path d="m6 6 12 12m0-12L6 18"/>', videre: '<path d="M5 12h14M13 6l6 6-6 6"/>', ut: '<path d="M8 16 18 6M9 6h9v9"/>', fil: '<path d="M6 3h8l5 5v13H6zM14 3v5h5"/>' };
const ikon = n => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${IKON[n]}</svg>`;
/** Holder tall og enhet samlet, og gjør [[nøkkel|ord]] til et ord man kan trykke på. */
const sats = s => s.replace(/\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/g, (_, k, t) => `<button type="button" class="ord" data-ord="${k}" aria-expanded="false">${t || k}</button>`).replace(/(\d)–(?=\d)/g, '$1\u2060–\u2060').replace(/(\d) (?=(?:meter|kilometer|km|år|mill\.|milliarder|millioner|prosent|000)(?![a-zæøå]))/g, '$1\u00a0');

// ---- rammen ----
$('.seg').innerHTML = `<a href="#oversikt">Oversikt</a>` + TEMAER.map(t => `<a href="#${t.id}">${t.fane}</a>`).join('');
$('.verktoy').innerHTML = `<button type="button" class="pille" data-apne="lenker">Lenker og filer</button><button type="button" class="rund" id="lys" aria-label="Mørk modus" title="Mørk modus">${ikon('lys')}</button><button type="button" class="rund kilder" data-apne="om" aria-label="Kilder og forenklinger" title="Kilder og forenklinger">i</button>`;
$('.snitt').innerHTML = `<div class="bilde"><img src="${new URL('bilder/snitt.webp?v=1', import.meta.url)}" alt="" width="1700" height="1040">${Object.entries(LYS).map(([id, l]) => `<svg class="morke" data-lys="${id}" viewBox="0 0 ${B.join(' ')}" preserveAspectRatio="none" aria-hidden="true"><defs><filter id="u-${id}" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="16"/></filter><mask id="m-${id}"><rect width="1700" height="1040" fill="#fff"/><g filter="url(#u-${id})">${l.map(e => `<ellipse cx="${e[0]}" cy="${e[1]}" rx="${e[2]}" ry="${e[3]}"/>`).join('')}</g></mask></defs><rect width="1700" height="1040" fill="#06131f" opacity=".56" mask="url(#m-${id})"/></svg>`).join('')}<div class="navn">${DELER.map(([n, t, x, y]) => `<button type="button" data-tema="${t}" style="left:${x / B[0] * 100}%;top:${y / B[1] * 100}%">${n}</button>`).join('')}</div></div><div class="intro"><h2>Jordas plater i ett bilde</h2><p>Jordas overflate er delt i plater som flytter seg noen centimeter i året. Der de møtes eller går fra hverandre, får vi fjellkjeder, vulkaner og jordskjelv.</p></div>`;
const lys = id => { for (const e of document.querySelectorAll('.morke')) e.classList.toggle('paa', e.dataset.lys === id); };
$('.navn').addEventListener('click', e => { const b = e.target.closest('button'); if (b) location.hash = b.dataset.tema; });

// ---- temaene ----
const felt = $('.temaer'), laget = {}; let naa = null;
function lag(t) {
  const s = document.createElement('section'); s.className = 'tema'; s.id = 't-' + t.id; s.setAttribute('aria-labelledby', 'h-' + t.id);
  s.innerHTML = `<div class="tekstfelt"><h2 id="h-${t.id}" tabindex="-1">${t.t}</h2><p class="kort">${t.kort}</p><div class="tekst">${t.p.map(p => `<p>${sats(p)}</p>`).join('')}</div><a class="videre" href="${t.lenke.href.replace(/&/g, '&amp;')}" ${t.lenke.ut ? 'target="_blank" rel="noopener"' : 'target="_top"'}>${t.lenke.t}${ikon(t.lenke.ut ? 'ut' : 'videre')}</a></div><figure class="fig" style="background:var(--tint);border-radius:12px"></figure>`;
  felt.append(s); return s;
}
function vis(id, fokus) {
  const t = TEMAER.find(v => v.id === id); naa = t ? id : 'oversikt'; lukkOrd(); app.classList.toggle('tema-paa', !!t); app.dataset.tema = naa; lys(t ? id : null);
  for (const a of $('.seg').children) { const p = a.hash === '#' + naa; p ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'); if (p) $('.seg').scrollTo({ left: a.offsetLeft - ($('.seg').clientWidth - a.offsetWidth) / 2, behavior: rolig.matches ? 'auto' : 'smooth' }); }
  if (t) { laget[id] ??= lag(t); for (const [k, e] of Object.entries(laget)) e.hidden = k !== id; if (fokus) $('h2', laget[id]).focus({ preventScroll: true }); }
}
addEventListener('hashchange', () => vis(location.hash.slice(1), true));

// ---- ord med forklaring ----
let ordet = null; const boks = document.createElement('div'); boks.id = 'forklaring'; boks.setAttribute('role', 'status'); boks.hidden = true; app.append(boks);
function visOrd(b) { lukkOrd(); ordet = b; const [n, d] = ORD[b.dataset.ord]; boks.innerHTML = `<b>${n}</b>${d}`; boks.hidden = false; b.setAttribute('aria-expanded', 'true'); const a = app.getBoundingClientRect(), r = b.getBoundingClientRect(), w = boks.offsetWidth, h = boks.offsetHeight, x = Math.max(12, Math.min(a.width - w - 12, r.left - a.left + r.width / 2 - w / 2)), over = r.top - a.top - h - 9; boks.style.left = x + 'px'; boks.style.top = (over > 8 ? over : r.bottom - a.top + 9) + 'px'; }
function lukkOrd() { if (!ordet) return; ordet.setAttribute('aria-expanded', 'false'); ordet = null; boks.hidden = true; }
document.addEventListener('click', e => { const b = e.target.closest('.ord'); if (b) b === ordet ? lukkOrd() : visOrd(b); else if (!e.target.closest('#forklaring')) lukkOrd(); });
addEventListener('keydown', e => { if (e.key === 'Escape') lukkOrd(); });
vis(new URLSearchParams(location.search).get('tema') || location.hash.slice(1));
