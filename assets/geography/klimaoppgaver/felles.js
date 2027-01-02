// Byggeklosser som oppgavene og Fagsamtale deler.
import { utsnitt, p } from '../kartoppgaver/utsnitt.js?v=k8';
import { hoydeVed, tall } from '../kartoppgaver/kart.js?v=k8';
import { Graffigur, Klimafigur, bilde } from './klima.js?v=v4';
import { MND, klimadiagram } from './graf.js?v=v4';
import { serier as S } from './serier.js?v=v4';

export { MND, S, bilde, klimadiagram, p, tall };
export const kart = (id, spec) => { const [a, b, c, d] = utsnitt[id]; return { klasse: Klimafigur, id, forhold: (b - a) / (d - c), ...spec }; };
export const graf = spec => ({ klasse: Graffigur, ...spec });
export const skisse = (alt, tegn, hoyde = 600, spec = {}) => ({ klasse: Klimafigur, alt, tegn, forhold: 1000 / hoyde, ...spec });
export const foto = (navn, forhold, spec) => ({ klasse: Klimafigur, src: bilde(navn), forhold, ...spec });
export const vedVerdi = (f, v) => f.ruter[0].bilde.firstChild.oppdater(v);
// Klikk i værkartene vurderes mot de samme tallene som eleven ser. Da godtas alle steder som er riktige, ikke bare de vi tenkte på.
const RUNDT = [[0, 0], ...[.5, 1].flatMap(r => Array.from({ length: 8 }, (_, i) => [r * Math.cos(i * Math.PI / 4), r * Math.sin(i * Math.PI / 4)]))];
const rundt = ([u, v], rute, r) => RUNDT.map(([a, b]) => [u + a * r, v + b * r * rute.forhold]);
export const verdiVed = (navn, p, kart, t) => kart.vaer.verdi(navn, p, t);
export const storstVed = (navn, p, rute, kart, t, r = .5) => Math.max(...rundt(p, rute, r).map(q => kart.vaer.verdi(navn, q, t)).filter(v => !Number.isNaN(v)));
export const paaLand = (p, rute, r = .3) => rundt(p, rute, r).some(q => hoydeVed(rute.hoyder, ...q) > 0);
export const heltall = v => tall(Math.round(v)), MANED = ['januar', 'februar', 'mars', 'april', 'mai', 'juni', 'juli', 'august', 'september', 'oktober', 'november', 'desember'];
export const sted = (id, lo, la, navn, ekstra) => ({ pos: p(id, lo, la), navn, ...ekstra });
export const mnd = MND.map((m, i) => [i, m[0].toUpperCase()]);
export const manedsakse = { min: -.5, maks: 11.5, merker: mnd, les: i => MND[i][0].toUpperCase() + MND[i].slice(1) };
export const aarsakse = (min, maks, steg = 10, fra = Math.ceil(min / steg) * steg) => ({ min, maks, merker: Array.from({ length: Math.floor((maks - fra) / steg) + 1 }, (_, i) => [fra + i * steg, String(fra + i * steg)]), les: a => String(Math.floor(a)), slakk: .8 });
export const timeakse = { min: 0, maks: 24, merker: [0, 3, 6, 9, 12, 15, 18, 21, 24].map(t => [t, String(t).padStart(2, '0')]), les: t => 'Kl. ' + String(Math.round(t) % 24).padStart(2, '0') };
// Månedsnedbør sør i Mali, 1991–2020, fra ERA5.
export const maliregn = [1, 1, 4, 16, 40, 78, 162, 214, 146, 50, 6, 0].map((v, i) => [i, v]);
