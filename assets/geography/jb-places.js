// The ordered JB IDs determine membership and level. Reference tables supply
// text, translations and comparable distractors only. Never draw from them.
(() => {
  'use strict';
  const labels={
    capitals:'Hovedsteder',
    mountains:'Fjell og vulkaner',seas:'Hav og sjøområder',regions:'Regioner og områder',
    'place:Norge':'Norge',cities:'Byer',landmarks:'Kjente byggverk og historiske steder',
    ranges:'Fjellkjeder',rivers:'Elver',nature:'Kjente natursteder',lakes:'Innsjøer',
    historical:'Historiske riker og gamle navn',deserts:'Ørkener',straits:'Stred, kanaler, bukter og kapp',
    islands:'Øyer, øygrupper og halvøyer',states:'Delstater i USA'
  };
  const groups={capitals:'hovedsteder',mountains:'fjell',seas:'hav',regions:'regioner',ranges:'fjellkjeder',rivers:'elver',
    nature:'landskap',lakes:'innsjøer',historical:'historiskeNavn',deserts:'ørkener',straits:'stred',
    islands:'øyer',landmarks:'landemerker',cities:'verdensbyer',states:'delstater'};
  function groupFor(type,name) {
    if(type==='place:Norge') {
      if(/bygningen|dom(en)?$|Holmenkollen|Vemork|Ekofisk|Mongstad|Melkøya|frøhvelv|Trollstigen|Atlanterhavsveien/.test(name))return 'norskeAnlegg';
      if(/marka|fonna|dalen|kysten|breen|Lindesnes|Nordkapp|Saltstraumen|Svartisen/.test(name))return 'norskeLandskap';
      return 'byer';
    }
    if(type==='mountains'&&/Erebus|Eyjafjallajökull/.test(name))return 'vulkaner';
    if(type==='islands'&&name.endsWith('halvøya'))return 'halvøyer';
    if(type==='islands'&&/Aleutene|Bermuda/.test(name))return 'øygrupper';
    return groups[type];
  }
  function prepare(seed,source,states,texts,version=5) {
    const previous=globalThis.OnlyFagPlaces.prepare(source.places,texts);
    const metadata=new Map(previous.items.map(t=>[t.place,t]));
    const raw=new Map(source.places.map(t=>[t.category+'|'+t.place,t]));
    const countries=new Map(source.countries.map(c=>[c.country,c]));
    const capitals=new Map();
    for(const c of source.countries) for(const city of c.capital.split(/\s*[/(]/)) capitals.set(city.trim(),c);
    const items=[],targets=[],groups=new Map();
    // Alternatives have to be distinct even when JB has several clues for one city.
    const registered=new Set();
    function add(row,category,group,topic,explanation,en,enName) {
      if(texts&&en)texts[explanation]=en;
      if(texts&&enName)texts[row.place]=enName;
      Object.assign(row,{id:category+'|'+row.place,category,explanation,group,topic});
      items.push(row);
      const id=group+'|'+row.place;
      if(registered.has(id))return;
      registered.add(id);
      if(!groups.has(group))groups.set(group,[]);
      groups.get(group).push(row);
    }
    const base=new Map();
    seed.ids.forEach((key,index)=>{
      const [original,label]=JSON.parse(key);
      const theme=seed.themes?.[key];
      if(theme) {
        if(version<5)return;
        // Map pins can represent a nearby city (e.g. Cape Town for Robben Island).
        const [name,nb,en,enName]=globalThis.JBThemes[theme.number]||[];
        const place=theme.place||name||theme.site;
        const related=base.get(place);
        const row={key,index,type:original,place,theme:theme.number};
        targets.push(row);
        // Prefer a shared clue. New entries can also use a self-contained
        // explanation if it neither names the answer nor tells where to click.
        const text=theme.explanation?.trim();
        const usable=text&&place&&!text.toLowerCase().includes(place.toLowerCase())&&
          !/\b(klikk|trykk|målet ligger|midtpunktet|markøren)\b/i.test(text);
        const clue=theme.clue||nb||(usable&&text);
        if(!place||!clue)return;
        // Most history, film and sports clues refer to cities. The wreck,
        // Normandy, Robben Island and South Korea belong with other places.
        const city=theme.city??(related?.type==='capitals'||related?.type==='cities'||theme.number===242||
          (['oldnames','sport','film','events'].includes(original)&&![161,162,171,178].includes(theme.number)));
        const group=city?'temabyer':'temasteder';
        const topic=related?.topic==='Norge'||place==='Eidsvoll'?'Norge':theme.categoryLabel;
        add(row,'Tema '+theme.number,group,topic,clue,theme.clueEn||en||theme.explanationEn,theme.placeEn||enName);
        return;
      }
      // Keep the original indices for the three states which predate the states category.
      const type=['Alaska','Florida','Hawaii'].includes(label)?'states':original;
      const place=type==='states'?label.replace(/^Delstaten /,''):label;
      const row={key,index,type,place};
      targets.push(row);
      if(type==='flags'||type==='capitals') {
        row.country=type==='flags'?countries.get(place):capitals.get(place);
        if(type==='flags'||version<5&&place!=='Oslo')return;
      }
      const legacy=type==='states'||type==='capitals'&&place!=='Oslo'?undefined:metadata.get(place==='Seylon'?'Ceylon':place);
      const category=legacy?.category||labels[type];
      const group=legacy?.group||groupFor(type,place);
      let clue=globalThis.JBPlaceClues[type+':'+place];
      if(type==='cities')clue=globalThis.JBCityClues[place];
      if(type==='capitals'&&version>=5) {
        clue=globalThis.JBCapitals[place];
        if(!clue&&row.country)clue=['By i '+row.country.country+'.','City in '+(texts?.[row.country.country]||row.country.country)+'.'];
        if(texts&&place==='Victoria')texts[place]=place;
      }
      if(type==='lakes'&&place==='Victoria'&&version>=5){
        row.place='Victoriasjøen';
        if(texts)texts[row.place]='Lake Victoria';
      }
      if(type==='states'&&states[place]) {
        const capital=states[place].name;
        clue=['Delstat i USA med '+capital+' som hovedstad.','US state whose capital is '+capital+'.'];
        if(place==='Indiana')clue=['Delstat ved Michigansjøen, mellom Illinois og Ohio.','State on Lake Michigan between Illinois and Ohio.'];
        if(place==='Oklahoma')clue=['Delstat rett nord for Texas, kjent for oljebyen Tulsa.','State directly north of Texas, known for the oil city of Tulsa.'];
        if(['Colorado','Mississippi','New York'].includes(place)) {
          row.place=label;
          if(texts)texts[label]='State of '+place;
        }
      }
      const extra=seed.added?.[key];
      const explanation=extra?.clue||clue?.[0]||legacy?.explanation||raw.get(category+'|'+place)?.explanation||seed.added?.[key]?.explanation;
      // Keep the source index even if a new map entry has no usable text yet.
      if(!explanation||!category||!group)return;
      add(row,category,group,legacy?.topic||category,explanation,extra?.clueEn||clue?.[1],extra?.placeEn||clue?.[2]);
      base.set(row.place,row);
    });
    return {items,targets,groups,values:seed.values.slice(0,targets.length)};
  }

  // Each source ID is in one of the three current JB pools. The server takes
  // this snapshot before starting the clock and keeps the whole question plan.
  function levels(bank,pools) {
    if(!pools)return bank.values;
    const lookup=new Map();
    for(const [i,k] of ['easy','medium','hard'].entries())for(const id of pools[k])lookup.set(id,i);
    return bank.targets.map(t=>lookup.get(t.key)??bank.values[t.index]).join('');
  }
  function draw(items,values,shuffle,limit=Infinity) {
    const result=[],buckets=[[],[],[]],used=new Set();
    // Shuffle first to vary the clue between games, then reserve one slot
    // per place. A repeated answer never appears twice in the same game.
    const seen=new Set();
    for(const t of shuffle(items.slice())) {
      if(seen.has(t.place))continue;
      seen.add(t.place);
      buckets[values[t.index]].push(t);
    }
    const slot=shuffle(Array.from({length:13},(_,i)=>i))[0];
    const places=items.some(t=>t.topic==='Norge');
    // Start gently. Introduce harder questions in a repeating order while
    // keeping one Norwegian question per 13 in the places game.
    while(result.length<limit) {
      const i=result.length, norway=places&&i%13===slot;
      const order=i<5?[0,1,2]:[[0,1,2],[1,0,2],[2,1,0]][(i-5)%3];
      let next;
      for(const level of order) {
        const pool=buckets[level];
        const eligible=t=>(t.topic==='Norge')===norway;
        let j=pool.findIndex(t=>eligible(t)&&!used.has(t.topic));
        if(j<0)j=pool.findIndex(eligible);
        if(j<0)continue;
        next=pool.splice(j,1)[0];
        break;
      }
      if(!next)break;
      if(used.has(next.topic))used.clear();
      used.add(next.topic);
      result.push(next);
    }
    return result;
  }
  globalThis.JBPlaces={prepare,levels,draw};
})();
