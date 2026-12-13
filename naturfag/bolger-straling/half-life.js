const maxTime = 6;
const sampleSize = 128;
const nucleus = (symbol, mass, protons) => ({id:`${symbol}-${mass}`,symbol,mass,protons});
const alpha = {symbol:'He',mass:4,protons:2,name:'en alfapartikkel'};
const betaMinus = {symbol:'e',mass:0,protons:'−1',name:'et elektron'};
const presets = {
  carbon: {name:'Karbon-14', parent:nucleus('C',14,6), daughter:nucleus('N',14,7), emitted:betaMinus, time:5730, unit:'år', decimals:0},
  radon: {name:'Radon-222', parent:nucleus('Rn',222,86), daughter:nucleus('Po',218,84), emitted:alpha, time:3.82, unit:'døgn', decimals:2},
  uranium: {name:'Uran-238', parent:nucleus('U',238,92), daughter:nucleus('Th',234,90), emitted:alpha, time:4.47, unit:'mrd. år', decimals:2}
};
const steps = Array.from({length:maxTime+1}, (_, index) => index);
const format = (value, decimals) => value.toLocaleString('nb-NO', {maximumFractionDigits:decimals});
const elapsed = (sample, t) => `${format(t*sample.time, sample.decimals)} ${sample.unit}`;
const remaining = t => 2 ** -t;
const nucleusTile = ({id,symbol}) => `<i data-isotope="${id}" aria-hidden="true"><span class="ra-half-symbol">${symbol}</span></i>`;
const nuclide = ({mass,protons,symbol}) => `<span class="ra-half-nuclide"><sup class="ra-half-mass">${mass}</sup><sub class="ra-half-protons">${protons}</sub><span class="ra-half-symbol">${symbol}</span></span>`;

// A fixed ordering spreads the decays across the figure while matching the expected fraction.
const decayOrder = Array.from({length:sampleSize}, (_, index) => index);
let seed = 314159;
for (let index = decayOrder.length-1; index>0; index--) {
  seed = (Math.imul(1664525, seed)+1013904223) >>> 0;
  const swap = Math.floor((seed / 2**32) * (index+1));
  [decayOrder[index], decayOrder[swap]] = [decayOrder[swap], decayOrder[index]];
}

const left = 74, right = 539, top = 24, bottom = 202;
const chartX = t => left + t/maxTime*(right-left);
const chartY = fraction => bottom - fraction*(bottom-top);
const curve = Array.from({length:121}, (_, index) => {
  const t = index*maxTime/120;
  return `${index===0?'M':'L'}${chartX(t).toFixed(2)} ${chartY(remaining(t)).toFixed(2)}`;
}).join('');

const styles = `<style>
.topic-page .model.ra-half-model{
  container:half-life / inline-size;max-width:none;padding:clamp(12px,1.7vw,21px);
  --half-blue:#296db3;--half-blue-ink:#fff;--half-daughter:#e3efeb;--half-daughter-ink:#375854;
}
body.dark.topic-page .ra-half-model{
  --half-blue:#79b8f0;--half-blue-ink:#122c46;--half-daughter:#304747;--half-daughter-ink:#c6dddd;
}
.ra-half-controls{display:grid;grid-template-columns:minmax(116px,.8fr) minmax(150px,1.15fr) auto;gap:10px 14px;align-items:end}
.ra-half-control{display:grid;align-content:end;gap:5px;min-width:0;font-size:12px;color:var(--ink)}
.ra-half-control select{padding:6px 8px;min-width:0;width:100%;min-height:36px;border:1px solid var(--line);border-radius:7px;background:var(--bg);color:var(--ink);font:inherit}
.ra-half-control input{min-width:0;width:100%;min-height:36px;margin:0;accent-color:var(--green);outline-offset:0}
.ra-half-control output{font-weight:700;font-variant-numeric:tabular-nums}
.ra-half-actions{display:flex;gap:6px;flex-wrap:wrap;align-items:center}
.ra-half-actions :is(button,.ra-half-run){min-height:36px;white-space:nowrap;font-size:12px}
.ra-half-actions button{padding:6px 9px}
.ra-half-run{display:inline-flex;align-items:center;gap:5px;color:var(--ink)}
.ra-half-run input{accent-color:var(--green);margin:0}
.ra-half-summary{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px 9px;margin:9px 0 12px;padding:6px 9px;border-block:1px solid var(--line);font-size:12px}
.ra-half-summary div{display:flex;align-items:baseline;gap:3px 9px;flex-wrap:wrap}
.ra-half-summary dt{color:var(--muted)}
.ra-half-summary dd{margin:0;font-weight:750;color:var(--ink);font-variant-numeric:tabular-nums;white-space:nowrap}
.ra-half-summary #ra-half-expected{color:var(--half-blue)}
.ra-half-visuals{display:grid;grid-template-columns:minmax(0,1.25fr) minmax(242px,1fr);gap:clamp(14px,2.5vw,28px);align-items:center}
.ra-half-chart,.ra-half-nuclei{min-width:0;margin:0}
.ra-half-chart{container:half-life-chart / inline-size;width:min(100%,max(500px,90svh));justify-self:center}
.topic-page .ra-half-model svg.ra-half-chart-svg{width:100%;height:auto;max-height:none;min-height:0;display:block;overflow:visible}
.ra-half-chart text{font:600 16px system-ui,sans-serif;fill:var(--muted);font-variant-numeric:tabular-nums}
.ra-half-chart .ra-half-axis-title{font-weight:700;fill:var(--ink)}
.ra-half-chart .ra-half-grid{stroke:var(--line);stroke-width:1}
.ra-half-chart .ra-half-guide{stroke:var(--line);stroke-width:1;stroke-dasharray:3 4}
.ra-half-chart .ra-half-vertical-axis{stroke:var(--muted);stroke-width:1.4;fill:none}
.ra-half-chart .ra-half-curve{stroke:var(--half-blue);stroke-width:3.5;fill:none}
.ra-half-chart .ra-half-marker{stroke:var(--half-blue);stroke-width:1.4;stroke-dasharray:4 4;opacity:.65}
.ra-half-chart .ra-half-point{fill:var(--half-blue);stroke:var(--surface);stroke-width:2}
.ra-half-nuclei{container:half-life-nuclei / inline-size;padding-block:3px;text-align:center}
.ra-half-model .ra-population{display:grid;grid-template-columns:repeat(16,minmax(0,1fr));gap:2px;max-width:460px;margin:0 auto 8px}
.ra-half-model .ra-population i{container-type:inline-size;display:grid;place-items:center;aspect-ratio:1;border-radius:50%;background:var(--half-blue);color:var(--half-blue-ink);font-style:normal;font-weight:700;line-height:1;transition:background-color .2s,color .2s}
.ra-population .ra-half-symbol{font-size:clamp(9px,58cqi,13px)}
.ra-half-model .ra-population i.ra-decayed{background:var(--half-daughter);color:var(--half-daughter-ink)}
.ra-half-nuclei figcaption{display:grid;justify-items:center;gap:12px;font-size:12px;line-height:1.4;color:var(--ink)}
#ra-half-kind{display:flex;align-items:center;gap:.45em;font-size:clamp(18px,5cqi,21px);font-weight:700;line-height:1}
.ra-half-nuclide{display:grid;grid-template-columns:auto auto;column-gap:.1em;align-items:center}
.ra-half-nuclide :is(sup,sub){justify-self:end;font-size:.68em;line-height:1.05;font-variant-numeric:tabular-nums}
.ra-half-nuclide .ra-half-symbol{grid-area:1/2/3/3}
.ra-half-model .ra-model-info{margin:9px 0 0;border-top:1px solid var(--line);font-size:12px}
.ra-half-model .ra-model-info summary{padding:8px 0 4px}
.ra-half-calculation{display:grid;gap:10px 24px;align-items:center;margin-top:8px}
.ra-half-calculation p{margin:0}
.ra-half-calculation math{font-size:clamp(14px,5cqi,17px);margin:12px 0}
.ra-half-model .ra-model-info msup>mfrac{math-depth:0}
.ra-half-calculation .table-wrap{margin:0}
.ra-half-calculation .compare-table{font-variant-numeric:tabular-nums}
.ra-half-calculation .compare-table :is(th,td){padding:5px 10px;vertical-align:middle;text-align:right}
.ra-half-calculation .compare-table :first-child:is(th,td){text-align:center}
@container half-life (min-width:660px){
  .ra-half-calculation{grid-template-columns:1.1fr 1fr}
}
@container half-life (max-width:580px){
  .ra-half-controls{grid-template-columns:minmax(0,.85fr) minmax(0,1.15fr)}
  .ra-half-actions{grid-column:1/-1}
  .ra-half-actions :is(button,.ra-half-run){min-height:40px}
}
@container half-life (max-width:570px){
  .ra-half-visuals{grid-template-columns:minmax(0,1fr);gap:12px}
}
@container half-life (max-width:480px){
  .ra-half-controls{row-gap:6px}
  .ra-half-actions button{padding-inline:7px}
  .ra-half-summary{line-height:1.25}
  .ra-half-summary div{display:grid;gap:2px}
  .ra-half-visuals{gap:8px}
  .ra-half-calculation .compare-table :is(th,td){padding-inline:5px}
}
@container half-life (max-width:300px){
  .ra-half-actions{gap:4px}
  .ra-half-actions button{padding-inline:6px}
  .ra-half-actions :is(button,.ra-half-run){font-size:11.5px}
}
@container half-life-chart (max-width:460px){
  .ra-half-chart text{font-size:17px}
}
@container half-life-chart (max-width:395px){
  .ra-half-chart text{font-size:20px}
  .ra-half-chart .ra-half-minor{display:none}
}
@container half-life-chart (max-width:300px){
  .ra-half-chart text{font-size:22px}
}
@container half-life-nuclei (max-width:300px){.ra-half-model .ra-population{gap:1px}}
@media (min-width:801px) and (max-height:700px){.ra-half-model .ra-population{max-width:400px}}
@media (prefers-reduced-motion:reduce){.ra-half-model .ra-population i{transition:none}}
</style>`;

const chartHtml = `<figure class="ra-half-chart">
  <svg class="ra-half-chart-svg" viewBox="0 0 575 300" role="img" aria-labelledby="ra-half-chart-title ra-half-chart-desc">
    <title id="ra-half-chart-title">Forventet andel opprinnelige kjerner som er igjen</title>
    <desc id="ra-half-chart-desc">Kurven halveres for hver halveringstid.</desc>
    ${[100,75,50,25,0].map(percent => {
      const y=chartY(percent/100);
      return `<line class="ra-half-grid" x1="${left}" x2="${right}" y1="${y}" y2="${y}"/><text x="${left-8}" y="${y+5}" text-anchor="end">${percent} %</text>`;
    }).join('')}
    ${steps.slice(1).map(t=>`<line class="ra-half-guide" x1="${chartX(t)}" x2="${chartX(t)}" y1="${top}" y2="${bottom}"/>`).join('')}
    <path class="ra-half-vertical-axis" d="M${left} ${top}V${bottom}H${right}"/>
    ${steps.map(t=>`<text${t%2?' class="ra-half-minor"':''} x="${chartX(t)}" y="225" text-anchor="middle">${t}</text>`).join('')}
    <text class="ra-half-axis-title" x="${(left+right)/2}" y="249" text-anchor="middle">Halveringstider</text>
    <g id="ra-half-years-axis">
      ${steps.map(t=>`<text data-ra-half-year="${t}"${t%2?' class="ra-half-minor"':''} x="${chartX(t)}" y="273" text-anchor="middle"></text>`).join('')}
      <text id="ra-half-years-unit" class="ra-half-axis-title" x="${(left+right)/2}" y="296" text-anchor="middle">Tid (år)</text>
    </g>
    <path id="ra-half-curve" class="ra-half-curve" d="${curve}"/>
    <line id="ra-half-marker" class="ra-half-marker" x1="${left}" x2="${left}" y1="${top}" y2="${bottom}"/>
    <circle id="ra-half-point" class="ra-half-point" r="6" cx="${left}" cy="${top}"/>
  </svg>
</figure>`;

export const halfLifeHtml = `${styles}<div class="model ra-half-model" data-model-layout="custom" data-no-animation-controls>
  <div class="ra-half-controls">
    <label class="ra-half-control">Isotop <select id="ra-half-preset">${Object.entries(presets).map(([key,sample])=>`<option value="${key}">${sample.name}</option>`).join('')}</select></label>
    <label class="ra-half-control"><span>Tid <output id="ra-half-time-out">0 halveringstider</output></span><input id="ra-half-time" type="range" min="0" max="${maxTime}" step=".01" value="0"></label>
    <div class="ra-half-actions">
      <label class="ra-half-run"><input type="checkbox" id="ra-half-run"> La tiden gå</label>
      <button type="button" class="secondary" id="ra-half-next">+1 halveringstid</button>
      <button type="button" class="secondary" id="ra-half-reset">Nullstill</button>
    </div>
  </div>
  <dl class="ra-half-summary">
    <div><dt>Halveringstid</dt><dd id="ra-half-T">5 730 år</dd></div>
    <div><dt>Tid gått</dt><dd id="ra-half-clock">0 år</dd></div>
    <div><dt>Igjen</dt><dd id="ra-half-expected">100 %</dd></div>
  </dl>
  <div class="ra-half-visuals">
    ${chartHtml}
    <figure class="ra-half-nuclei">
      <div class="ra-population" id="ra-population" role="img" aria-label="${sampleSize} av ${sampleSize} opprinnelige C-14-kjerner igjen">
        ${Array.from({length:sampleSize},()=>nucleusTile(presets.carbon.parent)).join('')}
      </div>
      <figcaption><strong id="ra-half-count">${sampleSize} av ${sampleSize} igjen</strong><span id="ra-half-kind" role="img"></span></figcaption>
    </figure>
  </div>
  <details class="ra-model-info">
    <summary>Vis tabell og regneuttrykk</summary>
    <div class="ra-half-calculation">
      <div>
        <p>Forventet antall opprinnelige kjerner etter tiden <var>t</var></p>
        <math display="block"><mtext>Antall igjen</mtext><mo>=</mo><mtext>antall ved start</mtext><mo>⋅</mo><msup><mrow><mo>(</mo><mfrac><mn>1</mn><mn>2</mn></mfrac><mo>)</mo></mrow><mfrac><mi>t</mi><msub><mi>T</mi><mn>½</mn></msub></mfrac></msup></math>
        <p>For hele halveringer holder det å halvere gjentatte ganger. Aktiviteten til den opprinnelige isotopen avtar på samme måte i en lukket prøve.</p>
      </div>
      <div class="table-wrap"><table class="compare-table"><thead><tr><th scope="col">Halveringstider</th><th scope="col">Tid</th><th scope="col">Andel igjen</th></tr></thead><tbody id="ra-half-table"></tbody></table></div>
    </div>
  </details>
</div>`;

export function mountHalfLife(root, api) {
  const q = id => root.querySelector('#'+id);
  const scope = '#ra-half-time';
  const slider = q('ra-half-time'), preset = q('ra-half-preset'), run = q('ra-half-run');
  const next = q('ra-half-next'), reset = q('ra-half-reset');
  const population = q('ra-population');
  const tiles = [...population.querySelectorAll('i')].map(element=>({
    element,symbol:element.querySelector('span')
  }));
  const years = [...q('ra-half-years-axis').querySelectorAll('[data-ra-half-year]')];
  const point = q('ra-half-point'), marker = q('ra-half-marker');
  let time = Number(slider.value), sample, lastRemaining, stopFrame;

  function render() {
    const fraction = remaining(time);
    const percent = `${format(100*fraction,2)} %`;
    const shownTime = Math.round(time*100)/100;
    const stepsLabel = `${format(shownTime,2)} ${shownTime===1?'halveringstid':'halveringstider'}`;
    q('ra-half-time-out').textContent = stepsLabel;
    slider.setAttribute('aria-valuetext', `${stepsLabel}, ${elapsed(sample,time)} og ${percent} igjen`);
    q('ra-half-clock').textContent = elapsed(sample,time);
    q('ra-half-expected').textContent = percent;
    q('ra-half-chart-desc').textContent = `Etter ${stepsLabel} gjenstår ${percent} av den opprinnelige mengden.`;
    point.setAttribute('cx',chartX(time));
    point.setAttribute('cy',chartY(fraction));
    marker.setAttribute('x1',chartX(time));
    marker.setAttribute('x2',chartX(time));
    next.disabled = time>=maxTime;

    const n = Math.round(sampleSize*fraction);
    if (n===lastRemaining) return;
    lastRemaining = n;
    decayOrder.forEach((tileIndex, rank) => {
      const decayed = rank>=n;
      const tile = tiles[tileIndex];
      const state = decayed?sample.daughter:sample.parent;
      if (tile.element.getAttribute('data-isotope')===state.id) return;
      tile.element.classList.toggle('ra-decayed',decayed);
      tile.element.setAttribute('data-isotope',state.id);
      tile.symbol.textContent = state.symbol;
    });
    q('ra-half-count').textContent = `${n} av ${sampleSize} igjen`;
    population.setAttribute('aria-label', `${n} av ${sampleSize} opprinnelige ${sample.parent.id}-kjerner igjen. Etter første henfall viser sirkelen ${sample.daughter.id}.`);
  }

  function updatePreset() {
    sample = presets[preset.value];
    const {parent,daughter,emitted} = sample;
    const reaction = q('ra-half-kind');
    reaction.innerHTML = `${nuclide(parent)} → ${nuclide(daughter)} + ${nuclide(emitted)}`;
    reaction.setAttribute('aria-label',`${sample.name} blir til ${daughter.id} og sender ut ${emitted.name}.`);
    q('ra-half-T').textContent = elapsed(sample,1);
    const days = sample.unit==='døgn';
    q('ra-half-years-unit').textContent = `Tid (${days?'år':sample.unit})`;
    years.forEach((tick, step) => {
      tick.textContent = format(step * sample.time / (days?365.25:1), days?4:sample.decimals);
    });
    q('ra-half-table').innerHTML = steps.map(step=>`<tr><td>${step}</td><td>${elapsed(sample,step)}</td><td>${format(100*remaining(step),3)} %</td></tr>`).join('');
    lastRemaining = undefined;
    render();
  }

  function updateTime(value) {
    time = Math.min(maxTime, Math.max(0, value));
    slider.value = time.toFixed(2);
    render();
  }

  function stop() {
    run.checked = false;
    stopFrame?.();
    stopFrame = undefined;
  }

  slider.addEventListener('input',()=>{stop();updateTime(Number(slider.value));});
  preset.addEventListener('change',updatePreset);
  next.addEventListener('click',()=>{stop();updateTime(Math.floor(time+.001)+1);});
  reset.addEventListener('click',()=>{stop();updateTime(0);});
  run.addEventListener('change',()=>{
    if (!run.checked) {stop();return;}
    if (stopFrame) return;
    if (time===maxTime) updateTime(0);
    let previous = api.now(scope);
    stopFrame = api.onFrame(now=>{
      const dt = now-previous;
      previous = now;
      if (dt<=0) return;
      updateTime(time+Math.min(dt,1)*.35);
      if (time===maxTime) stop();
    },scope);
    api.play(scope);
  });
  updatePreset();
  return stop;
}
