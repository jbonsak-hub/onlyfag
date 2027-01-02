// Kartoppgaver til indre krefter: nye deloppgaver til oppgavene som finnes, og nye oppgaver.
import { p } from './utsnitt.js?v=k9';

const linje = (kart, ...punkter) => punkter.map(([lo, la]) => p(kart, lo, la));

const sorAtlanteren = {
  id: 'soratlanteren', alt: 'Relieffkart over Sør-Atlanteren med Sør-Amerika i vest og Afrika i øst. Dypt hav er mørkeblått, grunnere hav er lysere.',
  jord: [-14, -22, 7500000],
};
const andes = {
  id: 'andes', alt: 'Relieffkart over vestkysten av Sør-Amerika. Punkt 1 ligger i havet, punkt 2 på land.',
  jord: [-70.2, -23.5, 900000, 60, 20],
  punkter: [{ pos: p('andes', -71.35, -24.1), navn: '1' }, { pos: p('andes', -67.9, -23.5), navn: '2' }],
};
const andesSnitt = {
  id: 'andes', alt: 'Relieffkart med en linje fra Stillehavet over Andes, og et snitt med jordskjelv langs linja.',
  jord: [-68, -21.5, 1500000, 45, 90],
  profil: { fra: p('andes', -73.5, -21.5), til: p('andes', -62, -21.5), fast: true, dyp: 700, ender: ['V', 'Ø'], steder: [[135, 'Hav'], [660, 'Andes']],
    plate: { punkter: [[0, 20], [170, 22], [240, 34], [330, 56], [420, 100], [500, 134], [600, 188], [700, 248], [800, 298], [880, 360], [960, 480], [1040, 562], [1120, 625]], navn: 'Havbunnsplata', ved: [520, 330] } },
};
const japan = {
  id: 'japan', alt: 'Relieffkart over Japan og havet rundt. Punkt 1 ligger i havet øst for Japan, punkt 2 på land.',
  jord: [142, 38, 900000, 60, 300],
  punkter: [{ pos: p('japan', 143.9, 38), navn: '1' }, { pos: p('japan', 139.7, 37.9), navn: '2' }],
};
const japanSnitt = {
  id: 'japan', alt: 'Relieffkart med en linje fra Stillehavet over Japan, og et snitt med jordskjelv langs linja.',
  jord: [140, 39.5, 1500000, 45, 280],
  profil: { fra: p('japan', 131, 41.6), til: p('japan', 146.2, 38.6), fast: true, dyp: 700, ender: ['V', 'Ø'], steder: [[830, 'Japan'], [1150, 'Hav']],
    plate: { punkter: [[0, 570], [120, 505], [190, 468], [330, 408], [400, 385], [500, 325], [600, 260], [720, 192], [800, 135], [900, 82], [1000, 58], [1100, 36], [1160, 24], [1320, 20]], navn: 'Stillehavsplata', ved: [760, 330] } },
};
const island = {
  id: 'island', alt: 'Relieffkart over havbunnen rundt Island. Tre punkter ligger på rekke fra sørvest mot nord.',
  jord: [-22, 63, 2400000, 30, 20],
  punkter: [{ pos: p('island', -29.4, 60), navn: '1' }, { pos: p('island', -20, 64.7), navn: '2' }, { pos: p('island', -18.3, 67.5), navn: '3' }],
};
const hawaii = {
  id: 'hawaii', alt: 'Relieffkart over Hawaii-øyene og havbunnen rundt. Tre punkter følger rekka mot nordvest.',
  jord: [-158, 20.8, 900000, 45, 300],
  punkter: [{ pos: p('hawaii', -155.5, 19.6), navn: '1' }, { pos: p('hawaii', -159.55, 22.05), navn: '2' }, { pos: p('hawaii', -164, 23.7), navn: '3' }],
};
const marianene = {
  id: 'marianene', alt: 'Relieffkart over havbunnen rundt Guam i det vestlige Stillehavet.',
  jord: [143, 12.2, 700000, 45, 0],
  lag: [{ tekst: 'Guam', pos: [57, 55], svak: true }],
};
const vulkaner = {
  kol: 2, alt: 'Fire vulkaner i samme målestokk, med en linje som viser høydeprofilen.',
  ruter: ['maunaloa', 'fuji', 'skjaldbreidur', 'tambora'].map((id, i) => ({ id, navn: 'ABCD'[i] })),
  profil: { r: 0, fra: [14, 72], til: [88, 30], topp: 4500, bunn: -200, hav: true, per: [[[14, 72], [88, 30]], [[22, 50], [80, 50]], [[22, 50], [78, 50]], [[14, 50], [84, 50]]] },
};
const thingvellir = {
  id: 'thingvellir', alt: 'Relieffkart over Þingvellir på Island med mange parallelle sprekker fra sørvest mot nordøst.',
  jord: [-21.12, 64.25, 14000, 65, 25],
  lag: [
    { pil: [[27, 71], [19, 87]], stor: .8 }, { pil: [[31, 63], [39, 47]], stor: .8 },
    { pil: [[64, 42], [52, 34]], stor: .8 }, { pil: [[72, 47.5], [84, 55.5]], stor: .8 },
  ],
};
const arabia = {
  id: 'rodehavet', alt: 'Relieffkart over Den arabiske halvøya, Rødehavet og Afrikas horn. Arabia kan skyves mot Afrika.',
  jord: [40, 20, 3000000, 20, 330],
  skyv: { bilde: 'rodehavet-arabia', hull: 'rodehavet-hull', data: 'rodehavet-skyv', navn: 'Skyv Arabia tilbake', venstre: 'I dag', hoyre: 'Tilbake i tid' },
};
const fjellkjeder = {
  kol: 2, alt: 'Fire fjellområder i samme målestokk og med samme høydefarger.',
  ruter: ['fk-appalachene', 'fk-himalaya', 'fk-skandinavia', 'fk-alpene'].map((id, i) => ({ id, navn: 'ABCD'[i] })),
};
const newZealand = {
  id: 'newzealand', alt: 'Relieffkart over New Zealand og havbunnen rundt.', jord: [171.5, -42, 2200000, 30, 20],
};
const newZealandOversikt = {
  id: 'newzealand-oversikt', alt: 'Relieffkart over New Zealand, østkysten av Australia og havbunnen rundt.', jord: [172, -39, 4800000],
  lag: [{ tekst: 'Den australske plata', pos: [26, 46], svak: true }, { tekst: 'Stillehavsplata', pos: [85, 52], svak: true }],
};
const plategrensaNZ = [[56, -5, 105, 105], [0, 50, 56.5, 105]].map(boks => ({ grense: ['convergent', 'transform'], plater: 'Pacific:Australian', boks }));
const ostafrika = {
  id: 'ostafrika', alt: 'Relieffkart over Øst-Afrika fra Kongobekkenet til Indiahavet.', jord: [32, -3, 2600000, 25, 0],
};
const ostriften = [[58.5, 8], [59, 18], [59.5, 27], [58.5, 35], [59, 44], [58, 52], [55, 57]];

export const deler = {
  'south-atlantic': {
    forst: [{
      label: 'Finn plategrensa',
      prompt: 'Kartet viser bare høyder og dybder. Klikk der du mener plategrensa mellom Sør-Amerika og Afrika går.',
      kart: sorAtlanteren,
      pek: { mal: { grense: ['divergent', 'transform'] }, innen: 330, navn: 'plategrensa', tips: [
        { flate: [[0, 0], [21, 0], [21, 30], [0, 70]], tekst: 'Overgangen fra land til dyphav er ingen plategrense her.' },
        { flate: [[80, 0], [100, 0], [100, 80], [88, 50]], tekst: 'Overgangen fra land til dyphav er ingen plategrense her.' },
        { flate: [[60, 80], [88, 42], [92, 52], [70, 85]], tekst: 'Denne ryggen ble dannet av et varmepunkt.' },
      ], bom: 'Se etter en bred rygg som følger formen på begge kystene.' },
      fasitlag: [{ grense: ['divergent', 'transform'] }, { tekst: 'Midt-Atlanterhavsryggen', pos: [66, 34] }, { pil: [[46, 55], [33, 57]] }, { pil: [[58, 53], [71, 51]] }],
      answer: 'Plategrensa følger Midt-Atlanterhavsryggen, som ligger omtrent midt mellom kontinentene. Her går platene fra hverandre. Ryggen er grunnere fordi den nye havbunnen er varm. Når den flytter seg bort, blir den kaldere og tettere og synker. De mange tverrsprekkene er bruddsoner der ryggen er forskjøvet sidelengs.',
    }],
  },
  'andes-relief': {
    kart: andes, label: 'Grop og fjellkjede',
    sist: [{
      label: 'Hvor er de dypeste skjelvene?',
      prompt: 'Havbunnsplata synker ned under Sør-Amerika. Klikk der du venter å finne de aller dypeste jordskjelvene.',
      kart: andes,
      // Skjelv på over 500 kilometers dyp ligger i et belte fra Peru via Bolivia til Argentina (USGS, se skjelvene i fasiten).
      pek: { mal: { flate: linje('andes', [-72.6, -10.5], [-69.6, -14.2], [-66.2, -15.8], [-65.2, -18], [-64.7, -22], [-64.5, -30], [-59.5, -30], [-59.5, -18], [-62.5, -13.2], [-67, -10.5]) }, innen: 40, tips: [
        { flate: linje('andes', [-81.6, -10], [-79.5, -10], [-76.5, -14.5], [-71.5, -18.5], [-71, -30], [-81.6, -30]), tekst: 'Her ute er plata fortsatt nær overflaten, og skjelvene er grunne.' },
        { flate: linje('andes', [-79.5, -10], [-72.6, -10], [-69.6, -14.2], [-66.2, -15.8], [-65.2, -18], [-64.7, -22], [-64.5, -30], [-71, -30], [-71.5, -18.5], [-76.5, -14.5]), tekst: 'Her er skjelvene grunne eller middels dype.' },
        { flate: linje('andes', [-67, -10], [-57, -10], [-57, -30], [-59.5, -30], [-59.5, -18], [-62.5, -13.2]), tekst: 'Så langt øst er det ingen skjelv. Plata er for dypt nede til å sprekke.' },
      ], bom: 'Plata fortsetter på skrå nedover mot øst.' },
      fasitlag: [{ skjelv: 'andes' }],
      answer: 'De dypeste skjelvene ligger lengst øst, langt inne på kontinentet. Hver prikk er et skjelv med magnitude 5 eller mer. Fargene går fra grunne skjelv ved kysten til skjelv på over 500 kilometers dyp i øst. Mønsteret følger plata som synker på skrå nedover.',
    }, {
      label: 'Et snitt gjennom Andes',
      prompt: 'Tenk deg at vi skjærer ned i jorda langs linja og ser snittet fra siden. Hver prikk er et jordskjelv, og dybden står til venstre. Hvorfor ligger prikkene på en skrå rekke?',
      kart: andesSnitt,
      choices: ['Skjelvene skjer i havbunnsplata, og den synker på skrå ned under Sør-Amerika.', 'Skjelvene skjer i magma som stiger på skrå opp mot vulkanene i Andes.', 'Skjelvene starter ved kysten og sprer seg nedover og innover i landet.'], correct: 0,
      fasitlag: [{ plate: true }],
      answer: 'Prikkene viser hvor plata er. Den synker ned ved gropa i vest og ligger dypere jo lenger øst vi kommer. Vulkanene i Andes ligger omtrent der plata er 100 kilometer nede. Vann fra plata får berget over til å smelte.',
    }, {
      label: 'Skjelv dypt nede',
      prompt: 'De dypeste skjelvene i snittet er over 500 kilometer nede. Der er det så varmt at berg vanligvis bøyer seg i stedet for å sprekke. Hvorfor kan plata som synker, likevel sprekke og gi jordskjelv?',
      kart: { ...andesSnitt, lag: [{ plate: true }] },
      choices: ['Plata kommer fra den kalde havbunnen og er fortsatt kaldere og hardere enn berget rundt.', 'Plata har smeltet på vei ned, og magmaen presser seg ut gjennom sprekker.', 'Plata har blitt like varm som berget rundt, og varmt berg sprekker lettest.'], correct: 0,
      answer: 'Det tar mange millioner år å varme opp en tykk plate. Derfor er den fortsatt kald og hard inni. Tenk på en sjokoladeplate: Er den kald, knekker den. Er den varm, bøyer den seg.',
    }],
  },
  'japan-relief': {
    kart: japan, label: 'Les terrenget',
    sist: [{
      label: 'Test hypotesen',
      prompt: 'Tenk deg at vi skjærer ned i jorda langs linja og ser snittet fra siden. Hver prikk er et jordskjelv. Hva skjer med dybden når du går vestover fra gropa? Passer det med det du svarte i a?',
      kart: japanSnitt, fasitlag: [{ plate: true }],
      answer: 'Ja. Skjelvene er grunne ved gropa og blir dypere mot vest. Omtrent 700 kilometer vest for gropa ligger de på rundt 400 kilometers dyp. Det passer med at Stillehavsplata synker på skrå mot vest under Japan.',
    }],
  },
  'iceland-relief': {
    kart: island, label: 'Følg ryggen',
    sist: [{
      label: 'Sprekkene i Þingvellir',
      prompt: 'Ved Þingvellir ligger midthavsryggen på land. Følg sprekkene i terrenget. Hvilke piler viser retningen jordskorpa strekkes i?',
      kart: thingvellir, choices: ['A', 'B'], correct: 1,
      kartvalg: [{ pos: [29, 67], navn: 'A' }, { pos: [68, 44.8], navn: 'B' }],
      answer: 'B. Sprekkene åpner seg på tvers av strekkretningen. Når jordskorpa strekkes fra nordvest mot sørøst, sprekker den langs linjer fra sørvest mot nordøst. Bakken mellom sprekkene synker og danner riftdalen der innsjøen ligger.',
    }],
  },
  'east-africa': {
    label: 'Forklar mønsteret',
    forst: [{
      label: 'Der kontinentet revner',
      prompt: 'Øst-Afrika er i ferd med å revne. Klikk et sted der du ser det i terrenget.',
      kart: ostafrika,
      pek: { mal: [{ grense: ['divergent'] }, { linje: ostriften }], innen: 75, navn: 'nærmeste riftdal', tips: [
        { sirkel: [47.5, 41, 5.5], tekst: 'Victoriasjøen ligger i en grunn senkning mellom de to riftgrenene.' },
      ], bom: 'Se etter lange, smale daler. I noen av dem ligger det dype innsjøer.' },
      fasitlag: [{ grense: ['divergent'] }, { linje: ostriften, farge: 'var(--kart-spredning)' }, { tekst: 'Vestlig rift', pos: [27, 47] }, { tekst: 'Østlig rift', pos: [68, 36] }],
      answer: 'Riften deler seg i to grener rundt Victoriasjøen. I den vestlige ligger lange, dype innsjøer som Tanganyikasjøen. Den østlige går gjennom Kenya. Bakken i dalene har sunket fordi jordskorpa strekkes.',
    }],
  },
  'volcano-profiles': {
    label: 'To typiske former',
    sist: [{
      label: 'Virkelige vulkaner',
      prompt: 'Trykk på et kart for å se høydeprofilen til vulkanen. Alle fire vises i samme målestokk. Hvilke to er skjoldvulkaner?',
      kart: vulkaner, choices: ['A', 'B', 'C', 'D'], correct: [0, 2],
      kartvalg: [0, 1, 2, 3].map(r => ({ r })),
      fasitlag: ['Mauna Loa, Hawaii', 'Fuji, Japan', 'Skjaldbreiður, Island', 'Tambora, Indonesia'].map((tekst, r) => ({ r, tekst, pos: [50, 90] })),
      answer: 'A (Mauna Loa) og C (Skjaldbreiður) er skjoldvulkaner. Begge har slake sider bygd opp av tyntflytende lava. Det er formen som avgjør, ikke størrelsen: Skjaldbreiður rager bare rundt 600 meter over terrenget, mens Mauna Loa når 4 169 meter over havet. B (Fuji) og D (Tambora) er bratte stratovulkaner.',
    }, {
      label: 'Toppen som forsvant',
      prompt: 'Vulkan D er Tambora i Indonesia. Dra linja over toppen. Hvordan skiller toppen seg fra Fuji? Hva kan ha skjedd?',
      kart: { id: 'tambora', alt: 'Relieffkart over vulkanen Tambora på øya Sumbawa.', jord: [118, -8.25, 22000, 60, 0], profil: { fra: [22, 50], til: [78, 50], hav: true } },
      fasitlag: [{ sirkel: [49.8, 49, 4.4] }, { tekst: 'Kaldera', pos: [49.8, 38] }],
      sjekk: ['Tambora har et stort, dypt hull på toppen, omtrent 6 kilometer bredt. Et slikt hull kalles en kaldera.', 'Et svært kraftig utbrudd tømte raskt rommet med magma under fjellet.', 'Toppen mistet støtten og raste ned.'],
      answer: 'Det skjedde i 1815, i et av de største utbruddene i historisk tid. Aske og svovelpartikler spredte seg rundt jorda, og 1816 ble kalt året uten sommer i Europa og Nord-Amerika.',
    }],
  },
  'hawaii-relief': {
    kart: hawaii,
    sist: [{
      label: 'Regn ut farten',
      prompt: 'Øya Kauai (2) ble dannet over varmepunktet, som ligger ved 1, for omtrent 5 millioner år siden. Dra målelinja fra 1 til 2, og skriv avstanden i brøken. Hvor fort har plata flyttet seg i gjennomsnitt?',
      kart: { ...hawaii, punkter: [{ pos: p('hawaii', -155.28, 19.41), navn: '1' }, { pos: p('hawaii', -159.5, 22.05), navn: '2' }], linjal: { fra: [40, 80], til: [58, 80] } },
      brok: { min: 470, maks: 590, millioner: 5, fasit: 530, hint: 'Sett den ene enden av linja på 1 og den andre på 2, og skriv antall kilometer.' },
      fasitlag: [{ pil: [[70, 37], [54, 26]] }],
      answer: 'Avstanden er litt over 500 kilometer. Det gir omtrent 10 centimeter per år, to–tre ganger så fort som neglene dine vokser.',
    }, {
      label: 'Den neste vulkanen',
      prompt: 'Varmepunktet ligger fortsatt i ro, og plata beveger seg videre. Klikk der du tror den neste øya kommer opp av havet.',
      kart: hawaii,
      pek: { mal: { punkt: p('hawaii', -155.27, 18.92) }, innen: 75, navn: 'den neste vulkanen', tips: [
        { flate: [[0, 0], [62, 0], [80, 50], [70, 70], [0, 40]], tekst: 'Dette stedet har allerede passert varmepunktet.' },
      ], bom: 'Tenk på hvilken vei plata flytter seg.' },
      fasitlag: [{ tekst: 'Kamaʻehuakanaloa', pos: [80, 87] }, { sirkel: [...p('hawaii', -155.27, 18.92), 1.6] }],
      answer: 'Vulkanen Kamaʻehuakanaloa (tidligere kalt Lōʻihi) vokser på havbunnen rett sørøst for den største øya. Toppen ligger fortsatt nesten 1 000 meter under havflaten. Den kan bli en øy om noen titusener av år eller mer.',
    }, {
      label: 'Knekken i rekka',
      prompt: 'Rekka fortsetter helt til Aleutene. Sør for knekken er fjellene yngre enn 47 millioner år, nord for den er de eldre. Hva kan ha skjedd med bevegelsen til plata for 47 millioner år siden?',
      kart: { id: 'stillehavet', alt: 'Relieffkart over Stillehavet. En rekke undersjøiske fjell går fra Hawaii mot nordvest og bøyer så nordover.', jord: [-175, 35, 6000000], punkter: [{ pos: p('stillehavet', 172.3, 32.4), navn: '47 mill. år' }, { pos: p('stillehavet', -177.4, 28.2), navn: '28 mill. år' }] },
      fasitlag: [{ linje: linje('stillehavet', [-155.3, 19.4], [-164, 23.6], [-177.4, 28.2], [172.3, 32.4]), farge: '#ffd84d' }, { linje: linje('stillehavet', [172.3, 32.4], [170.3, 38], [168, 45], [165, 51.5]), farge: '#ff9b4d' }],
      answer: 'Bevegelsen mellom plata og varmepunktet endret retning for omtrent 47 millioner år siden. Før det flyttet plata seg mer nordover i forhold til varmepunktet, etterpå mot nordvest. Undersøkelser tyder på at også selve varmepunktet flyttet seg den gangen. Slik er rekka et arkiv over platebevegelsen.',
    }],
  },
  'indonesia-labels': {
    del: 0,
    bytt: {
      label: 'Plasser landformene', prompt: 'Dra hver landform til riktig punkt.',
      kart: { id: 'indonesia', alt: 'Relieffkart over Indonesia med fire punkter.', jord: [112, -8, 1500000, 40, 0] },
      plasser: {
        brikker: ['Dyphavsgrop', 'Vulkansk øybue', 'Kontinentalsokkel', 'Dyphavsbasseng'],
        mal: [[109, -10.25], [110.45, -7.54], [111.5, -4.55], [125.8, -5.1]].map(([lo, la], i) => ({ pos: p('indonesia', lo, la), navn: 'ABCD'[i] })),
      },
      fasitlag: [{ grense: ['convergent'], boks: [0, 60, 100, 100] }],
      answer: 'A er Sundagropa, en smal dyphavsgrop. B ligger på den vulkanske øybuen Java. C ligger på den grunne kontinentalsokkelen i Javahavet. D ligger i det dype bassenget i Bandahavet.',
    },
    sist: [{
      label: 'To som hører sammen',
      prompt: 'Hvilke to av landformene hører til samme subduksjonssone? Forklar hvordan platebevegelsen danner begge.',
      kart: { id: 'indonesia', alt: 'Relieffkart over Indonesia med en linje fra Indiahavet over Java.', jord: [110, -8.5, 900000, 60, 0], profil: { fra: p('indonesia', 109, -12.6), til: p('indonesia', 111, -4.4), hav: true } },
      sjekk: ['Dyphavsgropa og den vulkanske øybuen.', 'Havbunnsplata bøyes ned og danner gropa.', 'Vann fra den synkende plata gjør at mantelen over begynner å smelte.', 'Magmaen stiger og danner vulkaner i en rekke parallelt med gropa.'],
    }],
  },
  'to-typer-jordskorpe': {
    media: { 1: {
      kol: 2, alt: 'Relieffkart over Andes og Himalaya med plategrensene tegnet inn.',
      ruter: [{ id: 'andes', navn: 'Andes' }, { id: 'himalaya', navn: 'Himalaya' }],
      lag: [{ r: 0, grense: ['convergent'] }, { r: 1, grense: ['convergent'], boks: [0, 28, 85, 62] }],
    } },
  },
  'verdens-dypeste-hav': {
    media: { 0: { id: 'verden', forhold: 2.617, alt: 'Verdenskart der dype havområder er mørkere blå.', jord: [150, 10, 12000000] }, 1: marianene },
    etter: { 0: [{
      label: 'Finn dypet selv',
      prompt: 'Klikk der du mener det dypeste punktet på jorda ligger.',
      kart: marianene,
      pek: { mal: { punkt: p('marianene', 142.2, 11.35) }, innen: 130, navn: 'det dypeste punktet', tips: [
        { flate: [[40, 0], [100, 0], [100, 60], [62, 60]], tekst: 'Gropa er dyp her også, men ikke dypest.' },
      ], bom: 'Zoom inn og følg den mørkeste stripa.' },
      fasitlag: [{ grense: ['convergent'] }, { sirkel: [...p('marianene', 142.2, 11.35), 1.5] }],
      answer: 'Det dypeste punktet ligger i den sørlige delen av gropa, sørvest for Guam. Gropa markerer plategrensa der Stillehavsplata bøyes ned.',
    }] },
  },
};

export const oppgaver = [
  { etter: 'to-typer-jordskorpe', oppgave: {
    id: 'fire-snitt', title: 'Fire snitt gjennom jordskorpa',
    parts: [{
      label: 'Hvilken linje er det?',
      prompt: 'Profilene viser virkelige høyder og dybder langs de fire linjene i kartet. Dra hver linje til riktig profil. Høydene er kraftig overdrevet.',
      kart: {
        id: 'verden', forhold: 2.617, alt: 'Verdenskart med fire linjer over plategrenser.', snitt: ['atlanteren', 'himalaya', 'ostafrika', 'andes'], jord: [20, 10, 14000000],
        lag: [
          { linje: [[29.03, 73.12], [33.19, 71.96]], farge: '#ffd84d', bredde: 4 }, { linje: [[40.83, 82.04], [46.2, 80.4], [51.67, 77.48]], farge: '#ffd84d', bredde: 4 },
          { linje: [[56.61, 59.48], [61, 59.05]], farge: '#ffd84d', bredde: 4 }, { linje: [[72.94, 40.21], [74.56, 27.41]], farge: '#ffd84d', bredde: 4 },
        ],
        punkter: [{ pos: [28.2, 80], navn: '1' }, { pos: [43.5, 89], navn: '2' }, { pos: [58.8, 66], navn: '3' }, { pos: [76.8, 33], navn: '4' }],
      },
      plasser: { brikker: ['Linje 2', 'Linje 4', 'Linje 3', 'Linje 1'], mal: [0, 1, 2, 3].map(profil => ({ profil, tekst: 'Profil ' + (profil + 1) })) },
      answer: 'Linje 1 går fra en dyphavsgrop og opp i Andes. Linje 2 krysser Midt-Atlanterhavsryggen, som er høyest på midten. Linje 3 viser to riftdaler med høye kanter i Øst-Afrika. Linje 4 går fra den lave sletta i India, over Himalaya og ut på det høye Tibetplatået.',
    }, {
      label: 'To høye fjellkjeder',
      prompt: 'Trykk på et kart for å se høydeprofilen. Begge linjene går over svært høye fjell. Hva ligger foran fjellene på hver av dem, og hva sier det om platene som møtes?',
      kart: {
        kol: 2, alt: 'Relieffkart over Andes og Himalaya.', ruter: [{ id: 'andes', navn: 'Linje 1' }, { id: 'himalaya', navn: 'Linje 4' }],
        profil: { r: 0, fra: p('andes', -75.5, -20.5), til: p('andes', -60.5, -19), hav: true, topp: 7000, bunn: -8200, per: [linje('andes', [-75.5, -20.5], [-60.5, -19]), linje('himalaya', [82.6, 23.6], [88.4, 38.6])] },
      },
      sjekk: ['Foran Andes ligger en dyphavsgrop på 7 000–8 000 meter.', 'Der synker en havbunnsplate ned under et kontinent.', 'Foran Himalaya ligger ei lav slette på land, ingen grop.', 'Der presses to kontinenter mot hverandre. Kontinentalskorpa er for lett til å synke dypt, så den blir tykkere og løftes.'],
    }],
  } },
  { etter: 'east-africa', oppgave: {
    id: 'arabia', title: 'Arabia løsner fra Afrika',
    parts: [{
      label: 'Lukk havet',
      prompt: 'Dra glideren og se hva som skjer med Rødehavet. Hva er den beste forklaringen på at kystene passer sammen?',
      kart: arabia,
      choices: ['Arabia og Afrika hang sammen før jordskorpa ble strukket og revnet.', 'Havet har gravd ut like mye på begge sider.', 'Arabia er en del av Asia som har kollidert med Afrika.'], correct: 0,
      fasitlag: [{ grense: ['divergent'], boks: [15, 20, 100, 80] }],
      answer: 'Arabia og Afrika var ett kontinent. Jordskorpa ble strukket, sank og revnet, og havet strømmet inn. I dag dannes det ny havbunn langs midten av Rødehavet. Plata er dreid tilbake rundt det punktet på jordoverflaten som passer best med kystene.',
    }, {
      label: 'Hvor fort går det?',
      prompt: 'Rødehavet begynte å åpne seg for omtrent 25 millioner år siden. Dra målelinja på tvers av havet, fra kyst til kyst, og skriv avstanden i brøken. Hvor fort har havet åpnet seg i gjennomsnitt?',
      kart: { id: 'rodehavet-naer', alt: 'Relieffkart over Rødehavet med en målelinje.', jord: [38.5, 20, 2200000], linjal: { fra: [15, 66], til: [33, 66] } },
      brok: { min: 160, maks: 380, millioner: 25, fasit: 250, hint: 'Mål på tvers av havet, fra kyst til kyst, og skriv antall kilometer.' },
      answer: 'Rødehavet er omtrent 200–350 kilometer bredt, alt etter hvor du måler. Farten blir derfor rundt 1 centimeter per år. Målinger i dag viser fra under 1 til rundt 2 centimeter per år, raskest i sør.',
    }, {
      label: 'Hva skjer videre?',
      prompt: 'På alle de tre kartene trekkes jordskorpa fra hverandre. Hvor har det kommet kortest, og hvor har det kommet lengst? Hva ser du i kartene som viser det?',
      kart: { kol: 3, alt: 'Relieffkart over Øst-Afrika, Rødehavet og Sør-Atlanteren.', ruter: [{ id: 'ostafrika', navn: 'Øst-Afrika' }, { id: 'rodehavet', navn: 'Rødehavet' }, { id: 'soratlanteren', navn: 'Sør-Atlanteren' }] },
      sjekk: ['Øst-Afrika: Kontinentet strekkes, og bakken synker i riftdaler.', 'Rødehavet: Kontinentet har revnet, og et smalt hav med ny havbunn har åpnet seg.', 'Atlanterhavet: Havet har åpnet seg i over 100 millioner år og er blitt flere tusen kilometer bredt.', 'Ikke alle rifter blir til hav. Noen stopper opp, slik Oslofeltet gjorde.'],
    }],
  } },
  { etter: 'japan-relief', oppgave: {
    id: 'new-zealand', title: 'Plategrensa som snur ved New Zealand',
    parts: [{
      label: 'Tre strekninger',
      prompt: 'Grensa mellom de to platene går gjennom New Zealand. Se etter dype groper i havbunnen og fjell på land, og dra riktig bevegelse til hvert punkt.',
      kart: newZealandOversikt,
      plasser: {
        brikker: ['Stillehavsplata synker', 'Platene glir sidelengs', 'Den australske plata synker'],
        mal: [{ pos: [69.6, 36.2], navn: 'A', venstre: true }, { pos: p('newzealand-oversikt', 170.2, -43.4), navn: 'B' }, { pos: p('newzealand-oversikt', 164.8, -47.6), navn: 'C' }],
      },
      fasitlag: plategrensaNZ,
      answer: 'Ved A og C ligger det dype groper, og de ligger på hver sin side av grensa. Ved A synker Stillehavsplata mot vest, inn under den australske plata. Ved C er det omvendt: Der synker den australske plata mot øst. Imellom, ved B, går grensa på land. Der glir platene sidelengs forbi hverandre langs Alpeforkastningen, en rett linje langs fjellene på Sørøya.',
    }, {
      label: 'Hvor er vulkanene?',
      prompt: 'Klikk der du venter å finne de aktive vulkanene på New Zealand.',
      kart: newZealand,
      pek: { mal: { flate: linje('newzealand', [174.9, -39.6], [175.4, -38.4], [176.8, -37.2], [177.6, -37.5], [176.4, -39], [175.9, -39.7]) }, innen: 60, navn: 'vulkansonen', tips: [
        { flate: [[30, 77], [33, 65], [55, 42], [60, 48], [50, 78]], tekst: 'På Sørøya glir platene hovedsakelig sidelengs. Det gir store skjelv, men ingen vulkanrekke.' },
      ], ogsa: [
        { sirkel: [...p('newzealand', 174.06, -39.3), 1.9], tekst: 'Her ligger Taranaki, en enslig vulkan. De fleste ligger lenger øst, i Taupo-sonen.' },
        { sirkel: [...p('newzealand', 174.76, -36.9), 1.5], tekst: 'Auckland er bygd oppå et felt med små vulkaner. De fleste og største ligger lenger sør, i Taupo-sonen.' },
      ], bom: 'Vulkanrekka ligger på plata over den som synker, et stykke fra gropa.' },
      fasitlag: [{ grense: ['convergent', 'transform'], plater: 'Pacific:Australian' }, { flate: linje('newzealand', [174.9, -39.6], [175.4, -38.4], [176.8, -37.2], [177.6, -37.5], [176.4, -39], [175.9, -39.7]) }, { tekst: 'Taupo-sonen', pos: [52, 33] }],
      answer: 'Vulkanene ligger midt på Nordøya, i Taupo-sonen. Her synker Stillehavsplata ned under øya, og vann fra plata får mantelen over til å smelte. Taupo hadde et av de største utbruddene de siste 100 000 årene.',
    }, {
      label: 'Hvorfor er Sørøya så fjellrik?',
      prompt: 'På Sørøya glir platene forbi hverandre langs den stiplede linja. Likevel ligger New Zealands høyeste fjell her, over 3 700 meter. Hva mer må platene gjøre for at det skal bli fjell?',
      kart: { ...newZealand, lag: [{ grense: ['transform'] }] },
      answer: 'Platene glir ikke helt parallelt med hverandre. Samtidig som de glir sidelengs, presses de litt mot hverandre. Da skyves jordskorpa på østsiden opp. Fjellene løftes flere millimeter i året, men regn, elver og breer sliter dem ned nesten like raskt.',
    }],
  } },
  { etter: 'fossiler-og-pangea', oppgave: {
    id: 'fire-fjellkjeder', title: 'Fire fjellkjeder',
    parts: [{
      label: 'Kjenn igjen fjellene',
      prompt: 'Kartene har samme målestokk og samme høydefarger. Dra navnene til riktig kart. Se på høyde, form og spor etter is.',
      kart: fjellkjeder,
      plasser: { brikker: ['Appalachene', 'Himalaya', 'Sør-Norge', 'Alpene'], mal: [0, 1, 2, 3].map(r => ({ r, tekst: 'Kart ' + 'ABCD'[r] })) },
      answer: 'A er Appalachene, der lange, lave rygger viser foldede berglag. B er Himalaya, som er høyest og stiger rett opp fra sletta i sør. C er Sør-Norge, med fjorder og avrundede vidder. D er Alpene, med spisse tinder og dype U-daler.',
    }, {
      label: 'To gamle og to unge',
      prompt: 'Hvilke to av fjellkjedene ble dannet for mer enn 250 millioner år siden?',
      kart: { ...fjellkjeder, ruter: fjellkjeder.ruter.map((r, i) => ({ ...r, navn: ['Appalachene', 'Himalaya', 'Sør-Norge', 'Alpene'][i] })) },
      choices: ['Appalachene', 'Himalaya', 'Sør-Norge', 'Alpene'], correct: [0, 2], kartvalg: [0, 1, 2, 3].map(r => ({ r })),
      answer: 'Fjellkjeden i Norge ble dannet for rundt 400 millioner år siden, og Appalachene var ferdig dannet for rundt 300 millioner år siden. Siden er begge slitt kraftig ned. Himalaya og Alpene er unge. De ble dannet de siste 50–60 millioner årene, og Himalaya vokser fortsatt.',
    }, {
      label: 'Hvorfor er Norge så høyt?',
      prompt: 'Den gamle fjellkjeden i Norge ble slitt ned for lenge siden. Likevel når fjellene i Jotunheimen nesten 2 500 meter. Hvordan kan det forklares?',
      kart: { id: 'fk-skandinavia', alt: 'Relieffkart over Sør-Norge.', jord: [7.7, 61.5, 260000, 45, 0], profil: { fra: [2, 52], til: [98, 60], hav: true } },
      sjekk: ['Landet er hevet på nytt lenge etter at fjellkjeden var slitt ned.', 'Hevingen var størst i vest, så landet heller mot øst.', 'Elver og breer har gravd dype daler og fjorder i den hevede flata.', 'Noe av den gamle, slake overflata finnes fortsatt som vidder mellom dalene.'],
    }],
  } },
];
