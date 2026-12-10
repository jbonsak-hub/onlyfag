import {nuclideChartFigure} from '../../naturfag/bolger-straling/nuclide-chart-figure.js?v=20261210-kartutsnitt';
import {periodicTableFigure} from '../../naturfag/bolger-straling/periodic-table-figure.js?v=20261210-isotopoppgaver';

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
  const color={p:'#b55325',n:'#246b99',e:'#27764f'}[kind];
  return `<g transform="translate(${x} ${y})" aria-hidden="true">
    <circle r="${r}" fill="${color}" stroke="${background}" stroke-width="1.3"/>
    ${kind==='n'?'':`<path d="M-3 0h6${kind==='p'?'M0-3v6':''}" stroke="#fff" stroke-width="1.5" stroke-linecap="round"/>`}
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

const nucleusParts=figure('ra-q17','Partikler i et atom',
  'I den avgrensede kjernen er det to protoner og to nøytroner. To elektroner er tegnet utenfor kjernen.',
  `<ellipse cx="206" cy="75" rx="87" ry="48" fill="none" stroke="${muted}" stroke-width="1.3"/>
  <circle cx="206" cy="75" r="31" fill="${surface}" stroke="${muted}" stroke-dasharray="4 3"/>
  ${nucleus(206,75,['p','n','n','p'])}${particle('e',121,84,7)}${particle('e',278,48,7)}
  ${text(68,55,'Kjernen')}${line(99,52,178,64,muted)}
  ${particle('p',31,156,7)}${text(69,161,'Proton')}
  ${particle('n',131,156,7)}${text(180,161,'Nøytron')}
  ${particle('e',250,156,7)}${text(302,161,'Elektron')}`,181);

const elementModels=figure('ra-q18','Tre atomkjerner med ulike partikler',
  'Kjerne A har to protoner og to nøytroner. B har to protoner og ett nøytron. C har tre protoner og tre nøytroner.',
  [58,180,302].map((x,index)=>nucleus(x,53,[['p','p','n','n'],['p','p','n'],['p','n','p','n','p','n']][index])
    +text(x,100,['A','B','C'][index],'font-weight="700"')).join('')
  +particle('p',64,129,7)+text(103,135,'Proton')
  +particle('n',220,129,7)+text(268,135,'Nøytron'),151);

const hydrogenSymbols=figure('ra-q19','Symboler for tre hydrogenisotoper',
  'Nukleontallene som står ved siden av H, er 1, 2 og 3 fra venstre mot høyre.',
  [1,2,3].map(value=>{
    const x=20+(value-1)*110;
    return `<rect x="${x}" y="17" width="100" height="78" rx="8" fill="${surface}" stroke="${grid}"/>
    <text x="${x+49}" y="71" font-family="Cambria Math,Georgia,serif" font-size="38"><tspan baseline-shift="super" font-size="22">${value}</tspan>H</text>`;
  }).join(''),112);

const decayObservations=figure('ra-q20','To observasjoner av atomkjerner',
  'I rad A ser kjernen lik ut før og etter. I rad B er kjernen blitt endret, og en partikkel er på vei ut.',
  `${text(115,31,'Før')}${text(252,31,'Senere')}
  ${text(27,76,'A','font-weight="700"')}${text(27,140,'B','font-weight="700"')}
  ${line(17,100,343,100)}
  ${nucleus(115,70,['p','p','n','n'])}${nucleus(252,70,['p','p','n','n'])}
  ${nucleus(115,134,['p','n','n'])}${nucleus(252,134,['p','n','p'])}
  <path d="M149 70h61m-8-6 8 6-8 6M149 134h61m-8-6 8 6-8 6M276 133l41-15m-9-2 9 2-5 7" fill="none" stroke="${muted}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
  ${particle('e',329,114,7)}`,165);

const atomModels=figure('ra-q3','Tre modeller av et hydrogenatom',
  'A har ett proton i kjernen og ett elektron utenfor. B har ett proton og ett nøytron i kjernen og ett elektron utenfor. C har ett proton i kjernen og ingen elektroner utenfor.',
  [54,180,306].map((x,index)=>`<circle cx="${x}" cy="62" r="36" fill="none" stroke="${muted}" stroke-width="1.2"/>
    ${index===1?particle('p',x-9,62)+particle('n',x+9,62):particle('p',x,62)}
    ${index===2?'':particle('e',x+26,37,6)}
    ${text(x,125,['A','B','C'][index],'font-weight="700"')}`).join('')
  +particle('p',31,149,7)+text(69,155,'Proton')
  +particle('n',131,149,7)+text(180,155,'Nøytron')
  +particle('e',250,149,7)+text(302,155,'Elektron'),174);

const alphaModels=figure('ra-q4','Tre modeller av partikler',
  'Modell 1 har ett proton og to nøytroner. Modell 2 har to protoner og to nøytroner. Modell 3 har to protoner og tre nøytroner.',
  [56,180,304].map((x,index)=>nucleus(x,48,[['p','n','n'],['p','p','n','n'],['p','p','n','n','n']][index])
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

const radiationChoices=['Ingen','α','β⁻','β⁺','γ'];

export const radioactivityQuestions=[
  {
    id:'ra-q17',type:'mcq',level:'Start',figure:nucleusParts,
    prompt:'Se på atommodellen. Hvilke av partiklene befinner seg i kjernen?',
    choices:['Protoner og nøytroner','Protoner og elektroner','Nøytroner og elektroner'],
    correct:0,
    answer:'Atomkjernen består av <strong>protoner og nøytroner</strong>. Elektronene befinner seg utenfor kjernen.'
  },
  {
    id:'ra-q18',type:'mcq',level:'Start',figure:elementModels,
    prompt:'Hvilken av kjernene B og C tilhører samme grunnstoff som kjerne A?',
    choices:['Bare B','Bare C','Både B og C'],correct:0,
    answer:'<strong>B.</strong> Grunnstoffet bestemmes av antallet protoner. A og B har to protoner hver, så begge er helium. De har ulike nøytrontall og er derfor ulike isotoper.'
  },
  {
    id:'ra-q19',type:'mcq',level:'Start',figure:hydrogenSymbols,
    prompt:'Alle hydrogenkjerner har ett proton. Hvilket av symbolene viser hydrogen med ett nøytron?',
    choices:['H-1','H-2','H-3'],correct:1,
    answer:'<strong>H-2.</strong> Tallet 2 er nukleontallet. Kjernen har ett proton og ett nøytron, altså to nukleoner.'
  },
  {
    id:'ra-q20',type:'mcq',level:'Start',figure:decayObservations,
    prompt:'Figuren viser to observasjoner. I hvilken rad ser du et radioaktivt henfall?',
    choices:['Rad A','Rad B','Begge radene'],correct:1,
    answer:'<strong>Rad B.</strong> Der omdannes kjernen og sender ut en partikkel. En radioaktiv kjerne kan se uforandret ut en stund før den henfaller.'
  },
  {
    id:'ra-q3',type:'open',level:'Start',figure:atomModels,
    prompt:'Bruk atom A som utgangspunkt. Hvilken av de andre modellene viser en annen isotop av samme grunnstoff? Hvilken viser et ion med samme kjerne som A? Forklar begge valgene.',
    answer:'<strong>B</strong> viser en annen isotop. Kjernen har samme protontall som i A og ett nøytron mer. <strong>C</strong> viser et ion av samme isotop som A. Kjernen er lik, og atomet har mistet elektronet.'
  },
  {
    id:'ra-q2',type:'number',level:'Start',figure:periodicTableFigure,
    prompt:'Finn jod (I) i periodesystemet. Hvor mange protoner, nøytroner og nukleoner har kjernen i I-131?',
    fields:[
      {label:'Protoner',unit:'',value:53,tolerance:0},
      {label:'Nøytroner',unit:'',value:78,tolerance:0},
      {label:'Nukleoner',unit:'',value:131,tolerance:0}
    ],
    hint:'Atomnummeret gir antall protoner. Tallet 131 i I-131 gir antall protoner og nøytroner til sammen.',
    answer:'Atomnummeret til jod er 53, så kjernen har <strong>53 protoner</strong>. I-131 har <strong>131 nukleoner</strong>. Det gir 131 − 53 = <strong>78 nøytroner</strong>.'
  },
  {
    id:'ra-q4',type:'mcq',level:'Start',figure:alphaModels,
    prompt:'Hvilken av modellene i figuren viser en alfapartikkel?',
    choices:['Modell 1','Modell 2','Modell 3'],correct:1,
    answer:'<strong>Modell 2.</strong> En alfapartikkel er en heliumkjerne med to protoner og to nøytroner.'
  },
  {
    id:'ra-q7',type:'open',level:'Bruk',
    prompt:'En elev sier: «Betastråling oppstår når et elektron løsner fra elektronskallet.» Forklar hva som faktisk skjer ved beta minus.',
    answer:'Et nøytron <strong>i kjernen</strong> blir til et proton. Samtidig dannes det et elektron og et antinøytrino som sendes ut. Hvis et elektron løsner fra elektronskallet, blir atomet et ion.'
  },
  {
    id:'ra-q8',type:'mcq',level:'Start',figure:gammaFigure,
    prompt:'En eksitert atomkjerne sender ut gammafotonet i figuren. Hva skjer med antallet protoner og nøytroner?',
    choices:['Begge er uendret','Begge minker med to','Protontallet øker med ett, nøytrontallet minker med ett','Protontallet minker med ett, nøytrontallet øker med ett'],correct:0,
    answer:'<strong>Begge er uendret.</strong> Kjernen går til en tilstand med lavere energi og har fortsatt de samme protonene og nøytronene.'
  },
  {
    id:'ra-q1',type:'matrix',layout:'choices',level:'Start',figure:nuclideChartFigure('carbon'),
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
    id:'ra-q11',type:'open',level:'Bruk',figure:nuclideChartFigure('fluorine'),
    prompt:'En elev påstår at nukleontallet alltid minker ved radioaktivt henfall. Bruk F-18 i nuklidekartet som eksempel. Finn datterkjernen ved beta pluss, og vurder påstanden.',
    answer:'Datternukliden er <strong>O-18</strong>. Ved beta pluss blir ett proton til et nøytron. Summen av protoner og nøytroner er fortsatt 18, så eksemplet viser at nukleontallet kan være uendret. Kartet oppgir beta pluss og elektroninnfangning sammen for F-18, siden begge gir O-18.'
  },
  {
    id:'ra-q5',type:'open',level:'Bruk',figure:nuclideChartFigure('radon'),
    prompt:'<p>Finn Rn-222 i nuklidekartet.</p><p><strong>a)</strong> Hvordan flytter du deg fra denne ruta ved ett alfahenfall? Finn datterkjernen, og oppgi navnet og nukleontallet.</p><p><strong>b)</strong> Velg Rn-222 igjen, og klikk på «Kjede». Hvilken stabil kjerne ender henfallskjeden i?</p>',
    answer:'<p><strong>a)</strong> Gå <strong>to ruter mot venstre</strong> fordi nøytrontallet minker med to, og <strong>to ned</strong> fordi protontallet minker med to. Du finner <strong>polonium-218</strong> (Po-218). Nukleontallet minker fra 222 til 218.</p><p><strong>b)</strong> Hovedkjeden ender i <strong>bly-206</strong> (Pb-206). Kartet viser den som stabil.</p>'
  },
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
  {
    id:'ra-q12',type:'open',level:'Utfordring',figure:datingGraph,
    prompt:'En skjelettbit har 27,4 % C-14 igjen. Kan den stamme fra eldre steinalder (10 000–4000 f.Kr.)? Anslå alderen fra kurven. Bruk 2026 som prøvetidspunkt.',
    answer:'Den stiplede linja treffer kurven ved omtrent <strong>10 700 år</strong>. Regnet fra 2026 tilsvarer det omtrent 8700 f.Kr., som er innenfor perioden i oppgaven. Virkelige dateringer må kalibreres.'
  },
  {
    id:'ra-q14',type:'matrix',level:'Utfordring',figure:nuclideChartFigure('uranium'),
    prompt:'Finn U-238, og slå på «Kjede» i nuklidekartet. Følg hovedkjeden fram til Rn-222 er dannet. Hvor mange henfall av hver type skjer på veien?',
    columns:['Én','To','Tre','Fire'],
    rows:[{label:'Alfa',correct:3},{label:'Beta minus',correct:1}],
    answer:'<strong>Fire alfahenfall</strong> er U-238 → Th-234, U-234 → Th-230, Th-230 → Ra-226 og Ra-226 → Rn-222. <strong>To beta minus-henfall</strong> ligger fra Th-234 via protaktinium til U-234. Kartet viser grunntilstandene; et trinn i den vanlige kjeden går via den eksiterte tilstanden Pa-234m.'
  },
  {
    id:'ra-q16',type:'open',level:'Utfordring',figure:nuclideChartFigure('astatine'),
    prompt:'Finn At-220 i nuklidekartet. Se på henfallsgrenene under «Henfall». Hvilken datterkjerne får du i hver gren, og hvilken av grenene er vanligst?',
    answer:'Den vanligste grenen er <strong>beta minus til Rn-220</strong> (omtrent 92 %). Ved <strong>alfahenfall blir datterkjernen Bi-216</strong> (omtrent 8 %). Én isotop kan altså ha flere mulige henfall.'
  }
];
