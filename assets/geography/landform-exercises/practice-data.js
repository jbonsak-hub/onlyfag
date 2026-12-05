import { innerCases } from './inner-cases.js?v=20261205-1';
import { outerCases } from './outer-cases.js?v=20261205-1';

const figureFolder = '/assets/geography/landform-exercises/practice-figures';
const tectonicMap = '/geografi/tektonisk-kart.html?embed=exercise&case=';

export const practiceQuestions = {
  indre: [
    {
      id: 'south-atlantic',
      title: 'Spor etter havbunnsspredning',
      parts: [
        {
          label: 'Finn mønsteret',
          prompt: 'Følg en tenkt linje fra kysten av Sør-Amerika over til Afrika. Beskriv hvordan alderen på havbunnen endres, og bruk fargene til å begrunne hvor du vil plassere spredningsryggen.',
          answer: 'Havbunnen er eldre ute mot kontinentene og blir yngre mot et smalt belte midt i havet. Der ligger spredningsryggen. På den andre siden av ryggen blir havbunnen eldre igjen. Aldersbelter på hver side av ryggen ligner ofte hverandre, selv om bredden og formen varierer.',
        },
        {
          label: 'Forklar hvordan mønsteret oppstår',
          prompt: 'Velg to områder med omtrent samme farge, ett på hver side av ryggen. Forklar hvordan de kan ha omtrent samme alder selv om de ligger langt fra hverandre. Hvor ligger de i forhold til ryggen om ti millioner år hvis spredningen fortsetter?',
          answer: 'De to områdene ble dannet omtrent samtidig ved ryggen, der magma størknet til ny havbunnsskorpe. Platene har siden fraktet skorpen i hver sin retning, mens det har kommet ny skorpe mellom dem. Hvis spredningen fortsetter, ligger begge områdene lenger fra ryggen. De er fremdeles omtrent like gamle som hverandre.',
        },
      ],
      map: {
        path: tectonicMap + 'south-atlantic',
        title: 'Sør-Atlanteren · havbunnens alder',
      },
    },
    {
      id: 'central-america',
      title: 'Jordskjelv og vulkaner i Mellom-Amerika',
      parts: [
        {
          label: 'Jordskjelv i dybden',
          prompt: 'Se bort fra vulkanene først. Følg en tenkt linje fra Stillehavet inn over Guatemala. Bruk tegnforklaringen til å sammenligne dybden til skjelvene nær plategrensa og lenger inn på land. Hva tyder mønsteret på om hvordan havbunnsplata heller?',
          answer: 'Mange av skjelvene nær plategrensa utenfor kysten er grunne. Lenger inn under Guatemala finner vi flere dypere skjelv. Sett i snitt danner skjelvene et belte som heller inn under land. Det passer med at Cocosplata synker under plata på landsiden. Når spenninger utløses langs platekontakten eller inne i den synkende plata, kan det gi skjelv.',
        },
        {
          label: 'Fra synkende plate til vulkanrekke',
          prompt: 'Ta nå med vulkanene. Følg rekka fra Guatemala mot Costa Rica. Hvor ligger vulkanene i forhold til skjelvene ved plategrensa? Bruk den skrå plata du fant i a til å forklare hvorfor de fleste vulkanene ligger innenfor kysten.',
          answer: 'Vulkanene danner et belte et stykke innenfor plategrensa og stort sett parallelt med den. Når Cocosplata synker dypt nok, frigjøres vann fra mineraler i plata. Vannet gjør at deler av mantelen over plata kan smelte. Magma stiger og kan danne vulkaner på land, over området der plata har kommet ned til denne dybden.',
        },
        {
          label: 'Sammenlign med en glidegrense',
          prompt: 'Følg den lilla glidegrensa sør for Cuba, mot Jamaica. Sammenlign skjelvdybden og vulkanmønsteret med stillehavskysten. Forklar hvorfor begge grensene kan ha skjelv, mens bare den ene har ei tydelig vulkanrekke langs denne strekningen.',
          answer: 'Ved glidegrensa sør for Cuba er skjelvene stort sett grunne, og kartet viser ingen tilsvarende vulkanrekke langs grensa. Når plater glir sidelengs, kan forkastningen låse seg. Spenning bygger seg opp til det blir et plutselig brudd. Ved stillehavskysten synker en plate ned i mantelen. Det gir både skjelv i større dybder og betingelser for smelting over plata.',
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
      answer: 'Punktene følger en midthavsrygg fra sørvest mot nordøst, via Island. Ryggen ligger grunnere enn den omkringliggende dyphavsbunnen. Her går den nordamerikanske og den eurasiske plata fra hverandre. Oppstigende mantel kan delvis smelte når trykket synker. Magmaen danner ny havbunnsskorpe. Ved Island bidrar ekstra magmatilførsel fra et varmepunkt til at terrenget også når over havflata.',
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
      answer: 'Øst-Afrika har en kontinental rift. Jordskorpa strekkes og tynnes, og blokker kan synke langs forkastninger og danne riftdaler. Mantelmateriale som stiger under riften, kan delvis smelte fordi trykket avtar. Det forklarer vulkanisme langs deler av spredningssonen.',
      map: {
        path: tectonicMap + 'east-africa',
        title: 'Øst-Afrika · plategrenser og vulkaner',
      },
    },
    {
      id: 'volcano-profiles',
      title: 'To vulkanprofiler',
      prompt: 'Sammenlign profil A og B. Hvordan har lavaens viskositet bidratt til de ulike formene? Forklar også hvilken av dem som oftest kan gi kraftige eksplosive utbrudd.',
      answer: 'A er en skjoldvulkan. Tyntflytende lava kan renne langt og bygge en bred vulkan med slake sider. B er en stratovulkan. Seigere lava renner kortere, og gjentatte utbrudd bygger vekslende lag av lava og løst vulkansk materiale. Gass slipper vanskeligere ut av seig magma. Hvis trykket bygger seg opp, kan vulkan B få eksplosive utbrudd.',
      figure: {
        src: figureFolder + '/vulkanprofiler.svg',
        alt: 'To skjematiske vulkanprofiler. A er bred og slak. B er brattere og har vekslende lag.',
      },
    },
    {
      id: 'ocean-quakes',
      title: 'Fra havbunnen til kysten',
      prompt: 'Finn plategrensa vest for Sumatra. Se for deg at et jordskjelv her løfter et stort område av havbunnen. Finn én kyst nær kilden og én lenger unna som bølgene kan nå. Hvorfor kan bølgen bli høyere inn mot kysten?',
      answer: 'Vestkysten av Sumatra ligger nær. Sri Lanka eller østkysten av India ligger lenger unna på andre siden av Indiahavet. Når havbunnen løftes, forskyves vannsøylen over den, og lange bølger sprer seg. På grunnere vann avtar bølgefarten og bølgelengden blir kortere. Bølgehøyden kan øke kraftig, avhengig av blant annet formen på havbunnen og kysten.',
      map: {
        path: tectonicMap + 'sumatra',
        title: 'Sumatra · plategrenser og kystene rundt Indiahavet',
      },
    },
    {
      id: 'hotspot-track',
      title: 'En rekke av vulkanøyer',
      prompt: 'En aktiv vulkanøy har to eldre vulkanøyer på rad øst for seg. Den østligste øya er eldst. Alle tre ligger langt fra plategrenser. Hvordan kan de ha blitt dannet ved det samme varmepunktet, og hvilken vei må plata ha beveget seg i denne modellen?',
      answer: 'Magma kan bygge opp en vulkan over et varmepunkt. Når plata fører vulkanen bort, avtar tilførselen av magma, og en ny vulkan kan vokse opp over varmepunktet. Hvis varmepunktet har ligget omtrent i ro, viser de eldre øyene øst for den aktive at plata har beveget seg østover.',
    },
    {
      id: 'hawaii-relief',
      title: 'Øyrekka som fortsetter under vann',
      prompt: 'Følg punkt 1, 2 og 3. Ved punkt 1 er vulkanene aktive. Hvordan skiller terrenget ved punkt 3 seg fra øya ved punkt 2? Forklar hvordan ei vulkanøy som ved punkt 2 kan ende opp som et undersjøisk fjell.',
      answer: 'Punkt 2 ligger på vulkanøya Kauaʻi, mens punkt 3 ligger på et fjell i den delen av rekka som er under vann. Når Stillehavsplata fører en vulkan bort fra varmepunktet, avtar tilførselen av magma. Da kan hav og elver erodere øya uten at ny lava bygger den opp. Havbunnen rundt kan også synke etter hvert som den avkjøles. Over lang tid kan det bli igjen et undersjøisk fjell.',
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
      prompt: 'En elev sier at litosfæreplatene består av jordskorpe, og at de beveger seg på et hav av flytende stein. Bruk jordas oppbygning til å korrigere begge delene av forklaringen.',
      answer: 'Platene består av jordskorpa og den stive, øverste delen av mantelen. Til sammen kalles dette litosfæren. Under ligger astenosfæren, som hovedsakelig består av fast bergart. Den gir etter og kan deformeres over lang tid, slik at den stive litosfæren kan bevege seg i forhold til den.',
    },
    {
      id: 'norwegian-bedrock',
      title: 'To spor i norsk berggrunn',
      prompt: 'Geologer finner store bergflak som er skjøvet oppå andre bergarter i den kaledonske fjellkjeden, og gamle lavastrømmer langs forkastninger i Oslofeltet. Hvilken platebevegelse passer best til hvert spor? Forklar forskjellen.',
      answer: 'Da kontinentene Laurentia og Baltika kolliderte, ble berggrunnen presset sammen, foldet og skjøvet over hverandre som skyvedekker. I Oslofeltet ble jordskorpa senere strukket og sprakk opp langs forkastninger. Tynningen gjorde det mulig å danne magma i dypet. Noe av magmaen nådde overflaten og ble til lava.',
    },
  ],
  ytre: [
    {
      id: 'river-from-mountain',
      title: 'Fra bratt elv til innsjø',
      prompt: 'Følg elva fra A til C. Hvor er det mest sannsynlig at elva graver seg ned, hvor kan den bygge ei elvevifte, og hvor kan det vokse fram et delta? Begrunn med vannfart, transport og avsetning.',
      answer: 'Ved A har elva stort fall og kan erodere ned i underlaget og føre materialet videre. Ved B sprer vannet seg utover flatere terreng og mister fart. Grove masser blir liggende igjen og kan bygge ei elvevifte. Ved C mister vannet mer av transportevnen når det renner inn i innsjøen. Sedimentene avsettes ved utløpet og kan bygge et delta utover i innsjøen.',
      figure: {
        src: figureFolder + '/elv-fra-fjell-til-innsjo.svg',
        alt: 'A ligger på en bratt elvestrekning, B ligger der elva når et flatere område, og C der elva renner ut i en innsjø.',
      },
    },
    {
      id: 'selenga-photo',
      title: 'Hva viser elvemunningen?',
      parts: [
        {
          label: 'Les elvemunningen',
          prompt: 'Følg elveløpene i astronautfotoet fra innlandet fram til det åpne vannet. Bruk to trekk på bildet til å begrunne hvilken landform du ser. Forklar hva som må ha skjedd med løsmassene for å bygge den opp.',
          answer: 'Selenga har bygd et delta ut i Bajkalsjøen. Elva deler seg i flere løp mot innsjøen, og landområdet stikker ut fra den øvrige bredden. Når elvevannet sprer seg i den roligere innsjøen, mister det fart og legger igjen sediment. Over tid kan avsetningene bygge nytt land.',
        },
        {
          label: 'Undersøk sorteringen',
          prompt: 'Du kan ta én prøve av bunnen rett utenfor en munning og én lenger ut i rolig vann. Hvilken forskjell i kornstørrelse vil du forvente? Forklar hvorfor, og vurder om bildet alene kan avgjøre om du har rett.',
          answer: 'Rett ved en munning forventer vi ofte mer sand, og lenger ute en større andel silt og leire. Grovere korn synker raskere når strømmen avtar. Finkornet materiale kan holde seg svevende lenger og fraktes videre. Bildet viser grunner og vannløp, men vi trenger sedimentprøvene for å avgjøre kornstørrelsen på de to stedene.',
        },
      ],
      figure: {
        src: 'https://upload.wikimedia.org/wikipedia/commons/8/8f/Snowfall_on_the_Selenga_River_Delta%2C_Russia_-_NASA_Earth_Observatory.jpg',
        fallbackSrc: 'https://assets.science.nasa.gov/content/dam/science/esd/eo/images/imagerecords/76000/76521/iss029e37915_lrg.jpg',
        alt: 'Astronautfoto ovenfra. Vannløp deler seg mot et stort sammenhengende vannområde. Utenfor flere av munningene ses mørke grunner.',
        credit: {
          label: 'Foto fra ISS · NASA/JSC',
          href: 'https://science.nasa.gov/earth/earth-observatory/snowfall-on-the-selenga-river-delta-russia-76521/',
        },
      },
    },
    {
      id: 'oyeren-delta',
      title: 'Elveløp som deler seg ved Øyeren',
      parts: [
        {
          label: 'Se etter spor av avsetning',
          prompt: 'Følg elveløpene til nordenden av Øyeren. Finn et sted der vannet deler seg, og et sted der land stikker ut i innsjøen. Forklar hvordan avsetning av sediment kan bidra til begge mønstrene.',
          answer: 'Glomma deler seg i flere løp i deltaet. Når elva møter det roligere innsjøvannet, avsettes sand og annet materiale. Banker i elveløpet kan lede strømmen til hver side. Avsetninger ved munningene kan bygge ut grunner og etter hvert land i innsjøen.',
        },
        {
          label: 'Hva kan flommen flytte på?',
          prompt: 'Velg en banke eller ei lita øy mellom to løp. Forklar hvordan en stor flom kan fjerne materiale fra ett sted og bygge opp et annet. Hva ville du sammenlignet på to flyfoto for å undersøke om elva faktisk har endret seg?',
          answer: 'Når vannføringen øker, kan sterk strøm erodere kanten av en banke og transportere sediment videre. Der strømmen avtar, for eksempel i le eller ved munningen, kan sedimentet avsettes igjen. Sammenlign bankenes omriss, plasseringen av strandlinjer og bredden på elveløp før og etter flommen. Bruk helst foto med omtrent samme vannstand, så en midlertidig oversvømmelse ikke tolkes som varig endring.',
        },
      ],
      map: {
        path: '/geografi/geologiske-kart.html?embed=exercise&layer=topography&lon=11.16&lat=59.904&km=7',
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
    {
      id: 'two-glaciers',
      title: 'To daler, én foss',
      prompt: 'Sidedalen ender over bunnen av hoveddalen. Hvordan kan forskjellen mellom breene som fylte de to dalene, forklare både høydeforskjellen og fossen?',
      answer: 'Hovedbreen var større og tykkere og kunne erodere hoveddalen dypere enn den mindre breen i sidedalen. Skuring og plukking over tid formet dalene. Etter at isen smeltet, ble bunnen av sidedalen liggende høyere som en hengende dal. Bekken får et brått fall ned til hoveddalen.',
      figure: {
        src: figureFolder + '/to-breer.svg',
        alt: 'Bred hoveddal og mindre sidedal. Sidedalens bekk faller bratt ned til bunnen av hoveddalen.',
      },
    },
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
    {
      id: 'eidfjord',
      title: 'Terskelen ved Eidfjordvatnet',
      prompt: 'Finn Hæreid mellom Eidfjordvatnet og fjorden. En bre gravde ut dalen. Bruk løsmassekartet og tegnforklaringen. Hva bygde opp terskelen ved Hæreid?',
      choices: [
        'Breen la igjen en rygg av usortert morenemateriale.',
        'Eio la igjen elvesedimenter etter at isen forsvant.',
        'Smeltevann avsatte løsmasser ved brefronten.',
      ],
      correct: 2,
      answer: 'Breerosjon gravde ut dalen. Kartet viser breelv- og bresjøavsetninger ved Hæreid. Smeltevann fraktet og sorterte sand og grus da brefronten lå ved Eidfjordvatnet. Det bygde opp et isranddelta som dannet terskelen ved utløpet. Eio har senere skåret seg ned i avsetningen.',
      map: {
        path: '/geografi/geologiske-kart.html?embed=exercise&case=eidfjord',
        title: 'Eidfjord · løsmasser',
      },
    },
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
      id: 'old-and-young',
      title: 'Gammel vidde, ung fjord',
      prompt: 'Fra ei jevn høyfjellsvidde ser du ned i en dyp fjord med bratte sider. Forklar hvordan to så ulike landformer kan ligge ved siden av hverandre, og hvorfor alderen til landformen kan være ulik alderen til berggrunnen.',
      answer: 'Vidda kan være en rest av en eldre, nedslitt landoverflate som senere ble hevet. Elver skar daler i landskapet, og isbreer utvidet og fordypet dem gjennom flere istider. Havet fylte de dypeste dalene da breene trakk seg tilbake. Landformens alder handler om når terrenget fikk formen sin. Bergartene kan ha blitt dannet lenge før.',
    },
    {
      id: 'glacier-growth',
      title: 'Snø som blir liggende',
      prompt: 'Somrene i et fjellområde blir gradvis kjøligere, mens snøfallet om vinteren endrer seg lite. Forklar hvordan det kan få en bre til å vokse. Hvordan kan langsomme endringer i jordas bane og akse påvirke dette over tusener av år?',
      answer: 'Kjølige somre kan gi mindre snøsmelting. Når mer snø faller om vinteren enn det som forsvinner om sommeren, samler snøen seg og presses etter hvert til breis. Endringer i jordas bane og akse forskyver fordelingen av solinnstråling med årstid og breddegrad. Svakere sommerinnstråling på høye breddegrader kan gjøre det lettere for breer å vokse.',
    },
  ],
};
