import data from './data.json' with {type:'json'};

function shuffled(values, random) {
  const copy = values.slice();
  for (let n = copy.length; n > 1; n--) {
    const j = Math.floor(random() * n);
    [copy[n - 1], copy[j]] = [copy[j], copy[n - 1]];
  }
  return copy;
}

// Cycle through independently shuffled categories before repeating one.
function sampleByTopic(items, topic, count, random) {
  const groups = new Map();
  for (const item of shuffled(items, random)) {
    const key = topic(item);
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(item);
  }
  const result = [];
  while (result.length < count && groups.size) {
    for (const [key, pool] of shuffled([...groups], random)) {
      result.push(pool.pop());
      if (result.length === count) break;
      if (!pool.length) groups.delete(key);
    }
  }
  return result;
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
const capitals = data.countries.filter(t => t.country !== t.capital &&
  !['gq','id','il','ps','nr'].includes(t.flagCode));
const flags = data.countries.filter(t => t.hasFlag);
const regions = Object.entries(data.regions).filter(([name]) => name !== 'world')
  .map(([, countries]) => new Set(countries));
const shortCapital = t => t.capital.replace(/\s*\([^()]*\)/g,'');

function countryQuestion(mode, item, reverse, random) {
  const flag = mode === 'flagg';
  const multiple = !flag && shortCapital(item).includes(' / ');
  if (multiple) reverse = true;
  const pool = flag ? flags : capitals;
  const region = regions.find(group => group.has(item.country));
  const same = region && random() < .72;
  const neighbors = pool.filter(t => t !== item &&
    (!same || region.has(t.country)) &&
    (flag || reverse || !shortCapital(t).includes(' / ')) &&
    (!flag || !similar.some(pair => pair.includes(t.flagCode) && pair.includes(item.flagCode))));
  const options = [item,...shuffled(neighbors,random).slice(0,3)];
  if (flag) {
    const question = reverse
      ? {kind:'flag-options',prompt:'Hvilket flagg tilhører landet?',title:item.country}
      : {kind:'flag',prompt:'Hvilket land tilhører flagget?',flag:item.flagCode};
    return choice(question,options.map(t => reverse ? t.flagCode : t.country),item.country,random);
  }
  const question = reverse
    ? {kind:'capital',prompt:'Hvilket land passer til hovedstaden?',title:shortCapital(item)}
    : {kind:'country',prompt:'Hva er hovedstaden i landet?',title:item.country,flag:item.flagCode};
  if (multiple) question.prompt = 'Hvilket land hører byene til?';
  return choice(question,options.map(t => reverse ? t.country : shortCapital(t)),
    item.country + ' · ' + item.capital,random);
}

// Some clues in the full table give away the name, have several correct answers,
// or describe a changing record. Only use unambiguous pairs for this competition.
const exclude = new Set([
  'Altai','Pamir','Baltiske hav','Seylon','Everest','Halti','Etna','Glittertind','Kebnekaise',
  'Mont Blanc','Nilen','Jordan','Tanganyika','Titicaca','Dødehavet','Big Ben','Bysants',
  'Assyriske riket','Kartago','Kapp det gode håp','Kapp Horn','Sardinia','Nordkapp',
  'Lindesnes','Senja','Hinnøya','Saltstraumen','Skagerak','Dronning Mauds land','Krim',
  'Rocky Mountains','Sierra Nevada','Adriaterhavet','Hagia Sofia','Lhasa','Arendal','Tønsberg',
  'Vesterålen','Lofoten','Skien','Fredrikstad','Sarpsborg','Rjukan','Kautokeino','Nordfjord',
  'Besseggen','Geirangerfjorden','Kattegat','Ganges','Porsgrunn','Akershus'
]);
const descriptions = new Map([
  ['Sahara','Verdens største varme ørken, i Nord-Afrika.'],
  ['Kalahari','Stort ørkenområde som dekker store deler av Botswana.'],
  ['Namib','Svært gammel kystørken langs Atlanterhavet i det sørvestlige Afrika.']
]);
const places = data.places.map(t => descriptions.has(t.place)
  ? {...t,explanation:descriptions.get(t.place)} : t).filter((t,i,all) =>
  !exclude.has(t.place) && !t.explanation.toLowerCase().includes(t.place.toLowerCase()) &&
  all.findIndex(other => other.place === t.place) === i);
const placeGroups = new Map();
for (const t of places) {
  if (!placeGroups.has(t.category)) placeGroups.set(t.category,[]);
  placeGroups.get(t.category).push(t);
}

function placeQuestion(item,reverse,random) {
  const pool = placeGroups.get(item.category).filter(t => t !== item);
  const choices = [item,...shuffled(pool,random).slice(0,5)];
  return choice({
    kind:reverse ? 'descriptions' : 'places',
    topic:item.category,
    prompt:reverse ? 'Hvilken beskrivelse passer?' : 'Hvilket sted passer til beskrivelsen?',
    title:reverse ? item.place : item.explanation
  }, choices.map(t => reverse ? t.explanation : t.place),item.place + ' · ' + item.explanation,random);
}

export function generate(mode,count,random) {
  if (!['flagg','hovedsteder','steder'].includes(mode)) throw Error('invalid_config');
  const targets = mode === 'steder'
    ? sampleByTopic(places,t => t.category,count,random)
    : shuffled(mode === 'flagg' ? flags : capitals,random).slice(0,count);
  const first = random() < .5 ? 0 : 1;
  return targets.map((item,i) => {
    const reverse = i % 2 === first;
    return mode === 'steder' ? placeQuestion(item,reverse,random)
      : countryQuestion(mode,item,reverse,random);
  });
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
