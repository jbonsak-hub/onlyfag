// The color scale of each quantitative layer stays fixed while the year changes.
export const fuels = {
 hydro:['Vannkraft','#088f83'], coal:['Kull','#465776'], gas:['Gass','#de8150'], nuclear:['Kjernekraft','#8969b2'], wind:['Vindkraft','#418bd1'],
 solar:['Solkraft','#f3bd3f'], oil:['Olje','#b45167'], biofuel:['Bioenergi','#7ba752'], other_renewable_exc_biofuel:['Annen fornybar','#749295']
};
export const groups=['Energi','Mineraler','Natur','Samfunn','Handel','Utforsk'];
export const layers=[];
const ow='https://ourworldindata.org/datasets/energy/owid-energy', gp='https://ourworldindata.org/grapher/';
function add(group,section,source,url,rows){
 for(const [id,name,unit,description,theme='sea',cuts,scale=1] of rows)
 layers.push({group,section,source,url:typeof url==='function'?url(id):url,id,name,unit,description,theme,cuts,scale});
}
const pct=[10,25,50,75,90],twh=[5,25,100,300,1000],per=[500,1500,3000,6000,12000],co2=[1,3,5,10,20],crop=[.1,.5,2,10,50];
const power='Ember og Energy Institute via Our World in Data',energy='Energy Institute og EIA via Our World in Data';
add(0,'Strømproduksjon',power,ow,[
 ['mix','Største kraftkilde','', 'Fargen viser hvilken kilde som produserte mest strøm i hvert land. Velg et land for å se hele kraftmiksen.'],
 ['electricity_generation','Strømproduksjon','TWh','All strøm produsert i landet. Én TWh er én milliard kilowattimer. Store produsenter kan også være store importører.','sea',twh],
 ['renewables_share_elec','Fornybar strøm','%','Andel av strømmen fra vann, sol, vind, bioenergi og andre fornybare kilder. Sammenlign med bruken av fossil energi i hele økonomien.','green',pct],
 ['fossil_share_elec','Fossil strøm','%','Andel av strømmen fra kull, olje og gass. Se hvilke land som har gått fra kull til gass, og hva det gjør med utslippene per kWh.','heat',pct],
 ['low_carbon_share_elec','Fornybar og kjernekraft','%','Fornybare kilder og kjernekraft gir begge lave utslipp per kWh. Hva skjer med Frankrike når du tar med kjernekraft?','sea',pct],
 ['electricity_demand_per_capita','Strømbehov per person','kWh','Årlig etterspørsel delt på innbyggertallet. Kraftkrevende industri teller med selv om metallet selges til utlandet.','blue',per],
 ['net_elec_imports','Netto import av strøm','TWh','Import minus eksport. Negative verdier betyr at landet sender ut mer strøm enn det tar inn gjennom året.','div',[-25,-5,-.01,.01,5,25]],
 ['carbon_intensity_elec','Utslipp per kWh','g CO₂e/kWh','Klimagassutslipp per produsert kilowattime i livsløpet. Sammenlign for eksempel Polen og Frankrike.','heat',[50,150,300,500,700]],
 ['greenhouse_gas_emissions','Utslipp fra strømproduksjon','mill. tonn CO₂e','Samlede klimagassutslipp fra kraftproduksjon i et livsløpsperspektiv. Et stort land kan ha høye utslipp selv med relativt ren strøm.','heat',[1,10,50,200,500]]
]);
const notes=['Vannføring, fallhøyde og magasiner avgjør hvor mye strøm elvene gir.','Se etter sammenhengen mellom kullgruver og kullkraftverk.','Gassen kan komme fra lokale felt, rørledninger eller skip som frakter flytende naturgass.','Hvor produseres strømmen, og hvor utvinnes uranet? Undersøk uran under Mineraler.','Sterk og jevn vind er én forutsetning. Tilgang til nett og areal påvirker hvor det bygges.','Solrike land produserer ikke nødvendigvis mest solstrøm. Se hva som har skjedd siden 2010.','Olje brukes særlig til transport. På noen øyer og i oljeproduserende land brukes den også til strøm.','Forbrenning av blant annet trevirke og organisk avfall kan gi strøm. Uttaket må ses i sammenheng med gjenvekst.','Blant annet geotermisk kraft, bølger og tidevann. Bioenergi vises i et eget lag.'];
add(0,'Strøm etter kilde',power,ow,Object.entries(fuels).map(([id,[name]],i)=>[id+'_electricity',name,'TWh',notes[i],['blue','slate','heat','violet','sea','gold','heat','green','sea'][i],[.1,1,10,50,200]]));
add(0,'Utvinning av brensel','Energy Institute og The Shift Project via Our World in Data',ow,[
 ['oil_production','Oljeproduksjon','TWh','Energiinnholdet i utvunnet olje. Følg sjøveien fra Persiabukta til Kina under Handel.','heat',twh],
 ['gas_production','Gassproduksjon','TWh','Energiinnholdet i utvunnet naturgass. Hvorfor er rørledninger og anlegg for nedkjøling så viktige?','violet',twh],
 ['coal_production','Kullproduksjon','TWh','Energiinnholdet i utvunnet kull. Se etter forskjeller mellom land som produserer kull og land som lager strøm av det.','slate',twh]
]);
add(0,'Energibruk i hele økonomien',energy,ow,[
 ['primary_energy_consumption','Primærenergi','TWh','Samlet energibruk før omforming til for eksempel strøm og varme. Inkluderer brensel til industri og transport.','sea',[100,500,1500,3000,10000]],
 ['energy_per_capita','Energi per person','kWh','Primærenergi fordelt på alle innbyggerne. Klima, industri, transport og inntekt påvirker behovet.','gold',[3000,10000,25000,50000,100000]],
 ['fossil_share_energy','Fossil andel av energi','%','Andel av primærenergien fra kull, olje og gass, beregnet med substitusjonsmetoden. Strøm er bare én del av energibruken.','heat',pct],
 ...['oil','gas','coal'].map(k=>[k+'_consumption','Bruk av '+fuels[k][0].toLowerCase(),'TWh','Årlig energimengde. Sammenlign med produksjonslaget for å finne store forbrukere som har lite egen utvinning.','heat',twh])
]);
window.minerals.forEach((m,i)=>layers.push({...m,group:1,section:i<3?'Fra bauxitt til aluminium':i<12?'Industri og energi':i<15?'Energi og gjødsel':'Andre metaller og mineraler',theme:'gold',scale:1}));
const wb=id=>'https://data.worldbank.org/indicator/'+id;
add(2,'Vann og hav','Verdensbanken · FAO',wb,[
 ['ER.H2O.INTR.PC','Ferskvann per person','m³/år','Fornybart ferskvann dannet i landet gjennom nedbør, per innbygger. Elvevann fra naboland er utelatt.','blue',[500,1000,1700,5000,20000]],
 ['ER.H2O.FWST.ZS','Vannstress','%','Vannuttak i forhold til fornybare ressurser etter at vann til økosystemene er satt av. Over 100 % kan bety at man tærer på lagret grunnvann.','heat',[10,25,50,75,100]],
 ['ER.FSH.CAPT.MT','Fiskeri og fangst','tusen tonn','Villfangst i hav og ferskvann etter fangstnasjon. Fisken kan være fanget langt fra landet der fangsten registreres.','blue',[5,50,250,1000,3000],1000],
 ['ER.FSH.AQUA.MT','Akvakultur','tusen tonn','Oppdrett i hav og ferskvann, inkludert alger. Tenk på fôr, areal og påvirkning på ville bestander.','sea',[5,50,250,1000,3000],1000]
]);
add(2,'Jord og skog','Verdensbanken · FAO',wb,[
 ['AG.LND.FRST.ZS','Skogandel','%','Andel av landarealet som er dekket av skog. Plantasjer kan telle som skog selv om de rommer få arter.','green',[5,15,30,50,70]],
 ['AG.LND.FRST.K2','Skogareal','km²','Samlet areal av skog. Hvorfor endres rangeringen når du velger andel av landarealet i stedet?','green',[10000,50000,200000,500000,1500000]],
 ['AG.LND.ARBL.ZS','Åkerandel','%','Andel av landarealet med åker, midlertidig eng og kortvarig brakk. Permanent beite og flerårige vekster er utelatt.','gold',[2,5,10,20,35]],
 ['AG.LND.ARBL.HA','Åkerareal','mill. ha','Areal med åker, midlertidig eng og kortvarig brakk. Én hektar tilsvarer ti dekar.','gold',[.5,2,5,15,50],1e6],
 ['AG.PRD.CREL.MT','Kornproduksjon','mill. tonn','Korn høstet til tørrvare. Produksjon avhenger både av arealet og av avling per arealenhet.','gold',crop,1e6],
 ['AG.YLD.CREL.KG','Kornavling per hektar','kg/ha','Høstet korn per hektar. Sammenlign med vannstress. Hvordan kan vanning endre bildet?','green',[1000,2000,3500,5000,7000]]
]);
add(2,'Jordbruksvarer','FAOSTAT via Our World in Data',id=>gp+id,
 Object.entries({wheat:'Hvete',rice:'Ris',maize:'Mais',barley:'Bygg',soybean:'Soyabønner','sugar-cane':'Sukkerrør','palm-oil':'Palmeolje'}).map(([k,name])=>[k+'-production',name,'mill. tonn','Årlig produksjon av '+name.toLowerCase()+'. Hvordan kan klima, tilgang på vann og nærhet til markedet forklare mønsteret?',k==='palm-oil'||k==='soybean'?'green':'gold',crop,1e6]));
add(3,'Arbeid og lokalisering','Verdensbanken · World Development Indicators',wb,[
 ['SL.AGR.EMPL.ZS','Arbeid i primærnæringene','%','Andel av sysselsatte i jordbruk, skogbruk og fiske. Gruvedrift inngår i industrigruppen i denne statistikken. ILOs modellanslag.','green',[2,5,15,30,50]],
 ['SL.IND.EMPL.ZS','Industri og bygg','%','Andel av sysselsatte i industri, utvinning, kraft, vannforsyning og bygg. ILOs modellanslag.','violet',[10,15,20,25,30]],
 ['SL.SRV.EMPL.ZS','Tjenester','%','Andel av sysselsatte i blant annet handel, helse, undervisning, forskning og transport. ILOs modellanslag.','blue',[20,35,50,65,80]],
 ['NV.IND.MANF.ZS','Industriens bidrag til BNP','%','Verdiskaping i bearbeidingsindustrien som andel av BNP. Gruvedrift og bygg regnes ikke med her.','slate',[5,10,15,20,25]],
 ['NY.GDP.TOTL.RT.ZS','Ressursrente','% av BNP','Anslått verdi av olje, gass, kull, mineraler og skog fratrukket utvinningskostnader. Dette målet skiller seg fra statens skatteinntekter.','gold',[1,3,7,15,30]],
 ['IS.SHP.GOOD.TU','Containere i havn','mill. TEU','Antall tjuefotsekvivalenter håndtert i havner. Omlasting kan gi flere registreringer av den samme containeren. Se Singapore.','blue',[.2,1,3,10,30],1e6],
 ['EN.POP.DNST','Befolkningstetthet','innb./km²','Innbyggere per km² land. Et landsgjennomsnitt kan skjule store kontraster mellom kyst og innland.','violet',[10,30,75,150,400]]
]);
add(3,'Energi og tilgang','Verdensbanken · World Development Indicators',wb,[
 ['EG.ELC.ACCS.ZS','Tilgang til strøm','%','Andel av befolkningen med strømtilgang. Dataene sier lite om strømbrudd, pris eller hvor mye strøm folk kan bruke.','sea',[20,50,75,90,99]],
 ['EG.IMP.CONS.ZS','Energiavhengighet','%','Netto energiimport som andel av energibruken. En stor eksportør kan ha et negativt tall langt under −100 %.','div',[-100,-25,-.01,.01,25,75]]
]);
add(3,'Klima','Global Carbon Budget via Our World in Data',id=>gp+id,[
 ['co-emissions-per-capita','CO₂ per innbygger','tonn','Årlige territorielle CO₂-utslipp fra fossil energi og industri per innbygger. Endret arealbruk er utelatt.','heat',co2],
 ['annual-co2-emissions-per-country','Samlede CO₂-utslipp','mill. tonn','Årlige CO₂-utslipp fra fossil energi og industri innenfor landegrensene. Utslipp ved produksjon av eksportvarer tilordnes produsentlandet.','heat',[5,25,100,300,1000],1e6]
]);
export const layerById=Object.fromEntries(layers.map(l=>[l.id,l]));
