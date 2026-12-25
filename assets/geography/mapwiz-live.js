// The game and the read-only directory use the same ordered IDs as the score service.
(()=>{
 'use strict';
 const game=window.MapWizPrototype, catalog=document.querySelector('#mw-directory');
 const levels=['easy','medium','hard'],names=['Normal','Vanskelig','Hjerterå'];
 const types={states:'USAs delstater',flags:'Flagg',capitals:'Hovedsteder',cities:'Byer',rivers:'Elver',mountains:'Fjell og vulkaner',ranges:'Fjellkjeder',lakes:'Innsjøer',deserts:'Ørkener',islands:'Øyer og halvøyer',regions:'Regioner',seas:'Havområder',straits:'Stred og kanaler',landmarks:'Severdigheter',nature:'Natursteder','place:Norge':'Norge',historical:'Historiske navn',events:'Historiske hendelser',film:'Film og TV',sport:'Sport',oldnames:'Tidligere navn',industry:'Næring og industri',mystery:'Gåter',records:'Rekorder',curiosities:'Kuriositeter'};
 const valid=(v,n)=>typeof v==='string'&&v.length===n&&!/[^012]/.test(v);
 const json=async(path,timeout)=>{
   const ctl=new AbortController(),handle=setTimeout(()=>ctl.abort(),timeout);
   try{const r=await fetch(path,{cache:'no-store',signal:ctl.signal});if(r.ok)return await r.json()}catch{}finally{clearTimeout(handle)}
 };
 const seed=json('/assets/geography/mapwiz-levels.json?v=6',7000);
 let model,current,pending,version;

 function updateQuiz(data,values,online){
   const buckets=levels.map(()=>[]),index=new Map(),pools=new Map();
   for(const [cat,pool] of game.pools)for(const item of pool)index.set(JSON.stringify([cat,item.name,item.lat,item.lon]),item);
   for(const [i,id] of data.ids.entries()){
     const [cat,name,lat,lon]=JSON.parse(id);
     let t=index.get(id);
     if(!t&&cat==='states'){
       t={quizCategory:cat,name,lat,lon,categoryLabel:'Delstat i USA',category:'USAs delstater',kind:'Delstat',explanation:'USA'};
     }
     if(!t&&data.themes?.[id]){
       const theme=data.themes[id];
       t={quizCategory:cat,name,lat,lon,category:types[cat],categoryLabel:theme.categoryLabel||types[cat],kind:theme.kind,explanation:theme.explanation,theme};
     }
     if(!t&&data.added?.[id]){
       const meta=data.added[id],label=meta.categoryLabel||types[cat];
       t={...meta,quizCategory:cat,name,lat,lon,category:types[cat],categoryLabel:label,kind:meta.kind||label};
       if(cat==='flags'){
         t.presentation='flag';
         t.flag=meta.flag||window.MapSymbols?.lookup(name,{code:meta.flagCode})?.src;
         if(!t.flag)throw Error('MapWiz mangler flagget til '+name);
       }
     }
     if(!t)throw Error('MapWiz mangler '+name);
     if(!pools.has(cat))pools.set(cat,[]);
     pools.get(cat).push(t);
     buckets[values[i]].push(t)
   }
   // The online client resolves server IDs through this Map, including new flags.
   const assignments=game.reference.difficulties.assignments;
   for(const [cat,pool] of pools){
     game.pools.set(cat,pool);
     assignments[cat]??={}
   }
   levels.forEach((key,j)=>{
     for(const target of buckets[j]){
       target.difficulty=key;
       assignments[target.quizCategory][target.name]=key
     }
     game.difficultyPools.set(key,online===4?buckets[j].filter(t=>!t.theme):online===5?buckets[j].filter(t=>!t.theme||t.theme.number<=323):buckets[j]);
   });
   game.reference.contentVersion=online;
   const count=document.querySelector('#mapwiz-level-count');
   if(count)count.textContent=game.difficultyPools.get(game.selected()[0]).length+' oppgaver'
 }
 function renderList(){
   const cat=catalog.querySelector('select'),box=catalog.querySelector('.mw-cards');
   if(!model)return;
   const q=catalog.querySelector('input').value.toLocaleLowerCase('nb').trim();
   const rows=model.ids.map((id,i)=>{
     let [type,name]=JSON.parse(id);
     if(['Alaska','Florida','Hawaii'].includes(name))type='states';
     if(type==='states')name=name.replace(/^Delstaten /,'');
     return {name,type,latest:i>=1093,level:+current[i],added:!!model.added?.[id],theme:model.themes?.[id]}
   }).filter(t=>(!cat.value||(cat.value==='latest'?t.latest:cat.value==='themes'?t.theme&&!t.latest:cat.value==='added'?t.added:t.type===cat.value))&&[t.name,t.theme?.answer,t.theme?.site].some(s=>s?.toLocaleLowerCase('nb').includes(q)))
     .sort((a,b)=>a.name.localeCompare(b.name,'nb',{sensitivity:'base'}));
   box.replaceChildren();
   names.forEach((n,j)=>{
     const section=document.createElement('section'),list=rows.filter(t=>t.level===j);
     const header=document.createElement('strong');header.textContent=n+' · '+list.length;section.append(header);
     for(const row of list){
       const label=document.createElement('div'),detail=document.createElement('small');
       label.textContent=row.name;detail.textContent=row.theme?.answer||types[row.type];label.append(detail);section.append(label)
     }
     box.append(section)
   });
   const count=rows.length===model.ids.length?rows.length:rows.length+' av '+model.ids.length;
   catalog.querySelector('summary span').textContent=' · '+count+' oppgaver'
 }
 async function refresh(){
   if(pending)return pending;
   pending=(async()=>{
     const [data,latest]=await Promise.all([seed,json('/jb/levels?v=6',2800)]);
     if(!data||!valid(data.values,data.ids.length))return;
     // While the two services roll out, keep all published edits to the original IDs.
     let values=latest?.values;
     // A previous endpoint returns the v3 prefix for unknown versions.
     if(valid(values,842)){
       const v5=await json('/jb/levels?v=5',2800);
       if(valid(v5?.values,1093))values=v5.values
     }
     if(data.added&&(valid(values,842)||(!data.themes&&typeof values==='string'&&values.length>data.ids.length))){
       const old=await json('/jb/levels?v=4',2800);
       if(valid(old?.values,992))values=old.values
     }
     const online=valid(values,1124)&&data.ids.length===1124?6:data.themes&&valid(values,1093)?5:data.added?4:3;
     if(!valid(values,data.ids.length)){
       const legacy=(data.themes&&(valid(values,1093)||valid(values,992)))||(data.added&&valid(values,842));
       values=legacy?values+data.values.slice(values.length):(current||data.values);
     }
     if(current===values&&version===online)return;
     if(game)updateQuiz(data,values,online);
     model=data;current=values;version=online;
     if(catalog)renderList()
   })().catch(error=>console.warn(error.message)).finally(()=>pending=null);
   return pending
 }
 if(catalog){
   const select=catalog.querySelector('select');
   select.add(new Option('Nye (31)','latest'));
   select.add(new Option('Forrige temaoppgaver (101)','themes'));
   select.add(new Option('Forrige tillegg','added'));
   for(const [id,label] of Object.entries(types))select.add(new Option(label,id));
   if(new URLSearchParams(window.location.search).get('filter')==='new'){
     select.value='latest';catalog.open=true
   }
   select.onchange=renderList;catalog.querySelector('input').oninput=renderList;
   catalog.ontoggle=()=>{if(catalog.open)refresh()}
 }
 if(game){
   // Install before the highscore script. Online and local rounds share these renderers.
   const render=window.renderGeoGuessrRound,click=window.geoMapClick;
   window.renderGeoGuessrRound=function(...args){
     const result=render.apply(this,args),s=geoGuessrState;
     const t=s?.rounds[s.index],label=document.querySelector('#geo-hud .geo-target-label');
     if(t?.theme&&label){
       const topic=document.createElement('div');
       topic.className='mw-topic';topic.textContent=t.categoryLabel;
       label.before(topic);
       label.setAttribute('aria-live','polite')
     }
     return result
   };
   window.geoMapClick=function(event){
     const s=geoGuessrState,t=s?.rounds[s.index];
     if(!t?.theme||s.answered)return click.call(this,event);
     // At the pole every meridian meets. On the flat map the bottom edge counts.
     if(t.theme.number===254){
       const r=document.querySelector('#geo-map-stage .geo-world-content').getBoundingClientRect();
       const x=(event.clientX-r.left)/r.width,y=(event.clientY-r.top)/r.height;
       if(x>=0&&x<=1&&y>=0&&y<=1){
         const guess=geoPercentToLatLon(x*100,y*100);
         s.rounds[s.index]={...t,lat:-84,lon:guess.lon}
       }
     }
     const result=click.call(this,event);
     if(s.answered){
       const label=document.querySelector('#geo-hud .geo-target-label');
       if(label)label.textContent=t.theme.answer;
       s.results.at(-1).name=t.theme.answer
     }
     return result
   };
   // Keep all assigned questions available locally if the score service is offline.
   const legacyStart=window.startGeoGuessr;
   window.startGeoGuessr=function(...args){
     if(!model?.geo||!window.MapWizDraw)return legacyStart.apply(this,args);
     const all=[...game.pools.values()].flat();
     const choices=game.selected().map(key=>all.filter(t=>t.difficulty===key));
     const pools=Array.from({length:10},(_,i)=>choices[i%choices.length]);
     return game.begin(MapWizDraw.draw({pools,seed:model}))
   };
   // Wait for the online wrapper before hooking menu actions.
   document.addEventListener('DOMContentLoaded',()=>{
     const init=window.initGeoGuessr;
     window.initGeoGuessr=function(...args){const r=init.apply(this,args);refresh();return r};
     const start=window.startGeoGuessr;
     window.startGeoGuessr=async function(...args){
       if(pending)await pending;
       return start.apply(this,args)
     }
   },{once:true})
 }
 refresh();
 window.addEventListener('pageshow',e=>{if(e.persisted)refresh()});
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh()})
})();
