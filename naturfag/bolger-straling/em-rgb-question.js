import {chromaticityFigure,setChromaticityMarker,srgbPrimaries,srgbToXy} from './cie-chromaticity.js?v=20261130-cieoppgaver';

const channels = [
  {key:'red',label:'Rød',color:'#c34c62',initial:150},
  {key:'green',label:'Grønn',color:'#288750',initial:90},
  {key:'blue',label:'Blå',color:'#4379cf',initial:105}
];
const targetRgb = [64,160,240];
const targetXy = srgbToXy(targetRgb);
const coordinatesDistance = ([x,y],[otherX,otherY]) => Math.hypot(x-otherX,y-otherY);
const maximumDistance = Math.max(...Object.values(srgbPrimaries).map(primary=>coordinatesDistance(targetXy,primary)));
const chromaticityNumber = new Intl.NumberFormat('nb-NO',{maximumFractionDigits:3});
const describeCoordinates = ([x,y]) => `ved x ${chromaticityNumber.format(x)} og y ${chromaticityNumber.format(y)}`;

export function rgbMatchScore(xy) {
  if (!xy) return 0;
  const distance = coordinatesDistance(xy,targetXy);
  if (distance<1e-12) return 100;
  return Math.max(0,Math.min(99,Math.round(100*(1-distance/maximumDistance))));
}

const styles = `<style>
.q-card[data-question="em-19"]{display:block}
.q-card[data-question="em-19"] .q-figure{margin-bottom:0}
.em-rgbq{min-width:0;container-type:inline-size}
.em-rgbq-layout{display:grid;grid-template-columns:minmax(0,1fr);gap:10px}
.em-rgbq-plot{min-width:0}
.em-rgbq-controls{min-width:0;display:grid;align-content:start;gap:8px;padding:8px 5px 3px}
.em-rgbq-swatches{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px 14px}
.em-rgbq-swatch{display:grid;grid-template-columns:26px minmax(0,1fr);align-items:center;gap:6px;color:var(--ink);font-size:12px;font-weight:650;line-height:1.2}
.em-rgbq-swatch i{display:block;width:26px;height:21px;border:1px solid #87999f;border-radius:5px}
.em-rgbq-channels{display:grid;gap:4px;margin:0;padding:0;border:0}
.em-rgbq-channel{display:grid;grid-template-columns:3.1em minmax(0,1fr) 2.3em;gap:6px;align-items:center;min-height:25px;color:var(--ink);font-size:12px;font-weight:600}
.em-rgbq-channel input{width:100%;min-width:0;margin:0;accent-color:var(--em-rgbq-channel)}
.em-rgbq-channel output{text-align:right;font-weight:650;font-variant-numeric:tabular-nums}
.em-rgbq-action{display:flex;align-items:center;flex-wrap:wrap;gap:7px 10px}
.em-rgbq-action button{padding:6px 10px;min-height:34px}
.em-rgbq-score{color:var(--green);font-size:13px;font-weight:700;font-variant-numeric:tabular-nums}
.em-rgbq-feedback{margin:0;color:var(--muted);font-size:12px;line-height:1.4}
.em-rgbq-legend{display:flex;justify-content:center;gap:8px 14px;flex-wrap:wrap;padding:1px 5px 5px;color:var(--muted);font-size:11px}
.em-rgbq-legend span{display:inline-flex;align-items:center;gap:5px}
.em-rgbq-legend i{display:inline-block;width:9px;height:9px;border:1px solid var(--ink);border-radius:50%;background:var(--surface)}
.em-rgbq-legend i.em-rgbq-target-icon{width:11px;height:11px;background:transparent;border:2px solid var(--ink)}
.em-rgbq-note{margin:0 5px 2px;color:var(--muted);font-size:11px;line-height:1.4}
@container (min-width:620px){
  .em-rgbq-layout{grid-template-columns:minmax(0,1.24fr) minmax(0,1fr);align-items:center;gap:18px}
}
</style>`;

const background = rgb => `background:rgb(${rgb.join(',')})`;
const channelHtml = channels.map(channel=>`<label class="em-rgbq-channel" style="--em-rgbq-channel:${channel.color}" for="em-rgbq-${channel.key}">
  <span>${channel.label}</span>
  <input id="em-rgbq-${channel.key}" type="range" min="0" max="255" value="${channel.initial}" step="1" data-cie-rgb-channel="${channel.key}">
  <output for="em-rgbq-${channel.key}" data-cie-rgb-value="${channel.key}">${channel.initial}</output>
</label>`).join('');

const figure = `${styles}<div class="em-rgbq" data-cie-rgb-question>
  <div class="em-rgbq-layout">
    <div class="em-rgbq-plot">
      ${chromaticityFigure({id:'em-rgbq-chart',markers:[
        {key:'target',label:'Målpunkt',kind:'target',xy:targetXy},
        {key:'user',label:'Ditt svar',kind:'point'}
      ]})}
      <div class="em-rgbq-legend">
        <span><i class="em-rgbq-target-icon" aria-hidden="true"></i>Målpunkt<span class="sr-only"> ${describeCoordinates(targetXy)}</span></span>
        <span data-cie-rgb-user-legend hidden><i aria-hidden="true"></i>Ditt svar<span class="sr-only" data-cie-rgb-user-coordinates></span></span>
      </div>
    </div>
    <div class="em-rgbq-controls">
      <div class="em-rgbq-swatches">
        <span class="em-rgbq-swatch"><i data-cie-rgb-swatch="target" style="${background(targetRgb)}" role="img" aria-label="Lys blå"></i>Målfarge</span>
        <span class="em-rgbq-swatch"><i data-cie-rgb-swatch="user" style="${background(channels.map(channel=>channel.initial))}" aria-hidden="true"></i>Din blanding</span>
      </div>
      <fieldset class="em-rgbq-channels">
        <legend class="sr-only">Bland rødt, grønt og blått lys</legend>
        ${channelHtml}
      </fieldset>
      <div class="em-rgbq-action">
        <button type="button" data-cie-rgb-check>Sjekk svar</button>
        <output class="em-rgbq-score" data-cie-rgb-score aria-live="polite"></output>
      </div>
      <p class="em-rgbq-feedback" data-cie-rgb-feedback aria-live="polite" hidden></p>
    </div>
  </div>
  <p class="em-rgbq-note">Punktet viser fargen til lyset. Lysstyrken teller ikke i poengsummen.</p>
</div>`;

function mountFigure(figureRoot,{onCheck}={}) {
  const get = selector=>figureRoot.querySelector(selector);
  const inputs = channels.map(({key})=>get(`[data-cie-rgb-channel="${key}"]`));
  const values = channels.map(({key})=>get(`[data-cie-rgb-value="${key}"]`));
  const mix = get('[data-cie-rgb-swatch="user"]');
  const check = get('[data-cie-rgb-check]');
  const score = get('[data-cie-rgb-score]');
  const feedback = get('[data-cie-rgb-feedback]');
  const userLegend = get('[data-cie-rgb-user-legend]');
  const userCoordinates = get('[data-cie-rgb-user-coordinates]');
  const readRgb = ()=>inputs.map(input=>Number(input.value));

  function updateMix() {
    const rgb = readRgb();
    rgb.forEach((value,index)=>{values[index].textContent = String(value);});
    mix.style.setProperty('background-color',`rgb(${rgb.join(',')})`);
    mix.setAttribute('data-rgb',rgb.join(','));
    setChromaticityMarker(figureRoot,'user',null);
    score.removeAttribute('data-score');
    score.textContent = '';
    feedback.hidden = true;
    feedback.textContent = '';
    userLegend.hidden = true;
  }

  function submit() {
    const xy = srgbToXy(readRgb());
    const points = rgbMatchScore(xy);
    setChromaticityMarker(figureRoot,'user',xy);
    userLegend.hidden = !xy;
    userCoordinates.textContent = xy ? ` ${describeCoordinates(xy)}` : '';
    score.setAttribute('data-score',points);
    score.textContent = `${points} av 100 poeng`;
    feedback.textContent = !xy ? 'Svart har ingen plass i diagrammet fordi blandingen ikke sender ut lys.'
      : points===100 ? 'Du traff målfargen.' : '';
    feedback.hidden = !feedback.textContent;
    onCheck?.(points===100);
  }

  inputs.forEach(input=>input.addEventListener('input',updateMix));
  check.addEventListener('click',submit);
  updateMix();
  return ()=>{
    inputs.forEach(input=>input.removeEventListener('input',updateMix));
    check.removeEventListener('click',submit);
  };
}

export const emRgbQuestion = {
  id:'em-19',
  type:'diagram',
  level:'Utforsk',
  hideExplanation:true,
  prompt:'Klarer du å treffe målfargen i fargediagrammet? Bland rødt, grønt og blått lys med gliderne. Sjekk svaret for å se hvor nær målet blandingen din er.',
  answer:'Treffet bedømmes etter avstanden mellom målet og punktet for blandingen din i fargediagrammet. Et nøyaktig treff gir 100 poeng.',
  figure,
  mountFigure
};
