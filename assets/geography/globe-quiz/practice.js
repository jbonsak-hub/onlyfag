// Local practice has no score session. Work on the same edited snapshot as
// the regular quiz, without modifying it or coupling a draw to a difficulty.
const topics={
  cities:'cities',capitals:'cities',flags:'countries',countries:'countries',
  landmarks:'sights',sport:'sights',states:'regions',regions:'regions',borders:'regions',
  nature:'nature',mountains:'nature',ranges:'nature',deserts:'nature',islands:'nature',
  rivers:'nature',lakes:'nature',seas:'nature',straits:'nature',
  historical:'trivia',events:'trivia',film:'trivia',oldnames:'trivia',industry:'trivia',
  mystery:'trivia',records:'trivia',curiosities:'trivia'
};

// The Norwegian pool predates typed places. Its original IDs survive name edits.
const towns=new Set([
  'Arendal','Bodø','Drammen','Fredrikstad','Gjøvik','Halden','Hamar','Haugesund',
  'Kautokeino','Kristiansand','Larvik','Moss','Porsgrunn','Rjukan','Røros','Sandefjord',
  'Sandnes','Sarpsborg','Skien','Tromsø','Tønsberg','Ålesund','Longyearbyen','Sunndalsøra',
  'Årdal','Narvik','Kirkenes','Hammerfest','Alta','Lillehammer','Kongsberg','Lillestrøm',
  'Molde','Kristiansund','Gjerdrum (Ask)'
]);
const districts=new Set([
  'Agder','Akershus','Buskerud','Finnmark','Innlandet','Møre og Romsdal','Nordland',
  'Rogaland','Telemark','Troms','Trøndelag','Vestfold','Vestland','Østfold','Ekofisk','Mongstad'
]);
const sights=new Set([
  'Nidarosdomen','Holmenkollen','Vemork','Svalbard globale frøhvelv',
  'Eidsvollsbygningen','Trollstigen','Atlanterhavsveien'
]);

const landforms=new Set(['Afrikas Horn','Deccanplatået','Ganges–Brahmaputra-deltaet',
  'Great Plains','Iberiske halvøy','Loessplatået','Mekongdeltaet','Nildeltaet','Riftdalen']);

export function topicFor(t) {
  // Stadiums are sights, while clues asking which city hosted an event are trivia.
  if(t.category==='sport' && t.name.endsWith('?'))return 'trivia';
  if(t.category==='regions' && landforms.has(t.name))return 'nature';
  if(t.category!=='place:Norge')return topics[t.category]??'trivia';
  const key=t.id?.startsWith('place:Norge:')?t.id.slice('place:Norge:'.length):t.name;
  if(towns.has(key))return 'cities';
  if(districts.has(key))return 'regions';
  if(sights.has(key))return 'sights';
  // Newly added Norwegian places may still use the generic type.
  if(/^(\w*by|tettsted|bosetning|bysted|bergstad|industristed)\b/i.test(t.description))return 'cities';
  if(/^(fylke|kommune|distrikt|region)\b/i.test(t.description))return 'regions';
  if(/^(kirke|slott|museum|festning|byggverk|stadion)\b/i.test(t.description))return 'sights';
  return 'nature';
}

function areaFor(t) {
  // Some towns and features inherit the political region of their country.
  if(t.geo==='NA:US'&&t.lat>=18&&t.lat<=23&&t.lon>=-161&&t.lon<=-154)return 'OC';
  if(t.geo==='EU:TR'&&['Ankara','Izmir'].includes(t.name))return 'AS';
  return t.geo?.split(':')[0]||'XX';
}

function shuffle(items,random) {
  for(let i=items.length-1;i>0;i--){
    const k=Math.floor(random()*(i+1));
    [items[i],items[k]]=[items[k],items[i]];
  }
}

// Spread the largest country pools (especially Norway) evenly across a pass.
// Use the slots still free after each country, so even a narrow selection of
// one country or a single place can be dealt without retrying random draws.
function deal(groups,size,last,random) {
  const deck=new Array(size);
  let free=Array.from({length:size},(_,i)=>i);
  for(const group of groups){
    shuffle(group,random);
    const offset=Math.floor(random()*free.length),stride=free.length/group.length;
    group.forEach((site,i)=>{deck[free[(offset+Math.floor(i*stride))%free.length]]=site;});
    free=free.filter(i=>!deck[i]);
  }
  if(size>1&&deck[0]===last)[deck[0],deck[1]]=[deck[1],deck[0]];
  return deck;
}

// Same orthographic camera as quiz.draw. Project individual answers, since
// a landmark and the city sharing its turn can have different coordinates.
function visiblePractice(groups,random) {
  const points=new Map(),rad=Math.PI/180;
  for(const group of groups)for(const site of group)for(const t of site.variants){
    const lat=t.lat*rad,lon=t.lon*rad;
    points.set(t,[Math.cos(lat)*Math.cos(lon),Math.cos(lat)*Math.sin(lon),Math.sin(lat)]);
  }
  function project(view){
    const {lat,lon,radius,width,height,blocked=[]}=view??{};
    if(![lat,lon,radius,width,height].every(Number.isFinite)||Math.min(radius,width,height)<=0)return ()=>false;
    const sl=Math.sin(lon),cl=Math.cos(lon),st=Math.sin(lat),ct=Math.cos(lat);
    const pad=12;
    return t=>{
      const point=points.get(t);
      if(!point)return false;
      const [a,b,c]=point,forward=a*cl+b*sl;
      // Exclude the back and the highly compressed strip at the horizon.
      if(!(forward*ct+c*st>.2))return false;
      const x=width/2+radius*(b*cl-a*sl),y=height/2+radius*(forward*st-c*ct);
      if(x<pad||x>width-pad||y<pad||y>height-pad)return false;
      return !blocked.some(rect=>x>=rect.left-pad&&x<=rect.right+pad&&y>=rect.top-pad&&y<=rect.bottom+pad);
    };
  }

  const used=new Set();
  let pending=[],last;
  return {
    practice:true,visibleOnly:true,
    isVisible(t,view){return project(view)(t);},
    pick(view){
      const inside=project(view);
      const visible=site=>site.variants.some(inside);
      // Recheck the pending questions on every draw. Only reshuffle when
      // necessary, keeping the history even when the player leaves a region.
      let i=pending.findIndex(visible);
      if(i<0){
        let pool=groups.map(g=>g.filter(visible)).filter(g=>g.length);
        if(!pool.length)return null;
        const fresh=pool.map(g=>g.filter(site=>!used.has(site))).filter(g=>g.length);
        if(fresh.length)pool=fresh;
        else for(const g of pool)for(const site of g)used.delete(site);
        pool.sort((a,b)=>b.length-a.length);
        pending=deal(pool,pool.reduce((n,g)=>n+g.length,0),last,random);
        i=0;
      }
      [last]=pending.splice(i,1);
      used.add(last);
      for(let j=0;j<last.variants.length;j++){
        const target=last.variants[last.index++ % last.variants.length];
        if(inside(target))return target;
      }
      return null;
    },
    record(){},
    useBorders(){}
  };
}

export function createPractice(data,{areas,topics,visibleOnly=false},random=Math.random) {
  const sites=new Map(),countries=new Map();
  for(const t of data){
    if(!areas.includes(areaFor(t))||!topics.includes(topicFor(t)))continue;
    // A country, its flag and a clue about that country share a turn. Rotate
    // the variants on later passes so every prompt can appear.
    const key=t.site||t.name;
    if(!sites.has(key)){
      const site={variants:[],index:0};
      sites.set(key,site);
      const country=t.geo?.split(':')[1]||'';
      if(!countries.has(country))countries.set(country,[]);
      countries.get(country).push(site);
    }
    sites.get(key).variants.push(t);
  }
  if(!sites.size)return null;
  for(const site of sites.values())shuffle(site.variants,random);
  const groups=[...countries.values()].sort((a,b)=>b.length-a.length);
  if(visibleOnly)return visiblePractice(groups,random);
  let deck=[],position=0,last;
  return {
    practice:true,
    pick(){
      if(position===deck.length){
        deck=deal(groups,sites.size,last,random);
        position=0;
      }
      last=deck[position++];
      return last.variants[last.index++ % last.variants.length];
    },
    record(){},
    useBorders(){}
  };
}
