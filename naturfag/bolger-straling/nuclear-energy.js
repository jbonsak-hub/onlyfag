import {createNuclearScene} from './nuclear-scenes.js?v=20261213-fusjon';

// The two fission stories share a clock and the opening shots. The last
// number in each step is the most informative still when the step is selected.
const opening = [
  ['Nøytron', 'En uran-235-kjerne tar opp et nøytron. Kjernen får ekstra energi og begynner å svinge.', 115],
  ['Spalting', 'Kjernen deler seg i to mindre kjerner som flyr fra hverandre. Her frigjøres også tre nøytroner.', 452]
];
const stories = {
  fission: {
    title:'Kjernekraftverk', icon:'M2 21h20M4 20c3-6 4-11 3-14h10c-1 3 0 8 3 14M7 10h10M9 3l1-1m3 1 1-1',
    steps:[...opening,
      ['Kontrollstaver','Her fanger kontrollstavene opp to nøytroner. Ved jevn effekt fører hver spalting i gjennomsnitt til én ny spalting.', 680],
      ['Strøm','Varmen fra spaltingene får vann til å koke. Dampen driver en turbin som får en generator til å lage strøm.', 978]
    ]
  },
  runaway: {
    title:'Løpsk fisjon', icon:'M5 12h5m0 0 6-7m-6 7 6 7m-6-7h6M5 12a1.5 1.5 0 1 1-3 0 1.5 1.5 0 1 1 3 0M20 4a2 2 0 1 1-4 0 2 2 0 1 1 4 0M20 12a2 2 0 1 1-4 0 2 2 0 1 1 4 0M20 20a2 2 0 1 1-4 0 2 2 0 1 1 4 0',
    steps:[
      ['Nøytron','Også her tar en uran-235-kjerne opp et nøytron. Følg med på hva som skjer med nøytronene etter den første spaltingen.',115],
      opening[1],
      ['Forgrening','Flere av nøytronene treffer nye urankjerner. Hver av disse kjernene kan spaltes og frigjøre enda flere nøytroner.', 695],
      ['Kjedereaksjon','Antallet spaltinger vokser for hver runde. I en atombombe frigjør en slik løpsk kjedereaksjon svært mye energi på svært kort tid.', 925]
    ]
  },
  fusion: {
    title:'Fusjon i sola', icon:'M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5',
    steps:[
      ['Hydrogen','I sola smelter protoner sammen to og to til hydrogen-2. I hvert par blir ett proton til et nøytron, og et positron (e⁺) sendes ut.', 237],
      ['Helium-3','Hver hydrogen-2-kjerne fanger inn et proton. Da dannes to helium-3-kjerner, og det sendes ut gammastråling.', 464],
      ['Helium-4','De to helium-3-kjernene smelter sammen. To protoner slipper fri igjen. I midten er det nå to protoner og to nøytroner.', 714],
      ['Sollys','Netto blir fire hydrogenkjerner til én helium-4-kjerne. Energien fra fusjonen når etter hvert solas overflate og stråler ut som lys.', 968]
    ]
  }
};

const styles = `<style>
.topic-page .model.ne-energy{container-type:inline-size;max-width:none;padding:0;margin:0 auto 10px;overflow:hidden}
.ne-intro{
  display:grid;grid-template-columns:repeat(2,minmax(0,1fr));
  background:var(--green-soft);border-bottom:1px solid var(--line)
}
.ne-intro p{margin:0;padding:10px 14px;font-size:14px;line-height:1.47}
.ne-intro p+p{border-left:1px solid var(--line)}
.ne-intro strong{color:var(--green)}
.ne-energy button{min-width:0;border:0;background:transparent;font:inherit;font-size:14px;font-weight:650;cursor:pointer;color:var(--ink);line-height:1.25}
.ne-energy button:focus-visible,.ne-energy input:focus-visible{outline:2px solid var(--green);outline-offset:-2px}
.topic-page .ne-energy button svg{width:20px;height:20px;display:block;flex:none;margin:0;border-radius:0;background:none}
.ne-modes,.ne-steps{display:grid;grid-template-columns:repeat(3,1fr);gap:5px;padding:9px}
.ne-modes button,.ne-steps button{min-height:39px;display:flex;justify-content:center;align-items:center;gap:9px;border-radius:7px;padding:6px 4px}
.ne-modes button{border:1px solid var(--line)}
.ne-modes button:hover,.ne-steps button:hover{background:var(--green-soft)}
.ne-modes button[aria-pressed=true]{color:#fff;background:#20634e;border-color:#20634e}
.ne-modes button[aria-pressed=true]:focus-visible{outline-color:white;outline-offset:-4px}
body.dark .ne-modes button[aria-pressed=true]{background:#9ddac5;color:#0c302c}
.ne-theater{position:relative;background:#061526;color:white}
.ne-theater canvas{display:block;width:100%;height:clamp(255px,min(51svh,44cqw),515px)}
.ne-key{position:absolute;inset:0 0 auto;display:flex;justify-content:center;gap:18px;padding:12px 0;pointer-events:none;color:#e0ebf5;font-size:12px;line-height:1.2}
.ne-key span{display:flex;align-items:center;gap:6px}
.ne-key i{width:10px;height:10px;border-radius:50%;background:radial-gradient(circle at 35% 23%,#fff,var(--light) 40%,var(--shade) 95%)}
.ne-key i{box-shadow:0 0 8px color-mix(in srgb,var(--light) 45%,transparent)}
.ne-energy[data-overview] .ne-key{visibility:hidden}
.ne-transport{display:flex;align-items:center;gap:10px;padding:4px 15px 7px;background:linear-gradient(180deg,transparent,#0003);border-top:1px solid #d5f7ff20}
.ne-transport button{color:#eafaff;display:grid;place-items:center;width:36px;height:36px;padding:0;flex:none;border-radius:50%}
.ne-transport button:hover{background:#ffffff20}
.ne-transport button:focus-visible,.ne-transport input:focus-visible{outline-color:white;outline-offset:2px}
.ne-transport #ne-play{background:#b2efd8;color:#073c33}
.ne-transport #ne-play:hover{background:#dcfff7}
.ne-track{position:relative;flex:1;min-width:0;display:flex;align-items:center}
.ne-track::before{content:"";pointer-events:none;position:absolute;inset:calc(50% - 5px) 8px;height:10px;background:linear-gradient(to right,transparent calc(100% - 2px),#cee9f5 0) 1px center/25% 100% repeat-x;mask-image:linear-gradient(to right,transparent 3%,black 4% 96%,transparent 97%)}
.ne-track #ne-time{appearance:none;width:100%;height:30px;cursor:pointer;display:block;border:0;position:relative;padding:0;margin:0;background:transparent;touch-action:pan-y;--rail:linear-gradient(to right,#9debd4 var(--played,0%),#7790a980 var(--played,0%)) center/100% 5px no-repeat}
#ne-time::-webkit-slider-runnable-track{height:5px;background:var(--rail);border-radius:5px}
#ne-time::-moz-range-track{height:5px;background:var(--rail);border-radius:5px}
#ne-time::-webkit-slider-thumb{appearance:none;border-radius:50%;width:16px;height:16px;margin-top:-5.5px;background:white;box-shadow:0 0 10px #68ffd880}
#ne-time::-moz-range-thumb{border-radius:50%;width:16px;height:16px;border:0;background:white;box-shadow:0 0 10px #68ffd880}
.ne-count{font-size:13px;font-weight:600;font-variant-numeric:tabular-nums;white-space:nowrap;margin-left:5px;color:#d4e5ef}
.ne-steps{grid-template-columns:repeat(4,minmax(0,1fr));gap:2px;padding-block:8px 3px}
.ne-steps button{font-size:13px;color:var(--muted);gap:7px}
.ne-steps b{border-radius:50%;background:var(--sidebar);color:var(--muted);width:23px;height:23px;display:grid;place-items:center;flex:none;font-size:12px}
.ne-steps [aria-current]{color:var(--green);background:var(--green-soft)}
.ne-steps [aria-current] b{background:var(--green);color:var(--surface)}
.ne-energy #ne-description{margin:0 auto;padding:7px 16px 12px;max-width:86ch;min-height:calc(3em + 19px);text-align:center;font-size:14px;line-height:1.5;text-wrap:balance}
.topic-page .content-section>.ne-mass{font-size:13px;color:var(--muted);margin:6px auto 0;text-align:center;text-wrap:pretty}
@media(max-height:735px){
 @container(min-width:671px){
  .ne-theater canvas{height:clamp(252px,42svh,310px)}
 }
}
@container(max-width:670px){
 .ne-theater canvas{height:clamp(232px,min(48svh,79cqw),362px)}
 .ne-modes button{font-size:13px;gap:5px}
 .ne-steps button{flex-direction:column;gap:3px;font-size:12px}
 .ne-energy #ne-description{min-height:calc(4.5em + 19px);font-size:13px}
}
@container(max-width:560px){
 .ne-intro{grid-template-columns:1fr}
 .ne-intro p{font-size:13px;padding:8px 11px}
 .ne-intro p+p{border-left:0;border-top:1px solid var(--line)}
}
@container(max-width:480px){
 .ne-modes,.ne-steps{padding:6px;gap:3px}
 .ne-modes{grid-template-columns:1.14fr 1fr 1fr}
 .ne-modes button{flex-direction:column;padding:6px 1px;font-size:12px;gap:3px}
 .ne-transport{padding:5px 9px;gap:6px}
 .ne-key{font-size:11px;gap:11px}
 .ne-key i{width:9px;height:9px}
 .ne-count{font-size:12px}
 .ne-steps{grid-template-columns:1fr 1fr 1.2fr 1.2fr}
 .ne-steps button{padding:5px 1px;font-size:11px;line-height:1.15;min-height:63px;justify-content:flex-start}
 .ne-energy #ne-description{padding:4px 10px 11px;min-height:calc(6em + 15px)}
}
@container(max-width:345px){
 .ne-modes button{font-size:11px}
 .ne-steps button{font-size:10px}
}
@media print{.ne-transport{display:none}}
</style>`;

function icon(path,fill=false) {
  return `<svg viewBox="0 0 24 24" aria-hidden="true" fill="${fill?'currentColor':'none'}" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"><path d="${path}"/></svg>`;
}
export const nuclearEnergyHtml = `${styles}
<div class="model ne-energy" data-model-layout="custom" data-no-animation-controls>
  <div class="ne-intro">
    <p><strong>Fisjon</strong> er spalting av en tung atomkjerne i mindre kjerner. I et kjernekraftverk skjer det når en urankjerne tar opp et nøytron og deler seg.</p>
    <p><strong>Fusjon</strong> er sammensmelting av lette atomkjerner. I solas varme og tette sentrum kan hydrogenkjerner smelte sammen til helium. Slik får sola energien sin.</p>
  </div>
  <div class="ne-modes" role="group" aria-label="Velg en prosess">
    ${Object.entries(stories).map(([key,story])=>`<button type="button" data-ne-mode="${key}" aria-pressed="${key==='fission'}">${icon(story.icon)}${story.title}</button>`).join('')}
  </div>
  <div class="ne-theater">
    <canvas id="ne-scene" role="img" aria-describedby="ne-description"></canvas>
    <div class="ne-key"><span><i style="--light:#ff9053;--shade:#b4300c"></i>Proton</span><span><i style="--light:#6edaff;--shade:#2053b8"></i>Nøytron</span><span><i style="--light:#ffda7a;--shade:#d58409"></i>Frigjort energi</span></div>
    <div class="ne-transport">
      <button type="button" id="ne-play" aria-label="Spill av"></button>
      <button type="button" id="ne-restart" aria-label="Til starten" title="Til starten">${icon('M4 9a9 9 0 1 1 0 6M4 3v6h6')}</button>
      <div class="ne-track"><input aria-label="Spol i animasjonen" id="ne-time" type="range" min="0" max="1000" step="1" value="0"></div>
      <span class="ne-count" aria-hidden="true"></span>
    </div>
  </div>
  <div class="ne-steps" role="group" aria-label="Vis et trinn">
    ${stories.fission.steps.map((_,i)=>`<button type="button" data-ne-step="${i}"><b>${i+1}</b><span></span></button>`).join('')}
  </div>
  <p id="ne-description" aria-live="polite" aria-atomic="true"></p>
</div>
<p class="ne-mass">Ved fisjon og fusjon blir den samlede hvilemassen litt mindre. Masseforskjellen tilsvarer energien som frigjøres.</p>`;

export function mountNuclearEnergy(root, api) {
  const panel=root.querySelector('.ne-energy');
  const canvas=panel.querySelector('#ne-scene');
  const render=createNuclearScene(canvas);
  const slider=panel.querySelector('#ne-time');
  const play=panel.querySelector('#ne-play');
  const modes=[...panel.querySelectorAll('[data-ne-mode]')];
  const steps=[...panel.querySelectorAll('[data-ne-step]')];
  const description=panel.querySelector('#ne-description');
  const count=panel.querySelector('.ne-count');
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  const seconds=20;
  let mode='fission', position=0, index=-1, running=!motion.matches, visible=false;
  let unsubscribe;

  function seek(value) {
    position=Math.min(1000,Math.max(0,Math.round(value)));
    const current=Math.min(3,Math.floor(position/250));
    if(index!==current){
      index=current;
      panel.toggleAttribute('data-overview',current===3&&mode!=='runaway');
      for(const [i,button] of steps.entries()){
        if(i===index)button.setAttribute('aria-current','step');
        else button.removeAttribute('aria-current');
      }
      const [name,copy]=stories[mode].steps[index];
      count.textContent=`${index+1} / 4`;
      description.textContent=copy;
      canvas.setAttribute('aria-label',`${stories[mode].title}, trinn ${index+1}. ${name}`);
      slider.setAttribute('aria-valuetext',`Trinn ${index+1} av 4. ${name}`);
    }
    slider.value=position;
    slider.style.setProperty('--played',position/10+'%');
    render(mode,position/250);
  }

  // Register with the course clock only while this lesson is on screen.
  // Keep a fractional playhead so that frame rate never changes the duration.
  function playback(on) {
    running=on;
    const label=on?'Pause':'Spill av';
    play.setAttribute('aria-label',label);
    play.title=label;
    play.innerHTML=icon(on?'M6 5h4v14H6zM14 5h4v14h-4z':'M7 4v16l12-8z',true);
    unsubscribe?.();
    unsubscribe=null;
    if(!running||!visible)return;
    const startTime=api.now(canvas);
    const start=position;
    unsubscribe=api.onFrame(now=>{
      const value=Math.min(1000,Math.floor(start+(now-startTime)*1000/seconds));
      if(value!==position)seek(value);
      if(position===1000)playback(false);
    },canvas);
    api.play(canvas);
  }
  function select(key) {
    mode=key;
    index=-1;
    modes.forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.neMode===mode)));
    steps.forEach((button,i)=>button.querySelector('span').textContent=stories[key].steps[i][0].replace(/^(Kontroll|Kjede|Forgren)/,'$1\u00ad'));
    seek(0);
    playback(!motion.matches);
  }

  for(const button of modes)button.addEventListener('click',()=>select(button.dataset.neMode));
  steps.forEach((button,i)=>button.addEventListener('click',()=>{
    playback(false);
    seek(stories[mode].steps[i][2]);
  }));
  slider.addEventListener('pointerdown',()=>{if(running)playback(false);});
  slider.addEventListener('input',()=>{
    if(running)playback(false);
    seek(slider.valueAsNumber);
  });
  play.addEventListener('click',()=>{
    if(position===1000)seek(0);
    playback(!running);
  });
  panel.querySelector('#ne-restart').addEventListener('click',()=>{
    seek(0);
    playback(running);
  });
  const pauseForMotion=()=>{if(motion.matches)playback(false);};
  motion.addEventListener('change',pauseForMotion);
  const size=new ResizeObserver(()=>render(mode,position/250));
  const observer=new IntersectionObserver(([entry])=>{
    const inView=entry.isIntersecting&&entry.intersectionRatio>=.33;
    if(inView!==visible){
      visible=inView;
      playback(running);
    }
  },{threshold:[0,.33]});
  select('fission');
  size.observe(canvas);
  observer.observe(canvas);
  return ()=>{
    observer.disconnect();
    size.disconnect();
    unsubscribe?.();
    motion.removeEventListener('change',pauseForMotion);
  };
}
