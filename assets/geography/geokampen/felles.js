// Små hjelpere som hele spillet deler.
export function h(tag, egn = {}, ...barn) {
  const e = document.createElementNS(tag === 'svg' ? 'http://www.w3.org/2000/svg' : 'http://www.w3.org/1999/xhtml', tag);
  for (const [k, v] of Object.entries(egn || {})) { if (v == null || v === false) continue; if (k === 'on') for (const [t, f] of Object.entries(v)) e.addEventListener(t, f); else if (k === 'html') e.innerHTML = v; else e.setAttribute(k, v === true ? '' : v); }
  e.append(...barn.flat().filter(b => b != null && b !== false)); return e;
}
export const tall = (n, d = 0) => Number(n).toLocaleString('nb-NO', { maximumFractionDigits: d, minimumFractionDigits: d }).replace(/\s/g, '\u00a0');
export const tid = ms => { const s = Math.max(0, Math.floor(ms / 1000)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
export const norm = s => String(s).toLowerCase().replace(/æ/g, 'ae').replace(/ø/g, 'o').replace(/å/g, 'a').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
export const klem = (v, a, b) => Math.max(a, Math.min(b, v));
export const vent = ms => new Promise(ok => setTimeout(ok, ms));
export const lager = { les(k, r = null) { try { return JSON.parse(localStorage.getItem('geokamp:' + k)) ?? r; } catch { return r; } }, skriv(k, v) { try { v == null ? localStorage.removeItem('geokamp:' + k) : localStorage.setItem('geokamp:' + k, JSON.stringify(v)); } catch {} } };
export const poengklasse = p => p >= 75 ? 'god' : p >= 35 ? 'ok' : p > 0 ? 'svak' : 'bom';
export const FARGE = { god: '#2e9e6b', ok: '#e0a81e', svak: '#e8763a', bom: '#d2453f', gul: '#ffcb3d', bla: '#2f86dd', hvit: '#ffffff' };
const STI = { meny: 'M4 7h16M4 12h16M4 17h16', neste: 'M5 12h13m-5-5 5 5-5 5', lukk: 'm6 6 12 12m0-12L6 18', pluss: 'M5 12h14M12 5v14', minus: 'M5 12h14', kopi: 'M9 9h11v11H9zM5 15H4V4h11v1', opp: 'm6 14 6-6 6 6', ned: 'm6 10 6 6 6-6', del: 'M12 15V4m-4 4 4-4 4 4M5 13v7h14v-7', igjen: 'M5 12a7 7 0 1 1 2 5m-2 3v-4h4', pokal: 'M7 4h10v6a5 5 0 0 1-10 0ZM7 6H4q0 5 4 5m9-5h3q0 5-4 5m-4 4v4m-4 0h8', kart: 'm3 6 6-2 6 2 6-2v14l-6 2-6-2-6 2zM9 4v14m6-12v14', ut: 'M14 4h6v6m0-6-8 8M10 5H5v14h14v-5', full: 'M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5', hint: 'M9 17c0-4-4-4-4-9a7 7 0 0 1 14 0c0 5-4 5-4 9H9Zm1 3h4', liste: 'M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01', pil: 'M12 20V5m-6 6 6-6 6 6', drag: 'M9 6h.01M15 6h.01M9 12h.01M15 12h.01M9 18h.01M15 18h.01', sok: 'm20 20-4.5-4.5M17 10.5a6.5 6.5 0 1 1-13 0 6.5 6.5 0 0 1 13 0Z' };
export const ikon = (n, k = '') => `<svg class="ik ${k}" viewBox="0 0 24 24" aria-hidden="true"><path d="${STI[n]}"/></svg>`;
// Meldinger som bare skjermlesere trenger, og korte beskjeder på skjermen.
export const si = t => { const e = document.getElementById('si'); if (e) e.textContent = t; };
let klokke; export const varsle = t => { const e = document.getElementById('beskjed'); e.textContent = t; e.classList.add('paa'); clearTimeout(klokke); klokke = setTimeout(() => e.classList.remove('paa'), 2600); };
// Kompassretning i grader og avstand mellom to land.
export const retning = (a, b) => { const r = Math.PI / 180, d = (b.lon - a.lon) * r, y = Math.sin(d) * Math.cos(b.lat * r), x = Math.cos(a.lat * r) * Math.sin(b.lat * r) - Math.sin(a.lat * r) * Math.cos(b.lat * r) * Math.cos(d); return (Math.atan2(y, x) / r + 360) % 360; };
export const himmel = g => ['nord', 'nordøst', 'øst', 'sørøst', 'sør', 'sørvest', 'vest', 'nordvest'][Math.round(g / 45) % 8];

const ALIAS = { USA: 'amerika united states forente stater', Storbritannia: 'england skottland wales uk', Nederland: 'holland', Myanmar: 'burma', Elfenbenskysten: 'cote divoire', 'De forente arabiske emirater': 'uae emiratene', Tsjekkia: 'tsjekkiske republikk', Belarus: 'hviterussland', Eswatini: 'swaziland', 'Nord-Makedonia': 'makedonia', 'DR Kongo': 'kongo kinshasa zaire', 'Kongo-Brazzaville': 'republikken kongo', 'Øst-Timor': 'timor leste', 'Kapp Verde': 'cabo verde', Vatikanstaten: 'pavestaten' };
/* Tekstfelt der et land velges fra en liste. `liste` er [{ navn, land? }], og `valgt(p)` får det som er valgt akkurat nå. */
export function landfelt({ liste, valgt, send, plass = 'Skriv et land …', brukt = () => false }) {
  const ting = liste.map(p => ({ ...p, sok: norm(p.navn), alias: norm(ALIAS[p.navn] || '').split(' ').filter(Boolean) })).sort((a, b) => a.navn.localeCompare(b.navn, 'nb')); let treff = [], nr = -1, na = null; const id = 'lf' + Math.random().toString(36).slice(2, 7);
  const inn = h('input', { type: 'text', placeholder: plass, 'aria-label': 'Land', autocomplete: 'off', autocorrect: 'off', autocapitalize: 'off', spellcheck: 'false', role: 'combobox', 'aria-expanded': 'false', 'aria-controls': id, enterkeyhint: 'go', maxlength: 60 }), ul = h('ul', { id, role: 'listbox', hidden: true }), el = h('div', { class: 'landfelt' }, inn, ul);
  const sett = (p, stille) => { na = p; if (p) inn.value = p.navn; lukk(); valgt?.(p, stille); }, lukk = () => { ul.hidden = true; inn.setAttribute('aria-expanded', 'false'); nr = -1; };
  const vis = () => { ul.replaceChildren(...treff.map((p, i) => h('li', { role: 'option', id: id + i, 'aria-selected': String(i === nr), on: { pointerdown: e => { e.preventDefault(); sett(p); inn.focus(); } } }, p.navn))); ul.hidden = !treff.length; inn.setAttribute('aria-expanded', String(!!treff.length)); nr >= 0 ? inn.setAttribute('aria-activedescendant', id + nr) : inn.removeAttribute('aria-activedescendant'); };
  inn.addEventListener('input', () => { const s = norm(inn.value), full = ting.find(p => p.sok === s && !brukt(p)); treff = s ? ting.filter(p => !brukt(p)).map(p => [p.sok.startsWith(s) ? 0 : p.sok.includes(' ' + s) ? 1 : p.alias.some(a => a.startsWith(s)) ? 2 : s.length > 2 && p.sok.includes(s) ? 3 : 9, p]).filter(x => x[0] < 9).sort((a, b) => a[0] - b[0] || a[1].navn.length - b[1].navn.length).slice(0, 5).map(x => x[1]) : []; nr = treff.length ? 0 : -1; na = full || null; valgt?.(na); if (full && treff.length === 1) return lukk(); vis(); });
  inn.addEventListener('keydown', e => { if ((e.key === 'ArrowDown' || e.key === 'ArrowUp') && treff.length && !ul.hidden) { e.preventDefault(); nr = (nr + (e.key === 'ArrowDown' ? 1 : -1) + treff.length) % treff.length; vis(); } else if (e.key === 'Enter') { e.preventDefault(); if (e.repeat) return; if (!ul.hidden && nr >= 0) { sett(treff[nr]); if (treff.length === 1 || norm(inn.value) === treff[nr]?.sok) send?.(); } else if (na) send?.(); } else if (e.key === 'Escape' && !ul.hidden) { e.stopPropagation(); lukk(); } });
  inn.addEventListener('blur', () => setTimeout(lukk, 120));
  return { el, inn, get valgt() { return na; }, sett, tom() { inn.value = ''; na = null; lukk(); valgt?.(null); }, laas() { inn.disabled = true; lukk(); } };
}
