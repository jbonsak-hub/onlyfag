import {blackbodyPhysics, fitComparisonAxes, mountBlackbodyViewport, niceTicks} from './blackbody-viewport.js?v=20261129-planck-sammenlikning';

const minimumTemperature = 250;
const maximumTemperature = 15000;
const initialTemperature = 5800;
const presets = [
  [288, 'Jorda'],
  [310, 'Menneskekroppen'],
  [2800, 'Glødetråd'],
  [3500, 'Betelgeuse'],
  [5800, 'Sola'],
  [9900, 'Sirius A'],
  [12100, 'Rigel']
];
const visibleStart = .38;
const visibleEnd = .78;
const visibleMaximum = blackbodyPhysics.visibleExitance(maximumTemperature);
const format = (value, digits = 0) => value.toLocaleString('nb-NO', {maximumFractionDigits: digits});
const temperaturePosition = kelvin => (kelvin-minimumTemperature)/(maximumTemperature-minimumTemperature)*100;

const frozenStyles = [
  {color:'#76d6f3',dash:'8 4'},
  {color:'#cbadff',dash:'3 4'},
  {color:'#a8e492',dash:'11 3 2 3'},
  {color:'#ff9fb4',dash:'5 5'},
  {color:'#efdd88',dash:'2 3 8 3'}
];
const activeColor = '#ffc080';
const rulerValues = [maximumTemperature,12500,10000,7500,5000,2500,minimumTemperature];

const styles = `<style>
.topic-page .ce-blackbody-model{max-width:none;margin:12px 0;padding:clamp(12px,2vw,22px);container-type:inline-size}
.ce-bb-layout{display:grid;grid-template-columns:minmax(0,1fr) 218px;gap:14px 18px;align-items:start}
.ce-bb-chart,.ce-bb-side{min-width:0}
.ce-bb-chart-graphic{position:relative}
.ce-blackbody-model #ce-blackbody{width:100%;height:auto;max-height:none;display:block;border-radius:12px;background:#14212c}
.ce-blackbody-model #ce-blackbody text{fill:#c1ced8;font-size:12px;font-variant-numeric:tabular-nums}
.ce-blackbody-model #ce-blackbody .ce-bb-title{fill:#eff5f7;font-size:14px;font-weight:650}
.ce-blackbody-model #ce-blackbody .ce-bb-region{font-size:11px;font-weight:600}
.ce-blackbody-model #ce-blackbody .ce-bb-peak{fill:#ffdcaa;font-size:12px;font-weight:650;paint-order:stroke;stroke:#17222d;stroke-width:3px;stroke-linejoin:round}
.ce-blackbody-model #ce-blackbody:focus-visible{outline:2px solid var(--green);outline-offset:3px}
.ce-bb-axis-help{margin:7px 0 0;color:var(--muted);font-size:12px;line-height:1.5}
.ce-bb-axis-help kbd{font:inherit;font-weight:650}
.ce-bb-source{position:absolute;top:10px;right:12px;display:grid;grid-template-columns:33px 66px;gap:7px;align-items:center;min-height:50px;padding:7px 9px;overflow:hidden;border:1px solid #455663;border-radius:9px;background:#101b24;color:#eff5f7;pointer-events:none}
.ce-bb-source-label{font-size:11px;font-weight:650;line-height:1.2;z-index:1}
.ce-bb-disc{width:33px;aspect-ratio:1;border-radius:50%;background:var(--ce-bb-disc,#e5d6bd);box-shadow:0 0 16px 4px var(--ce-bb-glow,transparent),inset 0 0 0 1px rgba(235,242,250,.24)}
.ce-bb-source-state{display:block;font-size:9px;color:#bdcbd7;margin-top:2px}
.ce-bb-controls{height:var(--ce-bb-chart-height,364px);min-height:330px;display:grid;grid-template-columns:max-content auto 1fr;grid-template-rows:auto auto minmax(0,1fr);gap:7px 6px;align-items:center;padding-left:14px;border-left:1px solid var(--line)}
.ce-bb-controls>label{grid-column:1/-1;font-size:13px;color:var(--ink);font-weight:650}
.ce-bb-controls output{font-size:19px;line-height:1.2;color:var(--ink);font-weight:700;white-space:nowrap;font-variant-numeric:tabular-nums}
.ce-blackbody-model #ce-temperature-unit{padding:4px 7px;min-height:29px;background:var(--surface);color:var(--green);border:1px solid var(--line);border-radius:6px;font:inherit;font-size:12px;font-weight:650;cursor:pointer}
.ce-bb-thermometer{grid-column:1/-1;align-self:stretch;position:relative;display:grid;grid-template-columns:37px 28px minmax(0,1fr);align-items:stretch;margin:7px 0 11px}
.ce-bb-ruler-numbers,.ce-bb-mercury,.ce-bb-scale{position:relative;min-width:0}
.ce-bb-ruler-numbers span{position:absolute;right:4px;top:var(--ce-bb-tick);translate:0 -50%;color:var(--muted);font-size:10px;line-height:1.2;font-variant-numeric:tabular-nums;white-space:nowrap}
.ce-bb-mercury-column{position:absolute;left:10px;top:0;bottom:0;width:8px;border:1px solid #a2b7b2;border-radius:8px;background:var(--bg)}
.ce-bb-mercury-column::before{content:'';position:absolute;inset:auto 1px 0;height:var(--ce-temperature-fill,38%);border-radius:5px;background:linear-gradient(#e39762,#b94436)}
.ce-bb-mercury-column::after{content:'';position:absolute;left:50%;bottom:-6px;translate:-50%;width:14px;height:14px;border-radius:50%;border:1px solid #983f34;background:#bd4a3c}
.ce-bb-ticks{position:absolute;inset:0 auto 0 0;width:10px;pointer-events:none}
.ce-bb-ticks i{position:absolute;right:0;top:var(--ce-bb-tick);width:4px;border-top:1px solid #859994}
.ce-bb-ticks i[data-major]{width:8px;border-color:#6d8780}
.ce-blackbody-model #ce-temperature{appearance:none;writing-mode:vertical-lr;direction:rtl;position:absolute;top:-4px;bottom:-4px;left:0;display:block;width:28px;min-width:0;height:calc(100% + 8px);margin:0;padding:0;background:transparent;cursor:ns-resize}
.ce-blackbody-model #ce-temperature::-webkit-slider-runnable-track{width:100%;height:100%;background:transparent}
.ce-blackbody-model #ce-temperature::-moz-range-track{width:100%;height:100%;background:transparent}
.ce-blackbody-model #ce-temperature::-webkit-slider-thumb{appearance:none;width:23px;height:8px;border:1px solid #144d44;border-radius:4px;background:#418573;box-shadow:0 0 0 1px #f8fbf9}
.ce-blackbody-model #ce-temperature::-moz-range-thumb{width:21px;height:6px;border:1px solid #144d44;border-radius:4px;background:#418573;box-shadow:0 0 0 1px #f8fbf9}
.ce-blackbody-model #ce-temperature:focus-visible,.ce-blackbody-model #ce-temperature-unit:focus-visible,.ce-bb-scale button:focus-visible{outline:2px solid var(--green);outline-offset:2px}
.ce-blackbody-model svg.ce-bb-scale-ruler{position:absolute;top:0;left:-5px;width:32px;height:100%;max-height:none;overflow:visible;pointer-events:none;background:none;stroke:#81958f;fill:none}
.ce-bb-scale-ruler circle{fill:var(--green);stroke:var(--surface);stroke-width:.8}
.ce-bb-scale button{position:absolute;left:28px;top:var(--ce-bb-label);translate:0 -50%;padding:0 5px;height:27px;max-width:calc(100% - 28px);border:1px solid transparent;border-radius:5px;background:transparent;color:var(--ink);font:inherit;font-size:11px;font-weight:600;white-space:nowrap;cursor:pointer}
.ce-bb-scale button:hover,.ce-bb-scale button[aria-pressed=true]{color:var(--green);border-color:var(--line);background:var(--green-soft)}
.ce-bb-comparison{grid-column:1/-1;min-width:0}
.ce-bb-actions{display:flex;gap:7px;flex-wrap:wrap;align-items:center}
.ce-bb-actions button{padding:5px 9px;min-height:32px;border:1px solid var(--line);border-radius:6px;background:var(--surface);color:var(--green);font:inherit;font-size:12px;font-weight:650;cursor:pointer}
.ce-bb-actions button:disabled{cursor:default;opacity:.64}
.ce-bb-legend{display:flex;flex-wrap:wrap;gap:4px 13px;align-items:center;list-style:none;padding:0;margin:8px 0 0;color:var(--ink);font-size:11px}
.ce-bb-legend li{display:flex;gap:5px;align-items:center}
.ce-blackbody-model .ce-bb-legend svg{width:26px;height:9px;max-height:none;flex:none;border-radius:2px;background:#14212c}
.ce-bb-details{margin-top:12px;padding-top:10px;border-top:1px solid var(--line);font-size:13px}
.ce-bb-details summary{width:fit-content;color:var(--green);font-weight:650;cursor:pointer}
.ce-bb-details p{margin:11px 0 0}
.ce-bb-details .calc-lines{margin:10px 0}
#ce-blackbody-readout{display:flex;flex-wrap:wrap;gap:10px 22px;margin:10px 0 0}
#ce-blackbody-readout div{min-width:110px}
#ce-blackbody-readout dt{color:var(--muted);font-size:11px}
#ce-blackbody-readout dd{margin:2px 0 0;color:var(--ink);font-weight:650}
@container (max-width:585px){
  .ce-bb-layout{grid-template-columns:minmax(0,1fr);gap:9px}
  .ce-bb-controls{height:325px;padding-left:0;border-left:0}
  .ce-bb-side{grid-row:3;border-top:1px solid var(--line);padding-top:10px}
  .ce-bb-actions{margin-top:0}
}
</style>`;

export const blackbodyLabHtml = `${styles}
<div class="model ce-blackbody-model" id="ce-blackbody-model" data-model-layout="custom">
  <div class="ce-bb-layout">
    <div class="ce-bb-chart">
      <div class="ce-bb-chart-graphic">
        <svg id="ce-blackbody" viewBox="0 0 650 370" role="img" tabindex="0" aria-label="Strålingskurver for svarte strålere" aria-describedby="ce-axes-status" xmlns="http://www.w3.org/2000/svg"></svg>
        <div class="ce-bb-source" id="ce-source-light" role="img" aria-label="Utsendt synlig lys">
          <span class="ce-bb-disc" aria-hidden="true"></span>
          <span class="ce-bb-source-label">Utsendt synlig lys<span class="ce-bb-source-state" aria-hidden="true"></span></span>
        </div>
      </div>
      <p id="ce-axes-status" class="ce-bb-axis-help">Hold <kbd>Shift</kbd> og dra i grafen for å flytte utsnittet, eller langs en akse for å endre skalaen.<span class="sr-only"> Bruk piltastene for å flytte utsnittet, Shift sammen med piltastene for å endre skalaen og Home for å tilbakestille aksene.</span> <span id="ce-peak-outside" hidden>Toppen til den aktive kurven er utenfor utsnittet.</span></p>
    </div>
    <div class="ce-bb-side">
      <div class="ce-bb-controls">
        <label for="ce-temperature">Temperatur</label>
        <output id="ce-temperature-value" for="ce-temperature">5 800 K</output>
        <button type="button" id="ce-temperature-unit" aria-label="Vis temperatur i grader celsius">°C</button>
        <div class="ce-bb-thermometer">
          <div class="ce-bb-ruler-numbers" aria-hidden="true"></div>
          <div class="ce-bb-mercury">
            <div class="ce-bb-ticks" aria-hidden="true"></div>
            <div class="ce-bb-mercury-column" aria-hidden="true"></div>
            <input id="ce-temperature" type="range" orient="vertical" aria-orientation="vertical" min="${minimumTemperature}" max="${maximumTemperature}" value="${initialTemperature}" step="1">
          </div>
          <div class="ce-bb-scale" id="ce-temperature-scale">
            <svg class="ce-bb-scale-ruler" aria-hidden="true"></svg>
            ${presets.slice().reverse().map(([temperature,name])=>`<button type="button" data-ce-temperature-preset="${temperature}" aria-pressed="${temperature===initialTemperature}">${name}</button>`).join('')}
          </div>
        </div>
      </div>
    </div>
    <div class="ce-bb-comparison">
      <div class="ce-bb-actions">
        <button type="button" id="ce-bb-freeze">Frys graf</button>
        <button type="button" id="ce-bb-clear-frozen" disabled>Fjern fryste grafer</button>
      </div>
      <ul class="ce-bb-legend" id="ce-bb-legend" aria-label="Kurver i diagrammet" hidden></ul>
      <span id="ce-bb-comparison-status" class="sr-only" role="status"></span>
    </div>
  </div>
  <details class="ce-bb-details">
    <summary>Se verdier og beregninger</summary>
    <dl id="ce-blackbody-readout"></dl>
    <div id="ce-blackbody-calculation"></div>
    <p>Kurven viser hvor mye effekt en kvadratmeter av en ideell svart overflate sender ut ved hver bølgelengde. Vi beregner den med Plancks strålingslov, M<sub>λ</sub> = πB<sub>λ</sub>. Arealet under hele kurven gir den samlede utstrålingen per kvadratmeter.</p>
    <p>Alle kurvene tegnes langs de samme aksene. En varm kilde kan derfor få en kjølig kilde til å ligge nesten langs bunnen. Les av tallene på aksene for å sammenlikne kurvene.</p>
    <p>Lysfiguren viser en omtrentlig farge og lysstyrke fra den synlige delen av den aktive kurven. Vi tegner alle kildene like store og komprimerer forskjellen i lysstyrke for å vise den på skjermen. Også kalde kilder stråler, hovedsakelig i infrarødt. Kildetemperaturene er omtrentlige.</p>
  </details>
</div>`;

const readoutRow = (label, value) => `<div><dt>${label}</dt><dd>${value}</dd></div>`;
const fraction = (num, den) => `<span class="frac"><span class="num">${num}</span><span class="den">${den}</span></span>`;
const calculationRow = (left, sign, right) => `<div class="calc-row"><span class="calc-lhs">${left}</span><span class="calc-eq">${sign}</span><span class="calc-rhs">${right}</span></div>`;
const axisFormat = new Intl.NumberFormat('nb-NO', {maximumSignificantDigits: 4});
const powerPrefix = value => value >= 1e6 ? [1e6, 'MW'] : value >= 1e3 ? [1e3, 'kW'] : [1, 'W'];
const powerText = (value, extra = '') => {
  const [scale, prefix] = powerPrefix(value);
  return `${format(value / scale, 2)} ${prefix} m<sup>−2</sup>${extra}`;
};

function automaticAxes(previous, temperature) {
  const {yMax} = blackbodyPhysics.adaptiveLimits({xMax:previous.maxX,yMax:previous.maxY}, temperature);
  const peak = blackbodyPhysics.peakWavelength(temperature);
  const peakFraction = peak / previous.maxX;
  const preferredWidth = peak * 3.6;
  const increment = 10 ** Math.floor(Math.log10(preferredWidth)) / 2;
  const width = Math.ceil(preferredWidth / increment) * increment;
  return {minX:0,maxX:peakFraction < .2 || peakFraction > .48 ? width : previous.maxX,minY:0,maxY:yMax};
}

function sourceColor(temperature) {
  const stops = [[1000,[255,18,0]],[2000,[255,92,18]],[3000,[255,145,70]],[4000,[255,188,128]],[5800,[255,241,221]],[7000,[233,239,255]],[10000,[199,218,255]],[15000,[174,201,255]]];
  const index = stops.findIndex(([kelvin]) => kelvin >= temperature);
  if (index <= 0) return stops[0][1];
  const [low, lower] = stops[index - 1];
  const [high, upper] = stops[index];
  const fraction = (temperature - low) / (high - low);
  return lower.map((value, i) => Math.round(value + (upper[i] - value) * fraction));
}

function curveData(temperature, from, to, x, y) {
  const peak = blackbodyPhysics.peakWavelength(temperature);
  const peakDensity = blackbodyPhysics.spectralExitance(peak,temperature)/1e6;
  const samples = Array.from({length:241}, (_, index) => from+(to-from)*index/240);
  for (let index=2; index<=30; index++) {
    const nearPeak = peak*index/10;
    if (nearPeak>from && nearPeak<to) samples.push(nearPeak);
  }
  samples.sort((a,b)=>a-b);
  const path = samples.map((value,index)=>{
    const drawY = y(blackbodyPhysics.spectralExitance(value,temperature)/1e6);
    const boundedY = Math.max(-1e6,Math.min(1e6,drawY));
    return `${index?'L':'M'}${x(value).toFixed(2)},${boundedY.toFixed(2)}`;
  }).join(' ');
  return {path,peak,peakDensity};
}

function renderGraph(svg, size, plot, axes, temperature, frozen) {
  const {width, height} = size;
  const {left, right, top, bottom} = plot;
  const {minX,maxX,minY,maxY} = axes;
  const peak = blackbodyPhysics.peakWavelength(temperature);
  const useNanometers = peak < 2;
  const xUnit = useNanometers ? 'nm' : 'µm';
  const xScale = useNanometers ? 1000 : 1;
  const densityScale = 1e6 / xScale;
  const [powerScale, powerUnit] = powerPrefix(maxY * densityScale);
  const yScale = densityScale / powerScale;
  const x = value => left + (value - minX) / (maxX - minX) * (right - left);
  const y = value => bottom - (value - minY) / (maxY - minY) * (bottom - top);
  const clipX = value => Math.max(left,Math.min(right,x(value)));
  const xTicks = niceTicks(minX*xScale,maxX*xScale,Math.max(3,Math.floor((right-left)/69)));
  const yTicks = niceTicks(minY*yScale,maxY*yScale,Math.floor((bottom-top)/44));
  const {path:curve,peakDensity} = curveData(temperature,minX,maxX,x,y);
  const visible = (wavelength,density) => wavelength >= minX && wavelength <= maxX && density >= minY && density <= maxY;
  const peakVisible = visible(peak,peakDensity);
  const px = x(peak), py = y(peakDensity);
  const peakTitle = `${format(peak*xScale,useNanometers ? 0 : 2)} ${xUnit}`;
  const peakLabelX = Math.max(left+40,Math.min(right-40,px));
  const peakLabelY = py < top+22 ? py+22 : py-11;
  const snapshots = frozen.map(({temperature:kelvin,color,dash})=>{
    const {path,peak:wavelength,peakDensity:density} = curveData(kelvin,minX,maxX,x,y);
    const cx=x(wavelength), cy=y(density);
    const peakMarker = visible(wavelength,density) ? `<circle cx="${cx}" cy="${cy}" r="${kelvin===temperature?6.4:4.4}" fill="none" stroke="${color}" stroke-width="1.8" data-ce-bb-frozen-peak="${kelvin}"><title>${format(kelvin)} K · ${format(wavelength*xScale,useNanometers?0:2)} ${xUnit}</title></circle>` : '';
    return {kelvin, markup:`<path d="${path}" fill="none" stroke="${color}" stroke-width="${kelvin===temperature?3:2}" stroke-dasharray="${dash}" stroke-linejoin="round" data-ce-bb-frozen="${kelvin}"/>${peakMarker}`};
  });
  const graphWidth = right-left;
  const spectrum = [
    {from:minX,to:visibleStart,fill:'#8371b4',shade:.065,label:'UV'},
    {from:visibleStart,to:visibleEnd,fill:'url(#ce-bb-colors)',shade:.36,label:'Synlig lys',short:'Synlig'},
    {from:visibleEnd,to:maxX,fill:'#c2a58b',shade:.04,label:'Infrarødt',short:'IR'}
  ].map(region => ({...region, start:clipX(region.from), end:clipX(region.to)})).filter(region => region.end > region.start);
  const gridLines = [
    ...xTicks.map(value => `M${x(value/xScale)} ${top}V${bottom}`),
    ...yTicks.map(value => `M${left} ${y(value/yScale)}H${right}`)
  ].join('');
  svg.setAttribute('viewBox', `0 0 ${width} ${height}`);
  svg.setAttribute('data-x-unit', xUnit);
  svg.setAttribute('data-x-min', minX);
  svg.setAttribute('data-x-max', maxX);
  svg.setAttribute('data-y-min', minY);
  svg.setAttribute('data-y-max', maxY);
  svg.innerHTML = `<defs>
    <clipPath id="ce-bb-clip"><rect x="${left}" y="${top}" width="${graphWidth}" height="${bottom-top}"/></clipPath>
    <linearGradient id="ce-bb-colors" gradientUnits="userSpaceOnUse" x1="${x(visibleStart)}" x2="${x(visibleEnd)}" y1="0" y2="0">
      <stop offset="0" stop-color="#9a57e9"/><stop offset=".15" stop-color="#7179f3"/><stop offset=".28" stop-color="#52c1ec"/>
      <stop offset=".40" stop-color="#64d890"/><stop offset=".50" stop-color="#eeea79"/><stop offset=".59" stop-color="#fca66e"/>
      <stop offset=".72" stop-color="#f16960"/><stop offset="1" stop-color="#cb4d6b"/>
    </linearGradient>
  </defs>
  ${width<320 ? `<text x="13" y="25" class="ce-bb-title">Spektral<tspan x="13" dy="16">utstråling</tspan></text><text x="13" y="59">${powerUnit} m⁻² ${xUnit}⁻¹</text>` : `<text x="${left}" y="27" class="ce-bb-title">Spektral utstråling</text><text x="${left}" y="48">${powerUnit} m⁻² ${xUnit}⁻¹</text>`}
  <g class="ce-bb-spectrum">${spectrum.map(({start,end,fill,label,short}) => {
    const spanWidth = end-start;
    const text = spanWidth >= 62 ? label : short || label;
    return `<rect x="${start}" y="${top-7}" width="${spanWidth}" height="5" fill="${fill}" opacity="${label === 'Synlig lys' ? .95 : .38}"/>${spanWidth >= (text.length*5.3+3) ? `<text class="ce-bb-region" x="${(start+end)/2}" y="${top-12}" text-anchor="middle">${text}</text>` : ''}`;
  }).join('')}</g>
  <rect x="${left}" y="${top}" width="${graphWidth}" height="${bottom-top}" fill="#0f1822" data-ce-bb-plot=""/>
  <g clip-path="url(#ce-bb-clip)">
    ${spectrum.map(({start,end,fill,shade,label}) => `<rect x="${start}" y="${top}" width="${end-start}" height="${bottom-top}" fill="${fill}" opacity="${shade}"${label==='Synlig lys'?' data-ce-bb-visible-band=""':''}/>`).join('')}
    <path d="${gridLines}" stroke="#8ca2b1" stroke-width=".65" opacity=".32"/>
    <path d="M${left} ${bottom} ${curve.replace(/^M/,'L')} L${right} ${bottom}Z" fill="#f8a66b" opacity=".09"/>
    ${snapshots.filter(({kelvin})=>kelvin!==temperature).map(({markup})=>markup).join('')}
    <path d="${curve}" fill="none" stroke="${activeColor}" stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" data-ce-bb-curve=""/>
    ${peakVisible ? `<path d="M${px} ${py}V${bottom}" stroke="#f6d4b0" stroke-dasharray="4 4" opacity=".67"/><circle cx="${px}" cy="${py}" r="4.3" fill="#ffe3b7" stroke="#a4643f" stroke-width="1.3"/>` : ''}
    ${snapshots.find(({kelvin})=>kelvin===temperature)?.markup || ''}
  </g>
  ${peakVisible ? `<text x="${peakLabelX}" y="${peakLabelY}" text-anchor="middle" class="ce-bb-peak">${peakTitle}</text>` : ''}
  <path d="M${left} ${top}V${bottom}H${right}" stroke="#90a3b2" fill="none"/>
  <g data-bb-axis="x">${xTicks.map(value => {
    const tx = x(value/xScale);
    return `<path d="M${tx} ${bottom}v5" stroke="#90a3b2"/><text x="${tx}" y="${bottom+20}" text-anchor="${tx > right-10 ? 'end' : 'middle'}">${axisFormat.format(value)}</text>`;
  }).join('')}
  <text id="ce-wavelength-unit" x="${(left+right)/2}" y="${bottom+42}" text-anchor="middle" class="ce-bb-title">Bølgelengde (${xUnit})</text>
  ${useNanometers ? `<text x="${(left+right)/2}" y="${bottom+59}" text-anchor="middle">1 µm = 1 000 nm</text>` : ''}</g>
  <g data-bb-axis="y">${yTicks.map(value => {
    const ty = y(value/yScale);
    return `<path d="M${left-5} ${ty}h5" stroke="#90a3b2"/><text x="${left-9}" y="${ty+4}" text-anchor="end">${axisFormat.format(value)}</text>`;
  }).join('')}</g>`;
  return peakVisible;
}

export function mountBlackbodyLab(root) {
  const get = selector => root.querySelector(selector);
  const svg = get('#ce-blackbody');
  if (!svg) return;
  const temperatureControl = get('#ce-temperature');
  const temperatureOutput = get('#ce-temperature-value');
  const unitControl = get('#ce-temperature-unit');
  const scale = get('#ce-temperature-scale');
  const scaleRuler = scale.querySelector('.ce-bb-scale-ruler');
  const presetButtons = Array.from(scale.querySelectorAll('[data-ce-temperature-preset]'));
  const ticks = get('.ce-bb-ticks');
  const rulerNumbers = get('.ce-bb-ruler-numbers');
  const source = get('#ce-source-light');
  const sourceStatus = source.querySelector('.ce-bb-source-state');
  const peakOutside = get('#ce-peak-outside');
  const thermometer = get('.ce-bb-mercury');
  const layout = get('.ce-bb-layout');
  const readout = get('#ce-blackbody-readout');
  const calculation = get('#ce-blackbody-calculation');
  const freezeButton = get('#ce-bb-freeze');
  const clearButton = get('#ce-bb-clear-frozen');
  const legend = get('#ce-bb-legend');
  const comparisonStatus = get('#ce-bb-comparison-status');
  let unit = 'K';
  let temperature = initialTemperature;
  let size = {width:650,height:370};
  let rulerHeight = 0;
  const frozen = [];
  let automatic = automaticAxes({minX:0,maxX:2,minY:0,maxY:100},temperature);
  const getPlot = () => ({left:size.width < 420 ? 47 : 54,right:size.width-18,top:89,bottom:size.height-72});
  const render = (domains, manual) => {
    svg.setAttribute('data-viewport',manual ? 'manual' : 'automatic');
    svg.setAttribute('data-frozen-count',frozen.length);
    peakOutside.hidden = renderGraph(svg,size,getPlot(),domains,temperature,frozen);
  };
  const viewport = mountBlackbodyViewport(svg,{initial:automatic,getPlot,onChange:render});
  const temperatureText = value => `${format(unit==='K'?value:Math.round(value-273.15))} ${unit}`;
  const tickPosition = value => 100-temperaturePosition(value);

  function drawThermometerRuler() {
    const height = scale.clientHeight || 244;
    if (height === rulerHeight) return;
    rulerHeight = height;
    const spacing = 28;
    let floor = 9;
    const positions = presetButtons.map(button=>{
      const value = Number(button.getAttribute('data-ce-temperature-preset'));
      const y = tickPosition(value)*height/100;
      const labelY = Math.max(y,floor);
      floor = labelY+spacing;
      return {button,value,y,labelY};
    });
    let ceiling = height-3;
    for (const position of positions.slice().reverse()) {
      position.labelY = Math.min(position.labelY,ceiling);
      ceiling = position.labelY-spacing;
    }
    scaleRuler.setAttribute('viewBox',`0 0 32 ${height}`);
    scaleRuler.innerHTML = positions.map(({button,value,y,labelY})=>{
      button.style.setProperty('--ce-bb-label',`${labelY}px`);
      return `<path d="M1 ${y}H6L25 ${labelY}H32"/><circle cx="1" cy="${y}" r="2" data-ce-preset-mark="${value}"/>`;
    }).join('');
  }

  function updateTemperatureDisplay() {
    const shown = temperatureText(temperature);
    temperatureOutput.textContent = shown;
    temperatureControl.setAttribute('aria-valuetext',shown);
    thermometer.style.setProperty('--ce-temperature-fill',`${temperaturePosition(temperature)}%`);
    unitControl.textContent = unit === 'K' ? '°C' : 'K';
    unitControl.setAttribute('aria-label',unit === 'K' ? 'Vis temperatur i grader celsius' : 'Vis temperatur i kelvin');
    for (const button of presetButtons) {
      const value = Number(button.getAttribute('data-ce-temperature-preset'));
      const description = `${button.textContent} · ${temperatureText(value)}`;
      button.setAttribute('aria-pressed',String(value===temperature));
      button.setAttribute('aria-label',description);
      button.setAttribute('title',description);
    }
  }

  function updateRulerNumbers() {
    rulerNumbers.innerHTML = rulerValues.map(value=>{
      const shown = unit==='K'?value:Math.round(value-273.15);
      return `<span style="--ce-bb-tick:${tickPosition(value)}%">${format(shown)}</span>`;
    }).join('');
  }

  function updateComparisonDisplay() {
    freezeButton.disabled = frozen.some(line=>line.temperature===temperature);
    clearButton.disabled = frozen.length===0;
    legend.hidden = frozen.length===0;
    const sample = (color,dash) => `<svg viewBox="0 0 26 9" aria-hidden="true"><path d="M2 4.5H24" fill="none" stroke="${color}" stroke-width="2"${dash?` stroke-dasharray="${dash}"`:''}/></svg>`;
    legend.innerHTML = frozen.length ? `<li>${sample(activeColor)}Aktiv · ${temperatureText(temperature)}</li>${frozen.map(line=>{
      const {temperature:kelvin,color,dash} = line;
      const name = presets.find(([value])=>value===kelvin)?.[1] || 'Fryst';
      const peak = blackbodyPhysics.peakWavelength(kelvin);
      const wavelength = peak<2?`${format(peak*1000)} nm`:`${format(peak,2)} µm`;
      return `<li data-ce-bb-frozen-legend="${kelvin}">${sample(color,dash)}${name} · ${temperatureText(kelvin)} · ${wavelength}</li>`;
    }).join('')}` : '';
  }

  function updateReadouts() {
    const peak = blackbodyPhysics.peakWavelength(temperature);
    const spectralPeak = blackbodyPhysics.spectralExitance(peak,temperature);
    const total = blackbodyPhysics.totalExitance(temperature);
    const useNanometers = peak < 2;
    const wavelength = useNanometers ? `${format(peak*1000)} nm` : `${format(peak,2)} µm`;
    const wavelengthConstant = useNanometers ? '2,898 · 10⁶ nm·K' : '2 898 µm·K';
    const spectralUnit = useNanometers ? ' nm<sup>−1</sup>' : ' µm<sup>−1</sup>';
    readout.innerHTML = readoutRow('Toppbølgelengde', wavelength) +
      readoutRow('Spektral utstråling ved toppen',powerText(spectralPeak/(useNanometers ? 1000 : 1),spectralUnit)) +
      readoutRow('Samlet utstråling',powerText(total));
    calculation.innerHTML = `<div class="calc-lines">${calculationRow('λ<sub>topp</sub>','=',fraction(wavelengthConstant,`${format(temperature)} K`))}${calculationRow('','≈',wavelength)}</div>
      <div class="calc-lines">${calculationRow(fraction('P','A'),'=',`σT⁴ = 5,67 · 10<sup>−8</sup> W m<sup>−2</sup> K<sup>−4</sup> · (${format(temperature)} K)⁴`)}${calculationRow('','≈',powerText(total))}</div>`;
    const visible = blackbodyPhysics.visibleExitance(temperature);
    const brightness = Math.log1p(visible/1000)/Math.log1p(visibleMaximum/1000);
    const chroma = sourceColor(temperature);
    const rgb = chroma.map(channel => Math.round(channel*brightness**.46));
    source.style.setProperty('--ce-bb-disc',`rgb(${rgb.join(',')})`);
    source.style.setProperty('--ce-bb-glow',`rgba(${chroma.join(',')},${Math.min(.56,brightness*.67)})`);
    source.setAttribute('data-color', rgb.join(','));
    source.setAttribute('data-brightness', String(brightness));
    const dark = rgb.every(channel => channel < 6);
    sourceStatus.textContent = dark ? 'Ingen synlig glød' : '';
    source.setAttribute('aria-label',dark ? 'Utsendt synlig lys. Ingen synlig glød.' : 'Utsendt synlig lys. Figuren viser omtrentlig lysstyrke og farge.');
  }

  function repaintComparison(keepManual=false) {
    const domains = fitComparisonAxes(automatic,[temperature,...frozen.map(line=>line.temperature)]);
    viewport.setAutomatic(domains,{keepManual});
    render(viewport.domains,viewport.manual);
    updateComparisonDisplay();
  }

  function setTemperature(value) {
    const next = Math.max(minimumTemperature,Math.min(maximumTemperature,Number(value)));
    if (!Number.isFinite(next) || next === temperature) return;
    temperature = next;
    temperatureControl.value = String(next);
    updateTemperatureDisplay();
    updateReadouts();
    automatic = automaticAxes(automatic,temperature);
    repaintComparison();
  }

  const sliderInput = () => setTemperature(temperatureControl.value);
  const selectPreset = event => setTemperature(event.currentTarget.getAttribute('data-ce-temperature-preset'));
  const freeze = () => {
    if (freezeButton.disabled) return;
    frozen.push({temperature,...frozenStyles[frozen.length%frozenStyles.length]});
    repaintComparison(true);
    comparisonStatus.textContent = `Fryste kurven ved ${temperatureText(temperature)}.`;
  };
  const clearFrozen = () => {
    frozen.length = 0;
    repaintComparison(true);
    comparisonStatus.textContent = 'Fjernet de fryste kurvene.';
  };
  const toggleUnit = () => {
    unit = unit === 'K' ? '°C' : 'K';
    updateTemperatureDisplay();
    updateRulerNumbers();
    updateComparisonDisplay();
  };
  const resize = () => {
    const width = Math.floor(svg.clientWidth || svg.getBoundingClientRect().width);
    if (width > 0 && size.width !== width) {
      size = {width,height:Math.round(Math.max(316,Math.min(426,width*.64)))};
      layout.style.setProperty('--ce-bb-chart-height',`${size.height}px`);
      render(viewport.domains,viewport.manual);
    }
    drawThermometerRuler();
  };
  ticks.innerHTML = [minimumTemperature,...Array.from({length:30},(_,index)=>(index+1)*500)].map(value=>`<i style="--ce-bb-tick:${tickPosition(value)}%"${rulerValues.includes(value)?' data-major':''}></i>`).join('');
  temperatureControl.addEventListener('input',sliderInput);
  presetButtons.forEach(button=>button.addEventListener('click',selectPreset));
  unitControl.addEventListener('click',toggleUnit);
  freezeButton.addEventListener('click',freeze);
  clearButton.addEventListener('click',clearFrozen);
  updateTemperatureDisplay();
  updateRulerNumbers();
  updateReadouts();
  updateComparisonDisplay();
  resize();
  render(viewport.domains,viewport.manual);
  const observer = typeof ResizeObserver === 'function' ? new ResizeObserver(resize) : null;
  observer?.observe(svg);
  observer?.observe(scale);
  return () => {
    observer?.disconnect();
    viewport.destroy();
    temperatureControl.removeEventListener('input',sliderInput);
    presetButtons.forEach(button=>button.removeEventListener('click',selectPreset));
    unitControl.removeEventListener('click',toggleUnit);
    freezeButton.removeEventListener('click',freeze);
    clearButton.removeEventListener('click',clearFrozen);
  };
}
