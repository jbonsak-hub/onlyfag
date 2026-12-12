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
  .ri-controls .ri-thickness {min-width:min(100%,150px)}
  .ri-controls .ri-thickness input {max-width:100%}
  .ri-model .ri-controls .ri-thickness[hidden] {display:none}
  .ri-model svg.ri-scene {display:block;width:100%;height:auto;min-height:0;background:var(--bg);border-radius:8px}
  .ri-scene text {font-family:inherit;font-size:15px;font-weight:650;fill:var(--ink)}
  .ri-scene .ri-small {font-size:12px;font-weight:550;fill:var(--muted)}
  .ri-scene .ri-person {fill:var(--green-soft);stroke:var(--green);stroke-width:2;stroke-linejoin:round}
  .ri-scene .ri-orbit {fill:none;stroke:var(--line);stroke-width:1.6}
  .ri-scene .ri-zoom {fill:var(--surface);stroke:var(--line);stroke-width:1.5}
  .ri-scene .ri-leader {fill:none;stroke:var(--muted);stroke-width:1.2;stroke-dasharray:4 4}
  .ri-model .ri-status {min-height:2.7em;margin:8px 0 0;line-height:1.45}
  .ri-dose-results {display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:5px;margin:8px 0 0}
  .ri-dose-results div {padding:6px;border:1px solid var(--line);border-radius:7px;background:var(--surface);text-align:center}
  .ri-dose-results dt {font-size:.83rem;font-weight:650;line-height:1.25}
  .ri-dose-results dd {margin:2px 0 0;font-variant-numeric:tabular-nums}
  .ri-model .ri-result-label {margin:10px 0 0;color:var(--muted);font-size:.84rem}
  .ri-model .model-note {font-size:.84rem}
  #ri-shielding {--ri-shield-alpha:#b75a31;--ri-shield-beta:#7756a6;--ri-shield-gamma:#207da5}
  .dark #ri-shielding {--ri-shield-alpha:#edab71;--ri-shield-beta:#c3a5ef;--ri-shield-gamma:#75cbe7}
  @media (max-width:480px) {
    .ri-model .ri-controls {column-gap:8px}
    .ri-model .ri-controls button {padding:6px 10px}
    .ri-scene text {font-size:19px}
    .ri-scene .ri-small {font-size:16px}
  }
</style>`;

function person(transform) {
  return `<g class="ri-person" transform="${transform}"><circle cx="0" cy="23" r="20"/>
    <path d="M-12 45L-12 51Q-41 51-48 69L-63 117Q-67 131-56 134Q-47 135-43 122L-28 92L-28 129L-23 185Q-22 196-10 192L0 144L10 192Q22 196 23 185L28 129L28 92L43 122Q47 135 56 134Q67 131 63 117L48 69Q41 51 12 51L12 45Z"/></g>`;
}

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

export const shieldingHtml = `<div class="model ri-model" id="ri-shielding" data-model-layout="custom" data-no-animation-controls>
  <div class="ri-controls">${typeSelect('sv-radiation','gamma')}
    <label for="sv-material">Skjerming <select id="sv-material">
      <option value="none">Ingen</option><option value="paper">Papir</option><option value="aluminium">Aluminium</option><option value="lead" selected>Bly</option>
    </select></label>
    <label for="sv-thickness" class="ri-thickness">Blytykkelse <output id="sv-thickness-out">2 cm</output><input id="sv-thickness" type="range" min="0" max="6" step="0.1" value="2"></label>
  </div>
  <svg class="ri-scene" viewBox="0 0 460 204" role="img" aria-labelledby="ri-shield-title ri-shield-description">
    <title id="ri-shield-title">En skjerm mellom en strålekilde og en person</title>
    <desc id="ri-shield-description">Strålingen går fra kilden mot personen. Hvilke partikler som kommer gjennom, avhenger av strålingen og skjermen.</desc>
    ${person('translate(367 13) scale(.85)')}
    <rect id="sv-shield" x="196" y="52" width="21" height="96" rx="3" fill="#8d9bab" stroke="#54667c"/>
    <g id="sv-rays" aria-hidden="true"></g>
    <g id="sv-ray-diagram" aria-hidden="true" visibility="hidden"></g>
    <circle cx="50" cy="104" r="23" fill="#efcd78" stroke="#a37828" stroke-width="2"/>
    <text id="sv-source-symbol" x="50" y="110" text-anchor="middle" style="fill:#503714">γ</text>
    <text x="50" y="156" text-anchor="middle">Kilde</text>
    <text id="sv-shield-label" x="205" y="172" text-anchor="middle">Bly</text>
  </svg>
  <p class="ri-status" id="sv-shield-caption" role="status"></p>
  <p class="model-note">Hvor mye stråling som slipper gjennom, avhenger av strålingens energi og skjermens materiale og tykkelse.</p>
</div>`;

export const internalExposureHtml = `<div class="model ri-model" id="ri-internal" data-model-layout="custom" data-no-animation-controls>
  <div class="ri-controls">${typeSelect('ri-dose-type','alpha')}<button type="button" id="ri-dose-run">Send stråling</button></div>
  <svg class="ri-scene" viewBox="0 0 460 194" role="img" aria-labelledby="ri-dose-title ri-dose-description">
    <title id="ri-dose-title">Energiavsetning fra en strålekilde inne i kroppen</title>
    <desc id="ri-dose-description">En kilde inne i personen er forstørret i et utsnitt av vevet. Gule merker viser hvor strålingen har avsatt energi.</desc>
    ${person('translate(66 10) scale(.82)')}
    <path d="M70 74L143 34M70 85L143 155" class="ri-leader"/>
    <circle cx="65" cy="80" r="7" fill="#fac666" stroke="#946126" stroke-width="1.5"/>
    <rect x="143" y="26" width="305" height="136" rx="9" class="ri-zoom"/>
    <text x="296" y="19" text-anchor="middle">Utsnitt av vev</text>
    <g id="ri-dose-tracks" aria-hidden="true"></g>
    <circle cx="178" cy="98" r="10" fill="#fac666" stroke="#946126" stroke-width="1.5"/>
    <text x="178" y="143" class="ri-small" text-anchor="middle">Kilde</text>
    <circle cx="240" cy="179" r="4" fill="#eab340" stroke="#9b6708"/>
    <text x="251" y="184" class="ri-small">Energi avsatt i vevet</text>
  </svg>
  <p class="ri-status" id="ri-dose-status" role="status">Velg stråling og se hvor den avsetter energi.</p>
  <p class="ri-result-label">Energienheter avsatt i modellen</p>
  <dl class="ri-dose-results">${Object.entries(radiation).map(([key,type])=>`<div><dt>${type.name}</dt><dd id="ri-dose-result-${key}">—</dd></div>`).join('')}</dl>
  <p class="model-note">Hver test sender ut tre partikler eller fotoner med samme startenergi, til sammen 12 energienheter. Banene og vekselvirkningene viser ett mulig forløp.</p>
</div>`;

const clamp = value => Math.min(1,Math.max(0,value));
const lerp = (a,b,fraction) => a+(b-a)*fraction;
const dot = (x,y,r,fill) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"/>`;
const trace = (from,to,color) => `<path d="M${from[0]} ${from[1]}L${to[0]} ${to[1]}" fill="none" stroke="${color}" stroke-width="1.7"/>`;
const pointBetween = (from,to,progress) => [lerp(from[0],to[0],progress),lerp(from[1],to[1],progress)];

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

function mountShielding(scope,api) {
  const q=id=>scope.querySelector('#'+id);
  const shieldType=q('sv-radiation'),material=q('sv-material'),thickness=q('sv-thickness');
  const shield=q('sv-shield'),rays=q('sv-rays'),diagram=q('sv-ray-diagram');
  const sourceX=50,sourceY=104,shieldX=196,skinFront=320,sceneEnd=447,travelTime=3.6;
  const yAt=(x,y)=>lerp(sourceY,y,(x-sourceX)/(skinFront-sourceX));
  const particles=Array.from({length:24},()=>{
    const particle=document.createElementNS('http://www.w3.org/2000/svg','circle');
    rays.append(particle);
    return particle;
  });
  let tracks,started,showDiagram;

  function paint(time) {
    const paused=api.isPaused(scope);
    if (paused!==showDiagram) {
      showDiagram=paused;
      rays.setAttribute('visibility',paused?'hidden':'visible');
      diagram.setAttribute('visibility',paused?'visible':'hidden');
    }
    if (paused) return;
    const step=(time-started)/travelTime;
    particles.forEach((particle,index)=>{
      const phase=(step+(index+8.5)/particles.length)%1;
      const x=lerp(sourceX,sceneEnd,phase),{y,end}=tracks[index];
      particle.setAttribute('cx',x.toFixed(1));
      particle.setAttribute('cy',yAt(x,y).toFixed(1));
      particle.setAttribute('opacity',clamp((end-x)/6).toFixed(2));
    });
  }

  function updateShield() {
    const key=shieldType.value,selection=material.value,cm=Number(thickness.value);
    const noShield=selection==='none'||(selection==='lead'&&cm===0);
    const stopsBeta=selection==='aluminium'||selection==='lead';
    const width=selection==='paper'?3:selection==='aluminium'?11:Math.max(2,cm*5);
    const color=`var(--ri-shield-${key})`,radius=key==='alpha'?4:key==='beta'?3.3:3;
    // The example uses a 1 cm half-value layer for gamma in lead.
    const transmission=selection==='lead'?2**(-cm):selection==='aluminium'?.93:1;
    tracks=particles.map((particle,index)=>{
      const y=80+(index*11%particles.length)*1.35;
      const skinX=367-48*.85-(y-13-69*.85)*15/48;
      let end=key==='alpha'?skinX:key==='beta'?skinX+11:sceneEnd;
      if (!noShield) {
        if (key==='alpha') end=shieldX+1;
        if (key==='beta'&&stopsBeta) end=shieldX+width*.7;
        if (key==='gamma'&&transmission<1) {
          const sample=(index*7%particles.length+.25)/particles.length;
          if (sample>transmission) end=shieldX+width*Math.log(sample)/Math.log(transmission);
        }
      }
      particle.setAttribute('r',radius);
      return {y,end};
    });
    rays.setAttribute('fill',color);
    diagram.innerHTML=tracks.filter((_,index)=>index%2===0).map(({y,end})=>{
      const stop=[end,yAt(end,y)];
      return trace([sourceX,sourceY],stop,color)+dot(...stop,radius,color);
    }).join('');
    thickness.parentElement.hidden=selection!=='lead';
    q('sv-thickness-out').textContent=cm.toLocaleString('nb-NO',{maximumFractionDigits:1})+' cm';
    shield.setAttribute('visibility',noShield?'hidden':'visible');
    shield.setAttribute('width',width);
    q('sv-shield-label').textContent=noShield?'Ingen skjerm':{paper:'Papir',aluminium:'Aluminium',lead:'Bly'}[selection];
    q('sv-source-symbol').textContent=radiation[key].symbol;
    q('sv-shield-caption').textContent=key==='alpha'?(noShield
      ? 'Alfapartikler stanses av hudens ytterste lag.'
      : 'Alfapartiklene stanses av skjermen. Et papirark er nok.'):
      key==='beta'?(noShield||!stopsBeta?'Beta minus kan trenge inn i hud og vev. Rekkevidden er kortere enn for gamma.':'Betapartiklene stanses av skjermen i dette eksemplet.'):
      noShield?'Gammafotoner kan passere gjennom kroppen.':
      selection==='lead'?'Bly demper gamma. Med tykkere bly kommer færre fotoner gjennom.':'Gammafotoner kan trenge gjennom både skjermen og kroppen.';
    started=api.now(scope);
    api.repaint(scope);
  }

  shieldType.addEventListener('change',updateShield);
  material.addEventListener('change',updateShield);
  thickness.addEventListener('input',updateShield);
  updateShield();
  const release=api.onFrame(paint,scope);
  const motionPreference=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)');
  const repaint=()=>api.repaint(scope);
  motionPreference?.addEventListener('change',repaint);
  return ()=>{
    release();
    motionPreference?.removeEventListener('change',repaint);
  };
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

  const releaseShield=mountShielding(q('ri-shielding'),api);

  const doseType=q('ri-dose-type'),doseTracks=q('ri-dose-tracks'),doseStatus=q('ri-dose-status');
  const endpoints={
    alpha:[[225,61],[233,98],[225,133]],
    beta:[[332,47],[395,99],[340,141]],
    gamma:[[445,46],[335,98],[445,148]]
  };
  const doseText={
    alpha:'Alfa avsetter energien på en kort strekning. Energien samles tett nær kilden.',
    beta:'Beta minus avsetter like mye energi som alfa i dette eksemplet, fordelt over en lengre strekning.',
    gamma:'To fotoner passerer uten å avsette energi. Det tredje overfører energi til et elektron i vevet.'
  };
  let doseKey,doseCompleted;
  function paintDose(progress){
    const origin=[178,98], color=radiation[doseKey].color;
    const markers=(from,to,t)=>[.25,.47,.69,.91].filter(fraction=>t>=fraction).map(fraction=>{
      const [x,y]=pointBetween(from,to,fraction);
      return `<circle cx="${x}" cy="${y}" r="3.7" fill="#eab340" stroke="#9b6708" stroke-width=".8"/>`;
    }).join('');
    doseTracks.innerHTML=endpoints[doseKey].map((end,index)=>{
      const t=clamp((progress-index*.11)*1.45), point=pointBetween(origin,end,t);
      const path=trace(origin,point,color)+(t>0?dot(...point,2.8,color):'');
      if(doseKey!=='gamma')return path+markers(origin,end,t);
      if(index!==1||t<1)return path;
      const secondaryEnd=[381,136], secondary=clamp((progress-.8)*5);
      return path+trace(end,pointBetween(end,secondaryEnd,secondary),radiation.beta.color)+markers(end,secondaryEnd,secondary);
    }).join('');
    if(progress>=1&&!doseCompleted){
      doseCompleted=true;
      doseStatus.textContent=doseText[doseKey];
      q('ri-dose-result-'+doseKey).textContent=(doseKey==='gamma'?4:12)+' av 12';
    }
  }
  const dose=shot(q('ri-internal'),api,2.5,paintDose);
  doseType.addEventListener('change',()=>{
    dose.stop();doseTracks.replaceChildren();doseStatus.textContent='Send strålingen og se hvor den avsetter energi.';
  });
  q('ri-dose-run').addEventListener('click',()=>{
    doseKey=doseType.value;doseCompleted=false;doseStatus.textContent='Kilden sender ut stråling …';dose.run();
  });
  return ()=>{ion.stop();releaseShield();dose.stop()};
}
