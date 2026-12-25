// The game and the read-only directory use the same ordered IDs as the score service.
(()=>{
 'use strict';
 const game=window.MapWizPrototype, catalog=document.querySelector('#mw-directory');
 const levels=['easy','medium','hard'],names=['Normal','Vanskelig','Hjerterå'];
 const types={states:'USAs delstater',flags:'Flagg',capitals:'Hovedsteder',cities:'Byer',rivers:'Elver',mountains:'Fjell og vulkaner',ranges:'Fjellkjeder',lakes:'Innsjøer',deserts:'Ørkener',islands:'Øyer og halvøyer',regions:'Regioner',seas:'Havområder',straits:'Stred og kanaler',landmarks:'Severdigheter',nature:'Natursteder','place:Norge':'Norge',historical:'Historiske navn'};
 const valid=(v,n)=>typeof v==='string'&&v.length===n&&!/[^012]/.test(v);
 const json=async(path,timeout)=>{
   const ctl=new AbortController(),handle=setTimeout(()=>ctl.abort(),timeout);
   try{const r=await fetch(path,{cache:'no-store',signal:ctl.signal});if(r.ok)return await r.json()}catch{}finally{clearTimeout(handle)}
 };
 const seed=json('/assets/geography/mapwiz-levels.json?v=4',7000);
 let model,current,pending;

 function updateQuiz(data,values){
   const buckets=levels.map(()=>[]),index=new Map(),pools=new Map();
   for(const [cat,pool] of game.pools)for(const item of pool)index.set(JSON.stringify([cat,item.name,item.lat,item.lon]),item);
   for(const [i,id] of data.ids.entries()){
     const [cat,name,lat,lon]=JSON.parse(id);
     let t=index.get(id);
     if(!t&&cat==='states'){
       t={quizCategory:cat,name,lat,lon,categoryLabel:'Delstat i USA',category:'USAs delstater',kind:'Delstat',explanation:'USA'};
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
     game.difficultyPools.set(key,buckets[j]);
   });
   game.reference.contentVersion=data.added?4:3;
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
     return {name,type,level:+current[i],added:!!model.added?.[id]}
   }).filter(t=>(!cat.value||(cat.value==='added'?t.added:t.type===cat.value))&&t.name.toLocaleLowerCase('nb').includes(q))
     .sort((a,b)=>a.name.localeCompare(b.name,'nb',{sensitivity:'base'}));
   box.replaceChildren();
   names.forEach((n,j)=>{
     const section=document.createElement('section'),list=rows.filter(t=>t.level===j);
     const header=document.createElement('strong');header.textContent=n+' · '+list.length;section.append(header);
     for(const row of list){
       const label=document.createElement('div'),detail=document.createElement('small');
       label.textContent=row.name;detail.textContent=types[row.type];label.append(detail);section.append(label)
     }
     box.append(section)
   });
   catalog.querySelector('summary span').textContent=' · '+model.ids.length+' oppgaver'
 }
 async function refresh(){
   if(pending)return pending;
   pending=(async()=>{
     const [data,latest]=await Promise.all([seed,json('/jb/levels?v=4',2800)]);
     if(!data||!valid(data.values,data.ids.length))return;
     // While the two services roll out, keep all published edits to the original IDs.
     let values=latest?.values;
     if(!valid(values,data.ids.length)){
       values=current||(data.added&&valid(values,842)?values+data.values.slice(842):data.values);
     }
     if(current===values)return;
     if(game)updateQuiz(data,values);
     model=data;current=values;
     if(catalog)renderList()
   })().catch(error=>console.warn(error.message)).finally(()=>pending=null);
   return pending
 }
 if(catalog){
   const select=catalog.querySelector('select');
   select.add(new Option('Sist lagt til','added'));
   for(const [id,label] of Object.entries(types))select.add(new Option(label,id));
   select.onchange=renderList;catalog.querySelector('input').oninput=renderList;
   catalog.ontoggle=()=>{if(catalog.open)refresh()}
 }
 if(game){
   // The highscore script captures this function as its offline fallback.
   const legacyStart=window.startGeoGuessr;
   window.startGeoGuessr=function(...args){
     if(!model?.geo||!window.MapWizDraw)return legacyStart.apply(this,args);
     const choices=game.selected().map(key=>game.difficultyPools.get(key));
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
