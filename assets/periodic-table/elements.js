import { catalogue } from './catalogue.js';

export const elements = Object.freeze(catalogue.map(
  ([z, symbol, name, english, category, period, group, detached, row, col]) =>
    Object.freeze({ z, symbol, name, english, category, period, group, detached, row, col })
));

// Additional spellings from IUPAC, Norwegian dictionaries and the site's
// chemistry lessons. The physics table supplies the labels that pupils see.
// https://iupac.org/what-we-do/periodic-table-of-elements/periodic-table-archives/
// https://ordbokene.no/  https://snl.no/oversikt_over_grunnstoffene
const otherNames = {
  H: ['vannstoff', 'vasstoff'],
  C: ['kullstoff', 'kolstoff'],
  N: ['kvelstoff'],
  O: ['surstoff'],
  Al: ['aluminum'],
  Si: ['kisel'],
  S: ['sulphur', 'brimstone'],
  Fe: ['jarn'],
  Cu: ['kopper', 'kopar'],
  Tc: ['teknetium', 'teknetsium'],
  Ag: ['sylv'],
  Cs: ['caesium'],
  Pm: ['prometium'],
  Tm: ['tulium'],
  W: ['volfram'],
  Hg: ['kvikksylv', 'quicksilver'],
  Fr: ['frankium']
};

function normalize(input) {
  if (typeof input !== 'string') return '';
  return input.trim().toLowerCase().normalize('NFKD').replace(/\p{M}/gu, '')
    .replace(/ø/g, 'o').replace(/æ/g, 'ae');
}

const byName = new Map();
const prefixes = new Set();

function register(name, element) {
  const key = normalize(name);
  const previous = byName.get(key);
  if (previous && previous !== element) throw new Error('Ambiguous element name: ' + name);
  byName.set(key, element);
  for (let i = 1; i < key.length; i++) prefixes.add(key.slice(0, i));
}

for (const element of elements) {
  for (const name of [element.name, element.english, ...(otherNames[element.symbol] || [])]) {
    register(name, element);
    // Both "solv" and "soelv" occur on keyboards without Norwegian letters.
    if (name.includes('ø')) register(name.replace(/ø/g, 'oe'), element);
  }
}

export function matchElementName(input) {
  return byName.get(normalize(input)) || null;
}

export function hasLongerElementName(input) {
  return prefixes.has(normalize(input));
}
