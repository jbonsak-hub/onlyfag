import {createStage,addPauseButton} from './nucleon-engine.js?v=20261230-bs1';
import {createNuclearScene} from './nuclear-scenes.js?v=20261230-bs1';
import {createCore,steady} from './nuclear-core.js?v=20261230-bs1';

// Each step plays one stretch of the timeline, from the end of the previous
// step to its own end. The action is the text on the button that starts it, and
// the text explains what the visitor has just seen.
const stories = {
  fission: {
    title:'Kjernekraftverk', icon:'M2 21h20M4 20c3-6 4-11 3-14h10c-1 3 0 8 3 14M7 10h10M9 3l1-1m3 1 1-1',
    ready:'<strong>Uran‑235</strong> har 92 protoner og 143 nøytroner. Bare 7 av 1000 uranatomer i naturen er av denne isotopen, men den er lett å spalte. Alt som trengs, er ett nøytron til.',
    steps:[
      {name:'Nøytron',action:'Send inn et nøytron',watch:'Et nøytron har ingen ladning. Derfor blir det ikke frastøtt av de 92 protonene.',to:1.17,seconds:2.9,text:'Kjernen fanget nøytronet og er blitt til <strong>uran‑236</strong>. Den har så mye ekstra energi at den er svært ustabil. Nå skjelver den og strekker seg som en vanndråpe som er i ferd med å dele seg.'},
      {name:'Spalting',action:'La kjernen dele seg',watch:'Kjernen strekkes til den ryker på midten.',to:1.86,seconds:3.2,text:'Dette er <strong>fisjon</strong>. Protonene i de to bitene frastøter hverandre så kraftig at bitene skytes fra hverandre i rundt 10 000 km/s. Når de bremses, blir farten til varme. Tre nøytroner slipper også løs.'},
      {name:'Kontrollstaver',action:'Følg de tre nøytronene',watch:'Hvor mange kommer forbi kontrollstavene?',to:2.68,seconds:3.4,text:'<strong>Kontrollstavene</strong> inneholder stoffer som er gode til å fange nøytroner, for eksempel bor. Her tok de to av tre. Det siste nøytronet får fortsette mot en ny urankjerne.'},
      {name:'Ny spalting',action:'La det siste nøytronet treffe',watch:'Hvor mange nye spaltinger blir det?',to:3.17,seconds:2.6,text:'Én spalting førte til én ny. Slik går <strong>kjedereaksjonen</strong> med jevn fart. Fagfolk sier da at reaktoren er <strong>kritisk</strong>. Det høres farlig ut, men betyr bare at den går som den skal.'},
      {name:'Kraftverket',action:'Se hele kraftverket',closing:true,text:'Varmen koker vann, dampen driver turbinen, og generatoren lager strøm. Ett gram uran‑235 gir like mye varme som rundt tre tonn kull. <strong>Dra i kontrollstavene.</strong> Hva skjer når de går opp og ned?'}
    ]
  },
  runaway: {
    title:'Løpsk fisjon', icon:'M5 12h5m0 0 6-7m-6 7 6 7m-6-7h6M5 12a1.5 1.5 0 1 1-3 0 1.5 1.5 0 1 1 3 0M20 4a2 2 0 1 1-4 0 2 2 0 1 1 4 0M20 12a2 2 0 1 1-4 0 2 2 0 1 1 4 0M20 20a2 2 0 1 1-4 0 2 2 0 1 1 4 0',
    ready:'I et kjernekraftverk er bare rundt 4 % av uranet uran‑235. Her er det nesten rent, slik som i en atombombe, og det er ingen kontrollstaver. Hva skjer med ett eneste nøytron?',
    steps:[
      {name:'Nøytron',action:'Send inn et nøytron',watch:'Begynnelsen er den samme som i kraftverket.',to:1.17,seconds:2.6,text:'Kjernen er blitt til ustabil <strong>uran‑236</strong>, akkurat som i kraftverket. I virkeligheten varer dette øyeblikket mindre enn en billiondels sekund.'},
      {name:'Spalting',action:'La kjernen dele seg',watch:'Hvor mange nøytroner slipper løs?',to:1.86,seconds:2.8,text:'Tre nøytroner farer ut i rundt 20 000 km/s. Ingen kontrollstaver er i veien, og nesten alle kjernene rundt er uran‑235. Alle tre kan treffe.'},
      {name:'Alle tre treffer',action:'Følg alle tre',watch:'Hvor mange nye nøytroner kommer ut denne gangen?',to:3.27,seconds:3.6,text:'Alle tre traff, og ni nøytroner er på vei. Når hver spalting fører til mer enn én ny, er <strong>kjedereaksjonen</strong> ute av kontroll.'},
      {name:'Ny runde',action:'Neste runde',watch:'Tell spaltingene.',to:4.27,seconds:2.8,text:'Ni spaltinger. I en liten uranklump ville mange nøytroner ha sluppet ut gjennom overflaten, og reaksjonen ville ha stoppet. Den minste mengden som holder den i gang, kalles <strong>kritisk masse</strong>.'},
      {name:'Enda en runde',action:'Neste runde',watch:'Tell spaltingene.',to:5.27,seconds:2.8,text:'<strong>27 spaltinger.</strong> Tallet tredobles for hver runde: 1, 3, 9, 27. Dette er eksponentiell vekst. Ti runder senere ville det ha vært over 1,5 millioner spaltinger i én runde.'},
      {name:'Kjedereaksjon',action:'Se hele uranklumpen',closing:true,text:'Her er det mange flere urankjerner. Følg tallene for hver runde. Hvorfor øker de først, og hvorfor synker de til slutt?'}
    ]
  },
  fusion: {
    title:'Fusjon i sola', icon:'M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5',
    ready:'Protoner har positiv ladning og frastøter hverandre. I sentrum av sola er det 15 millioner grader. Der farer de så fort at noen få kommer nær nok til å smelte sammen.',
    steps:[
      {name:'Hydrogen-2',action:'La protonene kollidere',watch:'Følg fargene når protonene møtes.',to:.94,seconds:3.2,text:'To og to protoner er blitt til <strong>hydrogen‑2</strong>. I hvert par ble ett proton til et nøytron, og et <strong>positron</strong> (e⁺) fór ut. Dette skjer så sjelden at et proton i snitt venter i flere milliarder år. Derfor varer sola så lenge.'},
      {name:'Helium-3',action:'Send inn ett proton til hver',watch:'Hvor mange partikler får hver kjerne?',to:1.9,seconds:3.2,text:'Hver kjerne fanget et proton og ble til <strong>helium‑3</strong>: to protoner og ett nøytron. Energien som ble til overs, sendes ut som <strong>gammastråling</strong>. Denne delen går fort og tar bare noen sekunder.'},
      {name:'Helium-4',action:'La kjernene smelte sammen',watch:'Seks partikler møtes. Hvor mange blir værende?',to:2.96,seconds:3.6,text:'Nå er det blitt <strong>helium‑4</strong>, og to protoner er fri til å begynne på nytt. Helium har navn etter <em>helios</em>, det greske ordet for sol. Stoffet ble oppdaget i sollyset før noen fant det på jorda.'},
      {name:'Sollys',action:'Se hvor energien blir av',watch:'Vi zoomer ut fra solas sentrum.',to:3.9,seconds:3.4,text:'Fire hydrogenkjerner ble til én heliumkjerne med litt mindre masse. Massen som mangler, er blitt til energi. Sola blir fire millioner tonn lettere hvert sekund. Energien bruker mange tusen år på vei ut til overflaten.'}
    ]
  }
};
const plantTexts={
  low:'Kontrollstavene fanger nå nesten alle nøytronene. Kjedereaksjonen dør ut, og turbinen stopper.',
  steady:'<strong>Stabil drift.</strong> Hver spalting fører i snitt til én ny. En stor reaktor spalter bare rundt tre kilo uran i døgnet, og gir strøm til flere hundre tusen norske hjem.',
  high:'<strong>For høy effekt!</strong> For få nøytroner ble fanget, og antallet spaltinger økte raskt. Stavene henger i elektromagneter. Når strømmen til dem kuttes, faller stavene ned av seg selv.',
  stopped:'Reaktoren er stoppet, men bitene fra spaltingene er radioaktive og gir varme lenge etterpå. Derfor må den fortsatt kjøles. Det var kjølingen som sviktet i Fukushima i 2011.'
};
const chainText=count=>`Ett nøytron førte til <strong>${count} spaltinger</strong> før uranet her tok slutt. I bomben over Hiroshima i 1945 var det 64 kilo uran. Under ett kilo rakk å bli spaltet, og det ga like mye energi som 15 000 tonn sprengstoff. Et kjernekraftverk kan ikke eksplodere slik, for brenselet har for lite uran‑235.`;

const styles = `<style>
.topic-page .model.ne-energy{container-type:inline-size;max-width:none;padding:0;margin:0 auto 10px;overflow:hidden}
.ne-intro{
  display:grid;grid-template-columns:repeat(2,minmax(0,1fr));
  background:var(--green-soft);border-bottom:1px solid var(--line)
}
.ne-intro p{margin:0;padding:9px 14px;font-size:13.5px;line-height:1.45;text-wrap:pretty}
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
.ne-theater canvas{display:block;width:100%;height:clamp(270px,min(100svh - 312px,48cqw),540px)}
.ne-key{position:absolute;inset:0 0 auto;display:flex;justify-content:center;gap:18px;padding:12px 0;pointer-events:none;color:#e0ebf5;font-size:12px;line-height:1.2}
.ne-key span{display:flex;align-items:center;gap:6px}
.ne-key i{width:10px;height:10px;border-radius:50%;background:radial-gradient(circle at 35% 23%,#fff,var(--light) 40%,var(--shade) 95%)}
.ne-key i{box-shadow:0 0 8px color-mix(in srgb,var(--light) 45%,transparent)}
.ne-energy[data-overview] .ne-key{visibility:hidden}
.ne-energy .ne-theater :is(.nk-pause,#ne-restart){position:absolute;display:grid;place-items:center;top:8px;right:9px;width:36px;height:36px;padding:0;border:1px solid #ffffff2e;border-radius:50%;background:#0f2b3bb8;color:#e4f1f5}
.ne-energy .ne-theater #ne-restart{right:auto;left:9px}
.ne-energy .ne-theater #ne-restart svg{width:18px;height:18px}
.ne-energy .ne-theater :is(.nk-pause,#ne-restart):hover{background:#1d4559;filter:none}
.ne-deck{display:grid;grid-template-columns:minmax(0,1fr) minmax(236px,29cqi);align-items:center;gap:10px clamp(18px,3cqi,38px);padding:14px clamp(16px,2.4cqi,26px) 15px;background:#0b2131;color:#eef7fa;border-top:1px solid #d5f7ff24}
.ne-deck :is(button,input):focus-visible,.ne-theater button:focus-visible{outline:2px solid white;outline-offset:2px}
.ne-say{display:grid;min-width:0}
.ne-say>*{grid-area:1/1;margin:0;font-size:15px;line-height:1.5;text-wrap:pretty}
.ne-size{visibility:hidden;display:grid}.ne-size p{grid-area:1/1;margin:0}
.ne-energy #ne-description{align-self:center}
#ne-description strong{color:#ffc88a}
#ne-description[data-watch]{color:#a9d3e2;font-weight:600}
.ne-act{display:grid;justify-items:center}
.ne-energy .ne-act #ne-next{display:block;width:100%;min-height:48px;padding:10px 18px;border-radius:24px;background:#b2efd8;color:#073c33;font-size:15px;font-weight:700}
.ne-energy .ne-act #ne-next[hidden]{display:none}
.ne-energy .ne-act #ne-next:hover{background:#dcfff7;filter:none}
.ne-energy .ne-act #ne-next[aria-disabled=true]{background:#1d3d4c;color:#8fb3c0;cursor:default}
.ne-plant{display:grid;gap:6px;width:100%}
.ne-plant[hidden]{display:none}
.ne-plant label,.ne-meter{display:grid;grid-template-columns:auto minmax(0,1fr) auto;align-items:center;gap:1px 9px;font-size:13.5px;font-weight:650;color:#eafaff}
.ne-plant label span{grid-column:1/-1}
.ne-meter{grid-template-columns:auto minmax(0,1fr)}
.ne-plant small{font-size:12px;font-weight:600;color:#a9c3ce}
.ne-energy #ne-rods{width:100%;height:28px;margin:0;accent-color:#61ecd9;cursor:pointer}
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
.topic-page .content-section>.ne-mass{font-size:13px;color:var(--muted);margin:6px auto 0;text-align:center;text-wrap:pretty}
@container(max-width:670px){
 .ne-theater canvas{height:clamp(270px,42svh,380px)}
 .ne-deck{grid-template-columns:minmax(0,1fr);padding:12px 14px 14px}
 .ne-say>*{font-size:14.5px}
 .ne-modes button{font-size:13px;gap:5px}
 .ne-steps button{flex-direction:column;gap:3px;font-size:12px}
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
 .ne-key{font-size:11px;gap:11px}
 .ne-key i{width:9px;height:9px}
 .ne-steps button{padding:5px 1px;font-size:11px;line-height:1.15;min-height:63px;justify-content:flex-start;overflow-wrap:anywhere}
}
@container(max-width:345px){
 .ne-modes button{font-size:11px}
 .ne-steps button{font-size:10px}
 .ne-key{padding-inline:46px;gap:8px;font-size:10px}
}
@media print{.ne-act{display:none}}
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
    <button type="button" id="ne-restart" aria-label="Til starten" title="Til starten">${icon('M4 9a9 9 0 1 1 0 6M4 3v6h6')}</button>
  </div>
  <div class="ne-deck">
    <div class="ne-say"><div class="ne-size" aria-hidden="true"></div><p id="ne-description" aria-live="polite" aria-atomic="true"></p></div>
    <div class="ne-act">
      <button type="button" id="ne-next"></button>
      <div class="ne-plant" hidden>
        <label for="ne-rods"><span>Kontrollstaver</span><small>nede</small><input type="range" id="ne-rods" min="0" max="100" value="55"><small>oppe</small></label>
        <div class="ne-meter"><span>Effekt</span><div class="ne-bar" aria-hidden="true"><i class="good"></i><i class="bad"></i><i class="needle"></i></div></div>
      </div>
    </div>
  </div>
  <div class="ne-steps" role="group" aria-label="Vis et trinn"></div>
</div>
<p class="ne-mass">Ved fisjon og fusjon blir den samlede hvilemassen litt mindre. Masseforskjellen tilsvarer energien som frigjøres.</p>`;

const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v));

export function mountNuclearEnergy(root, api) {
  const panel=root.querySelector('.ne-energy'),canvas=panel.querySelector('#ne-scene'),size=panel.querySelector('.ne-size');
  const modes=[...panel.querySelectorAll('[data-ne-mode]')],row=panel.querySelector('.ne-steps');
  const next=panel.querySelector('#ne-next'),description=panel.querySelector('#ne-description');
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

  function say(html,watch=false) {description.innerHTML=html;description.toggleAttribute('data-watch',watch);}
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
    next.textContent=steps[step+1]?.action??(mode==='runaway'?'Kjør kjedereaksjonen igjen':'Vis fra starten');
    const inPlant=!!current?.closing&&mode==='fission';
    controls.hidden=!inPlant;next.hidden=inPlant;
    panel.toggleAttribute('data-overview',!!current?.closing||mode==='fusion'&&step===3);
    say(current?current.watch??current.text:ready,!!current?.watch);describe();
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
    // The longest text decides the height, so the buttons stay where they are.
    size.innerHTML=[stories[mode].ready,...stories[mode].steps.map(({text})=>text),...(mode==='fission'?Object.values(plantTexts):mode==='runaway'?[chainText(100)]:[])].map(text=>`<p>${text}</p>`).join('');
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
