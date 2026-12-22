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

function mapRound(count, random) {
  if (!Number.isInteger(count) || count < 0 || count > 30) throw Error('invalid_config');
  // Draw maps, not places, so Oslo and Oceania have the same chance as Africa.
  // Only withdraw a map when its last unused target has been drawn.
  const available = Object.entries(mapPools).map(([region,names])=>[region,names.slice()]);
  // Each of the four physical maps and nine regional maps has an equal draw.
  const usePhysical = Array.from({length:count}, () => random() < 4/(4+available.length));
  const extra = physical.generate(usePhysical.filter(Boolean).length,random);
  return usePhysical.map(use => {
    if (use) return extra.shift();
    const i = Math.floor(random()*available.length);
    const [region,pool] = available[i];
    const [name] = pool.splice(Math.floor(random()*pool.length),1);
    if (!pool.length) available.splice(i,1);
    return {public:{region,name}, secret:name};
  });
}
const retired = new Set(data.mapwizRetired);
const pointCategories = ['capitals','cities','landmarks','nature','mountains','straits','islands','lakes','seas','deserts','ranges','rivers','place:Norge'];
const targets = pointCategories.flatMap(category => data.mapwiz[category]).filter(t =>
  !retired.has(t.id) && t.lat <= 78.5 && t.lat >= -58.8 && t.name !== 'Pampas'
);

function sample(pool, count, random) {
  const list = pool.slice();
  if (!Number.isInteger(count) || count < 0 || count > list.length) throw Error('invalid_config');
  for (let i = 0; i < count; i++) {
    const j = i + Math.floor(random() * (list.length - i));
    [list[i],list[j]] = [list[j],list[i]];
  }
  return list.slice(0,count);
}

export function generate(mode,count,random) {
  if (mode === 'kart') return mapRound(count,random);
  if (mode === 'mapwiz') {
    // Draw from multiple categories, with a small cap on the domestic group.
    const pool = [...targets.filter(t => t.category !== 'place:Norge'),
      ...sample(targets.filter(t => t.category === 'place:Norge'), 24, random)];
    return sample(pool,count,random).map(({name,category,lat,lon}) =>
      ({public:{name,category}, secret:{lat,lon}}));
  }
  if (mode !== 'worldle') throw Error('invalid_config');
  return sample(countries,count,random).map(({country,region,index}) => ({
    public:{index,region}, secret:country
  }));
}

export function skip(mode,q) {
  if (mode === 'kart' && q.public.physical) return physical.skip(q);
  if (mode === 'mapwiz') return {feedback:q.public.name, reveal:q.secret};
  return {feedback:q.secret, reveal:q.secret};
}

export function grade(mode,q,answer) {
  if (mode === 'kart' && q.public.physical) return physical.grade(q,answer);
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
  if (!['kart','worldle'].includes(mode)) throw Error('invalid_config');
  const values = mode === 'kart' ? [100,75,50] : [100,80,60,40,20,10];
  if (!Array.isArray(answer) || !answer.length || answer.length > values.length ||
      new Set(answer).size !== answer.length ||
      answer.some(v => mode === 'kart' ? !mapPools[q.public.region]?.includes(v) : !names.has(v)) ||
      answer.slice(0,-1).includes(q.secret)) throw Error('invalid_answer');
  const solved = answer.at(-1) === q.secret;
  if (!solved && answer.length !== values.length) throw Error('invalid_answer');
  return {
    points:solved ? values[answer.length-1] : 0,
    feedback:solved ? q.secret+' · '+answer.length+'. forsøk' : q.secret,
    reveal:q.secret
  };
}
