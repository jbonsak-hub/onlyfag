// Kort introduksjon til hvert sted i kartoppgavene: hvor det er, og hvorfor det er verdt å kjenne til.
// Eleven leser den mens kartet er zoomet langt ut, og trykker for å zoome inn. Så kommer spørsmålet.
// [bredde i km når kartet er zoomet ut, tekst]. Teksten røper verken landformen eller svaret, for den brukes også i Fagsamtale.
// Faktagrunnlaget står i docs/kartoppgaver.md. Alle enkeltkart skal ha en intro her, i spec.intro eller stå i `kjent`.
const NZ = 'New Zealand ligger nesten så langt fra Norge som det går an å komme. Filmene om Ringenes herre er spilt inn her, og landet har tusenvis av jordskjelv i året.';
const RODEHAVET = 'Dette smale havet ligger mellom Egypt, Sudan og Saudi-Arabia. Skip mellom Asia og Europa sparer en til to uker på å gå her i stedet for rundt Afrika.';
const ROMERIKE = 'Romerike ligger nord for Oslo. Her er Norges største flyplass, og plasseringen er ikke tilfeldig.';

export const intro = {
  // Indre krefter
  soratlanteren: [17000, 'Havet mellom Brasil og Afrika er over 6 000 kilometer bredt. Fra et fly ser du bare vann, men på bunnen ligger et helt landskap.'],
  thingvellir: [640, 'Dette stedet ligger på Island, en times kjøring fra Reykjavík. I år 930 møttes folk her til alting, et av verdens eldste parlamenter.'],
  andes: [14000, 'Dette er vestkysten av Sør-Amerika. Poteten kommer opprinnelig herfra, og mye av kobberet i verden blir gravd ut her.'],
  himalaya: [14000, 'Her møtes India, Nepal og Kina. Regn og smeltevann herfra gir vann til flere hundre millioner mennesker.'],
  tonga: [12500, 'Øylandet Tonga ligger i Stillehavet. I januar 2022 mistet landet internett i fem uker. Årsaken lå på havbunnen like ved.'],
  hawaii: [14000, 'Hawaii ligger nesten 4 000 kilometer fra nærmeste fastland. Over en million mennesker bor her, midt i verdens største hav.'],
  fuji: [2600, 'Dette stedet ligger omtrent 100 kilometer vest for Tokyo. Over 35 millioner mennesker bor i og rundt byen, så det som skjer her, angår mange.'],
  tambora: [6000, 'Øya Sumbawa ligger i Indonesia. Noe som skjedde her i 1815, førte til sult i Europa året etter.'],
  ostafrika: [14000, 'Kartet går fra Kongo til Kenya og Tanzania. Noen av de eldste sporene etter mennesker i verden er funnet her.'],
  rodehavet: [14000, RODEHAVET],
  'rodehavet-naer': [14000, RODEHAVET],
  'newzealand-oversikt': [11000, NZ],
  newzealand: [10500, NZ],
  japan: [14000, 'I mars 2011 rammet et jordskjelv og en tsunami kysten nordøst i Japan. Nesten 20 000 mennesker døde eller ble borte, og atomkraftverket i Fukushima ble ødelagt.'],
  'fk-skandinavia': [3300, 'Dette er fjellene i Sør-Norge. Regn og snø som faller her, gir strøm til store deler av landet.'],
  indonesia: [14000, 'Indonesia har over 17 000 øyer. Andre juledag i 2004 startet en katastrofe på havbunnen her. Over 200 000 mennesker døde, og 84 av dem var norske.'],
  marianene: [14000, 'Dette er havet ved øya Guam. Langt færre mennesker har vært på bunnen her enn på toppen av Mount Everest.'],

  // Ytre krefter
  ostfold: [1000, 'Østfold ligger mellom Oslofjorden og Sverige. Folk har bodd og reist langs Raet her siden oldtiden.'],
  mississippi: [3500, 'Mississippi er grense mellom flere delstater sør i USA. Noen steder ligger grensa på feil side av elva, fordi elva har flyttet seg.'],
  jurua: [4500, 'Elva Juruá ligger i Amazonas i Brasil. Byene her får folk, mat og medisiner med båt, så det betyr mye hvor elva renner.'],
  gardermoen: [1000, ROMERIKE],
  romerike: [1000, ROMERIKE],
  ivrea: [430, 'Byen Ivrea ligger i Nord-Italia, der Alpene møter sletta. Over 20 000 mennesker bor her i dag. I siste istid lå flere hundre meter tykk is over stedet.'],
  hurrungane: [1000, 'Dette er vest i Jotunheimen. I 1876 klatret William Cecil Slingsby alene til toppen av et av fjellene her. Det regnes ofte som starten på norsk tindesport.'],
  'l-karst': [4500, 'Dette stedet ligger ved elva Li, sør i Kina. Utsikten her er så kjent at den er trykt på en kinesisk pengeseddel.'],
  'l-dyner': [5500, 'Dette er nær kysten av Namibia, sørvest i Afrika. Det regner nesten aldri. Noen biller får vann ved å stå på hodet og samle tåke på kroppen.'],
  'l-vifte': [3500, 'Dette stedet ligger i California, ikke langt fra Las Vegas. Verdens varmerekord er herfra: 56,7 grader.'],
  canyon: [3500, 'Dette er nord i Arizona i USA. Over fire millioner mennesker kommer hit hvert år. De eldste bergartene her er rundt 1,8 milliarder år gamle.'],
  'l-udal': [1000, 'Dette er midt i Alpene i Sveits. J.R.R. Tolkien gikk på tur her i 1911, og mange mener at dalen var modell for Kløvendal i Ringenes herre.'],
  'l-morene': [1000, 'Dette er sørenden av Gardasjøen i Italia. Hver sommer kommer turister fra hele Europa hit for å bade og besøke fornøyelsesparken Gardaland.'],
  'l-delta': [1000, 'Dette er på Ringerike, like nord for Hønefoss. Det ligger en flystripe her, og plasseringen er ikke tilfeldig.'],
  geiranger: [1000, 'Dette er på Sunnmøre. Hundretusener av turister kommer hit hvert år, og stedet står på verdensarvlista til UNESCO.'],
  zermatt: [1000, 'Dette er i Alpene, på grensa mellom Sveits og Italia. Fjellet du skal se på, var i mange år på pakken til sjokoladen Toblerone.'],
};

// Kart som viser områder elevene kjenner igjen uten hjelp.
export const kjent = ['verden', 'stillehavet', 'island', 'sornorge'];
