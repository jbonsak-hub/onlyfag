import {blackbodyPhysics} from './blackbody-viewport.js?v=20261129-planck-sammenlikning';
import {wavelengthColor} from './element-spectra.js?v=20261129-gassfarge';
import {apparentColor} from './stellar-color.js?v=20261130-stjernefarge';

const stars=[
  {name:'A',temperature:7200,dash:'',appearance:'blålig lys'},
  {name:'B',temperature:5800,dash:'7 4',appearance:'hvitt lys'},
  {name:'C',temperature:3900,dash:'2 3',appearance:'oransjerødt lys'}
];
const starOrder=[stars[2],stars[0],stars[1]];
const left=48,right=372,top=45,bottom=211,lastWavelength=1200,maxExitance=300;
const visibleMin=380,visibleMax=780;
const x=nm=>left+nm/lastWavelength*(right-left);
const y=exitance=>bottom-Math.sqrt(exitance/maxExitance)*(bottom-top);
// Convert W per square metre per micrometre to kW per square metre per nanometre.
const exitanceAt=(wavelength,temperature)=>blackbodyPhysics.spectralExitance(wavelength/1000,temperature)/1e6;
const peaks=stars.map(star=>{
  const wavelength=blackbodyPhysics.peakWavelength(star.temperature)*1000;
  return {...star,wavelength,exitance:exitanceAt(wavelength,star.temperature)};
});

function drawCurve({name,temperature,dash,wavelength,exitance}){
  const wavelengths=[...Array.from({length:121},(_,i)=>i*10),wavelength].sort((a,b)=>a-b);
  const path=wavelengths.map((nm,i)=>`${i?'L':'M'}${x(nm).toFixed(2)} ${y(exitanceAt(nm,temperature)).toFixed(2)}`).join('');
  const peakX=x(wavelength).toFixed(2),peakY=y(exitance).toFixed(2);
  return `<path d="${path}" fill="none" stroke="#14232d" stroke-width="5.4" stroke-linecap="round"/>
    <path d="${path}" fill="none" stroke="#f4fbff" stroke-width="2.6" stroke-dasharray="${dash}" stroke-linecap="round" data-star-temperature="${name}"/>
    <circle cx="${peakX}" cy="${peakY}" r="4" stroke="#f4fbff" stroke-width="1.7" fill="#14232d"
      data-star-peak="${name}" data-wavelength="${wavelength}" data-exitance="${exitance}"/>
    <text x="${peakX}" y="${Number(peakY)-12}" text-anchor="middle" font-size="16" font-weight="700"
      paint-order="stroke" stroke="#14232d" stroke-width="4">${name}</text>`;
}

function temperatureFigure(id){
  const band=`${id}-visible-light`;
  const colors=Array.from({length:41},(_,i)=>{
    const wavelength=visibleMin+(visibleMax-visibleMin)*i/40;
    return `<stop offset="${i/40}" stop-color="${wavelengthColor(wavelength)}"/>`;
  }).join('');
  const wavelengthGrid=Array.from({length:7},(_,i)=>i*200).map(nm=>`<path d="M${x(nm)} ${top}V${bottom+4}" stroke="#afbdc7" stroke-opacity=".28"/>
    <text x="${x(nm)}" y="232" text-anchor="middle" data-star-wavelength-tick="${nm}">${nm}</text>`).join('');
  const intensityGrid=[0,25,75,150,300].map(value=>`<path d="M${left-4} ${y(value)}H${right}" stroke="#afbdc7" stroke-opacity=".33"/>
    <text x="${left-8}" y="${y(value)+4}" text-anchor="end" data-star-exitance-tick="${value}">${value}</text>`).join('');
  const descriptions=peaks.map(({name,wavelength,exitance})=>
    `${name} har topp ved ${Math.round(wavelength)} nanometer og ${Math.round(exitance)} kilowatt per kvadratmeter per nanometer.`
  ).join(' ');
  return `<svg class="aq-svg" viewBox="0 0 392 281" role="img" aria-labelledby="${id}-chart-title" aria-describedby="${id}-chart-desc"
      data-star-temperature-chart data-star-exitance-max="${maxExitance}" data-star-exitance-scale="sqrt">
    <title id="${id}-chart-title">Utstrålingskurver fra tre stjerner</title>
    <desc id="${id}-chart-desc">Alle kurvene bruker samme skala, som gir lave verdier mer plass. ${descriptions} Det fargede feltet går fra 380 til 780 nanometer.</desc>
    <defs><linearGradient id="${band}">${colors}</linearGradient></defs>
    <rect width="392" height="281" rx="9" fill="#14232d"/>
    <g fill="#e8f0f3" font-family="system-ui,sans-serif" font-size="13">
      <text x="${left}" y="21" font-size="14" font-weight="650">Utstråling (kW/m² per nm)</text>
      <rect x="289" y="12" width="12" height="10" rx="1.5" fill="url(#${band})"/>
      <text x="307" y="21">Synlig lys</text>
      <rect x="${x(visibleMin)}" y="${top}" width="${x(visibleMax)-x(visibleMin)}" height="${bottom-top}"
        fill="url(#${band})" opacity=".8" data-star-temperature-band/>
      ${wavelengthGrid}${intensityGrid}
      <path d="M${left} ${top}V${bottom}H${right}" fill="none" stroke="#aabec8"/>
      ${peaks.map(drawCurve).join('')}
      <text x="${right}" y="251" text-anchor="end" font-size="14">Bølgelengde (nm)</text>
      <text x="${left}" y="271" fill="#c7d4dc">Skalaen gir lave verdier mer plass.</text>
    </g>
  </svg>`;
}

const referenceWhite=apparentColor(stars[1].temperature);
function illustratedColor(temperature){
  // Use the middle star as the white reference and amplify the modeled differences.
  const balanced=apparentColor(temperature).map((channel,index)=>channel/referenceWhite[index]);
  const strongest=Math.max(...balanced);
  return balanced.map(channel=>Math.round(255*(channel/strongest)**5.2));
}

function colorFigure(){
  const drawings=starOrder.map(({temperature},index)=>{
    const id=index+1,cx=72+124*index;
    const rgb=illustratedColor(temperature);
    const color=`rgb(${rgb.join(',')})`;
    return `<g>
      <circle cx="${cx}" cy="37" r="27" fill="${color}" opacity=".16"/>
      <circle cx="${cx}" cy="37" r="21" fill="${color}" stroke="#53606d" stroke-width="1" data-star-color="${id}" data-rgb="${rgb.join(',')}"/>
      <text x="${cx}" y="83" text-anchor="middle">Stjerne ${id}</text>
    </g>`;
  }).join('');
  const descriptions=starOrder.map(({appearance},index)=>`Stjerne ${index+1} har ${appearance}.`).join(' ');
  return `<svg viewBox="0 0 392 117" style="margin-top:6px" role="img" aria-labelledby="ce-u-17-color-title" aria-describedby="ce-u-17-color-desc">
    <title id="ce-u-17-color-title">Tre stjerner med ulike farger</title>
    <desc id="ce-u-17-color-desc">${descriptions} Fargeforskjellene er forsterket.</desc>
    <rect width="392" height="117" rx="9" fill="#14232d"/>
    <g fill="#e8f0f3" font-family="system-ui,sans-serif" font-size="16" font-weight="650">${drawings}</g>
    <text x="196" y="106" text-anchor="middle" fill="#c7d4dc" font-family="system-ui,sans-serif" font-size="13">Fargeforskjellene er forsterket.</text>
  </svg>`;
}

export const starTemperatureQuestion={
  id:'ce-u-05',type:'mcq',level:'Bruk',figure:temperatureFigure('ce-u-05'),
  prompt:'Les toppene i figuren. I hvilken rekkefølge kommer stjernene fra høyest til lavest overflatetemperatur?',
  choices:['A, B, C','C, B, A','B, A, C','A, C, B'],correct:0,
  answer:'<strong>A, B, C.</strong> Toppen til A ligger ved kortest bølgelengde, så A har høyest overflatetemperatur. C har toppen ved lengst bølgelengde og lavest overflatetemperatur. Toppen til B ligger mellom disse to.'
};

export const starColorQuestion={
  id:'ce-u-17',type:'matrix',level:'Bruk',
  figure:temperatureFigure('ce-u-17')+colorFigure(),
  prompt:'Hvilken stjerne hører til hver kurve? Se hvor mye av det synlige lyset fra hver stjerne som ligger mot blått og rødt.',
  columns:['Stjerne 1','Stjerne 2','Stjerne 3'],
  rows:[
    {label:'Kurve A',correct:1},
    {label:'Kurve B',correct:2},
    {label:'Kurve C',correct:0}
  ],
  answer:'<strong>A → stjerne 2.</strong> Hos A utgjør de korte bølgelengdene en større del av det synlige lyset. Stjerna ser blålig ut. <strong>C → stjerne 1.</strong> Toppen ligger i den røde delen av spekteret, og lyset har en oransjerød glød. <strong>B → stjerne 3.</strong> Blandingen av synlige bølgelengder får lyset til å se omtrent hvitt ut.'
};

export const starlightInformationQuestion={
  id:'ce-u-18',type:'matrix',level:'Bruk',
  prompt:'Hva kan du finne ut om en stjerne ved å undersøke lyset fra den? Velg ja eller nei for hvert alternativ.',
  columns:['Ja','Nei'],
  rows:[
    {label:'Hvilke grunnstoffer som finnes i stjerna',correct:0},
    {label:'Stjernas overflatetemperatur',correct:0},
    {label:'Stjernas bevegelse',correct:0},
    {label:'Stjernas alder',correct:1}
  ],
  answer:'Mønsteret av spektrallinjer viser hvilke grunnstoffer det finnes i stjernas ytre lag. Formen på utstrålingskurven forteller om overflatetemperaturen. Blå- eller rødforskyvning av spektrallinjene viser om stjerna beveger seg mot oss eller bort fra oss, og hvor raskt. Alderen må anslås med stjernemodeller og vanligvis flere opplysninger.'
};
