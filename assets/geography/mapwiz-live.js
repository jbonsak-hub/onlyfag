// The game and the read-only directory use the same ordered IDs as the score service.
(()=>{
 'use strict';
 const game=window.MapWizPrototype, catalog=document.querySelector('#mw-directory');
 const levels=['easy','medium','hard'],names=['Normal','Vanskelig','Hjerterå'];
 const types={states:'USAs delstater',flags:'Flagg',capitals:'Hovedsteder',cities:'Byer',rivers:'Elver',mountains:'Fjell og vulkaner',ranges:'Fjellkjeder',lakes:'Innsjøer',deserts:'Ørkener',islands:'Øyer og halvøyer',regions:'Regioner',seas:'Havområder',straits:'Stred og kanaler',landmarks:'Severdigheter',nature:'Natursteder','place:Norge':'Norge',historical:'Historiske navn',events:'Historiske hendelser',film:'Film og TV',sport:'Sport',oldnames:'Tidligere navn',industry:'Næring og industri',mystery:'Gåter',records:'Rekorder',olympics:'OL-byer'};
 const valid=(v,n)=>typeof v==='string'&&v.length===n&&!/[^012]/.test(v);
 const json=async(path,timeout)=>{
   const ctl=new AbortController(),handle=setTimeout(()=>ctl.abort(),timeout);
   try{const r=await fetch(path,{cache:'no-store',signal:ctl.signal});if(r.ok)return await r.json()}catch{}finally{clearTimeout(handle)}
 };
 const seed=json('/assets/geography/mapwiz-levels.json?v=5',7000);
 const practice=game&&new URLSearchParams(window.location.search).get('tema')==='ny';
 let model,current,pending,version,themed=[];

 function menu(){
   const links=document.querySelector('.mapwiz-prototype-setup .prototype-notes');
   if(!links||!themed.length)return;
   if(!links.querySelector('.mw-theme-link')){
     const link=document.createElement('a');
     link.className='mapwiz-places-link mw-theme-link';
     link.href=practice?window.location.pathname:'?tema=ny';
     link.textContent=practice?'Til vanlig spill':'Prøv temarunden';
     links.prepend(link)
   }
   if(practice){
     document.body.classList.add('mw-practice');
     const list=document.querySelector('.prototype-notes .mapwiz-places-link:not(.mw-theme-link)');
     if(list)list.href='/geografi/mapwiz-steder.html?filter=new';
     document.querySelector('#mapwiz-level-title').textContent='Temarunde';
     document.querySelector('#mapwiz-level-count').textContent=themed.length+' spørsmål · uten toppliste'
   }
 }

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
     game.difficultyPools.set(key,online===4?buckets[j].filter(t=>!t.theme):buckets[j]);
   });
   themed=buckets.flat().filter(t=>t.theme);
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
     return {name,type,level:+current[i],added:!!model.added?.[id],theme:model.themes?.[id]}
   }).filter(t=>(!cat.value||(cat.value==='themes'?t.theme:cat.value==='added'?t.added:t.type===cat.value))&&[t.name,t.theme?.answer,t.theme?.site].some(s=>s?.toLocaleLowerCase('nb').includes(q)))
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
     const [data,latest]=await Promise.all([seed,json('/jb/levels?v=5',2800)]);
     if(!data||!valid(data.values,data.ids.length))return;
     // While the two services roll out, keep all published edits to the original IDs.
     let values=latest?.values;
     // The v4 level service returns only 842 rows for unknown versions.
     // Ask for v4 explicitly to retain edits to the next 150 as well.
     if(data.added&&(valid(values,842)||(!data.themes&&valid(values,1102)))){
       const old=await json('/jb/levels?v=4',2800);
       if(valid(old?.values,992))values=old.values
     }
     const online=data.themes&&valid(values,data.ids.length)?5:data.added?4:3;
     if(!valid(values,data.ids.length)){
       const legacy=(data.themes&&valid(values,992))||(data.added&&valid(values,842));
       values=legacy?values+data.values.slice(values.length):(current||data.values);
     }
     if(current===values&&version===online)return;
     if(game)updateQuiz(data,values,online);
     model=data;current=values;version=online;
     if(game)menu();
     if(catalog)renderList()
   })().catch(error=>console.warn(error.message)).finally(()=>pending=null);
   return pending
 }
 if(catalog){
   const select=catalog.querySelector('select');
   select.add(new Option('Nye temaspørsmål','themes'));
   select.add(new Option('Forrige tillegg','added'));
   for(const [id,label] of Object.entries(types))select.add(new Option(label,id));
   if(new URLSearchParams(window.location.search).get('filter')==='new'){
     select.value='themes';catalog.open=true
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
     if(practice&&themed.length&&s&&s.index>=s.rounds.length){
       const button=document.querySelector('#prototype-settings');
       if(button)button.textContent='Meny'
     }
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
   // Practice is always local. A failed network session also falls back
   // to a local round with the full set of questions for that difficulty.
   const legacyStart=window.startGeoGuessr;
   const localStart=window.startGeoGuessr=function(...args){
     if(!model?.geo||!window.MapWizDraw)return legacyStart.apply(this,args);
     const all=[...game.pools.values()].flat();
     const choices=practice&&themed.length?[themed]:game.selected().map(key=>all.filter(t=>t.difficulty===key));
     const pools=Array.from({length:10},(_,i)=>choices[i%choices.length]);
     return game.begin(MapWizDraw.draw({pools,seed:model}))
   };
   // Wait for the online wrapper before hooking menu actions.
   document.addEventListener('DOMContentLoaded',()=>{
     const init=window.initGeoGuessr;
     window.initGeoGuessr=function(...args){const r=init.apply(this,args);menu();refresh();return r};
     const start=window.startGeoGuessr;
     window.startGeoGuessr=async function(...args){
       if(pending)await pending;
       if(practice&&themed.length)return localStart.apply(this,args);
       return start.apply(this,args)
     }
   },{once:true})
 }
 refresh();
 window.addEventListener('pageshow',e=>{if(e.persisted)refresh()});
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh()})
})();
