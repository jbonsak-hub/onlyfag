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
        label: 'En sprekk i marmoren',
        prompt: 'Se på sprekken i berget. Om høsten siver vann ned i små åpninger, og temperaturen veksler mellom pluss- og minusgrader. Hvordan kan en liten åpning etter hvert bli til en tydelig sprekk? Hva kalles prosessen?',
        answer: 'Vann trenger inn i en liten sprekk. Når vannet fryser til is, tar det større plass, og isen kan presse mot sprekkveggene. Når isen smelter, kan nytt vann trenge inn. Etter mange runder kan sprekken utvides og stein løsne. Dette kalles frostforvitring eller frostsprengning.',
      },
      {
        label: 'Regn på marmor',
        prompt: 'Marmoren her inneholder kalkspat, det samme mineralet som mye kalkstein består av. Tenk på hvordan grotter i kalkstein kan bli til. Hvordan kan regnvann utvide en sprekk i marmoren også når det er plussgrader? Hva slags forvitring er dette?',
        answer: 'Regnvann tar opp karbondioksid fra lufta og jorda og blir svakt surt. Vannet kan da løse opp noe av kalkspaten og føre stoffene med seg. Over tid kan mer av marmoren langs sprekken løses opp. Dette er kjemisk forvitring.',
      },
    ],
  },
  {
    id: 'molen-raet',
    title: 'Mølen: Isen og bølgene',
    parts: [
      {
        label: 'Raet på kartet',
        prompt: 'Hva er Raet, og når ble det dannet?',
        answer: 'Raet er et langt belte med morener og andre avsetninger som ble bygd opp langs kanten av innlandsisen. Det ble dannet mot slutten av siste istid, i kuldeperioden yngre dryas, for omtrent 12 000 år siden.',
        figure: {
          src: figureFolder + '/raet-utbredelse.svg',
          alt: 'Kart som viser hvor Raet går langs kysten og på begge sider av Oslofjorden.',
          credit: { label: 'Kartgrunnlag fra Natural Earth · Raets forløp etter Store norske leksikon', href: 'https://snl.no/Raet' },
        },
      },
      {
        label: 'Inne i morenen',
        prompt: 'Sammenlign størrelsen på steinene og materialet mellom dem. Er materialet sortert eller usortert? Hva forteller blandingen om hvordan breen fraktet og avsatte det?',
        answer: 'Materialet er usortert. Store steiner ligger blandet med grus, sand og enda finere korn. Isen kunne frakte materiale i alle disse størrelsene samtidig og legge det igjen sammen da den smeltet.',
        figure: {
          src: 'https://upload.wikimedia.org/wikipedia/commons/thumb/f/f8/Pleistocene_glacial_till_%28Straight_Lake_West_roadcut%2C_north_of_Temagami%2C_Ontario%2C_Canada%29_2_%2846899376365%29.jpg/500px-Pleistocene_glacial_till_%28Straight_Lake_West_roadcut%2C_north_of_Temagami%2C_Ontario%2C_Canada%29_2_%2846899376365%29.jpg',
          fallbackSrc: figureFolder + '/morenemateriale.svg',
          alt: 'Et snitt gjennom morenemateriale. En stor kantet blokk og mye mindre steiner ligger i en masse av finere korn.',
          credit: {
            label: 'Morene i Ontario, Canada · James St. John (CC BY 2.0)',
            href: 'https://commons.wikimedia.org/wiki/File:Pleistocene_glacial_till_(Straight_Lake_West_roadcut,_north_of_Temagami,_Ontario,_Canada)_2_(46899376365).jpg#Licensing',
          },
        },
      },
      {
        label: 'På stranda',
        prompt: 'Her er steinene rundere og mye likere i størrelse enn inne i morenen. Hva kaller vi en slik avsetning? Hvordan kan bølgene ha forandret materialet på stranda?',
        answer: 'Her ligger en sortert strandavsetning. Bølger har skylt vekk mange av de finere partiklene og etterlatt steiner med nokså lik størrelse. Når steiner ruller fram og tilbake og slår mot hverandre, kan kanter og hjørner slipes av.',
        figure: {
          src: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/1/11/Chesil_Beach_stones%2C_Dorset%2C_England.jpg/960px-Chesil_Beach_stones%2C_Dorset%2C_England.jpg',
          fallbackSrc: figureFolder + '/sortert-strandgrus.svg',
          alt: 'Nærbilde av et lag med avrundede strandsteiner. Steinene har omtrent samme størrelse.',
          credit: {
            label: 'Chesil Beach, England · Rosser1954 (CC BY-SA 4.0)',
            href: 'https://commons.wikimedia.org/wiki/File:Chesil_Beach_stones,_Dorset,_England.jpg#Licensing',
          },
        },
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
        label: 'Lite snø en vinter',
        prompt: 'Én vinter faller det mye mindre snø enn vanlig på bretunga. Sommeren blir like varm som året før. Hvorfor kan selve breisen da begynne å smelte tidligere på sommeren?',
        answer: 'Først smelter snøen som dekker bretunga. Når snølaget er tynnere, forsvinner det tidligere. Da ligger breisen bar en større del av sommeren og kan begynne å smelte tidligere.',
      },
      {
        label: 'Les landskapet etter isen',
        prompt: 'Mellom de to frontposisjonene finner du en blank flate i fast fjell og en rygg av løsmasser. Hva ville du sett etter på hvert sted for å undersøke om breen har formet dem? Forklar hvordan de to sporene kan ha blitt til.',
        answer: 'Parallelle skuringsstriper på fjellflata kan skyldes at stein og grus under den bevegelige isen slipte berget. Striper gir retningen til skuringen. En rygg med en blanding av fine og grove korn kan passe med en endemorene som ble bygd opp ved en brefront som lå omtrent stille en tid. Fjellflata viser da erosjon, mens ryggen viser avsetning.',
      },
    ],
  },
];
