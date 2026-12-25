// The game and the read-only directory use the same ordered IDs as the score service.
(()=>{
 'use strict';
 const game=window.MapWizPrototype;
 const levels=['easy','medium','hard'];
 const types={borders:'Trippelgrenser',states:'USAs delstater',flags:'Flagg',capitals:'Hovedsteder',cities:'Byer',rivers:'Elver',mountains:'Fjell og vulkaner',ranges:'Fjellkjeder',lakes:'Innsjøer',deserts:'Ørkener',islands:'Øyer og halvøyer',regions:'Regioner',seas:'Havområder',straits:'Stred og kanaler',landmarks:'Severdigheter',nature:'Natursteder','place:Norge':'Norge',historical:'Historiske navn',events:'Historiske hendelser',film:'Film og TV',sport:'Sport',oldnames:'Tidligere navn',industry:'Næring og industri',mystery:'Gåter',records:'Rekorder',curiosities:'Kuriositeter'};
 const valid=(v,n)=>typeof v==='string'&&v.length===n&&!/[^012]/.test(v);
 const json=async(path,timeout)=>{
   const ctl=new AbortController(),handle=setTimeout(()=>ctl.abort(),timeout);
   try{const r=await fetch(path,{cache:'no-store',signal:ctl.signal});if(r.ok)return await r.json()}catch{}finally{clearTimeout(handle)}
 };
 const seed=json('/assets/geography/mapwiz-levels.json?v=6',7000);
 let model,pending,version;
 const original=new Map();

 function updateQuiz(data,values,online){
   const buckets=levels.map(()=>[]),pools=new Map();
   if(!original.size)for(const [cat,pool] of game.pools)for(const item of pool)original.set(JSON.stringify([cat,item.name,item.lat,item.lon]),item);
   for(const [i,id] of data.ids.entries()){
     const [cat,name,lat,lon]=JSON.parse(id);
     const old=original.get(data.originals[i]);
     let t=old?{...old,name,lat,lon}:null;
     if(t&&data.changes[i])t.explanation=data.changes[i].description;
     if(!t&&cat==='states'&&!data.changes[i]){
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
   game.pools.clear();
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
 async function refresh(){
   if(pending)return pending;
   pending=(async()=>{
     const [base,latest]=await Promise.all([seed,json('/jb/levels?v=7',2800)]);
     if(!base||!valid(base.values,base.ids.length))return;
     if(model&&(!PlaceStore.valid(latest)||latest.revision<=version))return;
     const data=PlaceStore.expand(base,latest);
     updateQuiz(data,data.values,7);
     model=data;version=PlaceStore.valid(latest)?latest.revision:-1;
   })().catch(error=>console.warn(error.message)).finally(()=>pending=null);
   return pending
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
     if(t.theme.number===254&&t.lat===-84){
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
       await refresh();
       return start.apply(this,args)
     }
   },{once:true})
 }
 refresh();
 window.addEventListener('pageshow',e=>{if(e.persisted)refresh()});
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh()})
})();
