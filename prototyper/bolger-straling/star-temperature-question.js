import {blackbodyPhysics} from './blackbody-viewport.js?v=20261129-planck-sammenlikning';

const stars=[
  {name:'A',temperature:5800,color:'#77d4de',dash:'6 3'},
  {name:'B',temperature:3500,color:'#efb46d',dash:'2 3'},
  {name:'C',temperature:8500,color:'#d4b9ff',dash:''}
];
const left=36,right=338,top=46,bottom=151,lastWavelength=1400;
const x=nm=>left+nm/lastWavelength*(right-left);

function temperatureFigure(){
  const curves=stars.map(({name,temperature,color,dash})=>{
    const peak=blackbodyPhysics.peakWavelength(temperature);
    const density=blackbodyPhysics.spectralExitance(peak,temperature);
    const wavelengths=[...Array.from({length:141},(_,i)=>i*10),peak*1000].sort((a,b)=>a-b);
    const path=wavelengths.map((nm,i)=>{
      const relative=blackbodyPhysics.spectralExitance(nm/1000,temperature)/density;
      const y=bottom-(bottom-top)*relative;
      return `${i?'L':'M'}${x(nm).toFixed(2)} ${y.toFixed(2)}`;
    }).join('');
    return `<path d="${path}" fill="none" stroke="${color}" stroke-width="2.3" stroke-dasharray="${dash}" stroke-linecap="round" stroke-linejoin="round" data-star-temperature="${name}"/>
      <circle cx="${x(peak*1000)}" cy="${top}" r="3" fill="${color}" data-star-peak="${name}"/>
      <text x="${x(peak*1000)}" y="${top-9}" text-anchor="middle" font-size="15" font-weight="700" fill="${color}">${name}</text>`;
  }).join('');
  const grid=Array.from({length:8},(_,i)=>i*200).map(nm=>`<path d="M${x(nm)} ${top-4}V${bottom+4}" stroke="#91a5b3" stroke-opacity=".3"/>
    <text x="${x(nm)}" y="171" text-anchor="middle">${nm}</text>`).join('');

  return `<svg class="aq-svg" viewBox="0 0 366 202" role="img" aria-labelledby="ce-u-05-chart-title ce-u-05-chart-desc">
    <title id="ce-u-05-chart-title">Utstrålingskurver fra tre stjerner</title>
    <desc id="ce-u-05-chart-desc">Alle tre kurvene har samme høyde. Toppen til A ligger ved omtrent 500 nm, B ved 830 nm og C ved 340 nm.</desc>
    <rect width="366" height="202" rx="10" fill="#14232d"/>
    <g fill="#e8f0f3" font-family="system-ui,sans-serif" font-size="12">
      <text x="${left}" y="20" font-weight="650">Relativ utstråling</text>
      <rect x="252" y="11" width="10" height="10" rx="2" fill="#88b8a1" opacity=".45"/>
      <text x="267" y="20">Synlig lys</text>
      <rect x="${x(380)}" y="${top-4}" width="${x(780)-x(380)}" height="${bottom-top+4}" fill="#88b8a1" opacity=".14"/>
      ${grid}
      <path d="M${left} ${top-4}V${bottom}H${right}" fill="none" stroke="#aabec8"/>
      ${curves}
      <text x="${right}" y="190" text-anchor="end">Bølgelengde (nm)</text>
    </g>
  </svg>`;
}

export const starTemperatureQuestion={
  id:'ce-u-05',type:'mcq',level:'Bruk',figure:temperatureFigure(),
  prompt:'Les toppene i figuren. I hvilken rekkefølge kommer stjernene fra høyest til lavest overflatetemperatur? Kurvene er tegnet med samme topphøyde.',
  choices:['C, A, B','B, A, C','A, C, B','C, B, A'],correct:0,
  answer:'<strong>C, A, B.</strong> Toppen til C ligger ved kortest bølgelengde, så C har høyest overflatetemperatur. B har toppen ved lengst bølgelengde og lavest overflatetemperatur. Toppen til A ligger mellom disse to.'
};
