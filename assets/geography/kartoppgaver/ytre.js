// Kartoppgaver til ytre krefter: nye deloppgaver til oppgavene som finnes, og nye oppgaver.
import { p } from './utsnitt.js?v=k4';

const linje = (kart, ...punkter) => punkter.map(([lo, la]) => p(kart, lo, la));

const raet = [[18, 34], [24, 41], [31, 48], [40, 54], [49, 60], [58, 66], [70, 75], [78, 82]];
const mississippi = {
  id: 'mississippi', alt: 'Relieffkart over Mississippi med svinger, buede innsjøer og buede spor på sletta.', jord: [-91.15, 33.25, 42000],
};
const jurua = {
  id: 'jurua', alt: 'Relieffkart over elva Juruá i Amazonas med mange store svinger.', jord: [-65.797, -4.918, 9500],
};
const sorNorge = {
  id: 'sornorge', alt: 'Relieffkart over Sør-Norge.', jord: [9, 61.2, 500000, 30, 0],
};
const fjordnavn = [
  { tekst: 'Romsdalsfjorden', pos: [27, 9.5], svak: true }, { tekst: 'Sognefjorden', pos: [16, 45], svak: true },
  { tekst: 'Drammensfjorden', pos: [53, 85.5], svak: true }, { tekst: 'Fredrikstad', pos: [73, 96], svak: true },
];
const draper = [[38.21, 18.45], [45.01, 22.3], [39.23, 47.03], [46.21, 44.53]];
const gardermoen = {
  id: 'gardermoen', alt: 'Relieffkart over Romerike med en stor, flat slette ved Gardermoen og mange kløfter i vest.', jord: [11.1, 60.17, 26000, 30, 0], maksZoom: 6,
};
// Bredt kart, så både Oslofjorden, Romerike og Mjøsa er med.
const romerike = {
  id: 'romerike', alt: 'Relieffkart over Østlandet fra Oslofjorden i sør til Mjøsa i nord.', jord: [10.98, 60.14, 120000, 20, 0], maksZoom: 8,
};
const flyplass = kart => ({ pos: p(kart, 11.085, 60.195), navn: '', klasse: 'prikk', tittel: 'Oslo lufthavn' });
const morenebue = [[29, 52], [34, 61], [39, 68], [45, 74.5], [51, 74], [56, 69], [60, 63], [62, 57]];

// Bildet er regnet ut fra ett av punktene. Viftene i kartet viser hvilken vei man ser fra hvert av dem.
const utsikt = (kart, bilde, bildeAlt, jord, steder, riktig, forklaring, prompt, lag = []) => {
  const pins = steder.map(([lengde, bredde]) => p(kart, lengde, bredde)), blikk = i => [...pins[i], steder[i][2], 25];
  return {
    prompt,
    kart: { id: kart, bilde, bildeAlt, jord, jordSkjult: true, alt: 'Satellittkart med tre mulige utsiktspunkter. En vifte viser synsretningen fra hvert av dem.', lag: [...steder.map((_, i) => ({ blikk: blikk(i) })), ...lag] },
    choices: ['A', 'B', 'C'], correct: riktig, kartvalg: pins.map((pos, i) => ({ pos, navn: 'ABC'[i] })),
    fasitlag: [{ blikk: blikk(riktig), riktig: true }],
    answer: forklaring,
  };
};

export const deler = {
  'molen-raet': {
    etter: { 0: [{
      label: 'Finn Raet i terrenget',
      prompt: 'Kartet viser Østfold uten navn. Moss ligger øverst til venstre. Klikk på Raet.',
      kart: { id: 'ostfold', alt: 'Relieffkart over Østfold med kyst, sjøer og smale sprekkedaler.', jord: [10.95, 59.37, 52000, 45, 0], lag: [{ tekst: 'Moss', pos: [23.5, 31], svak: true }] },
      pek: { mal: { linje: raet }, innen: 1.6, navn: 'Raet', bom: 'Se etter en lang, jevn rygg som går på tvers av de smale sprekkedalene.' },
      fasitlag: [{ linje: raet, stiplet: true }, { tekst: 'Raet', pos: [37, 47] }],
      answer: 'Raet går som en bred rygg fra Moss mot sørøst, forbi Sarpsborg og videre mot Halden. Vansjø, nord for ryggen, er demmet opp av den. Isen sto her lenge nok til å bygge opp store mengder stein, grus og sand langs kanten.',
    }] },
  },
  'leira-oxbow': {
    label: 'Kroksjøen ved Leira',
    sist: [{
      label: 'Gamle løp langs Mississippi',
      prompt: 'Klikk på en kroksjø.',
      kart: mississippi,
      pek: {
        mal: [
          { linje: [[41, 19], [38, 11], [31, 10.5], [24, 18], [21.5, 28], [23, 36], [30, 41], [38, 41], [44, 39]] },
          { linje: [[62, 45], [66, 38], [70, 37], [73.5, 43], [73, 50], [69, 55]] },
        ], innen: .9, tips: [
          { flate: [[52, 0], [62, 0], [58, 11], [48, 22], [47, 31], [58, 43], [62, 53], [66, 62], [67, 80], [62, 94], [50, 100], [43, 100], [58, 90], [60, 70], [57, 55], [45, 38], [41, 28], [43, 18], [55, 8]], tekst: 'Dette er elveløpet slik det går nå.' },
        ], bom: 'Se etter en buet innsjø ved siden av elva.' },
      fasitlag: [{ tekst: 'Kroksjø', pos: [26, 25] }, { tekst: 'Kroksjø', pos: [81, 43] }, { tekst: 'Gammelt løp', pos: [36, 83], svak: true }],
      answer: 'De buede innsjøene er gamle elvesvinger som er kuttet av. Du ser også mange tørre, buede spor på sletta. De viser hvor elva har gått før. Hele sletta er bygd opp av sand og leire fra elva.',
    }, {
      label: 'Hvor kommer snarveien?',
      prompt: 'Elva Juruá i Amazonas flytter seg raskt. Klikk der du tror elva snart bryter gjennom og lager en ny kroksjø.',
      kart: jurua,
      pek: {
        mal: [{ flate: [[48, 45], [52, 44], [58, 49], [63.5, 53], [64, 58], [60, 58], [54, 53.5], [47, 50.5]] }, { flate: [[65, 27], [68, 26.5], [70.5, 31], [70.5, 43], [63, 46.5], [65.5, 38]] }],
        innen: .12, tips: [{ flate: [[39, 46], [45.5, 45], [45, 52], [39, 59]], tekst: 'Her er svingen allerede nesten kuttet av.' }],
        bom: 'Se etter en smal landtunge mellom to deler av elva.' },
      fasitlag: [{ flate: [[48.5, 45.5], [52, 44.5], [58, 49], [62.5, 53], [63, 57], [60, 57], [54, 52.5], [48, 49.5]] }, { flate: [[66.8, 29], [68.6, 29], [69, 42], [64, 45], [66.6, 38]] }],
      answer: 'Landtungene i de to markerte svingene er bare et par hundre meter brede. Elva graver i yttersvingene på begge sider. I en flom kan den bryte gjennom og ta den korteste veien. Den gamle svingen blir da en kroksjø. I nærheten ser du flere som er dannet på denne måten.',
    }],
  },
  'to-nedborfelt': {
    sist: [{
      label: 'Fire dråper i fjellet',
      prompt: 'Fire regndråper faller i fjellet. Dra riktig fjord til hver dråpe. Tenk på hvilken dal vannet følger.',
      kart: { ...sorNorge, lag: fjordnavn, maksZoom: 6 },
      plasser: {
        brikker: ['Romsdalsfjorden', 'Fredrikstad', 'Sognefjorden', 'Drammensfjorden'],
        mal: draper.map((pos, i) => ({ pos, navn: String(i + 1), venstre: i === 2 })),
      },
      fasitlag: [{ felt: true }],
      answer: 'Dråpe 1 følger Rauma til Romsdalsfjorden. Dråpe 2 faller bare noen få mil unna, men renner gjennom Gudbrandsdalen, Mjøsa og Glomma til Fredrikstad. Dråpe 3 havner i Lærdalselva og Sognefjorden. Dråpe 4 renner gjennom Valdres til Drammensfjorden. Den gule linja er hovedvannskillet mellom øst og vest.',
    }, {
      label: 'Elva som stjeler vann',
      prompt: 'Lesjaskogsvatnet ligger 611 meter over havet og renner ut i begge ender: vestover i Rauma og østover i Gudbrandsdalslågen. Bruk profilene. Hva vil skje med vannskillet over lang tid?',
      kart: { ...sorNorge, lag: [{ elver: true }], elveprofil: true, alt: 'Relieffkart over Sør-Norge med Rauma og Lågen tegnet inn, og lengdeprofil av begge elvene.' },
      choices: ['Det flytter seg mot øst fordi Rauma er brattere og graver raskere.', 'Det flytter seg mot vest fordi Lågen er lengre og derfor graver mest.', 'Det blir liggende fordi begge elvene starter i samme høyde.'], correct: 0,
      answer: 'Rauma faller 600 meter på under 60 kilometer. Vannet på østsiden trenger rundt 450 kilometer på det samme fallet. Den bratte elva har mer kraft til å grave, og dalen eter seg bakover mot øst. Rauma har allerede tatt over områder som en gang rant mot øst. Slik kan en elv ta over vann fra en annen.',
    }],
  },
  'tre-dalprofiler': {
    sist: [{
      label: 'Tre virkelige daler',
      prompt: 'Trykk på et kart for å se høydeprofilen på tvers av dalen. Dra så riktig navn til hver dal.',
      kart: {
        kol: 3, alt: 'Relieffkart over tre daler i samme målestokk med en linje som viser høydeprofilen.',
        ruter: [{ id: 'd-udal', navn: 'A' }, { id: 'd-canyon', navn: 'B' }, { id: 'd-vdal', navn: 'C' }],
        profil: { r: 0, fra: [38, 86], til: [70, 42], per: [[[38, 86], [70, 42]], [[36, 90], [53, 23]], [[28, 32], [68, 72]]] },
      },
      plasser: { brikker: ['U-dal', 'Canyon', 'V-dal'], mal: [0, 1, 2].map(r => ({ r, tekst: 'Dal ' + 'ABC'[r] })) },
      fasitlag: ['Romsdalen', 'Grand Canyon, USA', 'Salmon River, USA'].map((tekst, r) => ({ r, tekst, pos: [50, 91] })),
      answer: 'A er Romsdalen. Bunnen er flat og bred, og sidene er bratte etter breen. B er Grand Canyon. Harde og myke berglag gir trinn i dalsidene. C er dalen langs Salmon River i Idaho. Der er sidene jevnt skrå helt ned til elva.',
    }],
  },
  'alpine-former-besseggen': {
    sist: [{
      label: 'Hurrungane sett ovenfra',
      prompt: 'Kartet viser Hurrungane i Jotunheimen. Dra landformene til riktig punkt.',
      kart: { id: 'hurrungane', alt: 'Relieffkart over Hurrungane med breer, topper og dype daler.', jord: [7.88, 61.45, 17000, 62, 20], maksZoom: 6 },
      plasser: {
        brikker: ['Tind', 'Botn', 'Egg', 'Hengende dal'],
        mal: [{ pos: [44.3, 41.5], navn: '1' }, { pos: [35, 38], navn: '2', venstre: true }, { pos: [58, 41.3], navn: '3' }, { pos: [63, 84], navn: '4' }],
      },
      answer: '1 er Store Skagastølstind (2 405 moh.). 2 er en botn med en liten sjø i bunnen. 3 er den smale eggen mellom to breer. 4 er munningen av en hengende dal. Hovedbreen i Utladalen gravde dypere enn sidebreen, så sidedalen ender høyt oppe i dalsiden. Der er det ofte fosser.',
    }],
  },
  'innlandsisens-utbredelse': {
    label: 'Isen i Nord-Europa',
    sist: [{
      label: 'Breen som rant ut på sletta',
      prompt: 'Under siste istid rant en stor bre ut av dalen øverst i kartet og ut på Posletta i Italia. Klikk der du mener brefronten lå da breen var på sitt største.',
      kart: { id: 'ivrea', alt: 'Relieffkart over Alpene og Posletta ved Ivrea, med lange rygger ut fra en dalmunning.', jord: [7.9, 45.42, 60000, 45, 330] },
      pek: {
        mal: { linje: morenebue }, innen: 2.2, navn: 'den ytterste morenebuen', tips: [
          { flate: [[42, 22], [47, 24], [57, 34], [68, 43], [66, 48], [56, 42], [43, 28]], tekst: 'Dette er en sidemorene som ble lagt igjen langs siden av breen.' },
          { flate: [[0, 0], [60, 0], [36, 24], [32, 45], [0, 60]], tekst: 'Breen kom ut fra dalen og fortsatte forbi her.' },
        ], bom: 'Se etter en buet rygg ute på sletta.' },
      fasitlag: [{ linje: morenebue, stiplet: true }, { linje: [[43, 25], [50, 31], [58, 38], [66, 45]], stiplet: true }, { tekst: 'Endemorene', pos: [49, 81] }, { tekst: 'Sidemorene', pos: [68, 33] }, { pil: [[31, 14], [46, 52]] }],
      answer: 'Morenene ligger som en stor hestesko rundt området der bretunga lå. Den rette ryggen i nordøst er en sidemorene, over 20 kilometer lang og flere hundre meter høy. Endemorenen lengst ute viser hvor langt breen nådde.',
    }],
  },
};

const formgalleri = (ruter, forklaring, brikker, jord) => ({
  kart: { kol: 3, alt: 'Seks relieffkart med ulike landformer.', ruter: ruter.map((id, i) => ({ id, navn: String(i + 1) })) },
  plasser: { brikker, mal: ruter.map((_, r) => ({ r, tekst: 'Kart ' + (r + 1) })) },
  fasitlag: jord.map((tekst, r) => ({ r, tekst, pos: [50, 91] })),
  answer: forklaring,
});

export const oppgaver = [
  { etter: 'three-processes', oppgave: {
    id: 'hvem-har-formet', title: 'Hvem har formet landskapet?',
    parts: [{
      label: 'Seks landskap',
      prompt: 'Dra det som har formet landskapet, til riktig kart.',
      ...formgalleri(['l-dyner', 'l-karst', 'l-udal', 'l-meander', 'l-vifte', 'l-morene'],
        '1 er sanddyner som vinden har bygd opp. 2 er karst i Sør-Kina: Regnvann har løst opp kalksteinen, og bare tårnene står igjen. 3 er Lauterbrunnen, en U-dal. 4 er Mississippi med svinger og kroksjøer. 5 er vifter i Dødsdalen, der flomvann mister farten ved fjellfoten. 6 er morenebuene rundt sørenden av Gardasjøen.',
        ['Vind', 'Vann som løser opp kalkstein', 'Isbre som har gravd', 'Stor elv på flatt land', 'Flom ut fra trange kløfter', 'Bre som la igjen løsmasser'],
        ['Namib', 'Guilin, Kina', 'Lauterbrunnen, Sveits', 'Mississippi, USA', 'Death Valley, USA', 'Gardasjøen, Italia']),
    }, {
      label: 'Seks til',
      prompt: 'Dra landformen til riktig kart. Én av dem er laget av indre krefter.',
      ...formgalleri(['l-ravine', 'l-fjord', 'l-kaldera', 'l-canyon', 'l-delta', 'l-botn'],
        '1 er raviner på Romerike, gravd av bekker i leire fra havet. 2 er Storfjorden og Geirangerfjorden. 3 er Crater Lake, en kaldera etter en vulkan som raste sammen, altså laget av indre krefter. 4 er Grand Canyon. 5 er Eggemoen ved Hønefoss, et delta som smeltevannet bygde da havet sto høyere. 6 er Lyngsalpene, der små breer har gravd botner i fjellsidene.',
        ['Raviner i leire', 'Fjord', 'Kaldera', 'Canyon', 'Isfrontdelta', 'Botner og tinder'],
        ['Romerike', 'Geiranger', 'Crater Lake, USA', 'Grand Canyon, USA', 'Eggemoen, Ringerike', 'Lyngsalpene']),
    }, {
      label: 'Forklar to av dem',
      prompt: 'Velg ett landskap som er formet av erosjon, og ett som er formet av avsetning. Forklar hvordan hvert av dem har blitt til, og pek på det i kartet som viser det.',
      kart: { kol: 3, alt: 'Seks relieffkart med ulike landformer.', ruter: [['l-dyner', 'Sanddyner'], ['l-karst', 'Karst'], ['l-udal', 'U-dal'], ['l-canyon', 'Canyon'], ['l-vifte', 'Vifter'], ['l-morene', 'Morener']].map(([id, navn]) => ({ id, navn })) },
      sjekk: ['Erosjon: U-dal, canyon eller karst. Avsetning: dyner, vifter eller morener.', 'Du sa hva som fraktet materialet: vann, is eller vind.', 'Du forklarte hvorfor materialet ble tatt med eller lagt igjen, for eksempel at farten endret seg.', 'Du brukte et trekk i kartet: bratte sider, flat bunn, vifteform eller buede rygger.'],
    }],
  } },
  { etter: 'tre-dalprofiler', oppgave: {
    id: 'hvor-star-du', title: 'Hvor står du?',
    parts: [{ label: 'En spiss topp', ...utsikt('s-zermatt', 'matterhorn', 'Utsikt mot en spiss, pyramideformet fjelltopp. Foran ligger brune lier, med en bre til venstre og grønne skråninger til høyre.', [7.66, 45.976, 9000, 68, 262],
      [[7.75, 46.032, 228], [7.785, 45.984, 262], [7.638, 45.932, 17]], 1,
      'B. Bare derfra har du breen til venstre og de grønne skråningene til høyre. Toppen er Matterhorn. Breer har gravd fra flere sider av fjellet, og en spiss tind har blitt stående igjen.',
      'De gule viftene i kartet viser hvilken vei du ser fra hvert punkt. Alle ser mot den spisse toppen. Hvor står du når den ser ut som på bildet?',
      [{ tekst: '▲ Toppen', pos: p('s-zermatt', 7.6585, 45.9764) }]) },
    { label: 'En smal arm av havet', ...utsikt('s-geiranger', 'geiranger', 'Utsikt ned mot en smal fjord som svinger mellom høye, bratte fjell.', [7.15, 62.11, 14000, 65, 284],
      [[6.915, 62.1, 42], [7.015, 62.04, 95], [7.262, 62.103, 284]], 2,
      'C. Vi ser vestover langs Geirangerfjorden. Fra A ville du sett den brede hovedfjorden. Fjorden er en U-dal som isen gravde dypt under havnivå. Da isen smeltet, strømmet havet inn.',
      'Du ser en smal fjord som svinger bort mellom fjellene. Hvor står du? De gule viftene viser hvilken vei du ser fra hvert punkt.') },
    { label: 'Vifter ved fjellfoten', ...utsikt('s-dodsdalen', 'dodsdalen', 'Utsikt over en flat, lys dalbunn mot en tørr fjellkjede der vifteformede avsetninger brer seg ut fra kløftene.', [-116.95, 36.2, 24000, 66, 275],
      [[-117.0, 36.265, 112], [-116.86, 36.29, 176], [-116.70, 36.18, 275]], 2,
      'C. Vi ser mot vest over Dødsdalen i California. Viftene ligger på vestsiden av dalen. Sjeldne, kraftige regnskyll sender vann og stein ut gjennom kløftene. Når flommen når den flate dalbunnen, sprer vannet seg, mister fart og legger fra seg grus og sand.',
      'Du ser over en flat, hvit dalbunn. På andre siden brer grus og sand seg ut fra fjellene i vifter. Hvor står du?') },
    { label: 'Trinn i dalsiden', ...utsikt('s-canyon', 'grandcanyon', 'Utsikt ned i en stor kløft med røde og lyse berglag som danner trinn. En lang, rett sidekløft går bort fra deg.', [-112.1, 36.1, 16000, 66, 35],
      [[-112.13, 36.055, 35], [-112.03, 36.045, 300], [-112.205, 36.155, 175]], 0,
      'A. Vi ser mot nordøst, rett inn i en sidekløft i Grand Canyon. Coloradoelva har skåret seg ned mens landet ble hevet. Harde berglag danner stup, mens mykere lag gir slakere skråninger. Derfor blir dalsidene til trinn.',
      'Midt på bildet går det en lang, rett kløft bort fra deg. Hvor står du?') },
    { label: 'Flat bunn og stupbratte sider', ...utsikt('s-udal', 'lauterbrunnen', 'Utsikt innover en dal med flat, grønn bunn og svært bratte fjellsider.', [7.905, 46.58, 11000, 66, 187],
      [[7.876, 46.567, 285], [7.913, 46.612, 187], [7.94, 46.585, 120]], 1,
      'B. Vi ser mot sør, inn i Lauterbrunnen i Sveits. Under istidene fylte en bre hele dalen og gravde både nedover og til sidene. Derfor ble det en U-dal. Løsmasser har senere fylt bunnen og gjort den flat.',
      'Du ser innover en dal med flat, grønn bunn. Hvor står du?') }],
  } },
  { etter: 'marine-limit', oppgave: {
    id: 'gardermoen', title: 'Da havet nådde Gardermoen',
    parts: [{
      label: 'Hev havet',
      prompt: 'Da iskanten lå ved Gardermoen for omtrent 11 000 år siden, sto havet rundt 205 meter høyere i terrenget enn i dag. Dra havnivået dit og zoom inn på flyplassen. Hva var sletta der da?',
      kart: { ...romerike, hav: { min: 0, maks: 240, start: 0, steg: 1 }, punkter: [flyplass('romerike')], lag: [{ tekst: 'Gardermoen', pos: p('romerike', 11.085, 60.235), svak: true }, { tekst: 'Oslo', pos: p('romerike', 10.76, 59.94), svak: true }, { tekst: 'Mjøsa', pos: p('romerike', 11.21, 60.5), svak: true }] },
      choices: ['Et delta der smeltevannselver bygde seg ut i havet', 'En øy av fast fjell', 'En dyp fjordbunn der det samlet seg leire'], correct: 0,
      answer: 'Sletta lå omtrent i havnivå. Smeltevannet kom ut fra isen med store mengder sand og grus og bygde et delta helt opp til vannflaten. Derfor er overflaten så flat. Da landet hevet seg, ble deltaet liggende tørt.',
    }, {
      label: 'Hvor havnet leira?',
      prompt: 'Sand og grus ble lagt igjen ved iskanten. Hvor havnet de fineste partiklene? Klikk i kartet.',
      kart: { ...gardermoen, hav: { min: 0, maks: 240, start: 205, steg: 1 } },
      pek: { mal: { hoyde: [0, 178] }, innen: 0, tips: [], bom: 'Leire synker bare til bunns på dypt, stille vann.' },
      answer: 'De fine partiklene svevde lenge i vannet og sank til bunns lenger ute, der fjorden var dyp og rolig. Der ligger det tykke lag av leire i dag.',
    }, {
      label: 'Kløftene i vest',
      prompt: 'Zoom inn på de grønne områdene sørvest for flyplassen. De er fulle av små, forgreinede kløfter, mens sletta er nesten uten. Hvorfor?',
      kart: gardermoen,
      sjekk: ['Kløftene kalles raviner. De er gravd av små bekker etter at landet hevet seg.', 'Leira er tett, så regnvann renner av på overflaten og graver.', 'På sletta synker regnvannet ned i sand og grus. Derfor er det få bekker der.', 'Raviner i leire kan gi skred, særlig der det finnes kvikkleire.'],
    }, {
      label: 'Is som ble begravd',
      prompt: 'Da isen trakk seg tilbake, løsnet store klumper fra iskanten. Smeltevannet dekket dem med sand og grus. Hva skjedde i det gule området da klumpene smeltet under sanda?',
      kart: { ...gardermoen, lag: [{ flate: [[53, 13], [66, 12], [68, 30], [70, 60], [56, 64], [54, 32]], farge: '#ffd84d' }] },
      choices: ['Sanda sank ned, og det ble groper som senere fikk små innsjøer.', 'Sanda ble presset opp i høye rygger.', 'Sanda ble liggende helt flat.'], correct: 0,
      answer: 'Da isen under sanda smeltet, ble det tomrom, og bakken sank ned. Slik kan is forme landskapet lenge etter at breen er borte. Zoom inn, så ser du innsjøene i gropene.',
    }],
  } },
];
