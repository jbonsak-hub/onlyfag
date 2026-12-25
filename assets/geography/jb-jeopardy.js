// Only columns about identifiable places use the JB levels. The subject and
// general trivia columns keep their own authored questions and point rules.
(() => {
  'use strict';
  const columns={
    hovedsteder:['capitals','cities'],flagg:['flags'],natursteder:['nature'],hav:['seas'],
    stred:['straits'],fjellkjeder:['ranges'],'fjell-vulkaner':['mountains'],innsjoer:['lakes'],
    elver:['rivers'],oyer:['islands'],orkener:['deserts'],regioner:['regions','borders'],byggverk:['landmarks'],
    'historiske-navn':['historical'],'norge-steder':['place:Norge'],delstater:['states'],
    rekorder:['records'],historie:['events','oldnames'],kultur:['sport','film'],mysterier:['mystery','industry']
  };
  const points=[100,200,300,400,500];
  function pool(bank,id) {
    return bank.targets.filter(t=>{
      if(id==='norge-steder')return !t.theme&&t.topic==='Norge';
      if(!columns[id].includes(t.type))return false;
      return t.type==='flags'?Boolean(t.country?.flagCode):Boolean(t.explanation);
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
    return result;
  }
  globalThis.JBJeopardy={board,columns};
  if(typeof document==='undefined')return;

  const en=()=>QuizLanguage.language==='en';
  // A Jeopardy clue should stand on its own. Keep complete narrative clues,
  // and turn short reference-table entries into direct geographic questions.
  function prompt(text) {
    const s=text.trim().replace(/\.$/,'');
    if(en()){
      const state=s.match(/^US state whose capital is (.+)$/);
      if(state)return 'Which US state has '+state[1]+' as its capital?';
      const river=s.match(/^River (flowing|running) (.+)$/);
      if(river)return 'Which river flows '+river[2]+'?';
      const city=s.match(/^(City|Port city|Town|Island|Mountain range|Volcano|Desert|Lake) ((?:in|on|at|off|near|between) .+)$/);
      if(city)return 'Which '+city[1].toLowerCase()+' lies '+city[2]+'?';
    }else{
      const state=s.match(/^Delstat i USA med (.+) som hovedstad$/);
      if(state)return 'Hvilken amerikansk delstat har '+state[1]+' som hovedstad?';
      const river=s.match(/^(Elva|Sundet|Stredet|Havområdet|Fjellkjeden|Halvøya|Fjellet) som (.+)$/);
      if(river)return 'Hva heter '+river[1].toLowerCase()+' som '+river[2]+'?';
      const loc=s.match(/^(By|Havneby|Industriby|Fjellkjede|Øygruppe|Halvøy|Øy|Ørken|Vulkan|Fjord|Innsjø|Nasjonalpark|Fylke|Fjellområde|Fjell|Havområde) ((?:i|ved|mellom|på|nord|sør|øst|vest|utenfor|langs) .+)$/);
      if(loc){
        const subject=(/^(Fylke|Fjellområde|Fjell|Havområde)$/.test(loc[1])?'Hvilket ':'Hvilken ')+loc[1].toLowerCase();
        if(loc[2].includes(', kjent for '))return subject+' '+loc[2].replace(', kjent for ',' er kjent for ')+'?';
        return subject+' ligger '+loc[2]+'?';
      }
      const capital=s.match(/^Hovedstad(?:en)? (i .+)$/);
      if(capital)return 'Hva heter hovedstaden '+capital[1]+'?';
    }
    return /[.!?]$/.test(s)?s:s+'.';
  }
  function question({row,value,level},column) {
    const {place,country,type,explanation}=row;
    const q={value,difficulty:value/100,topic:place,sourceId:row.key,level};
    if(type==='flags') {
      const src=MapSymbols.lookup(place,{code:country.flagCode}).src;
      const label=en()?'Which country does this flag belong to?':'Hvilket land har dette flagget?';
      return {...q,a:place,html:'<div>'+label+'</div><img alt="" src="'+src+'">'};
    }
    // Mix in familiar capital questions at lower values, avoiding places
    // with several seats of government or a disputed designation.
    if(type==='capitals'&&column==='hovedsteder'&&country?.capital===place&&
       country.country!==place&&value<=300&&Math.random()<.5) {
      return Math.random()<.5
        ? {...q,q:'Hva heter hovedstaden i '+country.country+'?',a:place}
        : {...q,q:'Hvilket land har '+place+' som hovedstad?',a:country.country};
    }
    const text=prompt(QuizLanguage.translate(explanation));
    // Already translated. Do not reinterpret "North Island" as "North Iceland".
    if(en())GEO_QUIZ_EN.texts[text]=text;
    return {...q,q:text,a:place};
  }
  const picker=document.getElementById('jeopardy-category-picker');
  const more=[
    ['delstater','Delstater i USA','US states'],
    ['rekorder','Geografiske rekorder','Geographic records'],
    ['historie','Steder i historien','Places in history'],
    ['kultur','Film og sport','Film and sport'],
    ['mysterier','Gåter og landemerker','Mysteries and landmarks']
  ];
  for(const [,name,english] of more)GEO_QUIZ_EN.texts[name]=english;
  jeopardyCategories.splice(jeopardyCategories.findIndex(cat=>cat.id==='norge-steder')+1,0,
    ...more.map(([id,name])=>({id,name,source:'Kjente steder'})));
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
