import {elementSpectraData, elementSpectraMeta, getElementEmissionLines} from './element-spectra-data.js?v=20261116-layout2';
export {elementSpectraMeta, getElementEmissionLines} from './element-spectra-data.js?v=20261116-layout2';

const hasTable=z=>elementSpectraData.some(row=>row.z===z);
const symbols='H He Li Be B C N O F Ne Na Mg Al Si P S Cl Ar K Ca Sc Ti V Cr Mn Fe Co Ni Cu Zn Ga Ge As Se Br Kr Rb Sr Y Zr Nb Mo Tc Ru Rh Pd Ag Cd In Sn Sb Te I Xe Cs Ba La Ce Pr Nd Pm Sm Eu Gd Tb Dy Ho Er Tm Yb Lu Hf Ta W Re Os Ir Pt Au Hg Tl Pb Bi Po At Rn Fr Ra Ac Th Pa U Np Pu Am Cm Bk Cf Es Fm Md No Lr Rf Db Sg Bh Hs Mt Ds Rg Cn Nh Fl Mc Lv Ts Og'.split(' ');
const names='hydrogen helium litium beryllium bor karbon nitrogen oksygen fluor neon natrium magnesium aluminium silisium fosfor svovel klor argon kalium kalsium scandium titan vanadium krom mangan jern kobolt nikkel kobber sink gallium germanium arsen selen brom krypton rubidium strontium yttrium zirkonium niob molybden technetium ruthenium rhodium palladium sølv kadmium indium tinn antimon tellur jod xenon cesium barium lantan cerium praseodym neodym prometium samarium europium gadolinium terbium dysprosium holmium erbium thulium ytterbium lutetium hafnium tantal wolfram rhenium osmium iridium platina gull kvikksølv thallium bly vismut polonium astat radon francium radium actinium thorium protactinium uran neptunium plutonium americium curium berkelium californium einsteinium fermium mendelevium nobelium lawrencium rutherfordium dubnium seaborgium bohrium hassium meitnerium darmstadtium røntgenium copernicium nihonium flerovium moscovium livermorium tenness oganesson'.split(' ');

export function getElementPlacement(z){
  if(!Number.isInteger(z)||z<1||z>118)return null;
  if(z<=2)return {row:1,col:z===1?1:18};
  if(z<=10)return {row:2,col:z<=4?z-2:z+8};
  if(z<=18)return {row:3,col:z<=12?z-10:z};
  if(z<=36)return {row:4,col:z-18};
  if(z<=54)return {row:5,col:z-36};
  if(z<=56)return {row:6,col:z-54};
  if(z<=71)return {row:9,col:z-54};
  if(z<=86)return {row:6,col:z-68};
  if(z<=88)return {row:7,col:z-86};
  if(z<=103)return {row:10,col:z-86};
  return {row:7,col:z-100};
}

export const spectralElements=Object.freeze(symbols.map((symbol,i)=>Object.freeze({
  z:i+1,symbol,name:names[i],...getElementPlacement(i+1)
})));

export function wavelengthColor(nm){
  let r=0,g=0,b=0;
  if(nm>=380&&nm<440){r=(440-nm)/60;b=1;}
  else if(nm<490&&nm>=440){g=(nm-440)/50;b=1;}
  else if(nm<510&&nm>=490){g=1;b=(510-nm)/20;}
  else if(nm<580&&nm>=510){r=(nm-510)/70;g=1;}
  else if(nm<645&&nm>=580){r=1;g=(645-nm)/65;}
  else if(nm<=780&&nm>=645)r=1;
  const edge=nm<420?.45+.55*(nm-380)/40:nm>700?.45+.55*(780-nm)/80:1;
  const channel=v=>Math.round(255*Math.pow(Math.max(0,Math.min(1,v*Math.max(0,edge))),.8));
  return `rgb(${channel(r)},${channel(g)},${channel(b)})`;
}

const number=(value,digits=2)=>Number(value).toLocaleString('nb-NO',{maximumFractionDigits:digits,minimumFractionDigits:digits});

export function renderEmissionSpectrum(lines,{small=false,label='Emisjonsspekter',stretch=false,strokeWidth=small?1.4:2}={}){
  const width=small?100:1000,height=small?100:188,left=small?0:46,right=small?100:964,top=small?0:14,bottom=small?100:117;
  const max=Math.max(1,...lines.map(x=>x[1]));
  const path=lines.map(([nm,intensity])=>{
    const x=left+(nm-380)/400*(right-left),opacity=.5+.5*Math.sqrt(Math.max(0,intensity)/max),color=wavelengthColor(nm);
    return `<line x1="${x.toFixed(3)}" x2="${x.toFixed(3)}" y1="${top}" y2="${bottom}" stroke="${color}" stroke-width="${strokeWidth}"${stretch?' vector-effect="non-scaling-stroke"':''} opacity="${opacity.toFixed(3)}"><title>${number(nm,3)} nm</title></line>`;
  }).join('');
  const ticks=small?'':[380,400,450,500,550,600,650,700,750,780].map(nm=>{
    const x=left+(nm-380)/400*(right-left);return `<path d="M${x} 124v7" stroke="#a5b2c1"/><text x="${x}" y="149" text-anchor="middle" fill="#dce5ef" font-size="15">${nm}</text>`;
  }).join('');
  return `<svg viewBox="0 0 ${width} ${height}"${stretch?' preserveAspectRatio="none"':''} ${small?'aria-hidden="true" focusable="false"':`role="img" aria-label="${label}"`}><rect width="${width}" height="${height}" fill="#030508"/>${path}${small?'':`${ticks}<text x="500" y="177" text-anchor="middle" fill="#dce5ef" font-size="15">Bølgelengde λ (nm)</text>`}</svg>`;
}

function lineCount(lines) {
  return `${lines.length} ${lines.length===1?'synlig linje':'synlige linjer'} i NIST-utvalget`;
}

function tableMarkup() {
  return spectralElements.map(element=>{
    const lines=getElementEmissionLines(element.z), available=hasTable(element.z);
    const description=available ? lineCount(lines) : 'ingen tabell i NIST-utvalget';
    return `<button type="button" class="es-tile${lines.length?'':' es-empty'}${available?'':' es-missing'}"
      data-es-z="${element.z}" style="grid-column:${element.col};grid-row:${element.row}"
      aria-pressed="false" tabindex="${element.z===1?0:-1}" aria-controls="es-viewer"
      aria-label="${element.name} (${element.symbol}), atomnummer ${element.z}, ${description}" title="${element.name}"><span class="es-swatch">${renderEmissionSpectrum(lines,{small:true,stretch:true,strokeWidth:.85})}</span></button>`;
  }).join('');
}

// Keep the selected spectrum wide without shrinking its axis labels on narrow screens.
function renderSelectedSpectrum(lines,label) {
  return `<div class="es-spectrum-preview" role="img" aria-label="${label}">
    <div class="es-spectrum-area">${renderEmissionSpectrum(lines,{small:true,stretch:true,strokeWidth:2})}</div>
    <div class="es-spectrum-axis" aria-hidden="true"><span style="left:0">380</span><span style="left:17.5%">450</span><span style="left:42.5%">550</span><span style="left:67.5%">650</span><span style="left:100%">780 nm</span></div>
  </div>`;
}

const styles=`<style>
.topic-page #es-model { max-width:none; margin:12px 0; padding:12px; container-type:inline-size }
#es-model .es-periodic-scroll { min-width:0; overflow-x:auto; padding:3px; overscroll-behavior-inline:contain }
#es-model .es-periodic {
  display:grid; width:100%; min-width:640px; height:clamp(284px,38vw,472px);
  grid-template-columns:repeat(18,minmax(0,1fr)); grid-template-rows:repeat(7,1fr) 6px repeat(2,1fr); gap:3px;
}
#es-model .es-tile {
  position:relative; display:block; min-width:0; min-height:0; margin:0; padding:0; overflow:hidden;
  border:1px solid #485163; border-radius:3px; background:#030508; cursor:pointer;
}
#es-model .es-swatch { position:absolute; inset:0; pointer-events:none }
#es-model .es-swatch svg, #es-model .es-spectrum-area svg { display:block; width:100%; height:100%; max-height:none }
#es-model .es-tile:hover { border-color:#bcd5ed }
#es-model .es-tile[aria-pressed=true] { outline:2px solid #8dc7f4; outline-offset:-2px; border-color:#8dc7f4 }
#es-model .es-tile:focus-visible { outline:2px solid #f1c75a; outline-offset:0; z-index:2 }
#es-model .es-scroll-note, #es-model .es-data-legend { margin:5px 3px 0; color:var(--muted,#52685f); font-size:11px; line-height:1.45 }
#es-model .es-scroll-note { display:none }
@container (max-width:646px) { #es-model .es-scroll-note { display:block } }
#es-model .es-viewer { min-width:0; margin:12px 3px 0; padding-top:10px; border-top:1px solid var(--line,#d0dae4) }
#es-model .es-viewer h3 { margin:0 0 5px; font-size:14px; line-height:1.25 }
#es-model .es-spectrum-preview { padding:6px 8px 0; border-radius:6px; overflow:hidden; background:#030508 }
#es-model .es-spectrum-area { height:clamp(54px,10dvh,92px) }
#es-model .es-spectrum-axis {
  position:relative; height:21px; margin-top:3px; color:#dce5ef; font-size:10px;
  line-height:16px; font-variant-numeric:tabular-nums;
}
#es-model .es-spectrum-axis span { position:absolute; transform:translateX(-50%); white-space:nowrap }
#es-model .es-spectrum-axis span:first-child { transform:none }
#es-model .es-spectrum-axis span:last-child { transform:translateX(-100%) }
#es-model .es-viewer-footer { display:flex; flex-wrap:wrap; justify-content:space-between; align-items:center; gap:7px 14px; margin-top:7px }
#es-model .es-status { margin:0; font-size:11px; line-height:1.4 }
#es-model .es-info-open, .es-info-dialog .es-close {
  padding:5px 9px; min-height:30px; border:1px solid var(--line,#d0dae4); border-radius:6px;
  background:var(--surface,#fff); color:var(--ink,#17233b); font-size:11px; white-space:nowrap;
}
.es-info-dialog {
  width:min(680px,94vw); max-height:90dvh; margin:auto; padding:16px 20px; overflow:auto; box-sizing:border-box;
  border:1px solid var(--line,#d0dae4); border-radius:13px; background:var(--surface,#fff);
  color:var(--ink,#17233b); box-shadow:0 25px 100px #0008;
}
.es-info-dialog::backdrop { background:#07101bcc; backdrop-filter:blur(4px) }
.es-info-dialog .es-header {
  display:flex; align-items:center; justify-content:space-between; gap:10px; min-width:0;
  border-bottom:1px solid var(--line,#d0dae4); padding-bottom:8px;
}
.es-info-dialog h2 { margin:0; font-size:clamp(16px,1.7vw,23px); line-height:1.25 }
.es-info-dialog h3 { margin:16px 0 8px; font-size:14px }
.es-line-values { display:flex; flex-wrap:wrap; gap:6px 16px; margin:8px 0 16px; padding:0; list-style:none; font-size:12px; font-variant-numeric:tabular-nums }
.es-line-values li { min-width:90px }
.es-line-values small { font-size:10px }
.es-notes { padding-top:8px; border-top:1px solid var(--line,#d0dae4); color:var(--muted,#52685f); font-size:11px; line-height:1.5 }
.es-notes p { margin:5px 0 }
.es-notes a { color:var(--blue,#256da7) }
@media(max-width:600px) {
  .topic-page #es-model { padding:8px }
  #es-model .es-periodic { gap:2px }
  .es-info-dialog { padding:12px }
}
</style>`;

export const elementSpectraHtml=`${styles}<div class="model" id="es-model" data-model-layout="custom">
  <div class="es-periodic-scroll"><div id="es-periodic" class="es-periodic" role="group" aria-label="Periodesystem med 118 grunnstoffer. Bruk piltastene mellom rutene.">${tableMarkup()}</div></div>
  <p class="es-scroll-note">Sveip sidelengs for å se hele periodesystemet.</p>
  <p class="es-data-legend">Velg en rute for å forstørre spekteret. Tomme ruter mangler tabell eller synlige linjer i NIST-utvalget.</p>
  <section id="es-viewer" class="es-viewer" aria-labelledby="es-selected-title" hidden>
    <h3 id="es-selected-title"></h3>
    <div id="es-spectrum"></div>
    <div class="es-viewer-footer">
      <p id="es-status" class="es-status" aria-live="polite"></p>
      <button type="button" id="es-info-open" class="es-info-open" aria-haspopup="dialog" aria-controls="es-info-dialog" aria-expanded="false">Bølgelengder og kilde</button>
    </div>
  </section>
</div>
<dialog id="es-info-dialog" class="es-info-dialog" aria-labelledby="es-info-title">
  <header class="es-header"><h2 id="es-info-title">Bølgelengder og datagrunnlag</h2><button type="button" id="es-info-close" class="es-close">Tilbake ×</button></header>
  <h3 id="es-values-summary">Valgte bølgelengder</h3>
  <ul id="es-line-values" class="es-line-values"></ul>
  <footer class="es-notes">
    <p>Vi viser opptil ${elementSpectraMeta.maxLinesPerStage} av NISTs sterke linjer per grunnstoff. Lysstyrken skaleres innenfor hvert spekter. Farger og linjebredde er tilpasset skjermen.</p>
    <p>Bølgelengdene er i luft der NIST oppgir luftverdier.</p>
    <p><a id="es-element-source" href="${elementSpectraMeta.source}" target="_blank" rel="noopener">NIST – sterke linjer for valgt grunnstoff</a> · <a href="${elementSpectraMeta.source}" target="_blank" rel="noopener">NIST Handbook of Basic Atomic Spectroscopic Data</a>. Hentet 16. november 2026.</p>
  </footer>
</dialog>`;
export const elementSpectraMarkup=elementSpectraHtml;

export function mountElementSpectra(root) {
  const find=id=>root.querySelector(`#${id}`);
  const table=find('es-periodic'), viewer=find('es-viewer');
  if(!table||!viewer) return ()=>{};
  const infoDialog=find('es-info-dialog'), infoOpen=find('es-info-open'), infoClose=find('es-info-close');
  const tile=z=>table.querySelector(`[data-es-z="${z}"]`);
  let tabStop=tile(1), selected=null;

  function changeTabStop(button,moveFocus=false) {
    tabStop.tabIndex=-1;
    button.tabIndex=0;
    tabStop=button;
    if(moveFocus) button.focus();
  }

  function showElement(button) {
    const z=Number(button.dataset.esZ), element=spectralElements[z-1];
    const lines=getElementEmissionLines(z), row=elementSpectraData[z-1], count=lineCount(lines);
    selected?.setAttribute('aria-pressed','false');
    selected=button;
    button.setAttribute('aria-pressed','true');
    changeTabStop(button);
    viewer.hidden=false;
    find('es-selected-title').textContent=`${z} · ${element.symbol} – ${element.name}`;
    find('es-spectrum').innerHTML=renderSelectedSpectrum(lines,`${element.name}, ${count}`);
    find('es-status').textContent=lines.length ? `${count}.` : hasTable(z)
      ? 'Ingen sterke synlige linjer i NIST-utvalget.'
      : 'Dette grunnstoffet har ingen tabell i NIST-utvalget. Atomet kan likevel ha spektrallinjer.';
    find('es-line-values').innerHTML=lines.map(([nm,,medium])=>
      `<li>${number(nm,3)} nm${medium===1?' <small>(vakuum)</small>':''}</li>`).join('')||'<li>Ingen linjer i utvalget.</li>';
    find('es-values-summary').textContent=`Bølgelengder for ${element.symbol} (${lines.length})`;
    const source=find('es-element-source');
    source.setAttribute('href',row?.status==='checked'?row.source:elementSpectraMeta.source);
    source.textContent=row?.status==='checked'?`NIST – sterke linjer for ${element.name}`:'NIST – oversikt over grunnstoffer i håndboken';
  }

  function onTile(event) {
    const button=event.target.closest('[data-es-z]');
    if(button&&table.contains(button)) showElement(button);
  }

  function onKeyboard(event) {
    const button=event.target.closest('[data-es-z]');
    if(!button||!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home','End'].includes(event.key)) return;
    event.preventDefault();
    const current=spectralElements[Number(button.dataset.esZ)-1];
    let z=current.z;
    if(event.key==='Home') z=1;
    else if(event.key==='End') z=118;
    else if(event.key==='ArrowRight') z=z===118?1:z+1;
    else if(event.key==='ArrowLeft') z=z===1?118:z-1;
    else {
      const sign=event.key==='ArrowDown'?1:-1;
      const distance=element=>Math.abs(element.row-current.row)*20+Math.abs(element.col-current.col);
      const candidates=spectralElements.filter(element=>(element.row-current.row)*sign>0).sort((a,b)=>distance(a)-distance(b));
      if(candidates.length) z=candidates[0].z;
    }
    changeTabStop(tile(z),true);
  }

  function onInfoClosed() {
    infoOpen.setAttribute('aria-expanded','false');
    infoOpen.focus();
  }
  function closeInfo() {
    if(!infoDialog.open) return;
    if(typeof infoDialog.close==='function') infoDialog.close();
    else {infoDialog.removeAttribute('open');onInfoClosed();}
  }
  function openInfo() {
    if(!infoDialog.open) {
      if(typeof infoDialog.showModal==='function') infoDialog.showModal();
      else infoDialog.setAttribute('open','');
    }
    infoOpen.setAttribute('aria-expanded','true');
    infoClose.focus();
  }
  function cancelInfo(event) { event.preventDefault();closeInfo(); }
  function backdropInfo(event) {
    if(event.target!==infoDialog) return;
    const box=infoDialog.getBoundingClientRect();
    if(event.clientX<box.left||event.clientX>box.right||event.clientY<box.top||event.clientY>box.bottom) closeInfo();
  }

  const listeners=[
    [table,'click',onTile],[table,'keydown',onKeyboard],
    [infoOpen,'click',openInfo],[infoClose,'click',closeInfo],
    [infoDialog,'close',onInfoClosed],[infoDialog,'cancel',cancelInfo],[infoDialog,'click',backdropInfo]
  ];
  for(const [node,event,handler] of listeners) node.addEventListener(event,handler);
  return ()=>{
    for(const [node,event,handler] of listeners) node.removeEventListener(event,handler);
    if(infoDialog.open) {
      if(typeof infoDialog.close==='function') infoDialog.close();
      else infoDialog.removeAttribute('open');
    }
  };
}
