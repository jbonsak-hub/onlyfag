import {timelineSceneDefinitions,universeVisualFrame} from './cosmology-timeline-visuals.js';

// Equal lengths on this timeline span different intervals of physical time.
// After atoms form, displayed temperature refers to the background radiation.
export const universeEpochs = Object.freeze([
 {name:'Big Bang: den varme starten',short:'Kvarker',age:'De første mikrosekundene',seconds:1e-6,temperature:2e12,temperatureText:'Over 10¹² K',temperatureLabel:'Temperatur i det tidlige universet',structure:'Kvarker og andre små partikler',description:'Universet er svært varmt og tett. Kvarker beveger seg i en partikkelsuppe. Varmen hindrer dem i å bli værende sammen i protoner og nøytroner.',change:'Når universet utvider seg, synker temperaturen.',legend:'Små fargede prikker: kvarker · Lyse prikker: andre partikler',scale:'Et mikroskopisk utsnitt av den varme partikkelsuppen.'},
 {name:'Kvarker blir til protoner og nøytroner',short:'Protoner og nøytroner',age:'Noen titalls mikrosekunder',seconds:3e-5,temperature:1e12,temperatureText:'Omtrent 10¹² K',temperatureLabel:'Temperatur i det tidlige universet',structure:'Protoner og nøytroner',description:'Det blir kjølig nok til at kvarker bindes sammen. Tre kvarker danner et proton eller et nøytron. Disse blir byggesteinene i atomkjernene.',change:'Byggesteiner som før var frie, kan nå danne bundne partikler.',legend:'Rød: proton · Blå: nøytron · Små prikker inni: kvarker',scale:'Vi zoomer inn: hvert proton og nøytron består av kvarker.'},
 {name:'De første lette atomkjernene dannes',short:'Lette atomkjerner',age:'Omtrent 3–20 minutter',seconds:180,temperature:1e9,temperatureText:'Omtrent 10⁹ → 10⁸ K',temperatureLabel:'Temperatur i det tidlige universet',structure:'Hydrogenkjerner og heliumkjerner',description:'Noen protoner og nøytroner bindes til heliumkjerner. Mange protoner blir igjen som hydrogenkjerner. Elektronene er fortsatt frie: dette er kjerner, ennå ikke nøytrale atomer.',change:'Utvidelse og avkjøling avslutter snart denne korte perioden med kjernedannelse.',legend:'Rød: proton · Blå: nøytron · Små lyse prikker: frie elektroner',scale:'Et utsnitt med lette kjerner. Antall og størrelser er skjematiske.'},
 {name:'Atomer dannes, og lyset slipper fri',short:'Atomer',age:'Omtrent 380 000 år',seconds:380000*365.25*86400,temperature:3000,temperatureText:'Omtrent 3000 K',temperatureLabel:'Temperatur i gassen og strålingen',structure:'Nøytrale hydrogen- og heliumatomer',description:'Det blir kjølig nok til at elektroner kan bli bundet til kjerner. Det blir færre frie elektroner som sprer lyset. Universet blir gjennomsiktig, og gammelt lys kan reise langt.',change:'Dette lyset observerer vi i dag som kosmisk bakgrunnsstråling.',legend:'Atomkjerne i midten · Lys prikk på ringen: elektron · Bølge: lys',scale:'Vi zoomer ut til hele atomer. Elektronringene er et symbol.'},
 {name:'Tyngdekraften samler gass til stjerner',short:'Første stjerner',age:'Noen hundre millioner år',seconds:200e6*365.25*86400,temperature:50,temperatureText:'Noen titalls kelvin',temperatureLabel:'Temperatur i bakgrunnsstrålingen',structure:'Gasskyer og de første stjernene',description:'Tyngdekraften trekker gass inn mot tettere områder. Inne i skyene blir gassen varmere når den presses sammen. Når fusjon starter, tennes stjerner.',change:'Bakgrunnen kjøles fortsatt ned, samtidig som stjerner får varme kjerner.',legend:'Blå slør: gasskyer · Lyse punkter: nye stjerner',scale:'Nå ser vi stjerneskala. Stjerner er mye større enn atomer.'},
 {name:'Galakser vokser og utvikles',short:'Galakser',age:'Omtrent 1 milliard år',seconds:1e9*365.25*86400,temperature:20,temperatureText:'Omtrent 20 K',temperatureLabel:'Temperatur i bakgrunnsstrålingen',structure:'Galakser med mange stjerner',description:'Galakser med stjerner, gass og mørk materie vokser og slår seg sammen. I stjerner og ved voldsomme stjernehendelser dannes tyngre grunnstoffer. De første galaksene fantes allerede tidligere.',change:'Hydrogen og helium fra den tidlige fasen er råstoff for stjerner og galakser.',legend:'Hver spiral er en galakse med svært mange stjerner',scale:'Vi zoomer langt ut. Hele galakser er synlige som små figurer.'},
 {name:'Sola og solsystemet dannes',short:'Solsystemet',age:'Omtrent 9,2 milliarder år',seconds:9.2e9*365.25*86400,temperature:4,temperatureText:'Omtrent 4 K',temperatureLabel:'Temperatur i bakgrunnsstrålingen',structure:'Sola, planeter og mindre legemer',description:'For omtrent 4,6 milliarder år siden dannes Sola og planetene. Skyen inneholder også tyngre grunnstoffer fra tidligere stjernegenerasjoner: blant annet stoffet i jorda og oss.',change:'Solsystemet er mye yngre enn universet.',legend:'Stor lysende kule: Sola · Mindre kuler: planeter',scale:'Vi zoomer inn til ett solsystem. Baner og størrelser er skjematiske.'},
 {name:'Universet i dag',short:'I dag',age:'Omtrent 13,8 milliarder år',seconds:13.8e9*365.25*86400,temperature:2.725,temperatureText:'2,725 K',temperatureLabel:'Temperatur i bakgrunnsstrålingen',structure:'Galakser, grupper og galaksehoper',description:'På store skalaer ligger galakser i grupper, hoper og tråder med store tomrom mellom. Universet utvider seg fortsatt. Bundne systemer, som solsystemer og galakser, utvider seg ikke på samme måte.',change:'Sporene etter den varme starten finnes fortsatt i lyset og stoffet rundt oss.',legend:'Lyse samlinger: galaksehoper · Svake tråder: struktur på stor skala',scale:'Vi zoomer ut til galaksehoper og det kosmiske nettverket.'}
].map(epoch=>Object.freeze(epoch)));
export const getUniverseEpoch = value => universeEpochs[Math.max(0,Math.min(universeEpochs.length-1,Math.round(Number(value)||0)))];

const intervals=[
  {name:'Kvarker bindes sammen',description:'Når universet kjøles, kan kvarkene holde seg sammen. Tre kvarker danner et proton eller et nøytron.',legend:'Fargede prikker = kvarker. Rød ring = proton. Blå ring = nøytron.',scale:'Partikkelskala.'},
  {name:'Protoner og nøytroner danner kjerner',description:'Protoner og nøytroner kan etter hvert binde seg sammen i lette atomkjerner. Mange protoner blir igjen alene som hydrogenkjerner.',legend:'Rød = proton. Blå = nøytron. Lyseblå prikk = fritt elektron.',scale:'Partikkel- og kjerneskala.'},
  {name:'Fra frie elektroner til nøytrale atomer',description:'Etter lang tid blir det kjølig nok til at elektroner binder seg til kjernene. Når færre elektroner er frie, spres lyset sjeldnere og kommer lenger.',legend:'Lyseblå prikker = elektroner. Gul bølge = lys.',scale:'Fra kjerneskala til atomskala.'},
  {name:'Gass samler seg og de første stjernene tennes',description:'Lenge finnes bare gass og stråling. Tyngdekraften samler gass i tettere skyer. Skyenes kjerner blir til slutt varme nok til fusjon.',legend:'Blå og fiolette slør = gass. Lyse punkter = stjerner.',scale:'Vi går fra atomskala til et mye større utsnitt med hele gasskyer.'},
  {name:'Stjerner samles i voksende galakser',description:'Stjerner, gass og mørk materie samles under tyngdekraften. Galakser vokser og slår seg sammen over lang tid.',legend:'Lyse punkter = stjerner. Samlinger med spiralform = galakser.',scale:'Fra gasskyer til et utsnitt med flere galakser.'},
  {name:'En gass- og støvsky blir til solsystemet',description:'Vi følger én sky i en galakse. Sola dannes i midten, og støv og gass i den roterende skiva samler seg etter hvert til planeter.',legend:'Det lyse sentrum i skiva er den unge sola. Mindre kuler viser planeter i vekst.',scale:'Fra galakseskala til et nærbilde av ett solsystem.'},
  {name:'Fra solsystemet til det kosmiske nettverket',description:'Vi ser stadig større utsnitt. På de største skalaene er galakser samlet i hoper og tråder, med store tomrom mellom.',legend:'Små spiraler = galakser. Lysere knutepunkter = galaksehoper.',scale:'Vi går fra ett solsystem til et stort utsnitt med mange galaksehoper.'}
];
const last=universeEpochs.length-1;
const secondsInYear=365.25*86400;
const clamp=value=>Math.max(0,Math.min(last,Number(value)||0));
const logMix=(a,b,t)=>a*(b/a)**t;
const digits=(n,precision=0)=>n.toLocaleString('nb-NO',{maximumFractionDigits:precision});
const superscript=value=>String(value).replace(/./g,d=>({'0':'⁰','1':'¹','2':'²','3':'³','4':'⁴','5':'⁵','6':'⁶','7':'⁷','8':'⁸','9':'⁹'})[d]);

function approximateAge(seconds){
  const time=seconds<.001?[seconds*1e6,'mikrosekunder']:
    seconds<1?[seconds*1000,'millisekunder']:
    seconds<60?[seconds,'sekunder']:
    seconds<3600?[seconds/60,'minutter']:
    seconds<86400?[seconds/3600,'timer']:
    seconds<secondsInYear?[seconds/86400,'dager']:
    seconds<1e6*secondsInYear?[seconds/secondsInYear,'år']:
    seconds<1e9*secondsInYear?[seconds/(1e6*secondsInYear),'millioner år']:[seconds/(1e9*secondsInYear),'milliarder år'];
  const value=Number(time[0].toPrecision(2));
  const singular={mikrosekunder:'mikrosekund',millisekunder:'millisekund',sekunder:'sekund',minutter:'minutt',timer:'time',dager:'dag',
    'millioner år':'million år','milliarder år':'milliard år'};
  const unit=value===1?(singular[time[1]]||time[1]):time[1];
  return `Ca. ${digits(value,value<10?1:0)} ${unit}`;
}

function approximateTemperature(temperature){
  if(temperature<100000)return `Ca. ${digits(temperature,temperature<10?2:0)} K`;
  const exponent=Math.floor(Math.log10(temperature));
  return `Ca. ${digits(temperature/10**exponent,1)} · 10${superscript(exponent)} K`;
}

export function getUniverseTimelineState(value){
  const position=clamp(value),index=Math.floor(position),fraction=position-index;
  const epoch=universeEpochs[index];
  if(fraction===0)return {...epoch,position};
  // Leave more room to see short changes near the end of the long eras.
  const elapsed=1-(1-fraction)**[1.4,3,3.8,1.7,1.4,3.2,1.3][index];
  const next=universeEpochs[index+1];
  const seconds=logMix(epoch.seconds,next.seconds,elapsed);
  const temperature=logMix(epoch.temperature,next.temperature,elapsed);
  return {...intervals[index],position,seconds,temperature,
    age:approximateAge(seconds),temperatureText:approximateTemperature(temperature),
    temperatureLabel:index>=3?'Temperatur i bakgrunnsstrålingen':epoch.temperatureLabel
  };
}

const initial=universeEpochs[0];
const styles=`<style>
.topic-page #ct-universe-model{max-width:none}
#ct-universe-model{container-type:inline-size}
.ct-timeline-grid{display:grid;grid-template-columns:minmax(0,2.25fr) minmax(218px,1fr);
  grid-template-rows:auto minmax(0,1fr);grid-template-areas:"figure info" "tools info";gap:11px 16px;align-items:start}
.ct-timeline-figure{grid-area:figure;min-width:0;margin:0}
.ct-timeline-figure h4{margin:0 0 7px;font-size:1.12rem;line-height:1.25;color:var(--ink)}
.topic-page #ct-universe-svg{display:block;width:100%;height:auto;max-height:none;border-radius:11px;overflow:hidden}
.ct-timeline-info{grid-area:info;padding:10px 12px;border:1px solid var(--line);border-radius:10px;background:var(--bg);min-width:0}
.ct-readout{display:grid;gap:7px;margin:0 0 8px}
.ct-readout div{padding-bottom:6px;border-bottom:1px solid var(--line)}
.ct-readout dt{font-size:.8rem;font-weight:600;color:var(--muted);line-height:1.3}
.ct-readout dd{font-size:.98rem;font-weight:700;margin:1px 0 0;line-height:1.35;font-variant-numeric:tabular-nums}
.ct-description{font-size:.88rem;line-height:1.47;margin:0 0 7px}
.ct-cause{color:var(--green);font-weight:650;display:block;margin-top:4px}
.ct-detail{font-size:.79rem;line-height:1.4;margin:6px 0 0;color:var(--muted)}
.ct-detail strong{color:var(--ink)}
.ct-timeline-controls{grid-area:tools;min-width:0}
.ct-scrubber{display:grid;grid-template-columns:auto minmax(0,1fr) auto;gap:6px 10px;align-items:center}
.ct-scrubber label{display:block;font-size:.76rem;font-weight:650;min-width:0;color:var(--muted)}
.ct-scrubber input{display:block;min-width:0;width:100%;min-height:25px;margin:0;accent-color:var(--green)}
.ct-scrubber button{min-width:0;min-height:35px;padding:4px 8px;font-size:.77rem;white-space:nowrap}
.ct-scrubber button:disabled{opacity:.45;cursor:default}
.ct-milestones{display:grid;grid-template-columns:repeat(8,minmax(0,1fr));gap:3px}
.ct-milestones button{min-width:0;min-height:36px;padding:4px 2px;line-height:1.17;font-size:.78rem;color:var(--muted);
  border-color:transparent;background:none;font-weight:600}
.ct-milestones button::before{content:"";display:block;width:7px;height:7px;margin:0 auto 4px;border-radius:50%;
  border:1px solid var(--muted)}
.ct-milestones button[aria-current=step]{color:var(--green);background:var(--green-soft)}
.ct-milestones button[aria-current=step]::before{border-color:var(--green);background:var(--green)}
#ct-universe-model .ct-method{margin:8px 0 0}
.ct-method p{margin:5px 0;line-height:1.5;max-width:85ch}
@container(max-width:690px){
  .ct-timeline-grid{grid-template-columns:minmax(0,1fr);grid-template-rows:auto;grid-template-areas:"figure" "tools" "info";gap:8px}
  .ct-timeline-figure h4{min-height:2.5em;display:flex;align-items:end}
  .ct-readout{grid-template-columns:repeat(2,minmax(0,1fr))}
}
@media(max-width:550px){
  .ct-milestones button{min-height:28px}
  .ct-milestones button span{display:none}
  .ct-milestones button::before{margin:0 auto}
  .ct-scrubber{column-gap:6px}
  .ct-scrubber button{padding-inline:6px}
  .ct-scrubber .ct-dir-text{display:none}
}
</style>`;

export const universeTimelineHtml=`${styles}<div class="model ct-widget" id="ct-universe-model" data-model-layout="custom" data-no-animation-controls>
  <div class="ct-timeline-grid">
    <figure id="ct-universe-figure" class="ct-timeline-figure">
      <h4 id="ct-scene-title">${initial.name}</h4>
      <svg id="ct-universe-svg" viewBox="0 0 760 300" role="img" aria-labelledby="ct-figure-title" aria-describedby="ct-figure-desc">
        <title id="ct-figure-title">${initial.name}</title>
        <desc id="ct-figure-desc">${initial.description}</desc>
        <defs>${timelineSceneDefinitions}</defs>
        <rect id="ct-scene-background" width="760" height="300" fill="#4c2430"/>
        <g id="ct-scene"></g>
      </svg>
    </figure>
    <div class="ct-timeline-controls">
      <div class="ct-scrubber">
        <button type="button" id="ct-previous" aria-label="Forrige milepæl" disabled>← <span class="ct-dir-text">Forrige</span></button>
        <label for="ct-epoch">Tidspunkt <span id="ct-epoch-value" aria-hidden="true">${initial.short}</span>
          <input id="ct-epoch" type="range" min="0" max="${last}" step=".01" value="0" aria-valuetext="${initial.age}: ${initial.short}">
        </label>
        <button type="button" id="ct-next" aria-label="Neste milepæl"><span class="ct-dir-text">Neste</span> →</button>
      </div>
      <div class="ct-milestones" role="group" aria-label="Hopp til et tidspunkt">
        ${universeEpochs.map((epoch,index)=>`<button type="button" data-ct-milestone="${index}" aria-label="${epoch.short}" title="${epoch.short}"${index===0?' aria-current="step"':''}><span>${epoch.short}</span></button>`).join('')}
      </div>
    </div>
    <aside class="ct-timeline-info" aria-label="Tid, temperatur og forklaring">
      <dl id="ct-readout" class="ct-readout">
        <div><dt>Tid etter Big Bang</dt><dd id="ct-age">${initial.age}</dd></div>
        <div><dt id="ct-temperature-label">${initial.temperatureLabel}</dt><dd id="ct-temperature">${initial.temperatureText}</dd></div>
      </dl>
      <p id="ct-description" class="ct-description">${initial.description}<strong class="ct-cause">${initial.change}</strong></p>
      <p class="ct-detail"><strong>I figuren</strong> <span id="ct-scene-legend">${initial.legend}</span></p>
      <p class="ct-detail" id="ct-scene-scale">${initial.scale}</p>
    </aside>
  </div>
  <details class="ct-method">
    <summary>Om tids- og målestokken</summary>
    <p>Glidebryteren gir plass til både de tidlige, raske endringene og de lange epokene. Milepælene har svært ulikt mellomrom i virkelig tid. Tidspunktene og temperaturene mellom dem er omtrentlige.</p>
    <p>Figuren viser utsnitt av universet på ulike skalaer. Overgangen til en større skala følger hvordan mange små byggesteiner danner større systemer. Tidslinjen begynner i den tidlige, varme fasen.</p>
    <p>Etter at atomer dannes, viser vi temperaturen i bakgrunnsstrålingen. Gass presses sammen og kan bli mye varmere lokalt, blant annet der stjerner dannes.</p>
    <p>Kilder: <a href="https://science.nasa.gov/universe/overview/" target="_blank" rel="noopener">NASA – universets utvikling</a> · <a href="https://home.cern/science/physics/early-universe" target="_blank" rel="noopener">CERN – det tidlige universet</a>.</p>
  </details>
</div>`;

export function mountUniverseTimeline(root,api){
  const find=id=>root.querySelector('#'+id);
  const slider=find('ct-epoch'),scene=find('ct-scene'),model=find('ct-universe-model');
  if(!slider||!scene)return ()=>{};
  const previous=find('ct-previous'),next=find('ct-next'),background=find('ct-scene-background');
  const milestones=[...model.querySelectorAll('[data-ct-milestone]')];
  const age=find('ct-age'),temperature=find('ct-temperature'),temperatureLabel=find('ct-temperature-label');
  const title=find('ct-scene-title'),legend=find('ct-scene-legend'),scale=find('ct-scene-scale');
  const figureTitle=find('ct-figure-title'),figureDescription=find('ct-figure-desc');
  const description=find('ct-description'),readout=find('ct-epoch-value');
  const motion=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)');
  let position=0,shownTitle='',selected=-1,removeFrame=null,destination=null;

  function draw(value){
    const state=getUniverseTimelineState(value);
    position=state.position;
    const rounded=Math.round(position*100)/100;
    const active=Math.round(rounded);
    const {background:color,scene:markup}=universeVisualFrame(position);
    scene.innerHTML=markup;
    background.setAttribute('fill',color);
    slider.value=String(rounded);
    slider.setAttribute('aria-valuetext',`${state.age}. ${state.name}`);
    model.setAttribute('data-ct-position',rounded);
    age.textContent=state.age;
    temperature.textContent=state.temperatureText;
    temperatureLabel.textContent=state.temperatureLabel;
    if(shownTitle!==state.name){
      shownTitle=state.name;
      title.textContent=state.name;
      figureTitle.textContent=state.name;
      figureDescription.textContent=state.description;
      legend.textContent=state.legend;
      scale.textContent=state.scale;
      description.innerHTML=state.description+(state.change?`<strong class="ct-cause">${state.change}</strong>`:'');
    }
    if(selected!==active){
      if(selected>=0)milestones[selected].removeAttribute('aria-current');
      selected=active;
      milestones[selected].setAttribute('aria-current','step');
      readout.textContent='· '+universeEpochs[selected].short;
    }
    previous.disabled=rounded===0;next.disabled=rounded===last;
  }

  function stop(){
    removeFrame?.();
    removeFrame=null;
    destination=null;
  }

  function goTo(value){
    const target=clamp(value);
    stop();
    if(position===target||motion?.matches){
      draw(target);
      return;
    }
    const start=position;
    const duration=Math.min(.98,.32+Math.abs(target-start)*.15);
    destination=target;
    let started;
    removeFrame=api.onFrame(time=>{
      started??=time;
      const elapsed=Math.min(1,(time-started)/duration);
      const eased=elapsed*elapsed*(3-2*elapsed);
      if(elapsed===1){
        draw(target);
        stop();
      }else draw(start+(target-start)*eased);
    },scene);
    api.play(scene);
  }

  const seek=()=>{stop();draw(slider.value);};
  const choose=event=>goTo(event.currentTarget.dataset.ctMilestone);
  const stepBack=()=>goTo(Math.ceil(destination??position)-1);
  const stepForward=()=>goTo(Math.floor(destination??position)+1);
  slider.addEventListener('input',seek);
  previous.addEventListener('click',stepBack);
  next.addEventListener('click',stepForward);
  milestones.forEach(button=>button.addEventListener('click',choose));
  draw(slider.value);
  return ()=>{
    stop();
    slider.removeEventListener('input',seek);
    previous.removeEventListener('click',stepBack);
    next.removeEventListener('click',stepForward);
    milestones.forEach(button=>button.removeEventListener('click',choose));
  };
}
