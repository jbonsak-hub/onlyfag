/* Innholdet i de to vinduene: «Lenker og filer» og «Kilder og forenklinger». Alt som lå på den gamle siden, er med her. */
const KMZ = '/assets/geography/google-earth/';
export const LENKER = [
  ['Platene og plategrensene', [
    ['Plategrenser i Google My Maps', 'https://www.google.com/maps/d/viewer?mid=105PobuL643Yr0Gh5O478-RHzWksbtCc&ll=1.9227332786788196%2C0&z=2', 'Verdenskart der grensene har farge etter type.'],
    ['Plategrenser til Google Earth', KMZ + 'plategrenser.kmz', 'Legger grensene oppå kartet.'],
    ['EarthRef', 'https://earthref.org/ERDA/1367/', 'Tallene bak kartene over plategrensene.'],
    ['USGS: Flyter platene på magma?', 'https://www.usgs.gov/faqs/are-tectonic-plates-floating-magma', 'Kort svar på et vanlig spørsmål. Engelsk.'],
  ]],
  ['Jordskjelv', [
    ['USGS: de siste jordskjelvene', 'https://earthquake.usgs.gov/earthquakes/map/?extent=-68.00757,-68.90625&extent=74.77584,298.82813', 'Kart som oppdateres hele tida.'],
    ['EarthScope: slik brer bølgene seg', 'https://www.earthscope.org/app/swaves/', 'Animasjon. Engelsk.'],
    ['BGS: hvorfor det blir jordskjelv', 'https://www.bgs.ac.uk/discovering-geology/earth-hazards/earthquakes/what-causes-earthquakes/', 'Også om jordas oppbygning. Engelsk.'],
    ['Jordskjelv til Google Earth', KMZ + 'jordskjelv-m5-1994-2023.kmz', 'Magnitude 5 og høyere, 1994–2023. Fargene viser dybden.'],
  ]],
  ['Vulkaner og havbunn', [
    ['Vulkaner til Google Earth', KMZ + 'vulkaner-holocen.kmz', 'Vulkaner som har vært aktive siden siste istid.'],
    ['Jordskorpas alder til Google Earth', KMZ + 'age-of-lithosphere.kmz', 'Alderen på kontinentene og havbunnen.'],
    ['SERC: Google Earth-filer', 'https://serc.carleton.edu/sp/library/google_earth/examples/49004.html', 'Vulkaner, jordskjelv og havbunnens alder. Engelsk.'],
  ]],
  ['Google Earth', [
    ['Åpne Google Earth', 'https://earth.google.com/', 'I nettleseren.'],
    ['Google Earth Pro', 'https://www.google.com/earth/about/versions/#earth-pro', 'Program til PC og Mac.'],
  ], 'Last ned en fil og åpne den i Google Earth, så legger innholdet seg oppå kartet.'],
  ['Les mer', [
    ['Terra Nova', 'https://skole.aschehoug.no/produktkatalog/terra-nova', 'Aschehoug.'],
    ['Geografi', 'https://geografi.cappelendamm.no/', 'Cappelen Damm.'],
    ['NDLA', 'https://ndla.no/', ''],
    ['Store norske leksikon', 'https://snl.no/', ''],
    ['Wikipedia', 'https://no.wikipedia.org/', ''],
  ]],
];
export const FORENKLET = [
  'Høydene i snittene er tegnet mye større enn de er. Fjell og dyphavsgroper ville knapt synes i riktig målestokk. Søylene av havbunn og kontinent, og omrisset av de to vulkanene, har riktig målestokk.',
  'Det store bildet samler steder som ligger langt fra hverandre, i ett landskap. Ingen plass på jorda ser slik ut.',
  'Fargene inne i jorda er valgt for å skille lagene. Mantelen er fast berg og ikke en glødende væske. Magmaen er tegnet i større mengder enn den finnes i.',
  'I tsunamibildet er havbunnen og bølgene tegnet mange ganger for høye, og flere øyeblikk er vist samtidig.',
  'Forkastningen mellom platene som glir forbi hverandre, er tegnet som en tydelig, mørk strek. I virkeligheten ligger platene tett inntil hverandre.',
  'Kartet over Pangea viser dagens kyster og landskap. Kystene, fjellene og klimaet var annerledes den gangen.',
  'Det er tegnet få piler på kartet over platene. De viser hvordan de to platene flytter seg i forhold til hverandre akkurat der, og lange piler betyr stor fart.',
];
export const USIKKERT = [
  'Forskerne er enige om at platedrag betyr mest, men ikke om nøyaktig hvor mye de andre kreftene bidrar.',
  'Hvor dypt varmen under hotspotene kommer fra, er ikke avklart for alle stedene.',
  'Noen mener at de norske fjellene ble løftet sent, andre at de aldri har vært helt slitt ned.',
  'Alderen på hendelsene i Norges historie er avrundet. Tallet på istider kommer an på hva man regner som en istid.',
];
export const KILDER = [
  ['Jordas lag og platene', [['SNL: jordskorpen', 'https://snl.no/jordskorpen'], ['SNL: litosfæren', 'https://snl.no/litosf%C3%A6ren'], ['SNL: mantelen', 'https://snl.no/mantelen'], ['SNL: platetektonikk', 'https://snl.no/platetektonikk'], ['SNL: Alfred Wegener', 'https://snl.no/Alfred_Wegener'], ['SNL: mesosaurer', 'https://snl.no/mesosaurer'], ['SNL: Pangea', 'https://snl.no/Pangea'], ['SNL: Marianegropen', 'https://snl.no/Marianegropen']]],
  ['Kart og tall', [['Bird 2003: plategrenser', 'https://agupubs.onlinelibrary.wiley.com/doi/10.1029/2001GC000252'], ['SERC: havbunnens alder', 'https://serc.carleton.edu/sp/library/google_earth/examples/49004.html'], ['Torsvik mfl. 2008: kontinentenes bevegelse', 'https://deepblue.lib.umich.edu/bitstream/2027.42/94772/1/rog1664.pdf']]],
  ['Vulkaner, jordskjelv og tsunami', [['SNL: vulkan', 'https://snl.no/vulkan'], ['SNL: magma', 'https://snl.no/magma'], ['USGS: pyroklastiske strømmer', 'https://www.usgs.gov/programs/VHP/pyroclastic-flows-move-fast-and-destroy-everything-their-path'], ['SNL: jordskjelv', 'https://snl.no/jordskjelv'], ['SNL: tsunami', 'https://snl.no/tsunami']]],
  ['Bergarter', [['SNL: bergarter', 'https://snl.no/bergarter'], ['SNL: iddefjordsgranitt', 'https://snl.no/iddefjordsgranitt'], ['SNL: Kolsås', 'https://snl.no/Kols%C3%A5s'], ['SNL: ringerikssandstein', 'https://snl.no/Ringerikssandstein'], ['SNL: marmor', 'https://snl.no/marmor']]],
  ['Norge', [['SNL: Norges geologi', 'https://snl.no/Norges_geologi'], ['SNL: Den kaledonske fjellkjeden', 'https://snl.no/Den_kaledonske_fjellkjeden'], ['SNL: Oslofeltet', 'https://snl.no/Oslofeltet'], ['SNL: landheving', 'https://snl.no/landheving_og_landsenking']]],
];
