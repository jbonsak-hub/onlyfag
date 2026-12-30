// Steder å kjenne igjen fra lufta: navn, bredde, lengde, bredden på første utsnitt i km,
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
Malé|4.175|73.51|7|2|a|by|Hovedstaden på Maldivene dekker hele øya si.
Kinshasa og Brazzaville|-4.30|15.30|36|2|f|by|To hovedsteder ligger rett overfor hverandre, med Kongoelva som grense.
Pyramidene i Giza|29.977|31.132|6|0|f|anlegg|Pyramidene står på kanten av ørkenen, like ved forstedene til Kairo.
Suezkanalen|30.55|32.33|70|0|f|anlegg|Kanalen går gjennom ørkenen og knytter Middelhavet til Rødehavet.
Panamakanalen|9.15|-79.80|70|0|n|anlegg|Skip løftes 26 meter opp til en kunstig innsjø og ned igjen på den andre siden.
Korintkanalen|37.935|22.985|12|2|e|anlegg|Kanalen er bare rundt 25 meter bred nede ved vannet.
Drivhusene i Almería|36.74|-2.77|36|2|e|anlegg|Det hvite er plastdrivhus med grønnsaker til resten av Europa.
Rotterdam havn|51.95|4.08|26|2|e|anlegg|Den ytterste delen av Europas største havn er bygd ut i Nordsjøen.
Flevoland|52.50|5.55|70|2|e|anlegg|Hele området er gammel sjøbunn som nederlenderne har tørrlagt.
Øresundsbroen|55.58|12.86|24|1|e|anlegg|Brua fra Sverige går over i en tunnel på en kunstig øy.
Tsjernobyl|51.37|30.14|24|2|e|anlegg|Den store dammen ga kjølevann til kjernekraftverket.
Kiruna|67.85|20.23|14|2|e|anlegg|Byen flyttes fordi jerngruva graver ut grunnen under den.
Hambach-gruva|50.91|6.52|20|2|e|anlegg|Maskinene i dagbruddet graver ut brunkull, tett ved landsbyer og åkrer.
De tre kløfters demning|30.83|111.01|22|2|a|anlegg|Verdens kraftigste vannkraftverk demmer opp Yangtze.
Sirkelåkrene i Saudi-Arabia|30.10|38.25|50|1|a|anlegg|Lange vanningsarmer går i ring og henter vann fra dypt under ørkenen.
Åkrene i Kansas|37.60|-100.95|44|2|n|anlegg|Hver sirkel er en åker rundt en brønn, inne i de gamle kvadratiske jordlappene.
Bingham Canyon|40.52|-112.15|18|2|n|anlegg|Kobbergruva i Utah er et av de største hullene mennesker har gravd.
Oljesanden ved Fort McMurray|57.02|-111.55|50|2|n|anlegg|I Canada graves det opp sand som er blandet med tykk olje.
Cape Canaveral|28.50|-80.62|40|2|n|anlegg|Rakettene skytes opp mot øst, ut over Atlanterhavet.
Avskogingen i Rondônia|-9.85|-63.40|100|1|s|anlegg|Skogen i Amazonas hogges ut fra veiene, så mønsteret ligner fiskebein.
Chuquicamata|-22.29|-68.91|18|2|s|anlegg|Kobbergruva i Atacamaørkenen i Chile er nesten én kilometer dyp.
Itaipúdammen|-25.42|-54.58|22|2|s|anlegg|Kraftverket ligger i elva Paraná og deles av Brasil og Paraguay.
Machu Picchu|-13.163|-72.545|10|1|s|anlegg|Inkabyen ligger på en fjellrygg høyt over en krapp elvesving.
Angkor|13.42|103.86|22|2|a|anlegg|De store rektanglene er vannbassenger Khmerriket gravde for rundt tusen år siden.
Mont-Saint-Michel|48.64|-1.51|14|2|e|anlegg|Tidevannsforskjellen i bukta kan bli rundt 14 meter.
Nildeltaet|30.95|31.10|280|0|f|delta|Nilen deler seg før Middelhavet. Nesten alt det grønne ligger her og langs elva.
Gangesdeltaet|22.00|89.40|200|1|a|delta|Den mørkegrønne kanten er mangroveskog, som demper stormfloer.
Donaudeltaet|45.10|29.45|110|2|e|delta|Donau munner ut i Svartehavet gjennom et stort sivområde.
Lenadeltaet|72.90|126.40|260|2|a|delta|Deltaet i Sibir er frosset det meste av året.
Okavangodeltaet|-19.30|22.85|220|2|f|delta|Elva når aldri havet. Vannet fordamper i Kalahari.
Betsiboka|-15.90|46.35|60|2|f|delta|På Madagaskar skyller regnet den røde jorda ut i elva.
Mekongdeltaet|9.95|106.00|200|1|a|delta|Deltaet i Vietnam er et av verdens viktigste risområder.
Møtet mellom elvene ved Manaus|-3.12|-59.92|50|2|s|delta|Det mørke vannet i Rio Negro renner side om side med den brune Amazonas.
Dødehavet|31.35|35.47|90|0|a|vann|Innsjøen ligger over 430 meter under havnivå og krymper for hvert år.
Aralsjøen|45.10|59.60|330|1|a|vann|Sjøen tørket nesten ut da elvene ble brukt til å vanne bomull.
Salar de Uyuni|-20.20|-67.50|190|0|s|vann|Det hvite er salt. Sletta i Bolivia er større enn Rogaland.
Bajkalsjøen|53.50|108.10|560|1|a|vann|Verdens dypeste innsjø ligger i en sprekk der jordskorpa trekkes fra hverandre.
Titicacasjøen|-15.90|-69.40|190|1|s|vann|Sjøen ligger 3800 meter over havet, på grensen mellom Peru og Bolivia.
Store Saltsjø|41.15|-112.55|140|2|n|vann|En jernbanefylling deler sjøen, og vannet nord for den er mye saltere.
Natronsjøen|-2.40|36.05|60|2|f|vann|Sjøen i Tanzania er så basisk at få dyr tåler den. Flamingoer hekker her.
Tsjadsjøen|13.20|14.30|190|2|f|vann|Sjøen er mye mindre enn på 1960-tallet, og deler av den er blitt sump.
Lac Assal|11.65|42.42|30|2|f|vann|Saltsjøen i Djibouti ligger rundt 155 meter under havnivå.
Eyresjøen|-28.45|137.35|210|2|o|vann|Australias største innsjø er som regel en tørr saltslette.
Victoriafallene|-17.925|25.857|12|1|f|vann|Zambezi faller 108 meter ned i en smal sprekk i fjellet.
Niagarafallene|43.09|-79.07|12|0|n|vann|Vannet renner fra Eriesjøen mot Ontariosjøen, på grensen mellom USA og Canada.
Vesuv|40.82|14.42|24|0|e|vulkan|Vulkanen begravde Pompeii i år 79. I dag bor det millioner av mennesker rundt den.
Etna|37.75|15.00|48|0|e|vulkan|Europas mest aktive vulkan ligger på Sicilia.
Santorini|36.40|25.41|24|1|e|vulkan|Øyringen er kanten av en vulkan som kollapset i bronsealderen.
Surtsey|63.303|-20.605|8|2|e|vulkan|Øya sør for Island steg opp av havet i 1963.
Kilimanjaro|-3.07|37.36|50|0|f|vulkan|Skogen ligger som et belte rundt Afrikas høyeste fjell.
Ngorongoro|-3.20|35.57|44|2|f|vulkan|Krateret er en kollapset vulkan, og bunnen er full av ville dyr.
Emi Koussi|19.80|18.55|70|2|f|vulkan|Vulkanen er det høyeste fjellet i Sahara.
Fuji|35.36|138.73|36|0|a|vulkan|Japans høyeste fjell er en nesten helt jevn kjegle.
Tambora|-8.25|118.00|50|2|a|vulkan|Utbruddet i 1815 ga et «år uten sommer» i Europa og Nord-Amerika.
Krakatau|-6.10|105.42|20|2|a|vulkan|Den lille øya i midten har vokst opp etter det store utbruddet i 1883.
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
Manicouagan|51.40|-68.70|130|2|n|ørken|Den runde innsjøen i Quebec er sporet etter et gammelt meteorittnedslag.
Saharas øye|21.12|-11.40|70|1|f|ørken|Ringene i Mauritania er steinlag som er løftet opp og slitt ned.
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
Perito Moreno|-50.49|-73.10|40|2|s|is|Breen i Argentina deler av og til innsjøen i to.
Ilulissat isfjord|69.17|-50.20|80|1|n|is|En av Grønlands raskeste isbreer fyller fjorden med isfjell.
Vatnajökull|64.40|-16.80|200|1|e|is|Under isen på Island ligger det flere aktive vulkaner.
Milford Sound|-44.62|167.90|34|2|o|is|Fjordene sør på New Zealand er gravd ut av isbreer, som i Norge.
Jostedalsbreen|61.67|6.98|80|0|N|is|Fastlands-Europas største isbre har mange armer ned i dalene.
Svartisen|66.63|13.90|60|1|N|is|Breen er delt i to av en dal.
Hardangerjøkulen|60.55|7.43|26|2|N|is|Breen ligger høyt på Hardangervidda, nær Finse.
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
Stavanger|58.97|5.72|22|1|N|norsk by|Byen ligger på nordspissen av Jæren.
Kristiansand|58.145|8.00|14|1|N|norsk by|Kvadraturen ligger i rette gater ved munningen av Otra.
Bodø|67.28|14.42|18|1|N|norsk by|Byen ligger ytterst på en flat halvøy, med flyplassen like ved sentrum.
Longyearbyen|78.22|15.60|34|1|N|norsk by|Byen på Svalbard ligger ved en sidearm til Isfjorden.
Sicilia|37.55|14.15|330|0|e|øy|Middelhavets største øy. Etna ligger på østsiden.
Sardinia|40.05|9.05|320|1|e|øy|Øya er italiensk og nesten like stor som Sicilia.
Korsika|42.15|9.10|220|1|e|øy|Øya er fransk, men ligger nærmere Italia.
Kreta|35.25|24.85|300|1|e|øy|Grekenlands største øy er rundt 260 kilometer lang.
Kypros|35.05|33.30|270|0|e|øy|Øya har vært delt i en gresk og en tyrkisk del siden 1974.
Malta|35.93|14.40|50|1|e|øy|Landet er et av de tettest befolkede i verden.
Mallorca|39.62|2.98|130|1|e|øy|Den største av Balearene. Fjellene i nordvest skjermer sletta innenfor.
Tenerife|28.28|-16.58|100|1|e|øy|Teide, midt på øya, er Spanias høyeste fjell.
Island|64.95|-18.60|560|0|e|øy|De hvite flekkene er isbreer. Vatnajökull er den største.
Irland|53.40|-8.00|520|0|e|øy|Mildt og fuktig vær gir grønt gress nesten hele året.
Gotland|57.50|18.55|170|1|e|øy|Sveriges største øy ligger midt i Østersjøen.
Danmark|55.95|10.50|440|0|e|øy|Landet består av halvøya Jylland og flere hundre øyer.
Sri Lanka|7.75|80.75|480|0|a|øy|Øya sør for India er kjent for te fra høylandet.
Taiwan|23.70|121.00|430|1|a|øy|Fjellene i øst er nesten 4000 meter høye. De fleste bor på sletta i vest.
Bali|-8.40|115.15|180|0|a|øy|Vulkanene nord på øya gir god jord til risterrassene.
Hainan|19.20|109.75|330|2|a|øy|Kinas ferieøy ligger lengst sør i landet.
Socotra|12.50|53.85|160|2|a|øy|Øya hører til Jemen og er kjent for drageblodtrærne.
Madagaskar|-19.00|46.70|1700|0|f|øy|Verdens fjerde største øy. Regnskogen vokser langs østkysten.
Mauritius|-20.28|57.57|80|1|f|øy|Den gamle vulkanøya er omgitt av korallrev.
Réunion|-21.12|55.53|85|2|f|øy|Øya er en del av Frankrike og har en av verdens mest aktive vulkaner.
Tasmania|-42.10|146.60|400|0|o|øy|Delstaten ligger 240 kilometer sør for fastlandet i Australia.
Ny-Caledonia|-21.30|165.45|460|2|o|øy|Den lange øya er fransk og har noen av verdens største nikkelgruver.
Cuba|21.80|-79.50|1250|0|n|øy|Karibias største øy ligger bare 150 kilometer fra Florida.
Jamaica|18.12|-77.30|260|1|n|øy|Fjellene i øst er kjent for Blue Mountain-kaffe.
Newfoundland|48.60|-56.00|620|1|n|øy|Her bygde vikingene hus for rundt tusen år siden.
Falklandsøyene|-51.75|-59.30|300|2|s|øy|Øyene er britiske. Argentina gjør krav på dem.
Ildlandet|-54.20|-68.70|420|1|s|øy|Øya lengst sør i Sør-Amerika er delt mellom Chile og Argentina.
Italia|41.60|13.20|1250|0|e|halvøy|Halvøya ligner en støvel som stikker ut i Middelhavet.
Peloponnes|37.40|22.30|270|1|e|halvøy|Korintkanalen skiller halvøya fra resten av Hellas.
Bretagne|48.20|-3.00|330|2|e|halvøy|Frankrikes vestligste område stikker ut i Atlanterhavet.
Kolahalvøya|67.60|36.50|620|2|e|halvøy|Halvøya i Russland ligger øst for Finnmark.
Florida|27.90|-82.00|800|0|n|halvøy|Everglades, et enormt sumpområde, ligger lengst sør.
Baja California|27.60|-113.40|1300|1|n|halvøy|Den lange halvøya i Mexico glir sakte nordvestover.
Yucatán|19.90|-88.90|650|1|n|halvøy|En asteroide traff kanten av halvøya for 66 millioner år siden.
Cape Cod|41.80|-70.25|130|2|n|halvøy|Den krumme halvøya er bygd av sand og grus fra istiden.
Qatar|25.30|51.20|220|0|a|halvøy|Landet er flat ørken og er rikt på gass.
Kamtsjatka|55.80|160.00|1350|1|a|halvøy|Halvøya har rundt 30 aktive vulkaner.
Korea|38.00|127.60|1000|0|a|halvøy|Halvøya er delt mellom Nord-Korea og Sør-Korea.
Afrikas horn|8.50|46.50|1600|0|f|halvøy|Somalia ligger ytterst på hornet.
Doverstredet|51.00|1.45|130|0|e|sund|Bare 33 kilometer skiller England fra Frankrike.
Messinastredet|38.12|15.62|70|1|e|sund|Sundet skiller Sicilia fra fastlandet i Italia.
Skagen|57.70|10.55|60|1|e|sund|Her møtes Skagerrak og Kattegat.
Marmarahavet|40.70|28.10|320|1|e|sund|Bosporos og Dardanellene forbinder havet med Svartehavet og Egeerhavet.
Dardanellene|40.20|26.45|90|2|e|sund|Sundet er en del av veien mellom Middelhavet og Svartehavet.
Hormuzstredet|26.45|56.40|260|1|a|sund|En stor del av verdens olje fraktes gjennom sundet.
Bab el-Mandeb|12.70|43.40|180|1|a|sund|Navnet betyr «Tåreporten». Her åpner Rødehavet seg mot Adenbukta.
Beringstredet|65.90|-169.00|320|1|n|sund|USA og Russland ligger bare rundt 85 kilometer fra hverandre.
Magellanstredet|-53.30|-70.60|440|2|s|sund|Sundet var hovedveien mellom Atlanterhavet og Stillehavet før Panamakanalen.
Victoriasjøen|-1.00|33.00|430|0|f|vann|Afrikas største innsjø deles av Uganda, Kenya og Tanzania.
Kaspihavet|42.00|51.00|1350|0|a|vann|Verdens største innsjø ligger nesten 30 meter under havnivå.
Svartehavet|43.30|34.50|1250|0|e|vann|Eneste vei ut er gjennom Bosporos ved Istanbul.
De store sjøene|45.00|-84.00|1400|0|n|vann|De fem sjøene har rundt en femdel av alt ferskt overflatevann i verden.
Hudsonbukta|59.00|-85.00|1600|1|n|vann|Bukta i Canada er islagt omtrent halve året.
Rødehavet|21.00|38.00|2300|0|a|vann|Havet utvider seg fordi Afrika og Arabia glir fra hverandre.
Genfersjøen|46.42|6.55|90|1|e|vann|Sjøen deles av Sveits og Frankrike. Rhône renner gjennom den.
Bodensjøen|47.63|9.35|80|2|e|vann|Tyskland, Østerrike og Sveits møtes ved sjøen. Rhinen renner gjennom den.
Gardasjøen|45.62|10.68|65|1|e|vann|Italias største innsjø ligger i en dal som en isbre har gravd ut.
Balaton|46.83|17.75|90|2|e|vann|Mellom-Europas største innsjø er bare rundt 3 meter dyp i snitt.
Vänern|58.90|13.30|190|1|e|vann|Den største innsjøen i Sverige har avløp til Göteborg.
Ladoga|60.85|31.50|260|1|e|vann|Europas største innsjø ligger nordøst for St. Petersburg.
Nassersjøen|23.00|32.60|330|1|f|vann|Sjøen ble til da Assuandammen stengte Nilen.
Voltasjøen|7.60|-0.10|330|2|f|vann|En av verdens største kunstige innsjøer ligger i Ghana.
Malawisjøen|-12.00|34.50|640|1|f|vann|Den lange sjøen ligger i den store riftdalen i Øst-Afrika.
Etosha|-18.80|16.30|180|2|f|vann|Saltsletta i Namibia fylles bare med vann i regntida.
Maracaibosjøen|9.90|-71.60|320|1|s|vann|Under sjøen i Venezuela ligger store mengder olje.
Tonlé Sap|12.90|104.10|180|2|a|vann|Innsjøen i Kambodsja vokser til flere ganger størrelsen i regntida.
Nicaraguasjøen|11.60|-85.40|240|2|n|vann|To vulkaner danner øya midt i sjøen.
Mississippideltaet|29.20|-89.50|170|2|n|delta|Elva har bygd ut land i Mexicogulfen, som ligner en fuglefot.
Munningen til Amazonas|-0.50|-50.20|560|1|s|delta|Elva farger havet brunt langt ut fra kysten.
Nigerdeltaet|4.80|6.20|260|2|f|delta|Deltaet i Nigeria har mangroveskog og store oljefelt.
Irrawaddydeltaet|16.30|95.20|260|2|a|delta|Deltaet i Myanmar ble hardt rammet av syklonen Nargis i 2008.
Rhônedeltaet|43.45|4.55|75|2|e|delta|Camargue er kjent for hvite hester, flamingoer og salt.
Kairo|30.05|31.25|60|0|f|by|Byen ligger der Nildalen møter deltaet.
Moskva|55.75|37.62|60|0|e|by|Ringveiene ligger som årringer rundt Kreml.
Berlin|52.51|13.38|42|1|e|by|Nesten en femdel av byen er skog.
Madrid|40.42|-3.70|50|1|e|by|Hovedstaden ligger på en høyslette midt i Spania.
Barcelona|41.39|2.16|22|0|e|by|Kvartalene i Eixample ligger i et strengt rutenett.
Lisboa|38.70|-9.17|40|1|e|by|Byen ligger ved den brede munningen av elva Tejo.
Aten|37.95|23.70|46|1|e|by|Byen fyller sletta mellom fjellene og havnebyen Pireus.
Napoli|40.83|14.25|50|1|e|by|Byen ligger mellom Vesuv og vulkanområdet Campi Flegrei.
Helsinki|60.17|24.95|26|1|e|by|Hovedstaden ligger på en halvøy i Finskebukta, med mange øyer utenfor.
Reykjavík|64.13|-21.90|28|1|e|by|Nesten to av tre islendinger bor i og rundt byen.
Dublin|53.34|-6.22|34|2|e|by|Elva Liffey renner gjennom byen og ut i Irskesjøen.
Monaco|43.735|7.425|7|1|e|by|Verdens nest minste land har fylt ut nye bydeler i havet.
Praha|50.08|14.42|20|1|e|by|Elva Vltava svinger seg gjennom byen.
Hamburg|53.54|9.97|28|2|e|by|Tysklands største havn ligger ved Elben, mer enn 100 kilometer fra havet.
Marseille|43.28|5.37|32|2|e|by|Middelhavsbyen er den eldste i Frankrike.
Beijing|39.91|116.40|44|1|a|by|Den forbudte by ligger i sentrum, og ringveiene går rundt.
Shanghai|31.25|121.60|90|1|a|by|Byen ligger ved munningen av Yangtze.
Seoul|37.54|126.98|46|1|a|by|Hanelva deler hovedstaden i to.
Osaka|34.65|135.35|60|2|a|by|I bukta ligger flere kunstige øyer. Den ene er en flyplass.
Mumbai|19.02|72.88|56|1|a|by|Indias finanssentrum ligger på en smal halvøy.
Bangkok|13.72|100.53|50|1|a|by|Byen ligger bare et par meter over havet og synker sakte.
Jakarta|-6.15|106.82|50|2|a|by|Deler av byen synker flere centimeter i året.
Manila|14.58|120.95|70|2|a|by|Byen ligger mellom Manilabukta og en stor innsjø.
Doha|25.32|51.53|30|1|a|by|Den kunstige øya nord i byen heter The Pearl.
Teheran|35.72|51.40|64|2|a|by|Byen ligger ved foten av Elburzfjellene, som er over 5000 meter høye.
Bagdad|33.32|44.40|36|2|a|by|Tigris svinger gjennom hovedstaden.
Lagos|6.48|3.40|56|2|f|by|En av Afrikas største byer ligger rundt en lagune.
Dakar|14.72|-17.42|34|1|f|by|Byen ligger på det vestligste punktet på fastlandet i Afrika.
Alexandria|31.17|29.90|40|2|f|by|Byen ligger på en smal stripe mellom Middelhavet og en innsjø.
Boston|42.35|-71.05|32|2|n|by|Store deler av sentrum er fylt ut i havna.
Seattle|47.61|-122.33|44|1|n|by|Byen ligger mellom Pugetsundet og Washingtonsjøen.
Toronto|43.65|-79.40|44|1|n|by|Canadas største by ligger ved Ontariosjøen.
Montréal|45.52|-73.65|56|2|n|by|Byen ligger på en øy i Saint Lawrence-elva.
Honolulu|21.31|-157.86|26|1|o|by|Byen på Hawaii ligger mellom en bratt fjellkjede og Waikiki.
Lima|-12.06|-77.05|56|1|s|by|Hovedstaden i Peru ligger i ørkenen. Det regner nesten aldri.
Santiago|-33.46|-70.64|90|1|s|by|Byen ligger i en dal ved foten av Andesfjellene.
La Paz|-16.50|-68.14|28|1|s|by|Byen ligger nede i en bratt dal, og El Alto ligger på sletta over.
Montevideo|-34.87|-56.17|38|2|s|by|Hovedstaden i Uruguay ligger på motsatt side av Río de la Plata for Buenos Aires.
Salvador|-12.90|-38.45|46|2|s|by|Brasils første hovedstad ligger ved en stor bukt.
Perth|-32.00|115.85|56|1|o|by|Det er over 2000 kilometer til nærmeste storby.
Canberra|-35.30|149.13|28|2|o|by|Hovedstaden ble tegnet rundt en kunstig innsjø.
Assuandammen|23.97|32.88|18|2|f|anlegg|Dammen stoppet de årlige flommene i Nilen.
Kansai lufthavn|34.43|135.24|14|2|a|anlegg|Flyplassen ligger på kunstige øyer som synker litt hvert år.
Mirgruva|62.53|113.99|12|2|a|anlegg|Den gamle diamantgruva i Sibir er over 500 meter dyp.
Grasberggruva|-4.055|137.115|16|2|a|anlegg|En av verdens største gull- og kobbergruver ligger høyt i fjellene på Ny-Guinea.
Alpene|46.30|9.80|850|0|e|fjell|Fjellkjeden er presset opp fordi Afrika beveger seg mot Europa.
Himalaya|28.60|85.00|1200|0|a|fjell|India presses inn under Asia, og fjellene vokser fortsatt.
Pyreneene|42.70|0.70|480|1|e|fjell|Fjellkjeden er grensen mellom Spania og Frankrike.
Kaukasus|42.90|44.00|900|1|e|fjell|Fjellkjeden går fra Svartehavet til Kaspihavet.
Mont Blanc|45.85|6.87|34|0|e|fjell|Alpenes høyeste fjell ligger på grensen mellom Frankrike og Italia.
Matterhorn|45.98|7.66|18|1|e|fjell|Den spisse toppen ligger på grensen mellom Sveits og Italia.
Mount Everest|27.99|86.92|30|0|a|fjell|Verdens høyeste fjell ligger på grensen mellom Nepal og Kina.
Denali|63.07|-151.00|70|1|n|fjell|Nord-Amerikas høyeste fjell ligger i Alaska.
Aconcagua|-32.65|-70.01|34|2|s|fjell|Det høyeste fjellet utenfor Asia ligger i Argentina.
Mount Cook|-43.60|170.15|40|1|o|fjell|Det høyeste fjellet på New Zealand ligger bare noen mil fra havet.
Elbrus|43.35|42.44|38|1|e|vulkan|Europas høyeste fjell er en gammel vulkan i Russland.
Ararat|39.70|44.30|48|1|a|vulkan|Fjellet ligger i Tyrkia, men er et symbol for Armenia.
Mount Rainier|46.85|-121.76|36|1|n|vulkan|Vulkanen utenfor Seattle er dekket av isbreer.
Mount Kenya|-0.15|37.30|50|1|f|vulkan|Afrikas nest høyeste fjell ligger nesten på ekvator.
Stromboli|38.79|15.213|8|1|e|vulkan|Vulkanen har hatt små utbrudd nesten hele tida i over 2000 år.
Pinatubo|15.14|120.35|26|2|a|vulkan|Utbruddet på Filippinene i 1991 gjorde hele jorda litt kaldere.
Merapi|-7.54|110.44|24|2|a|vulkan|Indonesias mest aktive vulkan ligger tett ved storbyen Yogyakarta.
Popocatépetl|19.07|-98.63|38|2|n|vulkan|Vulkanen ligger bare 70 kilometer fra Mexico by.
Cotopaxi|-0.68|-78.44|28|2|s|vulkan|Vulkanen i Ecuador er nesten 5900 meter høy og har is på toppen.
Tongariro|-39.20|175.60|50|2|o|vulkan|Vulkanen Ngauruhoe i nasjonalparken var Dommedagsberget i filmene om Ringenes herre.
Death Valley|36.40|-116.90|130|1|n|ørken|Dalen i California er det laveste og varmeste stedet i Nord-Amerika.
White Sands|32.82|-106.28|70|1|n|ørken|Sanda i New Mexico er hvit fordi den er av gips.
Monument Valley|36.96|-110.10|24|1|n|ørken|De høye steintårnene står igjen etter lag som er slitt bort.
Taklamakan|38.90|82.20|1200|1|a|ørken|Ørkenen vest i Kina er omgitt av høye fjell på nesten alle kanter.
Fish River Canyon|-27.62|17.60|56|2|f|ørken|En av verdens største elvekløfter ligger i Namibia.
Brandberg|-21.13|14.55|56|2|f|ørken|Det runde fjellet i Namibia er størknet magma som er slitt fram.
Shark Bay|-25.90|113.70|220|2|o|ørken|Lengst vest i Australia vokser det enorme enger av sjøgress.
Wilpena Pound|-31.55|138.57|36|2|o|ørken|Fjellet i Australia ligner et krater, men er foldede steinlag.
Gosses Bluff|-23.82|132.31|20|2|o|ørken|Ringen er midten av et gammelt krater i Australia.
Aletschbreen|46.45|8.05|36|1|e|is|Alpenes lengste isbre krymper for hvert år.
Malaspinabreen|59.90|-140.50|100|2|n|is|Isbreen i Alaska flyter ut over sletta som en pannekake.
Det patagonske isfeltet|-49.50|-73.40|440|1|s|is|Den største ismassen på den sørlige halvkule utenfor Antarktis.
Folgefonna|60.05|6.38|56|1|N|is|Norges tredje største isbre ligger mellom Hardangerfjorden og Sørfjorden.
Svalbard|78.70|17.50|560|0|N|natur|Over halvparten av øygruppa er dekket av isbreer.
Jan Mayen|71.03|-8.40|70|1|N|natur|Vulkanen Beerenberg hadde sist utbrudd i 1985.
Oslofjorden|59.40|10.60|120|0|N|natur|Fjorden går fra Hvaler og inn til hovedstaden.
Hardangerfjorden|60.15|6.25|160|0|N|natur|Norges nest lengste fjord har mange av fruktbygdene i landet.
Trondheimsfjorden|63.60|10.70|150|1|N|natur|Rundt fjorden ligger noe av den beste matjorda i Norge.
Nordfjord|61.85|6.10|130|1|N|natur|Fjorden går fra Stad og inn til Jostedalsbreen.
Senja|69.30|17.40|110|1|N|natur|Norges nest største øy utenom Svalbard ligger i Troms.
Andøya|69.10|15.85|90|2|N|natur|Lengst nord i Vesterålen ligger en romhavn.
Lyngsalpene|69.65|20.10|100|1|N|natur|Fjellene stiger over 1800 meter rett opp fra Lyngenfjorden.
Varangerhalvøya|70.40|29.60|170|1|N|natur|Halvøya helt øst i Finnmark ligger i arktisk klima.
Lindesnes|58.02|7.05|34|1|N|natur|Her er det sørligste punktet på fastlandet i Norge.
Jæren|58.70|5.65|60|1|N|natur|En av Norges viktigste jordbruksbygder er en flat slette av masser fra istiden.
Karmøy|59.28|5.24|50|2|N|natur|Seilleia innenfor øya ga trolig navn til Norge.
Femunden|62.20|11.87|80|2|N|natur|En av Norges største innsjøer ligger nær grensen til Sverige.
Tyrifjorden|60.03|10.15|50|1|N|natur|Innsjøen vest for Oslo er kjent for fossiler.
Rondane|61.92|9.85|50|2|N|natur|Norges første nasjonalpark har ti topper på over 2000 meter.
Snøhetta|62.32|9.27|44|2|N|natur|På Dovrefjell rundt toppen lever det moskus.
Blåsjø|59.35|6.87|56|2|N|natur|Norges største vannmagasin målt i energi samler vann fra flere vassdrag.
Saltstraumen|67.23|14.62|16|2|N|natur|Her går en av verdens sterkeste tidevannsstrømmer.
Gardermoen|60.20|11.10|14|1|N|norsk by|Norges største flyplass ligger på en stor sandslette fra istiden.
Drammen|59.74|10.20|20|1|N|norsk by|Drammenselva renner gjennom byen og ut i Drammensfjorden.
Fredrikstad|59.20|10.95|22|2|N|norsk by|Byen ligger ved munningen av Glomma.
Haugesund|59.41|5.27|18|2|N|norsk by|Byen ligger ved det smale Karmsundet.
Kristiansund|63.11|7.73|16|1|N|norsk by|Byen ligger på flere små øyer og er kjent for klippfisk.
Lillehammer|61.11|10.46|20|2|N|norsk by|OL-byen ligger i nordenden av Mjøsa.
Narvik|68.43|17.42|26|1|N|norsk by|Jernmalm fra Kiruna skipes ut herfra, fordi havna er isfri.
Svolvær|68.23|14.57|16|2|N|norsk by|Fiskerihavna i Lofoten ligger under bratte fjell.
Hammerfest|70.66|23.68|16|1|N|norsk by|På øya Melkøya ved byen kjøles gass ned til flytende form.
Vardø|70.37|31.11|12|1|N|norsk by|Norges østligste by ligger på en øy med tunnel til fastlandet.
Kirkenes|69.73|30.05|26|2|N|norsk by|Byen ligger bare noen mil fra grensen til Russland.
Røros|62.575|11.385|12|2|N|norsk by|Slagghaugene er rester etter over 300 år med kobberverk.
`.trim().split('\n').map(l => { const [navn, lat, lon, km, niva, d, type, fakta] = l.split('|'); return { navn, lat: +lat, lon: +lon, km: +km, niva: +niva, d, type, fakta }; });
