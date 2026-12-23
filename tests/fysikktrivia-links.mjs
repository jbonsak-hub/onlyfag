import {test} from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {sequence} from '../data/fysikk2/trivia-v1.js';
import worker from '../services/geography-scores/worker.mjs';

const setup=()=>{
  const db=new DatabaseSync(':memory:');
  db.exec('CREATE TABLE request_limits (bucket TEXT PRIMARY KEY,count INTEGER,expires_at INTEGER)');
  const bind=(sql,params=[])=>({
    bind:(...args)=>bind(sql,args),
    first:async()=>db.prepare(sql).get(...params)||null,
    run:async()=>({meta:db.prepare(sql).run(...params)})
  });
  const env={DB:{prepare:sql=>bind(sql)},RATE_SECRET:'local-test'};
  return async (path,body,status=body?201:200)=>{
    const r=await worker.fetch(new Request('https://worker/physics-trivia/'+path,{
      method:body?'POST':'GET',headers:{Origin:'https://onlyfag.no'},body:body?JSON.stringify(body):undefined
    }),env);
    const data=await r.json();
    assert.equal(r.status,status,JSON.stringify(data));
    return data;
  };
};
const seed=42,selected=['elements','constants','greek'];
const choices=n=>{
  const next=sequence(selected,seed);
  return Array.from({length:n+1},(_,i)=>{
    const q=next();
    return (q.options.indexOf(q.answer)+(i===n?1:0))%4;
  }).join('');
};

test('Trivia links are immutable, repeatable and keep both the first and latest scores',async()=>{
  const call=setup();
  const body={version:1,seed,selected,answers:choices(7),target:2000};
  const original=await call('create',body);
  assert.match(original.code,/^F[23456789A-HJ-NP-Z]{5}$/);
  assert.deepEqual(original,{version:1,code:original.code,seed,selected,target:7,original:7});
  assert.deepEqual(await call('create',body),original);
  const forward=(parent,n,status)=>call('create',{version:1,parent,answers:choices(n),selected:['values'],seed:112},status);
  await forward(original.code,7,400);
  await forward(original.code,6,400);
  const second=await forward(original.code,10);
  const third=await forward(second.code,14);
  assert.equal(new Set([original.code,second.code,third.code]).size,3);
  assert.equal(third.target,14);
  assert.equal(third.original,7);
  for(const record of [original,second,third]){
    const saved=await call(record.code);
    assert.deepEqual(saved,record);
    assert.deepEqual(saved.selected,selected);
    assert.equal(saved.seed,seed);
  }
});
test('A first miss, invalid codes, changed answer history and invalid challenge fields',async()=>{
  const call=setup(),input={seed,selected,version:1,answers:choices(0)};
  const first=await call('create',input);
  assert.equal(first.target,0);
  const next=await call('create',{version:1,parent:first.code,answers:choices(1)});
  assert.equal(next.target,1);
  assert.equal(next.original,0);
  await call('FABCDE',null,404);
  await call('create',{...input,parent:'MXYZ23'},404);
  for(const delta of [{seed:-1},{answers:''},{answers:choices(1)+'2'},{answers:'4'},{selected:[]},{selected:['not-a-category']},{selected:['elements','elements']},{version:0}]){
    await call('create',{...input,...delta},400);
  }
});
