import {blackbodyPhysics, fitComparisonAxes, fitLogComparisonAxes, mountBlackbodyViewport, niceLogTicks, niceTicks} from './blackbody-viewport.js?v=20261130-planck-visning';
import {mountPlanckColorDialog,planckColorDialogHtml} from './planck-color-dialog.js?v=20261209-fargeskala';
import {apparentColor} from './stellar-color.js?v=20261215-planck';

const minimumTemperature = 250;
const maximumTemperature = 25000;
const initialTemperature = 5800;
const celsiusOffset = 273.15;
const temperatureSliderSteps = 1000;
const temperatureRatio = maximumTemperature / minimumTemperature;
const solarExitance = blackbodyPhysics.totalExitance(initialTemperature);
const presets = [
  [288, 'Jorda'],
  [310, 'Menneskekroppen'],
  [2800, 'Glødetråd'],
  [3500, 'Betelgeuse'],
  [5800, 'Sola'],
  [9900, 'Sirius A'],
  [12100, 'Rigel'],
  [17200, 'Haedus'],
  [21750, 'Bellatrix']
];
const starInfo = {
  3500:{id:'ce-bb-betelgeuse-info',name:'Betelgeuse',text:'Betelgeuse er en rød superkjempe i stjernebildet Orion. På kartet ser du stjernen ved den øvre venstre skulderen.',map:'orion-betelgeuse.svg',alt:'Stjernekart over Orion med Betelgeuse markert ved den øvre venstre skulderen.'},
  9900:{id:'ce-bb-sirius-info',name:'Sirius A',text:'Sett fra jorda er Sirius den klareste stjernen på nattehimmelen.'},
  12100:{id:'ce-bb-rigel-info',name:'Rigel',text:'Rigel er en blåhvit superkjempe i stjernebildet Orion. På kartet ser du stjernen nederst til høyre ved foten.',map:'orion-rigel.svg',alt:'Stjernekart over Orion med Rigel markert nederst til høyre.'},
  17200:{id:'ce-bb-haedus-info',name:'Haedus',text:'Haedus er en varm, blåhvit stjerne i stjernebildet Kusken.'},
  21750:{id:'ce-bb-bellatrix-info',name:'Bellatrix',text:'Bellatrix er en varm, blåhvit stjerne i Orion. På kartet ser du stjernen ved den øvre høyre skulderen.',map:'orion-bellatrix.svg',alt:'Stjernekart over Orion med Bellatrix markert ved den øvre høyre skulderen.'}
};
const visibleStart = .38;
const visibleEnd = .78;
const visibleMaximum = blackbodyPhysics.visibleExitance(maximumTemperature);
// Display convention: fade in from the approximate onset of visible glow
// (Draper point) to the filament preset. The halo still grows for hotter sources.
const glowStart = 798;
const fullColorTemperature = 2800;
const format = (value, digits = 0) => value.toLocaleString('nb-NO', {maximumFractionDigits: digits});
const temperatureFraction = kelvin => Math.log(kelvin/minimumTemperature) / Math.log(temperatureRatio);
const sliderPosition = kelvin => Math.round(temperatureFraction(kelvin) * temperatureSliderSteps);
const temperatureAtPosition = position => Math.round(minimumTemperature * temperatureRatio ** (position/temperatureSliderSteps));
const initialSliderPosition = sliderPosition(initialTemperature);

const frozenStyles = [
  {color:'#76d6f3',dash:'8 4'},
  {color:'#cbadff',dash:'3 4'},
  {color:'#a8e492',dash:'11 3 2 3'},
  {color:'#ff9fb4',dash:'5 5'},
  {color:'#efdd88',dash:'2 3 8 3'}
];
const activeColor = '#ffc080';
const rulerValues = [maximumTemperature,10000,5000,2500,1000,500,minimumTemperature];
const rulerTicks = [...new Set([
  ...rulerValues,
  ...[100,1000,10000].flatMap(decade => Array.from({length:9},(_,index)=>(index+1)*decade))
])].filter(value=>value>=minimumTemperature && value<=maximumTemperature);

const styles = `<style>
.topic-page .ce-blackbody-model{position:relative;max-width:none;margin:12px 0;padding:clamp(12px,2vw,22px);container-type:inline-size}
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
.ce-bb-graph-header{position:absolute;inset:14px clamp(20px,4.2cqw,46px) auto 13px;display:grid;grid-template-columns:minmax(0,1fr) auto;gap:8px 12px;align-items:start;color:#eff5f7;pointer-events:none}
.ce-bb-graph-title{display:block;font-size:15px;font-weight:650;line-height:1.25}
.ce-bb-graph-title span{white-space:nowrap}
.ce-bb-density-unit{display:block;margin-top:6px;color:#c1ced8;font-size:11px;line-height:1.25}
.ce-bb-density-unit span{white-space:nowrap}
.ce-blackbody-model #ce-source-light{display:grid;grid-template-columns:52px 54px;gap:6px;align-items:center;padding:2px 2px 5px;color:#eff5f7;border:0;border-radius:8px;background:none;box-shadow:none;text-align:right;cursor:pointer;pointer-events:auto}
.ce-bb-source-label{position:relative;z-index:1;font-size:11px;font-weight:650;line-height:1.2}
.ce-bb-source-label>span:first-child{text-decoration:underline;text-underline-offset:2px}
.ce-bb-disc{width:54px;aspect-ratio:1;border-radius:50%;background:var(--ce-bb-disc,#e5d6bd);box-shadow:0 0 25px 6px var(--ce-bb-glow,transparent),inset 0 0 0 1px rgba(235,242,250,.24)}
.ce-bb-source-state{display:block;font-size:9px;color:#bdcbd7;margin-top:3px}
.ce-bb-source-state:empty{display:none}
.ce-blackbody-model #ce-source-light:focus-visible{outline:2px solid #ffdbad;outline-offset:3px}
.ce-bb-tooltip{position:absolute;z-index:8;left:var(--ce-bb-info-left,8px);top:var(--ce-bb-info-top,0px);width:min(262px,calc(100% - 18px));box-sizing:border-box;padding:10px 12px;border:1px solid var(--line);border-radius:9px;background:var(--surface);color:var(--ink);box-shadow:0 6px 20px #0f182233;font-size:12px;line-height:1.45;scroll-margin:62px 0 12px}
.ce-bb-tooltip p{margin:0}
.ce-bb-tooltip strong{display:block;margin-bottom:4px;color:var(--green)}
.ce-bb-tooltip img{display:block;max-width:100%;height:auto;margin:8px auto 0;border-radius:5px}
.ce-bb-controls{height:var(--ce-bb-chart-height,364px);min-height:330px;display:grid;grid-template-columns:minmax(0,1fr) auto;grid-template-rows:auto auto minmax(0,1fr);gap:7px 6px;align-items:center;padding-left:14px;border-left:1px solid var(--line)}
.ce-bb-controls>label{grid-column:1/-1;font-size:13px;color:var(--ink);font-weight:650}
.ce-bb-temperature-scale-note{color:var(--muted);font-size:11px;font-weight:500}
.ce-bb-temperature-field{position:relative;display:flex;align-items:center;min-width:0}
.ce-bb-temperature-field input{width:100%;min-width:0;height:36px;padding:4px 34px 4px 9px;border:1px solid var(--line);border-radius:7px;background:var(--bg);color:var(--ink);font:inherit;font-size:17px;font-weight:650;font-variant-numeric:tabular-nums}
.ce-bb-temperature-field input:focus{outline:2px solid var(--green);outline-offset:1px}
.ce-bb-temperature-field span{position:absolute;right:10px;color:var(--muted);font-size:14px;font-weight:650;pointer-events:none}
.ce-blackbody-model #ce-temperature-unit{padding:4px 7px;min-height:36px;min-width:39px;background:var(--surface);color:var(--green);border:1px solid var(--line);border-radius:7px;font:inherit;font-size:14px;font-weight:650;cursor:pointer}
.ce-bb-thermometer{grid-column:1/-1;align-self:stretch;position:relative;display:grid;grid-template-columns:37px 28px minmax(0,1fr);align-items:stretch;margin:7px 0 11px}
.ce-bb-ruler-numbers,.ce-bb-mercury,.ce-bb-scale{position:relative;min-width:0}
.ce-bb-ruler-numbers span{position:absolute;right:4px;top:var(--ce-bb-tick);translate:0 -50%;color:var(--muted);font-size:10px;line-height:1.2;font-variant-numeric:tabular-nums;white-space:nowrap}
.ce-bb-mercury-column{position:absolute;left:10px;top:0;bottom:0;width:8px;border:1px solid #a2b7b2;border-radius:8px;background:var(--bg)}
.ce-bb-mercury-column::before{content:'';position:absolute;inset:auto 1px 0;height:var(--ce-temperature-fill,68%);border-radius:5px;background:linear-gradient(#e39762,#b94436)}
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
.ce-blackbody-model .ce-bb-color-launcher{min-height:34px;margin:8px 0 0 14px;padding:5px 10px;border:1px solid var(--line);border-radius:6px;background:var(--surface);color:var(--green);font:inherit;font-size:12px;font-weight:650;cursor:pointer}
.ce-bb-color-launcher:focus-visible{outline:2px solid var(--green);outline-offset:2px}
.ce-bb-comparison{grid-column:1/-1;min-width:0}
.ce-bb-toolbar{display:flex;gap:8px 20px;flex-wrap:wrap;align-items:center}
.ce-bb-actions{display:flex;gap:7px;flex-wrap:wrap;align-items:center}
.ce-bb-actions button{padding:5px 9px;min-height:32px;border:1px solid var(--line);border-radius:6px;background:var(--surface);color:var(--green);font:inherit;font-size:12px;font-weight:650;cursor:pointer}
.ce-bb-actions button:disabled{cursor:default;opacity:.64}
.ce-bb-view-options{min-width:0;display:flex;flex-wrap:wrap;align-items:center;gap:0 14px;margin:0;padding:0 0 0 19px;border:0;border-inline-start:1px solid var(--line)}
.ce-bb-view-options label{min-height:32px;display:flex;gap:5px;align-items:center;font-size:12px;color:var(--ink);cursor:pointer}
.ce-bb-view-options input{margin:0;accent-color:var(--green)}
.ce-bb-view-options label:has(input:checked){font-weight:650}
.ce-bb-exitance{max-width:520px;margin:9px 0 0;padding:8px 10px;border:1px solid var(--line);border-radius:7px;background:var(--bg)}
.ce-bb-exitance table{width:100%;table-layout:fixed;border-collapse:collapse;font-size:12px;line-height:1.4;font-variant-numeric:tabular-nums}
.ce-bb-exitance caption{text-align:start;font-weight:650;margin-bottom:4px}
.ce-bb-exitance th,.ce-bb-exitance td{text-align:end;padding:4px 0 4px 7px;white-space:nowrap}
.ce-bb-exitance th:first-child{text-align:start;padding-left:0;white-space:normal;overflow-wrap:anywhere;hyphens:auto}
.ce-bb-exitance thead{border-bottom:1px solid var(--line);color:var(--muted)}
.ce-bb-exitance thead th:nth-child(2){width:38%}
.ce-bb-exitance thead th:nth-child(3){width:30%}
.ce-bb-exitance tbody tr+tr{border-top:1px solid var(--line)}
.ce-bb-exitance td{font-weight:650}
.ce-bb-exitance th small{display:block;color:var(--muted);font-size:11px;font-weight:500;white-space:nowrap}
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
  .ce-blackbody-model .ce-bb-color-launcher{margin-inline-start:0}
  .ce-bb-actions{margin-top:0}
  .ce-bb-view-options{flex-basis:100%;padding:4px 0 0;border-inline-start:0;border-top:1px solid var(--line)}
}
@container (max-width:375px){
  .ce-bb-graph-header{gap:8px}
  .ce-bb-graph-title{font-size:13px}
}
</style>`;

export const blackbodyLabHtml = `${styles}
<div class="model ce-blackbody-model" id="ce-blackbody-model" data-model-layout="custom">
  <div class="ce-bb-layout">
    <div class="ce-bb-chart">
      <div class="ce-bb-chart-graphic">
        <svg id="ce-blackbody" viewBox="0 0 650 370" role="img" tabindex="0" aria-labelledby="ce-bb-graph-title" aria-describedby="ce-axes-status" xmlns="http://www.w3.org/2000/svg"></svg>
        <div class="ce-bb-graph-header">
          <div>
            <strong class="ce-bb-graph-title" id="ce-bb-graph-title">Utstrålingskurve for gjenstand med temperatur <span id="ce-bb-graph-temperature">5 800 K</span></strong>
            <span class="ce-bb-density-unit" id="ce-bb-density-unit"></span>
          </div>
          <button type="button" id="ce-source-light" aria-describedby="ce-bb-color-info">
            <span class="ce-bb-source-label"><span>Fargen vi ser</span> <span aria-hidden="true">→</span><span class="ce-bb-source-state"></span></span>
            <span class="ce-bb-disc" aria-hidden="true"></span>
          </button>
        </div>
      </div>
      <p id="ce-axes-status" class="ce-bb-axis-help">Hold <kbd>Shift</kbd> og dra i grafen for å flytte utsnittet, eller langs en akse for å endre skalaen.<span class="sr-only"> Bruk piltastene for å flytte utsnittet, Shift sammen med piltastene for å endre skalaen og Home for å tilbakestille aksene.</span> <span id="ce-peak-outside" hidden>Toppen til den aktive kurven er utenfor utsnittet.</span> <span id="ce-bb-log-note" hidden>På logaritmiske akser svarer like avstander til samme faktor.</span></p>
    </div>
    <div class="ce-bb-side">
      <div class="ce-bb-controls">
        <label for="ce-temperature">Temperatur <span class="ce-bb-temperature-scale-note">(logaritmisk skala)</span></label>
        <div class="ce-bb-temperature-field">
          <input type="text" id="ce-temperature-value" inputmode="decimal" enterkeyhint="done" autocomplete="off" spellcheck="false" aria-label="Temperatur i kelvin" value="${initialTemperature}">
          <span id="ce-temperature-suffix" aria-hidden="true">K</span>
        </div>
        <button type="button" id="ce-temperature-unit" aria-label="Vis temperatur i grader celsius" aria-describedby="ce-bb-kelvin-info">°C</button>
        <div class="ce-bb-thermometer">
          <div class="ce-bb-ruler-numbers" aria-hidden="true"></div>
          <div class="ce-bb-mercury">
            <div class="ce-bb-ticks" aria-hidden="true"></div>
            <div class="ce-bb-mercury-column" aria-hidden="true"></div>
            <input id="ce-temperature" type="range" orient="vertical" aria-orientation="vertical" min="0" max="${temperatureSliderSteps}" value="${initialSliderPosition}" step="1">
          </div>
          <div class="ce-bb-scale" id="ce-temperature-scale">
            <svg class="ce-bb-scale-ruler" aria-hidden="true"></svg>
            ${presets.slice().reverse().map(([temperature,name])=>`<button type="button" data-ce-temperature-preset="${temperature}" aria-pressed="${temperature===initialTemperature}"${starInfo[temperature]?` aria-describedby="${starInfo[temperature].id}"`:''}>${name}</button>`).join('')}
          </div>
        </div>
      </div>
      <button type="button" class="ce-bb-color-launcher" id="ce-bb-open-color" aria-haspopup="dialog" aria-controls="ce-bb-color-dialog" aria-expanded="false">Se glødefargen i RGB-kartet</button>
    </div>
    <div class="ce-bb-comparison">
      <div class="ce-bb-toolbar">
        <div class="ce-bb-actions">
          <button type="button" id="ce-bb-freeze">Frys graf</button>
          <button type="button" id="ce-bb-clear-frozen" disabled>Fjern fryste grafer</button>
        </div>
        <fieldset class="ce-bb-view-options">
          <legend class="sr-only">Visning av grafen</legend>
          <label><input type="checkbox" id="ce-bb-log-axes"> Logaritmiske akser</label>
          <label><input type="checkbox" id="ce-bb-show-spectrum" checked> Farger i spekteret</label>
          <label><input type="checkbox" id="ce-bb-show-peaks" checked> Marker toppene</label>
          <label><input type="checkbox" id="ce-bb-show-exitance" aria-controls="ce-bb-exitance"> Utstrålingstetthet</label>
        </fieldset>
      </div>
      <ul class="ce-bb-legend" id="ce-bb-legend" aria-label="Kurver i diagrammet" hidden></ul>
      <div class="ce-bb-exitance" id="ce-bb-exitance" hidden>
        <table>
          <caption>Samlet effekt per kvadratmeter overflate</caption>
          <thead><tr><th scope="col">Kurve</th><th scope="col">W/m²</th><th scope="col">× Sola</th></tr></thead>
          <tbody id="ce-bb-exitance-rows"></tbody>
        </table>
      </div>
      <span id="ce-bb-comparison-status" class="sr-only" role="status"></span>
    </div>
  </div>
  <details class="ce-bb-details">
    <summary>Se verdier og beregninger (beregninger fra Fysikk 1)</summary>
    <dl id="ce-blackbody-readout"></dl>
    <div id="ce-blackbody-calculation"></div>
    <p>Kurven viser hvor mye effekt en kvadratmeter av en ideell svart overflate sender ut ved hver bølgelengde. Vi beregner den med Plancks strålingslov, M<sub>λ</sub> = πB<sub>λ</sub>. På lineære akser gir arealet under hele kurven den samlede utstrålingen per kvadratmeter.</p>
    <p>Alle kurvene tegnes langs de samme aksene. En varm kilde kan derfor få en kjølig kilde til å ligge nesten langs bunnen. Les av tallene på aksene for å sammenlikne kurvene.</p>
    <p>Fargen på sirkelen er beregnet fra hele det synlige spekteret og øyets følsomhet for ulike bølgelengder (CIE 1931). Vi tilpasser lysstyrken til skjermen slik at du kan sammenligne fargene. Også kalde gjenstander stråler, hovedsakelig i infrarødt.</p>
  </details>
  ${planckColorDialogHtml({maximumPosition:temperatureSliderSteps,initialPosition:initialSliderPosition})}
  <div class="ce-bb-tooltip" id="ce-bb-color-info" role="tooltip" hidden><strong>Hvordan får lyset farge?</strong><p>Øyet oppfatter blandingen av alle bølgelengdene gjenstanden sender ut i det synlige området. En bølgelengde bidrar mer når gjenstanden sender ut mer lys ved den bølgelengden. Ultrafiolett og infrarødt lys er usynlig for oss og bidrar derfor ikke til fargen.</p></div>
  <div class="ce-bb-tooltip" id="ce-bb-kelvin-info" role="tooltip" hidden><strong>Kelvin</strong><p>Kelvinskalaen starter ved det absolutte nullpunktet, der 0 K = −273,15 °C. En temperaturøkning på 1 K er like stor som en økning på 1 °C.</p></div>
  ${Object.values(starInfo).map(({id,name,text,map,alt})=>`<div class="ce-bb-tooltip" id="${id}" role="tooltip" hidden><strong>${name}</strong><p>${text}</p>${map?`<img src="${new URL(map,import.meta.url).href}" alt="${alt}" width="240" height="180">`:''}</div>`).join('')}
</div>`;

const readoutRow = (label, value) => `<div><dt>${label}</dt><dd>${value}</dd></div>`;
const fraction = (num, den) => `<span class="frac"><span class="num">${num}</span><span class="den">${den}</span></span>`;
const calculationRow = (left, sign, right) => `<div class="calc-row"><span class="calc-lhs">${left}</span><span class="calc-eq">${sign}</span><span class="calc-rhs">${right}</span></div>`;
const axisFormat = new Intl.NumberFormat('nb-NO', {maximumSignificantDigits: 4});
const superscriptDigits = '⁰¹²³⁴⁵⁶⁷⁸⁹';
function scientificText(value) {
  const exponent=Math.floor(Math.log10(value)+1e-12);
  const mantissa=axisFormat.format(value/10**exponent);
  const power=String(exponent).replace(/./g,digit=>digit==='-'?'⁻':superscriptDigits[digit]);
  return `${mantissa==='1'?'':mantissa+' · '}10${power}`;
}
const logTickText = value => value<.001||value>=1e5 ? scientificText(value) : axisFormat.format(value);
const powerPrefix = value => value >= 1e6 ? [1e6, 'MW'] : value >= 1e3 ? [1e3, 'kW'] : [1, 'W'];
const powerText = (value, extra = '') => {
  const [scale, prefix] = powerPrefix(value);
  return `${format(value / scale, 2)} ${prefix} m<sup>−2</sup>${extra}`;
};

function automaticAxes(previous, temperature) {
  const {yMax} = blackbodyPhysics.adaptiveLimits({xMax:previous.maxX,yMax:previous.maxY}, temperature);
  const peak = blackbodyPhysics.peakWavelength(temperature);
  const peakFraction = peak / previous.maxX;
  // Keep visible wavelengths in view even when the peak is in the far ultraviolet.
  const preferredWidth = Math.max(peak * 3.6, .9);
  const increment = 10 ** Math.floor(Math.log10(preferredWidth)) / 2;
  const width = Math.ceil(preferredWidth / increment) * increment;
  return {minX:0,maxX:peakFraction < .2 || peakFraction > .48 ? width : previous.maxX,minY:0,maxY:yMax};
}

function curveData(temperature, from, to, x, y, logarithmic) {
  const peak = blackbodyPhysics.peakWavelength(temperature);
  const peakDensity = blackbodyPhysics.spectralExitance(peak,temperature)/1e6;
  const samples = Array.from({length:241}, (_, index) => logarithmic ? from*(to/from)**(index/240) : from+(to-from)*index/240);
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

function renderGraph(svg, size, plot, axes, temperature, frozen, {logarithmic,showPeaks,showSpectrum}) {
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
  const ratio = logarithmic ?
    (value,min,max)=>value>0?Math.log10(value/min)/Math.log10(max/min):-5 :
    (value,min,max)=>(value-min)/(max-min);
  const x = value => left + ratio(value,minX,maxX) * (right - left);
  const y = value => bottom - ratio(value,minY,maxY) * (bottom - top);
  const clipX = value => Math.max(left,Math.min(right,x(value)));
  const ticks = logarithmic ? niceLogTicks : niceTicks;
  const tickText = logarithmic ? logTickText : value=>axisFormat.format(value);
  const xTicks = ticks(minX*xScale,maxX*xScale,Math.max(4,Math.floor((right-left)/69)));
  const yTicks = ticks(minY*yScale,maxY*yScale,Math.max(3,Math.floor((bottom-top)/44)));
  const {path:curve,peakDensity} = curveData(temperature,minX,maxX,x,y,logarithmic);
  const visible = (wavelength,density) => wavelength >= minX && wavelength <= maxX && density >= minY && density <= maxY;
  const peakVisible = visible(peak,peakDensity);
  const px = x(peak), py = y(peakDensity);
  const peakTitle = `${format(peak*xScale,useNanometers ? 0 : 2)} ${xUnit}`;
  const peakLabelX = Math.max(left+40,Math.min(right-40,px));
  const peakLabelY = py < top+22 ? py+22 : py-11;
  const snapshots = frozen.map(({temperature:kelvin,color,dash})=>{
    const {path,peak:wavelength,peakDensity:density} = curveData(kelvin,minX,maxX,x,y,logarithmic);
    const cx=x(wavelength), cy=y(density);
    const peakMarker = showPeaks && visible(wavelength,density) ? `<circle cx="${cx}" cy="${cy}" r="${kelvin===temperature?6.4:4.4}" fill="none" stroke="${color}" stroke-width="1.8" data-ce-bb-frozen-peak="${kelvin}"><title>${format(kelvin,2)} K · ${format(wavelength*xScale,useNanometers?0:2)} ${xUnit}</title></circle>` : '';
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
  const spectralColors = [[0,'#9a57e9'],[.15,'#7179f3'],[.28,'#52c1ec'],[.40,'#64d890'],[.50,'#eeea79'],[.59,'#fca66e'],[.72,'#f16960'],[1,'#cb4d6b']];
  const colorStops = spectralColors.map(([offset,color])=>{
    const wavelength=visibleStart+offset*(visibleEnd-visibleStart);
    return `<stop offset="${ratio(wavelength,visibleStart,visibleEnd)}" stop-color="${color}"/>`;
  }).join('');
  const markActivePeak = showPeaks && peakVisible;
  svg.setAttribute('viewBox', `0 0 ${width} ${height}`);
  svg.setAttribute('data-x-unit', xUnit);
  svg.setAttribute('data-x-min', minX);
  svg.setAttribute('data-x-max', maxX);
  svg.setAttribute('data-y-min', minY);
  svg.setAttribute('data-y-max', maxY);
  svg.innerHTML = `<defs>
    <clipPath id="ce-bb-clip"><rect x="${left}" y="${top}" width="${graphWidth}" height="${bottom-top}"/></clipPath>
    <linearGradient id="ce-bb-colors" gradientUnits="userSpaceOnUse" x1="${x(visibleStart)}" x2="${x(visibleEnd)}" y1="0" y2="0">
      ${colorStops}
    </linearGradient>
  </defs>
  <g class="ce-bb-spectrum">${spectrum.map(({start,end,fill,label,short}) => {
    const spanWidth = end-start;
    const text = spanWidth >= 62 ? label : short || label;
    return `<rect x="${start}" y="${top-7}" width="${spanWidth}" height="5" fill="${showSpectrum?fill:'#8ca2b1'}" opacity="${label === 'Synlig lys' ? .95 : .38}"/>${spanWidth >= (text.length*5.3+3) ? `<text class="ce-bb-region" x="${(start+end)/2}" y="${top-12}" text-anchor="middle">${text}</text>` : ''}`;
  }).join('')}</g>
  <rect x="${left}" y="${top}" width="${graphWidth}" height="${bottom-top}" fill="#0f1822" data-ce-bb-plot=""/>
  <g clip-path="url(#ce-bb-clip)">
    ${showSpectrum ? spectrum.map(({start,end,fill,shade,label}) => `<rect x="${start}" y="${top}" width="${end-start}" height="${bottom-top}" fill="${fill}" opacity="${shade}"${label==='Synlig lys'?' data-ce-bb-visible-band=""':''}/>`).join('') : ''}
    <path d="${gridLines}" stroke="#8ca2b1" stroke-width=".65" opacity=".32"/>
    ${logarithmic?'':`<path d="M${left} ${bottom} ${curve.replace(/^M/,'L')} L${right} ${bottom}Z" fill="#f8a66b" opacity=".09" data-ce-bb-area=""/>`}
    ${snapshots.filter(({kelvin})=>kelvin!==temperature).map(({markup})=>markup).join('')}
    <path d="${curve}" fill="none" stroke="${activeColor}" stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" data-ce-bb-curve=""/>
    ${markActivePeak ? `<path d="M${px} ${py}V${bottom}" stroke="#f6d4b0" stroke-dasharray="4 4" opacity=".67"/><circle cx="${px}" cy="${py}" r="4.3" fill="#ffe3b7" stroke="#a4643f" stroke-width="1.3" data-ce-bb-peak=""/>` : ''}
    ${snapshots.find(({kelvin})=>kelvin===temperature)?.markup || ''}
  </g>
  ${markActivePeak ? `<text x="${peakLabelX}" y="${peakLabelY}" text-anchor="middle" class="ce-bb-peak">${peakTitle}</text>` : ''}
  <path d="M${left} ${top}V${bottom}H${right}" stroke="#90a3b2" fill="none"/>
  <g data-bb-axis="x">${xTicks.map(value => {
    const tx = x(value/xScale);
    return `<path d="M${tx} ${bottom}v5" stroke="#90a3b2"/><text x="${tx}" y="${bottom+20}" text-anchor="${tx > right-10 ? 'end' : 'middle'}">${tickText(value)}</text>`;
  }).join('')}
  <text id="ce-wavelength-unit" x="${(left+right)/2}" y="${bottom+42}" text-anchor="middle" class="ce-bb-title">Bølgelengde (${xUnit})</text>
  ${useNanometers ? `<text x="${(left+right)/2}" y="${bottom+59}" text-anchor="middle">1 µm = 1 000 nm</text>` : ''}</g>
  <g data-bb-axis="y">${yTicks.map(value => {
    const ty = y(value/yScale);
    return `<path d="M${left-5} ${ty}h5" stroke="#90a3b2"/><text x="${left-9}" y="${ty+4}" text-anchor="end">${tickText(value)}</text>`;
  }).join('')}</g>`;
  return {peakVisible,densityUnit:`${powerUnit} m⁻² ${xUnit}⁻¹`};
}

function mountPlanckTooltips(model) {
  const doc = model.ownerDocument;
  const controls = model.querySelector('.ce-bb-controls');
  const cleanup = [];
  let active = null;
  let closing;
  const listen = (target,type,listener) => {
    target.addEventListener(type,listener);
    cleanup.push(()=>target.removeEventListener(type,listener));
  };
  const cancelClosing = () => clearTimeout(closing);
  const dismiss = () => {
    cancelClosing();
    if (!active) return;
    active.tooltip.hidden = true;
    active = null;
  };
  const place = () => {
    if (!active) return;
    const {trigger,tooltip} = active;
    const frame = model.getBoundingClientRect();
    const anchor = trigger.getBoundingClientRect();
    const panel = tooltip.getBoundingClientRect();
    let left = Math.max(8,Math.min(frame.width-panel.width-8,anchor.right-frame.left-panel.width));
    const below = anchor.bottom-frame.top;
    const above = anchor.top-frame.top-panel.height;
    let top = below+panel.height+8>frame.height && above>=8 ? above : below;
    if (controls.contains(trigger)) {
      const side = controls.getBoundingClientRect();
      const roomLeft = side.left-frame.left-panel.width-7;
      if (roomLeft >= 8) {
        left = roomLeft;
        top = Math.max(8,Math.min(frame.height-panel.height-8,anchor.top-frame.top));
      } else {
        top = Math.max(8,side.top-frame.top-panel.height-4);
      }
    }
    tooltip.style.setProperty('--ce-bb-info-left',`${left}px`);
    tooltip.style.setProperty('--ce-bb-info-top',`${top}px`);
  };
  const show = (trigger,tooltip,pinned = false) => {
    cancelClosing();
    if (active?.trigger === trigger) {
      active.pinned ||= pinned;
    } else {
      dismiss();
      active = {trigger,tooltip,pinned};
      tooltip.hidden = false;
    }
    place();
  };
  for (const trigger of model.querySelectorAll('button[aria-describedby]')) {
    const tooltip = model.querySelector(`#${trigger.getAttribute('aria-describedby')}`);
    if (!tooltip) continue;
    const stay = target => target && (trigger.contains(target) || tooltip.contains(target));
    const leave = event => {
      if (active?.trigger === trigger && !active.pinned && doc.activeElement!==trigger && !stay(event.relatedTarget)) {
        closing = setTimeout(dismiss,220);
      }
    };
    listen(trigger,'pointerenter',event=>{
      if (event.pointerType!=='touch' && !active?.pinned) show(trigger,tooltip);
    });
    listen(trigger,'pointerleave',leave);
    listen(tooltip,'pointerenter',cancelClosing);
    listen(tooltip,'pointerleave',leave);
    listen(trigger,'focus',()=>show(trigger,tooltip));
    listen(trigger,'blur',()=>{if (active?.trigger === trigger) dismiss();});
    listen(trigger,'click',()=>{
      if (active?.trigger === trigger && active.pinned) dismiss();
      else {
        show(trigger,tooltip,true);
        const view = doc.defaultView;
        const {top,bottom} = tooltip.getBoundingClientRect();
        if (view && (top<60 || bottom>view.innerHeight)) tooltip.scrollIntoView({block:'nearest',behavior:'instant'});
      }
    });
  }
  listen(doc,'pointerdown',event=>{
    if (active && !active.trigger.contains(event.target) && !active.tooltip.contains(event.target)) dismiss();
  });
  listen(doc,'keydown',event=>{if (event.key==='Escape') dismiss();});
  return {place,destroy(){dismiss();cleanup.forEach(remove=>remove());}};
}

export function mountBlackbodyLab(root) {
  const get = selector => root.querySelector(selector);
  const svg = get('#ce-blackbody');
  if (!svg) return;
  const temperatureControl = get('#ce-temperature');
  const temperatureInput = get('#ce-temperature-value');
  const temperatureSuffix = get('#ce-temperature-suffix');
  const graphTemperature = get('#ce-bb-graph-temperature');
  const densityUnit = get('#ce-bb-density-unit');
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
  const logAxes = get('#ce-bb-log-axes');
  const logNote = get('#ce-bb-log-note');
  const spectrumControl = get('#ce-bb-show-spectrum');
  const peakControl = get('#ce-bb-show-peaks');
  const exitanceControl = get('#ce-bb-show-exitance');
  const exitancePanel = get('#ce-bb-exitance');
  const exitanceRows = get('#ce-bb-exitance-rows');
  const legend = get('#ce-bb-legend');
  const comparisonStatus = get('#ce-bb-comparison-status');
  let unit = 'K';
  let temperature = initialTemperature;
  let size = {width:650,height:370};
  let rulerHeight = 0;
  const frozen = [];
  let automatic = automaticAxes({minX:0,maxX:2,minY:0,maxY:100},temperature);
  const getPlot = () => ({left:size.width < 420 ? 47 : 54,right:size.width-18,top:size.width<300?152:size.width<360?132:112,bottom:size.height-72});
  const render = (domains, manual) => {
    svg.setAttribute('data-viewport',manual ? 'manual' : 'automatic');
    svg.setAttribute('data-frozen-count',frozen.length);
    const rendered = renderGraph(svg,size,getPlot(),domains,temperature,frozen,{
      logarithmic:logAxes.checked,showPeaks:peakControl.checked,showSpectrum:spectrumControl.checked
    });
    peakOutside.hidden = !peakControl.checked || rendered.peakVisible;
    densityUnit.innerHTML = `Spektral utstråling <span>(${rendered.densityUnit})</span>`;
  };
  const viewport = mountBlackbodyViewport(svg,{initial:automatic,getPlot,onChange:render});
  const tooltips = mountPlanckTooltips(get('#ce-blackbody-model'));
  const unitOffset = () => unit==='K' ? 0 : celsiusOffset;
  const temperatureText = value => `${format(value-unitOffset(),2)} ${unit}`;
  const colorDialog = mountPlanckColorDialog(root,{
    read:()=>({temperature,position:sliderPosition(temperature),label:temperatureText(temperature),glows:source.getAttribute('data-glows')==='true'}),
    setPosition:setTemperatureAtPosition
  });
  const tickPosition = value => 100*(1-temperatureFraction(value));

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

  function syncTemperatureInput() {
    temperatureInput.value = String(Number((temperature-unitOffset()).toFixed(2))).replace('.',',');
  }

  function updateTemperatureDisplay() {
    const shown = temperatureText(temperature);
    if (temperatureInput.ownerDocument.activeElement!==temperatureInput) syncTemperatureInput();
    temperatureSuffix.textContent = unit;
    temperatureInput.setAttribute('aria-label',unit==='K'?'Temperatur i kelvin':'Temperatur i grader celsius');
    graphTemperature.textContent = shown;
    temperatureControl.setAttribute('aria-valuetext',shown);
    thermometer.style.setProperty('--ce-temperature-fill',`${100*temperatureFraction(temperature)}%`);
    unitControl.textContent = unit === 'K' ? '°C' : 'K';
    unitControl.setAttribute('aria-label',unit === 'K' ? 'Vis temperatur i grader celsius' : 'Vis temperatur i kelvin');
    for (const button of presetButtons) {
      const value = Number(button.getAttribute('data-ce-temperature-preset'));
      const description = `${button.textContent} · ${temperatureText(value)}`;
      button.setAttribute('aria-pressed',String(value===temperature));
      button.setAttribute('aria-label',description);
      if (!starInfo[value]) button.setAttribute('title',description);
    }
  }

  function updateRulerNumbers() {
    rulerNumbers.innerHTML = rulerValues.map(value=>{
      const shown = Math.round(value-unitOffset());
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

  function updateExitanceDisplay() {
    exitancePanel.hidden = !exitanceControl.checked;
    if(exitancePanel.hidden)return;
    const curves = [{temperature,name:'Aktiv'},...frozen
      .filter(line=>line.temperature!==temperature)
      .map(({temperature:kelvin})=>({temperature:kelvin,name:presets.find(([value])=>value===kelvin)?.[1]||'Fryst'}))];
    exitanceRows.innerHTML = curves.map(({temperature:kelvin,name})=>{
      const watts = blackbodyPhysics.totalExitance(kelvin);
      const ratio = watts / solarExitance;
      const multiplied = ratio < .001 ? scientificText(ratio) : axisFormat.format(ratio);
      return `<tr data-ce-bb-exitance-temperature="${kelvin}">
        <th scope="row">${name}<small>${temperatureText(kelvin)}</small></th>
        <td data-ce-bb-exitance-watts="${watts}">${axisFormat.format(watts)}</td>
        <td data-ce-bb-exitance-ratio="${ratio}">${multiplied}</td>
      </tr>`;
    }).join('');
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
    const kelvin = `${format(temperature,2)} K`;
    calculation.innerHTML = `<div class="calc-lines">${calculationRow('λ<sub>topp</sub>','=',fraction(wavelengthConstant,kelvin))}${calculationRow('','≈',wavelength)}</div>
      <div class="calc-lines">${calculationRow(fraction('P','A'),'=',`σT⁴ = 5,67 · 10<sup>−8</sup> W m<sup>−2</sup> K<sup>−4</sup> · (${kelvin})⁴`)}${calculationRow('','≈',powerText(total))}</div>`;
    const visible = blackbodyPhysics.visibleExitance(temperature);
    const brightness = Math.log1p(visible/1000)/Math.log1p(visibleMaximum/1000);
    const intensity = Math.max(0,Math.min(1,(temperature-glowStart)/(fullColorTemperature-glowStart)));
    const rgb = apparentColor(temperature,intensity);
    source.style.setProperty('--ce-bb-disc',`rgb(${rgb.join(',')})`);
    source.style.setProperty('--ce-bb-glow',`rgba(${rgb.join(',')},${Math.min(.56,brightness*.67)})`);
    source.setAttribute('data-color', rgb.join(','));
    source.setAttribute('data-brightness', String(brightness));
    const dark = rgb.every(channel => channel < 6);
    source.setAttribute('data-glows', String(!dark));
    sourceStatus.textContent = dark ? 'Ingen synlig glød' : '';
    source.setAttribute('aria-label',dark ? 'Fargen vi ser. Ingen synlig glød.' : 'Fargen vi ser');
    colorDialog.update();
  }

  function comparisonDomain() {
    const temperatures = [temperature,...frozen.map(line=>line.temperature)];
    return logAxes.checked ? fitLogComparisonAxes(temperatures) : fitComparisonAxes(automatic,temperatures);
  }

  function repaintComparison(keepManual=false) {
    const domains = comparisonDomain();
    viewport.setAutomatic(domains,{keepManual});
    render(viewport.domains,viewport.manual);
    updateComparisonDisplay();
    updateExitanceDisplay();
  }

  function setTemperature(value) {
    const next = Math.max(minimumTemperature,Math.min(maximumTemperature,Number(value)));
    if (!Number.isFinite(next) || next === temperature) return;
    temperature = next;
    temperatureControl.value = String(sliderPosition(next));
    updateTemperatureDisplay();
    updateReadouts();
    automatic = automaticAxes(automatic,temperature);
    repaintComparison();
  }

  function setTemperatureAtPosition(position) {
    setTemperature(temperatureAtPosition(position));
  }

  let temperatureBeforeEdit;
  function beginEdit() {
    temperatureBeforeEdit = temperature;
    temperatureInput.select();
  }
  function editTemperature() {
    const text = temperatureInput.value.trim().replace(/[ \u00a0\u202f]/g,'').replace('−','-').replace(',','.');
    const kelvin = Math.round((Number(text)+unitOffset())*100)/100;
    if (!/^[+-]?\d+(?:\.\d{0,2})?$/.test(text) || kelvin<minimumTemperature || kelvin>maximumTemperature) {
      temperatureInput.setCustomValidity(`Skriv et tall mellom ${temperatureText(minimumTemperature)} og ${temperatureText(maximumTemperature)} med inntil to desimaler.`);
      return;
    }
    temperatureInput.setCustomValidity('');
    setTemperature(kelvin);
  }
  function endEdit() {
    if (!temperatureInput.validity.valid) {
      temperatureInput.setCustomValidity('');
      setTemperature(temperatureBeforeEdit);
    }
    syncTemperatureInput();
  }
  function editKey(event) {
    if (event.key==='Escape') {
      setTemperature(temperatureBeforeEdit);
      temperatureInput.blur();
    } else if (event.key==='Enter') {
      event.preventDefault();
      if (temperatureInput.reportValidity()) temperatureInput.blur();
    }
  }

  const sliderInput = () => setTemperatureAtPosition(temperatureControl.value);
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
    updateExitanceDisplay();
    colorDialog.update();
  };
  const toggleLogAxes = () => {
    logNote.hidden = !logAxes.checked;
    viewport.setScale(logAxes.checked ? 'log' : 'linear',comparisonDomain());
    render(viewport.domains,viewport.manual);
  };
  const redrawGraph = () => render(viewport.domains,viewport.manual);
  const resize = () => {
    const width = Math.floor(svg.clientWidth || svg.getBoundingClientRect().width);
    if (width > 0 && size.width !== width) {
      const minimumHeight = width<300 ? 379 : width<360 ? 359 : 339;
      size = {width,height:Math.round(Math.max(minimumHeight,Math.min(436,width*.67)))};
      layout.style.setProperty('--ce-bb-chart-height',`${size.height}px`);
      render(viewport.domains,viewport.manual);
    }
    drawThermometerRuler();
    tooltips.place();
  };
  ticks.innerHTML = rulerTicks.map(value=>`<i style="--ce-bb-tick:${tickPosition(value)}%"${rulerValues.includes(value)?' data-major':''}></i>`).join('');
  temperatureControl.addEventListener('input',sliderInput);
  temperatureInput.addEventListener('focus',beginEdit);
  temperatureInput.addEventListener('input',editTemperature);
  temperatureInput.addEventListener('blur',endEdit);
  temperatureInput.addEventListener('keydown',editKey);
  presetButtons.forEach(button=>button.addEventListener('click',selectPreset));
  unitControl.addEventListener('click',toggleUnit);
  freezeButton.addEventListener('click',freeze);
  clearButton.addEventListener('click',clearFrozen);
  logAxes.addEventListener('change',toggleLogAxes);
  peakControl.addEventListener('change',redrawGraph);
  spectrumControl.addEventListener('change',redrawGraph);
  exitanceControl.addEventListener('change',updateExitanceDisplay);
  updateTemperatureDisplay();
  updateRulerNumbers();
  updateReadouts();
  updateComparisonDisplay();
  updateExitanceDisplay();
  resize();
  toggleLogAxes();
  const observer = typeof ResizeObserver === 'function' ? new ResizeObserver(resize) : null;
  observer?.observe(svg);
  observer?.observe(scale);
  return () => {
    observer?.disconnect();
    viewport.destroy();
    tooltips.destroy();
    colorDialog.destroy();
    temperatureControl.removeEventListener('input',sliderInput);
    temperatureInput.removeEventListener('focus',beginEdit);
    temperatureInput.removeEventListener('input',editTemperature);
    temperatureInput.removeEventListener('blur',endEdit);
    temperatureInput.removeEventListener('keydown',editKey);
    presetButtons.forEach(button=>button.removeEventListener('click',selectPreset));
    unitControl.removeEventListener('click',toggleUnit);
    freezeButton.removeEventListener('click',freeze);
    clearButton.removeEventListener('click',clearFrozen);
    logAxes.removeEventListener('change',toggleLogAxes);
    peakControl.removeEventListener('change',redrawGraph);
    spectrumControl.removeEventListener('change',redrawGraph);
    exitanceControl.removeEventListener('change',updateExitanceDisplay);
  };
}
