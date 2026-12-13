import {missingReactions, neptuniumChain, ionisation} from './reaction-practice.js?v=20261213-radioaktiv-oppgaver';
import {leadQuestion, uraniumQuestion} from './chart-practice.js?v=20261212-isotopverksted';
import {smokeDetectorQuestion} from './smoke-detector-question.js?v=20261212-isotopverksted';
import {nuclideChartFigure} from '../../naturfag/bolger-straling/nuclide-chart-figure.js?v=20261211-ionisering';
import {periodicTableFigure} from '../../naturfag/bolger-straling/periodic-table-figure.js?v=20261210-isotopoppgaver';
import {isotopeGroupingFigure, mountIsotopeGrouping} from './isotope-grouping.js?v=20261210-radioaktiv-oving';

const ink='var(--ink,#20352e)', muted='var(--muted,#52685f)', grid='var(--line,#cddbd1)';
const background='var(--bg,#edf1eb)', surface='var(--surface,#fff)';
const green='var(--green,#236448)', blue='var(--blue,#2677a0)', orange='var(--orange,#ad5320)';

function figure(id,title,description,content,height=180){
  return `<svg data-radioactivity-figure="${id}" viewBox="0 0 360 ${height}" role="img" aria-labelledby="${id}-title ${id}-desc">
    <title id="${id}-title">${title}</title><desc id="${id}-desc">${description}</desc>
    <rect width="360" height="${height}" rx="9" fill="${background}"/>
    <g fill="${ink}" font-family="system-ui,sans-serif" font-size="16" text-anchor="middle">${content}</g>
  </svg>`;
}

const text=(x,y,value,style='')=>`<text x="${x}" y="${y}" ${style}>${value}</text>`;
const line=(x1,y1,x2,y2,color=grid)=>`<path d="M${x1} ${y1}L${x2} ${y2}" fill="none" stroke="${color}" stroke-width="1.3"/>`;

function particle(kind,x,y,r=9){
  const color=kind==='p'?'#b55325':'#246b99';
  return `<g transform="translate(${x} ${y})" aria-hidden="true">
    <circle r="${r}" fill="${color}" stroke="${background}" stroke-width="1.3"/>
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

const gammaFigure=figure('ra-q8','En eksitert atomkjerne sender ut et gammafoton',
  'En klynge av protoner og nøytroner står til venstre. En bølgestrek med pil går fra kjernen mot høyre.',
  `<ellipse cx="90" cy="47" rx="42" ry="35" fill="${surface}" stroke="${muted}" stroke-dasharray="4 4"/>
  ${nucleus(90,44,['p','n','n','p','n','p','n'])}
  <path d="M134 47q5-12 10 0t10 0 10 0 10 0 10 0 10 0 10 0 10 0 10 0h20m-7-6 7 6-7 6" fill="none" stroke="${blue}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>
  ${text(90,106,'Eksitert kjerne')}${text(206,31,'Gammafoton')}`,124);

const halfLifeBars=figure('ra-q9','Mengde C-14 etter hver halveringstid',
  'Søylene viser 40 gram i starten, så 20, 10, 5 og 2,5 gram etter henholdsvis én, to, tre og fire halveringstider.',
  `${line(23,135,337,135,muted)}
  ${[40,20,10,5,2.5].map((grams,index)=>{
    const x=49+index*65, top=135-grams*2.45;
    return `<rect x="${x-19}" y="${top}" width="38" height="${135-top}" rx="3" fill="${green}"/>
    ${text(x,top-8,grams.toString().replace('.',',')+' g')}${text(x,158,index)}`;
  }).join('')}
  ${text(180,184,'Antall halveringstider')}`,197);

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

const hearthFigure=figure('ra-q15','Trekull og steiner fra et gammelt ildsted',
  'På samme sted fant arkeologene svarte trekullbiter og steiner rundt det gamle ildstedet.',
  `<ellipse cx="180" cy="78" rx="101" ry="46" fill="#d2a279" opacity=".68"/>
  <g fill="#a19a8f" stroke="#6e6b64" stroke-width="2">
    <path d="m102 86 17-15 21 8 2 18-28 9z"/><path d="m135 110 16-14 29 3 4 15-16 10-27-2z"/><path d="m187 112 19-13 22 2 11 14-20 10-27-2z"/>
    <path d="m221 85 18-10 20 5 8 15-12 12-30-8z"/><path d="m201 49 20-12 19 2 6 13-12 15-27-3z"/>
    <path d="m152 49 18-18 21 2 10 11-9 14-24-1z"/><path d="m110 60 11-19 23-4 10 11-9 16-27 4z"/>
  </g>
  <g fill="#3c302a" stroke="#1d201f" stroke-width="2">
    <path d="m153 71 22-11 9 5-16 18-13-1z"/><path d="m178 78 29-12 7 7-22 14-15-1z"/><path d="m158 89 19-8 10 6-12 8z"/>
  </g>
  ${line(77,133,158,75,ink)}${line(286,123,253,92,ink)}
  ${text(67,153,'Trekull')}${text(291,149,'Stein')}`,169);

function isotopeChoice(symbol, mass, protons) {
  return `<math class="ra-symbol-choice" aria-label="${symbol}, nukleontall ${mass}, protontall ${protons}">
    <mmultiscripts><mi mathvariant="normal">${symbol}</mi><mprescripts/><mn>${protons}</mn><mn>${mass}</mn></mmultiscripts>
  </math>`;
}

const radiationChoices=['Ingen','α','β⁻','β⁺','γ'];
const decayChoices=[
  'Et proton omdannes til et nøytron, og et positron sendes ut (beta pluss).',
  'Et nøytron omdannes til et proton, og et elektron sendes ut (beta minus).',
  'Kjernen kvitter seg med to protoner og to nøytroner (alfa).',
  'Kjernen sender ut et gammafoton.'
];
const neutronChoices=['for få','for mange'];
const neutronSuffix='nøytroner til å ha en stabil atomkjerne.';

export const radioactivityQuestions=[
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
  {
    id:'ra-q2',type:'number',level:'Start',figure:periodicTableFigure,
    prompt:'Bruk periodesystemet. Finn antall protoner, nøytroner og nukleoner i hver av de to kjernene.',
    fieldParts:[{label:'a) Jern-56 (Fe-56)',start:0},{label:'b) Jod-131 (I-131)',start:3}],
    fields:[
      {label:'Protoner',unit:'',value:26,tolerance:0},
      {label:'Nøytroner',unit:'',value:30,tolerance:0},
      {label:'Nukleoner',unit:'',value:56,tolerance:0},
      {label:'Protoner',unit:'',value:53,tolerance:0},
      {label:'Nøytroner',unit:'',value:78,tolerance:0},
      {label:'Nukleoner',unit:'',value:131,tolerance:0}
    ],
    hint:'Atomnummeret gir antall protoner. Tallet etter symbolet gir antall protoner og nøytroner til sammen.',
    answer:'<p><strong>a)</strong> Fe-56 har 26 protoner og 56 nukleoner. 56 − 26 = <strong>30 nøytroner</strong>.</p><p><strong>b)</strong> I-131 har 53 protoner og 131 nukleoner. 131 − 53 = <strong>78 nøytroner</strong>.</p>'
  },
  ionisation,
  {
    id:'ra-q27',type:'matrix',layout:'choices',level:'Start',figure:periodicTableFigure,
    prompt:'Bruk periodesystemet til å finne protontall og grunnstoffsymbol.',
    rows:[
      {label:'a) Hvilket kjernesymbol viser radon-220?',choices:[isotopeChoice('Rn',220,134),isotopeChoice('Ra',220,88),isotopeChoice('Rn',220,86),isotopeChoice('Ra',222,88)],correct:2},
      {label:'b) En radium-226-kjerne (88 protoner) sender ut alfastråling. Hvilken atomkjerne er igjen?',choices:['Ra-222 (88 protoner)','Rn-222 (86 protoner)','Rn-224 (86 protoner)','Po-222 (84 protoner)'],correct:1}
    ],
    answer:'<p><strong>a)</strong> Radon har symbolet <strong>Rn</strong> og atomnummer <strong>86</strong>. Protontallet 86 står nederst til venstre. Nukleontallet <strong>220</strong> står rett over.</p><p><strong>b) Radon-222 (Rn-222).</strong> Alfapartikkelen tar med seg to protoner og to nøytroner. Da blir det 88 − 2 = 86 protoner og 226 − 4 = 222 nukleoner igjen.</p>'
  },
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
    id:'ra-q8',type:'mcq',level:'Start',figure:gammaFigure,
    prompt:'En eksitert atomkjerne sender ut gammafotonet i figuren. Hva skjer med antallet protoner og nøytroner?',
    choices:['Begge er uendret','Begge minker med to','Protontallet øker med ett, nøytrontallet minker med ett','Protontallet minker med ett, nøytrontallet øker med ett'],correct:0,
    answer:'<strong>Begge er uendret.</strong> Kjernen går til en tilstand med lavere energi og har fortsatt de samme protonene og nøytronene.'
  },
  {
    id:'ra-q7',type:'open',level:'Bruk',
    prompt:'En elev sier: «Betastråling oppstår når et elektron løsner fra elektronskallet.» Forklar hva som faktisk skjer ved beta minus.',
    answer:'Et nøytron <strong>i kjernen</strong> blir til et proton. Samtidig dannes og sendes det ut et elektron. Hvis et elektron løsner fra elektronskallet, blir atomet et ion.'
  },
  missingReactions,
  neptuniumChain,
  {
    id:'ra-q1',type:'matrix',layout:'choices',level:'Start',figure:nuclideChartFigure('carbon',{legend:false}),
    prompt:'Finn C-12, C-13 og C-14 i nuklidekartet.',
    rows:[
      {label:'a) Hvilke av de tre karbonisotopene er stabile?',choices:['C-12 og C-13','C-12 og C-14','Bare C-14','Alle tre'],correct:0},
      {label:'b) Type stråling fra C-12',choices:radiationChoices,correct:0},
      {label:'Type stråling fra C-13',choices:radiationChoices,correct:0},
      {label:'Type stråling fra C-14',choices:radiationChoices,correct:2}
    ],
    answer:'<p><strong>a)</strong> C-12 og C-13 er stabile. C-14 er radioaktiv. De tre isotopene har seks protoner. De har henholdsvis seks, sju og åtte nøytroner.</p><p><strong>b)</strong> C-12 og C-13 sender ikke ut radioaktiv stråling. C-14 sender ut <strong>beta minus (β⁻)</strong> når kjernen blir til nitrogen-14.</p>'
  },
  {
    id:'ra-q6',type:'mcq',level:'Bruk',figure:nuclideChartFigure('phosphorus'),
    prompt:'P-32 henfaller til S-32 ved beta minus. Søk opp begge i nuklidekartet. Hvilken endring i kjernen bekrefter at dette er beta minus?',
    choices:['Et proton blir et nøytron','Et nøytron blir et proton','Kjernen mister to protoner og to nøytroner','Antallet protoner og nøytroner er uendret'],correct:1,
    answer:'<strong>Ett nøytron blir et proton.</strong> Kartet viser at protontallet øker fra 15 til 16, mens nøytrontallet går fra 17 til 16. Nukleontallet holder seg på 32.'
  },
  {
    id:'ra-q21',type:'matrix',layout:'choices',level:'Bruk',figure:nuclideChartFigure(null,{legend:false}),
    prompt:'Den mørkeblå linja i nuklidekartet viser de stabile isotopene. Antall nøytroner øker mot høyre.',
    rows:[
      {label:'a) Isotopene til høyre for linja har generelt',suffix:neutronSuffix,choices:neutronChoices,correct:1},
      {label:'Isotopene til venstre for linja har generelt',suffix:neutronSuffix,choices:neutronChoices,correct:0},
      {label:'b) Hva skjer vanligvis med de grønne kjernene?',choices:decayChoices,correct:1},
      {label:'c) Hvilken reaksjon passer for de lyseblå kjernene?',choices:decayChoices,correct:0}
    ],
    answer:'<p><strong>a)</strong> For samme protontall er det generelt for mange nøytroner til høyre og for få til venstre.</p><p><strong>b)</strong> De grønne kjernene sender ut beta minus. Et nøytron blir til et proton, og et elektron sendes ut.</p><p><strong>c)</strong> Ved beta pluss blir et proton til et nøytron, og et positron sendes ut. Lyseblå ruter kan også bety elektroninnfanging. I begge tilfeller blir et proton til et nøytron.</p>'
  },
  {
    id:'ra-q11',type:'open',level:'Bruk',figure:nuclideChartFigure('fluorine'),
    prompt:'En elev påstår at nukleontallet alltid minker ved radioaktivt henfall. Bruk F-18 i nuklidekartet som eksempel. Finn datterkjernen ved beta pluss, og vurder påstanden.',
    answer:'Datternukliden er <strong>O-18</strong>. Ved beta pluss blir ett proton til et nøytron. Summen av protoner og nøytroner er fortsatt 18, så eksemplet viser at nukleontallet kan være uendret. Kartet oppgir beta pluss og elektroninnfangning sammen for F-18, siden begge gir O-18.'
  },
  leadQuestion,
  {
    id:'ra-q9',type:'number',level:'Bruk',figure:halfLifeBars,
    prompt:'Du starter med 40 g C-14. Halveringstiden er 5730 år. Bruk figuren til å finne hvor lang tid det tar før forventet 5 g av det opprinnelige C-14 er igjen.',
    value:17190,tolerance:1,unit:'år',
    answer:'Figuren viser tre halveringstider. 3 · 5730 år = <strong>17 190 år</strong>.'
  },
  {
    id:'ra-q10',type:'number',level:'Bruk',
    prompt:'En prøve inneholder 3000 Rn-222-kjerner. Bruk forenklet halveringstid 4 døgn. Hvor mange opprinnelige kjerner forventer vi igjen etter 12 døgn?',
    value:375,tolerance:0,unit:'kjerner',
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
  uraniumQuestion,
  {
    id:'ra-q16',type:'open',level:'Utfordring',figure:nuclideChartFigure('astatine',{details:true}),
    prompt:'<p>Søk opp kjernene i kartet og bruk detaljpanelet.</p><p><strong>a) At-220.</strong> Hva blir datterkjernen i hver henfallsgren, og hvilken gren er vanligst?</p><p><strong>b) K-40</strong> finnes naturlig i kaliumet i blant annet bananer. Hvor stor andel av kaliumatomene er K-40? Omtrent hvor mange av 10 000 kaliumatomer er da K-40?</p>',
    answer:'<p><strong>a)</strong> Omtrent 92 % av henfallene er beta minus til <strong>Rn-220</strong>. Omtrent 8 % er alfa til <strong>Bi-216</strong>.</p><p><strong>b)</strong> Andelen er <strong>0,0117 %</strong>. Det tilsvarer omtrent ett K-40-atom per 10 000 kaliumatomer.</p>'
  }
];
