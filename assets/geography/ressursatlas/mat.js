// Prosentene er andeler av forskjellige mengder. Hvert diagram oppgir sin egen nevner.
const matvarer = ['Helsedirektoratet · Utviklingen i norsk kosthold 2026, fig. 36', 'https://www.helsedirektoratet.no/rapporter/utviklingen-i-norsk-kosthold-2026/matvarer/selvforsyningsgrad'];
const importRapport = 'https://www.landbruksdirektoratet.no/nb/filarkiv/rapporter/Omverden%20til%20norsk%20landbruk%20og%20matindustri_rapport_2025_ny.pdf';
const hvete = ['Landbruksdirektoratet · Mathvete 2025, fig. 10 og 11', importRapport+'#page=15'];
const forvarer = ['Landbruksdirektoratet · Kraftfôr og soya 2025, s. 16', importRapport+'#page=16'];
const lager = ['Landbruksdirektoratet · Beredskapslager for matkorn', 'https://www.landbruksdirektoratet.no/nb/nyhetsrom/nyhetsarkiv/inngar-kontrakter-for-lagring-av-matkorn-med-oppstart-i-2026-og-2027'];
const matutvalg = ['Matsystemutvalget · Matsystemet mot 2050, kap. 4', 'https://www.regjeringen.no/no/dokumenter/nou-2026-13/id3191721/?ch=3'];
const tilgang = ['Landbruks- og matdepartementet · Matsikkerhet', 'https://www.regjeringen.no/no/tema/mat-fiske-og-landbruk/mat-og-ernaring/innsikt/matsikkerhet/id2357158/'];
// Linjene kobler land, ikke faktiske havner, siloplasseringer eller fraktruter.
const mel = [
  {name:'Tyskland',points:[[9.4,51.6],[7.2,55],[8.1,57],[10.4,59.3]]},
  {name:'Polen',points:[[20.4,52],[17.3,55.3],[12,57.3],[10.4,59.3]]},
  {name:'Sverige',points:[[15.8,60.8],[12.8,60.1],[10.4,59.3]]}
];
const melsteder = [[9.4,51.6,'Tyskland'],[20.4,52,'Polen'],[15.8,60.8,'Sverige'],[10.4,59.3,'Norge']];
const soya = [
  {name:'Canada',points:[[-78,48],[-52,50],[-23,56],[0,59],[10.4,59.3]]},
  {name:'Brasil',points:[[-49,-18],[-34,-4],[-26,18],[-16,42],[-6,54],[10.4,59.3]]}
];
const soyasteder = [[-78,48,'Canada'],[-49,-18,'Brasil'],[10.4,59.3,'Norge']];
const regioner = [[11.2,60.4,'Østlandet'],[11.3,63.9,'Trøndelag']];
const korn = ['NIBIO · Jordvern og dyrkingsforhold', 'https://www.nibio.no/tema/jord/jordkartlegging/bruk-av-jordsmonnkart/kunnskapsgrunnlag-for-jordvern/produksjonspotensial-og-jordvern'];
const heroya = [[9.64,59.12,'Herøya']];
const naringsstoff = ['Yara · Gjødselfabrikken i Porsgrunn', 'https://www.yara.no/om-yara/yara-i-norge/yara-porsgrunn/'];

export const mat = {
  title:'Hvor norsk er matpakka?', tag:'Matsikkerhet',
  intro:'Følg en skive med egg fra matboksen til åkeren, og test hva et kornlager tåler.',
  steps:[
    {
      title:'En helt vanlig lunsj',choices:['Egg','Korn','Frukt og bær'],
      text:'Du åpner matboksen. Der ligger det en brødskive med egg og noen eplebåter. I Norge har vi åker på litt over 2 % av landet. I Danmark er andelen nesten 60 %.',
      q:'Gjett hvilken gruppe som har høyest norskandel. Er det egg, korn eller frukt og bær?',
      deep:'Fjell, bratte skråninger og korte somre gjør det vanskelig å dyrke korn mange steder i Norge. I kartet teller åker, kortvarig eng og jord som hviler en kort periode. En fjellside som er for bratt for en skurtresker, kan likevel gi sauer godt beite. Hvilke ressurser overser vi hvis vi bare ser på åkerandelen?',
      layer:'AG.LND.ARBL.ZS',land:'NOR',compare:'DNK',year:2024,focus:[11,59,8],source:korn
    },
    {
      title:'Egget vinner',
      text:'Norske produsenter sto for 96 % av matenergien fra egg i 2025. For korn inkludert ris var andelen 17 %. Rundt Oslofjorden og i Trøndelag finner du mye av den norske kornjorda.',
      q:'Kan vi høste mye hvete og likevel måtte kjøpe hvete til brødet fra andre land?',
      deep:'Tallene gjelder hele landets matforsyning før maten kommer til kjøkkenet. Hver søyle viser hvor stor andel av kaloriene i akkurat den varegruppen som er norsk. Ris trekker kornandelen ned. Du kan derfor verken lese hvor melet i ditt brød kommer fra, eller hvor mange av eplene i butikken som er norske.',
      layer:'base',focus:[11,62.1,16],labels:regioner,source:[matvarer,korn],
      bars:[['Egg',96,'%'],['Korn og ris',17,'%'],['Frukt og bær',7,'%']],note:'Norsk andel av matenergien i hver gruppe · 2025, foreløpig'
    },
    {
      title:'Når hvete blir dyrefôr',
      text:'Ja. Været før innhøstingen påvirker hvor godt hveten egner seg til brød. Hvete med dårlig bakekvalitet kan ende som dyrefôr. Da må møllene kanskje kjøpe mer mathvete fra utlandet.',
      q:'Kartet viser all hvete. Kan du bruke det alene til å finne ut hvor norske møller kjøper mathvete?',
      deep:'Mathvete er hvete som oppfyller kravene til matmel. Etter en svak høst kan importbehovet være stort langt inn i neste kalenderår. Slik påvirket 2024-avlingen møllenes innkjøp i 2025. Tenk som en møller. Du trenger en bestemt kvalitet, en pris du kan betale og leveranser når du skal male melet.',
      layer:'wheat-production',land:'NOR',compare:'SWE',year:2024,focus:[15,60,6],
      source:[['NIBIO · Norsk korn og kvalitetskrav','https://nibio.no/tema/mat/korn-og-frovekster/korn'],hvete]
    },
    {
      title:'Hvor kjøpte vi hveten?',
      text:'Vi må se på handelen også. I 2025 kjøpte norske matmelmøller 195 000 tonn mathvete fra utlandet. Tre land sto for 92 % av leveransene. Følg linjene på kartet.',
      q:'Tyskland og Polen slutter å levere i et halvt år. Omtrent hvor mange tonn mangler ved jevn import?',
      deep:'Start med å legge sammen andelene til Tyskland og Polen. Gjør prosenten om til desimaltall, gang med 195 000 tonn og del på to. Du har da regnet på et tenkt avbrudd. I virkeligheten kan importen variere med årstiden, og møllene kan ha andre avtaler neste år.',
      layer:'base',lines:mel,labels:melsteder,focus:[14,56,10],source:hvete,
      bars:[['Tyskland',37,'%'],['Polen',35,'%'],['Sverige',20,'%']],note:'Andel av importert mathvete · 2025 · Skjematiske linjer'
    },
    {
      title:'Kan et lager dekke hullet?',
      text:'De to sto for 72 %. Halvparten av 195 000 × 0,72 er 70 200 tonn. Norge har som mål å lagre 82 500 tonn mathvete innen 2029. Det tilsvarer rundt tre måneders forbruk av matkorn.',
      q:'Hvordan kan et lager for tre måneder dekke et avbrudd som varer i seks måneder?',
      deep:'Vi bruker avrundede prosenttall, så 70 200 tonn er et anslag. Tenk deg at lageret er fylt til målet for 2029, mens kjøpene følger mønsteret fra 2025. De to linjene viser leveransene som faller bort. Hva kommer fortsatt inn til møllene?',
      layer:'base',focus:[14,56,10],lines:mel.slice(0,2),labels:melsteder.filter((_,i)=>i!==2),source:[hvete,lager],
      bars:[['Bortfall',70200,'tonn'],['Lagermål',82500,'tonn']],note:'Tenkt stans i seks måneder · Import 2025 og mål for 2029'
    },
    {
      title:'Lageret dekker det som mangler',experiment:'grain',
      text:'Norske bønder og andre land leverer fortsatt. Lageret må bare dekke hullet etter to leverandører. Da er det igjen omtrent 12 300 tonn. En dårlig norsk høst samtidig kan spise opp resten.',
      q:'Vi har sikret melet i regnestykket. Er egget trygt bare fordi høna lever i Norge?',
      deep:'Hvis alle vanlige leveranser stanset, ville lageret måtte dekke hele forbruket. I vårt forsøk dekker det bare en del. En ekstra svikt på 20 000 tonn ville gitt et underskudd på 7 700 tonn. Selv med nok korn må møller ha strøm, og mel og brød må nå fram til butikkene.',
      layer:'base',focus:[12.8,59.2,11],lines:mel.slice(2),labels:[...regioner,melsteder[2]],source:[hvete,lager],
      bars:[['På lager først',82500,'tonn'],['Igjen etterpå',12300,'tonn']],note:'Regneeksempel med fullt lager og ellers normale leveranser'
    },
    {
      title:'Hva spiste høna?',choices:['Brasil','Canada'],
      text:'Høna trenger fôr hver dag. Kraftfôr er en blanding av blant annet korn, protein og vitaminer. I 2025 kom 38 % av råvarene i norsk kraftfôr til husdyr fra utlandet, målt i vekt.',
      q:'Brasil dyrker langt mer soya enn Canada. Hvilket av dem solgte mest soyabønner til Norge i 2025?',
      deep:'Søylene gjelder alle husdyr på land samlet. Fôret varierer mellom gårder og dyreslag. Soya kan gi protein, mens korn gir mye av energien. Selv små mengder av enkelte vitaminer kan være vanskelige å erstatte. Vekten en ingrediens har i sekken, sier lite om konsekvensene av at den mangler.',
      layer:'base',focus:[-39,25,1.45],lines:soya,labels:soyasteder,source:[forvarer,matutvalg],
      bars:[['Norske råvarer',62,'%'],['Importerte',38,'%']],note:'Kraftfôr til husdyr · 2025 · Linjene viser eksempler på soyaimport'
    },
    {
      title:'Canada lå så vidt foran',
      text:'Norge importerte 152 000 tonn soyabønner fra Canada og 145 000 fra Brasil. Bønnene kan bli til olje og proteinrikt soyamel i Norge. Kartfargene viser hvor bønnene dyrkes.',
      q:'Hvordan ville den norske andelen av maten endret seg om vi trakk fra bidraget fra importert kraftfôr?',
      deep:'Norge importerte 376 000 tonn soyabønner i 2025. Canada og Brasil sto for nær fire femdeler. Landbruksdirektoratet peker på begrenset tilgang til brasiliansk soya uten genmodifisering som en mulig forklaring på endringen. Det har altså betydning hvilke sorter kjøperne godtar.',
      layer:'soybean-production',land:'CAN',compare:'BRA',year:2024,focus:[-64,24,1.4],source:forvarer,
      bars:[['Canada',152,'tusen tonn'],['Brasil',145,'tusen tonn'],['Øvrige land',79,'tusen tonn']],note:'Søyler · norsk import i 2025. Kart · produksjon i 2024.'
    },
    {
      title:'Fem prosentpoeng forsvinner',
      text:'Av 100 kalorier i matforsyningen kom omtrent 41 fra norsk produksjon i 2025. Det kalles selvforsyningsgrad. Trekker vi fra bidraget fra importert kraftfôr til husdyr, står vi igjen med omtrent 36.',
      q:'Kan selv korn fra en norsk åker være avhengig av råvarer fra andre land?',
      deep:'Forskjellen er 40,7 − 35,7 = 5 prosentpoeng. De 38 prosentene fra fôrsekken kan du ikke trekke direkte fra selvforsyningsgraden. Det første tallet gjelder vekten av råvarer til kraftfôr, det andre gjelder energien i all maten. Endrer vi hva vi spiser og dyrker, kan andelene endre seg.',
      layer:'base',focus:[-36,25,1.4],labels:soyasteder,lines:soya,source:[matvarer,forvarer],
      bars:[['Selvforsyning',40.7,'%'],['Fôrkorrigert',35.7,'%']],note:'Norsk andel av matenergien · 2025, foreløpig · Soya som eksempel'
    },
    {
      title:'Tre bokstaver på sekken',
      text:'Ja. Kornet trenger blant annet nitrogen, fosfor og kalium. De tre står på gjødselsekken som N, P og K. På Herøya lages slik gjødsel. Fosfor og kalium må vi i stor grad hente utenfra.',
      q:'Nitrogen finnes i lufta. Hvorfor kan prisen på gass og strøm likevel påvirke hva bonden må betale?',
      deep:'Ved hver innhøsting flytter vi næringsstoffer ut av åkeren. Bonden kan tilføre næring med husdyrgjødsel eller mineralgjødsel. De fleste planter kan ikke bruke nitrogengassen i lufta direkte. For å lage nitrogengjødsel industrielt kan vi først binde nitrogenet til hydrogen i stoffet ammoniakk.',
      layer:'base',focus:[10.4,59.8,26],labels:[...heroya,[11.2,60.4,'Kornområder']],source:[naringsstoff,matutvalg],
      note:'Herøya i Porsgrunn · Mineralgjødsel til jordbruket'
    },
    {
      title:'Strøm eller naturgass?',
      text:'Fabrikken trenger hydrogen for å lage ammoniakk. Det kan hentes fra naturgass. På Herøya kan strøm også spalte vann til hydrogen og oksygen. Slik kan deler av gassbruken erstattes.',
      q:'Kan vi lage hele NPK-gjødselen med norsk strøm, luft og vann hvis vi bygger nok kraftverk?',
      deep:'Yaras anlegg fra 2024 har en effekt på 24 MW. Går det for fullt i ett døgn, bruker det 24 MW × 24 timer = 576 MWh. Det er et regneeksempel, ingen måling av faktisk drift. Regn ut hva strømmen koster det døgnet ved henholdsvis 50 øre og én krone per kWh. Én MWh er tusen kWh.',
      layer:'gas_production',land:'NOR',year:2024,focus:[7,61,7],labels:heroya,
      source:[['Yara · Hydrogen fra vann på Herøya','https://www.yara.no/nyheter-og-media/nyheter-og-pressemeldinger/arkiv/2024/yara-apner-nytt-fornybart-hydrogenanlegg/'],naringsstoff],
      bars:[['12 timer',288,'MWh'],['24 timer',576,'MWh']],note:'Strøm ved full effekt på 24 MW · Kartet viser gassproduksjon'
    },
    {
      title:'To stoffer mangler fortsatt',
      text:'Vi mangler både fosfor og kalium. Fosfor hentes blant annet fra fosfatstein. Etter at tilgangen fra Russland falt bort, kjøpte Yara fosfatstein fra leverandører i Nord-Afrika og det sørlige Afrika.',
      q:'Hjelper det å skifte leverandør av fosfatstein hvis det blir vanskelig å få tak i kalium?',
      deep:'Kartet viser hvor det ble utvunnet fosfatstein, mens teksten handler om Yaras innkjøp. Et land med store gruver kan bruke mye selv. Du kan derfor ikke lese av kartfargene akkurat hvor Yaras stein kom fra. USGS oppgir ingen egen mengde for Vest-Sahara i denne tabellen.',
      layer:'fosfat',land:'MAR',compare:'ZAF',focus:[13,5,1.65],source:matutvalg
    },
    {
      title:'Et annet kart for kalium',
      text:'Nei. Plantene trenger begge stoffene. I 2025 sto Canada, Russland og Belarus for 63 % av verdens utvinning av kaliumsalter. Når få land leverer mye, kan et avbrudd merkes langt unna.',
      q:'Norge har mye fisk. Kan vi bare spise mer av den selv hvis korn og gjødsel blir vanskelig å kjøpe?',
      deep:'USGS måler kaliumsaltene som tilsvarende mengde kaliumoksid. Canada, Russland og Belarus sto for 15, 10 og 6 millioner tonn av verdens 49. Del summen på verdensproduksjonen. Diskuter så hvordan handelsrestriksjoner kan ramme en norsk bonde selv om leverandøren hans ligger i Canada.',
      layer:'kalium',land:'CAN',compare:'RUS',focus:[0,54,1.2],source:matutvalg
    },
    {
      title:'Hvis fisken blir hjemme',
      text:'Vi kan spise mer fisk selv. Tar vi med maten vi eksporterte, tilsvarte norsk produksjon 78 % av matenergien vi brukte i 2025. Men oppdrettsfisk trenger fôr, og fiskebåter trenger drivstoff.',
      q:'Tenk at det ligger nok mat i alle butikkene. Kan noen likevel mangle mat?',
      deep:'Tallet med eksport kalles dekningsgrad. Det sier hvor mye energi som finnes i norsk mat sammenliknet med dagens forbruk, uten å si om vi får et variert kosthold. En stor eksport av én vare kan trekke tallet opp. Og når oppdretteren kjøper soyaprotein fra Brasil, henger fiskemiddagen også sammen med en åker.',
      layer:'ER.FSH.AQUA.MT',land:'NOR',focus:[9,63,5],source:[matvarer,matutvalg],
      bars:[['Selvforsyning',40.7,'%'],['Med eksport',78.3,'%']],note:'Matenergi i 2025, foreløpig · Kartet viser oppdrett i 2024',year:2024
    },
    {
      title:'Hvem får råd til matpakka?',
      text:'Ja. En familie kan møte fulle hyller og likevel mangle penger til mat. Matsikkerhet betyr at alle alltid har råd og mulighet til å skaffe nok trygg og næringsrik mat.',
      q:'Velg to tiltak før neste dårlige høst. Hvordan sikrer de både mat i butikkene og mat i matboksene?',
      deep:'Dere har råd til to tiltak. Velg blant større kornlager, flere leverandørland, bedre jordvern og gratis skolemat. En i gruppa er bonde, en driver en mølle, og en har lite penger til mat. Bruk minst ett tall fra reisen. Prøv valget på nytt hvis problemet varer to år i stedet for et halvt år. Hvem mangler fortsatt hjelp?',
      layer:'base',focus:[14,56,10],lines:mel,labels:melsteder,source:[tilgang,hvete,lager],
      bars:[['Tapt import',70200,'tonn'],['Lagermål',82500,'tonn']],note:'Tilbake til forsøket · Seks måneders stans fra Tyskland og Polen'
    }
  ]
};