// Stedene i «Fagsamtale» om vær og klima. Overskriften sier bare hvor vi er, så eleven må lese været ut av kartet.
import { S, foto, graf, kart, maliregn, manedsakse, p, sted } from './felles.js?v=v2';

const samtale = (id, title, figur, beskriv, forklar, videre) => ({ id: 'klima-' + id, title, kart: figur, parts: [{ label: 'Beskriv', ...beskriv }, { label: 'Forklar', ...forklar }, { label: 'Gå videre', ...videre }] });
const vis = (id, alt, spec) => kart(id, { alt, jordSkjult: true, ...spec });
const prikk = (id, lo, la) => sted(id, lo, la, '', { klasse: 'prikk' });
const N = (lo, la) => p('k-norden', lo, la), A = (lo, la) => p('k-nordatlanteren', lo, la), V = (lo, la) => p('k-verden', lo, la), Q = (lo, la) => p('k-stillehav', lo, la);

export const steder = [
  samtale('lavtrykk', 'Nord-Atlanteren', vis('k-nordatlanteren', 'Værkart over Nord-Atlanteren.', { intro: [15000, 'I oktober 2026 krysset restene av en orkan Atlanterhavet. På Island ble det målt vindkast på over 200 kilometer i timen.'], vaer: { navn: 'isaias', isobarer: 5, terskel: 5, vind: true, start: 0 }, tid: {} }), {
    prompt: 'Spill av kartet. Beskriv hvordan uværet flytter og endrer seg, og hvordan vinden blåser rundt det.',
    sjekk: ['Lavtrykket flytter seg fra vest mot øst over havet.', 'Strekene med likt lufttrykk blir flere og ligger tettere. Lavtrykket blir dypere.', 'Vinden blåser mot klokka og litt innover mot midten.'],
  }, {
    prompt: 'Forklar hvorfor det blåser, og hvorfor vinden går i ring i stedet for rett inn mot midten.',
    begreper: ['lavtrykk', 'høytrykk', 'corioliseffekten', 'vind'],
    sjekk: ['Lufta strømmer fra høyere trykk mot lavere trykk. Det er vind.', 'Jorda roterer. Derfor bøyes vinden mot høyre på den nordlige halvkula.', 'Jo tettere strekene ligger, desto sterkere blir vinden.', 'I midten stiger lufta og danner skyer og nedbør.'],
  }, {
    prompt: 'Hvordan ville det sett ut på den sørlige halvkula? Og hvorfor kommer lavtrykkene våre som regel fra vest?',
    begreper: ['corioliseffekten', 'vestavinder', 'polarfronten'],
    sjekk: ['I sør bøyes vinden mot venstre, så den går med klokka rundt et lavtrykk.', 'Norge ligger i vestavindsbeltet, mellom 30 og 60 grader og litt nord for det.', 'Lavtrykkene dannes ofte ved polarfronten, der varm og kald luft møtes.'],
  }),
  samtale('hoytrykk', 'Norden, 27. juli 2018', vis('k-norden', 'Værkart over Norden en dag i juli.', { intro: [6200, 'Sommeren 2018 ble gresset gult i store deler av Norden. Bekker tørket inn, og bøndene slapp opp for fôr.'], vaer: { navn: 'hoytrykk', farge: 'temp', isobarer: 4, vind: true, senter: false } }), {
    prompt: 'Beskriv temperaturen, vinden og lufttrykket over Norge og Sverige denne dagen.',
    sjekk: ['Det er svært varmt på land og kjøligere over havet.', 'Trykket er høyest i øst.', 'Strekene ligger langt fra hverandre, og vinden er svak.'],
  }, {
    prompt: 'Forklar hvorfor et høytrykk om sommeren gir varmt og tørt vær.',
    begreper: ['høytrykk', 'kondensasjon', 'kortbølget stråling'],
    sjekk: ['Lufta synker i et høytrykk.', 'Når lufta synker, blir den varmere og tørrere. Da dannes det ikke skyer.', 'Sola skinner fra klar himmel og varmer bakken hele dagen.'],
  }, {
    prompt: 'Hva slags vær gir et høytrykk over Østlandet i januar? Hvorfor er det så annerledes?',
    begreper: ['langbølget stråling', 'innlandsklima'],
    sjekk: ['Det blir klart, stille og kaldt.', 'Dagene er korte og sola står lavt, så lite energi kommer inn.', 'Uten skyer forsvinner varmestrålingen fra bakken rett ut om natta.', 'Kald luft er tung og blir liggende i dalene.'],
  }),
  samtale('fjell-og-regn', 'Sør-Norge', vis('sornorge', 'Relieffkart over Sør-Norge med to punkter.', { punkter: [prikk('sornorge', 5.43, 61.02), prikk('sornorge', 8.28, 61.88)], lag: [{ tekst: 'A · 3 610 mm i året', pos: p('sornorge', 6.1, 60.75) }, { tekst: 'B · 294 mm i året', pos: p('sornorge', 9.2, 62.1) }] }), {
    prompt: 'Sammenlign de to stedene. Hvor ligger de i forhold til havet og fjellene?',
    sjekk: ['A ligger nær kysten, der fjellene begynner å stige.', 'B ligger i en dal på østsida av de høyeste fjellene.', 'Det regner omtrent tolv ganger så mye ved A.'],
    fasitlag: [{ tekst: 'Brekke', pos: p('sornorge', 4.4, 61.25) }, { tekst: 'Skjåk', pos: p('sornorge', 7.4, 62.25) }],
  }, {
    prompt: 'Forklar forskjellen. Følg lufta fra havet, over fjellet og ned på den andre sida.',
    begreper: ['orografisk nedbør', 'kondensasjon', 'regnskygge', 'vestavinder'],
    sjekk: ['Vestavinden bærer fuktig luft inn fra havet.', 'Fjellet presser lufta opp. Den avkjøles, og vanndampen blir til skyer og regn.', 'På den andre sida synker lufta. Den er varmere og har mistet mye av vannet.', 'Skjåk ligger i regnskyggen.'],
  }, {
    prompt: 'I Skjåk har bøndene vannet åkrene i hundrevis av år. Hva kan endre seg for A og B når klimaet blir varmere?',
    begreper: ['ekstremvær', 'klimatilpasning', 'fordampning'],
    sjekk: ['Varmere luft kan bære mer vanndamp, så det kan falle mer regn på Vestlandet.', 'Det gir større fare for flom og skred.', 'I Skjåk kan høyere temperatur gi mer fordampning og større behov for vanning.', 'Tiltak må tilpasses stedet.'],
  }),
  samtale('vatt-og-tort', 'En øy i Stillehavet', vis('k-hawaii', 'Relieffkart over en øy med to høye fjell.', { intro: [9500, 'Dette er den største av Hawaii-øyene, midt i Stillehavet. Mange reiser hit for sol og bading. Men noen steder på øya regner det nesten hver dag.'], jord: [-155.5, 19.6, 180000, 40, 0], lag: [{ pil: [[94, 20], [78, 30]] }] }), {
    prompt: 'Pila viser vinden. Hvilken side av øya tror du er våt, og hvilken er tørr? Se på terrenget og fargene.',
    sjekk: ['Østsida er våt, for der treffer vinden fjellet.', 'Vestsida er tørr, for den ligger bak fjellene.'],
    fasitlag: [{ tekst: 'Hilo · 3 063 mm', pos: p('k-hawaii', -154.93, 19.86) }, { tekst: 'Kona · 253 mm', pos: p('k-hawaii', -156.15, 19.52) }],
  }, {
    prompt: 'Forklar hvorfor det regner tolv ganger så mye på den ene sida.',
    begreper: ['passatene', 'orografisk nedbør', 'kondensasjon', 'regnskygge'],
    sjekk: ['Passatvinden blåser fra nordøst nesten hele året.', 'Lufta er fuktig etter en lang ferd over varmt hav.', 'Den stiger på østsida, avkjøles og gir nedbør.', 'På vestsida synker lufta og er tørr.'],
  }, {
    prompt: 'Vi finner det samme mønsteret på Vestlandet, men der er vestsida våt. Hvorfor er det omvendt?',
    begreper: ['vestavinder', 'passatene', 'corioliseffekten'],
    sjekk: ['Vestlandet ligger i vestavindsbeltet, så lufta kommer fra vest.', 'Øya ligger omtrent 20 grader nord, i passatbeltet, der vinden kommer fra nordøst.', 'Corioliseffekten bøyer vinden mot høyre i begge beltene.'],
  }),
  samtale('havbris', 'Vestkysten av Australia', vis('k-perth', 'Kart over en kyst med en by.', { intro: [9000, 'Perth er en millionby langt fra alle andre storbyer. Om sommeren er det ofte over 30 grader midt på dagen, og da venter folk på ettermiddagen.'], jord: [115.86, -31.95, 90000, 40, 0], punkter: [prikk('k-perth', 115.86, -31.95)], lag: [{ tekst: 'Perth', pos: p('k-perth', 116.06, -31.95) }] }), {
    prompt: 'Se for deg en varm sommerdag i Perth. Beskriv hvordan temperaturen på land og i havet endrer seg fra morgen til ettermiddag.',
    sjekk: ['Bakken varmes raskt opp når sola står høyt.', 'Havet holder nesten samme temperatur hele dagen.', 'Midt på dagen er det mye varmere over land enn over havet.'],
  }, {
    prompt: 'Forklar hvorfor det blåser fra havet om ettermiddagen.',
    begreper: ['pålandsvind', 'lavtrykk', 'høytrykk'],
    sjekk: ['Lufta over land blir varm, utvider seg og stiger.', 'Trykket ved bakken blir lavere over land enn over havet.', 'Kjølig luft strømmer fra havet og inn over land.'],
    fasitlag: [{ pil: [[14, 58], [40, 50]] }],
  }, {
    prompt: 'Hva skjer om natta? Og hva har dette til felles med monsunen i India?',
    begreper: ['fralandsvind', 'monsun'],
    sjekk: ['Om natta kjøles land raskest. Da snur vinden og blåser ut mot havet.', 'I monsunen skjer noe lignende i mye større målestokk.', 'Der skifter vinden retning med årstidene, ikke med dag og natt.'],
  }),
  samtale('ettermiddagsbyger', 'Sørøst i USA', { ...graf({ alt: 'Hvor mye regn som faller time for time gjennom døgnet.', grafer: [{ x: { min: -.5, maks: 23.5, merker: [0, 3, 6, 9, 12, 15, 18, 21].map(t => [t, String(t).padStart(2, '0')]), les: t => 'Kl. ' + String(t).padStart(2, '0') }, felt: [{ y: [0, 30], steg: 10, enhet: 'mm', navn: 'Regn i Orlando i juli, fordelt på timene i døgnet', serier: [{ type: 'soyle', data: S.orlando.map((v, i) => [i, v]), farge: 'p' }] }] }] }) }, {
    prompt: 'Når på døgnet kommer regnet? Beskriv mønsteret.',
    sjekk: ['Det regner lite om natta og om morgenen.', 'Regnet øker utover ettermiddagen.', 'Det meste kommer i noen få timer på ettermiddagen og tidlig kveld.'],
  }, {
    prompt: 'Forklar hvordan solskinn om morgenen kan bli til torden om ettermiddagen.',
    begreper: ['konvektiv nedbør', 'fordampning', 'kondensasjon', 'kondensasjonskjerner'],
    sjekk: ['Sola varmer bakken, og bakken varmer lufta.', 'Varm og fuktig luft stiger raskt.', 'Lufta avkjøles, og vanndampen kondenserer på små partikler.', 'Skyen vokser høyt, og det kommer kraftige byger.'],
  }, {
    prompt: 'Vi får slike byger på Østlandet også. Når på året, og hvorfor ikke om vinteren?',
    begreper: ['konvektiv nedbør', 'frontnedbør'],
    sjekk: ['De kommer om sommeren, oftest på varme ettermiddager.', 'Om vinteren er sola for svak til å varme bakken nok.', 'Da kommer det meste av nedbøren med fronter.'],
  }),
  samtale('front', 'Vestlandet, en kveld i november', vis('k-norden', 'Temperatur og vind over Norden.', { intro: [7400, 'Bergen er kjent for regn. Kvelden 18. november 2020 skiftet været brått.'], vaer: { navn: 'front', farge: 'temp', vind: true, isobarer: false, start: 0 }, tid: { start: 4 }, punkter: [prikk('k-norden', 5.33, 60.39)], lag: [{ tekst: 'Bergen', pos: N(2.2, 60.1) }] }), {
    prompt: 'Spill av kartet. Beskriv hva som skjer med temperaturen og vinden i Bergen.',
    sjekk: ['Først er det mildt, med vind fra sør eller sørvest.', 'Så kommer kald luft inn fra nordvest.', 'Temperaturen faller brått, og vinden dreier.'],
  }, {
    prompt: 'Hva slags front er dette? Forklar hva som skjer der den kalde og den varme lufta møtes.',
    begreper: ['kaldfront', 'frontnedbør', 'kondensasjon', 'polarfronten'],
    sjekk: ['Det er en kaldfront.', 'Den kalde lufta er tyngst og skyver seg inn under den varme.', 'Den varme lufta løftes raskt, avkjøles og danner skyer.', 'Det gir kort og kraftig nedbør.'],
  }, {
    prompt: 'Hvordan ville du merket en varmfront i stedet? Og hva skjer hvis kaldfronten tar igjen varmfronten?',
    begreper: ['varmfront', 'okklusjon'],
    sjekk: ['Ved en varmfront glir varm luft sakte opp over kald luft. Regnet er lettere og varer lenger.', 'Etterpå blir det mildere.', 'Tar kaldfronten igjen varmfronten, løftes den varme lufta helt opp fra bakken. Det heter en okklusjon.'],
  }),
  samtale('varm-vintervind', 'Nordmøre, 2. januar 2020', vis('k-norden', 'Værkart over Norden i januar 2020.', { intro: [5200, 'Innerst i en fjord på Nordmøre ble det satt norsk varmerekord 2. januar 2020. Så varmt har det aldri vært målt i Norge i en vintermåned.'], vaer: { navn: 'fon', isobarer: 5, vind: true, start: 12 }, punkter: [prikk('k-norden', 8.56, 62.67)], lag: [{ tekst: 'Sunndalsøra 19 °C', pos: N(14.6, 62.2) }] }), {
    prompt: 'Det ble 19 grader på Sunndalsøra midt på vinteren. Beskriv vinden over Sør-Norge denne dagen.',
    sjekk: ['Det blåser kraftig fra sørvest.', 'Lufta må over høye fjell før den når Sunndalsøra.', 'Sunndalsøra ligger på lesida, innerst i en fjord.'],
  }, {
    prompt: 'Forklar hvordan vinden kunne bli så varm.',
    begreper: ['fønvind', 'kondensasjon', 'orografisk nedbør'],
    sjekk: ['Fuktig luft stiger på den ene sida av fjellet, avkjøles og gir regn.', 'Når vanndampen kondenserer, frigjøres varme. Derfor synker temperaturen sakte.', 'På den andre sida er lufta tørr. Da stiger temperaturen raskt når lufta synker.', 'Lufta blir varmere enn den var på samme høyde før fjellet.'],
  }, {
    prompt: 'Er rekorden et bevis på klimaendringer? Begrunn.',
    begreper: ['vær', 'klima', 'normalperiode'],
    sjekk: ['Én varm dag er vær, ikke klima.', 'For å si noe om klima må vi se på gjennomsnitt over 30 år.', 'Et varmere klima gjør at det skal mindre til for å slå slike rekorder.'],
  }),
  samtale('to-kyster', 'To kyster, samme breddegrad', kart('k-nordatlanteren', { alt: 'Temperaturen i havoverflata i Nord-Atlanteren i januar.', dempet: true, vaer: { navn: 'atlanter', hav: true, farge: 'sst', dekk: true, alfa: .82 }, punkter: [prikk('k-nordatlanteren', -61.7, 56.5), prikk('k-nordatlanteren', 5.3, 60.4)], lag: [{ tekst: 'Nain −17 °C', pos: A(-73, 58.5) }, { tekst: 'Bergen +3 °C', pos: A(17, 60.2) }] }), {
    prompt: 'Tallene er vanlig temperatur i januar. Beskriv hvordan havtemperaturen er ved de to byene.',
    sjekk: ['Havet er nær frysepunktet ved Nain i Canada.', 'Ved Bergen er det flere grader varmere.', 'En tunge med varmt vann strekker seg på skrå over havet, fra sørvest mot nordøst.'],
  }, {
    prompt: 'Forklar hvorfor vinteren er så mye mildere i Bergen.',
    begreper: ['Golfstrømmen', 'nordatlantiske strøm', 'vestavinder', 'kystklima'],
    sjekk: ['Golfstrømmen og Den nordatlantiske strøm frakter varmt vann mot Norge.', 'Vestavinden blåser over det milde havet og tar varmen med inn over land.', 'Ved Nain kommer vinden fra det kalde innlandet, og en kald havstrøm renner sørover.'],
  }, {
    prompt: 'Hva driver strømmene i Atlanterhavet, og hvorfor kan smeltevann fra Grønland påvirke dem?',
    begreper: ['dypvannsdannelse', 'havstrøm', 'corioliseffekten'],
    sjekk: ['Vinden driver strømmene i overflata.', 'I nord blir vannet kaldt og salt. Da er det tungt og synker.', 'Smeltevann er ferskt og gjør overflata lettere, så mindre vann synker.', 'Da kan sirkulasjonen bli svakere.'],
  }),
  samtale('orkenbeltet', 'Hele verden', vis('k-verden', 'Relieffkart over hele verden.', { lag: [30, 0, -30].flatMap((b, i) => [{ linje: [V(-180, b), V(180, b)], farge: '#17303c', bredde: 1.2, stiplet: true }, { tekst: ['30° N', 'Ekvator', '30° S'][i], pos: V(-163, b), svak: true }]) }), {
    prompt: 'Finn de store ørkenene og de store regnskogene. Hvilket mønster ser du?',
    sjekk: ['Regnskogene ligger nær ekvator: Amazonas, Kongo og Indonesia.', 'Mange av de største ørkenene ligger rundt 30 grader nord og sør, for eksempel Sahara, Kalahari og ørkenene i Australia.', 'Mønsteret er omtrent det samme på begge sider av ekvator.'],
    fasitlag: [{ tekst: 'Sahara', pos: V(10, 23) }, { tekst: 'Kalahari', pos: V(22, -23) }, { tekst: 'Amazonas', pos: V(-62, -5) }, { tekst: 'Kongo', pos: V(22, 2) }],
  }, {
    prompt: 'Forklar mønsteret. Følg lufta fra den stiger ved ekvator til den kommer tilbake.',
    begreper: ['ITCZ', 'lavtrykk', 'høytrykk', 'passatene', 'kondensasjon'],
    sjekk: ['Sola varmer mest ved ekvator. Fuktig luft stiger og gir mye regn.', 'Høyt oppe strømmer lufta mot nord og sør.', 'Rundt 30 grader synker den. Da blir den varm og tørr, og det dannes få skyer.', 'Ved bakken blåser passatene tilbake mot ekvator.'],
  }, {
    prompt: 'Shanghai og Houston ligger også nær 30 grader nord, men er grønne og regnfulle. Hvordan kan det ha seg?',
    begreper: ['monsun', 'fordampning'],
    sjekk: ['Begge ligger på østkysten av store kontinenter, ved varmt hav.', 'Om sommeren kommer det fuktig luft inn fra havet.', 'Mønsteret er en hovedregel. Hav, fjell og vindretning lager unntak.'],
  }),
  samtale('regnbeltet', 'Sør for Sahara', graf({ alt: 'Regn måned for måned sør i Mali.', grafer: [{ x: manedsakse, felt: [{ y: [0, 250], steg: 50, enhet: 'mm', navn: 'Regn sør i Mali', serier: [{ type: 'soyle', data: maliregn, farge: 'p' }] }] }] }), {
    prompt: 'Beskriv året sør i Mali. Når regner det, og når er det tørt?',
    sjekk: ['Nesten alt regnet kommer fra mai til oktober.', 'August er våtest, med over 200 millimeter.', 'Fra november til mars regner det nesten ikke.'],
  }, {
    prompt: 'Forklar hvorfor det er en regntid og en tørketid her.',
    begreper: ['ITCZ', 'sommersolverv', 'passatene'],
    sjekk: ['Regnbeltet ved ekvator følger etter sola.', 'Om sommeren vår står sola høyest nord for ekvator, og regnbeltet når hit.', 'Om vinteren ligger beltet sør for ekvator. Da blåser tørr luft fra Sahara.'],
  }, {
    prompt: 'Kommer regnet to uker for sent, kan det bli matmangel. Hvorfor er bønder her mer sårbare enn bønder i Norge?',
    begreper: ['klimatilpasning', 'ekstremvær'],
    sjekk: ['De fleste har én vekstsesong og ingen vanning.', 'Mange lever av det de dyrker selv, og har lite penger spart.', 'Korn som tåler tørke, vanning og bedre værvarsler kan hjelpe.'],
  }),
  samtale('monsun', 'Sør-Asia', vis('k-india', 'Kart over Sør-Asia med vind og nedbør.', { intro: [14000, 'I India bor det over 1,4 milliarder mennesker. Når regnet kommer, avgjør om det blir nok mat og vann.'], lyst: true, jord: [78, 16, 4200000], vaer: { navn: 'monsun', farge: 'regn', vind: true }, tid: { sekunder: 10 } }), {
    prompt: 'Spill av året. Beskriv hvordan vinden og regnet endrer seg fra januar til juli.',
    sjekk: ['I januar blåser det fra land og ut over havet, og det er tørt over India.', 'I juli har vinden snudd og kommer fra havet.', 'Da regner det kraftig, mest på vestkysten og ved Himalaya.'],
  }, {
    prompt: 'Forklar hvorfor vinden snur.',
    begreper: ['monsun', 'sommermonsun', 'lavtrykk', 'høytrykk'],
    sjekk: ['Om sommeren varmes landjorda mer enn havet.', 'Lufta over land stiger, og det blir lavtrykk der.', 'Fuktig luft strømmer inn fra havet, stiger og gir regn.', 'Om vinteren er land kaldest. Da er trykket høyest over land, og vinden snur.'],
  }, {
    prompt: 'Monsunen er livsviktig, men den kan også ta liv. Forklar begge deler. Hva kan skje når lufta blir varmere?',
    begreper: ['ekstremvær', 'klimatilpasning', 'fordampning'],
    sjekk: ['Jordbruket, brønnene og vannkrafta er avhengige av regnet.', 'For mye regn på kort tid gir flom og skred.', 'Varmere luft kan bære mer vanndamp, så de kraftigste regnværene kan bli verre.'],
  }),
  samtale('stillehavet', 'Stillehavet, desember 1997', kart('k-stillehav', { alt: 'Hvor mye varmere eller kaldere havet er enn vanlig.', dempet: true, vaer: { navn: 'pasific', hav: true, farge: 'avvik', dekk: true, alfa: .84, start: 1, desimaler: true }, lag: [{ tekst: 'Peru', pos: Q(285.5, -10), svak: true }, { tekst: 'Indonesia', pos: Q(134, -3), svak: true }] }), {
    prompt: 'Kartet viser hvor mye varmere eller kaldere havet er enn vanlig. Beskriv det du ser langs ekvator.',
    sjekk: ['En lang stripe med uvanlig varmt vann går fra Peru og langt vestover.', 'Det er flere grader varmere enn vanlig utenfor Peru.', 'I vest, ved Indonesia, er det omtrent som vanlig eller litt kaldere.'],
  }, {
    prompt: 'Hva heter dette, og hva har skjedd med vinden?',
    begreper: ['El Niño', 'passatene', 'oppvelling'],
    sjekk: ['Dette er El Niño.', 'Passatvindene er blitt svakere, så varmt vann renner tilbake mot øst.', 'Det kalde, næringsrike vannet slutter å stige opp ved Peru.'],
  }, {
    prompt: 'Hva betyr dette for folk i Peru og i Indonesia? Hva ville vært omvendt under La Niña?',
    begreper: ['La Niña', 'ekstremvær', 'oppvelling'],
    sjekk: ['I Peru blir det kraftig regn og flom, og fisken forsvinner.', 'I Indonesia og Australia blir det tørrere og større fare for skogbrann.', 'Under La Niña er vinden sterkere enn vanlig. Da er det kaldt ved Peru og ekstra vått i vest.'],
  }),
  samtale('regnskogen', 'Amazonas', kart('k-rondonia', { intro: [9000, 'Dette er vest i Brasil, i verdens største regnskog. Hele verden følger med på hvordan det går med den.'], alt: 'Satellittkart over et område med skog og hogst.', jordSkjult: true, jord: [-62.8, -10.2, 260000] }), {
    prompt: 'Beskriv mønsteret i bildet. Hva er skog, og hva er det ikke?',
    sjekk: ['Mørkegrønne områder er regnskog.', 'Lyse striper og firkanter er beite, åker og veier.', 'Stripene ligger på rekke langs rette veier.'],
  }, {
    prompt: 'Forklar hvordan endret arealbruk her påvirker klimaet på hele jorda.',
    begreper: ['avskoging', 'arealbruk', 'karbonlager', 'karbonets kretsløp'],
    sjekk: ['Trærne er et karbonlager.', 'Når de brennes eller råtner, slippes CO₂ ut.', 'Færre trær gir mindre fotosyntese, så mindre CO₂ tas opp.', 'Mer CO₂ i lufta forsterker drivhuseffekten.'],
  }, {
    prompt: 'Forskere frykter at Amazonas kan passere et vippepunkt. Hva kan det bety?',
    begreper: ['vippepunkt', 'tilbakekobling', 'vannets kretsløp'],
    sjekk: ['Skogen lager mye av sitt eget regn. Vannet fordamper fra bladene og faller ned igjen.', 'Mindre skog gir mindre regn, og da tørker mer skog.', 'Til slutt kan skogen fortsette å forsvinne av seg selv og bli til savanne.'],
  }),
  samtale('hullet', 'Nordøst i Sibir', kart('k-batagaika', { intro: [7000, 'Langt øst i Sibir kan det bli 50 minusgrader om vinteren. Her har det kommet et hull i bakken som vokser hvert år.'], alt: 'Satellittkart over et stort hull i bakken.', jordSkjult: true, jord: [134.77, 67.58, 9000, 45, 0] }), {
    prompt: 'Beskriv hullet i midten av kartet. Bruk målestokken til å anslå hvor stort det er.',
    sjekk: ['Det ligner en rumpetroll-form: bred i den ene enden og smal i den andre.', 'Det er omtrent én kilometer langt.', 'Bakken er bar og brun, mens det er grønt rundt.'],
    fasitlag: [{ tekst: 'Batagaika', pos: [52, 66] }],
  }, {
    prompt: 'Forklar hvordan hullet har blitt til.',
    begreper: ['permafrost', 'avskoging', 'albedo'],
    sjekk: ['Bakken har vært frossen hele året og inneholder mye is.', 'Skogen som skygget for sola, ble hogd.', 'Isen smeltet, bakken sank og jorda raste ut.', 'Den bare, mørke jorda tar opp mer sollys, så kanten fortsetter å tine.'],
  }, {
    prompt: 'Hvorfor bekymrer det klimaforskere at permafrost tiner?',
    begreper: ['metan', 'tilbakekobling', 'karbonlager'],
    sjekk: ['Permafrosten er et stort karbonlager med gamle planterester.', 'Når den tiner, bryter bakterier ned restene og slipper ut CO₂ og metan.', 'Det gir mer oppvarming, som tiner mer. Det er en forsterkende tilbakekobling.'],
  }),
  samtale('arktis', 'Rundt Nordpolen', { klasse: foto('', 1).klasse, fast: true, kol: 2, forhold: 1, alt: 'Havisen rundt Nordpolen i september 1984 og september 2026.', ruter: [['is-1984-09', 'September 1984'], ['is-2026-09', 'September 2026']].map(([n, navn]) => ({ src: foto(n, 1).src, navn, forhold: 1 })) }, {
    prompt: 'Sammenlign de to bildene. Hvor er isen borte?',
    sjekk: ['Isen dekker et mye mindre område i 2026.', 'Den har trukket seg bort fra kysten av Russland og Alaska.', 'Det som er igjen, ligger nær Grønland og Canada.'],
  }, {
    prompt: 'Forklar hvorfor det går ekstra fort her, sammenlignet med resten av jorda.',
    begreper: ['albedo', 'tilbakekobling', 'havis', 'energibalanse'],
    sjekk: ['Hvit is sender det meste av sollyset tilbake.', 'Når isen smelter, kommer mørkt hav fram og tar opp mer energi.', 'Havet blir varmere og smelter mer is. Endringen forsterker seg selv.'],
  }, {
    prompt: 'Hvem merker at isen forsvinner? Nevn både ulemper og muligheter.',
    begreper: ['havnivåstigning', 'klimatilpasning'],
    sjekk: ['Isbjørn og sel mister leveområder, og folk som jakter på isen, får det vanskeligere.', 'Skip får kortere vei mellom Europa og Asia. Det kan bli lettere å lete etter olje og gass.', 'Havisen flyter allerede, så den hever ikke havet når den smelter.'],
  }),
  samtale('hvor-varmt', 'Kartet over oppvarmingen', kart('k-verden', { alt: 'Hvor mye varmere det er blitt fra 1961–1990 til 2015–2024.', vaer: { navn: 'varmere', farge: 'endring', dekk: true, alfa: .86, desimaler: true } }), {
    prompt: 'Kartet viser endringen fra 1961–1990 til 2015–2024. Hvor har det skjedd mest og minst?',
    sjekk: ['Mest i Arktis, nesten seks grader på det meste.', 'Mer på land enn over havet.', 'Minst i et område sør for Grønland.'],
    fasitlag: [{ sirkel: [...V(-33, 54), 4.5] }],
  }, {
    prompt: 'Forklar hva som gjør at jorda blir varmere. Skill mellom den naturlige drivhuseffekten og det vi har gjort.',
    begreper: ['drivhuseffekten', 'langbølget stråling', 'klimagass', 'fossile brensler', 'global oppvarming'],
    sjekk: ['Jorda sender ut varmestråling. Klimagassene tar opp en del og sender noe tilbake.', 'Uten drivhuseffekten ville det vært rundt 18 minusgrader i snitt.', 'Når vi brenner kull, olje og gass, blir det mer CO₂. Da holder lufta på mer varme.', 'Også avskoging og jordbruk gir utslipp.'],
  }, {
    prompt: 'Hvordan vet vi at det ikke er sola eller vulkaner som er årsaken?',
    begreper: ['klimamodell', 'solaktivitet', 'iskjerneprøve'],
    sjekk: ['Sola har sendt ut litt mindre energi siden 1980, mens det er blitt varmere.', 'Store vulkanutbrudd gjør jorda kaldere i et par år.', 'Klimamodeller treffer målingene bare når utslippene våre er med.', 'Iskjerner viser at CO₂ ikke har vært så høyt på 800 000 år.'],
  }),
  samtale('co2', 'Et observatorium på Hawaii', graf({ alt: 'CO₂ i lufta fra 1958 til 2026.', grafer: [{ x: { min: 1957, maks: 2028, merker: [1960, 1970, 1980, 1990, 2000, 2010, 2020].map(a => [a, String(a)]), les: a => String(Math.floor(a)) }, felt: [{ y: [310, 435], steg: 20, enhet: 'ppm', navn: 'CO₂ i lufta på Mauna Loa', serier: [{ data: S.co2, farge: 't', tykk: 1.8 }] }] }] }), {
    prompt: 'Beskriv kurven. Hva skjer over lang tid, og hva skjer hvert år?',
    sjekk: ['CO₂ har steget fra omtrent 315 til nær 430 ppm.', 'Kurven blir brattere.', 'Hvert år går den litt opp og litt ned.'],
  }, {
    prompt: 'Forklar både den lange stigningen og den årlige bølgen.',
    begreper: ['fossile brensler', 'karbonets kretsløp', 'avskoging', 'CO₂'],
    sjekk: ['Vi brenner kull, olje og gass og hogger skog. Det gir mer CO₂ for hvert år.', 'Havet og plantene klarer bare å ta opp omtrent halvparten.', 'Om sommeren tar plantene i nord opp CO₂. Om høsten og vinteren kommer det tilbake.'],
  }, {
    prompt: 'Havet tar opp omtrent en firedel av utslippene våre. Hva er bra med det, og hva er problemet?',
    begreper: ['havforsuring', 'karbonlager'],
    sjekk: ['Det bremser oppvarmingen.', 'CO₂ gjør havet surere.', 'Koraller, muslinger og små snegler får vansker med å bygge skall av kalk.', 'Det påvirker fisken som spiser dem.'],
  }),
  samtale('deltaet', 'En kyst i Sør-Asia', vis('k-bengal', 'Relieffkart over en lav kyst med mange elver.', { intro: [9000, 'Her bor over 170 millioner mennesker på et område som er under halvparten så stort som Norge. Store elver fra Himalaya når havet her.'], jord: [90.3, 22.6, 420000, 30, 0], hav: { min: 0, maks: 10, steg: 1, navn: 'Havnivå' } }), {
    prompt: 'Beskriv kysten. Dra glideren og se hva som skjer når vannet stiger.',
    sjekk: ['Landet er svært flatt, med mange elver og øyer.', 'Bare noen få meter høyere vann når langt inn i landet.', 'I øst er det fjell som ligger trygt.'],
    fasitlag: [{ tekst: 'Bangladesh', pos: p('k-bengal', 90, 24.2) }],
  }, {
    prompt: 'Forklar hvorfor havet stiger, og hvorfor dette landet er så utsatt.',
    begreper: ['havnivåstigning', 'syklon', 'monsun'],
    sjekk: ['Vann utvider seg når det blir varmere, og is på land smelter.', 'Landet er et lavt delta, og svært mange bor der.', 'Sykloner presser havvann innover, og monsunen gir flom fra elvene.'],
  }, {
    prompt: 'Færre dør av sykloner her nå enn for 50 år siden. Hvorfor? Og hvem bør betale for tiltakene?',
    begreper: ['klimatilpasning', 'orkan, syklon, tyfon'],
    sjekk: ['Folk blir varslet i tide og kan gå til tilfluktsrom på høye påler.', 'Tiltakene koster mye for et fattig land.', 'En innbygger her slipper ut omtrent en tidel av en nordmann.', 'Du begrunner hva du mener er rettferdig.'],
  }),
  samtale('stormbanene', 'Havene i tropene', kart('k-verden', { alt: 'Banene til kraftige tropiske stormer.', dempet: true, lag: [{ orkaner: true }, { linje: [V(-180, 0), V(180, 0)], farge: '#17303c', bredde: 1.2, stiplet: true }, { tekst: 'Ekvator', pos: V(-152, 0), svak: true }] }), {
    prompt: 'Hver linje er banen til en tropisk storm. Beskriv hvor de starter, og hvilken vei de går.',
    sjekk: ['De starter over varmt hav, et stykke fra ekvator.', 'De går først mot vest.', 'Mange bøyer av bort fra ekvator, mot høyre i nord og mot venstre i sør.', 'Ingen krysser ekvator.'],
  }, {
    prompt: 'Forklar hva som skal til for at en orkan blir til, og hvor den får energien fra.',
    begreper: ['fordampning', 'kondensasjon', 'lavtrykk', 'corioliseffekten'],
    sjekk: ['Havet må være minst 26–27 grader.', 'Mye vann fordamper, lufta stiger og dampen kondenserer. Da frigjøres varme.', 'Trykket faller, og mer luft suges inn.', 'Corioliseffekten får lufta til å gå i ring. Nær ekvator er den for svak.'],
  }, {
    prompt: 'Hvorfor kan et varmere klima gi kraftigere orkaner, og hvorfor er det ofte vannet som gjør størst skade?',
    begreper: ['havnivåstigning', 'ekstremvær'],
    sjekk: ['Varmere hav gir mer energi og mer vanndamp.', 'De sterkeste stormene kan bli sterkere, og det regner mer.', 'Vinden presser havet inn over land. Med høyere havnivå når vannet lenger inn.'],
  }),
  samtale('varmerekorden', 'Vest i Canada', graf({ alt: 'Den varmeste dagen hvert år fra 1944 til 2026.', grafer: [{ x: { min: 1943, maks: 2027, merker: [1950, 1960, 1970, 1980, 1990, 2000, 2010, 2020].map(a => [a, String(a)]), les: a => String(Math.floor(a)), slakk: .8 }, felt: [{ y: [30, 52], steg: 5, enhet: '°C', navn: 'Årets varmeste dag i Lytton', serier: [{ type: 'prikk', data: S.lytton, farge: 't', r: 4 }] }] }] }), {
    prompt: 'Beskriv målingene. Hvilket år skiller seg ut?',
    sjekk: ['De fleste årene ligger mellom 35 og 42 grader.', 'I 2021 ble det 49,6 grader, over sju grader mer enn alle tidligere år.'],
  }, {
    prompt: 'Forklar hvordan et høytrykk kan gi en slik hetebølge.',
    begreper: ['høytrykk', 'fordampning', 'regnskygge'],
    sjekk: ['Høytrykket lå stille i mange dager.', 'Lufta sank og ble varmere, og sola skinte fra klar himmel.', 'Bakken var tørr, så lite energi gikk til fordampning.', 'Lytton ligger i en dal i regnskyggen bak kystfjellene.'],
  }, {
    prompt: 'Kan vi si at klimaendringene var skyld i dette? Diskuter.',
    begreper: ['vær', 'klima', 'klimamodell', 'ekstremvær'],
    sjekk: ['Én hetebølge er vær, og vær har mange årsaker.', 'Forskere regner ut hvor sannsynlig den ville vært uten utslippene våre. De fant at den da ville vært nesten umulig.', 'Hetebølger kommer oftere og blir varmere når jorda varmes opp.'],
  }),
];
