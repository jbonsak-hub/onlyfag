// Run with node --test tests/mapwiz-live.mjs (Node 22.13+). Local SQLite and mock HTTP only.
import {DatabaseSync} from 'node:sqlite';
import {readFileSync} from 'node:fs';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import worker from '../services/geography-scores/worker.mjs';
import seed from '../assets/geography/mapwiz-levels.json' with {type:'json'};
import {data,defaultLevels,readMapWizLevels,splitLevels} from '../services/geography-scores/mapwiz-live.mjs';
import {create,board} from '../services/geography-scores/rules.mjs';

const config={game:'mapwiz',difficulties:['easy'],contentVersion:3,map:'world'};
const keys=['easy','medium','hard'];
const stateID=id=>JSON.parse(id)[0]==='states';
const stateOnly=seed.ids.map((id,i)=>stateID(id)?0:1+(i%2)).join('');
function database(t){
 const db=new DatabaseSync(':memory:');
 t.after(()=>db.close());
 db.exec(readFileSync(new URL('../services/geography-scores/schema.sql',import.meta.url),'utf8'));
 const query=(sql,args=[])=>({
   bind(...values){return query(sql,values)},
   async first(){return db.prepare(sql).get(...args)||null},
   async all(){return {results:db.prepare(sql).all(...args)}},
   async run(){return {meta:{changes:Number(db.prepare(sql).run(...args).changes)}}},
   async execute(){return /^SELECT /.test(sql)?this.all():this.run()}
 });
 const DB={prepare:sql=>query(sql),batch:async statements=>{
   db.exec('BEGIN');
   try{const result=[];for(const s of statements)result.push(await s.execute());db.exec('COMMIT');return result}
   catch(e){db.exec('ROLLBACK');throw e}
 }};
 async function call(path,body,token){
   const req=new Request('https://example.org'+path,{method:body?'POST':'GET',headers:{Origin:'https://onlyfag.no',...(token?{Authorization:'Bearer '+token}:{})},body:body?JSON.stringify(body):undefined});
   const res=await worker.fetch(req,{DB,RATE_SECRET:'local-test'}),value=await res.json();
   assert.ok(res.ok,path+' '+res.status+' '+JSON.stringify(value).slice(0,200));return value;
 }
 return {db,call};
}
function mockLevels(t,values,revision){
 const get=t.mock.method(globalThis,'fetch',async()=>Response.json({revision,values}));
 const write=next=>{values=next;revision++};
 return {write,get};
}

test('The default contains all 50 states once and keeps v1/v2 target IDs and ranking keys',()=>{
 assert.equal(seed.ids.length,842);assert.equal(new Set(seed.ids).size,842);
 const points=seed.ids.map(id=>JSON.parse(id));
 const old=points.filter(([k,n])=>k==='regions'&&['Florida','Alaska'].includes(n)||k==='islands'&&n==='Hawaii');
 assert.equal(old.length,3);assert.equal(data.mapwiz.states.length,47);
 const all=[...old,...points.filter(([k])=>k==='states')];
 assert.deepEqual(all.map(([,n])=>n.replace(/^Delstaten /,'')).sort(),data.statle.slice().sort());
 for(const [,name,lat,lon] of all)assert.ok(Number.isFinite(lat)&&Number.isFinite(lon),name);
 for(const [i,id] of seed.ids.entries())assert.ok(data.mapwizDifficulties[keys[+seed.values[i]]].includes(id),id);
 for(const key of keys){
   const current={...config,difficulties:[key]};
   for(const v of [undefined,2]){
     const previous={...current,contentVersion:v};assert.equal(board(previous),board(current));
     for(let i=0;i<15;i++)assert.ok(!create(previous,0).targets.some(stateID));
   }
 }
});

test('Only anonymous GET to the fixed URL. Bad HTTP, JSON, invalid settings and timeouts keep working.',async t=>{
 const get=t.mock.method(globalThis,'fetch',async()=>new Response(null,{status:404}));
 assert.equal(await readMapWizLevels(),defaultLevels);
 const [url,options]=get.mock.calls[0].arguments;
 assert.equal(url,'https://onlyfag.no/stat/mapwiz-levels');
 assert.deepEqual(options,{method:'GET',cache:'no-store',redirect:'error',signal:options.signal});
 get.mock.mockImplementation(async()=>Response.json({revision:1,values:stateOnly}));
 assert.equal(await readMapWizLevels(),stateOnly);
 for(const bad of [
  async()=>new Response(null,{status:503}),
  async()=>new Response('not JSON'),
  async()=>{throw Error('offline')},
  ...['0','0'.repeat(seed.ids.length),'x'.repeat(seed.ids.length),null].map(values=>async()=>Response.json({revision:2,values})),
  async()=>Response.json({revision:-1,values:defaultLevels}),
  async(_,opt)=>new Promise((resolve,reject)=>opt.signal.addEventListener('abort',()=>reject(opt.signal.reason)))
 ]){
  get.mock.mockImplementation(bad);
  assert.equal(await readMapWizLevels(),stateOnly);
 }
 assert.equal(get.mock.calls.at(-1).arguments[1].signal.aborted,true);
});

test('Two concurrent /session calls use their own settings. A subsequent change preserves existing questions.',async t=>{
 const a=database(t),b=database(t);
 let release,started;
 const ready=new Promise(resolve=>{started=resolve});
 const pause=new Promise(resolve=>{release=resolve});
 const noStates=stateOnly.replaceAll('0','x').replaceAll('1','0').replaceAll('x','1');
 const get=t.mock.method(globalThis,'fetch',async()=>Response.json({revision:3,values:noStates}));
 get.mock.mockImplementationOnce(async()=>{started();await pause;return Response.json({revision:2,values:stateOnly})});
 const first=a.call('/session',config);
 await ready;
 const two=await b.call('/session',config);
 release();
 const one=await first;
 assert.ok(one.targets.every(stateID));assert.ok(!two.targets.some(stateID));
 get.mock.mockImplementationOnce(async()=>new Response(null,{status:404}));
 assert.ok(!(await a.call('/session',config)).targets.some(stateID));
 get.mock.mockImplementation(async()=>Response.json({revision:4,values:defaultLevels}));
 for(let i=0;i<10;i++){
  const q=one.questions[i],[,,lat,lon]=JSON.parse(q.target);
  const answer=await a.call('/answer',{question:q.id,lat,lon,requestId:crypto.randomUUID()},one.token);
  assert.equal(answer.feedback.base,100);assert.equal(answer.complete,i===9);
  if(i<9)await a.call('/next',{requestId:crypto.randomUUID()},one.token);
 }
 assert.equal(get.mock.callCount(),3);
 const changed=await a.call('/session',config);
 assert.ok(changed.targets.every(id=>data.mapwizDifficulties.easy.includes(id)));
});

test('Geokampen picks from current levels only at creation and saves the shared deck',async t=>{
 const {call,db}=database(t),{write,get}=mockLevels(t,stateOnly,5);
 const token='a'.repeat(64),input={counts:{mapwiz:30}};
 const {quiz}=await call('/monster/create',input,token);
 const stored=()=>db.prepare('SELECT deck FROM monster_quiz WHERE code=?').get(quiz.code).deck;
 const first=stored(),deck=JSON.parse(first);
 assert.equal(deck.length,30);
 deck.forEach(({public:q},i)=>assert.equal(q.category==='states',i<5||(i-5)%3===0));
 write(defaultLevels);
 const again=await call('/monster/create',input,token);
 assert.equal(again.quiz.code,quiz.code);assert.equal(stored(),first);
 assert.equal(get.mock.callCount(),1);
 const next=await call('/monster/create',input,'b'.repeat(64));
 const fresh=JSON.parse(db.prepare('SELECT deck FROM monster_quiz WHERE code=?').get(next.quiz.code).deck);
 for(const {public:q,secret:s} of fresh){
   const id=JSON.stringify([q.category,q.name,s.lat,s.lon]);
   assert.ok(data.mapwizDifficulties[{Normal:'easy',Vanskelig:'medium','Hjerterå':'hard'}[q.level]].includes(id));
 }
});

test('Quizlab catalog and new sessions follow edits, but an existing session keeps its pool through refills',async t=>{
 const {call}=database(t),{write,get}=mockLevels(t,stateOnly,7);
 const quiz={slug:'quizstate',title:'Delstater',mode:'fixed',questionCount:50,categories:[{id:'mapwiz',difficulty:'easy'}]};
 await call('/quizlab/quizzes',quiz);
 let session=await call('/quizlab/quizzes/quizstate/sessions',{});
 const token=session.token;
 const catalog=await call('/quizlab/catalog');
 const map=catalog.modules.find(m=>m.id==='mapwiz');
 assert.equal(map.poolSize,842);assert.equal(catalog.categories.find(c=>c.id==='mapwiz').count,842);
 assert.deepEqual(map.difficulties.map(d=>d.count),Object.values(splitLevels(stateOnly)).map(v=>v.length));
 write(stateOnly.replaceAll('0','x').replaceAll('1','0').replaceAll('x','1'));
 const newer=await call('/quizlab/quizzes/quizstate/sessions',{});
 assert.ok(!newer.question.targetName.startsWith('Delstaten '));
 for(let i=0;i<50;i++){
   assert.match(session.question.targetName,/^Delstaten /);
   const location=data.mapwiz.states.find(t=>t.name===session.question.targetName);
   session=await call('/quizlab/answer',{requestId:crypto.randomUUID(),question:session.question.id,lat:location.lat,lon:location.lon},token);
 }
 assert.equal(session.correct,50);assert.ok(session.complete);
 assert.equal(get.mock.callCount(),2);
});
