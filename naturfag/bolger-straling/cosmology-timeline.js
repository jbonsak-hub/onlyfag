import {createUniverseFilm} from './cosmology-timeline-visuals.js?v=20261213-kosmos';

const number=new Intl.NumberFormat('nb-NO',{maximumSignificantDigits:3});
const year=365.25*86400;
export const universeEpochs=Object.freeze([
  {
    short:'Kvarker',name:'Big Bang – en varm start',seconds:1e-6,temperature:2e12,
    description:'Hele universet er varmt og tett. De små fargede kulene er kvarker. Når universet utvider seg, synker temperaturen.'
  },{
    short:'Protoner',name:'Tre kvarker binder seg sammen',seconds:3e-5,temperature:1e12,
    description:'Det blir kjølig nok til at tre kvarker kan danne et proton eller et nøytron. Følg de oransje protonene og de blå nøytronene videre.'
  },{
    short:'Kjerner',name:'De første atomkjernene',seconds:240,temperature:8e8,
    description:'To protoner og to nøytroner danner en heliumkjerne. De fleste protonene blir igjen som hydrogenkjerner. Frie elektroner sprer lyset i alle retninger.'
  },{
    short:'Atomer',name:'Lyset slipper fri',seconds:380000*year,temperature:3000,
    description:'Elektroner bindes til atomkjernene. Nå kan lyset reise langt uten å bli spredt. Vi ser fortsatt dette lyset som bakgrunnsstråling.'
  },{
    short:'Stjerner',name:'Fra gass til stjerner',seconds:200e6*year,temperature:50,
    description:'Tyngdekraften trekker gass mot områder med litt mer stoff. Gassen blir varmere når den presses sammen. Til slutt starter fusjon, og stjerner tennes.'
  },{
    short:'Galakser',name:'Galakser vokser',seconds:4e9*year,temperature:7,
    description:'Galakser vokser når de trekker til seg gass og smelter sammen med andre galakser. Noen får spiralarmer der nye stjerner blir til.'
  },{
    short:'Solsystemet',name:'Sola og planetene blir til',seconds:9.2e9*year,temperature:3.9,
    description:'En sky av gass og støv trekker seg sammen. Sola tennes i midten, og planeter vokser i skiva rundt. Jernet i jorda kommer fra tidligere stjerner.'
  },{
    short:'I dag',name:'Et kosmisk nettverk',seconds:13.8e9*year,temperature:2.725,
    description:'I de lyse knutepunktene ligger store hoper av galakser. Mellom dem går det lange tråder av materie rundt enorme, nesten tomme områder.'
  }
].map(epoch=>Object.freeze({...epoch,age:ageText(epoch.seconds)})));

const webStory=[
  ['Små forskjeller','Stoffet er nesten jevnt fordelt. Noen steder er det litt tettere enn andre. Følg det samme utsnittet mens universet utvider seg.'],
  ['Tettere områder vokser','Der det allerede er mer materie, er tyngdekraften litt sterkere. Mer stoff trekkes inn, og forskjellene vokser. Gass samler seg rundt klumper av mørk materie.'],
  ['Trådene trer fram','Materie trekkes mot de samme områdene fra flere sider. Det dannes lange tråder. Der trådene møtes, samler det seg ekstra mye stoff.'],
  ['Hoper og tomrom','Galakser trekkes langs trådene mot knutepunktene. Her vokser det fram galaksehoper. Legg merke til hvor lite stoff som blir igjen i tomrommene.'],
  ['Fra små forskjeller til et nettverk','Tyngdekraften har forsterket små forskjeller gjennom milliarder av år. Dra glideren tilbake og se hvordan tråder og hoper vokste fram.']
];
const last=universeEpochs.length-1;
const clamp=value=>Math.max(0,Math.min(last,Number(value)||0));
export const getUniverseEpoch=value=>universeEpochs[Math.round(clamp(value))];

function ageText(seconds){
  const [scale,one,other]=[
    [1e9*year,'milliard år','milliarder år'],[1e6*year,'million år','millioner år'],[year,'år'],
    [86400,'dag','dager'],[3600,'time','timer'],[60,'minutt','minutter'],[1,'sekund','sekunder'],
    [.001,'millisekund','millisekunder'],[1e-6,'mikrosekund','mikrosekunder']
  ].find(([unit])=>seconds>=unit);
  const n=Number((seconds/scale).toPrecision(3));
  return number.format(n)+' '+(n===1||!other?one:other);
}
function temperatureText(k){
  if(k<1e5)return (k===2.725?'2,725':number.format(k))+' K';
  const e=Math.floor(Math.log10(k)),m=number.format(k/10**e);
  const power=String(e).replace(/\d/g,d=>'⁰¹²³⁴⁵⁶⁷⁸⁹'[d]);
  return (m==='1'?'':m+' · ')+'10'+power+' K';
}
export function getUniverseTimelineState(value){
  const position=clamp(value),i=Math.floor(position),fraction=position-i;
  const start=universeEpochs[i],end=universeEpochs[i+1];
  // Stretch out brief formation events at the end of very long intervals.
  const mix=key=>fraction===0?start[key]:start[key]*(end[key]/start[key])**(1-(1-fraction)**[1,6,3.4,1.2,1,2.2,1][i]);
  const seconds=mix('seconds'),temperature=mix('temperature');
  return {...getUniverseEpoch(position),position,seconds,temperature,
    age:ageText(seconds),temperatureText:temperatureText(temperature)};
}

const styles=`<style>
.topic-page #ct-universe-model{container:history / inline-size;max-width:none;padding:clamp(8px,1.25vw,16px)}
.ct-story{display:grid;grid-template-columns:minmax(0,2.5fr) minmax(250px,1fr);gap:14px}
.ct-player{min-width:0;display:flex;flex-direction:column;background:#060b1e;border-radius:11px;overflow:hidden}
.topic-page #ct-scene{display:block;width:100%;min-height:268px;height:clamp(285px,min(42cqw,54vh),550px);max-height:none;flex:auto;border-radius:0;background:none}
.ct-tools{display:flex;align-items:center;gap:6px;padding:6px 10px;background:#101731;color:#fff}
.ct-tools button{display:grid;place-items:center;padding:0;min-height:36px;min-width:36px;color:#fff;background:transparent;border:0;border-radius:7px}
.ct-tools button:hover:not(:disabled){background:#334062}
.ct-tools button:disabled{opacity:.32}
#ct-universe-model .ct-tools button svg{display:block;margin:0;width:20px;height:20px;fill:currentColor}
#ct-play{border-radius:50%;background:#a6e5d8;color:#0d2532}
#ct-play:hover{background:#d6fff4}
#ct-epoch{display:block;min-width:0;flex:1;height:32px;margin:0 5px;padding:0;accent-color:#98e1d3;cursor:pointer}
.ct-info{display:flex;flex-direction:column;gap:13px;padding:clamp(12px,1.6cqw,23px);border-radius:11px;background:var(--bg);border:1px solid var(--line)}
.ct-info dl{margin:0;display:grid;gap:11px;border-bottom:1px solid var(--line);padding-bottom:14px;font-variant-numeric:tabular-nums}
.ct-info dt{font-size:.79rem;line-height:1.4;color:var(--muted);font-weight:600}
.ct-info dd{margin:1px 0 0;font-weight:730;line-height:1.25;font-size:clamp(16px,1.68cqw,21px);color:var(--ink)}
#ct-temperature{color:var(--green)}
#ct-scene-title{font-size:clamp(17px,1.8cqw,22px);line-height:1.22;letter-spacing:-.02em;margin:0}
#ct-description{font-size:clamp(14px,1.39cqw,16px);line-height:1.52;margin:-5px 0 0}
#ct-wide{display:flex;gap:9px;align-items:center;justify-content:center;padding:7px 9px;background:var(--surface);color:var(--green);font-size:14px;min-height:38px;line-height:1.22;margin-top:auto}
#ct-wide svg{margin:0;width:20px;height:20px;fill:currentColor;flex:none}
#ct-wide[aria-pressed=true],#ct-wide:hover{background:var(--green-soft);border-color:var(--green)}
.ct-milestones{display:grid;grid-template-columns:repeat(8,minmax(0,1fr));gap:5px;margin-top:12px}
.ct-milestones button{padding:6px 1px;min-width:0;min-height:38px;font-size:clamp(12px,1.28cqw,15px);line-height:1.15;font-weight:600;background:transparent;color:var(--ink)}
.ct-milestones button:hover{background:var(--green-soft)}
.ct-milestones button[aria-current=step]{background:#20634e;color:white;border-color:transparent}
body.dark .ct-milestones button[aria-current=step]{background:#9ddac5;color:#0c302c}
#ct-universe-model[data-wide] .ct-milestones{grid-template-columns:repeat(5,minmax(0,1fr))}
#ct-universe-model .ct-method{margin:9px 0 0}
.ct-method p{font-size:.89rem;margin:7px 0;max-width:90ch}
@container history (max-width:800px){
 .ct-milestones{grid-template-columns:repeat(4,minmax(0,1fr))}
 .ct-story{gap:9px}
 .ct-info{gap:10px}
}
@container history (max-width:680px){
 .ct-story{grid-template-columns:1fr}
 .topic-page #ct-scene{min-height:180px;height:clamp(180px,62cqw,325px)}
 .ct-info{display:grid;grid-template-columns:1fr;gap:9px}
 .ct-info dl{grid-template-columns:1fr 1fr;padding-bottom:8px;gap:7px}
 .ct-info dt{font-size:12px;min-height:2.8em;display:flex;align-items:end}
 .ct-info dd{font-size:15px}
 .ct-info dl{align-items:baseline}
 .ct-milestones{margin-top:9px}
 .ct-tools{padding:5px 6px;gap:2px}
 #ct-epoch{margin:0 2px}
}
@container history (max-width:465px){
 #ct-universe-model[data-wide] .ct-milestones,.ct-milestones{display:flex;flex-wrap:wrap;gap:4px}
 .ct-milestones button{flex:1 1 29%;font-size:12px;padding:5px 2px;min-height:34px}
}
</style>`;

const icon=path=>`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${path}"/></svg>`;
const playIcon=icon('M7 4v16l12-8z');
const pauseIcon=icon('M6 4h4v16H6zM14 4h4v16h-4z');
export const universeTimelineHtml=styles+`
<div class="model ct-widget" id="ct-universe-model" data-model-layout="custom" data-no-animation-controls>
  <div class="ct-story">
    <div class="ct-player">
      <canvas id="ct-scene" role="img" aria-labelledby="ct-scene-title" aria-describedby="ct-description"></canvas>
      <div class="ct-tools">
        <button type="button" id="ct-play" aria-label="Spill av">${playIcon}</button>
        <button type="button" id="ct-previous" aria-label="Forrige milepæl" title="Forrige milepæl">${icon('M5 5h2v14H5zM19 5v14L8 12z')}</button>
        <input id="ct-epoch" aria-label="Tid etter Big Bang" type="range" min="0" max="${last}" step=".01" value="0">
        <button type="button" id="ct-next" aria-label="Neste milepæl" title="Neste milepæl">${icon('M17 5h2v14h-2zM5 5v14l11-7z')}</button>
      </div>
    </div>
    <aside class="ct-info" aria-label="Tid, temperatur og forklaring">
      <dl>
        <div><dt>Tid etter Big Bang</dt><dd id="ct-age"></dd></div>
        <div><dt id="ct-temperature-label"></dt><dd id="ct-temperature"></dd></div>
      </dl>
      <h4 id="ct-scene-title"></h4>
      <p id="ct-description"></p>
      <button type="button" id="ct-wide" aria-pressed="false" title="Se hvordan materien klumper seg i samme utsnitt">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6l10 3 5-5m-5 5 5 9-12 1-3-13m10 3-7 10" stroke="currentColor" stroke-width="1.4" fill="none"/><circle cx="4" cy="6" r="2.4"/><circle cx="14" cy="9" r="3"/><circle cx="19" cy="4" r="2"/><circle cx="19" cy="18" r="2.4"/><circle cx="7" cy="19" r="2.7"/></svg>
        <span id="ct-wide-label">Følg materien</span>
      </button>
    </aside>
  </div>
  <div class="ct-milestones" role="group" aria-label="Hopp til en milepæl">
    ${universeEpochs.map(({short},i)=>`<button type="button" data-ct-milestone="${i}">${short}</button>`).join('')}
  </div>
  <details class="ct-method">
    <summary>Om tid, temperatur og størrelser</summary>
    <p>Filmen veksler mellom nærbilder og store utsnitt. De første sekundene av filmen dekker bare mikrosekunder. Senere passerer milliarder av år på like kort tid. Tid og temperatur er omtrentlige.</p>
    <p>Fra atomene dannes, følger vi temperaturen i bakgrunnsstrålingen. Selv om den synker, kan gass som presses sammen, bli varm nok til å danne stjerner.</p>
    <p>«Følg materien» viser et utsnitt som utvider seg med universet. Punktene viser hvor stoffet samler seg. Nettverket er en illustrasjon. Avstander og størrelser er ikke i målestokk.</p>
    <p><a href="https://science.nasa.gov/universe/overview/" target="_blank" rel="noopener">NASA om universets utvikling</a> · <a href="https://home.cern/science/physics/early-universe" target="_blank" rel="noopener">CERN om det tidlige universet</a></p>
  </details>
</div>`;

export function mountUniverseTimeline(root,api){
  const find=id=>root.querySelector('#ct-'+id);
  const slider=find('epoch'),canvas=find('scene'),model=find('universe-model');
  if(!slider||!canvas)return ()=>{};
  const play=find('play'),previous=find('previous'),next=find('next'),wideButton=find('wide');
  const steps=[...model.querySelectorAll('[data-ct-milestone]')];
  const title=find('scene-title'),description=find('description');
  const age=find('age'),temperature=find('temperature'),label=find('temperature-label');
  const motion=window.matchMedia('(prefers-reduced-motion: reduce)');
  let position=0,wide=false,render,unsubscribe,visible=false,running=!motion.matches;

  function paint(){
    if(!canvas.clientWidth||!canvas.clientHeight)return;
    render??=createUniverseFilm(canvas);
    render(position,wide);
  }
  // Keep a caption in view long enough to read it while the film runs.
  function draw(value){
    position=Math.max(wide?3:0,clamp(value));
    const p=Math.round(position*100)/100;
    const state=getUniverseTimelineState(p);
    const i=wide?Math.round(p):[.65,1.54,2.66,3.29,4.53,5.47,6.56].filter(start=>p>=start).length;
    const [name,text]=wide?webStory[i-3]:[universeEpochs[i].name,universeEpochs[i].description];
    if(title.textContent!==name){
      title.textContent=name;
      description.textContent=text;
      steps.forEach((button,index)=>{
        if(index===i)button.setAttribute('aria-current','step');
        else button.removeAttribute('aria-current');
      });
    }
    const temperatureLabel=p<3?'Temperatur':'Strålingens temperatur';
    if(label.textContent!==temperatureLabel)label.textContent=temperatureLabel;
    if(age.textContent!==state.age)age.textContent=state.age;
    if(temperature.textContent!==state.temperatureText)temperature.textContent=state.temperatureText;
    slider.value=String(p);
    slider.setAttribute('aria-valuetext',state.age+'. '+name);
    model.setAttribute('data-ct-position',String(p));
    previous.disabled=p===(wide?3:0);
    next.disabled=p===last;
    if(visible||render)paint();
  }

  function playback(on){
    unsubscribe?.();
    unsubscribe=null;
    running=on;
    const action=on?'Pause':position===last?'Spill på nytt':'Spill av';
    play.title=action;
    play.setAttribute('aria-label',action);
    play.innerHTML=on?pauseIcon:playIcon;
    if(!on||!visible)return;
    const startTime=api.now(canvas),start=position;
    unsubscribe=api.onFrame(now=>{
      if(now<=startTime)return;
      draw(start+(now-startTime)/(wide?5:7.5));
      if(position===last)playback(false);
    },canvas);
    api.play(canvas);
  }
  function seek(value){
    draw(value);
    playback(false);
  }
  play.addEventListener('click',()=>{
    if(position===last)draw(wide?3:0);
    playback(!running);
  });
  previous.addEventListener('click',()=>seek(Math.ceil(Number(slider.value))-1));
  next.addEventListener('click',()=>seek(Math.floor(Number(slider.value))+1));
  steps.forEach((button,i)=>button.addEventListener('click',()=>seek(i)));
  slider.addEventListener('pointerdown',()=>playback(false));
  slider.addEventListener('input',()=>seek(slider.value));
  wideButton.addEventListener('click',()=>{
    wide=!wide;
    if(wide)model.setAttribute('data-wide','');
    else model.removeAttribute('data-wide');
    slider.min=wide?'3':'0';
    wideButton.setAttribute('aria-pressed',String(wide));
    wideButton.title=wide?'Se hele universets historie':'Se hvordan materien klumper seg i samme utsnitt';
    find('wide-label').textContent=wide?'Tilbake til filmen':'Følg materien';
    steps.forEach((button,i)=>{
      button.hidden=wide&&i<3;
      button.textContent=wide?['Jevn gass','Fortetning','Tråder','Hoper','I dag'][i-3]||'':universeEpochs[i].short;
    });
    draw(wide?3:0);
    playback(!motion.matches);
  });
  const reduce=()=>{if(motion.matches)playback(false);};
  motion.addEventListener?.('change',reduce);
  const size=new ResizeObserver(()=>{if(visible)paint();});
  window.addEventListener?.('beforeprint',paint);
  const observer=typeof IntersectionObserver==='function'?new IntersectionObserver(([entry])=>{
    const show=entry.isIntersecting&&entry.intersectionRatio>=.35;
    if(entry.isIntersecting&&!show&&!render)paint();
    if(visible===show)return;
    visible=show;
    if(visible)paint();
    playback(running);
  },{threshold:[0,.35]}):null;
  visible=!observer;
  draw(0);
  playback(running);
  size.observe(canvas);
  observer?.observe(canvas);
  return ()=>{
    size.disconnect();
    window.removeEventListener?.('beforeprint',paint);
    observer?.disconnect();
    unsubscribe?.();
    motion.removeEventListener?.('change',reduce);
  };
}
