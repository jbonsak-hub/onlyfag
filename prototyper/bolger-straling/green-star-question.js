import {blackbodyPhysics} from './blackbody-viewport.js?v=20261129-planck-sammenlikning';

const initialTemperature = 3400;
const minimumTemperature = 3200;
const maximumTemperature = 8800;
const format = value => value.toLocaleString('nb-NO',{maximumFractionDigits:0});
const chartWidth = 320;
const chartHeight = 155;
const left = 32;
const right = 306;
const top = 24;
const bottom = 111;
const firstWavelength = 280;
const lastWavelength = 1000;
const firstVisible = 380;
const lastVisible = 780;
const wavelengthX = wavelength => left+(wavelength-firstWavelength)/(lastWavelength-firstWavelength)*(right-left);

// Analytic fit to the CIE 1931 2° standard observer (Wyman, Sloan and Shirley).
function colorMatching(wavelength) {
  const gaussian = (center,lower,upper) => Math.exp(-.5*((wavelength-center)*(wavelength<center?lower:upper))**2);
  return [
    .362*gaussian(442,.0624,.0374)+1.056*gaussian(599.8,.0264,.0323)-.065*gaussian(501.1,.049,.0382),
    .821*gaussian(568.8,.0213,.0247)+.286*gaussian(530.9,.0613,.0322),
    1.217*gaussian(437,.0845,.0278)+.681*gaussian(459,.0385,.0725)
  ];
}
const observerSamples = Array.from({length:81},(_,index)=>{
  const wavelength = firstVisible+index*5;
  return {wavelength,xyz:colorMatching(wavelength)};
});

function apparentColor(temperature) {
  const xyz = [0,0,0];
  for (const sample of observerSamples) {
    const power = blackbodyPhysics.spectralExitance(sample.wavelength/1000,temperature);
    for (let index=0;index<xyz.length;index++) xyz[index] += power*sample.xyz[index];
  }
  const [x,y,z]=xyz;
  const linear = [
    3.240454*x-1.537139*y-.498531*z,
    -.969266*x+1.876011*y+.041556*z,
    .055643*x-.204026*y+1.057225*z
  ];
  const strongest = Math.max(...linear);
  return linear.map(value=>{
    const channel = Math.max(0,value/strongest);
    const display = channel<=.0031308?12.92*channel:1.055*channel**(1/2.4)-.055;
    return Math.round(display*255);
  });
}

function colorDescription([red,,blue]) {
  if (blue < 170) return 'Guloransje lys';
  if (blue < 210) return 'Gulhvitt lys';
  return blue>red+15 ? 'Blåhvitt lys' : 'Nesten hvitt lys';
}

function plotCurve(temperature,peak) {
  const scale = blackbodyPhysics.spectralExitance(peak/1000,temperature);
  const wavelengths = Array.from({length:101},(_,index)=>firstWavelength+(lastWavelength-firstWavelength)*index/100);
  wavelengths.push(peak);
  wavelengths.sort((a,b)=>a-b);
  return wavelengths.map((wavelength,index)=>{
    const fraction=blackbodyPhysics.spectralExitance(wavelength/1000,temperature)/scale;
    return `${index?'L':'M'}${wavelengthX(wavelength).toFixed(2)},${(bottom-fraction*(bottom-top)).toFixed(2)}`;
  }).join(' ');
}

const styles = `<style>
.ce-gs{color:var(--ink);container-type:inline-size}
.ce-gs-controls{display:grid;grid-template-columns:1fr auto;align-items:center;gap:3px 10px;padding:4px 4px 8px;font-size:12px;font-weight:650}
.ce-gs-controls output{color:var(--green);font-variant-numeric:tabular-nums}
.ce-gs-controls input[type=range]{grid-column:1/-1;width:100%;min-width:0;margin:0}
.ce-gs-chart{border-radius:8px;background:#14212c}
.ce-gs-chart text{fill:#e0e9ef;font-family:inherit;font-size:12px}
.ce-gs-chart .ce-gs-axis-title{font-size:12px;font-weight:650}
.ce-gs-chart .ce-gs-tick{font-size:11px;fill:#c0cedb}
.ce-gs-values{display:flex;justify-content:space-between;align-items:center;gap:6px 12px;flex-wrap:wrap;margin:9px 4px 3px;font-size:12px}
.ce-gs-values output{color:var(--green);font-weight:650;white-space:nowrap}
.ce-gs-appearance{display:flex;align-items:center;gap:6px}
.ce-gs-swatch{width:28px;height:25px;display:block;border:1px solid #8d9ea8;border-radius:6px}
@container (max-width:270px){
  .ce-gs-chart .ce-gs-axis-title{font-size:14px}
  .ce-gs-chart .ce-gs-tick{font-size:13px}
  .ce-gs-chart .ce-gs-extra-tick{display:none}
}
</style>`;

const peakWavelength = temperature => blackbodyPhysics.peakWavelength(temperature)*1000;
const initialPeak = peakWavelength(initialTemperature);
const initialColor = apparentColor(initialTemperature);
const initialRgb = initialColor.join(',');
const figure = `${styles}
<div class="ce-gs" data-ce-green-star>
  <div class="ce-gs-controls">
    <label for="ce-gs-temperature">Temperatur</label>
    <output data-ce-green-temperature-value for="ce-gs-temperature">${format(initialTemperature)} K</output>
    <input id="ce-gs-temperature" data-ce-green-temperature type="range" min="${minimumTemperature}" max="${maximumTemperature}" value="${initialTemperature}" step="50">
  </div>
  <svg class="ce-gs-chart" viewBox="0 0 ${chartWidth} ${chartHeight}" role="img" aria-label="Relativ utstråling fra en stjerne. Den fargede stripen viser synlige bølgelengder.">
    <defs><linearGradient id="ce-gs-visible-colors">
      <stop stop-color="#a461ee"/><stop offset=".18" stop-color="#717ef7"/><stop offset=".28" stop-color="#50d0f0"/>
      <stop offset=".42" stop-color="#60db8a"/><stop offset=".50" stop-color="#e9e77b"/><stop offset=".59" stop-color="#ffa774"/>
      <stop offset=".72" stop-color="#ff685f"/><stop offset="1" stop-color="#d74b65"/>
    </linearGradient></defs>
    <text x="${left}" y="16" class="ce-gs-axis-title">Relativ utstråling</text>
    <rect x="${left}" y="${top}" width="${right-left}" height="${bottom-top}" fill="#101a24"/>
    <rect x="${wavelengthX(firstVisible)}" y="${top}" width="${wavelengthX(lastVisible)-wavelengthX(firstVisible)}" height="${bottom-top}" fill="url(#ce-gs-visible-colors)" opacity=".19"/>
    <path d="M${left} ${(top+bottom)/2}H${right}M${left} ${top}H${right}" stroke="#8b9eae" stroke-width=".65" opacity=".42"/>
    <rect x="${wavelengthX(firstVisible)}" y="${bottom+1}" width="${wavelengthX(lastVisible)-wavelengthX(firstVisible)}" height="5" fill="url(#ce-gs-visible-colors)" data-ce-green-spectrum/>
    <path d="M${left} ${top}V${bottom}H${right}" fill="none" stroke="#a4b4c2" stroke-width=".8"/>
    <path d="${plotCurve(initialTemperature,initialPeak)}" fill="none" stroke="#ffdda5" stroke-width="2.4" stroke-linecap="round" data-ce-green-curve/>
    <path d="M${wavelengthX(initialPeak)} ${top}V${bottom}" stroke="#e9dccb" stroke-dasharray="3 4" opacity=".83" data-ce-green-guide/>
    <circle cx="${wavelengthX(initialPeak)}" cy="${top}" r="3.5" fill="#ffe7bf" stroke="#715a4f" stroke-width="1.2" data-ce-green-marker/>
    ${[300,400,500,600,700,800,900,1000].map(value=>`<text x="${wavelengthX(value)}" y="${bottom+19}" text-anchor="${value===1000?'end':'middle'}" class="ce-gs-tick${value===900?' ce-gs-extra-tick':''}">${value}</text>`).join('')}
    <text x="${(left+right)/2}" y="${bottom+37}" text-anchor="middle" class="ce-gs-axis-title">Bølgelengde (nm)</text>
  </svg>
  <div class="ce-gs-values">
    <span>Kurvetopp <output data-ce-green-peak data-wavelength="${initialPeak.toFixed(2)}">${format(initialPeak)} nm</output></span>
    <span class="ce-gs-appearance">Fargen vi ser <span class="ce-gs-swatch" data-ce-green-swatch data-rgb="${initialRgb}" style="background-color:rgb(${initialRgb})" role="img" aria-label="${colorDescription(initialColor)}"></span></span>
  </div>
</div>`;

function mountFigure(figureRoot) {
  const get = selector => figureRoot.querySelector(selector);
  const control = get('[data-ce-green-temperature]');
  const value = get('[data-ce-green-temperature-value]');
  const peak = get('[data-ce-green-peak]');
  const curve = get('[data-ce-green-curve]');
  const guide = get('[data-ce-green-guide]');
  const marker = get('[data-ce-green-marker]');
  const swatch = get('[data-ce-green-swatch]');
  function update() {
    const temperature = Number(control.value);
    const wavelength = peakWavelength(temperature);
    const x = wavelengthX(wavelength);
    const color = apparentColor(temperature);
    const rgb = color.join(',');
    const shown = `${format(temperature)} K`;
    value.textContent = shown;
    control.setAttribute('aria-valuetext',shown);
    peak.textContent = `${format(wavelength)} nm`;
    peak.setAttribute('data-wavelength',wavelength.toFixed(2));
    curve.setAttribute('d',plotCurve(temperature,wavelength));
    guide.setAttribute('d',`M${x} ${top}V${bottom}`);
    marker.setAttribute('cx',x);
    swatch.setAttribute('data-rgb',rgb);
    swatch.setAttribute('aria-label',colorDescription(color));
    swatch.style.setProperty('background-color',`rgb(${rgb})`);
  }
  control.addEventListener('input',update);
  update();
  return () => control.removeEventListener('input',update);
}

export const greenStarQuestion = {
  id:'ce-u-15',
  type:'open',
  level:'Forklar',
  prompt:'Finnes det grønne stjerner? Endre temperaturen til toppen av kurven ligger i det grønne området. Hvordan ser lyset fra stjernen ut da? Bruk hele den synlige delen av kurven til å forklare det du ser.',
  figure,
  mountFigure,
  answer:'Ved omtrent 5 300 K ligger toppen rundt 547 nm, i det grønne området. Stjernen sender samtidig ut mye lys i resten av det synlige spekteret, også i det røde og blå området. Øyet oppfatter blandingen av alle disse bølgelengdene som nesten hvitt lys. Derfor ser en vanlig stjerne ikke grønn ut selv når den stråler sterkest ved en grønn bølgelengde.'
};
