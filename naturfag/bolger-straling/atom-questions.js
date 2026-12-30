import {atomDrawing} from './atom-lab.js?v=20261129-hydrogenintro';
import {wavelengthColor} from './element-spectra.js?v=20261129-gassfarge';
import {spectraLabElements} from './spectra-lab-data.js?v=20261126-absorpsjon';
import {atomTransitionQuestion} from './atom-transition-question.js?v=20261230-bf1';
import {balmerMatchQuestion,rankHydrogenQuestion,comparePhotonQuestion} from './atom-practice-questions.js?v=20261230-bf1';
import {atomDiagramQuestion,atomWhiteLightQuestion} from './atom-diagram-question.js?v=20261230-bf1';
import {seeTasks} from './atom-see.js?v=20261230-bf1';
import {doTasks} from './atom-do.js?v=20261230-bf1';

const {arrow, line}=atomDrawing;
// The figures use the same dark scene as the lesson, in both themes.
const ink='#e9f2f5', exposed='#7fe3b0', muted='#8fb0c0', grid='#3d596a', blue='#76eea4', warm='#ffcf5c', absent='#ff9a9a';
const label=(x,y,text,attrs='')=>`<text x="${x}" y="${y}" ${attrs}>${text}</text>`;
const electron=(id,x,y,r=7)=>`<circle cx="${x}" cy="${y}" r="${r*2.6}" fill="url(#${id}-glow-e)"/><circle cx="${x}" cy="${y}" r="${r}" fill="url(#${id}-e)"/><path d="M${x-r*.42} ${y}h${r*.84}" stroke="#06301c" stroke-width="1.7" stroke-linecap="round"/>`;
const nucleus=(id,x,y,r=11)=>`<circle cx="${x}" cy="${y}" r="${r*3}" fill="url(#${id}-glow-p)"/><circle cx="${x}" cy="${y}" r="${r}" fill="url(#${id}-p)"/><path d="M${x-r*.4} ${y}h${r*.8}M${x} ${y-r*.4}v${r*.8}" stroke="#fff" stroke-width="2" stroke-linecap="round"/>`;
// A photon as a short wave with a soft light around it.
function photon(x,y,length,color,{turn=0,waves=3.5,tall=.17}={}) {
  const path=Array.from({length:61},(_,i)=>{const u=i/30-1;return `${i?'L':'M'}${(u*length/2).toFixed(1)} ${(Math.sin(u*Math.PI*waves)*length*tall*Math.cos(u*Math.PI/2)**1.2).toFixed(1)}`;}).join('');
  return `<g transform="translate(${x} ${y}) rotate(${turn})" fill="none" stroke="${color}" stroke-linecap="round" stroke-linejoin="round"><path d="${path}" stroke-width="9" opacity=".22"/><path d="${path}" stroke-width="3"/></g>`;
}

function figure(id,title,description,content,height=190) {
  const ball=(name,a,b,c)=>`<radialGradient id="${id}-${name}" cx=".36" cy=".3" r=".8"><stop offset="0" stop-color="${a}"/><stop offset=".45" stop-color="${b}"/><stop offset="1" stop-color="${c}"/></radialGradient>`;
  const halo=(name,color)=>`<radialGradient id="${id}-${name}"><stop offset="0" stop-color="${color}" stop-opacity=".75"/><stop offset="1" stop-color="${color}" stop-opacity="0"/></radialGradient>`;
  return `<svg class="aq-svg aq-night" data-atom-figure="${id}" viewBox="0 0 360 ${height}" role="img" aria-labelledby="${id}-figure-title ${id}-figure-description">
    <title id="${id}-figure-title">${title}</title>
    <desc id="${id}-figure-description">${description}</desc>
    <defs><radialGradient id="${id}-night" cx=".42" cy=".38" r=".8"><stop offset="0" stop-color="#17405a"/><stop offset="1" stop-color="#0a1b27"/></radialGradient>${ball('e','#d9ffe8','#5fe39a','#1f8a55')}${ball('p','#ffd2b0','#ef7d4a','#a03d22')}${halo('glow-e','#76eea4')}${halo('glow-p','#ff9a5c')}</defs>
    <rect width="360" height="${height}" rx="12" fill="url(#${id}-night)"/>
    <g fill="${ink}" font-family="system-ui,sans-serif" font-size="14">${content}</g>
  </svg>`;
}

const center='text-anchor="middle"';
const end='text-anchor="end"';
const bold='font-weight="700"';

function levelRows(rows,left,right) {
  return rows.map(([y,name])=>line(left,y,right,y,muted,'stroke-width="1.8"')
    + label(right+10,y+5,name)).join('');
}

function energyAxis(x,top,bottom) {
  return arrow(x,bottom,x,top,muted,1.7) + label(x,top-6,'E',`fill="${muted}" ${center}`);
}

const atom=(id,cx,cy,radii=[26,50,74])=>radii.map(r=>`<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="#6f96a9" stroke-width="1.5"/>`).join('')+nucleus(id,cx,cy);

const knownLines=symbol=>spectraLabElements.find(element=>element.symbol===symbol).lines.map(([nm])=>[nm,wavelengthColor(nm)]);
const hydrogen=knownLines('H');
const spectrumWidth=312, spectrumLeft=24;
const spectralX=nm=>spectrumLeft+(nm-380)/400*spectrumWidth;
const spectralColors=[['0%','#5330a6'],['12%','#493de0'],['25%','#1f9eca'],['39%','#2bae72'],
  ['56%','#dfcf39'],['66%','#f88b38'],['76%','#e74d3c'],['100%','#a2222c']];

const spectralBand=(id,y,lines,dark,height=20)=>`<rect x="${spectrumLeft}" y="${y}" width="${spectrumWidth}" height="${height}" rx="4" fill="${dark?`url(#${id}-spectrum-gradient)`:'#02070b'}" stroke="${grid}"/>`
  +lines.map(([nm,color])=>{const x=spectralX(nm);return dark?`<rect x="${x-3.2}" y="${y}" width="6.4" height="${height}" fill="#03070c" opacity=".4"/>`+line(x,y,x,y+height,'#03070c','stroke-width="2.6"')
    :`<rect x="${x-4.5}" y="${y}" width="9" height="${height}" fill="${color}" opacity=".26"/>`+line(x,y,x,y+height,color,'stroke-width="2.6"');}).join('');
const spectralGradient=id=>`<defs><linearGradient id="${id}-spectrum-gradient">${spectralColors.map(([offset,color])=>`<stop offset="${offset}" stop-color="${color}"/>`).join('')}</linearGradient></defs>`;
const spectralScale=y=>[400,500,600,700].map(nm=>{const x=spectralX(nm);return line(x,y,x,y+4,muted)+label(x,y+17,nm,`${center} font-size="12" fill="${muted}"`);}).join('')+label(336,y+17,'nm',`${end} font-size="12" fill="${muted}"`);

function spectrumRows(id,title,description,rows) {
  const step=43,base=rows.length*step+7;
  return figure(id,title,description,spectralGradient(id)+rows.map(({name,lines,dark},i)=>label(spectrumLeft,20+i*step,name,`${bold} font-size="13"`)+spectralBand(id,26+i*step,lines,dark)).join('')+spectralScale(base),base+25);
}

function starSpectrumComparison() {
  const helium=knownLines('He').filter(([nm])=>[447.1479,501.5678,587.56148,667.81517,706.51771].includes(nm));
  const neon=knownLines('Ne').filter(([nm])=>[453.77545,540.05618,585.24879,640.2248,692.94673,703.24131].includes(nm));
  const rows=[
    {name:'Absorpsjonsspekter fra stjerna',lines:[...hydrogen,...helium].sort(([a],[b])=>a-b),dark:true},
    {name:'Hydrogen',lines:hydrogen},
    {name:'Neon',lines:neon},
    {name:'Helium',lines:helium},
    {name:'Natrium',lines:knownLines('Na')}
  ];
  const description=rows.map(({name,lines,dark})=>`${name} har ${dark?'mørke':'lyse'} linjer ved omtrent ${lines.map(([nm])=>Math.round(nm)).join(', ')} nm.`).join(' ');
  return spectrumRows('atom-07','Spekter fra en ukjent stjerne og fire emisjonsspektre på samme bølgelengdeskala',description,rows);
}

function firstTransition() {
  const levels=[[40,'nivå 3'],[84,'nivå 2'],[160,'nivå 1']];
  return figure('atom-01','Elektronsprang i et atom','Et atom og en energitrapp. Pilene går fra nivå 1 opp til nivå 3.',
    atom('atom-01',92,96)+`<circle cx="112" cy="79" r="6" fill="none" stroke="${blue}" stroke-dasharray="3 3"/>`+arrow(118,74,141,55,warm,3.2)+electron('atom-01',149,48)
    +energyAxis(206,34,164)+levelRows(levels,220,300)+arrow(262,152,262,50,warm,3.2)+electron('atom-01',262,40));
}

function emittedPhoton() {
  return figure('atom-03','Et elektron faller, og et foton sendes ut',
    'Pila peker inn fra den ytterste ringen til ringen innenfor. En kort bølge går ut til høyre.',
    atom('atom-03',118,96)+`<circle cx="175" cy="49" r="6" fill="none" stroke="${blue}" stroke-dasharray="3 3"/>`+arrow(170,53,163,59,warm,3.2)+electron('atom-03',156,64)
    +photon(268,70,86,'#ff9d3c',{turn:-12})+arrow(318,59,337,55,'#ff9d3c',2.4));
}

function hydrogenLines() {
  const lines=[[434,'blå'],[486.1,'turkis'],[656.3,'rød']].map(([nm,name])=>[nm,wavelengthColor(nm),name]),id='atom-04';
  return figure(id,'Lyset fra et rør med hydrogen','Et rør med lysende hydrogen og tre linjer i spekteret. Den blå ligger ved 434 nm, den turkise ved 486 nm og den røde ved 656 nm.',
    `<defs><linearGradient id="${id}-tube" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#ff8fd0" stop-opacity=".35"/><stop offset=".5" stop-color="#ffd9f1"/><stop offset="1" stop-color="#ff8fd0" stop-opacity=".35"/></linearGradient><radialGradient id="${id}-shine"><stop offset="0" stop-color="#ff6fc4" stop-opacity=".6"/><stop offset="1" stop-color="#ff6fc4" stop-opacity="0"/></radialGradient></defs>
    <ellipse cx="180" cy="38" rx="150" ry="36" fill="url(#${id}-shine)"/><rect x="82" y="29" width="196" height="18" rx="9" fill="url(#${id}-tube)" stroke="#cfe3ec" stroke-width="1.4"/><rect x="66" y="26" width="20" height="24" rx="5" fill="#5d717e"/><rect x="274" y="26" width="20" height="24" rx="5" fill="#5d717e"/>`
    +label(180,20,'hydrogen',`${center} font-size="13"`)+lines.map(([nm,,name])=>label(spectralX(nm),96,name,`${center} ${bold} font-size="14"`)).join('')+spectralBand(id,104,lines,false,40)+spectralScale(148),176);
}

function levelDifference() {
  const levels=[[50,'−0,24 aJ'],[142,'−0,54 aJ']];
  return figure('atom-05','Energidiagram med to nivåer',
    'Pila peker ned fra −0,24 aJ til −0,54 aJ. Et foton går ut til høyre.',
    energyAxis(42,36,158)+levelRows(levels,58,182)+arrow(112,52,112,130,warm,3.4)+electron('atom-05',112,142)
    +photon(296,96,84,'#ff5a4a',{turn:-14})+label(296,140,'?',`${center} ${bold} font-size="24"`));
}

const drawingLevels=[4,3,2,1];
const drawingY=[0,169,122,75,28];
const drawingHeight=198;

function availableLevels() {
  const diagram=figure('atom-10','Fire energinivåer',
    'Det er fire vannrette streker, fra n = 1 nederst til n = 4 øverst.',
    energyAxis(34,27,172)+levelRows(drawingLevels.map(n=>[drawingY[n],`n = ${n}`]),57,267)
      +'<g data-energy-arrows aria-hidden="true"></g>',drawingHeight);
  return `<p class="q-energy-instruction" id="atom-10-drawing-instruction"><strong>Tegn i diagrammet.</strong> Velg to nivåer for å tegne en pil nedover mellom dem.</p>
    <div class="q-energy-diagram" role="group" aria-label="Tegn overganger" aria-describedby="atom-10-drawing-instruction">
      ${diagram}
      ${drawingLevels.map(n=>`<button type="button" data-energy-level="${n}" aria-label="Nivå ${n}" aria-pressed="false" style="--level-y:${100*drawingY[n]/drawingHeight}%"></button>`).join('')}
    </div>
    <div class="q-energy-tools">
      <span id="atom-10-drawing-status" role="status"><span data-energy-summary></span><span class="sr-only" data-energy-accessible></span></span>
      <button type="button" data-energy-check>Sjekk svar</button>
      <button type="button" class="secondary" data-energy-undo>Angre</button>
      <button type="button" class="secondary" data-energy-clear>Tøm</button>
    </div>`;
}

function mountTransitionDrawing(figure,{onCheck}={}) {
  const buttons=[...figure.querySelectorAll('[data-energy-level]')];
  const arrows=figure.querySelector('[data-energy-arrows]');
  const summary=figure.querySelector('[data-energy-summary]');
  const accessible=figure.querySelector('[data-energy-accessible]');
  const check=figure.querySelector('[data-energy-check]');
  const undo=figure.querySelector('[data-energy-undo]');
  const clear=figure.querySelector('[data-energy-clear]');
  const transitions=drawingLevels.flatMap((upper,i)=>drawingLevels.slice(i+1).map(lower=>({upper,lower,key:`${upper}-${lower}`})));
  const attempts=[];
  let start=null, checked=false;

  function render() {
    const counts=new Map();
    for(const key of attempts) counts.set(key,(counts.get(key)||0)+1);
    const drawn=transitions.filter(({key})=>counts.has(key));
    const missing=transitions.filter(({key})=>!counts.has(key));
    const duplicates=attempts.length-drawn.length;
    for(const button of buttons){
      button.setAttribute('aria-pressed',String(Number(button.dataset.energyLevel)===start));
    }
    arrows.innerHTML=transitions.map(({upper,lower,key},index)=>{
      const count=counts.get(key)||0;
      if(!count&&!checked) return '';
      const x=76+32*index;
      const y1=drawingY[upper]+1, y2=drawingY[lower]-1;
      if(!count) return arrow(x,y1,x,y2,absent,2.8,
        `data-energy-missing="${key}" stroke-dasharray="5 3"`);
      const duplicate=count>1?` data-energy-duplicate="${key}"`:'';
      return arrow(x,y1,x,y2,duplicate?warm:exposed,2.8,`data-energy-arrow="${key}"${duplicate}`)
        +(duplicate?label(x,drawingHeight-9,`×${count}`,`${center} ${bold} fill="${warm}" font-size="11"`):'');
    }).join('');

    const messages=[];
    const solved=missing.length===0&&duplicates===0;
    if(checked){
      messages.push(solved?'Riktig! Alle overgangene er tegnet én gang.':`${drawn.length} av ${transitions.length} ulike overganger tegnet.`);
      if(missing.length) messages.push('Røde, stiplede piler viser manglende overganger.');
    }else if(start!==null){
      messages.push(`Nivå ${start} valgt. Velg et nivå til.`);
    }else{
      messages.push(`${drawn.length} ${drawn.length===1?'pil':'piler'} tegnet`);
    }
    if(duplicates) messages.push(`${duplicates} ${duplicates===1?'duplikat':'duplikater'} markert med ×.`);
    summary.textContent=messages.join(' ');

    const details=[];
    const spoken=({upper,lower})=>`${upper} til ${lower}`;
    if(drawn.length) details.push(`Tegnede overganger: ${drawn.map(spoken).join(', ')}.`);
    if(checked&&missing.length) details.push(`Overganger som mangler: ${missing.map(spoken).join(', ')}.`);
    for(const pair of drawn){
      const count=counts.get(pair.key);
      if(count>1) details.push(`Overgang ${spoken(pair)} er tegnet ${count} ganger.`);
    }
    accessible.textContent=details.length?' '+details.join(' '):'';
    undo.disabled=attempts.length===0&&start===null;
    clear.disabled=undo.disabled&&!checked;
    return solved;
  }

  for(const button of buttons){
    button.addEventListener('click',()=>{
      const level=Number(button.dataset.energyLevel);
      checked=false;
      if(start===null){
        start=level;
      }else{
        const upper=Math.max(start,level), lower=Math.min(start,level);
        if(upper!==lower) attempts.push(`${upper}-${lower}`);
        start=null;
      }
      render();
    });
  }
  check.addEventListener('click',()=>{
    start=null;
    checked=true;
    const solved=render();
    onCheck?.(solved);
  });
  undo.addEventListener('click',()=>{
    if(start===null) attempts.pop();
    start=null;
    checked=false;
    render();
  });
  clear.addEventListener('click',()=>{
    attempts.length=0;
    start=null;
    checked=false;
    render();
  });
  render();
}

function detectorReadout() {
  const id='atom-12';
  return figure(id,'Frekvensmåler for lys',
    'En lysbølge går inn i et måleinstrument. Avlesningen er 5,0 ganger 10 opphøyd i 14 hertz.',
    `<defs><linearGradient id="${id}-case" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#667a88"/><stop offset="1" stop-color="#394954"/></linearGradient></defs>`
    +photon(66,84,92,'#ffa43c',{waves:4})+arrow(116,84,133,84,'#ffa43c',2.4)
    +`<rect x="140" y="66" width="16" height="36" rx="4" fill="#2a3a45"/><rect x="152" y="26" width="190" height="118" rx="13" fill="url(#${id}-case)" stroke="#8ba0ad"/><rect x="166" y="42" width="162" height="56" rx="7" fill="#06141a"/>`
    +label(247,78,'5,0 · 10¹⁴ Hz',`${center} font-size="22" ${bold} fill="#8dffb8"`)+label(247,124,'frekvens',`${center} font-size="14"`),168);
}

function startLevels() {
  const rows=[[36,'−0,14 aJ'],[66,'−0,24 aJ'],[108,'−0,54 aJ'],[172,'−2,18 aJ']],id='atom-13';
  const side=(x,name,y)=>rows.map(([q,text])=>line(x+54,q,x+112,q,muted,'stroke-width="2"')+label(x+118,q+4.5,text,'font-size="12.5"')).join('')
    +electron(id,x+82,y)+photon(x+24,100,40,'#ff5a4a',{waves:3,tall:.22})+label(x+24,132,'0,30 aJ',`${center} ${bold} font-size="12.5"`)+label(x+24,40,name,`${center} ${bold} font-size="20"`);
  return figure(id,'Samme fotonenergi, ulike startnivåer',
    'I atom A starter elektronet på nivået −2,18 aJ. I atom B starter det på −0,54 aJ. Hvert atom møter ett foton på omtrent 0,30 aJ.',
    side(4,'A',172)+line(182,22,182,184,grid)+side(184,'B',108),200);
}

export const atomQuestions=[
  {
    id:'atom-01',type:'mcq',level:'Start',figure:firstTransition(),
    prompt:'Pila viser hva elektronet gjør. Hva skjer med atomet?',
    choices:['Atomet får mer energi','Atomet mister energi','Atomkjernen mister et proton','Atomet blir et annet grunnstoff'],
    correct:0,answer:'Atomet får mer energi fordi elektronet går til et høyere nivå. Det kalles <strong>eksitasjon</strong>.'
  },seeTasks.sorting,
  seeTasks.cartoon,{
    id:'atom-03',type:'mcq',level:'Start',figure:emittedPhoton(),
    prompt:'Elektronet skifter nivå og atomet sender ut et foton. Hva bestemmer hvor stor energi fotonet får?',
    choices:['Atomets fart gjennom rommet','Forskjellen mellom energinivåene','Hvor mange atomer det finnes i gassen','Hvor sterkt øyet oppfatter fargen'],
    correct:1,answer:'Fotonet får energien som atomet mister, altså <strong>forskjellen mellom energinivåene</strong>. Fotonenergien er ΔE = hf.'
  },{
    id:'atom-04',type:'mcq',level:'Start',figure:hydrogenLines(),
    prompt:'Hydrogen lyser med disse tre fargene. Hvilken linje kommer fra det lengste fallet mellom to nivåer?',
    choices:['Den blå','Den turkise','Den røde','Alle fallene er like lange'],
    correct:0,answer:'<strong>Den blå linja</strong> har kortest bølgelengde. Det betyr at fotonet har mest energi. Da må elektronet ha falt lengst.'
  },seeTasks.kinds,
  doTasks.shadow,{
    id:'atom-07',type:'mcq',level:'Bruk',figure:starSpectrumComparison(),
    prompt:`<p>Vi har målt lyset fra en ukjent stjerne og fått absorpsjonsspekteret øverst. Under ser du emisjonsspektre fra fire grunnstoffer målt i laboratoriet.</p>
      <p>Sammenlign plasseringen av linjene. Hvilke to grunnstoffer i stjernas ytre lag forklarer alle de mørke linjene?</p>`,
    choices:['Hydrogen og helium','Hydrogen og neon','Helium og natrium','Neon og natrium'],
    correct:0,answer:'<strong>Hydrogen og helium</strong> forklarer til sammen alle de mørke linjene. Linjene ved for eksempel 434, 486 og 656 nm passer med hydrogen. Linjene ved 447, 502 og 668 nm passer med helium. Gassen i stjernas ytre lag kan absorbere lys ved de samme bølgelengdene som atomene sender ut i laboratoriet.'
  },seeTasks.sign,
  atomTransitionQuestion,
  {
    id:'atom-10',type:'diagram',level:'Utfordring',figure:availableLevels(),mountFigure:mountTransitionDrawing,hideExplanation:true,
    prompt:'Et atom eksiteres til nivå 4. Tegn alle ulike overganger nedover som kan forekomme på veien tilbake til grunntilstanden.',
    answer:'Mulighetene er 4→3, 4→2, 4→1, 3→2, 3→1 og 2→1, altså <strong>seks</strong>. Ett atom følger én vei ned gjennom nivåene. I mange atomer kan ulike veier gi alle de seks fotontypene til sammen.'
  },seeTasks.cameras,doTasks.ways,
  doTasks.trail,
  balmerMatchQuestion,
  doTasks.rocket,
  atomDiagramQuestion,
  atomWhiteLightQuestion,
  doTasks.copy,
  seeTasks.duel,
  rankHydrogenQuestion,
  comparePhotonQuestion,
  doTasks.ceiling,
  {
    id:'atom-05',course:'Fysikk 1',type:'number',level:'Bruk',figure:levelDifference(),
    prompt:`<div class="q-physics-note">
      <p><strong>Ekstra regneøving fra Fysikk 1.</strong> I naturfag holder det å kunne forklare hvordan en overgang nedover gir lys.</p>
      <p>Energiene i diagrammet er oppgitt i <strong>attojoule (aJ)</strong>. Én attojoule er 10<sup>−18</sup> joule.</p>
      <p>Vi setter energien til null for et fritt elektron i ro langt fra kjernen. Det trengs energi for å frigjøre elektronet fra atomet, så de bundne nivåene ligger under null.</p>
    </div>
    <p>Elektronet følger pila i energidiagrammet. Hvor stor energi får fotonet som sendes ut?</p>`,
    value:.30,tolerance:.005,unit:'aJ',hint:'Fotonet får forskjellen mellom atomets energi før og etter.',
    answer:'ΔE = −0,24 aJ − (−0,54 aJ) = <strong>0,30 aJ</strong>. Atomet mister energi, mens fotonet får positiv energi.'
  },{
    id:'atom-12',course:'Fysikk 1',type:'number',level:'Utfordring',figure:detectorReadout(),
    prompt:'Bruk frekvensmålingen til å beregne fotonenergien med <strong>E = hf</strong>, der f er frekvensen og h = 6,63 · 10<sup>−34</sup> J s. Oppgi energien i enheten 10<sup>−19</sup> J.',
    value:3.315,tolerance:.05,unit:'· 10⁻¹⁹ J',
    answer:'E = hf = 6,63 · 10<sup>−34</sup> J s · 5,0 · 10<sup>14</sup> Hz = <strong>3,315 · 10<sup>−19</sup> J ≈ 3,3 · 10<sup>−19</sup> J</strong>.'
  },{
    id:'atom-13',course:'Fysikk 1',type:'mcq',level:'Bruk',figure:startLevels(),
    prompt:'Hydrogenatomene A og B starter på ulike energinivåer. Hvert atom møter ett foton med energien i figuren. Hvilket atom kan ta opp fotonet og hoppe til et høyere nivå?',
    choices:['Bare A','Bare B','Begge','Ingen av dem'],
    correct:1,answer:'<strong>B</strong> kan gå fra −0,54 aJ til −0,24 aJ. Det krever 0,30 aJ. I A krever selv det korteste hoppet opp omtrent 1,64 aJ.'
  },
  doTasks.trace
];
