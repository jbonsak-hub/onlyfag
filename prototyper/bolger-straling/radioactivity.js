import {nuclideIntroHtml, mountNuclideIntro} from './nuclide-intro.js?v=20261212-isotopverksted';
import {nuclearEnergyHtml, mountNuclearEnergy} from './nuclear-energy.js?v=20261211-ionisering';
import {isotopeBuilderHtml, mountIsotopeBuilder} from './isotope-builder.js?v=20261213-isotopforklaring';
import {decayLessonHTML, mountDecayLesson} from './decay-lesson.js?v=20261213-straling';
import {radioactivityQuestions} from './radioactivity-questions.js?v=20261213-radioaktiv-oppgaver';
import {radonSeriesHtml} from './radon-series.js?v=20261213-straling';
import {ionisationIntroHtml, shieldingHtml, internalExposureHtml, mountIonisationModels} from './ionisation-models.js?v=20261213-straling';

const style = `<style>
.ra-graphic,.sv-graphic{display:block;width:100%;height:auto;color:var(--ink,#17233b)}
.ra-graphic text,.sv-graphic text{font-family:inherit;fill:currentColor;font-size:15px}
.ra-graphic .ra-small,.sv-graphic .sv-small{font-size:12px;fill:var(--muted,#68748a)}
.ra-graphic .ra-big{font-size:26px;font-weight:750}
.ra-graphic .ra-axis,.sv-graphic .sv-axis{stroke:var(--line,#c9d4e0);stroke-width:1.5}
.ra-status,.sv-status{line-height:1.45;margin:8px 0;font-size:12px}
.ra-meter{font-variant-numeric:tabular-nums;font-weight:700}.ra-population{display:grid;grid-template-columns:repeat(20,1fr);gap:4px;max-width:600px;margin:1rem auto}.ra-population i{aspect-ratio:1;border-radius:50%;background:#2879c7;transition:background .2s,opacity .2s}.ra-population i.ra-decayed{background:#b0bac8;opacity:.28}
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
.ra-half-model>.controls:first-child{display:grid;grid-template-columns:minmax(110px,1fr) minmax(160px,2fr);gap:12px}.ra-half-model>.controls:first-child .control{max-width:none;min-width:0}.ra-half-model .readout{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:4px 14px;font-size:11px;line-height:1.4;margin:8px 0}.ra-half-model .ra-actions{gap:7px;margin:8px 0;padding:8px 0}.ra-half-model .ra-run{flex:0 0 auto;min-width:0;display:block;white-space:nowrap}.ra-half-model .ra-population{max-width:400px;gap:3px;margin:10px auto}.ra-model-info{font-size:11px;margin:8px 0}.ra-model-info>summary{cursor:pointer;color:var(--muted,#68748a)}.ra-model-info[open]>summary{margin-bottom:8px}.ra-model-info .key{margin-bottom:0}
.ra-calc{display:table;margin:8px 0;font-family:"Cambria Math",Cambria,Georgia,serif;font-size:1.12em;line-height:1.8}.ra-calc-row{display:table-row}.ra-calc-row>span{display:table-cell;vertical-align:middle}.ra-calc-row>span:first-child{text-align:right;padding-right:.25em}.ra-calc-row>span:nth-child(2){text-align:center;padding:0 .3em}.ra-calc-row>span:last-child{text-align:left}.ra-frac{display:inline-grid;grid-template-rows:auto auto;vertical-align:middle;text-align:center;line-height:1.2;margin:.15em .12em}.ra-frac>span:first-child{border-bottom:1px solid currentColor;padding:0 .18em .08em}.ra-frac>span:last-child{padding:.08em .18em 0}.key>p{margin:.35em 0}
@media(max-width:620px){.ra-model-split{grid-template-columns:1fr}.ra-population{gap:3px}.ra-graphic text,.sv-graphic text{font-size:17px}.ra-graphic .ra-small,.sv-graphic .sv-small{font-size:14px}}
:is(#wave-anchor-ladning,#wave-anchor-halveringstid,#wave-anchor-bakgrunnsstraling,#wave-anchor-straledoser){width:fit-content;scroll-margin-block-start:68px}
:is(#wave-anchor-ladning,#wave-anchor-halveringstid,#wave-anchor-bakgrunnsstraling,#wave-anchor-straledoser):focus-visible{outline:2px solid var(--green);outline-offset:4px;border-radius:3px}
.content-section:has(>.sv-dose-layout){container:dose-section / inline-size}
.sv-dose-layout{display:grid;grid-template-columns:minmax(0,4fr) minmax(0,5fr);gap:clamp(18px,3vw,36px);align-items:start}
.sv-dose-layout .model{margin:0}
.sv-dose-layout h3{margin:0 0 8px}
.sv-dose-units{margin:0 0 16px}
.sv-dose-units dt{font-weight:700}
.sv-dose-units dd{margin:2px 0 12px}
@container dose-section (max-width:700px){.sv-dose-layout{grid-template-columns:minmax(0,1fr)}}
.sv-applications th[scope="row"]{background:var(--surface);font:inherit;font-weight:700}
.sv-graphic.sv-electric-field text{font-size:20px;font-weight:650}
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
@media(prefers-reduced-motion:reduce){.ra-population i{transition:none}}
</style>`;

const format = (v, digits=1) => Number(v).toLocaleString('nb-NO',{maximumFractionDigits:digits});
const fraction = (top,bottom) => `<span class="ra-frac"><span>${top}</span><span>${bottom}</span></span>`;
const calculation = rows => `<div class="ra-calc" role="math">${rows.map(([left,right,op='='])=>`<div class="ra-calc-row"><span>${left}</span><span>${op}</span><span>${right}</span></div>`).join('')}</div>`;
const isotopeConcepts = `<div id="ra-isotope-concepts" class="concept-grid ra-isotope-intro">
  <div class="concept"><h3>Grunnstoffer</h3><p>Antallet protoner i kjernen bestemmer hvilket grunnstoff atomet tilhører.</p></div>
  <div class="concept"><h3>Isotoper</h3><p>Isotoper har samme protontall og ulikt nøytrontall. Nukleontallet i navnet er summen av protoner og nøytroner. C-12 og C-14 har begge seks protoner og henholdsvis seks og åtte nøytroner.</p></div>
  <div class="concept"><h3>Radioaktive kjerner</h3><p>En kjerne kan være ustabil hvis den har for mange eller for få nøytroner, eller har ekstra energi. Den kan bli stabil ved å sende ut stråling i ett eller flere henfall.</p></div>
</div>`;
const isotopeChartLink = `<a class="ra-chart-link" href="/data/fysikk2/nuklidekart.html" target="_blank" rel="noopener">
  <strong>Utforsk nuklidekartet i full størrelse</strong>
  <span class="ra-chart-arrow" aria-hidden="true">→</span>
</a>`;
const carbonDatingExampleHtml = `<div class="key">
  <h3>Datering med karbon-14</h3>
  <p>En levende organisme tar opp karbon fra omgivelsene. Når organismen dør, stopper opptaket. C-14 henfaller til nitrogen-14, mens C-12 er stabilt.</p>
  <p>Velg <b>Karbon-14</b> og still modellen på to halveringstider. Kurven viser da at 25 % av den opprinnelige mengden C-14 er igjen. Måler vi denne andelen i en prøve, anslår vi at organismen døde for <b>2 · 5730 år = 11 460 år</b> siden.</p>
  <p>Metoden daterer tidligere levende materiale, som tre og bein, opptil omtrent 50 000 år. Dateringen kalibreres fordi andelen C-14 i atmosfæren har variert.</p>
  <p><a href="https://phet.colorado.edu/sims/cheerpj/nuclear-physics/latest/nuclear-physics.html?simulation=radioactive-dating-game&amp;locale=nb" target="_blank" rel="noopener">Prøv PhETs radioaktive dateringsspill</a></p>
</div>`;

const q = (root,id) => root.querySelector(`#${id}`);

function mountRadioactivity(root,api){
  const unmountBuilderHelp=mountIsotopeBuilder(root,api);
  mountDecayLesson(root,api);
  mountNuclideIntro(root);
  mountElectricField(root,api);
  const halfScope='#ra-half-time';
  const timeInput=q(root,'ra-half-time'),halfPreset=q(root,'ra-half-preset'),run=q(root,'ra-half-run');
  let thresholds=[],halfTime=Number(timeInput.value),previousTime=null;
  const sample=()=>{thresholds=Array.from({length:200},()=>Math.max(Number.EPSILON,-Math.log2(1-Math.random())));};sample();
  const halfPaint=()=>{
    const mode=halfPreset.value;const T=mode==='carbon'?5730:mode==='radon'?3.8:Math.log(.5)/Math.log(5/6);
    const unit=mode==='carbon'?'år':mode==='radon'?'døgn':'kast';
    const n=thresholds.filter(x=>x>halfTime).length;const expected=200*2**(-halfTime);
    q(root,'ra-half-time-out').textContent=`${format(halfTime,2)} halveringstider`;
    q(root,'ra-half-clock').textContent=`${format(halfTime*T,mode==='carbon'?0:1)} ${unit}`;
    q(root,'ra-half-count').textContent=`${n} av 200`;
    q(root,'ra-half-expected').textContent=`${format(expected,1)} av 200`;
    q(root,'ra-half-T').textContent=`T½ = ${format(T,mode==='carbon'?0:1)} ${unit}`;
    q(root,'ra-half-kind').textContent=mode==='dice'?'Terningmodell: en sekser fjernes ved hvert kast. Tidsaksen viser et kontinuerlig forventningsmønster; virkelige kast skjer i hele steg.':'Prøven har 200 opprinnelige kjerner. Grå prikker viser kjerner som allerede er omdannet – materien er fortsatt der.';
    q(root,'ra-population').innerHTML=thresholds.map(x=>`<i${x<=halfTime?' class="ra-decayed"':''}></i>`).join('');
    q(root,'ra-population').setAttribute('aria-label',`${n} opprinnelige kjerner igjen av 200`);
    const X=t=>62+t/6*638,Y=p=>209-p/100*157;
    let path='';for(let i=0;i<=120;i++){const t=i/20;path+=`${i?'L':'M'}${X(t).toFixed(1)},${Y(100*2**-t).toFixed(1)} `;}
    q(root,'ra-half-curve').setAttribute('d',path);
    q(root,'ra-half-point').setAttribute('cx',X(halfTime));q(root,'ra-half-point').setAttribute('cy',Y(100*2**-halfTime));
    q(root,'ra-half-marker').setAttribute('x1',X(halfTime));q(root,'ra-half-marker').setAttribute('x2',X(halfTime));
    q(root,'ra-half-random-point').setAttribute('cx',X(halfTime));q(root,'ra-half-random-point').setAttribute('cy',Y(n/2));
    q(root,'ra-half-table').innerHTML=Array.from({length:7},(_,i)=>`<tr><td>${i}</td><td>${format(i*T,mode==='carbon'?0:1)} ${unit}</td><td>${format(100*2**-i,3)} %</td></tr>`).join('');
    q(root,'ra-half-chart-desc').textContent=`Etter ${format(halfTime,2)} halveringstider forventer vi ${format(100*2**-halfTime,1)} prosent igjen. Den tilfeldige prøven har ${n/2} prosent igjen.`;
  };
  timeInput.addEventListener('input',()=>{halfTime=Number(timeInput.value);halfPaint();});
  halfPreset.addEventListener('change',halfPaint);
  q(root,'ra-half-resample').addEventListener('click',()=>{sample();halfPaint();});
  q(root,'ra-half-next').addEventListener('click',()=>{halfTime=Math.min(6,Math.floor(halfTime+.001)+1);timeInput.value=halfTime;halfPaint();});
  q(root,'ra-half-reset').addEventListener('click',()=>{halfTime=0;timeInput.value=0;run.checked=false;halfPaint();});
  run.addEventListener('change',()=>{previousTime=api.now(halfScope);});
  halfPaint();
  api.onFrame(t=>{
    if(previousTime!==null&&run.checked){halfTime=Math.min(6,halfTime+Math.max(0,Math.min(1,t-previousTime))*.18);timeInput.value=halfTime;halfPaint();if(halfTime===6)run.checked=false;}
    previousTime=t;
  },halfScope);
  return unmountBuilderHelp;
}

const fieldGeometry={source:28,left:65,right:329,end:382,center:108};
const fieldTrajectories=[
  {id:'alpha',color:'#d67c3e',bend:28,label:'α (+2)',radius:5.5},
  {id:'beta',color:'#785ec3',bend:-38,label:'β⁻ (−1)',radius:5},
  {id:'gamma',color:'#207eaa',bend:0,label:'γ (0)',radius:4.5}
];

function fieldY(bend,x){
  const {left,right,center}=fieldGeometry;
  const progress=Math.max(0,(x-left)/(right-left));
  return center+bend*(progress<=1?progress**2:2*progress-1);
}

const electricFieldHtml=`<p>Alfapartikkelen er positiv og bøyes mot den negative plata. Elektronet i betastråling (β⁻) bøyes mot den positive plata. Gammastråling har ingen ladning og går rett fram.</p>
<div class="model sv-field-model">
  <svg class="sv-graphic sv-electric-field" viewBox="0 0 465 216" role="img" aria-labelledby="sv-field-title sv-field-description">
    <title id="sv-field-title">Alfa-, beta minus- og gammastråling mellom to ladde plater</title>
    <desc id="sv-field-description">Den øverste plata er positiv, og den nederste er negativ. Banen til alfapartikkelen bøyer nedover. Elektronets bane bøyer oppover. Gammastrålingen følger en rett linje.</desc>
    <text x="197" y="24" text-anchor="middle">Positiv plate (+)</text>
    <rect x="${fieldGeometry.left}" y="33" width="${fieldGeometry.right-fieldGeometry.left}" height="14" rx="4" fill="#ce7d65"/>
    <text x="197" y="203" text-anchor="middle">Negativ plate (−)</text>
    <rect x="${fieldGeometry.left}" y="169" width="${fieldGeometry.right-fieldGeometry.left}" height="14" rx="4" fill="#6189b5"/>
    <path d="M${fieldGeometry.source} ${fieldGeometry.center}H${fieldGeometry.left}" fill="none" stroke="var(--muted)" stroke-width="2"/>
    <circle cx="${fieldGeometry.source}" cy="${fieldGeometry.center}" r="9" fill="var(--muted)"/>
    ${fieldTrajectories.map(({id,color,bend,label,radius})=>{
      const {left,right,end,center}=fieldGeometry;
      const endY=fieldY(bend,end);
      return `<path id="sv-${id}-path" d="M${left} ${center}Q${(left+right)/2} ${center} ${right} ${center+bend}L${end} ${endY}" stroke="${color}" stroke-width="3" fill="none"${id==='gamma'?' stroke-dasharray="7 4"':''}/>
        <circle id="sv-${id}-dot" cx="197" cy="${fieldY(bend,197)}" r="${radius}" fill="${color}"/>
        <text id="sv-${id}-label" x="390" y="${endY+6}">${label}</text>`;
    }).join('')}
  </svg>
  <p class="model-note">Ved samme startfart bøyes elektronet mer enn alfapartikkelen fordi det har mye mindre masse.</p>
</div>`;

function mountElectricField(root,api){
  const fieldScope='#sv-alpha-dot';
  const markers=fieldTrajectories.map(({id,bend})=>({dot:q(root,`sv-${id}-dot`),bend}));
  api.onFrame(t=>{
    const {source,end}=fieldGeometry;
    const x=source+(end-source)*((t*.24+.46)%1);
    for(const {dot,bend} of markers){
      dot.setAttribute('cx',x);
      dot.setAttribute('cy',fieldY(bend,x));
    }
  },fieldScope);
}

function mountProtection(root,api){
  const releaseIonisation=mountIonisationModels(root,api);
  const releaseNuclearEnergy=mountNuclearEnergy(root,api);
  return ()=>{releaseIonisation();releaseNuclearEnergy();};
}

export const topics=[{
  id:'radioaktivitet',title:'Radioaktivitet',kicker:'Fra kjerne til klokke',summary:'Isotoper, alfa–beta–gamma og hvordan radioaktive kjerner kan brukes som en klokke.',
  sections:[
    {title:'Atomkjerner og isotoper',anchor:'bygg-en-isotop',anchorInBody:true,
      body:`${style}${isotopeConcepts}<h3 id="wave-anchor-bygg-en-isotop" tabindex="-1">Bygg en isotop</h3>${isotopeBuilderHtml}`},
    {title:'Slik leser du nuklidekartet',anchor:'nuklidekart',body:nuclideIntroHtml+isotopeChartLink},
    {title:'Alfa-, beta- og gammastråling',body:`<p>Tidspunktet for et enkelthenfall er tilfeldig. Etter henfallet kan den nye kjernen også være ustabil.</p>
    ${decayLessonHTML}<p class="ra-inline-note">* Ved beta minus sendes det også ut et antinøytrino, og ved beta pluss et nøytrino. Det lærer du mer om i Fysikk 1.</p>`},
    {title:'Ladning avslører strålingen',anchor:'ladning',body:electricFieldHtml},
    {title:'Halveringstid: tilfeldig, men forutsigbart',anchor:'halveringstid',body:`<p><b>Halveringstiden T½</b> er tiden det tar før halvparten av et stort antall radioaktive kjerner er omdannet. Etter hver ny halveringstid halveres det som er igjen: 100 % → 50 % → 25 % → 12,5 %.</p><div class="model ra-half-model"><div class="controls"><label class="control">Eksempel<select id="ra-half-preset"><option value="carbon">Karbon-14</option><option value="radon">Radon-222</option><option value="dice">Terningforsøk</option></select></label><label class="control">Tid: <output id="ra-half-time-out">1,5 halveringstider</output><input id="ra-half-time" type="range" min="0" max="6" step=".01" value="1.5"></label></div><svg class="ra-graphic" viewBox="0 25 760 248" role="img" aria-labelledby="ra-half-chart-title ra-half-chart-desc"><title id="ra-half-chart-title">Forventet andel opprinnelige kjerner som er igjen</title><desc id="ra-half-chart-desc">Kurven halveres for hver halveringstid.</desc><path d="M62 50V209H708" class="ra-axis" fill="none"/><path d="M62 130.5H700M62 169.75H700" stroke="#a5b5c7" stroke-opacity=".22"/><text x="52" y="57" text-anchor="end">100 %</text><text x="52" y="136" text-anchor="end">50 %</text><text x="52" y="175" text-anchor="end">25 %</text><text x="52" y="214" text-anchor="end">0</text>${Array.from({length:7},(_,i)=>`<text x="${62+i*638/6}" y="235" text-anchor="middle">${i}</text>`).join('')}<text x="380" y="264" text-anchor="middle">Antall halveringstider</text><path id="ra-half-curve" d="M62 46 Q160 145 700 235" stroke="#2879c7" stroke-width="3.5" fill="none"/><line id="ra-half-marker" x1="221" x2="221" y1="52" y2="209" stroke="#2879c7" stroke-dasharray="4 5" opacity=".6"/><circle id="ra-half-point" cx="221" cy="170" r="6" fill="#2879c7"/><circle id="ra-half-random-point" cx="221" cy="170" r="5" fill="#d67c3e"/><text x="392" y="52" class="ra-small">Blå: forventning · oransje: tilfeldig prøve</text></svg><div class="readout"><span id="ra-half-T">T½ = 5730 år</span><span>Tid: <b id="ra-half-clock">8595 år</b></span><span>Prøve: <b id="ra-half-count">ca. 71 av 200</b></span><span>Forventet: <b id="ra-half-expected">70,7 av 200</b></span></div><div class="controls ra-actions"><label class="ra-run"><input type="checkbox" id="ra-half-run"> La tiden gå</label><button type="button" id="ra-half-next">Én halveringstid til</button><button type="button" id="ra-half-resample">Ny tilfeldig prøve</button><button type="button" id="ra-half-reset">Start på nytt</button></div><details class="ra-model-info"><summary>Se de 200 kjernene og tolk forsøket</summary><div id="ra-population" class="ra-population" role="img" aria-label="En tilfeldig prøve med 200 kjerner"></div><p class="model-note" id="ra-half-kind"></p><div class="key"><p>Tidspunktet for et enkelthenfall er tilfeldig.</p><p>Hver gjenværende kjerne har samme henfallssannsynlighet per tidsrom, også etter at andre kjerner har henfalt.</p></div></details><details class="ra-model-info"><summary>Vis tabell og regneuttrykk</summary>${calculation([['N',`N₀ · (½)<sup>${fraction('t','T½')}</sup>`]])}<p>For hele halveringer holder det å halvere gjentatte ganger.</p><p>Aktiviteten til den opprinnelige isotopen avtar på samme måte i en lukket prøve.</p><div class="table-wrap"><table class="compare-table"><thead><tr><th>Halveringstider</th><th>Tid</th><th>Andel igjen</th></tr></thead><tbody id="ra-half-table"></tbody></table></div></details></div>
      ${carbonDatingExampleHtml}`}
  ],
  terms:[{term:'Isotop',definition:'Variant av et grunnstoff med et bestemt antall nøytroner. Samme grunnstoff har samme protontall.'},{term:'Nukleontall',definition:'Summen av protoner og nøytroner i en atomkjerne.'},{term:'Protontall',definition:'Antall protoner i kjernen. Bestemmer grunnstoffet.'},{term:'Radioaktivitet',definition:'Spontan omdanning av ustabile atomkjerner, med utsending av stråling.'},{term:'Alfapartikkel',definition:'En heliumkjerne med to protoner og to nøytroner, ladning +2.'},{term:'Beta minus',definition:'Henfall der et nøytron i kjernen blir til et proton og et elektron sendes ut.'},{term:'Beta pluss',definition:'Henfall der et proton i kjernen blir til et nøytron og et positron sendes ut.'},{term:'Positron',definition:'Partikkel som har samme masse som et elektron og positiv ladning.'},{term:'Gammafoton',definition:'Elektromagnetisk stråling fra en kjerne som går ned i energi.'},{term:'Nuklidekart',definition:'Et kart over isotoper, ordnet etter antall protoner og nøytroner.'},{term:'Halveringstid',definition:'Tiden før forventet halvparten av opprinnelige radioaktive kjerner er omdannet.'}],
  questions:radioactivityQuestions,
  resources:[{label:'PhET: bygg en atomkjerne',url:'https://phet.colorado.edu/sims/html/build-a-nucleus/latest/build-a-nucleus_all.html'},{label:'DSA: radioaktive stoffer og halveringstid',url:'https://www.dsa.no/om-straling-og-radioaktivitet/hva-er-radioaktive-stoffer'},{label:'Onlyfag: nuklidekart – isotoper og henfall',url:'https://onlyfag.no/data/fysikk2/nuklidekart.html'},{label:'PhET: radioaktivt dateringsspill',url:'https://phet.colorado.edu/sims/cheerpj/nuclear-physics/latest/nuclear-physics.html?simulation=radioactive-dating-game&locale=nb'},{label:'NNDC: verifiser nuklidedata',url:'https://www.nndc.bnl.gov/nudat3/'}],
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
    {title:'Fisjon i kjernekraftverk og fusjon i sola',anchor:'kjerneenergi',body:nuclearEnergyHtml}
  ],
  terms:[{term:'Ionisering',definition:'At et atom eller molekyl får netto ladning, for eksempel fordi et elektron rives løs.'},{term:'Becquerel (Bq)',definition:'Enhet for aktivitet. Ett henfall per sekund.'},{term:'Sievert (Sv)',definition:'Enhet for dose som tar hensyn til biologisk virkning; effektiv dose inkluderer vekting av bestrålt vev.'},{term:'Bakgrunnsstråling',definition:'Stråling som finnes i omgivelsene uten den bestemte forsøkskilden, blant annet fra naturlige radioaktive stoffer og verdensrommet.'},{term:'Radon',definition:'Radioaktiv edelgass fra naturlige henfallsserier; Rn-222 dannes fra Ra-226.'},{term:'Skjerming',definition:'Materiale mellom en strålekilde og det som skal beskyttes, som stopper partikler eller demper strålingen.'},{term:'Fisjon',definition:'Spalting av en tung atomkjerne til lettere kjerner.'},{term:'Fusjon',definition:'Sammensmelting av lette atomkjerner.'}],
  questions:[
    {id:'sv-q1',type:'mcq',level:'Start',prompt:'Hva betyr at stråling er ioniserende?',choices:['Den kan rive elektroner løs fra atomer eller molekyler','Den gjør alle materialer radioaktive','Den er alltid synlig','Den kommer alltid fra en atomkjerne'],correct:0,answer:'Ioniserende stråling kan danne ioner. Den trenger ikke komme fra radioaktivitet; et røntgenapparat kan også lage ioniserende stråling.'},
    {id:'sv-q2',type:'mcq',level:'Start',prompt:'Hvilken stråling består av fotoner og har ingen elektrisk ladning?',choices:['Gamma','Alfa','Beta minus'],correct:0,answer:'Gamma er elektromagnetisk stråling. Alfa er positive heliumkjerner; beta minus er negative elektroner.'},
    {id:'sv-q7',type:'number',level:'Start',prompt:'En kilde har aktiviteten 250 Bq. Hvor mange henfall skjer i gjennomsnitt i løpet av 20 sekunder? Anta at aktiviteten endrer seg ubetydelig.',value:5000,tolerance:0,unit:'henfall',answer:`${calculation([['N','aktivitet · tid'],['','250 Bq · 20 s'],['','5000 henfall']])}<p>Dette er gjennomsnittlig antall henfall i kilden. En detektor registrerer vanligvis bare en del av strålingen.</p>`},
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
