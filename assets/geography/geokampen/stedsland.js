/* Hvilket land et sted ligger i, til fasiten. De fleste stedene slås opp med landgrensene på globusen.
   Steder som ligger i flere land, på en grense eller i et omstridt område, står i lista under. */
import { iForm, km } from './klode.js?v=6';
const rens = t => String(t).toLowerCase().replace(/\s*\([^)]*\)/g, '').replace(/[’ʻ]/g, "'").trim();
// Navn | navn: teksten som vises etter navnet. «–» betyr at stedet ikke ligger i et land.
const LISTE = `
mount everest | everest: Nepal og Kina
k2: Pakistan og Kina
halti | tanaelva: Norge og Finland
treriksrøysa | treriksrøysa ved goldajávri: Norge, Sverige og Finland
matterhorn: Sveits og Italia
mont blanc: Frankrike og Italia
himalaya: Nepal, India, Kina, Bhutan og Pakistan
karakoram | karakorum: Pakistan, India og Kina
hindu kush: Afghanistan og Pakistan
altai | altaj: Russland, Mongolia, Kina og Kasakhstan
pamir: Tadsjikistan, Kina, Afghanistan og Kirgisistan
tian shan: Kina, Kirgisistan og Kasakhstan
kaukasus: Russland, Georgia, Aserbajdsjan og Armenia
zagrosfjellene: Iran og Irak
iranske platået: Iran, Afghanistan og Pakistan
mongolske platået: Mongolia, Kina og Russland
tibetplatået: Kina, India og Nepal
alpene: fra Frankrike til Slovenia
karpatene: fra Tsjekkia til Romania
dinarene | dinariske alper: fra Slovenia til Albania
pyreneene: Spania, Frankrike og Andorra
den skandinaviske fjellkjeden: Norge, Sverige og Finland
rocky mountains | appalachene | great plains: USA og Canada
andes | andesfjellene: fra Venezuela til Chile
altiplano: Bolivia, Peru, Chile og Argentina
atlas | atlasfjellene: Marokko, Algerie og Tunisia
drakensberg: Sør-Afrika og Lesotho
etiopiske høylandet: Etiopia og Eritrea
donau: fra Tyskland til Romania
donaudeltaet: Romania og Ukraina
rhinen: fra Sveits til Nederland
rhône: Sveits og Frankrike
elbe: Tsjekkia og Tyskland
dnipro: Russland, Belarus og Ukraina
jordan: mellom Israel, Palestina og Jordan
tigris | eufrat: Tyrkia, Syria og Irak
indus: Kina, India og Pakistan
ganges: India og Bangladesh
brahmaputra: Kina, India og Bangladesh
gangesdeltaet | ganges–brahmaputra-deltaet: Bangladesh og India
mekong: fra Kina til Vietnam
amur: Russland og Kina
syr-darja: fra Kirgisistan til Kasakhstan
amu-darja: fra Tadsjikistan til Usbekistan
nilen: fra Uganda til Egypt
hvite nilen: fra Uganda til Sudan
blå nilen: Etiopia og Sudan
niger: fra Guinea til Nigeria
senegal: Mali, Mauritania og Senegal
kongo: DR Kongo, Kongo-Brazzaville og Angola
zambezi: fra Zambia til Mosambik
orange: Lesotho, Sør-Afrika og Namibia
rio grande | colorado: USA og Mexico
yukon | saint lawrence: Canada og USA
amazonas: Peru, Colombia og Brasil
orinoco: Venezuela og Colombia
paraná: Brasil, Paraguay og Argentina
superior | lake superior | huronsjøen | eriesjøen | ontariosjøen | de store sjøene | niagara | niagarafallene: Canada og USA
genfersjøen: Sveits og Frankrike
bodensjøen: Tyskland, Sveits og Østerrike
dødehavet: Israel, Jordan og Palestina
kaspihavet | kaspiske hav: Russland, Kasakhstan, Turkmenistan, Iran og Aserbajdsjan
aralsjøen: Kasakhstan og Usbekistan
victoriasjøen: Tanzania, Uganda og Kenya
tanganyika | tanganyikasjøen: Tanzania, DR Kongo, Burundi og Zambia
malawisjøen: Malawi, Mosambik og Tanzania
turkanasjøen: Kenya og Etiopia
tsjadsjøen: Tsjad, Kamerun, Nigeria og Niger
nassersjøen: Egypt og Sudan
titicaca | titicacasjøen: Peru og Bolivia
iguazu | iguazufallene: Argentina og Brasil
itaipúdammen: Brasil og Paraguay
victoriafallene: Zambia og Zimbabwe
det patagonske isfeltet | patagonia | ildlandet: Chile og Argentina
pampas: Argentina og Uruguay
kalahari: Botswana, Namibia og Sør-Afrika
gobi: Mongolia og Kina
sahara: Nord-Afrika
sahel: fra Senegal til Sudan
riftdalen: Øst-Afrika
nubia: Egypt og Sudan
afrikas horn: Somalia, Etiopia, Djibouti og Eritrea
borneo: Indonesia, Malaysia og Brunei
ny-guinea: Papua Ny-Guinea og Indonesia
bikiniatollen: Marshalløyene
diomedeøyene | diomedeøyene i beringstredet: Russland og USA
korea: Nord-Korea og Sør-Korea
kinshasa og brazzaville: DR Kongo og Kongo-Brazzaville
kashmir: India, Pakistan og Kina
kurdistan: Tyrkia, Irak, Iran og Syria
mesopotamia: Irak og Syria
den fruktbare halvmåne | levanten: Midtøsten
indokina: Vietnam, Laos og Kambodsja
benelux: Belgia, Nederland og Luxemburg
baltikum: Estland, Latvia og Litauen
iberiske halvøy | den iberiske halvøy: Spania og Portugal
krim: Ukraina, okkupert av Russland
jerusalem: Israel og Palestina
klippemoskeen | klagemuren: Jerusalem
petersplassen: Vatikanstaten
gibraltar: Storbritannia
guantánamo bay: Cuba
shenzhen: Kina
cayenne: Fransk Guyana, Frankrike
funafuti: Tuvalu
surtsey: Island
stromboli: Italia
krakatau: Indonesia
hawaii | aleutene | honolulu: USA
fundybukta: Canada
ekofisk: Norge
seylon: i dag Sri Lanka
persia: i dag Iran
burma: i dag Myanmar
siam: i dag Thailand
zaire: i dag DR Kongo
babylonia | assyriske riket: i dag Irak
konstantinopel | bysants: i dag Istanbul i Tyrkia
osmanske riket: i dag Tyrkia
preussen: i dag Tyskland, Polen og Russland
store barriererev | great barrier reef: Australia
bab el-mandeb: mellom Jemen og Djibouti
hormuz | hormuzstredet: mellom Iran og Oman
beringstredet: mellom Russland og USA
øresund | øresundsbroen | kattegat: mellom Danmark og Sverige
skagerak: mellom Norge og Danmark
bottenvika: mellom Sverige og Finland
doverstredet | engelske kanal | den engelske kanal: mellom Storbritannia og Frankrike
gibraltarstredet: mellom Spania og Marokko
malakkastredet: mellom Malaysia og Indonesia
taiwanstredet: mellom Taiwan og Kina
messinastredet: Italia
sundastredet: Indonesia
bosporus | dardanellene | marmarahavet: Tyrkia
magellanstredet | kapp horn: Chile
kapp agulhas | kapp det gode håp: Sør-Afrika
nordøstpassasjen: nord for Russland
nordvestpassasjen: nord i Canada
sørpolen | dronning mauds land: Antarktis
egeerhavet | adriaterhavet | persiabukta | rødehavet | svartehavet | balkan | karibia | arktis | antarktis | polynesia | vraket av titanic | bermudatriangelet | guineabukta | biscayabukta: –`;
const FAST = new Map(LISTE.trim().split('\n').flatMap(l => { const i = l.indexOf(': '); return l.slice(0, i).split(' | ').map(n => [n, l.slice(i + 2)]); }));
// Områder som ikke er egne land på globusen.
const DEL = { Greenland: ['Grønland', 'Danmark'], 'Faeroe Is.': ['Færøyene', 'Danmark'], 'Fr. Polynesia': ['Fransk Polynesia', 'Frankrike'], 'New Caledonia': ['Ny-Caledonia', 'Frankrike'], Bermuda: ['Bermuda', 'Storbritannia'], 'Falkland Is.': ['Falklandsøyene', 'Storbritannia'], 'Hong Kong': ['', 'Kina'], Macao: ['', 'Kina'], Somaliland: ['', 'Somalia'], 'N. Cyprus': ['', 'Kypros'], 'W. Sahara': ['', 'Vest-Sahara'], Åland: ['Åland', 'Finland'], 'Puerto Rico': ['Puerto Rico', 'USA'], Guam: ['Guam', 'USA'], 'Isle of Man': ['', 'Storbritannia'], Jersey: ['', 'Storbritannia'], Guernsey: ['', 'Storbritannia'], Aruba: ['Aruba', 'Nederland'], Curaçao: ['Curaçao', 'Nederland'], Antarctica: ['', 'Antarktis'] };
const avstand = (f, p, tak) => { let m = tak; f.flater.forEach((r, i) => { const b = f.boks[i]; if (Math.max(b[2] - p.lat, p.lat - b[3]) * 111 > m) return; const L = r[0].ll; for (let j = 0; j < L.length; j += 2) if (Math.abs(L[j + 1] - p.lat) * 111 < m) m = Math.min(m, km(p, { lon: L[j], lat: L[j + 1] })); }); return m; };
// Landet på punktet, eller det nærmeste innen 60 km. Kysten på globusen er litt forenklet.
function vedPunkt(v, p) {
  const alle = [...v.land, ...v.andre], inne = alle.find(f => f.i !== 'VAT' && iForm(f, p.lon, p.lat)); if (inne) return inne;
  let best = null, m = 60; for (const f of alle) { const d = avstand(f, p, m); if (d < m) { m = d; best = f; } } return best;
}
/* Gir { navn, land }: navnet med landet bak, og landene som kan merkes på kartet.
   Står landet alt i navnet, er navnet uendret. `elv` skiller elva Jordan fra landet Jordan. */
export function landFor(v, sted, p, elv = false) {
  const n = String(sted || ''), kort = n.replace(/\s*\([^)]*\)/g, ''), gi = (navn, land = []) => ({ navn, land: land.filter(Boolean) });
  // Delstaten Georgia ligger i USA, ikke i landet Georgia.
  const eget = !elv && v.navn.get(n); if (eget && (eget.i === 'VAT' || !v.land.some(l => l !== eget && iForm(l, p?.lon, p?.lat)))) return gi(n, [eget]);
  const fast = FAST.get(rens(n)); if (fast === '–') return gi(n);
  if (fast) {
    let t = fast.replace('Fransk Guyana, ', ''); const land = []; for (const l of [...v.land].sort((a, b) => b.n.length - a.n.length)) if (t.includes(l.n)) { land.push(l); t = t.replaceAll(l.n, '¤'); }
    return /^¤$/.test(t) || /^[\wÆØÅæøå-]+$/.test(t) || t !== fast && !/¤ /.test(t) && !/ ¤/.test(t) ? gi(n + ', ' + fast, land) : gi(kort + ' (' + fast + ')', /^(fra|nord|i dag) /.test(fast) ? [] : /okkupert/.test(fast) ? [v.navn.get('Ukraina')] : land);
  }
  const f = p?.lat != null ? vedPunkt(v, p) : null; if (!f) return gi(n);
  if (f.n) return gi(n.includes(f.n) && !v.navn.has(n) ? n : n + ', ' + f.n, [f]);
  const [del, stat] = DEL[f.navn] || []; return gi(!stat || n.includes(stat) ? n : n + ', ' + (del && !n.includes(del) ? del : stat));
}
