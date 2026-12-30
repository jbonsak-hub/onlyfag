// Mixes the new kinds of chemistry tasks with the original ones on the page. The original generators, the scores and the
// periodic table button are untouched: this file only decides which kind comes next and draws the new ones.
import {defs,atom} from './figures.js?v=20261230-kj1';
import {render} from './forms.js?v=20261230-kj1';
import {mixer,words,fresh} from './mix.js?v=20261230-kj1';
import {atoms,periodic} from './topics/atoms.js?v=20261230-kj1';
import {ionsalts} from './topics/ions.js?v=20261230-kj1';
import {binding,polar} from './topics/bonds.js?v=20261230-kj1';
import {solubility,balance,combustion} from './topics/reactions.js?v=20261230-kj1';
import {carbon} from './topics/carbon.js?v=20261230-kj1';
import {homeCards} from './home.js?v=20261230-kj1';

const mode=id=>document.querySelector(`#${id} button.active[data-mode]`)?.dataset.mode;
// legacy: the share of the original tasks. avoid: openings of original tasks that a new kind now covers.
const pages={
  atom:{fn:'newAtom',area:'atomArea',mode:()=>mode('atomMode'),sets:{identify:[atoms.identify,.9],facts:[atoms.facts,2.6],trend:[atoms.trend,2.6,['hvilket atom er','hvilket atom har']]}},
  periodic:{fn:'periodicGeneral',area:'periodicArea',mode:()=>'general',sets:{general:[periodic.general,3.4]}},
  ionsalts:{fn:'newIonSalt',area:'ionSaltArea',mode:()=>mode('ionSaltMode'),sets:{charged:[ionsalts.charged,2.4],build:[ionsalts.build,2.4],hard:[ionsalts.hard,2.2],interpret:[ionsalts.interpret,1.2],transfer:[ionsalts.transfer,1.4]}},
  binding:{fn:'newBinding',area:'bindingArea',mode:()=>mode('bindingMode'),sets:{general:[binding.general,3],molecules:[binding.molecules,2.6]}},
  polar:{fn:'newPolar',area:'polarArea',mode:()=>mode('polarMode'),sets:{polarity:[polar.polarity,1.6],weak:[polar.weak,2.6]}},
  solubility:{fn:'newSolubility',area:'solArea',mode:()=>mode('solMode'),sets:{like:[solubility.like,2],saltstrength:[solubility.saltstrength,2]}},
  balance:{fn:'newBalance',area:'balanceArea',mode:()=>mode('balLevel'),sets:{basic:[balance.basic,3.2],hard:[balance.hard,2.6]}},
  carbon:{fn:'newCarbon',area:'carbonArea',mode:()=>mode('carbonMode'),sets:{combustion:[carbon.combustion,3.2],inorganic:[carbon.inorganic,2.4],organic:[carbon.organic,3.2]}},
  combustion:{fn:'newCombustion',area:'combustionArea',mode:()=>'main',sets:{main:[combustion.main,3.2]}},
};
const quizSets={atom:[...atoms.identify,...atoms.facts,...atoms.trend],periodic:periodic.general,ionsalts:[...ionsalts.charged,...ionsalts.build,...ionsalts.interpret,...ionsalts.transfer],binding:binding.general,polar:[...polar.polarity,...polar.weak],solubility:[...solubility.like,...solubility.saltstrength],combustion:combustion.main,carbon:[...carbon.combustion,...carbon.inorganic]};

function connect(page) {
  const original=window[page.fn],area=document.getElementById(page.area),mixers={};
  const api={record:ok=>window.chemRecordAnswer?.(area,ok),next(host) {window.v14AddNextButton?.(host);const row=host.querySelector(':scope > .next-task-row');if (row&&!host.closest('.is-done')) row.classList.add('is-early');else row?.classList.remove('is-early');}};
  window[page.fn]=function draw(...args) {
    const now=page.mode(),set=page.sets[now];if (!set) return original.apply(this,args);
    const [list,share,avoid=[]]=set,m=mixers[now]??={mix:mixer([...list,{id:'original',weight:share,look:'original',run:true}]),heads:[]};
    const legacy=()=>{let head='';for (let i=0;i<24;i++) {area.classList.remove('is-kx');original.apply(this,args);head=words(area);if (!avoid.some(a=>head.startsWith(a))&&!m.heads.includes(head)) break;}m.heads.push(head);if (m.heads.length>3) m.heads.shift();};
    delete area.dataset.scoreRecorded;delete area.dataset.answer;area.dataset.done='';
    m.mix.draw({legacy,show(task) {area.classList.add('is-kx');render(area,task,api);}});
  };
}
function quiz() {
  const old=window.onlyfagReviewQuizItem,seen={},names={atom:'Atomer',periodic:'Periodesystem',ionsalts:'Ioner og salter',binding:'Sterke bindinger',polar:'Polaritet & svake bindinger',solubility:'Løselighet',combustion:'Forbrenning',carbon:'Karbonkjemi'};
  window.onlyfagReviewQuizItem=(cat,level,fallback)=>{
    const pool=quizSets[cat]?.filter(k=>k.quiz);if (!pool?.length||Math.random()>.55) return old?old(cat,level,fallback):fallback();
    const kind=pool[Math.floor(Math.random()*pool.length)],task=fresh(kind,seen[cat]??=[]),value=o=>o.html?String(o.v):String(o);
    return {topic:names[cat],q:task.q,a:String(task.a),o:task.options.map(value),e:task.e,task:{figure:task.figure,keep:task.keep,html:task.options.some(o=>o.html)?Object.fromEntries(task.options.map(o=>[value(o),{html:o.html,label:o.label}])):null,picks:task.picks,cls:task.cls}};
  };
  const answer=window.answerQuiz;window.answerQuiz=b=>{answer(b);b.closest('.kx')?.classList.add('is-done');};
}

defs();
window.atomSVGsp=(e,hidden=false)=>atom(e.shell,{core:hidden?'':e.s,label:hidden?'Skallmodell av et atom':`Skallmodell av ${e.n}`});
Object.values(pages).forEach(connect);
quiz();homeCards();
// Everything that was drawn before this file arrived is replaced by a draw from the full mix.
for (const page of Object.values(pages)) {if (page.fn==='periodicGeneral') {if (document.querySelector('#periodicMode button.active')?.dataset.mode==='general') window.newPeriodic();}else window[page.fn]();}
document.documentElement.classList.remove('kx-wait');
window.onlyfagKjemi={pages,render,fresh};
