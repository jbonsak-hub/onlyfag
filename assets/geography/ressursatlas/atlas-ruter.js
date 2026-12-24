// Ruter er skjematiske eksempler, ikke AIS-spor eller et navigasjonskart.
// Punkter i WGS84 [lengdegrad, breddegrad]. Kildene dokumenterer varestrømmer,
// anlegg og eksempler på frakt. Mellompunktene er tegnet for denne målestokken.
(() => {
  "use strict";
  const eia = "https://www.eia.gov/outlooks/steo/report/energysecurity/article.php";
  const straits = "https://www.eia.gov/international/content/analysis/special_topics/World_Oil_Transit_Chokepoints/";
  // Mill. fat råolje og andre flytende petroleumsprodukter per døgn.
  // EIA, Global Energy Security Data, tabell 2, 16. november 2026.
  const oilSeries = [
    ["hormuz","Hormuzstredet",[56.46,26.55],[21.1,21.4,21.6,15,5.1,9.1],
      "Mellom Iran og Oman går den eneste sjøveien ut av Persiabukta. Her passerer både oljetankere og skip med flytende naturgass fra Qatar.",
      "Fra slutten av 2025 til våren 2026 falt oljetrafikken med over tre firedeler. Hvor mye kan rør til andre havner avlaste?"],
    ["malakka","Malakkastredet",[101.77,2.4],[23.9,23.5,25,21.4,16.7,19.4],
      "Sundet mellom Sumatra og Malayahalvøya leder skip mot Singapore og Sør-Kinahavet. Her møtes strømmer fra Midtøsten, Afrika og Europa.",
      "Følg en oljetanker fra Persiabukta til Kina. Samme last telles både ved Hormuz og her. Derfor kan vi ikke legge sammen alle passeringene."],
    ["suez","Suezkanalen",[32.34,30.59],[5.1,5.6,5.9,5.7,5.8,7.1],
      "Kanalen krysser Egypt mellom Rødehavet og Middelhavet. Råolje kan også pumpes over land fra Rødehavet til en terminal ved Middelhavet.",
      "Tallene inkluderer både skip i Suezkanalen og olje i SUMED-rørledningen. Sammenlign de to sjørutene fra Shenzhen til Rotterdam."],
    ["bab","Bab el-Mandeb",[43.34,12.56],[4.5,4.7,5.4,5.6,8.1,6.3],
      "Skip fra Indiahavet må gjennom sundet mellom Jemen og Afrikas horn for å nå Suez. Utrygghet her kan dermed endre trafikken i Egypt.",
      "Havnen Yanbu i Saudi-Arabia ligger nord for sundet. Derfra kan skip seile til Suez uten å passere Bab el-Mandeb."],
    ["panama","Panamakanalen",[-79.72,9.13],[2.5,2.8,2.8,2.9,3.2,3],
      "Sluser løfter skip fra havnivå opp til Gatúnsjøen og ned igjen på den andre siden. Slik kan skip krysse Mellom-Amerika.",
      "Tørke kan begrense både hvor mange skip som får passere, og hvor tungt de kan lastes. En lokal vannmangel kan påvirke fraktprisene langt unna."],
    ["kapp","Kapp det gode håp",[18.48,-34.96],[9.4,9.1,10,8.3,9.5,8.7],
      "Havet sør for Afrika gir skip en alternativ vei mellom Asia og Europa. Hvis flere skip tar omveien, blir de opptatt i flere dager per tur.",
      "Dette er en åpen havrute. Råvarer fra Brasil og Vest-Afrika går også rundt Kapp på vei østover, uavhengig av trafikken i Suez."],
    ["tyrkia","De tyrkiske stredene",[26.38,40.16],[3.7,3.7,3.7,3.3,4.1,3.4],
      "Fra Svartehavet går veien gjennom Bosporos ved Istanbul, over Marmarahavet og ut gjennom Dardanellene. Korn og olje følger samme trange korridor.",
      "EIA måler oljetransporten ved Dardanellene. Også Kasakhstan, som mangler kyst mot verdenshavene, bruker denne veien via en rørledning til Svartehavet."],
    ["danmark","De danske sundene",[10.98,55.34],[4.8,5,5,4.9,4.7,4.5],
      "Storebælt, Lillebælt og Øresund forbinder Østersjøen med Kattegat. Store tankskip går gjerne gjennom det dypere Storebælt.",
      "Her er oljetrafikken i sundene summert. Skip som tar snarveien gjennom Kielkanalen i Tyskland, er utelatt."]
  ];
  window.passages = oilSeries.map(([id,name,xy,oil,description,insight]) => ({
    id,name,xy,oil,description,
    fact:oil[5].toFixed(1).replace(".",",")+" mill. fat per døgn i 3. kvartal 2026. "+insight,
    source:"EIA · Global Energy Security Data, tabell 2, nov. 2026",url:eia
  }));
  window.passages.push(
    {id:"gibraltar",name:"Gibraltarstredet",xy:[-5.58,35.96],
      description:"Her møtes Atlanterhavet og Middelhavet. Et skip mellom Rotterdam og Suez passerer både Sør-Spania og Nord-Marokko.",
      fact:"På det smaleste er det bare 13 km mellom Europa og Afrika.",
      source:"NASA Earth Observatory · Gibraltar",url:"https://science.nasa.gov/earth/earth-observatory/the-strait-of-gibraltar-151478/"},
    {id:"dover",name:"Doverstredet",xy:[1.48,51],
      description:"Mellom Storbritannia og Frankrike smalner Den engelske kanal inn før skipene kommer ut i Nordsjøen.",
      fact:"Drøyt 33 km skiller kystene på det smaleste. Her krysser ferger mellom Storbritannia og Frankrike skipenes vei til de store nordsjøhavnene.",
      source:"The Cranston Inquiry · Dover Strait",url:"https://assets.publishing.service.gov.uk/media/69846f4c7da3dc19896c7dbb/cranston-inquiry-report.pdf#page=49"},
    {id:"lombok",name:"Lombokstredet",xy:[115.73,-8.61],
      description:"Mellom Bali og Lombok kan skip fra Indiahavet gå nordover gjennom den indonesiske øyverdenen. Dette er en av omveiene rundt Malakka.",
      fact:"Et skip med jernmalm fra Vest-Australia kan seile videre gjennom Makassarstredet mellom Borneo og Sulawesi.",
      source:"EIA · World Oil Transit Chokepoints, kart 2",url:straits},
    {id:"sunda",name:"Sundastredet",xy:[105.89,-5.91],
      description:"Her møtes Javahavet og Indiahavet mellom Sumatra og Java. Sundet er en mulig vei for skip som vil unngå Malakkastredet.",
      fact:"Hvilket sund gir kortest vei fra Sør-Borneo til India? Finn først ut hvilken side av Sumatra skipet må seile på.",
      source:"EIA · World Oil Transit Chokepoints, kart 2",url:straits}
  );

  // Felles etapper kan leses begge veier, f.eks. Port Said–Bab el-Mandeb.
  const back = leg => leg.slice().reverse();
  const malakka = [[93,6.55],[95.7,6.45],[98.9,4.8],[100.6,3.16],[101,2.84],[101.77,2.4],[103.21,1.3],[103.53,1.16],[103.92,1.21],[104.35,1.24],[104.52,1.29],[104.83,1.81],[105.5,3.85]];
  const sorKina = [[108.3,8],[110.45,10.3],[112.4,14.7],[114.38,19.1]];
  const shenzhen = [[114.3,22.55],[114.4,22.5],[114.48,22.2],[114.53,21.4],...back(sorKina),...back(malakka)];
  const taiwan = [[117.1,21.62],[118.5,23.6],[120.15,25.35],[121.95,27.6],[123,30.12]];
  const shanghai = [[122.6,31.1],[121.98,31.16]];
  const ras = [50.18,26.65], rasLaffan = [51.57,25.91];
  const oman = [[52.7,26.55],[54,26.2],[55.43,26.33],[56.22,26.55],[56.46,26.55],[56.95,26.18],[57.35,25.39],[57.86,25.23],[59.7,24.08],[60.6,22.61]];
  const arabia = [[62,19.6],[65.2,14.9],[70,10.25],[76.55,6.6],[80.7,5.31],[84,5.44]];
  const aden = [[55.4,13.8],[51.6,13.18],[48,12.17],[45.5,11.85],[43.91,12.09]];
  const red = [[43.34,12.56],[43.13,13.03],[42.72,13.48],[42.61,14.1],[41.4,16.33],[39.58,19.64],[38.1,22.37],[36.6,24.72],[34.55,26.98],[33.98,27.58],[33.64,28.07],[32.92,28.93],[32.86,29.08],[32.56,29.66],[32.568,29.94],[32.568,30.13],[32.45,30.33],[32.335,30.55],[32.31,30.83],[32.35,31.3]];
  const med = [[32.27,31.82],[28.05,32.68],[22.4,33.75],[15.2,35.33],[12.13,36.36],[11.12,37.66],[9.28,37.95],[4,37.88],[-1,36.75],[-4.35,36.05],[-5.58,35.96],[-6.12,35.9],[-8,36.21]];
  const biscay = [[-9.6,36.58],[-10.12,38.89],[-10.15,42.97],[-9.44,44.12],[-6.55,47.32]];
  const channel = [[-5.67,48.73],[-4,49.31],[-2.85,49.97],[-1.7,49.99],[-0.16,50.24],[0.86,50.64],[1.48,51],[2.03,51.43]];
  const rotterdam = [...channel,[3.25,51.82],[4.01,51.99]];
  const cape = [[12,-34.98],[15,-35.46],[18.48,-35.51],[20.4,-35.37],[24.93,-34.96],[29.05,-33.87],[33.75,-31.98]];
  const africaW = [[-17.99,13.9],[-18.55,17.25],[-17.83,21.85],[-16,25.24],[-14.86,28.27],[-13.21,31.03],[-11.32,34.61]];
  const capeAtlantic = [[9.2,-31.25],[4.78,-21.5],[-3.25,-8.4],[-9.68,1.9],[-16.15,10.35],...africaW];
  const ocean = [[38.82,-30.52],[46.79,-27.46],[55.17,-23.74],[65.75,-14.3],[75.2,-6.53],[84.3,0.65]];
  const viaSuez = [...shenzhen,[80.5,5.44],[75.81,6.54],[66.25,9.98],...aden,...red,...med,...biscay,...rotterdam];
  const viaCape = [...shenzhen,...back(ocean),...back(cape),...capeAtlantic,...biscay,...rotterdam];
  const baltic = [[28.52,60.30],[28.44,60.29],[27,59.95],[24.37,59.75],[22.3,59.53],[20.55,58.7],[19.61,57.15],[18.8,56.14],[16.35,55.38],[15.05,54.94],[13.67,54.92],[12.76,54.74],[12.4,54.61],[11.73,54.52],[11.34,54.63],[10.87,54.73],[10.93,55.07],[10.96,55.16],[10.98,55.34],[10.97,55.5],[10.8,55.78],[10.88,56.03],[11.24,56.39],[11.49,56.84],[11.38,57.44],[10.92,57.81],[10.23,57.93],[8.57,57.51],[7,56.63],[5.7,54.77],[4.16,53.65],[3.06,52.59],[2.03,51.43]];
  const istanbul = [[29.15,41.35],[29.11,41.22],[29.068,41.152],[29.072,41.13],[29.05,41.076],[29.034,41.056],[29.008,41.032],[28.976,40.968],[28.48,40.82],[27.16,40.604],[26.76,40.44],[26.55,40.29],[26.403,40.191],[26.375,40.151],[26.37,40.146],[26.21,40.032],[26.086,39.94]];
  const egypt = [[25.68,39.55],[25.68,38.22],[26.48,35.86],[26.59,35.4],[26.96,34.91],[28.69,32.25],[29.84,31.16]];
  const para = [[-48.77,-1.55],[-48.73,-1.39],[-48.6,-1.16],[-48.44,-0.82],[-48.35,-0.44],[-48.32,-0.12],[-47.78,0.81]];
  const kar = [...para,[-45.5,5.5],[-41.12,14.3],[-35.54,23.42],[-26.99,34.55],[-17.2,43.12],[-9.5,47],...channel,[2.75,52.75],[3.24,55.08],[4.44,57.68],[5.16,58.9],[5.34,59.1],[5.34,59.26]];
  const report = "https://unctad.org/system/files/official-document/rmt2024_en.pdf#page=51";
  const wot = "EIA · World Oil Transit Chokepoints";
  const routes = window.routes = [];
  const add = (id,name,cargo,type,from,to,path,via,description,fact,source,url) =>
    routes.push({id,name,cargo,type,from,to,path,via,description,fact,source,url});

  add("konteiner-suez","Snarveien gjennom Suez","Varer","Skip","Shenzhen, Kina","Rotterdam, Nederland",viaSuez,["malakka","bab","suez","gibraltar","dover"],
    "En container med elektronikk fra Sør-Kina kan passere fem viktige sund og kanaler før den losses i Nederland. I Rotterdam kan lasten gå videre på lekter opp Rhinen.",
    "UNCTADs eksempel gir rundt 10 000 nautiske mil og 31 dager via Suez. Se også omveien rundt Afrika.",
    "UNCTAD · Review of Maritime Transport 2024",report);
  add("konteiner-kapp","Omveien rundt Afrika","Varer","Skip","Shenzhen, Kina","Rotterdam, Nederland",viaCape,["malakka","kapp","dover"],
    "Når skip unngår Rødehavet, går mange sør for Afrika. Det krever mer drivstoff ved samme fart, binder opp skip og kan fordyre frakten.",
    "Samme start og mål som Suez-ruten. UNCTADs eksempel gir 13 000 nautiske mil og 41 dager. Det er omtrent 5 560 km og ti dager ekstra.",
    "UNCTAD · Review of Maritime Transport 2024",report);
  add("saudi-kina","Råolje gjennom to trange sund","Olje","Skip","Ras Tanura, Saudi-Arabia","Øst-Kina",
    [ras,[50.82,26.98],...oman,...arabia,...malakka,...sorKina,...taiwan,[122.328,29.964],[122.27,29.91]],["hormuz","malakka"],
    "Denne eksempelruten går fra Persiabukta til raffinerier på Kinas østkyst. Råoljen kan bli til blant annet drivstoff og råstoff for plast.",
    "Nær 60 % av råoljen gjennom Malakka i første halvår 2025 kom fra Saudi-Arabia, Irak, Kuwait og De forente arabiske emirater til sammen.",
    wot,straits);
  add("lng-qatar","Flytende gass fra Qatar","Gass","Skip","Ras Laffan, Qatar","Guangdong, Kina",
    [rasLaffan,[51.95,26.54],...oman,...arabia,...malakka,...sorKina,[114.7,21.6],[114.56,22.39],[114.62,22.515],[114.61,22.535],[114.545,22.57],[114.52,22.57]],["hormuz","malakka"],
    "Gassen kjøles til rundt −162 °C. Da blir den flytende og opptar omtrent 1/600 av volumet den hadde som gass ved atmosfæretrykk. Ved ankomst varmes den opp igjen.",
    "I første halvår 2025 utgjorde frakt fra Qatar til Kina 28 % av all flytende naturgass (LNG) som passerte Malakka.",
    wot,straits);
  add("ost-vest","Oljens snarvei til Rødehavet","Olje","Rør","Abqaiq, Saudi-Arabia","Yanbu, Saudi-Arabia",
    [[49.68,25.93],[48.94,25.63],[47.66,25.33],[45.59,24.93],[43.48,24.48],[41.56,24.24],[39.84,24.21],[38.36,23.95]],[],
    "Saudi-Arabia kan pumpe råolje tvers over landet gjennom øst–vest-rørledningen. I Yanbu kan oljen lastes på tankskip ved Rødehavet.",
    "En last til Europa kan dermed unngå både Hormuz og Bab el-Mandeb. Hvilken flaskehals gjenstår på vei til Middelhavet?",
    "EIA · Strait of Hormuz", "https://www.eia.gov/todayinenergy/detail.php?id=65504");
  add("fujairah","Olje utenom Hormuz","Olje","Rør","Abu Dhabi, Emiratene","Fujairah, Emiratene",
    [[53.62,23.76],[54.46,23.96],[55.29,24.38],[55.74,24.74],[56.12,25.04],[56.35,25.18]],[],
    "Oljen krysser ørken og fjell fram til Omanbukta. Fra Fujairah kan tankskip seile ut på Indiahavet uten først å passere Hormuz.",
    "EIA oppgir en kapasitet på 1,8 millioner fat daglig i 2026. Bare den ledige delen av kapasiteten kan ta imot omdirigert olje.",
    "EIA · United Arab Emirates 2026", "https://www.eia.gov/international/content/analysis/countries_long/United_Arab_Emirates/uae.pdf#page=6");
  add("baltisk","Fra Østersjøen til India","Olje","Skip","Primorsk, Russland","Vest-India",
    [...baltic,...back(channel).slice(1),...back(biscay),...back(med),...back(red),...back(aden),[60.78,16.41],[66.5,20.48],[68.7,22.62],[69.545,22.475],[69.7,22.41]],["danmark","dover","gibraltar","suez","bab"],
    "Etter Russlands fullskalainvasjon av Ukraina endret sanksjoner og prisforskjeller handelen. I 2023 økte russisk oljefrakt til India gjennom de danske sundene kraftig.",
    "Her er en mulig vei via Suez. Selv når oljemengden er uendret, kreves flere skip hvis hver reise tar lengre tid.",
    wot,straits);
  add("cpc","Kaspisk olje til Svartehavet","Olje","Rør","Tengiz, Kasakhstan","Novorossijsk, Russland",
    [[53.4,46.15],[53.84,46.7],[52.12,47.19],[49.51,47.03],[47.81,46.45],[46.34,45.68],[45.39,45.52],[43.6,45.25],[41.73,45.05],[40.73,45.46],[39.34,45.16],[37.63,44.66]],[],
    "CPC-ledningen går nord for Kaspihavet til en terminal ved Svartehavet. Der overtar tankskip som må ut gjennom Bosporos og Dardanellene på vei til Middelhavet.",
    "Rørledningen viser hvordan et land uten tilgang til verdenshavene blir avhengig av nabolandets infrastruktur.",
    "EIA · Russia 2025, kart og tabell over oljeledninger","https://www.eia.gov/international/content/analysis/countries_long/Russia/pdf/Russia%20CAB_2025.pdf#page=16");
  add("keystone","Keystone over prærien","Olje","Rør","Hardisty, Canada","Cushing, USA",
    [[-111.29,52.67],[-110.1,52.42],[-109.2,52.3],[-105.3,50.5],[-102.2,50.1],[-99.98,49.6],[-97.7,49.45],[-97.45,49.01],[-97.7,47.46],[-97.4,45.8],[-97.62,44.4],[-97.54,43],[-97.35,42.6],[-97.12,41.25],[-97.04,40.04],[-97.4,38.6],[-97.18,37.22],[-96.76,35.98]],[],
    "En gren av Keystone-systemet fører kanadisk olje til lagre og videre rørforbindelser i Oklahoma. Her skaper forbindelsene en viktig omlastingsplass langt fra havet.",
    "Se hvordan traseen først går østover i Canada før den dreier sørover gjennom det indre av USA.",
    "EIA · Nordamerikanske oljerør, kart","https://www.eia.gov/conference/2014/pdf/presentations/shore.pdf#page=9");
  add("langeled","Langeled til England","Gass","Rør","Nyhamna, Norge","Easington, Storbritannia",
    [[6.95,62.85],[6.65,63.02],[5.18,62.99],[3.72,62.27],[2.73,60.96],[2.10,59.8],[1.91,58.37],[1.62,57.02],[1.17,55.74],[0.42,54.62],[0.12,53.65]],[],
    "Fra prosessanlegget på Nyhamna går gassen langs havbunnen til Sleipner i Nordsjøen og videre til Easington i England.",
    "Langeled er 1 166 km lang. Sammenlign med LNG-skip over Atlanteren. Hvem kan lettest bytte mottaker underveis?",
    "Gassco · Langeled","https://gassco.eu/rorledningsnettverk/langeled-south/");
  add("europipe","Europipe II til Tyskland","Gass","Rør","Kårstø, Norge","Dornum, Tyskland",
    [[5.52,59.28],[5.47,59.09],[5.14,58.93],[4.91,58.12],[5.03,57.11],[5.85,55.84],[7.09,54.46],[7.42,53.68]],[],
    "På Kårstø skilles ulike deler av gassen fra hverandre. Rørledningen fører tørrgass til mottaksanlegget i Dornum, der den kan sendes videre på det europeiske gassnettet.",
    "Røret er 660 km langt. Diameteren er 42 tommer, omtrent 1,07 meter.",
    "Gassco · Europipe II","https://gassco.eu/rorledningsnettverk/europipe-ii/");
  add("transmed","Gass under Middelhavet","Gass","Rør","Hassi R’Mel, Algerie","Sicilia, Italia",
    [[3.26,32.93],[5.12,33.62],[6.88,34.35],[8.07,35.29],[9.41,35.61],[10.53,36.46],[11.05,36.95],[11.67,37.24],[12.59,37.66]],[],
    "Transmed-systemet leder naturgass fra Sahara gjennom Tunisia, under Middelhavet og videre fra Sicilia til det italienske fastlandet.",
    "Tunisia er et transittland. Nabolandet spiller en nøkkelrolle selv om gassen tas ut i Algerie og brukes i Italia.",
    "Eni · Kart over Transmed","https://www.eni.com/content/dam/enicom/documents/ita/media/pubblicazioni-editoriali/Volume-Enrico-Mattei-Algeria.pdf#page=70");
  add("sibir","Sibirs kraft","Gass","Rør","Tsjajanda, Russland","Heihe, Kina",
    [[112.85,60.27],[115.1,60.37],[119.44,59.21],[122.96,57.27],[124.7,56.64],[124.6,55.12],[124.25,54.2],[124.76,53.42],[127.56,51.93],[128.1,51.45],[127.52,50.25]],[],
    "Power of Siberia fører gass fra felt i Øst-Sibir til grensen ved Amur. Det kinesiske nettet fører gassen videre til befolkningssentrene lenger sør.",
    "Gassfeltet på denne ruten ligger langt øst for feltene som forsyner Europa. Hvorfor kan Russland vanskelig flytte gass fra ett marked til et annet på kort varsel?",
    "EIA · Russia, figur 14 og tabell 12", "https://www.eia.gov/international/content/analysis/countries_long/Russia/");

  add("lng-usa","Amerikansk gass til Europa","Gass","Skip","Sabine Pass, USA","Rotterdam, Nederland",
    [[-93.84,29.69],[-93.83,29.47],[-92.6,28.32],[-89.42,27.1],[-85.72,25.07],[-82.58,23.85],[-80.82,24.16],[-79.89,25.5],[-79.63,27.4],[-78.2,29.35],[-73.75,32.35],[-64,36.69],[-52,40.82],[-40.51,44.42],[-27.85,46.67],[-16.68,48.02],...rotterdam],["dover"],
    "LNG-skip kan krysse Atlanterhavet fra anlegg ved Mexicogolfen. I Rotterdam gjøres flytende naturgass om til gass igjen før den sendes ut på rørnettet.",
    "I juni 2017 losset skipet Arctic Discoverer den første amerikanske LNG-lasten i Nederland. Den kom fra Sabine Pass.",
    "Natural Gas World · First US LNG Landed in Netherlands","https://www.naturalgasworld.com/first-us-lng-landed-in-netherlands-53073");
  add("lng-panama","LNG fra Karibia til Chile","Gass","Skip","Point Fortin, Trinidad og Tobago","Quintero, Chile",
    [[-61.69,10.18],[-61.90,10.45],[-61.79,10.79],[-62.44,11.85],[-66.43,12.64],[-71.75,13.49],[-75.27,11.94],[-78.61,10.06],[-79.73,9.88],[-79.92,9.4],[-79.922,9.272],[-79.873,9.178],[-79.718,9.133],[-79.655,9.065],[-79.59,8.95],[-79.54,8.85],[-79.51,8.21],[-79.52,7.37],[-80.35,6.68],[-82.18,4.21],[-82.26,-1.23],[-82.6,-5.52],[-81.23,-10.96],[-78.36,-16.18],[-74.68,-23.77],[-72.94,-30.17],[-71.56,-32.78]],["panama"],
    "Skip med flytende naturgass kan ta snarveien gjennom Panamakanalen fra Karibia til Chiles stillehavskyst. I 2016 fikk kanalen sluser som rommer store LNG-skip.",
    "Panamakanalens operatør anslår at man sparer rundt seks dager mot å seile rundt sørspissen av Sør-Amerika gjennom Magellanstredet.",
    "Autoridad del Canal de Panamá · LNG","https://pancanal.com/en/first-ever-lng-vessel-transits-the-expanded-panama-canal-ushering-in-new-era-for-the-segment-and-global-lng-trade/");
  add("nordlink","NordLink mellom Norge og Tyskland","Strøm","Kraftledning","Tonstad, Norge","Wilster, Tyskland",
    [[6.72,58.68],[6.82,58.39],[6.82,58.24],[6.87,57.75],[7.32,56.12],[7.95,54.72],[8.83,54.12],[9.39,53.94]],[],
    "Strøm kan gå begge veier. Når tyske vindturbiner produserer mye og prisene der faller, kan Norge importere og spare vann i magasinene.",
    "Den 623 km lange forbindelsen har en kapasitet på 1 400 MW. Én time med full effekt tilsvarer 1,4 GWh før tap.",
    "Statnett · Åpningen av NordLink","https://www.statnett.no/om-statnett/nyheter-og-pressemeldinger/nyhetsarkiv-2021/solberg-og-merkel-apnet-nordlink/");
  add("nsl","North Sea Link","Strøm","Kraftledning","Kvilldal, Norge","Blyth, Storbritannia",
    [[6.84,59.49],[6.49,59.51],[6.34,59.52],[5.98,59.42],[5.84,59.18],[5.35,59.03],[4.89,58.94],[3.05,58.06],[1.29,57.17],[-0.35,56.03],[-1.51,55.13]],[],
    "Kabelen kobler britisk og norsk kraftproduksjon sammen. Landene kan veksle mellom import og eksport når vind, nedbør og etterspørsel endrer seg.",
    "Lengden er 720 km. Teknisk kapasitet er 1 400 MW, men strømnettet på land kan begrense hvor mye som faktisk kan overføres.",
    "Statnett og National Grid · North Sea Link","https://www.northsealink.com/north-sea-link/overview");
  add("bauxitt","Fra gruve til raffineri","Metaller","Rør","Paragominas, Brasil","Barcarena, Brasil",
    [[-47.71,-3.25],[-47.86,-2.97],[-48.18,-2.63],[-48.41,-2.11],[-48.62,-1.79],para[0]],[],
    "I Pará knuses bauxitt og blandes med vann. Blandingen pumpes gjennom et 244 km langt rør til Alunorte, der aluminiumoksid skilles ut av malmen.",
    "Bauxitt er malmen. Aluminiumoksid, også kalt alumina, er et hvitt pulver. Følg neste etappe fra Barcarena til Karmøy.",
    "Hydro · Paragominas","https://www.hydro.com/en/global/about-hydro/hydro-worldwide/americas/brazil/paragominas/paragominas-mine/operacoes/");
  add("alumina","Fra Amazonas til Karmøy","Metaller","Skip","Vila do Conde, Brasil","Karmøy, Norge",kar,["dover"],
    "I havnen ved Barcarena lastes aluminiumoksid fra Alunorte. I Norge bruker smelteverk elektrisitet til å frigjøre aluminium fra oksidet ved elektrolyse.",
    "Det går med omtrent to tonn aluminiumoksid til ett tonn aluminium. Hva kan gjøre det lønnsomt å frakte pulveret så langt før elektrolysen?",
    "Statens havarikommisjon · Vila do Conde–Karmøy, 2008","https://havarikommisjonen.no/Sjofart/Avgitte-rapporter/2010-01?attach=1&pid=SHT-Report-ReportFile#page=8");
  add("bauxitt-irland","Brasiliansk bauxitt til Irland","Metaller","Skip","Amazonasmunningen, Brasil","Aughinish, Irland",
    [[-49.7,0.45],[-49.47,1.25],[-47.22,6.38],[-44.26,13.35],[-39.97,21.95],[-34.42,30.4],[-29.9,39.3],[-20.34,46.12],[-15.28,50.05],[-11.64,52.15],[-10.01,52.51],[-9.78,52.56],[-9.57,52.61],[-9.291,52.589],[-9.08,52.63]],[],
    "Her går selve malmen over Atlanterhavet. Raffineriet ved Shannon-elva tar imot bauxitt fra Brasil og Guinea og lager aluminiumoksid. Sammenlign med lasten til Karmøy.",
    "I 2025 registrerte Irland import av 1,37 millioner tonn aluminiummalm og malmkonsentrat fra Brasil. Tallet gjelder all irsk import fra Brasil i denne varegruppen.",
    "Verdensbanken · WITS / UN Comtrade, HS 260600, 2025","https://wits.worldbank.org/trade/comtrade/en/country/IRL/year/2025/tradeflow/Imports/partner/ALL/product/260600");
  add("guinea","Bauksitt fra Guinea til Kina","Metaller","Skip","Boké, Guinea","Yantai, Kina",
    [[-14.72,10.66],[-15.17,10.51],[-15.83,9.97],[-15.72,8.01],[-13.3,4.07],[-8.11,-3.37],[-2.11,-12.09],[4.12,-23.54],[8.72,-31.08],...cape,...ocean,...malakka,...sorKina,...taiwan,[123.18,32.5],[123.7,35.28],[122.99,37.57],[122.27,37.75],[121.39,37.63]],["kapp","malakka"],
    "Fra havner i Guinea fraktes selve malmen til Kina for raffinering. Sammenlign med Hydro i Brasil, der en stor del av foredlingen skjer før skipet går.",
    "Da rederiet Winning åpnet sin forbindelse til Yantai, inneholdt den første lasten 180 000 tonn bauxitt.",
    "Winning International Group · Guinea–Kina","https://www.winninggroup.com.sg/en/who-we-are/");
  add("pilbara","Pilbara til kinesiske stålverk","Metaller","Skip","Dampier, Australia","Shanghai, Kina",
    [[116.69,-20.62],[116.47,-20.17],[116.25,-17.6],[115.86,-12.58],[115.71,-9.13],[115.73,-8.61],[115.88,-8.23],[116.54,-6.6],[117.42,-5.11],[117.58,-3.52],[118.62,-1.18],[119.33,1.08],[120.25,2.43],[120.43,4.81],[120.28,5.39],[119.42,6.33],[119.82,7.71],[120.45,9.15],[120.12,10.88],[120.09,11.915],[119.835,12.17],[119.53,13.37],[119.05,16.7],[118.5,20.78],...taiwan.slice(1),...shanghai],["lombok"],
    "I Pilbara frakter lange tog jernmalm fra gruver i innlandet til kysten. Bulkskip kan gå gjennom de indonesiske stredene til kinesiske stålverk.",
    "I 2024 passerte Rio Tinto fire milliarder tonn jernmalm levert til Kina siden første last fra Dampier i 1973.",
    "Rio Tinto · Jernmalm til Kina","https://www.riotinto.com/en/news/releases/2024/rio-tinto-ships-4-billion-tonnes-of-iron-ore-to-china");
  add("kiruna","Malm på skinner til Narvik","Metaller","Jernbane","Kiruna, Sverige","Narvik, Norge",
    [[20.2,67.86],[20.04,67.97],[19.8,68.12],[19.18,68.24],[18.82,68.35],[18.05,68.43],[17.87,68.43],[17.76,68.4],[17.58,68.39],[17.42,68.43]],[],
    "Malmbanan og Ofotbanen går fra de svenske malmfeltene over fjellet til Narvik. I havnen lastes malmen om til skip.",
    "Narvik er en isfri havn. Hvordan påvirker havstrømmene valget mellom Narvik og den svenske østkysten om vinteren?",
    "LKAB · Årsrapport 2025","https://lkab.com/wp-content/uploads/2026/03/LKAB-InBrief-Annual-and-Sustainability-Report-2025-20260327.pdf#page=3");
  add("lobito","Kobber mot Atlanterhavet","Metaller","Jernbane","Kolwezi, DR Kongo","Lobito, Angola",
    [[25.47,-10.71],[24.54,-10.36],[24.01,-10.34],[23.16,-10.7],[22.25,-10.75],[21.88,-10.7],[20.4,-11.18],[19.92,-11.77],[18.87,-11.79],[17.71,-12.02],[16.93,-12.39],[15.73,-12.77],[14.91,-12.84],[14.24,-12.91],[13.75,-12.55],[13.55,-12.34]],[],
    "Fra kobberbeltet i innlandet går tog mot Atlanterhavet. Eksport via Angola gir gruvene et alternativ til havnene i det sørlige og østlige Afrika.",
    "I februar 2026 kunngjorde Trafigura et salg av kobberanoder fra Kamoa med planlagt transport via Lobito til europeiske raffinerier.",
    "Trafigura · Lobito Atlantic Railway, februar 2026","https://www.trafigura.com/news-and-insights/press-releases/2026/trafigura-aurubis-and-kamoa-copper-complete-first-sale-of-low-carbon-refined-copper-via-the-lobito-atlantic-railway/");

  add("newcastle","Kull fra Hunterdalen","Kull","Skip","Newcastle, Australia","Japan",
    [[151.82,-32.92],[152.25,-32.99],[153.23,-31.8],[155.41,-26.42],[157.65,-18.39],[158.61,-14.11],[158.75,-11.04],[155.82,-9.17],[154.43,-6.94],[153.59,-2.53],[150.02,3.62],[147.42,12.54],[145.2,21.52],[141.86,29.29],[140.22,34.04],[139.75,34.96],[139.76,35.44]],[],
    "Kullet fraktes til havnen nord for Sydney og derfra med bulkskip til blant annet Japan. Det er én av flere forsyningslinjer til et land med få egne fossile ressurser.",
    "I 2024 gikk 44,3 % av kulleksporten fra Newcastle til Japan, målt i havnens godstonn.",
    "Port of Newcastle · Trade Report 2024","https://www.portofnewcastle.com.au/wp-content/uploads/2025/03/PON_Annual_Trade_Report_2024.pdf#page=6");
  add("kalimantan","Kull fra Indonesia til India","Kull","Skip","Sør-Kalimantan, Indonesia","Øst-India",
    [[114.51,-3.57],[114.36,-4.22],[112.7,-4.99],[110.43,-5.24],[107.61,-5.41],[106.46,-5.59],[106.05,-5.78],[105.89,-5.91],[105.43,-6.32],[104.54,-6.71],[102.58,-6.22],[98.4,-3.13],[95.28,-0.33],[92.51,3.91],[89.05,8.92],[86.72,13.76],[83.36,17.67]],["sunda"],
    "Dette er en mulig rute for kull fra indonesisk Borneo til Indias østkyst. Skipet krysser Javahavet og runder sørspissen av Sumatra.",
    "India mottok en femtedel av Indonesias kulleksport i 2024. Hvorfor importere kull når India selv har store kullgruver?",
    "EIA · Indonesia, kullhandel 2024","https://www.eia.gov/international/content/analysis/countries_long/Indonesia/Indonesia_2025.pdf#page=22");
  add("hvete","Hvete fra Svartehavet","Mat","Skip","Tsjornomorsk, Ukraina","Egypt",
    [[30.68,46.29],[30.88,45.84],[30.75,44.33],[30.17,42.5],...istanbul,...egypt],["tyrkia"],
    "Skip med ukrainsk korn til Egypt må gjennom to tyrkiske sund. Stans i én havn eller ett sund kan dermed påvirke matforsyningen på et annet kontinent.",
    "I august 2022 registrerte FN skipet Great Arsenal med 25 500 tonn hvete fra Tsjornomorsk til Egypt. Ruten illustrerer denne historiske kornhandelen.",
    "FN · Black Sea Grain Initiative, august 2022","https://turkiye.un.org/en/196014-joint-coordination-centre-continues-inspections-outbound-and-inbound-ships");
  add("soya","Soyabønner over to hav","Mat","Skip","Santos, Brasil","Shanghai, Kina",
    [[-46.31,-24.02],[-46.32,-24.14],[-45.67,-24.67],[-42.29,-26.18],[-30.91,-30.09],[-18.78,-33.75],[-5.82,-35.33],[4.36,-35.76],...cape,...ocean,...malakka,...sorKina,...taiwan,...shanghai],["kapp","malakka"],
    "Soyabønner fra innlandet går til havnen i Santos og videre sør for Afrika. I Kina blir mye av avlingen til matolje og proteinrikt dyrefôr.",
    "USAs landbruksdepartement anslår omtrent 11 100 nautiske mil og 32 døgn til sjøs via Kapp det gode håp.",
    "USDA · Soybean Transportation Guide Brazil 2024, tabell 25","https://www.ams.usda.gov/sites/default/files/media/BrazilSoybeanTransportationGuide2024.pdf#page=59");
})();
