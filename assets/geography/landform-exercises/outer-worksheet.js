const figureFolder = '/assets/geography/landform-exercises/practice-figures';

export const outerWorksheetCases = [
  {
    id: 'to-nedborfelt',
    title: 'Regn på hver sin side av en ås',
    figure: {
      src: figureFolder + '/to-nedborfelt.svg',
      alt: 'Kart med høydekurver og to fargelagte områder. Hvert område har bekker som samles i ei elv og renner ut i en innsjø ved A eller B. P og Q ligger på hver sin side av åsryggen mellom elvene.',
    },
    parts: [
      {
        label: 'Les kartet',
        prompt: 'Hvert av de to fargelagte områdene samler vann til ei elv. Hva kaller vi et slikt område? Hvilke landformer kan vokse fram der elvene renner ut i innsjøen ved A og B? Hva kaller vi grensa som følger åsryggene mellom områdene?',
        answer: 'De fargelagte områdene er nedbørsfelt. Hvert felt samler vann til ett utløp. Ved A og B kan det dannes deltaer når elvene avsetter sedimenter i innsjøen. Grensa langs åsryggene kalles et vannskille. Regn ved P renner mot A, mens regn ved Q renner mot B.',
      },
      {
        label: 'Flom uten regn ved utløpet',
        prompt: 'Det er oppholdsvær ved innsjøen, men et kraftig regnskyll treffer bare øvre del av feltet på P-siden. Ved hvilket utløp vil du vente at vannføringen øker etter en stund? Forklar hvorfor stedet der det regner, betyr mer enn avstanden fra regnbygen til et utløp.',
        answer: 'Ved A kan det etter en stund renne mer vann per sekund. Regn som renner av fra P-siden, samles i små bekker og føres videre i hovedelva. Selv om et sted i feltet ligger nær B i luftlinje, hindrer vannskillet overflatevannet i å renne dit.',
      },
    ],
  },
  {
    id: 'tre-dalprofiler',
    title: 'Tre daler sett fra enden',
    figure: {
      src: figureFolder + '/tre-dalprofiler.svg',
      alt: 'Tre tverrsnitt. A har skrå sider som møtes ved elva. B har nesten loddrette vegger tett inntil elva. C har bratte sider og bred, avrundet bunn.',
    },
    parts: [
      {
        label: 'Tre dalformer',
        prompt: 'Hva heter landformene i A, B og C, og hva har skapt hver av dem?',
        answer: 'A er en V-dal og B er en canyon, også kalt et elvegjel. Begge er formet av rennende vann. C er en U-dal, gravd ut av en isbre.',
      },
      {
        label: 'Hvorfor ble dalene ulike?',
        prompt: 'Elva har laget landformene i både A og B. Hvorfor har de blitt så ulike?',
        answer: 'I A graver elva i bunnen mens forvitring og ras løsner materiale i dalsidene. Elva fører materialet bort, og sidene blir skrå. I B har elva skåret seg raskere ned i fast berg enn dalsidene er blitt slitt tilbake. Da kan veggene bli stående bratte og tett inntil elva.',
      },
      {
        label: 'Fra dal til fjord',
        prompt: 'En bre har fylt dal C. Sammenlign bunnen i A og C. Hva gjorde breen med dalbunnen og dalsidene? Hva skal til for at en slik dal blir en fjord?',
        answer: 'I A er bunnen smal. I C er den bred og avrundet. En bre fyller en større del av dalen enn ei elv. Is med stein i bunnen kan slipe fjellet og plukke løs blokker både i bunnen og langs sidene. Over tid kan det gi en U-dal. Der dalbunnen er gravd ned under havnivå og har forbindelse med havet, kan sjøvann fylle dalen når breen forsvinner. Da får vi en fjord.',
      },
    ],
  },
  {
    id: 'elveslette-i-flom',
    title: 'Hva skjer med jordet i elvesvingen?',
    figure: {
      src: figureFolder + '/elvesving-og-jorde.svg',
      alt: 'Skisse sett ovenfra. Ei elv svinger rundt en grusbanke ved B. Ved A på motsatt bredd ligger et jorde. En stiplet linje viser hvor langt vannet nådde inn på jordet under flom.',
    },
    parts: [
      {
        label: 'To bredder',
        prompt: 'En bonde ved A ser at elva tar litt av jordet nesten hvert år. Samtidig vokser grusbanken ved B. Hvordan kan samme elv både fjerne og legge igjen løsmasser i den samme svingen?',
        answer: 'I yttersvingen ved A går hovedstrømmen tett inntil bredden. Der kan vannet grave i kanten og ta med seg jord og grus. I innersvingen ved B går vannet vanligvis langsommere. Noe av sanden og grusen elva frakter, blir da liggende igjen. Over tid kan hele svingen flytte på seg.',
      },
      {
        label: 'Et lag på jordet',
        prompt: 'Etter en flom ligger det et tynt lag med sand og finere materiale helt inne på jordet. Følg den stiplede linja i figuren. Hvordan kom materialet dit, og hvordan kan mange slike flommer bygge opp ei elveslette?',
        answer: 'Under flommen gikk elva over breddene og førte løsmasser inn over jordet. Da vannet spredte seg utover, sank farten. Sand og finere korn sank etter hvert til bunns og ble liggende da vannet trakk seg tilbake. Ved gjentatte flommer kan nye lag legge seg oppå de gamle over et stort, flatt område langs elva.',
      },
      {
        label: 'Hvordan kan bonden beskytte jordet?',
        prompt: 'Bonden vil bremse erosjonen ved A. Hva kan bonden la vokse langs elvekanten, og hvordan kan det gjøre at mindre av jordet forsvinner?',
        answer: 'Bonden kan plante eller bevare trær og busker i et belte langs elva. Røttene binder jorda og gjør bredden mer motstandsdyktig mot erosjon. Vegetasjonen kan også bremse vann nær bredden når elva går stor. En slik kantsone kan redusere erosjonen, selv om elva fortsatt vil endre seg.',
      },
    ],
  },
  {
    id: 'rundsva-og-striper',
    title: 'Hvilken vei gikk isen?',
    figure: {
      src: figureFolder + '/rundsva-med-retninger.svg',
      alt: 'En bergknaus sett fra siden og ovenfra. Den skrå, glatte siden ligger i vest, og den bratte siden med trinn i øst. Stripene i berget går omtrent vest–øst.',
    },
    parts: [
      {
        label: 'Les rundsvaet',
        prompt: 'På hvilken side kom isen inn over rundsvaet, og hvilken vei fortsatte den? Bruk både den glatte og den bratte siden i forklaringen. Hva gjorde isen med berget på hver side?',
        answer: 'Isen kom fra vest og beveget seg mot øst. På den slake siden presset isen sand og stein mot berget og slipte det glatt. På den andre siden kunne isen plukke løs blokker langs sprekker og ta dem med seg. Derfor er østsiden bratt og ujevn.',
      },
      {
        label: 'Hvis bare stripene var synlige',
        prompt: 'Tenk deg at du bare fant stripene som er vist nederst. Hvordan ble de til? Hvor presist kan du bestemme isens retning ved hjelp av stripene alene?',
        answer: 'Stein som satt fast under breen, laget riper da isen dro den over fast fjell. De parallelle skuringsstripene viser at isen gikk langs en vest–øst-linje. De enkle stripene i skissen forteller ikke hvilken ende isen kom fra. Formen på rundsvaet gir den ekstra opplysningen.',
      },
    ],
  },
  {
    id: 'alpine-former-besseggen',
    title: 'Besseggen i Jotunheimen',
    figure: {
      src: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d3/Besseggen_Bessvatnet_Gjende.jpg/960px-Besseggen_Bessvatnet_Gjende.jpg',
      fallbackSrc: 'https://upload.wikimedia.org/wikipedia/commons/d/d3/Besseggen_Bessvatnet_Gjende.jpg',
      alt: 'Utsikt fra Besseggen. En smal rygg i forgrunnen skiller det grønne Gjende til venstre fra det høyere, mørkeblå Bessvatnet til høyre.',
      credit: {
        href: 'https://commons.wikimedia.org/wiki/File:Besseggen_Bessvatnet_Gjende.jpg#Licensing',
        label: 'Foto: Mickaël Delcey, CC BY-SA 4.0',
      },
    },
    parts: [
      {
        label: 'Ryggen',
        prompt: 'Bildet viser Besseggen mellom Gjende og Bessvatnet. Hva kaller vi en slik smal fjellrygg? Hvordan har denne landformen blitt dannet?',
        answer: 'En slik smal fjellrygg kalles en egg. Breer kan grave ut terrenget på hver sin side. Når fjell løsner langs sidene og breene frakter det bort, flyttes dalsidene inn mot hverandre. En stadig smalere rygg kan bli stående mellom dem.',
      },
      {
        label: 'En spiss fjelltopp',
        prompt: 'Tenk deg tre små breer rundt én fjelltopp. Hver bre ligger i en skålformet fordypning. Hva heter fordypningene? Hvordan kan breene forme en spiss fjelltopp mellom dem, og hva kaller vi en slik spiss?',
        answer: 'Fordypningen kalles en botn. En botnbre sliper og plukker løs fjell og frakter materiale ut av botnen. Også frost kan løsne stein i fjellveggen. Når flere botner utvides inn mot samme fjellparti fra ulike sider, kan det til slutt stå igjen en spiss topp, en tind.',
      },
    ],
  },
  {
    id: 'etter-innlandsisen',
    title: 'Da innlandsisen forsvant',
    parts: [
      {
        label: 'Når var siste istid over?',
        prompt: 'Omtrent når sluttet siste istid? Ved Trofors i Nordland ble landskapet isfritt først for rundt 10 500 år siden. Hvordan kan begge opplysningene stemme?',
        answer: 'Slutten på siste istid settes til omtrent 11 700 år siden, da klimaet ble varmere og vi gikk inn i dagens mellomistid. Det tok tid å smelte den store innlandsisen. Noen områder var isfrie lenge før overgangen, andre lå fortsatt under is etterpå. Alderen ved Trofors forteller når akkurat dét området ble isfritt.',
      },
      {
        label: 'En stein på feil fjell',
        prompt: 'På en høyde ligger det en stor granittblokk. Fast fjell rundt den er skifer, og nærmeste kjente område med granitt ligger flere kilometer unna. Hva kaller vi en slik blokk dersom isen har fraktet den? Forklar hvordan den kunne bli liggende på en høyde.',
        answer: 'Det er en flyttblokk. Isen kan ha plukket løs blokka et annet sted, eller et ras kan ha levert den til breen. Blokka ble fraktet i, på eller under isen. En tykk innlandsis kunne dekke høyden. Da isen smeltet der, ble blokka liggende igjen oppå skiferen.',
      },
    ],
  },
];
