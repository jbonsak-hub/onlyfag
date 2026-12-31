/* Steder om klimaendringer: årsaker, følger og tilpasning. */
import { A, F, K, P, R, V, sted } from './mal.js?v=3';
const ARS = sted('endring', 'Årsaker'), IS = sted('endring', 'Is og snø'), HAV = sted('endring', 'Havet stiger og endrer seg'), LEV = sted('endring', 'Skog og arealbruk'), FOR = sted('endring', 'Klimaet før i tida');
const END = { farge: 'endring' }, ISK = t => ({ farge: 'is', d: 'havis', t });

const NL = { d: 'nederland', farge: 'flom', skala: 'lavt', bare: 'land', t: 0, fast: 1 }; // land som ligger lavere enn havet

export const endring = [
  // ---------- Årsaker ----------
  ARS('maunaloa', 'Mauna Loa', 'Hawaii', [19.53, -155.58], 120, 'Siden 1958 har forskere målt lufta her, 3 400 meter over havet. Stedet ligger midt i Stillehavet, langt fra byer og fabrikker.', [
    F('Beskriv kurven. Hva skjer over lang tid, og hva skjer hvert år?', ['CO₂ har økt fra rundt 315 til nær 430 ppm.', 'Kurven blir brattere.', 'Hvert år går den litt opp og litt ned.'], { fig: 'kurve:co2' }),
    F('Hvorfor går kurven opp og ned hvert år?', ['Det meste av skogen på jorda ligger på den nordlige halvkula.', 'Om sommeren vokser plantene og tar opp CO₂.', 'Om høsten og vinteren råtner blader, og CO₂ kommer tilbake.'], { fig: 'kurve:co2' }),
    F('Hvorfor øker mengden CO₂ år for år?', ['Vi brenner fossile brensler: kull, olje og gass.', 'Vi hogger og brenner skog.', 'Havet og plantene klarer bare å ta opp omtrent halvparten av utslippene.', 'Resten blir i lufta i flere hundre år.'], { etter: 'karbon', ord: ['fossile brensler', 'avskoging', 'havet', 'plantene'] }),
  ]),
  ARS('oppvarming', 'Kart over oppvarmingen', 'Hele jorda', [42, 12], 12600, 'Fargene viser hvor mye varmere det er blitt fra tida da besteforeldrene dine var unge, 1961–1990, til 2015–2024.', [
    F('Snu på jorda. Hvor er det blitt mest og minst varmere?', ['Mest i Arktis, nesten seks grader på det meste.', 'Mer på land enn over havet.', 'Minst i et område i havet sør for Grønland.'], { fasit: { merk: [{ p: [79, 55], navn: 'Mest' }, { p: [54, -33], navn: 'Minst' }] } }),
    F('Forklar hvordan mer CO₂ i lufta gjør jorda varmere.', ['Sollys går gjennom lufta og varmer bakken.', 'Jorda sender ut varmestråling.', 'Drivhusgassene fanger noe av den og sender den tilbake.', 'Mer drivhusgass gjør at mer varme blir igjen.'], { etter: 'drivhus', ord: ['sollys', 'varmestråling', 'drivhusgass'] }),
    V('Hvilken måling viser best at det ikke er sola som er årsaken?', ['Sola har sendt ut litt mindre energi siden 1980, mens det er blitt varmere', 'Det er varmere om dagen enn om natta', 'Det er varmest ved ekvator', 'Sola har hatt solflekker før også'], 'Sola og temperaturen har gått hver sin vei de siste 40 årene. Klimamodeller treffer målingene bare når utslippene våre er med.', { etter: 'kurve:gistemp' }),
    F('Uten drivhuseffekten ville det vært rundt 18 minusgrader på jorda. Hva er da problemet?', ['Den naturlige drivhuseffekten gjør at det kan leve folk her.', 'Problemet er at vi forsterker den.', 'Det går så fort at natur og samfunn får lite tid til å tilpasse seg.']),
  ], { vaer: END }),
  ARS('utslipp', 'Fire land', '', [30, 60], 12800, 'Alle land har skrevet under på at utslippene må ned. De er uenige om hvem som skal kutte først.', [
    R('Ordne landene etter utslipp av CO₂ per innbygger. Start med det høyeste.', [{ t: 'Qatar', p: [25.3, 51.2] }, { t: 'Norge', p: [61, 9] }, { t: 'India', p: [22, 79] }, { t: 'Malawi', p: [-13.5, 34] }], 'Qatar slipper ut 33 tonn per person, Norge 6,6, India 2,2 og Malawi under 0,1 tonn.'),
    F('India har større utslipp enn Tyskland til sammen, men mye mindre per person. Hvilket tall mener du er mest rettferdig å bruke?', ['Det totale utslippet er det som påvirker klimaet.', 'Utslipp per person viser hvor mye hver enkelt bruker.', 'Rike land har også sluppet ut mest gjennom historien.', 'Du begrunner hva du selv mener.']),
    F('Mange av varene vi kjøper i Norge, er laget i Kina. Hvem har ansvaret for de utslippene?', ['I dag telles de med i Kinas regnskap.', 'Teller vi forbruket i stedet, blir tallet for Norge høyere.', 'Både den som lager og den som kjøper, kan gjøre noe.']),
  ]),
  ARS('pinatubo', 'Pinatubo', 'Filippinene', [15.14, 120.35], 60, 'I juni 1991 sendte dette fjellet aske og gass 35 kilometer til værs. Året etter var sommeren kald flere steder på jorda.', [
    F('Hvordan kan et vulkanutbrudd gjøre hele jorda kaldere?', ['Gassen svoveldioksid når høyt opp i lufta.', 'Der blir den til små dråper som sprer seg rundt jorda.', 'Dråpene sender noe av sollyset tilbake til verdensrommet.']),
    V('Hvor lenge varte det?', ['Et par år', 'Noen dager', 'Rundt hundre år', 'Det varer fortsatt'], 'Dråpene faller ned igjen etter ett til tre år. Jorda ble omtrent en halv grad kaldere mens det varte.', { etter: 'kurve:gistemp' }),
    F('Vulkaner slipper også ut CO₂. Kan de forklare oppvarmingen vi ser i dag?', ['Nei. Alle vulkanene til sammen slipper ut omtrent én prosent av det vi mennesker slipper ut.', 'CO₂-kurven hopper ikke opp etter store utbrudd.', 'Oppvarmingen har fortsatt jevnt, også i år uten utbrudd.'], { fig: 'kurve:co2' }),
  ], { kart: 's' }),

  // ---------- Is og snø ----------
  IS('arktis', 'Havisen i Arktis', '', [83, 10], 5600, 'For noen tiår siden var det umulig å seile fra Europa til Japan nord for Russland. Nå går det lasteskip der hver sommer.', [
    F('Dra tidslinja mellom september 1984 og september 2026. Hvor er isen borte?', ['Isen dekker et mye mindre område i 2026.', 'Den er borte langs kysten av Russland og Alaska.', 'Det som er igjen, ligger nær Grønland og Canada.'], { vaer: ISK(0) }),
    F('Forklar hvorfor det blir ekstra fort varmere her.', ['Hvit is sender det meste av sollyset tilbake.', 'Når isen smelter, kommer mørkt hav fram, og det tar opp mer energi.', 'Havet blir varmere og smelter mer is.', 'Endringen forsterker seg selv.'], { etter: 'albedo', vaer: { ...ISK(1), fast: 1 }, ord: ['sollys', 'mørkt hav', 'forsterker'] }),
    V('Hvor mye stiger havet når all havisen i Arktis smelter?', ['Nesten ingenting', 'Rundt én meter', 'Rundt sju meter', 'Rundt 60 meter'], 'Havisen flyter allerede og fortrenger like mye vann som den blir til når den smelter. Det er is på land som hever havet.', { etter: 'landis', vaer: { ...ISK(1), fast: 1 } }),
    F('Hvem merker at isen forsvinner? Finn både ulemper og muligheter.', ['Isbjørn og sel mister stedene de jakter og føder.', 'Folk som jakter på isen, får det vanskeligere og farligere.', 'Skip får kortere vei mellom Europa og Asia.', 'Flere land vil lete etter olje, gass og mineraler, og det kan gi konflikter.'], { vaer: ISK(1) }),
  ], { vaer: ISK(0) }),
  IS('gronland', 'Grønland', '', [72, -41], 3000, 'Isen på Grønland er over tre kilometer tykk på midten. Nederst ligger snø som falt for over 100 000 år siden.', [
    A('Hvor mye ville havet steget hvis all isen på Grønland smeltet?', [0, 30, .5, 'meter'], 7, 'Rundt 7 meter. Det ville tatt mange hundre år, men isen minker allerede hvert år.', { slakk: 3 }),
    F('Hvorfor stiger havet når denne isen smelter, men ikke når havisen smelter?', ['Isen på Grønland ligger på land.', 'Smeltevannet er nytt vann som renner ut i havet.', 'Havisen flyter og tar allerede plass i vannet.'], { etter: 'landis' }),
    F('Forskere borer opp lange søyler av is her. Hva kan de lese ut av dem?', ['Hvert år har lagt fra seg et nytt lag snø. De eldste ligger nederst.', 'Bobler i isen inneholder luft fra den gangen.', 'Da kan de måle hvor mye CO₂ det var i lufta.', 'Isen viser også hvor kaldt det var.'], { etter: 'iskjerne' }),
  ]),
  IS('batagaika', 'Batagaika', 'Sibir i Russland', [67.58, 134.768], 3.6, 'Midt i skogen i Sibir har bakken åpnet seg. Folk i nærheten kaller hullet «porten til underverdenen», og det vokser hvert år.', [
    F('Beskriv hullet. Bruk skogen og skråningene til å tenke deg størrelsen.', ['Det er bredt i den ene enden og smalt i den andre.', 'Det er rundt én kilometer langt.', 'Bakken er bar og brun, og det er skog rundt.']),
    F('Bakken har vært frossen i titusener av år. Forklar hvordan hullet har blitt til.', ['Den frosne bakken inneholder mye is.', 'Skogen som ga skygge, ble hogd på 1960-tallet.', 'Isen smeltet, bakken sank sammen, og jorda raste ut.', 'Den mørke jorda tar opp mer sollys, så kanten fortsetter å tine.']),
    F('Hvorfor bekymrer det klimaforskere at frossen bakke tiner?', ['Bakken er full av gamle planterester.', 'Når den tiner, bryter bakterier dem ned og slipper ut CO₂ og metan.', 'Det gir mer oppvarming, som tiner mer bakke.'], { etter: 'ring:Bakken tiner|CO₂ og metan slipper ut|Det blir varmere' }),
  ], { kart: 's' }),

  // ---------- Havet ----------
  HAV('bangladesh', 'Bangladesh', '', [23.1, 90.4], 520, 'I Bangladesh bor det over 170 millioner mennesker på et område som er under halvparten så stort som Norge. Mange av dem bor bare en meter eller to over havet.', [
    F('Dra i linja nederst, så stiger havet i kartet. Hva skjer?', ['Landet er svært flatt.', 'Bare noen få meter høyere vann når langt inn i landet.', 'I øst er det fjell som ligger trygt.'], { vaer: { farge: 'flom', t: 0 } }),
    F('Hvorfor stiger havet når jorda blir varmere?', ['Vann utvider seg når det blir varmere.', 'Isbreer og innlandsis på land smelter, og vannet renner ut i havet.'], { fig: 'kurve:hav', vaer: { farge: 'flom', t: 1 }, ord: ['havnivåstigning', 'utvider seg', 'innlandsis'] }),
    F('Hvorfor er dette landet så utsatt?', ['Det er et lavt delta, bygd av slam fra store elver.', 'Sykloner i Bengalbukta presser havet inn over land.', 'Monsunen gir flom fra elvene samtidig.', 'Mange er fattige og lever av jorda.'], { vaer: { farge: 'flom', t: 2 } }),
    F('Sammenlign med Norge. Hvordan påvirker landskapet og økonomien hvordan de to landene kan tilpasse seg?', ['Norge har bratte kyster, og landet stiger fortsatt litt etter istida.', 'Norge har råd til flomvern, varsling og å flytte hus.', 'Bangladesh har bygd tilfluktsrom på høye påler og varsler folk tidlig. Det har reddet svært mange liv.', 'En person i Bangladesh slipper ut omtrent en tidel av en nordmann.'], { vaer: { farge: 'flom', t: 1 } }),
  ], { kart: 'k' }),
  HAV('nederland', 'Nederland', '', [52.3, 5.1], 330, 'I Nederland kan du stå på en strand og se kyr som beiter lavere enn havet bak deg.', [
    A('Hvor stor del av Nederland ligger lavere enn havet?', [0, 100, 1, '%'], 26, 'Omtrent en firedel. Uten vern ville over halvparten av landet stått i fare for flom.', { slakk: 10, fasit: { vaer: NL } }),
    F('Hvordan er det mulig å bo der?', ['Diker og sanddyner holder havet ute.', 'Pumper, før vindmøller, løfter vannet ut hele tida.', 'Store porter kan stenges når det er storm.', 'Den store innsjøen i midten var en havbukt til de stengte den med en demning.'], { vaer: NL }),
    F('Havet stiger, og det regner mer. Holder det å bygge dikene høyere?', ['Det hjelper mot havet, men elvene må også få komme ut.', 'De lar noen områder flomme over med vilje for å beskytte byene.', 'Det koster mye, og andre land har ikke råd til det samme.'], { vaer: { ...NL, fast: 0 } }),
  ]),
  HAV('bryggen', 'Bryggen i Bergen', '', [60.397, 5.323], 3, 'Kjøpmenn har handlet med tørrfisk her i nesten 1 000 år. Nå står noen av husene i vann når det er høyvann og storm.', [
    F('Hva er det som gjør at vannet når opp på kaia noen ganger?', ['Høyvann når månen og sola trekker sammen.', 'Et lavtrykk trykker mindre på havet, så det hever seg litt.', 'Vind fra sørvest presser vann inn mot kysten.', 'Når alt skjer samtidig, blir det stormflo.']),
    F('Landet stiger fortsatt etter istida. Hvorfor hjelper det likevel lite i Bergen?', ['Landet stiger mest der isen var tykkest, rundt Bottenviken og på Østlandet.', 'På Vestlandet stiger det bare rundt én millimeter i året.', 'Havet stiger nå fortere enn det.']),
    F('Hva kan byen gjøre? Finn fordeler og ulemper.', ['Løfte gamle hus, slik de alt gjør på Bryggen. Det er dyrt og tar lang tid.', 'Bygge murer langs vannet, men de tar utsikten og hindrer båtene.', 'Stenge fjorden med porter når det stormer. Det koster milliarder.', 'La være å bygge nytt for lavt.']),
  ]),
  HAV('korallrev', 'Great Barrier Reef', 'Australia', [-19.79, 149.22], 34, 'Korallrevet er så stort at det kan ses fra verdensrommet. De siste ti årene har store deler av det blitt hvitt flere ganger.', [
    F('Hvorfor blir koraller hvite?', ['Koraller lever sammen med små alger som gir dem farge og mat.', 'Blir havet for varmt, støter korallen ut algene.', 'Varer varmen lenge, dør korallen.']),
    F('Havet tar opp omtrent en firedel av CO₂-en vi slipper ut. Hva er bra med det, og hva er problemet?', ['Det bremser oppvarmingen.', 'CO₂ gjør havet surere.', 'Da får koraller, skjell og små snegler vansker med å bygge kalk.', 'Det påvirker fisken som lever av dem.']),
    F('Hvem trenger korallrevene?', ['Mer enn en firedel av fiskeartene i havet lever ved rev en del av livet.', 'Revene bryter bølgene og beskytter kysten.', 'Mange mennesker lever av fiske og turister.']),
  ], { kart: 's' }),

  // ---------- Skog og arealbruk ----------
  LEV('rondonia', 'Rondônia', 'Amazonas i Brasil', [-10.2, -62.9], 240, 'I 1970 var dette nesten bare regnskog. Så ble det bygd en vei.', [
    F('Beskriv mønsteret. Hva er skog, og hva er det ikke?', ['Mørkegrønne områder er regnskog.', 'Lyse striper og firkanter er beite, åker og veier.', 'Stripene ligger på rekke langs rette veier, som bein på en fisk.']),
    F('Forklar hvordan hogsten her påvirker klimaet på hele jorda.', ['Regnskogen er et stort karbonlager.', 'Når trærne brennes eller råtner, slippes CO₂ ut.', 'Færre trær tar opp mindre CO₂.', 'Mer CO₂ i lufta forsterker drivhuseffekten.'], { etter: 'karbon' }),
    F('Forskere frykter at Amazonas kan passere et vippepunkt. Hva betyr det?', ['Skogen lager mye av sitt eget regn. Vann fordamper fra bladene og faller ned igjen.', 'Mindre skog gir mindre regn, og da tørker mer skog.', 'Til slutt kan skogen fortsette å forsvinne av seg selv og bli til savanne.'], { etter: 'ring:Skog hogges|Mindre vann fordamper|Det regner mindre|Mer skog tørker ut' }),
  ], { kart: 's' }),
  LEV('sahelmur', 'Den grønne muren', 'Sahel i Afrika', [15, 3], 6200, 'Elleve land i Afrika prøver å lage et grønt belte tvers over kontinentet, 8 000 kilometer langt.', [
    F('Beltet ligger rett sør for Sahara. Hva kjennetegner naturen her? Bruk kart og nedbør.', ['Det går fra ørken i nord til savanne i sør på kort avstand.', 'Det regner bare noen måneder i året.', 'Små endringer i nedbøren gir store endringer i plantelivet.'], { vaer: { farge: 'regn', t: 7 } }),
    F('Hva kan gjøre at jorda her blir til ørken?', ['Tørke over flere år.', 'For mange dyr som beiter på samme sted.', 'At folk hogger trær til ved.', 'Når plantene er borte, blåser og renner den tynne jorda bort.'], { etter: 'ring:Plantene forsvinner|Jorda blåser bort|Færre planter vokser opp' }),
    F('Hvordan kan trær og busker hjelpe folk her?', ['De holder på jorda og gir skygge.', 'De gir ved, frukt og mat til dyrene.', 'De tar opp CO₂.', 'Mange steder virker det best å ta vare på trær som spirer av seg selv, i stedet for å plante nye.']),
  ]),

  // ---------- Klimaet før ----------
  FOR('istid', 'Norge under isen', '', [62, 15], 3300, 'For 20 000 år siden lå det over to kilometer is der Stockholm og Trondheim ligger i dag. Mammuter gikk på tørt land der Nordsjøen er nå.', [
    F('Beskriv kurven. Hvor ofte har det vært istid?', ['Det har vekslet mellom kalde og varme perioder.', 'Det går omtrent 100 000 år mellom hver istid.', 'De varme periodene er kortere enn de kalde.', 'Vi lever i en varm periode nå.'], { fig: 'kurve:istid', tegn: [{ f: 'is-lgm', farge: '#e8f6ff', dekk: .62, navn: 'Isen for rundt 20 000 år siden' }] }),
    F('Hva er den naturlige årsaken til istidene?', ['Banen til jorda rundt sola og skråstillingen på aksen endrer seg sakte.', 'Det endrer hvor mye sol den nordlige halvkula får om sommeren.', 'Blir somrene kjølige nok, smelter ikke snøen, og isen vokser.', 'Is og snø sender mer sollys tilbake og forsterker kulda.'], { tegn: [{ f: 'is-lgm', farge: '#e8f6ff', dekk: .62, navn: 'Isen for rundt 20 000 år siden' }], ord: ['jordbanen', 'jordaksen', 'sommer', 'is og snø'] }),
    F('«Klimaet har alltid endret seg, så dette er ikke noe nytt.» Hva svarer du?', ['Det stemmer at klimaet har endret seg før.', 'Etter istida tok det rundt 10 000 år å bli fire–seks grader varmere.', 'Nå er det blitt over én grad varmere på litt over hundre år.', 'Denne gangen er det utslippene våre som er årsaken.'], { fig: 'kurve:gistemp' }),
  ]),
];
