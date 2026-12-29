import {createStage,addPauseButton} from './nucleon-engine.js?v=20261229-ra2';
import {splitting,reactor,runaway} from './nuclear-lab-fission.js?v=20261229-ra2';
import {fusionStep} from './nuclear-lab-fusion.js?v=20261229-ra2';

const icon=path=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${path}"/></svg>`;
const tabs={
  plant:{title:'Kjernekraftverk',icon:'M2 21h20M4 20c3-6 4-11 3-14h10c-1 3 0 8 3 14M7 10h10M9 3l1-1m3 1 1-1',
    steps:[['Spaltingen',splitting],['Kraftverket',reactor]]},
  runaway:{title:'Løpsk fisjon',icon:'M5 12h5m0 0 6-7m-6 7 6 7m-6-7h6M5 12a1.5 1.5 0 1 1-3 0 1.5 1.5 0 1 1 3 0M20 4a2 2 0 1 1-4 0 2 2 0 1 1 4 0M20 12a2 2 0 1 1-4 0 2 2 0 1 1 4 0M20 20a2 2 0 1 1-4 0 2 2 0 1 1 4 0',
    steps:[['Uten kontrollstaver',ctx=>runaway(ctx,false)],['Med kontrollstaver',ctx=>runaway(ctx,true)]]},
  fusion:{title:'Fusjon i sola',icon:'M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5',
    steps:['Hydrogen-2','Helium-3','Helium-4','Sollys'].map((name,i)=>[name,ctx=>fusionStep(ctx,i)])}
};
export const nuclearLabHtml=`<style>
.nl-tabs{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px;margin-bottom:9px}
.nl-tabs button{display:flex;align-items:center;justify-content:center;gap:9px;min-height:44px;padding:6px 8px;border:1px solid var(--line);background:var(--surface);color:var(--ink);font-size:14.5px;font-weight:650;line-height:1.2}
.nl-tabs button:hover{filter:none;background:var(--green-soft)}
.nl-tabs button[aria-pressed=true]{border-color:var(--green);background:var(--green);color:var(--surface)}
.topic-page .nl-tabs svg{flex:none;width:21px;height:21px;margin:0;background:none}
.nl .nk-stage{height:clamp(340px,56svh,480px)}
.nl-steps{display:flex;flex-wrap:wrap;gap:6px;margin:11px 0 0}
.nl-steps button{display:flex;align-items:center;gap:8px;min-height:38px;padding:5px 14px 5px 7px;border:0;border-radius:19px;background:none;color:var(--muted);font-size:13.5px;font-weight:650}
.nl-steps b{display:grid;place-items:center;width:24px;height:24px;border-radius:50%;background:var(--green-soft);color:var(--green);font-size:12px}
.nl-steps button:hover{filter:none;color:var(--ink)}
.nl-steps [aria-current]{background:var(--green-soft);color:var(--green)}
.nl-steps [aria-current] b{background:var(--green);color:var(--surface)}
.nl-below{display:grid;grid-template-columns:minmax(0,1fr) minmax(250px,auto);gap:10px 34px;align-items:center;margin-top:9px;min-height:74px}
.nl-below .nk-row{justify-content:flex-end;gap:10px 14px}
.nl-below .nk-row:empty{display:none}
.nl-below button{min-height:44px}
.nl-range{display:grid;gap:1px;width:min(280px,100%);font-size:13.5px;font-weight:650}
.nl-range span{display:flex;justify-content:space-between;gap:12px}
.nl-range small{font-size:12px;font-weight:600;color:var(--muted)}
.nl-range input{width:100%;height:30px;margin:0;accent-color:var(--green)}
@media(max-width:760px){.nl-below{grid-template-columns:minmax(0,1fr)}.nl-below .nk-row{justify-content:flex-start}.nl .nk-stage{height:clamp(380px,56svh,470px)}.nl-tabs button{flex-direction:column;gap:3px;font-size:12.5px}.nl-steps button{padding-right:9px;font-size:12.5px;gap:6px}}
@media(max-width:480px){.nl-steps{gap:2px}.nl-steps button{padding:4px 7px 4px 4px;font-size:11.5px;gap:4px}.nl-steps b{width:19px;height:19px;font-size:11px}}
</style>
<div class="model nk-model nl" id="nl-lab" data-model-layout="custom" data-no-animation-controls>
  <div class="nl-tabs" role="group" aria-label="Velg en prosess">${Object.entries(tabs).map(([key,{title,icon:path}])=>`<button type="button" data-nl-tab="${key}">${icon(path)}${title}</button>`).join('')}</div>
  <div class="nk-stage"><canvas id="nl-canvas" role="img"></canvas></div>
  <div class="nl-steps" role="group" aria-label="Velg del"></div>
  <div class="nl-below"><p class="nk-status" id="nl-text" role="status"></p><div class="nk-row" id="nl-controls"></div></div>
</div>`;

export function mountNuclearLab(scope,api) {
  const canvas=scope.querySelector('#nl-canvas'),text=scope.querySelector('#nl-text'),controls=scope.querySelector('#nl-controls'),steps=scope.querySelector('.nl-steps');
  let scene={draw(){}},tab='plant',step=0;
  const stage=createStage(canvas,api,{
    resize:(w,h)=>scene.resize?.(w,h),step:dt=>scene.step?.(dt),draw:(c,w,h)=>scene.draw(c,w,h)
  });
  const pause=addPauseButton(stage,canvas.parentElement);
  const ctx={
    stage,play:pause.play,
    say:html=>{text.innerHTML=html;},
    describe:value=>canvas.setAttribute('aria-label',value),
    controls:html=>{controls.innerHTML=html;return controls;},
    go:next=>open(tab,next)
  };
  function open(nextTab,nextStep=0) {
    tab=nextTab;step=nextStep;
    scope.querySelectorAll('[data-nl-tab]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.nlTab===tab)));
    steps.innerHTML=tabs[tab].steps.map(([name],i)=>`<button type="button" data-nl-step="${i}"${i===step?' aria-current="step"':''}><b>${i+1}</b>${name}</button>`).join('');
    controls.replaceChildren();
    delete canvas.dataset.grab;
    scene=tabs[tab].steps[step][1](ctx);
    if (stage.width) scene.resize?.(stage.width,stage.height);
    stage.wake();
  }
  scope.addEventListener('click',event=>{
    const tabButton=event.target.closest('[data-nl-tab]'),stepButton=event.target.closest('[data-nl-step]');
    if (tabButton) open(tabButton.dataset.nlTab);
    if (stepButton) {const i=Number(stepButton.dataset.nlStep);open(tab,i);steps.children[i].focus({preventScroll:true});}
  });
  const at=event=>{const r=canvas.getBoundingClientRect();return [event.clientX-r.left,event.clientY-r.top];};
  canvas.addEventListener('pointerdown',event=>{if (scene.down?.(...at(event))) {canvas.setPointerCapture(event.pointerId);event.preventDefault();}});
  canvas.addEventListener('pointermove',event=>scene.move?.(...at(event)));
  for (const type of ['pointerup','pointercancel']) canvas.addEventListener(type,()=>scene.up?.());
  open('plant');
  return ()=>stage.dispose();
}
