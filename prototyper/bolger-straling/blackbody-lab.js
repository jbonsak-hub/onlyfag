import {blackbodyPhysics, mountBlackbodyViewport, niceTicks} from './blackbody-viewport.js?v=20261129-stjerner-prototype';

const minimumTemperature = 250;
const maximumTemperature = 15000;
const initialTemperature = 5800;
const presets = [
  [288, 'Jordoverflaten'],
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

const styles = `<style>
.topic-page .ce-blackbody-model{max-width:none;margin:12px 0;padding:clamp(12px,2vw,22px);container-type:inline-size}
.ce-bb-layout{display:grid;grid-template-columns:minmax(0,1fr) 176px;gap:16px;align-items:start}
.ce-bb-chart{min-width:0}
.ce-blackbody-model #ce-blackbody{width:100%;height:auto;max-height:none;display:block;border-radius:12px;background:#14212c}
.ce-blackbody-model #ce-blackbody text{fill:#c1ced8;font-size:12px;font-variant-numeric:tabular-nums}
.ce-blackbody-model #ce-blackbody .ce-bb-title{fill:#eff5f7;font-size:14px;font-weight:650}
.ce-blackbody-model #ce-blackbody .ce-bb-region{font-size:11px;font-weight:600}
.ce-blackbody-model #ce-blackbody .ce-bb-peak{fill:#ffdcaa;font-size:12px;font-weight:650}
.ce-blackbody-model #ce-blackbody:focus-visible{outline:2px solid var(--green);outline-offset:3px}
.ce-bb-axis-help{margin:7px 0 0;color:var(--muted);font-size:12px;line-height:1.5}
.ce-bb-axis-help kbd{font:inherit;font-weight:650}
.ce-bb-axis-help [hidden]{display:none}
.ce-bb-side{display:grid;gap:12px;min-width:0}
.ce-bb-source{position:relative;display:grid;grid-template-rows:auto auto auto;place-items:center;min-height:134px;gap:8px;padding:10px 6px;overflow:hidden;border-radius:12px;background:radial-gradient(ellipse at 50% 65%,#253443,#14212c 75%);color:#eff5f7;text-align:center}
.ce-bb-source-label{font-size:12px;font-weight:600;line-height:1.3;z-index:1}
.ce-bb-disc{width:clamp(42px,6vw,58px);aspect-ratio:1;border-radius:50%;background:var(--ce-bb-disc,#e5d6bd);box-shadow:0 0 30px 9px var(--ce-bb-glow,transparent),inset 0 0 0 1px rgba(235,242,250,.16)}
.ce-bb-source-state{min-height:1em;font-size:11px;line-height:1;color:#bdcbd7;z-index:1}
.ce-bb-controls{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:6px;align-items:center}
.ce-bb-controls>label{grid-column:1/-1;font-size:12px;color:var(--muted);font-weight:650}
.ce-bb-controls output{font-size:17px;line-height:1.2;color:var(--ink);font-weight:700;white-space:nowrap;font-variant-numeric:tabular-nums}
.ce-blackbody-model #ce-temperature-unit{padding:4px 7px;min-height:29px;background:var(--surface);color:var(--green);border:1px solid var(--line);border-radius:6px;font:inherit;font-size:12px;font-weight:650;cursor:pointer}
.ce-bb-thermometer{grid-column:1/-1;justify-self:center;display:grid;grid-template-columns:34px minmax(0,1fr);gap:4px;align-items:stretch;padding:0 6px 8px 0}
.ce-bb-mercury{position:relative;width:34px;height:122px}
.ce-bb-mercury-column{position:absolute;left:12px;top:6px;bottom:6px;width:10px;border:1px solid #aebdc1;border-radius:9px;background:var(--bg);box-shadow:0 0 0 2px var(--surface)}
.ce-bb-mercury-column::before{content:'';position:absolute;inset:auto 2px 0;height:var(--ce-temperature-fill,38%);border-radius:6px;background:linear-gradient(#e48b5f,#b94436)}
.ce-bb-mercury-column::after{content:'';position:absolute;left:50%;bottom:-8px;translate:-50%;width:17px;height:17px;border-radius:50%;border:1px solid #983f34;background:#bb4b3b;box-shadow:0 0 0 2px var(--surface)}
.ce-blackbody-model #ce-temperature{appearance:none;writing-mode:vertical-lr;direction:rtl;position:absolute;inset:0;display:block;width:34px;min-width:0;height:100%;margin:0;padding:0;background:transparent;cursor:ns-resize}
.ce-blackbody-model #ce-temperature::-webkit-slider-runnable-track{width:100%;height:100%;background:transparent}
.ce-blackbody-model #ce-temperature::-moz-range-track{width:100%;height:100%;background:transparent}
.ce-blackbody-model #ce-temperature::-webkit-slider-thumb{appearance:none;width:34px;height:12px;border:1px solid #184f49;border-radius:5px;background:#4a9384;box-shadow:0 0 0 1px #f8fbf9}
.ce-blackbody-model #ce-temperature::-moz-range-thumb{width:32px;height:10px;border:1px solid #184f49;border-radius:5px;background:#4a9384;box-shadow:0 0 0 1px #f8fbf9}
.ce-blackbody-model #ce-temperature:focus-visible,.ce-blackbody-model #ce-temperature-unit:focus-visible{outline:2px solid var(--green);outline-offset:3px}
.ce-bb-scale{display:grid;position:relative;margin:6px 0;color:var(--muted);font-size:11px;line-height:1.15;white-space:nowrap}
.ce-bb-scale span{grid-area:1/1;height:fit-content;position:relative;top:calc(100% - var(--ce-bb-mark));translate:0 -50%;display:flex;align-items:center;gap:4px}
.ce-bb-scale span::before{content:'';width:7px;border-bottom:1px solid #8b9aa6}
.ce-bb-presets{display:grid;gap:3px;min-width:0;color:var(--muted);font-size:12px;font-weight:650}
.ce-blackbody-model #ce-temperature-preset{width:100%;min-width:0;padding:7px;border:1px solid var(--line);border-radius:6px;background:var(--bg);color:var(--ink);font-size:12px;font-weight:500}
.ce-bb-details{margin-top:12px;padding-top:10px;border-top:1px solid var(--line);font-size:13px}
.ce-bb-details summary{width:fit-content;color:var(--green);font-weight:650;cursor:pointer}
.ce-bb-details p{margin:11px 0 0}
.ce-bb-details .calc-lines{margin:10px 0}
#ce-blackbody-readout{display:flex;flex-wrap:wrap;gap:10px 22px;margin:10px 0 0}
#ce-blackbody-readout div{min-width:110px}
#ce-blackbody-readout dt{color:var(--muted);font-size:11px}
#ce-blackbody-readout dd{margin:2px 0 0;color:var(--ink);font-weight:650}
@container (max-width:590px){
  .ce-bb-layout{grid-template-columns:minmax(0,1fr);gap:12px}
  .ce-bb-side{grid-template-columns:minmax(0,1fr) minmax(120px,.82fr);gap:12px}
  .ce-bb-source{min-height:138px}
  .ce-bb-presets{grid-column:1/-1}
}
</style>`;

export const blackbodyLabHtml = `${styles}
<div class="model ce-blackbody-model" id="ce-blackbody-model" data-model-layout="custom">
  <div class="ce-bb-layout">
    <div class="ce-bb-chart">
      <svg id="ce-blackbody" viewBox="0 0 650 356" role="img" tabindex="0" aria-label="Strålingskurve for en svart stråler" aria-describedby="ce-axes-status" xmlns="http://www.w3.org/2000/svg"></svg>
      <p id="ce-axes-status" class="ce-bb-axis-help">Hold <kbd>Shift</kbd> og dra i grafen for å flytte utsnittet, eller langs en akse for å endre skalaen.<span class="sr-only"> Bruk piltastene for å flytte utsnittet, Shift sammen med piltastene for å endre skalaen og Home for å tilbakestille aksene.</span> <span id="ce-peak-outside" hidden>Toppen er utenfor utsnittet.</span></p>
    </div>
    <div class="ce-bb-side">
      <div class="ce-bb-source" id="ce-source-light" role="img" aria-label="Utsendt synlig lys">
        <span class="ce-bb-source-label">Utsendt synlig lys</span>
        <span class="ce-bb-disc" aria-hidden="true"></span>
        <span class="ce-bb-source-state" aria-hidden="true"></span>
      </div>
      <div class="ce-bb-controls">
        <label for="ce-temperature">Temperatur</label>
        <output id="ce-temperature-value" for="ce-temperature">5 800 K</output>
        <button type="button" id="ce-temperature-unit" aria-label="Vis temperatur i grader celsius">°C</button>
        <div class="ce-bb-thermometer">
          <div class="ce-bb-mercury">
            <div class="ce-bb-mercury-column" aria-hidden="true"></div>
            <input id="ce-temperature" type="range" orient="vertical" aria-orientation="vertical" min="${minimumTemperature}" max="${maximumTemperature}" value="${initialTemperature}" step="1">
          </div>
          <div class="ce-bb-scale" id="ce-temperature-scale" aria-hidden="true"></div>
        </div>
      </div>
      <label for="ce-temperature-preset" class="ce-bb-presets">
        Sammenlikn kilder
        <select id="ce-temperature-preset">
          <option value="">Egen temperatur</option>
          ${presets.map(([temperature, name]) => `<option value="${temperature}"${temperature === initialTemperature ? ' selected' : ''}>${name} · ${format(temperature)} K</option>`).join('')}
        </select>
      </label>
    </div>
  </div>
  <details class="ce-bb-details">
    <summary>Se verdier og beregninger</summary>
    <dl id="ce-blackbody-readout"></dl>
    <div id="ce-blackbody-calculation"></div>
    <p>Kurven viser hvor mye effekt en kvadratmeter av en ideell svart overflate sender ut ved hver bølgelengde. Vi beregner den med Plancks strålingslov, M<sub>λ</sub> = πB<sub>λ</sub>. Arealet under hele kurven gir den samlede utstrålingen per kvadratmeter.</p>
    <p>Aksene tilpasses når temperaturen endres. Les av tallene på aksene for å sammenlikne kurvene.</p>
    <p>Lysfiguren viser en omtrentlig farge og lysstyrke fra den synlige delen av kurven. Vi tegner alle kildene like store og komprimerer forskjellen i lysstyrke for å vise den på skjermen. Også kalde kilder stråler, hovedsakelig i infrarødt. Temperaturene i menyen er omtrentlige.</p>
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

function renderGraph(svg, size, plot, axes, temperature) {
  const {width, height} = size;
  const {left, right, top, bottom} = plot;
  const {minX,maxX,minY,maxY} = axes;
  const peak = blackbodyPhysics.peakWavelength(temperature);
  const peakDensity = blackbodyPhysics.spectralExitance(peak, temperature) / 1e6;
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
  const samples = Array.from({length:241}, (_, index) => minX + (maxX-minX) * index / 240);
  if (peak > minX && peak < maxX) {
    samples.push(peak);
    samples.sort((a,b) => a-b);
  }
  const curve = samples.map((value, i) => {
    const drawY = y(blackbodyPhysics.spectralExitance(value, temperature) / 1e6);
    const boundedY = Math.max(-1e6,Math.min(1e6,drawY));
    return `${i ? 'L' : 'M'}${x(value).toFixed(2)},${boundedY.toFixed(2)}`;
  }).join(' ');
  const peakVisible = peak >= minX && peak <= maxX && peakDensity >= minY && peakDensity <= maxY;
  const px = x(peak), py = y(peakDensity);
  const peakTitle = `${format(peak*xScale,useNanometers ? 0 : 2)} ${xUnit}`;
  const peakLabelX = Math.max(left+40,Math.min(right-40,px));
  const peakLabelY = py < top+22 ? py+22 : py-11;
  const graphWidth = right-left;
  const spectrum = [
    {from:minX,to:visibleStart,fill:'#8371b4',shade:.065,label:'UV'},
    {from:visibleStart,to:visibleEnd,fill:'url(#ce-bb-colors)',shade:.14,label:'Synlig lys',short:'Synlig'},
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
      <stop offset="0" stop-color="#9164c9"/><stop offset=".17" stop-color="#7377e3"/><stop offset=".32" stop-color="#4eafda"/>
      <stop offset=".43" stop-color="#6ccc90"/><stop offset=".55" stop-color="#ead674"/><stop offset=".68" stop-color="#e59163"/><stop offset="1" stop-color="#cf606a"/>
    </linearGradient>
  </defs>
  <text x="${width < 320 ? 13 : left}" y="21" class="ce-bb-title">Spektral utstråling</text>
  <text x="${right}" y="21" text-anchor="end">${powerUnit} m⁻² ${xUnit}⁻¹</text>
  <g class="ce-bb-spectrum">${spectrum.map(({start,end,fill,label,short}) => {
    const spanWidth = end-start;
    const text = spanWidth >= 62 ? label : short || label;
    return `<rect x="${start}" y="${top-7}" width="${spanWidth}" height="5" fill="${fill}" opacity="${label === 'Synlig lys' ? .95 : .38}"/>${spanWidth >= (text.length*5.3+3) ? `<text class="ce-bb-region" x="${(start+end)/2}" y="${top-12}" text-anchor="middle">${text}</text>` : ''}`;
  }).join('')}</g>
  <rect x="${left}" y="${top}" width="${graphWidth}" height="${bottom-top}" fill="#0f1822" data-ce-bb-plot=""/>
  <g clip-path="url(#ce-bb-clip)">
    ${spectrum.map(({start,end,fill,shade}) => `<rect x="${start}" y="${top}" width="${end-start}" height="${bottom-top}" fill="${fill}" opacity="${shade}"/>`).join('')}
    <path d="${gridLines}" stroke="#8ca2b1" stroke-width=".65" opacity=".32"/>
    <path d="M${left} ${bottom} ${curve.replace(/^M/,'L')} L${right} ${bottom}Z" fill="#f8a66b" opacity=".12"/>
    <path d="${curve}" fill="none" stroke="#ffc080" stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" data-ce-bb-curve=""/>
    ${peakVisible ? `<path d="M${px} ${py}V${bottom}" stroke="#f6d4b0" stroke-dasharray="4 4" opacity=".67"/><circle cx="${px}" cy="${py}" r="4.3" fill="#ffe3b7" stroke="#a4643f" stroke-width="1.3"/>` : ''}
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
  const presetControl = get('#ce-temperature-preset');
  const temperatureOutput = get('#ce-temperature-value');
  const unitControl = get('#ce-temperature-unit');
  const scale = get('#ce-temperature-scale');
  const source = get('#ce-source-light');
  const sourceStatus = source.querySelector('.ce-bb-source-state');
  const peakOutside = get('#ce-peak-outside');
  const thermometer = get('.ce-bb-mercury');
  const readout = get('#ce-blackbody-readout');
  const calculation = get('#ce-blackbody-calculation');
  let unit = 'K';
  let temperature = initialTemperature;
  let size = {width:650,height:356};
  let automatic = automaticAxes({minX:0,maxX:2,minY:0,maxY:100},temperature);
  const getPlot = () => ({left:size.width < 420 ? 47 : 54,right:size.width-18,top:56,bottom:size.height-72});
  const render = (domains, manual) => {
    svg.setAttribute('data-viewport',manual ? 'manual' : 'automatic');
    peakOutside.hidden = renderGraph(svg,size,getPlot(),domains,temperature);
  };
  const viewport = mountBlackbodyViewport(svg,{initial:automatic,getPlot,onChange:render});

  function updateTemperatureDisplay() {
    const display = value => `${format(unit === 'K' ? value : Math.round(value-273.15))} ${unit}`;
    const shown = display(temperature);
    temperatureOutput.textContent = shown;
    temperatureControl.setAttribute('aria-valuetext',shown);
    thermometer.style.setProperty('--ce-temperature-fill',`${temperaturePosition(temperature)}%`);
    const marks = [[maximumTemperature,display(maximumTemperature)],[9900,'Sirius A'],[5800,'Sola'],[2800,'Glødetråd'],[288,'Jorda']];
    scale.innerHTML = marks.map(([value,label]) => `<span style="--ce-bb-mark:${temperaturePosition(value)}%">${label}</span>`).join('');
    unitControl.textContent = unit === 'K' ? '°C' : 'K';
    unitControl.setAttribute('aria-label',unit === 'K' ? 'Vis temperatur i grader celsius' : 'Vis temperatur i kelvin');
    for (const option of presetControl.options) {
      const preset = presets.find(([value]) => Number(option.value) === value);
      if (preset) option.textContent = `${preset[1]} · ${display(preset[0])}`;
    }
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

  function setTemperature(value) {
    const next = Math.max(minimumTemperature,Math.min(maximumTemperature,Number(value)));
    if (!Number.isFinite(next) || next === temperature) return;
    temperature = next;
    updateTemperatureDisplay();
    updateReadouts();
    automatic = automaticAxes(automatic,temperature);
    viewport.setAutomatic(automatic);
    render(viewport.domains,viewport.manual);
  }

  const sliderInput = () => {
    const next = temperatureControl.value;
    presetControl.value = presets.some(([value]) => value === Number(next)) ? next : '';
    setTemperature(next);
  };
  const presetChange = () => {
    if (presetControl.value) {
      temperatureControl.value = presetControl.value;
      setTemperature(temperatureControl.value);
    }
  };
  const toggleUnit = () => {
    unit = unit === 'K' ? '°C' : 'K';
    updateTemperatureDisplay();
  };
  const resize = () => {
    const width = Math.floor(svg.clientWidth || svg.getBoundingClientRect().width);
    if (width > 0 && size.width !== width) {
      size = {width,height:Math.round(Math.max(276,Math.min(384,width*.55)))};
      render(viewport.domains,viewport.manual);
    }
  };
  temperatureControl.addEventListener('input',sliderInput);
  presetControl.addEventListener('change',presetChange);
  unitControl.addEventListener('click',toggleUnit);
  updateTemperatureDisplay();
  updateReadouts();
  resize();
  render(viewport.domains,viewport.manual);
  const observer = typeof ResizeObserver === 'function' ? new ResizeObserver(resize) : null;
  observer?.observe(svg);
  return () => {
    observer?.disconnect();
    viewport.destroy();
    temperatureControl.removeEventListener('input',sliderInput);
    presetControl.removeEventListener('change',presetChange);
    unitControl.removeEventListener('click',toggleUnit);
  };
}
