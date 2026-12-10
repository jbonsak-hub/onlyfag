import {getIsotope,getPreferredDecay,maximumProtons,verifiedIsotopes} from './isotope-data.js?v=20261210-radonkjede';

const styles = `<style>
.topic-page .model.ra-builder{max-width:none;container-type:inline-size}
.ra-builder .rb-layout{display:grid;grid-template-columns:minmax(0,1.15fr) minmax(295px,1fr);gap:clamp(12px,2vw,24px);align-items:start}
.ra-builder .rb-title{display:flex;align-items:center;justify-content:center;gap:10px 18px;margin:5px 0 2px;color:var(--ink)}
.ra-builder .rb-title strong{font-size:clamp(16px,2vw,22px);line-height:1.2}
.ra-builder .rb-nuclide{display:inline-grid;grid-template:1fr 1fr/auto auto;column-gap:.12em;vertical-align:middle;align-items:center;line-height:1;font-weight:750}
.ra-builder .rb-nuclide span:nth-child(1){grid-area:1/1}
.ra-builder .rb-nuclide span:nth-child(2){grid-area:2/1}
.ra-builder .rb-nuclide span:nth-child(-n+2){font-size:.47em;justify-self:end}
.ra-builder .rb-nuclide span:nth-child(3){grid-area:1/2/3/3}
.ra-builder .rb-notation{font-size:clamp(46px,5.4vw,68px);white-space:nowrap}
.ra-builder .rb-assembly{display:grid;grid-template-columns:max-content minmax(0,1fr);align-items:center}
.ra-builder .rb-counts{display:grid;gap:4px;padding:10px 3px 10px 0;font-size:12px;line-height:1.4;color:var(--ink)}
.ra-builder .rb-counts>div{display:grid;grid-template-columns:10px 12px 2ch auto;gap:4px;align-items:center;white-space:nowrap}
.ra-builder .rb-counts strong{text-align:right;font-variant-numeric:tabular-nums}
.ra-builder .rb-total{border-top:1px solid var(--line);padding-top:5px}
.ra-builder .rb-keydot{width:11px;height:11px;border-radius:50%;box-shadow:inset 0 0 0 1px #12223529}
.ra-builder .rb-proton{fill:#e68858;background:#e68858}
.ra-builder .rb-neutron{fill:#5697ce;background:#5697ce}
.ra-builder .rb-panel{align-self:stretch;display:flex;flex-direction:column;gap:8px;border-inline-start:1px solid var(--line);padding-inline-start:clamp(12px,2vw,22px);min-width:0}
.ra-builder .rb-inputs{display:grid;gap:8px}
.ra-builder .rb-inputs label{display:grid;gap:3px;min-width:0;font-size:12px;font-weight:650;line-height:1.35}
.ra-builder .rb-inputs select{width:100%;min-height:34px;padding:4px 7px;background:var(--surface);border:1px solid var(--line);border-radius:7px;color:var(--ink)}
.ra-builder .rb-inputs input{width:100%;margin:1px 0;accent-color:var(--green)}
.ra-builder .rb-status{display:flex;align-items:baseline;flex-wrap:wrap;gap:0 8px;font-size:12px;color:var(--muted)}
.ra-builder .rb-status strong[data-stability="stable"]{color:var(--green)}
.ra-builder .rb-status strong[data-stability="radioactive"]{color:var(--red)}
.ra-builder .rb-preferred{margin:0;color:var(--muted);font-size:12px;line-height:1.4}
.ra-builder #ra-builder-decay{align-self:start;min-height:32px;padding:5px 10px;font-size:12px}
.topic-page .ra-builder svg.rb-drawing{display:block;width:100%;height:auto;min-height:0;max-height:260px;overflow:visible;margin:0}
.ra-builder .rb-fly-particle{stroke:var(--ink);stroke-width:1px}
.ra-builder .rb-fly-particle-label{font-family:inherit;font-size:14px;font-weight:750;fill:var(--ink);paint-order:stroke;stroke:var(--surface);stroke-width:2px}
.ra-builder .rb-reaction{border-top:1px solid var(--line);padding-top:8px;margin-top:auto}
.ra-builder .rb-equation{display:flex;align-items:start;flex-wrap:wrap;gap:5px 6px}
.ra-builder .rb-reaction-part{display:flex;gap:5px;align-items:start}
.ra-builder .rb-connector,.ra-builder .rb-species-mark{font-size:21px;line-height:1.3}
.ra-builder .rb-species{min-width:0;display:grid;justify-items:center;gap:2px}
.ra-builder .rb-species-mark{display:flex;align-items:center;white-space:nowrap;height:28px}
.ra-builder .rb-neutrino{font-size:19px;font-weight:650}
.ra-builder .rb-neutrino sub{font-size:.65em}
.ra-builder .rb-overbar{text-decoration:overline;padding-top:2px}
.ra-builder .rb-species-name{color:var(--muted);font-size:10px;line-height:1.3;text-align:center}
@container (max-width:590px){
  .ra-builder .rb-layout{grid-template-columns:minmax(0,1fr);gap:10px}
  .ra-builder .rb-panel{border-inline-start:0;border-block-start:1px solid var(--line);padding-inline-start:0;padding-block-start:10px}
  .ra-builder .rb-assembly{max-width:460px;margin-inline:auto}
  .ra-builder .rb-title{margin:3px 0 0}
  .topic-page .ra-builder svg.rb-drawing{max-height:180px}
}
@container (max-width:310px){
  .ra-builder .rb-counts{font-size:11px}
  .ra-builder .rb-counts>div{gap:3px;grid-template-columns:8px 10px 2ch auto}
  .ra-builder .rb-keydot{width:9px;height:9px}
  .ra-builder .rb-notation{font-size:46px}
  .ra-builder .rb-equation{column-gap:4px}
  .ra-builder .rb-reaction-part{gap:4px}
}
</style>`;

const initialIsotope = getIsotope(6,8);
const color = {electron:'#9279c6',positron:'#5abca2'};

const capitalize = text => text[0].toUpperCase()+text.slice(1);
const isotopeName = ({name,a}) => `${capitalize(name)}-${a}`;
const charge = value => value < 0 ? '−'+Math.abs(value) : value;
const nuclide = (a,z,symbol) => `<span class="rb-nuclide" aria-hidden="true"><span>${a}</span><span>${charge(z)}</span><span>${symbol}</span></span>`;
const isotopesByProtons = new Map();
for (const isotope of verifiedIsotopes) {
  if (!isotopesByProtons.has(isotope.z)) isotopesByProtons.set(isotope.z,[]);
  isotopesByProtons.get(isotope.z).push(isotope);
}
for (const options of isotopesByProtons.values()) options.sort((first,second)=>first.n-second.n);
const initialOptions = isotopesByProtons.get(initialIsotope.z);
const selectionOptions = Array.from(isotopesByProtons.values(),options=>{
  return `<optgroup label="${capitalize(options[0].name)}">${options.map(item=>{
    const {z,n}=item;
    return `<option value="${z},${n}"${item===initialIsotope?' selected':''}>${isotopeName(item)}</option>`;
  }).join('')}</optgroup>`;
}).join('');

export const isotopeBuilderHtml = `${styles}
<div class="model ra-builder" data-model-layout="custom" data-no-animation-controls>
  <div class="rb-layout">
    <div class="rb-visual">
      <div class="rb-title">
        <span id="ra-notation" class="rb-notation">${nuclide(14,6,'C')}</span>
        <strong id="ra-nuclide-name">Karbon-14</strong>
      </div>
      <div class="rb-assembly">
        <div class="rb-counts" role="group" aria-label="Nukleoner i kjernen">
          <div><span></span><i class="rb-keydot rb-proton" aria-hidden="true"></i><strong id="ra-proton-out">6</strong><span id="ra-proton-label">protoner</span></div>
          <div><span aria-hidden="true">+</span><i class="rb-keydot rb-neutron" aria-hidden="true"></i><strong id="ra-neutron-out">8</strong><span id="ra-neutron-label">nøytroner</span></div>
          <div class="rb-total"><span aria-hidden="true">=</span><span></span><strong id="ra-builder-total">14</strong><span id="ra-builder-total-label">nukleoner</span></div>
        </div>
        <svg id="ra-builder-drawing" class="rb-drawing" viewBox="0 0 320 218" role="img" aria-labelledby="ra-built-title">
          <title id="ra-built-title">Modell av karbon-14</title>
          <g id="ra-built-nucleus"></g>
          <g id="ra-builder-incoming" aria-hidden="true"></g><g id="ra-builder-outgoing" aria-hidden="true"></g>
        </svg>
      </div>
    </div>
    <div class="rb-panel" role="group" aria-label="Bygg og undersøk kjernen">
      <div class="rb-inputs">
        <label>Velg en isotop <select id="ra-isotope-preset"><option value="" disabled hidden>Velg en ny isotop</option>${selectionOptions}</select></label>
        <label>Protoner <input id="ra-protons" type="range" min="1" max="${maximumProtons}" value="${initialIsotope.z}"></label>
        <label>Nøytroner <input id="ra-neutrons" type="range" min="0" max="${initialOptions.length-1}" value="${initialOptions.indexOf(initialIsotope)}"></label>
      </div>
      <div class="rb-status" aria-live="polite">
        <strong id="ra-nuclide-status">Radioaktiv</strong><span id="ra-nuclide-halflife"></span>
      </div>
      <p class="rb-preferred" id="ra-preferred-decay" hidden></p>
      <button type="button" id="ra-builder-decay" hidden>Vis henfall</button>
      <div id="ra-builder-reaction" class="rb-reaction" aria-live="polite" hidden></div>
    </div>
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
const neutrinoMarkup = type => `<span class="rb-neutrino"><span${type==='antineutrino'?' class="rb-overbar"':''}>ν</span><sub>e</sub></span>`;

function speciesMarkup(species, count=1) {
  const {type,a,z,symbol,name} = species;
  const label = type ? quantityLabel(count,name,name==='alfapartikkel'?'alfapartikler':name+'er') : isotopeName(species);
  const mark = type==='neutrino'||type==='antineutrino' ? neutrinoMarkup(type)
    : nuclide(a,type==='positron'?'+1':z,symbol);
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
  if (type==='neutrino'||type==='antineutrino') return `<text class="rb-fly-particle-label" text-anchor="middle" y="5">ν<tspan font-size="9" baseline-shift="sub">e</tspan></text>${type==='antineutrino'?'<path d="M-7-7h8" stroke="var(--ink)" stroke-width="1.2"/>':''}`;
  return `<circle r="7" fill="${color[type]}" class="rb-fly-particle"/><text class="rb-fly-particle-label" text-anchor="middle" y="-10">${type==='positron'?'e⁺':'e⁻'}</text>`;
}

const operation = label => label==='α'||label==='β⁻'||label==='β⁺' ? `${label}-henfall` : label;

export function mountIsotopeBuilder(root,api) {
  const q = id => root.querySelector('#'+id);
  const pInput=q('ra-protons'), nInput=q('ra-neutrons'), preset=q('ra-isotope-preset');
  const drawing=q('ra-builder-drawing'), nucleus=q('ra-built-nucleus'), title=q('ra-built-title');
  const incoming=q('ra-builder-incoming'), outgoing=q('ra-builder-outgoing');
  const reaction=q('ra-builder-reaction'), status=q('ra-nuclide-status');
  const button=q('ra-builder-decay'), preferred=q('ra-preferred-decay');
  const motion = typeof matchMedia === 'function' ? matchMedia('(prefers-reduced-motion: reduce)') : null;
  let chosen=initialIsotope, lastBuildable=initialIsotope, decay=null, transition=null;
  const outputs = [
    ['ra-proton-out','ra-proton-label','proton','protoner'],
    ['ra-neutron-out','ra-neutron-label','nøytron','nøytroner'],
    ['ra-builder-total','ra-builder-total-label','nukleon','nukleoner']
  ].map(([value,label,singular,plural])=>({value:q(value),label:q(label),singular,plural}));

  function paintSelection(isotope) {
    chosen = isotope;
    const {z,n,a,symbol,stable,halfLife} = isotope;
    const options = isotopesByProtons.get(z);
    decay = options ? getPreferredDecay(z,n) : null;
    const name = isotopeName(isotope);
    if (options) {
      lastBuildable = isotope;
      pInput.value = String(z);
      nInput.setAttribute('max',String(options.length-1));
      nInput.value = String(options.indexOf(isotope));
      preset.value = z+','+n;
      pInput.setAttribute('aria-valuetext',`${z} ${quantityLabel(z,'proton')}`);
      nInput.setAttribute('aria-valuetext',`${n} ${quantityLabel(n,'nøytron')}`);
    } else {
      // Keep the build controls within the calcium limit when displaying a decay product.
      preset.value = '';
    }
    q('ra-notation').innerHTML = nuclide(a,z,symbol);
    q('ra-nuclide-name').textContent = name;
    outputs.forEach(({value,label,singular,plural},index)=>{
      const count = [z,n,a][index];
      value.textContent = count;
      label.textContent = quantityLabel(count,singular,plural);
    });
    status.textContent = stable===true?'Stabil':stable===false?'Radioaktiv':'Stabilitet ikke oppgitt';
    status.setAttribute('data-stability',stable===true?'stable':stable===false?'radioactive':'unknown');
    q('ra-nuclide-halflife').textContent = halfLife ? 'T½ '+halfLife : '';
    button.hidden = !decay;
    button.disabled = !decay || !!transition;
    button.textContent = decay ? 'Vis '+operation(decay.label) : '';
    const combined = decay && decay.reportedLabel!==decay.label;
    preferred.textContent = combined ? 'Nuklidekartet oppgir '+decay.reportedLabel+' samlet.'
      : options && stable===false && !decay ? 'Henfallstype ikke oppgitt' : '';
    preferred.hidden = !preferred.textContent;
    nucleus.innerHTML = nucleusMarkup(chosen);
    title.textContent = `${name} med ${z} ${quantityLabel(z,'proton')} og ${n} ${quantityLabel(n,'nøytron')}`;
  }

  function clearAnimation() {
    transition = null;
    incoming.innerHTML = '';
    outgoing.innerHTML = '';
    drawing.setAttribute('data-decay-phase','idle');
    button.disabled = !decay;
  }

  function select(isotope) {
    if (!isotope || !isotopesByProtons.has(isotope.z)) return;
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

  pInput.addEventListener('input',()=>{
    const options = isotopesByProtons.get(Number(pInput.value));
    const distance = isotope => Math.abs(isotope.n-lastBuildable.n);
    const nearest = options.reduce((closest,isotope)=>distance(isotope)<distance(closest) ? isotope : closest);
    select(nearest);
  });
  nInput.addEventListener('input',()=>{
    const options = isotopesByProtons.get(lastBuildable.z);
    select(options[Number(nInput.value)]);
  });
  preset.addEventListener('change',()=>{
    const [z,n] = preset.value.split(',').map(Number);
    select(getIsotope(z,n));
  });
  button.addEventListener('click',()=>{
    if (!decay || transition) return;
    reaction.innerHTML = equationMarkup(decay);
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
      emitted:placeParticles(outgoing,decay.outgoing),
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
