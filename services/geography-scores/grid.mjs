// Snapshot of the original maplab.html GeoGrid countries sorted by ascending
// area, and its geoCriterionPool() predicates applied to that ordered pool.
// Rank is identical to ranking log10(area) in the original game.
const pool=["Vatikanstaten","Monaco","San Marino","Liechtenstein","Malta","Andorra","São Tomé og Príncipe","Luxemburg","Palestina","Kypros","Vanuatu","Trinidad og Tobago","Libanon","Brunei","Kosovo","Qatar","Jamaica","Montenegro","Gambia","Øst-Timor","Bahamas","Kuwait","Eswatini","Slovenia","Fiji","El Salvador","Djibouti","Belize","Israel","Rwanda","Salomonøyene","Nord-Makedonia","Burundi","Ekvatorial-Guinea","Lesotho","Haiti","Armenia","Albania","Belgia","Moldova","Taiwan","Guinea-Bissau","Bhutan","Nederland","Danmark","Estland","Sveits","Slovakia","Den dominikanske republikk","Bosnia-Hercegovina","Costa Rica","Kroatia","Irland","Togo","Litauen","Latvia","Sri Lanka","Georgia","Panama","Sierra Leone","Serbia","De forente arabiske emirater","Tsjekkia","Østerrike","Jordan","Aserbajdsjan","Ungarn","Portugal","Liberia","Sør-Korea","Island","Guatemala","Bulgaria","Malawi","Honduras","Cuba","Benin","Eritrea","Nord-Korea","Nicaragua","Hellas","Bangladesh","Tadsjikistan","Surinam","Nepal","Tunisia","Uruguay","Kambodsja","Syria","Senegal","Kirgisistan","Belarus","Guyana","Laos","Romania","Guinea","Ghana","Uganda","Storbritannia","Ecuador","Gabon","Burkina Faso","New Zealand","Filippinene","Oman","Polen","Italia","Elfenbenskysten","Vietnam","Malaysia","Kongo-Brazzaville","Finland","Tyskland","Zimbabwe","Norge","Paraguay","Japan","Irak","Sverige","Jemen","Kamerun","Usbekistan","Papua Ny-Guinea","Turkmenistan","Somalia","Spania","Thailand","Ukraina","Madagaskar","Kenya","Marokko","Botswana","Den sentralafrikanske republikk","Sør-Sudan","Frankrike","Afghanistan","Myanmar","Zambia","Tyrkia","Mosambik","Chile","Namibia","Pakistan","Nigeria","Venezuela","Tanzania","Egypt","Mauritania","Bolivia","Etiopia","Colombia","Niger","Sør-Afrika","Mali","Angola","Tsjad","Peru","Mongolia","Iran","Libya","Indonesia","Sudan","Saudi-Arabia","Mexico","Algerie","DR Kongo","Kasakhstan","Argentina","India","Australia","Brasil","Kina","USA","Canada","Russland"];
const criteria=new Map([
  ["eu",{"label":"Europa","indices":[0,1,2,3,4,5,7,9,14,17,23,31,37,38,39,43,44,45,46,47,49,51,52,54,55,60,62,63,66,67,70,72,80,91,94,98,105,106,111,112,114,118,125,127,134,174]}],
  ["af",{"label":"Afrika","indices":[6,18,22,26,29,32,33,34,41,53,59,68,73,76,77,85,89,95,96,97,100,101,107,110,113,120,124,128,129,130,131,132,133,137,139,141,143,145,146,147,149,151,152,153,154,155,159,161,164,165]}],
  ["as",{"label":"Asia","indices":[8,12,13,15,19,21,28,36,40,42,56,57,61,64,65,69,78,81,82,84,87,88,90,93,103,104,108,109,116,117,119,121,123,126,135,136,138,142,157,158,160,162,166,168,171]}],
  ["na",{"label":"Nord-Amerika","indices":[11,16,20,25,27,35,48,50,58,71,74,75,79,163,172,173]}],
  ["sa",{"label":"Sør-Amerika","indices":[83,86,92,99,115,140,144,148,150,156,167,170]}],
  ["oc",{"label":"Oseania","indices":[10,24,30,102,122,169]}],
  ["mega",{"label":"Areal over 1 mill. km²","indices":[147,148,149,150,151,152,153,154,155,156,157,158,159,160,161,162,163,164,165,166,167,168,169,170,171,172,173,174]}],
  ["big",{"label":"Areal over 500 000 km²","indices":[125,126,127,128,129,130,131,132,133,134,135,136,137,138,139,140,141,142,143,144,145,146,147,148,149,150,151,152,153,154,155,156,157,158,159,160,161,162,163,164,165,166,167,168,169,170,171,172,173,174]}],
  ["midarea",{"label":"Areal 100 000–500 000 km²","indices":[70,71,72,73,74,75,76,77,78,79,80,81,82,83,84,85,86,87,88,89,90,91,92,93,94,95,96,97,98,99,100,101,102,103,104,105,106,107,108,109,110,111,112,113,114,115,116,117,118,119,120,121,122,123,124]}],
  ["small",{"label":"Areal under 100 000 km²","indices":[0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30,31,32,33,34,35,36,37,38,39,40,41,42,43,44,45,46,47,48,49,50,51,52,53,54,55,56,57,58,59,60,61,62,63,64,65,66,67,68,69]}],
  ["tinyarea",{"label":"Areal under 50 000 km²","indices":[0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30,31,32,33,34,35,36,37,38,39,40,41,42,43,44,45,46,47,48]}],
  ["biggerNorway",{"label":"Større enn Norge","indices":[115,116,117,118,119,120,121,122,123,124,125,126,127,128,129,130,131,132,133,134,135,136,137,138,139,140,141,142,143,144,145,146,147,148,149,150,151,152,153,154,155,156,157,158,159,160,161,162,163,164,165,166,167,168,169,170,171,172,173,174]}],
  ["smallerDenmark",{"label":"Mindre enn Danmark","indices":[0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30,31,32,33,34,35,36,37,38,39,40,41,42,43]}],
  ["manyb",{"label":"Minst 5 landegrenser","indices":[17,31,46,47,51,60,63,65,66,72,88,89,91,93,94,95,97,101,105,106,107,110,112,117,120,121,125,127,129,132,133,134,135,136,137,138,139,145,148,149,150,151,152,153,155,156,158,159,161,162,164,165,166,167,168,170,171,174]}],
  ["manymanyb",{"label":"Minst 7 landegrenser","indices":[60,63,66,105,112,127,134,137,138,145,151,153,158,161,162,164,165,168,170,171,174]}],
  ["oneb",{"label":"Akkurat 1 landegrense","indices":[0,1,2,9,13,15,18,19,34,35,44,48,52,56,67,69,98,122,173]}],
  ["twob",{"label":"Akkurat 2 landegrenser","indices":[3,5,12,21,22,25,27,33,39,41,42,43,45,50,58,59,61,79,81,84,85,86,99,118,119,157,172]}],
  ["nob",{"label":"Ingen landegrense","indices":[4,6,10,11,16,20,24,30,40,70,75,102,103,116,128,169]}],
  ["morebNorway",{"label":"Flere naboland enn Norge","indices":[14,17,23,28,29,31,36,37,38,46,47,51,54,55,57,60,62,63,64,65,66,71,72,76,80,82,83,88,89,90,91,93,94,95,97,101,105,106,107,110,112,113,117,120,121,123,125,126,127,129,131,132,133,134,135,136,137,138,139,141,142,143,145,147,148,149,150,151,152,153,154,155,156,158,159,161,162,164,165,166,167,168,170,171,174]}],
  ["landlocked",{"label":"Landlåst","indices":[0,2,3,5,7,22,29,31,32,34,36,39,42,46,47,60,62,63,65,66,73,82,84,90,91,93,97,101,113,115,121,123,131,132,133,135,137,148,149,151,153,155,157,166]}],
  ["fewlandlocked",{"label":"Landlåst med maks to naboer","indices":[0,2,3,5,22,34,39,42,84,157]}],
  ["north50",{"label":"Hovedstad nord for 50° N","indices":[38,43,44,45,52,54,55,62,70,91,98,105,111,112,114,118,127,166,174]}],
  ["southcap",{"label":"Hovedstad sør for ekvator","indices":[10,19,22,24,29,30,32,34,73,86,99,102,113,115,122,128,129,131,137,139,140,141,145,148,152,154,156,160,165,167,169,170]}],
  ["south20",{"label":"Hovedstad sør for 20° S","indices":[22,34,86,102,115,131,139,140,141,152,167,169]}],
  ["tropicalcap",{"label":"Hovedstad mellom vendekretsene","indices":[6,10,11,13,16,18,19,24,25,26,27,29,30,32,33,35,41,48,50,53,56,58,59,68,71,73,74,75,76,77,79,83,87,89,92,93,95,96,97,99,100,101,103,107,108,109,113,119,120,122,124,126,128,129,132,133,137,141,143,144,145,147,148,149,150,151,153,154,155,156,160,161,163,165,170]}],
  ["eqcap",{"label":"Hovedstad innen 10° fra ekvator","indices":[6,13,19,29,30,32,33,50,53,56,58,59,68,76,83,92,95,96,97,99,100,107,109,120,122,124,129,132,133,143,145,149,150,154,160,165]}],
  ["westgreen",{"label":"Hovedstad vest for nullmeridianen","indices":[11,16,18,20,25,27,35,41,48,50,52,58,59,67,68,70,71,74,75,79,83,86,89,92,95,96,98,99,101,107,115,125,130,140,144,147,148,150,153,156,163,167,170,172,173]}],
  ["east60",{"label":"Hovedstad øst for 60° Ø","indices":[10,13,19,24,30,40,42,56,69,78,81,82,84,87,90,93,102,103,108,109,116,121,122,126,135,142,157,160,166,168,169,171]}],
  ["east100",{"label":"Hovedstad øst for 100° Ø","indices":[10,13,19,24,30,40,69,78,87,93,102,103,108,109,116,122,126,157,160,169,171]}],
  ["west60",{"label":"Hovedstad vest for 60° V","indices":[11,16,20,25,27,35,48,50,58,71,74,75,79,99,140,144,148,150,156,163,172,173]}],
  ["equator",{"label":"Ekvator går gjennom landet","indices":[6,97,99,100,110,124,129,150,160,165,170]}],
  ["cancer",{"label":"Krepsens vendekrets går gjennom","indices":[20,40,61,81,104,136,146,147,151,153,159,162,163,164,168,171]}],
  ["capricorn",{"label":"Steinbukkens vendekrets går gjennom","indices":[115,128,131,139,140,141,152,167,169,170]}],
  ["nameA",{"label":"Landet starter på A","indices":[5,36,37,65,135,154,164,167,169]}],
  ["nameB",{"label":"Landet starter på B","indices":[13,20,27,32,38,42,49,72,76,81,91,101,131,148,170]}],
  ["nameK",{"label":"Landet starter på K","indices":[9,14,21,51,87,90,110,120,129,166,171]}],
  ["nameM",{"label":"Landet starter på M","indices":[1,4,17,39,73,109,128,130,136,139,147,153,157,163]}],
  ["nameS",{"label":"Landet starter på S","indices":[2,6,23,30,46,47,56,59,60,69,83,88,89,98,118,124,125,133,152,161,162]}],
  ["nameT",{"label":"Landet starter på T","indices":[11,40,53,62,82,85,112,123,126,138,145,155]}],
  ["longname",{"label":"Landnavnet har minst 10 bokstaver","indices":[0,3,6,11,17,25,30,31,33,41,48,49,59,61,65,81,82,90,98,101,102,103,107,110,121,122,123,128,132,135,147,162,166]}],
  ["shortname",{"label":"Landnavnet har maks 6 bokstaver","indices":[1,4,9,13,14,15,18,21,24,27,28,29,35,38,40,42,46,52,53,55,58,60,64,66,70,73,75,76,80,84,88,92,93,95,96,97,100,104,105,106,114,116,117,119,125,129,137,138,140,146,151,153,154,155,156,158,159,161,163,168,170,171,172,173]}],
  ["sameinitial",{"label":"Land og hovedstad starter likt","indices":[0,1,2,5,6,7,13,21,26,27,32,38,40,58,69,71,85,92,118,122,139,151,163,164,170]}],
  ["sameending",{"label":"Land og hovedstad slutter med de samme tre bokstavene","indices":[25,41,79,110,158]}],
  ["capA",{"label":"Hovedstad starter på A","indices":[5,43,61,64,77,80,96,115,123,128,138,143,149,164,166]}],
  ["capB",{"label":"Hovedstad starter på B","indices":[12,13,18,27,32,38,41,46,47,60,65,66,90,94,110,112,117,126,132,150,153,167,170,171]}],
  ["capM",{"label":"Hovedstad starter på M","indices":[1,33,34,68,79,86,91,103,104,124,125,139,163,174]}],
  ["capO",{"label":"Hovedstad starter på O","indices":[101,114,173]}],
  ["capS",{"label":"Hovedstad starter på S","indices":[2,6,24,25,31,48,49,50,69,72,118,119,140,148]}],
  ["capsameends",{"label":"Hovedstad starter og slutter på samme bokstav","indices":[5,77,96,114,121,138,143,149,166]}],
  ["direction",{"label":"Himmelretning i landnavnet","indices":[19,31,69,78,133,152]}],
  ["longcap",{"label":"Hovedstaden har minst 9 bokstaver","indices":[0,2,5,7,11,13,17,23,25,28,32,35,43,44,47,48,71,74,76,78,83,86,87,92,93,100,101,102,107,109,110,118,122,123,124,128,142,147,149,157,167,172]}],
  ["eng",{"label":"Engelsk er offisielt språk","indices":[4,10,11,16,18,20,22,24,27,29,30,34,52,59,68,73,77,92,96,97,98,102,103,113,120,122,129,131,133,137,141,142,143,145,152,161,168,169,172,173]}],
  ["fra",{"label":"Fransk er offisielt språk","indices":[1,7,10,12,26,29,32,33,35,38,46,53,76,89,95,100,101,107,110,120,128,132,134,151,153,155,165,173]}],
  ["spa",{"label":"Spansk er offisielt språk","indices":[25,27,33,48,50,58,71,74,75,79,86,99,115,125,140,144,148,150,156,163,167]}],
  ["ara",{"label":"Arabisk er offisielt språk","indices":[8,12,15,21,26,28,61,64,77,85,88,104,117,119,124,130,146,147,155,159,161,162,164]}],
  ["por",{"label":"Portugisisk er offisielt språk","indices":[6,19,41,67,139,154,170]}],
  ["ger",{"label":"Tysk er offisielt språk","indices":[3,7,38,46,63,112]}]
]);
const axes=['eu af as','eu af na','eu af sa','as na af','as eu sa','na eu as',
  'na af sa','sa as af','small midarea big','manyb twob nob','manyb nob oneb',
  'manyb oneb twob','small midarea mega','tinyarea midarea big'].map(s=>s.split(' '));
const topics=[
  'eu af as na sa oc','big tinyarea small midarea mega','manyb oneb twob nob manymanyb',
  'landlocked','north50 southcap tropicalcap eqcap westgreen east60 east100 west60',
  'nameA nameB nameK nameM nameS nameT longname shortname','sameinitial capA capB capM capO capS longcap',
  'eng fra spa ara por ger'
].map(s=>s.split(' '));
function shuffled(items,random) {
  const a=items.slice();
  for(let i=a.length-1;i>0;i--){
    const j=Math.floor(random()*(i+1));
    [a[i],a[j]]=[a[j],a[i]];
  }
  return a;
}
// Three disjoint categories on one axis. Each intersection has three
// or more countries, so any pair of moves can be completed in any open cell.
const allowed=new Map();
function options(axis) {
  if(!allowed.has(axis)) {
    const choices=topics.map(group=>group.filter(id=>{
      const set=new Set(criteria.get(id).indices);
      return axis.every(k=>{
        const count=criteria.get(k).indices.filter(i=>set.has(i)).length;
        return count>=3 && count<=42;
      });
    })).filter(a=>a.length);
    allowed.set(axis,choices);
  }
  return allowed.get(axis);
}
function candidates(profile) {
  return Array.from({length:9},(_,cell)=>{
    const mask=(1<<Math.floor(cell/3))|(8<<(cell%3));
    return profile.flatMap((v,i)=>(v&mask)===mask?[i]:[]);
  });
}
function value(n,rank) {
  return 100+Math.round(80*Math.max(0,Math.min(1,(32-n)/30)))+
    Math.round(26*(1-rank/(n-1)));
}
// Exact best achievable score over three distinct cells and countries.
// At most two better countries per cell can already be taken.
function maximum(cells) {
  const choices=cells.flatMap((ids,cell)=>ids.slice(0,3).map((id,rank)=>({id,cell,points:value(ids.length,rank)})))
    .sort((a,b)=>b.points-a.points);
  let max=0;
  for(const a of choices){
    if(3*a.points<=max) break;
    for(const b of choices){
      if(a.points+2*b.points<=max) break;
      if(b.cell===a.cell || b.id===a.id) continue;
      const c=choices.find(x=>x.cell!==a.cell && x.cell!==b.cell && x.id!==a.id && x.id!==b.id);
      if(c) max=Math.max(max,a.points+b.points+c.points);
    }
  }
  return max;
}
export function generate(mode,count,random=Math.random) {
  if(mode!=='geogrid' || !Number.isInteger(count) || count<0 || count>30) throw Error('invalid_config');
  const out=[],seen=new Set(), choices=shuffled(axes,random);
  for(let i=0;out.length<count && i<250;i++) {
    const axis=choices[i%choices.length], groups=shuffled(options(axis),random);
    if(groups.length<3) continue;
    const turn=Math.floor(i/choices.length);
    const cross=[0,1,2].map(j=>groups[(j+turn)%groups.length])
      .map((set,j)=>set[(Math.floor(random()*set.length)+(j+1)*turn)%set.length]);
    const key=[...axis,...cross].sort().join('/');
    if(seen.has(key)) continue;
    seen.add(key);
    const [r,c]=shuffled([shuffled(axis,random),cross],random);
    // Membership of each country in the six displayed categories. The client
    // can give immediate feedback without a network call on every guess.
    const profile=Array(pool.length).fill(0);
    [...r,...c].forEach((id,bit)=>criteria.get(id).indices.forEach(index=>profile[index]|=1<<bit));
    const label=id=>criteria.get(id).label;
    const max=maximum(candidates(profile));
    out.push({public:{rows:r.map(label),cols:c.map(label),profile,max},secret:{}});
  }
  if(out.length!==count) throw Error('invalid_config');
  return out;
}
function invalid(){ throw Error('invalid_answer'); }
export function grade(mode,q,answer) {
  if(mode!=='geogrid' || !Array.isArray(answer) || answer.length>183) invalid();
  const cells=candidates(q.public.profile),used=new Set(),solved=new Set(),wrong=Array(9).fill(0);
  let raw=0;
  for(const move of answer){
    if(!Array.isArray(move) || move.length!==2 || solved.size===3) invalid();
    const [cell,name]=move;
    if(!Number.isInteger(cell) || cell<0 || cell>8 || solved.has(cell) || used.has(name)) invalid();
    const id=pool.indexOf(name);
    if(id<0) invalid();
    const ids=cells[cell],rank=ids.indexOf(id);
    if(rank===-1){ if(++wrong[cell]>20) invalid(); continue; }
    used.add(name);
    solved.add(cell);
    raw+=Math.max(25,value(ids.length,rank)-10*wrong[cell]);
  }
  if(solved.size!==3) invalid();
  return {points:Math.round(100*raw/q.public.max),feedback:'Tre riktige · '+raw+' av '+q.public.max+' brettpoeng.'};
}
export function skip(){return {points:0,feedback:'Mulige svar er vist på brettet.'};}
