/* Geofarer: jordskjelv, tsunami og vulkanutbrudd. Hver fane er en del som lastes første gang den åpnes. */
import { start } from '../trinn/trinn.js?v=3';
import { Rigg } from '../trinn/rigg.js?v=3';
let rigg;
const del = f => async ctx => { rigg ??= window.trinn.rigg = new Rigg(ctx); return (await f()).default(rigg, ctx); };
start({ deler: [
  { id: 'jordskjelv', navn: 'Jordskjelv', last: del(() => import('./skjelv.js?v=3')) },
  { id: 'tsunami', navn: 'Tsunami', last: del(() => import('./tsunami.js?v=3')) },
  { id: 'vulkan', navn: 'Vulkanutbrudd', last: del(() => import('./vulkan.js?v=3')) },
] });
