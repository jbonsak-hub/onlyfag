import {blackbodyPhysics} from './blackbody-viewport.js?v=20261129-planck-sammenlikning';

const initialTemperature = 3400;
const minimumTemperature = 3200;
const maximumTemperature = 8800;
const format = value => value.toLocaleString('nb-NO',{maximumFractionDigits:0});
const chartWidth = 440;
const chartHeight = 226;
const left = 26;
const right = 422;
const top = 38;
const peakY = 55;
const bottom = 172;
const firstWavelength = 120;
const lastWavelength = 2600;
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
  const wavelengths = Array.from({length:161},(_,index)=>firstWavelength+(lastWavelength-firstWavelength)*index/160);
  wavelengths.push(peak);
  wavelengths.sort((a,b)=>a-b);
  return wavelengths.map((wavelength,index)=>{
    const fraction=blackbodyPhysics.spectralExitance(wavelength/1000,temperature)/scale;
    return `${index?'L':'M'}${wavelengthX(wavelength).toFixed(2)},${(bottom-fraction*(bottom-peakY)).toFixed(2)}`;
  }).join(' ');
}

const styles = `<style>
.ce-gs{color:var(--ink);container-type:inline-size}
.ce-gs-controls{display:grid;grid-template-columns:1fr auto;align-items:center;gap:5px 12px;padding:4px 4px 15px;font-size:13px;font-weight:650}
.ce-gs-controls output{color:var(--green);font-variant-numeric:tabular-nums}
.ce-gs-controls input[type=range]{grid-column:1/-1;width:100%;min-width:0;margin:0}
.ce-gs-chart{background:transparent}
.ce-gs-chart text{fill:var(--ink,#20352e);font-family:inherit}
.ce-gs-chart .ce-gs-axis-title{font-size:16px;font-weight:650}
.ce-gs-chart .ce-gs-tick{font-size:14px;fill:var(--muted,#52685f)}
.ce-gs-values{display:flex;justify-content:space-between;align-items:center;gap:6px 14px;flex-wrap:wrap;margin:6px 4px 0;font-size:13px}
.ce-gs-values output{color:var(--green);font-weight:650;white-space:nowrap}
.ce-gs-appearance{display:flex;align-items:center;gap:4px;font-weight:650;margin-inline-start:auto}
.ce-gs-swatch{
  --ce-gs-star-shape:polygon(50% 0%,58% 35%,79% 21%,65% 42%,100% 50%,65% 58%,79% 79%,58% 65%,50% 100%,42% 65%,21% 79%,35% 58%,0 50%,35% 42%,21% 21%,42% 35%);
  position:relative;display:grid;place-items:center;flex:none;width:104px;height:94px;
  background:radial-gradient(circle,color-mix(in srgb,var(--ce-gs-star-color) 85%,transparent),color-mix(in srgb,var(--ce-gs-star-color) 45%,transparent) 37%,transparent 69%);
}
.ce-gs-swatch::before,.ce-gs-swatch::after{content:"";position:absolute;aspect-ratio:1;clip-path:var(--ce-gs-star-shape)}
.ce-gs-swatch::before{width:76px;background:color-mix(in srgb,var(--ce-gs-star-color) 62%,var(--ink,#20352e))}
.ce-gs-swatch::after{width:69px;background:var(--ce-gs-star-color)}
@container (max-width:270px){
  .ce-gs-chart .ce-gs-axis-title{font-size:18px}
  .ce-gs-chart .ce-gs-tick{font-size:16px}
  .ce-gs-values{font-size:12px}
  .ce-gs-swatch{width:88px;height:82px}
}
</style>`;

const peakWavelength = temperature => blackbodyPhysics.peakWavelength(temperature)*1000;
const initialPeak = peakWavelength(initialTemperature);
const initialColor = apparentColor(initialTemperature);
const initialRgb = initialColor.join(',');
const initialCurve = plotCurve(initialTemperature,initialPeak);
const figure = `${styles}
<div class="ce-gs" data-ce-green-star>
  <div class="ce-gs-controls">
    <label for="ce-gs-temperature">Temperatur</label>
    <output data-ce-green-temperature-value for="ce-gs-temperature">${format(initialTemperature)} K</output>
    <input id="ce-gs-temperature" data-ce-green-temperature type="range" min="${minimumTemperature}" max="${maximumTemperature}" value="${initialTemperature}" step="50">
  </div>
  <svg class="ce-gs-chart" viewBox="0 0 ${chartWidth} ${chartHeight}" role="img" aria-label="Relativ utstråling fra en stjerne. Den fargede stripen viser synlige bølgelengder.">
    <defs><linearGradient id="ce-gs-visible-colors">
      <stop stop-color="#8138dc"/><stop offset=".14" stop-color="#4846eb"/><stop offset=".24" stop-color="#168af2"/>
      <stop offset=".30" stop-color="#13bad1"/><stop offset=".37" stop-color="#25bc61"/><stop offset=".47" stop-color="#99d630"/>
      <stop offset=".52" stop-color="#f2db25"/><stop offset=".59" stop-color="#ff9b2e"/><stop offset=".68" stop-color="#f45a35"/>
      <stop offset=".80" stop-color="#e53831"/><stop offset="1" stop-color="#c22238"/>
    </linearGradient></defs>
    <text x="${left}" y="20" class="ce-gs-axis-title">Relativ utstråling</text>
    <path d="M${left} ${(peakY+bottom)/2}H${right}M${left} ${top}H${right}" stroke="var(--line,#d0dad4)" stroke-width="1"/>
    <rect x="${wavelengthX(firstVisible)}" y="${top}" width="${wavelengthX(lastVisible)-wavelengthX(firstVisible)}" height="${bottom-top+5}" fill="url(#ce-gs-visible-colors)" data-ce-green-spectrum/>
    <path d="M${left} ${top}V${bottom}H${right}" fill="none" stroke="var(--muted,#52685f)" stroke-width="1"/>
    <path d="M${wavelengthX(initialPeak)} ${peakY}V${bottom}" stroke="var(--muted,#52685f)" stroke-dasharray="3 4" data-ce-green-guide/>
    <path d="${initialCurve}" fill="none" stroke="var(--surface,#fff)" stroke-width="5.2" stroke-linecap="round" data-ce-green-curve-halo/>
    <path d="${initialCurve}" fill="none" stroke="var(--ink,#20352e)" stroke-width="2.8" stroke-linecap="round" data-ce-green-curve/>
    <circle cx="${wavelengthX(initialPeak)}" cy="${peakY}" r="4.3" fill="var(--surface,#fff)" stroke="var(--ink,#20352e)" stroke-width="1.7" data-ce-green-marker/>
    ${[400,800,1200,1600,2000,2400].map(value=>`<text x="${wavelengthX(value)}" y="${bottom+23}" text-anchor="middle" class="ce-gs-tick">${value}</text>`).join('')}
    <text x="${(left+right)/2}" y="${bottom+46}" text-anchor="middle" class="ce-gs-axis-title">Bølgelengde (nm)</text>
  </svg>
  <div class="ce-gs-values">
    <span>Kurvetopp <output data-ce-green-peak data-wavelength="${initialPeak.toFixed(2)}">${format(initialPeak)} nm</output></span>
    <span class="ce-gs-appearance">Fargen vi ser <span class="ce-gs-swatch" data-ce-green-swatch data-rgb="${initialRgb}" style="--ce-gs-star-color:rgb(${initialRgb})" role="img" aria-label="${colorDescription(initialColor)}"></span></span>
  </div>
</div>`;

function mountFigure(figureRoot) {
  const get = selector => figureRoot.querySelector(selector);
  const control = get('[data-ce-green-temperature]');
  const value = get('[data-ce-green-temperature-value]');
  const peak = get('[data-ce-green-peak]');
  const curve = get('[data-ce-green-curve]');
  const curveHalo = get('[data-ce-green-curve-halo]');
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
    const path = plotCurve(temperature,wavelength);
    curve.setAttribute('d',path);
    curveHalo.setAttribute('d',path);
    guide.setAttribute('d',`M${x} ${peakY}V${bottom}`);
    marker.setAttribute('cx',x);
    swatch.setAttribute('data-rgb',rgb);
    swatch.setAttribute('aria-label',colorDescription(color));
    swatch.style.setProperty('--ce-gs-star-color',`rgb(${rgb})`);
  }
  control.addEventListener('input',update);
  update();
  return () => control.removeEventListener('input',update);
}

export const greenStarQuestion = {
  id:'ce-u-15',
  type:'open',
  level:'Forklar',
  prompt:'Finnes det grønne stjerner? Endre temperaturen i animasjonen til høyre og se utstrålingen ved ulike bølgelengder. Klarer du å lage en grønn stjerne? Hvordan forklarer du det du ser?',
  figure,
  mountFigure,
  answer:'Ved omtrent 5 300 K ligger toppen rundt 547 nm, i det grønne området. Stjernen sender samtidig ut mye lys i resten av det synlige spekteret, også i det røde og blå området. Øyet oppfatter blandingen av alle disse bølgelengdene som nesten hvitt lys. Derfor ser en vanlig stjerne ikke grønn ut selv når den stråler sterkest ved en grønn bølgelengde.'
};
