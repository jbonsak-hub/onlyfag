const laboratoryLines = [410,434,486,656];
const spectra = [
  {id:'lab',label:'Laboratorium',factor:1},
  {id:'a',label:'Stjerne A',factor:.96},
  {id:'b',label:'Stjerne B',factor:1.04}
];
const left = 124;
const right = 322;
const lowerWavelength = 385;
const upperWavelength = 720;
const wavelengthX = nm=>left+(right-left)*(nm-lowerWavelength)/(upperWavelength-lowerWavelength);

function absorptionSpectrum({id,label,factor},index) {
  const y = 10+38*index;
  const lines = laboratoryLines.map(nm=>{
    const x = wavelengthX(nm*factor).toFixed(2);
    return `<line data-star-doppler-line="${nm}" x1="${x}" x2="${x}" y1="${y}" y2="${y+25}"/>`;
  }).join('');
  return `<g data-star-doppler-spectrum="${id}">
    <text x="11" y="${y+18}" font-weight="650">${label}</text>
    <rect x="${left}" y="${y}" width="${right-left}" height="25" rx="4" fill="url(#ce-u-08-spectrum-color)"/>
    <g stroke="#14172a" stroke-width="2.4">${lines}</g>
  </g>`;
}

function wavelengthAxis() {
  const ticks = [400,500,600,700].map(nm=>{
    const x = wavelengthX(nm).toFixed(2);
    return `<path d="M${x} 119v5" stroke="currentColor"/>
      <text x="${x}" y="140" text-anchor="middle">${nm}</text>`;
  }).join('');
  return `<g data-star-doppler-axis color="var(--muted,#52685f)" fill="currentColor" font-size="14">
    <path d="M${left} 119H${right}" stroke="currentColor"/>
    ${ticks}
    <text x="${(left+right)/2}" y="158" text-anchor="middle">Bølgelengde (nm)</text>
  </g>`;
}

function starDopplerFigure() {
  const readings = spectra.map(({label,factor})=>{
    const [first,second,third,fourth] = laboratoryLines.map(nm=>Math.round(nm*factor));
    return `${label} har linjer rundt ${first}, ${second}, ${third} og ${fourth} nanometer.`;
  }).join(' ');
  const colors = [
    [385,'#c9a6f4'],[435,'#9699ff'],[475,'#76c8ff'],[505,'#71e5d9'],[540,'#9de77c'],
    [570,'#f4e672'],[600,'#ffb467'],[640,'#f67e7a'],[720,'#ca5261']
  ];
  const stops = colors.map(([nm,color])=>
    `<stop offset="${(nm-lowerWavelength)/(upperWavelength-lowerWavelength)}" stop-color="${color}"/>`
  ).join('');
  return `<svg data-star-doppler-figure viewBox="0 0 334 184" role="img"
    aria-labelledby="ce-u-08-figure-title ce-u-08-figure-desc">
    <title id="ce-u-08-figure-title">Absorpsjonsspektre fra laboratoriet og to stjerner</title>
    <desc id="ce-u-08-figure-desc">De tre spektrene bruker samme bølgelengdeakse. ${readings} Forskyvningene er forstørret.</desc>
    <defs><linearGradient id="ce-u-08-spectrum-color">${stops}</linearGradient></defs>
    <g fill="var(--ink,#20352e)" font-family="system-ui,sans-serif" font-size="15">
      ${spectra.map(absorptionSpectrum).join('')}
      ${wavelengthAxis()}
      <text x="322" y="177" text-anchor="end" fill="var(--muted,#52685f)" font-size="12">Forskyvningene er forstørret.</text>
    </g>
  </svg>`;
}

export const starDopplerQuestion = {
  id:'ce-u-08',type:'matrix',level:'Bruk',
  prompt:'Sammenlign de mørke linjene fra stjerne A og B med de samme linjene målt i laboratoriet. Bruk bølgelengdeaksen til å avgjøre om hver stjerne beveger seg mot oss eller bort fra oss.',
  figure:starDopplerFigure(),
  columns:['Mot oss','Bort fra oss'],
  rows:[
    {label:'Stjerne A',correct:0},
    {label:'Stjerne B',correct:1}
  ],
  answer:'Linjene fra <strong>stjerne A</strong> ligger ved kortere bølgelengder enn laboratorielinjene. Det er blåforskyvning, så stjernen beveger seg mot oss. Linjene fra <strong>stjerne B</strong> ligger ved lengre bølgelengder. Det er rødforskyvning, så stjernen beveger seg bort fra oss. Linjen nær 486 nm i laboratoriet ligger for eksempel rundt 467 nm for A og rundt 505 nm for B.'
};
