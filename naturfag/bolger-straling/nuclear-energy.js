import {createStage,addPauseButton} from './nucleon-engine.js?v=20261230-ra3';
import {createNuclearScene} from './nuclear-scenes.js?v=20261230-ra3';
import {createCore,steady} from './nuclear-core.js?v=20261230-ra3';

// Each step plays one stretch of the timeline, from the end of the previous
// step to its own end. The action is the text on the button that starts it.
const splitting={name:'Spalting',action:'Se hva som skjer',watch:'Følg formen på kjernen.',to:1.86,seconds:3};
const stories = {
  fission: {
    title:'Kjernekraftverk', icon:'M2 21h20M4 20c3-6 4-11 3-14h10c-1 3 0 8 3 14M7 10h10M9 3l1-1m3 1 1-1',
    ready:'Uran-235 har en svært stor kjerne. Hva skjer hvis den tar opp ett nøytron til?',
    steps:[
      {name:'Nøytron',action:'Send inn et nøytron',watch:'Følg nøytronet.',to:1.17,seconds:2.6,text:'Kjernen fanget nøytronet. Nå har den så mye ekstra energi at den svinger kraftig.'},
      {...splitting,text:'Kjernen deler seg i to mindre kjerner. Dette er <strong>fisjon</strong>. Bitene farer fra hverandre og varmer opp stoffet rundt. Tre nøytroner er også på vei ut.'},
      {name:'Kontrollstaver',action:'Følg nøytronene',watch:'Hvor mange kommer forbi kontrollstavene?',to:2.68,seconds:3.4,text:'Kontrollstavene fanger opp to av nøytronene. Bare ett får fortsette mot en ny urankjerne.'},
      {name:'Ny spalting',action:'Følg det siste nøytronet',watch:'Hvor mange nye spaltinger blir det?',to:3.17,seconds:2.6,text:'Én spalting førte til <strong>én</strong> ny. Slik holder reaksjonen jevn fart, runde etter runde.'},
      {name:'Kraftverket',action:'Se hele kraftverket',closing:true,text:'Varmen fra spaltingene koker vann. Dampen driver turbinen, og generatoren lager strøm. <strong>Dra i kontrollstavene:</strong> Hva skjer når de senkes, og når de trekkes helt opp?'}
    ]
  },
  runaway: {
    title:'Løpsk fisjon', icon:'M5 12h5m0 0 6-7m-6 7 6 7m-6-7h6M5 12a1.5 1.5 0 1 1-3 0 1.5 1.5 0 1 1 3 0M20 4a2 2 0 1 1-4 0 2 2 0 1 1 4 0M20 12a2 2 0 1 1-4 0 2 2 0 1 1 4 0M20 20a2 2 0 1 1-4 0 2 2 0 1 1 4 0',
    ready:'Her er det mye uran og ingen kontrollstaver. Hva skjer når vi sender inn ett nøytron?',
    steps:[
      {name:'Nøytron',action:'Send inn et nøytron',watch:'Følg nøytronet.',to:1.17,seconds:2.6,text:'Kjernen fanget nøytronet og svinger kraftig, akkurat som i kraftverket.'},
      {...splitting,text:'Kjernen er spaltet, og tre nøytroner er på vei ut. Ingenting fanger dem opp.'},
      {name:'Alle tre treffer',action:'Følg alle tre',watch:'Hvor mange nye nøytroner kommer ut denne gangen?',to:3.27,seconds:3.6,text:'Alle tre traff. Hver av de nye spaltingene sender ut tre nøytroner. Nå er <strong>ni</strong> på vei.'},
      {name:'Ny runde',action:'Neste runde',watch:'Tell spaltingene.',to:4.27,seconds:2.8,text:'Ni spaltinger i samme runde. Hvor mange blir det i den neste?'},
      {name:'Enda en runde',action:'Neste runde',watch:'Tell spaltingene.',to:5.27,seconds:2.8,text:'<strong>27 spaltinger.</strong> Når alle nøytronene treffer, blir det tre ganger så mange for hver runde.'},
      {name:'Kjedereaksjon',action:'Se hele uranklumpen',closing:true,text:'Ett nøytron starter det hele. Følg tallene for hver runde.'}
    ]
  },
  fusion: {
    title:'Fusjon i sola', icon:'M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5',
    ready:'I sentrum av sola er det omtrent 15 millioner grader. Noen av protonene der kolliderer så hardt at de smelter sammen.',
    steps:[
      {name:'Hydrogen-2',action:'La protonene kollidere',watch:'Følg fargene når protonene møtes.',to:.94,seconds:3,text:'Protonene smelter sammen to og to til hydrogen-2. I hvert par blir ett proton til et nøytron, og et positron (e⁺) sendes ut.'},
      {name:'Helium-3',action:'Send inn ett proton til hver',watch:'Hvor mange partikler får hver kjerne?',to:1.9,seconds:3.2,text:'Hver hydrogen-2-kjerne fanger inn et proton. Da dannes to helium-3-kjerner, og det sendes ut gammastråling.'},
      {name:'Helium-4',action:'La kjernene smelte sammen',watch:'Seks partikler møtes. Hvor mange blir værende?',to:2.96,seconds:3.6,text:'De to helium-3-kjernene blir til helium-4, med to protoner og to nøytroner. To protoner slipper fri igjen.'},
      {name:'Sollys',action:'Se hvor energien blir av',watch:'Vi zoomer ut fra solas sentrum.',to:3.9,seconds:3.4,text:'Netto er fire hydrogenkjerner blitt til én heliumkjerne. Energien fra fusjonen når etter hvert solas overflate og stråler ut som lys.'}
    ]
  }
};
const plantTexts={
  low:'Nå fanger kontrollstavene opp nesten alle nøytronene. Reaksjonen stopper, og strømmen blir borte.',
  steady:'<strong>Stabil drift.</strong> Kontrollstavene fanger opp så mange nøytroner at hver spalting i gjennomsnitt fører til én ny.',
  high:'<strong>For høy effekt!</strong> For få nøytroner ble fanget, og antallet spaltinger økte raskt. Kontrollstavene faller ned av seg selv.',
  stopped:'Reaktoren er stoppet. Trekk kontrollstavene forsiktig opp igjen til effekten er i det grønne feltet.'
};
const chainText=count=>`Ett nøytron førte til <strong>${count} spaltinger</strong> før uranet tok slutt. I en atombombe er klumpen mye større. Hvis alle nøytronene treffer, er over 100 gram uran spaltet etter 50 runder. Det tar under en milliondels sekund og frigjør like mye energi som over 2000 tonn sprengstoff.`;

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
.ne-theater canvas{display:block;width:100%;height:clamp(300px,min(54svh,46cqw),540px)}
.ne-key{position:absolute;inset:0 0 auto;display:flex;justify-content:center;gap:18px;padding:12px 0;pointer-events:none;color:#e0ebf5;font-size:12px;line-height:1.2}
.ne-key span{display:flex;align-items:center;gap:6px}
.ne-key i{width:10px;height:10px;border-radius:50%;background:radial-gradient(circle at 35% 23%,#fff,var(--light) 40%,var(--shade) 95%)}
.ne-key i{box-shadow:0 0 8px color-mix(in srgb,var(--light) 45%,transparent)}
.ne-energy[data-overview] .ne-key{visibility:hidden}
.ne-energy .ne-theater .nk-pause{position:absolute;display:grid;place-items:center;top:8px;right:9px;width:36px;height:36px;padding:0;border:1px solid #ffffff2e;border-radius:50%;background:#0f2b3bb8;color:#e4f1f5}
.ne-deck{display:grid;grid-template-columns:44px minmax(0,1fr) 44px;align-items:center;gap:8px;min-height:60px;padding:7px 12px;border-top:1px solid #d5f7ff20;background:linear-gradient(180deg,transparent,#0003)}
.ne-deck>button{color:#eafaff;display:grid;place-items:center;width:42px;height:42px;padding:0;border-radius:50%}
.ne-deck>button:hover{background:#ffffff20;filter:none}
.ne-deck :is(button,input):focus-visible{outline:2px solid white;outline-offset:2px}
.ne-energy .ne-deck #ne-next{display:block;width:auto;height:auto;justify-self:center;min-height:44px;padding:8px 24px;border-radius:22px;background:#b2efd8;color:#073c33;font-size:15px;font-weight:700}
.ne-energy .ne-deck #ne-next[hidden]{display:none}
.ne-energy .ne-deck #ne-next:hover{background:#dcfff7;filter:none}
.ne-energy .ne-deck #ne-next[aria-disabled=true]{background:#1d3d4c;color:#8fb3c0;cursor:default}
.ne-count{font-size:13px;font-weight:600;font-variant-numeric:tabular-nums;white-space:nowrap;text-align:right;color:#d4e5ef}
.ne-plant{display:grid;grid-template-columns:minmax(0,1.15fr) minmax(0,1fr);gap:6px clamp(16px,3cqi,40px);align-items:center;max-width:820px;width:100%;margin:0 auto}
.ne-plant[hidden]{display:none}
.ne-plant label,.ne-meter{display:grid;grid-template-columns:auto auto minmax(0,1fr) auto;align-items:center;gap:3px 9px;font-size:14px;font-weight:650;color:#eafaff}
.ne-plant small{font-size:12px;font-weight:600;color:#a9c3ce}
.ne-energy #ne-rods{width:100%;height:34px;margin:0;accent-color:#61ecd9;cursor:pointer}
.ne-bar{position:relative;height:15px;border:1.5px solid #4c6675;border-radius:8px;background:#0a1822}
.ne-bar i{position:absolute;inset:0 auto 0 0}
.ne-bar .good{left:44%;width:20%;background:#2f8f5d}
.ne-bar .bad{left:90%;right:0;border-radius:0 7px 7px 0;background:#c14a33}
.ne-bar .needle{left:0;top:-5px;bottom:-5px;width:7px;margin-left:-3.5px;border-radius:4px;background:#fff;box-shadow:0 0 0 2px #061526}
.ne-steps{grid-template-columns:repeat(var(--steps,4),minmax(0,1fr));gap:2px;padding-block:8px 3px}
.ne-steps button{font-size:13px;color:var(--muted);gap:7px}
.ne-steps b{border-radius:50%;background:var(--sidebar);color:var(--muted);width:23px;height:23px;display:grid;place-items:center;flex:none;font-size:12px}
.ne-steps [aria-current]{color:var(--green);background:var(--green-soft)}
.ne-steps [aria-current] b{background:var(--green);color:var(--surface)}
.ne-steps [data-done]:not([aria-current]) b{color:var(--green);background:var(--green-soft)}
.ne-energy #ne-description{margin:0 auto;padding:7px 16px 12px;max-width:92ch;min-height:calc(3em + 19px);text-align:center;font-size:14px;line-height:1.5;text-wrap:balance}
.topic-page .content-section>.ne-mass{font-size:13px;color:var(--muted);margin:6px auto 0;text-align:center;text-wrap:pretty}
@media(max-height:735px){
 @container(min-width:671px){
  .ne-theater canvas{height:clamp(270px,calc(100svh - 262px),410px)}
 }
}
@container(max-width:670px){
 .ne-theater canvas{height:clamp(300px,46svh,400px)}
 .ne-plant{grid-template-columns:minmax(0,1fr);gap:4px}
 .ne-plant label,.ne-meter{grid-template-columns:102px 30px minmax(0,1fr) 30px;gap:3px 5px}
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
 .ne-deck{grid-template-columns:38px minmax(0,1fr) 34px;padding:6px 7px;gap:5px}
 .ne-energy .ne-deck #ne-next{padding-inline:16px;font-size:14px}
 .ne-key{font-size:11px;gap:11px}
 .ne-key i{width:9px;height:9px}
 .ne-count{font-size:12px}
 .ne-steps button{padding:5px 1px;font-size:11px;line-height:1.15;min-height:63px;justify-content:flex-start;overflow-wrap:anywhere}
 .ne-energy #ne-description{padding:4px 10px 11px;min-height:calc(6em + 15px)}
}
@container(max-width:345px){
 .ne-modes button{font-size:11px}
 .ne-steps button{font-size:10px}
}
@media print{.ne-deck{display:none}}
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
    <div class="ne-deck">
      <button type="button" id="ne-restart" aria-label="Til starten" title="Til starten">${icon('M4 9a9 9 0 1 1 0 6M4 3v6h6')}</button>
      <button type="button" id="ne-next"></button>
      <div class="ne-plant" hidden>
        <label for="ne-rods"><span>Kontrollstaver</span><small>nede</small><input type="range" id="ne-rods" min="0" max="100" value="55"><small>oppe</small></label>
        <div class="ne-meter"><span>Effekt</span><small aria-hidden="true"></small><div class="ne-bar" aria-hidden="true"><i class="good"></i><i class="bad"></i><i class="needle"></i></div><small aria-hidden="true"></small></div>
      </div>
      <span class="ne-count" aria-hidden="true"></span>
    </div>
  </div>
  <div class="ne-steps" role="group" aria-label="Vis et trinn"></div>
  <p id="ne-description" aria-live="polite" aria-atomic="true"></p>
</div>
<p class="ne-mass">Ved fisjon og fusjon blir den samlede hvilemassen litt mindre. Masseforskjellen tilsvarer energien som frigjøres.</p>`;

const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v));

export function mountNuclearEnergy(root, api) {
  const panel=root.querySelector('.ne-energy'),canvas=panel.querySelector('#ne-scene'),deck=panel.querySelector('.ne-deck');
  const modes=[...panel.querySelectorAll('[data-ne-mode]')],row=panel.querySelector('.ne-steps');
  const next=panel.querySelector('#ne-next'),description=panel.querySelector('#ne-description'),count=panel.querySelector('.ne-count');
  const controls=panel.querySelector('.ne-plant'),rods=panel.querySelector('#ne-rods'),needle=panel.querySelector('.needle');
  const core=createCore(),plant={core,power:0,flow:0,turn:0,spark:0};
  // step is −1 until the first action. end fades in the closing scene.
  let mode,step,t,target,rate,end,lean=0,said='',calm=0,touched=false,grip=null;
  const stage=createStage(canvas,api,{
    step(dt) {
      const moving=t<target;
      if (moving) {t=Math.min(target,t+rate*dt);if (t===target) settle();}
      const closing=stories[mode].steps[step]?.closing;
      end=clamp(end+(closing?1:-1)*dt/1.1);
      if (end>0&&mode==='fission') runPlant(dt);
      if (end>0&&mode==='runaway') {
        const {done}=scene.field;
        scene.field.step(end>.75?dt:0);
        if (scene.field.done&&!done) {say(chainText(scene.field.count));busy(false);}
      }
    },
    draw(c,w,h) {scene.render(w,h,mode,t,end,stage.reduced?0:stage.time);}
  });
  const scene=createNuclearScene(stage.c,plant);
  const pause=addPauseButton(stage,panel.querySelector('.ne-theater'));
  // Nothing moves far before the visitor asks for it, so the story is ready at once.
  pause.play();

  function say(html) {description.innerHTML=html;}
  function busy(value) {next.setAttribute('aria-disabled',String(value));}
  function describe() {
    const story=stories[mode];
    canvas.setAttribute('aria-label',step<0?`${story.title}. Klar til start.`:`${story.title}, trinn ${step+1} av ${story.steps.length}. ${story.steps[step].name}`);
  }
  function settle() {say(stories[mode].steps[step].text);busy(false);}
  function show() {
    const {steps,ready}=stories[mode],current=steps[step];
    row.style.setProperty('--steps',steps.length);
    [...row.children].forEach((button,i)=>{
      if (i===Math.max(0,step)) button.setAttribute('aria-current','step');else button.removeAttribute('aria-current');
      button.toggleAttribute('data-done',i<step);
    });
    count.textContent=`${Math.max(0,step)+1} / ${steps.length}`;
    next.textContent=steps[step+1]?.action??(mode==='runaway'?'Kjør kjedereaksjonen igjen':'Vis fra starten');
    const inPlant=!!current?.closing&&mode==='fission';
    controls.hidden=!inPlant;next.hidden=inPlant;
    panel.toggleAttribute('data-overview',!!current?.closing||mode==='fusion'&&step===3);
    say(current?current.watch??current.text:ready);describe();
  }
  function go(i) {
    const {steps}=stories[mode],from=i>0?steps[i-1].to:0,leaving=step;
    step=i;
    if (i<0) {t=target=0;end=0;scene.field.stop();busy(false);show();stage.wake();return;}
    const current=steps[i];
    if (current.closing) {
      t=target=from;busy(mode==='runaway');
      if (leaving!==i-1&&leaving!==i) end=0;
      if (mode==='fission') {core.reset(.55);plant.power=0;said='';calm=0;touched=false;setRods(.55,false);}
      else scene.field.start();
    } else {
      if (leaving>=0&&steps[leaving]?.closing) {end=0;scene.field.stop();}
      t=from;target=current.to;rate=(current.to-from)/current.seconds;busy(true);
    }
    show();
    if (stage.reduced) still(current);
    pause.play();stage.wake();
  }
  // The finished picture for visitors who prefer less motion.
  function still(current) {
    t=target;end=current.closing?1:0;say(current.text);
    if (current.closing&&mode==='runaway') {scene.field.finish();say(chainText(scene.field.count));}
    busy(false);
  }
  function select(key) {
    mode=key;
    modes.forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.neMode===mode)));
    row.innerHTML=stories[mode].steps.map(({name},i)=>`<button type="button" data-ne-step="${i}"><b>${i+1}</b><span>${name.replace(/^(Kontroll|Kjede|Kraft)/,'$1\u00ad')}</span></button>`).join('');
    go(-1);
  }

  function setRods(value,user=true) {
    if (user) {core.set(value);touched=true;}
    const out=core.out;
    rods.value=Math.round(out*100);
    rods.setAttribute('aria-valuetext',out<.03?'helt nede':out>.97?'helt oppe':`${Math.round(out*100)} prosent oppe`);
  }
  function runPlant(dt) {
    const falling=core.scram;
    core.step(dt);
    const p=clamp(core.power/100,0,1.15);
    plant.power+=(clamp((p-.06)/.5)-plant.power)*Math.min(1,dt*1.5);
    lean+=(p-lean)*Math.min(1,dt*.9);
    plant.flow+=dt*(.015+.3*p);plant.turn+=dt*lean*7;plant.spark+=dt*.42;
    needle.style.left=clamp(core.power/125)*100+'%';
    if (core.scram) setRods(0,false);
    if (rods.disabled!==core.scram) rods.disabled=core.scram;
    const [low,high]=steady,zone=core.scram?'high':falling?'stopped':core.power>low&&core.power<high?'steady':core.power<12&&core.out<.3?'low':'';
    // The needle has to rest in a zone before the text follows.
    if (zone==='high'||zone==='stopped') tell(zone);
    else if (zone&&zone===lastZone&&touched) {calm+=dt;if (calm>2.5&&said!==zone) tell(zone);} else calm=0;
    lastZone=zone;
  }
  let lastZone='';
  function tell(zone) {if (said!==zone) {said=zone;say(plantTexts[zone]);}}

  panel.addEventListener('click',event=>{
    const modeButton=event.target.closest('[data-ne-mode]'),stepButton=event.target.closest('[data-ne-step]');
    if (modeButton) {select(modeButton.dataset.neMode);pause.play();}
    if (stepButton) go(Number(stepButton.dataset.neStep));
  });
  next.addEventListener('click',()=>{
    if (next.getAttribute('aria-disabled')==='true') return;
    const {steps}=stories[mode];
    if (step+1<steps.length) go(step+1);
    else if (mode==='runaway') go(step);
    else go(-1);
    if (next.hidden) rods.focus({preventScroll:true});
  });
  panel.querySelector('#ne-restart').addEventListener('click',()=>{go(-1);pause.play();});
  rods.addEventListener('input',()=>{setRods(rods.value/100);pause.play();});
  // The rods can also be pulled directly in the drawing.
  const inPlant=()=>mode==='fission'&&end>.5&&!core.scram;
  canvas.addEventListener('pointerdown',event=>{
    const r=canvas.getBoundingClientRect(),x=event.clientX-r.left,y=event.clientY-r.top-(canvas.clientHeight-stageOffset());
    if (!inPlant()||!core.contains(x,y)) return;
    grip=event.clientY/core.travel+core.out;canvas.setPointerCapture(event.pointerId);event.preventDefault();
  });
  canvas.addEventListener('pointermove',event=>{if (grip!==null) {setRods(clamp(grip-event.clientY/core.travel));pause.play();}});
  for (const type of ['pointerup','pointercancel']) canvas.addEventListener(type,()=>{grip=null;});
  // The scene is drawn 30 px down, and the plant starts 24 px above that.
  function stageOffset() {return canvas.clientHeight-6;}

  select('fission');
  return ()=>stage.dispose();
}
