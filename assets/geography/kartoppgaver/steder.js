// Stedene i «Fagsamtale». Overskriften sier bare hvor i verden vi er, så eleven må lese landformen ut av kartet.
import { p } from './utsnitt.js?v=k4';

const sted = (id, title, kart, beskriv, forklar, videre) => ({
  id, title, kart: { id, jordSkjult: true, alt: 'Relieffkart uten navn.', ...kart },
  parts: [{ label: 'Beskriv', ...beskriv }, { label: 'Forklar', ...forklar }, { label: 'Gå videre', ...videre }],
});

export const steder = {
  indre: [
    sted('thingvellir', 'Island', { jord: [-21.12, 64.25, 14000, 65, 25] }, {
      prompt: 'Beskriv terrenget rundt innsjøen. Hvilken vei går sprekkene, og hvordan ligger bakken mellom dem?',
      sjekk: ['Mange rette, parallelle sprekker går fra sørvest mot nordøst.', 'Bakken mellom sprekkene ligger lavere enn landet på begge sider.', 'Innsjøen fyller den laveste delen av senkningen.'],
      fasitlag: [{ tekst: 'Þingvellir', pos: [50, 34] }],
    }, {
      prompt: 'Hva slags plategrense er dette? Forklar hvordan landskapet har blitt til.',
      begreper: ['spredningssone', 'riftdal', 'forkastning', 'magma', 'havbunnsskorpe'],
      sjekk: ['Den nordamerikanske og den eurasiske plata går fra hverandre.', 'Jordskorpa strekkes, sprekker opp og synker inn. Det gir en riftdal.', 'Magma stiger opp mellom platene og danner ny jordskorpe.'],
    }, {
      prompt: 'De fleste spredningssoner ligger på havbunnen. Hvorfor ligger denne på land?',
      begreper: ['midthavsrygg', 'hotspot', 'lava'],
      sjekk: ['Island ligger på Midt-Atlanterhavsryggen og over et hotspot samtidig.', 'Hotspotet gir ekstra mye magma.', 'Lava har bygd seg opp til ryggen stikker opp av havet.'],
    }),
    sted('andes', 'Sør-Amerika', { jord: [-70, -21, 1800000, 30, 20] }, {
      prompt: 'Beskriv høydene fra havet i vest til lavlandet i øst.',
      sjekk: ['En smal og dyp grop følger kysten.', 'Like innenfor stiger høye fjell, parallelt med gropa.', 'Mellom fjellrekkene ligger et høyt platå med innsjøer.', 'Øst for fjellene er landet lavt og flatt.'],
      fasitlag: [{ tekst: 'Andes', pos: [73, 74] }, { tekst: 'Peru–Chile-gropa', pos: [44, 64] }],
    }, {
      prompt: 'Forklar hvordan både gropa, fjellene og vulkanene har blitt til.',
      begreper: ['subduksjon', 'havbunnsskorpe', 'kontinentalskorpe', 'dyphavsgrop', 'magma', 'stratovulkan'],
      sjekk: ['Nazcaplata synker ned under den søramerikanske plata.', 'Havbunnsskorpa er tyngre enn kontinentalskorpa. Derfor er det den som synker.', 'Plata bøyes ned og danner dyphavsgropa.', 'Vann fra plata får mantelen over til å smelte. Magmaen stiger og gir vulkaner.', 'Kanten av kontinentet presses sammen og løftes.'],
      fasitlag: [{ grense: ['convergent'] }],
    }, {
      prompt: 'Verdens kraftigste målte jordskjelv kom i Chile i 1960. Hvorfor blir skjelvene så store her, og hvorfor kan de gi tsunami?',
      begreper: ['spenning', 'episenter', 'magnitude', 'tsunami'],
      sjekk: ['Platene låser seg fast i hverandre over et stort område.', 'Spenningen bygger seg opp i lang tid og løses ut brått.', 'Havbunnen løftes eller senkes, og vannet over settes i bevegelse.', 'Bølgene vokser når de kommer inn på grunt vann.'],
    }),
    sted('himalaya', 'Sør-Asia', { jord: [84.5, 28, 2600000, 40, 0] }, {
      prompt: 'Beskriv terrenget fra sør mot nord.',
      sjekk: ['Lav og flat slette i sør.', 'Fjellene stiger brått i en lang bue.', 'Nord for fjellene ligger et svært høyt og vidt platå.', 'Det er ingen dyphavsgrop foran fjellene.'],
      fasitlag: [{ tekst: 'Himalaya', pos: [47, 37] }, { tekst: 'Tibetplatået', pos: [67, 27] }],
    }, {
      prompt: 'Forklar hvordan fjellene har blitt til, og hvorfor det nesten ikke er vulkaner her.',
      begreper: ['kollisjonssone', 'kontinentalskorpe', 'fjellkjedefolding'],
      sjekk: ['India beveger seg nordover og kolliderer med Asia.', 'Begge har kontinentalskorpe, som er for lett til å synke dypt.', 'Skorpa foldes, skyves over seg selv og blir tykk.', 'Det synker ikke havbunn ned i mantelen lenger. Derfor dannes det lite magma.'],
      fasitlag: [{ grense: ['convergent'], boks: [0, 28, 85, 62] }],
    }, {
      prompt: 'Nær toppen av Mount Everest finnes det fossiler av dyr som levde i havet. Hvordan er det mulig?',
      begreper: ['sedimentær bergart', 'fossil', 'fjellkjedefolding'],
      sjekk: ['Før kollisjonen lå det et hav mellom India og Asia.', 'Dyrerester ble begravd i lag på havbunnen, og lagene ble til bergart.', 'Da kontinentene støtte sammen, ble lagene presset opp i fjellkjeden.'],
    }),
    sted('tonga', 'Det sørlige Stillehavet', { jord: [-178, -24, 3000000] }, {
      prompt: 'Klikk på en strekning der én plate synker ned under en annen.',
      pek: { mal: { grense: ['convergent'] }, innen: 90, navn: 'nærmeste subduksjonssone', bom: 'Se etter en smal og svært dyp grop.' },
      fasitlag: [{ grense: ['convergent'] }, { tekst: 'Tongagropa', pos: [75, 30] }],
      answer: 'Den mørke, smale stripa er Tongagropa og Kermadecgropa. Tongagropa er nesten 11 kilometer dyp på det dypeste.',
    }, {
      prompt: 'Vest for gropa går en rekke øyer og undersjøiske fjell parallelt med den. Hvordan har de blitt til?',
      begreper: ['subduksjon', 'øybue', 'magma', 'mantel'],
      sjekk: ['Stillehavsplata synker mot vest, under den australske plata.', 'Vann fra den synkende plata får mantelen over til å smelte.', 'Magmaen stiger og danner en rekke vulkaner, en øybue.', 'Rekka er parallell med gropa fordi smeltingen skjer der plata har nådd omtrent samme dyp.'],
      fasitlag: [{ grense: ['convergent'] }],
    }, {
      prompt: 'Fra sørøst kommer en annen rekke undersjøiske fjell på skrå inn mot gropa. Hvordan kan den være dannet, og hva skjer når fjellene når gropa?',
      begreper: ['hotspot', 'platebevegelse', 'subduksjon'],
      sjekk: ['Rekka er gamle vulkaner fra et hotspot.', 'Plata har flyttet fjellene bort fra hotspotet ett etter ett.', 'De eldste ligger nærmest gropa.', 'Når de når gropa, blir de med plata ned.'],
      fasitlag: [{ tekst: 'Louisvillerekka', pos: [76, 66] }],
    }),
    sted('hawaii', 'Midt i Stillehavet', { jord: [-158, 20.8, 1100000, 40, 300] }, {
      prompt: 'Beskriv fjellene fra sørøst mot nordvest.',
      sjekk: ['Øyer og undersjøiske fjell ligger på én rekke.', 'Den største og høyeste øya ligger lengst sørøst.', 'Mot nordvest blir øyene mindre, og til slutt ligger fjellene under vann.', 'Det går ingen dyphavsgrop eller midthavsrygg langs rekka.'],
      fasitlag: [{ tekst: 'Hawaii', pos: [82, 58] }, { tekst: 'Kauai', pos: [52, 33] }],
    }, {
      prompt: 'Forklar hvordan øyrekka har blitt til. Hvilken øy er yngst, og hvor går plata?',
      begreper: ['hotspot', 'platebevegelse', 'erosjon'],
      sjekk: ['Et hotspot i mantelen lager magma på omtrent samme sted hele tiden.', 'Stillehavsplata flytter seg mot nordvest over det.', 'Øya lengst sørøst er yngst og har aktive vulkaner.', 'De eldre øyene er slitt ned av erosjon og har sunket sammen med havbunnen.'],
    }, {
      prompt: 'Vulkanene på Hawaii har slake sider, mens mange vulkaner i Japan er bratte. Hvorfor?',
      begreper: ['skjoldvulkan', 'stratovulkan', 'tyntflytende', 'seig'],
      sjekk: ['Lavaen på Hawaii er tyntflytende og renner langt før den stivner.', 'Gassen slipper lett ut, så utbruddene er oftest rolige.', 'I subduksjonssoner er magmaen ofte seigere og har mer gass.', 'Der bygger lag av lava og aske opp bratte stratovulkaner.'],
    }),
    sted('fuji', 'Japan', { jord: [138.73, 35.36, 26000, 65, 340] }, {
      prompt: 'Beskriv fjellet midt i kartet. Hva slags landform er det?',
      sjekk: ['Et frittstående fjell med nesten rund form.', 'Sidene blir brattere mot toppen.', 'Det er en stratovulkan. Den er bygd opp av lag med lava og aske.'],
      fasitlag: [{ tekst: 'Fuji', pos: [50, 38] }],
    }, {
      prompt: 'Hvorfor er det så mange vulkaner i Japan?',
      begreper: ['subduksjon', 'dyphavsgrop', 'mantel', 'magma', 'Ildringen'],
      sjekk: ['Havbunnsplater synker ned under Japan.', 'Vann fra platene gjør at mantelen over smelter lettere.', 'Magmaen stiger opp og danner vulkaner i rekker.', 'Japan er en del av Ildringen rundt Stillehavet.'],
    }, {
      prompt: 'Siste utbrudd her var i 1707. Hvilke farer kan et nytt utbrudd gi, og hvorfor bor det likevel mange mennesker i området?',
      begreper: ['pyroklastisk strøm', 'lahar', 'aske'],
      sjekk: ['Aske kan stanse trafikk, strøm og vannforsyning, også i Tokyo.', 'Nær vulkanen er lava, pyroklastiske strømmer og slamstrømmer farlige.', 'Vulkansk jord kan bli næringsrik, og turisme gir inntekter.', 'Det går lang tid mellom utbruddene, og vulkanen overvåkes.'],
    }),
    sted('tambora', 'Indonesia', { jord: [118, -8.25, 24000, 60, 0] }, {
      prompt: 'Beskriv toppen av fjellet i kartet. Hva er uvanlig med den?',
      sjekk: ['Fjellet er rundt og stiger jevnt mot midten, som en vulkan.', 'Toppen mangler. Der er det et stort, rundt hull med bratte kanter.', 'Hullet er rundt seks kilometer bredt, mye større enn et vanlig krater.'],
      fasitlag: [{ sirkel: [49.8, 49, 4.4] }, { tekst: 'Tambora', pos: [49.8, 38] }],
    }, {
      prompt: 'Hva heter en slik landform, og hvordan blir den til?',
      begreper: ['kaldera', 'magmakammer', 'stratovulkan'],
      sjekk: ['Landformen heter kaldera.', 'Et voldsomt utbrudd tømte mye av magmakammeret på kort tid.', 'Taket over kammeret mistet støtten og raste ned.', 'Tambora var trolig over 4 000 meter høyt før utbruddet i 1815. Nå er det rundt 2 850 meter.'],
    }, {
      prompt: 'Året etter utbruddet i 1815 ble sommeren kald og avlingene dårlige i Europa. Hvordan kunne det skje?',
      begreper: ['svovelgass', 'stratosfæren', 'solstråling'],
      sjekk: ['Utbruddet sendte svovelgass høyt opp i atmosfæren.', 'Gassen ble til små dråper som spredte seg rundt jorda.', 'Dråpene reflekterte sollys, og det ble kaldere.', 'Aske faller raskt ned, men svoveldråpene kan holde seg i et par år.'],
    }),
    sted('ostafrika', 'Øst-Afrika', { jord: [32, -3, 2600000, 25, 0] }, {
      prompt: 'Finn de lange, smale innsjøene i vest. Hva har de til felles med dalene lenger øst?',
      sjekk: ['Begge er lange, smale senkninger omtrent fra nord mot sør.', 'De har høye kanter på begge sider.', 'De danner to grener på hver side av Victoriasjøen.'],
      fasitlag: [{ tekst: 'Tanganyikasjøen', pos: [23, 57] }, { tekst: 'Victoriasjøen', pos: [47.5, 41] }],
    }, {
      prompt: 'Hva skjer med platene her, og hvordan har dalene blitt til?',
      begreper: ['riftsone', 'spredningssone', 'forkastning', 'vulkan'],
      sjekk: ['Den østlige delen av Afrika beveger seg bort fra resten.', 'Jordskorpa strekkes og blir tynnere.', 'Blokker av skorpa synker langs forkastninger og danner riftdaler.', 'Magma når overflaten noen steder. Derfor finnes det vulkaner som Kilimanjaro.'],
      fasitlag: [{ grense: ['divergent'] }],
    }, {
      prompt: 'Hvordan kan området se ut om mange millioner år? Hvor sikkert er det?',
      begreper: ['havbunnsspredning', 'Rødehavet', 'Oslofeltet'],
      sjekk: ['Fortsetter bevegelsen, kan skorpa revne helt og havet strømme inn.', 'Da dannes det ny havbunn, slik det skjer i Rødehavet nå.', 'Det er ikke sikkert. Noen rifter stopper opp, slik det skjedde i Oslofeltet.'],
    }),
    sted('rodehavet', 'Mellom Afrika og Asia', { jord: [38.5, 20, 3000000, 20, 330] }, {
      prompt: 'Beskriv det lange, smale havet. Hva legger du merke til ved kystene?',
      sjekk: ['Kystene er nesten parallelle og ville passet sammen.', 'Landet er høyt på begge sider av havet.', 'Det går en dypere renne langs midten.'],
      fasitlag: [{ tekst: 'Rødehavet', pos: [35, 50] }],
    }, {
      prompt: 'Forklar hvordan havet har blitt til.',
      begreper: ['riftsone', 'spredningssone', 'havbunnsspredning', 'magma'],
      sjekk: ['Arabia og Afrika var ett kontinent.', 'Jordskorpa ble strukket og sank inn i en rift.', 'Den revnet, og havet strømmet inn.', 'Magma stiger opp i midten og lager ny havbunn.'],
      fasitlag: [{ grense: ['divergent'], boks: [15, 20, 100, 80] }],
    }, {
      prompt: 'Tenk deg at du henter prøver av havbunnen midt i renna og nærmere kysten. Hva slags bergart venter du å finne, og hvor er den yngst?',
      begreper: ['basalt', 'havbunnsskorpe', 'midthavsrygg'],
      sjekk: ['I renna er bunnen av basalt.', 'Den er yngst i midten, der den dannes nå.', 'Den blir eldre på begge sider ut fra midten.', 'Atlanterhavet viser det samme mønsteret, men er mye eldre og bredere.'],
    }),
    sted('newzealand', 'New Zealand', { id: 'newzealand-oversikt', jord: [172, -39, 4800000] }, {
      prompt: 'Beskriv forskjellene mellom Nordøya og Sørøya, både på land og på havbunnen utenfor.',
      sjekk: ['Øst for Nordøya ligger en dyp grop.', 'Langs Sørøya går en høy fjellkjede.', 'Vestsiden av fjellkjeden følger en nesten rett linje.'],
      fasitlag: [{ tekst: 'Nordøya', pos: [70, 53] }, { tekst: 'Sørøya', pos: [58, 72] }],
    }, {
      prompt: 'Plategrensa går gjennom landet. Hva slags bevegelse er det ved Nordøya og på Sørøya?',
      begreper: ['subduksjon', 'glidegrense', 'forkastning'],
      sjekk: ['Ved Nordøya synker Stillehavsplata ned under den australske plata.', 'På Sørøya glir platene sidelengs langs Alpeforkastningen.', 'De presses også litt mot hverandre. Det løfter fjellene.'],
      fasitlag: [[56, -5, 105, 105], [0, 50, 56.5, 105]].map(boks => ({ grense: ['convergent', 'transform'], plater: 'Pacific:Australian', boks })),
    }, {
      prompt: 'Hvorfor er det aktive vulkaner på Nordøya, men ikke på Sørøya? Hvor er det fare for jordskjelv?',
      begreper: ['magma', 'mantel', 'spenning'],
      sjekk: ['Ved Nordøya kommer det vann fra den synkende plata ned i mantelen, og det dannes magma.', 'Der platene bare glir forbi hverandre, dannes det nesten ikke magma.', 'Begge øyene får kraftige jordskjelv fordi platene låser seg og bygger opp spenning.'],
    }),
    sted('japan', 'Nordøst i Japan', { jord: [142, 38, 1500000, 40, 300] }, {
      prompt: 'Beskriv havbunnen fra Stillehavet i øst og inn til land.',
      sjekk: ['Lengst øst er havbunnen dyp og nokså flat.', 'Så kommer en smal og svært dyp grop.', 'Videre inn stiger bunnen mot kysten.', 'På land går fjell parallelt med gropa.'],
      fasitlag: [{ tekst: 'Japangropa', pos: [74, 56] }],
    }, {
      prompt: 'I 2011 forskjøv havbunnen her seg flere titalls meter i et jordskjelv med magnitude 9. Forklar hva som skjedde mellom platene.',
      begreper: ['subduksjon', 'spenning', 'elastisk', 'magnitude'],
      sjekk: ['Stillehavsplata synker mot vest under Japan.', 'Platene hadde låst seg, og kanten av plata over ble bøyd.', 'Da spenningen ble for stor, glapp den og rettet seg brått ut.', 'Den utløste energien spredte seg som seismiske bølger.'],
      fasitlag: [{ grense: ['convergent'] }],
    }, {
      prompt: 'Forklar hvordan skjelvet ga en tsunami, og hvorfor bølgene ble høye først nær land.',
      begreper: ['tsunami', 'havbunn', 'bølgelengde'],
      sjekk: ['Havbunnen ble løftet og skjøv hele vannsøylen over.', 'På dypt hav er bølgene lange, lave og svært raske.', 'På grunt vann bremses de opp og blir høyere.', 'Trange bukter kan presse vannet enda høyere opp.'],
    }),
    sted('fk-skandinavia', 'Norge', { jord: [7.7, 61.5, 330000, 40, 0] }, {
      prompt: 'Beskriv forskjellen på fjellområdene i vest og i øst.',
      sjekk: ['I vest er landet høyt og kuttet opp av dype daler og fjorder.', 'Mellom dalene finnes det slake, høye flater.', 'Mot øst blir landet lavere og roligere.'],
    }, {
      prompt: 'Hvordan ble den gamle fjellkjeden i Norge til, og hvorfor er ikke fjellene like høye som Himalaya?',
      begreper: ['den kaledonske fjellkjeden', 'kollisjonssone', 'erosjon'],
      sjekk: ['For rundt 400 millioner år siden kolliderte kontinentene som Norge og Grønland var en del av.', 'Fjellkjeden kan ha vært like høy som Himalaya.', 'Kollisjonen tok slutt, og erosjon har slitt den ned.', 'I dag ligger Norge langt fra nærmeste plategrense.'],
    }, {
      prompt: 'Fjellkjeden ble slitt ned for lenge siden. Hvorfor er det likevel høye fjell og dype daler her i dag?',
      begreper: ['landheving', 'V-dal', 'U-dal', 'vidde'],
      sjekk: ['Landet ble hevet på nytt, mest i vest.', 'Elvene fikk større fall og gravde seg ned.', 'Isbreer gjorde dalene bredere og dypere.', 'Viddene er rester av den gamle, slake overflata.'],
    }),
    sted('soratlanteren', 'Sør-Atlanteren', { jord: [-14, -22, 7500000] }, {
      prompt: 'Beskriv havbunnen fra kyst til kyst. Hva er likt på begge sider?',
      sjekk: ['En lang rygg ligger omtrent midt i havet.', 'Havet er dypest mellom ryggen og kontinentene.', 'Ryggen har samme bue som kystene.', 'Mange tverrsprekker krysser ryggen.'],
      fasitlag: [{ tekst: 'Midt-Atlanterhavsryggen', pos: [66, 34] }],
    }, {
      prompt: 'Forklar hvordan ryggen blir til, og hvorfor havet er dypere lenger ut fra den.',
      begreper: ['spredningssone', 'magma', 'havbunnsskorpe', 'tetthet'],
      sjekk: ['Platene går fra hverandre, og magma stiger opp mellom dem.', 'Magmaen stivner til ny havbunnsskorpe.', 'Den nye havbunnen er varm og ligger høyt.', 'Når den flytter seg bort, blir den kaldere og tettere og synker.'],
      fasitlag: [{ grense: ['divergent', 'transform'] }],
    }, {
      prompt: 'Hvilke bevis finnes for at Sør-Amerika og Afrika har hengt sammen?',
      begreper: ['Alfred Wegener', 'fossiler', 'kontinentalsokkel', 'havbunnens alder'],
      sjekk: ['Kontinentene passer sammen, særlig langs kanten av kontinentalsoklene.', 'Fossiler av de samme landdyrene og plantene finnes på begge sider.', 'Bergarter og gamle fjellkjeder fortsetter fra det ene kontinentet til det andre.', 'Havbunnen er yngst ved ryggen og eldst ved kontinentene.'],
    }),
  ],

  ytre: [
    sted('l-karst', 'Sør-Kina', { jord: [110.49, 24.95, 14000, 60, 0] }, {
      prompt: 'Beskriv fjellene i kartet. Hva skiller dem fra en vanlig fjellkjede?',
      sjekk: ['Hundrevis av små, bratte topper står hver for seg.', 'Mellom dem er landet lavt og flatt.', 'Elva svinger mellom toppene.'],
      fasitlag: [{ tekst: 'Guilin', pos: [36, 8] }],
    }, {
      prompt: 'Berggrunnen er kalkstein. Forklar hvordan landskapet har blitt til.',
      begreper: ['kjemisk forvitring', 'karbondioksid', 'karstlandskap'],
      sjekk: ['Regnvann tar opp karbondioksid og blir svakt surt.', 'Det sure vannet løser opp kalksteinen, særlig langs sprekker.', 'Elver frakter bort det som er løst.', 'Toppene er rester som ennå ikke er løst opp.'],
    }, {
      prompt: 'I Norge finnes det grotter og jettegryter i marmor og kalkstein. Hvorfor har vi ikke slike tårn?',
      begreper: ['klima', 'nedbør', 'isbre', 'berggrunn'],
      sjekk: ['Kjemisk forvitring går raskere der det er varmt og regner mye.', 'I Norge ligger kalkstein og marmor ofte i smale soner.', 'Isbreer har slitt ned overflaten flere ganger.', 'Under bakken har grottene vært bedre beskyttet.'],
    }),
    sted('l-dyner', 'Namibia', { jord: [15.25, -24.3, 26000, 55, 0] }, {
      prompt: 'Beskriv mønsteret i terrenget. Omtrent hvor langt er det mellom ryggene?',
      sjekk: ['Lange, nesten parallelle rygger går gjennom hele kartet.', 'Det er omtrent to kilometer mellom dem.', 'Det finnes ingen elver eller innsjøer.'],
      fasitlag: [{ tekst: 'Namibørkenen', pos: [50, 9] }],
    }, {
      prompt: 'Hvilken ytre kraft har laget ryggene? Forklar hvordan.',
      begreper: ['vind', 'transport', 'avsetning', 'vegetasjon'],
      sjekk: ['Vinden tar med seg sandkorn som hopper og ruller langs bakken.', 'Korn blir liggende der vinden mister fart.', 'Haugene vokser til lange dyner.', 'Tørr sand uten planter er lett for vinden å flytte.'],
    }, {
      prompt: 'Ørkenen ligger helt ut mot Atlanterhavet. Hvorfor er det likevel så tørt?',
      begreper: ['høytrykk', 'kald havstrøm', 'kondensasjon'],
      sjekk: ['Luft synker og varmes opp i høytrykksbeltet rundt 30 grader sør.', 'En kald havstrøm går langs kysten.', 'Kald luft over havet inneholder lite vanndamp og stiger lite.', 'Derfor blir det ofte tåke, men lite regn.'],
    }),
    sted('l-vifte', 'California, USA', { jord: [-116.94, 36.17, 13000, 60, 270] }, {
      prompt: 'Beskriv overgangen fra fjellene i vest til sletta i øst. Se særlig utenfor kløftene.',
      sjekk: ['Fjellene er bratte og delt opp av trange kløfter.', 'Utenfor kløftene brer det seg ut slake vifter.', 'Tynne, grunne løp sprer seg utover viftene.', 'Bunnen av dalen er helt flat.'],
      fasitlag: [{ tekst: 'Death Valley', pos: [80, 10] }, { tekst: 'Elvevifte', pos: [58, 34] }],
    }, {
      prompt: 'Hvorfor legger vannet fra seg grus og sand akkurat her?',
      begreper: ['elvevifte', 'transport', 'avsetning', 'helling'],
      sjekk: ['Kraftige regnskyll gir flom i kløftene.', 'I de bratte kløftene renner vannet fort og kan frakte grove steiner.', 'Når terrenget flater ut, sprer vannet seg og mister fart.', 'De groveste steinene blir liggende innerst, finere materiale lenger ut.'],
    }, {
      prompt: 'Sammenlign en slik vifte med et delta.',
      begreper: ['delta', 'elvevifte', 'sortering'],
      sjekk: ['Begge blir til når vann i bevegelse mister fart og legger fra seg materiale.', 'Viften ligger på land, ved foten av en bratt skråning.', 'Deltaet bygges ut i stille vann, i en innsjø eller et hav.', 'Viften er brattere og har ofte grovere materiale.'],
    }),
    sted('l-canyon', 'Arizona, USA', { jord: [-112.1, 36.1, 22000, 60, 0] }, {
      prompt: 'Beskriv landskapet på hver side av elva og formen på dalsidene.',
      sjekk: ['Elva ligger dypt nede i en trang dal.', 'Dalsidene går ned i trinn.', 'Mange sidekløfter har skåret seg inn.', 'På toppen er landet flatt, som et platå.'],
      fasitlag: [{ tekst: 'Grand Canyon', pos: [44, 58] }],
    }, {
      prompt: 'Forklar hvordan dalen har blitt til, og hvorfor sidene har trinn.',
      begreper: ['erosjon', 'canyon', 'sedimentær bergart', 'landheving'],
      sjekk: ['Landet er blitt hevet, så elva har fått stort fall.', 'Coloradoelva har skåret seg ned gjennom vannrette berglag.', 'Harde lag blir stående som stup.', 'Mykere lag forvitrer lettere og gir slakere skråninger.'],
    }, {
      prompt: 'Hvorfor er dalen ikke U-formet, som mange daler i Norge? Hva har klimaet å si?',
      begreper: ['U-dal', 'isbre', 'forvitring'],
      sjekk: ['Her har ingen isbre gravd. Elva skjærer smalt og dypt.', 'En bre fyller hele dalen og sliter både på bunnen og sidene.', 'Klimaet er tørt, så dalsidene forvitrer sakte og holder seg bratte.'],
    }),
    sted('l-udal', 'Sveits', { jord: [7.905, 46.565, 12000, 65, 180] }, {
      prompt: 'Beskriv formen på hoveddalen. Hvor høyt munner sidedalene ut?',
      sjekk: ['Dalen er rett og har flat bunn.', 'Sidene er svært bratte.', 'Sidedalene ender høyt over bunnen av hoveddalen.'],
      fasitlag: [{ tekst: 'Lauterbrunnen', pos: [66, 28] }],
    }, {
      prompt: 'Forklar hvordan dalen har fått denne formen.',
      begreper: ['U-dal', 'plukking', 'skuring', 'isbre'],
      sjekk: ['Dalen var trolig en elvedal først.', 'Under istidene fylte en bre hele dalen.', 'Breen plukket løs stein og skurte mot bunnen og sidene.', 'Løsmasser har senere fylt bunnen og gjort den flat.'],
    }, {
      prompt: 'Dalen er kjent for sine mange fosser. Hvordan henger det sammen med breene?',
      begreper: ['hengende dal', 'sidebre', 'erosjon'],
      sjekk: ['Breen i hoveddalen var tykk og gravde dypt.', 'Sidebreene var mindre og gravde ikke like dypt.', 'Da isen smeltet, ble sidedalene hengende oppe i dalsiden.', 'Elvene faller derfor rett ned i hoveddalen.'],
    }),
    sted('l-morene', 'Nord-Italia', { jord: [10.72, 45.42, 45000, 50, 0] }, {
      prompt: 'Beskriv terrenget rundt sørenden av innsjøen.',
      sjekk: ['Flere buede rygger ligger utenfor hverandre.', 'Ryggene ligger som en krans rundt innsjøen.', 'Utenfor ryggene er landet flatt.'],
      fasitlag: [{ tekst: 'Gardasjøen', pos: [35, 18] }, { tekst: 'Endemorener', pos: [36, 74] }],
    }, {
      prompt: 'Hva har laget ryggene? Forklar hvorfor det er flere av dem.',
      begreper: ['endemorene', 'brefront', 'istidsperiode'],
      sjekk: ['Ryggene er endemorener fra en stor dalbre.', 'Breen fraktet stein og grus fra Alpene og la det igjen ved fronten.', 'Hver rygg viser et sted der brefronten sto stille en stund.', 'De innerste er yngst, fordi breen trakk seg tilbake.'],
    }, {
      prompt: 'Sammenlign ryggene med Raet i Norge. Hva er likt, og hva er forskjellig?',
      begreper: ['Raet', 'innlandsis', 'dalbre', 'marin grense'],
      sjekk: ['Begge er endemorener og viser hvor iskanten har ligget.', 'Raet ble laget av en innlandsis og er mye lengre.', 'Bueformen her kommer av at én bretunge fløt ut på sletta.', 'Store deler av Raet ble dannet i havet. Det ble ikke disse ryggene.'],
    }),
    sted('l-delta', 'Ringerike', { jord: [10.30, 60.215, 8000, 60, 0] }, {
      prompt: 'Beskriv den store flata midt i kartet og kantene rundt den.',
      sjekk: ['Flata er stor og nesten helt jevn.', 'Den ligger høyt over elva.', 'Kantene er bratte, og det er kløfter i sørvest.', 'Små groper finnes nordøst på flata.'],
      fasitlag: [{ tekst: 'Eggemoen', pos: [55, 42] }],
    }, {
      prompt: 'Flata består av sand og grus. Hvordan kan den ha blitt til?',
      begreper: ['isfrontdelta', 'breelv', 'landheving', 'marin grense'],
      sjekk: ['Iskanten lå her mot slutten av istida.', 'Breelver førte sand og grus ut i havet.', 'Materialet bygde seg opp til havflaten. Derfor er toppen flat.', 'Etterpå hevet landet seg, og elva skar seg ned.'],
    }, {
      prompt: 'Hva kan høyden på flata fortelle oss? Og hva kan slike områder brukes til?',
      begreper: ['marin grense', 'grunnvann', 'løsmasser'],
      sjekk: ['Toppen viser omtrent hvor høyt havet sto da deltaet ble dannet.', 'Sand og grus brukes i betong og veier.', 'Sanda renser og lagrer vann, så her kan det finnes godt grunnvann.', 'Den flate og tørre bakken er lett å bygge på.'],
    }),
    sted('geirangerkart', 'Vestlandet', { jord: [7.08, 62.1, 30000, 55, 0] }, {
      prompt: 'Beskriv fjorden og landskapet rundt.',
      sjekk: ['Fjorden er smal og svinger mellom høye fjell.', 'Fjellsidene er svært bratte og går rett ned i vannet.', 'Sidedaler munner ut både ved fjorden og høyere oppe.', 'I fjellene ligger det breer og små innsjøer.'],
      fasitlag: [{ tekst: 'Geirangerfjorden', pos: [52, 60] }, { tekst: 'Storfjorden', pos: [23, 33] }],
    }, {
      prompt: 'Forklar hvordan fjorden har blitt til.',
      begreper: ['U-dal', 'plukking', 'skuring', 'terskel'],
      sjekk: ['Elver laget daler før istidene.', 'Isbreer fylte dalene og gravde dem brede og dype, langt under havnivå.', 'Da isen smeltet, strømmet havet inn.', 'Ute mot kysten ble breen tynnere og gravde mindre. Der ble det en terskel.'],
    }, {
      prompt: 'Ett av fjellpartiene ved fjorden overvåkes døgnet rundt. Hva kan skje her, og hvem er i fare?',
      begreper: ['fjellskred', 'frostforvitring', 'flodbølge'],
      sjekk: ['En stor del av fjellsiden kan rase ut i fjorden.', 'Raset kan lage en flodbølge som treffer flere bygder, også langt unna.', 'Målinger av bevegelsen gjør det mulig å varsle og evakuere.', 'I Tafjord i 1934 døde 40 mennesker etter et slikt fjellskred.'],
      fasitlag: [{ sirkel: [...p('geirangerkart', 6.99, 62.18), 1.6] }, { tekst: 'Åkneset', pos: [p('geirangerkart', 6.99, 62.18)[0] - 10, p('geirangerkart', 6.99, 62.18)[1] - 6] }],
    }),
    sted('mississippi', 'Sør i USA', { jord: [-91.15, 33.25, 46000] }, {
      prompt: 'Beskriv elva og sletta rundt den.',
      sjekk: ['Elva går i store svinger.', 'Buede innsjøer ligger ved siden av elva.', 'Mange tørre, buede spor viser gamle elveløp.', 'Sletta er nesten helt flat.'],
      fasitlag: [{ tekst: 'Mississippi', pos: [66, 74] }, { tekst: 'Kroksjø', pos: [26, 25] }],
    }, {
      prompt: 'Forklar hvordan svingene flytter seg, og hvordan en kroksjø blir til.',
      begreper: ['meander', 'yttersving', 'innersving', 'erosjon', 'avsetning'],
      sjekk: ['Vannet går raskest i yttersvingen og graver der.', 'I innersvingen går det sakte, og sand blir avsatt.', 'Svingene blir større til bare en smal landtunge skiller to løp.', 'Under en flom bryter elva gjennom. Den gamle svingen blir en kroksjø.'],
    }, {
      prompt: 'Langs elva er det bygd lange flomvoller. Hva er fordelene og ulempene?',
      begreper: ['elveslette', 'flom', 'sedimenter'],
      sjekk: ['Vollene beskytter byer og jordbruk mot vanlige flommer.', 'Elva får mindre plass, så vannet kan stige høyere andre steder.', 'Sletta får ikke lenger nytt næringsrikt slam.', 'Hvis en voll ryker, kan skadene bli svært store.'],
    }),
    sted('gardermoen', 'Romerike', { jord: [11.1, 60.17, 26000, 30, 0], maksZoom: 6 }, {
      prompt: 'Sammenlign den lyse sletta midt i kartet med det grønne området i sørvest.',
      sjekk: ['Sletta er jevn og ligger høyest av de to.', 'Området i sørvest er fullt av smale, forgreinede kløfter.', 'Nordøst på sletta ligger det små innsjøer i groper.'],
      fasitlag: [{ tekst: 'Gardermoen', pos: [45, 36] }, { tekst: 'Raviner', pos: [40, 62] }],
    }, {
      prompt: 'Sletta er av sand og grus, mens kløftene ligger i leire. Hvordan kan begge deler komme fra den samme isen?',
      begreper: ['breelv', 'isfrontdelta', 'marin leire', 'raviner', 'landheving'],
      sjekk: ['Breelver førte løsmasser ut i havet foran iskanten.', 'Sand og grus la seg igjen med en gang og bygde et delta.', 'Leirpartiklene svevde lenger ut og sank i dypt, stille vann.', 'Etter landhevingen har bekker gravd raviner i leira.'],
    }, {
      prompt: 'I slike leirområder kan det gå kvikkleireskred. Hvorfor blir leira ustabil, og hva kan utløse et skred?',
      begreper: ['kvikkleire', 'saltvann', 'grunnvann', 'marin grense'],
      sjekk: ['Leira ble avsatt i saltvann, og saltet holder kornene sammen.', 'Etter landhevingen har ferskvann vasket ut mye av saltet.', 'Da kan leira kollapse og bli flytende hvis den forstyrres.', 'Bekker som graver, tung fylling eller gravearbeid kan utløse skredet.'],
    }),
    sted('hurrungane', 'Jotunheimen', { jord: [7.88, 61.45, 17000, 62, 20], maksZoom: 6 }, {
      prompt: 'Finn eksempler på spisse topper, smale rygger og skålformede groper. Hva heter landformene?',
      sjekk: ['Spisse topper kalles tinder.', 'Smale rygger mellom to breer kalles egger.', 'Skålformede groper kalles botner. Noen har en liten sjø i bunnen.'],
      fasitlag: [{ tekst: 'Tind', pos: [44.3, 36] }, { tekst: 'Botn', pos: [28, 36] }, { tekst: 'Egg', pos: [64, 37] }],
    }, {
      prompt: 'Forklar hvordan små breer kan lage både botner, egger og tinder.',
      begreper: ['botn', 'plukking', 'frostforvitring', 'botnbre'],
      sjekk: ['Snø samler seg i en grop og blir til is.', 'Breen glir og graver gropa dypere til en botn.', 'Når botner graver seg mot hverandre, blir det en egg mellom dem.', 'Graver de fra tre eller flere sider, blir en tind stående igjen.'],
    }, {
      prompt: 'Mange fjell på Østlandet er runde, mens disse er spisse. Hva kan ha gjort forskjellen?',
      begreper: ['innlandsis', 'nunatak', 'botnbre', 'berggrunn'],
      sjekk: ['Østlandet var dekket av tykk innlandsis som gled over toppene.', 'De høyeste toppene her kan ha stukket opp av isen i perioder.', 'Botnbreer har arbeidet her lenge, også når innlandsisen var borte.', 'Berggrunnen i Jotunheimen er hard og tåler bratte former.'],
    }),
    { ...sted('s-zermatt', 'Grensa mellom Sveits og Italia', {
      bilde: 'matterhorn', bildeAlt: 'Utsikt mot en spiss, pyramideformet topp med breer foran.', alt: 'Satellittkart over området rundt toppen.', jord: [7.66, 45.976, 9000, 68, 262],
      lag: [{ blikk: [...p('s-zermatt', 7.785, 45.984), 262, 72] }],
    }, {
      prompt: 'Den gule viften viser hvor bildet er tatt fra, og hvilken vei du ser. Finn toppen i kartet, og beskriv formen.',
      sjekk: ['Toppen har form som en pyramide med flere bratte sider.', 'Smale egger går ut fra toppen.', 'Det ligger breer rundt den.'],
      fasitlag: [{ sirkel: [...p('s-zermatt', 7.6585, 45.9764), 2.4] }, { tekst: 'Matterhorn', pos: [p('s-zermatt', 7.6585, 45.9764)[0], p('s-zermatt', 7.6585, 45.9764)[1] - 9] }],
    }, {
      prompt: 'Hva har formet toppen? Både indre og ytre krefter har vært med.',
      begreper: ['tind', 'botn', 'frostforvitring', 'fjellkjedefolding'],
      sjekk: ['Afrika og Europa kolliderte og løftet Alpene.', 'Breer har gravd botner på flere sider av fjellet.', 'Eggene mellom botnene møtes i en tind.', 'Frostforvitring løsner stein og holder sidene bratte.'],
    }, {
      prompt: 'Breene i Alpene minker. Hvilke spor blir igjen i landskapet, og hva betyr det for folk i dalene?',
      begreper: ['morene', 'skuringsstriper', 'smeltevann', 'skred'],
      sjekk: ['Morener viser hvor stor breen har vært.', 'Fjellet som kommer fram, har skuringsstriper og rundsva.', 'Først kan det bli mer smeltevann, senere mindre om sommeren. Det påvirker vannkraft og jordbruk.', 'Ustabile dalsider og brattere breer kan gi flere skred.'],
    }) },
  ],
};
