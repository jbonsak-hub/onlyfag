const figureFolder = '/assets/geography/landform-exercises/practice-figures/';

export const landscapeFigure = {
  src: figureFolder + 'activity-geiranger.jpg',
  alt: 'Den smale Geirangerfjorden slynger seg mellom bratte fjellsider.',
  credit: {
    label: 'Geirangerfjorden · Svein Magne Tunli, CC BY-SA 4.0',
    href: 'https://commons.wikimedia.org/wiki/File:View_over_Geirangerfjorden,_M%C3%B8re_og_Romsdal,_Norway.jpg#Licensing',
  },
};

export const landscapeTimeline = [
  { id: 'old-surface', label: 'Ved starten av jordas oldtid var store deler av det som i dag er Norge, slitt ned til et lavt slettelandskap.' },
  { id: 'collision', label: 'Landområdene som i dag omfatter Norge og Grønland, kolliderte. Store bergflak ble skjøvet inn over landet og dannet skyvedekker i den kaledonske fjellkjeden.' },
  { id: 'mountain-erosion', label: 'Den kaledonske fjellkjeden ble gradvis slitt ned, og landskapet ble igjen lavt og forholdsvis flatt.' },
  { id: 'atlantic-opening', label: 'Norge og Grønland gled fra hverandre. Landet ble hevet, mest i vest. Gamle sletter ble til vidder, og noen høyere partier ble stående som høyfjell.' },
  { id: 'river-valleys', label: 'I tertiærtiden skar elvene seg ned i det hevede landskapet og dannet V-daler. Erosjonen var særlig kraftig vestover, der elvene hadde størst fall.' },
  { id: 'glacial-valleys', label: 'Gjennom kvartærtidens mange istider gjorde isbreene gamle elvedaler bredere og dypere, slik at de fikk U-form.' },
  { id: 'fjords', label: 'Da innlandsisen trakk seg tilbake mot slutten av siste istid, fylte havet de dypeste bredalene. Slik ble de til fjorder.' },
  { id: 'marine-clay', label: 'I fjordene og over det oversvømte lavlandet sank fine leirpartikler til bunns. Slik ble lag av marin leire bygd opp.' },
  { id: 'postglacial-uplift', label: 'Da vekten av innlandsisen forsvant, fortsatte landet å heve seg. Deler av den gamle havbunnen kom opp på land.' },
  { id: 'young-landforms', label: 'Elver har bygd opp elvevifter, elvesletter og deltaer og gravd raviner i de tørrlagte leirslettene. Der marin leire har blitt kvikk, kan det gå kvikkleireskred.' },
];

const landforms = {
  'u-valley': 'U-dal',
  'hanging-valley': 'Hengende dal',
  fjord: 'Fjord',
  cirque: 'Botn',
  horn: 'Tind',
  arete: 'Egg',
  striations: 'Skuringsstriper',
  'roche-moutonnee': 'Rundsva',
  'end-moraine': 'Endemorene',
  'ground-moraine': 'Bunnmorene',
  'ice-margin-delta': 'Isranddelta',
  'dammed-fjord-lake': 'Fjordsjø med løsmasseterskel',
  'v-valley': 'V-dal',
  canyon: 'Canyon',
  pothole: 'Jettegryte',
  ravine: 'Ravine',
  fan: 'Elvevifte',
  delta: 'Delta',
  meander: 'Meandersving',
  floodplain: 'Elveslette',
  oxbow: 'Kroksjø',
};

const glacialErosion = ['u-valley', 'hanging-valley', 'fjord', 'cirque', 'horn', 'arete', 'striations', 'roche-moutonnee'];
const glacialDeposition = ['end-moraine', 'ground-moraine'];
const riverErosion = ['v-valley', 'canyon', 'pothole', 'ravine'];
const riverDeposition = ['fan', 'delta'];
const riverBoth = ['meander', 'floodplain', 'oxbow'];

const processes = [
  { id: 'erosion', label: 'Erosjon' },
  { id: 'deposition', label: 'Avsetning' },
  { id: 'both', label: 'Erosjon og avsetning' },
];

function cards(group, ids) {
  return ids.map(id => ({ id, label: landforms[id], group }));
}

export const landformSorts = [
  {
    id: 'river-or-glacier',
    title: 'Elv eller isbre?',
    figure: {
      src: figureFolder + 'activity-nigardsbreen.jpg',
      alt: 'Nigardsbreen strekker seg ned i fjelldalen bak det blågrønne Nigardsbrevatnet.',
      credit: {
        label: 'Nigardsbreen og Nigardsbrevatnet · Palickap, CC BY-SA 4.0',
        href: 'https://commons.wikimedia.org/wiki/File:Nigardsbreen_(34).jpg#Licensing',
      },
    },
    prompt: 'Hva har i hovedsak formet hver landform? Plasser begrepene under elv eller isbre.',
    groups: [
      { id: 'river', label: 'Dannet av elver' },
      { id: 'glacier', label: 'Dannet av isbreer' },
    ],
    items: [
      ...cards('river', [...riverErosion, ...riverDeposition, ...riverBoth]),
      ...cards('glacier', [...glacialErosion, ...glacialDeposition]),
    ],
    explanation: 'Breene gravde ut bredalene som havet senere fylte. Rennende vann former raviner og borer ut jettegryter når stein roterer i vannvirvler. Vannet som danner en jettegryte, kan også være smeltevann fra en bre.',
  },
  {
    id: 'glacial-processes',
    title: 'Landformer etter isbreer',
    figure: {
      src: figureFolder + 'activity-aletsch.jpg',
      alt: 'Den brede Aletschbreen fyller dalbunnen. Lange, mørke steinbånd ligger oppå isen.',
      credit: {
        label: 'Aletschbreen · GabrielleMerk, CC BY-SA 4.0',
        href: 'https://commons.wikimedia.org/wiki/File:AletschGlacier_Konkordia.jpg#Licensing',
      },
    },
    prompt: 'Sorter etter hvordan isbreene og smeltevannet formet landskapet.',
    groups: processes,
    items: [
      ...cards('erosion', glacialErosion),
      ...cards('deposition', [...glacialDeposition, 'ice-margin-delta']),
      ...cards('both', ['dammed-fjord-lake']),
    ],
    explanation: 'En bre kan grave ut bassenget til en fjordsjø. Ved Eidfjordvatnet avsatte smeltevannet også løsmasser foran breen, så det ble dannet en terskel ved utløpet.',
  },
  {
    id: 'river-processes',
    title: 'Landformer dannet av elver',
    figure: {
      src: figureFolder + 'activity-beni.jpg',
      alt: 'Satellittbilde av elva Beni i Bolivia. Det aktive elveløpet slynger seg over en slette med bueformede innsjøer.',
      credit: {
        label: 'Elva Beni i Bolivia · Landsat 8, USGS',
        href: 'https://www.usgs.gov/media/images/oxbows-bolivia',
      },
    },
    prompt: 'Sorter etter om elva gravde ut formen, bygde den opp med løsmasser eller gjorde begge deler.',
    groups: processes,
    items: [
      ...cards('erosion', riverErosion),
      ...cards('deposition', riverDeposition),
      ...cards('both', riverBoth),
    ],
    explanation: 'I en meandersving graver elva i yttersvingen og legger igjen løsmasser i innersvingen. Elva kan skjære av svingen og tette endene med løsmasser, slik at en kroksjø blir igjen. Når elveløpet flytter seg og flommer legger igjen sedimenter, formes elvesletta.',
  },
];
