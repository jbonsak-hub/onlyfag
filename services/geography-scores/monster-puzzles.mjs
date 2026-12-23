// Match the games in assets/geography/maplab.html. monster-puzzles.json is
// derived from WORLD, NO_COUNTRY, TRAVLE_GRAPH and embedded TRADLE_DATA.
// No online lookups: two players always get the same trade data, including on a phone.
import data from './monster-puzzles.json' with {type:'json'};
const {graph, names} = data;
const shuffled = (items, random) => {
  const values = items.slice();
  for (let end = values.length - 1; end > 0; end--) {
    const pick = Math.floor(random() * (end + 1));
    [values[end],values[pick]] = [values[pick],values[end]];
  }
  return values;
};
function invalid(){ throw Error('invalid_answer'); }

// Routes may be built in any order. Breadth-first search also accepts
// noncanonical routes, including solutions of the same minimum length.
function paths(start, allowed, depth = Infinity) {
  const queue = [start];
  const paths = new Map([[start, [start]]]);
  for (const here of queue) {
    const path = paths.get(here);
    if (path.length > depth) continue;
    for (const next of graph[here]) {
      if (paths.has(next) || (allowed && !allowed.has(next))) continue;
      paths.set(next, [...path, next]);
      queue.push(next);
    }
  }
  return paths;
}
function routes(count, random) {
  const out = [], seen = new Set();
  const endpoints = Object.keys(graph).filter(n => !data.exclude.includes(n) && n!=='W. Sahara' && n!=='Somaliland');
  const eligible = new Set(endpoints);
  for (const start of shuffled(endpoints,random)) {
    const pool = [...paths(start, null, 8).values()].filter(p =>
      p.length >= 4 && eligible.has(p.at(-1)) && !seen.has(p.at(-1)+'/'+start));
    if (!pool.length) continue;
    const path = pool[Math.floor(random()*pool.length)];
    const optimal = path.length - 2, end = path.at(-1);
    const max = optimal + (optimal<=3 ? 4 : optimal<=6 ? 5 : 6);
    seen.add(start+'/'+end);
    out.push({public:{start,end,optimal,max,hints:true},secret:{path}});
    if(out.length === count) break;
  }
  return out;
}

export function generate(mode,count,random) {
  if (!Number.isInteger(count) || count < 0 || count > 30) throw Error('invalid_count');
  if (!count) return [];
  if (mode === 'travle') return routes(count,random);
  if (mode!=='globle' && mode!=='tradle') throw Error('invalid_mode');
  const globle=mode==='globle', pool=globle ? data.targets : data.profiles;
  const world=Object.keys(names);
  return shuffled(pool,random).slice(0,count).map(target=>{
    // Original local hint/distance functions need the map feature or profile.
    // Grade against the stored target, independently of the submitted history.
    const publicPart = {index:(globle?world:pool).indexOf(target),max:globle?8:6};
    if (globle) {
      const start=pool[Math.floor(random()*pool.length)];
      publicPart.first=start===target?pool[(pool.indexOf(start)+1)%pool.length]:start;
    }
    return {public:publicPart,secret:{target}};
  });
}
export function grade(mode,q,answer,hintUsed=false) {
  const p=q.public;
  if (!Array.isArray(answer)) invalid();
  if (answer.length>p.max || new Set(answer).size!==answer.length ||
      answer.some(n=>typeof n!=='string' || !n || n.length>80)) invalid();
  if (mode==='travle') {
    if (answer.some(n=>!Object.hasOwn(graph,n) || n===p.start || n===p.end)) invalid();
    const route=paths(p.start,new Set([...answer,p.end])).get(p.end);
    const hinted=p.hints===true && hintUsed===true;
    const points=route ? (100 - 12*(answer.length-p.optimal)) / (hinted ? 2 : 1) : 0;
    const feedback=route ? 'Rute funnet på '+answer.length+' forsøk.'+(hinted?' Halv poengsum med konturer.':'')
      : 'Korteste rute gikk via '+p.optimal+' land.';
    return {points,feedback};
  }
  const globle=mode==='globle';
  if (!globle && mode!=='tradle') invalid();
  if (answer.some(n=>globle ? !Object.hasOwn(names,n) || n===p.first : !data.allowed.includes(n))) invalid();
  const {target}=q.secret;
  const i=answer.indexOf(target);
  if (i>=0 && i!==answer.length-1) invalid();
  const points=i<0?0:100-i*(globle?12:15);
  const label=globle ? names[target] : target;
  return {points,feedback:i<0?'Landet var '+label+'.':label+' på '+answer.length+' forsøk.'};
}

export function skip(mode,q) {
  return grade(mode,q,[]);
}
