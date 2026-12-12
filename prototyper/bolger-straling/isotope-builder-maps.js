import {elements} from '../../assets/periodic-table/elements.js';
import {buildableIsotopes,builderMaximumNeutrons,builderMaximumProtons,getPreferredDecay} from './isotope-data.js?v=20261212-isotopverksted';

// Colors from the Physics periodic table and nuclide chart.
const familyColors = {
  alkali:'#f8d780',alkaline:'#ece69b',transition:'#f2b7a9',post:'#a2d9e0',
  metalloid:'#96d3ba',nonmetal:'#aae09c',halogen:'#c8e5a2',noble:'#e4c2e5',
  lanthanide:'#edd59c',actinide:'#ecc1d0'
};
const decayColors = {
  stable:'#32468d','beta-':'#38c875','beta+':'#38b8e5',ec:'#38b8e5',
  alpha:'#f3c743',neutron:'#e073ab',proton:'#f38242',unknown:'#979eaa'
};

const isotopeKey = (z,n) => z+','+n;
const periodicTiles = elements.map(({z,symbol,name,row,col,category})=>{
  const position = `grid-area:${row-1}/${col};--rb-tile:${familyColors[category]}`;
  const attributes = `class="rb-ref-tile rb-periodic-tile" data-rb-element="${z}" style="${position}" title="${name}"`;
  return z<=builderMaximumProtons
    ? `<button type="button" ${attributes} aria-label="${name}, ${z} protoner" aria-pressed="false">${symbol}</button>`
    : `<span ${attributes} aria-hidden="true">${symbol}</span>`;
}).join('');
const detachedRanges = [
  [6,'57–71'],
  [7,'89–103']
].map(([row,text])=>`<span class="rb-periodic-range" aria-hidden="true" style="grid-area:${row}/3">${text}</span>`).join('');

const nuclideTiles = buildableIsotopes.map(isotope=>{
  const {a,z,n,symbol,name,stable} = isotope;
  const decay = getPreferredDecay(z,n);
  const kind = stable ? 'stable' : decay?.mode || 'unknown';
  const color = decayColors[kind];
  const decayLabel = stable ? 'Stabil' : decay?.reportedLabel || 'Henfallstype ikke oppgitt';
  const style = `grid-area:${builderMaximumProtons+1-z}/${n+2};--rb-tile:${color};--rb-tile-ink:${stable?'#fff':'#121421'}`;
  const label = `${name}-${a}, Z = ${z}, N = ${n}. ${decayLabel}.`;
  return `<button type="button" class="rb-ref-tile rb-nuclide-tile" data-rb-map-nuclide="${isotopeKey(z,n)}" aria-label="${label}" title="${label}" aria-pressed="false" style="${style}"><span class="rb-nuclide-mass" aria-hidden="true">${a}</span><span aria-hidden="true">${symbol}</span></button>`;
}).join('');

const zTicks = Array.from({length:builderMaximumProtons},(_,index)=>
  `<span aria-hidden="true" class="rb-map-tick" style="grid-area:${index+1}/1">${builderMaximumProtons-index}</span>`).join('');
const nTicks = Array.from({length:builderMaximumNeutrons+1},(_,n)=>
  `<span aria-hidden="true" class="rb-map-tick" style="grid-area:${builderMaximumProtons+1}/${n+2}">${n}</span>`).join('');

const styles = `<style>
.rb-reference-maps{container-type:inline-size;min-width:0}
.rb-reference-layout{display:grid;gap:10px}
.rb-reference-maps figure{min-width:0;margin:0}
.rb-reference-maps figcaption{display:flex;justify-content:space-between;gap:5px 9px;flex-wrap:wrap;align-items:baseline;margin-bottom:4px;font-size:12px;line-height:1.3}
.rb-reference-maps figcaption span{color:var(--muted);font-size:10px}
.rb-reference-maps .rb-reference-choice,.rb-reference-maps .rb-reference-expand{display:none}
.rb-periodic-grid,.rb-nuclide-grid{display:grid;gap:1px}
.rb-periodic-grid{--rb-periodic-height:clamp(11px,4.4cqi,18px);grid-template-columns:repeat(18,minmax(0,1fr));grid-template-rows:repeat(7,var(--rb-periodic-height)) 3px repeat(2,var(--rb-periodic-height))}
.rb-nuclide-grid{grid-template-columns:14px repeat(${builderMaximumNeutrons+1},minmax(0,1fr));grid-template-rows:repeat(${builderMaximumProtons},clamp(14px,4.5cqi,23px)) 13px}
.rb-reference-maps .rb-ref-tile,.rb-periodic-range,.rb-map-tick{display:grid;place-items:center;min-width:0;min-height:0;line-height:1}
.rb-reference-maps .rb-ref-tile{position:relative;padding:0;border:0;border-radius:2px;font-variant-numeric:tabular-nums}
.rb-periodic-tile,.rb-periodic-range{font-size:clamp(7px,2.9cqi,10px)}
.rb-periodic-tile{background:color-mix(in srgb,var(--rb-tile) 45%,var(--surface));color:var(--ink);font-weight:600}
.dark .rb-periodic-tile:not(button){background:color-mix(in srgb,var(--rb-tile) 25%,var(--surface))}
.rb-reference-maps button.rb-periodic-tile{background:var(--rb-tile);color:#182319;font-weight:800}
.rb-periodic-range{background:var(--sidebar);color:var(--muted);font-size:clamp(4.5px,1.6cqi,7px)}
.rb-reference-maps .rb-nuclide-tile{display:flex;flex-direction:column;align-items:center;justify-content:center;border-radius:2px;background:var(--rb-tile);color:var(--rb-tile-ink);font-size:clamp(7.5px,2.7cqi,10px);line-height:1;font-weight:800}
.rb-nuclide-mass{font-size:clamp(6px,1.8cqi,8px);font-weight:650}
.rb-map-tick{color:var(--muted);font-size:9px}
.rb-reference-maps .rb-ref-tile[data-current]{z-index:1;outline:2px solid #b2276c;box-shadow:inset 0 0 0 1px #fff}
.dark .rb-reference-maps .rb-ref-tile[data-current]{outline-color:#ff95d1}
.rb-reference-maps .rb-ref-tile:focus-visible{z-index:2;outline:2px solid var(--blue);outline-offset:-1px}
@media (max-width:420px) and (max-height:750px){
  .rb-reference-maps .rb-reference-expand{display:block;margin:5px 0 0 auto;padding:3px 7px;min-height:28px;font-size:11px;line-height:1.2}
  .rb-reference-maps:not([data-rb-expanded]) .rb-reference-layout{--rb-map-position-size:clamp(7px,2.9cqi,10px);grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}
  .rb-reference-maps:not([data-rb-expanded]) figcaption{margin-bottom:4px;font-size:11px;white-space:nowrap}
  .rb-reference-maps:not([data-rb-expanded]) .rb-reference-choice{display:inline;color:var(--ink);font-size:11px}
  .rb-reference-maps:not([data-rb-expanded]) :is(.rb-map-axes,.rb-map-tick,.rb-nuclide-tile span){display:none}
  .rb-reference-maps:not([data-rb-expanded]) .rb-periodic-grid{grid-template-rows:repeat(7,var(--rb-map-position-size)) 2px repeat(2,var(--rb-map-position-size))}
  .rb-reference-maps:not([data-rb-expanded]) .rb-nuclide-grid{grid-template-columns:0 repeat(${builderMaximumNeutrons+1},minmax(0,1fr));grid-template-rows:repeat(${builderMaximumProtons},var(--rb-map-position-size))}
  .rb-reference-maps:not([data-rb-expanded]) :is(.rb-periodic-tile,.rb-periodic-range){font-size:0;border-radius:1px}
  .rb-reference-maps:not([data-rb-expanded]) .rb-periodic-tile:not(button){opacity:.85}
}
@media (min-width:801px){
  @container (min-width:290px){
    .rb-periodic-grid{--rb-periodic-height:min(14px,4.4cqi)}
    .rb-nuclide-grid{grid-template-rows:repeat(${builderMaximumProtons},clamp(13px,4.2cqi,16px)) 13px}
    .rb-reference-maps .rb-nuclide-tile{font-size:clamp(8px,2.1cqi,10px);flex-direction:row;gap:1px}
    .rb-nuclide-mass{font-size:clamp(6.5px,1.7cqi,8px);transform:translateY(-2px)}
  }
  @container (min-width:560px){
    .rb-reference-layout{grid-template-columns:repeat(2,minmax(0,1fr))}
    .rb-periodic-grid{--rb-periodic-height:18px}
    .rb-nuclide-grid{grid-template-rows:repeat(${builderMaximumProtons},15px) 13px}
    .rb-reference-maps .rb-nuclide-tile{font-size:8.5px;flex-direction:column;gap:0}
    .rb-nuclide-mass{font-size:6.5px;transform:none}
  }
}
.rb-life{min-width:0;--rb-pin:50%;margin:0 4px;container-type:inline-size}
.rb-life-head{display:flex;align-items:baseline;justify-content:space-between;flex-wrap:wrap;gap:2px 6px;margin-bottom:4px;font-size:12px;line-height:1.35}
.rb-life-head output{color:var(--ink);font-weight:700;font-variant-numeric:tabular-nums}
.rb-life[data-life-state="stable"] output{color:var(--green)}
.rb-life[data-life-state="unknown"] output{color:var(--muted)}
.rb-life-axis{position:relative;height:27px;margin:0 2px}
.rb-life-rail{position:absolute;top:6px;left:0;right:0;height:2px;border-radius:2px;background:var(--muted);opacity:.55}
.rb-life-tick{position:absolute;top:5px;height:5px;border-left:1px solid var(--muted)}
.rb-life-tick span{position:absolute;top:7px;left:0;transform:translateX(-50%);color:var(--muted);font-size:9px;font-style:normal;line-height:1;white-space:nowrap}
.rb-life-tick:first-of-type span{transform:none}
.rb-life-tick:last-of-type span{transform:translateX(-100%)}
@container (max-width:175px){.rb-life-tick[data-compact-label] span{display:none}}
@container (min-width:210px){.rb-life-tick span{font-size:10px}}
.rb-life-range{position:absolute;top:6px;height:2px;background:var(--green);left:var(--rb-pin);right:0}
.rb-life[data-life-state="upper"] .rb-life-range{left:0;right:calc(100% - var(--rb-pin))}
.rb-life-range::after{position:absolute;content:"";width:0;height:0;top:-3px;right:0;border-top:4px solid transparent;border-bottom:4px solid transparent;border-left:5px solid var(--green)}
.rb-life[data-life-state="upper"] .rb-life-range::after{right:auto;left:0;border-left:0;border-right:5px solid var(--green)}
.rb-life-pin{position:absolute;left:var(--rb-pin);top:2px;transform:translateX(-50%);width:10px;height:10px;border:2px solid var(--green);border-radius:50%;background:var(--green)}
.rb-life:is([data-life-state="upper"],[data-life-state="lower"]) .rb-life-pin{background:var(--surface)}
.rb-life-unit{margin-top:-2px;text-align:center;color:var(--muted);font-size:10px;line-height:1.3}
</style>`;

export const builderReferenceMapsHtml = `${styles}
<div class="rb-reference-maps">
  <div class="rb-reference-layout" id="rb-reference-layout">
    <figure aria-labelledby="rb-periodic-title">
      <figcaption id="rb-periodic-title"><strong>Periodesystemet<span class="rb-reference-choice" id="rb-periodic-selection"></span></strong></figcaption>
      <div class="rb-periodic-grid">${periodicTiles}${detachedRanges}</div>
    </figure>
    <figure aria-labelledby="rb-nuclide-map-title">
      <figcaption id="rb-nuclide-map-title"><strong>Nuklidekartet<span class="rb-reference-choice" id="rb-nuclide-selection"></span></strong><span class="rb-map-axes">Z ↑ protoner · N → nøytroner</span></figcaption>
      <div class="rb-nuclide-grid">${zTicks}${nTicks}${nuclideTiles}</div>
    </figure>
  </div>
  <button type="button" class="secondary rb-reference-expand" aria-expanded="false" aria-controls="rb-reference-layout">Forstørr kart</button>
</div>`;

const minExponent=-24,maxExponent=16;
const exponents=[minExponent,-16,-8,0,8,maxExponent];
const exponentLabel = exponent=>exponent===0?'1':'10'+Array.from(String(exponent),digit=>digit==='-'?'⁻':'⁰¹²³⁴⁵⁶⁷⁸⁹'[digit]).join('');
const ticks = exponents.map(exponent=>
  `<i class="rb-life-tick"${[-16,8].includes(exponent)?' data-compact-label':''} style="left:${100*(exponent-minExponent)/(maxExponent-minExponent)}%"><span>${exponentLabel(exponent)}</span></i>`).join('');

export const builderHalfLifeHtml = `
<div class="rb-life" data-rb-life data-life-state="unknown">
  <div class="rb-life-head"><strong>Halveringstid</strong><output id="ra-nuclide-halflife">Ikke oppgitt</output></div>
  <div class="rb-life-axis" aria-hidden="true">
    <div class="rb-life-rail"></div>${ticks}
    <span class="rb-life-range" hidden></span>
    <span class="rb-life-pin" hidden></span>
  </div>
  <div class="rb-life-unit">Sekunder (logaritmisk skala)</div>
</div>`;

export function mountBuilderReferences(root, {selectIsotope,selectElement} = {}) {
  const maps = root.querySelector('.rb-reference-maps');
  const life = root.querySelector('[data-rb-life]');
  const duration = life.querySelector('output');
  const pin = life.querySelector('.rb-life-pin');
  const range = life.querySelector('.rb-life-range');
  const periodicSelection = maps.querySelector('#rb-periodic-selection');
  const nuclideSelection = maps.querySelector('#rb-nuclide-selection');
  const expand = maps.querySelector('.rb-reference-expand');
  const periodic = new Map(Array.from(maps.querySelectorAll('[data-rb-element]'),node=>[node.getAttribute('data-rb-element'),node]));
  const nuclei = new Map(Array.from(maps.querySelectorAll('[data-rb-map-nuclide]'),node=>[node.getAttribute('data-rb-map-nuclide'),node]));
  let markedElement,markedNucleus;

  for (const [z,node] of periodic) {
    if (node.tagName==='BUTTON') node.addEventListener('click',()=>selectElement?.(Number(z)));
  }
  for (const [key,node] of nuclei) {
    const [z,n] = key.split(',').map(Number);
    node.addEventListener('click',()=>selectIsotope?.(z,n));
  }
  expand.addEventListener('click',()=>{
    const open = expand.getAttribute('aria-expanded')!=='true';
    if (open) maps.setAttribute('data-rb-expanded','');
    else maps.removeAttribute('data-rb-expanded');
    expand.setAttribute('aria-expanded',String(open));
    expand.textContent = open ? 'Vis små kart' : 'Forstørr kart';
  });

  function setMarked(node, current) {
    if (!node) return;
    if (current) node.setAttribute('data-current','');
    else node.removeAttribute('data-current');
    if (node.tagName==='BUTTON') node.setAttribute('aria-pressed',String(current));
  }

  function update({z,n,a,symbol,stable,halfLife,halfLifeSec,halfLifeOperator}) {
    setMarked(markedElement,false);
    markedElement = periodic.get(String(z));
    setMarked(markedElement,true);
    setMarked(markedNucleus,false);
    markedNucleus = nuclei.get(isotopeKey(z,n));
    setMarked(markedNucleus,true);
    periodicSelection.textContent = ' · '+symbol;
    nuclideSelection.textContent = ' · '+symbol+'-'+a;

    const measured = Number.isFinite(halfLifeSec) && halfLifeSec>0;
    const limit = ['<','≤'].includes(halfLifeOperator)?'upper':['>','≥'].includes(halfLifeOperator)?'lower':null;
    const state = stable ? 'stable' : measured ? limit || 'finite' : 'unknown';
    life.setAttribute('data-life-state',state);
    duration.textContent = stable ? 'Stabil' : measured ? halfLife : 'Ikke oppgitt';
    pin.hidden = !measured;
    range.hidden = !measured || !limit;
    if (measured) {
      const portion = (Math.log10(halfLifeSec)-minExponent)/(maxExponent-minExponent);
      life.style.setProperty('--rb-pin',100*Math.max(0,Math.min(1,portion))+'%');
    }
  }

  return {update};
}
