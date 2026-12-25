// Offline fallback for the geography home screen. Read only the public MapWiz
// reference data, never player records. Regenerate after updating MapWiz.
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const root = path.join(__dirname, '..');
const seed = require('../assets/geography/mapwiz-levels.json');
const levels = ['easy', 'medium', 'hard'];
const { countries, places, regions } = require('../services/geography-scores/data.json');
const stateCapitals = require('../assets/geography/us-capitals.json');
const { cities } = require('../assets/geography/mapwiz-cities.json');
const { targets: additions } = require('../assets/geography/mapwiz-curated-targets.json');
const symbols = require('../assets/geography/map-symbols/manifest.json').countries;
const output = path.join(root, 'assets/geography/globe-quiz/targets.json');

// Coordinates outside this list come directly from MapWiz. Norway-specific
// rivers are not in MapWiz's world-river midpoint list. These are approximate
// midpoints derived from NVE ELVIS (NLOD), drop-prototype/sources/**/
// elvis-directed-network.json.gz. Follow the indicated route in segment order,
// halve the sum of lengthKm, interpolate along the containing segment's points
// in EPSG:25833 and transform to WGS84. Ranges refer to :sN in segment IDs,
// inclusive, to avoid accidentally counting a tributary, lake or outlet river.
const centres = new Map([
  ['Glomma', { lat: 61.055725, lon: 11.363465 }],          // 002-34-1
  ['Gudbrandsdalslågen', { lat: 61.686776, lon: 9.544568 }], // 002-34-3661 s6–88, to Mjøsa
  ['Drammenselva', { lat: 59.78247, lon: 9.902717 }],      // 012-1-1 s70–end, from Tyrifjorden
  ['Numedalslågen', { lat: 60.03796, lon: 9.23009 }],      // 015-18-1
  ['Otra', { lat: 58.97148, lon: 7.67332 }],               // 021-13-1
  ['Gaula', { lat: 62.95393, lon: 10.73485 }],             // 122-62-1
  ['Namsen', { lat: 64.82453, lon: 12.98045 }],            // 139-16-1
  ['Vefsna', { lat: 65.676899, lon: 13.250445 }],          // 151-3-1 s41–end, from Trofors
  ['Altaelva', { lat: 69.832468, lon: 23.484948 }],        // 212-79-1 s61–end, below the reservoir
  ['Tanaelva', { lat: 69.917995, lon: 27.079705 }],        // 234-62-1 s40–end, from Kárášjohka
  // Approximate midpoints of two fjords, checked against Natural Earth 1:10m.
  ['Sognefjorden', { lat: 61.096, lon: 6.344 }],
  ['Trondheimsfjorden', { lat: 63.583, lon: 10.611 }],
  // MapWiz's Mercator crop stops short of the pole.
  ['Nordishavet', { lat: 90, lon: 0 }],
  ['Arktis', { lat: 90, lon: 0 }],
]);

const continents = {
  africa: 'Afrika', asia: 'Asia', europe: 'Europa', northamerica: 'Nord-Amerika',
  southamerica: 'Sør-Amerika', oceania: 'Oseania'
};
const countryByName = new Map(countries.map(c => [c.country, c]));
const countryByCode = new Map(countries.map(c => [c.flagCode, c.country]));
const countryByCapital = new Map(countries.map(c => [c.capital, c.country]));
const locationByCountry = new Map(Object.entries(continents).flatMap(([key, label]) =>
  regions[key].map(name => [name, label])));
for (const name of ['Armenia', 'Aserbajdsjan', 'Georgia']) locationByCountry.set(name, 'Sør-Kaukasus');
for (const name of ['Russland', 'Tyrkia']) locationByCountry.set(name, 'Europa og Asia');
for (const name of ['Bahamas', 'Cuba', 'Jamaica', 'Trinidad og Tobago']) locationByCountry.set(name, 'Karibia');

// Keep administrative seats and special capital arrangements accurate, without
// repeating long parenthetical notes from the country table inside the panel.
const specialCountries = {
  'Sri Lanka': 'Øystat i Indiahavet sørøst for India.',
  Benin: 'Land i Vest-Afrika med Porto-Novo som hovedstad og regjeringen i Cotonou.',
  Bolivia: 'Andesland med Sucre som hovedstad og regjeringen i La Paz.',
  Djibouti: 'Land på Afrikas horn mellom Eritrea, Etiopia og Somalia.',
  Indonesia: 'Øyrike rundt ekvator med blant annet Java, Sumatra og Bali.',
  Israel: 'Land ved det østlige Middelhavet med kyst også mot Rødehavet.',
  Luxemburg: 'Lite land mellom Belgia, Frankrike og Tyskland.',
  Malaysia: 'Land i Sørøst-Asia fordelt på Malayahalvøya og den nordlige delen av Borneo.',
  Nederland: 'Land ved Nordsjøen med Amsterdam som hovedstad og regjeringen i Haag.',
  Palestina: 'Omfatter Vestbredden og Gazastripen, med administrativt sentrum i Ramallah.',
  Sveits: 'Alpeland i Europa med den føderale regjeringen i Bern.',
  'Sør-Afrika': 'Land ved sørspissen av Afrika med regjeringen i Pretoria og parlamentet i Cape Town.',
};
function countryDescription(name) {
  if (specialCountries[name]) return specialCountries[name];
  const { capital } = countryByName.get(name);
  const area = locationByCountry.get(name);
  assert(area && capital && !capital.includes('('), 'Check country information: ' + name);
  return 'Land i ' + area + ' med ' + capital + ' som hovedstad.';
}
const specialCapitals = {
  'Porto-Novo': 'Hovedstad i Benin, mens regjeringen holder til i Cotonou.',
  Sucre: 'Bolivias konstitusjonelle hovedstad, mens regjeringen holder til i La Paz.',
  Mbabane: 'Administrativ hovedstad i Eswatini.',
  Lobamba: 'Her ligger parlamentet og den kongelige residensen i Eswatini.',
  Jakarta: 'Indonesias største by, på nordvestkysten av Java.',
  Jerusalem: 'Israel har erklært byen som hovedstad, og byens status er internasjonalt omstridt.',
  'Kuala Lumpur': 'Malaysias hovedstad, mens mye av statsforvaltningen holder til i Putrajaya.',
  Yaren: 'Distrikt med regjeringskontorene på Nauru, som mangler offisiell hovedstad.',
  Amsterdam: 'Hovedstad i Nederland, mens regjeringen holder til i Haag.',
  Colombo: 'Sri Lankas største by, nær parlamentsbyen Sri Jayawardenepura Kotte.',
  Bern: 'Her ligger det sveitsiske parlamentet og den føderale regjeringen.',
  Pretoria: 'Administrativ hovedstad i Sør-Afrika.',
  Ramallah: 'Palestinsk administrasjonssentrum på Vestbredden.',
  'Cape Town': 'Her ligger Sør-Afrikas parlament, nær Kapp det gode håp.',
  Bloemfontein: 'Sørafrikansk by der landets øverste ankedomstol holder til.',
  Malabo: 'Havneby på øya Bioko i Ekvatorial-Guinea.',
  Monaco: 'Bystat ved Middelhavet, omgitt av Frankrike på landsiden.',
  Singapore: 'Bystat på øyer utenfor sørspissen av Malayahalvøya.',
  Vatikanstaten: 'Bystat i Roma og sete for paven.',
};
const islandStates = new Set([
  'Antigua og Barbuda', 'Bahamas', 'Barbados', 'Cuba', 'Dominica', 'Fiji', 'Filippinene',
  'Grenada', 'Island', 'Jamaica', 'Kapp Verde', 'Kiribati', 'Komorene', 'Kypros',
  'Madagaskar', 'Maldivene', 'Malta', 'Marshalløyene', 'Mauritius', 'New Zealand', 'Palau',
  'Saint Kitts og Nevis', 'Salomonøyene', 'Samoa', 'Seychellene', 'St. Lucia',
  'St. Vincent og Grenadinene', 'São Tomé og Príncipe', 'Taiwan', 'Tonga',
  'Trinidad og Tobago', 'Tuvalu', 'Vanuatu'
]);
function capitalDescription(name) {
  if (specialCapitals[name]) return specialCapitals[name];
  const country = countryByCapital.get(name);
  assert(country, 'Missing country for capital: ' + name);
  return 'Hovedstad ' + (islandStates.has(country) ? 'på ' : 'i ') + country + '.';
}

// Keep place descriptions from the Norwegian reference list, using scoped
// overrides for missing, ambiguous, outdated or excessively long entries.
const notes = {
  cities: {
    'New York': 'By ved munningen av Hudsonelva på USAs østkyst.',
    'Los Angeles': 'Storby ved Stillehavet sør i California i USA.',
    Chicago: 'By ved sørvestbredden av Michigansjøen i USA.',
    'San Francisco': 'By ved Golden Gate-stredet i California i USA.',
    Seattle: 'Havneby ved Puget Sound i det nordvestlige USA.',
    Boston: 'Hovedstaden i delstaten Massachusetts nordøst i USA.',
    Miami: 'By ved Atlanterhavet sørøst i Florida i USA.',
    'Las Vegas': 'By i Mojaveørkenen i Nevada i USA.',
    Houston: 'Storby i Texas nær Mexicogolfen i USA.',
    Dallas: 'By ved Trinity River nord i Texas i USA.',
    'New Orleans': 'Havneby i Louisiana nær Mississippis utløp i Mexicogolfen.',
    Detroit: 'Industriby i Michigan i USA, ved grensen til Canada.',
    Philadelphia: 'By ved Delawareelva i Pennsylvania i USA.',
    Atlanta: 'Hovedstad i delstaten Georgia i det sørøstlige USA.',
    Denver: 'By i Colorado i USA, ved foten av Rocky Mountains.',
    'San Diego': 'Kystby i California i USA, like nord for grensen til Mexico.',
    Honolulu: 'Delstatshovedstad på øya Oahu i Hawaii i USA.',
    Toronto: 'Canadas største by ligger ved Ontariosjøen.',
    Montreal: 'By på en øy i St. Lawrence-elva i Québec i Canada.',
    Vancouver: 'Havneby på Canadas vestkyst, rett nord for grensen til USA.',
    Calgary: 'By i Alberta i Canada, øst for Rocky Mountains.',
    Manchester: 'Industriby øst for Liverpool i Nordvest-England.',
    Liverpool: 'Havneby ved utløpet av Mersey i Nordvest-England.',
    Birmingham: 'Storby i Midlands i den sentrale delen av England.',
    Edinburgh: 'Skottlands hovedstad ligger ved fjorden Firth of Forth.',
    Glasgow: 'By ved elva Clyde vest i Skottland.',
    Milano: 'By på Posletta i Lombardia i Nord-Italia.',
    Venezia: 'By på øyer i en lagune ved Adriaterhavet i Italia.',
    Firenze: 'By ved elva Arno i Toscana i Italia.',
    Napoli: 'Havneby ved foten av Vesuv i Sør-Italia.',
    Torino: 'By ved elva Po i Piemonte nordvest i Italia.',
    Barcelona: 'By ved Middelhavet i den spanske regionen Catalonia.',
    Sevilla: 'By ved elva Guadalquivir i Andalucía i Sør-Spania.',
    Lyon: 'By der elvene Rhône og Saône møtes i Frankrike.',
    Marseille: 'Fransk havneby ved Middelhavet, øst for Rhône-deltaet.',
    Nice: 'Kystby på den franske rivieraen, nær grensen til Italia.',
    Hamburg: 'Havneby ved elva Elben i Nord-Tyskland.',
    München: 'Hovedstaden i delstaten Bayern i Sør-Tyskland.',
    Frankfurt: 'By ved elva Main i den tyske delstaten Hessen.',
    Köln: 'By ved Rhinen i den vestlige delen av Tyskland.',
    Rotterdam: 'Nederlandsk havneby i deltaområdet der Rhinen og Maas møter Nordsjøen.',
    Antwerpen: 'Belgisk havneby ved elva Schelde.',
    Zurich: 'Sveits’ største by ligger ved nordenden av Zürichsjøen.',
    Geneva: 'Sveitsisk by der Rhône renner ut av Genèvesjøen.',
    'St. Petersburg': 'Russisk by ved utløpet av Neva innerst i Finskebukta.',
    Istanbul: 'Tyrkisk by på begge sider av Bosporos, i Europa og Asia.',
    Izmir: 'Tyrkisk havneby ved Egeerhavet.',
    Bergen: 'By på Vestlandet mellom Byfjorden og de sju fjell.',
    Trondheim: 'By der Nidelva munner ut i Trondheimsfjorden.',
    Stavanger: 'Kystby i Rogaland ved nordenden av Jæren.',
    Göteborg: 'Havneby ved utløpet av Göta älv på Sveriges vestkyst.',
    Malmö: 'Svensk by ved Øresund, rett overfor København.',
    Sydney: 'Havneby på Australias østkyst, kjent for operahuset.',
    Melbourne: 'By ved Port Phillip-bukta i delstaten Victoria sørøst i Australia.',
    Brisbane: 'Hovedstad i delstaten Queensland på Australias østkyst.',
    Perth: 'By ved Indiahavet på vestkysten av Australia.',
    Auckland: 'By på Nordøya på New Zealand, mellom to havner.',
    Christchurch: 'By på østkysten av Sørøya på New Zealand.',
    'São Paulo': 'Brasils største by ligger på en høyslette innenfor atlanterhavskysten.',
    'Rio de Janeiro': 'Kystby i Brasil ved Guanabarabukta, kjent for Sukkertoppen.',
    Salvador: 'Hovedstad i delstaten Bahia på østkysten av Brasil.',
    Medellín: 'Colombiansk by i en dal i Andesfjellene.',
    Cartagena: 'Colombiansk havneby ved Det karibiske hav.',
    Valparaíso: 'Havneby ved Stillehavet vest for Santiago i Chile.',
    Johannesburg: 'Storby på høysletta nordøst i Sør-Afrika, sør for Pretoria.',
    Lagos: 'By ved en lagune på kysten av Nigeria, ved Guineabukta.',
    Alexandria: 'Egyptisk havneby ved Middelhavet, vest for Nildeltaet.',
    Casablanca: 'Marokkansk havneby ved Atlanterhavet, sørvest for Rabat.',
    Marrakech: 'By ved foten av Atlasfjellene i Marokko.',
    Durban: 'Sørafrikansk havneby ved Indiahavet.',
    'Dar es Salaam': 'Havneby ved Indiahavet på kysten av Tanzania.',
    Mumbai: 'Indisk storby ved Arabiahavet på vestkysten av India.',
    Kolkata: 'By ved en sidearm av Ganges i det østlige India.',
    Chennai: 'By ved Bengalbukta på sørøstkysten av India.',
    Bengaluru: 'By på Deccanplatået sør i India.',
    Shanghai: 'Kinesisk storby ved Yangtzes utløp i Øst-Kinahavet.',
    'Hong Kong': 'Kinesisk særadministrativ region ved munningen av Perleelva.',
    Guangzhou: 'By ved Perleelva i Sør-Kina, nordvest for Hongkong.',
    'Xi’an': 'Kinesisk by ved det østlige utgangspunktet for Silkeveien.',
    Osaka: 'Japansk havneby på Honshu, sørvest for Kyoto.',
    Kyoto: 'Tidligere keiserby i Japan, i innlandet på øya Honshu.',
    Yokohama: 'Japansk havneby ved Tokyobukta, sør for Tokyo.',
    Busan: 'Havneby ved Koreastredet sørøst i Sør-Korea.',
    'Ho Chi Minh-byen': 'By i Sør-Vietnam like nord for Mekongdeltaet, tidligere kalt Saigon.',
    Dubai: 'By ved Persiabukta i De forente arabiske emirater.',
    Jeddah: 'Havneby ved Rødehavet på vestkysten av Saudi-Arabia.',
    Mekka: 'Pilegrimsby i Saudi-Arabia, i innlandet øst for Jeddah.',
    Karachi: 'Pakistansk havneby ved Arabiahavet, vest for Indusdeltaet.',
    Lahore: 'By i den pakistanske delen av Punjab, nær grensen til India.',
    Agra: 'Indisk by ved elva Yamuna, kjent for Taj Mahal.',
  },
  rivers: {
    Amazonas: 'Verdens mest vannrike elv renner østover gjennom regnskogen i Sør-Amerika.',
    Jordan: 'Renner fra Genesaretsjøen sørover til Dødehavet.',
    Mississippi: 'Renner fra Minnesota i nord til Mexicogolfen i sør.',
    Nilen: 'Renner nordover gjennom Sudan og Egypt til Middelhavet.',
    'Rio Grande': 'Danner en del av grensen mellom USA og Mexico.',
    Eufrat: 'Renner fra Tyrkia gjennom Syria og møter Tigris i Sør-Irak.',
    Tigris: 'Renner gjennom Bagdad og møter Eufrat i Sør-Irak.',
  },
  mountains: {
    Halti: 'Finlands høyeste punkt ligger i fjellsiden, mens toppen ligger i Norge.',
    Everest: 'Verdens høyeste fjell over havet ligger på grensen mellom Nepal og Kina.',
    Matterhorn: 'Markant fjelltopp i Alpene på grensen mellom Sveits og Italia.',
    'Mont Blanc': 'Alpenes høyeste fjell ligger ved grensen mellom Frankrike og Italia.',
    'Mauna Kea': 'Vulkan på Hawaii som rager over ti kilometer over havbunnen.',
    Chimborazo: 'Fjell i Ecuador med toppen som ligger lengst fra jordas sentrum.',
    Pinatubo: 'Et stort vulkanutbrudd her på Filippinene i 1991 kjølte klimaet midlertidig.',
    Tambora: 'Vulkan på Sumbawa i Indonesia med et voldsomt utbrudd i 1815.',
  },
  ranges: {
    Appalachene: 'Fjellkjede i det østlige Nord-Amerika, fra Canada til det sørlige USA.',
    Dinarene: 'Fjellkjede langs østsiden av Adriaterhavet på Balkan.',
  },
  deserts: { Sahara: 'Verdens største varme ørken strekker seg tvers over Nord-Afrika.' },
  lakes: {
    'Great Salt Lake': 'Saltsjø i delstaten Utah i det vestlige USA.',
    Tanganyika: 'Afrikas dypeste innsjø ligger i Riftdalen i Øst-Afrika.',
    Titicaca: 'Høytliggende innsjø i Andesfjellene på grensen mellom Peru og Bolivia.',
    Dødehavet: 'Saltsjø mellom Jordan, Israel og Vestbredden, mer enn 400 meter under havnivå.',
  },
  islands: {
    Sardinia: 'Italiensk øy i Middelhavet, like sør for Korsika.',
    Krim: 'Ukrainsk halvøy ved Svartehavet, okkupert av Russland siden 2014.',
    Yucatan: 'Halvøy i Mexico, Belize og Guatemala med mange spor etter mayakulturen.',
  },
  regions: {
    Polynesia: 'Øyregion i Stillehavet mellom Hawaii, New Zealand og Påskeøya.',
    Mesopotamia: 'Historisk region mellom elvene Eufrat og Tigris i Midtøsten.',
    Levanten: 'Historisk navn på området langs østkysten av Middelhavet.',
    Vestbredden: 'Palestinsk område vest for Jordanelva.',
    Antarktis: 'Isdekket kontinent rundt Sørpolen.',
    Arktis: 'Området rundt Nordpolen, med Polhavet og landområdene omkring.',
    'Dronning Mauds land': 'Norsk kravområde i Antarktis sør for Atlanterhavet.',
  },
  straits: {
    Hormuz: 'Smalt stred mellom Iran og Oman som forbinder Persiabukta og Omanbukta.',
    'Kapp det gode håp': 'Odde på Kapphalvøya sør for Cape Town i Sør-Afrika.',
    'Kapp Horn': 'Kapp på en øy sør for Ildlandet, ytterst i det sørlige Chile.',
    Malakkastredet: 'Viktig skipsled mellom Sumatra og Malayahalvøya i Sørøst-Asia.',
  },
  landmarks: {
    'Big Ben': 'Den store klokken i Elizabeth Tower ved parlamentet i London.',
    Eiffeltårnet: 'Jerntårn ved Seinen i Paris, bygd til verdensutstillingen i 1889.',
    'Hagia Sofia': 'Tidligere kirke og museum som nå er moské i Istanbul.',
    'Taj Mahal': 'Mausoleum i hvit marmor ved elva Yamuna i Agra i India.',
  },
  nature: {
    'Grand Canyon': 'Dypt elvegjel som Coloradoelva har gravd ut i Arizona i USA.',
    Uluru: 'Stor rød sandsteinsformasjon i det sentrale Australia.',
    Jostedalsbreen: 'Stor platåbre i Vestland, den største isbreen på det europeiske fastlandet.',
  },
  'place:Norge': {
    Nordkapp: 'Bratt klippe på Magerøya i Finnmark, like sør for Knivskjellodden.',
    Lindesnes: 'Her ligger det sørligste punktet på det norske fastlandet.',
    Besseggen: 'Smal fjellrygg mellom innsjøene Gjende og Bessvatnet i Jotunheimen.',
    Gaustatoppen: 'Fjell på 1 883 meter sørøst for Rjukan i Telemark.',
    Rjukan: 'Industriby i Telemark ved foten av Gaustatoppen.',
    Saltstraumen: 'Kraftig tidevannsstrøm i et trangt sund sørøst for Bodø.',
    Senja: 'Stor øy i Troms med bratte fjell og en kyst med mange fjorder.',
    Sandnes: 'By i Rogaland som har vokst sammen med Stavanger.',
    Fredrikstad: 'By ved Glommas utløp i Østfold, kjent for den befestede gamlebyen.',
    Sarpsborg: 'By ved Sarpsfossen i Glomma i Østfold.',
    Porsgrunn: 'Industriby i Telemark ved utløpet av Skiensvassdraget.',
    Skien: 'By i Telemark ved starten av Telemarkskanalen.',
    Rondane: 'Fjellområde i Innlandet med Norges første nasjonalpark.',
  },
  historical: {
    'Assyriske riket': 'Oldtidsrike med kjerneområde langs Tigris i dagens Nord-Irak.',
    Babylonia: 'Oldtidsrike rundt byen Babylon ved Eufrat i dagens Irak.',
    Bysants: 'By ved Bosporos som senere fikk navnet Konstantinopel og i dag heter Istanbul.',
    Kartago: 'Fønikisk bystat ved dagens Tunis som kjempet mot Roma i punerkrigene.',
    'Osmanske riket': 'Rike med Istanbul som hovedstad fra 1453 og områder i Europa, Asia og Afrika.',
    Preussen: 'Tidligere stat ved Østersjøen med historiske røtter rundt Königsberg.',
  },
};
const cityCountry = new Map(cities.map(c => [c.name, countryByCode.get(c.countryCode.toLowerCase())]));
const placeNotes = new Map(places.map(p => [p.place, p.explanation]));
for (const t of additions) placeNotes.set(t.name, t.explanation);
const stateAreas = {
  'i New England': ['Connecticut', 'Maine', 'Massachusetts', 'New Hampshire', 'Rhode Island', 'Vermont'],
  'nordøst i USA': ['New Jersey', 'New York', 'Pennsylvania'],
  'i Midtvesten': ['Illinois', 'Indiana', 'Iowa', 'Kansas', 'Michigan', 'Minnesota', 'Missouri',
    'Nebraska', 'North Dakota', 'Ohio', 'South Dakota', 'Wisconsin'],
  'øst i USA': ['Delaware', 'Maryland', 'Virginia', 'West Virginia'],
  'sørøst i USA': ['Alabama', 'Arkansas', 'Florida', 'Georgia', 'Kentucky', 'Louisiana',
    'Mississippi', 'North Carolina', 'South Carolina', 'Tennessee'],
  'sør i USA': ['Oklahoma', 'Texas'],
  'vest i USA': ['Arizona', 'Colorado', 'Idaho', 'Montana', 'Nevada', 'New Mexico', 'Utah', 'Wyoming'],
  'på USAs vestkyst': ['California', 'Oregon', 'Washington'],
  'nordvest i Nord-Amerika': ['Alaska'],
  'i Stillehavet': ['Hawaii'],
};
const stateArea = new Map(Object.entries(stateAreas).flatMap(([area, states]) => states.map(s => [s, area])));
function describe(category, name) {
  if (category === 'states') {
    assert(stateCapitals[name]?.name && stateArea.has(name), 'Check US state: ' + name);
    return 'Delstat ' + stateArea.get(name) + ' med ' + stateCapitals[name].name + ' som hovedstad.';
  }
  if (notes[category]?.[name]) return notes[category][name];
  if (category === 'flags' || category === 'countries') return countryDescription(name);
  if (category === 'capitals') return capitalDescription(name);
  if (category === 'cities') {
    const country = cityCountry.get(name);
    if (country) return 'By ' + (islandStates.has(country) ? 'på ' : 'i ') + country + '.';
  }
  const note = placeNotes.get(name);
  assert(note && !note.includes(';'), 'Check description: ' + name);
  return note.trim().replace(/([^.!?])$/, '$1.');
}

// Follow the same seed order and level codes as mapwiz-live.js. levelIndex
// stays tied to the source tuple even if a display name or category changes.
assert(typeof seed.values === 'string' && seed.values.length === seed.ids.length &&
  /^[012]+$/.test(seed.values), 'Invalid MapWiz level seed');
const source = seed.ids.map((tuple, levelIndex) => {
  const [type, label, lat, lon] = JSON.parse(tuple);
  const category = ['Alaska', 'Florida', 'Hawaii'].includes(label) ? 'states' : type;
  const name = category === 'states' ? label.replace(/^Delstaten /, '') : label;
  const level = levels[seed.values[levelIndex]];
  const id = category + ':' + name;
  const target = { id, name, lat, lon, category, level, levelIndex, geo: seed.geo[levelIndex], description: category === 'flags' ? describe(category, name) : (seed.added?.[tuple]?.explanation || describe(category, name)), ...centres.get(name) };
  assert(Number.isFinite(target.lat) && Math.abs(target.lat) <= 90, id);
  assert(Number.isFinite(target.lon) && Math.abs(target.lon) <= 180, id);
  if (category === 'flags') {
    target.flagCode = countryByName.get(name).flagCode;
    target.flag = symbols[target.flagCode];
    assert(target.flag && fs.existsSync(path.join(root, target.flag)), 'Missing local flag: ' + name);
  }
  return target;
});
assert.equal(source.filter(t => t.category === 'states').length, 50, 'Expected all 50 US states');
const named = source.filter(t => t.flag).map(({ name, lat, lon, level, levelIndex, description, geo }) =>
  ({ id: 'countries:' + name, name, lat, lon, category: 'countries', level, levelIndex, description, geo }));
const targets = [...source, ...named];
const counts = Object.fromEntries(levels.map(level => [level, targets.filter(t => t.level === level).length]));
assert.equal(new Set(targets.map(t => t.id)).size, targets.length, 'Duplicate globe IDs');
const json = '[\n' + targets.map(t => JSON.stringify(t)).join(',\n') + '\n]\n';
if (process.argv.includes('--check')) {
  assert(fs.readFileSync(output, 'utf8').replace(/\r\n/g, '\n') === json, 'Run node scripts/build-globe-quiz-targets.cjs');
} else {
  fs.mkdirSync(path.dirname(output), { recursive: true });
  fs.writeFileSync(output, json);
}
console.log(JSON.stringify({ counts, total: targets.length, bytes: Buffer.byteLength(json) }));

