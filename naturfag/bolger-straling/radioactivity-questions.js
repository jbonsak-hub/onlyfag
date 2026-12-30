import {createReactionVariant, missingReactions, neptuniumChain, ionisation} from './reaction-practice.js?v=20261230-un1';
import {leadQuestion, uraniumQuestion, chainVariants, isotopeUsesQuestion} from './chart-practice.js?v=20261215-oksygen18';
import {smokeDetectorQuestion} from './smoke-detector-question.js?v=20261213-nuklidekart';
import {nuclideChartFigure} from './nuclide-chart-figure.js?v=20261215-bank';
import {massChallenge} from './mass-challenge.js?v=20261215-bank';
import {rotation} from './practice-isotopes.js?v=20261215-bank';
import {
  firstCountingQuestion, nextCountingQuestion, firstSymbolQuestion, nextSymbolQuestion, firstChartQuestion, nextChartQuestion
} from './isotope-practice.js?v=20261215-bank';
import {isotopeGroupingFigure, mountIsotopeGrouping} from './isotope-grouping.js?v=20261230-un1';

import {sceneFigure,mountGammaScene,mountElectronOrigins} from './atom-scenes.js?v=20261230-un1';
import {buildTask,mapMoveTask,balanceTask,halfLifeTask} from './nucleus-tasks.js?v=20261230-un1';

const ink='var(--ink,#20352e)', muted='var(--muted,#52685f)', grid='var(--line,#cddbd1)';
const background='var(--bg,#edf1eb)', surface='var(--surface,#fff)';
const green='var(--green,#236448)', blue='var(--blue,#2677a0)', orange='var(--orange,#ad5320)';

function figure(id,title,description,content,height=180){
  return `<svg data-radioactivity-figure="${id}" viewBox="0 0 360 ${height}" role="img" aria-labelledby="${id}-title ${id}-desc">
    <title id="${id}-title">${title}</title><desc id="${id}-desc">${description}</desc>
    <defs>${[['p','#ff9a5c','#d8652c','#8f3712'],['n','#7cc0fb','#3a86cc','#164a80']].map(([kind,...stops])=>`<radialGradient id="${id}-${kind}" cx=".36" cy=".3" r=".75">${stops.map((color,i)=>`<stop offset="${[0,.5,1][i]}" stop-color="${color}"/>`).join('')}</radialGradient>`).join('')}</defs>
    <g fill="${ink}" font-family="Inter,system-ui,sans-serif" font-size="16" text-anchor="middle">${content}</g>
  </svg>`;
}

const text=(x,y,value,style='')=>`<text x="${x}" y="${y}" ${style}>${value}</text>`;
const line=(x1,y1,x2,y2,color=grid)=>`<path d="M${x1} ${y1}L${x2} ${y2}" fill="none" stroke="${color}" stroke-width="1.3"/>`;

function particle(kind,x,y,r=9,id='ra-q4'){
  return `<g transform="translate(${x} ${y})" aria-hidden="true">
    <circle r="${r}" fill="url(#${id}-${kind})"/>
    ${kind==='p'?`<path d="M-3 0h6M0-3v6" stroke="#fff" stroke-width="1.5" stroke-linecap="round"/>`:''}
  </g>`;
}

function nucleus(x,y,kinds){
  const positions={
    3:[[0,-9],[-9,7],[9,7]],
    4:[[-9,-9],[9,-9],[-9,9],[9,9]],
    5:[[0,-15],[14,-5],[9,13],[-9,13],[-14,-5]],
    6:[[0,-18],[16,-9],[16,9],[0,18],[-16,9],[-16,-9]],
    7:[[0,-18],[16,-9],[16,9],[0,18],[-16,9],[-16,-9],[0,0]]
  }[kinds.length];
  return kinds.map((kind,index)=>particle(kind,x+positions[index][0],y+positions[index][1])).join('');
}

const hydrogenSymbols=figure('ra-q19','Symboler for tre hydrogenisotoper',
  'Nukleontallene som står ved siden av H, er 1, 2 og 3 fra venstre mot høyre.',
  [1,2,3].map(value=>{
    const x=20+(value-1)*110;
    return `<rect x="${x}" y="17" width="100" height="78" rx="8" fill="${surface}" stroke="${grid}"/>
    <text x="${x+49}" y="71" font-family="Cambria Math,Georgia,serif" font-size="38"><tspan baseline-shift="super" font-size="22">${value}</tspan>H</text>`;
  }).join(''),112);

const alphaModels=figure('ra-q4','Fire modeller av partikler',
  'Modell 1 har to protoner og tre nøytroner. Modell 2 har ett proton og tre nøytroner. Modell 3 har to protoner og to nøytroner. Modell 4 har tre protoner og ett nøytron.',
  [51,137,223,309].map((x,index)=>nucleus(x,48,[['p','n','p','n','n'],['p','n','n','n'],['p','n','n','p'],['p','n','p','p']][index])
    +text(x,91,index+1,'font-weight="700"')).join('')
  +particle('p',64,117,7)+text(103,123,'Proton')
  +particle('n',220,117,7)+text(268,123,'Nøytron'),141);

const plot={x:59,y:47,width:274,height:132};
function graph(id,title,description,{maxX,maxY,xTicks,yTicks,xLabel,yLabel,draw}){
  const {x,y,width,height}=plot;
  const atX=value=>x+value/maxX*width;
  const atY=value=>y+(1-value/maxY)*height;
  const xAxis=xTicks.map(([value,label])=>line(atX(value),y,atX(value),y+height)
    +text(atX(value),y+height+20,label,'font-size="14"')).join('');
  const yAxis=yTicks.map(([value,label])=>line(x,atY(value),x+width,atY(value))
    +text(x-9,atY(value)+5,label,'text-anchor="end" font-size="14"')).join('');
  return figure(id,title,description,
    `${text(x,29,yLabel,'text-anchor="start" font-weight="650"')}${xAxis}${yAxis}
    ${line(x,y,x,y+height,muted)}${line(x,y+height,x+width,y+height,muted)}${draw(atX,atY)}
    ${text(x+width/2,y+height+44,xLabel)}`,239);
}

const halfLifeGraph=graph('ra-q9','Mengde C-14 over tid',
  'Kurven viser 40 gram ved start og 20, 10, 5 og 2,5 gram etter én, to, tre og fire halveringstider.',
  {
    maxX:4,maxY:40,xTicks:[0,1,2,3,4].map(v=>[v,v]),yTicks:[0,10,20,30,40].map(v=>[v,v]),
    xLabel:'Antall halveringstider',yLabel:'C-14 igjen (g)',
    draw:(x,y)=>{
      const curve=Array.from({length:101},(_,i)=>{
        const t=i/25;
        return `${x(t).toFixed(2)} ${y(40*2**(-t)).toFixed(2)}`;
      });
      return `<path d="M${curve.join('L')}" fill="none" stroke="${green}" stroke-width="3"/>`;
    }
  });

const datingGraph=graph('ra-q12','Forventet andel C-14 etter at en organisme dør',
  'Kurven starter ved 100 prosent. En stiplet linje ved 27,4 prosent treffer kurven litt etter 10 000 år.',
  {
    maxX:25000,maxY:100,xTicks:[[0,'0'],[5000,'5 000'],[10000,'10 000'],[15000,'15 000'],[20000,'20 000'],[25000,'25 000']],
    yTicks:[[0,'0 %'],[25,'25 %'],[50,'50 %'],[75,'75 %'],[100,'100 %']],
    xLabel:'År siden organismen døde',yLabel:'C-14 igjen',
    draw:(x,y)=>{
      const curve=Array.from({length:51},(_,index)=>[x(index*500),y(100*2**(-index*500/5730))]);
      return `<path d="M${curve.map(point=>point.map(n=>n.toFixed(1)).join(' ')).join('L')}" fill="none" stroke="${green}" stroke-width="3"/>
      <path d="M${x(0)} ${y(27.4)}H${x(25000)}" stroke="${orange}" stroke-width="2" stroke-dasharray="5 4"/>
      ${text(x(21200),y(27.4)-9,'27,4 %',`fill="${orange}" font-weight="650"`)}`;
    }
  });

const trialsGraph=graph('ra-q13','To forsøk med 16 radioaktive kjerner',
  'Ved start har begge forsøk 16 kjerner. Ved måling 1 til 4 har A henholdsvis 9, 5, 3 og 1 kjerne igjen. B har 5, 3, 2 og 0 igjen.',
  {
    maxX:4,maxY:18,xTicks:[0,1,2,3,4].map(value=>[value,value===0?'Start':value]),
    yTicks:[0,4,8,12,16].map(value=>[value,value]),xLabel:'Måling',yLabel:'Kjerner igjen',
    draw:(x,y)=>[[[16,9,5,3,1],green,'A'],[[16,5,3,2,0],blue,'B']].map(([values,color,label])=>
      `<path d="M${values.map((value,index)=>[x(index),y(value)].join(' ')).join('L')}" fill="none" stroke="${color}" stroke-width="2.5"${label==='B'?' stroke-dasharray="5 4"':''}/>
      ${values.map((value,index)=>`<circle cx="${x(index)}" cy="${y(value)}" r="3.4" fill="${color}" stroke="${surface}" stroke-width="1"/>`).join('')}
      ${text(x(2),y(values[2])+(label==='A'?-11:19),label,`fill="${color}" font-weight="700"`)}`).join('')
  });

const stones=[[-86,-14,31,22,-8],[-54,-42,29,20,14],[-6,-52,32,19,-4],[45,-45,30,21,10],[84,-17,29,23,-12],[80,22,32,22,8],[36,47,33,20,-6],[-18,50,30,21,9],[-66,31,33,23,-10]];
const hearthFigure=figure('ra-q15','Trekull og steiner fra et gammelt ildsted',
  'På samme sted fant arkeologene svarte trekullbiter og steiner rundt det gamle ildstedet.',
  `<defs><radialGradient id="ra-q15-soil"><stop offset="0" stop-color="#5a4030"/><stop offset=".55" stop-color="#a07452"/><stop offset="1" stop-color="#d3ab83"/></radialGradient>
    <linearGradient id="ra-q15-stone" x2=".3" y2="1"><stop offset="0" stop-color="#d9d5cc"/><stop offset=".55" stop-color="#a29d93"/><stop offset="1" stop-color="#67635b"/></linearGradient>
    <linearGradient id="ra-q15-coal" x2=".4" y2="1"><stop offset="0" stop-color="#6b6462"/><stop offset=".4" stop-color="#2c2726"/><stop offset="1" stop-color="#110f0f"/></linearGradient></defs>
  <g transform="translate(180 92)"><ellipse rx="136" ry="80" fill="url(#ra-q15-soil)"/>
    ${[[-118,2],[-104,34],[112,-30],[122,12],[8,-70],[-50,64],[60,66],[-30,-24],[24,22],[-44,8],[40,-14]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="1.8" fill="#4a3525" opacity=".5"/>`).join('')}
    ${stones.map(([x,y,a,b,turn])=>`<g transform="translate(${x} ${y}) rotate(${turn}) scale(${a/30} ${b/20})"><ellipse cy="7" rx="29" ry="17" fill="#2c1d12" opacity=".34"/><path d="M-29 3Q-31-12-14-17T14-18Q29-13 29 1T12 18Q-6 21-19 16T-29 3Z" fill="url(#ra-q15-stone)"/><path d="M-19-5Q-10-14 7-13" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="3" stroke-linecap="round"/></g>`).join('')}
    ${[[-24,-7,-18,1.1],[14,-13,24,1],[-4,13,8,1.15],[32,9,-32,.85],[-40,14,40,.75]].map(([x,y,turn,k])=>`<g transform="translate(${x} ${y}) rotate(${turn}) scale(${k})"><path d="M-19-5-8-9 13-7 19-1 14 7-9 9-20 4Z" fill="url(#ra-q15-coal)"/><path d="M-13-3 12-3M-14 2 9 3" stroke="#8a8280" stroke-width="1" opacity=".7"/></g>`).join('')}
  </g>
  ${line(84,184,151,90,ink)}${line(292,184,262,122,ink)}
  ${text(76,203,'Trekull','font-weight="650"')}${text(298,203,'Stein','font-weight="650"')}`,214);

const decayChoices=[
  'Et proton blir et nøytron. Et positron sendes ut (β⁺).',
  'Et nøytron blir et proton. Et elektron sendes ut (β⁻).',
  'To protoner og to nøytroner sendes ut (α).',
  'Et gammafoton sendes ut (γ).'
];
const neutronChoices=['for få','for mange'];
const neutronSuffix='nøytroner til å være stabile.';

function repeatable(question,next,label,attempts=3){
  return {...question,practice:{next,label,attempts}};
}

const questions=[
  {
    id:'ra-q19',type:'mcq',level:'Start',figure:hydrogenSymbols,
    prompt:'Alle hydrogenkjerner har ett proton. Hvilket av symbolene viser hydrogen med ett nøytron?',
    choices:['H-1','H-2','H-3'],correct:1,
    answer:'<strong>H-2.</strong> Tallet 2 er nukleontallet. Kjernen har ett proton og ett nøytron, altså to nukleoner.'
  },
  {
    id:'ra-q18',type:'sort',level:'Start',figure:isotopeGroupingFigure,mountFigure:mountIsotopeGrouping,
    prompt:'Dra atomkjerner som er isotoper av samme grunnstoff, inntil hverandre.',
    answer:'<p>Samme protontall betyr samme grunnstoff. Ulikt antall nøytroner gir ulike isotoper.</p><ul><li>B og G er hydrogen med ett proton hver.</li><li>D og I er helium med to protoner hver.</li><li>C og H er litium med tre protoner hver.</li><li>A, E og J er beryllium med fire protoner hver.</li><li>F er bor og har fem protoner. Den står alene.</li></ul>'
  },
  repeatable(firstCountingQuestion,nextCountingQuestion,'Gi meg nye isotoper'),
  ionisation,
  repeatable(firstSymbolQuestion,nextSymbolQuestion,'Gi meg nye isotoper',1),
  {
    id:'ra-q4',type:'matrix',layout:'choices',level:'Start',figure:alphaModels,
    prompt:'En Po-210-kjerne henfaller til Pb-206. Protontallet går fra 84 til 82.',
    rows:[
      {label:'a) Hvilken modell viser partikkelen som forlater kjernen?',choices:['Modell 1','Modell 2','Modell 3','Modell 4'],correct:2},
      {label:'b) Hva kaller vi denne partikkelen?',choices:['Alfa (α)','Beta pluss (β⁺)','Beta minus (β⁻)','Gamma (γ)'],correct:0}
    ],
    answer:'<p><strong>a) Modell 3.</strong> Kjernen mister 210 − 206 = 4 nukleoner, der 84 − 82 = 2 er protoner. De to andre er nøytroner.</p><p><strong>b) Alfapartikkel (α).</strong> Den består av to protoner og to nøytroner.</p>'
  },
  {
    id:'ra-q8',type:'mcq',level:'Start',figure:sceneFigure('gamma','En eksitert atomkjerne skjelver, sender ut et gammafoton og blir rolig.'),mountFigure:mountGammaScene,
    prompt:'En eksitert atomkjerne har ekstra energi. Den sender ut et gammafoton. Hva skjer med antallet protoner og nøytroner?',
    choices:['Begge er uendret','Begge minker med to','Protontallet øker med ett, nøytrontallet minker med ett','Protontallet minker med ett, nøytrontallet øker med ett'],correct:0,
    answer:'<strong>Begge er uendret.</strong> Kjernen går til en tilstand med lavere energi og har fortsatt de samme protonene og nøytronene.'
  },
  {
    id:'ra-q7',type:'open',level:'Bruk',
    figure:sceneFigure('origins','To atomer. I A forlater et elektron det ytterste skallet. I B kommer et elektron ut fra kjernen.'),mountFigure:mountElectronOrigins,
    prompt:'En elev sier: «Betastråling oppstår når et elektron løsner fra elektronskallet.» Hvilken animasjon viser beta minus, A eller B? Forklar hva som skjer i hver av dem.',
    answer:'<strong>B</strong> viser beta minus. Et nøytron <strong>i kjernen</strong> blir til et proton. Samtidig dannes og sendes det ut et elektron. I <strong>A</strong> løsner et elektron fra elektronskallet. Da blir atomet et ion, men kjernen er den samme som før.'
  },
  repeatable(missingReactions,createReactionVariant,'Gi meg nye reaksjoner'),
  neptuniumChain,
  repeatable(firstChartQuestion,nextChartQuestion,'Gi meg nye isotoper',1),
  {
    id:'ra-q6',type:'mcq',level:'Bruk',figure:nuclideChartFigure('phosphorus'),
    prompt:'P-32 henfaller til S-32 ved beta minus. Søk opp begge i nuklidekartet. Hvilken endring i kjernen bekrefter at dette er beta minus?',
    choices:['Et proton blir et nøytron','Et nøytron blir et proton','Kjernen mister to protoner og to nøytroner','Antallet protoner og nøytroner er uendret'],correct:1,
    answer:'<strong>Ett nøytron blir et proton.</strong> Kartet viser at protontallet øker fra 15 til 16, mens nøytrontallet går fra 17 til 16. Nukleontallet holder seg på 32.'
  },
  {
    id:'ra-q21',type:'matrix',layout:'choices',level:'Bruk',figure:nuclideChartFigure(null,{legend:false}),
    prompt:'De mørkeblå rutene danner et bånd av stabile isotoper. Nøytrontallet øker mot høyre.',
    rows:[
      {label:'a) Isotopene til høyre for båndet har som regel',suffix:neutronSuffix,choices:neutronChoices,correct:1},
      {label:'Isotopene til venstre for båndet har som regel',suffix:neutronSuffix,choices:neutronChoices,correct:0},
      {label:'b) Hva skjer vanligvis med de grønne kjernene?',choices:decayChoices,correct:1},
      {label:'c) Hvilken reaksjon passer for de lyseblå kjernene?',choices:decayChoices,correct:0}
    ],
    answer:'<p><strong>a)</strong> For samme protontall er det generelt for mange nøytroner til høyre og for få til venstre.</p><p><strong>b)</strong> De grønne kjernene sender ut beta minus. Et nøytron blir til et proton, og et elektron sendes ut.</p><p><strong>c)</strong> I de lyseblå rutene blir et proton til et nøytron. Ved beta pluss sendes det samtidig ut et positron.</p>'
  },
  {
    id:'ra-q11',type:'open',level:'Bruk',figure:nuclideChartFigure('fluorine'),
    prompt:'En elev påstår at nukleontallet alltid minker ved radioaktivt henfall. Bruk F-18 i nuklidekartet som eksempel. Finn datterkjernen ved beta pluss, og vurder påstanden.',
    answer:'Datterkjernen er <strong>O-18</strong>. Ved beta pluss blir ett proton til et nøytron. Summen av protoner og nøytroner er fortsatt 18. Nukleontallet kan altså være uendret.'
  },
  leadQuestion,
  massChallenge,
  {
    id:'ra-q9',type:'number',level:'Bruk',figure:halfLifeGraph,
    prompt:'En prøve inneholder 40 g C-14. Halveringstiden er 5 730 år. Bruk grafen til å finne ut hvor mange år det tar før det er 5 g C-14 igjen.',
    value:17190,tolerance:1,unit:'år',
    answer:'Figuren viser tre halveringstider. 3 · 5730 år = <strong>17 190 år</strong>.'
  },
  {
    id:'ra-q10',type:'number',level:'Bruk',
    prompt:'En prøve inneholder 3000 Rn-222-kjerner. Bruk forenklet halveringstid 4 døgn. Hvor mange opprinnelige kjerner forventer vi igjen etter 12 døgn?',
    value:375,tolerance:0,unit:'kjerner',hint:'Hvor mange halveringstider er 12 døgn? Halver én gang for hver av dem.',
    answer:'12 døgn er tre halveringstider. 3000 → 1500 → 750 → <strong>375 kjerner</strong>. Dette er forventet antall. Faktisk antall kan avvike fordi henfall er tilfeldig.'
  },
  {
    id:'ra-q13',type:'open',level:'Bruk',figure:trialsGraph,
    prompt:'Figuren viser to forsøk med 16 kjerner av samme isotop. Målingene er gjort med like lange mellomrom i begge forsøk. Hvorfor gir forsøkene ulike kurver? Hva kan vi si om hvilken kjerne som henfaller først?',
    answer:'Hvert henfall skjer på et tilfeldig tidspunkt. Derfor kan antallet kjerner som er igjen, være forskjellig ved samme måling. Vi kan anslå andelen igjen for mange kjerner uten å kunne forutsi hvilken enkeltkjerne som henfaller først.'
  },
  {
    id:'ra-q15',type:'open',level:'Bruk',figure:hearthFigure,
    prompt:'Arkeologene finner trekull og stein i et gammelt ildsted. Hvilket av funnene kan de bruke til C-14-datering av ildstedet? Forklar hvorfor.',
    answer:'<strong>Trekullet</strong> stammer fra et tre som tok opp karbon mens det levde. Etter at treet døde, avtok C-14-andelen. Steinene har en annen dannelseshistorie og gir vanligvis ingen C-14-alder for ildstedet.'
  },
  smokeDetectorQuestion,
  {
    id:'ra-q12',type:'open',level:'Utfordring',figure:datingGraph,
    prompt:'En skjelettbit har 27,4 % C-14 igjen. Kan den stamme fra eldre steinalder (10 000–4000 f.Kr.)? Anslå alderen fra kurven. Bruk 2026 som prøvetidspunkt.',
    answer:'Den stiplede linja treffer kurven ved omtrent <strong>10 700 år</strong>. Regnet fra 2026 tilsvarer det omtrent 8700 f.Kr., som er innenfor perioden i oppgaven. Virkelige dateringer må kalibreres.'
  },
  repeatable(uraniumQuestion,rotation(chainVariants),'Gi meg en ny kjede'),
  isotopeUsesQuestion,
  buildTask,mapMoveTask,balanceTask,halfLifeTask
];

// The order inside each theme goes from easier to harder.
const themes=[
  ['Isotoper',['ra-q19','ra-q32','ra-q18','ra-q2','ra-q27','ra-q28']],
  ['Stråling og henfall',['ra-q25','ra-q8','ra-q4','ra-q7','ra-q31','ra-q23','ra-q24']],
  ['Nuklidekartet',['ra-q29','ra-q1','ra-q6','ra-q21','ra-q11','ra-q5','ra-q14']],
  ['Halveringstid',['ra-q30','ra-q9','ra-q10','ra-q13','ra-q15','ra-q12']],
  ['Bruk',['ra-q26','ra-q16']]
];
const byId=new Map(questions.map(q=>[q.id,q]));
export const radioactivityQuestions=themes.flatMap(([group,ids])=>ids.map(id=>({...byId.get(id),group})));
