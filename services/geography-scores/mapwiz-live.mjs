// The editable map is separate from the generated score bank. Keep every old
// target available by ID for games which were already in progress at rollout.
import bank from './data.json' with {type:'json'};
import seed from '../../assets/geography/mapwiz-levels.json' with {type:'json'};

const {ids,values} = seed;
const keys = ['easy','medium','hard'];
const valid = value => typeof value==='string' && value.length===ids.length && !/[^012]/.test(value);
const previous = new Set(Object.values(bank.mapwizDifficulties).flat());
const states = [];
for (const id of ids) {
  if (previous.delete(id)) continue;
  const [category,name,lat,lon] = JSON.parse(id);
  if (category!=='states' || !name || !Number.isFinite(lat) || !Number.isFinite(lon)) throw Error('Unknown MapWiz target '+id);
  states.push({id,category,name,lat,lon});
}
if (previous.size || new Set(ids).size!==ids.length || !valid(values)) throw Error('Invalid default MapWiz levels');

export function splitLevels(levels) {
  const pools={easy:[],medium:[],hard:[]};
  for(let i=0;i<ids.length;i++) pools[keys[levels[i]]].push(ids[i]);
  return pools;
}

export const defaultLevels=values;
export const data={
  ...bank, mapwiz:{...bank.mapwiz,states}, mapwizDifficulties:splitLevels(defaultLevels)
};
export const legacyPools=bank.mapwizDifficulties;

// Fetch the public settings once when creating a new game. No player request,
// headers or credentials are forwarded. Only immutable snapshots are reused.
let latest={revision:-1,values:defaultLevels};
export const currentMapWizLevels=()=>latest.values;
export async function readMapWizLevels(){
  const abort=new AbortController();
  const timer=setTimeout(()=>abort.abort(),2800);
  try{
    const res=await fetch('https://onlyfag.no/stat/mapwiz-levels',{
      method:'GET',redirect:'error',cache:'no-store',signal:abort.signal
    });
    if(!res.ok)return latest.values;
    const {revision,values}=await res.json();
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
