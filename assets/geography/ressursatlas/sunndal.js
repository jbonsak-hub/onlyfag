// Kildene er knyttet til steget der eleven bruker opplysningene.
const ship=['Statens havarikommisjon · Federal Kivalina, særlig avsnitt 1.7.1','https://havarikommisjonen.no/Sjofart/Avgitte-rapporter/2010-01?attach=1&pid=SHT-Report-ReportFile#page=27'];
const delta=['NGU · Løsmasser og landskap i Sunndal','https://static.ngu.no/upload/Publikasjoner/Rapporter/2017/2017_007.pdf#page=14'];
const port=['Sunndal kommune · Skipstrafikk ved verket','https://www.sunndal.kommune.no/_f/p1/idb91b0f9-cf02-4163-ac95-25f061133598/20200510_planbeskrivelse-til-vedtatt-plan.pdf#page=5'];
const history=['NVE · Landsverneplan Statkraft, Aura','https://publikasjoner.nve.no/oppdragsrapportA/2010/oppdragsrapportA2010_04.pdf#page=25'];
const dam=['NVE · Aursjødammen, høyder og volum','https://www.nve.no/om-nve/nves-listefoerte-kulturminner/dammer/aursjoedammen/'];
const scheme=['Statkraft · Aura og vannveiene','https://www.statkraft.no/kraftproduksjon/kraftverk/aura-vannkraftverk/'];
const plants=['Aura','Osbu'].map((name,i)=>['NVE · '+name+' kraftverk','https://www.nve.no/energi/energisystem/vannkraft/vannkraftverk/?id='+[9,322][i]]);
const output=['aura','osbu'].map(name=>['Statkraft · '+(name==='aura'?'Aura':'Osbu'),'https://www.statkraft.no/kraftproduksjon/kraftverk/'+name+'-vannkraftverk/']);
const grid=['Statnett · Kraftuttak i Midt-Norge, 2026','https://www.statnett.no/globalassets/om-statnett/nyheter-og-pressemeldinger/nyhetsarkiv-2026/utredning-av-tiltak-for-okt-forbruk-i-no3.pdf#page=11'];
const nature=['NVE · Miljøvilkår for Aura, vedtak i 2021','https://www.nve.no/konsesjon/konsesjonssaker/konsesjonssak?id=4524&type=V'];
const hydro=['Hydro · Verket, forskningsmiljøet og Hycast','https://www.hydro.com/no/global/om-hydro/hydro-worldwide/europe/norway/sunndal/'];
const asv=['Hydro · Årdal og Sunndal Verk og Hydro i 1986','https://www.hydro.com/no/global/om-hydro/var-historie/1978-1990/1986-hydro--asv--en-sterk-legering/'];
const original=['NVE · Årsmelding 1954–55, kraft til industrien','https://publikasjoner.nve.no/aarsmelding/aarsmelding1954-55.pdf#page=66'];
const town=(mapTitle,...pins)=>({area:'town',mapTitle,pins});
const region=(mapTitle,pins,water=[])=>({area:'region',mapTitle,pins,water});
const path=['overforing','osbu','tunnel','utlop'];
const chain=['aursjoen','osbuvatn','holbuvatnet','aura'];
export const sunndal={
 title:'Hvorfor Sunndalsøra?',tag:'Norsk industri',
 intro:'Finn tomta, følg vannet gjennom fjellet og prøv å holde et aluminiumsverk i gang om vinteren.',
 steps:[
 {
   title:'Du skal plassere et smelteverk',
   text:'Et skip i Brasil skulle til Karmøy med 35 700 tonn aluminiumoksid. Før avreise fikk kapteinen beskjed om å gå til Sunndalsøra, langt inne i en fjord. Begge steder har smelteverk som gjør pulveret om til aluminium.',
   q:'Skriv din første teori. Hvorfor frakte pulveret så langt inn i landet?',
   deep:'Dette skjedde med Federal Kivalina i 2008. Skipet gikk på grunn på vei til Sunndalsøra. Vi bruker den planlagte leveransen til å undersøke hva som gjør stedet egnet for industri. Hvilken havn ett skip får ordre om å gå til, er en annen beslutning enn hvor man bygger et verk. Ta vare på teorien din til siste steg.',
   layer:'base',mapTitle:'To norske aluminiumsverk',focus:[6.9,61,12],
   labels:[[5.34,59.26,'Karmøy'],[8.553,62.68,'Sunndalsøra','#b94611']],
   note:'Federal Kivalina · planlagt leveranse i 2008',source:[ship,hydro]
 },
 {
   title:'En tomt mellom fjellene',
   text:'Fjorden lar store skip nå helt inn til en uvanlig flat tomt. Finn Driva på kartet. Der elva møter fjorden, avtar farten. Sand og grus blir liggende og bygger over tid opp et delta.',
   q:'Tenk deg samme fjord uten deltaet. Hvilke deler av fabrikken blir vanskeligere å få plass til?',
   deep:'Se etter de lange, parallelle hallene og plassen mellom dem og kaia. En fabrikk trenger også lager, veier og plass til å vokse. Langs en bratt fjordside kan det kreve store sprengningsarbeider eller utfylling i sjøen. Flatt elveland kan samtidig være utsatt for flom. En ingeniør må undersøke både grunnforhold og flomfare før bygging.',
   ...town('Der Driva møter fjorden','hydro','driva','fjord'),source:[delta,hydro]
 },
 {
   title:'Ett skip eller hvor mange lass?',
   text:'På elvesletta er det kort vei fra kai til lager og produksjonshaller. Verket kan også sende metall ut med skip. Tenk deg at hele lasten fra Brasil i stedet måtte kjøres fra en havn lenger ute.',
   q:'Hver bil tar 30 tonn. Hvor mange fulle lass krever 35 700 tonn, og hva betyr det for valg av tomt?',
   choices:['119','1 190','11 900'],
   deep:'Det er aluminiumoksid skipet frakter. Bauxitten er allerede bearbeidet i Brasil. Regn med 30 tonn last per tur, uten å ta med bilens egen vekt. Det er en forutsetning i eksempelet. Antall turer sier noe om veibehov og trafikk, men for å sammenligne utslipp trenger du også avstand, drivstoff og informasjon om returlast.',
   ...town('Fra skip til fabrikk','kai','hydro','tettsted'),note:'Skipets last · avrundet til 35 700 tonn',source:[ship,port]
 },
 {
   title:'En dyp fjord er bare starten',
   text:'35 700 delt på 30 gir 1 190 lass. En egen kai sparer mye trafikk. Men skipet stakk 10,7 meter ned i vannet. I 2008 var grensen ved kaia 9,3 meter. Lenger ute var det dypere.',
   q:'Hvordan kunne man få skipet helt inntil kaia uten å grave ut sjøbunnen?',
   deep:'Dypgang er avstanden fra vannflaten til det laveste punktet på skipet. Dybden i fjorden og tillatt dypgang helt inntil kai er to ulike ting. Det er den grunneste delen av en transportvei som kan avgjøre hvor stort lass man får fram. Tallene her gjelder planleggingen i 2008.',
   ...town('Hydrokaia · 2008','kai','fjord'),
   bars:[['Lastet skip',10.7,'m'],['Tillatt ved kai',9.3,'m']],note:'Dypgang i 2008',source:ship
 },
 {
   title:'Det som må komme hele døgnet',
   text:'Planen var å holde skipet noen meter fra kaia mens de losset den første delen. Da ville skipet flyte høyere. Pulver kan vente på et lager. Elektrolysen som skiller ut metallet, trenger derimot strøm hele døgnet.',
   q:'Se på fjellene sør for verket. Hva kan vi lagre der for å ha strøm også når elvene går små?',
   deep:'I et elektrolysekar driver strømmen reaksjonen som frigjør aluminium fra oksygen. Den bidrar også til å holde blandingen varm. Ved langvarig strømbrudd kan smelten størkne. En langsiktig kraftavtale kan gi en mer forutsigbar pris, mens kraftverk og ledninger må klare den fysiske leveransen.',
   ...region('Fra fjord til høyfjell',['hydro','holbuvatnet','osbuvatn','aursjoen']),
   source:[ship,scheme,['Hydro · Aluminiumoksid og elektrolyse','https://www.hydro.com/en-CA/global/aluminium/products/bauxite--alumina/']]
 },
 {
   title:'Tre innsjøer ble ett magasin',
   text:'Vi kan spare smeltevann. En dam hevet vannet så Aursjøen, Grynningen og Gautsjøen hang sammen. De lave områdene mellom fjellsidene ga plass til et magasin på 561 millioner kubikkmeter.',
   q:'Se på omrisset av Aursjøen. Hvorfor kan en dam i én ende holde tilbake så mye vann?',
   deep:'Fjellsidene danner mesteparten av veggene i reservoaret. Dammen stenger utløpet. Ved Aursjøen kan vannstanden variere med omtrent 28 meter. Over en stor flate gir selv én meter mye vann. Hvis et vann har et areal på 1 km², tilsvarer én meter omtrent én million m³. I et ekte magasin endrer arealet seg når vannet synker.',
   ...region('Aursjømagasinet',['dam','aursjoen','gryn','gaut']),
   note:'Aursjødammen · 40 m høy og 1 060 m lang',source:[dam,scheme]
 },
 {
   title:'Vannet tar en ny vei',
   text:'Fjellsidene holder vannet på plass. Opprinnelig rant vann fra Aursjøen mot Eikesdalen. Følg den stiplede linjen mot Osbuvatnet. En omtrent fem kilometer lang tunnel leder vannet over til et annet vassdrag.',
   q:'Finn Holbuvatnet og Aura kraftverk. Hva er fordelen med at tunnelen ender helt nede ved fjorden?',
   deep:'Et vannskille er grensen mellom områder som drenerer i forskjellige retninger. En tunnel kan krysse dette skillet. Fra Osbuvatnet kan vannet først gå gjennom Osbu kraftverk til Holbuvatnet. Derfra følger en om lag 16 km lang tunnel før vannet går ned til turbinene i Aura. Linjene på kartet viser utvalgte strekninger i fjell. I innsjøene renner vannet videre mellom strekningene.',
   ...region('Følg vannet nordover',[...chain,'eikesdalen'],path),source:[scheme,output[1]]
 },
 {
   title:'Samme vann, to kraftverk',
   text:'Jo lenger vannet faller, desto mer energi kan vi hente ut. Velg først Osbu og så Aura i figuren. Begge får bruke den samme kubikkmeteren vann. Velg «Begge» for å se hva de får ut til sammen.',
   q:'Hvor mange ganger så mye strøm gir vannet i Aura som i Osbu? Hva i terrenget forklarer forskjellen?',
   deep:'En kubikkmeter er 1 000 liter. I en turbin setter vannet et hjul i bevegelse. En generator gjør bevegelsen om til elektrisk energi. Figuren viser brutto fallhøyde, altså høydeforskjellen før tap. Energien per kubikkmeter er beregnet med NVEs energiekvivalenter. Tall for netto fallhøyde kan være lavere fordi vannet møter motstand på veien.',
   sim:'fall',source:[...plants,scheme]
 },
 {
   title:'Kan du spare nok til vinteren?',
   text:'Aura gir rundt 14 ganger så mye strøm per kubikkmeter som Osbu. Men mye av vannet kommer om våren. I modellen kommer 80 millioner m³ om våren og 20 om vinteren. Prøv begge valgene for ledig plass.',
   q:'Kan du få like mye strøm i begge årstider? Hvor mye vann må du spare, og hva skjer med summen?',
   deep:'I dette forsøket er året delt i to like lange perioder. Glideren styrer hvor mye av vårvannet du flytter til vinteren. Vi bruker energiutbyttet i Aura. En GWh er en million kWh. Vi ser bort fra fordamping, flomtap, variasjon i fallhøyde og begrensninger i turbinene. Vannmengdene er et regneeksempel. De er ikke målinger fra Sunndal.',
   sim:'lager',source:[plants[0],dam]
 },
 {
   title:'Lagerplass gir valgfrihet',
   text:'Sparer du 30 millioner m³, får du 50 i hver periode. Med bare 20 ledig går det ikke. Summen er uansett 175,1 GWh i modellen. Magasinet lar deg velge når du vil bruke vannet.',
   q:'Stortinget ville bygge ut Aura i 1947. Hva tror du skjedde med planen da et smelteverk ble vedtatt i 1951?',
   choices:['Mindre kraftverk','Uendret','Større kraftverk'],
   deep:'I virkeligheten kan et magasin også hindre at flomvann går forbi turbinene. Da kan det øke årsproduksjonen. I tørre år kan magasinet bli stående nesten tomt selv om det er stort. For en fabrikk som trenger jevn strøm, har derfor både tilsig, lagringsplass og tilgang til strøm fra andre anlegg verdi.',
   ...region('Vann fra flere daler',['aursjoen','osbuvatn','aura'],[...path,'takrenne']),
   bars:[['Vår',50,'mill. m³'],['Vinter',50,'mill. m³']],note:'Modellen · når du sparer 30 mill. m³',source:[scheme,history]
 },
 {
   title:'Verket endret kraftverket',
   text:'Stortinget hadde planlagt 120 MW til strømforsyning i regionen. Da aluminiumsverket ble vedtatt, ble Aura utvidet til 290 MW. Inne i fjellet måtte de bygge enda en hall til maskinene.',
   q:'Hvilke to forklaringer kan du nå gi på at kraftverket og smelteverket ligger så nær hverandre?',
   deep:'MW betyr megawatt og måler effekt, altså hvor mye energi som leveres per sekund. En kort vei mellom kraftverk og fabrikk reduserte behovet for nye, lange kraftledninger. Staten kunne samtidig regne med en stor kunde til den nye strømmen. I 1953 kom de første maskinene i Aura i drift. Årdal og Sunndal Verk startet aluminiumsproduksjonen i 1954. I 1986 ble selskapet slått sammen med Hydro. Navnet Hydro på kartet viser hvem som driver verket i dag.',
   ...town('Kraft og industri i samme dal','aura','hydro','driva'),
   bars:[['Plan i 1947',120,'MW'],['Utvidet plan',290,'MW']],note:'Aura · planlagt effekt',source:[history,original,asv]
 },
 {
   title:'Er et fullt magasin nok?',
   text:'Kraftmulighetene trakk industrien hit. Industrien ga staten grunn til å bygge mer kraft. I dag er strømuttaket ved verket omtrent 700 MW. Tenk deg at Aura og Osbu går for fullt og gir alt til fabrikken.',
   q:'Hvor mange MW mangler? Kan et enda større vannmagasin alene tette gapet?',
   deep:'Legg sammen effekten fra de to kraftverkene før du sammenligner med fabrikkens uttak. Tenk på en full vanntank med et smalt rør. Selv en stor tank har en grense for hvor raskt vannet kan komme ut. Her har både tunnelene, turbinene og generatorene grenser. Statnetts tall for uttak er avrundet. Det faktiske uttaket vil variere.',
   ...region('Kraftverkene og fabrikken',['hydro','aura','osbu','osbuvatn'],['tunnel','osbu']),
   bars:[['Hydro · ca.',700,'MW'],['Aura',290,'MW'],['Osbu',20,'MW']],note:'Fabrikkens uttak og maksimal effekt fra kraftverkene',source:[grid,...output]
 },
 {
   title:'Hvor kommer resten fra?',
   text:'290 + 20 gir 310 MW. Da mangler omtrent 390 MW, selv med fulle magasiner. Flere kubikkmeter kan holde turbinene i gang lenger. For å få nok effekt samtidig trenger verket også kraft fra resten av nettet.',
   q:'En annen havn tilbyr like god strømtilgang i dag. Hva måtte Hydro ha bygd opp på nytt ved en flytting?',
   deep:'Regnestykket er en tankeøvelse. Det forteller ikke hvilke anlegg Hydro faktisk kjøper strøm fra. Strøm går gjennom et felles nett, og ledningene må tåle belastningen. Da de første hallene ble reist, var nærhet til kraftverket særlig verdifull. Et sterkere nett gir flere mulige steder, men ledig kapasitet akkurat ved tomta er fortsatt avgjørende.',
   ...town('En del av et større strømnett','aura','hydro','tettsted'),
   bars:[['To kraftverk',310,'MW'],['Fra andre',390,'MW']],note:'Tenkt fordeling ved 700 MW uttak',source:[grid,...output,history]
 },
 {
   title:'Det som vokser rundt verket',
   text:'En ny tomt trenger kai, haller og kabler. Men hvem skal få alt til å virke? På Sunndalsøra ligger også et forskningsmiljø og Hycast, som utvikler utstyr til støperier. Her kan folk prøve ut ideer sammen.',
   q:'Tenk på landskapet i fjellet. Hvem kan tape på utbyggingen selv om arbeidsplassene ligger nede ved fjorden?',
   deep:'Når bedrifter får fordeler av å ligge nær hverandre, kaller vi det samlokaliseringsfordeler. En lokal leverandør kan se en feil på nært hold, endre utstyret og prøve igjen i fabrikken. Kunnskapen bygges opp over tid. Verket kan i dag produsere om lag 400 000 tonn nytt aluminium i året. Kapasitet er det anlegget kan klare, mens produksjonen er det som faktisk blir laget.',
   ...town('Arbeidsplass og lokalsamfunn','hydro','tettsted','kai'),
   note:'Hydro Sunndal · kapasitet på 400 000 tonn primæraluminium i året',source:hydro
 },
 {
   title:'Et magasin i veien',
   text:'Da vannet steg, havnet gamle trekkruter for villrein under vann. Reinen fikk dårligere tilgang til beite. Når vann går i tunnel mot Sunndalsøra, blir det dessuten mindre igjen i elva Aura mot Eikesdalen.',
   q:'Kommunene ville sikre mer vann til laks og sjøørret i Aura. Hva må veies mot et slikt krav?',
   deep:'Legg merke til at elva Aura og Aura kraftverk ligger på hver sin side av vannskillet. I 2021 ble det opprettet et villreinfond på ti millioner kroner til undersøkelser og tiltak. Et fond kan betale for ny kunnskap. Det gir ikke automatisk reinen en ny rute. Hvilke data om dyras bevegelser ville du ønsket før og etter et tiltak?',
   ...region('Vann som skifter retning',['elv','dam','aursjoen','aura','osbuvatn'],path),source:[nature,scheme]
 },
 {
   title:'Ville du valgt samme sted?',
   text:'Mer vann i elva kunne hjulpet fisken, men gitt mindre kraft. I 2021 ble det ikke satt krav om en minste vannføring. Et annet mulig tiltak var å legge ut grus som laks kan gyte i.',
   revisit:1,
   q:'Bruk to kartfunn, ett tall og ett motargument. Hva talte for Sunndalsøra i 1951, og hva teller mest nå?',
   deep:'Prøv å skille mellom å plassere en helt ny fabrikk og å videreutvikle en som allerede står der. I det første tilfellet kan du sammenligne flere havner, tomter og strømnett. I det andre må du også vurdere eksisterende investeringer og fagmiljøer. La en medelev representere kommunen, en annen fabrikken og en tredje naturinteressene. Hvilken ny opplysning kunne endret standpunktet deres?',
   ...region('Fra høyfjell til industristed',['hydro','aursjoen','holbuvatnet','aura'],path),
   source:[nature,history,grid,hydro]
 }
 ].map(s=>({layer:'base',...s}))
};