/* Landformer, navn og flagg for Tradle.
   node scripts/tradle/geo.cjs <mappe med node_modules (world-atlas, topojson-client)> <ut-mappe>
   Skriver land.json: { iso3: { num, iso2, nb, en, flagg, ringer } } der ringene er Natural Earth 1:50 mill. */
const fs = require('fs'), path = require('path'), [nm, ut, liste] = process.argv.slice(2), rot = path.resolve(__dirname, '../..');
const topo = require(path.join(nm, 'node_modules/topojson-client')), atlas = JSON.parse(fs.readFileSync(path.join(nm, 'node_modules/world-atlas/countries-50m.json')));
const land = JSON.parse(fs.readFileSync(liste)), f = topo.feature(atlas, atlas.objects.countries).features;
const symb = fs.readFileSync(path.join(rot, 'assets/geography/map-symbols.js'), 'utf8'), flagg = JSON.parse(symb.match(/"countries":(\{[^}]*\})/)[1]);
const N = { nb: new Intl.DisplayNames(['nb'], { type: 'region' }), en: new Intl.DisplayNames(['en'], { type: 'region' }) };
const nb = { COD: 'Den demokratiske republikken Kongo', COG: 'Kongo', MKD: 'Nord-Makedonia', CZE: 'Tsjekkia', PSE: 'Palestina', MMR: 'Myanmar', VAT: 'Vatikanstaten', TWN: 'Taiwan', MAC: 'Macao', HKG: 'Hongkong', BIH: 'Bosnia-Hercegovina', SWZ: 'Eswatini', TLS: 'Øst-Timor', CPV: 'Kapp Verde', FSM: 'Mikronesiaføderasjonen' };
const en = { COD: 'DR Congo', COG: 'Republic of the Congo', CIV: 'Ivory Coast', CZE: 'Czechia', PSE: 'Palestine', MMR: 'Myanmar', TUR: 'Turkey', MAC: 'Macao', HKG: 'Hong Kong', TLS: 'Timor-Leste', CPV: 'Cape Verde' };
const utdata = {};
for (const [iso3, iso2, num] of land) {
  const treff = f.filter(x => x.id === num.padStart(3, '0')); // Kosovo mangler kode
  const ringer = treff.flatMap(x => x.geometry.type === 'Polygon' ? [x.geometry.coordinates] : x.geometry.coordinates);
  utdata[iso3] = { iso2, num: +num, nb: nb[iso3] || N.nb.of(iso2), en: en[iso3] || N.en.of(iso2), flagg: flagg[iso2.toLowerCase()] || null, ringer };
}
const med = new Set(land.map(l => l[2].padStart(3, '0')));
fs.writeFileSync(path.join(ut, 'land.json'), JSON.stringify(utdata));
fs.writeFileSync(path.join(ut, 'andre.json'), JSON.stringify(f.filter(x => !med.has(x.id)).map(x => ({ navn: x.properties.name, ringer: x.geometry.type === 'Polygon' ? [x.geometry.coordinates] : x.geometry.coordinates }))));
console.log('uten form', Object.entries(utdata).filter(([, l]) => !l.ringer.length).map(([k]) => k).join(' '), '| uten flagg', Object.entries(utdata).filter(([, l]) => !l.flagg).map(([k]) => k).join(' '), '| andre', f.filter(x => !med.has(x.id)).map(x => x.properties.name).join(', '));
