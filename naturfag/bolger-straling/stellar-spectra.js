import {getElementEmissionLines, elementSpectraMeta} from './element-spectra-data.js?v=20261116-layout2';
import {wavelengthColor} from './element-spectra.js?v=20261129-gassfarge';
import {observedLightWavelength} from './light-doppler.js?v=20261125-wave-models';
import {solarAbsorptionAt, solarSpectrum} from './solar-spectrum-data.js?v=20261129-stjernelys';

const visible = [380,780];
const fullTicks = [400,450,500,550,600,650,700,750];
const maximumSpeed = 1500;
const format = (value,digits=0) => value.toLocaleString('nb-NO',{minimumFractionDigits:digits,maximumFractionDigits:digits});
const pos = (value,[left,right]) => 100*(value-left)/(right-left);
const clamp = (value,low,high) => Math.max(low,Math.min(high,value));

function laboratoryLines(element, targets, stage='I') {
  const lines = getElementEmissionLines(element,stage);
  return targets.map(target => lines.find(line => line[2]===0 && Math.abs(line[0]-target)<.007)[0]);
}

const hydrogen = laboratoryLines(1,[410.174,434.046,486.136,656.285]);
const helium = laboratoryLines(2,[402.62,447.148,501.568,587.561,667.815]);
const references = [
  {symbol:'H',name:'Hydrogen',lines:hydrogen},
  {symbol:'Na',name:'Natrium',lines:laboratoryLines(11,[588.995,589.592])},
  {symbol:'Mg',name:'Magnesium',lines:laboratoryLines(12,[516.732,517.268,518.360])},
  {symbol:'Ca',name:'Kalsium',label:'Kalsium · ioner',lines:laboratoryLines(20,[393.366,396.847],'II')},
  {symbol:'Fe',name:'Jern',lines:laboratoryLines(26,[404.581,438.354,440.475,495.760,527.036])},
];
const gradient = stops => `linear-gradient(90deg,${stops.map(([color,percentage])=>`${color} ${percentage}%`).join(',')})`;
const visibleGradient = gradient(Array.from({length:101},(_,i)=>[wavelengthColor(380+4*i),i]));

function tickMarks(ticks,domain) {
  return ticks.map(nm=>`<span style="left:${pos(nm,domain)}%">${format(nm)}</span>`).join('');
}

const styles = `<style>
.topic-page .stellar-spectra{--spectrum-dark:#121626;max-width:none;padding:clamp(12px,2.3vw,25px);display:grid;gap:14px}
.stellar-spectra [hidden]{display:none!important}
.stellar-spectra .ss-header{display:flex;justify-content:space-between;align-items:end;gap:10px;flex-wrap:wrap}
.stellar-spectra h3,.stellar-spectra h4,.stellar-spectra p{margin:0}
.stellar-spectra h3{font-size:clamp(16px,1.6vw,20px);line-height:1.22;letter-spacing:-.01em}
.stellar-spectra .ss-quiet{color:var(--muted);font-size:.8rem}
.stellar-spectra .ss-rows{display:grid;gap:11px;min-width:0}
.stellar-spectra .ss-row{min-width:0;display:grid;gap:4px}
.stellar-spectra .ss-row h4{font-size:.83rem;line-height:1.25}
.stellar-spectra .ss-primary h4{font-size:.91rem}
.stellar-spectra .ss-band{position:relative;overflow:hidden;border-radius:5px;min-width:0;height:29px;background:var(--spectrum-dark);box-shadow:inset 0 0 0 1px #16232933}
.stellar-spectra .ss-primary .ss-band{height:clamp(44px,8vw,72px)}
.stellar-spectra .ss-absorption{background:${visibleGradient}}
.stellar-spectra canvas{display:block;width:100%;height:100%}
.stellar-spectra .ss-emission,.stellar-spectra .ss-dark{position:absolute;top:0;bottom:0;left:var(--line-x);width:2px;transform:translateX(-50%)}
.stellar-spectra .ss-emission{background:var(--line-light);box-shadow:0 0 7px var(--line-light)}
.stellar-spectra .ss-dark{background:#080d1c;width:2.5px}
.stellar-spectra .ss-axis{position:relative;height:23px;margin-top:-4px;color:var(--muted);font-size:.69rem;white-space:nowrap}
.stellar-spectra .ss-axis>span{position:absolute;top:0;transform:translateX(-50%);text-align:center}
.stellar-spectra .ss-axis>span::before{content:"";display:block;width:1px;height:4px;margin:0 auto 1px;background:currentColor}
.stellar-spectra .ss-axis>span[style*="left:0%"]{transform:none}
.stellar-spectra .ss-axis>span[style*="left:100%"]{transform:translateX(-100%)}
.stellar-spectra .ss-axis-caption{text-align:right;color:var(--muted);font-size:.73rem;margin-top:-13px}
.stellar-spectra fieldset{min-width:0;border:0;padding:0;margin:0}
.stellar-spectra legend,.stellar-spectra .ss-control-label{font-size:.8rem;font-weight:700;margin-bottom:5px}
.stellar-spectra .ss-choices{display:flex;flex-wrap:wrap;gap:5px}
.stellar-spectra .ss-chip{display:inline-flex;align-items:center;gap:5px;padding:5px 8px;background:var(--surface);border:1px solid var(--line);border-radius:7px;line-height:1.2;cursor:pointer;font-size:.8rem}
.stellar-spectra .ss-chip:has(input:checked){border-color:var(--green);background:var(--green-soft);color:var(--ink)}
.stellar-spectra .ss-chip input{margin:0;accent-color:var(--green)}
.stellar-spectra .ss-controls{display:flex;align-items:end;justify-content:space-between;flex-wrap:wrap;gap:12px 18px;padding-top:12px;border-top:1px solid var(--line)}
.stellar-spectra .ss-focus{min-width:0;display:flex;align-items:end;gap:5px}
.stellar-spectra .ss-focus label,.stellar-spectra .ss-element{display:grid;min-width:0;gap:3px}
.stellar-spectra select,.stellar-spectra button{font:inherit;font-size:.8rem;line-height:1.15;padding:7px 8px;border:1px solid var(--line);border-radius:6px;background:var(--surface);color:var(--ink);margin:0}
.stellar-spectra select{width:100%;max-width:18rem}
.stellar-spectra #ss-reset{white-space:nowrap}
.stellar-spectra .ss-guide{position:absolute;inset:0 auto 0 var(--ss-cursor);width:2px;transform:translateX(-50%);pointer-events:none;background:linear-gradient(#fcf9ec 5px,transparent 5px calc(100% - 5px),#fcf9ec calc(100% - 5px));filter:drop-shadow(0 0 1px #0b0d15);z-index:1}
.stellar-spectra .ss-cursor-output{border-radius:5px;padding:3px 7px;background:var(--green-soft);color:var(--green);font-weight:700;font-size:.76rem;white-space:nowrap}
.stellar-spectra details{margin:0;color:var(--muted);font-size:.75rem}
.stellar-spectra details summary{color:var(--green);width:fit-content;cursor:pointer}
.stellar-spectra details p{margin-top:6px;line-height:1.5}
.stellar-spectra .ss-doppler-content{display:grid;grid-template-columns:minmax(0,2fr) minmax(175px,1fr);gap:clamp(12px,2vw,22px)}
.stellar-spectra .ss-doppler-focus{display:grid;gap:8px;align-content:start;min-width:0;border-left:1px solid var(--line);padding-left:clamp(10px,1.8vw,20px)}
.stellar-spectra .ss-doppler-focus h4{font-size:.9rem;line-height:1.25}
.stellar-spectra .ss-doppler-focus .ss-row h4{font-size:.72rem;font-weight:600;color:var(--muted)}
.stellar-spectra .ss-speed-controls{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:10px 24px;align-items:center;border-top:1px solid var(--line);padding-top:13px}
.stellar-spectra .ss-speed-controls input[type=range]{width:100%;margin:2px 0 0;min-height:27px}
.stellar-spectra .ss-velocity-label{display:flex;justify-content:space-between;gap:6px;align-items:baseline;flex-wrap:wrap;font-weight:700;font-size:.83rem}
.stellar-spectra #ce-shift-value{color:var(--green);font-variant-numeric:tabular-nums}
#ss-motion{--ss-blue:#15529b;--ss-red:#a53534}
body.dark #ss-motion,[data-theme=dark] #ss-motion{--ss-blue:#96cdff;--ss-red:#ffaca9}
#ss-motion .ss-speed-ticks{display:grid;grid-template-columns:minmax(0,1fr) auto minmax(0,1fr);align-items:center;gap:5px}
#ss-motion .ss-speed-side{display:grid;gap:3px;justify-content:start;padding:5px 7px;border:1px solid transparent;border-radius:8px;line-height:1.16;
  background:color-mix(in srgb,var(--ss-shift-ink) 7%,var(--surface));color:var(--ss-shift-ink)}
#ss-motion .ss-speed-side[data-ss-motion-side=blue]{--ss-shift-ink:var(--ss-blue)}
#ss-motion .ss-speed-side[data-ss-motion-side=red]{--ss-shift-ink:var(--ss-red);justify-content:end;text-align:right}
#ss-motion .ss-speed-side b{font-size:clamp(1.04rem,2.2vw,1.38rem)}
#ss-motion .ss-speed-side strong{font-size:clamp(.9rem,1.85vw,1.22rem);font-weight:760;letter-spacing:-.02em}
#ss-motion[data-shift=blue] [data-ss-motion-side=blue],#ss-motion[data-shift=red] [data-ss-motion-side=red]{
  background:color-mix(in srgb,var(--ss-shift-ink) 16%,var(--surface));border-color:var(--ss-shift-ink)}
#ss-motion #ss-doppler-reset{min-height:34px;padding:3px 5px;background:none;color:var(--green);
  text-decoration:underline;text-underline-offset:2px;white-space:nowrap}
#ss-motion #ss-doppler-direction{max-width:100%;padding:4px 8px;border-radius:6px;background:var(--bg);font-weight:730;font-size:.9rem}
#ss-motion #ss-doppler-direction[data-shift=blue]{color:var(--ss-blue);background:color-mix(in srgb,var(--ss-blue) 10%,var(--surface))}
#ss-motion #ss-doppler-direction[data-shift=red]{color:var(--ss-red);background:color-mix(in srgb,var(--ss-red) 10%,var(--surface))}
@media(max-width:700px){
  .stellar-spectra .ss-doppler-content{grid-template-columns:minmax(0,1fr)}
  .stellar-spectra .ss-doppler-focus{border-left:0;border-top:1px solid var(--line);padding:9px 0 0}
  .stellar-spectra .ss-speed-controls{grid-template-columns:minmax(0,1fr)}
  .stellar-spectra .ss-element{grid-row:1;max-width:15rem}
}
@media(max-width:430px){
  .stellar-spectra .ss-axis>span:nth-child(even){visibility:hidden}
  #ss-motion .ss-speed-side{padding-inline:3px}
}
</style>`;

export const solarSpectraHtml = `${styles}<div class="model stellar-spectra" id="ss-solar" data-model-layout="custom" data-no-animation-controls>
  <div class="ss-header"><h3>Solspekteret</h3><span class="ss-cursor-output" id="ss-cursor-value">380–780 nm</span></div>
  <div class="ss-rows" id="ss-solar-plot" data-model-visual>
    <div class="ss-row ss-primary">
      <h4>Absorpsjon · lyset fra sola</h4>
      <div class="ss-band ss-absorption" data-ss-cursor>
        <canvas id="ss-solar-image" width="1800" height="1" role="img" aria-label="Målt solspekter med mørke absorpsjonslinjer"></canvas>
        <span class="ss-guide" data-ss-guide hidden aria-hidden="true"></span>
      </div>
    </div>
    ${references.map(({symbol,name,label,lines},i)=>`<div class="ss-row" data-ss-element="${symbol}" ${i?'hidden':''}>
      <h4>${label||name} (${symbol}${symbol==='Ca'?'<sup>+</sup>':''}) · emisjon i laboratoriet</h4>
      <div class="ss-band" data-ss-cursor role="img" aria-label="${name}. Emisjonslinjer ved ${lines.map(nm=>format(nm,2)).join(' og ')} nanometer.">
        <span class="ss-guide" data-ss-guide hidden aria-hidden="true"></span>
        ${lines.map(nm=>`<span class="ss-emission" data-ss-nm="${nm}" style="--line-x:${pos(nm,visible)}%;--line-light:${wavelengthColor(nm)}" title="${format(nm,2)} nm"></span>`).join('')}
      </div>
    </div>`).join('')}
    <div class="ss-axis" id="ss-solar-axis" aria-hidden="true">${tickMarks(fullTicks,visible)}</div>
    <p class="ss-axis-caption">Bølgelengde (nm)</p>
  </div>
  <div class="ss-controls">
    <fieldset><legend>Åpne referansespektre</legend>
      <div class="ss-choices">${references.map(({symbol,name},i)=>`<label class="ss-chip"><input type="checkbox" data-ss-reference value="${symbol}" ${i?'':'checked'}> ${name}</label>`).join('')}</div>
    </fieldset>
    <div class="ss-focus"><label for="ss-focus"><span class="ss-control-label">Se en linje på nært hold</span>
      <select id="ss-focus"><option value="">Velg bølgelengde</option></select></label><button type="button" id="ss-reset" hidden>Vis alt</button>
    </div>
  </div>
  <details><summary>Målinger og utvalg av linjer</summary>
    <p>Utvalgte laboratorielinjer fra <a href="${elementSpectraMeta.source}" target="_blank" rel="noopener">NIST</a>. Solspekteret bygger på <a href="${solarSpectrum.sourceURL}" target="_blank" rel="noopener">${solarSpectrum.sourceLabel}</a>. Fargen følger bølgelengden, og mørkere linjer viser sterkere absorpsjon. Noen linjer, blant annet oksygenbånd ved 687 og 760 nm, oppstår i jordas atmosfære.</p>
  </details>
</div>`;

function paintSolar(canvas,domain) {
  const context = canvas.getContext('2d');
  if (!context) return;
  const width = canvas.width;
  const image = context.createImageData(width,1);
  const pixelStep = (domain[1]-domain[0])/width;
  const sampleCount = Math.max(1,Math.ceil(pixelStep/solarSpectrum.stepNM));
  for (let x=0;x<width;x++) {
    const nm = domain[0] + (x+.5)*pixelStep;
    const rgb = wavelengthColor(nm).slice(4,-1).split(',').map(Number);
    let depth = 0;
    let peakDepth = 0;
    for (let i=0;i<sampleCount;i++) {
      const measured = solarAbsorptionAt(nm+pixelStep*((i+.5)/sampleCount-.5));
      depth += measured/sampleCount;
      peakDepth = Math.max(measured,peakDepth);
    }
    const amplitude = 1-Math.min(.96,(.7*depth+.3*peakDepth)*1.16);
    for (let c=0;c<3;c++) image.data[4*x+c]=(10+rgb[c]*.93)*amplitude;
    image.data[4*x+3]=255;
  }
  context.putImageData(image,0,0);
}

export function mountSolarSpectra(root) {
  const model = root.querySelector('#ss-solar');
  if (!model) return;
  const get = id => model.querySelector('#'+id);
  const canvas = get('ss-solar-image');
  const axis = get('ss-solar-axis');
  const readout = get('ss-cursor-value');
  const focus = get('ss-focus');
  const reset = get('ss-reset');
  const checks = [...model.querySelectorAll('[data-ss-reference]')];
  const guides = [...model.querySelectorAll('[data-ss-guide]')];
  const tracks = [...model.querySelectorAll('[data-ss-cursor]')];
  const rows = references.map(ref => ({
    ...ref,
    check:checks.find(check=>check.value===ref.symbol),
    row:model.querySelector(`[data-ss-element="${ref.symbol}"]`)
  }));
  let domain = visible;
  let focusNm = 0;

  function cursor(nm) {
    readout.textContent = nm===null?'380–780 nm':`${format(nm,2)} nm`;
    guides.forEach(guide=>{guide.hidden=nm===null;});
    if (nm!==null) model.style.setProperty('--ss-cursor',`${pos(nm,domain)}%`);
  }

  function render(){
    for (const {row,check} of rows){
      row.hidden = !check.checked;
      for (const line of row.querySelectorAll('[data-ss-nm]')){
        const x=pos(Number(line.getAttribute('data-ss-nm')),domain);
        line.hidden=x<0||x>100;
        line.style.setProperty('--line-x',`${x}%`);
      }
    }
    const ticks = domain===visible?fullTicks:Array.from({length:9},(_,i)=>Math.ceil(domain[0])+i).filter(nm=>nm<=domain[1]);
    axis.innerHTML=tickMarks(ticks,domain);
    paintSolar(canvas,domain);
    model.setAttribute('data-ss-view',focusNm?'detail':'full');
    reset.hidden=!focusNm;
    cursor(focusNm||null);
  }

  function changeReferences() {
    const active=rows.filter(({check})=>check.checked);
    if(focusNm&&!active.some(({lines})=>lines.includes(focusNm))){
      focusNm=0;
      domain=visible;
    }
    focus.innerHTML='<option value="">Velg bølgelengde</option>'+active.map(({name,lines})=>
      `<optgroup label="${name}">${lines.map(nm=>`<option value="${nm}">${format(nm,2)} nm</option>`).join('')}</optgroup>`
    ).join('');
    focus.disabled=!active.length;
    focus.value=focusNm?String(focusNm):'';
    render();
  }

  function zoom(){
    focusNm=Number(focus.value);
    const left=clamp(focusNm-4,visible[0],visible[1]-8);
    domain=focusNm?[left,left+8]:visible;
    render();
  }

  function showAll(){focus.value='';zoom();focus.focus();}
  function point(event){
    if(event.type==='pointermove'&&event.pointerType==='touch') return;
    const bounds=event.currentTarget.getBoundingClientRect();
    cursor(domain[0]+clamp((event.clientX-bounds.left)/bounds.width,0,1)*(domain[1]-domain[0]));
  }
  function restoreCursor(){cursor(focusNm||null);}
  for (const check of checks) check.addEventListener('change',changeReferences);
  focus.addEventListener('change',zoom);
  reset.addEventListener('click',showAll);
  for (const track of tracks){
    track.addEventListener('pointermove',point);
    track.addEventListener('pointerleave',restoreCursor);
    track.addEventListener('click',point);
  }
  changeReferences();
  return ()=>{
    for (const check of checks) check.removeEventListener('change',changeReferences);
    focus.removeEventListener('change',zoom);
    reset.removeEventListener('click',showAll);
    for (const track of tracks){
      track.removeEventListener('pointermove',point);
      track.removeEventListener('pointerleave',restoreCursor);
      track.removeEventListener('click',point);
    }
  };
}

function darkLines(lines,domain,key){
  return lines.map(wavelength=>{
    const x=pos(wavelength,domain);
    return `<span class="ss-dark" data-ss-${key}="${wavelength}" style="--line-x:${x}%" ${x<0||x>100?'hidden':''} title="${format(wavelength,2)} nm"></span>`;
  }).join('');
}

const dopplerTrack = (id,label) => `<div class="ss-row"><h4>${label}</h4><div class="ss-band ss-absorption" id="${id}" role="img" aria-label="${label}"></div></div>`;

export const stellarMotionHtml = `<div class="model stellar-spectra" id="ss-motion" data-model-layout="custom" data-no-animation-controls>
  <div class="ss-header"><h3>Samme linjer, nye bølgelengder</h3><span class="ss-quiet" id="ss-doppler-direction" role="status">Ingen forskyvning</span></div>
  <div class="ss-doppler-content" id="ce-lines" data-model-visual>
    <div class="ss-rows">
      ${dopplerTrack('ss-doppler-lab','Referanse i laboratoriet')}
      ${dopplerTrack('ss-doppler-seen','Målt fra stjerna')}
      <div class="ss-axis" aria-hidden="true">${tickMarks(fullTicks,visible)}</div><p class="ss-axis-caption">Bølgelengde (nm)</p>
    </div>
    <div class="ss-doppler-focus">
      <h4>Nærbilde av én linje</h4>
      ${dopplerTrack('ss-doppler-close-lab','I laboratoriet')}
      ${dopplerTrack('ss-doppler-close-seen','Fra stjerna')}
      <div class="ss-quiet" id="ss-doppler-line-value"></div>
    </div>
  </div>
  <div class="ss-speed-controls">
    <div>
      <div class="ss-velocity-label"><label for="ce-shift">Stjernas fart</label><output id="ce-shift-value" for="ce-shift">0 km/s</output></div>
      <input id="ce-shift" type="range" min="-${maximumSpeed}" max="${maximumSpeed}" value="0" step="25" aria-describedby="ss-speed-ticks">
      <div class="ss-speed-ticks" id="ss-speed-ticks">
        <span class="ss-speed-side" data-ss-motion-side="blue"><b>Mot oss</b><strong>Blåforskyvning</strong></span>
        <button type="button" id="ss-doppler-reset" aria-label="Sett farten til 0 km/s">0 km/s</button>
        <span class="ss-speed-side" data-ss-motion-side="red"><b>Fra oss</b><strong>Rødforskyvning</strong></span>
      </div>
    </div>
    <label class="ss-element" for="ce-element"><span class="ss-control-label">Grunnstoff</span><select id="ce-element"><option value="hydrogen">Hydrogen</option><option value="helium">Helium</option></select></label>
  </div>
</div>`;

export function mountStellarMotion(root) {
  const model = root.querySelector('#ss-motion');
  if (!model) return;
  const get = id => model.querySelector('#'+id);
  const speed = get('ce-shift');
  const speedValue = get('ce-shift-value');
  const element = get('ce-element');
  const reset = get('ss-doppler-reset');
  const direction = get('ss-doppler-direction');
  const lineValue = get('ss-doppler-line-value');
  const lab = get('ss-doppler-lab');
  const seen = get('ss-doppler-seen');
  const closeLab = get('ss-doppler-close-lab');
  const closeSeen = get('ss-doppler-close-seen');

  function update(){
    const velocity=Number(speed.value);
    const shifting=velocity!==0;
    const approaching=velocity<0;
    const isHydrogen=element.value==='hydrogen';
    const lines=isHydrogen?hydrogen:helium;
    const reference=lines[2];
    const observed=observedLightWavelength(reference,velocity);
    const near=[reference-3,reference+3];
    const background=gradient(near.map((nm,i)=>[wavelengthColor(nm),i*100]));
    closeLab.style.background=background;
    closeSeen.style.background=background;
    lab.innerHTML=darkLines(lines,visible,'ref-line');
    seen.innerHTML=darkLines(lines.map(nm=>observedLightWavelength(nm,velocity)),visible,'seen-line');
    closeLab.innerHTML=darkLines([reference],near,'ref-line');
    closeSeen.innerHTML=darkLines([observed],near,'seen-line');
    const velocityText=shifting?`${format(Math.abs(velocity))} km/s ${approaching?'mot oss':'fra oss'}`:'0 km/s';
    speedValue.textContent=velocityText;
    speed.setAttribute('aria-valuetext',velocityText);
    direction.textContent=shifting?(approaching?'Blåforskyvning · kortere bølgelengder':'Rødforskyvning · lengre bølgelengder'):'Ingen forskyvning';
    const shift=shifting?(approaching?'blue':'red'):'none';
    direction.setAttribute('data-shift',shift);
    model.setAttribute('data-shift',shift);
    const rangeText=`${format(reference,2)} nm → ${format(observed,2)} nm`;
    lineValue.textContent=rangeText;
  }

  function zero(){speed.value='0';update();}
  speed.addEventListener('input',update);
  element.addEventListener('change',update);
  reset.addEventListener('click',zero);
  update();
  return ()=>{
    speed.removeEventListener('input',update);
    element.removeEventListener('change',update);
    reset.removeEventListener('click',zero);
  };
}
