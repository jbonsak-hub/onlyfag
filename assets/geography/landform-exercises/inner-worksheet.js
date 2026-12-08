const figures = '/assets/geography/landform-exercises/practice-figures/';

export const spreadingSpeedCase = {
  id: 'regn-ut-havbunnsspredning',
  title: 'Hvor raskt åpner havet seg?',
  figure: {
    src: figures + 'havbunnsspredning-fart.svg',
    alt: 'To punkter på hver sin side av en midthavsrygg er 200 km fra hverandre. Havbunnen i begge punktene er 10 millioner år gammel.',
  },
  parts: [
    {
      label: 'Regn ut spredningsfarten',
      prompt: 'De to punktene i figuren lå inntil hverandre da havbunnen ble dannet. Hvilke to utregninger viser hvor raskt platene i gjennomsnitt har beveget seg fra hverandre?',
      choices: [
        '200 km / 10 millioner år = 20 000 000 cm / 10 000 000 år = 2 cm/år',
        '200 km / 10 millioner år = 2 000 000 cm / 10 000 000 år = 0,2 cm/år',
        '200 km / 10 millioner år = 20 km per million år = 20 mm/år',
        '200 km / 10 millioner år = 200 000 m / 1 000 000 år = 20 cm/år',
      ],
      correct: [0, 2],
      answer: '200 km tilsvarer 20 000 000 cm. Delt på 10 000 000 år blir det 2 cm/år, altså 20 mm/år. Dette er økningen i avstanden mellom platene. I utregningen som gir 0,2 cm/år, mangler en null ved omregningen til centimeter. I utregningen som gir 20 cm/år, mangler en null i antallet år.',
    },
    {
      label: 'Hvor blir gammel havbunn av?',
      prompt: 'På kontinentene finnes det bergarter som er flere milliarder år gamle. Hvorfor er det så vanskelig å finne like gammel havbunn i verdenshavene når jorda har hatt hav i så lang tid?',
      answer: 'Ny havbunn dannes ved spredningsryggene. Samtidig synker gammel havbunn ned i mantelen ved mange kollisjonsgrenser. Slik fornyes havbunnen over tid. Kontinentalskorpa har lavere tetthet og kan bli værende ved overflata mye lenger. Derfor kan svært gamle bergarter være bevart på kontinentene.',
    },
  ],
};

export const innerWorksheetCases = [
  {
    id: 'fossiler-og-pangea',
    title: 'Fossiler på hver side av havet',
    figure: {
      src: figures + 'fossiler-i-dagens-verden.svg',
      alt: 'Verdenskart med dagens kontinenter. Fargede felt viser utvalgte fossilfunn av Cynognathus, Mesosaurus, Glossopteris og Lystrosaurus.',
      credit: {
        label: 'Fossilfunn etter USGS · Kartgrunnlag: Natural Earth',
        href: 'https://commons.wikimedia.org/wiki/File:Snider-Pellegrini_Wegener_fossil_map-i18n.png',
      },
    },
    parts: [
      {
        label: 'Fossilfunn som spor',
        prompt: 'Kartet viser hvor forskere har funnet fossiler av de samme plantene og dyrene på ulike kontinenter. Hva kan vi bruke dette mønsteret til å finne ut om fortida? Bruk et eksempel fra kartet til å forklare hvordan funnene støtter teorien om Pangea.',
        answer: 'Fossilfunn av samme slag og alder kan vise hvilke landområder som en gang hang sammen. Vi finner for eksempel fossiler av Mesosaurus både øst i Sør-Amerika og sør i Afrika. Dyret levde i grunt vann og kan vanskelig ha krysset et hav på størrelse med Atlanterhavet. Da kontinentene lå sammen, lå også funnstedene nær hverandre. Det støtter at de var del av superkontinentet Pangea.',
      },
      {
        label: 'Når hang kontinentene sammen?',
        prompt: 'Dra glideren fra i dag og bakover i tid. Omtrent hvor lenge er det siden kontinentene hang sammen i Pangea?',
        answer: 'For rundt 300 millioner år siden hang de fleste av dagens kontinenter sammen i Pangea. Oppsplittingen begynte for rundt 200 millioner år siden og fortsatte over lang tid.',
        reconstruction: { trackOslo: false },
      },
      {
        label: 'Følg Oslo bakover i tid',
        prompt: 'På Malmøya finner vi fossiler etter dyr som levde i havet for rundt 430 millioner år siden. Vi kan også finne fossiler av havdyr i Slemmestad og ved Heggelia. Bruk glideren til å følge dagens Oslo bakover i tid. Hvor lå området i forhold til ekvator da dyrene på Malmøya levde? Hvordan kan vi finne fossilene på land i dag?',
        answer: 'For rundt 430 millioner år siden lå området nær ekvator, litt sør for ekvator i modellen. Havdyrene levde i et varmt, grunt hav. Restene ble begravd i havbunnen og bevart som fossiler da sedimentene ble til bergarter. Platebevegelsene førte området nordover. Heving av berggrunnen og endringer i havnivået har gjort at den gamle havbunnen nå er på land.',
        reconstruction: { trackOslo: true },
      },
    ],
  },
  {
    id: 'to-typer-jordskorpe',
    title: 'Når to plater møtes',
    figure: {
      src: figures + 'havbunns-og-kontinentalskorpe.svg',
      alt: 'To snitt på samme dybdeskala. I A er det 7 km fra havbunnen til mantelen. I B er det 35 km fra landoverflata til mantelen.',
    },
    parts: [
      {
        label: 'Tykkelse og tetthet',
        prompt: 'Hvilken type jordskorpe ser du i A og i B? Hvilken er tykkest? Tenk deg så at du tar opp en like stor steinprøve av typisk bergart fra hver av dem. Hvilken forventer du veier mest, og hvorfor?',
        answer: 'A viser havbunnsskorpe, og B viser kontinentalskorpe. Kontinentalskorpa er tykkest. En prøve av typisk havbunnsskorpe, for eksempel basalt, vil vanligvis veie mer enn en like stor prøve av granitt fra et kontinent. Basalt har høyere tetthet. Tykkelsene i figuren gjelder jordskorpa. Selve plata omfatter også den stive mantelen like under.',
      },
      {
        label: 'Andes og Himalaya',
        prompt: 'Både Andes og Himalaya ligger der plater kolliderer. Hvorfor finner vi en rekke aktive vulkaner i Andes, mens Himalaya først og fremst er kjent for de høye fjellene? Hvilke typer plater møtes på hvert sted?',
        answer: 'Ved Andes synker en havbunnsplate under et kontinent. Vann frigjøres fra den synkende plata og gjør at deler av mantelen over kan smelte. Magma stiger og kan danne vulkaner. I Himalaya møtes to kontinenter. Jordskorpa presses sammen, blir tykkere og løftes. Denne kollisjonen gir ingen tilsvarende rekke aktive vulkaner langs fjellkjeden.',
      },
      {
        label: 'Hva driver platene?',
        prompt: 'Hva er konveksjonsstrømmer i mantelen? Ved en plategrense synker gammel havbunn ned i mantelen. Hvordan kan den synkende delen bidra til at hele plata beveger seg?',
        answer: 'Varmt mantelmateriale kan stige fordi det har lavere tetthet enn omgivelsene. Kaldere, tettere materiale kan synke. Denne langsomme bevegelsen transporterer varme og kalles konveksjon. Bergartene i mantelen er stort sett faste, men kan endre form over millioner av år. Når en kald og tung del av en havbunnsplate synker, trekker tyngdekraften den ned, og den kan dra med seg resten av plata.',
      },
    ],
  },
  {
    id: 'spor-etter-vulkanutbrudd',
    title: 'Hva kommer ut av en vulkan?',
    figure: {
      src: 'https://assets.science.nasa.gov/content/dam/science/esd/eo/images/imagerecords/148000/148880/lapalma432_oli_2021269_lrg.jpg',
      fallbackSrc: 'https://upload.wikimedia.org/wikipedia/commons/d/d5/La_Palma_Landsat8_2021-26-09.jpg',
      pointer: { x: 39.6, y: 55.7, label: 'Utbruddssted' },
      alt: 'Satellittbilde av La Palma. Pilen peker på utbruddsstedet på vestsida av øya. Herfra går et mørkt belte vestover ned skråningen, mens en lys sky strekker seg mot nordøst.',
      credit: {
        label: 'Landsat 8, 26. september 2021 · Lauren Dauphin, NASA Earth Observatory / USGS',
        href: 'https://science.nasa.gov/earth/earth-observatory/lava-burns-a-path-through-la-palma-148880/',
      },
    },
    parts: [
      {
        label: 'Fra magma til lava',
        prompt: 'Pilen viser utbruddsstedet på La Palma. Følg det mørke beltet nedover skråningen. Hva heter den smeltede steinen før og etter at den kommer ut? Hvorfor kan strømmen være mørk på et satellittbilde selv mens lavaen beveger seg?',
        answer: 'Under bakken heter det magma. Når smeltet stein kommer ut på overflata, kaller vi den lava. Overflata av lavastrømmen avkjøles og størkner til en mørk skorpe, mens varm lava fortsatt kan strømme under. Lavastrømmen kan begrave hus, veier og dyrket mark.',
      },
      {
        label: 'Hva bestemmer retningen?',
        prompt: 'Se på skyen fra vulkanen og på lavastrømmen. Hvorfor går de i ulike retninger? Under utbruddet på Saint Vincent i 2021 falt det aske også på naboøya Barbados. Hvordan kunne det skje?',
        answer: 'Lava følger terrenget nedover, mens gass og aske kan stige og føres med vinden. Finkornet aske kan holde seg i lufta lenge. Vinden kunne dermed frakte aske fra Saint Vincent over havet før den falt ned på Barbados.',
      },
      {
        label: 'To farer i en dal',
        prompt: 'Ved Fuego i Guatemala i 2018 raste en glovarm sky ned i daler. Ved Nevado del Ruiz i Colombia i 1985 ble daler langt fra toppen rammet av gjørme. Hva er en pyroklastisk strøm, og hvordan kunne utbruddet i Colombia utløse en gjørmestrøm?',
        answer: 'En pyroklastisk strøm er en rask strøm av varm gass, aske og stein langs bakken. Ved Fuego rammet slike strømmer bebyggelse nedenfor vulkanen. På Nevado del Ruiz smeltet varmt vulkansk materiale snø og is. Smeltevannet blandet seg med aske, jord og stein. Blandingen dannet gjørmestrømmer som fulgte elvedalene langt ned fra vulkanen.',
      },
    ],
  },
  {
    id: 'to-skjelv-i-asia',
    title: 'To store jordskjelv i Asia',
    map: {
      path: '/geografi/tektonisk-kart.html?embed=exercise&case=nepal-myanmar',
      title: 'Plategrenser og episentrene for jordskjelvene i Nepal og Myanmar',
    },
    parts: [
      {
        label: 'Les plategrensa',
        prompt: 'A viser episenteret for jordskjelvet i Nepal i 2015. B viser episenteret i Myanmar i 2025. Finn den nærmeste plategrensa til hvert punkt. Bruk tegnforklaringen til å beskrive forskjellen på bevegelsene som utløste de to skjelvene.',
        answer: 'Ved A presses den indiske plata inn under den eurasiske ved Himalaya. Under jordskjelvet ble berg på den ene siden av en skrå bruddflate skjøvet opp over berg på den andre. Ved B gikk bruddet langs Sagaing-forkastningen. Her gled de to sidene hovedsakelig sidelengs forbi hverandre. Spenning som hadde bygd seg opp over tid, ble utløst begge steder.',
      },
      {
        label: 'Et samfunn blir rammet',
        prompt: 'Skjelvet i Nepal hadde magnitude 7,8, og skjelvet i Myanmar hadde magnitude 7,7. I Nepal stengte skred veier til fjellbygder. Hva forteller magnituden om et skjelv? Forklar hvorfor en stengt vei kan gjøre følgene større, og foreslå ett tiltak som kunne hjulpet bygdene.',
        answer: 'Magnituden forteller hvor stort selve skjelvet var. Den sier ikke alene hvor store skadene blir. Når en vei stenges, kan det ta lengre tid å få fram medisiner og redningsmannskap eller å frakte skadde til sykehus. En annen adkomstvei eller lokale beredskapslagre kan redusere denne sårbarheten. Byggekvalitet og plassering av hus har også betydning for skadene.',
      },
    ],
  },
];
