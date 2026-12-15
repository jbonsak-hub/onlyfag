import {elementNames, rotation, shuffled} from './practice-isotopes.js?v=20261215-bank';
import {getIsotope, getPreferredDecay} from './isotope-data.js?v=20261210-radonkjede';
import {nuclideChartFigure} from './nuclide-chart-figure.js?v=20261215-bank';
import {periodicTableFigure} from './periodic-table-figure.js?v=20261213-kjerne';

const capital = word => word[0].toUpperCase()+word.slice(1);
const notation = (z,a) => elementNames[z][0]+'-'+a;

// Pair a light isotope with a heavier one. The two decks cycle independently.
const nextLight=rotation([
  [2,4],[3,7],[4,9],[5,10],[5,11],[6,12],[6,13],[6,14],[7,14],[7,15],
  [8,16],[8,18],[9,19],[10,22],[11,23],[12,24],[12,25],[13,27],[14,28],
  [15,31],[15,32],[16,32],[16,35],[17,35],[17,37],[18,40],[19,39],[19,40],[20,40],[20,48]
]);
const nextHeavy=rotation([
  [22,48],[24,52],[25,55],[26,57],[27,60],[28,60],[29,63],[30,65],[35,79],
  [36,84],[38,90],[42,99],[43,99],[47,107],[50,120],[53,127],[54,133],[55,137],
  [56,137],[74,184],[78,195],[79,197],[80,202],[82,208],[84,210],[86,222],[88,226],
  [90,232],[92,235],[92,238],[95,241]
]);

function countingQuestion(pair){
  const fieldParts=[],fields=[],answer=[];
  for(const [index,[z,a]] of pair.entries()){
    const number=index===0?'a)':'b)';
    const isotope=notation(z,a);
    fieldParts.push({label:`${number} ${capital(elementNames[z][1])}-${a} (${isotope})`,start:fields.length});
    for(const [label,value] of [['Protoner',z],['Nøytroner',a-z],['Nukleoner',a]]){
      fields.push({label,unit:'',value,tolerance:0});
    }
    answer.push(`<p><strong>${number} ${isotope}</strong> har ${z} protoner og ${a} nukleoner. ${a} − ${z} = <strong>${a-z} nøytroner</strong>.</p>`);
  }
  return {
    id:'ra-q2',type:'number',level:'Start',figure:periodicTableFigure,
    prompt:'Finn antall protoner, nøytroner og nukleoner i hver kjerne.',
    fieldParts,fields,answer:answer.join(''),
    hint:'Atomnummeret gir antall protoner. Tallet etter symbolet gir antall protoner og nøytroner til sammen.'
  };
}
export const firstCountingQuestion=countingQuestion([[26,56],[53,131]]);
export const nextCountingQuestion=()=>countingQuestion(shuffled([nextLight(),nextHeavy()]));

function isotopeChoice(symbol, mass, protons) {
  return `<math class="ra-symbol-choice" aria-label="${symbol}, nukleontall ${mass}, protontall ${protons}">
    <mmultiscripts><mi mathvariant="normal">${symbol}</mi><mprescripts/><mn>${protons}</mn><mn>${mass}</mn></mmultiscripts>
  </math>`;
}

const nextSymbol=rotation([
  // Atomic number, mass number and an element with a similar name or symbol.
  [6,14,20],[7,15,11],[8,18,76],[11,23,10],[12,25,25],[13,27,18],[14,29,16],
  [15,32,82],[16,34,14],[17,37,6],[19,40,36],[20,44,6],[26,56,9],[27,60,29],
  [29,65,27],[35,81,5],[47,107,79],[50,118,38],[53,131,49],[55,137,20],
  [79,197,47],[82,208,15],[84,210,82],[88,226,86],[90,232,81],[92,238,94]
]);
// Examples whose principal branch in the chart is alpha decay.
const nextAlpha=rotation([
  [84,210],[84,218],[86,220],[86,222],[87,221],[88,223],[88,224],[89,225],[90,227],
  [90,228],[90,230],[90,232],[91,231],[92,234],[92,235],[92,238],[93,237],
  [94,238],[94,239],[95,241],[96,244]
]);
function choiceRow(label,options,correct,randomize){
  const choices=randomize?shuffled(options):options;
  return {label,choices,correct:choices.indexOf(options[correct])};
}
function symbolQuestion([z,a,other],[parent,mass],randomize=true){
  const [symbol,name]=elementNames[z], [alt]=elementNames[other];
  const product=notation(parent-2,mass-4);
  const wrongNumber=randomize?shuffled([z-1,z+1,a-z])[0]:a-z;
  return {
    id:'ra-q27',type:'matrix',layout:'choices',level:'Start',figure:periodicTableFigure,
    prompt:'Bruk periodesystemet til å finne protontall og grunnstoffsymbol.',
    rows:[
      choiceRow(`a) Hvilket kjernesymbol viser ${name}-${a}?`,[
        isotopeChoice(symbol,a,wrongNumber), isotopeChoice(alt,a,other),
        isotopeChoice(symbol,a,z), isotopeChoice(alt,a+2,other)
      ],2,randomize),
      choiceRow(`b) En ${elementNames[parent][1]}-${mass}-kjerne sender ut alfastråling. Hvilken atomkjerne er igjen?`,[
        notation(parent,mass-4),product,notation(parent-2,mass-2),notation(parent-4,mass-4)
      ],1,randomize)
    ],
    answer:`<p><strong>a)</strong> ${capital(name)} har symbolet <strong>${symbol}</strong>. Protontallet <strong>${z}</strong> står nederst til venstre. Nukleontallet <strong>${a}</strong> står rett over.</p>
      <p><strong>b) ${capital(elementNames[parent-2][1])}-${mass-4} (${product}).</strong> Alfapartikkelen tar med seg to protoner og to nøytroner. Da blir det ${parent} − 2 = ${parent-2} protoner og ${mass} − 4 = ${mass-4} nukleoner igjen.</p>`
  };
}
export const firstSymbolQuestion=symbolQuestion([86,220,88],[88,226],false);
export const nextSymbolQuestion=()=>symbolQuestion(nextSymbol(),nextAlpha());

const radiationChoices=['Ingen','α','β⁻','β⁺','γ'];
// Select neighbouring isotopes with unambiguous examples of stable, β− and β+ nuclei.
// Rotate elements before reusing an element with another set of mass numbers.
const nextElement=rotation([
  [6,11,14],[7,13,15],[8,15,17],[9,18,19],[10,19,22],[11,22,23],[12,23,26],
  [13,26,27],[14,27,30],[15,30,31],[16,31,34],[17,34,36],[19,38,40],[20,44,46]
].map(([z,...centers])=>{
  const center=rotation(centers);
  return {z,center};
}));

export function nextChartQuestion(){
  const {z,center}=nextElement(),middle=center();
  const isotopes=[-1,0,1].map(offset=>getIsotope(z,middle+offset-z));
  const labels=isotopes.map(x=>notation(z,x.a));
  const stable=labels.filter((_,i)=>isotopes[i].stable);
  const option=group=>group.length===3?'Alle tre':group.length===1?'Bare '+group[0]:group.join(' og ');
  const correct=option(stable);
  const alternatives=[...labels.map(x=>'Bare '+x),...labels.map(x=>option(labels.filter(y=>y!==x))),'Alle tre'];
  const options=[correct,...shuffled(alternatives.filter(x=>x!==correct)).slice(0,3)];
  const rows=[choiceRow('a) Hvilke av de tre isotopene er stabile?',options,0,true)];
  const answers=isotopes.map(({stable,n},index)=>{
    const label=labels[index],decay=getPreferredDecay(z,n);
    const minus=decay?.mode==='beta-';
    rows.push({label:`${index===0?'b) ':''}Type stråling fra ${label}`,choices:radiationChoices,correct:stable?0:minus?2:3});
    if(stable)return `<li><strong>${label}</strong> er stabil.</li>`;
    const {symbol,a}=decay.daughter;
    return `<li><strong>${label}</strong> sender ut ${minus?'beta minus (β⁻)':'beta pluss (β⁺)'} og blir til <strong>${symbol}-${a}</strong>.</li>`;
  });
  return {
    id:'ra-q1',type:'matrix',layout:'choices',level:'Start',figure:nuclideChartFigure(labels[1],{legend:false}),
    prompt:`Finn ${labels[0]}, ${labels[1]} og ${labels[2]} i nuklidekartet.`,rows,
    answer:`<p>De mørkeblå rutene viser stabile isotoper. Alle tre kjernene har ${z} protoner.</p><ul>${answers.join('')}</ul>`
  };
}

export const firstChartQuestion={
  id:'ra-q1',type:'matrix',layout:'choices',level:'Start',figure:nuclideChartFigure('carbon',{legend:false}),
  prompt:'Finn C-12, C-13 og C-14 i nuklidekartet.',
  rows:[
    {label:'a) Hvilke av de tre karbonisotopene er stabile?',choices:['C-12 og C-13','C-12 og C-14','Bare C-14','Alle tre'],correct:0},
    {label:'b) Type stråling fra C-12',choices:radiationChoices,correct:0},
    {label:'Type stråling fra C-13',choices:radiationChoices,correct:0},
    {label:'Type stråling fra C-14',choices:radiationChoices,correct:2}
  ],
  answer:'<p><strong>a)</strong> C-12 og C-13 er stabile. C-14 er radioaktiv. De tre isotopene har seks protoner. De har henholdsvis seks, sju og åtte nøytroner.</p><p><strong>b)</strong> C-12 og C-13 sender ikke ut radioaktiv stråling. C-14 sender ut <strong>beta minus (β⁻)</strong> når kjernen blir til nitrogen-14.</p>'
};
