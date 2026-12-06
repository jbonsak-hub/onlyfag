const figures = '/assets/geography/landform-exercises/practice-figures/';

export const innerWorksheetCases = [
  {
    id: 'fossiler-og-pangea',
    title: 'Fossiler på hver side av havet',
    figure: {
      src: 'https://upload.wikimedia.org/wikipedia/commons/f/f0/Snider-Pellegrini_Wegener_fossil_map-i18n.png',
      fallbackSrc: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/f/f0/Snider-Pellegrini_Wegener_fossil_map-i18n.png/330px-Snider-Pellegrini_Wegener_fossil_map-i18n.png',
      alt: 'Sør-Amerika (1), Afrika (2), India (3), Australia (4) og Antarktis (5) satt sammen. Hvert fargefelt viser funn av samme art. Det blå feltet går over fra Sør-Amerika til Afrika.',
      credit: {
        label: 'Figur fra USGS, bearbeidet av Eurico Zimbres · Wikimedia Commons',
        href: 'https://commons.wikimedia.org/wiki/File:Snider-Pellegrini_Wegener_fossil_map-i18n.png',
      },
    },
    parts: [
      {
        label: 'Følg det blå feltet',
        prompt: 'Det blå feltet viser funn av et utdødd krypdyr som levde i grunt vann. Land 1 er Sør-Amerika, og land 2 er Afrika. Hva skjer med feltet når kontinentene settes sammen som på figuren? Hvordan støtter dette tanken om Pangea?',
        answer: 'Funnene på de to kontinentene danner et sammenhengende belte. Da kan samme art ha levd i ett område før Sør-Amerika og Afrika ble skilt av Atlanterhavet. Pangea var et superkontinent der de fleste av dagens kontinenter hang sammen. Figuren viser den sørlige delen av Pangea.',
      },
      {
        label: 'Oslo i et varmt hav',
        prompt: 'I Oslo-området finner vi fossiler av dyr som levde i et varmt, grunt hav. Hvordan kan et sted som ligger på land omtrent 60 grader nord i dag, ha slike fossiler i berggrunnen?',
        answer: 'Området som i dag er Oslo, lå en gang under havet, på lavere breddegrader. Rester av dyr ble begravd i havbunnen, og noen ble bevart som fossiler da sedimentene ble til bergarter. Plata har siden flyttet området nordover. Landheving og endringer i havnivå har gjort at den gamle havbunnen nå er på land.',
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
    id: 'regn-ut-havbunnsspredning',
    title: 'Hvor raskt åpner havet seg?',
    figure: {
      src: figures + 'havbunnsspredning-fart.svg',
      alt: 'To forenklede målinger på samme skala. Mellom to steder der havbunnen er ti millioner år gammel, er det 200 km ved rygg A i Atlanterhavet og 1 000 km ved rygg B i Stillehavet. Ryggene ligger midt mellom målepunktene.',
    },
    parts: [
      {
        label: 'Regn ut farten',
        prompt: 'Ved rygg A ble de to markerte bitene av havbunnen dannet ved siden av hverandre for ti millioner år siden. Finn avstanden mellom dem i figuren. Hvor mange centimeter lenger fra hverandre har de kommet per år i gjennomsnitt?',
        answer: 'De har kommet 200 km fra hverandre på ti millioner år. 200 km er 20 millioner cm. Når vi deler 20 millioner cm på ti millioner år, får vi 2 cm per år. Det er farten platene har beveget seg fra hverandre med.',
      },
      {
        label: 'Sammenlign havryggene',
        prompt: 'Bruk de samme ti millioner årene ved rygg B. Hvor mange ganger raskere har havbunnen spredd seg her enn ved A? Hvor raskt har ett av punktene ved B flyttet seg bort fra selve ryggen hvis spredningen har vært lik på de to sidene?',
        answer: 'Avstanden mellom punktene ved B er 1 000 km, fem ganger så stor som ved A. Platene har altså skilt lag med 10 cm per år. Ved lik spredning på begge sider har hvert punkt beveget seg 500 km bort fra ryggen på ti millioner år, eller 5 cm per år.',
      },
      {
        label: 'Hvor blir gammel havbunn av?',
        prompt: 'På kontinentene finnes det bergarter som er flere milliarder år gamle. Hvorfor er det så vanskelig å finne like gammel havbunn i verdenshavene når jorda har hatt hav i så lang tid?',
        answer: 'Ny havbunn dannes ved spredningsryggene. Samtidig synker gammel havbunn ned i mantelen ved mange kollisjonsgrenser. Slik fornyes havbunnen over tid. Kontinentalskorpa har lavere tetthet og kan bli værende ved overflata mye lenger. Derfor kan svært gamle bergarter være bevart på kontinentene.',
      },
    ],
  },
  {
    id: 'spor-etter-vulkanutbrudd',
    title: 'Hva kommer ut av en vulkan?',
    figure: {
      src: 'https://assets.science.nasa.gov/content/dam/science/esd/eo/images/imagerecords/148000/148880/lapalma432_oli_2021269_lrg.jpg',
      fallbackSrc: 'https://eoimages.gsfc.nasa.gov/images/imagerecords/148000/148880/lapalma432_oli_2021269.jpg',
      alt: 'Satellittbilde av utbruddet på La Palma. Et mørkt belte går vestover nedover den bebygde skråningen. En lys sky strekker seg fra åpningen i en annen retning.',
      credit: {
        label: 'Landsat 8, 26. september 2021 · Lauren Dauphin, NASA Earth Observatory / USGS',
        href: 'https://science.nasa.gov/earth/earth-observatory/lava-burns-a-path-through-la-palma-148880/',
      },
    },
    parts: [
      {
        label: 'Fra magma til lava',
        prompt: 'Finn det mørke beltet som går nedover skråningen fra utbruddet på La Palma. Hva heter den smeltede steinen før og etter at den kommer ut? Hvorfor kan strømmen være mørk på et satellittbilde selv mens lavaen beveger seg?',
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
