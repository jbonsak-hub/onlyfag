import {halfLifeHtml, mountHalfLife} from './half-life.js?v=20261213-kjerne';
import {nuclideIntroHtml, mountNuclideIntro} from './nuclide-intro.js?v=20261214-kartlayout';
import {nuclearEnergyHtml, mountNuclearEnergy} from './nuclear-energy.js?v=20261213-kjernebegreper';
import {nuclearLabHtml, mountNuclearLab} from './nuclear-lab.js?v=20261229-ra2';
import {isotopeBuilderHtml, mountIsotopeBuilder} from './isotope-builder.js?v=20261214-kartlayout';
import {decayLessonHTML, mountDecayLesson} from './decay-lesson.js?v=20261214-nuklideguide';
import {radioactivityQuestions} from './radioactivity-questions.js?v=20261215-oksygen18';
import {radonSeriesHtml} from './radon-series.js?v=20261213-straling';
import {ionisationIntroHtml, mountIonisationModels} from './ionisation-models.js?v=20261229-ra2';
import {shieldingHtml, mountShielding} from './shielding.js?v=20261229-ra2';
import {internalExposureHtml, mountDoseModel} from './dose-model.js?v=20261229-ra2';

const style = `<style>
.sv-graphic{display:block;width:100%;height:auto;color:var(--ink,#17233b)}
.sv-graphic text{font-family:inherit;fill:currentColor;font-size:15px}
.sv-graphic .sv-small{font-size:12px;fill:var(--muted,#68748a)}
.sv-graphic .sv-axis{stroke:var(--line,#c9d4e0);stroke-width:1.5}
.ra-status,.sv-status{line-height:1.45;margin:8px 0;font-size:12px}
.ra-keydot{display:inline-block;width:.65rem;height:.65rem;border-radius:50%;margin-right:.3rem}.ra-fieldset{border:0;padding:0;margin:0}.ra-fieldset legend{font-weight:650;margin-bottom:.6rem}.ra-model-split{display:grid;grid-template-columns:1fr 1fr;gap:1rem}.ra-model-split>*{min-width:0}.ra-bars{display:flex;align-items:end;gap:7px;height:60px}.ra-bars i{flex:1;background:#58a6cf;border-radius:4px 4px 0 0}.ra-inline-note{font-size:.88em;color:var(--muted,#68748a)}
#ra-isotope-concepts{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px}
#ra-isotope-concepts>.concept{margin:0;padding:14px 16px;border:1px solid var(--line);border-radius:10px;background:var(--surface)}
#ra-isotope-concepts h3{margin-bottom:5px}
#ra-isotope-concepts p{font-size:13px;line-height:1.55}
#wave-anchor-bygg-en-isotop{width:fit-content;margin:22px 0 8px;font-size:16px;scroll-margin-block-start:68px}
#wave-anchor-bygg-en-isotop:focus-visible{outline:2px solid var(--green);outline-offset:4px;border-radius:2px}
.ra-chart-link{box-sizing:border-box;display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:center;gap:4px 20px;width:fit-content;max-width:100%;margin:12px 0 0;padding:8px 12px;border:1px solid var(--green);border-radius:10px;color:var(--green);background:var(--green-soft);text-decoration:none}
.ra-chart-link:hover,.ra-chart-link:focus-visible{outline:2px solid var(--green);outline-offset:2px}
.ra-chart-link strong{font-size:14px}
.ra-chart-link .ra-chart-arrow{grid-column:2;grid-row:1;font-size:20px}
@media(max-width:660px){#ra-isotope-concepts{grid-template-columns:minmax(0,1fr);gap:8px}}
.ra-calc{display:table;margin:8px 0;font-family:"Cambria Math",Cambria,Georgia,serif;font-size:1.12em;line-height:1.8}.ra-calc-row{display:table-row}.ra-calc-row>span{display:table-cell;vertical-align:middle}.ra-calc-row>span:first-child{text-align:right;padding-right:.25em}.ra-calc-row>span:nth-child(2){text-align:center;padding:0 .3em}.ra-calc-row>span:last-child{text-align:left}.ra-frac{display:inline-grid;grid-template-rows:auto auto;vertical-align:middle;text-align:center;line-height:1.2;margin:.15em .12em}.ra-frac>span:first-child{border-bottom:1px solid currentColor;padding:0 .18em .08em}.ra-frac>span:last-child{padding:.08em .18em 0}.key>p{margin:.35em 0}
@media(max-width:620px){.ra-model-split{grid-template-columns:1fr}.sv-graphic text{font-size:17px}.sv-graphic .sv-small{font-size:14px}}
:is(#wave-anchor-nuklidekart,#wave-anchor-ladning,#wave-anchor-halveringstid,#wave-anchor-bakgrunnsstraling,#wave-anchor-straledoser){width:fit-content;scroll-margin-block-start:68px}
:is(#wave-anchor-nuklidekart,#wave-anchor-ladning,#wave-anchor-halveringstid,#wave-anchor-bakgrunnsstraling,#wave-anchor-straledoser):focus-visible{outline:2px solid var(--green);outline-offset:4px;border-radius:3px}
.embedded :is(#wave-anchor-bygg-en-isotop,#wave-anchor-nuklidekart,#wave-anchor-ladning,#wave-anchor-halveringstid){scroll-margin-block-start:12px}
.content-section:has(>.sv-dose-layout){container:dose-section / inline-size}
.sv-dose-layout{display:grid;grid-template-columns:minmax(0,4fr) minmax(0,5fr);gap:clamp(18px,3vw,36px);align-items:start}
.sv-dose-layout .model{margin:0}
.sv-dose-layout h3{margin:0 0 8px}
.sv-dose-units{margin:0 0 16px}
.sv-dose-units dt{font-weight:700}
.sv-dose-units dd{margin:2px 0 12px}
@container dose-section (max-width:700px){.sv-dose-layout{grid-template-columns:minmax(0,1fr)}}
.sv-applications th[scope="row"]{background:var(--surface);font:inherit;font-weight:700}
#section-radioaktivitet-2>p:first-of-type{text-wrap:pretty}
.rd-lesson+.ra-inline-note{margin-top:9px;font-size:12px}
.ra-dating h3{margin:0 0 6px;font-size:14px}
.ra-dating p{line-height:1.58}
.ra-dating p:last-child{margin-bottom:0}
.ra-dating>div{display:grid;gap:5px 24px}
.topic-page .model.sv-field-model{display:grid;grid-template-columns:minmax(0,1.08fr) minmax(0,1.7fr);align-items:center;gap:16px;max-width:none;padding:16px 20px;--sv-alpha:#c7651c;--sv-beta:#745ac0;--sv-beta-plus:#05816c;--sv-gamma:#166fa3}
.topic-page.dark .model.sv-field-model{--sv-alpha:#ffac69;--sv-beta:#c8a8ff;--sv-beta-plus:#63dfb4;--sv-gamma:#80cafd}
.sv-field-notes{display:grid;gap:10px;font-size:13px;line-height:1.5}
.sv-field-notes p{display:grid;grid-template-columns:26px minmax(0,1fr);gap:9px;margin:0;align-items:baseline}
.sv-field-notes b{font-size:16px;text-align:center}
.sv-field-toggle{display:flex;align-items:center;gap:9px;width:fit-content;min-height:34px;padding:0 10px 0 5px;border:1px solid var(--line);border-radius:7px;color:var(--green);font-weight:650;cursor:pointer}
.sv-field-toggle:hover,.sv-field-toggle:has(:checked){background:var(--green-soft)}
.sv-field-toggle input{width:16px;height:16px;margin:0;accent-color:var(--green);cursor:pointer}
.sv-field-model:not(:has(#sv-show-beta-plus:checked)) .sv-beta-plus{visibility:hidden}
.sv-field-model .model-note{border-top:1px solid var(--line);margin:3px 0 0;padding-top:10px;font-size:12px}
.topic-page .sv-field-model .sv-graphic.sv-electric-field{max-height:clamp(330px,52svh,440px)}
.sv-graphic.sv-electric-field text{font-size:17px;font-weight:650}
@media(min-width:860px){
  .ra-dating>div{grid-template-columns:minmax(0,1fr) minmax(0,1fr)}
}
@media(max-width:759px){
  .topic-page .model.sv-field-model{grid-template-columns:minmax(0,1fr);gap:12px;padding:12px}
  .sv-field-model .model-visual{grid-row:1}
  .sv-field-notes{gap:7px}
  .sv-field-model:not(:has(#sv-show-beta-plus:checked)) #sv-beta-plus-note{display:none}
  .sv-graphic.sv-electric-field text{font-size:19px}
}
@media(max-width:420px){
  .sv-graphic.sv-electric-field text{font-size:20px}
}

.topic-page .sv-field-model .animation-surface>.animation-toolbar{inset:0 auto auto 0}
@media(max-width:600px){
  .sv-applications thead{position:absolute;width:1px;height:1px;margin:-1px;padding:0;overflow:hidden;clip-path:inset(50%)}
  .sv-applications tbody,.sv-applications tr{display:block}
  .sv-applications tbody tr{padding:10px 13px}
  .sv-applications tbody tr+tr{border-top:1px solid var(--line)}
  .sv-applications .compare-table :is(th[scope="row"],td){display:block;padding:0;border:0}
  .sv-applications th[scope="row"]{color:var(--green)}
  .sv-applications td{margin-top:4px}
  .sv-applications td:last-child::before{content:"Formål · ";font-weight:650}
}
</style>`;

const fraction = (top,bottom) => `<span class="ra-frac"><span>${top}</span><span>${bottom}</span></span>`;
const calculation = rows => `<div class="ra-calc" role="math">${rows.map(([left,right,op='='])=>`<div class="ra-calc-row"><span>${left}</span><span>${op}</span><span>${right}</span></div>`).join('')}</div>`;
const isotopeConcepts = `<div id="ra-isotope-concepts" class="concept-grid ra-isotope-intro">
  <div class="concept"><h3>Grunnstoffer</h3><p>Antallet protoner i kjernen bestemmer hvilket grunnstoff atomet tilhører.</p></div>
  <div class="concept"><h3>Isotoper</h3><p>Isotoper har samme protontall og ulikt nøytrontall. Nukleontallet i navnet er summen av protoner og nøytroner. C-12 og C-14 har begge seks protoner og henholdsvis seks og åtte nøytroner.</p></div>
  <div class="concept"><h3>Radioaktive kjerner</h3><p>En kjerne kan være ustabil hvis den har for mange eller for få nøytroner, eller har ekstra energi. Den kan bli stabil ved å sende ut stråling i ett eller flere henfall.</p></div>
</div>`;
const isotopeChartLink = `<a class="ra-chart-link" href="/data/fysikk2/nuklidekart.html?subject=naturfag" target="_blank" rel="noopener">
  <strong>Utforsk nuklidekartet i full størrelse</strong>
  <span class="ra-chart-arrow" aria-hidden="true">→</span>
</a>`;
const carbonDatingExampleHtml = `<div class="key ra-dating">
  <h3>Datering med karbon-14</h3>
  <div><div>
  <p>En levende organisme tar opp karbon fra omgivelsene. Når organismen dør, stopper opptaket. C-14 henfaller til nitrogen-14, mens C-12 er stabilt.</p>
  <p>Metoden daterer tidligere levende materiale, som tre og bein, opptil omtrent 50 000 år. Dateringen kalibreres fordi andelen C-14 i atmosfæren har variert.</p>
  </div><div>
  <p>Velg <b>Karbon-14</b> og still modellen på to halveringstider. Kurven viser da at 25 % av den opprinnelige mengden C-14 er igjen. Måler vi denne andelen i en prøve, anslår vi at organismen døde for <b>2 · 5730 år = 11 460 år</b> siden.</p>
  <p><a href="https://phet.colorado.edu/sims/cheerpj/nuclear-physics/latest/nuclear-physics.html?simulation=radioactive-dating-game&amp;locale=nb" target="_blank" rel="noopener">Prøv PhETs radioaktive dateringsspill</a></p>
  </div></div>
</div>`;

const q = (root,id) => root.querySelector(`#${id}`);

function mountRadioactivity(root,api){
  const unmountBuilderHelp=mountIsotopeBuilder(root,api);
  mountDecayLesson(root,api);
  const unmountNuclideIntro=mountNuclideIntro(root);
  mountElectricField(root,api);
  const unmountHalfLife=mountHalfLife(root,api);
  return ()=>{unmountBuilderHelp();unmountNuclideIntro();unmountHalfLife();};
}

const fieldGeometry={source:28,left:65,right:329,end:382,center:157};
const betaBend=76;
const fieldTrajectories=[
  {id:'alpha',bend:19,label:'α (+2)',radius:5.5},
  {id:'beta',bend:-betaBend,label:'β⁻ (−1)',radius:5},
  {id:'beta-plus',bend:betaBend,label:'β⁺ (+1)',radius:5},
  {id:'gamma',bend:0,label:'γ (0)',radius:4.5}
];

function fieldY(bend,x){
  const {left,right,center}=fieldGeometry;
  const progress=Math.max(0,(x-left)/(right-left));
  return center+bend*(progress<=1?progress**2:2*progress-1);
}

const electricFieldHtml=`<div class="model sv-field-model" data-model-layout="custom">
  <div class="sv-field-notes">
    <p><b aria-hidden="true" style="color:var(--sv-alpha)">α</b><span>Alfapartikkelen er positiv og bøyes litt mot den negative plata.</span></p>
    <p><b aria-hidden="true" style="color:var(--sv-beta)">β⁻</b><span>Elektronet er negativt og bøyes mot den positive plata.</span></p>
    <p><b aria-hidden="true" style="color:var(--sv-gamma)">γ</b><span>Gammastråling har ingen ladning og går rett fram.</span></p>
    <div class="model-note">Betapartikler er mye lettere enn alfapartikler og bøyes derfor mer ved samme startfart. Alfapartikkelens avbøyning er forstørret her.</div>
    <label class="sv-field-toggle"><input type="checkbox" id="sv-show-beta-plus" aria-controls="sv-beta-plus-track sv-beta-plus-note">Vis beta pluss (β⁺)</label>
    <p id="sv-beta-plus-note" class="sv-beta-plus"><b aria-hidden="true" style="color:var(--sv-beta-plus)">β⁺</b><span>Positronet har samme masse som elektronet, men motsatt ladning. Det bøyes like mye den andre veien.</span></p>
  </div>
  <div class="model-visual">
  <svg class="sv-graphic sv-electric-field" viewBox="0 0 465 314" role="img" aria-labelledby="sv-field-title sv-field-description">
    <title id="sv-field-title">Alfa-, beta- og gammastråling mellom to ladde plater</title>
    <desc id="sv-field-description">Den øverste plata er positiv, og den nederste er negativ. Alfapartikkelen bøyes litt nedover, elektronet mye oppover. Gammastrålingen går rett fram. Velger du beta pluss, ser du også positronet bøyes mye nedover.</desc>
    <text x="197" y="24" text-anchor="middle">Positiv plate (+)</text>
    <rect x="${fieldGeometry.left}" y="33" width="${fieldGeometry.right-fieldGeometry.left}" height="14" rx="4" fill="#ce7d65"/>
    <text x="197" y="303" text-anchor="middle">Negativ plate (−)</text>
    <rect x="${fieldGeometry.left}" y="267" width="${fieldGeometry.right-fieldGeometry.left}" height="14" rx="4" fill="#6189b5"/>
    <path d="M${fieldGeometry.source} ${fieldGeometry.center}H${fieldGeometry.left}" fill="none" stroke="var(--muted)" stroke-width="2"/>
    <circle cx="${fieldGeometry.source}" cy="${fieldGeometry.center}" r="9" fill="var(--muted)"/>
    ${fieldTrajectories.map(({id,bend,label,radius})=>{
      const {left,right,end,center}=fieldGeometry;
      const endY=fieldY(bend,end);
      return `<g id="sv-${id}-track" class="sv-${id}">
        <path id="sv-${id}-path" d="M${left} ${center}Q${(left+right)/2} ${center} ${right} ${center+bend}L${end} ${endY}" stroke="var(--sv-${id})" stroke-width="3" fill="none"${id==='gamma'?' stroke-dasharray="7 4"':''}/>
        <circle id="sv-${id}-dot" cx="197" cy="${fieldY(bend,197)}" r="${radius}" fill="var(--sv-${id})"/>
        <text id="sv-${id}-label" x="390" y="${endY+6}">${label}</text>
      </g>`;
    }).join('')}
  </svg>
  </div>
</div>`;

function mountElectricField(root,api){
  const fieldScope='#sv-alpha-dot';
  const markers=fieldTrajectories.map(({id,bend})=>({dot:q(root,`sv-${id}-dot`),bend}));
  api.onFrame(t=>{
    const {source,end}=fieldGeometry;
    const x=source+(end-source)*((t*.24+.68)%1);
    for(const {dot,bend} of markers){
      dot.setAttribute('cx',x);
      dot.setAttribute('cy',fieldY(bend,x));
    }
  },fieldScope);
}

function mountProtection(root,api){
  const releaseIonisation=mountIonisationModels(root,api);
  const releaseShielding=mountShielding(q(root,'ri-shielding'),api);
  const releaseDose=mountDoseModel(q(root,'ri-internal'),api);
  const releaseNuclearEnergy=mountNuclearEnergy(root,api);
  const releaseLab=mountNuclearLab(q(root,'nl-lab'),api);
  return ()=>{releaseIonisation();releaseShielding();releaseDose();releaseNuclearEnergy();releaseLab();};
}

export const topics=[{
  id:'radioaktivitet',title:'Radioaktivitet',kicker:'Fra kjerne til klokke',summary:'Isotoper, alfa–beta–gamma og hvordan radioaktive kjerner kan brukes som en klokke.',
  sections:[
    {title:'Atomkjerner og isotoper',anchor:'bygg-en-isotop',anchorInBody:true,
      body:`${style}${isotopeConcepts}<h3 id="wave-anchor-bygg-en-isotop" tabindex="-1">Bygg en isotop</h3>${isotopeBuilderHtml}`},
    {title:'Nuklidekartet gir oss oversikten over alle kjente isotoper',anchor:'nuklidekart',body:nuclideIntroHtml+isotopeChartLink},
    {title:'Alfa-, beta- og gammastråling',body:`<p>Tidspunktet for et henfall er tilfeldig. Kjernen sender ut stråling, og den nye kjernen kan også være ustabil. Har den ekstra energi, kan den sende ut gammastråling.</p>
    ${decayLessonHTML}<p class="ra-inline-note">* Ved beta minus sendes det også ut et antinøytrino, og ved beta pluss et nøytrino. Det lærer du mer om i Fysikk 1.</p>`},
    {title:'Ladning avslører strålingen',anchor:'ladning',body:electricFieldHtml},
    {title:'Halveringstid: tilfeldig, men forutsigbart',anchor:'halveringstid',body:`<p><b>Halveringstiden T½</b> er tiden det tar før vi forventer at halvparten av de opprinnelige kjernene har henfalt.</p>
      ${halfLifeHtml}
      ${carbonDatingExampleHtml}`}
  ],
  terms:[{term:'Isotop',definition:'Variant av et grunnstoff med et bestemt antall nøytroner. Samme grunnstoff har samme protontall.'},{term:'Nukleontall',definition:'Summen av protoner og nøytroner i en atomkjerne.'},{term:'Protontall',definition:'Antall protoner i kjernen. Bestemmer grunnstoffet.'},{term:'Radioaktivitet',definition:'Spontan omdanning av ustabile atomkjerner, med utsending av stråling.'},{term:'Henfall',definition:'En ustabil atomkjerne endrer seg av seg selv og sender ut stråling. I et gammahenfall går kjernen ned i energi og beholder samme antall protoner og nøytroner.'},{term:'Alfapartikkel',definition:'En heliumkjerne med to protoner og to nøytroner, ladning +2.'},{term:'Beta minus',definition:'Henfall der et nøytron i kjernen blir til et proton og et elektron sendes ut.'},{term:'Beta pluss',definition:'Henfall der et proton i kjernen blir til et nøytron og et positron sendes ut.'},{term:'Positron',definition:'Partikkel som har samme masse som et elektron og positiv ladning.'},{term:'Gammafoton',definition:'Elektromagnetisk stråling fra en kjerne som går ned i energi.'},{term:'Nuklidekart',definition:'Et kart over isotoper, ordnet etter antall protoner og nøytroner.'},{term:'Halveringstid',definition:'Tiden før forventet halvparten av opprinnelige radioaktive kjerner er omdannet.'}],
  questions:radioactivityQuestions,
  resources:[{label:'PhET: bygg en atomkjerne',url:'https://phet.colorado.edu/sims/html/build-a-nucleus/latest/build-a-nucleus_all.html'},{label:'DSA: radioaktive stoffer og halveringstid',url:'https://www.dsa.no/om-straling-og-radioaktivitet/hva-er-radioaktive-stoffer'},{label:'Onlyfag: nuklidekart – isotoper og henfall',url:'https://onlyfag.no/data/fysikk2/nuklidekart.html?subject=naturfag'},{label:'PhET: radioaktivt dateringsspill',url:'https://phet.colorado.edu/sims/cheerpj/nuclear-physics/latest/nuclear-physics.html?simulation=radioactive-dating-game&locale=nb'},{label:'NNDC: verifiser nuklidedata',url:'https://www.nndc.bnl.gov/nudat3/'}],
  mount:mountRadioactivity
},{
  id:'stralevern',title:'Ioniserende stråling',kicker:'Nytte, dose og risiko',summary:'Skjerming, bakgrunnsstråling, radon og hvordan ioniserende stråling brukes i medisin og teknologi.',
  sections:[
    {title:'Ioniserende betyr at elektroner kan rives løs',body:`${style}${ionisationIntroHtml}`},
    {title:'Skjerming mot ioniserende stråling',body:shieldingHtml},
    {title:'Bakgrunnsstråling',anchor:'bakgrunnsstraling',body:`
      <p>Vi utsettes hele tiden for ioniserende stråling fra verdensrommet og fra naturlige radioaktive stoffer i blant annet berggrunn, byggematerialer og kroppen vår. Denne bakgrunnsstrålingen gjør at en geigerteller kan registrere stråling selv når forsøkskilden er fjernet.</p>
      ${radonSeriesHtml}`},
    {title:'Stråledoser',anchor:'straledoser',body:`
      <div class="sv-dose-layout">
        <div>
          <dl class="sv-dose-units">
            <dt>Aktivitet måles i becquerel (Bq)</dt>
            <dd>1 Bq betyr ett henfall per sekund i kilden. Dosen en person får, avhenger blant annet av avstand, tid og skjerming.</dd>
            <dt>Stråledose kan oppgis i sievert (Sv)</dt>
            <dd>Når stråling treffer kroppen, kan den avsette energi i vevet. Effektiv dose tar hensyn til både strålingstypen og hvilke vev som er bestrålt. 1 mSv er 0,001 Sv.</dd>
          </dl>
          <p>Ved lave doser er økningen i kreftrisiko liten. En svært høy dose på kort tid kan også gi akutte vevsskader.</p>
          <p>Ved en vanlig røntgenundersøkelse blir kroppen bestrålt utenfra. Ved <b>radioaktiv forurensning</b> kommer selve det radioaktive stoffet på eller inn i kroppen.</p>
          <details><summary>Planlegg en måling med geigerteller</summary>
            <p>Mål bakgrunnen flere ganger i like lange tidsrom. Mål deretter med forsøkskilden. Hold måletid og avstand faste når du sammenligner tellingene med og uten skjerm.</p>
            <p>Tellingene varierer tilfeldig, og følsomheten avhenger av strålingstypen. Et utslag over bakgrunnen kan tyde på aktivitet i prøven. Endringen ved skjerming kan si noe om strålingstypen. For å identifisere isotopen sikkert trengs mer informasjon.</p>
          </details>
        </div>
        <div><h3>Energi avsatt i vev</h3>${internalExposureHtml}</div>
      </div>`},
    {title:'Hvordan brukes ioniserende stråling?',body:`<div class="table-wrap sv-applications"><table class="compare-table"><thead><tr><th scope="col">Bruksområde</th><th scope="col">Prinsipp</th><th scope="col">Formål</th></tr></thead><tbody><tr><th scope="row">Røntgen og CT</th><td>Vev demper røntgen ulikt. CT tar målinger fra mange vinkler og beregner snittbilder.</td><td>Avbilde innsiden av kroppen. Krever ikke radioaktive stoffer i pasienten.</td></tr><tr><th scope="row">PET</th><td>Et radioaktivt sporstoff tilføres kroppen. Registrering av fotoner viser hvor sporstoffet er.</td><td>Undersøke funksjon og stoffskifte, ikke bare form.</td></tr><tr><th scope="row">Strålebehandling</th><td>En planlagt dose skader kreftceller. Strålingen kan komme utenfra eller fra en kilde i kroppen.</td><td>Ramme svulsten og begrense dose til friskt vev.</td></tr><tr><th scope="row">Målrettet behandling</th><td>Et molekyl kan frakte en radioaktiv isotop mot bestemte celler, for eksempel en alfa-emitter.</td><td>Avsette energi nær målcellene.</td></tr><tr><th scope="row">Sterilisering</th><td>Ioniserende stråling skader mikroorganismer og arvestoffet deres.</td><td>Sterilisere blant annet medisinsk utstyr.</td></tr></tbody></table></div><p>Ved medisinsk bruk veies forventet nytte opp mot risiko. Diagnose og behandling har forskjellige mål og doser.</p>`},
    {title:'Fisjon og fusjon',anchor:'kjerneenergi',body:nuclearEnergyHtml},
    {title:'Fisjon og fusjon 2',anchor:'kjerneenergi2',body:nuclearLabHtml}
  ],
  terms:[{term:'Ionisering',definition:'At et atom eller molekyl får netto ladning, for eksempel fordi et elektron rives løs.'},{term:'Becquerel (Bq)',definition:'Enhet for aktivitet. Ett henfall per sekund.'},{term:'Sievert (Sv)',definition:'Enhet for dose som tar hensyn til biologisk virkning; effektiv dose inkluderer vekting av bestrålt vev.'},{term:'Bakgrunnsstråling',definition:'Stråling som finnes i omgivelsene uten den bestemte forsøkskilden, blant annet fra naturlige radioaktive stoffer og verdensrommet.'},{term:'Radon',definition:'Radioaktiv edelgass fra naturlige henfallsserier; Rn-222 dannes fra Ra-226.'},{term:'Skjerming',definition:'Materiale mellom en strålekilde og det som skal beskyttes, som stopper partikler eller demper strålingen.'},{term:'Fisjon',definition:'Spalting av en tung atomkjerne til lettere kjerner.'},{term:'Fusjon',definition:'Sammensmelting av lette atomkjerner.'}],
  questions:[
    {id:'sv-q1',type:'mcq',level:'Start',prompt:'Hva betyr at stråling er ioniserende?',choices:['Den kan rive elektroner løs fra atomer eller molekyler','Den gjør alle materialer radioaktive','Den er alltid synlig','Den kommer alltid fra en atomkjerne'],correct:0,answer:'Ioniserende stråling kan danne ioner. Den trenger ikke komme fra radioaktivitet; et røntgenapparat kan også lage ioniserende stråling.'},
    {id:'sv-q2',type:'mcq',level:'Start',prompt:'Hvilken stråling består av fotoner og har ingen elektrisk ladning?',choices:['Gamma','Alfa','Beta minus'],correct:0,answer:'Gamma er elektromagnetisk stråling. Alfa er positive heliumkjerner; beta minus er negative elektroner.'},
    {id:'sv-q7',type:'number',level:'Start',prompt:'En kilde har aktiviteten 250 Bq. Hvor mange henfall skjer i gjennomsnitt i løpet av 20 sekunder? Anta at aktiviteten endrer seg ubetydelig.',value:5000,tolerance:0,unit:'henfall',answer:`${calculation([['Antall henfall','aktivitet · tid'],['','250 Bq · 20 s'],['','5000 henfall']])}<p>Dette er gjennomsnittlig antall henfall i kilden. En detektor registrerer vanligvis bare en del av strålingen.</p>`},
    {id:'sv-q8',type:'number',level:'Start',prompt:'Hvor mange mikrosievert er 2,5 mSv?',value:2500,tolerance:0,unit:'µSv',answer:`${calculation([['D',`2,5 mSv · ${fraction('1000 µSv','1 mSv')}`],['','2500 µSv']])}`},
    {id:'sv-q3',type:'open',level:'Bruk',prompt:'En alfakilde er lite farlig utenfor kroppen, men kan være skadelig ved innånding. Forklar uten å bruke uttrykket «sterkere stråling».',answer:'Alfapartikler har kort rekkevidde og stanses vanligvis av hudens ytterste lag. Inne i kroppen kan de avsette mye energi over en svært kort avstand i levende vev og skade celler.'},
    {id:'sv-q4',type:'open',level:'Bruk',prompt:'Hvorfor er «5 cm bly stopper all gammastråling» en upresis påstand?',answer:'Gamma dempes gradvis når fotoner vekselvirker med blyet. Noen kan fortsatt passere. Gjennomtrengningen avhenger blant annet av fotonenergi, tykkelse og geometri. En tykkelse er ikke en universell stoppgrense.'},
    {id:'sv-q5',type:'mcq',level:'Bruk',prompt:'I et elektrisk felt er øverste plate positiv og nederste negativ. Hvilken vei bøyes beta minus?',choices:['Mot øverste plate','Mot nederste plate','Den bøyes ikke'],correct:0,answer:'Beta minus er negativt ladde elektroner, og trekkes mot den positive platen. Alfa bøyes motsatt. Gamma går rett.'},
    {id:'sv-q10',type:'open',level:'Bruk',prompt:'En geigerteller registrerer tellinger selv om forsøkskilden er lagt bort. Gi minst tre mulige naturlige kilder.',answer:'Kosmisk stråling, radioaktive stoffer i berggrunn og byggematerialer, radon og radondøtre, og naturlige radioaktive stoffer i kroppen og mat. Det kan også finnes bakgrunn i instrumentet.'},
    {id:'sv-q11',type:'open',level:'Bruk',prompt:'Radon-222 har halveringstid omtrent 3,8 døgn. Hvorfor kan en kjeller ha radon over mange år?',answer:'Radon tilføres stadig ved henfall av radium i grunnen. Kort halveringstid betyr derfor ikke at problemet automatisk forsvinner: ny gass kan sive inn kontinuerlig.'},
    {id:'sv-q9',type:'open',level:'Bruk',prompt:'To kilder har samme aktivitet i Bq. Må de gi samme effektive dose i Sv til en person? Begrunn.',answer:'Nei. Aktivitet beskriver henfall i kildene. Dose avhenger også av strålingstype, energi, avstand, skjerming, eksponeringstid, opptak i kroppen og hvilke organer som bestråles.'},
    {id:'sv-q13',type:'mcq',level:'Bruk',prompt:'Hva skiller PET fra vanlig røntgen?',choices:['PET bruker et radioaktivt sporstoff i kroppen; vanlig røntgen bruker en ytre røntgenkilde','Røntgen bruker et radioaktivt sporstoff i kroppen; PET gjør det ikke','PET gjør alle celler radioaktive permanent','PET bruker bare radiobølger'],correct:0,answer:'Ved PET registreres stråling knyttet til et tilført sporstoff. Vanlig røntgen og CT bruker røntgenstråling fra et apparat utenfor kroppen.'},
    {id:'sv-q14',type:'open',level:'Bruk',prompt:'Gi ett eksempel der ioniserende stråling brukes til å undersøke, og ett der den brukes til å behandle. Forklar prinsippene.',answer:'Undersøkelse: røntgen/CT avbilder forskjeller i demping, eller PET viser fordeling av et radioaktivt sporstoff. Behandling: strålebehandling avsetter en planlagt dose som skader kreftceller, samtidig som friskt vev forsøkes spart.'},
    {id:'sv-q15',type:'open',level:'Bruk',prompt:'Forklar forskjellen på fisjon og fusjon, og hvordan kontrollstaver påvirker en fisjonsreaktor.',answer:'Fisjon deler en tung kjerne; fusjon slår sammen lette kjerner. Ved fisjon kan frigitte nøytroner utløse nye spaltinger. Kontrollstaver absorberer nøytroner og kan derfor regulere eller stanse kjedereaksjonen.'},
    {id:'sv-q6',type:'open',level:'Utfordring',prompt:'Hvorfor kan betapartikler få større avbøyning enn alfapartikler i samme elektriske felt? Anta samme startfart.',answer:'Elektronet har svært mye mindre masse. Akselerasjonen bestemmes av kraft delt på masse, og forholdet mellom ladning og masse er langt større for elektronet. Den lille massen gir større avbøyning; fortegnet til ladningen bestemmer retningen.'},
    {id:'sv-q12',type:'open',level:'Utfordring',prompt:'Marie vil undersøke en stein med en geigerteller, papir og bly. Beskriv en måleplan, hva hun kan finne ut, og en begrensning.',answer:'Mål og gjenta bakgrunn over fast tid. Mål deretter steinen med lik geometri og måletid; gjenta med papir og bly mellom stein og detektor. Flere tellinger enn bakgrunn tyder på stråling fra steinen. Endring ved skjerming kan gi indikasjon på strålingstype. Detektorens følsomhet, statistiske variasjoner og luft/skjerm påvirker resultatet; forsøket identifiserer ikke sikkert isotopen.'},
    {id:'sv-q16',type:'open',level:'Utfordring',prompt:'En elev sier: «Når sykehuset tar røntgenbilde av deg, blir du radioaktiv.» Forklar forskjellen på bestråling og radioaktiv forurensning.',answer:'Røntgenbildet tas ved at stråling fra et apparat passerer gjennom kroppen. Vanlig diagnostisk røntgen gjør deg ikke radioaktiv. Radioaktiv forurensning betyr at radioaktive stoffer finnes på eller inne i kroppen; det er noe annet enn å ha blitt bestrålt.'},
    {id:'sv-q17',type:'open',level:'Utfordring',prompt:'Drøft ett argument for kjernekraft og én utfordring som må håndteres. Knytt begge til egenskaper ved kjerneenergi.',answer:'Eksempel: mye energi fra lite brensel og lave direkte CO₂-utslipp under drift er en fordel. Radioaktive fisjonsprodukter krever sikker håndtering og langtidsløsninger; i tillegg er sikkerhet, kostnad og byggetid relevante. Et godt svar begrunner både fordel og utfordring.'}
  ],
  resources:[{label:'DSA: hva er ioniserende stråling?',url:'https://www.dsa.no/om-straling-og-radioaktivitet/hva-er-straling'},{label:'DSA: stråledoser',url:'https://www.dsa.no/om-straling-og-radioaktivitet/straledoser'},{label:'DSA: virkninger av ioniserende stråling',url:'https://www.dsa.no/om-straling-og-radioaktivitet/skadelige-effekter-av-ioniserende-straling'},{label:'DSA: radon',url:'https://www.dsa.no/radon'}],
  mount:mountProtection
}];
