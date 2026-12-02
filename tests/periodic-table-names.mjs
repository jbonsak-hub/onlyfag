import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { elements, matchElementName, hasLongerElementName } from '../assets/periodic-table/elements.js';

// The physics page also works as a self-contained offline table. Its inline
// data is the authoritative source for the small published quiz catalogue.
const page = await readFile(new URL('../fysikk2.html', import.meta.url), 'utf8');
const source = JSON.parse(page.match(/<script[^>]*\bid="periodic-elements-data"[^>]*>([\s\S]*?)<\/script>/)[1]);
assert.equal(elements.length, 118);
assert.equal(source.length, elements.length);
assert.equal(new Set(elements.map(e => e.symbol)).size, 118);
assert.equal(new Set(elements.map(e => [e.row, e.col].join(','))).size, 118);

for (const [i, entry] of elements.entries()) {
  assert.equal(entry.z, i + 1);
  for (const key of Object.keys(entry)) assert.equal(entry[key], source[i][key]);
  for (const name of [entry.name, entry.english]) {
    assert.equal(matchElementName(name), entry);
    assert.equal(matchElementName(' ' + name.toUpperCase() + '\n'), entry);
    assert.equal(hasLongerElementName(name.slice(0, -1)), true);
  }
  assert.equal(matchElementName(entry.symbol), null);
  assert.equal(matchElementName(String(entry.z)), null);
}

const variants = {
  Al: ['aluminum', 'aluminium'],
  S: ['sulphur', 'sulfur', 'svovel'],
  Cs: ['cesium', 'CAESIUM', 'cæsium'],
  Ag: ['sølv', 'solv', 'soelv', 'sylv'],
  Hg: ['kvikksølv', 'kvikksoelv', 'kvikksylv', 'quicksilver'],
  Cu: ['kobber', 'kopper', 'kopar', 'copper'],
  Fe: ['jarn', 'jern', 'iron'],
  Pm: ['prometium', 'promethium'],
  Tm: ['tulium', 'thulium'],
  Fr: ['frankium', 'francium'],
  Rg: ['røntgenium', 'roentgenium', 'ro\u0308ntgenium']
};
for (const [symbol, names] of Object.entries(variants)) {
  const expected = elements.find(e => e.symbol === symbol);
  for (const name of names) assert.equal(matchElementName(name), expected);
}

assert.equal(matchElementName('tin').z, 50);
assert.equal(hasLongerElementName('tin'), true);
assert.equal(matchElementName('bor').z, 5);
assert.equal(hasLongerElementName('bor'), true);
assert.equal(hasLongerElementName('boron'), false);
for (const invalid of ['', ' ', 'boron!', 'magn', 'silicone', 'silikon', 'arsenikk', 'stål', 'salt', null, 26]) {
  assert.equal(matchElementName(invalid), null);
}
console.log('118 Norwegian and 118 English names, alternative spellings, prefix handling and all source positions verified.');
