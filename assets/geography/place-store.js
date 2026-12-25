// Slots are permanent, even for deleted records. Only the in-game pools are compacted.
// v6 is the immutable baseline, v7 carries published changes and additional places.
(() => {
  'use strict';
  const start=1124;
  const labels={borders:'Trippelgrenser',cities:'Byer',landmarks:'Kjente byggverk og historiske steder',
    nature:'Kjente natursteder',mountains:'Fjell og vulkaner',ranges:'Fjellkjeder',regions:'Regioner og områder',
    seas:'Hav og sjøområder',lakes:'Innsjøer',rivers:'Elver',islands:'Øyer, øygrupper og halvøyer',
    historical:'Historiske riker og gamle navn',deserts:'Ørkener',straits:'Stred, kanaler, bukter og kapp','place:Norge':'Norge'};
  const borders=[
    ['Trippelgrensen ved Iguazú','Argentina, Brasil og Paraguay','Her møtes Argentina, Brasil og Paraguay der elva Iguazú renner ut i Paraná.',-25.5925,-54.59167,'SA'],
    ['Treriksrøysa ved Goldajávri','Norge, Sverige og Finland','Norge, Sverige og Finland møtes i en innsjø i Troms.',69.059972,20.548639,'EU:NO'],
    ['Trippelgrensen ved Basel','Tyskland, Frankrike og Sveits','Her i Rhinen møtes Tyskland, Frankrike og Sveits.',47.5898,7.589,'EU'],
    ['Treriksrøysa på Krokfjellet','Norge, Finland og Russland','Norge, Finland og Russland møtes i Pasvikdalen i Finnmark.',69.052,28.9289,'EU:NO'],
    ['Kazungula','Hvor er Botswana, Zambia, Namibia og Zimbabwe nærmest hverandre?','I Zambezi ligger to trippelgrenser tett sammen. En kort grense mellom Botswana og Zambia skiller Namibia fra Zimbabwe.',-17.7905,25.2617,'AF']
  ];
  // Append after any places already published in JB. Never reuse a slot,
  // including one that was deleted. Run once on the previous catalog.
  function appendCoasts({values,edits,revision}) {
    const additions=[
      ['nature','Mississippideltaet','Sør for New Orleans deler elva seg i flere løp som munner ut i Mexicogolfen.',29.151,-89.253,'NA:US',1],
      ['islands','Madeira','Portugisisk vulkanøy i Atlanterhavet med Funchal som største by.',32.7464,-16.9686,'EU:PT',1],
      ['islands','Mallorca','Den største av Balearene. Her ligger byen Palma.',39.617,2.983,'EU:ES',0],
      ['islands','Ibiza','Spansk øy i Balearene, kjent for nattelivet og den befestede gamlebyen Dalt Vila.',38.98,1.42,'EU:ES',0]
    ];
    const next={...edits};
    for(const [type,name,description,lat,lon,geo,level] of additions){
      if(Object.values(next).some(t=>t?.name.toLowerCase()===name.toLowerCase()))continue;
      next[values.length]={type,name,description,lat,lon,geo};
      values+=level;
    }
    return {values,edits:next,revision};
  }
  function defaults(values,revision=0) {
    const edits={};
    borders.forEach(([name,prompt,description,lat,lon,geo],i)=>{
      edits[start+i]={type:'borders',name,prompt,answer:name,description,lat,lon,geo};
    });
    return appendCoasts({values:values+'10101',edits,revision});
  }
  function valid(s) {
    return Number.isSafeInteger(s?.revision)&&s.revision>=0&&typeof s.values==='string'&&s.values.length>=start+borders.length&&
      s.values.length<=10000&&!/[^012]/.test(s.values)&&!!s.edits&&typeof s.edits==='object'&&!Array.isArray(s.edits);
  }
  function check(snapshot,base) {
    if(!valid(snapshot)||base.length!==start)return false;
    const {edits,values}=snapshot,seen=new Set();
    if(Object.keys(edits).some(i=>!/^(0|[1-9]\d*)$/.test(i)||+i>=values.length))return false;
    const safe=(s,n)=>typeof s==='string'&&s.trim()&&s.length<=n&&!/[<>|\x00-\x1f]/.test(s)&&
      !['__proto__','constructor','prototype'].includes(s);
    for(let i=0;i<values.length;i++){
      const e=edits[i];
      if(e===null)continue;
      if(e!==undefined){
        if(!e||typeof e!=='object'||Array.isArray(e)||Object.keys(e).some(k=>!['type','name','description','lat','lon','geo','answer','prompt'].includes(k)))return false;
        if(i<start?e.type!==base[i].type:!Object.hasOwn(labels,e.type))return false;
        if(!safe(e.name,120)||!safe(e.description,600)||!Number.isFinite(e.lat)||Math.abs(e.lat)>90||
          !Number.isFinite(e.lon)||Math.abs(e.lon)>180||typeof e.geo!=='string'||!/^(EU|AF|AS|NA|SA|OC|AN|XX)(:[A-Z]{2})?$/.test(e.geo))return false;
        if(base[i]?.prompt||e.type==='borders'){
          if(!safe(e.prompt,160)||!safe(e.answer,120))return false;
        }else if('prompt' in e||'answer' in e)return false;
      }
      const t=e||base[i];
      if(!t)return false;
      const key=t.type+'|'+(t.prompt||t.name).trim().toLowerCase();
      if(seen.has(key))return false;
      seen.add(key);
    }
    return true;
  }
  function expand(seed,snapshot) {
    if(seed.ids.length!==start)throw Error('Ukjent stedsregister');
    const {values,edits}=valid(snapshot)?snapshot:defaults(seed.values);
    const out={ids:[],slots:[],originals:[],geo:[],values:'',themes:{},added:{},changes:[]};
    for(let slot=0;slot<values.length;slot++){
      const edit=edits[slot],old=seed.ids[slot];
      if(edit===null)continue;
      let id=old,meta=seed.added[old],theme=seed.themes[old];
      if(edit){
        const [type,label]=old?JSON.parse(old):[edit.type,''];
        const {name,prompt,description,answer,lat,lon}=edit;
        id=JSON.stringify([type,prompt||(label.startsWith('Delstaten ')?'Delstaten ':'')+name,lat,lon]);
        if(theme||prompt){
          // The polar special case is tied to the original coordinates.
          theme={number:slot+1000,categoryLabel:labels[type],kind:labels[type],...theme,
            site:name,place:name,answer:answer||name,explanation:description,clue:description};
        }else{
          meta={categoryLabel:labels[type],...meta,explanation:description};
        }
      }
      if(theme)out.themes[id]=theme;
      if(meta)out.added[id]=meta;
      out.slots.push(slot);
      out.changes.push(edit);
      out.originals.push(old);
      out.ids.push(id);
      out.geo.push(edit?.geo||seed.geo[slot]);
      out.values+=values[slot];
    }
    return out;
  }
  function bank(base,seed) {
    const targets=[],items=[],groups=new Map(),seen=new Set();
    const groupFor=new Map(base.items.map(t=>[t.type,t.group]));
    for(const [index,key] of seed.ids.entries()){
      const slot=seed.slots[index],old=base.targets[slot],edit=seed.changes[index];
      const t={...old,index,key,slot};
      if(edit){
        const {name,type,description}=edit;
        const category=old?.category||labels[type];
        Object.assign(t,{type,place:name,edited:true,explanation:description,category,topic:old?.topic||category,
          group:old?.group||groupFor.get(type)||'temasteder',id:category+'|'+name});
        if(t.country)t.country={...t.country,[type==='flags'?'country':'capital']:name};
        if(seed.themes[key])t.theme=seed.themes[key].number;
      }
      targets.push(t);
      if(t.type==='flags'||!t.explanation||t.theme===322)continue;
      items.push(t);
      const id=t.group+'|'+t.place;
      if(seen.has(id))continue;
      seen.add(id);
      if(!groups.has(t.group))groups.set(t.group,[]);
      groups.get(t.group).push(t);
    }
    // Retain enough distinct alternatives after removals from small categories.
    for(const group of groups.values())if(group.length<6){
      for(const t of items){
        if(!group.some(g=>g.place===t.place))group.push(t);
        if(group.length>=6)break;
      }
    }
    return {targets,items,groups,values:seed.values};
  }
  globalThis.PlaceStore={start,labels,defaults,appendCoasts,valid,check,expand,bank};
})();
