import '../place-store.js';
const radians = Math.PI / 180;

// A diminishing discount: 0% at 20, 7.2% at 50, never more than 12%.
// Always display the actual mean, including rounds outside the top five.
export function rankValue({mean, count}) {
  return mean * (1 - .12 * (1 - 20 / count));
}

function vector({lat,lon}) {
  const a = lat*radians, b = lon*radians;
  return [Math.cos(a)*Math.cos(b), Math.cos(a)*Math.sin(b), Math.sin(a)];
}

// Points on a great circle, also well-defined across the date line and near the poles.
export function greatCircle(guess, target) {
  const a = vector(guess), b = vector(target);
  const dot = a.reduce((s,x,i) => s + x*b[i],0);
  let tangent = b.map((x,i) => x - dot*a[i]);
  const length = Math.hypot(...tangent);
  const angle = Math.atan2(length, dot);
  if (length < 1e-12) tangent = [-Math.sin(guess.lon*radians), Math.cos(guess.lon*radians), 0];
  else tangent = tangent.map(x => x / length);
  const at = t => a.map((x,i) => x*Math.cos(t) + tangent[i]*Math.sin(t));
  // Look slightly across the plane of the route. Looking straight at the
  // midpoint would flatten every projected arc to a straight line.
  const normal = [a[1]*tangent[2]-a[2]*tangent[1], a[2]*tangent[0]-a[0]*tangent[2], a[0]*tangent[1]-a[1]*tangent[0]];
  const offset = .32*Math.sin(angle/2)*(normal[2]<0?-1:1);
  const [x,y,z] = at(angle/2).map((value,i) => value+offset*normal[i]);
  const steps = Math.max(2,Math.ceil(angle*64));
  return {
    distance:angle * 6371.0088,
    lat:Math.atan2(z,Math.hypot(x,y)) / radians, lon:Math.atan2(y,x) / radians,
    fit:.89 / Math.max(.01,Math.sin(angle/2)),
    points:Array.from({length:steps+1},(_,i) => at(i*angle/steps))
  };
}

// Select the level before considering the number of places in each pool.
// Keep the last ten names out across batches, including paired flags and countries.
export function drawQuestions(data, count, state, random = Math.random) {
  const pools = {easy:[], medium:[], hard:[]};
  for (const t of data) pools[t.level].push(t);
  const recent = state.recent ??= [];
  const used = new Set(state.used);
  const places = state.places ??= [];
  // A city can also be an Olympic host or the answer to a film clue.
  // Treat nearby landmarks within 20 km as the same place for ten draws.
  const sites = state.sites ??= [];
  const threshold = Math.sin(20 / (2 * 6371.0088)) ** 2;
  function repeated(t) {
    return sites.some(([name,lat,lon]) => name === (t.site || t.name) ||
      (Math.abs(lat-t.lat) < .18 &&
        Math.sin((lat-t.lat)*radians/2)**2 +
        Math.cos(lat*radians)*Math.cos(t.lat*radians)*Math.sin((lon-t.lon)*radians/2)**2 < threshold));
  }
  const result = [];
  for(let i=0;i<count;i++) {
    const n = random();
    const pool = pools[n<.75 ? 'easy' : n<.95 ? 'medium' : 'hard'];
    // Preserve the selected level and avoid clustering large pools within a
    // country. Keep this history across refills and offline single draws.
    const start = Math.floor(random()*pool.length);
    const areas = new Map(), countries = new Set();
    for (const geo of places.slice(-9)) {
      const [area,code] = geo.split(':');
      areas.set(area, (areas.get(area)||0)+1);
      if (code) countries.add(code);
    }
    const norway = places.includes('EU:NO');
    const previous = places.at(-1)?.split(':')[0];
    let best = Infinity, t;
    for (let offset=0; offset<pool.length; offset++) {
      // A prime stride above the catalog size avoids favouring adjacent
      // entries when successive IDs describe the same country.
      const candidate = pool[(start+1423*offset)%pool.length];
      const [area,code] = (candidate.geo||'XX').split(':');
      const penalty = (recent.includes(candidate.name) || repeated(candidate) ? 10000 : 0) +
        (state.clue && candidate.answer ? 1200 : 0) +
        (norway && code==='NO'?5000:0) +
        (countries.has(code)?800:0) + (candidate.category===state.previous?200:0) +
        ((areas.get(area)||0)>=3?60:0) + (area===previous?40:0) +
        (used.has(candidate.id)?10:0) + (code==='NO' && offset<2?1:0);
      if (penalty<best) { best=penalty; t=candidate; }
      if (!best) break;
    }
    sites.push([t.site || t.name, t.lat, t.lon]);
    if (sites.length > 10) sites.shift();
    state.clue = Boolean(t.answer);
    places.push(t.geo||'XX');
    if (places.length>12) places.shift();
    if (used.has(t.id)) for (const entry of pool) used.delete(entry.id);
    used.add(t.id);
    recent.push(t.name);
    if (recent.length>10) recent.shift();
    state.previous = t.category;
    result.push(t);
  }
  state.used = [...used];
  return result;
}

// MapWiz stores one digit per source ID, in the order of mapwiz-levels.json.
// Both the named country and its flag use the same index. Take one snapshot
// per round so a teacher's edits only affect the next game.
const levels=['easy','medium','hard'];
export function mapwizCatalog(targets,values) {
  if(PlaceStore.valid(values)){
    const {edits,values:digits}=values;
    const list=targets.filter(t=>edits[t.levelIndex]!==null).map(t=>{
      const change=edits[t.levelIndex],level=levels[digits[t.levelIndex]];
      if(!change)return {...t,level};
      const {lat,lon,name,description,geo,prompt,answer}=change;
      return {...t,level,name:prompt||name,description,lat,lon,geo,...(prompt?{answer,site:name}:{})};
    });
    for(let i=PlaceStore.start;i<digits.length;i++){
      const t=edits[i];
      if(!t)continue;
      list.push({id:'jb:'+i,levelIndex:i,level:levels[digits[i]],category:t.type,categoryLabel:PlaceStore.labels[t.type],
        lat:t.lat,lon:t.lon,geo:t.geo,description:t.description,name:t.prompt||t.name,site:t.name,answer:t.answer});
    }
    return list;
  }
  const size=Math.max(...targets.map(t=>t.levelIndex))+1;
  if (typeof values!=='string' || values.length!==size || /[^012]/.test(values) ||
      !levels.every((_,i)=>values.includes(i))) return targets;
  return targets.map(t=>({...t,level:levels[values[t.levelIndex]]}));
}

export function globeSnapshot(targets,settings) {
  if(PlaceStore.valid(settings))return settings;
  if(settings?.values)return settings.values;
  const defaults=[];
  for(const t of targets)defaults[t.levelIndex]=levels.indexOf(t.level);
  return PlaceStore.defaults(defaults.join(''));
}

export async function readLevels(url) {
  try {
    const res=await fetch(url,{method:'GET',cache:'no-store',redirect:'error',signal:AbortSignal.timeout(2700)});
    if (res.ok) return await res.json();
  } catch {}
  return null;
}


// During a staggered rollout JB may still serve the previous assignments.
// Use each appended target's own default level, keeping all manual changes.
export async function currentLevels(url,targets) {
  let result = await readLevels(url + '?v=7');
  if (PlaceStore.valid(result)) return result;
  if (result?.values?.length === 842) {
    const v5 = await readLevels(url + '?v=5');
    if (v5?.values?.length === 1093) result = v5;
  }
  if (result?.values?.length === 842) {
    const previous = await readLevels(url + '?v=4');
    if (previous?.values?.length === 992) result = previous;
  }
  const previous = result?.values;
  if (typeof previous === 'string' && [842,992,1093].includes(previous.length) && /^[012]+$/.test(previous)) {
    const values = [...previous];
    for (const t of targets) {
      if (t.levelIndex >= previous.length) values[t.levelIndex] = levels.indexOf(t.level);
    }
    return {...result,values:values.join('')};
  }
  return result;
}
