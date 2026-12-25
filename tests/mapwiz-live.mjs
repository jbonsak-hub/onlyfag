// Run with node --test tests/mapwiz-live.mjs (Node 22.13+). Local SQLite and mock HTTP only.
import {DatabaseSync} from 'node:sqlite';
import {readFileSync} from 'node:fs';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import worker from '../services/geography-scores/worker.mjs';
import seed from '../assets/geography/mapwiz-levels.json' with {type:'json'};
import {data,defaultLevels,readMapWizLevels,splitLevels,drawMapWiz} from '../services/geography-scores/mapwiz-live.mjs';
import {generate,grade,skip} from '../services/geography-scores/monster-maps.mjs';
import {createQuizSession,answerQuizSession} from '../services/geography-scores/quizlab-rules.mjs';
import {create,board,answer,distance} from '../services/geography-scores/rules.mjs';

const config={game:'mapwiz',difficulties:['easy'],contentVersion:4,map:'world'};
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
 assert.equal(seed.ids.length,992+Object.keys(seed.themes).length);assert.equal(new Set(seed.ids).size,seed.ids.length);
 const points=seed.ids.map(id=>JSON.parse(id));
 const old=points.filter(([k,n])=>k==='regions'&&['Florida','Alaska'].includes(n)||k==='islands'&&n==='Hawaii');
 assert.equal(old.length,3);assert.equal(data.mapwiz.states.length,47);
 const all=[...old,...points.filter(([k])=>k==='states')];
 assert.deepEqual(all.map(([,n])=>n.replace(/^Delstaten /,'')).sort(),data.statle.slice().sort());
 for(const [,name,lat,lon] of all)assert.ok(Number.isFinite(lat)&&Number.isFinite(lon),name);
 for(const [i,id] of seed.ids.entries())assert.ok(data.mapwizDifficulties[keys[+seed.values[i]]].includes(id),id);
 for(const key of keys){
   const current={...config,difficulties:[key]};
   for(const v of [undefined,2,3]){
     const previous={...current,contentVersion:v};assert.equal(board(previous),board(current));
     for(let i=0;i<15;i++){
       const ids=create(previous,0).targets;
       if(v!==3)assert.ok(!ids.some(stateID));
       assert.ok(ids.every(id=>seed.ids.indexOf(id)<842));
     }
   }
 }
});

test('Only anonymous GET to the fixed URL. Bad HTTP, JSON, invalid settings and timeouts keep working.',async t=>{
 const get=t.mock.method(globalThis,'fetch',async()=>new Response(null,{status:404}));
 assert.equal(await readMapWizLevels(),defaultLevels);
 const [url,options]=get.mock.calls[0].arguments;
 assert.equal(url,'https://onlyfag.no/stat/mapwiz-levels?v=6');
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
 assert.equal(map.poolSize,seed.ids.length);assert.equal(catalog.categories.find(c=>c.id==='mapwiz').count,seed.ids.length);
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
 assert.equal(get.mock.callCount(),3);
});

test('The 150 approved positions and their exact levels are available to v4 clients',()=>{
 const omitted=new Set([140,126,72,43,42,37,34,33,31,29]);
 const normal=new Set([1,2,3,4,5,8,11,12,19,20,26,35,36,38,45,54,55,58,59,60,61,62,63,64,65,67,69,71,74,76,77,78,81,82,85,86,89,91,98,99,107,108,109,110,111,112,113,114,115,116,118,121,122,130,131,132,137,139,141,142,143,144,145,146,147]);
 const brutal=new Set([10,17,23,28,30,32,41,93,94,96,127,157,158,159,160]);
 const expected=Array.from({length:160},(_,i)=>i+1).filter(n=>!omitted.has(n));
 const added=seed.ids.slice(842,992);
 assert.deepEqual(added.map(id=>seed.added[id].number).sort((a,b)=>a-b),expected);
 const lookup=new Map(Object.values(data.mapwiz).flat().map(t=>[t.id,t]));
 for(const [i,id] of added.entries()){
   const n=seed.added[id].number;
   assert.equal(seed.values[842+i],normal.has(n)?'0':brutal.has(n)?'2':'1',id);
   const t=lookup.get(id);
   assert.equal(JSON.stringify([t.category,t.name,t.lat,t.lon]),id);
   assert.ok(t.lat<=81&&t.lat>=-84&&Math.abs(t.lon)<=180,id);
   if(n>140)assert.ok(t.category==='flags'&&data.countries.some(c=>c.country===t.name&&c.hasFlag),id);
 }
 for(const level of keys){
  const subset=added.filter(id=>data.mapwizDifficulties[level].includes(id));
  const state=create({...config,difficulties:[level]},0,{[level]:subset});
  assert.ok(state.targets.every(id=>subset.includes(id)));
 }
});

const geo=new Map(seed.ids.map((id,i)=>[id,seed.geo[i].split(':')]));
function checkRound(ids){
 const tags=ids.map(id=>geo.get(id));
 assert.ok(tags.filter(([,country])=>country==='NO').length<=1);
 assert.ok(new Set(tags.map(([c])=>c).filter(c=>c!=='XX')).size>=4);
 const countries=tags.map(([,country])=>country).filter(Boolean);
 assert.equal(countries.length,new Set(countries).size);
}
test('Ten-question rounds and long Geokampen decks cover the world across all levels',()=>{
 let state=2710;
 const random=()=>((state=Math.imul(state,1664525)+1013904223>>>0)/4294967296);
 for(const difficulty of keys){
  const pool=data.mapwizDifficulties[difficulty];
  for(let i=0;i<100;i++)checkRound(drawMapWiz(Array(10).fill(pool),random));
  for(let i=0;i<10;i++)checkRound(create({...config,difficulties:[difficulty]},0).targets);
 }
 for(let i=0;i<100;i++){
  const ids=generate('mapwiz',30,random).map(({public:q,secret:t})=>JSON.stringify([q.category,q.name,t.lat,t.lon]));
  for(let j=0;j<30;j+=10)checkRound(ids.slice(j,j+10));
  for(let j=0;j<=17;j++)assert.ok(ids.slice(j,j+13).filter(id=>geo.get(id)[1]==='NO').length<=1);
 }
});
test('Quizlab does not cluster Norwegian targets even across batches',()=>{
 const s=createQuizSession({categories:[{id:'mapwiz',difficulty:'easy'}],mode:'fixed',questionCount:70,secondsPerQuestion:10},0);
 const all=[];
 while(!s.complete){
  all.push(s.current.answer);
  answerQuizSession(s,{question:s.current.question.id,skip:true},0);
 }
 for(let i=0;i<70;i+=10) checkRound(all.slice(i,i+10));
 for(let i=0;i<=57;i++)assert.ok(all.slice(i,i+13).filter(id=>geo.get(id)[1]==='NO').length<=1);
});
test('A v3 publication keeps its edits while saved v3 Quizlab sessions retain their old length',async t=>{
 const values=stateOnly.slice(0,842);
 mockLevels(t,values,25);
 assert.equal(await readMapWizLevels(),values+defaultLevels.slice(842));
 const s=createQuizSession({categories:[{id:'mapwiz',difficulty:'easy'}],mode:'fixed',questionCount:12,secondsPerQuestion:10},0);
 s.mapwizLevels=values;delete s.mapwizHistory;s.buckets.mapwiz=[];
 answerQuizSession(s,{question:s.current.question.id,skip:true},0);
 assert.equal(s.buckets.mapwiz.length,46);
 assert.ok(s.buckets.mapwiz.every(stateID));
});

test('The session API filters brand new IDs for v3 and returns a complete v4 plan',async t=>{
 const {call}=database(t);
 const fewOld=seed.ids.map((id,i)=>i>=842||i<14?'0':String(1+i%2)).join('');
 const {write}=mockLevels(t,fewOld,28);
 const v3=await call('/session',{...config,contentVersion:3});
 assert.ok(v3.targets.every(id=>seed.ids.indexOf(id)<14));
 write(fewOld.slice(0,14).replaceAll('0','1')+fewOld.slice(14));
 const v4=await call('/session',config);
 assert.equal(v4.questions.length,10);
 for(const q of v4.questions)assert.ok(seed.ids.indexOf(q.target)>=842,q.target);
 for(let i=0;i<10;i++){
  const q=v3.questions[i],[,,lat,lon]=JSON.parse(q.target);
  const answer=await call('/answer',{question:q.id,lat,lon,requestId:crypto.randomUUID()},v3.token);
  assert.equal(answer.feedback.base,100);
  if(i<9)await call('/next',{requestId:crypto.randomUUID()},v3.token);
 }
});

test('The v6 suffix contains only approved themes. Older clients never receive them',()=>{
 const current={...config,contentVersion:6};
 const suffix=seed.ids.slice(1093);
 assert.deepEqual(suffix.map(id=>seed.themes[id].number-323),[1,3,4,6,7,8,11,12,13,14,15,16,20,21,22,23,24,25,26,27,29,30,31,32,33,34,36,38,44,45,46]);
 assert.deepEqual([0,1,2].map(i=>seed.values.slice(1093).split(i).length-1),[13,15,3]);
 for(let i=0;i<50;i++)assert.ok(create({...config,contentVersion:5},0).targets.every(id=>!suffix.includes(id)));
 const zero=suffix.find(id=>seed.themes[id].site==='Null Island');
 const testZero=create(current,0);testZero.current.target=testZero.plan[0].target=testZero.targets[0]=zero;
 const hit=answer(testZero,{question:testZero.current.id,lat:0,lon:0},100);
 assert.equal(hit.km,0);assert.equal(hit.answer.label,seed.themes[zero].answer);
 assert.equal(board(current),board(config));
 assert.deepEqual(new Set(Object.keys(seed.themes)),new Set(seed.ids.slice(992)));
 assert.equal(Object.keys(seed.themes).length,new Set(Object.values(seed.themes).map(t=>t.number)).size);
 const numbers=new Set();
 for(const [i,id] of seed.ids.slice(992).entries()){
   const [category,prompt,lat,lon]=JSON.parse(id),theme=seed.themes[id];
   const level=seed.values[i+992];
   assert.ok((i<101?['0','1']:['0','1','2']).includes(level));
   assert.ok(data.mapwizDifficulties[keys[level]].includes(id));
   assert.doesNotMatch(prompt,/\bOL\b|Vikersund|Nessie|Nord-Sentinel|Pripjat|Port Royal|fotball-VM 2022/i);
   if(theme.number>=189&&theme.number<=194)assert.equal(theme.categoryLabel,'Fotballstadion');
   if(theme.number===274||theme.number===275)assert.equal(level,'1');
   assert.ok(theme.answer&&theme.categoryLabel&&theme.site&&theme.explanation);
   assert.ok(lat>=-84&&lat<=81&&Math.abs(lon)<=180,prompt);
   assert.equal(data.mapwiz[category].find(t=>t.id===id).answer,theme.answer);
   numbers.add(theme.number);
 }
 for(const n of [163,175,177,179,185,186,188,198,200,202,203,204,223,224,241,248,251,256])assert.ok(!numbers.has(n));
 for(let n=211;n<=240;n++)if(n<=220||n>=225&&n!==232)assert.ok(!numbers.has(n));
 for(let n=288;n<=306;n++)assert.ok(!numbers.has(n));
 for(const n of [189,190,191,192,193,194,232,254,274,275])assert.ok(numbers.has(n));
 const city=seed.ids.find(id=>seed.themes[id]?.site==='Istanbul'&&JSON.parse(id)[0]==='records');
 assert.ok(data.mapwizDifficulties.easy.includes(city));
 const records=data.mapwizDifficulties.medium.filter(id=>seed.themes[id]);
 assert.ok(records.length>=10);
 const difficult=create({...current,difficulties:['medium']},0,{medium:records});
 assert.ok(difficult.targets.every(id=>records.includes(id)));
 for(let i=0;i<50;i++)assert.ok(create(config,0).targets.every(id=>!seed.themes[id]));
 const id=seed.ids.find(id=>seed.themes[id]?.number===254);
 const s=create(current,0);s.current.target=s.plan[0].target=s.targets[0]=id;
 const r=answer(s,{question:s.current.id,lat:-84,lon:176},100);
 assert.equal(r.km,0);assert.equal(r.answer.lon,176);assert.equal(r.answer.label,seed.themes[id].answer);
});

test('Thematic draws avoid aliases, retain geographic spread and do not impose a quota',()=>{
 const easy=data.mapwizDifficulties.easy;
 let n=0,state=12970;
 const random=()=>((state=Math.imul(state,1664525)+1013904223>>>0)/4294967296);
 for(let i=0;i<400;i++){
   const ids=drawMapWiz(Array(10).fill(easy),random);
   checkRound(ids);
   const points=[];
   for(const id of ids){
     const [,name,lat,lon]=JSON.parse(id),site=(seed.themes[id]?.site||name).toLowerCase();
     if(seed.themes[id])n++;
     for(const t of points){
       assert.notEqual(t.site,site);
       assert.ok(distance(t,{lat,lon})>=20);
     }
     points.push({site,lat,lon});
   }
 }
 assert.ok(n>400&&n<1200,String(n));
});

test('Geokampen reveals the solution only on grading or skipping, within its map crop',()=>{
 const easy=seed.ids.slice(992);
 const questions=generate('mapwiz',5,Math.random,{...data.mapwizDifficulties,easy});
 for(const q of questions){
   const {name,category,categoryLabel}=q.public,{lat,lon}=q.secret;
   const theme=seed.themes[JSON.stringify([category,name,lat,lon])];
   assert.ok(lat>=-58.8&&lat<=78.5);
   assert.equal(categoryLabel,theme.categoryLabel);assert.ok(!q.public.answer);
   const result=grade('mapwiz',q,{lat,lon});
   assert.equal(result.points,100);assert.ok(result.feedback.includes(theme.answer));
   assert.equal(skip('mapwiz',q).feedback,theme.answer);
 }
});

test('Quizlab uses the question as written and reveals the polar solution at the guessed longitude',()=>{
 const id=seed.ids.find(id=>seed.themes[id]?.number===254);
 const s=createQuizSession({categories:[{id:'mapwiz',difficulty:'easy'}],mode:'fixed',questionCount:2,secondsPerQuestion:10},0);
 s.buckets.mapwiz=[id];
 answerQuizSession(s,{question:s.current.question.id,skip:true},0);
 assert.equal(s.current.question.prompt,JSON.parse(id)[1]);
 const feedback=answerQuizSession(s,{question:s.current.question.id,lat:-84,lon:-170},0);
 assert.equal(feedback.isThemed,true);assert.equal(feedback.answerLabel,seed.themes[id].answer);
 assert.equal(feedback.lon,-170);assert.equal(feedback.correct,true);
});

test('A v4 snapshot keeps manual levels and appends the new questions at their defaults',async t=>{
 const values=stateOnly.slice(0,992);
 mockLevels(t,values,29);
 assert.equal(await readMapWizLevels(),values+defaultLevels.slice(992));
});

test('The stadium label is visible in Geokampen and Quizlab, the answer only after grading',()=>{
 const easy=seed.ids.filter(id=>seed.themes[id]?.categoryLabel==='Fotballstadion');
 assert.equal(easy.length,6);
 const questions=generate('mapwiz',5,Math.random,{...data.mapwizDifficulties,easy});
 for(const q of questions){
   assert.equal(q.public.categoryLabel,'Fotballstadion');
   assert.ok(!q.public.answer);
   assert.ok(grade('mapwiz',q,q.secret).feedback.includes(q.secret.name));
 }
 const s=createQuizSession({categories:[{id:'mapwiz',difficulty:'easy'}],mode:'fixed',questionCount:2,secondsPerQuestion:10},0);
 const id=easy.find(id=>JSON.parse(id)[1]==='Anfield');
 s.buckets.mapwiz=[id];
 answerQuizSession(s,{question:s.current.question.id,skip:true},0);
 assert.equal(s.current.question.prompt,'Anfield');
 assert.equal(s.current.question.categoryLabel,'Fotballstadion');
 assert.ok(!s.current.question.answerLabel);
 assert.equal(answerQuizSession(s,{question:s.current.question.id,skip:true},0).answerLabel,seed.themes[id].answer);
});

test('Unknown versions at a v4 endpoint preserve edits beyond the v3 prefix',async t=>{
 const edits=stateOnly.slice(0,992);
 const get=t.mock.method(globalThis,'fetch',async url=>Response.json({
   revision:30,values:url.endsWith('?v=4')?edits:edits.slice(0,842)
 }));
 assert.equal(await readMapWizLevels(),edits+defaultLevels.slice(992));
 assert.equal(get.mock.callCount(),3);
});

test('A v5 endpoint retains all 1093 published choices when v6 launches',async t=>{
 const edits=stateOnly.slice(0,1093);
 t.mock.method(globalThis,'fetch',async url=>Response.json({
   revision:31,values:url.endsWith('?v=5')?edits:edits.slice(0,842)
 }));
 assert.equal(await readMapWizLevels(),edits+defaultLevels.slice(1093));
});
