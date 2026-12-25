// Only columns about identifiable places use the JB levels. The subject and
// general trivia columns keep their own authored questions and point rules.
(() => {
  'use strict';
  const columns={
    hovedsteder:['capitals','cities'],flagg:['flags'],natursteder:['nature'],hav:['seas'],
    stred:['straits'],fjellkjeder:['ranges'],'fjell-vulkaner':['mountains'],innsjoer:['lakes'],
    elver:['rivers'],oyer:['islands'],orkener:['deserts'],regioner:['regions'],byggverk:['landmarks'],
    'historiske-navn':['historical'],'norge-steder':['place:Norge'],delstater:['states']
  };
  const points=[100,200,300,400,500];
  function pool(bank,id) {
    return bank.targets.filter(t=>{
      if(id==='norge-steder')return t.topic==='Norge';
      if(!columns[id].includes(t.type))return false;
      if(t.type==='capitals')return t.country && t.country.country!==t.place;
      return true;
    });
  }
  // Spread the Hjerterå slots across columns. Every complete set of three
  // eligible 500s has exactly one. Randomize the remainder without rounding bias.
  function hardSlots(ids,random=Math.random) {
    const shuffled=ids.slice();
    for(let i=shuffled.length-1;i>0;i--) {
      const j=Math.floor(random()*(i+1));
      [shuffled[i],shuffled[j]]=[shuffled[j],shuffled[i]];
    }
    return new Set(shuffled.slice(0,Math.floor(ids.length/3+random())));
  }
  function pick(rows,values,hard,used=new Set(),random=Math.random) {
    const tiers=[[],[],[]],byValue=[];
    const available=row=>!used.has(row.place)&&!used.has(row.country?.country);
    for(const row of rows)if(available(row))tiers[values[row.index]].push(row);
    const preferences=[[0,1,2],[0,1,2],random()<.5?[0,1,2]:[1,0,2],[1,0,2],hard?[2,1,0]:[1,2,0]];
    // Reserve the two highest values before filling the easier slots. Small
    // topics (e.g. historical names) may have no Normal entries at all.
    for(const i of [3,4,0,1,2]) {
      const level=preferences[i].find(k=>tiers[k].some(available));
      if(level===undefined)throw Error('Not enough distinct JB places');
      const choices=tiers[level].filter(available);
      const row=choices[Math.floor(random()*choices.length)];
      used.add(row.place);
      // Any capital can be asked in reverse. Reserve its country as well,
      // including other seats of government and that country's flag.
      if(row.country)used.add(row.country.country);
      byValue[i]={row,level,value:points[i]};
    }
    return byValue;
  }
  function board(bank,values,ids,random=Math.random) {
    const pools=new Map(ids.filter(id=>Object.hasOwn(columns,id)).map(id=>[id,pool(bank,id)]));
    const eligible=[...pools].filter(([,rows])=>rows.some(t=>values[t.index]==='2'));
    // A column with just one difficult entry needs it for 400. Count that
    // column's forced Hjerterå 500 towards the board's quota first.
    const forced=eligible.filter(([,rows])=>rows.filter(t=>values[t.index]==='1').length<2);
    const ids500=eligible.map(([id])=>id);
    const hard=hardSlots(ids500,random);
    for(const [id] of forced) {
      if(hard.has(id))continue;
      const other=[...hard].find(k=>!forced.some(([key])=>k===key));
      if(other)hard.delete(other);
      hard.add(id);
    }
    const result=new Map(),used=new Set();
    // Reserve scarce names before wider categories such as Norway or cities.
    for(const [id,rows] of [...pools].sort((a,b)=>a[1].length-b[1].length)) {
      result.set(id,pick(rows,values,hard.has(id),used,random));
    }
    // When a topic has almost no easier entries, provide two, three or
    // four alternatives for the low values, with no other board answers.
    for(const [id,picks] of result)for(const pick of picks) {
      if(!pick.row.explanation || pick.level===0 || pick.value>=400 ||
         (pick.value===300 && pick.level===1))continue;
      const options=pools.get(id).filter(t=>!used.has(t.place)).map(t=>t.place);
      const names=[pick.row.place];
      while(options.length && names.length<=pick.value/100) {
        names.push(options.splice(Math.floor(random()*options.length),1)[0]);
      }
      if(names.length>1) {
        const i=Math.floor(random()*names.length);
        [names[0],names[i]]=[names[i],names[0]];
        pick.options=names;
      }
    }
    return result;
  }
  globalThis.JBJeopardy={board,columns};
  if(typeof document==='undefined')return;

  const en=()=>QuizLanguage.language==='en';
  function question({row,value,level,options},column) {
    const {place,country,type,explanation}=row;
    const q={value,difficulty:value/100,topic:place,sourceId:row.key,level};
    // These prompts are already in the selected language. Keep the page's
    // translation pass from turning e.g. "North Island" into "North Iceland".
    // Answers always retain their original lookup key.
    function translated(text,answer) {
      if(en())GEO_QUIZ_EN.texts[text]=text;
      return {...q,q:text,a:answer};
    }
    if(type==='flags') {
      const src=MapSymbols.lookup(place,{code:country.flagCode}).src;
      const label=en()?'Which country does this flag belong to?':'Hvilket land har dette flagget?';
      return {...q,a:place,html:`<div>${label}</div><img alt="" src="${src}" style="margin-top:12px;width:120px;max-height:100px;object-fit:contain">`};
    }
    if(type==='capitals' && column!=='norge-steder') {
      const name=country.country;
      // Special capital arrangements and multiple seats are not single-answer
      // prompts. Ask for the country rather than suggest one exclusive capital.
      if(country.flagCode==='il')return translated(en()?'Which country has its parliament, the Knesset, in '+QuizLanguage.translate(place)+'?':
        'Hvilket land har nasjonalforsamlingen Knesset i '+place+'?',name);
      if(country.flagCode==='ps')return translated(en()?'Which country has its administrative centre in '+QuizLanguage.translate(place)+'?':
        'Hvilket land har administrasjonssenter i '+place+'?',name);
      if(country.capital!==place)return translated(en()?'In which country is '+QuizLanguage.translate(place)+'?':
        'Hvilket land ligger '+place+' i?',name);
      return Math.random()<.5
        ? {...q,q:'Hva heter hovedstaden i '+name+'?',a:place}
        : {...q,q:'Hvilket land har '+place+' som hovedstad?',a:name};
    }
    const clue=QuizLanguage.translate(explanation);
    const name=QuizLanguage.translate(place);
    if(options) {
      const list=new Intl.ListFormat(en()?'en':'nb',{type:'disjunction'});
      const alternatives=list.format(options.map(s=>QuizLanguage.translate(s)));
      const prompt=/[.!?]$/.test(clue)?clue:clue+'.';
      return translated(prompt+' '+alternatives+'?',place);
    }
    if(Math.random()<.35) {
      return translated(en()?'Where is '+name+', or what is it known for?':'Hvor ligger '+name+', eller hva er stedet kjent for?',explanation);
    }
    return translated((en()?'Which place matches this description? ':'Hvilket sted passer til beskrivelsen? ')+clue,place);
  }
  const picker=document.getElementById('jeopardy-category-picker');
  GEO_QUIZ_EN.texts['Delstater i USA']='US states';
  jeopardyCategories.splice(jeopardyCategories.findIndex(cat=>cat.id==='norge-steder')+1,0,
    {id:'delstater',name:'Delstater i USA',source:'Kjente steder'});
  delete picker.dataset.ready;
  initJeopardyPicker();

  let plan;
  const other=window.makeJeopardyQuestions;
  window.makeJeopardyQuestions=function(cat) {
    if(!Object.hasOwn(columns,cat.id))return other(cat);
    const {bank,values}=JBDirectory;
    if(!bank)return [];
    return (plan||board(bank,values,[cat.id])).get(cat.id).map(pick=>question(pick,cat.id));
  };
  const start=window.startJeopardyGame;
  const selected=()=>selectedJeopardyCategories().map(c=>c.id);
  window.startJeopardyGame=JBDirectory.beforeStart(function(){
    const ids=selected();
    if(ids.length<3||ids.length>5)return start();
    try {
      plan=board(JBDirectory.bank,JBDirectory.values,ids);
      return start();
    } finally {plan=null;}
  },'.jeopardy-launch button',()=>selected().length>=3&&selected().some(id=>Object.hasOwn(columns,id)));
})();
