// The editable map is separate from the generated score bank. Keep every old
// target available by ID for games which were already in progress at rollout.
import bank from './data.json' with {type:'json'};
import seed from '../../assets/geography/mapwiz-levels.json' with {type:'json'};
import '../../assets/geography/mapwiz-draw.js';

const {ids,values} = seed;
const previousSize=842;
export const addedTargets=new Set(ids.slice(previousSize));
export const drawMapWiz=(pools,random,history)=>globalThis.MapWizDraw.draw({pools,seed,random,history});
const keys = ['easy','medium','hard'];
const valid = value => typeof value==='string' && value.length===ids.length && !/[^012]/.test(value);
const previous = new Set(Object.values(bank.mapwizDifficulties).flat());
const mapwiz=Object.fromEntries(Object.entries(bank.mapwiz).map(([k,list])=>[k,list.slice()]));
mapwiz.states=[];
for (const id of ids) {
  if (previous.delete(id)) continue;
  const [category,name,lat,lon] = JSON.parse(id);
  if (!Object.hasOwn(mapwiz,category)||!name||!Number.isFinite(lat)||!Number.isFinite(lon)) throw Error('Unknown MapWiz target '+id);
  mapwiz[category].push({id,category,name,lat,lon});
}
if (previous.size || new Set(ids).size!==ids.length || seed.geo?.length!==ids.length || !valid(values)) throw Error('Invalid default MapWiz levels');

export function splitLevels(levels) {
  const pools={easy:[],medium:[],hard:[]};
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
    const res=await fetch('https://onlyfag.no/stat/mapwiz-levels?v=4',{
      method:'GET',redirect:'error',cache:'no-store',signal:abort.signal
    });
    if(!res.ok)return latest.values;
    const {revision,values:published}=await res.json();
    const values=typeof published==='string'&&published.length===previousSize
      ? published+defaultLevels.slice(previousSize) : published;
    if(!Number.isSafeInteger(revision)||revision<0||!valid(values))return latest.values;
    const counts=[0,0,0];
    for(const n of values)counts[n]++;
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
