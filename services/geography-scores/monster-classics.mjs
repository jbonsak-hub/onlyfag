import data from './data.json' with {type:'json'};
import {liveBank} from './jb-bank.mjs';

function shuffled(values, random) {
  const copy = values.slice();
  for (let n = copy.length; n > 1; n--) {
    const j = Math.floor(random() * n);
    [copy[n - 1], copy[j]] = [copy[j], copy[n - 1]];
  }
  return copy;
}

function choice(question, choices, feedback, random) {
  const options = shuffled(choices, random);
  return {
    public: {...question, options},
    secret: {correctIndex: options.indexOf(choices[0]), feedback}
  };
}

// Don't pit nearly identical flags against each other at phone resolution.
const similar = [['ro','td'],['id','mc'],['lu','nl'],['ie','ci']];
// Omit disputed, changing and deliberately self-identifying prompts from this pool.

const regions = Object.entries(data.regions).filter(([name]) => name !== 'world')
  .map(([, countries]) => new Set(countries));
const multipleSeats = t => t.country.capital.replace(/\s*\([^()]*\)/g,'').includes(' / ');

function countryQuestion(mode, item, reverse, random, pool, flagCodes) {
  const flag = mode === 'flagg';
  const {country,flagCode} = item.country;
  const multiple = !flag && multipleSeats(item);
  if (multiple) reverse = true;
  const region = random()<.72 && regions.find(group => group.has(country));
  const candidates = shuffled(pool,random);
  // Prefer neighbours, but JB currently has only three flags from Oceania.
  // Fill the remaining slots from the same JB category worldwide.
  if (region) candidates.sort((a,b)=>region.has(b.country.country)-region.has(a.country.country));
  const options = [item];
  for (const t of candidates) {
    if (!flag && !reverse && multipleSeats(t)) continue;
    if (options.some(o=>o.country.country===t.country.country || o.place===t.place)) continue;
    if (flag && similar.some(pair=>pair.includes(t.country.flagCode) &&
        options.some(o=>pair.includes(o.country.flagCode)))) continue;
    options.push(t);
    if (options.length===4) break;
  }
  if (flag) {
    const question = reverse
      ? {kind:'flag-options',prompt:'Hvilket flagg tilhører landet?',title:country}
      : {kind:'flag',prompt:'Hvilket land tilhører flagget?',flag:flagCode};
    return choice(question,options.map(t => reverse ? t.country.flagCode : t.country.country),country,random);
  }
  // Each JB city has its own level. Never expand it to an entire list of
  // cities or ask for a single capital where more than one seat is possible.
  const question = reverse
    ? {kind:'capital',prompt:multiple?'Hvilket land ligger byen i?':'Hvilket land passer til hovedstaden?',title:item.place}
    : {kind:'country',prompt:'Hva er hovedstaden i landet?',title:country};
  if (!reverse && flagCodes.has(flagCode)) question.flag=flagCode;
  return choice(question,options.map(t => reverse ? t.country.country : t.place),
    country + ' · ' + item.place,random);
}

function placeQuestion(item,random,jbBank) {
  const pool = jbBank.groups.get(item.group).filter(t => t.place !== item.place);
  const choices = [item,...shuffled(pool,random).slice(0,5)];
  return choice({
    kind:'places',
    topic:item.category,
    prompt:'Hvilket sted passer til beskrivelsen?',
    title:item.explanation
  }, choices.map(t => t.place),item.place + ' · ' + item.explanation,random);
}

export function generate(mode,count,random,difficulties) {
  if (!['flagg','hovedsteder','steder'].includes(mode)) throw Error('invalid_config');
  const jbBank=liveBank(difficulties);
  const capitals = jbBank.targets.filter(t => t.type==='capitals' && t.country &&
    t.country.country !== t.place && !['gq','id','il','ps','nr'].includes(t.country.flagCode));
  const flags = jbBank.targets.filter(t => t.type==='flags' && t.country?.hasFlag);
  const flagCodes = new Set(flags.map(t=>t.country.flagCode));
  const values = globalThis.JBPlaces.levels(jbBank,difficulties);
  const shuffle = items => shuffled(items,random);
  if (mode === 'steder') {
    return globalThis.JBPlaces.draw(jbBank.items,values,shuffle,count)
      .map(item=>placeQuestion(item,random,jbBank));
  }
  // Multiple seats in a single country may have different JB levels. Keep
  // the first one drawn and reserve enough candidates for a full round.
  const pool = mode==='flagg' ? flags : capitals;
  const entries = pool.map(t=>({...t,topic:t.country.flagCode}));
  const extra = entries.length - new Set(entries.map(t=>t.topic)).size;
  const seen = new Set();
  const targets = globalThis.JBPlaces.draw(entries,values,shuffle,count+extra)
    .filter(t=>!seen.has(t.topic) && seen.add(t.topic)).slice(0,count);
  const first = random() < .5 ? 0 : 1;
  return targets.map((item,i) => countryQuestion(mode,item,i % 2 === first,random,pool,flagCodes));
}

export function skip(mode,q) {
  return {feedback:q.secret.feedback,correctIndex:q.secret.correctIndex};
}

export function grade(mode,q,answer) {
  if (!Number.isInteger(answer) || answer < 0 || answer >= q.public.options.length) {
    throw Error('invalid_answer');
  }
  return {points:answer === q.secret.correctIndex ? 100 : 0,...skip(mode,q)};
}

