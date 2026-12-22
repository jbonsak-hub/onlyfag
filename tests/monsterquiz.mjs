import {DatabaseSync} from 'node:sqlite';
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {test} from 'node:test';
import worker from '../services/geography-scores/worker.mjs';
import {buildDeck} from '../services/geography-scores/monster.mjs';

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
const counts=Object.fromEntries('flagg hovedsteder kart mapwiz worldle tradle globle travle steder'.split(' ').map(m=>[m,1]));
if(process.env.MONSTER_PREVIEW!=='1'){
test('One code pins all nine tasks and option orders, across devices, refresh and retries',async()=>{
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
   ['kart','worldle'].includes(q.mode)?[q.secret]:['globle','tradle'].includes(q.mode)?[q.secret.target]:
   q.mode==='travle'?q.secret.path.slice(1,-1):[]);
  one=await call(c+'/answer',{index,answer},'c');
  assert.equal(one.last.points,100);
  two=await call(c+'/answer',{index,skip:true,points:100},'d');
  assert.deepEqual(await call(c+'/answer',{index,answer},'d'),two);
 }
 const {rows,active}=await call(c+'/scores');
 assert.equal(rows.length,2);assert.equal(rows[0].score,900);assert.equal(rows[1].score,0);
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
 assert.equal(buildDeck(max).deck.length,270);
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
  assert.deepEqual(quiz.layout.map(b=>b.mode),'flagg hovedsteder kart mapwiz steder worldle tradle globle travle geogrid'.split(' '));
  assert.deepEqual(buildDeck({flagg:1,steder:2,kart:1}).layout.map(b=>b.mode),['flagg','steder','kart']);
  const grid=JSON.parse(db.prepare('SELECT deck FROM monster_quiz WHERE code=?').get(quiz.code).deck).at(-1);
  const c=(await call('create',{counts:{geogrid:1}},'e',201)).quiz.code;
  const a=await call(c+'/start',{nickname:'A'},'1'),b=await call(c+'/start',{nickname:'B'},'2');
  assert.deepEqual(a.next,b.next);
  const q=a.next.question;
  assert.ok(grid.public.max>0&&q.max>0);
  const src=fs.readFileSync(new URL('../geokampen/grid.js',import.meta.url),'utf8');
  const names=JSON.parse(src.match(/^const pool=(.+);/m)[1]);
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
  assert.equal(max.length,300);
  assert.ok(Buffer.byteLength(JSON.stringify(max))<1800000);
 });
 test('All place choices match their type, with only one Norway slot per 13 questions',async()=>{
  const {data,create}=await import('../services/geography-scores/rules.mjs');
  const {items,groups}=globalThis.OnlyFagPlaces.prepare(data.places);
  assert.equal(items.length,new Set(items.map(t=>t.place)).size);
  for(const group of groups.values()){
   assert.ok(group.length>=6);
   assert.equal(group.length,new Set(group.map(t=>t.explanation)).size);
   for(const t of group) assert.ok(!t.explanation.toLowerCase().includes(t.place.toLowerCase()),t.id);
  }
  const byId=new Map(items.map(t=>[t.id,t]));
  for(const variant of ['place-desc-mc','desc-place-mc']){
   const s=create({game:'places',variant},Date.now());
   for(const step of s.plan){
    assert.equal(step.options.length,6);
    assert.ok(step.options.includes(step.target));
    assert.ok(step.options.every(id=>byId.get(id).group===byId.get(step.target).group));
   }
  }
  for(let i=0;i<150;i++){
   const deck=buildDeck({steder:30}).deck;
   const chosen=deck.map(q=>{
    const text=q.public.options[q.secret.correctIndex],f=q.public.kind==='places'?'place':'explanation';
    const match=items.find(t=>t[f]===text);
    assert.equal(q.public.options.length,6);
    assert.ok(q.public.options.every(label=>groups.get(match.group).some(t=>t[f]===label)));
    return match;
   });
   assert.equal(new Set(chosen).size,30);
   for(let j=0;j<=17;j++)assert.equal(chosen.slice(j,j+13).filter(t=>t.topic==='Norge').length,1);
  }
 });
}

