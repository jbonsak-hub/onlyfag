import {atomDrawing,hydrogenEnergy} from './atom-lab.js?v=20261129-hydrogenintro';
import {wavelengthColor} from './element-spectra.js?v=20261129-gassfarge';
import {createOrderFigure} from './order-question.js?v=20261129-atomovinger';

const {arrow,line,text} = atomDrawing;
const ink = '#e9f2f5';
const muted = '#8fb0c0';
const blue = '#ffcf5c';
const center = 'text-anchor="middle"';
const bold = 'font-weight="700"';

function diagram(id,title,description,content,height) {
  return `<svg class="aq-night" data-atom-figure="${id}" viewBox="0 0 360 ${height}" role="img" aria-labelledby="${id}-figure-title ${id}-figure-desc">
    <title id="${id}-figure-title">${title}</title>
    <desc id="${id}-figure-desc">${description}</desc>
    <defs><radialGradient id="${id}-night" cx=".42" cy=".38" r=".8"><stop offset="0" stop-color="#17405a"/><stop offset="1" stop-color="#0a1b27"/></radialGradient></defs>
    <rect width="360" height="${height}" rx="12" fill="url(#${id}-night)"/>
    <g fill="${ink}" font-family="system-ui,sans-serif" font-size="14">${content}</g>
  </svg>`;
}

const balmerWavelengths = [410,434,486,656];

function balmerEnergyDiagram() {
  const left = 40, right = 280, top = 154, bottom = 260;
  const energyRange = hydrogenEnergy(6)-hydrogenEnergy(2);
  const y = n=>top+(hydrogenEnergy(6)-hydrogenEnergy(n))/energyRange*(bottom-top);
  const levels = [[6,145],[5,164],[4,182],[3,202],[2,bottom]].map(([n,labelY])=>{
    const levelY = y(n);
    return line(left,levelY,right,levelY,muted,`opacity=".85" data-balmer-level="${n}"`)
      + line(right,levelY,300,labelY,muted,'opacity=".85"')
      + text(306,labelY+5,`n = ${n}`,'font-size="15"');
  }).join('');
  const transitions = [3,6,4,5].map((n,index)=>{
    const x = 66+58*index, start = y(n);
    return `<g data-balmer-transition="${n}-2">
      ${arrow(x,start,x,bottom,ink,2.3)}
      <circle cx="${x}" cy="${start}" r="2.5" fill="${ink}"/>
      ${text(x,bottom+21,`${n} → 2`,`${center} font-size="15"`)}
    </g>`;
  }).join('');
  return `<g data-balmer-level-diagram>
    ${text(19,123,'Energinivåer i hydrogen',bold)}
    ${arrow(26,bottom,26,146,muted,1.5)}
    ${text(26,141,'E',`${center} font-size="13"`)}
    ${levels}${transitions}
  </g>`;
}

function balmerSpectrum() {
  const left = 19, width = 322, top = 32, bottom = 55;
  const marks = balmerWavelengths.map(nm=>{
    const x = left + (nm-380)/400*width;
    const labelY = nm===434 ? 91 : 75;
    return line(x,top+2,x,bottom-2,wavelengthColor(nm),'stroke-width="3.5" stroke-linecap="round"')
      + line(x,bottom+2,x,labelY-13,muted,'stroke-width="1"')
      + text(x,labelY,nm,`${center} font-size="12"`);
  }).join('');
  const spectrum = text(left,21,'Synlig emisjonsspekter',bold)
      + `<rect x="${left}" y="${top}" width="${width}" height="${bottom-top}" rx="5" fill="#02070b" stroke="#3d596a"/>`
      + marks + text(left+width,91,'Bølgelengde i nm','text-anchor="end" font-size="11"');
  return diagram('atom-18','Hydrogenets synlige spekter og energioverganger',
    'Øverst vises fire lyse linjer ved 410, 434, 486 og 656 nanometer. Under spekteret viser et energidiagram overgangene fra nivå 3, 6, 4 og 5 til nivå 2. Nivåene ligger tettere jo høyere opp i diagrammet de er.',
    `<g data-balmer-spectrum>${spectrum}</g>` + balmerEnergyDiagram(),
    297);
}

const rankedTransitions = [
  {key:'a',label:'A',from:5,to:2},
  {key:'b',label:'B',from:3,to:2},
  {key:'c',label:'C',from:4,to:3},
  {key:'d',label:'D',from:4,to:1}
];

function hydrogenRankingDiagram() {
  const graphTop = 58, graphBottom = 210, graphLeft = 38, graphRight = 280;
  const energyRange = hydrogenEnergy(5)-hydrogenEnergy(1);
  const y = n=>graphTop+(hydrogenEnergy(5)-hydrogenEnergy(n))/energyRange*(graphBottom-graphTop);
  const levels = [
    [5,39],[4,60],[3,81],[2,102],[1,210]
  ].map(([n,labelY])=>{
    const py = y(n);
    return line(graphLeft,py,graphRight,py,muted,'stroke-width="1" opacity=".85"')
      + line(graphRight,py,301,labelY,muted,'stroke-width="1" opacity=".85"')
      + text(307,labelY+4,`n = ${n}`,'font-size="13"');
  }).join('');
  const transitions = rankedTransitions.map(({from,to,label},index)=>{
    const x = 69+57*index;
    const fromY = y(from), toY = y(to);
    const tip = Math.min(6,(toY-fromY)/2);
    return text(x,34,label,`${center} ${bold}`)
      + `<path d="M${x} ${fromY}V${toY}M${x-tip} ${toY-tip}L${x} ${toY}L${x+tip} ${toY-tip}"
        fill="none" stroke="${blue}" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"/>`;
  }).join('');
  return diagram('atom-19','Fire overganger i et energidiagram for hydrogen',
    'Nivåene ligger tettere jo høyere opp i diagrammet de er. A går fra nivå 5 til 2. B går fra nivå 3 til 2. C går fra nivå 4 til 3. D går fra nivå 4 til 1.',
    arrow(24,graphBottom,24,44,muted,1.5)
      + text(24,34,'E',center)+levels+transitions,
    224);
}

export const balmerMatchQuestion = {
  id:'atom-18',type:'matrix',level:'Bruk',figure:balmerSpectrum(),
  prompt:'Koble hver av de fire synlige linjene i hydrogenspekteret til overgangen som gir linjen. Alle overgangene ender i n = 2.',
  columns:balmerWavelengths.map(nm=>`${nm} nm`),
  rows:[
    {label:'n = 3 → 2',correct:3},
    {label:'n = 6 → 2',correct:0},
    {label:'n = 4 → 2',correct:2},
    {label:'n = 5 → 2',correct:1}
  ],
  answer:'Alle overgangene ender på samme nivå. Når elektronet starter høyere, blir energispranget større og bølgelengden kortere. Dermed gir <strong>6 → 2</strong> 410 nm, <strong>5 → 2</strong> 434 nm, <strong>4 → 2</strong> 486 nm og <strong>3 → 2</strong> 656 nm.'
};

export const rankHydrogenQuestion = {
  id:'atom-19',type:'sort',level:'Bruk',
  prompt:'Bruk energidiagrammet til å ordne de fire overgangene fra lavest til høyest energi per foton. Hvordan henger denne rekkefølgen sammen med frekvens og bølgelengde?',
  ...createOrderFigure({
    items:Object.fromEntries(rankedTransitions.map(({key,label,from,to})=>[key,`${label} · n = ${from} → ${to}`])),
    solution:['c','b','a','d'],
    bankOrder:['a','d','b','c'],
    startLabel:'Lavest energi',
    endLabel:'Høyest energi',
    axisLabel:'Plasser fra lavest til høyest fotonenergi',
    countLabel:'fire',
    diagram:hydrogenRankingDiagram()
  }),
  answer:'Høydeforskjellen mellom nivåene viser energien fotonet får. Fra lavest til høyest energi er rekkefølgen <strong>C → B → A → D</strong>. Frekvensen øker i samme rekkefølge. Fra kortest til lengst bølgelengde går det motsatt vei, <strong>D → A → B → C</strong>.'
};

// Visible light with wavelength below and frequency above.
function lightScale() {
  const left=24,width=312,x=nm=>left+(nm-380)/400*width,stops=Array.from({length:21},(_,i)=>`<stop offset="${i/20}" stop-color="${wavelengthColor(380+i*20)}"/>`).join('');
  const tick=(nm,name,up)=>line(x(nm),up?62:116,x(nm),up?68:110,muted,'stroke-width="1.6"')+text(x(nm),up?54:135,name,`${center} font-size="15"`);
  return diagram('atom-20','Synlig lys med to skalaer','Fargene går fra fiolett ved 400 nanometer til rødt ved 700 nanometer. Skalaen over viser frekvensen. 7, 6, 5 og 4 ganger 10 opphøyd i 14 hertz ligger ved 429, 500, 600 og 750 nanometer.',
    `<defs><linearGradient id="atom-20-light">${stops}</linearGradient></defs>`+text(left,27,'Frekvens i 10¹⁴ Hz','font-size="13"')+[7,6,5,4].map(f=>tick(3000/f,f,true)).join('')
    +`<rect x="${left}" y="70" width="${width}" height="38" rx="6" fill="url(#atom-20-light)"/>`+[400,500,600,700].map(nm=>tick(nm,nm)).join('')+text(left,162,'Bølgelengde i nm','font-size="13"'),178);
}

export const comparePhotonQuestion = {
  id:'atom-20',type:'matrix',level:'Bruk',
  prompt:'Hvilket foton i hvert par har høyest energi?',figure:lightScale(),
  rows:[
    {label:'a)',choices:['470 nm','650 nm'],correct:0},
    {label:'b)',choices:['4,0 · 10<sup>14</sup> Hz','7,0 · 10<sup>14</sup> Hz'],correct:1},
    {label:'c)',choices:['Grønt lys','Gult lys'],correct:0},
    {label:'d)',choices:['500 nm','5,0 · 10<sup>14</sup> Hz'],correct:0},
    {label:'e)',choices:['Fallet 3 → 2 i hydrogen','Fallet 3 → 1 i hydrogen'],correct:1}
  ],
  answer:'<p><strong>a) 470 nm.</strong> Kortere bølgelengde gir høyere fotonenergi.</p><p><strong>b) 7,0 · 10<sup>14</sup> Hz.</strong> Høyere frekvens gir høyere fotonenergi.</p><p><strong>c) Grønt lys.</strong> Grønt lys har kortere bølgelengde enn gult lys og dermed høyere energi per foton.</p><p><strong>d) 500 nm.</strong> På skalaen ligger 5,0 · 10<sup>14</sup> Hz ved 600 nm. Det er lengre enn 500 nm.</p><p><strong>e) Fallet 3 → 1.</strong> Elektronet faller lenger, og fotonet får mer energi.</p>'
};
