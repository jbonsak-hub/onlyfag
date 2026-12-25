import {DatabaseSync} from 'node:sqlite';
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {test} from 'node:test';
import worker from '../services/geography-scores/worker.mjs';
import {buildDeck} from '../services/geography-scores/monster.mjs';
import {jbBank} from '../services/geography-scores/jb-bank.mjs';

// These tests exercise the bundled defaults, never the live editor.
test.beforeEach(t=>{t.mock.method(globalThis,'fetch',async()=>new Response(null,{status:404}));});
export function fixture(){
 const db=new DatabaseSync(':memory:');
 db.exec(fs.readFileSync(new URL('../services/geography-scores/schema.sql',import.meta.url),'utf8'));
 const wrap=(sql,args=[])=>({
  bind(...values){return wrap(sql,values)},
  async first(){return db.prepare(sql).get(...args)||null},
  async all(){return {results:db.prepare(sql).all(...args)}},
  async run(){const result=db.prepare(sql).run(...args);return {meta:{changes:Number(result.changes)}}},
  async execute(){return /^SELECT /.test(sql)?this.all():this.run()}
 });
 const env={RATE_SECRET:'test',ALLOW_LOCAL:'true',DB:{prepare:sql=>wrap(sql),batch:async statements=>{
  db.exec('BEGIN');
  try { const result=[];for(const q of statements)result.push(await q.execute());db.exec('COMMIT');return result }
  catch(e){db.exec('ROLLBACK');throw e}
 }}};
 async function call(path,body,token='a',status=200){
  const req=new Request('https://example.org/monster/'+path,{method:body?'POST':'GET',
   headers:{Origin:'https://onlyfag.no',Authorization:'Bearer '+token.repeat(64)},body:body?JSON.stringify(body):undefined});
  const response=await worker.fetch(req,env);
  const result=await response.json();
  assert.equal(response.status,status,path+' '+JSON.stringify(result).slice(0,100));return result;
 }
 return {db,env,call};
}
const counts=Object.fromEntries('flagg hovedsteder kart mapwiz worldle tradle travle steder'.split(' ').map(m=>[m,1]));
if(process.env.MONSTER_PREVIEW!=='1'){
test('One code pins tasks and option orders, across devices, refresh and retries',async()=>{
 const {call,db}=fixture();
 const quiz=(await call('create',{counts},'a',201)).quiz;
 const c=quiz.code;
 assert.match(c,/^M[23456789A-HJ-NP-Z]{5}$/);
 assert.deepEqual((await call('create',{counts},'a',201)).quiz,quiz);
 assert.deepEqual((await call(c)).quiz,quiz);
 const other=(await call('create',{counts},'b',201)).quiz.code;
 assert.notEqual(c,other);
 const deck=JSON.parse(db.prepare('SELECT deck FROM monster_quiz WHERE code=?').get(c).deck);
 let one=await call(c+'/start',{nickname:'Første'},'c'), two=await call(c+'/start',{nickname:'Andre'},'d');
 assert.equal((await call(c+'/scores')).active,2);
 await call(c+'/answer',{index:2,score:100},'c',409);
 await call(c+'/answer',{index:0,answer:9999},'c',400);
 for(const [index,q] of deck.entries()){
  assert.deepEqual(one.next,two.next);
  assert.deepEqual(one.next,{mode:q.mode,question:q.public});
  assert.deepEqual((await call(c+'/status',{},'c')).next,one.next);
  const answer=q.secret?.correctIndex ?? (q.mode==='mapwiz'?q.secret:
   ['kart','worldle'].includes(q.mode)?[q.secret]:q.mode==='tradle'?[q.secret.target]:
   q.mode==='travle'?q.secret.path.slice(1,-1):[]);
  one=await call(c+'/answer',{index,answer},'c');
  assert.equal(one.last.points,100);
  two=await call(c+'/answer',{index,skip:true,points:100},'d');
  assert.deepEqual(await call(c+'/answer',{index,answer},'d'),two);
 }
 const {rows,active}=await call(c+'/scores');
 assert.equal(rows.length,2);assert.equal(rows[0].score,800);assert.equal(rows[1].score,0);
 assert.equal(active,0);assert.equal(rows[0].player,one.player);
 assert.equal((await call(other+'/scores')).rows.length,0);
 assert.equal((await call(c+'/start',{nickname:'Nytt'},'c')).finished,true);
 await call(c+'/answer',{index:12,answer:1},'c',409);
 assert.equal((await call(c+'/scores')).rows.length,2);
});
test('Counts, maximum size, names, all finishers and backwards compatibility',async()=>{
 const {call,env}=fixture();
 for(const counts of [{},{geoguessr:1},{geogrid:31},{jeopardy:1},{land:1},{flagg:-1},{steder:31},{kart:1.5}])await call('create',{counts},'c',400);
 const max=Object.fromEntries(Object.keys(counts).map(k=>[k,30]));
 assert.equal(buildDeck(max).deck.length,240);
 const {quiz:{code:c}}=await call('create',{counts:{flagg:1}},'b',201);
 await call(c+'/start',{nickname:'<name>'},'c',400);
 for(let i=0;i<14;i++){
  let id=i.toString(16);await call(c+'/start',{nickname:'Test '+i},id);
  await call(c+'/answer',{index:0,skip:true},id);
 }
 assert.equal((await call(c+'/scores')).rows.length,14);
 assert.equal((await worker.fetch(new Request('https://test.example/health'),env)).status,200);
 assert.equal((await worker.fetch(new Request('https://test.example/quizlab/catalog',{headers:{Origin:'https://onlyfag.no'}}),env)).status,200);
 await worker.scheduled({},env);
});
}

if(process.env.MONSTER_PREVIEW!=='1'){
 test('Map attempts survive reloads and cannot be reset, reused or counted twice',async()=>{
  const {call,db}=fixture();
  const {data}=await import('../services/geography-scores/rules.mjs');
  const {quiz:{code:c}}=await call('create',{counts:{kart:1}},'a',201);
  const {next:{question:q}}=await call(c+'/start',{nickname:'Lag 1'},'b');
  const pool=q.region==='rivers'?data.kartRiversV2:data.kart[q.region]??data[q.region];
  const wrong=pool.filter(n=>n!==q.name).slice(0,5);
  const guess=(answer,token='b',status=200)=>call(c+'/answer',{index:0,answer},token,status);
  await call(c+'/start',{nickname:'Lag 2'},'c');
  await call(c+'/hint',{index:0},'b',400);
  await guess(wrong,'b',409);
  for(let n=1;n<=4;n++){
   const guesses=wrong.slice(0,n);
   const progress=await guess(guesses);
   assert.equal(progress.index,0);
   assert.equal(progress.last,null);
   assert.deepEqual(progress.next.question.guesses,guesses);
   assert.deepEqual(await guess(guesses),progress);
   assert.deepEqual((await call(c+'/status',{},'b')).next,progress.next);
   await guess([q.name],'b',409);
  }
  assert.deepEqual((await call(c+'/status',{},'c')).next.question,q);
  assert.equal((await guess([...wrong.slice(0,4),q.name])).score,20);
  for(let n=1;n<=5;n++)await guess(wrong.slice(0,n),'c');
  assert.deepEqual((await call(c+'/scores')).rows.map(r=>r.score),[20,0]);
  assert.equal(db.prepare('SELECT COUNT(*) n FROM monster_run WHERE finished IS NOT NULL').get().n,2);
 });
 test('Live shows progress, not guesses or tokens. Travle hint persists and halves remaining points exactly once',async()=>{
  const {call,db}=fixture();
  const {quiz:{code:c}}=await call('create',{counts:{flagg:1,travle:1}},'a',201);
  const deck=JSON.parse(db.prepare('SELECT deck FROM monster_quiz WHERE code=?').get(c).deck);
  const team=await call(c+'/start',{nickname:'Reiselaget'},'b');
  await call(c+'/start',{nickname:'Fjellaget'},'c');
  await call(c+'/answer',{index:0,answer:deck[0].secret.correctIndex},'b');
  const get=()=>call(c+'/scores?live=1');
  assert.equal((await call(c+'/scores')).playing,undefined);
  const live=await get(),me=live.playing.find(r=>r.player===team.player);
  assert.equal(live.active,2);
  assert.deepEqual(Object.keys(me).sort(),['elapsed','idx','nickname','player','score','splits']);
  assert.equal(me.idx,1);
  assert.deepEqual(me.splits,{flagg:100});
  const hint=await call(c+'/hint',{index:1},'b');
  assert.equal(hint.hintUsed,true);
  assert.deepEqual(await call(c+'/hint',{index:1},'b'),hint);
  assert.equal((await call(c+'/status',{},'b')).hintUsed,true);
  const path=deck[1].secret.path;
  const {default:{graph}}=await import('../services/geography-scores/monster-puzzles.json',{with:{type:'json'}});
  const extra=Object.keys(graph).find(n=>!path.includes(n));
  const answer=[extra,...path.slice(1,-1)];
  const result=await call(c+'/answer',{index:1,answer,hintUsed:false},'b');
  assert.equal(result.last.points,44);
  const after=await get();
  assert.equal(after.active,1);
  assert.equal(after.rows[0].score,144);
  assert.equal(after.playing[0].idx,0);
  await call(c+'/answer',{index:0,skip:true},'c');
  assert.equal((await call(c+'/answer',{index:1,answer},'c')).last.points,88);
  assert.equal((await get()).playing.length,0);
 });
}

test('Worldle skips tiny islands without changing country indexes or saved answers',async()=>{
 const {data}=await import('../services/geography-scores/rules.mjs');
 const maps=await import('../services/geography-scores/monster-maps.mjs');
 const skip=new Set('ag bb bh bs cv dm fj fm gd ki km kn lc mh mt mu mv nr pw sb sc sg st to tv vc vu ws'.split(' '));
 const expected=data.countries.filter(c=>!skip.has(c.flagCode));
 // Draw every eligible country as the first item of an ordinary round.
 for(const [i,{country}] of expected.entries()){
  const {deck}=buildDeck({worldle:1},()=>(i+.5)/expected.length);
  const q=deck[0];
  assert.equal(q.secret,country);
  assert.equal(data.countries[q.public.index].country,country);
  assert.equal(maps.grade('worldle',q,[country]).points,100);
 }
 assert.equal(maps.grade('worldle',{secret:'Mikronesia'},['Mikronesia']).points,100);
 assert.equal(maps.grade('worldle',{secret:'Norge'},['Mikronesia','Norge']).points,80);
});

test('Kart draws the map separately for every target and uses the same geometry for grading',async()=>{
 const engine=await import('../services/geography-scores/monster-maps.mjs');
 const hits=new Map();
 let seed=283;
 const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 for(let i=0;i<200;i++){
  const {deck}=buildDeck({kart:30},random);
  const seen=new Set();
  for(const q of deck){
   const {name,region}=q.public;
   assert.ok(name);assert.ok(region);
   assert.equal(engine.grade('kart',q,[name]).points,100);
   assert.equal(seen.has(region+'|'+name),false);
   seen.add(region+'|'+name);
   hits.set(region,(hits.get(region)||0)+1);
  }
 }
 assert.deepEqual([...hits.keys()].sort(),'europe asia northAmerica southAmerica africa oceania statle fylker bydeler rivers mountains lakes seas'.split(' ').sort());
 assert.ok([...hits.values()].every(n=>n>350 && n<570));
});


if(process.env.MONSTER_PREVIEW!=='1'){
 test('GeoGrid fixes all nine cells, accepts any three different ones and keeps the board on resume', async()=>{
  const {db,call}=fixture(),settings={counts:{...counts,geogrid:1}};
  const quiz=(await call('create',settings,'d',201)).quiz;
  assert.ok(quiz.created>0);
  assert.equal(quiz.created,(await call(quiz.code)).quiz.created);
  assert.deepEqual(quiz.layout.map(b=>b.mode),'flagg hovedsteder kart mapwiz steder worldle tradle travle geogrid'.split(' '));
  assert.deepEqual(buildDeck({flagg:1,steder:2,kart:1}).layout.map(b=>b.mode),['flagg','steder','kart']);
  const grid=JSON.parse(db.prepare('SELECT deck FROM monster_quiz WHERE code=?').get(quiz.code).deck).at(-1);
  const c=(await call('create',{counts:{geogrid:1}},'e',201)).quiz.code;
  const a=await call(c+'/start',{nickname:'A'},'1'),b=await call(c+'/start',{nickname:'B'},'2');
  assert.deepEqual(a.next,b.next);
  const q=a.next.question;
  assert.ok(grid.public.max>0&&q.max>0);
  const {pool:names}=await import('../assets/geography/quiz-assets/geogrid-rules.js');
  const answer=[];
  for(const i of [8,1,4]){
   const mask=1<<Math.floor(i/3)|8<<(i%3);
   const ids=names.filter((_,k)=>(q.profile[k]&mask)===mask);
   assert.ok(ids.length>=3);
   answer.push([i,ids.find(n=>!answer.some(([,used])=>n===used))]);
  }
  for(const bad of [answer.slice(0,2),[answer[0],answer[0],answer[2]],[[9,'Norge'],...answer],answer.concat([answer[0]])])
    await call(c+'/answer',{index:0,answer:bad},'1',400);
  assert.deepEqual((await call(c+'/status',{},'1')).next,a.next);
  const result=await call(c+'/answer',{index:0,answer},'1');
  assert.ok(result.finished && result.score>0 && result.score<=100);
  const rows=(await call(c+'/scores')).rows;
  assert.equal(rows[0].splits.geogrid,result.score);
  const max=buildDeck(Object.fromEntries([...Object.keys(counts),'geogrid'].map(m=>[m,30]))).deck;
  assert.equal(max.length,270);
  assert.ok(Buffer.byteLength(JSON.stringify(max))<1800000);
 });
 test('Retired Globle stays playable on existing codes only',async()=>{
  const {db,call}=fixture();
  await call('create',{counts:{globle:1}},'a',400);
  await call('create',{counts:{flagg:1,globle:1}},'a',400);
  const {quiz:{code}}=await call('create',{counts:{tradle:1}},'b',201);
  const puzzles=await import('../services/geography-scores/monster-puzzles.mjs');
  const old={mode:'globle',...puzzles.generate('globle',1,Math.random)[0]};
  db.prepare('UPDATE monster_quiz SET layout=?,deck=? WHERE code=?')
    .run(JSON.stringify([{mode:'globle',count:1}]),JSON.stringify([old]),code);
  const game=await call(code+'/start',{nickname:'Tidligere quiz'},'c');
  assert.equal(game.next.mode,'globle');
  assert.equal((await call(code+'/answer',{index:0,answer:[old.secret.target]},'c')).score,100);
  assert.deepEqual((await call(code+'/scores')).rows[0].splits,{globle:100});
 });

 test('GeoGrid hints pin the prior moves, only reduce new scores, and reset at the next board', async()=>{
  const {call}=fixture();
  const {pool,candidates,cellPoints}=await import('../assets/geography/quiz-assets/geogrid-rules.js');
  const {quiz:{code}}=await call('create',{counts:{geogrid:2}},'a',201);
  const start=async token=>(await call(code+'/start',{nickname:'Lag '+token},token)).next.question;
  const q=await start('b'),cells=candidates(q.profile);
  assert.equal(q.hintsEnabled,true);
  const ids=[];
  for(const i of [0,1,2])ids.push(cells[i].find(id=>!ids.includes(id)));
  const answers=ids.map((id,i)=>[i,pool[id]]);
  const wrong=[1,pool.find((_,id)=>!ids.includes(id)&&!cells[1].includes(id))];
  const moves=[answers[0],wrong,...answers.slice(1)];
  const values=ids.map((id,i)=>cellPoints(q,cells[i],id)-(i===1?10:0));
  const hint=(token,moves,status=200)=>call(code+'/hint',{index:0,moves},token,status);
  for(const bad of [null,[[9,'Norge']],answers,[answers[0],answers[0]],Array(21).fill(wrong)])
    await hint('b',bad,400);
  for(const [token,cut] of [['b',2],['c',0],['d',3],['e',4]]){
    assert.deepEqual(await start(token),q);
    if(cut<4){
      const prefix=moves.slice(0,cut);
      const hinted=await hint(token,prefix);
      assert.deepEqual(hinted.next.question.hintMoves,prefix);
      assert.deepEqual((await hint(token,moves.slice(0,1))).next,hinted.next);
      assert.deepEqual((await call(code+'/status',{},token)).next,hinted.next);
      if(cut)await call(code+'/answer',{index:0,answer:answers},token,409);
    }
    const raw=values.reduce((sum,p,i)=>sum+([0,2,3][i]<cut?p:Math.round(p/2)),0);
    const input={index:0,answer:moves,hintUsed:false,hintMoves:moves};
    const state=await call(code+'/answer',input,token);
    assert.equal(state.score,Math.round(100*raw/q.max));
    assert.equal(state.last.feedback,'Tre riktige · '+raw+' av '+q.max+' brettpoeng.');
    assert.equal(state.next.question.hintMoves,undefined);
    assert.equal(state.hintUsed,undefined);
    assert.deepEqual(await call(code+'/answer',input,token),state);
    await call(code+'/answer',{index:1,skip:true},token);
  }
  const {rows}=await call(code+'/scores');
  assert.equal(rows.length,4);
  assert.ok(rows.every(r=>r.score===r.splits.geogrid));
  assert.equal(rows[0].nickname,'Lag e');
  assert.equal(rows.at(-1).nickname,'Lag c');
 });
 test('Standalone place choices match their type on pre-JB and current clients',async()=>{
  const {data,create}=await import('../services/geography-scores/rules.mjs');
  for(const [contentVersion,{items,groups}] of [[undefined,globalThis.OnlyFagPlaces.prepare(data.places)],[4,jbBank]]){
   assert.equal(items.length,new Set(items.map(t=>t.place)).size);
   for(const group of groups.values()){
    assert.ok(group.length>=6);
    assert.equal(group.length,new Set(group.map(t=>t.explanation)).size);
    for(const t of group) assert.ok(!t.explanation.toLowerCase().includes(t.place.toLowerCase()),t.id);
   }
   const byId=new Map(items.map(t=>[t.id,t]));
   for(const variant of ['place-desc-mc','desc-place-mc']){
    const s=create({game:'places',variant,contentVersion},Date.now());
    for(const step of s.plan){
     assert.equal(step.options.length,6);
     assert.ok(step.options.includes(step.target));
     assert.ok(step.options.every(id=>byId.get(id).group===byId.get(step.target).group));
    }
   }
  }
 });
 test('Geokampen draws only JB places and peers, with one Norway slot per 13 questions',()=>{
  const {items,groups}=jbBank;
  for(let i=0;i<150;i++){
   const deck=buildDeck({steder:30}).deck;
   const chosen=deck.map(q=>{
    assert.equal(q.public.kind,'places');
    const match=items.find(t=>t.explanation===q.public.title);
    assert.ok(match);
    assert.equal(q.public.options[q.secret.correctIndex],match.place);
    assert.equal(new Set(q.public.options).size,6);
    assert.ok(q.public.options.every(label=>groups.get(match.group).some(t=>t.place===label)));
    return match;
   });
   assert.equal(new Set(chosen).size,30);
   for(let j=0;j<=17;j++)assert.equal(chosen.slice(j,j+13).filter(t=>t.topic==='Norge').length,1);
  }
 });
 test('Geokampen flags and capitals have four eligible, distinct JB options in both directions',()=>{
  const flags=jbBank.targets.filter(t=>t.type==='flags'&&t.country.hasFlag);
  const codeByName=new Map(flags.map(t=>[t.place,t.country.flagCode]));
  const codes=new Set(codeByName.values());
  const cities=jbBank.targets.filter(t=>t.type==='capitals'&&t.place!==t.country.country&&
   !['gq','id','il','ps','nr'].includes(t.country.flagCode));
  const countryByCity=new Map(cities.map(t=>[t.place,t.country.country]));
  const countries=new Set(countryByCity.values());
  const kinds=new Set(), flagTargets=new Set();
  let seed=1786;
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  for(let i=0;i<32;i++){
   const seen={flagg:new Set(),hovedsteder:new Set()};
   for(const {public:q,secret,mode} of buildDeck({flagg:30,hovedsteder:30},random).deck){
    kinds.add(q.kind);
    const answer=q.options[secret.correctIndex];
    assert.equal(new Set(q.options).size,4);
    assert.equal(q.options.length,4);
    if(q.flag)assert.ok(codes.has(q.flag));
    let country;
    if(mode==='flagg'){
     country=q.kind==='flag'?answer:q.title;
     flagTargets.add(country);
     const choices=q.kind==='flag'?q.options.map(name=>codeByName.get(name)):q.options;
     assert.ok(choices.every(code=>codes.has(code)));
     assert.equal(codeByName.get(country),q.kind==='flag'?q.flag:answer);
     for(const pair of [['ro','td'],['id','mc'],['lu','nl'],['ie','ci']]){
      assert.ok(!pair.every(code=>choices.includes(code)));
     }
    }else{
     country=q.kind==='capital'?answer:q.title;
     const city=q.kind==='capital'?q.title:answer;
     assert.equal(countryByCity.get(city),country);
     assert.ok(q.options.every(value=>q.kind==='capital'?countries.has(value):countryByCity.has(value)));
     if(q.kind==='country')assert.equal(q.options.filter(value=>countryByCity.get(value)===country).length,1);
    }
    assert.ok(!seen[mode].has(country),country);
    seen[mode].add(country);
   }
  }
  assert.deepEqual(kinds,new Set(['flag','flag-options','country','capital']));
  assert.ok(flagTargets.has('Australia')&&flagTargets.has('New Zealand'));
 });
}


if(process.env.MONSTER_PREVIEW!=='1'){
 test('Existing codes show a clue and names without moving the correct choice',async()=>{
  const {call,db}=fixture();
  const {quiz}=await call('create',{counts:{steder:1}},'a',201);
  const {data}=await import('../services/geography-scores/rules.mjs');
  const {items}=globalThis.OnlyFagPlaces.prepare(data.places);
  const rivers=items.filter(t=>t.group==='elver').slice(0,6);
  const original={kind:'descriptions',topic:'Elver',title:rivers[3].place,
   options:rivers.map(t=>t.explanation),prompt:'Hvilken beskrivelse passer?'};
  const deck=JSON.stringify([{mode:'steder',public:original,secret:{correctIndex:3,feedback:'OK'}}]);
  db.prepare('UPDATE monster_quiz SET deck=? WHERE code=?').run(deck,quiz.code);
  const {next}=await call(quiz.code+'/start',{nickname:'Lag'},'b');
  assert.deepEqual(next.question,{kind:'places',topic:'Elver',title:rivers[3].explanation,
   prompt:'Hvilket sted passer til beskrivelsen?',options:rivers.map(t=>t.place)});
  const result=await call(quiz.code+'/answer',{index:0,answer:3},'b');
  assert.equal(result.score,100);
  assert.equal(db.prepare('SELECT deck FROM monster_quiz WHERE code=?').get(quiz.code).deck,deck);
 });
 test('Geokampen reads JB once per new eligible code and freezes the complete draw',async t=>{
  const {call,db}=fixture();
  t.after(()=>db.close());
  const easyFlags=['Australia','New Zealand','Salomonøyene','Norge','Brasil'];
  const easyCapitals=['Berlin','Paris','Madrid','Roma','London'];
  const easy=t=>t.type==='flags'?easyFlags.includes(t.place):
   t.type==='capitals'?easyCapitals.includes(t.place):t.type==='cities'||t.topic==='Norge';
  let values=jbBank.targets.map(t=>easy(t)?0:1+t.index%2).join('');
  let revision=10;
  const reads=[];
  fetch.mock.mockImplementation(async url=>{
   reads.push(url);
   return Response.json({values,revision});
  });
  const deck=code=>JSON.parse(db.prepare('SELECT deck FROM monster_quiz WHERE code=?').get(code).deck);
  await call('create',{counts:{kart:1,steder:0,worldle:1}},'a',201);
  assert.equal(reads.length,0);
  for(const [i,mode] of ['steder','flagg','hovedsteder','mapwiz'].entries()){
   await call('create',{counts:{[mode]:1}},String(i),201);
   assert.equal(reads.length,i+1);
  }
  const spec={counts:{mapwiz:4,steder:5,flagg:5,hovedsteder:5}};
  const {quiz}=await call('create',spec,'b',201);
  assert.equal(reads.length,5);
  assert.ok(reads.every(url=>url==='https://onlyfag.no/stat/mapwiz-levels?v=5'));
  const saved=deck(quiz.code);
  const answers=(deck,mode)=>deck.filter(q=>q.mode===mode).map(q=>q.secret.feedback);
  assert.deepEqual(new Set(answers(saved,'flagg')),new Set(easyFlags));
  assert.deepEqual(new Set(answers(saved,'hovedsteder').map(s=>s.split(' · ')[1])),new Set(easyCapitals));
  for(const {public:q} of saved.filter(q=>q.mode==='steder')){
   const row=jbBank.items.find(t=>t.explanation===q.title);
   assert.ok(row.type==='cities'||row.topic==='Norge');
  }
  values=values.replaceAll('0','x').replaceAll('1','0').replaceAll('x','1');
  revision++;
  await call('create',spec,'b',201);
  await call(quiz.code+'/start',{nickname:'Gamle spørsmål'},'c');
  assert.equal(reads.length,5);
  assert.deepEqual(deck(quiz.code),saved);
  const newer=await call('create',spec,'d',201);
  assert.equal(reads.length,6);
  const changed=deck(newer.quiz.code);
  assert.ok(answers(changed,'flagg').every(name=>!easyFlags.includes(name)));
  assert.ok(answers(changed,'hovedsteder').every(s=>!easyCapitals.includes(s.split(' · ')[1])));
 });
 test('Street View follows places and precedes Worldle for all presets and custom games',()=>{
  const names='flagg hovedsteder kart mapwiz steder streetview worldle tradle travle geogrid'.split(' ');
  const simple=buildDeck(Object.fromEntries(names.map(m=>[m,1])));
  assert.deepEqual(simple.layout,names.map(mode=>({mode,count:1})));
  assert.deepEqual(simple.deck.map(q=>q.mode),names);
  for(const n of [1,2,6]){
   const {deck,layout}=buildDeck(Object.fromEntries(names.map((m,i)=>[m,i<6?5*n:n])));
   assert.deepEqual(layout.map(q=>q.mode),names);
   assert.equal(deck.length,34*n);
   const photos=deck.filter(q=>q.mode==='streetview');
   assert.equal(photos.length,5*n);
   assert.equal(new Set(photos.map(q=>q.secret.country)).size,5*n);
   assert.ok(photos.every(q=>Object.keys(q.public).sort().join()==='key,yaw' && Number.isFinite(q.public.yaw)));
  }
  const custom=buildDeck({worldle:1,streetview:2,steder:1,tradle:1});
  assert.deepEqual(custom.layout.map(q=>q.mode),['steder','streetview','worldle','tradle']);
  assert.throws(()=>buildDeck({streetview:31}),/invalid_config/);
  assert.equal(buildDeck({streetview:0,flagg:1}).deck.length,1);
  const max=buildDeck(Object.fromEntries(names.map(m=>[m,30])));
  assert.equal(max.deck.length,300);
  assert.ok(Buffer.byteLength(JSON.stringify(max.deck))<1800000);
 });

 test('Street View is fixed for all players, scored on the server and included in live and final scores',async()=>{
  const {call,db}=fixture();
  const input={counts:{streetview:5}};
  const {quiz}=await call('create',input,'a',201);
  assert.deepEqual((await call('create',input,'a',201)).quiz,quiz);
  const code=quiz.code;
  const deck=JSON.parse(db.prepare('SELECT deck FROM monster_quiz WHERE code=?').get(code).deck);
  let a=await call(code+'/start',{nickname:'Bylaget'},'b');
  let b=await call(code+'/start',{nickname:'Fjellaget'},'c');
  for(const answer of [null,{},[0,0],{lat:'5',lon:0},{lat:91,lon:11},{lat:5,lon:-181}]){
   await call(code+'/answer',{index:0,answer},'b',400);
  }
  for(let index=0;index<deck.length;index++){
   assert.deepEqual(a.next,b.next);
   assert.deepEqual(a.next.question,deck[index].public);
   assert.deepEqual((await call(code+'/status',{},'b')).next,a.next);
   const {lat,lon,city}=deck[index].secret;
   const input={index,answer:{lat,lon}};
   a=await call(code+'/answer',input,'b');
   assert.deepEqual(await call(code+'/answer',input,'b'),a);
   assert.equal(a.last.points,100);
   assert.equal(a.last.km,0);
   assert.ok(a.last.feedback.includes(city));
   b=await call(code+'/answer',{index,skip:index>0,answer:{lat:-lat,lon:lon>0?lon-180:lon+180,points:100}},'c');
   assert.equal(b.last.points,0);
   assert.equal(b.last.city,city);
   if(!index){
    const {playing}=await call(code+'/scores?live=1');
    assert.equal(playing.length,2);
    assert.equal(playing.find(p=>p.player===a.player).splits.streetview,100);
   }
  }
  const {rows,active}=await call(code+'/scores');
  assert.equal(active,0);
  assert.deepEqual(rows.map(p=>[p.score,p.splits.streetview]),[[500,500],[0,0]]);
 });
}

