import {universeTimelineHtml, mountUniverseTimeline} from './cosmology-timeline.js?v=20261116-layout2';
import {bigBangEvidenceHtml, mountBigBangEvidence} from './bigbang-evidence.js?v=20261129-kosmologi';

import {blackbodyLabHtml as ceBlackbodyModel, mountBlackbodyLab} from './blackbody-lab.js?v=20261129-kosmologi';

export {blackbodyPhysics} from './blackbody-viewport.js?v=20261129-planck-sammenlikning';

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
#section-universet-0{--ce-intro-pad:clamp(16px,2.6vw,30px);display:grid;grid-template-columns:minmax(0,1.15fr) minmax(0,1fr);grid-template-rows:auto auto auto}
#section-universet-0::before{content:"";grid-area:1/1/3/-1;border:1px solid var(--line);border-radius:15px;background:var(--surface);box-shadow:var(--shadow)}
#section-universet-0>h2{grid-area:1/1;z-index:1;display:block;margin:0;padding:var(--ce-intro-pad) var(--ce-intro-pad) 0;font-size:clamp(20px,2.1vw,29px);line-height:1.16;letter-spacing:-.025em;text-wrap:balance}
#section-universet-0>h2 .section-index{display:none}
#section-universet-0>.ce-planck-intro{grid-area:2/1;z-index:1;min-width:0;padding:12px var(--ce-intro-pad) var(--ce-intro-pad);color:var(--muted);line-height:1.56}
.ce-planck-intro p{margin:0 0 9px;font-size:clamp(13px,1.06vw,15px)}
.ce-planck-intro p:last-of-type{margin-bottom:14px}
.ce-vision-band{display:grid;grid-template-columns:1fr auto 1fr;gap:5px 8px;width:min(100%,390px);max-width:100%;margin:0;color:var(--muted);font-size:clamp(10px,1vw,12px);font-variant-numeric:tabular-nums}
.ce-vision-band::before{content:"";grid-column:1/-1;height:8px;border-radius:5px;background:linear-gradient(90deg,#692190 0%,#504beb 13%,#2e8cea 22%,#35c3d1 28%,#51b63b 40%,#efdc45 49%,#ff8c31 60%,#d3323b 77%,#86132e 100%)}
.ce-vision-band figcaption{grid-column:2;grid-row:2;color:var(--ink);font-weight:650}
.ce-vision-band span:last-child{text-align:right}
#section-universet-0>.ce-vision-figure{grid-area:1/2/3;z-index:1;position:relative;min-height:230px;margin:0;border-radius:0 15px 15px 0;overflow:hidden;background:#121d32}
.ce-vision-figure img{position:absolute;inset:0;display:block;width:100%;height:100%;object-fit:cover;object-position:24% 50%}
#section-universet-0>#ce-blackbody-model{grid-area:3/1/4/-1}
@media(max-width:1030px){
 #section-universet-0{grid-template-columns:minmax(0,1fr);grid-template-rows:auto auto auto auto}
 #section-universet-0::before{grid-area:1/1/4/-1}
 #section-universet-0>h2{text-wrap:pretty}
 #section-universet-0>.ce-vision-figure{grid-area:3/1;min-height:0;aspect-ratio:2.15;max-height:290px;border-radius:0 0 15px 15px}
 #section-universet-0>#ce-blackbody-model{grid-area:4/1}
}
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
.ce-choice-row{display:flex;gap:.5rem;flex-wrap:wrap;margin:.8rem 0}
.ce-choice-row button{font:inherit;padding:.5rem .75rem;border:1px solid var(--line,#bacbd9);border-radius:9px;background:transparent;color:inherit;cursor:pointer}
.ce-choice-row button[aria-pressed="true"]{background:var(--green-soft,#e0edf8);border-color:var(--green,#4f81ad);color:var(--green,#183b62)}
.ce-timeline-description{padding:.8rem 1rem;border-left:3px solid #7395ba;background:rgba(108,145,182,.08);min-height:4.5rem}
.ce-star-stages{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:.65rem;margin:.8rem 0}
.ce-star-stages div{padding:.8rem;border:1px solid var(--line,#d7e1ea);border-radius:12px}
.ce-star-stages strong{display:block;margin-bottom:.25rem}
.ce-life{display:grid;grid-template-columns:1fr 1fr;gap:.7rem}
.ce-life article{padding:1rem;border-radius:13px;background:rgba(108,145,182,.08)}
.ce-life h4{margin:0 0 .5rem}
.ce-life p{margin:.35rem 0}
.ce-keyline{font-size:1.05rem;margin:.75rem 0}
@media(max-width:600px){.ce-life,.ce-star-stages{grid-template-columns:1fr}.ce-widget svg text{font-size:16px}.ce-widget svg .ce-faint{font-size:14px}}
</style>`;

// Keep model assumptions available without pushing the controls off screen.
const ceCompactSections = sections => sections.map(section => ({
  ...section,
  body: section.body.replace(/<p class="model-note">((?:Noen utvalgte|Skjematisk utsnitt|Skjematisk modell|Hele jorda)[\s\S]*?)<\/p>/g, (_, text) => {
    const summary = text.startsWith('Noen utvalgte') ? 'Om spektrallinjene og forskyvningen'
      : text.startsWith('Skjematisk utsnitt') ? 'Forenklinger i universmodellen'
      : text.startsWith('Hele jorda') ? 'Om energimodellen' : 'Skjematisk modell · forutsetninger';
    return `<details class="ce-model-details"><summary>${summary}</summary><p class="model-note">${text}</p></details>`;
  }).replace(/<div class="(?:concept-grid|ce-life)">([\s\S]*?)<\/div>/g, (_, inner) => `<dl class="concept-grid ce-definitions">${inner.replace(/<article(?: class="concept")?><h4>([\s\S]*?)<\/h4>([\s\S]*?)<\/article>/g, (match, term, definition) => `<div class="concept"><dt>${term}</dt><dd>${definition}</dd></div>`)}</dl>`)
}));

const ceFrac = (num, den) => `<span class="frac"><span class="num">${num}</span><span class="den">${den}</span></span>`;
const ceReadoutRow = (label, value) => `<span class="ce-readout-row"><span>${label}</span><strong>${value}</strong></span>`;

const universeSections = [
  {
    title: 'Hvorfor ser vi akkurat de bølgelengdene vi gjør?',
    body: `${ceStyles}
    <div class="ce-planck-intro">
      <p>Øynene våre er tilpasset sollyset, den viktigste lyskilden på jorda. Sola stråler ved mange bølgelengder, og strålingen per nanometer er sterkest i området vi kan se, omtrent 380–780 nanometer.</p>
      <p>Alle varme gjenstander sender ut stråling. Temperaturen påvirker hvordan strålingen fordeler seg over bølgelengdene.</p>
      <p>Legg merke til hvor mye sola stråler ved de ulike bølgelengdene. Endre temperaturen og se hvordan utstrålingskurven ser ut for andre gjenstander.</p>
      <figure class="ce-vision-band"><figcaption>Synlig lys</figcaption><span>380 nm</span><span>780 nm</span></figure>
    </div>
    <figure class="ce-vision-figure"><img src="bolger-straling/sollys-og-syn.webp" width="1672" height="941" alt="Sola ved horisonten og et menneskeøye med regnbuefarget gjenskinn." decoding="async"></figure>
    ${ceBlackbodyModel}`
  },
  {
    title: 'Stjerner: masse bestemmer livsløpet',
    body: `<div class="concept-grid"><article class="concept"><h4>En stjerne lager energi ved fusjon</h4><p>I hovedserien smelter hydrogenkjerner sammen til helium. Litt av massen omdannes til energi. Tyngdekraften trekker innover; trykket fra varm gass og stråling virker utover.</p></article><article class="concept"><h4>En galakse er et stjernesystem</h4><p>Sola er én av Melkeveiens hundrevis av milliarder stjerner. Et <strong>lysår er en avstand</strong>: så langt lys går på ett år. Når vi ser langt ut, ser vi også tilbake i tid.</p></article></div><div class="ce-life"><article><h4>Stjerner med masse omtrent som sola</h4><p>Gassky → hovedseriestjerne → rød kjempe → gasslag støtes ut → <strong>hvit dverg</strong>.</p><p>Den hvite dvergen er en varm rest som gradvis kjøles. Sola blir ikke en supernova.</p></article><article><h4>Massive stjerner</h4><p>Gassky → hovedseriestjerne → superkjempe → mange ender i <strong>supernova</strong>.</p><p>Den kollapsede kjernen kan bli en <strong>nøytronstjerne eller et sort hull</strong>. Slutten avhenger blant annet av massen og massetapet.</p></article></div><p class="model-note">Forenklet oversikt. Massive stjerner lever vanligvis kortere fordi de bruker brenselet mye raskere. En rød stjerne kan være svært stor selv om overflaten er kjøligere enn på en blå stjerne.</p>`
  },
  {
    title: 'Lys avslører temperatur, grunnstoffer og bevegelse',
    body: `<div class="concept-grid"><article class="concept"><h4>Kurvens topp → temperatur</h4><p>Varmere overflate gir kortere toppbølgelengde. Blåhvite stjerner er varmere enn røde. Toppbølgelengden alene forteller ikke stjernens størrelse.</p></article><article class="concept"><h4>Linjemønster → grunnstoffer</h4><p>Atomer absorberer og sender ut bestemte bølgelengder. Mørke absorpsjonslinjer i stjernelyset viser hvilke grunnstoffer som finnes i gassen lyset har passert.</p></article><article class="concept"><h4>Linjenes forskyvning → bevegelse</h4><p>Ved lokal bevegelse <strong>fra oss</strong> blir bølgelengdene lengre: rødforskyvning. <strong>Mot oss</strong> gir kortere bølgelengder: blåforskyvning.</p></article></div><div class="model ce-widget"><h4>Samme fingeravtrykk, ny plassering</h4><div id="ce-lines"></div><div class="controls"><label class="control" for="ce-element">Grunnstoff<select id="ce-element"><option value="hydrogen">Hydrogen</option><option value="helium">Helium</option></select></label><label class="control" for="ce-shift">Spektral forskyvning z: <output id="ce-shift-value" class="ce-value">0,000</output><input id="ce-shift" type="range" min="-60" max="120" value="0" step="2"></label></div><p id="ce-lines-readout" class="readout"></p><p class="model-note">Noen utvalgte synlige linjer er vist. λ<sub>observert</sub> = (1 + z) · λ<sub>referanse</sub>. Her styrer du forskyvningen direkte, ikke en hastighet. For fjerne galakser skyldes mye av rødforskyvningen at rommet har utvidet seg mens lyset reiste.</p></div>`
  },
  {
    title: 'Et univers som utvider seg og kjøles ned',
    body: `<p class="key">Big Bang-modellen beskriver hvordan et tidlig, varmt og tett univers utvider seg og kjøles ned. Følg hvordan nye partikler og systemer kan dannes når forholdene endrer seg.</p>${universeTimelineHtml}`
  },
  {
    title: 'Tre spor etter Big Bang',
    body: bigBangEvidenceHtml
  }
];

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

const universeQuestions = [
  {"id":"wv-f13","type":"open","level":"Bruk","prompt":"Absorpsjonslinjene i lyset fra en stjerne er flyttet mot lengre bølgelengder sammenlignet med samme grunnstoff målt i laboratoriet. Hva kaller vi dette, og hva kan det fortelle om bevegelsen?","answer":"Det er <strong>rødforskyvning</strong>. For en stjerne kan det skyldes at stjernen beveger seg fra oss langs synslinjen. For fjerne galakser må universets utvidelse også tas med i forklaringen."},
  {id:'ce-u-01',type:'mcq',level:'Start',prompt:'Hva er et lysår?',choices:['Tiden lyset bruker fra sola til jorda','Avstanden lys tilbakelegger på ett år','Alderen til en stjerne','Hastigheten til lyset i et vakuum'],correct:1,answer:'Et lysår er en <strong>avstand</strong>, omtrent 9,46 billioner kilometer. Lysets reisetid gjør samtidig at vi ser fjerne objekter slik de var tidligere.'},
  {id:'ce-u-02',type:'open',level:'Start',prompt:'Forklar forskjellen på en stjerne og en galakse. Bruk sola og Melkeveien som eksempler.',hint:'Hva produserer lys, og hva er en samling av mange slike objekter?',answer:'Sola er en stjerne: en varm kule av gass/plasma som i hovedserien lager energi ved fusjon. Melkeveien er galaksen sola tilhører: et gravitasjonsbundet system av svært mange stjerner, gass, støv og mørk materie.'},
  {id:'ce-u-03',type:'mcq',level:'Start',prompt:'Hva er hovedkilden til solas energi nå?',choices:['Forbrenning av hydrogen med oksygen','Kjernespalting av uran','Fusjon der hydrogenkjerner bygger helium','Reflektert lys fra andre stjerner'],correct:2,answer:'Hydrogenkjerner fusjonerer til helium i solas indre. Litt av massen omdannes til energi. Dette er en kjernereaksjon, ikke vanlig forbrenning.'},
  {id:'ce-u-04',type:'open',level:'Bruk',prompt:'En elev sier: «Alle stjerner eksploderer og blir sorte hull.» Rett påstanden og beskriv to ulike hovedforløp.',answer:'Stjerner omtrent som sola blir røde kjemper, støter fra seg ytre lag og etterlater en hvit dverg. Massive stjerner kan ende i supernova og etterlate en nøytronstjerne eller et sort hull. Startmasse og massetap er avgjørende.'},
  {id:'ce-u-05',type:'mcq',level:'Bruk',prompt:'Stjerne A har toppbølgelengde 400 nm; stjerne B har toppbølgelengde 900 nm. Hva kan vi konkludere?',choices:['A har varmere overflate enn B','A er nødvendigvis større enn B','B har varmere overflate enn A','B må være nærmere jorda'],correct:0,answer:'Kortere toppbølgelengde betyr høyere overflatetemperatur. Kurvens topp alene avgjør verken stjernens størrelse eller avstand.'},
  {id:'ce-u-06',type:'number',level:'Bruk',prompt:'For en tilnærmet svart stråler er λ<sub>topp</sub> · T ≈ 2 898 000 nm·K. En stjerne har T = 6000 K. Finn toppbølgelengden i nm.',value:483,tolerance:2,unit:'nm',hint:'Del konstanten på temperaturen.',answer:`<div class="calc-lines"><div class="calc-row"><span class="calc-lhs">λ<sub>topp</sub></span><span class="calc-eq">=</span><span class="calc-rhs">${ceFrac('2 898 000 nm·K','6000 K')}</span></div><div class="calc-row"><span class="calc-lhs"></span><span class="calc-eq">=</span><span class="calc-rhs"><strong>483 nm</strong></span></div></div>Stjernen sender likevel ut mange bølgelengder; fargen er ikke bare fargen ved toppen.`},
  {id:'ce-u-07',type:'open',level:'Bruk',prompt:'Hvorfor kan mørke linjer i et stjernespekter brukes til å finne grunnstoffer i stjernens atmosfære?',answer:'Atomene i gassen absorberer bestemte fotonenergier som passer til energiforskjellene mellom tillatte nivåer. Det gir mørke linjer ved bestemte bølgelengder. Hvert grunnstoff har et karakteristisk mønster som kan sammenliknes med laboratoriemålinger.'},
  {id:'ce-u-08',type:'mcq',level:'Bruk',prompt:'I et laboratoriemønster ligger en linje ved 486 nm. I et fjernt objekts spekter ligger samme linje ved 510 nm. Hva viser dette?',choices:['Grunnstoffet er blitt et annet grunnstoff','Blåforskyvning','Rødforskyvning','At objektet nødvendigvis er varmere'],correct:2,answer:'510 nm er lengre bølgelengde enn 486 nm: rødforskyvning. Hele linjemønsterets forskyvning brukes til å skille dette fra et annet grunnstoff.'},
  {id:'ce-u-09',type:'number',level:'Bruk',prompt:'Bruk λ<sub>observert</sub> = (1 + z) · λ<sub>referanse</sub>. En hydrogenlinje har referansebølgelengde 656 nm og rødforskyvning z = 0,10. Finn observert bølgelengde.',value:721.6,tolerance:1,unit:'nm',hint:'z = 0,10 betyr at bølgelengden øker med 10 %.',answer:'λ<sub>observert</sub> = 1,10 · 656 nm = <strong>721,6 nm</strong>. Grunnstoffets linjer er flyttet samlet mot lengre bølgelengder.'},
  {id:'ce-u-10',type:'open',level:'Utfordring',prompt:'«De røde stjernene er på vei bort fra oss, og de blå er på vei mot oss.» Hvorfor kan vi ikke bruke stjernens samlede farge på denne måten?',answer:'Stjernens samlede farge avhenger sterkt av overflatetemperaturen og kan også påvirkes av støv. Bevegelse bestemmes ved å sammenlikne <strong>plasseringen til kjente spektrallinjer</strong> med laboratoriets linjer. En naturlig blå stjerne kan ha et rødforskjøvet linjemønster.'},
  {id:'ce-u-11',type:'mcq',level:'Start',prompt:'Hva skjedde omtrent 380 000 år etter Big Bang?',choices:['Solsystemet ble dannet','Universet ble kaldt nok til at nøytrale atomer kunne dannes og lyset kunne reise langt','De første protonene ble til jern','Alle galakser sluttet å bevege seg'],correct:1,answer:'Elektroner ble bundet til atomkjerner. Dermed ble det langt færre frie elektroner som spredte lyset. Universet ble gjennomsiktig; vi observerer den gamle strålingen som kosmisk bakgrunnsstråling.'},
  {id:'ce-u-12',type:'open',level:'Bruk',prompt:'Nevn tre observasjoner som støtter Big Bang-modellen, og forklar kort hva hver av dem viser.',answer:'<strong>Rødforskyvning:</strong> På store skalaer utvider universet seg. <strong>Kosmisk bakgrunnsstråling:</strong> Gammelt, avkjølt lys passer med et varmt tidlig univers. <strong>Lette grunnstoffer:</strong> Mengdene hydrogen og helium samsvarer med kjernedannelse i den tidlige varme fasen.'},
  {id:'ce-u-13',type:'open',level:'Utfordring',prompt:'Bakgrunnsstrålingen ble sendt ut da universet var omtrent 3000 K. Hvorfor observeres den i dag som kald mikrobølgestråling?',answer:'Universet har utvidet seg mens fotonene har reist. Bølgelengdene er strukket og energien per foton er blitt lavere. Hele strålingsspekteret er rødforskjøvet og svarer i dag til omtrent 2,7 K.'},
  {id:'ce-u-14',type:'open',level:'Utfordring',prompt:'I en modell øker universets skalafaktor fra 1 til 2. Hva skjer med avstanden mellom fjerne, ubundne galaksegrupper og med bølgelengden til lys som reiser gjennom universet? Hva skjer med jordas størrelse?',answer:'I den forenklede modellen dobles galakseavstandene og lysets bølgelengde. Jorda dobles ikke. Elektromagnetiske og gravitasjonelle bindinger holder lokale systemer sammen; de følger ikke universets utvidelse på denne måten.'}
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

function mountUniverse(root, api) {
  const $ = s => root.querySelector(s);
  const shift = $('#ce-shift');
  const element = $('#ce-element');
  const lineSets = {hydrogen:[410.2,434.0,486.1,656.3],helium:[402.6,447.1,501.6,587.6,667.8]};
  const fmt = (n,d=0) => Number(n).toLocaleString('nb-NO',{minimumFractionDigits:d,maximumFractionDigits:d});
  function spectra() {
    const z = +shift.value/1000, lines = lineSets[element.value];
    const x = nm => 70+(nm-350)/450*630;
    const gradient = `<defs><linearGradient id="ce-lines-gradient"><stop stop-color="#93a6b9"/><stop offset=".066" stop-color="#93a6b9"/><stop offset=".067" stop-color="#9a5db5"/><stop offset=".222" stop-color="#5282c5"/><stop offset=".333" stop-color="#65ac95"/><stop offset=".511" stop-color="#e9cf74"/><stop offset=".6" stop-color="#df9b74"/><stop offset=".955" stop-color="#c06b70"/><stop offset=".956" stop-color="#93a6b9"/><stop offset="1" stop-color="#93a6b9"/></linearGradient></defs>`;
    $('#ce-lines').innerHTML = ceSvg('Referanse og observert absorpsjonsspekter med valgfri rødforskyvning',`${gradient}<text class="ce-label" x="70" y="22">Referanse i laboratoriet</text><rect x="70" y="34" width="630" height="38" rx="6" fill="url(#ce-lines-gradient)"/>${lines.map(n=>`<path d="M${x(n)} 34v38" stroke="#183149" stroke-width="3"/>`).join('')}<text class="ce-label" x="70" y="101">Observert spekter</text><rect x="70" y="113" width="630" height="38" rx="6" fill="url(#ce-lines-gradient)"/>${lines.map(n=>`<path d="M${x(n*(1+z))} 113v38" stroke="#183149" stroke-width="3"/>`).join('')}${[350,400,500,600,700,800].map(n=>`<text class="ce-faint" x="${x(n)}" y="176" text-anchor="middle">${n}</text>`).join('')}<text x="390" y="202" text-anchor="middle">Bølgelengde (nm)</text>`,214);
    $('#ce-shift-value').textContent=fmt(z,3);
    const direction = z>0?'Rødforskyvning (lengre bølger)':z<0?'Blåforskyvning (kortere bølger)':'Ingen forskyvning';
    $('#ce-lines-readout').innerHTML = ceReadoutRow('Forskyvning',direction)+ceReadoutRow('Første linje',`${fmt(lines[0],1)} nm → ${fmt(lines[0]*(1+z),1)} nm`)+ceReadoutRow('Grunnstoff',element.value==='hydrogen'?'Hydrogen':'Helium');
  }
  [shift,element].forEach(el=>el.addEventListener('input',spectra));
  spectra();
  const disposeBlackbody=mountBlackbodyLab(root);
  const disposeTimeline=mountUniverseTimeline(root,api);
  const disposeEvidence=mountBigBangEvidence(root,api);
  return ()=>{disposeBlackbody?.();disposeTimeline?.();disposeEvidence?.();};
}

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
  {id:'universet',title:'Stjerner og universet',kicker:'Lys som budbringer',summary:'Les stjernelys: temperatur, grunnstoffer og bevegelse. Følg stjerneliv og sporene etter et varmt, ungt univers.',sections:ceCompactSections(universeSections),terms:[
    {term:'Fusjon',definition:'Lette atomkjerner bindes sammen til tyngre kjerner. I stjerner kan dette frigjøre energi.'},
    {term:'Lysår',definition:'Avstanden lys tilbakelegger på ett år, omtrent 9,46 billioner kilometer.'},
    {term:'Galakse',definition:'Et gravitasjonsbundet system av stjerner, gass, støv og mørk materie.'},
    {term:'Hvit dverg',definition:'En tett, varm stjernerest etter en stjerne med lav eller middels masse. Den kjøles etter hvert som den stråler ut energi.'},
    {term:'Supernova',definition:'En svært kraftig stjerneeksplosjon. En mulig årsak er kjernekollaps i en massiv stjerne.'},
    {term:'Nøytronstjerne',definition:'En svært tett stjernerest som hovedsakelig består av nøytronrikt stoff.'},
    {term:'Sort hull',definition:'Et område i romtiden med en hendelseshorisont som ingenting, heller ikke lys, kan unnslippe innenfra.'},
    {term:'Absorpsjonsspekter',definition:'Et kontinuerlig spekter med mørke linjer der gass har absorbert bestemte bølgelengder.'},
    {term:'Rødforskyvning',definition:'At et kjent linjemønster observeres ved lengre bølgelengder. Kan blant annet skyldes bevegelse fra oss eller universets utvidelse.'},
    {term:'Kosmisk bakgrunnsstråling',definition:'Gammelt lys fra da universet ble gjennomsiktig omtrent 380 000 år etter Big Bang. Observeres nå hovedsakelig som mikrobølger.'}
  ],questions:universeQuestions,resources:[{label:'NASA: stjerner og stjerneliv',url:'https://science.nasa.gov/universe/stars/types/'},{label:'NASA: universets utvikling',url:'https://science.nasa.gov/universe/overview/'},{label:'PhET: utforsk strålingskurver',url:'https://phet.colorado.edu/en/simulations/blackbody-spectrum'},{label:'David Nash: Stjerneposisjoner i Orion (HYG v4.1, CC BY-SA 4.0)',url:'https://github.com/astronexus/HYG-Database'}],mount:mountUniverse},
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
