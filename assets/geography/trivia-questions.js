// Bilingual clues with fixed board values. Topics match names in the shared country and place data.
(() => {
  const bank = {
    'hovedsteder': [
      [100, 'Hvilket land har Reykjavík som hovedstad?', 'Island. Reykjavík er den nordligste hovedstaden i en selvstendig stat.', 'Which country has Reykjavík as its capital?', 'Iceland. Reykjavík is the northernmost capital of an independent state.', {topics:['Island']}],
      [100, 'Hvilken av Istanbul, Moskva, Panama by og Jerusalem ligger på begge sider av grensa mellom Europa og Asia?', 'Istanbul, med bydeler på begge sider av Bosporos.', 'Which of Istanbul, Moscow, Panama City and Jerusalem straddles the boundary between Europe and Asia?', 'Istanbul, with districts on both sides of the Bosporus.', {topics:['Tyrkia']}],
      [100, 'Hva heter hovedstaden i Frankrike?', 'Paris.', 'What is the capital of France?', 'Paris.', {topics:['Frankrike']}],
      [200, 'Hvilken hovedstad ligger nærmest ekvator, omtrent en kvart breddegrad sør for den?', 'Quito i Ecuador.', 'Which national capital is closest to the equator, about a quarter of a degree south of it?', 'Quito, Ecuador.', {topics:['Ecuador']}],
      [200, 'Hvilken av disse hovedstedene ligger høyest? Madrid, Andorra la Vella, Bern eller Wien?', 'Andorra la Vella, omtrent 1 023 meter over havet.', 'Which capital is at the highest elevation: Madrid, Andorra la Vella, Bern or Vienna?', 'Andorra la Vella, about 1,023 metres above sea level.', {topics:['Andorra']}],
      [200, 'Hvilket land har Nairobi som hovedstad?', 'Kenya.', 'Which country has Nairobi as its capital?', 'Kenya.', {topics:['Kenya']}],
      [300, 'Hvilken amerikansk delstatshovedstad kalles «Mile High City»?', 'Denver i Colorado. Ett punkt ved delstatsforsamlingen ligger nøyaktig én engelsk mil over havet.', 'Which US state capital is known as the Mile High City?', 'Denver, Colorado. A point at the State Capitol sits exactly one mile above sea level.'],
      [300, 'Hvilken vietnamesisk storby het tidligere Saigon og fikk dagens offisielle navn i 1976?', 'Ho Chi Minh-byen.', 'Which major Vietnamese city was formerly Saigon and received its current official name in 1976?', 'Ho Chi Minh City.', {topics:['Vietnam']}],
      [300, 'Hvilket av Norge, Canada, Burkina Faso og Vietnam har en hovedstad som ikke begynner på O?', 'Vietnam, med Hanoi. De andre har Oslo, Ottawa og Ouagadougou.', 'Which of Norway, Canada, Burkina Faso and Vietnam has a capital that does not start with O?', 'Vietnam, whose capital is Hanoi. The others have Oslo, Ottawa and Ouagadougou.'],
      [300, 'Hva heter hovedstaden i Canada?', 'Ottawa.', 'What is the capital of Canada?', 'Ottawa.', {topics:['Canada']}],
      [400, 'Hvilken hovedstad ligger ved Kaspihavet, omtrent 28 meter under havnivå?', 'Baku i Aserbajdsjan.', 'Which capital lies on the Caspian Sea, about 28 metres below sea level?', 'Baku, Azerbaijan.', {topics:['Aserbajdsjan']}],
      [400, 'Hvilken kald hovedstad ligger ved elva Tuul og har årsmiddeltemperatur rundt eller litt under 0 °C?', 'Ulan Bator (Ulaanbaatar) i Mongolia. Årsmiddelet avhenger av målestasjon og måleperiode.', 'Which cold capital is on the Tuul River and has an annual mean temperature close to or slightly below 0°C?', 'Ulaanbaatar, Mongolia. The annual mean depends on the station and period used.', {topics:['Mongolia']}],
      [400, 'Hvilken afrikansk by var størst i 2025 etter FNs sammenlignbare definisjon av byområder?', 'Kairo (Al-Qahirah). Tallet for bykommunen alene gir en annen sammenligning.', 'Which African city was largest in 2025 using the UN’s standardised urban-area definition?', 'Cairo (Al-Qahirah). Municipal populations are a different measure.', {topics:['Egypt']}],
      [400, 'Hvilket land har Astana som hovedstad?', 'Kasakhstan.', 'Which country has Astana as its capital?', 'Kazakhstan.', {topics:['Kasakhstan']}],
      [500, 'Hvilken hovedstad har åtte vokaler blant elleve bokstaver, og i hvilket land ligger den?', 'Ouagadougou i Burkina Faso.', 'Which capital has eight vowels in an eleven-letter name, and in which country is it?', 'Ouagadougou, Burkina Faso.', {topics:['Burkina Faso']}],
      [500, 'Hvilke to afrikanske hovedsteder ligger på motsatt bredd av Kongoelva, og hvilke stater er de hovedstad i?', 'Brazzaville i Republikken Kongo og Kinshasa i Den demokratiske republikken Kongo.', 'Which two African capitals face each other across the Congo River, and which states do they serve?', 'Brazzaville in the Republic of the Congo and Kinshasa in the Democratic Republic of the Congo.', {topics:['Republikken Kongo', 'Den demokratiske republikken Kongo']}],
      [500, 'Hvilket søramerikansk regjeringssete ligger rundt 3 640 moh., og hva heter landets konstitusjonelle hovedstad?', 'La Paz. Bolivias konstitusjonelle hovedstad er Sucre.', 'Which South American seat of government is about 3,640 metres above sea level, and what is the country’s constitutional capital?', 'La Paz. Bolivia’s constitutional capital is Sucre.', {topics:['Bolivia']}],
      [500, 'Hvilke tre byer regnes tradisjonelt som Sør-Afrikas hovedsteder, og hvilke funksjoner forbindes de med?', 'Pretoria (regjering), Cape Town (parlament) og Bloemfontein (sete for den øverste ankedomstolen). Forfatningsdomstolen ligger i Johannesburg.', 'Which three cities are traditionally counted as South Africa’s capitals, and which functions are associated with them?', 'Pretoria (executive), Cape Town (legislature) and Bloemfontein (seat of the Supreme Court of Appeal). The Constitutional Court is in Johannesburg.', {topics:['Sør-Afrika']}],
      [500, 'Hvilket land har Sucre som konstitusjonell hovedstad og La Paz som regjeringssete?', 'Bolivia.', 'Which country has Sucre as its constitutional capital and La Paz as its seat of government?', 'Bolivia.', {topics:['Bolivia']}]
    ],
    'grenser': [
      [100, 'Hvilket land er nest størst i verden etter totalareal?', 'Canada.', 'Which country is the second largest in the world by total area?', 'Canada.'],
      [200, 'Hvilket av Belgia, Albania, Litauen og Tsjekkia har ingen kyst?', 'Tsjekkia.', 'Which of Belgium, Albania, Lithuania and Czechia has no coast?', 'Czechia.'],
      [200, 'Hvilke to land deler verdens lengste internasjonale landegrense, omtrent 8 891 km?', 'Canada og USA, med Alaska medregnet.', 'Which two countries share the world’s longest international land border, about 8,891 km?', 'Canada and the United States, including Alaska.'],
      [300, 'Hvilke to selvstendige land i Sør-Amerika mangler havkyst?', 'Bolivia og Paraguay.', 'Which two independent countries in South America have no ocean coast?', 'Bolivia and Paraguay.'],
      [300, 'Hvilket land har størst areal av alle land uten havkyst?', 'Kasakhstan.', 'Which landlocked country has the largest area?', 'Kazakhstan.'],
      [300, 'Hvilke to land har 14 naboland hver når vi teller internasjonalt anerkjente landegrenser?', 'Kina og Russland.', 'Which two countries each have 14 neighbours when internationally recognised land borders are counted?', 'China and Russia.'],
      [400, 'Hvilke to selvstendige land på det søramerikanske fastlandet grenser ikke til Brasil?', 'Chile og Ecuador.', 'Which two independent countries on mainland South America do not border Brazil?', 'Chile and Ecuador.'],
      [400, 'Hvilket land uten havkyst har flest innbyggere, ifølge FNs befolkningsframskriving fra 2024?', 'Etiopia.', 'Which landlocked country is the most populous in the 2024 UN population projections?', 'Ethiopia.'],
      [400, 'Hvilket land ligger mellom India og Kina og har Thimpu som hovedstad?', 'Bhutan. Nepal har de samme to nabolandene, men hovedstaden er Katmandu.', 'Which country lies between India and China and has Thimphu as its capital?', 'Bhutan. Nepal has the same two neighbours, but its capital is Kathmandu.'],
      [400, 'Hvilken stat er helt omgitt av Sør-Afrika og har et laveste punkt omtrent 1 400 meter over havet?', 'Lesotho.', 'Which country is entirely surrounded by South Africa and has a lowest point about 1,400 metres above sea level?', 'Lesotho.'],
      [400, 'Hvilket afrikansk land har både spansk, fransk og portugisisk som offisielle språk?', 'Ekvatorial-Guinea.', 'Which African country has Spanish, French and Portuguese as official languages?', 'Equatorial Guinea.'],
      [400, 'Hvilken lavtliggende øystat ligger i Det indiske hav sørvest for Sri Lanka?', 'Maldivene.', 'Which low-lying island country lies south-west of Sri Lanka in the Indian Ocean?', 'The Maldives.'],
      [500, 'Nevn de seks landene som har en himmelretning i det norske kortnavnet. Bruk selvstendige stater og vanlig norsk navnebruk.', 'Nord-Korea, Nord-Makedonia, Sør-Afrika, Sør-Korea, Sør-Sudan og Øst-Timor.', 'Name the six independent countries whose common Norwegian names contain a compass direction, counting names used for states.', 'North Korea, North Macedonia, South Africa, South Korea, South Sudan and Timor-Leste (Øst-Timor).'],
      [500, 'Hvilket land er det eneste blant FNs medlemsland med h sist i sitt vanlige engelske kortnavn?', 'Bangladesh, ved Bengalbukta.', 'Which UN member is the only one whose common English short name ends in h?', 'Bangladesh, on the Bay of Bengal.'],
      [500, 'Hvilke to stater er dobbelt landlåste, altså bare omgitt av andre land uten havkyst?', 'Liechtenstein og Usbekistan.', 'Which two states are doubly landlocked, meaning that every neighbour is also landlocked?', 'Liechtenstein and Uzbekistan.'],
      [500, 'Nevn alle tre selvstendige stater som er helt omsluttet av ett annet land.', 'Lesotho (Sør-Afrika), San Marino (Italia) og Vatikanstaten (Italia).', 'Name the three independent states that are entirely surrounded by one other country.', 'Lesotho (South Africa), San Marino (Italy) and Vatican City (Italy).'],
      [500, 'Fire land ligger svært tett ved Kazungula. Hvilke to har en kort felles grense i Zambezi, og hvilke to ligger på hver sin side av dem?', 'Botswana og Zambia deler den korte grensa. Namibia og Zimbabwe ligger på hver sin side. Det er to trelandspunkter.', 'Four countries nearly meet at Kazungula. Which two share a short border in the Zambezi River, and which two lie to either side?', 'Botswana and Zambia share the short border. Namibia and Zimbabwe are on either side. There are two tripoints.'],
      [500, 'Nevn de sju landlåste statene som har nøyaktig to land som naboer.', 'Andorra, Bhutan, Eswatini, Liechtenstein, Moldova, Mongolia og Nepal.', 'Name the seven landlocked states with exactly two land neighbours.', 'Andorra, Bhutan, Eswatini, Liechtenstein, Moldova, Mongolia and Nepal.'],
      [500, 'Hvilke to land deler Nimbafjellets høyeste topp, og hvilket tredje land strekker fjellmassivet seg inn i?', 'Guinea og Elfenbenskysten deler toppen. Massivet strekker seg inn i Liberia.', 'Which two countries share the highest summit of Mount Nimba, and which third country does the massif extend into?', 'Guinea and Côte d’Ivoire share the summit. The massif extends into Liberia.']
    ],
    'karttrivia': [
      [100, 'Hvilket av Brasil, Indonesia, Kenya og Sri Lanka krysses ikke av ekvator?', 'Sri Lanka.', 'Which of Brazil, Indonesia, Kenya and Sri Lanka does the equator not cross?', 'Sri Lanka.'],
      [200, 'Hvilken by ligger rundt 22,9° S og 43,2° V? Rio de Janeiro, Beijing, Sydney eller Trondheim?', 'Rio de Janeiro.', 'Which city is near 22.9° S, 43.2° W: Rio de Janeiro, Beijing, Sydney or Trondheim?', 'Rio de Janeiro.'],
      [300, 'På hvilken breddegrad har breddegradssirkelen omtrent halvparten av ekvators omkrets på en kule?', '60° nord og 60° sør. cos(60°) = ½.', 'Which parallels have half the circumference of the equator on a sphere?', '60° north and 60° south. cos(60°) = ½.'],
      [400, 'Ranger Milano, Istanbul, Washington D.C. og Tokyo fra nord til sør.', 'Milano (45,5° N), Istanbul (41,0° N), Washington D.C. (38,9° N), Tokyo (35,7° N).', 'Order Milan, Istanbul, Washington DC and Tokyo from north to south.', 'Milan (45.5° N), Istanbul (41.0° N), Washington DC (38.9° N), Tokyo (35.7° N).'],
      [400, 'Hvorfor kan den korteste flyruta fra Oslo til New York se buet ut på et vanlig verdenskart?', 'Den korteste ruta på en kule følger en storsirkel. En kartprojeksjon kan vise storsirkelen som en bue.', 'Why can the shortest route from Oslo to New York look curved on a conventional world map?', 'On a sphere the shortest route follows a great circle, which a map projection can show as a curve.'],
      [500, 'Ranger Helsinki, Istanbul, Kirkenes og Kairo fra vest til øst etter sentrum av byene.', 'Helsinki (24,94° Ø), Istanbul (28,98° Ø), Kirkenes (30,05° Ø), Kairo (31,24° Ø).', 'Order Helsinki, Istanbul, Kirkenes and Cairo from west to east, using their city centres.', 'Helsinki (24.94° E), Istanbul (28.98° E), Kirkenes (30.05° E), Cairo (31.24° E).'],
      [500, 'Hvor mange selvstendige stater krysser ekvator på land? Hvor mange blir det med territorialfarvann, og hvilke kommer da i tillegg?', '11 på land, 13 med territorialfarvann. Maldivene og Kiribati kommer i tillegg.', 'How many independent states does the equator cross on land? How many if territorial seas are included, and which are added?', '11 on land, 13 including territorial seas. The Maldives and Kiribati are added.'],
      [500, 'Ranger fastlandets sørpunkter i Afrika, Australia og Sør-Amerika fra nord til sør.', 'Kapp Agulhas (~34,8° S), South Point i Victoria (~39,1° S), Cabo Froward (~53,9° S).', 'Order the southernmost mainland points of Africa, Australia and South America from north to south.', 'Cape Agulhas (~34.8° S), South Point in Victoria (~39.1° S), Cape Froward (~53.9° S).']
    ],
    'like-ord': [
      [100, 'Hvilken by i Tyrkia deler navn med Bruce Waynes superhelt?', 'Batman.', 'Which Turkish city shares its name with Bruce Wayne’s superhero identity?', 'Batman.'],
      [100, 'Hvilket dyr deler navn med en frukt og et kallenavn på en person fra New Zealand?', 'Kiwi.', 'What bird shares its name with a fruit and a nickname for a New Zealander?', 'Kiwi.'],
      [200, 'Hvilken fransk by har gitt navn til en kjent vinregion ved elva Garonne?', 'Bordeaux.', 'Which French city on the Garonne has given its name to a famous wine region?', 'Bordeaux.'],
      [200, 'Hva heter atollen på Marshalløyene som deler navn med et todelt badetøy?', 'Bikiniatollen.', 'Which Marshall Islands atoll shares its name with a two-piece swimsuit?', 'Bikini Atoll.'],
      [300, 'Finn navnet på ei elv i Italia som også er et grunnstoffsymbol og navnet på en teletubbie og pandaen i Kung Fu Panda.', 'Po. Po er symbolet for polonium.', 'Name the Italian river that also shares its name with a chemical symbol, a Teletubby and the panda in Kung Fu Panda.', 'Po. Po is the symbol for polonium.'],
      [300, 'Hva heter regionen i Nepal som deler navn med en type frittlevende hest og en Ford-modell?', 'Mustang.', 'Which region in Nepal shares its name with a type of free-roaming horse and a Ford model?', 'Mustang.'],
      [300, 'Hvilket stred mellom Java og Sumatra deler navn med et norsk pålegg?', 'Sundastredet. Sunda er et søtt pålegg.', 'Which strait between Java and Sumatra shares its name with a Norwegian sweet spread?', 'The Sunda Strait. Sunda is the spread.'],
      [400, 'Hva heter byen i Oman som på norsk deler navn med et ord i «muskatnøtt»?', 'Muskat (Muscat).', 'What is the capital of Oman, spelled the same in Norwegian as a word in “muskatnøtt” (nutmeg)?', 'Muskat (Muscat).'],
      [400, 'Hvilken by i Fransk Guyana deler navn med et krydder og en Porsche-modell?', 'Cayenne. Byen er administrasjonssenter i Fransk Guyana.', 'Which city in French Guiana shares its name with a spice and a Porsche model?', 'Cayenne, the administrative centre of French Guiana.'],
      [400, 'Hvilket navn brukes om et folk fra Himalaya og i dagligtale om en guide eller rådgiver? Everest-regionen Khumbu er et kjerneområde.', 'Sherpa. Folkegruppen og yrkesrollen er to forskjellige betydninger.', 'What name refers to a Himalayan people and is also colloquially used for a guide or adviser? Khumbu near Everest is a heartland.', 'Sherpa. The ethnic group and the job are distinct meanings.'],
      [500, 'Nevn ett land der landets norske navn og hovedstaden ender på de samme tre bokstavene.', 'For eksempel Iran og Teheran (ran), eller Nicaragua og Managua (gua).', 'Name a country whose Norwegian name and whose capital end with the same three letters.', 'For example, Iran and Teheran (ran), or Nicaragua and Managua (gua).'],
      [500, 'Endre én bokstav i navnet på Belarus’ hovedstad slik at det blir et norsk adjektiv for noe fra Finland.', 'Minsk blir finsk.', 'Change one letter in the capital of Belarus to make a Norwegian adjective meaning Finnish.', 'Minsk becomes finsk.'],
      [500, 'Nevn fem selvstendige staters hovedsteder som begynner og slutter på samme bokstav. Bruk norsk skrivemåte.', 'Eksempler er Abuja, Accra, Addis Abeba, Ankara, Apia, Asmara, Astana, Oslo og Tasjkent.', 'Name five independent states’ capitals that begin and end in the same letter in Norwegian.', 'Examples include Abuja, Accra, Addis Abeba, Ankara, Apia, Asmara, Astana, Oslo and Tasjkent.'],
      [500, 'Hvilken europeisk hovedstad blir til hovedstaden på Kapp Verde hvis du bytter ut én bokstav i det norske navnet?', 'Praha blir Praia, ved å bytte h med i.', 'Which European capital becomes the capital of Cabo Verde when one letter in its Norwegian name changes?', 'Praha (Prague) becomes Praia when h is changed to i.'],
      [500, 'Hvilke to land begynner med de samme seks bokstavene i «Mauritius» når vi bruker den engelske skrivemåten?', 'Mauritius og Mauritania (Mauritania kalles også Mauretania på norsk).', 'Which two countries share the first six letters of “Mauritius” in English?', 'Mauritius and Mauritania.'],
      [500, 'Nevn de tre europeiske hovedstedene med to ulike doble konsonanter i navnet.', 'Andorra la Vella (rr og ll), Tallinn (ll og nn) og Valletta (ll og tt).', 'Name the three European capitals with two different doubled consonants in their names.', 'Andorra la Vella (rr and ll), Tallinn (ll and nn) and Valletta (ll and tt).'],
      [500, 'Hvilket navn knytter en kommune i det franske departementet Gers til et engelsk ord for et prevensjonsmiddel?', 'Condom.', 'Which commune in France’s Gers department shares its name with an English word for a contraceptive?', 'Condom.']
    ],
    'flaggtrivia': [
      [100, 'Hvilken figur finnes på flaggene til Australia og New Zealand og peker mot den sørlige himmelpolen?', 'Sydkorset.', 'Which constellation on the Australian and New Zealand flags points toward the south celestial pole?', 'Crux, the Southern Cross.'],
      [200, 'Hva er forholdet mellom høyde og lengde i det norske rektangulære flagget? 1:3, 1:2, 2:3 eller 8:11?', '8:11 (16:22).', 'What is the height-to-length ratio of the rectangular Norwegian flag: 1:3, 1:2, 2:3 or 8:11?', '8:11 (16:22).'],
      [300, 'Hvilket av Australia, New Zealand, Papua Ny-Guinea og Fiji mangler Sydkorset på flagget?', 'Fiji. Flagget har Union Jack og et våpenskjold, og mangler Sydkorset.', 'Which of Australia, New Zealand, Papua New Guinea and Fiji has no Southern Cross on its flag?', 'Fiji. Its flag has the Union Jack and a shield, but no Southern Cross.'],
      [400, 'Hvilken av Wales, Bhutan, Malta og Albania har en hvit drage som hovedmotiv på flagget?', 'Bhutan. Wales har en rød drage, mens Albania har en svart dobbeltørn.', 'Which of Wales, Bhutan, Malta and Albania has a white dragon as the main emblem on its flag?', 'Bhutan. Wales has a red dragon, while Albania has a black double-headed eagle.', {maps:['gb-wls-cd9e84648e0d','bt-a5be43aa874d','mt-7c7f9a96502c','al-9e00bfa393c4']}],
      [500, 'Hvilket lands flagg kan du ikke finne som et vannrett eller loddrett utsnitt av det norske flagget, hvis du får endre størrelsesforholdene? Polen, Indonesia, Frankrike eller Belgia?', 'Belgia. Det belgiske flagget har svart og gult, som ikke finnes i det norske.', 'Which flag cannot be made by cropping part of Norway’s flag, allowing the proportions to change: Poland, Indonesia, France or Belgium?', 'Belgium. Its black and yellow are absent from the Norwegian flag.']
    ],
    'oyer': [
      [100, 'Hva heter verdens største øy, når kontinenter holdes utenfor?', 'Grønland.', 'What is the world’s largest island, excluding continents?', 'Greenland.', {topics:['Grønland']}]
    ],
    'fjellkjeder': [
      [100, 'Hva heter den lange fjellkjeden langs vestkysten av Sør-Amerika?', 'Andesfjellene, verdens lengste fjellkjede på land.', 'What is the long mountain range along the west coast of South America?', 'The Andes, the world’s longest continental mountain range.', {topics:['Andes']}],
      [200, 'Hvilken fjellkjede i Russland brukes som del av den tradisjonelle grensa mellom Europa og Asia?', 'Uralfjellene.', 'Which mountain range in Russia forms part of the conventional boundary between Europe and Asia?', 'The Ural Mountains.', {topics:['Ural']}],
      [400, 'Hvor mange selvstendige fjelltopper regnes tradisjonelt som åttetusenmetere, og i hvilke to fjellområder ligger de?', '14. De ligger i Himalaya og Karakoram.', 'How many independent peaks make up the traditional eight-thousanders, and in which two mountain ranges are they?', '14. They are in the Himalayas and the Karakoram.', {topics:['Himalaya', 'Karakoram']}],
      [400, 'Hvilket land ligger i kollisjonssonen mellom den arabiske og eurasiske platen og har fjellkjeden Zagros?', 'Iran. Sammenpressing langs plategrensa fører til mange jordskjelv i regionen.', 'Which country lies in the Arabian–Eurasian collision zone and contains the Zagros Mountains?', 'Iran. Compression along the collision zone causes many earthquakes in this region.', {topics:['Zagros']}]
    ],
    'fjell-vulkaner': [
      [200, 'Hvilken av Aconcagua, Kilimanjaro, Elbrus og K2 er høyest utenfor Asia?', 'Aconcagua. K2 ligger i Karakoram i Asia og er høyere.', 'Which of Aconcagua, Kilimanjaro, Elbrus and K2 is the highest peak outside Asia?', 'Aconcagua. K2 is higher, but it is in the Karakoram, in Asia.', {topics:['Aconcagua']}],
      [500, 'Hvilken topp er høyest i både Nepal og Kina, og hvilken fjellkjede ligger den i?', 'Mount Everest i Himalaya.', 'Which peak is the highest in both Nepal and China, and in which range is it?', 'Mount Everest, in the Himalayas.', {topics:['Everest']}],
      [500, 'Hvilket fjell på Ny-Guinea er verdens høyeste øytopp?', 'Puncak Jaya (Carstensz-pyramiden) i Indonesia.', 'Which mountain on New Guinea is the world’s highest island summit?', 'Puncak Jaya (Carstensz Pyramid), Indonesia.', {topics:['Puncak Jaya']}],
      [500, 'Hva heter punktet på jordoverflaten som er lengst fra jordas sentrum, og hvorfor?', 'Toppen av Chimborazo i Ecuador. Jordas utbuling ved ekvator mer enn oppveier høydeforskjellen fra Everest.', 'What point on Earth’s surface is farthest from its centre, and why?', 'The summit of Chimborazo in Ecuador. The equatorial bulge outweighs the difference in elevation from Everest.', {topics:['Chimborazo']}],
      [500, 'Nevn fjellene som er høyest i både Albania og Nord-Makedonia og i både Uganda og DR Kongo.', 'Korab og Margheritatoppen på Mount Stanley i Ruwenzori.', 'Name the mountains that are highest in both Albania and North Macedonia and in both Uganda and DR Congo.', 'Mount Korab and Margherita Peak on Mount Stanley in the Rwenzori Mountains.', {topics:['Korab', 'Margheritatoppen']}]
    ],
    'innsjoer': [
      [300, 'Hvilken innsjø i Sibir er verdens dypeste og rommer mest flytende ferskvann av alle innsjøer?', 'Bajkalsjøen. Den er omtrent 1 642 meter dyp.', 'Which Siberian lake is the world’s deepest and largest freshwater lake by volume?', 'Lake Baikal. It is about 1,642 metres deep.', {topics:['Bajkal']}],
      [300, 'Hva heter den store høyfjellsinnsjøen på grensa mellom Peru og Bolivia?', 'Titicacasjøen.', 'What is the large high-altitude lake on the border between Peru and Bolivia?', 'Lake Titicaca.', {topics:['Titicaca']}],
      [400, 'Hva heter Norges to største innsjøer etter areal?', 'Mjøsa og Røssvatnet.', 'What are Norway’s two largest lakes by area?', 'Mjøsa and Røssvatnet.', {topics:['Mjøsa', 'Røssvatnet']}],
      [500, 'Hvilken innsjø, som ligger på Ringvassøya, er Norges største innsjø på en øy?', 'Skogsfjordvatnet i Troms.', 'Which lake on Ringvassøya is Norway’s largest lake on an island?', 'Skogsfjordvatnet in Troms.', {topics:['Skogsfjordvatnet']}]
    ],
    'elver': [
      [300, 'Hvilken elv i Kina er Asias lengste?', 'Yangtze (Chang Jiang).', 'Which river in China is the longest in Asia?', 'The Yangtze (Chang Jiang).', {topics:['Yangtze']}],
      [400, 'Hvilken elv passerer eller danner grense for ti land på vei til Svartehavet?', 'Donau.', 'Which river passes through or along ten countries before reaching the Black Sea?', 'The Danube.', {topics:['Donau']}],
      [500, 'Nevn Europas tre lengste elver i rekkefølge, etter de vanlig brukte lengdene for selve elvene.', 'Volga, Donau og Ural.', 'Name Europe’s three longest rivers in order, using commonly cited lengths of the rivers themselves.', 'Volga, Danube and Ural.', {topics:['Volga', 'Donau', 'Ural']}]
    ],
    'hav': [
      [500, 'Hva heter havets dypeste målte område, hvor ligger det og omtrent hvor dypt er det?', 'Challengerdypet i Marianergropa i det vestlige Stillehavet, rundt 10 935 meter ifølge NOAA.', 'What is the deepest measured site in the ocean, where is it, and approximately how deep is it?', 'Challenger Deep in the Mariana Trench in the western Pacific, around 10,935 metres according to NOAA.', {topics:['Challengerdypet']}]
    ],
    'stred': [
      [400, 'Hva heter det berømte kappet på øya Isla Hornos sør for Ildlandet?', 'Kapp Horn. Det sørligste punktet på selve fastlandet er Cabo Froward.', 'What is the famous cape on Isla Hornos, south of Tierra del Fuego?', 'Cape Horn. The mainland’s southernmost point is Cape Froward.', {topics:['Kapp Horn']}]
    ],
    'byggverk': [
      [200, 'Hvor ligger Stillhetens hav, der Apollo 11 landet?', 'På månen (Mare Tranquillitatis).', 'Where is the Sea of Tranquillity, where Apollo 11 landed?', 'On the Moon (Mare Tranquillitatis).'],
      [500, 'Hvilken demning i Yangtze ble bygd med rundt 27 millioner kubikkmeter betong?', 'De tre kløfters demning i Kina.', 'Which dam on the Yangtze was built using about 27 million cubic metres of concrete?', 'The Three Gorges Dam, China.', {topics:['De tre kløfters demning']}]
    ],
    'historiske-navn': [
      [300, 'Hva kalte norrøne reisende Jerusalem?', 'Jorsal (Jórsalir).', 'What did Norse travellers call Jerusalem?', 'Jorsal (Jórsalir).', {topics:['Jorsal']}],
      [400, 'Hvilket av Miklagard, Konstantinopel, Bysants og «Osmanopol» er ikke et historisk navn på Istanbul?', '«Osmanopol».', 'Which of Miklagard, Constantinople, Byzantium and “Osmanopol” is not a historical name for Istanbul?', '“Osmanopol”.', {topics:['Miklagard', 'Konstantinopel', 'Bysants']}]
    ],
    'norge-steder': [
      [100, 'Hvilket av Galdhøpiggen, Glittertinden, Store Skagastølstind og Gaustatoppen er ikke blant de tre høyeste fjellene i Norge?', 'Gaustatoppen.', 'Which of Galdhøpiggen, Glittertinden, Store Skagastølstind and Gaustatoppen is not among Norway’s three highest mountains?', 'Gaustatoppen.', {topics:['Gaustatoppen']}],
      [500, 'Hvilke to elveløp er lengst i Norge og langs norske grenser, etter tallene i SSBs landskapsoversikt?', 'Glomma (619 km) og Tana (361 km).', 'Which two river courses in or along Norway are the longest according to Statistics Norway’s landscape summary?', 'Glomma (619 km) and Tana (361 km).', {topics:['Glomma', 'Tanaelva']}]
    ]
  };

  const triviaCategories = {
    grenser:'Land og grenser',
    karttrivia:'Kart og koordinater',
    'like-ord':'Like ord, ulike steder',
    flaggtrivia:'Flagg og symboler'
  };
  for (const [id, name] of Object.entries(triviaCategories)) {
    jeopardyCategories.push({id, name, source:'Trivia'});
  }
  document.getElementById('jeopardy-category-picker')?.removeAttribute('data-ready');

  function localizedClue([value, nbQuestion, nbAnswer, enQuestion, enAnswer, options = {}]) {
    const english = window.QuizLanguage?.language === 'en';
    const q = english ? enQuestion : nbQuestion;
    const question = {value, q, a:english ? enAnswer : nbAnswer};
    if (options.maps) {
      const labels = ['Wales','Bhutan','Malta','Albania'];
      const outlines = options.maps.map((file, i) =>
        '<figure style="margin:0;text-align:center"><img width="110" height="76" style="object-fit:contain" alt="" src="/assets/geography/map-symbols/countries/' +
        file + '.svg"><figcaption>' + labels[i] + '</figcaption></figure>').join('');
      question.html = '<p>' + q + '</p><div style="display:flex;gap:10px;flex-wrap:wrap">' + outlines + '</div>';
    }
    return question;
  }

  const originalQuestions = makeJeopardyQuestions;
  const fixedCapitalPrompts = new Set(bank.hovedsteder.map(clue => clue[1]));
  makeJeopardyQuestions = function(category) {
    const clues = bank[category.id];
    if (!clues) return originalQuestions(category);
    if (Object.hasOwn(triviaCategories,category.id)) {
      return JEOPARDY_VALUES.map(value => localizedClue(shuffleArray(clues.filter(clue => clue[0] === value))[0]));
    }

    const generated = category.id === 'hovedsteder' ? makeCapitalQuestions(fixedCapitalPrompts) : originalQuestions(category);
    // Mix both sources across rounds without moving a written clue to a different point value.
    const available = shuffleArray([...new Set(clues.map(clue => clue[0]))]);
    const parity = Math.floor(Math.random()*2);
    const written = new Set(available.filter((_,index) => index % 2 === parity));
    const usedTopics = new Set();
    return generated.map(dynamic => {
      if (!written.has(dynamic.value)) return dynamic;
      const candidates = clues.filter(([value,,,,,options]) => value === dynamic.value &&
        !(options?.topics || []).some(topic => usedTopics.has(topic) ||
          generated.some(other => other.value !== value && other.topic === topic)));
      if (!candidates.length) return dynamic;
      const clue = shuffleArray(candidates)[0];
      for (const topic of clue[5]?.topics || []) usedTopics.add(topic);
      return localizedClue(clue);
    });
  };
})();
