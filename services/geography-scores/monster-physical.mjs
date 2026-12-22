import data from './data.json' with {type:'json'};

// Same four maps and current 41-river revision as the standalone quiz.
const pools = {
  rivers:data.kartRiversV2,
  mountains:data.kart.mountains,
  lakes:data.kart.lakes,
  seas:data.kart.seas
};

export function generate(count,random) {
  if (!Number.isInteger(count) || count < 0 || count > 30) throw Error('invalid_config');
  const groups = Object.entries(pools).map(([key,list])=>[key,list.slice()]);
  return Array.from({length:count}, () => {
    const [region,list] = groups[Math.floor(random()*groups.length)];
    const [name] = list.splice(Math.floor(random()*list.length),1);
    return {public:{physical:true,region,name},secret:name};
  });
}

export function skip(q) {
  return {feedback:q.secret,reveal:q.secret};
}

export function grade(q,answer) {
  const pool = pools[q.public.region];
  if (!Array.isArray(answer) || answer.length < 1 || answer.length > 3 ||
      new Set(answer).size !== answer.length || !answer.every(name => pool.includes(name)) ||
      answer.slice(0,-1).includes(q.secret)) throw Error('invalid_answer');
  const solved = answer.at(-1) === q.secret;
  if (!solved && answer.length !== 3) throw Error('invalid_answer');
  return {
    points:solved ? [100,75,50][answer.length-1] : 0,
    feedback:solved ? q.secret+' · '+answer.length+'. forsøk' : q.secret,
    reveal:q.secret
  };
}
