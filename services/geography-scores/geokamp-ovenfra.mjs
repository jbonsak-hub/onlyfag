// Steder som er lette å kjenne igjen fra lufta: navn, bredde, lengde, bredden på første utsnitt i km,
// nivå (0 Normal, 1 Vanskelig, 2 Hjerterå), område, type og én setning til fasiten.
// Bildene er EOX Sentinel-2 med 10 m oppløsning. Se docs/geokampen.md før nye steder legges til.
const R = String.raw;
export const steder = R`
Venezia|45.437|12.335|11|0|e|by|Byen ligger på mer enn 100 små øyer i en grunn lagune.
New York|40.75|-73.98|20|0|n|by|Det grønne rektangelet er Central Park, midt på Manhattan.
San Francisco|37.80|-122.44|22|0|n|by|Golden Gate-brua krysser innløpet til bukta.
Rio de Janeiro|-22.94|-43.19|20|0|s|by|Byen har vokst mellom bratte fjell, lange strender og Guanabarabukta.
Dubai|25.11|55.14|18|0|a|by|Palmeøya er bygd av sand som er pumpet opp fra havbunnen.
Istanbul|41.05|29.02|24|1|e|by|Bosporos deler byen mellom Europa og Asia.
Brasília|-15.80|-47.88|22|1|s|by|Hovedstaden ble tegnet på 1950-tallet, med form som et fly.
Amsterdam|52.37|4.90|10|1|e|by|Kanalene ligger i halvsirkler rundt gamlebyen.
Paris|48.86|2.33|17|0|e|by|Seinen svinger gjennom byen. Hovedstaden er bygd rundt elva og to små øyer.
London|51.50|-0.08|22|0|e|by|Themsen svinger seg gjennom byen mot Nordsjøen.
Roma|41.895|12.48|13|1|e|by|Tiberen renner gjennom sentrum, og de gamle innfartsveiene går ut som stråler.
Budapest|47.50|19.05|15|1|e|by|Donau skiller Buda i vest fra Pest i øst.
Stockholm|59.325|18.07|18|1|e|by|Byen ligger på øyer der Mälaren møter Østersjøen.
København|55.68|12.60|18|1|e|by|Havna skiller Sjælland fra øya Amager.
Kappstaden|-33.94|18.42|24|0|f|by|Taffelfjellet ligger midt i byen.
Singapore|1.31|103.82|48|1|a|by|Byen er en egen stat på en øy ved et av verdens travleste sund.
Hongkong|22.29|114.17|24|1|a|by|Byen ligger tett rundt en dyp naturlig havn.
Sydney|-33.86|151.22|22|0|o|by|Havna er en gammel elvedal som havet har fylt.
Auckland|-36.86|174.78|30|1|o|by|Byen ligger mellom to hav og på et felt med rundt 50 små vulkaner.
Wellington|-41.29|174.80|22|2|o|by|Hovedstaden på New Zealand ligger ved en rund bukt helt sør på Nordøya.
Melbourne|-37.95|144.95|100|1|o|by|Byen ligger innerst i Port Phillip, en stor bukt med et smalt innløp.
Tokyo|35.63|139.80|34|1|a|by|Store deler av havneområdet er fylt ut i Tokyobukta.
Mexico by|19.42|-99.10|60|1|n|by|Byen ligger på bunnen av en gammel innsjø, omgitt av vulkaner.
Las Vegas|36.13|-115.17|40|0|n|by|Byen ligger midt i ørkenen og får det meste av vannet fra Coloradoelva.
Chicago|41.87|-87.65|30|1|n|by|Byen ligger ved Michigansjøen, med gater i et strengt rutenett.
New Orleans|29.97|-90.09|34|1|n|by|Byen ligger i en sving av Mississippi, og store deler er lavere enn havnivå.
Los Angeles|33.95|-118.25|80|1|n|by|Byen fyller hele sletta mellom fjellene og Stillehavet.
Vancouver|49.27|-123.12|28|1|n|by|Byen ligger mellom Fraserdeltaet og bratte kystfjell.
Miami|25.80|-80.20|34|1|n|by|Byen ligger klemt mellom Atlanterhavet og sumpområdet Everglades.
Havana|23.13|-82.35|14|2|n|by|Cubas hovedstad ligger rundt en bukt med trangt innløp.
Washington D.C.|38.89|-77.03|14|2|n|by|Mellom elvene Potomac og Anacostia ligger de brede paradegatene.
Buenos Aires|-34.62|-58.42|40|1|s|by|Byen ligger ved den brune munningen av Río de la Plata.
Malé|4.175|73.51|7|1|a|by|Hovedstaden på Maldivene dekker hele øya si.
Kinshasa og Brazzaville|-4.30|15.30|36|2|f|by|To hovedsteder ligger rett overfor hverandre, med Kongoelva som grense.
Pyramidene i Giza|29.977|31.132|6|0|f|anlegg|Pyramidene står på kanten av ørkenen, like ved forstedene til Kairo.
Suezkanalen|30.55|32.33|70|0|f|anlegg|Kanalen går gjennom ørkenen og knytter Middelhavet til Rødehavet.
Panamakanalen|9.15|-79.80|70|0|n|anlegg|Skip løftes 26 meter opp til en kunstig innsjø og ned igjen på den andre siden.
Korintkanalen|37.935|22.985|12|2|e|anlegg|Kanalen er bare rundt 25 meter bred nede ved vannet.
Drivhusene i Almería|36.74|-2.77|36|1|e|anlegg|Det hvite er plastdrivhus med grønnsaker til resten av Europa.
Rotterdam havn|51.95|4.08|26|2|e|anlegg|Den ytterste delen av Europas største havn er bygd ut i Nordsjøen.
Flevoland|52.50|5.55|70|1|e|anlegg|Hele området er gammel sjøbunn som nederlenderne har tørrlagt.
Øresundsbroen|55.58|12.86|24|1|e|anlegg|Brua fra Sverige går over i en tunnel på en kunstig øy.
Tsjernobyl|51.37|30.14|24|2|e|anlegg|Den store dammen ga kjølevann til kjernekraftverket.
Kiruna|67.85|20.23|14|2|e|anlegg|Byen flyttes fordi jerngruva graver ut grunnen under den.
Hambach-gruva|50.91|6.52|20|2|e|anlegg|Maskinene i dagbruddet graver ut brunkull, tett ved landsbyer og åkrer.
De tre kløfters demning|30.83|111.01|22|1|a|anlegg|Verdens kraftigste vannkraftverk demmer opp Yangtze.
Sirkelåkrene i Saudi-Arabia|30.10|38.25|50|0|a|anlegg|Lange vanningsarmer går i ring og henter vann fra dypt under ørkenen.
Åkrene i Kansas|37.60|-100.95|44|2|n|anlegg|Hver sirkel er en åker rundt en brønn, inne i de gamle kvadratiske jordlappene.
Bingham Canyon|40.52|-112.15|18|2|n|anlegg|Kobbergruva i Utah er et av de største hullene mennesker har gravd.
Oljesanden ved Fort McMurray|57.02|-111.55|50|2|n|anlegg|I Canada graves det opp sand som er blandet med tykk olje.
Cape Canaveral|28.50|-80.62|40|2|n|anlegg|Rakettene skytes opp mot øst, ut over Atlanterhavet.
Avskogingen i Rondônia|-9.85|-63.40|100|0|s|anlegg|Skogen i Amazonas hogges ut fra veiene, så mønsteret ligner fiskebein.
Chuquicamata|-22.29|-68.91|18|2|s|anlegg|Kobbergruva i Atacamaørkenen i Chile er nesten én kilometer dyp.
Itaipúdammen|-25.42|-54.58|22|2|s|anlegg|Kraftverket ligger i elva Paraná og deles av Brasil og Paraguay.
Machu Picchu|-13.163|-72.545|10|1|s|anlegg|Inkabyen ligger på en fjellrygg høyt over en krapp elvesving.
Angkor|13.42|103.86|22|2|a|anlegg|De store rektanglene er vannbassenger Khmerriket gravde for rundt tusen år siden.
Mont-Saint-Michel|48.64|-1.51|14|2|e|anlegg|Tidevannsforskjellen i bukta kan bli rundt 14 meter.
Nildeltaet|30.95|31.10|280|0|f|delta|Nilen deler seg før Middelhavet. Nesten alt det grønne ligger her og langs elva.
Gangesdeltaet|22.00|89.40|200|0|a|delta|Den mørkegrønne kanten er mangroveskog, som demper stormfloer.
Donaudeltaet|45.10|29.45|110|2|e|delta|Donau munner ut i Svartehavet gjennom et stort sivområde.
Lenadeltaet|72.90|126.40|260|1|a|delta|Deltaet i Sibir er frosset det meste av året.
Okavangodeltaet|-19.30|22.85|220|1|f|delta|Elva når aldri havet. Vannet fordamper i Kalahari.
Betsiboka|-15.90|46.35|60|2|f|delta|På Madagaskar skyller regnet den røde jorda ut i elva.
Mekongdeltaet|9.95|106.00|200|1|a|delta|Deltaet i Vietnam er et av verdens viktigste risområder.
Møtet mellom elvene ved Manaus|-3.12|-59.92|50|1|s|delta|Det mørke vannet i Rio Negro renner side om side med den brune Amazonas.
Dødehavet|31.35|35.47|90|0|a|vann|Innsjøen ligger over 430 meter under havnivå og krymper for hvert år.
Aralsjøen|45.10|59.60|330|0|a|vann|Sjøen tørket nesten ut da elvene ble brukt til å vanne bomull.
Salar de Uyuni|-20.20|-67.50|190|0|s|vann|Det hvite er salt. Sletta i Bolivia er større enn Rogaland.
Bajkalsjøen|53.50|108.10|560|1|a|vann|Verdens dypeste innsjø ligger i en sprekk der jordskorpa trekkes fra hverandre.
Titicacasjøen|-15.90|-69.40|190|1|s|vann|Sjøen ligger 3800 meter over havet, på grensen mellom Peru og Bolivia.
Store Saltsjø|41.15|-112.55|140|1|n|vann|En jernbanefylling deler sjøen, og vannet nord for den er mye saltere.
Natronsjøen|-2.40|36.05|60|2|f|vann|Sjøen i Tanzania er så basisk at få dyr tåler den. Flamingoer hekker her.
Tsjadsjøen|13.20|14.30|190|2|f|vann|Sjøen er mye mindre enn på 1960-tallet, og deler av den er blitt sump.
Lac Assal|11.65|42.42|30|2|f|vann|Saltsjøen i Djibouti ligger rundt 155 meter under havnivå.
Eyresjøen|-28.45|137.35|210|1|o|vann|Australias største innsjø er som regel en tørr saltslette.
Victoriafallene|-17.925|25.857|12|1|f|vann|Zambezi faller 108 meter ned i en smal sprekk i fjellet.
Niagarafallene|43.09|-79.07|12|0|n|vann|Vannet renner fra Eriesjøen mot Ontariosjøen, på grensen mellom USA og Canada.
Vesuv|40.82|14.42|24|0|e|vulkan|Vulkanen begravde Pompeii i år 79. I dag bor det millioner av mennesker rundt den.
Etna|37.75|15.00|48|0|e|vulkan|Europas mest aktive vulkan ligger på Sicilia.
Santorini|36.40|25.41|24|1|e|vulkan|Øyringen er kanten av en vulkan som kollapset i bronsealderen.
Surtsey|63.303|-20.605|8|2|e|vulkan|Øya sør for Island steg opp av havet i 1963.
Kilimanjaro|-3.07|37.36|50|0|f|vulkan|Skogen ligger som et belte rundt Afrikas høyeste fjell.
Ngorongoro|-3.20|35.57|44|1|f|vulkan|Krateret er en kollapset vulkan, og bunnen er full av ville dyr.
Emi Koussi|19.80|18.55|70|2|f|vulkan|Vulkanen er det høyeste fjellet i Sahara.
Fuji|35.36|138.73|36|0|a|vulkan|Japans høyeste fjell er en nesten helt jevn kjegle.
Tambora|-8.25|118.00|50|2|a|vulkan|Utbruddet i 1815 ga et «år uten sommer» i Europa og Nord-Amerika.
Krakatau|-6.10|105.42|20|1|a|vulkan|Den lille øya i midten har vokst opp etter det store utbruddet i 1883.
Tobasjøen|2.62|98.85|120|2|a|vulkan|Sjøen på Sumatra fyller krateret etter et enormt utbrudd for rundt 74 000 år siden.
Taranaki|-39.30|174.06|40|1|o|vulkan|Den runde grensen er nasjonalparken. Skogen utenfor er ryddet til beitemark.
Hawaii|19.60|-155.50|170|0|o|vulkan|Øya er bygd av fem vulkaner over en varm flekk i mantelen.
Mount St. Helens|46.20|-122.19|24|1|n|vulkan|Nordsiden av fjellet raste ut i utbruddet i 1980.
Crater Lake|42.94|-122.11|20|1|n|vulkan|Innsjøen fyller en vulkan som kollapset for rundt 7700 år siden.
Galápagosøyene|-0.55|-90.95|240|0|s|vulkan|Øyene er vulkaner. Dyrelivet her ga Darwin viktige ideer.
Påskeøya|-27.12|-109.36|32|1|s|vulkan|Tre gamle vulkaner danner hjørnene på øya.
Baltorobreen|35.73|76.40|60|2|a|is|En av de lengste isbreene utenfor polområdene ligger nedenfor K2.
Grand Canyon|36.10|-112.10|60|0|n|ørken|Coloradoelva har skåret seg over 1500 meter ned i lagene.
Barringer-krateret|35.027|-111.022|7|1|n|ørken|En meteoritt på rundt 50 meter lagde krateret for om lag 50 000 år siden.
Manicouagan|51.40|-68.70|130|1|n|ørken|Den runde innsjøen i Quebec er sporet etter et gammelt meteorittnedslag.
Saharas øye|21.12|-11.40|70|0|f|ørken|Ringene i Mauritania er steinlag som er løftet opp og slitt ned.
Namibørkenen|-24.75|15.40|70|1|f|ørken|Sanddynene er noen av verdens høyeste. Havtåka gir nesten alt vannet.
Nilen ved Luxor|25.70|32.62|44|1|f|ørken|Det grønne slutter der vannet fra elva ikke når lenger.
Uluru|-25.345|131.035|14|0|o|ørken|Sandsteinsklippen er hellig for anangufolket.
Wadi Rum|29.57|35.42|40|2|a|ørken|Fjellene i Jordan stikker opp av røde sandsletter.
Sinaihalvøya|29.00|33.90|360|0|a|ørken|Halvøya ligger mellom de to armene innerst i Rødehavet.
Bora Bora|-16.50|-151.74|20|1|o|øy|En gammel vulkan synker sakte mens korallrevet rundt vokser.
Tahiti|-17.65|-149.42|80|2|o|øy|To vulkaner er vokst sammen til én øy.
Nauru|-0.53|166.93|10|2|o|øy|Innsiden av øya er gravd ut for å hente fosfat.
Store barriererev|-14.65|145.55|70|1|o|øy|Revet består av tusenvis av korallrev langs kysten av Australia.
K’gari|-25.20|153.13|140|2|o|øy|Verdens største sandøy ligger utenfor Queensland i Australia.
Maldivene|4.40|73.40|200|0|a|øy|Korallringene ligger der gamle vulkanøyer har sunket.
Bahamas|24.40|-77.40|300|1|n|øy|Det lyse er grunne kalkbanker. Det mørke er et dyp på over 1500 meter.
Zanzibar|-6.15|39.35|110|1|f|øy|Øya utenfor Tanzania var lenge et senter for handel med krydder og slaver.
Færøyene|62.05|-6.95|120|1|e|øy|Øyene er rester av tykke lavalag, skåret opp av isbreer.
Gibraltar|36.03|-5.45|50|0|e|øy|Bare 14 kilometer skiller Europa fra Afrika på det smaleste.
Krim|45.20|34.30|360|1|e|øy|Halvøya henger sammen med fastlandet med en smal landstripe i nord.
Ha Long-bukta|20.90|107.10|50|2|a|øy|Tusenvis av kalksteinsøyer stikker opp av havet i Vietnam.
Perito Moreno|-50.49|-73.10|40|1|s|is|Breen i Argentina deler av og til innsjøen i to.
Ilulissat isfjord|69.17|-50.20|80|1|n|is|En av Grønlands raskeste isbreer fyller fjorden med isfjell.
Vatnajökull|64.40|-16.80|200|0|e|is|Under isen på Island ligger det flere aktive vulkaner.
Milford Sound|-44.62|167.90|34|1|o|is|Fjordene sør på New Zealand er gravd ut av isbreer, som i Norge.
Jostedalsbreen|61.67|6.98|80|0|N|is|Fastlands-Europas største isbre har mange armer ned i dalene.
Svartisen|66.63|13.90|60|1|N|is|Breen er delt i to av en dal.
Hardangerjøkulen|60.55|7.43|26|1|N|is|Breen ligger høyt på Hardangervidda, nær Finse.
Lofoten|68.10|13.70|110|0|N|natur|Fjellrekka stikker rett opp av Norskehavet.
Geirangerfjorden|62.10|7.12|28|0|N|natur|Fjorden er gravd ut av isbreer og har stupbratte fjellsider.
Lysefjorden|59.02|6.35|44|0|N|natur|Preikestolen ligger 604 meter over fjorden.
Sognefjorden|61.10|6.60|180|0|N|natur|Norges lengste og dypeste fjord er over 200 kilometer lang.
Mjøsa|60.75|11.00|130|0|N|natur|Norges største innsjø ligger i en dal som isen har gravd ut.
Jotunheimen|61.60|8.35|60|1|N|natur|Her ligger Galdhøpiggen, Norges høyeste fjell.
Øyeren|59.87|11.17|20|2|N|natur|Glomma har bygd opp Nordens største innlandsdelta.
Nordkapp|71.15|25.75|28|1|N|natur|Platået ligger på en øy, 307 meter over havet.
Gaustatoppen og Rjukan|59.86|8.62|22|2|N|natur|Byen ligger så dypt i dalen at sola er borte halve året.
Oslo|59.90|10.73|24|0|N|norsk by|Hovedstaden ligger innerst i Oslofjorden, med marka rundt.
Bergen|60.39|5.31|18|0|N|norsk by|Byen ligger mellom sju fjell.
Trondheim|63.43|10.41|14|0|N|norsk by|Nidelva går i en sløyfe rundt Midtbyen.
Tromsø|69.66|18.95|18|0|N|norsk by|Sentrum ligger på en øy med bru til fastlandet.
Ålesund|62.47|6.18|16|1|N|norsk by|Byen er spredt over flere smale øyer.
Stavanger|58.97|5.72|22|0|N|norsk by|Byen ligger på nordspissen av Jæren.
Kristiansand|58.145|8.00|14|1|N|norsk by|Kvadraturen ligger i rette gater ved munningen av Otra.
Bodø|67.28|14.42|18|1|N|norsk by|Byen ligger ytterst på en flat halvøy, med flyplassen like ved sentrum.
Longyearbyen|78.22|15.60|34|1|N|norsk by|Byen på Svalbard ligger ved en sidearm til Isfjorden.
`.trim().split('\n').map(l => { const [navn, lat, lon, km, niva, d, type, fakta] = l.split('|'); return { navn, lat: +lat, lon: +lon, km: +km, niva: +niva, d, type, fakta }; });
