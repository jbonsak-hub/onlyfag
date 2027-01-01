/* Norges geologiske historie: en film i fire kapitler. Hver fil eier sine steg og scener. Tida og den lille kloden er felles. */
import { start } from '../trinn/trinn.js?v=2';
import { Rigg } from '../trinn/rigg.js?v=2';
import { samle } from '../trinn/samle.js?v=2';
import { tid } from './tid.js?v=2';
const FILER = ['start', 'urtid', 'hav', 'kollisjon', 'oslofeltet', 'nordsjoen', 'atlanteren', 'isen'], bit = new URLSearchParams(location.search).get('bit'), valgt = bit ? [bit] : FILER, nr = n => valgt.indexOf(n);
start({ deler: [{ id: 'film', navn: 'Norges geologiske historie', last: async ctx => {
  const rigg = window.trinn.rigg = new Rigg(ctx), T = await tid(rigg, ctx);
  return samle(rigg, ctx, valgt.map(f => () => import(`./${f}.js?v=2`)), { felles: T.tegn, lever: T.lever, kapitler: bit ? null : [{ navn: 'Urtida', fil: 0 }, { navn: 'Oldtida', fil: nr('hav') }, { navn: 'Mellomtida', fil: nr('nordsjoen') }, { navn: 'Nytida', fil: nr('atlanteren') }] });
} }] });
