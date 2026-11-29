const protonCount = 14;
const neutronCount = 2;
const heliumCount = neutronCount/2;
const hydrogenCount = protonCount-2*heliumCount;
const nucleonCount = protonCount+neutronCount;
const nucleusCount = hydrogenCount+heliumCount;

export function primordialAbundance(mode='mass') {
  return mode==='count'
    ? {hydrogen:hydrogenCount/nucleusCount,helium:heliumCount/nucleusCount}
    : {hydrogen:hydrogenCount/nucleonCount,helium:4*heliumCount/nucleonCount};
}

const stages = [
  {key:'free',at:0,jump:0,tab:'Frie partikler',title:'Frie protoner og nøytroner',
    explanation:'Universet er så varmt at strålingen bryter opp deuteriumkjerner som dannes. Modellen starter med 14 protoner og 2 nøytroner.',
    description:'Fjorten protoner og to nøytroner ligger spredt i figuren.'},
  {key:'deuterium',at:32,jump:32,tab:'Deuterium',title:'Deuterium kan bli værende',
    explanation:'Ved lavere temperatur kan et proton og et nøytron danne en deuteriumkjerne som overlever i strålingen. Når kjernen dannes, sendes det ut et gammafoton.',
    description:'To deuteriumkjerner inneholder ett proton og ett nøytron hver. Fotonene som sendes ut, er tegnet som bølger.'},
  {key:'intermediate',at:61,jump:64,tab:'Helium-3',title:'En helium-3-kjerne dannes',
    explanation:'En deuteriumkjerne fanger et proton og danner helium-3. Den andre deuteriumkjernen kan nå reagere med helium-3.',
    description:'En helium-3-kjerne med to protoner og ett nøytron ligger ved siden av en deuteriumkjerne. Et gammafoton sendes ut når helium-3 dannes.'},
  {key:'finished',at:92,jump:100,tab:'Helium-4',title:'Hydrogen og helium blir igjen',
    explanation:'Helium-3 og deuterium kan danne helium-4 og frigjøre et proton. Når universet blir kaldere og tynnere, avtar kjernereaksjonene.',
    description:'Tolv frie protoner er hydrogenkjerner. To protoner og to nøytroner er bundet i én helium-4-kjerne.'}
];

const styles = `<style>
.topic-page #bb-abundance-model{max-width:none;padding:clamp(12px,2cqi,20px);container-type:inline-size}
.bb-pe [hidden]{display:none!important}
.bb-pe-upper{display:grid;grid-template-columns:minmax(0,1.65fr) minmax(210px,1fr);gap:16px;align-items:start}
.bb-pe-visual,.bb-pe-side{min-width:0;margin:0}
#bb-abundance-scene{display:block;width:100%;height:auto;max-height:none;margin:0;background:#14282f;border-radius:12px;overflow:hidden}
#bb-abundance-scene text{fill:#edf5f4;font-family:inherit}
#bb-abundance-scene .bb-pe-particle-label{fill:#102e36;font-size:13px;font-weight:800;pointer-events:none}
#bb-abundance-scene .bb-pe-cluster-label{font-size:13px;font-weight:650;paint-order:stroke;stroke:#14282f;stroke-width:3px}
#bb-abundance-scene .bb-pe-photon-label{fill:#c6e7ff;font-size:14px;font-weight:700}
#bb-abundance-scene [data-bb-pe-particle],#bb-abundance-scene [data-bb-pe-cluster]{transition:opacity .15s}
.bb-pe[data-highlight=hydrogen] #bb-abundance-scene [data-bb-pe-species=helium],
.bb-pe[data-highlight=helium] #bb-abundance-scene [data-bb-pe-species=hydrogen]{opacity:.25}
.bb-pe-visual figcaption{display:flex;flex-wrap:wrap;gap:6px 18px;margin:8px 0 0;color:var(--muted);font-size:.8rem}
.bb-pe-visual figcaption span{display:inline-flex;gap:7px;align-items:center}
.bb-pe-visual figcaption i{display:inline-grid;place-items:center;width:17px;height:17px;border-radius:50%;font-size:10px;font-style:normal;font-weight:800;color:#16303b;background:#81d8d1;flex:none}
.bb-pe-visual figcaption span+span i{background:#edc680}
.bb-pe-visual figcaption .bb-pe-photon-key i{background:#c6e7ff}
.bb-pe-stage{margin-bottom:9px}
.bb-pe-stage h4,.bb-pe-result h4{margin:0 0 5px;color:var(--ink);font-size:1rem;line-height:1.25}
.bb-pe .bb-pe-stage p{margin:0;line-height:1.45;font-size:.83rem}
.bb-pe-controls{display:grid;gap:7px}
.bb-pe-cooling-label{display:flex;justify-content:space-between;align-items:baseline;gap:4px;font-size:.83rem;font-weight:700}
#bb-nuclei-progress{width:100%;margin:0;min-height:30px;accent-color:var(--green);cursor:pointer}
.bb-pe-range-labels{display:flex;justify-content:space-between;color:var(--muted);font-size:.73rem;margin:-4px 0 0}
.bb-pe-stages,.bb-pe-modes{display:flex;flex-wrap:wrap;gap:5px}
#bb-abundance-model .bb-pe-stages button,#bb-abundance-model .bb-pe-modes button,
#bb-abundance-model #bb-pe-play{font:inherit;font-size:.78rem;min-height:34px;padding:4px 8px;border:1px solid var(--line);border-radius:7px;background:var(--surface);color:var(--ink)}
#bb-abundance-model :is(.bb-pe-stages,.bb-pe-modes) button[aria-pressed=true]{background:var(--green-soft);border-color:var(--green);color:var(--green);font-weight:700}
#bb-abundance-model #bb-pe-play{justify-self:start;font-weight:700;color:var(--surface);background:var(--green);border-color:var(--green)}
.bb-pe-result{display:grid;gap:8px;border-top:1px solid var(--line);margin-top:13px;padding-top:12px}
.bb-pe-result-top{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:7px 14px}
.bb-pe-result-top h4{margin:0}
.bb-pe-share-bar{display:flex;min-height:10px;border-radius:5px;overflow:hidden;background:var(--line)}
.bb-pe-share-bar span{flex:0 0 var(--bb-pe-share);transition:flex-basis .2s ease,opacity .15s}
.bb-pe .bb-pe-h{--bb-pe-color:#3b9999}
.bb-pe .bb-pe-he{--bb-pe-color:#d6a752}
.bb-pe-share-bar span,.bb-pe-unit{background:var(--bb-pe-color)}
.bb-pe[data-highlight=hydrogen] .bb-pe-share-bar .bb-pe-he,.bb-pe[data-highlight=hydrogen] .bb-pe-units .bb-pe-he,
.bb-pe[data-highlight=helium] .bb-pe-share-bar .bb-pe-h,.bb-pe[data-highlight=helium] .bb-pe-units .bb-pe-h{opacity:.32}
.bb-pe-result-cards{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:7px}
#bb-abundance-model .bb-pe-result-cards button{display:grid;grid-template-columns:minmax(0,1fr) max-content;align-items:baseline;gap:2px 5px;
  min-width:0;padding:7px 9px;background:var(--surface);color:var(--ink);text-align:left;border:1px solid var(--line);
  border-inline-start:4px solid var(--bb-pe-color);border-radius:7px;font-size:.83rem}
#bb-abundance-model .bb-pe-result-cards button[aria-pressed=true]{border-color:var(--bb-pe-color);background:var(--green-soft)}
.bb-pe-result-cards strong{font-size:1.16rem;white-space:nowrap;font-variant-numeric:tabular-nums}
.bb-pe-result-cards small{grid-column:1/-1;color:var(--muted);font-size:.73rem;font-weight:500}
.bb-pe-units{display:flex;flex-wrap:wrap;gap:4px 11px;align-items:center}
.bb-pe-units>div{display:flex;gap:3px;align-items:center}
.bb-pe-unit{display:block;width:clamp(7px,2.2cqi,13px);height:clamp(7px,2.2cqi,13px);border-radius:3px;transition:opacity .15s}
#bb-abundance-model .bb-pe-comparison-note{font-size:.78rem;line-height:1.4;margin:0;color:var(--muted)}
.bb-pe-details{font-size:.82rem;margin:10px 0 0;color:var(--muted)}
.bb-pe-details summary{cursor:pointer;color:var(--green);width:fit-content}
.bb-pe-details p{margin:5px 0 0;line-height:1.45}
.bb-pe-equations{display:flex;flex-wrap:wrap;gap:5px 18px;padding:0;list-style:none;margin:6px 0}
.bb-pe-equations li{white-space:nowrap}
@container(max-width:560px){.bb-pe-upper{grid-template-columns:minmax(0,1fr);gap:10px}}
@container(max-width:350px){
 .bb-pe-result-top{align-items:start;flex-direction:column}
 .bb-pe-result-cards strong{font-size:1rem}
 #bb-abundance-model .bb-pe-result-cards button{padding-inline:5px;font-size:.76rem}
}
@media(prefers-reduced-motion:reduce){
 #bb-abundance-scene [data-bb-pe-particle],#bb-abundance-scene [data-bb-pe-cluster],.bb-pe-share-bar span,.bb-pe-unit{transition:none}
}
</style>`;

export const primordialElementsHtml = `${styles}
<div class="model bb-pe" id="bb-abundance-model" data-model-layout="custom" data-no-animation-controls
     data-stage="free" data-mode="mass" data-playing="false">
  <div class="bb-pe-upper">
    <figure class="bb-pe-visual">
      <svg id="bb-abundance-scene" viewBox="0 0 640 330" role="img" aria-labelledby="bb-pe-svg-title bb-pe-svg-desc" xmlns="http://www.w3.org/2000/svg">
        <title id="bb-pe-svg-title">Fra protoner og nøytroner til hydrogen og helium</title>
        <desc id="bb-pe-svg-desc">${stages[0].description}</desc>
        <defs>
          <radialGradient id="bb-pe-field"><stop stop-color="#24434c"/><stop offset="1" stop-color="#14282f"/></radialGradient>
          <radialGradient id="bb-pe-proton" cx=".34" cy=".28" r=".8"><stop stop-color="#bbf8ec"/><stop offset="1" stop-color="#6bc2bb"/></radialGradient>
          <radialGradient id="bb-pe-neutron" cx=".34" cy=".28" r=".8"><stop stop-color="#fff1cc"/><stop offset="1" stop-color="#dbac62"/></radialGradient>
        </defs>
        <g id="bb-pe-background" aria-hidden="true"></g>
        <g id="bb-pe-canvas" aria-hidden="true"></g>
      </svg>
      <figcaption><span><i aria-hidden="true">p</i> Proton</span><span><i aria-hidden="true">n</i> Nøytron</span><span class="bb-pe-photon-key"><i aria-hidden="true">γ</i> Gammafoton</span></figcaption>
    </figure>
    <div class="bb-pe-side">
      <div class="bb-pe-stage" aria-live="polite">
        <h4 id="bb-pe-stage-title">${stages[0].title}</h4>
        <p id="bb-pe-stage-copy">${stages[0].explanation}</p>
      </div>
      <div class="bb-pe-controls">
        <label class="bb-pe-cooling-label" for="bb-nuclei-progress">Avkjøling</label>
        <input type="range" id="bb-nuclei-progress" min="0" max="100" step="1" value="0" aria-valuetext="${stages[0].title}">
        <div class="bb-pe-range-labels" aria-hidden="true"><span>Varmere</span><span>Kjøligere</span></div>
        <div class="bb-pe-stages" role="group" aria-label="Velg trinn i kjernedannelsen">
          ${stages.map(({jump,tab})=>`<button type="button" data-bb-pe-jump="${jump}" aria-pressed="${jump===0}">${tab}</button>`).join('')}
        </div>
        <button type="button" id="bb-pe-play">Spill av</button>
      </div>
    </div>
  </div>
  <div class="bb-pe-result">
    <div class="bb-pe-result-top">
      <h4>Fordelingen etter kjernedannelsen</h4>
      <div class="bb-pe-modes" role="group" aria-label="Vis fordelingen">
        <button type="button" id="bb-by-mass" aria-pressed="true">Etter masse</button>
        <button type="button" id="bb-by-count" aria-pressed="false">Etter antall kjerner</button>
      </div>
    </div>
    <div class="bb-pe-share-bar" aria-hidden="true">
      <span class="bb-pe-h" data-bb-pe-share="hydrogen" style="--bb-pe-share:75%"></span>
      <span class="bb-pe-he" data-bb-pe-share="helium" style="--bb-pe-share:25%"></span>
    </div>
    <div class="bb-pe-result-cards">
      <button type="button" class="bb-pe-h" data-bb-pe-element="hydrogen" aria-pressed="false">Hydrogen <strong id="bb-pe-percent-h">75 %</strong><small id="bb-pe-count-h">12 av 16 nukleoner</small></button>
      <button type="button" class="bb-pe-he" data-bb-pe-element="helium" aria-pressed="false">Helium <strong id="bb-pe-percent-he">25 %</strong><small id="bb-pe-count-he">4 av 16 nukleoner</small></button>
    </div>
    <div class="bb-pe-units" id="bb-pe-units" aria-hidden="true"></div>
    <p class="bb-pe-comparison-note" id="bb-pe-comparison-note">Hver rute viser ett proton eller nøytron. Velg hydrogen eller helium for å se hvilke kjerner rutene hører til.</p>
    <p id="bb-abundance-readout" class="sr-only" role="status">75 % H og 25 % He etter masse.</p>
  </div>
  <details class="bb-pe-details">
    <summary>Om modellen og reaksjonene</summary>
    <p>Modellen bruker omtrent sju protoner per nøytron da kjernedannelsen kom i gang. Den viser én mulig reaksjonsvei og bruker avkjøling som rekkefølge. Nesten alle nøytronene endte i helium-4. Små mengder deuterium, helium-3 og litium er utelatt fra sluttbildet.</p>
    <ul class="bb-pe-equations" aria-label="Reaksjonsveien i modellen">
      <li>p + n → deuterium + γ</li>
      <li>deuterium + p → helium-3 + γ</li>
      <li>helium-3 + deuterium → helium-4 + p</li>
    </ul>
    <p>γ betegner et foton som sendes ut. I massefordelingen teller et proton og et nøytron omtrent like mye. Elektronene bandt seg til kjernene langt senere.</p>
  </details>
</div>
<p class="bb-sources">Kilder <a href="https://pdg.lbl.gov/2025/reviews/rpp2025-rev-bbang-nucleosynthesis.pdf" target="_blank" rel="noopener">Particle Data Group om Big Bang-nukleosyntese</a> · <a href="https://science.nasa.gov/universe/overview/" target="_blank" rel="noopener">NASA om de første minuttene</a></p>`;

const clamp = (value,min=0,max=1)=>Math.min(max,Math.max(min,value));
const ease = value=>value*value*(3-2*value);
const ids = Array.from({length:nucleonCount},(_,index)=>index);
const asSVG = number=>number.toFixed(2);

function sceneGeometry(width) {
  const compact = width===360, height = compact?300:330, radius = compact?10:13;
  const at = (x,y)=>[width*x,height*y];
  const free = ids.map(index=>{
    const slot = index*7%nucleonCount;
    return at(.14+slot%4*.242+Math.sin(index*2.1)*.026,
      .23+Math.floor(slot/4)*.175+Math.cos(index*1.7)*.027);
  });
  const hydrogen = index=>at(.125+(index-2)%4*.10,.30+Math.floor((index-2)/4)*.185);
  const resting = ids.map(index=>index>=2&&index<protonCount?hydrogen(index):free[index]);
  const deuterium = resting.map(point=>[...point]);
  const intermediate = resting.map(point=>[...point]);
  const finished = resting.map(point=>[...point]);
  const left = at(.62,.48), right = at(.84,.48), helium = at(.74,.48);
  const separation = radius*.9;

  function place(positions, members, center, offsets) {
    members.forEach((index,slot)=>{
      positions[index]=center.map((coordinate,axis)=>coordinate+offsets[slot][axis]*separation);
    });
  }
  const pair = [[-1,0],[1,0]];
  place(deuterium,[0,14],left,pair);
  place(deuterium,[1,15],right,pair);
  place(intermediate,[0,2,14],left,[[-1,.58],[1,.58],[0,-1.16]]);
  place(intermediate,[1,15],right,pair);
  place(finished,[0,1,14,15],helium,[[-1,1],[1,-1],[-1,-1],[1,1]]);
  return {
    width,height,radius,left,right,helium,
    frames:[[0,free],[12,free],[32,deuterium],[39,deuterium],[61,intermediate],
      [72,intermediate],[92,finished],[100,finished]]
  };
}

function positionsAt(frames,progress) {
  const endIndex=frames.findIndex(([time])=>time>=progress);
  if (endIndex<=0) return frames[endIndex===0?0:frames.length-1][1];
  const [fromTime,from]=frames[endIndex-1], [toTime,to]=frames[endIndex];
  const weight=ease((progress-fromTime)/(toTime-fromTime));
  return from.map(([x,y],index)=>[x+(to[index][0]-x)*weight,y+(to[index][1]-y)*weight]);
}

function background({width,height}) {
  return `<rect width="${width}" height="${height}" fill="url(#bb-pe-field)"/>
    ${Array.from({length:30},(_,i)=>`<circle cx="${width*(.04+((i*41)%101)/112)}" cy="${height*(.06+((i*71)%103)/121)}"
      r="${i%5===0?1.15:.65}" fill="#cce5e2" opacity="${i%5===0?.24:.14}"/>`).join('')}`;
}

function cluster(center,rx,ry,type,label,extra='') {
  const [x,y] = center;
  return `<g data-bb-pe-cluster="${type}" ${extra}>
    <ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="#edc680" fill-opacity=".07" stroke="#edc680" stroke-opacity=".75" stroke-width="1.5"/>
    <text class="bb-pe-cluster-label" x="${x}" y="${y+ry+20}" text-anchor="middle">${label}</text>
  </g>`;
}

function gammaPacket([x,y],angle,age) {
  const phase=clamp(age);
  const distance=34+phase*51;
  const radians=angle*Math.PI/180;
  const cx=x+distance*Math.cos(radians), cy=y+distance*Math.sin(radians);
  const opacity=1-ease(phase);
  return `<g opacity="${asSVG(opacity)}" transform="translate(${asSVG(cx)} ${asSVG(cy)})">
    <path d="M-14 0 q 3.5 -7 7 0 t 7 0 t 7 0 t 7 0" transform="rotate(${angle})"
      fill="none" stroke="#c6e7ff" stroke-width="2" stroke-linecap="round"/>
    <text class="bb-pe-photon-label" x="15" y="-8">γ</text>
  </g>`;
}

function drawScene(geometry,progress) {
  const {frames,width,height,radius,left,right,helium}=geometry;
  const positions=positionsAt(frames,progress);
  const twoDeuterium=progress>=32&&progress<=39;
  const intermediate=progress>=61&&progress<=72;
  const finished=progress>=92;
  const span=radius+8;
  const groups=[
    twoDeuterium?cluster(left,radius*2.18,span,'deuterium','Deuterium'):'',
    twoDeuterium||intermediate?cluster(right,radius*2.18,span,'deuterium','Deuterium'):'',
    intermediate?cluster(left,radius*2.16,radius*2.42,'helium-3','Helium-3'):'',
    finished?cluster(helium,radius*2.9,radius*2.9,'helium-4','1 helium-4-kjerne','data-bb-pe-species="helium"'):'',
    finished?`<g data-bb-pe-cluster="hydrogen" data-bb-pe-species="hydrogen">
      <rect x="${width*.065}" y="${height*.21}" width="${width*.42}" height="${height*.53}" rx="10"
        fill="#81d8d1" fill-opacity=".055" stroke="#81d8d1" stroke-width="1.25" stroke-opacity=".72"/>
      <text class="bb-pe-cluster-label" x="${width*.275}" y="${height*.82}" text-anchor="middle">12 hydrogenkjerner</text>
    </g>`:''
  ].join('');
  const particles=positions.map(([x,y],index)=>{
    const neutron=index>=protonCount;
    const species=neutron||index<2?'helium':'hydrogen';
    return `<g data-bb-pe-particle="${index}" data-bb-pe-species="${species}"
      data-bb-pe-nucleon="${neutron?'neutron':'proton'}" transform="translate(${asSVG(x)} ${asSVG(y)})">
      <circle r="${radius}" fill="url(#bb-pe-${neutron?'neutron':'proton'})" stroke="#eefaf8" stroke-width="1"/>
      <text class="bb-pe-particle-label" y="4.5" text-anchor="middle">${neutron?'n':'p'}</text>
    </g>`;
  }).join('');
  const photons=twoDeuterium
    ? gammaPacket(left,-130,(progress-32)/7)+gammaPacket(right,-73,(progress-32)/7)
    : intermediate?gammaPacket(left,-112,(progress-61)/11):'';
  return groups+particles+photons;
}

export function mountPrimordialElements(root,api) {
  const find=id=>root.querySelector('#'+id);
  const model=find('bb-abundance-model');
  if(!model) return ()=>{};
  const scene=find('bb-abundance-scene'), sceneDescription=find('bb-pe-svg-desc');
  const field=find('bb-pe-background'), canvas=find('bb-pe-canvas');
  const slider=find('bb-nuclei-progress'), play=find('bb-pe-play');
  const stageTitle=find('bb-pe-stage-title'), stageCopy=find('bb-pe-stage-copy');
  const byMass=find('bb-by-mass'), byCount=find('bb-by-count');
  const unitStrip=find('bb-pe-units'), comparisonNote=find('bb-pe-comparison-note'), readout=find('bb-abundance-readout');
  const jumps=[...model.querySelectorAll('[data-bb-pe-jump]')];
  const elements=[...model.querySelectorAll('[data-bb-pe-element]')];
  const bars=[...model.querySelectorAll('[data-bb-pe-share]')];
  const media=typeof matchMedia==='function'?matchMedia('(prefers-reduced-motion: reduce)'):null;
  const cleanup=[];
  let progress=0, stage=null, mode='mass', highlight='';
  let startedAt=0, startedProgress=0, stopFrames=null;
  let geometry, playing=false;

  function listen(target,type,listener) {
    target?.addEventListener(type,listener);
    if(target) cleanup.push(()=>target.removeEventListener(type,listener));
  }

  function paintScene() {
    canvas.innerHTML=drawScene(geometry,progress);
  }
  function resize() {
    const width=scene.getBoundingClientRect().width<420?360:640;
    if(geometry?.width===width) return;
    geometry=sceneGeometry(width);
    scene.setAttribute('viewBox',`0 0 ${geometry.width} ${geometry.height}`);
    field.innerHTML=background(geometry);
    paintScene();
  }

  function syncPlay() {
    model.setAttribute('data-playing',String(playing));
    play.textContent=media?.matches
      ? progress===100?'Start fra begynnelsen':'Neste trinn'
      : playing?'Pause':progress===100?'Spill på nytt':progress>0?'Fortsett':'Spill av';
  }

  function setHighlight(value='') {
    highlight=value;
    if(value) model.setAttribute('data-highlight',value);
    else model.removeAttribute('data-highlight');
    elements.forEach(button=>button.setAttribute('aria-pressed',String(button.getAttribute('data-bb-pe-element')===value)));
  }

  function setProgress(value) {
    const next=clamp(value,0,100);
    const nextStage=stages.findLast(item=>item.at<=next);
    if(stage!==nextStage) {
      stage=nextStage;
      model.setAttribute('data-stage',stage.key);
      stageTitle.textContent=stage.title;
      stageCopy.textContent=stage.explanation;
      sceneDescription.textContent=stage.description;
      slider.setAttribute('aria-valuetext',stage.title);
      jumps.forEach(button=>button.setAttribute('aria-pressed',String(Number(button.getAttribute('data-bb-pe-jump'))===stage.jump)));
      if(highlight&&stage.key!=='finished') setHighlight();
    }
    if(progress!==next) {
      progress=next;
      slider.value=String(Math.round(next));
      paintScene();
    }
  }

  function stop() {
    playing=false;
    stopFrames?.();
    stopFrames=null;
    syncPlay();
  }

  function seek(value) {
    stop();
    setProgress(value);
    syncPlay();
  }

  function frame(time) {
    if(!playing) return;
    setProgress(startedProgress+(time-startedAt)/.12);
    if(progress===100) stop();
  }

  function togglePlay() {
    if(media?.matches||!api?.onFrame) {
      const next=stages.find(item=>item.jump>progress);
      seek(next?.jump??0);
    } else if(playing) stop();
    else {
      if(progress===100) setProgress(0);
      startedProgress=progress;
      startedAt=api.now?.(scene)??0;
      playing=true;
      stopFrames=api.onFrame(frame,scene);
      api.play?.(scene);
      syncPlay();
    }
  }

  function changeMode(next) {
    mode=next;
    const count=mode==='count', fractions=primordialAbundance(mode);
    const heliumUnits=count?heliumCount:4*heliumCount;
    const unitLabel=count?'kjerner':'nukleoner';
    const total=count?nucleusCount:nucleonCount;
    const hydrogenPercent=Math.round(100*fractions.hydrogen), heliumPercent=100-hydrogenPercent;
    model.setAttribute('data-mode',mode);
    byMass.setAttribute('aria-pressed',String(!count));
    byCount.setAttribute('aria-pressed',String(count));
    bars.forEach(bar=>bar.style.setProperty('--bb-pe-share',`${100*fractions[bar.getAttribute('data-bb-pe-share')]}%`));
    find('bb-pe-percent-h').textContent=`${hydrogenPercent} %`;
    find('bb-pe-percent-he').textContent=`${heliumPercent} %`;
    find('bb-pe-count-h').textContent=`${hydrogenCount} av ${total} ${unitLabel}`;
    find('bb-pe-count-he').textContent=`${heliumUnits} av ${total} ${unitLabel}`;
    unitStrip.innerHTML=`<div>${'<span class="bb-pe-unit bb-pe-h"></span>'.repeat(hydrogenCount)}</div>
      <div>${'<span class="bb-pe-unit bb-pe-he"></span>'.repeat(heliumUnits)}</div>`;
    comparisonNote.textContent=(count?'Hver rute viser én kjerne.':'Hver rute viser ett proton eller nøytron.')+
      ' Velg hydrogen eller helium for å se hvilke kjerner rutene hører til.';
    readout.textContent=`${count?'Omtrent ':''}${hydrogenPercent} % H og ${heliumPercent} % He ${count?'etter antall kjerner':'etter masse'}.`;
  }

  listen(slider,'input',()=>seek(Number(slider.value)));
  listen(play,'click',togglePlay);
  listen(byMass,'click',()=>changeMode('mass'));
  listen(byCount,'click',()=>changeMode('count'));
  jumps.forEach(button=>listen(button,'click',()=>seek(Number(button.getAttribute('data-bb-pe-jump')))));
  elements.forEach(button=>listen(button,'click',()=>{
    const key=button.getAttribute('data-bb-pe-element');
    seek(100);
    setHighlight(highlight===key?'':key);
  }));
  listen(media,'change',stop);
  const observer=typeof ResizeObserver==='function'?new ResizeObserver(resize):null;
  observer?.observe(scene);
  resize();
  setProgress(0);
  syncPlay();
  changeMode('mass');
  return ()=>{
    stop();
    observer?.disconnect();
    cleanup.forEach(remove=>remove());
  };
}
