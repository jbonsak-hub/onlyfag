// In teaching mode a step points at an existing layer, route or passage.
// Additional coordinates are reference locations, not precise field boundaries.
export const stories=[
{title:'Fra regnskog til norsk aluminium',tag:'Lokalisering',steps:[
 ['bauxitt','Hvor starter en brusboks?','Bauxitt er en bergart rik på aluminium. Finn Brasil og sammenlign med Guinea. Hvilken rolle spiller kraftig kjemisk forvitring i tropene?','BRA'],
 ['bauxitt@','Gjennom regnskogen i rør','Ved Paragominas knuses malmen og blandes med vann. Følg den til raffineriet Alunorte. Hva vinner man på å fjerne deler av bergarten før sjøreisen?'],
 ['alumina@','Det hvite pulveret','Seilasen til Karmøy er dokumentert. Hvor ville du lagt smelteverket hvis du selv kunne velge mellom Brasil og Norge?'],
 ['mix','Strømmen avgjør','I elektrolysecellene skiller elektrisk strøm aluminium fra oksygen. Fjorder gir havner, og høydeforskjeller og nedbør gir vannkraft. Se på kraftmiksen i Norge.','NOR'],
 ['aluminium','Hvem får hva?','Sammenlign med bauxittkartet. Hvor blir naturinngrep, avfall og inntekter igjen? Hva endres om vi smelter om brukte bokser?','NOR']
]},
{title:'Når Hormuz blir trangt',tag:'Energisikkerhet',steps:[
 ['saudi-kina@','To sund på én reise','Følg råoljen til Kina. Hvor kan en forstyrrelse berøre mange skip på én gang?'],
 ['hormuz@','Et fall i oljestrømmen','Sammenlign siste kvartal i 2025 med andre kvartal i 2026. Hvor mange millioner fat per døgn skiller dem? Hvorfor kan dette også påvirke Norge?'],
 ['fujairah@','En utvei på land','Se hvor oljen lastes om bord. Hva har et rør til denne kysten å si for risikoen? Hva begrenser hvor mye som kan flyttes?'],
 ['malakka@','Videre østover','Hvilke omveier er mulige sør for Malakka? Husk at samme oljelast kan telles i flere sund.']
]},
{title:'Suez eller rundt Afrika?',tag:'Globalisering',steps:[
 ['konteiner-suez@','Én vare, mange grenser','Følg et containerskip fra Kina til Nederland. Hvorfor er Bab al-Mandab viktig selv om selve Suezkanalen er åpen?'],
 ['konteiner-kapp@','Ti døgn ekstra','Sammenlign de to rutene. Hva skjer med antall skip som må være i drift for å levere like ofte når reisetiden øker?'],
 ['IS.SHP.GOOD.TU','Verdien av en havn','Finn Singapore. Hvorfor kan en liten øystat håndtere mer last enn et stort land?','SGP']
]},
{title:'Ren strøm, fossil økonomi?',tag:'Energi og klima',steps:[
 ['renewables_share_elec','Nesten bare fornybart','Les av andelen fornybar strøm i Norge. Gjett så hva andelen fossilt blir når vi teller all energibruk.','NOR'],
 ['fossil_share_energy','Mer enn stikkontakten','Hvor i samfunnet forbrennes det fortsatt olje og gass? Se på transport og industri. Hold samme årstall i tankene.','NOR'],
 ['gas_production','Bruke eller selge?','Sammenlign gassproduksjonen med det innenlandske forbruket. Hvor havner resten?','NOR'],
 ['langeled@','Hvor telles utslippene?','Følg gassen til Storbritannia. Hvilket land fører utslippene fra selve forbrenningen i et territorielt klimaregnskap?']
]},
{title:'En elv, flere land',tag:'Nilen',steps:[
 ['hydro_electricity','Vannkraft i Etiopia','Renessansedammen på Den blå Nilen utnytter vannets fallhøyde. Turbinene slipper vannet videre. Hvorfor kan likevel tidspunktet være viktig?', 'ETH',[35.09,11.22],'https://science.nasa.gov/photojournal/grand-ethiopian-renaissance-dam/','NASA · Renessansedammen'],
 ['ER.H2O.INTR.PC','Vannet kommer utenfra','I Egypt faller det lite regn. Hvorfor fremstår landet så vannfattig når Nilen renner gjennom det? Les hva kartlaget måler.','EGY',[32.88,23.97],'https://science.nasa.gov/earth/earth-observatory/aswan-high-dam-85992/','NASA · Aswandammen'],
 ['ER.H2O.FWST.ZS','Hvem får vann i tørkeår?','Fordel rollene mellom en egyptisk bonde, et etiopisk kraftselskap og myndighetene i Sudan. Hvilken avtale kan alle leve med?','SDN']
]},
{title:'Hvem bestemmer over arealet?',tag:'Norske konflikter',steps:[
 ['wind_electricity','Fosen · vind og rein','Vindkraftverkene gir strøm. Veier, turbiner og aktivitet kan redusere bruken av vinterbeite. Hvorfor kan ikke alle beitearealer byttes ut med like mange kvadratkilometer et annet sted?','NOR',[10.37,63.87],'https://www.regjeringen.no/no/tema/mat-fiske-og-landbruk/reindrift/tidslinje-regjeringens-arbeid-med-tilleggsareal-for-fosen-reinbeitedistrikt/id3151844/','Regjeringen · Fosen'],
 ['hydro_electricity','Alta · elva og kraftverket','Kampen om Alta–Kautokeinovassdraget handlet om kraft, naturvern og samiske rettigheter. Hva kan gå tapt selv om deler av et vassdrag skånes?','NOR',[23.82,69.58],'https://www.nve.no/om-nve/nves-listefoerte-kulturminner/kraftverk/alta/','NVE · Alta'],
 ['ER.FSH.CAPT.MT','Lofoten · verdier i havet','Veier muligheten for oljeinntekter opp for risikoen for fiskeri, natur og reiseliv? Hvem kan få gevinsten, og hvem bærer risikoen?','NOR',[14.56,68.15]],
 ['ER.FSH.AQUA.MT','Havbruk langs kysten','Havbruk gir eksport og arbeid. Ta med lakselus, rømming og villfisk i vurderingen. Foreslå ett tiltak og undersøk hvem som betaler for det.','NOR',[8.83,63.72],'https://www.hi.no/templates/reporteditor/report-pdf?id=112322&nc=5312370998','Havforskningsinstituttet · Risikorapport 2026']
]},
{title:'Jord, skog og levebrød',tag:'Næringsstruktur',steps:[
 ['AG.LND.ARBL.ZS','Hvor ligger åkrene?','Se på Danmark, Norge og Sverige. Hvordan påvirker terreng, klima og jordsmonn fordelingen av åkerjord?','DNK'],
 ['AG.YLD.CREL.KG','Flere korn per hektar','Hvorfor er det forskjell på å ha stor avling per hektar og å være en av verdens største kornprodusenter?','IND'],
 ['SL.AGR.EMPL.ZS','Hvem gjør arbeidet?','Følg sysselsettingen fra 2000 til i dag. Kan produksjonen øke samtidig som andelen som jobber med jordbruk faller?','CHN'],
 ['AG.LND.FRST.ZS','Fra tømmer til tjenester','I Sverige er skog både råvare, karbonlager og leveområde. Plasser et sagbruk, en møbelfabrikk og et salgskontor. Hva betyr mest for hvert ledd?','SWE']
]},
{title:'Hvem eier det grønne skiftet?',tag:'Mineraler',steps:[
 ['litium','En reserve er ingen garanti','Bytt mellom produksjon og reserver. Hvem har mest i bakken som kan tas ut økonomisk, og hvem utvinner mest i året?','CHL'],
 ['kobolt','En konsentrert råvare','Finn andelen av verdens kobolt som kommer fra DR Kongo. Hvilke alternativer finnes hvis leveranser stopper?','COD'],
 ['kobber','Utvinning og videreforedling','Se på Chiles plass i kobberutvinningen. Hva må finnes lokalt for at det skal lønne seg å raffinere metallet der også?','CHL'],
 ['kobberraffinering','Hvor blir metallet foredlet?','Sammenlign med gruvekartet. Diskuter hvordan energi, transport, kompetanse og marked kan trekke virksomheter i ulike retninger.','CHN']
]}];
