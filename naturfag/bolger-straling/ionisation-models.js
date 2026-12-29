const radiation = {
  alpha:{name:'Alfa',symbol:'α',color:'#b75a31'},
  beta:{name:'Beta minus',symbol:'β⁻',color:'#7756a6'},
  gamma:{name:'Gamma',symbol:'γ',color:'#207da5'}
};

const typeSelect = (id,selected) => `<label for="${id}">Stråling <select id="${id}">${Object.entries(radiation).map(([key,type])=>
  `<option value="${key}"${key===selected?' selected':''}>${type.name} (${type.symbol})</option>`
).join('')}</select></label>`;

const styles = `<style>
  .topic-page .ri-model.model {max-width:780px}
  .ri-model .ri-controls {display:flex;flex-wrap:wrap;align-items:end;gap:8px 14px;margin-bottom:10px}
  .ri-model .ri-controls label {display:grid;gap:3px;min-width:0;color:var(--ink);font-size:.92rem;font-weight:650}
  .ri-controls select {max-width:100%;padding:5px 7px;border:1px solid var(--line);border-radius:6px;background:var(--surface);color:var(--ink);font:inherit}
  .ri-controls button {min-height:36px}
  .ri-model svg.ri-scene {display:block;width:100%;height:auto;min-height:0;background:var(--bg);border-radius:8px}
  .ri-scene text {font-family:inherit;font-size:15px;font-weight:650;fill:var(--ink)}
  .ri-scene .ri-small {font-size:12px;font-weight:550;fill:var(--muted)}
  .ri-scene .ri-orbit {fill:none;stroke:var(--line);stroke-width:1.6}
  .ri-scene .ri-leader {fill:none;stroke:var(--muted);stroke-width:1.2;stroke-dasharray:4 4}
  .ri-model .ri-status {min-height:2.7em;margin:8px 0 0;line-height:1.45}
  .ri-model .model-note {font-size:.84rem}
  @media (max-width:480px) {
    .ri-model .ri-controls {column-gap:8px}
    .ri-model .ri-controls button {padding:6px 10px}
    .ri-scene text {font-size:19px}
    .ri-scene .ri-small {font-size:16px}
  }
</style>`;

export const ionisationIntroHtml = `${styles}
<div class="model ri-model" id="ri-ionisation" data-model-layout="custom" data-no-animation-controls>
  <div class="ri-controls">${typeSelect('ri-ion-type','gamma')}<button type="button" id="ri-ion-run">Send stråling</button></div>
  <svg class="ri-scene" viewBox="0 0 460 180" role="img" aria-labelledby="ri-ion-title ri-ion-description">
    <title id="ri-ion-title">Ionisering av et atom</title>
    <desc id="ri-ion-description">Stråling overfører energi til et elektron. Elektronet frigjøres, og atomet blir et positivt ion.</desc>
    <circle cx="223" cy="86" r="52" class="ri-orbit"/><circle cx="223" cy="86" r="34" class="ri-orbit"/>
    <circle cx="223" cy="86" r="15" fill="#bf7454"/><path d="M218 86H228M223 81V91" stroke="#fff" stroke-width="2"/>
    <g fill="#277d9a"><circle cx="249" cy="108" r="5"/><circle cx="190" cy="125" r="5"/><circle cx="248" cy="64" r="5"/></g>
    <path id="ri-ion-flight" d="M192 45Q253 11 370 48" class="ri-leader" visibility="hidden"/>
    <g id="ri-ion-electron" transform="translate(192 45)"><circle r="8" fill="#277d9a"/><path d="M-3 0H3" stroke="#fff" stroke-width="1.6"/></g>
    <g id="ri-ion-incoming"></g>
    <text id="ri-ion-atom-label" x="223" y="163" text-anchor="middle">Nøytralt atom</text>
    <text id="ri-ion-electron-label" x="375" y="77" text-anchor="middle" visibility="hidden">Fritt elektron</text>
  </svg>
  <p class="ri-status" id="ri-ion-status" role="status">Send stråling mot atomet og følg elektronet.</p>
</div>
<p>Alfa, beta, gamma og røntgen kan rive løs elektroner fra atomer og molekyler. Da dannes ioner. Ionisering kan også skade molekyler som DNA.</p>`;

const clamp = value => Math.min(1,Math.max(0,value));
const lerp = (a,b,fraction) => a+(b-a)*fraction;

function shot(scope,api,duration,draw) {
  let release;
  function stop(){release?.();release=undefined}
  return {
    stop,
    run(){
      stop();
      if(api.isPaused?.(scope)){draw(1);return}
      const started=api.now(scope);
      release=api.onFrame(time=>{
        const progress=clamp((time-started)/duration);
        draw(progress);
        if(progress>=1)stop();
      },scope);
      api.repaint(scope);
    }
  };
}

function incomingMark(key,x,y) {
  const {color}=radiation[key];
  if(key==='gamma')return `<path d="M${x-23} ${y}q4 -7 8 0t8 0t8 0" fill="none" stroke="${color}" stroke-linecap="round" stroke-width="2.5"/>`;
  const symbol=key==='alpha'?'+':'−';
  return `<g transform="translate(${x} ${y})"><circle r="${key==='alpha'?10:7}" fill="${color}"/><text x="0" y="5" text-anchor="middle" style="fill:white;font-size:13px">${symbol}</text></g>`;
}

export function mountIonisationModels(root,api) {
  const q=id=>root.querySelector('#'+id);
  const refresh=q('ri-ion-type'),incoming=q('ri-ion-incoming'),electron=q('ri-ion-electron');
  const ionLabel=q('ri-ion-atom-label'),electronLabel=q('ri-ion-electron-label'),flight=q('ri-ion-flight'),ionStatus=q('ri-ion-status');
  let ionType, ionCompleted;
  function paintIon(progress){
    const hit=.47, freed=progress>=hit;
    const escaped=clamp((progress-hit)/.45);
    const x=lerp(192,369,escaped), y=45-20*Math.sin(escaped*Math.PI);
    electron.setAttribute('transform',`translate(${x} ${y})`);
    flight.setAttribute('visibility',freed?'visible':'hidden');
    electronLabel.setAttribute('visibility',escaped>.7?'visible':'hidden');
    ionLabel.textContent=freed?'Positivt ion':'Nøytralt atom';
    const incomingX=freed?lerp(192,449,escaped):lerp(32,192,progress/hit);
    incoming.innerHTML=ionType==='gamma'&&freed?'':incomingMark(ionType,incomingX,freed?45+45*escaped:45);
    if(progress>=1&&!ionCompleted){
      ionCompleted=true;
      ionStatus.textContent=ionType==='gamma'
        ? 'Fotonet absorberes. Elektronet løsner, og atomet blir et positivt ion.'
        : 'Partikkelen overfører energi til elektronet og fortsetter. Atomet som mister elektronet, blir et positivt ion.';
    }
  }
  const ion=shot(q('ri-ionisation'),api,2.2,paintIon);
  function resetIon(){
    ion.stop();ionType=refresh.value;ionCompleted=false;paintIon(0);
    ionStatus.textContent='Send stråling mot atomet og følg elektronet.';
  }
  refresh.addEventListener('change',resetIon);
  q('ri-ion-run').addEventListener('click',()=>{
    resetIon();ionStatus.textContent='Strålingen er på vei mot atomet …';ion.run();
  });
  resetIon();

  return ()=>ion.stop();
}
