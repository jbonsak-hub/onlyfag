import {getIsotope,getPreferredDecay,buildableIsotopes} from './isotope-data.js?v=20261213-nuklidekart';
import {builderReferenceMapsHtml,mountBuilderReferences} from './isotope-builder-maps.js?v=20261213-kjerne';

const styles = `<style>
.topic-page .model.ra-builder {
  --rb-padding:clamp(15px,2vw,28px);
  max-width:none;
  container:rb-builder / inline-size;
  padding:var(--rb-padding);
}
.ra-builder .rb-layout {
  display:grid;
  grid-template-columns:minmax(0,1fr) minmax(0,1.1fr);
  gap:clamp(18px,2.4vw,32px);
  min-block-size:min(110cqi,calc(100svh - 127px - 2 * var(--rb-padding)));
}
.ra-builder .rb-workbench {
  container:rb-workbench / inline-size;
  display:flex;
  flex-direction:column;
  min-width:0;
  gap:clamp(14px,2.2vh,22px);
}
.ra-builder .rb-core {
  flex:1;
  display:grid;
  grid-template-rows:auto minmax(0,1fr);
  align-items:center;
  gap:8px;
}
.ra-builder .rb-title {
  display:grid;
  grid-template-columns:minmax(0,1fr) minmax(0,1fr);
  align-items:center;
  gap:8px clamp(16px,2vw,26px);
  min-width:0;
  color:var(--ink);
}
.ra-builder .rb-identity{display:grid;justify-items:start;gap:2px;min-width:0}
.ra-builder .rb-nuclide{display:inline-grid;grid-template:1fr 1fr/auto auto;column-gap:.13em;vertical-align:middle;align-items:center;line-height:1;font-weight:750}
.ra-builder .rb-nuclide>span:nth-child(1){grid-area:1/1}
.ra-builder .rb-nuclide>span:nth-child(2){grid-area:2/1}
.ra-builder .rb-nuclide>span:nth-child(-n+2){font-size:.47em;justify-self:end}
.ra-builder .rb-nuclide>span:nth-child(3){grid-area:1/2/3/3}
.ra-builder .rb-notation{justify-self:center;font-size:clamp(52px,6vw,86px);line-height:1.05;white-space:nowrap}
.ra-builder .rb-help-wrap{position:relative;display:inline-block}
.ra-builder .rb-help {
  border:0;
  border-radius:3px;
  padding:0;
  background:none;
  color:inherit;
  font:inherit;
  text-decoration:underline dotted;
  text-decoration-color:var(--muted);
  text-decoration-thickness:1px;
  text-underline-offset:.18em;
  cursor:help;
}
.ra-builder .rb-help:focus-visible{outline:2px solid var(--green);outline-offset:3px}
.ra-builder .rb-help-tip {
  position:absolute;
  z-index:5;
  inset-block-start:100%;
  inset-inline-start:0;
  visibility:hidden;
  inline-size:min(235px,70cqi);
  padding:8px 10px;
  border:1px solid var(--line);
  border-radius:7px;
  background:var(--surface);
  color:var(--ink);
  box-shadow:0 4px 14px #0002;
  font-size:13px;
  font-weight:450;
  line-height:1.4;
  white-space:normal;
}
.ra-builder .rb-help-wrap[data-help-open]>.rb-help-tip{visibility:visible}
.ra-builder .rb-notation .rb-help-tip{inset-block-start:0;inset-inline-start:100%}
.ra-builder .rb-status{display:block;font-size:14px;line-height:1.25;color:var(--muted)}
.ra-builder .rb-status strong[data-stability="stable"]{color:var(--green)}
.ra-builder .rb-status strong[data-stability="radioactive"]{color:var(--red)}
.ra-builder .rb-visual{min-width:0}
.topic-page .ra-builder svg.rb-drawing {
  display:block;
  width:100%;
  height:auto;
  min-height:0;
  max-height:clamp(155px,calc(100svh - 475px),min(30svh,300px));
  overflow:visible;
  margin:0;
}
.ra-builder .rb-panel {
  display:grid;
  align-items:center;
  grid-template-columns:minmax(0,1.24fr) minmax(0,.76fr);
  gap:clamp(14px,2vw,24px);
  min-width:0;
}
.ra-builder .rb-counts{display:grid;gap:8px;font-size:15px;line-height:1.35;color:var(--ink)}
.ra-builder .rb-count {
  display:grid;
  grid-template-columns:minmax(0,1fr) 42px 2ch 42px;
  gap:5px;
  align-items:center;
}
.ra-builder .rb-count-caption{display:flex;gap:7px;align-items:center}
.ra-builder .rb-counts strong{text-align:center;font-variant-numeric:tabular-nums}
.ra-builder .rb-count button{padding:0;min-height:44px;font-size:21px;line-height:1.1}
.ra-builder .rb-count button:disabled{opacity:.48}
.ra-builder .rb-total{display:grid;justify-items:center;align-content:center;gap:4px;text-align:center;line-height:1.3}
.ra-builder .rb-total strong{font-size:22px;font-variant-numeric:tabular-nums}
.ra-builder .rb-keydot{flex:none;width:13px;height:13px;border-radius:50%;box-shadow:inset 0 0 0 1px #12223529}
.ra-builder .rb-proton{fill:#e68858;background:#e68858}
.ra-builder .rb-neutron{fill:#5697ce;background:#5697ce}
.ra-builder .rb-select{position:relative;display:grid;max-inline-size:100%;min-inline-size:0}
.ra-builder .rb-select::after{content:'';position:absolute;inset-inline-end:5px;inset-block-start:50%;width:6px;height:6px;border:solid currentColor;border-width:0 1.5px 1.5px 0;transform:translateY(-70%) rotate(45deg);pointer-events:none}
.ra-builder .rb-select select {
  appearance:none;
  field-sizing:content;
  max-inline-size:100%;
  min-inline-size:0;
  min-height:44px;
  padding:2px 20px 2px 0;
  background:transparent;
  border:0;
  border-radius:4px;
  color:var(--ink);
  font-size:clamp(18px,2vw,26px);
  font-weight:750;
  line-height:1.2;
  cursor:pointer;
}
.ra-builder .rb-select select:hover{color:var(--green)}
.ra-builder .rb-select option,.ra-builder .rb-select optgroup{background:var(--surface);color:var(--ink)}
.ra-builder .rb-preferred{margin:0;color:var(--muted);font-size:12px;line-height:1.2}
.ra-builder #ra-builder-decay{min-height:44px;padding:7px 10px;font-size:14px;line-height:1.25;white-space:nowrap}
.ra-builder #ra-builder-decay::before{content:'';display:inline-block;border-block:4px solid transparent;border-inline-start:6px solid currentColor;margin-inline-end:6px}
.ra-builder .rb-maps{display:grid;align-self:stretch;min-width:0;border-inline-start:1px solid var(--line);padding-inline-start:clamp(16px,2vw,28px)}
.ra-builder .rb-fly-particle{stroke:var(--ink);stroke-width:1px}
.ra-builder .rb-fly-particle-label{font-family:inherit;font-size:14px;font-weight:750;fill:var(--ink);paint-order:stroke;stroke:var(--surface);stroke-width:2px}
.ra-builder .rb-reaction-slot{display:grid;grid-template-columns:max-content minmax(0,1fr);align-items:start;column-gap:14px;min-block-size:104px;border-top:1px solid transparent;padding-top:12px}
.ra-builder .rb-reaction-slot:has(#ra-builder-decay:not([hidden]),.rb-reaction:not([hidden])){border-color:var(--line)}
.ra-builder .rb-decay-label{display:none;min-height:44px;align-items:center;font-weight:700}
.ra-builder .rb-reaction-slot:has(#ra-builder-decay[hidden]):has(.rb-reaction:not([hidden])) .rb-decay-label{display:inline-flex}
.ra-builder .rb-reaction-slot .rb-help-tip{inset-block:auto 100%}
.ra-builder [data-help-placement="above"]>.rb-help-tip{inset-block:auto 100%}
.ra-builder [data-help-placement="below"]>.rb-help-tip{inset-block:100% auto}
.ra-builder .rb-reaction{min-width:0}
.ra-builder .rb-equation{display:flex;align-items:start;justify-content:center;flex-wrap:wrap;gap:6px 8px}
.ra-builder .rb-reaction-part{display:flex;gap:5px;align-items:start}
.ra-builder .rb-connector,.ra-builder .rb-species-mark{font-size:24px;line-height:1.3}
.ra-builder .rb-species{min-width:0;display:grid;justify-items:center;gap:4px}
.ra-builder .rb-species-mark{display:flex;align-items:center;white-space:nowrap;height:34px}
.ra-builder .rb-species-name{color:var(--muted);font-size:clamp(11px,2.7cqi,13px);line-height:1.3;text-align:center}
.ra-builder .rb-particle-note{margin:8px 0 0;color:var(--muted);font-size:13px;line-height:1.4;text-align:center;text-wrap:balance}
@container rb-builder (width < 760px){
  .ra-builder .rb-layout{gap:12px}
  .ra-builder .rb-maps{padding-inline-start:12px}
}
@container rb-builder (width < 550px){
  .ra-builder .rb-layout{grid-template-columns:minmax(0,1fr);min-block-size:0;gap:16px}
  .ra-builder .rb-workbench{gap:14px}
  .ra-builder .rb-core{flex:none;grid-template-rows:auto auto}
  .topic-page .ra-builder svg.rb-drawing{max-height:clamp(136px,22svh,205px)}
  .ra-builder .rb-maps{display:block;align-self:start;border-inline-start:0;border-block-start:1px solid var(--line);padding-inline-start:0;padding-block-start:14px}
  .ra-builder .rb-reaction-slot{min-block-size:0}
  .ra-builder .rb-reaction-slot:not(:has(#ra-builder-decay:not([hidden]),.rb-reaction:not([hidden]))){display:none}
}
@container rb-workbench (width < 445px){
  .ra-builder .rb-title{grid-template-columns:minmax(0,.8fr) minmax(0,1.2fr);gap:12px}
  .ra-builder .rb-notation{font-size:clamp(44px,15cqi,58px)}
  .ra-builder .rb-panel{grid-template-columns:minmax(0,1fr) minmax(74px,.44fr);gap:10px}
  .ra-builder .rb-total{font-size:13px;text-wrap:balance}
  .ra-builder .rb-count{grid-template-columns:minmax(0,1fr) clamp(33px,12cqi,42px) 2ch clamp(33px,12cqi,42px);column-gap:4px}
  .ra-builder .rb-count-caption{font-size:clamp(13px,4cqi,15px);gap:5px}
  .ra-builder .rb-keydot{width:11px;height:11px}
  .ra-builder .rb-reaction-slot{column-gap:8px}
  .ra-builder .rb-equation{column-gap:4px}
  .ra-builder .rb-reaction-part{gap:3px}
}
@container rb-workbench (width < 325px){
  .ra-builder .rb-reaction-slot{grid-template-columns:minmax(0,1fr);row-gap:4px}
  .ra-builder .rb-decay-label{min-height:0}
  .ra-builder #ra-builder-decay{justify-self:start}
}
@container rb-workbench (width < 275px){
  .ra-builder .rb-equation{column-gap:2px}
  .ra-builder .rb-reaction-part{gap:2px}
  .ra-builder .rb-species-name{letter-spacing:-.015em}
}
@container rb-workbench (width < 256px){
  .ra-builder .rb-count{grid-template-columns:40px 2ch 40px;gap:4px 8px}
  .ra-builder .rb-count-caption{grid-column:1/-1}
}
</style>`;

const initialIsotope = getIsotope(6,8);
const color = {electron:'#9279c6',positron:'#5abca2'};

const capitalize = text => text[0].toUpperCase()+text.slice(1);
const isotopeName = ({name,a}) => `${capitalize(name)}-${a}`;
const charge = value => value < 0 ? '−'+Math.abs(value) : value;
const nuclide = (a,z,symbol) => `<span class="rb-nuclide" aria-hidden="true"><span>${a}</span><span>${charge(z)}</span><span>${symbol}</span></span>`;
const notationNumber = (id,value,explanation) => `<span class="rb-help-wrap">
  <button type="button" class="rb-help" id="ra-notation-${id}" aria-describedby="ra-${id}-help">${value}</button>
  <span class="rb-help-tip" id="ra-${id}-help" role="tooltip">${explanation}</span>
</span>`;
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
    <div class="rb-workbench">
      <div class="rb-core">
        <div class="rb-title">
          <span id="ra-notation" class="rb-notation"><span class="rb-nuclide">
            ${notationNumber('mass',14,'Nukleontallet (massetallet) er summen av protoner og nøytroner i kjernen.')}
            ${notationNumber('protons',6,'Protontallet nederst til venstre viser antallet protoner og bestemmer grunnstoffet. Hvert proton gir kjernen én positiv elementærladning (+1), så tallet viser også kjernens ladning. I en kjernereaksjon står det −1 på samme plass ved elektronet, som har én negativ elementærladning.')}
            <span id="ra-notation-symbol" aria-hidden="true">C</span>
          </span></span>
          <div class="rb-identity">
            <label class="rb-select">
              <span class="sr-only">Velg en isotop</span>
              <select id="ra-isotope-preset"><option id="ra-unlisted-isotope" value="" disabled hidden></option>${selectionOptions}</select>
            </label>
            <span class="rb-status" aria-live="polite"><span class="sr-only" id="ra-nuclide-name">Karbon-14</span> <strong id="ra-nuclide-status">Radioaktiv</strong></span>
            <p class="rb-preferred" id="ra-preferred-decay" hidden></p>
          </div>
        </div>
        <div class="rb-visual">
          <svg id="ra-builder-drawing" class="rb-drawing" viewBox="0 -6 312 230" role="img" aria-labelledby="ra-built-title">
            <title id="ra-built-title">Modell av karbon-14</title>
            <g id="ra-built-nucleus"></g>
            <g id="ra-builder-incoming" aria-hidden="true"></g><g id="ra-builder-outgoing" aria-hidden="true"></g>
          </svg>
        </div>
      </div>
      <div class="rb-panel" role="group" aria-label="Bygg og undersøk kjernen">
        <div class="rb-counts" role="group" aria-label="Nukleoner i kjernen">
          ${countStepper('proton','protoner','proton',6)}${countStepper('neutron','nøytroner','nøytron',8)}
        </div>
        <div class="rb-total"><span id="ra-builder-total-label">Totalt antall nukleoner</span><strong id="ra-builder-total">14</strong></div>
      </div>
      <div class="rb-reaction-slot">
        <span class="rb-help-wrap">
          <button type="button" id="ra-builder-decay" aria-label="Vis henfall" aria-describedby="ra-decay-help" hidden>Henfall</button>
          <button type="button" class="rb-help rb-decay-label" aria-describedby="ra-decay-help">Henfall</button>
          <span class="rb-help-tip" id="ra-decay-help" role="tooltip">Her vises isotopens vanligste henfall. Når kjernen henfaller, sender den ut stråling og kan bli mer stabil.</span>
        </span>
        <div id="ra-builder-reaction" class="rb-reaction" aria-live="polite" hidden></div>
      </div>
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
  const spacing = Math.min(46,109/((positions.at(-1)?.radius || 0)+.48));
  // Centre the visible cluster even when the outer ring is only partly filled.
  const midpoint = axis => {
    const values = positions.map(point=>point[axis]);
    return (Math.min(...values)+Math.max(...values))/2;
  };
  const midX = midpoint('x'), midY = midpoint('y');
  return positions.map(({x,y},index)=>{
    const proton = Math.floor((index+1)*z/a)>Math.floor(index*z/a);
    const cx = nucleusCenter[0]+(x-midX)*spacing;
    const cy = nucleusCenter[1]+(y-midY)*spacing;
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

function mountBuilderHelp(root) {
  const toolbar = document.querySelector('.topbar');
  let openHelp = null;
  function showHelp(wrap) {
    if (wrap === openHelp) return;
    openHelp?.removeAttribute('data-help-open');
    openHelp?.removeAttribute('data-help-placement');
    openHelp = wrap;
    if (!wrap) return;
    wrap.setAttribute('data-help-open','');
    const box = wrap.getBoundingClientRect();
    const tip = wrap.querySelector('.rb-help-tip').getBoundingClientRect();
    const visibleTop = toolbar?.getBoundingClientRect().bottom ?? 0;
    if (tip.bottom > window.innerHeight && box.top - tip.height >= visibleTop) {
      wrap.setAttribute('data-help-placement','above');
    } else if (tip.top < visibleTop && box.bottom + tip.height <= window.innerHeight) {
      wrap.setAttribute('data-help-placement','below');
    }
  }
  for (const wrap of root.querySelectorAll('.ra-builder .rb-help-wrap')) {
    wrap.addEventListener('pointerover',event=>{
      if (event.pointerType !== 'touch' && event.target.closest('button')) showHelp(wrap);
    });
    wrap.addEventListener('pointerleave',()=>{
      if (openHelp === wrap && !wrap.querySelector(':focus-visible')) showHelp(null);
    });
    wrap.addEventListener('focusin',event=>{
      if (event.target.matches(':focus-visible')) showHelp(wrap);
    });
    wrap.addEventListener('focusout',()=>{
      if (openHelp === wrap) showHelp(null);
    });
    wrap.addEventListener('click',event=>{
      if (event.target.closest('.rb-help')) showHelp(wrap);
      else if (event.target.closest('#ra-builder-decay')) showHelp(null);
    });
  }
  const listeners = new AbortController();
  document.addEventListener('pointerdown',event=>{
    if (openHelp && !openHelp.contains(event.target)) showHelp(null);
  },{signal:listeners.signal});
  document.addEventListener('keydown',event=>{
    if (event.key === 'Escape' && openHelp) showHelp(null);
  },{signal:listeners.signal});
  return ()=>listeners.abort();
}

export function mountIsotopeBuilder(root,api) {
  const q = id => root.querySelector('#'+id);
  const preset=q('ra-isotope-preset'), unlisted=q('ra-unlisted-isotope');
  const drawing=q('ra-builder-drawing'), nucleus=q('ra-built-nucleus'), title=q('ra-built-title');
  const incoming=q('ra-builder-incoming'), outgoing=q('ra-builder-outgoing');
  const reaction=q('ra-builder-reaction'), status=q('ra-nuclide-status');
  const button=q('ra-builder-decay'), preferred=q('ra-preferred-decay');
  const massNumber=q('ra-notation-mass'), protonNumber=q('ra-notation-protons'), elementSymbol=q('ra-notation-symbol');
  const unmountHelp = mountBuilderHelp(root);
  const motion = typeof matchMedia === 'function' ? matchMedia('(prefers-reduced-motion: reduce)') : null;
  let chosen=initialIsotope, decay=null, transition=null;
  const outputs = [
    ['ra-proton-out','ra-proton-label','proton','protoner'],
    ['ra-neutron-out','ra-neutron-label','nøytron','nøytroner']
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
    unlisted.textContent = buildable ? '' : name;
    preset.value = buildable ? z+','+n : '';
    steppers.forEach(({control,candidate})=>{control.disabled = !candidate(isotope)});
    massNumber.textContent = a;
    protonNumber.textContent = z;
    elementSymbol.textContent = symbol;
    q('ra-nuclide-name').textContent = name;
    outputs.forEach(({value,label,singular,plural},index)=>{
      const count = [z,n][index];
      value.textContent = count;
      label.textContent = quantityLabel(count,singular,plural);
    });
    q('ra-builder-total').textContent = a;
    status.textContent = stable===true?'Stabil':stable===false?'Radioaktiv':'Stabilitet ikke oppgitt';
    status.setAttribute('data-stability',stable===true?'stable':stable===false?'radioactive':'unknown');
    button.hidden = !decay;
    button.disabled = !decay || !!transition;
    const decayType = decay ? operation(decay.label) : '';
    const decayAction = decayType ? 'Vis '+decayType : 'Vis henfall';
    button.setAttribute('aria-label',decayType && !decayType.includes('henfall') ? 'Vis henfall ('+decayType+')' : decayAction);
    preferred.textContent = buildable && stable===false && !decay ? 'Henfallstype ikke oppgitt' : '';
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
  return unmountHelp;
}
