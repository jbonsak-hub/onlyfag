const figures = '/assets/geography/landform-exercises/practice-figures/';

export const earthProcessCases = [
  {
    id: 'vulkansk-aske-jordbruk',
    title: 'Fra vulkansk aske til dyrkbar jord',
    prompt: 'Et vulkanutbrudd kan dekke åkrene med aske og ødelegge avlinger. Hvorfor kan aska likevel bidra til fruktbar jord på lengre sikt?',
    choices: [
      'Aska blir til humus fordi den består av forkullede planter.',
      'Når askepartiklene forvitrer, frigjøres mineralnæring som planter kan ta opp.',
      'Varme fra askelaget gjør at jorda kan brukes til dyrking hele året.',
      'Aska danner et tett lag som holder luft og vann borte fra røttene.',
    ],
    correct: 1,
    answer: 'Vulkansk aske består av små biter av berg, mineraler og vulkansk glass. Når aska forvitrer, kan den frigjøre plantenæring som kalium, kalsium og magnesium. Over tid kan den bidra til å bygge opp fruktbar jord. Fersk aske kan samtidig skade avlingene den faller på.',
  },
  {
    id: 'jordas-lagdeling',
    title: 'Hvorfor ble jorda lagdelt?',
    prompt: 'Tidlig i jordas historie var det så varmt at mye av materialet kunne smelte og bevege seg. Hva forklarer at vi i dag har en metallrik kjerne omgitt av lettere bergmateriale?',
    choices: [
      'Materialer med lav tetthet sank først fordi de smeltet lettere enn jernet.',
      'Jordas rotasjon samlet de tetteste materialene ved overflaten.',
      'Tyngdekraften fikk jernrikt materiale med høy tetthet til å synke innover, mens lettere materiale ble liggende utenfor.',
      'Vulkanutbrudd flyttet metall fra overflaten og ned til sentrum av jorda.',
    ],
    correct: 2,
    answer: 'Da den unge jorda var varm nok til at materialene kunne flytte på seg, sank jernrikt metall mot sentrum fordi det var tettere enn materialet rundt. Lettere silikater ble liggende lenger ut og dannet mantelen og etter hvert jordskorpa. Slik ble jorda sortert etter tetthet.',
  },
  {
    id: 'plategrenser-vulkaner-skjelv',
    title: 'Vulkaner og jordskjelv ved plategrenser',
    prompt: 'Fyll inn tabellen. For hver plategrense velger du kombinasjonen av vulkaner og jordskjelv som er typisk der.',
    matching: {
      headers: ['Plategrense', 'Typiske vulkaner og jordskjelv'],
      placeholder: 'Velg kombinasjon',
      items: ['Spredningsgrense', 'Subduksjonssone', 'Sideveis plategrense'],
      options: [
        'Vulkaner · grunne og dype skjelv',
        'Få eller ingen vulkaner · grunne skjelv',
        'Vulkaner · grunne skjelv',
      ],
      correct: [2, 0, 1],
    },
    answer: 'Ved en spredningsgrense kan magma stige opp mellom platene, og jordskjelvene skjer grunt. I en subduksjonssone kan jordskjelv oppstå både nær overflaten og dypt i platen som synker. Vulkanene ligger ofte i en rekke på platen over. Ved en sideveis plategrense glir platene forbi hverandre, slik som langs San Andreas-forkastningen. Det gir grunne jordskjelv, vanligvis uten vulkaner.',
  },
  {
    id: 'verdens-dypeste-hav',
    title: 'Hvor er havet dypest?',
    parts: [
      {
        label: 'Finn de største havdypene',
        prompt: 'Hvor finner vi de dypeste områdene på havbunnen?',
        choices: [
          'I midten av havene',
          'Ved utløpet av store elver',
          'Langs subduksjonssoner',
          'Rundt varmepunkter (hotspots)',
        ],
        correct: 2,
        answer: 'De største havdypene ligger i dyphavsgroper langs subduksjonssoner. Der bøyes en havbunnsplate ned når den synker under en annen plate.',
      },
      {
        label: 'Verdens dypeste punkt',
        prompt: 'Bruk kartet ved Guam i det vestlige Stillehavet. Hva heter verdens dypeste punkt i havet, hvor dypt er det omtrent, og hvordan har gropa der blitt dannet?',
        figure: {
          src: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/5/58/Bathymetric_map_of_Guam.jpg/960px-Bathymetric_map_of_Guam.jpg',
          fallbackSrc: figures + 'marianegropa-oversikt.svg',
          alt: 'Kart ved Guam. En smal dyphavsgrop buer langs østsiden av øyene og fortsetter sørvestover forbi Guam.',
          credit: {
            href: 'https://commons.wikimedia.org/wiki/File:Bathymetric_map_of_Guam.jpg',
            label: 'Dybdekart: NOAA/NCEI',
          },
        },
        answer: 'Challengerdypet ligger i den sørlige delen av Marianegropa, sørvest for Guam. Det er omtrent 10 935 meter dypt, altså nær 11 kilometer. Stillehavsplaten bøyes og synker under Marianaplaten, som ligger på kanten av den filippinske havplaten. Den smale gropa dannes der havbunnen bøyer seg ned ved plategrensen.',
      },
    ],
  },
];

export const iceExtentCase = {
  id: 'innlandsisens-utbredelse',
  title: 'Hvor langt sør nådde innlandsisen?',
  prompt: 'Kartet viser dagens kystlinjer. Hvilken av linjene A, B og C viser omtrent hvor langt sør den skandinaviske innlandsisen nådde under siste istid?',
  choices: ['Linje A', 'Linje B', 'Linje C'],
  correct: 0,
  figure: {
    src: figures + 'innlandsisen-tre-grenser.svg',
    alt: 'Europakart med tre linjer. Linje A går gjennom Nord-Tyskland og Polen, linje B gjennom Sentral-Europa, og linje C gjennom Sør-Italia.',
    credit: {
      href: 'https://doi.org/10.1111/bor.12142',
      label: 'Kartgrunnlag: Natural Earth · Isgrense: Hughes mfl. (DATED-1)',
    },
  },
  answer: 'Linje A. Den skandinaviske innlandsisen nådde ned til Nord-Tyskland og inn i Polen. Det fantes egne breer i Alpene og andre fjellområder lenger sør. De var adskilt fra den skandinaviske innlandsisen.',
};

export const marineFarmingCase = {
  id: 'jordbruk-gammel-havbunn',
  title: 'Hvorfor dyrker vi på gammel havbunn?',
  figure: {
    src: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/3/30/Nannestad_south_Leira_River_IMG_2794_Nordre_Holter_from_east.JPG/960px-Nannestad_south_Leira_River_IMG_2794_Nordre_Holter_from_east.JPG',
    fallbackSrc: 'https://upload.wikimedia.org/wikipedia/commons/3/30/Nannestad_south_Leira_River_IMG_2794_Nordre_Holter_from_east.JPG',
    alt: 'Flyfoto av grønne og brune jorder ved den svingete elva Leira på Romerike.',
    credit: {
      href: 'https://commons.wikimedia.org/wiki/File:Nannestad_south_Leira_River_IMG_2794_Nordre_Holter_from_east.JPG',
      label: 'Foto: Bjoertvedt · CC BY-SA 3.0',
    },
  },
  parts: [
    {
      label: 'Fra havbunn til åker',
      prompt: 'På Romerike ligger mange åkrer i områder som var havbunn etter istiden. Hvordan kunne den gamle havbunnen bli tørt land?',
      choices: [
        'Bølgene vasket bort leira, og sanden som lå igjen løftet hele området.',
        'Smeltevannet tok med seg all leira ut av området, slik at berggrunnen ble tørr.',
        'Da innlandsisen smeltet, ble trykket på jordskorpa mindre. Landet hevet seg, og havbunnen kom etter hvert over havnivå.',
        'Isen presset landet opp mens den vokste, slik at havet forsvant under istiden.',
      ],
      correct: 2,
      answer: 'Da isen smeltet, lettet vekten på jordskorpa. Landet hevet seg i forhold til havet, og områder der leire og silt var avsatt under vann, ble liggende på tørt land.',
    },
    {
      label: 'Jord som holder på vann',
      prompt: 'Hvorfor kan de marine avsetningene på Romerike gi god dyrkingsjord?',
      choices: [
        'Leir- og siltrik jord kan holde på vann og næringsstoffer som plantene trenger.',
        'Salt fra havet blir liggende i jorda og er plantenes viktigste næringsstoff.',
        'Gammel havbunn består mest av grov grus som holder godt på vann.',
        'Leirpartiklene gjør at regnvann renner like raskt gjennom jorda som i grov sand.',
      ],
      correct: 0,
      answer: 'Finpartiklene i leire og silt kan holde på vann. Leire kan også binde næringsstoffer som plantene kan ta opp. Dette kan gi god dyrkingsjord når jorda har god struktur og tilstrekkelig drenering.',
    },
  ],
};
