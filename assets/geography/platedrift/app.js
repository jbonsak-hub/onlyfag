/* Platedrift og landformer: seks steder der platene møtes, skilles, glir forbi hverandre eller går over et hotspot. Hver fane lastes første gang den åpnes. */
import { start } from '../trinn/trinn.js?v=2';
import { Rigg } from '../trinn/rigg.js?v=2';
// Gamle adresser til plategrenser og hotspot åpner riktig fane
const HASH = { 'ocean-continent': 'andes', 'ocean-ocean': 'marianene', 'continent-continent': 'himalaya', divergent: 'atlanterhavet', transform: 'sanandreas', hotspot: 'hawaii' }, fra = () => { const h = location.hash.slice(1); return HASH[h] || Object.values(HASH).find(v => v === h); };
if (fra()) { const u = new URL(location.href); u.searchParams.set('del', fra()); u.hash = ''; history.replaceState(null, '', u); }
let rigg;
const del = f => async ctx => { rigg ??= window.trinn.rigg = new Rigg(ctx); return (await f()).default(rigg, ctx); };
start({ deler: [
  { id: 'andes', navn: 'Andesfjellene', last: del(() => import('./andes.js?v=2')) },
  { id: 'marianene', navn: 'Marianegropa', last: del(() => import('./marianene.js?v=2')) },
  { id: 'himalaya', navn: 'Himalaya', last: del(() => import('./himalaya.js?v=2')) },
  { id: 'atlanterhavet', navn: 'Atlanterhavet', last: del(() => import('./atlanterhavet.js?v=2')) },
  { id: 'sanandreas', navn: 'San Andreas', last: del(() => import('./sanandreas.js?v=2')) },
  { id: 'hawaii', navn: 'Hawaii', last: del(() => import('./hawaii.js?v=2')) },
] });
// i-knappen åpner forklaringen til den fanen eleven står i
document.addEventListener('click', e => { if (e.target.closest?.('#kilder')) for (const d of document.querySelectorAll('#om details')) d.open = d.dataset.del === document.getElementById('app').dataset.del; }, true);
addEventListener('hashchange', () => { const d = fra(); if (d) window.trinn.bytt(d); });
