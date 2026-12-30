import { innerCases } from './inner-cases.js?v=20261206-1';
import { outerCases } from './outer-cases.js?v=20261206-2';
import { innerWorksheetCases, spreadingSpeedCase } from './inner-worksheet.js?v=20261208-3';
import { outerWorksheetCases } from './outer-worksheet.js?v=20261208-2';
import { glacierAnatomyCase, glacierTypesCase } from './glacier-cases.js';
import { sedimentCase } from './sediment-case.js';
import { earthProcessCases, iceExtentCase, marineFarmingCase } from './earth-process-cases.js';
import { innerPracticeMedia } from './inner-practice-media.js?v=20261208-1';
import { outerPracticeMedia } from './outer-practice-media.js';
import { bedrockCase } from './bedrock-case.js?v=20261208-2';
import { eidfjordCase } from './eidfjord-case.js?v=20261208-2';
import * as indreKart from '../kartoppgaver/indre.js?v=k6';
import * as ytreKart from '../kartoppgaver/ytre.js?v=k6';

const figureFolder = '/assets/geography/landform-exercises/practice-figures';
const tectonicMap = '/geografi/tektonisk-kart.html?embed=exercise&case=';

const questions = {
  indre: [
    {
      id: 'south-atlantic',
      title: 'Spor etter havbunnsspredning',
      parts: [
        {
          label: 'Fargene på havbunnen',
          prompt: 'Forklar fargene i kartet. Hvilken type plategrense finner du i de mørkerøde båndene midt i havene, ved 0 millioner år på fargeskalaen?',
          answer: 'Fargene viser havbunnens alder i millioner år. Den mørkerøde stripa langs midten av en midthavsrygg viser den yngste havbunnen. Her beveger to plater seg fra hverandre ved en spredningsgrense, og magma størkner til ny havbunnsskorpe. Havbunnen blir eldre utover på begge sider.',
        },
        {
          label: 'Sammenlign to hav',
          prompt: 'Hvor foregår havbunnsspredningen raskest – i Stillehavet eller i Atlanterhavet? Sammenlign bredden på de samme fargebeltene ved spredningsryggen vest for Sør-Amerika og ved ryggen mellom Sør-Amerika og Afrika.',
          answer: 'Den går raskest langs ryggen i det østlige Stillehavet. De samme fargebeltene er bredere der enn ved ryggen i Atlanterhavet. Det betyr at havbunnen har beveget seg lenger bort fra ryggen på like lang tid.',
        },
        {
          label: 'Da Sør-Atlanteren åpnet seg',
          prompt: 'Zoom inn mellom Sør-Amerika og Afrika. Bruk fargeskalaen og den eldste havbunnen utenfor de sørlige delene av kontinentene. Omtrent hvor lenge er det siden Sør-Amerika og Afrika hang sammen her?',
          answer: 'Et rimelig anslag er omtrent 130 millioner år. Den eldste havbunnen i den sørlige delen av Sør-Atlanteren ligger nær kontinentene og er om lag 120–140 millioner år gammel. Det var da havbunnen her begynte å dannes. Åpningen fortsatte nordover, så andre deler av kysten gir yngre aldre.',
        },
      ],
      map: {
        path: tectonicMap + 'south-atlantic',
        title: 'Havbunnens alder i Stillehavet og Atlanterhavet',
      },
    },
    spreadingSpeedCase,
    {
      id: 'central-america',
      title: 'Jordskjelv og vulkaner i Mellom-Amerika',
      parts: [
        {
          label: 'Jordskjelv i dybden',
          prompt: 'Hver prikk viser et jordskjelv. Fargen viser hvor dypt under overflaten skjelvet startet. Følg en linje fra Stillehavet inn over Guatemala. Bruk tegnforklaringen, eller trykk på prikkene for å se dybden. Hvor finner du grunne skjelv, og hvor finner du dypere skjelv? Hvordan kan vi bruke dette mønsteret i jordskjelvenes dybde til å argumentere for at dette er en subduksjonssone?',
          answer: 'Nær plategrensa utenfor kysten er mange skjelv grunnere enn 70 km. Lenger inn over Guatemala finner vi også skjelv på 70–299 km dyp. Det passer med at havbunnsplata heller fra Stillehavet og ned under landet. Skjelvene viser hvor det har vært brudd langs eller inne i den synkende plata.',
        },
        {
          label: 'Fra synkende plate til vulkanrekke',
          prompt: 'Slå på kartlaget Vulkaner. Følg vulkanrekka fra Guatemala mot Costa Rica. Hvor ligger vulkanene i forhold til de grunne jordskjelvene ved plategrensa? Bruk det du fant i a til å forklare hvorfor vulkanrekka ligger et stykke inn på land.',
          answer: 'Vulkanene danner et belte et stykke innenfor plategrensa og stort sett parallelt med den. Når Cocosplata synker dypt nok, frigjøres vann fra mineraler i plata. Vannet gjør at deler av mantelen over plata kan smelte. Magma stiger og kan danne vulkaner på land, over området der plata har kommet ned til denne dybden.',
        },
        {
          label: 'Sammenlign med en glidegrense',
          prompt: 'Følg den lilla glidegrensa sør for Cuba, mot Jamaica. Sammenlign skjelvdybden og vulkanmønsteret med stillehavskysten. Forklar hvorfor begge grensene kan ha skjelv, mens bare den ene har dype skjelv og en tydelig vulkanrekke langs denne strekningen.',
          answer: 'Ved begge grensene kan deler av platene låse seg. Når spenningen blir stor nok, kan bevegelsen plutselig rykke til og utløse et jordskjelv. Ved glidegrensa sør for Cuba beveger platene seg sidelengs, og skjelvene er stort sett grunne. Ved stillehavskysten kan det også oppstå skjelv dypt i den synkende Cocosplata. Vann frigjøres fra plata og gjør at deler av mantelen over kan smelte. Magmaen som stiger opp, kan danne en vulkanrekke på land.',
        },
      ],
      map: {
        path: tectonicMap + 'central-america',
        title: 'Mellom-Amerika · plategrenser, skjelv og vulkaner',
      },
    },
    ...innerCases,
    {
      id: 'andes-relief',
      title: 'Spor i terrenget ved Andes',
      prompt: 'Sammenlign havbunnen ved punkt 1 med terrenget på land ved punkt 2. Hva slags plategrense passer best med kombinasjonen av de to landformene? Forklar hvordan platebevegelsen kan danne begge.',
      answer: 'Punkt 1 ligger i ei lang, smal dyphavsgrop, og punkt 2 ligger i den høye Andesfjellkjeden. Nazcaplata bøyer seg ned og synker under den søramerikanske plata. Bøyingen danner gropa. Sammenpressing og heving av jordskorpa, sammen med vulkanisme, har bygd opp Andes. Gropa og fjellbeltet parallelt med kysten passer med kollisjon mellom ei havbunnsplate og et kontinent.',
      map: {
        path: tectonicMap + 'andes-relief',
        title: 'Fysisk kart over vestkysten av Sør-Amerika med to markerte punkter',
      },
    },
    {
      id: 'japan-relief',
      title: 'Fra dypt hav til fjell i Japan',
      prompt: 'Se på terrenget fra punkt 1 utenfor Japan til punkt 2 på land. Hvilken type plategrense passer med terrenget? Hvis ei plate synker ned her, hvilken vei heller den? Hvordan kunne jordskjelvdata sjekke hypotesen?',
      answer: 'Den lange, dype gropa øst for Japan og fjellene lenger vest passer med en kollisjonsgrense. Stillehavsplata synker ned mot vest under plata Japan ligger på. Jordskjelvene langs den synkende plata bør derfor generelt ligge dypere når vi går fra gropa og inn mot Japan. Det er et mønster man kan lete etter i et snitt av jordskjelvdybdene.',
      map: {
        path: tectonicMap + 'japan-relief',
        title: 'Fysisk kart over Japan og Stillehavet med to markerte punkter',
      },
    },
    {
      id: 'iceland-relief',
      title: 'En rygg gjennom Island',
      prompt: 'Start ved punkt 1 og se etter et mønster i havbunnen videre mot punkt 2 og 3. Er det du følger høyere eller dypere enn havbunnen rundt? Hvilken platebevegelse kan forklare denne formen?',
      answer: 'Punktene følger en midthavsrygg fra sørvest mot nordøst, via Island. Ryggen ligger grunnere enn den omkringliggende dyphavsbunnen. Her går den nordamerikanske og den eurasiske plata fra hverandre. Oppstigende mantel kan delvis smelte når trykket synker. Magmaen danner ny havbunnsskorpe. Ved Island bidrar ekstra magmatilførsel fra et varmepunkt (hotspot) til at terrenget også når over havflata.',
      map: {
        path: tectonicMap + 'iceland-relief',
        title: 'Fysisk kart over Nord-Atlanteren med tre markerte punkter',
      },
    },
    {
      id: 'east-africa',
      title: 'En plategrense på land',
      prompt: 'Følg plategrensene på land øst i Afrika. Bruk tegnforklaringen og plasseringen til vulkanene. Hvilken forklaring passer best med mønsteret i kartet?',
      choices: [
        'En havbunnsplate fra Det indiske hav synker inn under Øst-Afrika og danner en vulkanbue.',
        'Kontinentet strekkes. Der mantelen stiger og trykket synker, kan det dannes magma.',
        'Platene glir sidelengs. Friksjon på grensa smelter bergartene og gir vulkaner.',
      ],
      correct: 1,
      answer: 'Øst i Afrika trekkes deler av kontinentet fra hverandre. Jordskorpa strekkes og sprekker opp. Noen steder synker bakken mellom sprekkene og danner en lang dal, en riftdal. Når varm stein i mantelen stiger, synker trykket. Da kan noe av steinen smelte. Magma som når overflaten, kan bygge opp vulkaner.',
      map: {
        path: tectonicMap + 'east-africa',
        title: 'Øst-Afrika · plategrenser og vulkaner',
      },
    },
    {
      id: 'volcano-profiles',
      title: 'To vulkanprofiler',
      prompt: 'Den ene profilen ligner en skjoldvulkan på Hawaii, den andre ligner Fuji i Japan. Hvilken er hvilken? Hva forteller formen om hvor flytende lavaen var? Forklar hvilken vulkantype som oftest har eksplosive utbrudd.',
      answer: 'A er en skjoldvulkan. Tyntflytende lava kan renne langt og bygge en bred vulkan med slake sider. B er en stratovulkan. Seigere lava renner kortere, og gjentatte utbrudd bygger vekslende lag av lava og løst vulkansk materiale. Gass slipper vanskeligere ut av seig magma. Hvis trykket bygger seg opp, kan vulkan B få eksplosive utbrudd.',
      figure: {
        src: figureFolder + '/vulkanprofiler.svg',
        alt: 'To skjematiske vulkanprofiler. A er bred og slak. B er brattere og har vekslende lag.',
      },
    },
    {
      id: 'ocean-quakes',
      title: 'Tsunamien i Indiahavet i 2004',
      parts: [
        {
          label: 'Fra havbunnen til kysten',
          prompt: 'Finn kollisjonsgrensa i havet like vest for Sumatra. Her presses ei havbunnsplate ned under ei annen plate. Det var et jordskjelv langs denne grensa som utløste tsunamien i 2004. Hvordan kan et jordskjelv på havbunnen lage en tsunami, og hvorfor kan bølgene bli høyere inn mot kysten?',
          answer: 'Under skjelvet ble et stort område av havbunnen brått hevet eller senket. Vannet over flyttet seg, og lange bølger spredte seg over Indiahavet. Når bølgene kommer inn på grunnere vann, går de saktere og bølgelengden blir kortere. Da kan bølgehøyden øke. Formen på kysten og havbunnen påvirker hvor høyt vannet når.',
        },
        {
          label: 'Hvilken del av bølgen kom først?',
          figure: {
            src: figureFolder + '/tsunami-indiahavet.svg',
            alt: 'Forenklet snitt av havoverflaten da jordskjelvet var over. Overflaten er hevet i vest, mot Sri Lanka, og senket i øst, mot Phuket. Pilene viser hvilken vei bølgene går.',
          },
          prompt: 'Figuren viser havoverflaten like etter jordskjelvet. Ved Phuket trakk havet seg tilbake før vannet strømmet inn. Flere steder på østkysten av Sri Lanka steg vannet da tsunamien kom. Hvordan kan det samme jordskjelvet forklare begge observasjonene? Bruk ordene bølgedal og bølgetopp.',
          answer: 'Vest i området der skjelvet skjedde, ble havbunnen løftet. Lenger øst ble den senket. Havoverflaten fulgte bevegelsen. Mot Phuket i øst gikk bølgedalen først. Derfor sank vannstanden, og sjøen trakk seg tilbake før bølgetoppen kom. Mot Sri Lanka i vest gikk bølgetoppen først, så vannet steg uten at havet først trakk seg tilbake.',
        },
      ],
      map: {
        path: tectonicMap + 'sumatra',
        title: 'Sumatra · plategrenser og kystene rundt Indiahavet',
      },
    },
    {
      id: 'hawaii-relief',
      title: 'Vulkanøyene på Hawaii',
      parts: [
        {
          label: 'Fra vulkanøy til fjell under vann',
          prompt: 'Ved punkt 1 ligger det aktive vulkaner. Ved punkt 2 ligger ei eldre vulkanøy, og ved punkt 3 fortsetter rekka under vann. Hvordan kan ett varmepunkt (hotspot) ha dannet hele rekka? Hvorfor stikker noen av de gamle vulkanene ikke lenger opp av havet?',
          answer: 'Magma fra varmepunktet (hotspot) bygger opp en vulkan. Når plata fører vulkanen vekk, avtar tilførselen av magma. En ny vulkan kan da vokse opp over varmepunktet (hotspot). Hav og elver sliter ned de eldre øyene. Havbunnen kan også synke etter hvert som den avkjøles. Til slutt kan bare et undersjøisk fjell være igjen.',
        },
        {
          label: 'Hvilken vei har plata beveget seg?',
          prompt: 'Tenk deg at varmepunktet (hotspot) har ligget omtrent i ro. I hvilken himmelretning har Stillehavsplata beveget seg mens denne delen av øyrekka ble dannet? Begrunn svaret med punktene på kartet.',
          answer: 'Stillehavsplata har beveget seg mot nordvest i forhold til varmepunktet (hotspot). De aktive vulkanene ved punkt 1 ligger i sørøst. Den eldre øya ved punkt 2 og det undersjøiske fjellet ved punkt 3 ligger stadig lenger mot nordvest. Det er den veien plata har ført de gamle vulkanene.',
        },
      ],
      map: {
        path: tectonicMap + 'hawaii-relief',
        title: 'Fysisk kart over øyer og havbunn i Stillehavet med tre markerte punkter',
      },
    },
    {
      id: 'indonesia-labels',
      title: 'Fire landformer rundt Indonesia',
      prompt: 'Koble A, B, C og D til hver sin landform. Bruk dyphavsbasseng, dyphavsgrop, kontinentalsokkel og vulkansk øybue. Hvilke to henger sammen i samme subduksjonssone, og hvordan danner platebevegelsen begge?',
      answer: 'A er Sundagropa, ei smal dyphavsgrop sør for Java. B ligger på den vulkanske øybuen. C ligger på den grunne kontinentalsokkelen i Javahavet. D ligger i det dype havbunnsbassenget i Bandahavet. A og B skyldes subduksjon. Havbunnsplata bøyer seg ned ved A, og vann fra plata bidrar til delvis smelting i mantelen over den. Magma stiger og danner vulkaner ved B.',
      map: {
        path: tectonicMap + 'indonesia-labels',
        title: 'Fysisk kart over Sørøst-Asia med fire steder markert A til D',
      },
    },
    {
      id: 'lithosphere',
      title: 'Sitter platene i jordskorpa?',
      prompt: 'En elev sier at platene bare består av jordskorpe, og at de flyter på et hav av smeltet stein. Hvordan ville du forklart hva ei plate består av, og hvordan laget under kan bevege seg?',
      answer: 'Platene består av jordskorpa og den stive, øverste delen av mantelen. Til sammen kalles dette litosfæren. I mantelen under er steinen så varm at den kan gi etter og bevege seg langsomt, selv om den stort sett er fast.',
    },
    bedrockCase,
    ...innerWorksheetCases,
    ...earthProcessCases,
  ],
  ytre: [
    {
      id: 'river-from-mountain',
      title: 'Fra bratt elv til innsjø',
      prompt: 'Følg elva fra A til C. Hvor graver elva seg ned i en bratt dal, hvor finner du meandere, og hvor kan det vokse fram et delta? Forklar hvordan elva former landskapet på hvert sted.',
      answer: 'Ved A er fallet stort, og elva kan grave seg ned i dalbunnen. Ved B slynger elva seg over ei flat elveslette. Den graver i yttersvingene og legger igjen sand og grus i innersvingene. Slik kan meanderne vokse og flytte seg. Ved C møter elva det roligere vannet i innsjøen. Sedimenter avsettes ved utløpet og bygger et delta.',
      figure: {
        src: figureFolder + '/elv-fra-fjell-til-innsjo.svg',
        alt: 'Elva renner fra tettliggende høydekurver ved A, gjennom brede elvesvinger i flatere terreng ved B og ut i en innsjø gjennom flere løp ved C.',
      },
    },
    {
      id: 'selenga-photo',
      title: 'Hva viser elvemunningen?',
      parts: [
        {
          label: 'Les elvemunningen',
          prompt: 'Finn Selenga på satellittkartet og følg elva ut i Bajkalsjøen. Hva slags landform ser du ved munningen? Bruk to trekk i kartet til å begrunne svaret, og forklar hvordan elva har bygd opp landformen. Punktet «Flyfoto» viser hvor nærbildet ble tatt.',
          answer: 'Selenga har bygd et delta ut i Bajkalsjøen. Elva deler seg i flere løp mot innsjøen, og landområdet stikker ut fra den øvrige bredden. Når elvevannet sprer seg i den roligere innsjøen, mister det fart og legger igjen sediment. Over tid kan avsetningene bygge nytt land.',
        },
        {
          label: 'Undersøk sorteringen',
          prompt: 'Du tar én prøve av bunnen rett utenfor en av munningene og én lenger ut i rolig vann. Hvilken forskjell i kornstørrelse (størrelse på partiklene) forventer du mellom prøvene? Forklar hvorfor.',
          answer: 'Rett ved en munning forventer vi gjerne mer sand. Lenger ute er det ofte større andel silt og leire. Når vannet bremses, synker de grove kornene først. De finere partiklene holder seg svevende lenger og kan fraktes lenger ut i innsjøen.',
        },
      ],
      map: {
        path: '/geografi/tektonisk-kart.html?embed=exercise&case=selenga',
        title: 'Satellittkart over Selenga ved Bajkalsjøen',
      },
    },
    {
      id: 'oyeren-delta',
      title: 'Elveløp som deler seg ved Øyeren',
      parts: [
        {
          label: 'Ved elvemunningene',
          prompt: 'Kartet viser området der elvene Glomma, Leira og Nitelva renner ut i innsjøen Øyeren. Hva kaller vi et slikt område?',
          answer: 'Det er et delta. Når deltaet ligger ved en innsjø, kalles det et ferskvannsdelta eller et innlandsdelta.',
        },
        {
          label: 'Hvordan ble området til?',
          prompt: 'Det vi ser her er Nord-Europas største ferskvannsdelta, et fredet naturreservat med et rikt plante- og dyreliv. Hvordan tror du det har blitt slik? Bruk sedimenter og avsetning i forklaringen din.',
          answer: 'Elvene frakter sand, silt og leire. Når strømmen avtar ved innsjøen, synker sedimentene til bunns. Gjennom tusenvis av år har avsetning bygd opp grunner og øyer og gitt elvene nye løp. På grunt vann kan vannplanter slå rot. Mudderflater, små dammer og fuktig skog gir ulike leveområder for blant annet insekter, fisk og fugler.',
        },
      ],
      map: {
        path: '/geografi/geologiske-kart.html?embed=exercise&layer=topography&lon=11.176&lat=59.9217&km=9.2&widthKm=12.4&heightKm=9.2',
        title: 'Topografisk kart over nordenden av Øyeren',
      },
    },
    ...outerCases,
    {
      id: 'leira-oxbow',
      title: 'Det gamle elveløpet ved Leira',
      prompt: 'Finn vannflata ved det markerte punktet, og sammenlign formen med svingene i Leira øst for den. Hvordan kan vannet ha blitt skilt fra elva? Bruk erosjon og avsetning i forklaringen.',
      answer: 'Ringstilla er en kroksjø. Den buede vannflata ligner en avsnørt elvesving. Elva eroderte i yttersvingene og avsatte sand og grus i innersvingene. Etter hvert kan elva ha brutt gjennom den smale landtunga mellom to svinger. Da strømmen tok snarveien, kunne avsetninger stenge det gamle løpet i begge ender.',
      map: {
        path: '/geografi/geologiske-kart.html?embed=exercise&layer=topography&lon=11.086&lat=59.973&km=2.6&mark=11.084683,59.972289',
        title: 'Topografisk kart langs Leira med en markert vannflate',
      },
    },
    {
      id: 'three-processes',
      title: 'En steins vei ned fjellet',
      prompt: 'Vann fryser i en sprekk i fjellet. Senere tar en flom med seg en steinbit, og etter flommen ligger den på ei grusbanke. Forklar hvor forvitring, erosjon, transport og avsetning kommer inn i historien.',
      answer: 'Frostforvitring utvider sprekken og kan løsne steinbiten på stedet når vann fryser og utvider seg. Flomvannet river biten med seg. Her starter erosjonen, og elva transporterer biten videre. Når strømmen svekkes så mye at den ikke lenger kan flytte biten, avsettes den på grusbanken.',
    },
    glacierAnatomyCase,
    {
      id: 'marine-limit',
      title: 'Før havbunn, nå dalbunn',
      parts: [
        {
          label: 'Spor etter et gammelt havnivå',
          prompt: 'Bruk tegnforklaringen til å følge det fargede området i nedre Gauldalen. Pek ut et lavt sted innenfor markeringen og ei høyere dalside utenfor. Hvor ville du lett etter spor etter havet, og hva kunne du sett etter i terrenget eller løsmassene?',
          answer: 'Dalbunnen er i stor grad markert som areal under marin grense, mens deler av dalsidene ligger høyere enn havet nådde. Nede i dalen kan vi lete etter marine sedimenter eller rester etter skjell i dem. Nær den tidligere strandsonen kan vi lete etter strandavsetninger. Kartet viser hvor havet kan ha nådd, så faktiske spor må kontrolleres i felt eller med løsmassekart.',
        },
        {
          label: 'Når både havet og landet stiger',
          prompt: 'Området du pekte ut i a, ligger på land i dag. Forklar hvordan det kan ha ligget under havet og senere blitt tørt, selv om det globale havnivået steg da innlandsisen smeltet.',
          answer: 'Den tykke innlandsisen presset landet ned. Da isen trakk seg tilbake, kunne havet dekke lavlandet. Etter at isens vekt forsvant, hevet landet seg. Der landhevingen over tid var større enn havstigningen, ble gammel havbunn liggende over havet. Marin grense viser hvor høyt havet på det meste nådde lokalt etter avisingen.',
        },
      ],
      map: {
        path: '/geografi/marin-grense.html?embed=exercise&case=gauldalen',
        title: 'Nedre Gauldalen · marin grense',
      },
    },
    eidfjordCase,
    {
      id: 'marine-clay',
      title: 'Hva kan kartet fortelle om leira?',
      prompt: 'Finn en hav- eller fjordavsetning nær punktet ved Ask. Bruk tegnforklaringen og zoom inn for å se bekker og skråninger. Forklar hvordan leira kan bli følsom, og hvordan en bekk som graver i foten av en skråning kan svekke den. Hva må undersøkes for å vurdere skredfare?',
      answer: 'Leira ble avsatt i saltvann. Saltet stabiliserte en åpen struktur av leirpartikler. Etter landhevingen kan ferskt grunnvann vaske ut salt. I kvikkleire kan strukturen kollapse ved omrøring, slik at leira blir flytende. Erosjon ved foten av en skråning kan svekke stabiliteten. Kartet viser avsetningstype. Grunnundersøkelser kan vise om det finnes kvikkleire og hvor stabil grunnen er.',
      map: {
        path: '/geografi/geologiske-kart.html?embed=exercise&case=ask',
        title: 'Ask i Gjerdrum · løsmasser',
      },
    },
    {
      id: 'myralokka',
      title: 'Kvikkleire langs Akerselva',
      map: {
        path: '/geografi/marin-grense.html?embed=exercise&case=myralokka',
        title: 'Marin grense i Oslo og NVEs kartlagte kvikkleiresone ved Myraløkka',
      },
      parts: [
        {
          label: 'Kunne det ha ligget marin leire her?',
          prompt: 'Finn Myraløkka ved Akerselva og et annet sted du kjenner, for eksempel skolen din. Ligger de innenfor det blå området? Hva forteller det om muligheten for å finne leire fra havet i bakken?',
          answer: 'Myraløkka ligger under marin grense. Her kunne små leirpartikler synke til bunns da havet dekket området. For det andre stedet avhenger svaret av hvor du peker. Blått viser hvor havet har vært. Innenfor samme blå område kan bakken i dag bestå av både marin leire, andre løsmasser og bart fjell.',
        },
        {
          label: 'Hvor kan et skred begynne og ende?',
          prompt: 'Zoom inn på Myraløkka. Bruk tegnforklaringen til å finne løsneområdet og utløpsområdet. Hva er forskjellen på dem? Hvorfor er det viktig å kjenne begge når man vurderer et bygg nede ved elva?',
          answer: 'Løsneområdet er terrenget der massene kan gli ut. Utløpsområdet er terrenget som kan bli truffet av massene på veien videre. Et bygg kan dermed rammes selv om bakken rett under bygget ligger utenfor løsneområdet. Kartet viser hva som kan skje ved et skred i denne sonen.',
        },
        {
          label: 'Hvor skal massene legges?',
          prompt: 'Ved Myraløkka ble det lagt masser nederst i skråningen som støtte. Hvorfor kan det gjøre skråningen mer stabil? Hva kunne skjedd om den samme vekta ble lagt øverst i stedet?',
          answer: 'En fylling ved foten støtter opp skråningen og holder igjen masser som ellers kunne gli ut. Ekstra vekt øverst vil derimot øke belastningen som presser massene nedover. Hvor mye støtte som trengs, avhenger blant annet av terrenget og hva grunnundersøkelsene viser.',
        },
      ],
    },
    {
      id: 'old-and-young',
      title: 'Gammel vidde, ung fjord',
      prompt: 'Fra ei jevn høyfjellsvidde ser du ned i en dyp fjord med bratte sider. Forklar hvordan to så ulike landformer kan ligge ved siden av hverandre, og hvorfor alderen til landformen kan være ulik alderen til berggrunnen.',
      answer: 'Vidda kan være en rest av en eldre, nedslitt landoverflate som senere ble hevet. Elver skar daler i landskapet, og isbreer utvidet og fordypet dem gjennom flere istider. Havet fylte de dypeste dalene da breene trakk seg tilbake. Landformens alder handler om når terrenget fikk formen sin. Bergartene kan ha blitt dannet lenge før.',
    },
    {
      id: 'glacier-growth',
      title: 'Snø som blir liggende',
      parts: [
        {
          label: 'Når breen vokser',
          prompt: 'Somrene i et fjellområde blir gradvis kjøligere, mens snøfallet om vinteren endrer seg lite. Forklar hvordan det kan få en bre til å vokse.',
          answer: 'Ved kjøligere somre smelter mindre av vintersnøen. Når breen får tilført mer snø enn den mister i løpet av året, kan snøen hope seg opp og presses sammen til breis.',
        },
        {
          label: 'Istider og mellomistider',
          prompt: 'Vi lever i kvartærtiden, en kjølig periode i jordas historie med mange istider og varmere mellomistider. Bruk tidsaksen i den øverste grafen til å anslå når kvartærtiden begynte. Finn så en istid og en mellomistid i den nederste grafen. Hva forårsaker de periodiske istidene vi har sett i jordas historie?',
          answer: 'Kvartærtiden begynte for omtrent 2,6 millioner år siden. Den nederste grafen viser for eksempel en kald periode rundt 20 000 år siden og en mellomistid rundt 125 000 år siden. Vi lever nå i en mellomistid som begynte for omtrent 11 700 år siden. Langsomme endringer i jordas baneform, aksehelning og akseretning kalles Milanković-syklusene. De endrer fordelingen av sollys gjennom året. Når somrene får mindre solinnstråling langt nord, kan mer snø overleve sommeren og innlandsis vokse. Mer is reflekterer mer sollys og kan forsterke avkjølingen.',
          figure: {
            src: figureFolder + '/outer-visual-istidskurver.svg?v=20261208-3',
            alt: 'Øverst vises temperaturen i dyphavet gjennom fem millioner år. En stiplet linje markerer starten på kvartærtiden litt til venstre for 2,5-merket. To linjer knytter de siste rundt 420 000 årene til grafen under, som viser temperaturavvik i Antarktis rekonstruert fra en iskjerne.',
            credit: {
              label: 'Kilder står i grafene · åpne i full størrelse',
              href: figureFolder + '/outer-visual-istidskurver.svg?v=20261208-3',
            },
          },
        },
      ],
    },
    ...outerWorksheetCases,
    glacierTypesCase,
    sedimentCase,
    iceExtentCase,
    marineFarmingCase,
  ],
};

function supplementalMedia(media) {
  if (media?.map) return { map: media.map };
  return media?.src ? { figure: media } : {};
}

function addMedia(question, additions) {
  const media = additions[question.id];
  if (!media || question.map || question.figure) return question;
  if (!media.parts) return { ...question, ...supplementalMedia(media) };

  const parts = question.parts.map((part, index) =>
    part.map || part.figure ? part : {
      ...part,
      ...supplementalMedia(media.parts[String.fromCharCode(97 + index)]),
    });
  return { ...question, parts };
}

// Legger terrengkart, ekstra deloppgaver og nye kartoppgaver inn mellom oppgavene over.
function withMaps(list, { deler, oppgaver }) {
  const extended = list.map(question => {
    const extra = deler[question.id];
    if (!extra) return question;
    const { id, title, map, figure, reconstruction, parts, ...single } = question;
    const own = (parts ?? [extra.bytt ?? { label: extra.label, ...single }]).map((part, index) => {
      const kart = extra.media?.[index];
      return kart ? { ...part, map: undefined, figure: undefined, kart } : part;
    });
    const media = extra.kart ? { kart: extra.kart } : { map, figure, reconstruction };
    return {
      id, title, ...media,
      parts: [...(extra.forst ?? []), ...own.flatMap((part, index) => [
        extra.kart ? { ...part, map: undefined, figure: undefined } : part, ...(extra.etter?.[index] ?? []),
      ]), ...(extra.sist ?? [])],
    };
  });
  for (const { etter, oppgave } of oppgaver) {
    extended.splice(extended.findIndex(question => question.id === etter) + 1, 0, oppgave);
  }
  return extended;
}

export const practiceQuestions = {
  indre: withMaps(questions.indre.map(question => addMedia(question, innerPracticeMedia)), indreKart),
  ytre: withMaps(questions.ytre.map(question => addMedia(question, outerPracticeMedia)), ytreKart),
};
