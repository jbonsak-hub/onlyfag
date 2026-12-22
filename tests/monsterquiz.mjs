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
 for(const counts of [{},{geoguessr:1},{geogrid:1},{jeopardy:1},{land:1},{flagg:-1},{steder:31},{kart:1.5}])await call('create',{counts},'c',400);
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

