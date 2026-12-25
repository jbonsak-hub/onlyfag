// Run after refreshing MapWiz's score data and local flag manifest.
// Only this small public subset is needed in the geography home screen.
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const root = path.join(__dirname, '..');
const { mapwiz, mapwizDifficulties, countries } = require('../services/geography-scores/data.json');
const { assignments } = require('../assets/geography/mapwiz-difficulties.json');
const rivers = require('../assets/geography/mapwiz-river-midpoints.json').targets;
const symbols = require('../assets/geography/map-symbols/manifest.json').countries;
const output = path.join(root, 'assets/geography/globe-quiz/targets.json');

// Keep the MapWiz points except where the globe can better represent the centre.
// These changes only affect the globe, never existing MapWiz rounds or scores.
const centres = new Map([
  // MapWiz's Mercator crop stops short of the pole.
  ['Nordishavet', { lat: 90, lon: 0 }],
  // Glomma is in the Norway category, outside MapWiz's river midpoint list.
  // NVE ELVIS, drop-prototype/sources/elvis-directed-network.json.gz (NLOD).
  // Halfway through the 620.920 km main route 002-34-1, interpolated in
  // segment nve-2872599:p0:s109 at EPSG:25833 (303729.69, 6774447.51).
  ['Glomma', { lat: 61.055725, lon: 11.363465 }],
  // Approximate midpoints of the main channels, checked against Natural Earth
  // 1:10m land. The original points are near the mouth and on land, respectively.
  ['Sognefjorden', { lat: 61.096, lon: 6.344 }],
  ['Trondheimsfjorden', { lat: 63.583, lon: 10.611 }],
]);

const byId = new Map(Object.values(mapwiz).flat().map(t => [t.id, t]));
const expected = new Set();
for (const [category, entries] of Object.entries(assignments)) {
  for (const [name, level] of Object.entries(entries)) {
    if (level === 'easy') expected.add(category + '|' + name);
  }
}
const targets = mapwizDifficulties.easy.map(id => {
  const { name, lat, lon, category } = byId.get(id);
  assert(expected.delete(category + '|' + name), 'Unexpected or duplicate MapWiz target: ' + id);
  const target = { name, lat, lon, category, ...centres.get(name) };
  assert(Number.isFinite(target.lat) && Math.abs(target.lat) <= 90, id);
  assert(Number.isFinite(target.lon) && Math.abs(target.lon) <= 180, id);
  if (category === 'rivers') {
    assert(rivers.some(r => r.name === name && r.lat === lat && r.lon === lon), 'Missing river midpoint: ' + name);
  }
  if (category === 'flags') {
    const code = countries.find(c => c.country === name).flagCode;
    target.flag = symbols[code];
    assert(target.flag && fs.existsSync(path.join(root, target.flag)), 'Missing local flag: ' + name);
  }
  return target;
});
assert.equal(expected.size, 0, 'Missing MapWiz Normal prompts: ' + [...expected].join(', '));

// MapWiz presents these countries as flags only. Also ask for each by name
// with exactly the same main-landmass centre, without adding harder countries.
const named = targets.filter(t => t.flag).map(({ name, lat, lon }) => ({ name, lat, lon, category: 'countries' }));
const json = '[\n' + [...targets, ...named].map(t => JSON.stringify(t)).join(',\n') + '\n]\n';
if (process.argv.includes('--check')) {
  assert(fs.readFileSync(output, 'utf8').replace(/\r\n/g, '\n') === json, 'Run node scripts/build-globe-quiz-targets.cjs');
} else {
  fs.mkdirSync(path.dirname(output), { recursive: true });
  fs.writeFileSync(output, json);
}
console.log(JSON.stringify({ normal: targets.length, countryNames: named.length, bytes: Buffer.byteLength(json) }));
