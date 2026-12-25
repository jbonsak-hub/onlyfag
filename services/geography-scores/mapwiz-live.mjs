// The editable map is separate from the generated score bank. Keep every old
// target available by ID for games which were already in progress at rollout.
import bank from './data.json' with {type:'json'};
import seed from '../../assets/geography/mapwiz-levels.json' with {type:'json'};
import '../../assets/geography/mapwiz-draw.js';
import '../../assets/geography/place-store.js';

const {ids,values} = seed;
const previousSize=842, v4Size=992, v5Size=1093;
export const newestTargets=new Set(ids.slice(v5Size));
export const addedTargets=new Set(ids.slice(previousSize,v4Size));
export const themedTargets=new Set(ids.slice(v4Size));
// The polar edge in the flat projection is a line rather than one point.
export const answerPoint=(t,input)=>({lat:t.lat,lon:t.number===254&&t.lat===-84&&Number.isFinite(input?.lon)?input.lon:t.lon});
export const drawMapWiz=(pools,random,history,source=seed)=>globalThis.MapWizDraw.draw({pools,seed:source,random,history});
const keys = ['easy','medium','hard'];
const valid = value => typeof value==='string' && value.length===ids.length && !/[^012]/.test(value);
const previous = new Set(Object.values(bank.mapwizDifficulties).flat());
const mapwiz=Object.fromEntries(Object.entries(bank.mapwiz).map(([k,list])=>[k,list.slice()]));
mapwiz.states=[];
for (const category of ['events','film','sport','oldnames','industry','mystery','records','curiosities']) mapwiz[category]=[];
for (const id of ids) {
  if (previous.delete(id)) continue;
  const [category,name,lat,lon] = JSON.parse(id);
  if (!Object.hasOwn(mapwiz,category)||!name||!Number.isFinite(lat)||!Number.isFinite(lon)) throw Error('Unknown MapWiz target '+id);
  const theme=seed.themes?.[id];
  if (themedTargets.has(id)!==!!theme || theme&&(!theme.answer||!theme.categoryLabel||!theme.site)) throw Error('Invalid MapWiz theme '+id);
  mapwiz[category].push({id,category,name,lat,lon,...theme});
}
if (previous.size || new Set(ids).size!==ids.length || seed.geo?.length!==ids.length || !valid(values)) throw Error('Invalid default MapWiz levels');

const original=new Map(Object.values(mapwiz).flat().map(t=>[t.id,t]));
let saved;
export async function readCatalog(){
  try {
    const res=await fetch('https://onlyfag.no/stat/mapwiz-levels?v=7',{
      method:'GET',cache:'no-store',redirect:'error',signal:AbortSignal.timeout(2800)
    });
    const snapshot=res.ok?await res.json():null;
    if(PlaceStore.valid(snapshot)&&(!saved||snapshot.revision>=saved.revision))saved=snapshot;
    if(!saved&&valid(snapshot?.values))return snapshot.values;
  }catch{}
  return saved||PlaceStore.defaults(values);
}
const expanded=new WeakMap();
export function expandCatalog(snapshot){
  if(expanded.has(snapshot))return expanded.get(snapshot);
  const live=PlaceStore.expand(seed,snapshot);
  live.byId=new Map(live.ids.map((id,i)=>{
    const old=original.get(live.originals[i]);
    if(!live.changes[i]&&old)return [id,old];
    const [category,name,lat,lon]=JSON.parse(id);
    return [id,{...old,...live.added[id],...live.themes[id],id,category,name,lat,lon,custom:!old,
      ...(category==='flags'?{flagName:old?.name}:{})}];
  }));
  expanded.set(snapshot,live);
  return live;
}
export function splitLevels(levels) {
  const pools={easy:[],medium:[],hard:[]};
  if(PlaceStore.valid(levels)){
    const catalog=expandCatalog(levels);
    Object.defineProperty(pools,'catalog',{value:catalog});
    catalog.ids.forEach((id,i)=>pools[keys[catalog.values[i]]].push(id));
    return pools;
  }
  // A saved v3 Quizlab session refills from its own shorter snapshot.
  for(let i=0;i<levels.length;i++) pools[keys[levels[i]]].push(ids[i]);
  return pools;
}

export const defaultLevels=values;
export const data={
  ...bank, mapwiz, mapwizDifficulties:splitLevels(defaultLevels)
};
export const legacyPools=bank.mapwizDifficulties;

// Fetch public settings on session creation and catalog reads. No player
// request, headers or credentials are forwarded. Reuse immutable snapshots.
let latest={revision:-1,values:defaultLevels};
export async function readMapWizLevels(){
  const abort=new AbortController();
  const timer=setTimeout(()=>abort.abort(),2800);
  try{
    const settings=async version=>{
      const res=await fetch('https://onlyfag.no/stat/mapwiz-levels?v='+version,{
        method:'GET',redirect:'error',cache:'no-store',signal:abort.signal
      });
      return res.ok ? res.json() : null;
    };
    let current=await settings(6);
    // Older endpoints return the v3 prefix for unknown versions.
    if(current?.values?.length===previousSize){
      const v5=await settings(5).catch(()=>null);
      if(v5?.values?.length===v5Size)current=v5;
    }
    if(current?.values?.length===previousSize){
      const v4=await settings(4).catch(()=>null);
      if(v4?.values?.length===v4Size)current=v4;
    }
    if(!current)return latest.values;
    const {revision,values:published}=current;
    const values=typeof published==='string'&&[previousSize,v4Size,v5Size].includes(published.length)
      ? published+defaultLevels.slice(published.length) : published;
    if(!Number.isSafeInteger(revision)||revision<0||!valid(values))return latest.values;
    const counts=[0,0,0];
    for(const n of values.slice(0,v4Size))counts[n]++;
    if(counts.some(n=>n<14))return latest.values;
    // Concurrent requests can finish out of order. An older snapshot may serve
    // its own game but must not replace the most recent working fallback.
    if(revision>=latest.revision)latest={revision,values};
    return values;
  }catch{
    return latest.values;
  }finally{
    clearTimeout(timer);
  }
}
