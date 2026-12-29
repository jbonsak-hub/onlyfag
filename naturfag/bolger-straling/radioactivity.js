import {halfLifeHtml, mountHalfLife} from './half-life.js?v=20261213-kjerne';
import {startLesson} from './radioaktivitet-start/lesson.js?v=20261230-ra4';
import {nuclearEnergyHtml, mountNuclearEnergy} from './nuclear-energy.js?v=20261230-ra4';
import {isotopeBuilderHtml, mountIsotopeBuilder} from './isotope-builder.js?v=20261214-kartlayout';
import {decayLessonHTML, mountDecayLesson} from './decay-lesson.js?v=20261230-ra4';
import {radiationQuestions} from './radiation-tasks.js?v=20261230-ra4';
import {radioactivityQuestions} from './radioactivity-questions.js?v=20261230-ra4';
import {radonSeriesHtml} from './radon-series.js?v=20261230-ra4';
import {backgroundHtml, mountBackground} from './background-radiation.js?v=20261230-ra4';
import {radonCellarHtml, mountRadonCellar} from './radon-cellar.js?v=20261230-ra4';
import {ionisationIntroHtml, mountIonisationModels} from './ionisation-models.js?v=20261230-ra4';
import {shieldingHtml, mountShielding} from './shielding.js?v=20261230-ra4';
import {doseSourceHtml, mountDoseSource} from './dose-source.js?v=20261230-ra4';
import {doseScaleHtml, mountDoseScale} from './dose-scale.js?v=20261230-ra4';
import {usesHtml, mountUses} from './radiation-uses.js?v=20261230-ra4';
import {internalExposureHtml, mountDoseModel} from './dose-model.js?v=20261230-ra4';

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
.ra-chart{display:block;width:100%;height:clamp(440px,calc(100svh - 92px),900px);border:1px solid var(--line);border-radius:12px;background:var(--surface)}
@media(max-width:760px){.ra-chart{height:66svh}}
@media(max-width:660px){#ra-isotope-concepts{grid-template-columns:minmax(0,1fr);gap:8px}}
.ra-calc{display:table;margin:8px 0;font-family:"Cambria Math",Cambria,Georgia,serif;font-size:1.12em;line-height:1.8}.ra-calc-row{display:table-row}.ra-calc-row>span{display:table-cell;vertical-align:middle}.ra-calc-row>span:first-child{text-align:right;padding-right:.25em}.ra-calc-row>span:nth-child(2){text-align:center;padding:0 .3em}.ra-calc-row>span:last-child{text-align:left}.ra-frac{display:inline-grid;grid-template-rows:auto auto;vertical-align:middle;text-align:center;line-height:1.2;margin:.15em .12em}.ra-frac>span:first-child{border-bottom:1px solid currentColor;padding:0 .18em .08em}.ra-frac>span:last-child{padding:.08em .18em 0}.key>p{margin:.35em 0}
@media(max-width:620px){.ra-model-split{grid-template-columns:1fr}.sv-graphic text{font-size:17px}.sv-graphic .sv-small{font-size:14px}}
:is(#wave-anchor-nuklidekart,#wave-anchor-ladning,#wave-anchor-halveringstid,#wave-anchor-bakgrunnsstraling,#wave-anchor-straledoser){width:fit-content;scroll-margin-block-start:68px}
:is(#wave-anchor-nuklidekart,#wave-anchor-ladning,#wave-anchor-halveringstid,#wave-anchor-bakgrunnsstraling,#wave-anchor-straledoser):focus-visible{outline:2px solid var(--green);outline-offset:4px;border-radius:3px}
.embedded :is(#wave-anchor-bygg-en-isotop,#wave-anchor-nuklidekart,#wave-anchor-ladning,#wave-anchor-halveringstid){scroll-margin-block-start:12px}
.sv-dose-units{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;margin:0 0 14px}
.sv-dose-units>div{padding:11px 15px;border:1px solid var(--line);border-radius:10px;background:var(--surface);font-size:14px;line-height:1.5}
.sv-dose-units dt{font-weight:750}
.sv-dose-units dd{margin:0}
.content-section .sv-sub{margin:26px 0 10px;font-size:17px}
.sv-dose-notes{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px 30px;margin:14px 0 10px;font-size:14px;line-height:1.55}
.sv-dose-notes p{margin:0}
@media(max-width:660px){.sv-dose-units,.sv-dose-notes{grid-template-columns:minmax(0,1fr)}}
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
const nuclideChartHtml = `<iframe class="ra-chart" title="Nuklidekart" src="/data/fysikk2/nuklidekart.html?subject=naturfag&amp;embedded=1&amp;v=20261230" loading="lazy"></iframe>
<p class="ra-inline-note"><a href="/data/fysikk2/nuklidekart.html?subject=naturfag" target="_blank" rel="noopener">Åpne nuklidekartet i en egen fane</a></p>`;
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
  mountElectricField(root,api);
  const unmountHalfLife=mountHalfLife(root,api);
  return ()=>{unmountBuilderHelp();unmountHalfLife();};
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
  const releaseBackground=mountBackground(q(root,'bg-model'),api),releaseCellar=mountRadonCellar(q(root,'rc-model'),api);
  const releaseSource=mountDoseSource(q(root,'ds-model'),api),releaseScale=mountDoseScale(q(root,'dz-model'),api);
  const releaseUses=mountUses(q(root,'us-model'),api);
  const releaseDose=mountDoseModel(q(root,'ri-internal'),api);
  const releaseNuclearEnergy=mountNuclearEnergy(root,api);
  return ()=>{releaseIonisation();releaseBackground();releaseCellar();releaseUses();releaseSource();releaseScale();releaseShielding();releaseDose();releaseNuclearEnergy();};
}

export const topics=[{
  id:'radioaktivitet',title:'Radioaktivitet',kicker:'Fra kjerne til klokke',summary:'Isotoper, alfa–beta–gamma og hvordan radioaktive kjerner kan brukes som en klokke.',
  start:startLesson,
  sections:[
    {title:'Atomkjerner og isotoper',anchor:'bygg-en-isotop',anchorInBody:true,
      body:`${style}${isotopeConcepts}<h3 id="wave-anchor-bygg-en-isotop" tabindex="-1">Bygg en isotop</h3>${isotopeBuilderHtml}`},
    {title:'Nuklidekartet',anchor:'nuklidekart',body:nuclideChartHtml},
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
      <p>Det kommer ioniserende stråling fra verdensrommet, berggrunnen, byggematerialer og til og med fra maten og kroppen vår. Derfor tikker en geigerteller overalt. Flytt telleren, og finn ut hvor det er mest stråling.</p>
      ${backgroundHtml}
      ${radonSeriesHtml}
      ${radonCellarHtml}`},
    {title:'Stråledoser',anchor:'straledoser',body:`
      <dl class="sv-dose-units">
        <div><dt>Becquerel (Bq)</dt><dd>måler aktiviteten i kilden. 1 Bq er ett henfall per sekund.</dd></div>
        <div><dt>Sievert (Sv)</dt><dd>måler dosen til kroppen. Den tar hensyn til energien, strålingstypen og hvilke organer som blir truffet. 1 Sv er 1000 mSv.</dd></div>
      </dl>
      ${doseSourceHtml}
      <h3 class="sv-sub">Hvor stor er dosen?</h3>
      ${doseScaleHtml}
      <h3 class="sv-sub">Hvor havner energien?</h3>
      ${internalExposureHtml}
      <div class="sv-dose-notes">
        <p>Ved lave doser er økningen i kreftrisiko liten. En svært høy dose på kort tid kan også gi akutte skader.</p>
        <p>Ved en vanlig røntgenundersøkelse blir kroppen <strong>bestrålt</strong> utenfra. Ved <strong>radioaktiv forurensning</strong> kommer selve det radioaktive stoffet på eller inn i kroppen.</p>
      </div>
      <details><summary>Planlegg en måling med geigerteller</summary>
        <p>Mål bakgrunnen flere ganger i like lange tidsrom. Mål deretter med forsøkskilden. Hold måletid og avstand faste når du sammenligner tellingene med og uten skjerm.</p>
        <p>Tellingene varierer tilfeldig, og følsomheten avhenger av strålingstypen. Et utslag over bakgrunnen kan tyde på aktivitet i prøven. Endringen ved skjerming kan si noe om strålingstypen. For å identifisere isotopen sikkert trengs mer informasjon.</p>
      </details>`},
    {title:'Hvordan brukes ioniserende stråling?',body:usesHtml},
    {title:'Fisjon og fusjon',anchor:'kjerneenergi',body:nuclearEnergyHtml}
  ],
  terms:[{term:'Ionisering',definition:'At et atom eller molekyl får netto ladning, for eksempel fordi et elektron rives løs.'},{term:'Becquerel (Bq)',definition:'Enhet for aktivitet. Ett henfall per sekund.'},{term:'Sievert (Sv)',definition:'Enhet for dose som tar hensyn til biologisk virkning; effektiv dose inkluderer vekting av bestrålt vev.'},{term:'Bakgrunnsstråling',definition:'Stråling som finnes i omgivelsene uten den bestemte forsøkskilden, blant annet fra naturlige radioaktive stoffer og verdensrommet.'},{term:'Radon',definition:'Radioaktiv edelgass fra naturlige henfallsserier; Rn-222 dannes fra Ra-226.'},{term:'Skjerming',definition:'Materiale mellom en strålekilde og det som skal beskyttes, som stopper partikler eller demper strålingen.'},{term:'Fisjon',definition:'Spalting av en tung atomkjerne til lettere kjerner.'},{term:'Fusjon',definition:'Sammensmelting av lette atomkjerner.'}],
  questions:radiationQuestions,
  resources:[{label:'DSA: hva er ioniserende stråling?',url:'https://www.dsa.no/om-straling-og-radioaktivitet/hva-er-straling'},{label:'DSA: stråledoser',url:'https://www.dsa.no/om-straling-og-radioaktivitet/straledoser'},{label:'DSA: virkninger av ioniserende stråling',url:'https://www.dsa.no/om-straling-og-radioaktivitet/skadelige-effekter-av-ioniserende-straling'},{label:'DSA: radon',url:'https://www.dsa.no/radon'}],
  mount:mountProtection
}];
