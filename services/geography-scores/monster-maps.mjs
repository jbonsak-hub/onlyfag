// Same catalogues, map projection and base points as the individual geography quizzes.
import { data, distance, mapScore } from './rules.mjs';
import * as physical from './monster-physical.mjs';

const continents = ['europe', 'asia', 'africa', 'northAmerica', 'southAmerica', 'oceania'];
const countries = data.countries.map(({country}, index) => ({
  index, country, region: continents.find(region => data.kart[region].includes(country))
}));
const names = new Set(countries.map(c => c.country));
const mapPools = Object.fromEntries(continents.map(region =>
  [region, data.kart[region].filter(name => names.has(name))]));
Object.assign(mapPools, {statle:data.statle, fylker:data.fylker, bydeler:data.bydeler});
const allMaps = {...mapPools,...physical.pools};
const regions = Object.keys(allMaps);

// Small island countries (roughly under 50,000 km²), including countries that
// share an island. A tiny marker alone is not a reliable proxy, e.g. Haiti.
const islandCodes = new Set('ag bb bh bn bs cv cy dm do fj fm gd ht jm ki km kn lc mh mt mu mv nr pw sb sc sg st tl to tt tv tw vc vu ws'.split(' '));
const smallIslands = new Set(data.countries.filter(c => islandCodes.has(c.flagCode)).map(c => c.country));

// Worldle only. Omit island states smaller than 5,000 km², and scattered
// archipelagos covering less than 2% of the Worldle artwork (BS, FJ, SB, VU).
// Filter after assigning indexes. Saved decks and guesses use the full list.
const tinyWorldleIslands = new Set('ag bb bh bs cv dm fj fm gd ki km kn lc mh mt mu mv nr pw sb sc sg st to tv vc vu ws'.split(' '));
const worldleTargets = countries.filter(({index}) => !tinyWorldleIslands.has(data.countries[index].flagCode));

function mapRound(count, random) {
  if (!Number.isInteger(count) || count < 0 || count > 30) throw Error('invalid_config');
  // A single shuffled cycle keeps all 13 maps in every 13-question window,
  // including where two cycles meet. Draw a fresh target on every visit.
  const cycle = sample(regions,Math.min(count,regions.length),random);
  const seen = new Set();
  let countriesAsked = 0, islandDrawn = false;
  return Array.from({length:count}, (_,i) => {
    const region = cycle[i % cycle.length];
    const country = continents.includes(region);
    const allowIsland = countriesAsked >= 3 && !islandDrawn;
    const pool = allMaps[region].filter(name => !seen.has(name) &&
      (!country || allowIsland || !smallIslands.has(name)));
    if (!pool.length) throw Error('invalid_config');
    const name = pool[Math.floor(random()*pool.length)];
    seen.add(name);
    if (country) {
      countriesAsked++;
      if (smallIslands.has(name)) islandDrawn = true;
    }
    const question = {region,name,attempts:5};
    if (Object.hasOwn(physical.pools,region)) question.physical = true;
    return {public:question,secret:name};
  });
}
const retired = new Set(data.mapwizRetired);
const pointCategories = ['states','capitals','cities','landmarks','nature','mountains','straits','islands','lakes','seas','deserts','ranges','rivers','place:Norge'];
// These two states have always been in the regions pool. Hawaii is already
// part of the islands pool. Reuse all three old points and their stable IDs.
const regionStates=data.mapwiz.regions.filter(t=>['Alaska','Florida'].includes(t.name));
const targets = pointCategories.flatMap(category => data.mapwiz[category]).concat(regionStates).filter(t =>
  !retired.has(t.id) && t.lat <= 78.5 && t.lat >= -58.8 && t.name !== 'Pampas'
);
// Use the same assignments as standalone MapWiz, limited to point targets.
const byId = new Map(targets.map(t=>[t.id,t]));
const labels = [['easy','Normal'],['medium','Vanskelig'],['hard','Hjerterå']];
const norwegian = targets.filter(t=>t.category==='place:Norge');

function mapwizRound(count,random,difficulties=data.mapwizDifficulties) {
  const levels=labels.map(([key,label])=>({label,pool:difficulties[key].map(id=>byId.get(id)).filter(Boolean)}));
  if (!Number.isInteger(count) || count < 0 || count > 30) throw Error('invalid_config');
  const domestic = new Set(sample(norwegian,24,random));
  const seen = new Set();
  let lastNorway = -13, previous;
  return Array.from({length:count}, (_,i) => {
    const {label,pool} = levels[i < 5 ? 0 : (i-5) % levels.length];
    const eligible = pool.filter(t=>!seen.has(t.name) &&
      (t.category!=='place:Norge' || (i-lastNorway>=13 && domestic.has(t))));
    // Prefer a new category and a different part of the world within this level.
    const varied = previous && eligible.filter(t=>t.category!==previous.category && distance(t,previous)>=1800);
    const choices = varied?.length ? varied : eligible;
    if (!choices.length) throw Error('invalid_config');
    const target = choices[Math.floor(random()*choices.length)];
    const {name,category,lat,lon} = target;
    if (category==='place:Norge') lastNorway=i;
    seen.add(name);
    previous=target;
    return {public:{name,category,level:label},secret:{lat,lon}};
  });
}

function sample(pool, count, random) {
  const list = pool.slice();
  if (!Number.isInteger(count) || count < 0 || count > list.length) throw Error('invalid_config');
  for (let i = 0; i < count; i++) {
    const j = i + Math.floor(random() * (list.length - i));
    [list[i],list[j]] = [list[j],list[i]];
  }
  return list.slice(0,count);
}

export function generate(mode,count,random,difficulties) {
  if (mode === 'kart') return mapRound(count,random);
  if (mode === 'mapwiz') return mapwizRound(count,random,difficulties);
  if (mode !== 'worldle') throw Error('invalid_config');
  return sample(worldleTargets,count,random).map(({country,region,index}) => ({
    public:{index,region}, secret:country
  }));
}

export function skip(mode,q) {
  if (mode === 'kart' && q.public.physical) return physical.skip(q);
  if (mode === 'mapwiz') return {feedback:q.public.name, reveal:q.secret};
  return {feedback:q.secret, reveal:q.secret};
}

export function grade(mode,q,answer) {
  if (mode === 'kart') return q.public.physical ? physical.grade(q,answer) :
    physical.gradeTarget(q,answer,mapPools[q.public.region]);
  if (mode === 'mapwiz') {
    const {lat,lon} = answer || {};
    if (!Number.isFinite(lat) || !Number.isFinite(lon) || lat < -84 || lat > 81 || Math.abs(lon) > 180) throw Error('invalid_answer');
    const km = distance({lat,lon},q.secret);
    return {
      points:Math.round(mapScore(km,30,false).base),
      feedback:Math.round(km).toLocaleString('nb-NO')+' km fra '+q.public.name,
      reveal:q.secret
    };
  }
  if (mode !== 'worldle') throw Error('invalid_config');
  const values = [100,80,60,40,20,10];
  if (!Array.isArray(answer) || !answer.length || answer.length > values.length ||
      new Set(answer).size !== answer.length ||
      answer.some(v => !names.has(v)) ||
      answer.slice(0,-1).includes(q.secret)) throw Error('invalid_answer');
  const solved = answer.at(-1) === q.secret;
  if (!solved && answer.length !== values.length) throw Error('invalid_answer');
  return {
    points:solved ? values[answer.length-1] : 0,
    feedback:solved ? q.secret+' · '+answer.length+'. forsøk' : q.secret,
    reveal:q.secret
  };
}
