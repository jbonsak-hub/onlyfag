import {elements} from '../../assets/periodic-table/elements.js';
import {buildableIsotopes,builderMaximumNeutrons,builderMaximumProtons,getPreferredDecay} from './isotope-data.js?v=20261213-nuklidekart';

// Keep the color associations from the Physics periodic table and nuclide chart.
const familyColors = {
  alkali:'#f8d780',alkaline:'#ece69b',transition:'#f2b7a9',post:'#a2d9e0',
  metalloid:'#96d3ba',nonmetal:'#aae09c',halogen:'#c8e5a2',noble:'#e4c2e5',
  lanthanide:'#edd59c',actinide:'#ecc1d0'
};
const decayColors = {
  stable:'#435779','beta-':'#61a37a','beta+':'#659fb9',ec:'#659fb9',
  alpha:'#c8aa65',neutron:'#ba7b9f',proton:'#c68b68',unknown:'#929ba9'
};

const isotopeKey = (z,n) => z+','+n;
const periodicTiles = elements.map(({z,symbol,name,row,col,category})=>{
  const position = `grid-area:${row-1}/${col};--rb-tile:${familyColors[category]}`;
  const attributes = `class="rb-ref-tile rb-periodic-tile" data-rb-element="${z}" style="${position}" title="${name}"`;
  return z<=builderMaximumProtons
    ? `<button type="button" ${attributes} aria-label="${name}, ${z} ${z===1?'proton':'protoner'}" aria-pressed="false">${symbol}</button>`
    : `<span ${attributes} aria-hidden="true">${symbol}</span>`;
}).join('');
const detachedRanges = [
  [6,57,71],
  [7,89,103]
].map(([row,start,end])=>`<span class="rb-periodic-range" aria-hidden="true" style="grid-area:${row}/3"><span>${start}–</span><span>${end}</span></span>`).join('');

const nuclideTiles = buildableIsotopes.map(isotope=>{
  const {a,z,n,symbol,name,stable} = isotope;
  const decay = getPreferredDecay(z,n);
  const kind = stable ? 'stable' : decay?.mode || 'unknown';
  const color = decayColors[kind];
  const decayLabel = stable ? 'Stabil' : decay?.label || 'Henfallstype ikke oppgitt';
  const style = `grid-area:${builderMaximumProtons+1-z}/${n+2};--rb-tile:${color}`;
  const label = `${name}-${a}, ${z} ${z===1?'proton':'protoner'} og ${n} ${n===1?'nøytron':'nøytroner'}. ${decayLabel}.`;
  return `<button type="button" class="rb-ref-tile rb-nuclide-tile" data-rb-map-nuclide="${isotopeKey(z,n)}" data-decay="${kind}" aria-label="${label}" title="${label}" aria-pressed="false" style="${style}"><span class="rb-nuclide-mass" aria-hidden="true">${a}</span><span aria-hidden="true">${symbol}</span></button>`;
}).join('');

const zTicks = Array.from({length:builderMaximumProtons},(_,index)=>
  `<span aria-hidden="true" class="rb-map-tick" style="grid-area:${index+1}/1">${builderMaximumProtons-index}</span>`).join('');
const nTicks = Array.from({length:builderMaximumNeutrons+1},(_,n)=>
  `<span aria-hidden="true" class="rb-map-tick" style="grid-area:${builderMaximumProtons+1}/${n+2}">${n}</span>`).join('');

const styles = `<style>
.rb-reference-maps{
  container-type:inline-size;display:grid;min-width:0;
  --rb-family-fill:37%;--rb-family-button-fill:65%;--rb-decay-fill:72%;
  --rb-selection-width:1px;--rb-selection-edge:#681e53;--rb-selection-inset:#fff;
  --rb-focus-line:#273b80
}
.dark .rb-reference-maps{
  --rb-family-fill:23%;--rb-family-button-fill:32%;--rb-decay-fill:43%;
  --rb-selection-edge:#ffb7ed;--rb-selection-inset:#2d1930;
  --rb-focus-line:#c6efff
}
.rb-reference-layout{display:grid;gap:clamp(12px,3cqi,18px)}
.rb-reference-maps figure{display:flex;flex-direction:column;min-width:0;margin:0}
.rb-reference-maps figcaption{margin-bottom:5px;font-size:14px;font-weight:700;line-height:1.3}
.rb-reference-maps .rb-map-toggle{display:inline-flex;align-items:center;gap:12px;padding:6px 11px;border-radius:7px;background:var(--surface);font:inherit;color:var(--green)}
.rb-map-toggle::after{content:'';width:7px;height:7px;border:solid currentColor;border-width:0 1.5px 1.5px 0;transform:translateY(-2px) rotate(45deg)}
.rb-map-toggle[aria-expanded=true]::after{transform:translateY(2px) rotate(225deg)}
.rb-reference-maps .rb-map-toggle:hover{background:var(--green-soft);border-color:var(--green);filter:none}
.rb-reference-maps .rb-help-tip{inset-block:auto 100%}
.rb-nuclide-grid[hidden]{display:none}
.rb-periodic-grid,.rb-nuclide-grid{display:grid;flex:1;gap:1px}
.rb-periodic-grid{--rb-periodic-height:16px;grid-template-columns:repeat(18,minmax(0,1fr));grid-template-rows:repeat(7,minmax(var(--rb-periodic-height),1fr)) 4px repeat(2,minmax(var(--rb-periodic-height),1fr))}
.rb-nuclide-grid{--rb-nuclide-height:20px;scroll-margin-block-end:var(--rb-padding);grid-template-columns:16px repeat(${builderMaximumNeutrons+1},minmax(0,1fr));grid-template-rows:repeat(${builderMaximumProtons},minmax(var(--rb-nuclide-height),1fr)) 14px 12px}
.rb-reference-maps .rb-ref-tile,.rb-periodic-range,.rb-map-tick{display:grid;place-items:center;min-width:0;min-height:0;line-height:1}
.rb-reference-maps .rb-ref-tile{position:relative;padding:0;border:0;border-radius:3px;font-variant-numeric:tabular-nums}
.rb-reference-maps .rb-periodic-tile{background:color-mix(in srgb,var(--rb-tile) var(--rb-family-fill),var(--surface));color:var(--ink);font-size:clamp(9px,3cqi,15px);font-weight:500}
.rb-reference-maps button.rb-periodic-tile{--rb-family-fill:var(--rb-family-button-fill);font-weight:550}
.rb-periodic-range{align-content:center;border-radius:3px;background:var(--sidebar);color:var(--muted);font-size:clamp(7px,1.8cqi,9px)}
.rb-reference-maps .rb-nuclide-tile{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1px;background:color-mix(in srgb,var(--rb-tile) var(--rb-decay-fill),var(--surface));color:var(--ink);font-size:clamp(10px,2.68cqi,15px);font-weight:550}
.rb-reference-maps .rb-nuclide-tile[data-decay="stable"]{background:var(--rb-tile);color:#f7faff;--rb-focus-line:#c6efff}
.rb-nuclide-mass{font-size:clamp(8px,1.85cqi,10px);font-weight:500}
.rb-map-tick{color:var(--muted);font-size:clamp(9px,2.45cqi,11px)}
.rb-axis-label{color:var(--muted);font-size:11px;font-weight:550;line-height:1}
.rb-axis-protons{grid-area:1/2/2/span 4;place-self:center start}
.rb-axis-neutrons{grid-area:-2/2/-1/-1;place-self:start end}
.rb-reference-maps .rb-ref-tile[data-current]{z-index:1;border-radius:0;box-shadow:0 0 0 var(--rb-selection-width) var(--rb-selection-edge),inset 0 0 0 1px var(--rb-selection-inset)}
.rb-reference-maps .rb-ref-tile:focus-visible{outline:1px dashed var(--rb-focus-line);outline-offset:-2px}
@media (forced-colors:active){
  .rb-reference-maps .rb-ref-tile[data-current]{outline:1px solid Highlight;outline-offset:0}
  .rb-reference-maps .rb-ref-tile:focus-visible{border:1px dashed ButtonText;outline-offset:-2px}
}
@container (min-width:380px){
  .rb-reference-layout{--rb-selection-width:2px}
  .rb-periodic-grid,.rb-nuclide-grid{gap:2px}
  .rb-reference-maps .rb-nuclide-tile{flex-direction:row}
  .rb-nuclide-mass{transform:translateY(-.27em)}
  .rb-nuclide-grid{--rb-nuclide-height:19px}
  .rb-reference-maps .rb-help-tip{inset-inline-start:calc(100% + 8px);inset-block:-8px auto;inline-size:min(235px,calc(100cqi - 152px))}
}
@container (max-width:290px){
  .rb-periodic-grid{column-gap:.65px}
  .rb-periodic-tile{letter-spacing:-.04em}
}
@media (max-height:700px){
  .rb-reference-layout{gap:12px}
  .rb-reference-maps .rb-nuclide-tile{row-gap:0}
}
@container rb-builder (width >= 550px){
  .rb-reference-layout:has(.rb-nuclide-grid[hidden]){align-content:center;gap:clamp(20px,5cqi,32px)}
  .rb-reference-layout:has(.rb-nuclide-grid[hidden]) .rb-periodic-grid{--rb-periodic-height:clamp(22px,min(7cqi,4.4svh),42px);margin-top:6px}
}
@container rb-builder (width < 550px){
  .rb-periodic-grid{--rb-periodic-height:clamp(20px,5cqi,27px)}
  .rb-nuclide-grid{--rb-nuclide-height:clamp(24px,6cqi,30px)}
}
</style>`;

export const builderReferenceMapsHtml = `${styles}
<div class="rb-reference-maps">
  <div class="rb-reference-layout">
    <figure aria-labelledby="rb-periodic-title">
      <figcaption id="rb-periodic-title"><strong>Periodesystemet</strong></figcaption>
      <div class="rb-periodic-grid">${periodicTiles}${detachedRanges}</div>
    </figure>
    <figure aria-labelledby="rb-nuclide-map-title">
      <figcaption>
        <span class="rb-help-wrap">
          <button type="button" class="rb-map-toggle" id="rb-nuclide-map-title" aria-expanded="false" aria-controls="rb-nuclide-chart" aria-describedby="ra-map-help">Nuklidekartet</button>
          <span id="ra-map-help" class="rb-help-tip" role="tooltip">Nuklidekartet viser kjente isotoper. Hver rute har et bestemt antall protoner og nøytroner. Her ser du et utsnitt med lette kjerner.</span>
        </span>
      </figcaption>
      <div class="rb-nuclide-grid" id="rb-nuclide-chart" hidden>
        <span class="rb-axis-label rb-axis-protons">Protoner</span>${zTicks}${nTicks}${nuclideTiles}
        <span class="rb-axis-label rb-axis-neutrons">Nøytroner</span>
      </div>
    </figure>
  </div>
</div>`;

export function mountBuilderReferences(root, {selectIsotope,selectElement} = {}) {
  const maps = root.querySelector('.rb-reference-maps');
  const toggle = maps.querySelector('#rb-nuclide-map-title');
  const chart = maps.querySelector('#rb-nuclide-chart');
  toggle.addEventListener('click',()=>{
    chart.hidden = !chart.hidden;
    toggle.setAttribute('aria-expanded',String(!chart.hidden));
    if (!chart.hidden) chart.scrollIntoView?.({block:'nearest',behavior:'instant'});
  });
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

  function setMarked(node, current) {
    if (!node) return;
    if (current) node.setAttribute('data-current','');
    else node.removeAttribute('data-current');
    if (node.tagName==='BUTTON') node.setAttribute('aria-pressed',String(current));
  }

  function update({z,n}) {
    setMarked(markedElement,false);
    markedElement = periodic.get(String(z));
    setMarked(markedElement,true);
    setMarked(markedNucleus,false);
    markedNucleus = nuclei.get(isotopeKey(z,n));
    setMarked(markedNucleus,true);
  }

  return {update};
}
