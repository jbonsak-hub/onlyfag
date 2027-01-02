// Kartoppgaver til ytre krefter: nye deloppgaver til oppgavene som finnes, og nye oppgaver.
import { p } from './utsnitt.js?v=k9';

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
  id: 'gardermoen', alt: 'Relieffkart over Romerike med en stor, flat slette ved Gardermoen og mange kløfter i vest.', jord: [11.1, 60.17, 26000, 30, 0],
};
// Bredt kart, så både Oslofjorden, Romerike og Mjøsa er med.
const romerike = {
  id: 'romerike', alt: 'Relieffkart over Østlandet fra Oslofjorden i sør til Mjøsa i nord.', jord: [10.98, 60.14, 120000, 20, 0], maksZoom: 8,
};
const flyplass = kart => ({ pos: p(kart, 11.085, 60.195), navn: '', klasse: 'prikk', tittel: 'Oslo lufthavn' });
const morenebue = [[29, 52], [34, 61], [39, 68], [45, 74.5], [51, 74], [56, 69], [60, 63], [62, 57]];

// Bildet er regnet ut fra ett av punktene. De gule feltene i kartet viser hva man ser fra hvert av dem.
const utsikt = (kart, bilde, intro, bildeAlt, jord, steder, riktig, forklaring, prompt, lag = []) => {
  const pins = steder.map(([lengde, bredde]) => p(kart, lengde, bredde)), blikk = i => [...pins[i], steder[i][2], 27];
  return {
    prompt,
    kart: { id: kart, bilde, intro: [1000, intro], bildeAlt, jord, jordSkjult: true, alt: 'Kart med tre mulige utsiktspunkter. Et gult felt viser hva man ser fra hvert av dem.', lag: [...steder.map((_, i) => ({ blikk: blikk(i) })), ...lag] },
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
      prompt: 'Her svinger Mississippi seg over ei flat slette. Klikk på en kroksjø.',
      kart: mississippi,
      pek: {
        // Alle gamle svinger med vann i. Bredden er målt i kartet.
        mal: [
          { linje: [[41, 19], [38, 11], [31, 10.5], [24, 18], [21.5, 28], [23, 36], [30, 41], [38, 41], [44, 39]] },
          { linje: [[27.3, 14.8], [31, 14], [35, 15.7], [38.5, 17.4]] },
          { linje: [[63.5, 41], [67, 37.5], [71, 38], [73.5, 43], [73, 50], [69.5, 55]] },
          { linje: [[40, 0], [40.4, 3.5], [43, 7], [47, 9], [51, 8.8], [54.5, 7.5]] },
          { linje: [[59.5, 80.6], [55, 82], [51.5, 82], [45.5, 80.6], [42, 82.7], [38.7, 88.5], [39, 93.5], [43, 97.3]] },
          { linje: [[64.7, 97.5], [68.5, 96.3], [72, 96.7], [74.8, 99.5]] },
          { linje: [[40, 64.5], [43.7, 66.7]] }, { linje: [[41, 68.7], [38.2, 72], [38, 77.7]] },
        ], innen: .9, tips: [
          { flate: [[51, 47.5], [54, 50], [56, 56], [53, 57], [50.5, 52]], tekst: 'Denne innsjøen er nesten rett. En kroksjø er bøyd, omtrent som en hestesko.' },
          { flate: [[78, 58], [83, 66], [82, 73], [77, 79], [69, 84], [68, 80], [76, 72], [78, 66]], tekst: 'Her har elva gått før, men svingen er tørr nå. En kroksjø har vann.' },
          { flate: [[83, 87], [90, 86], [95, 92], [94.5, 100], [81, 100], [80.5, 93]], tekst: 'Her har elva gått før, men svingen er tørr nå. En kroksjø har vann.' },
          { flate: [[52, 0], [68, 0], [64, 10], [53, 22], [47.5, 29], [58, 43], [64, 47], [63, 58], [66, 68], [66, 80], [62, 94], [50, 100], [45, 100], [58, 88], [61, 72], [57, 55], [45, 38], [41.5, 28], [43, 20], [55, 8]], tekst: 'Dette er elveløpet slik det går nå.' },
        ], bom: 'Se etter en buet innsjø ved siden av elva.' },
      fasitlag: [{ tekst: 'Kroksjø', pos: [26, 25] }, { tekst: 'Kroksjø', pos: [81, 43] }, { tekst: 'Kroksjø', pos: [33, 88] }],
      answer: 'De buede innsjøene er gamle elvesvinger som er kuttet av. Du ser også mange tørre, buede spor på sletta. De viser hvor elva har gått før. Hele sletta er bygd opp av sand og leire fra elva.',
    }, {
      label: 'Hvor kommer snarveien?',
      prompt: 'Elva Juruá flytter seg raskt. Klikk der du tror den snart bryter gjennom og lager en ny kroksjø.',
      kart: jurua,
      pek: {
        mal: [{ flate: [[48, 45], [52, 44], [58, 49], [63.5, 53], [64, 58], [60, 58], [54, 53.5], [47, 50.5]] }, { flate: [[65, 27], [68, 26.5], [70.5, 31], [70.5, 43], [63, 46.5], [65.5, 38]] }, { flate: [[36, 72.5], [39, 71.8], [44.2, 72.5], [43.8, 79], [41.5, 82.3], [39.7, 81], [39, 79.5], [36, 79.5]] }],
        innen: .12, tips: [
          { flate: [[39, 46], [45.5, 45], [45, 52], [43, 59], [39, 59]], tekst: 'Her har elva alt brutt gjennom. Finn et sted der det ikke har skjedd ennå.' },
          { flate: [[92.5, 6.5], [99.5, 11], [99.5, 17], [86, 16.5], [86, 14]], tekst: 'Godt tenkt, men her er landtunga bredere.' },
        ],
        bom: 'Se etter en smal landtunge mellom to deler av elva.' },
      fasitlag: [{ flate: [[48.5, 45.5], [52, 44.5], [58, 49], [62.5, 53], [63, 57], [60, 57], [54, 52.5], [48, 49.5]] }, { flate: [[66.8, 29], [68.6, 29], [69, 42], [64, 45], [66.6, 38]] }, { flate: [[37, 74], [39.5, 74.5], [42.5, 74.5], [42.3, 78.5], [41.3, 80.5], [40.4, 79.5], [39.8, 76.5], [37.2, 77]] }],
      answer: 'Landtungene i de markerte svingene er bare et par hundre meter brede. Elva graver i yttersvingene på begge sider. I en flom kan den bryte gjennom og ta den korteste veien. Den gamle svingen blir da en kroksjø. I nærheten ser du flere som er dannet på denne måten.',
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
      kart: { id: 'hurrungane', alt: 'Relieffkart over Hurrungane med breer, topper og dype daler.', jord: [7.88, 61.45, 17000, 62, 20] },
      plasser: {
        brikker: ['Tind', 'Botn', 'Egg', 'Hengende dal'],
        mal: [{ pos: p('hurrungane', 7.8712, 61.4631), navn: '1' }, { pos: p('hurrungane', 7.8407, 61.4677), navn: '2', venstre: true }, { pos: p('hurrungane', 7.9163, 61.4634), navn: '3' }, { pos: p('hurrungane', 7.9328, 61.4074), navn: '4' }],
      },
      answer: '1 er Store Skagastølstind (2 405 moh.). 2 er en botn med en liten sjø i bunnen. 3 er den smale eggen mellom to breer. 4 er munningen av en hengende dal. Hovedbreen i Utladalen gravde dypere enn sidebreen, så sidedalen ender høyt oppe i dalsiden. Der er det ofte fosser.',
    }],
  },
  'innlandsisens-utbredelse': {
    label: 'Isen i Nord-Europa',
    sist: [{
      label: 'Breen som rant ut på sletta',
      prompt: 'I siste istid rant en stor bre fra Alpene ut på sletta ved Ivrea. Klikk der du mener kanten av breen lå da breen var størst.',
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

// Bildene i «Hvem har formet landskapet?». id er kartet over det samme stedet.
const bilder = {
  dyner: { id: 'b-dyner', sted: 'Namib, Namibia', tekst: 'Vinden har bygd opp lange sanddyner.', alt: 'Lange, parallelle bølger av rød sand sett ovenfra.', kreditt: 'Foto: NASA', jord: [15.55, -23.9, 60000, 40, 90] },
  karst: { id: 'b-karst', sted: 'Krabi, Thailand', tekst: 'Regnvann har løst opp kalksteinen rundt. Det kalles karst.', alt: 'To høye klipper med loddrette sider og skog på toppen stikker opp av grunt, turkis hav.', kreditt: 'Foto: Shawn / Unsplash', jord: [98.837, 8.008, 4500, 60, 340] },
  udal: { id: 'b-udal', sted: 'Romsdalen', tekst: 'En bre har gravd ut en U-dal.', alt: 'En dal med bred, flat bunn og loddrette fjellvegger.', jord: [7.79, 62.48, 11000, 66, 335] },
  elv: { id: 'b-elv', sted: 'Rio Negro, Argentina', tekst: 'Elva svinger. De buede sporene viser hvor den har gått før.', alt: 'En slyngete elv på en flat slette med mange buede spor rundt.', kreditt: 'Foto: NASA', jord: [-65.33, -39.77, 30000] },
  vifte: { id: 'dodsdalen', sted: 'Death Valley, USA', tekst: 'Flomvann mister fart og legger fra seg stein og grus.', alt: 'Stein og grus brer seg ut som en vifte fra en trang kløft i et tørt fjell.', jord: [-116.93, 36.19, 14000, 62, 270] },
  morene: { id: 'b-morene', sted: 'Kvíárjökull, Island', tekst: 'Ryggen rundt breen er en morene av stein og grus.', alt: 'En bretunge med en høy, buet rygg rundt.', jord: [-16.46, 63.94, 9000, 60, 320] },
  fjord: { id: 'geiranger', sted: 'Geirangerfjorden', tekst: 'En U-dal som havet har fylt.', alt: 'Hav mellom høye og svært bratte fjellsider.', jord: [7.15, 62.11, 14000, 65, 284] },
  kaldera: { id: 'b-kaldera', sted: 'Crater Lake, USA', tekst: 'Toppen av en vulkan har rast sammen etter et stort utbrudd.', alt: 'En stor, rund innsjø på toppen av et fjell, omgitt av en bratt kant.', jord: [-122.1, 42.94, 20000, 55, 0] },
  canyon: { id: 'canyon', sted: 'Grand Canyon, USA', tekst: 'Elva har gravd seg ned gjennom harde og myke berglag.', alt: 'En dyp kløft med trinn av røde og lyse berglag i sidene.', jord: [-112.1, 36.1, 16000, 66, 20] },
  delta: { id: 'b-delta', sted: 'Lena, Russland', tekst: 'Elva deler seg og legger fra seg sand og leire i havet.', alt: 'En elv deler seg i mange små løp og brer seg ut i havet.', kreditt: 'Satellittbilde: NASA/USGS. Fargene er kunstige.', jord: [126.8, 72.8, 260000] },
  botn: { id: 'b-botn', sted: 'Lyngsalpene', tekst: 'Små breer har gravd fra flere sider. Spisse tinder står igjen.', alt: 'Spisse topper med snøfylte skåler inn i fjellsidene.', jord: [20.0, 69.67, 12000, 65, 20] },
  vdal: { id: 'b-vdal', sted: 'Salmon River, USA', tekst: 'Elva graver nedover. Sidene raser og blir skrå.', alt: 'En trang dal med skrå sider helt ned til elva i bunnen.', jord: [-115.46, 45.43, 10000, 65, 60] },
};
const galleri = (navn, etiketter) => ({ kol: 3, forhold: 1.5, alt: 'Seks bilder av ulike landskap. Trykk på et bilde for å se det stort.', ruter: navn.map((n, i) => ({ ...bilder[n], foto: n, navn: etiketter?.[i] ?? String(i + 1) })) });
const formgalleri = (navn, forklaring, brikker) => ({
  kart: galleri(navn),
  plasser: { brikker, mal: navn.map((_, r) => ({ r, tekst: 'Bilde ' + (r + 1) })) },
  fasitlag: navn.map((n, r) => ({ r, bildetekst: [bilder[n].sted, bilder[n].tekst] })),
  answer: forklaring,
});

export const oppgaver = [
  { etter: 'three-processes', oppgave: {
    id: 'hvem-har-formet', title: 'Hvem har formet landskapet?',
    parts: [{
      label: 'Seks landskap',
      prompt: 'Dra det som har formet landskapet, til riktig bilde. Trykk på et bilde for å se det stort.',
      ...formgalleri(['dyner', 'karst', 'udal', 'elv', 'vifte', 'morene'],
        'Erosjon har formet 2 og 3. Avsetning har formet 1, 5 og 6. Elva i 4 gjør begge deler: Den graver i yttersvingene og legger fra seg sand i innersvingene.',
        ['Vind', 'Vann som løser opp kalkstein', 'Bre som graver', 'Elv på flatt land', 'Flom ut fra en trang kløft', 'Bre som legger igjen stein og grus']),
    }, {
      label: 'Seks til',
      prompt: 'Dra landformen til riktig bilde. Én av dem er laget av indre krefter.',
      ...formgalleri(['fjord', 'kaldera', 'canyon', 'delta', 'botn', 'vdal'],
        'Vulkanen er laget av indre krefter. Et så stort hull etter toppen kalles en kaldera. Breer har formet fjorden og botnene. Rennende vann har formet canyonen, deltaet og V-dalen.',
        ['Fjord', 'Vulkan der toppen har rast ned', 'Canyon', 'Delta', 'Botner og tinder', 'V-dal']),
    }, {
      label: 'Forklar to av dem',
      prompt: 'Velg ett landskap som er formet av erosjon, og ett som er formet av avsetning. Forklar hvordan hvert av dem har blitt til, og pek på det i bildet som viser det.',
      kart: galleri(['dyner', 'karst', 'udal', 'canyon', 'vifte', 'morene'], ['Sanddyner', 'Karst', 'U-dal', 'Canyon', 'Vifte', 'Morene']),
      sjekk: ['Erosjon: U-dal, canyon eller karst. Avsetning: sanddyner, vifte eller morene.', 'Du sa hva som fraktet materialet: vann, is eller vind.', 'Du forklarte hvorfor materialet ble tatt med eller lagt igjen, for eksempel at farten endret seg.', 'Du brukte noe du ser i bildet: bratte sider, flat bunn, vifteform eller en buet rygg.'],
    }],
  } },
  { etter: 'tre-dalprofiler', oppgave: {
    id: 'hvor-star-du', title: 'Hvor står du?',
    parts: [{ label: 'En spiss topp', ...utsikt('zermatt', 'matterhorn', 'Zermatt ligger i Sveits, like ved grensa til Italia. Fjellet du skal finne, var i mange år på pakken til sjokoladen Toblerone.',
      'Utsikt mot en spiss, pyramideformet fjelltopp. Foran ligger brune lier, med en bre til venstre og grønne skråninger til høyre.', [7.66, 45.976, 9000, 68, 262],
      [[7.75, 46.032, 228], [7.785, 45.984, 262], [7.638, 45.932, 17]], 1,
      'B. Bare derfra har du breen til venstre og de grønne skråningene til høyre. Toppen er Matterhorn. Breer har gravd fra flere sider av fjellet, og en spiss tind har blitt stående igjen.',
      'De gule feltene i kartet viser hva du ser fra hvert punkt. Alle ser mot den spisse toppen ▲. Hvor står du når den ser ut som på bildet?',
      [{ topp: p('zermatt', 7.6585, 45.9764) }]) },
    { label: 'En smal arm av havet', ...utsikt('geiranger', 'geiranger', 'Geiranger på Sunnmøre er et av Norges mest besøkte steder. Hundretusener av turister kommer hit hvert år, mange med cruiseskip.',
      'Utsikt ned mot en smal fjord som svinger mellom høye, bratte fjell.', [7.15, 62.11, 14000, 65, 284],
      [[6.915, 62.1, 42], [7.015, 62.04, 95], [7.262, 62.103, 284]], 2,
      'C. Vi ser vestover langs Geirangerfjorden. Fra A ville du sett den brede hovedfjorden. Fjorden er en U-dal som isen gravde dypt under havnivå. Da isen smeltet, strømmet havet inn.',
      'Du ser en smal fjord som svinger bort mellom fjellene. Hvor står du?') },
    { label: 'Vifter ved fjellfoten', ...utsikt('dodsdalen', 'dodsdalen', 'Dødsdalen i California har verdens varmerekord: 56,7 grader. Det regner nesten aldri her. Likevel er det vann som har formet mye av landskapet.',
      'Utsikt over en flat, lys dalbunn mot en tørr fjellkjede der vifteformede avsetninger brer seg ut fra kløftene.', [-116.95, 36.2, 24000, 66, 275],
      [[-117.0, 36.265, 112], [-116.86, 36.29, 176], [-116.70, 36.18, 275]], 2,
      'C. Vi ser mot vest over Dødsdalen i California. Viftene ligger på vestsiden av dalen. Sjeldne, kraftige regnskyll sender vann og stein ut gjennom kløftene. Når flommen når den flate dalbunnen, sprer vannet seg, mister fart og legger fra seg grus og sand.',
      'Du ser over en flat, hvit dalbunn. På andre siden brer grus og sand seg ut fra fjellene i vifter. Hvor står du?') },
    { label: 'Trinn i dalsiden', ...utsikt('canyon', 'grandcanyon', 'Over fire millioner mennesker besøker Grand Canyon i USA hvert år. Nederst i dalen er de eldste bergartene rundt 1,8 milliarder år gamle.',
      'Utsikt ned i en stor kløft med røde og lyse berglag som danner trinn. En lang, rett sidekløft går bort fra deg.', [-112.1, 36.1, 16000, 66, 35],
      [[-112.13, 36.055, 35], [-112.03, 36.045, 300], [-112.205, 36.155, 175]], 0,
      'A. Vi ser mot nordøst, rett inn i en sidekløft i Grand Canyon. Coloradoelva har skåret seg ned mens landet ble hevet. Harde berglag danner stup, mens mykere lag gir slakere skråninger. Derfor blir dalsidene til trinn.',
      'Midt på bildet går det en lang, rett kløft bort fra deg. Hvor står du?') },
    { label: 'Smal rygg mellom to vann', ...utsikt('besseggen', 'besseggen', 'Besseggen i Jotunheimen er en av Norges mest kjente fjellturer. Titusener av mennesker går den hvert år.',
      'Utsikt langs en smal fjellrygg med en lang innsjø dypt nede til venstre og et mindre vann høyere oppe til høyre.', [8.735, 61.503, 7000, 66, 262],
      [[8.80, 61.523, 250], [8.765, 61.480, 335], [8.745, 61.5035, 262]], 2,
      'C. Du ser vestover langs Besseggen i Jotunheimen. Til venstre ligger Gjende, til høyre Bessvatnet, nesten 400 meter høyere. Breer gravde på begge sider, og ryggen mellom dem ble stående igjen som en smal egg.',
      'Du går på en smal fjellrygg. Den lange innsjøen til venstre ligger mye lavere enn vannet til høyre. Hvor står du?') }],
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
      kart: { ...gardermoen, punkter: [flyplass('gardermoen')], hav: { min: 0, maks: 240, start: 205, steg: 1 } },
      pek: { mal: { hoyde: [0, 178] }, innen: 0, tips: [], bom: 'Leire synker bare til bunns på dypt, stille vann.' },
      answer: 'De fine partiklene svevde lenge i vannet og sank til bunns lenger ute, der fjorden var dyp og rolig. Der ligger det tykke lag av leire i dag.',
    }, {
      label: 'Vann på sand og på leire',
      prompt: 'Du tømmer en bøtte vann på sand og en på leire. Sandkorn er store, med luft mellom. Leire er bittesmå korn som ligger tett i tett. Hvor renner mest av vannet bortover bakken?',
      kart: { tegning: 'sand-leire' },
      choices: ['På sanda', 'På leira', 'Like mye begge steder'], correct: 1,
      answer: 'Vannet kommer nesten ikke ned i den tette leira. Det renner bortover, samler seg i bekker og graver. I sanda siver vannet rett ned mellom kornene.',
    }, {
      label: 'Finn leira i terrenget',
      prompt: 'Rundt Gardermoen er det sand på den store, flate sletta og leire på det lavere, grønne landet. Klikk på et sted der du tror bekker har gravd i leira.',
      kart: gardermoen,
      pek: {
        mal: [{ flate: [[19, 15], [31, 19], [41, 21], [41, 38], [46, 46], [51, 51], [54, 61], [62, 63], [65, 72], [67, 84], [62, 100], [25, 100], [27, 80], [31, 63], [23, 47], [18, 32]] }, { flate: [[84, 51], [90, 44], [97, 50], [97, 80], [91, 97], [80, 98], [79, 74], [86, 68]] }],
        innen: 0, tips: [{ flate: [[42, 20], [56, 16], [62, 36], [86, 38], [84, 63], [70, 65], [62, 60], [52, 50], [46, 43]], tekst: 'Dette er sandsletta. Her siver regnet ned i bakken.' }, { flate: [[0, 0], [20, 0], [19, 22], [10, 28], [20, 38], [26, 55], [29, 64], [24, 85], [18, 100], [0, 100]], tekst: 'Dette er fast fjell.' }],
        bom: 'Se etter mange små daler tett i tett på det grønne landet.' },
      fasitlag: [{ tekst: 'Raviner i leire', pos: [39, 60] }, { tekst: 'Sandslette', pos: [66, 50] }],
      answer: 'Slike små, bratte daler i leire heter raviner. De er gravd av bekker etter at landet hevet seg opp av havet. På sandsletta er det nesten ingen, for der siver regnet ned. Raviner kan gi skred, særlig der leira er kvikk.',
    }, {
      label: 'En isklump under sanda',
      prompt: 'Tenk deg at du graver ned en stor isklump i en sandkasse. Det samme skjedde på Gardermoen, bare med isblokker som kunne være større enn en fotballbane. Hva skjer med bakken når isen smelter?',
      kart: { tegning: 'dodis' },
      choices: ['Bakken synker ned og blir til en grop.', 'Bakken løftes opp til en haug.', 'Bakken blir liggende helt flat.'], correct: 0,
      answer: 'Isen tok plass. Når den smelter, mister sanda det den hvilte på, og bakken synker ned. En slik grop heter dødisgrop. Er den dyp nok, fylles den med vann.',
    }, {
      label: 'Finn en dødisgrop',
      prompt: 'Flere av gropene er små innsjøer i dag. Zoom inn på sandsletta, og klikk på en av dem.',
      kart: { ...gardermoen, punkter: [flyplass('gardermoen')] },
      pek: {
        // Vannene er funnet i kartet. Små vann får litt margin, så de kan treffes med en finger.
        mal: [{ flate: [[63.5, 15], [64.5, 15.5], [64, 22], [64.2, 25.8], [62.4, 26.8], [60.9, 25.2], [61.3, 21.5], [62, 18.6]] },
          ...[[65, 57.7, 2.2], [55.1, 15.9, 1.6], [58.1, 26.6, 1.8], [67.3, 47.6, 1.5], [64.6, 40.7, 1.2], [59.1, 34.9, 1.2], [57.8, 32.3, 1.2], [57.2, 33.6, 1.2], [58.9, 62.2, 1.2], [63.1, 57.3, 1.2], [66.5, 49.7, 1.2], [63.6, 37.6, 1.2], [50.6, 8.2, 1.2], [51.5, 11, 1.2], [59.4, 56, 1.2], [60.7, 30.9, 1.2], [70.4, 23.4, 1.2], [57.7, 29, 1], [59.1, 31.2, 1], [58.8, 28.9, 1], [56.4, 18.1, 1], [55.3, 33.3, 1]].map(sirkel => ({ sirkel }))],
        innen: .1, tips: [
          { flate: [[0, 0], [20, 0], [22, 20], [10, 28], [20, 38], [26, 55], [30, 64], [24, 85], [18, 100], [0, 100]], tekst: 'Dette vannet ligger i fast fjell, ikke i sand.' },
          { flate: [[78, 0], [100, 0], [100, 37], [80, 37]], tekst: 'Her er det fast fjell, ikke sand.' },
          { flate: [[63, 11.5], [71, 6], [74, 7], [73, 10], [65.3, 15]], tekst: 'Dette vannet ligger i en elvedal.' },
          { flate: [[51.8, 43], [54.2, 43], [53.6, 50], [51.5, 50]], tekst: 'Dammene her ligger på rekke langs rullebanen. De er nok gravd ut av mennesker.' },
          ...[[79.3, 38.3, 1.6], [65.1, 4.8, 1.3], [57.8, 50.8, 1.2]].map(sirkel => ({ sirkel, tekst: 'Denne dammen ligger helt for seg selv og kan være gravd ut av mennesker.' })),
          { flate: [[53, 14], [60, 17], [61, 26], [66, 30], [67.5, 40], [62, 41], [53.5, 37]], tekst: 'Her er det mange groper, men de fleste er tørre. Finn en med vann i.' },
        ],
        bom: 'Se etter små, blå flekker øst for flyplassen.' },
      fasitlag: [{ tekst: 'Hersjøen', pos: [70, 19] }, { tekst: 'Nordbytjernet', pos: [73, 58] }, { tekst: 'Mange små groper', pos: [50, 33] }],
      answer: 'Hersjøen og Nordbytjernet er to av dem. Rundt vannene ser du også tørre groper. De viser hvor isblokkene lå da breen trakk seg tilbake.',
    }],
  } },
];
