// Sync the standalone quiz and the read-only list from the same ID order as the score service.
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
 const seed=json('/assets/geography/mapwiz-levels.json',7000);
 let keys,current,pending;
 function updateQuiz(entries,values){
   const buckets=levels.map(()=>[]),index=new Map();
   for(const [cat,pool] of game.pools)for(const item of pool)index.set(JSON.stringify([cat,item.name,item.lat,item.lon]),item);
   const states=[];
   for(const [i,id] of entries.entries()){
     const [cat,name,lat,lon]=JSON.parse(id);
     let t=index.get(id);
     if(cat==='states'){
       t={quizCategory:cat,name,lat,lon,categoryLabel:'Delstat i USA',category:'USAs delstater',kind:'Delstat',explanation:'USA'};
       states.push(t)
     }
     if(!t)throw Error('MapWiz mangler '+name);
     buckets[values[i]].push(t)
   }
   game.pools.set('states',states);
   const assignments=game.reference.difficulties.assignments;
   assignments.states={};
   levels.forEach((key,j)=>{
     for(const target of buckets[j]){
       target.difficulty=key;
       assignments[target.quizCategory][target.name]=key
     }
     game.difficultyPools.set(key,buckets[j]);
   });
   game.reference.contentVersion=3;
   const count=document.querySelector('#mapwiz-level-count');
   if(count)count.textContent=game.difficultyPools.get(game.selected()[0]).length+' oppgaver'
 }
 function renderList(){
   const cat=catalog.querySelector('select'),box=catalog.querySelector('.mw-cards');
   if(!keys)return;
   const q=catalog.querySelector('input').value.toLocaleLowerCase('nb').trim();
   const rows=keys.map((id,i)=>{
     let [type,name]=JSON.parse(id);
     if(['Alaska','Florida','Hawaii'].includes(name))type='states';
     if(type==='states')name=name.replace(/^Delstaten /,'');
     return {name,type,level:+current[i]}
   }).filter(t=>(!cat.value||t.type===cat.value)&&t.name.toLocaleLowerCase('nb').includes(q));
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
   catalog.querySelector('summary span').textContent=' · '+keys.length+' oppgaver'
 }
 async function refresh(){
   if(pending)return pending;
   pending=(async()=>{
     const [data,latest]=await Promise.all([seed,json('/jb/levels',2800)]);
     if(!data||!valid(data.values,data.ids.length))return;
     const values=valid(latest?.values,data.ids.length)?latest.values:current||data.values;
     if(current===values)return;
     if(game)updateQuiz(data.ids,values);
     keys=data.ids;current=values;
     if(catalog)renderList()
   })().catch(error=>console.warn(error.message)).finally(()=>pending=null);
   return pending
 }
 if(catalog){
   const select=catalog.querySelector('select');
   for(const [id,label] of Object.entries(types))select.add(new Option(label,id));
   select.onchange=renderList;catalog.querySelector('input').oninput=renderList;
   catalog.ontoggle=()=>{if(catalog.open)refresh()}
 }
 if(game){
   const init=window.initGeoGuessr;
   window.initGeoGuessr=function(...args){const r=init.apply(this,args);refresh();return r};
   const start=window.startGeoGuessr;
   window.startGeoGuessr=async function(...args){
     if(pending)await pending;
     return start.apply(this,args)
   }
 }
 refresh();
 window.addEventListener('pageshow',e=>{if(e.persisted)refresh()});
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh()})
})();
