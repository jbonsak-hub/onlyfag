const left=19,right=329,min=400,max=700;
const spectrumX=nm=>left+(right-left)*(nm-min)/(max-min);
const positionPercent=nm=>(nm-min)/(max-min)*100;
const formatNm=nm=>nm.toLocaleString('nb-NO',{maximumFractionDigits:1});

// Selected neutral helium lines and Balmer lines from the NIST tables
// also used in the element and gas spectra models.
const helium=[
  {nm:447.1479,color:'#9893ff'},
  {nm:501.5678,color:'#54e1b4'},
  {nm:587.56148,color:'#ffe269'},
  {nm:667.81517,color:'#ff6757'}
];
const hydrogen=[{nm:434.0462},{nm:486.13615},{nm:656.28518}];
const spectra=[
  {key:'lab',label:'Helium · emisjon i laboratoriet',lines:helium},
  {key:'a',label:'Stjerne A · absorpsjon',lines:[...hydrogen,helium[2]]},
  {key:'b',label:'Stjerne B · absorpsjon',lines:[...helium,...hydrogen.slice(1)]}
];
const gradient=[
  [400,'#6841ad'],[447,'#4f55db'],[483,'#219ace'],[513,'#28ac76'],
  [551,'#92be3d'],[579,'#e7ce4c'],[598,'#ed9d45'],[630,'#e76b45'],[700,'#bc3e40']
];

function spectrumRow({key,label,lines},index){
  const y=25+43*index;
  const lab=key==='lab';
  return `<g data-stellar-spectrum="${key}">
    <text x="${left}" y="${y-6}" fill="var(--ink,#20352e)" font-size="15" font-weight="700">${label}</text>
    <rect x="${left}" y="${y}" width="${right-left}" height="20" rx="4" fill="${lab?'#111a28':'url(#ce-u-07-visible-color)'}"/>
    ${lines.map(({nm,color})=>{
      const x=spectrumX(nm);
      return `<line data-spectrum-line="${nm}" x1="${x}" x2="${x}" y1="${y+1}" y2="${y+19}" stroke="${lab?color:'#101219'}" stroke-width="2.3" vector-effect="non-scaling-stroke"/>`;
    }).join('')}
  </g>`;
}

function starSpectrumFigure(){
  const description=spectra.map(({key,label,lines})=>{
    const values=lines.map(line=>line.nm).sort((a,b)=>a-b).map(nm=>formatNm(nm)+' nm');
    return `${label}. ${key==='lab'?'Lyse':'Mørke'} linjer ved ${values.join(', ')}.`;
  }).join(' ');
  return `<svg data-star-figure="ce-u-07" viewBox="0 0 348 190" role="img"
    aria-labelledby="ce-u-07-figure-title" aria-describedby="ce-u-07-figure-description">
    <title id="ce-u-07-figure-title">Tre spektre på samme bølgelengdeskala</title>
    <desc id="ce-u-07-figure-description">${description}</desc>
    <defs><linearGradient id="ce-u-07-visible-color">
      ${gradient.map(([nm,color])=>`<stop offset="${positionPercent(nm)}%" stop-color="${color}"/>`).join('')}
    </linearGradient></defs>
    <g font-family="system-ui,sans-serif">
      ${spectra.map(spectrumRow).join('')}
      <g fill="var(--muted,#52685f)" text-anchor="middle" font-size="13">
        <path d="M${left} 142H${right}" fill="none" stroke="var(--muted,#52685f)" stroke-width="1"/>
        ${[400,450,500,550,600,650,700].map(nm=>{
          const x=spectrumX(nm);
          return `<path d="M${x} 142v5" fill="none" stroke="var(--muted,#52685f)"/><text x="${x}" y="160">${nm}</text>`;
        }).join('')}
        <text x="${(left+right)/2}" y="183">Bølgelengde (nm)</text>
      </g>
    </g>
  </svg>`;
}

export const starSpectrumQuestion={
  id:'ce-u-07',
  type:'open',
  level:'Bruk',
  figure:starSpectrumFigure(),
  prompt:`<p>Figuren viser utvalgte linjer i to stjernespektre og i emisjonsspekteret til helium. Bølgelengdene er korrigert for stjernenes bevegelse.</p>
    <p>Hvilket spekter gir best grunnlag for å påvise helium i stjernas ytre lag? Vis til minst to linjer i figuren. Forklar hva du kan slutte hvis bare én linje stemmer.</p>`,
  answer:`<p><strong>Stjerne B.</strong> Der ligger mørke linjer ved omtrent 447, 502, 588 og 668 nm, på samme bølgelengder som de lyse heliumlinjene fra laboratoriet. Helium kan absorbere og sende ut fotoner med de samme energiene.</p>
    <p>Stjerne A har bare én linje som stemmer, ved 588 nm. Den alene gir svakt belegg, siden en linje fra et annet grunnstoff kan ligge like ved. De andre mørke linjene i stjerne B kan komme fra andre grunnstoffer.</p>`
};
