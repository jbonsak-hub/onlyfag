import {getIsotope,getPreferredDecay,buildableIsotopes} from './isotope-data.js?v=20261212-isotopverksted';
import {builderReferenceMapsHtml,builderHalfLifeHtml,mountBuilderReferences} from './isotope-builder-maps.js?v=20261212-isotopverksted';

const styles = `<style>
.topic-page .model.ra-builder{max-width:none;container-type:inline-size;padding:12px}
.ra-builder .rb-layout{display:grid;grid-template-columns:minmax(155px,.8fr) minmax(150px,.85fr) minmax(248px,1.4fr);grid-template-rows:max-content max-content 1fr;grid-template-areas:'panel visual maps' 'actions visual maps' 'reaction visual maps';column-gap:clamp(12px,1.7vw,22px);align-items:start}
.ra-builder .rb-title{display:flex;align-items:center;flex-wrap:wrap;gap:3px 14px;color:var(--ink)}
.ra-builder .rb-title>div{display:grid;gap:2px}
.ra-builder .rb-title #ra-nuclide-name{font-size:17px;line-height:1.2}
.ra-builder .rb-nuclide{display:inline-grid;grid-template:1fr 1fr/auto auto;column-gap:.12em;vertical-align:middle;align-items:center;line-height:1;font-weight:750}
.ra-builder .rb-nuclide span:nth-child(1){grid-area:1/1}
.ra-builder .rb-nuclide span:nth-child(2){grid-area:2/1}
.ra-builder .rb-nuclide span:nth-child(-n+2){font-size:.47em;justify-self:end}
.ra-builder .rb-nuclide span:nth-child(3){grid-area:1/2/3/3}
.ra-builder .rb-notation{font-size:48px;line-height:1.05;white-space:nowrap}
.ra-builder .rb-counts{display:grid;gap:4px;font-size:13px;line-height:1.3;color:var(--ink)}
.ra-builder .rb-count{display:grid;grid-template-columns:minmax(0,1fr) 34px 2ch 34px;gap:3px 5px;align-items:center}
.ra-builder .rb-count-caption{display:flex;gap:6px;align-items:center}
.ra-builder .rb-counts strong{text-align:center;font-variant-numeric:tabular-nums}
.ra-builder .rb-count button{padding:0;min-height:34px;font-size:18px;line-height:1.1}
.ra-builder .rb-count button:disabled{opacity:.48}
.ra-builder .rb-total{display:flex;justify-content:space-between;gap:8px;border-top:1px solid var(--line);padding-top:6px;margin-top:2px}
.ra-builder .rb-keydot{width:11px;height:11px;border-radius:50%;box-shadow:inset 0 0 0 1px #12223529}
.ra-builder .rb-proton{fill:#e68858;background:#e68858}
.ra-builder .rb-neutron{fill:#5697ce;background:#5697ce}
.ra-builder .rb-panel{grid-area:panel;display:flex;flex-direction:column;gap:8px;min-width:0}
.ra-builder .rb-actions{grid-area:actions;display:flex;flex-direction:column;gap:8px;min-width:0}
.ra-builder .rb-actions:has(>:not([hidden])){margin-top:8px}
.ra-builder .rb-select{display:grid;gap:3px;min-width:0;font-size:12px;font-weight:650;line-height:1.35}
.ra-builder .rb-select select{width:100%;min-width:0;min-height:34px;padding:4px 7px;background:var(--surface);border:1px solid var(--line);border-radius:7px;color:var(--ink)}
.ra-builder .rb-visual{grid-area:visual;min-width:0}
.ra-builder .rb-maps{grid-area:maps;min-width:0;border-inline-start:1px solid var(--line);padding-inline-start:clamp(10px,1.6vw,18px)}
.ra-builder .rb-status{display:block;font-size:12px;color:var(--muted)}
.ra-builder .rb-status strong[data-stability="stable"]{color:var(--green)}
.ra-builder .rb-status strong[data-stability="radioactive"]{color:var(--red)}
.ra-builder .rb-preferred{margin:0;color:var(--muted);font-size:12px;line-height:1.4}
.ra-builder #ra-builder-decay{align-self:start;min-height:32px;padding:5px 10px;font-size:12px}
.topic-page .ra-builder svg.rb-drawing{display:block;width:100%;height:auto;min-height:0;max-height:172px;overflow:visible;margin:0}
.ra-builder .rb-fly-particle{stroke:var(--ink);stroke-width:1px}
.ra-builder .rb-fly-particle-label{font-family:inherit;font-size:14px;font-weight:750;fill:var(--ink);paint-order:stroke;stroke:var(--surface);stroke-width:2px}
.ra-builder .rb-reaction{grid-area:reaction;border-top:1px solid var(--line);margin-top:8px;padding-top:8px}
.ra-builder .rb-equation{display:flex;align-items:start;flex-wrap:wrap;gap:5px 6px}
.ra-builder .rb-reaction-part{display:flex;gap:5px;align-items:start}
.ra-builder .rb-connector,.ra-builder .rb-species-mark{font-size:21px;line-height:1.3}
.ra-builder .rb-species{min-width:0;display:grid;justify-items:center;gap:2px}
.ra-builder .rb-species-mark{display:flex;align-items:center;white-space:nowrap;height:28px}
.ra-builder .rb-species-name{color:var(--muted);font-size:10px;line-height:1.3;text-align:center}
.ra-builder .rb-particle-note{margin:5px 0 0;color:var(--muted);font-size:12px;line-height:1.4}
@container (max-width:850px){
  .ra-builder .rb-layout{grid-template-columns:minmax(186px,1fr) minmax(135px,.7fr) minmax(248px,1.35fr)}
}
@container (max-width:630px){
  .ra-builder .rb-layout{grid-template-columns:minmax(0,1fr) minmax(0,1fr);grid-template-rows:max-content max-content 1fr auto;grid-template-areas:'panel visual' 'actions visual' 'reaction visual' 'maps maps';column-gap:12px}
  .ra-builder .rb-maps{border-inline-start:0;border-block-start:1px solid var(--line);margin-top:10px;padding-inline-start:0;padding-block-start:10px}
}
@container (max-width:420px){
  .ra-builder .rb-layout{grid-template-columns:minmax(0,1.06fr) minmax(0,1fr);grid-template-rows:max-content max-content auto auto;grid-template-areas:'panel visual' 'panel actions' 'reaction reaction' 'maps maps';column-gap:8px}
  .ra-builder .rb-panel,.ra-builder .rb-actions{gap:5px}
  .ra-builder .rb-actions:has(>:not([hidden])){margin-top:5px}
  .ra-builder .rb-select span{display:none}
  .ra-builder .rb-select select{min-height:32px}
  .ra-builder .rb-title{gap:3px 8px}
  .ra-builder .rb-title #ra-nuclide-name{font-size:13px}
  .ra-builder .rb-notation{font-size:32px}
  .ra-builder .rb-status{line-height:1.3}
  .ra-builder .rb-counts{font-size:12px}
  .ra-builder .rb-count{grid-template-columns:minmax(0,1fr) 32px 2ch 32px;column-gap:3px}
  .ra-builder .rb-count button{min-height:32px}
  .ra-builder .rb-total{padding-top:4px}
  .ra-builder #ra-builder-decay{max-width:100%;padding-inline:7px;line-height:1.25;overflow-wrap:anywhere}
  .topic-page .ra-builder svg.rb-drawing{max-height:80px}
  .ra-builder .rb-reaction{margin-top:6px;padding-top:5px}
  .ra-builder .rb-equation{column-gap:4px}
  .ra-builder .rb-reaction-part{gap:4px}
}
@container (max-width:320px){
  .ra-builder .rb-layout{grid-template-columns:minmax(0,1.28fr) minmax(0,1fr)}
  .topic-page .ra-builder svg.rb-drawing{max-height:69px}
  .ra-builder .rb-counts{font-size:11px}
  .ra-builder .rb-count{grid-template-columns:minmax(0,1fr) 29px 2ch 29px}
  .ra-builder .rb-count-caption{gap:4px}
  .ra-builder .rb-keydot{width:9px;height:9px}
  .ra-builder .rb-maps{margin-top:6px;padding-block-start:6px}
}
@container (max-width:420px){
  .ra-builder .rb-layout:has(.rb-preferred:not([hidden])){grid-template-areas:'panel visual' 'panel action' 'note note' 'reaction reaction' 'maps maps';grid-template-rows:auto auto auto auto auto}
  .ra-builder .rb-actions:has(.rb-preferred:not([hidden])){display:contents}
  .ra-builder .rb-preferred:not([hidden]){grid-area:note;margin:4px 0 0}
  .ra-builder .rb-actions:has(.rb-preferred:not([hidden])) #ra-builder-decay{grid-area:action;justify-self:start}
}
@container (max-width:251px){
  .ra-builder .rb-count{grid-template-columns:repeat(3,minmax(0,1fr));row-gap:2px}
  .ra-builder .rb-count-caption{grid-column:1/-1}
}
@media (max-width:365px){.topic-page .model.ra-builder{padding:10px}}
</style>`;

const initialIsotope = getIsotope(6,8);
const color = {electron:'#9279c6',positron:'#5abca2'};

const capitalize = text => text[0].toUpperCase()+text.slice(1);
const isotopeName = ({name,a}) => `${capitalize(name)}-${a}`;
const charge = value => value < 0 ? '−'+Math.abs(value) : value;
const nuclide = (a,z,symbol) => `<span class="rb-nuclide" aria-hidden="true"><span>${a}</span><span>${charge(z)}</span><span>${symbol}</span></span>`;
const isotopesByProtons = new Map();
for (const isotope of buildableIsotopes) {
  if (!isotopesByProtons.has(isotope.z)) isotopesByProtons.set(isotope.z,[]);
  isotopesByProtons.get(isotope.z).push(isotope);
}
for (const options of isotopesByProtons.values()) options.sort((first,second)=>first.n-second.n);
const selectionOptions = Array.from(isotopesByProtons.values(),options=>{
  return `<optgroup label="${capitalize(options[0].name)}">${options.map(item=>{
    const {z,n}=item;
    return `<option value="${z},${n}"${item===initialIsotope?' selected':''}>${isotopeName(item)}</option>`;
  }).join('')}</optgroup>`;
}).join('');

const buildableIsotope = (z,n) => isotopesByProtons.get(z)?.find(isotope=>isotope.n===n);
const nearestIsotope = (z,n) => isotopesByProtons.get(z)?.reduce((closest,isotope)=>
  Math.abs(isotope.n-n)<Math.abs(closest.n-n)?isotope:closest);

const countStepper = (id,label,particle,initial) => `<div class="rb-count">
  <span class="rb-count-caption"><i class="rb-keydot rb-${id}" aria-hidden="true"></i><span id="ra-${id}-label">${label}</span></span>
  <button type="button" class="secondary" id="ra-${id}-minus" aria-label="Fjern et ${particle}" aria-controls="ra-${id}-out">◂</button>
  <strong id="ra-${id}-out">${initial}</strong>
  <button type="button" class="secondary" id="ra-${id}-plus" aria-label="Legg til et ${particle}" aria-controls="ra-${id}-out">▸</button>
</div>`;

export const isotopeBuilderHtml = `${styles}
<div class="model ra-builder" data-model-layout="custom" data-no-animation-controls>
  <div class="rb-layout">
    <div class="rb-panel" role="group" aria-label="Bygg og undersøk kjernen">
      <div aria-live="polite">
        <div class="rb-title">
          <span id="ra-notation" class="rb-notation">${nuclide(14,6,'C')}</span>
          <div>
            <strong id="ra-nuclide-name">Karbon-14</strong>
            <span class="rb-status"><strong id="ra-nuclide-status">Radioaktiv</strong></span>
          </div>
        </div>
      </div>
      <div class="rb-counts" role="group" aria-label="Nukleoner i kjernen">
        ${countStepper('proton','protoner','proton',6)}${countStepper('neutron','nøytroner','nøytron',8)}
        <div class="rb-total"><span id="ra-builder-total-label">nukleoner</span><strong id="ra-builder-total">14</strong></div>
      </div>
      <label class="rb-select"><span>Velg en isotop</span> <select id="ra-isotope-preset" aria-label="Velg en isotop"><option value="" disabled hidden>Velg en ny isotop</option>${selectionOptions}</select></label>
    </div>
    <div class="rb-actions">
      <p class="rb-preferred" id="ra-preferred-decay" hidden></p>
      <button type="button" id="ra-builder-decay" hidden>Vis henfall</button>
    </div>
    <div id="ra-builder-reaction" class="rb-reaction" aria-live="polite" hidden></div>
    <div class="rb-visual">
      <svg id="ra-builder-drawing" class="rb-drawing" viewBox="0 0 312 206" role="img" aria-labelledby="ra-built-title">
        <title id="ra-built-title">Modell av karbon-14</title>
        <g id="ra-built-nucleus"></g>
        <g id="ra-builder-incoming" aria-hidden="true"></g><g id="ra-builder-outgoing" aria-hidden="true"></g>
      </svg>
      ${builderHalfLifeHtml}
    </div>
    <div class="rb-maps">${builderReferenceMapsHtml}</div>
  </div>
</div>`;

const nucleusCenter = [156,108];
const dotPositions = [];
for (let row=-7;row<=7;row++) {
  for (let column=-7;column<=7;column++) {
    const x=column+row/2, y=row*Math.sqrt(3)/2;
    dotPositions.push({x,y,radius:Math.hypot(x,y)});
  }
}
dotPositions.sort((first,second)=>first.radius-second.radius);

function nucleusMarkup({z,a}) {
  const positions = dotPositions.slice(0,a);
  const spacing = Math.min(28,81/((positions.at(-1)?.radius || 0)+.48));
  return positions.map(({x,y},index)=>{
    const proton = Math.floor((index+1)*z/a)>Math.floor(index*z/a);
    const cx = nucleusCenter[0]+x*spacing;
    const cy = nucleusCenter[1]+y*spacing;
    return `<circle class="rb-${proton?'proton':'neutron'}" cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${(spacing*.47).toFixed(1)}" stroke="#122235" stroke-opacity=".33" stroke-width="1"/>`;
  }).join('');
}

const quantityLabel = (count, singular, plural=singular+'er')=>count===1?singular:plural;

function speciesMarkup(species, count=1) {
  const {type,a,z,symbol,name} = species;
  const label = type ? quantityLabel(count,name,name==='alfapartikkel'?'alfapartikler':name+'er') : isotopeName(species);
  const mark = nuclide(a,type==='positron'?'+1':z,symbol);
  return `<span class="rb-species"><span class="rb-species-mark">${count>1?count+' ':''}${mark}</span><span class="rb-species-name">${label}</span></span>`;
}

function particleTerms(particles) {
  const counts = new Map();
  for (const particle of particles) counts.set(particle,(counts.get(particle)||0)+1);
  return [...counts];
}

function equationMarkup({parent,daughter,incoming,outgoing}) {
  const terms = [['',parent,1],...particleTerms(incoming).map(([particle,count])=>['+',particle,count]),
    ['→',daughter,1],...particleTerms(outgoing).map(([particle,count])=>['+',particle,count])];
  const sentence = terms.map(([operator,species,count])=>{
    const name = species.type ? quantityLabel(count,species.name,species.type==='alpha'?'alfapartikler':species.name+'er') : isotopeName(species);
    return `${operator==='→'?'blir til ':operator==='+'?'pluss ':''}${count>1?count+' ':''}${name}`;
  }).join(' ');
  return `<div class="rb-equation" role="math" aria-label="${sentence}">${terms.map(([operator,species,count])=>
    `<span class="rb-reaction-part">${operator?`<span class="rb-connector" aria-hidden="true">${operator}</span>`:''}${speciesMarkup(species,count)}</span>`
  ).join('')}</div>`;
}

function particleGraphic(particle) {
  const {type} = particle;
  if (type==='alpha') return '<circle class="rb-proton rb-fly-particle" cx="-5" cy="-5" r="6"/><circle class="rb-neutron rb-fly-particle" cx="5" cy="-5" r="6"/><circle class="rb-neutron rb-fly-particle" cx="-5" cy="5" r="6"/><circle class="rb-proton rb-fly-particle" cx="5" cy="5" r="6"/>';
  if (type==='neutron'||type==='proton') return `<circle r="6" class="rb-${type} rb-fly-particle"/>`;
  return `<circle r="7" fill="${color[type]}" class="rb-fly-particle"/><text class="rb-fly-particle-label" text-anchor="middle" y="-10">${type==='positron'?'e⁺':'e⁻'}</text>`;
}

const operation = label => label==='α'||label==='β⁻'||label==='β⁺' ? `${label}-henfall` : label;

export function mountIsotopeBuilder(root,api) {
  const q = id => root.querySelector('#'+id);
  const preset=q('ra-isotope-preset');
  const drawing=q('ra-builder-drawing'), nucleus=q('ra-built-nucleus'), title=q('ra-built-title');
  const incoming=q('ra-builder-incoming'), outgoing=q('ra-builder-outgoing');
  const reaction=q('ra-builder-reaction'), status=q('ra-nuclide-status');
  const button=q('ra-builder-decay'), preferred=q('ra-preferred-decay');
  const motion = typeof matchMedia === 'function' ? matchMedia('(prefers-reduced-motion: reduce)') : null;
  let chosen=initialIsotope, decay=null, transition=null;
  const outputs = [
    ['ra-proton-out','ra-proton-label','proton','protoner'],
    ['ra-neutron-out','ra-neutron-label','nøytron','nøytroner'],
    ['ra-builder-total','ra-builder-total-label','nukleon','nukleoner']
  ].map(([value,label,singular,plural])=>({value:q(value),label:q(label),singular,plural}));

  const steppers = [
    ['ra-proton-minus',({z,n})=>buildableIsotope(z-1,n)],
    ['ra-proton-plus',({z,n})=>buildableIsotope(z+1,n)],
    ['ra-neutron-minus',({z,n})=>buildableIsotope(z,n-1)],
    ['ra-neutron-plus',({z,n})=>buildableIsotope(z,n+1)]
  ].map(([id,candidate])=>({control:q(id),candidate}));
  const references = mountBuilderReferences(root,{
    selectIsotope:(z,n)=>select(buildableIsotope(z,n)),
    selectElement:z=>select(nearestIsotope(z,chosen.n))
  });

  function paintSelection(isotope) {
    chosen = isotope;
    const {z,n,a,symbol,stable} = isotope;
    const buildable = buildableIsotope(z,n);
    decay = buildable ? getPreferredDecay(z,n) : null;
    const name = isotopeName(isotope);
    preset.value = buildable ? z+','+n : '';
    steppers.forEach(({control,candidate})=>{control.disabled = !candidate(isotope)});
    q('ra-notation').innerHTML = nuclide(a,z,symbol);
    q('ra-nuclide-name').textContent = name;
    outputs.forEach(({value,label,singular,plural},index)=>{
      const count = [z,n,a][index];
      value.textContent = count;
      label.textContent = quantityLabel(count,singular,plural);
    });
    status.textContent = stable===true?'Stabil':stable===false?'Radioaktiv':'Stabilitet ikke oppgitt';
    status.setAttribute('data-stability',stable===true?'stable':stable===false?'radioactive':'unknown');
    button.hidden = !decay;
    button.disabled = !decay || !!transition;
    button.textContent = decay ? 'Vis '+operation(decay.label) : '';
    const combined = decay && decay.reportedLabel!==decay.label;
    preferred.textContent = combined ? 'Kartet samler '+decay.reportedLabel+'.'
      : buildable && stable===false && !decay ? 'Henfallstype ikke oppgitt' : '';
    preferred.hidden = !preferred.textContent;
    nucleus.innerHTML = nucleusMarkup(chosen);
    title.textContent = `${name} med ${z} ${quantityLabel(z,'proton')} og ${n} ${quantityLabel(n,'nøytron')}`;
    references.update(isotope);
  }

  function clearAnimation() {
    transition = null;
    incoming.innerHTML = '';
    outgoing.innerHTML = '';
    drawing.setAttribute('data-decay-phase','idle');
    button.disabled = !decay;
  }

  function select(isotope) {
    if (!isotope) return;
    clearAnimation();
    reaction.innerHTML = '';
    reaction.hidden = true;
    paintSelection(isotope);
    api.repaint(nucleus);
  }

  function pulse(time) {
    const shaking = chosen.stable === false && !motion?.matches;
    nucleus.setAttribute('transform',shaking
      ? `translate(${(2.3*Math.sin(time*23)).toFixed(2)} ${(1.6*Math.sin(time*29)).toFixed(2)})`
      : 'translate(0 0)');
  }

  function drawAnimation(time) {
    pulse(time);
    if (!transition) return;
    const {entering,emitted,started,daughter,departAt,finishedAt} = transition;
    const elapsed = time-started;
    if (elapsed<departAt) {
      const progress = elapsed/departAt;
      entering.forEach(node=>node.setAttribute('transform',`translate(${nucleusCenter[0]+137*(1-progress)} ${nucleusCenter[1]+74*(1-progress)})`));
      return;
    }
    if (!transition.transformed) {
      transition.transformed = true;
      incoming.innerHTML = '';
      paintSelection(daughter);
      drawing.setAttribute('data-decay-phase','emission');
      outgoing.setAttribute('visibility','visible');
      pulse(time);
    }
    const progress = Math.min(1,(elapsed-departAt)/(finishedAt-departAt));
    emitted.forEach((node,index)=>{
      const vertical = emitted.length===1 ? -30 : (index/(emitted.length-1)-.5)*155;
      const horizontal = index%2===0 ? 143 : -136;
      node.setAttribute('transform',`translate(${nucleusCenter[0]+progress*horizontal} ${nucleusCenter[1]+progress*vertical})`);
      node.setAttribute('opacity',Math.min(1,(1-progress)*5).toFixed(2));
    });
    if (elapsed>=finishedAt) {
      clearAnimation();
      drawing.setAttribute('data-decay-phase','complete');
    }
  }

  function placeParticles(group,particles) {
    group.innerHTML = particles.map(particle=>`<g data-rb-particle="${particle.type}" transform="translate(${nucleusCenter.join(' ')})">${particleGraphic(particle)}</g>`).join('');
    return [...group.querySelectorAll('[data-rb-particle]')];
  }

  steppers.forEach(({control,candidate})=>control.addEventListener('click',()=>select(candidate(chosen))));
  preset.addEventListener('change',()=>{
    const [z,n] = preset.value.split(',').map(Number);
    select(buildableIsotope(z,n));
  });
  button.addEventListener('click',()=>{
    if (!decay || transition) return;
    const visibleProducts = decay.outgoing.filter(({type})=>type!=='neutrino' && type!=='antineutrino');
    const positronNote = visibleProducts.some(({type})=>type==='positron')
      ? '<p class="rb-particle-note">Positronet har elektronets masse og positiv ladning.</p>' : '';
    reaction.innerHTML = equationMarkup({...decay,outgoing:visibleProducts}) + positronNote;
    reaction.hidden = false;
    if (motion?.matches) {
      paintSelection(decay.daughter);
      drawing.setAttribute('data-decay-phase','complete');
      api.repaint(nucleus);
      return;
    }
    const departAt = decay.incoming.length ? .48 : .14;
    transition = {
      entering:placeParticles(incoming,decay.incoming),
      emitted:placeParticles(outgoing,visibleProducts),
      started:api.now(nucleus),daughter:decay.daughter,departAt,finishedAt:departAt+1.15
    };
    outgoing.setAttribute('visibility','hidden');
    drawing.setAttribute('data-decay-phase','start');
    button.disabled = true;
    api.play(nucleus);
  });
  paintSelection(initialIsotope);
  api.onFrame(drawAnimation,nucleus);
}
