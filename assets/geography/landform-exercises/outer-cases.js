const figureFolder = '/assets/geography/landform-exercises/practice-figures';

export const outerCases = [
  {
    id: 'marmorslottet',
    title: 'To spor etter vann ved Marmorslottet',
    figure: {
      src: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/b/b1/Marmorslottet_-_Marble_Castle_in_Mo_i_Rana%2C_Norway.jpg/960px-Marmorslottet_-_Marble_Castle_in_Mo_i_Rana%2C_Norway.jpg',
      fallbackSrc: 'https://upload.wikimedia.org/wikipedia/commons/b/b1/Marmorslottet_-_Marble_Castle_in_Mo_i_Rana%2C_Norway.jpg',
      alt: 'Lyst, fast fjell langs Glomåga i Rana. Berget langs vannet har glatte, avrundede kanter og fordypninger.',
      credit: {
        href: 'https://commons.wikimedia.org/wiki/File:Marmorslottet_-_Marble_Castle_in_Mo_i_Rana,_Norway.jpg#Licensing',
        label: 'Foto: Casey Brown, CC BY-SA 4.0',
      },
    },
    parts: [
      {
        label: 'Spor i berget',
        prompt: 'Se på marmoren langs Glomåga. Beskriv to trekk ved berget som tyder på at vann har formet det. Forklar hvordan en strømvirvel med sand og stein kan lage en rund grop.',
        answer: 'Glatte, avrundede kanter og runde fordypninger langs elva er spor som passer med slitasje fra vann og sedimenter. En strømvirvel kan få sand, grus og småstein til å bevege seg rundt på samme sted. Materialet sliper bunnen og sidene over tid. Slik mekanisk erosjon kan grave ut en jettegryte.',
      },
      {
        label: 'Vann i fjellet',
        prompt: 'Utenfor dagens elveløp renner regnvann ned i en sprekk. Hvordan kan vannet utvide sprekken i marmoren uten at sand og stein sliper berget? Forklar hva vannet kan frakte videre.',
        answer: 'Regnvann tar opp karbondioksid fra lufta og jorda og blir svakt surt. Dette vannet kan løse opp kalkspat i marmoren. Når vannet strømmer gjennom sprekken, frakter det de oppløste stoffene videre. Sprekken kan derfor utvides ved kjemisk forvitring, også der vannet fører lite sand og grus.',
      },
      {
        label: 'Test forklaringen',
        prompt: 'To elever forklarer en grop på forskjellig måte. Én viser til stein og grus i strømmen. Den andre viser til oppløsning av marmor. Nevn observasjoner eller målinger som kan styrke hver forklaring, og vurder hva bildet alene kan avgjøre.',
        answer: 'Ei glatt grop i elveløpet med grus eller småstein i bunnen passer med mekanisk slitasje. En åpning som følger en sprekk og ligger utenfor den sterkeste elvestrømmen, passer med kjemisk oppløsning. Målinger av oppløst kalsium i vannet før og etter kontakt med marmoren kan vise om oppløsning skjer. Prosessene kan virke samtidig, så formen på bildet alene avgjør ikke hvilken som dominerte.',
      },
    ],
  },
  {
    id: 'molen-raet',
    title: 'Mølen: Isen og bølgene',
    figure: {
      src: 'https://upload.wikimedia.org/wikipedia/commons/thumb/b/b6/Moelen.jpg/960px-Moelen.jpg',
      fallbackSrc: 'https://upload.wikimedia.org/wikipedia/commons/b/b6/Moelen.jpg',
      alt: 'Foto fra Mølen i Larvik. Bakken er dekket av mange avrundede steiner i flere størrelser.',
      credit: {
        href: 'https://commons.wikimedia.org/wiki/File:Moelen.jpg#Licensing',
        label: 'Foto: Livellen, CC BY-SA 3.0',
      },
    },
    parts: [
      {
        label: 'Les overflata',
        prompt: 'Fotoet viser en del av Raet ved Mølen. Beskriv steinene ved overflata. Hvordan kan havet ha endret en avsetning som opprinnelig inneholdt stein, grus, sand og leire?',
        answer: 'Mange steiner på bildet er avrundede, og overflata har mye grovt materiale. Bølgene kan vaske ut finere materiale mellom steinene. Når steiner blir rullet mot hverandre og mot bunnen, kan de slipes og avrundes ytterligere. Fotoet viser det bølgepåvirkede topplaget. Det sier lite om blandingen under.',
      },
      {
        label: 'Hva er Raet?',
        prompt: 'Under rullesteinene på Mølen ligger store steiner blandet med sand, grus og leire. Hva er Raet, og hva forteller denne blandingen om hvordan ryggen ble dannet?',
        answer: 'Raet er et langt belte av avsetninger som viser hvor kanten av innlandsisen lå mot slutten av siste istid. Ved Mølen ligger en endemorene. Da brefronten holdt seg omtrent på samme sted en tid, samlet det seg løsmasser langs iskanten. Breen kunne frakte og legge igjen alt fra leire til store steiner sammen. Det forklarer den usorterte blandingen under rullesteinene.',
      },
      {
        label: 'Vurder et nytt spor',
        prompt: 'Høyere i terrenget finner du et belte med rund stein. Hvordan kan landheving forklare plasseringen? Hvilke spor i terrenget ville du sett etter for å undersøke om beltet viser ei gammel strandlinje?',
        answer: 'Havet kan tidligere ha nådd opp til beltet og sortert steinene der. Dersom landet siden har hevet seg mer enn havnivået steg, ligger den gamle stranda nå over havet. Se om beltet fortsetter langs dalsida i omtrent samme høyde. En sammenhengende rygg av avrundede steiner kan være en strandvoll som ble bygd opp av bølgene. En enkelt samling runde steiner kan ha andre forklaringer.',
      },
    ],
  },
  {
    id: 'brefront-og-isbevegelse',
    title: 'En målestake på en bre i endring',
    figure: {
      src: figureFolder + '/brefront-og-isbevegelse.svg',
      alt: 'Samme dal ved to målinger. Den samme staken går fra 205 til 245 meter nedover dalen. Brefronten går fra 440 til 390 meter målt fra samme punkt.',
    },
    parts: [
      {
        label: 'Tolk målingene',
        prompt: 'Den samme målestaken er festet i isen ved begge målingene. Hvilken vei flyttet isen seg, og hvilken vei flyttet brefronten seg? Forklar hvordan begge observasjonene kan stemme samtidig.',
        answer: 'Staken flyttet seg 40 meter nedover dalen, mens fronten flyttet seg 50 meter oppover. Tyngdekraften driver isen nedover. Fronten kan likevel trekke seg tilbake hvis mer is forsvinner ved bretunga enn strømmen av is ovenfra erstatter. Frontens plassering og isens bevegelse er derfor to forskjellige målinger.',
      },
      {
        label: 'Test en klimaforklaring',
        prompt: 'En elev mener at tilbakegangen må skyldes en varm sommer. Hva ville du målt øverst og nederst på breen fra år til år? Forklar hvordan dataene kunne skille mye sommersmelting fra lite vintersnø.',
        answer: 'Øverst kan vi måle hvor mye vintersnø som har samlet seg, og hvor mye som blir liggende etter sommeren. For å sammenligne snømengder må vi også kjenne tettheten. Nederst kan vi bruke staker til å måle hvor mye breoverflata senkes når snø og is smelter. Lite vintersnø og mye sommersmelting kan begge gi tap av is. Frontmålingen alene skiller dem ikke.',
      },
      {
        label: 'Les landskapet etter isen',
        prompt: 'Mellom de to frontposisjonene finner du en blank flate i fast fjell og en rygg av løsmasser. Hva ville du sett etter på hvert sted for å undersøke om breen har formet dem? Forklar hvordan de to sporene kan ha blitt til.',
        answer: 'Parallelle skuringsstriper på fjellflata kan skyldes at stein og grus under den bevegelige isen slipte berget. Striper gir retningen til skuringen. En rygg med en blanding av fine og grove korn kan passe med en endemorene som ble bygd opp ved en brefront som lå omtrent stille en tid. Fjellflata viser da erosjon, mens ryggen viser avsetning.',
      },
    ],
  },
];
