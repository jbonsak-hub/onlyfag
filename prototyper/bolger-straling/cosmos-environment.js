const ceSvg = (label, contents, height = 300) => `<svg viewBox="0 0 760 ${height}" role="img" aria-label="${label}" xmlns="http://www.w3.org/2000/svg">${contents}</svg>`;

const ceStyles = `<style>
.ce-widget svg{display:block;width:100%;height:auto;overflow:visible;background:var(--bg,#f6f8fb);border-radius:14px}
.ce-widget svg text{font-family:inherit;fill:var(--ink,#172b43);font-size:15px}
.ce-widget svg .ce-axis{stroke:#8b9aac;stroke-width:1}
.ce-widget svg .ce-faint{fill:var(--muted,#5d6e81);font-size:13px}
.ce-widget svg .ce-label{font-size:16px;font-weight:650}
.ce-widget .ce-value{font-weight:700;color:var(--green,#3369a4)}
.ce-widget .readout{display:block}
.ce-widget .ce-readout-row{display:block;margin:6px 0}
.ce-widget .ce-readout-row>span{display:block;color:var(--muted);font-size:11px}
.ce-widget .ce-readout-row>strong{display:block;color:var(--green);font-size:14px;font-weight:650}
.ce-definitions{display:block!important;margin:12px 0}
.ce-definitions .concept{display:block;background:none;border:0;border-bottom:1px solid var(--line);border-radius:0;box-shadow:none;padding:9px 0}
.ce-definitions dt{font-size:13px;font-weight:650;color:var(--ink);margin:0 0 3px}
.ce-definitions dd{font-size:12px;margin:0;line-height:1.65}
.ce-definitions dd p{margin:0 0 4px}
.ce-widget .controls{display:grid;grid-template-columns:repeat(auto-fit,minmax(145px,1fr));align-items:end;gap:8px 16px;margin:8px 0;padding:8px 0}
.ce-widget .controls>.control{display:flex;flex-wrap:wrap;align-items:center;gap:3px 6px;min-width:0;max-width:none}
.ce-widget .control input,.ce-widget .control select{flex-basis:100%;margin:2px 0}
.ce-model-details{margin-top:8px;color:var(--muted,#5d6e81);font-size:11px}
.ce-model-details summary{cursor:pointer;width:fit-content;color:var(--green,#3369a4)}
.ce-model-details .model-note{margin:7px 0 0}
@media(max-width:600px){.ce-widget svg text{font-size:16px}.ce-widget svg .ce-faint{font-size:14px}}
</style>`;

// Keep model assumptions available without pushing the controls off screen.
const ceCompactSections = sections => sections.map(section => ({
  ...section,
  body: section.body.replace(/<p class="model-note">((?:Skjematisk modell|Hele jorda)[\s\S]*?)<\/p>/g, (_, text) => {
    const summary = text.startsWith('Hele jorda') ? 'Om energimodellen' : 'Skjematisk modell · forutsetninger';
    return `<details class="ce-model-details"><summary>${summary}</summary><p class="model-note">${text}</p></details>`;
  }).replace(/<div class="concept-grid">([\s\S]*?)<\/div>/g, (_, inner) => `<dl class="concept-grid ce-definitions">${inner.replace(/<article(?: class="concept")?><h4>([\s\S]*?)<\/h4>([\s\S]*?)<\/article>/g, (match, term, definition) => `<div class="concept"><dt>${term}</dt><dd>${definition}</dd></div>`)}</dl>`)
}));

const ceReadoutRow = (label, value) => `<span class="ce-readout-row"><span>${label}</span><strong>${value}</strong></span>`;

const atmosphereSections = [
  {
    title: 'UV og ozon: et filter for innkommende stråling',
    body: `${ceStyles}<div class="concept-grid"><article class="concept"><h4>UVA</h4><p>Lengst bølgelengde av UV-typene. Når i stor grad bakken og trenger dypere ned i huden. Bidrar til hudaldring og hudskader.</p></article><article class="concept"><h4>UVB</h4><p>Kortere bølgelengde og mer energi per foton enn UVA. Det meste filtreres i atmosfæren. Viktig årsak til solbrenthet; bidrar også til dannelse av vitamin D.</p></article><article class="concept"><h4>UVC</h4><p>Kortest bølgelengde og mest energi per foton av de tre. UVC fra sola stoppes av oksygen og ozon i atmosfæren.</p></article></div><p class="key">Ozon er O<sub>3</sub>. Ozonlaget i stratosfæren absorberer UV. Et «ozonhull» er kraftig, sesongvis uttynning, særlig over Antarktis.</p><p>Ozon dannes og brytes ned naturlig. Klor fra blant annet KFK kan øke nedbrytningen. Internasjonale begrensninger på slike stoffer beskytter ozonlaget.</p>`
  },
  {
    title: 'Ozon og drivhusgasser gjør ulike jobber',
    body: `<div class="model ce-widget"><h4>Følg strålingens vei</h4><div id="ce-pathways"></div><div class="controls"><label class="control" for="ce-uv">UV-type<select id="ce-uv"><option value="UVA">UVA</option><option value="UVB" selected>UVB</option><option value="UVC">UVC</option></select></label><label class="control" for="ce-ozone">Ozon i stratosfæren: <output id="ce-ozone-value" class="ce-value">Vanlig mengde</output><input id="ce-ozone" type="range" min="0" max="100" value="100" step="10"></label><label class="control" for="ce-greenhouse">Absorpsjon av utgående IR: <output id="ce-greenhouse-value" class="ce-value">Middels</output><input id="ce-greenhouse" type="range" min="0" max="100" value="50" step="10"></label></div><p id="ce-pathways-readout" class="readout"></p><p class="model-note">Skjematisk modell: antall prikker og pilenes styrke viser sammenhenger, ikke målte transmisjoner eller en bestemt CO₂-mengde. IR-slideren gjelder ett absorpsjonsbånd ved uendret overflatetemperatur. Atmosfæren sender IR i alle retninger, ikke bare langs pilene.</p></div><div class="concept-grid"><article class="concept"><h4>Naturlig drivhuseffekt</h4><p>Bakken absorberer solstråling og sender ut infrarød varmestråling. Drivhusgasser absorberer deler av denne strålingen og sender IR videre i alle retninger, også nedover.</p></article><article class="concept"><h4>Forsterket drivhuseffekt</h4><p>Mer CO₂ og andre drivhusgasser endrer strålingsbalansen. Ved samme temperatur slipper mindre energi ut til verdensrommet. Jorda varmes til utstrålingen igjen balanserer den absorberte solenergien.</p></article></div><p class="model-note">Ozonlaget er ikke et lokk som holder på varme. Ozonlaget beskytter mot UV; drivhuseffekten handler først og fremst om jordas utgående IR. Ozon er samtidig selv en drivhusgass.</p>`
  },
  {
    title: 'Energibalanse og albedo',
    body: `<p class="key">Absorbert solenergi = utgående varmestråling → stabil middeltemperatur. Mer inn enn ut → oppvarming. Mer ut enn inn → avkjøling.</p><div class="model ce-widget"><h4>Bygg en strålingsbalanse</h4><div id="ce-budget"></div><div class="controls"><label class="control" for="ce-albedo">Albedo: <output id="ce-albedo-value" class="ce-value">30 %</output><input id="ce-albedo" type="range" min="10" max="70" value="30" step="1"></label><label class="control" for="ce-outgoing">Utgående varmestråling: <output id="ce-outgoing-value" class="ce-value">238 W/m²</output><input id="ce-outgoing" type="range" min="100" max="330" value="238" step="1"></label></div><p id="ce-budget-readout" class="readout" aria-live="polite"></p><p class="model-note">Hele jorda mottar i gjennomsnitt omtrent 340 W/m² fra sola øverst i atmosfæren. Her endrer du refleksjon og utgående stråling uavhengig. Modellen beregner energioverskudd, ikke en framtidig temperatur. Virkelig klima har skyer, hav og mange tilbakekoblinger.</p></div><div class="concept-grid"><article class="concept"><h4>Albedo = andelen som reflekteres</h4><p>Lys snø og is reflekterer mye. Mørkt hav absorberer mer. Mindre is kan derfor gi mer oppvarming og enda mer issmelting: en <strong>positiv tilbakekobling</strong>.</p></article><article class="concept"><h4>Flere påvirkninger</h4><p>Drivhusgasser, skyer, aerosoler og vulkanutbrudd påvirker balansen. Solaktivitet og jordas bane varierer også, på ulike tidsskalaer.</p></article></div>`
  },
  {
    title: 'Fra stråling til konsekvenser',
    body: `<div class="concept-grid"><article class="concept"><h4>UV har både nytte og skadevirkninger</h4><p>Noe UVB bidrar til vitamin D. For mye UV skader hud og øyne og øker risikoen for hudkreft. Brunfarge er en beskyttelsesreaksjon, ikke et tegn på at UV er ufarlig.</p></article><article class="concept"><h4>Et varmere hav tar større plass</h4><p>Havnivået øker når sjøvann varmes og utvider seg, og når landis smelter og tilfører vann. Smelting av flytende sjøis gir svært liten direkte havnivåendring.</p></article><article class="concept"><h4>Klima er mer enn middeltemperatur</h4><p>Oppvarming endrer blant annet nedbør, ekstremhendelser, naturmiljø og isdekke. Hvor store endringene blir, avhenger av utslipp og klimasystemets respons.</p></article></div>`
  }
];

const atmosphereQuestions = [
  {id:'ce-a-01',type:'mcq',level:'Start',prompt:'Hvilken rekkefølge viser økende energi per UV-foton?',choices:['UVC → UVB → UVA','UVA → UVB → UVC','UVB → UVC → UVA','Alle UV-fotoner har samme energi'],correct:1,answer:'UVA har lengst bølgelengde og lavest fotonenergi, UVC kortest bølgelengde og høyest energi. Kortere λ betyr høyere f og E = hf.'},
  {id:'ce-a-02',type:'open',level:'Start',prompt:'Hva er ozon, og hvorfor har ozon i stratosfæren betydning for livet på jorda?',answer:'Ozon er O<sub>3</sub>: molekyler med tre oksygenatomer. Ozon absorberer mye skadelig UV, særlig UVB. Oksygen og ozon stopper solas UVC før den når bakken.'},
  {id:'ce-a-03',type:'mcq',level:'Bruk',prompt:'Hva betyr «ozonhull»?',choices:['Et område helt uten atmosfære','Et permanent hull i et fast ozonskall','Kraftig, sesongvis uttynning av ozonlaget','Et område med ekstra mye CO₂'],correct:2,answer:'Det er sterkt reduserte ozonmengder, særlig i den antarktiske våren. Ozonlaget er en del av atmosfæren, ikke et fast skall med et fysisk hull.'},
  {id:'ce-a-04',type:'open',level:'Bruk',prompt:'En elev sier: «UVA er ufarlig, for det er UVB som gir solbrenthet.» Vurder påstanden.',answer:'Påstanden er feil. UVB er en viktig årsak til solbrenthet, men UVA kan også skade huden, bidrar til hudaldring og øker risikoen for hudkreft. At UV har lavere fotonenergi betyr ikke at det er ufarlig.'},
  {id:'ce-a-05',type:'open',level:'Bruk',prompt:'Forklar kort hvordan sollys kan bidra både til vitamin D og til helseskade.',answer:'UVB bidrar til vitamin D-dannelse i huden. For stor UV-eksponering kan skade DNA, gi solbrenthet og øke risikoen for hudkreft. Skadevirkninger gjelder både sol og kunstige UV-kilder.'},
  {id:'ce-a-06',type:'mcq',level:'Start',prompt:'Hvilken beskrivelse treffer den naturlige drivhuseffekten best?',choices:['Atmosfæren produserer ekstra energi','Ozonlaget reflekterer all varme tilbake til jorda','Drivhusgasser absorberer deler av jordas IR-stråling og sender IR i alle retninger','CO₂ stopper alt synlig sollys'],correct:2,answer:'Bakken absorberer solenergi og sender ut IR. Drivhusgasser absorberer bestemte deler av IR-spekteret og emitterer IR i alle retninger. Energi skapes ikke i prosessen.'},
  {id:'ce-a-07',type:'open',level:'Bruk',prompt:'Forklar forskjellen mellom ozonlagets beskyttelse og drivhuseffekten. Ta med retningen og typen stråling.',answer:'Ozonlaget absorberer mye <strong>innkommende UV fra sola</strong>. Drivhuseffekten handler om absorpsjon og emisjon av <strong>utgående infrarød varmestråling fra jorda</strong>. De beskriver ulike strålingsprosesser, selv om ozon også er en drivhusgass.'},
  {id:'ce-a-08',type:'number',level:'Bruk',prompt:'Jorda mottar i en enkel global middelmodell 340 W/m² solstråling. Albedoen er 30 %. Hvor mye solenergi absorberes?',value:238,tolerance:1,unit:'W/m²',hint:'70 % absorberes når 30 % reflekteres.',answer:'Absorbert = 340 · (1 − 0,30) = <strong>238 W/m²</strong>. Resten, 102 W/m², reflekteres.'},
  {id:'ce-a-09',type:'number',level:'Bruk',prompt:'Absorbert solstråling er 238 W/m². Utgående varmestråling er 230 W/m². Hvor stort er energioverskuddet per kvadratmeter?',value:8,tolerance:.1,unit:'W/m²',hint:'Energioverskudd per sekund og areal = inn − ut.',answer:'238 − 230 = <strong>8 W/m²</strong>. Jordsystemet får da tilført energi. Dette er ikke nok informasjon til å beregne en bestemt temperaturøkning.'},
  {id:'ce-a-10',type:'mcq',level:'Bruk',prompt:'Hva skjer i utgangspunktet når lys is erstattes av mørkt hav, dersom alt annet er likt?',choices:['Albedoen øker og mindre solenergi absorberes','Albedoen synker og mer solenergi absorberes','Solstrålingen endres til UV','Ingen energiendring, siden bare fargen endres'],correct:1,answer:'Mørkt hav reflekterer mindre enn lys is. Mer solenergi absorberes. Det kan forsterke oppvarming og issmelting: en positiv tilbakekobling.'},
  {id:'ce-a-11',type:'open',level:'Utfordring',prompt:'Forklar hvorfor mer CO₂ kan gi oppvarming selv om solas innstråling er uendret. Begynn med en jord i strålingsbalanse.',answer:'Mer CO₂ øker atmosfærens absorpsjon i deler av IR-spekteret. Ved uendret temperatur blir mindre energi sendt ut til verdensrommet. Innstrålingen er da større enn utstrålingen. Jordsystemet varmes og utstrålingen øker til en ny balanse kan oppstå.'},
  {id:'ce-a-12',type:'open',level:'Bruk',prompt:'Gi to hovedforklaringer på at global oppvarming gir høyere havnivå. Hvorfor gir flytende sjøis en mye mindre direkte effekt?',answer:'Varmere sjøvann utvider seg, og smelting av landis tilfører vann til havet. Flytende sjøis fortrenger allerede omtrent den vannmengden den gir fra seg når den smelter. Derfor er den direkte havnivåeffekten svært liten.'},
  {id:'ce-a-13',type:'open',level:'Utfordring',prompt:'En modell viser at økt albedo kan balansere redusert varmetap. Kan dette alene brukes som bevis for at en bestemt klimamanipulasjon er trygg? Begrunn med modellens begrensninger.',answer:'Nei. En energibalanse viser bare ett gjennomsnittlig forhold mellom inn og ut. Den beskriver ikke regionale temperaturer, nedbør, ozon, økosystemer, havkjemi eller mange tilbakekoblinger. En balansert global energisum er ikke tilstrekkelig for å avgjøre alle konsekvenser.'},
  {id:'ce-a-14',type:'mcq',level:'Bruk',prompt:'Hva betyr positiv tilbakekobling i «mindre is → mer absorbert solenergi → varmere → mindre is»?',choices:['At utviklingen er ønskelig','At en endring forsterker seg selv','At temperaturen alltid øker lineært','At energien skapes av isen'],correct:1,answer:'«Positiv» betyr at den opprinnelige endringen forsterkes. Det betyr ikke at utviklingen er god, og det sier ikke at økningen må være lineær.'}
];

function mountAtmosphere(root,api){
  const $=s=>root.querySelector(s), uv=$('#ce-uv'),ozone=$('#ce-ozone'),greenhouse=$('#ce-greenhouse'),albedo=$('#ce-albedo'),outgoing=$('#ce-outgoing');
  const pathwaysScope='#ce-pathways';
  const fmt=n=>Number(n).toLocaleString('nb-NO',{maximumFractionDigits:1});
  function pathways(t){
    const kind=uv.value,oz=+ozone.value/100,gh=+greenhouse.value/100;
    const passing=kind==='UVA'?7:kind==='UVC'?0:Math.round(7-6*oz);
    const uvX=i=>65+i*34;
    const photons=Array.from({length:8},(_,i)=>{const y=52+((t*32+i*21)%156),stopped=i>=passing;return y<112||!stopped?`<circle cx="${uvX(i)}" cy="${y}" r="3.5" fill="#9c76bd" opacity=".85"/>`:`<circle cx="${uvX(i)}" cy="${116+(i%2)*5}" r="${3+Math.sin(t*4+i)}" fill="#9c76bd" opacity=".3"/>`;}).join('');
    const irDots=Array.from({length:7},(_,i)=>{const absorbed=i<Math.round(gh*7),phase=(t*.3+i/7)%1;const x=470+i*26;let y=212-phase*158;if(absorbed&&y<118&&i%2===0)y=118+(118-y);return `<circle cx="${x}" cy="${y}" r="3.6" fill="#ce8069"/>`;}).join('');
    const arrow='<path d="M-5 5L0 0L5 5" fill="none" stroke="currentColor" stroke-width="2"/>';
    $('#ce-pathways').innerHTML=ceSvg('Sammenlikning: UV filtreres av oksygen og ozon, mens drivhusgasser absorberer jordas infrarøde stråling',`<path d="M380 18V249" stroke="#c9d6e2" stroke-dasharray="4 6"/><text class="ce-label" x="190" y="25" text-anchor="middle">Inn fra sola: ${kind}</text><text class="ce-label" x="570" y="25" text-anchor="middle">Ut fra jorda: infrarødt</text><rect x="33" y="105" width="314" height="26" rx="13" fill="#9d83bc" opacity="${.1+.2*oz}"/><rect x="414" y="105" width="314" height="26" rx="13" fill="#d29a78" opacity="${.08+.22*gh}"/><text x="190" y="97" text-anchor="middle">O₂ + O₃ i atmosfæren</text><text x="570" y="97" text-anchor="middle">Drivhusgasser</text><path d="M33 218H347M414 218H728" stroke="#879d91" stroke-width="9"/><text x="190" y="244" text-anchor="middle">Jordoverflaten</text><text x="570" y="244" text-anchor="middle">Jordoverflaten</text>${Array.from({length:8},(_,i)=>`<path d="M${uvX(i)} 51V${i<passing?208:108}" stroke="#a886c4" opacity=".3" stroke-width="2"/>`).join('')}${photons}<path d="M450 49V207" stroke="#d4ac53" stroke-width="3" opacity=".7"/><text class="ce-faint" x="423" y="66" text-anchor="middle">Sollys</text><path d="M479 208V55M635 208V55" stroke="#ce8069" stroke-width="2" opacity="${1-gh*.7}"/><path d="M558 207V121Q594 118 594 200" fill="none" stroke="#ce8069" stroke-width="3" opacity="${.1+gh*.8}"/>${irDots}<g transform="translate(479 52)" style="color:#ce8069">${arrow}</g><g transform="translate(594 204) rotate(180)" style="color:#ce8069;opacity:${gh}">${arrow}</g><path d="M630 170H660" stroke="#ac978e"/><text class="ce-faint" x="668" y="165">IR også</text><text class="ce-faint" x="668" y="183">nedover</text>`,258);
    $('#ce-ozone-value').textContent=oz>.8?'Vanlig mengde':oz>.3?'Redusert mengde':'Sterkt redusert mengde';
    $('#ce-greenhouse-value').textContent=gh>.7?'Høy':gh>.3?'Middels':'Lav';
    const uvText=kind==='UVA'?'Det meste av UVA passerer ozonlaget.':kind==='UVC'?'UVC filtreres av oksygen og ozon.':oz>.7?'Mye UVB absorberes av ozonlaget.':'Mindre ozon → mer UVB gjennom.';
    $('#ce-pathways-readout').innerHTML=ceReadoutRow(kind,uvText)+ceReadoutRow('Infrarød stråling','Mer absorpsjon → mer IR også tilbake mot bakken.');
  }
  function budget(){
    const a=+albedo.value/100,out=+outgoing.value,absorbed=340*(1-a),reflected=340*a,net=absorbed-out;
    const bars=[['Solstråling inn',340,'#d8b35c'],['Reflektert',reflected,'#93a6b9'],['Absorbert',absorbed,'#6e9fb0'],['Varmestråling ut',out,'#cc8d79']];
    $('#ce-budget').innerHTML=ceSvg('Global strålingsbalanse: innkommende, reflektert, absorbert og utgående energi',`${bars.map(([label,v,c],i)=>`<text x="25" y="${42+i*42}" class="ce-label">${label}</text><rect x="205" y="${24+i*42}" width="${v/340*410}" height="25" rx="6" fill="${c}"/><text x="${Math.max(255,220+v/340*410)}" y="${42+i*42}">${fmt(v)} W/m²</text>`).join('')}<text class="ce-faint" x="205" y="208">Absorbert = innkommende · (1 − albedo)</text>`,221);
    $('#ce-albedo-value').textContent=`${fmt(a*100)} %`;
    $('#ce-outgoing-value').textContent=`${fmt(out)} W/m²`;
    const state=Math.abs(net)<.1?'Balanse: ingen netto energiendring.':net>0?'Energioverskudd → oppvarming.':'Energiunderskudd → avkjøling.';
    $('#ce-budget-readout').innerHTML=ceReadoutRow('Netto energistrøm',`${net>0?'+':''}${fmt(net)} W m<sup>−2</sup>`)+ceReadoutRow('Temperaturutvikling',state);
  }
  [uv,ozone,greenhouse].forEach(el=>el.addEventListener('input',()=>api.repaint(pathwaysScope)));
  [albedo,outgoing].forEach(el=>el.addEventListener('input',budget));
  budget();api.onFrame(pathways,pathwaysScope);
}

export const topics=[
  {id:'atmosfaeren',title:'UV, ozon og drivhuseffekt',kicker:'Stråling møter atmosfæren',summary:'Skill ozonbeskyttelse fra drivhuseffekt, følg stråling gjennom atmosfæren og utforsk jordas energibalanse.',sections:ceCompactSections(atmosphereSections),terms:[
    {term:'UV-stråling',definition:'Elektromagnetisk stråling med kortere bølgelengder enn synlig fiolett lys. Deles gjerne i UVA, UVB og UVC.'},
    {term:'Ozon',definition:'O₃, et molekyl med tre oksygenatomer. Ozon i stratosfæren absorberer mye skadelig UV.'},
    {term:'Ozonhull',definition:'Kraftig, sesongvis reduksjon av ozonmengden i stratosfæren; særlig over Antarktis.'},
    {term:'KFK',definition:'Klorfluorkarboner. Klor fra disse langlivede stoffene kan bidra til nedbrytning av stratosfærisk ozon.'},
    {term:'Infrarød stråling',definition:'Elektromagnetisk stråling med lengre bølgelengder enn synlig rødt lys. Jorda sender ut mesteparten av sin varmestråling i IR.'},
    {term:'Drivhusgass',definition:'Gass som absorberer og emitterer infrarød stråling, for eksempel vanndamp, CO₂, metan og lystgass.'},
    {term:'Albedo',definition:'Andelen innkommende stråling som en overflate eller planet reflekterer.'},
    {term:'Energibalanse',definition:'Forholdet mellom tilført og avgitt energi. Energioverskudd varmer jordsystemet, mens energiunderskudd kjøler det.'},
    {term:'Positiv tilbakekobling',definition:'En prosess som forsterker den opprinnelige endringen. «Positiv» betyr forsterkende, ikke nødvendigvis ønskelig.'},
    {term:'Termisk ekspansjon',definition:'At et stoff vanligvis får større volum når temperaturen øker. Oppvarming av havet bidrar derfor til høyere havnivå.'}
  ],questions:atmosphereQuestions,resources:[{label:'WHO: UV-stråling og virkninger',url:'https://www.who.int/health-topics/ultraviolet-radiation'},{label:'PhET: drivhuseffekten',url:'https://phet.colorado.edu/en/simulations/greenhouse?locale=en'},{label:'UNEP: spørsmål og svar om ozonlaget',url:'https://ozone.unep.org/sites/default/files/2023-05/Final_20Qs%202022%20full%20document_26April2023_digital%20version.pdf'}],mount:mountAtmosphere}
];
