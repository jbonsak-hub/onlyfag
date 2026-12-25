import {DatabaseSync} from 'node:sqlite';
import fs from 'node:fs';import assert from 'node:assert/strict';import test from 'node:test';
import seed from '../assets/geography/mapwiz-levels.json' with {type:'json'};
import worker from '../services/geography-scores/worker.mjs';import {create,answer,finish,issue,data,mapScore,config,board} from '../services/geography-scores/rules.mjs';
// These tests exercise the bundled defaults, never the live editor.
test.beforeEach(t=>{t.mock.method(globalThis,'fetch',async()=>new Response(null,{status:404}));});
export function fixture(){
 const db=new DatabaseSync(':memory:');db.exec(fs.readFileSync(new URL('../services/geography-scores/schema.sql',import.meta.url),'utf8'));
 db.exec(fs.readFileSync(new URL('../services/geography-scores/migrations/0002-quizlab.sql',import.meta.url),'utf8'));
 const wrap=(sql,args=[])=>({bind(...v){return wrap(sql,v);},async first(){return db.prepare(sql).get(...args)||null;},async all(){return {results:db.prepare(sql).all(...args)};},async run(){const r=db.prepare(sql).run(...args);return {meta:{changes:Number(r.changes)}};}});
 return {db,env:{DB:{prepare:sql=>wrap(sql),batch:async statements=>{db.exec('BEGIN');try{const r=[];for(const s of statements)r.push(await s.run());db.exec('COMMIT');return r;}catch(e){db.exec('ROLLBACK');throw e;}}},RATE_SECRET:'test-only-local',ALLOW_LOCAL:'true'}};
}
const req=(url,body,token,origin='https://onlyfag.no')=>new Request('https://scores.example'+url,{method:body?'POST':'GET',headers:{Origin:origin,'Content-Type':'application/json','CF-Connecting-IP':'192.0.2.2',...(token?{Authorization:'Bearer '+token}:{})},...(body?{body:JSON.stringify(body)}:{})});
const municipalityConfig=county=>({game:'kommuner',county,...(county==='03'?{variant:'oslo-surroundings-v3'}:{})});
test('server chooses ten balanced MapWiz questions and computes geography/time points',()=>{
 for(const categories of [['flags'],['deserts'],['place:Norge'],Object.keys(data.mapwiz).filter(category=>category!=='historical')]){
  const s=create({game:'mapwiz',categories},1000);assert.equal(s.targets.length,10);if(categories.length>5){const counts={};s.targets.forEach(id=>{const [cat]=JSON.parse(id);counts[cat]=(counts[cat]||0)+1;});assert.ok(Object.values(counts).every(n=>n<=2));}
  assert.throws(()=>finish(s,1001),/incomplete/);
  for(let i=0;i<10;i++){const [cat]=JSON.parse(s.current.target),t=data.mapwiz[cat].find(t=>t.id===s.current.target);answer(s,{question:s.current.id,lat:t.lat,lon:t.lon,score:999999},1100+i*1000);if(i<9){assert.ok(s.awaitingNext);issue(s,1200+i*1000);}}
  assert.equal(s.score,1100);assert.ok(s.complete);
 }
 assert.equal(mapScore(0,40,false).points,100);assert.ok(mapScore(10000,0,false).points<1);assert.equal(mapScore(0,0,true).points,110);
});
test('MapWiz levels cover every active target exactly once and include the approved easy moves',()=>{
 const definition=JSON.parse(fs.readFileSync(new URL('../assets/geography/mapwiz-difficulties.json',import.meta.url),'utf8'));
 assert.deepEqual(definition.levels.map(level=>[level.id,level.label]),[['easy','Normal'],['medium','Vanskelig'],['hard','Hjerterå']]);
 assert.deepEqual(Object.fromEntries(Object.entries(data.mapwizDifficulties).map(([level,ids])=>[level,ids.length])),Object.fromEntries(definition.levels.map(({id},i)=>[id,[...seed.values].filter(v=>v===String(i)).length])));
 const legacy=Object.values(data.mapwiz).flat(),assigned=Object.values(data.mapwizDifficulties).flat();
 assert.equal(legacy.length,seed.ids.length+data.mapwizRetired.length);assert.equal(new Set(assigned).size,seed.ids.length);assert.deepEqual(assigned.slice().sort(),legacy.filter(target=>!data.mapwizRetired.includes(target.id)).map(target=>target.id).sort());
 for(const [category,targets]of Object.entries(data.mapwiz))for(const target of targets){const i=seed.ids.indexOf(target.id);if(data.mapwizRetired.includes(target.id)){assert.equal(i,-1);continue;}assert(i>=0);const level=definition.levels[Number(seed.values[i])].id;assert(data.mapwizDifficulties[level].includes(target.id));}
 for(const [category,name]of [['capitals','Mexico by'],['cities','Mekka'],['mountains','K2'],['ranges','Atlas'],['seas','Adriaterhavet'],['landmarks','Machu Picchu'],['landmarks','Stonehenge'],['landmarks','Taj Mahal'],['landmarks','Pompeii']])assert.equal(definition.assignments[category][name],'easy',name+' was moved to easy');
 const svalbard=data.mapwiz['place:Norge'].find(target=>target.name==='Svalbard');assert(svalbard.lat>75);assert(data.mapwizDifficulties.easy.includes(svalbard.id),'Arctic Norway remains available in the easy pool');
});
test('retired MapWiz duplicates and Valencia never enter new rounds while issued questions and scores survive',async()=>{
 const all=new Map(Object.values(data.mapwiz).flat().map(target=>[target.id,target])),retired=new Set(data.mapwizRetired),active=Object.values(data.mapwizDifficulties).flat().map(id=>all.get(id));
 assert.deepEqual([...retired].map(id=>{const t=all.get(id);return [t.category,t.name];}).sort(),[
  ['nature','Mount Everest'],['seas','Baltiske hav'],['place:Norge','Oslo'],['place:Norge','Bergen'],['place:Norge','Trondheim'],['place:Norge','Stavanger'],['islands','Jan Mayen'],['historical','Ceylon'],['cities','Valencia']
 ].sort());
 for(const name of ['Oslo','Bergen','Trondheim','Stavanger','Jan Mayen'])assert.equal(active.filter(t=>t.name===name).length,1,name+' has only one active location entry');
 assert.equal(active.filter(t=>['Everest','Mount Everest'].includes(t.name)).length,1);
 assert.equal(active.filter(t=>['Baltiske hav','Østersjøen'].includes(t.name)).length,1);
 assert.equal(active.filter(t=>t.name==='Valencia').length,0);assert.equal(active.filter(t=>['Ceylon','Seylon'].includes(t.name)).length,1);
 // Genuine different prompts that share a name must remain available.
 for(const name of ['Madagaskar','Jordan','Victoria'])assert.equal(active.filter(t=>t.name===name).length,2);
 for(const category of ['cities','nature','seas','islands','place:Norge'])for(let run=0;run<30;run++)assert(create({game:'mapwiz',categories:[category]},0).targets.every(id=>!retired.has(id)));
 const {env,db}=fixture(),now=Date.now(),c={game:'mapwiz',difficulties:['easy'],map:'world'},cached=create(c,now),token='c'.repeat(64),hash=Buffer.from(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(token))).toString('hex');
 cached.targets=[...retired,...cached.targets.filter(id=>!retired.has(id))].slice(0,10);
 cached.plan.forEach((q,i)=>q.target=cached.targets[i]);issue(cached,now);
 db.prepare('INSERT INTO sessions VALUES(?,?,?,?,?)').run(hash,board(c),JSON.stringify(cached),now,now+60000);
 db.prepare('INSERT INTO scores VALUES(?,?,?,?,?,?)').run('before-mapwiz-cleanup',board(c),'Earlier result',901.9,35250,1000);
 const before=db.prepare('SELECT * FROM scores').all();
 const call=async(url,body)=>{const r=await worker.fetch(req(url,body,token),env);return {status:r.status,body:await r.json()};};
 try{
  for(let i=0;i<10;i++){
   const q=cached.plan[i],t=all.get(q.target),reply=await call('/answer',{requestId:crypto.randomUUID(),question:q.id,lat:t.lat,lon:t.lon});
   assert.equal(reply.status,200,'Already-issued target remains answerable: '+t.name);assert.equal(reply.body.feedback.base,100);
   if(i<9)assert.equal((await call('/next',{requestId:crypto.randomUUID()})).status,200);
  }
  assert.deepEqual(db.prepare('SELECT * FROM scores').all(),before,'Cleanup never deletes or migrates an existing score');
  assert.equal(board(c),'v1:{"game":"mapwiz","difficulties":["easy"]}');
 }finally{db.close();}
});
test('approved MapWiz moves and ten new tasks work with the same scores and safe cached-client pools',()=>{
 const definition=JSON.parse(fs.readFileSync(new URL('../assets/geography/mapwiz-difficulties.json',import.meta.url),'utf8'));
 const capitals=['Luxemburg','Panama by','New Delhi','Sarajevo','Tunis','Vatikanstaten','Zagreb','Bangkok','Abu Dhabi','Andorra la Vella','Bagdad','Beograd','Havanna','Lima','Kyiv','Kabul'];
 for(const name of capitals)assert.equal(definition.assignments.capitals[name],'easy',name);
 assert.equal(definition.assignments.mountains['Mauna Kea'],'easy');
 for(const [category,name]of [['landmarks','Hagia Sofia'],['landmarks','St. Basil-katedralen'],['place:Norge','Gudbrandsdalen']])assert.equal(definition.assignments[category][name],'medium');
 assert.equal(definition.assignments.flags.Luxemburg,'medium','The requested capital move does not change the flag task');
 const all=new Map(Object.values(data.mapwiz).flat().map(t=>[t.id,t])),added=data.mapwizExpansion.map(id=>all.get(id));
 assert.deepEqual(added.map(t=>t.name).sort(),['Brasil','Canada','Spania','Argentina','Alaska','Florida','Bali','Hiroshima','Tsjernobyl','Auschwitz'].sort());
 for(const t of added)assert(data.mapwizDifficulties.easy.includes(t.id));
 const bounds={'Alaska':[55,72,-170,-130],'Florida':[24,31,-88,-80],'Bali':[-9,-8,114.4,115.8],'Hiroshima':[34.2,34.6,132.2,132.7],'Tsjernobyl':[51,51.5,29.9,30.5],'Auschwitz':[50,50.1,19.1,19.3]};
 for(const [name,[south,north,west,east]]of Object.entries(bounds)){const t=added.find(t=>t.name===name);assert(t.lat>south&&t.lat<north&&t.lon>west&&t.lon<east,'Correct real-world location: '+name);}
 const c={game:'mapwiz',difficulties:['easy'],map:'world',contentVersion:2};
 assert.equal(board(c),board({game:'mapwiz',difficulties:['easy']}),'The new reference marker preserves every existing leaderboard');
 assert.equal(board({...c,contentVersion:3}),board(c));
 for(const bad of [0,1,7,'2',null])assert.throws(()=>config({...c,contentVersion:bad}),/invalid_config/);
 assert.throws(()=>config({game:'flags',contentVersion:2}),/invalid_config/);
 for(let i=0;i<100;i++){
  const cached=create({game:'mapwiz',difficulties:['easy'],map:'world'},0);assert(cached.targets.every(id=>!data.mapwizExpansion.includes(id)),'Old world-map tabs never receive targets missing from their snapshot');
  const current=create(c,0);assert(current.targets.every(id=>data.mapwizDifficulties.easy.includes(id)));
 }
 const s=create(c,1000);s.targets=added.map(t=>t.id);s.plan.forEach((q,i)=>q.target=s.targets[i]);issue(s,1000);
 for(let i=0;i<10;i++){const t=added[i],r=answer(s,{question:s.current.id,lat:t.lat,lon:t.lon},1100+i*1000);assert.equal(r.base,100,t.name);if(i<9)issue(s,1200+i*1000);}
 assert(s.complete);assert.equal(s.score,1100);
});
test('all eighteen approved historical and polar additions retain their coordinates and fit the world map',()=>{
 const referenceText=fs.readFileSync(new URL('../assets/geography/mapwiz-prototype-data.js',import.meta.url),'utf8'),reference=JSON.parse(referenceText.match(/window.MAPWIZ_PROTOTYPE_DATA=(.*);/)[1]);
 const expected=['Assyriske riket','Babylonia','Burma','Bysants','Ceylon','Kartago','Konstantinopel','Osmanske riket','Persia','Preussen','Seylon','Siam','Sparta','Teotihuacan','Zaire','Antarktis','Arktis','Dronning Mauds land'];
 assert.equal(reference.extraTargets.length,18);assert.equal(data.mapwizAdditions.length,18);assert.deepEqual(reference.extraTargets.map(target=>target.name).sort(),expected.slice().sort());
 const additions=Object.values(data.mapwiz).flat().filter(target=>data.mapwizAdditions.includes(target.id));assert.equal(additions.length,18);assert.equal(Object.values(data.mapwiz).flat().length-additions.length-data.mapwizExpansion.length-data.mapwiz.states.length-150-Object.keys(seed.themes).length,776,'Every original target remains available');
 const v3=new Set(seed.ids.slice(0,842).concat(data.mapwizRetired));
 assert.equal(data.mapwiz.historical.filter(t=>v3.has(t.id)).length,15);
 assert.equal(data.mapwiz.regions.filter(t=>v3.has(t.id)).length,34);
 const core=fs.readFileSync(new URL('../assets/geography/core.js',import.meta.url),'utf8'),originals=JSON.parse(core.match(/const GEO_PLACE_TARGETS = (\[[^\n]+\]);/)[1]);
 for(const target of additions){const original=originals.find(item=>item.name===target.name);assert(original);if(target.name==='Arktis'){assert.equal(original.lat,82,'The original source remains unchanged');assert.equal(target.lat,80,'The Arctic region uses a representative point inside the requested northern crop');}else assert.equal(target.lat,original.lat);assert.equal(target.lon,original.lon);assert(target.lat>=-84&&target.lat<=81);const active=Object.values(data.mapwizDifficulties).filter(group=>group.includes(target.id));assert.equal(active.length,data.mapwizRetired.includes(target.id)?0:1,'Each addition has one level unless retired');}
 for(let run=0;run<100;run++){const previous=create({game:'mapwiz',difficulties:['hard']},0);assert(previous.targets.every(id=>!data.mapwizAdditions.includes(id)),'Cached clients keep their original reference pool');}
 for(const target of additions){const current=create({game:'mapwiz',difficulties:['hard'],map:'world'},1000);current.current.target=target.id;current.targets[0]=target.id;current.plan[0].target=target.id;assert.equal(answer(current,{question:current.current.id,lat:target.lat,lon:target.lon},1100).base,100,'Every added target accepts its original geographic answer');}
});
test('MapWiz permits all seven level combinations with balanced questions and independent ranking identities',()=>{
 const levels=['easy','medium','hard'],byId=new Map(Object.values(data.mapwiz).flat().map(target=>[target.id,target])),levelById=new Map(Object.entries(data.mapwizDifficulties).flatMap(([level,ids])=>ids.map(id=>[id,level]))),boards=[];
 for(let mask=1;mask<8;mask++){
  const difficulties=levels.filter((_,index)=>mask&(1<<index)),c={game:'mapwiz',difficulties,map:'world'};
  const key=board(c);boards.push(key);assert.equal(key,board({...c,difficulties:difficulties.slice().reverse(),language:'en'}));
  for(let run=0;run<20;run++){
   const state=create(c,1000),counts=Object.fromEntries(difficulties.map(level=>[level,0]));assert.equal(state.targets.length,10);assert.equal(new Set(state.targets.map(id=>byId.get(id).name)).size,10);
   for(const id of state.targets){const level=levelById.get(id);assert(difficulties.includes(level));counts[level]++;}
   assert(Math.max(...Object.values(counts))-Math.min(...Object.values(counts))<=1,'Chosen levels receive a balanced share of the ten questions');
  }
 }
 assert.equal(new Set(boards).size,7);assert(!boards.includes(board({game:'mapwiz',categories:Object.keys(data.mapwiz).filter(category=>category!=='historical')})));
 assert.deepEqual(config({game:'mapwiz',difficulties:['hard','easy','easy']}),{game:'mapwiz',language:'no',difficulties:['easy','hard']});
 assert.equal(board({game:'mapwiz',categories:['flags']}),'v'+data.version+':'+JSON.stringify({game:'mapwiz',categories:['flags']}),'The published category board identity is unchanged');
 for(const difficulties of [[],null,'easy',['unknown'],['Easy'],[null],[{}],['easy','medium','hard','easy']])assert.throws(()=>config({game:'mapwiz',difficulties}),/invalid_config/);
 assert.throws(()=>config({game:'mapwiz',difficulties:['easy'],categories:['flags']}),/invalid_config/);
 // Fix the first selected target to exercise each geographic scoring branch
 // deterministically; these targets are present in their selected pools.
 for(const [input,category,name,norway]of [[{difficulties:['easy']},'place:Norge','Galdhøpiggen',true],[{difficulties:['easy']},'capitals','Paris',false],[{categories:['place:Norge']},'place:Norge','Galdhøpiggen',true],[{categories:['place:Norge','cities']},'place:Norge','Galdhøpiggen',false]]){
  const state=create({game:'mapwiz',...input},1000),target=data.mapwiz[category].find(target=>target.name===name);state.current.target=target.id;state.targets[0]=target.id;state.plan[0].target=target.id;
  const feedback=answer(state,{question:state.current.id,lat:target.lat+.3,lon:target.lon},1100);assert(feedback.km>30&&feedback.km<40);assert.equal(feedback.base<100,norway,'Only Norway-map questions use the 15 km scoring radius');
 }
});
test('world-only MapWiz uses world scoring for every target and retains level ranking identities',()=>{
 const previous={game:'mapwiz',difficulties:['hard','easy']},world={...previous,map:'world'};
 assert.deepEqual(config(world),{game:'mapwiz',language:'no',difficulties:['easy','hard'],map:'world'});
 assert.equal(board(world),board(previous),'The map change preserves the published level board');
 assert.equal(board({...world,language:'en'}),board(previous),'Both languages retain the same level ranking');
 for(const map of ['norway','World','',null,false,[],{}])assert.throws(()=>config({...previous,map}),/invalid_config/);
 for(const game of ['flags','capitals','countries','statle'])assert.throws(()=>config({game,map:'world'}),/invalid_config/);
 for(const [input,category,name,norway]of [[{difficulties:['easy'],map:'world'},'place:Norge','Galdhøpiggen',false],[{difficulties:['easy'],map:'world'},'capitals','Paris',false],[{difficulties:['easy']},'place:Norge','Galdhøpiggen',true],[{categories:['place:Norge'],map:'world'},'place:Norge','Galdhøpiggen',false],[{categories:['place:Norge']},'place:Norge','Galdhøpiggen',true]]){
  const state=create({game:'mapwiz',...input},1000),target=data.mapwiz[category].find(target=>target.name===name);state.current.target=target.id;state.targets[0]=target.id;state.plan[0].target=target.id;
  const feedback=answer(state,{question:state.current.id,lat:target.lat+.3,lon:target.lon},1100);assert(feedback.km>30&&feedback.km<40);assert.equal(feedback.base<100,norway,'World-map sessions use the 90 km radius, while cached sessions retain their original scoring');
 }
 const svalbard=data.mapwiz['place:Norge'].find(target=>target.name==='Svalbard');assert(data.mapwizDifficulties.easy.includes(svalbard.id),'World-only sessions keep the Arctic target');
});
test('MapWiz level API publishes separately while retaining existing category results and cached sessions',async()=>{
 const {env,db}=fixture(),legacy={game:'mapwiz',categories:['flags']},input={game:'mapwiz',difficulties:['hard','easy'],map:'world',language:'en'};
 const call=async(url,body,token)=>{const response=await worker.fetch(req(url,body,token),env);return {status:response.status,body:await response.json()};};
 try{
  db.prepare('INSERT INTO scores VALUES(?,?,?,?,?,?)').run('mapwiz-existing-category',board(legacy),'Earlier category result',1090,10000,1000);
  const original=db.prepare("SELECT * FROM scores WHERE run_hash='mapwiz-existing-category'").get();
  db.prepare('INSERT INTO scores VALUES(?,?,?,?,?,?)').run('mapwiz-existing-level',board({game:'mapwiz',difficulties:['easy','hard']}),'Earlier level result',1090,10000,1000);
  const previousLevel=db.prepare("SELECT * FROM scores WHERE run_hash='mapwiz-existing-level'").get();
  const cached=create(legacy,Date.now()),token='8'.repeat(64),hash=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(token))),byte=>byte.toString(16).padStart(2,'0')).join('');
  db.prepare('INSERT INTO sessions VALUES(?,?,?,?,?)').run(hash,board(legacy),JSON.stringify(cached),0,Date.now()+60000);
  const start=await call('/session',input);assert.equal(start.status,201);assert.deepEqual(start.body.config.difficulties,['easy','hard']);assert.equal(start.body.config.categories,undefined);assert.equal(start.body.config.map,'world');assert.equal(start.body.questions.length,10);
  for(let i=0;i<10;i++){
   const q=start.body.questions[i],[category]=JSON.parse(q.target),target=data.mapwiz[category].find(target=>target.id===q.target),reply=await call('/answer',{requestId:crypto.randomUUID(),question:q.id,lat:target.lat,lon:target.lon},start.body.token);assert.equal(reply.status,200);assert.equal(reply.body.feedback.base,100);assert.equal(reply.body.complete,i===9);
   if(i<9)assert.equal((await call('/next',{requestId:crypto.randomUUID()},start.body.token)).status,200);
  }
  assert.equal((await call('/publish',{requestId:crypto.randomUUID(),nickname:'New level result'},start.body.token)).status,200);
  const rows=await call('/scores?config='+encodeURIComponent(JSON.stringify({...input,language:'no',difficulties:['easy','hard']})));assert.equal(rows.status,200);assert.equal(rows.body.rows.length,2);assert.equal(rows.body.rows[0].nickname,'New level result');assert.equal(rows.body.rows[1].nickname,'Earlier level result');assert.deepEqual(db.prepare("SELECT * FROM scores WHERE run_hash='mapwiz-existing-level'").get(),previousLevel);
  const previous=await call('/scores?config='+encodeURIComponent(JSON.stringify(legacy)));assert.equal(previous.body.rows[0].nickname,'Earlier category result');assert.deepEqual(db.prepare("SELECT * FROM scores WHERE run_hash='mapwiz-existing-category'").get(),original);
  const status=await call('/status',{},token);assert.equal(status.status,200);assert.equal(status.body.question.id,cached.current.id);const [category]=JSON.parse(cached.current.target),target=data.mapwiz[category].find(target=>target.id===cached.current.target);
  assert.equal((await call('/answer',{requestId:crypto.randomUUID(),question:cached.current.id,lat:target.lat,lon:target.lon},token)).status,200,'Existing in-progress category sessions still accept their original targets');
 }finally{db.close();}
});
test('streaks stop on a wrong answer and cannot be finalized early',()=>{
 for(const game of ['flags','capitals','flagcapital','places']){
  const s=create({game,language:'en'},0);assert.throws(()=>finish(s,1),/incomplete/);assert.equal(s.current.options.length,game==='places'?6:4);
  answer(s,{question:s.current.id,choice:s.current.target},1000);assert.equal(s.score,1);assert.equal(s.index,1);
  answer(s,{question:s.current.id,choice:s.current.options.find(id=>id!==s.current.target)},2000);assert.ok(s.complete);assert.equal(s.score,1);assert.equal(s.timeMs,2000);
  assert.throws(()=>answer(s,{},2001),/complete/);
 }
});
test('capital display choices retain normal boards and alias the former flag-capital challenges',()=>{
 const variants=[['country-capital-mc','flag-capital-mc'],['capital-country-mc','capital-flag-mc']];
 for(const region of Object.keys(data.regions))for(const [variant,oldVariant]of variants){
  const normal={game:'capitals',region,variant},both={...normal,countryDisplay:'both'},name={...normal,countryDisplay:'name'},flag={...normal,countryDisplay:'flag'},legacy={game:'flagcapital',region,variant:oldVariant};
  assert.deepEqual(config(both),config(normal),'Default name and flag keeps the legacy normal config');
  assert.equal(board(both),'v'+data.version+':'+JSON.stringify({game:'capitals',variant,region}));
  assert.equal(board(flag),board(legacy),'Flag-only is the former quiz, with its exact published ranking');
  assert.equal(board(flag),board({...flag,language:'en'}));
  assert.notEqual(board(name),board(normal),'Removing the flag clue is an independent challenge');
  assert.notEqual(board(name),board(flag));
  const round=create(flag,1000),oldRound=create(legacy,1000);
  assert.deepEqual(round.targets.slice().sort(),oldRound.targets.slice().sort());
  const byId=new Map(data.countries.map(country=>[country.id,country]));
  for(const q of round.plan){
   assert(q.options.includes(q.target));assert.equal(q.options.length,4);
   assert(q.options.every(id=>byId.get(id).hasFlag),'Flag-only prompts and answers require available flags');
   const field=variant==='capital-country-mc'?'flagCode':'capital';
   assert.equal(new Set(q.options.map(id=>byId.get(id)[field])).size,4,'Rendered answer identities are distinct');
  }
  const first=round.current;assert.equal(answer(round,{question:first.id,choice:first.target},1100).correct,true);
  const second=round.current;assert.equal(answer(round,{question:second.id,choice:second.options.find(id=>id!==second.target)},1200).correct,false);
  assert(round.complete);assert.equal(round.score,1);
 }
 for(const countryDisplay of ['',null,0,false,[],{},'none','names','both,flag'])assert.throws(()=>config({game:'capitals',countryDisplay}),/invalid_config/);
 for(const game of ['flags','flagcapital','places','countries','statle'])assert.throws(()=>config({game,countryDisplay:'both'}),/invalid_config/);
});
test('capital display API preserves published records and cached sessions while publishing to the selected board',async()=>{
 const {env,db}=fixture(),region='europe',normal={game:'capitals',region,variant:'country-capital-mc'},flag={...normal,countryDisplay:'flag'},name={...normal,countryDisplay:'name'},legacyFlag={game:'flagcapital',region,variant:'flag-capital-mc'};
 const call=async(url,input,token)=>{const response=await worker.fetch(req(url,input,token),env);return {status:response.status,body:await response.json()};};
 const rows=async c=>{const response=await call('/scores?config='+encodeURIComponent(JSON.stringify(c)));assert.equal(response.status,200);return response.body.rows;};
 try{
  for(const [key,c]of [['normal',normal],['flag',legacyFlag]])db.prepare('INSERT INTO scores VALUES(?,?,?,?,?,?)').run('existing-capital-'+key,board(c),'Existing '+key,9,1234,1000);
  const original=db.prepare("SELECT * FROM scores WHERE run_hash LIKE 'existing-capital-%' ORDER BY run_hash").all();
  const legacyRuns=[];
  for(const [index,c]of [normal,legacyFlag].entries()){
   const state=create(c,Date.now()),token=String(index+1).repeat(64),key=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(token))),byte=>byte.toString(16).padStart(2,'0')).join('');
   assert.equal(Object.hasOwn(state.config,'countryDisplay'),false);
   db.prepare('INSERT INTO sessions VALUES(?,?,?,?,?)').run(key,board(c),JSON.stringify(state),0,Date.now()+60000);legacyRuns.push({token,state,c,key});
  }
  assert.equal((await call('/session',{...normal,countryDisplay:'none'})).status,400);
  for(const [label,c]of [['Both',{...normal,countryDisplay:'both'}],['Name',name],['Flag',flag]]){
   const start=await call('/session',c);assert.equal(start.status,201);assert.equal(start.body.board,board(c));
   assert.equal(start.body.config.countryDisplay,c.countryDisplay==='both'?undefined:c.countryDisplay);
   const first=start.body.question,correct=await call('/answer',{requestId:crypto.randomUUID(),question:first.id,choice:first.target},start.body.token);
   const q=correct.body.question,wrong=q.options.find(id=>id!==q.target);
   const completed=await call('/answer',{requestId:crypto.randomUUID(),question:q.id,choice:wrong},start.body.token);
   assert.equal(completed.status,200);assert(completed.body.complete);
   const saved=await call('/publish',{requestId:crypto.randomUUID(),nickname:label+' display fixture'},start.body.token);
   assert.equal(saved.status,200);assert.equal(saved.body.board,board(c));
   assert((await rows(c)).some(row=>row.nickname===label+' display fixture'));
  }
  assert.deepEqual(await rows(normal),await rows({...normal,countryDisplay:'both',language:'en'}));
  assert.deepEqual(await rows(flag),await rows({...legacyFlag,language:'en'}));
  assert.equal((await rows(name)).length,1,'Name-only never receives previous normal or flag results');
  assert(!(await rows(normal)).some(row=>row.nickname.startsWith('Flag')));
  for(const {token,state,c,key}of legacyRuns){
   const status=await call('/status',{},token);assert.equal(status.status,200);assert.equal(status.body.question.id,state.current.id);assert.equal(status.body.board,board(c));
   const correct=await call('/answer',{requestId:crypto.randomUUID(),question:state.current.id,choice:state.current.target},token),q=correct.body.question,wrong=q.options.find(id=>id!==q.target);
   const completed=await call('/answer',{requestId:crypto.randomUUID(),question:q.id,choice:wrong},token);assert.equal(completed.status,200);assert(completed.body.complete);
   const saved=await call('/publish',{requestId:crypto.randomUUID(),nickname:'Cached '+c.game},token);assert.equal(saved.status,200);
   assert.equal(db.prepare('SELECT board FROM scores WHERE run_hash=?').get(key).board,board(c));
  }
  assert.deepEqual(db.prepare("SELECT * FROM scores WHERE run_hash LIKE 'existing-capital-%' ORDER BY run_hash").all(),original,'Every existing result survives without migration');
 }finally{db.close();}
});
test('countries validate names, reject duplicates and apply server hint/time penalties',()=>{
 const s=create({game:'countries',region:'europe',language:'en'},1000);assert.equal(answer(s,{country:'Germany'},2000).country,'Tyskland');assert.equal(answer(s,{country:'Germany'},2001).correct,false);assert.equal(answer(s,{country:'Imaginary'},2002).correct,false);s.hints=2;finish(s,3000);assert.ok(s.score<1100);assert.equal(s.found.length,1);
});
test('API enforces origin, auth, atomic replay protection, completed runs, safe names and ranking',async()=>{
 const {env,db}=fixture();const call=async(...args)=>{const r=await worker.fetch(req(...args),env);return {status:r.status,body:await r.json(),headers:r.headers};};
 assert.equal((await call('/session',{game:'flags'},null,'https://evil.example')).status,403);
 assert.equal((await call('/session',{game:'invented'})).status,400);
 const start=await call('/session',{game:'flags'});assert.equal(start.status,201);const token=start.body.token;assert.match(token,/^[a-f0-9]{64}$/);assert.equal((await call('/answer',{requestId:crypto.randomUUID()})).status,401);
 assert.equal((await call('/publish',{requestId:crypto.randomUUID(),nickname:'Early'},token)).status,400);
 const q=start.body.question,rid=crypto.randomUUID(),a={requestId:rid,question:q.id,choice:q.target,score:999999};
 const first=await call('/answer',a,token);assert.equal(first.body.total,1);const replay=await call('/answer',a,token);assert.deepEqual(replay.body,first.body);assert.equal((await call('/answer',{...a,requestId:crypto.randomUUID()},token)).status,400);
 const next=first.body.question;await call('/answer',{requestId:crypto.randomUUID(),question:next.id,choice:next.options.find(x=>x!==next.target)},token);
 assert.equal((await call('/publish',{requestId:crypto.randomUUID(),nickname:'<script>'},token)).status,400);
 assert.equal((await call('/publish',{requestId:crypto.randomUUID(),nickname:'mail@example.com'},token)).status,400);
 assert.equal((await call('/publish',{requestId:crypto.randomUUID(),nickname:'Test Player'},token)).status,200);
 await call('/publish',{requestId:crypto.randomUUID(),nickname:'Second'},token);assert.equal(db.prepare('SELECT COUNT(*) n FROM scores').get().n,1);
 const rows=await call('/scores?config='+encodeURIComponent(JSON.stringify({game:'flags'})));assert.equal(rows.body.rows[0].nickname,'Test Player');assert.equal(rows.body.rows[0].score,1);assert.equal(rows.headers.get('Access-Control-Allow-Origin'),'https://onlyfag.no');
 const english=await call('/scores?config='+encodeURIComponent(JSON.stringify({game:'flags',language:'en'})));assert.deepEqual(english.body.rows,rows.body.rows,'Norwegian and English read the same stored scores');
 const different=await call('/scores?config='+encodeURIComponent(JSON.stringify({game:'flags',variant:'country-flag-mc'})));assert.equal(different.body.rows.length,0);
 assert.ok(!JSON.stringify(db.prepare('SELECT * FROM request_limits').all()).includes('192.0.2.2'),'No raw IP stored');
 assert.ok(!JSON.stringify(db.prepare('SELECT * FROM sessions').all()).includes(token),'No bearer token stored');
 db.prepare('UPDATE sessions SET expires_at=0').run();assert.equal((await call('/status',{},token)).status,400);await worker.scheduled(null,env);assert.equal(db.prepare('SELECT COUNT(*) n FROM sessions').get().n,0);
});
test('parallel answers score only once',async()=>{
 const {env}=fixture();const start=await (await worker.fetch(req('/session',{game:'flags'}),env)).json(),q=start.question;
 const responses=await Promise.all([1,2].map(()=>worker.fetch(req('/answer',{requestId:crypto.randomUUID(),question:q.id,choice:q.target},start.token),env)));assert.equal(responses.filter(r=>r.status===200).length,1);assert.equal(responses.filter(r=>[400,409].includes(r.status)).length,1);assert.equal((await (await worker.fetch(req('/status',{},start.token),env)).json()).total,1);
});

test('prefetched questions retain server validation and Statle scores all fifty states',()=>{
 const s=create({game:'statle'},1000);assert.equal(s.plan.length,50);assert.equal(new Set(s.targets).size,50);assert.throws(()=>finish(s,1001),/incomplete/);
 const wrong=s.targets[1];assert.equal(answer(s,{question:s.current.id,choice:wrong},1100).correct,false);
 assert.equal(answer(s,{question:s.current.id,choice:s.current.target},1200).points,75);
 assert.throws(()=>answer(s,{question:s.plan[1].id,choice:s.targets[1]},1300),/wrong_question/);
 issue(s,1400);assert.equal(s.current.id,s.plan[1].id);
 assert.equal(answer(s,{question:s.current.id,choice:s.current.target,skip:true},1500).points,0);
 for(let i=2;i<50;i++){issue(s,2000+i*100);const q=s.current;assert.equal(answer(s,{question:q.id,choice:q.target},2001+i*100).points,100);}
 assert.equal(s.score,4875);assert.ok(s.complete);assert.equal(s.results.length,50);
 const mc=create({game:'flags'},0),next=mc.plan[1];assert.throws(()=>answer(mc,{question:next.id,choice:next.target},1),/wrong_question/);answer(mc,{question:mc.current.id,choice:mc.current.target},2);assert.equal(mc.current.id,next.id);
});

test('Norwegian counties validate all fifteen targets with the Statle time/error bands',()=>{
 assert.equal(data.fylker.length,15);assert.equal(new Set(data.fylker).size,15);
 assert.deepEqual([...data.fylker].sort(),['Agder','Akershus','Buskerud','Finnmark','Innlandet','Møre og Romsdal','Nordland','Oslo','Rogaland','Telemark','Troms','Trøndelag','Vestfold','Vestland','Østfold'].sort());
 const s=create({game:'fylker',language:'en'},1000);assert.equal(s.plan.length,15);assert.equal(new Set(s.targets).size,15);assert.throws(()=>finish(s,1001),/incomplete/);
 assert.throws(()=>answer(s,{question:s.current.id,choice:'Ohio'},1002),/invalid_answer/);
 assert.equal(answer(s,{question:s.current.id,choice:s.targets[1]},1100).correct,false);
 assert.equal(answer(s,{question:s.current.id,choice:s.current.target},1200).points,75);
 assert.throws(()=>answer(s,{question:s.plan[1].id,choice:s.targets[1]},1300),/wrong_question/);
 issue(s,1400);assert.throws(()=>answer(s,{question:s.current.id,choice:s.found[0]},1450),/invalid_answer/);
 assert.equal(answer(s,{question:s.current.id,choice:s.current.target,skip:true},1500).points,0);
 for(let i=2;i<15;i++){issue(s,2000+i*100);const q=s.current;assert.equal(answer(s,{question:q.id,choice:q.target},2001+i*100).points,100);}
 assert.equal(s.score,1375);assert.equal(s.results.length,15);assert.equal(s.index,15);assert.ok(s.complete);
 const slow=create({game:'fylker'},0);assert.equal(answer(slow,{question:slow.current.id,choice:slow.current.target},11000).points,50);
 assert.equal(board({game:'fylker',language:'no'}),board({game:'fylker',language:'en'}));assert.notEqual(board({game:'fylker'}),board({game:'statle'}));
});

test('county API supports next, rejects incomplete publication and shares only its own language-independent board',async()=>{
 const {env,db}=fixture(),call=async(url,body,token)=>{const r=await worker.fetch(req(url,body,token),env);return {status:r.status,body:await r.json()};};
 const start=await call('/session',{game:'fylker',language:'no'});assert.equal(start.status,201);assert.equal(start.body.questions.length,15);assert.equal(start.body.questions[0].id,start.body.question.id);const token=start.body.token;
 const mutate=(url,body={})=>call(url,{requestId:crypto.randomUUID(),...body},token);
 assert.equal((await mutate('/finish')).status,400);assert.equal((await mutate('/publish',{nickname:'Early'})).status,400);
 for(let i=0;i<15;i++){
  const q=start.body.questions[i];if(i===0)assert.equal((await mutate('/answer',{question:q.id,choice:start.body.questions[1].target})).body.feedback.correct,false);
  const reply=await mutate('/answer',{question:q.id,choice:q.target,...(i===1?{skip:true}:{})});assert.equal(reply.status,200);assert.equal(reply.body.complete,i===14);
  if(i<14){assert.equal(reply.body.awaitingNext,true);const next=await mutate('/next');assert.equal(next.status,200);assert.equal(next.body.question.id,start.body.questions[i+1].id);}
 }
 const status=await call('/status',{},token);assert.equal(status.body.total,1375);assert.equal(status.body.index,15);assert.equal((await mutate('/next')).status,400);
 assert.equal((await mutate('/publish',{nickname:'County Player'})).status,200);
 const rows=await call('/scores?config='+encodeURIComponent(JSON.stringify({game:'fylker'}))),english=await call('/scores?config='+encodeURIComponent(JSON.stringify({game:'fylker',language:'en'}))),statle=await call('/scores?config='+encodeURIComponent(JSON.stringify({game:'statle'})));
 assert.equal(rows.body.rows.length,1);assert.equal(rows.body.rows[0].score,1375);assert.equal(rows.body.rows[0].nickname,'County Player');assert.deepEqual(english.body.rows,rows.body.rows);assert.deepEqual(statle.body.rows,[]);db.close();
});

test('Kart preserves 197 sovereign countries, includes three regional territories and validates complete continental rounds',()=>{
 const expected={europe:47,asia:47,northAmerica:23,southAmerica:13,africa:55,oceania:15},all=Object.keys(expected).flatMap(region=>data.kart[region]);
 assert.deepEqual(Object.keys(data.kart).filter(k=>!data.kartPhysical.includes(k)).sort(),Object.keys(expected).sort());assert.equal(all.length,200);assert.equal(new Set(all).size,200);
 const geometry=JSON.parse(fs.readFileSync(new URL('../assets/geography/continent-maps.json',import.meta.url),'utf8')),sovereign=Object.values(geometry.regions).flatMap(r=>r.states.filter(s=>!s.territory).map(s=>s.n));assert.equal(sovereign.length,197);assert.deepEqual(sovereign.sort(),[...data.regions.world].sort());
 for(const [region,count]of Object.entries(expected)){
  assert.equal(data.kart[region].length,count);const s=create({game:'kart',region},1000);assert.equal(s.plan.length,count);assert.deepEqual([...s.targets].sort(),[...data.kart[region]].sort());assert.throws(()=>finish(s,1001),/incomplete/);
  const outside=all.find(name=>!s.targets.includes(name));assert.throws(()=>answer(s,{question:s.current.id,choice:outside},1002),/invalid_answer/);
  assert.equal(answer(s,{question:s.current.id,choice:s.targets[1]},1100).correct,false);
  assert.equal(answer(s,{question:s.current.id,choice:s.current.target},1200).points,75);
  for(let i=1;i<count;i++){issue(s,2000+i*100);assert.throws(()=>answer(s,{question:s.current.id,choice:s.found[0]},2001+i*100),/invalid_answer/);assert.equal(answer(s,{question:s.current.id,choice:s.current.target,...(i===1?{skip:true}:{})},2002+i*100).points,i===1?0:100);}
  assert.ok(s.complete);assert.equal(s.score,count*100-125);assert.equal(s.results.length,count);
  assert.equal(board({game:'kart',region,language:'no'}),board({game:'kart',region,language:'en'}));assert.notEqual(board(s.config),board({game:'fylker'}));assert.notEqual(board(s.config),board({game:'statle'}));
 }
 assert.equal(new Set(Object.keys(expected).map(region=>board({game:'kart',region}))).size,6);
 for(const region of [undefined,null,42,['europe'],'world','fylker','__proto__','constructor','Europe'])assert.throws(()=>config({game:'kart',region}),/invalid_config/);
});

test('Kart API keeps continental rankings separate and prefetches only the chosen map targets',async()=>{
 const {env,db}=fixture(),call=async(url,body,token)=>{const r=await worker.fetch(req(url,body,token),env);return {status:r.status,body:await r.json()};};
 const start=await call('/session',{game:'kart',region:'oceania',language:'no'});assert.equal(start.status,201);assert.equal(start.body.questions.length,15);assert.deepEqual(start.body.questions.map(q=>q.target).sort(),[...data.kart.oceania].sort());const token=start.body.token;
 const mutate=(url,body={})=>call(url,{requestId:crypto.randomUUID(),...body},token);
 assert.equal((await mutate('/finish')).status,400);assert.equal((await mutate('/publish',{nickname:'Early'})).status,400);
 assert.equal((await mutate('/answer',{question:start.body.question.id,choice:'Norge'})).status,400);
 for(let i=0;i<15;i++){const q=start.body.questions[i],reply=await mutate('/answer',{question:q.id,choice:q.target});assert.equal(reply.status,200);assert.equal(reply.body.complete,i===14);if(i<14){const next=await mutate('/next');assert.equal(next.status,200);assert.equal(next.body.question.id,start.body.questions[i+1].id);}}
 assert.equal((await mutate('/next')).status,400);assert.equal((await mutate('/publish',{nickname:'Oceania Player'})).status,200);
 const rows=async config=>(await call('/scores?config='+encodeURIComponent(JSON.stringify(config)))).body.rows;
 const norwegian=await rows({game:'kart',region:'oceania'});assert.equal(norwegian.length,1);assert.equal(norwegian[0].nickname,'Oceania Player');assert.equal(norwegian[0].score,1500);assert.deepEqual(await rows({game:'kart',region:'oceania',language:'en'}),norwegian);
 for(const region of ['europe','asia','northAmerica','southAmerica','africa'])assert.deepEqual(await rows({game:'kart',region}),[]);
 assert.deepEqual(await rows({game:'fylker'}),[]);assert.deepEqual(await rows({game:'statle'}),[]);db.close();
});


test('physical Kart shares Statle rules and has normalized, language-independent water category boards',()=>{
 assert.deepEqual([...data.kartPhysical].sort(),['rivers','lakes','seas','mountains'].sort());
 assert.deepEqual(config({game:'kart',region:'rivers',variant:'strict'}),{game:'kart',region:'rivers',language:'no'});
 assert.deepEqual(config({game:'kart',region:'lakes'}).categories,['lakes']);
 const all=['lakes','seas','gulfsStraits'];assert.equal(board({game:'kart',region:'lakes',categories:all}),board({game:'kart',region:'lakes',categories:all.slice().reverse(),language:'en'}));
 assert.notEqual(board({game:'kart',region:'lakes'}),board({game:'kart',region:'lakes',categories:['seas']}));
 for(const categories of [[],null,'lakes',['bogus'],[['lakes']],[{}],['lakes','seas','gulfsStraits','lakes']])assert.throws(()=>config({game:'kart',region:'lakes',categories}),/invalid_config/);
 assert.throws(()=>config({game:'kart',region:'europeWater'}),/invalid_config/);
 for(const [game,region,key]of [['statle',null,'v1:{"game":"statle"}'],['fylker',null,'v1:{"game":"fylker"}'],['kart','europe','v1:{"game":"kart","region":"europe"}']])assert.equal(board({game,...(region?{region}:{})}),key);
});
test('physical maps never auto-advance on misses and use Statle time/error bands',()=>{
 for(const region of data.kartPhysical)for(const misses of [0,1,2,3,5])for(const seconds of [1,7,12]){
  const s=create({game:'kart',region},0),q=s.current,wrong=s.targets[1];assert.throws(()=>finish(s,1),/incomplete/);
  for(let i=0;i<misses;i++){assert.equal(answer(s,{question:q.id,choice:wrong,advance:true,score:99999},i).correct,false);assert.equal(s.index,0);assert.equal(s.awaitingNext,false);}
  const band=Math.max(seconds<=5?0:seconds<=10?1:2,Math.min(misses,3)),r=answer(s,{question:q.id,choice:q.target},seconds*1000);assert.equal(r.band,band);assert.equal(r.points,[100,75,50,0][band]);assert.deepEqual(s.found,[q.target]);
 }
});
test('water rounds include exactly the selected categories and cannot answer unselected features',()=>{
 for(const categories of [['lakes'],['seas'],['gulfsStraits'],['lakes','seas'],['lakes','seas','gulfsStraits']]){
  const s=create({game:'kart',region:'lakes',categories},0),expected=categories.flatMap(g=>data.kartWaterGroups[g]);assert.deepEqual(s.targets.slice().sort(),expected.slice().sort());assert.equal(new Set(s.targets).size,s.targets.length);
  const outside=data.kart.lakes.find(n=>!expected.includes(n));if(outside)assert.throws(()=>answer(s,{question:s.current.id,choice:outside},1),/invalid_answer/);
 }
});
test('physical Kart API validates full rounds, skips, replay safety, shared language and category-specific rankings',async()=>{
 const {env,db}=fixture(),call=async(url,body,token)=>{const r=await worker.fetch(req(url,body,token),env);return {status:r.status,body:await r.json()};};
 for(const region of data.kartPhysical){
  const start=await call('/session',{game:'kart',region,language:'no'});assert.equal(start.status,201);const {token,questions}=start.body,mutate=(url,body={})=>call(url,{requestId:crypto.randomUUID(),...body},token);
  assert.equal(questions.length,region==='lakes'?33:data.kart[region].length);assert.equal((await mutate('/publish',{nickname:'Early'})).status,400);
  const q=questions[0],wrong=questions[1].target;for(let i=0;i<4;i++){const r=await mutate('/answer',{question:q.id,choice:wrong,advance:true});assert.equal(r.body.index,0);assert.equal((await mutate('/next')).body.question.id,q.id);}
  const request={requestId:crypto.randomUUID(),question:q.id,choice:q.target,skip:true},skip=await call('/answer',request,token);assert.equal(skip.body.feedback.points,0);assert.deepEqual((await call('/answer',request,token)).body,skip.body);
  for(let i=1;i<questions.length;i++){await mutate('/next');const r=await mutate('/answer',{question:questions[i].id,choice:questions[i].target});assert.equal(r.status,200);assert.equal(r.body.feedback.points,100);assert.equal(r.body.complete,i===questions.length-1);}
  assert.equal((await mutate('/publish',{nickname:'Map '+region})).status,200);const rows=async c=>(await call('/scores?config='+encodeURIComponent(JSON.stringify(c)))).body.rows,ranked=await rows({game:'kart',region});assert.equal(ranked.length,1);assert.equal(ranked[0].score,(questions.length-1)*100);assert.deepEqual(await rows({game:'kart',region,language:'en'}),ranked);if(region==='lakes')assert.deepEqual(await rows({game:'kart',region,categories:['seas']}),[]);
 }
 assert.equal(db.prepare('SELECT COUNT(*) n FROM scores').get().n,4);db.close();
});

test('municipality maps and Oslo boroughs use separate complete target pools and unchanged scoring bands',()=>{
 const index=JSON.parse(fs.readFileSync(new URL('../assets/geography/municipalities/index-v3.json',import.meta.url),'utf8'));
 assert.equal(Object.keys(data.kommuner).length,15);assert(data.bydeler.length>=2);
 const maps=index.counties.map(county=>municipalityConfig(county.code));maps.push({game:'bydeler',variant:'oslo-areas-v5'});
 const boards=new Set();
 for(const c of maps){
  const names=c.game==='kommuner'?JSON.parse(fs.readFileSync(new URL('../assets/geography/municipalities/'+index.counties.find(county=>county.code===c.county).file,import.meta.url),'utf8')).states.map(state=>state.n):JSON.parse(fs.readFileSync(new URL('../assets/geography/oslo-bydeler/oslo.json',import.meta.url),'utf8')).states.map(state=>state.n);
  const s=create(c,1000);assert.deepEqual(s.targets.slice().sort(),names.slice().sort());assert.equal(new Set(s.targets).size,names.length);assert.throws(()=>finish(s,1001),/incomplete/);assert.throws(()=>answer(s,{question:s.current.id,choice:'Ohio'},1002),/invalid_answer/);
  let now=1000;
  for(let i=0;i<s.targets.length;i++){
   if(i)issue(s,now);
   const q=s.current;if(i===0)assert.equal(answer(s,{question:q.id,choice:s.targets[1]},now+50).correct,false);
   now+=i===1?7000:i===2?11000:100;
   assert.equal(answer(s,{question:q.id,choice:q.target,score:999999},now).points,i<2?75:i===2?50:100);
   now+=100;
  }
  assert.ok(s.complete);assert.equal(s.score,names.length*100-100);assert.equal(s.results.length,names.length);
  assert.equal(board({...c,language:'no'}),board({...c,language:'en'}));boards.add(board(c));
 }
 assert.equal(boards.size,16);for(const game of ['statle','fylker'])assert.ok(!boards.has(board({game})));
 assert(data.kommuner['03'].length<54);assert.equal(data.kommunerOslo54.length,54);assert.ok(data.kommunerOslo54.includes('Sør-Odal'));assert.ok(data.kommunerOslo54.includes('Kongsvinger'));
 for(const county of Object.keys(data.kommuner).filter(county=>county!=='03'))assert.equal(board(municipalityConfig(county)),'v1:'+JSON.stringify({game:'kommuner',county}),'Other counties keep their existing board');
 for(const variant of [null,'','oslo-surroundings-v4','oslo-areas-v5',54,{},[]])assert.throws(()=>config({game:'kommuner',county:'03',variant}),/invalid_config/);
 assert.throws(()=>config({game:'kommuner',county:'39',variant:'oslo-surroundings-v3'}),/invalid_config/);
 for(const county of [undefined,null,3,{},['03'],'3','00','01','__proto__','constructor'])assert.throws(()=>config({game:'kommuner',county}),/invalid_config/);
 for(const name of ['Marka','Oslo']){const s=create({game:'bydeler',variant:'oslo-areas-v5'},0);assert.throws(()=>answer(s,{question:s.current.id,choice:name},1),/invalid_answer/);}
});

test('current Oslo preserves four historical target pools, active sessions and five isolated boards',async()=>{
 assert.equal(data.bydelerLegacy.length,16);assert.equal(data.bydeler28.length,28);assert.equal(data.bydeler57.length,57);assert.equal(data.bydeler35.length,35);assert(data.bydeler.length>=2);
 const cached16=JSON.parse(fs.readFileSync(new URL('../assets/geography/oslo-bydeler/map.json',import.meta.url),'utf8'));
 const cached28=JSON.parse(fs.readFileSync(new URL('../assets/geography/oslo-bydeler/oslo-00fc86a8a4bf.json',import.meta.url),'utf8'));
 const cached57=JSON.parse(fs.readFileSync(new URL('../assets/geography/oslo-bydeler/oslo-fa9842cf0c7a.json',import.meta.url),'utf8'));
 const cached35=JSON.parse(fs.readFileSync(new URL('../assets/geography/oslo-bydeler/oslo-8350eadb74db.json',import.meta.url),'utf8'));
 assert.deepEqual(data.bydelerLegacy.slice().sort(),cached16.states.map(state=>state.n).sort());
 assert.deepEqual(data.bydeler28.slice().sort(),cached28.states.map(state=>state.n).sort());
 assert.deepEqual(data.bydeler57.slice().sort(),cached57.states.map(state=>state.n).sort());
 assert.deepEqual(data.bydeler35,cached35.states.map(state=>state.n));
 const currentMap=JSON.parse(fs.readFileSync(new URL('../assets/geography/oslo-bydeler/oslo.json',import.meta.url),'utf8'));
 assert.equal(currentMap.ruleset,'oslo-areas-v5');assert.equal(currentMap.states.length,data.bydeler.length);
 for(const state of currentMap.states){assert(['land','forest','lake'].includes(state.kind));assert(state.d.startsWith('M')&&state.d.includes('Z'));assert(!Object.hasOwn(state,'marker'));assert(!Object.hasOwn(state,'point'));}
 const old={game:'bydeler'},expanded={game:'bydeler',variant:'oslo-28'},polygon57={game:'bydeler',variant:'oslo-areas-v3'},simplified35={game:'bydeler',variant:'oslo-areas-v4'},current={game:'bydeler',variant:'oslo-areas-v5'};
 assert.equal(board(old),'v1:{"game":"bydeler"}');
 assert.equal(board(expanded),'v1:{"game":"bydeler","variant":"oslo-28"}');
 assert.equal(board(polygon57),'v1:{"game":"bydeler","variant":"oslo-areas-v3"}');
 assert.equal(board(simplified35),'v1:{"game":"bydeler","variant":"oslo-areas-v4"}');
 assert.equal(board(current),'v1:{"game":"bydeler","variant":"oslo-areas-v5"}');
 assert.equal(new Set([old,expanded,polygon57,simplified35,current].map(board)).size,5);
 for(const c of [old,expanded,polygon57,simplified35,current])assert.equal(board({...c,language:'en'}),board(c));
 for(const game of ['statle','fylker'])assert.equal(board({game}),'v1:'+JSON.stringify({game}));
 for(const variant of [null,'oslo-16','oslo-areas-v6',28,{},[],'__proto__'])assert.throws(()=>config({game:'bydeler',variant}),/invalid_config/);
 const {env,db}=fixture(),call=async(url,body,token)=>{const response=await worker.fetch(req(url,body,token),env);return {status:response.status,body:await response.json()};};
 const versions=[[old,data.bydelerLegacy,'Cached Oslo16'],[expanded,data.bydeler28,'Cached Oslo28'],[polygon57,data.bydeler57,'Cached Oslo57'],[simplified35,data.bydeler35,'Cached Oslo35'],[current,data.bydeler,'Current Oslo']];
 for(const [c,targets,nickname]of versions){
  const start=await call('/session',c);assert.equal(start.status,201);const {token,questions}=start.body;
  assert.equal(questions.length,targets.length);assert.deepEqual(questions.map(q=>q.target).sort(),targets.slice().sort());
  const mutate=(url,input={})=>call(url,{requestId:crypto.randomUUID(),...input},token);
  for(let i=0;i<questions.length;i++){
   if(i)assert.equal((await mutate('/next')).status,200);
   const reply=await mutate('/answer',{question:questions[i].id,choice:questions[i].target});assert.equal(reply.status,200);assert.equal(reply.body.complete,i===targets.length-1);
  }
  assert.equal((await mutate('/publish',{nickname})).status,200);
 }
 for(const [c,targets,nickname]of versions){
  const rows=(await call('/scores?config='+encodeURIComponent(JSON.stringify(c)))).body.rows;
  assert.equal(rows.length,1);assert.equal(rows[0].nickname,nickname);assert.equal(rows[0].score,targets.length*100);
 }
 db.close();
});

test('a serialized Oslo57 session keeps its removed targets and original board after simplification',async()=>{
 const {env,db}=fixture(),now=Date.now(),legacy=create({game:'bydeler',variant:'oslo-areas-v3'},now);
 const removed=data.bydeler57.find(name=>!data.bydeler.includes(name));assert(removed,'The simplified quiz removes at least one old target');
 // Model an active session issued by the published57-target Worker: its
 // stored config, plan and original board survive the new data deployment.
 const index=legacy.targets.indexOf(removed);[legacy.targets[0],legacy.targets[index]]=[legacy.targets[index],legacy.targets[0]];
 [legacy.plan[0],legacy.plan[index]]=[legacy.plan[index],legacy.plan[0]];
 legacy.plan.forEach((question,index)=>question.index=index);issue(legacy,now);
 const token='a'.repeat(64),key=Buffer.from(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(token))).toString('hex');
 db.prepare('INSERT INTO sessions(token_hash,board,state_json,revision,expires_at) VALUES(?,?,?,0,?)').run(key,'v1:{"game":"bydeler","variant":"oslo-areas-v3"}',JSON.stringify(legacy),now+60000);
 const call=async(url,input)=>{const response=await worker.fetch(req(url,input,token),env);return {status:response.status,body:await response.json()};};
 for(let i=0;i<legacy.targets.length;i++){
  if(i)assert.equal((await call('/next',{requestId:crypto.randomUUID()})).status,200);
  const question=legacy.plan[i],reply=await call('/answer',{requestId:crypto.randomUUID(),question:question.id,choice:question.target});
  assert.equal(reply.status,200);assert.equal(reply.body.board,'v1:{"game":"bydeler","variant":"oslo-areas-v3"}');assert.equal(reply.body.complete,i===56);
 }
 assert.equal((await call('/publish',{requestId:crypto.randomUUID(),nickname:'Active Oslo57'})).status,200);
 assert.equal(db.prepare('SELECT board FROM scores WHERE run_hash=?').get(key).board,board({game:'bydeler',variant:'oslo-areas-v3'}));
 assert.equal(db.prepare('SELECT COUNT(*) n FROM scores WHERE board=?').get(board({game:'bydeler',variant:'oslo-areas-v5'})).n,0);
 db.close();
});

test('a serialized Oslo35 session keeps Eastern Bærum and its original board after the postal split',async()=>{
 const {env,db}=fixture(),now=Date.now(),legacy=create({game:'bydeler',variant:'oslo-areas-v4'},now),removed='Østre Bærum';
 assert(data.bydeler35.includes(removed));assert(!data.bydeler.includes(removed),'Current postal targets replace Eastern Bærum');
 // A round started with the released35-target map must still accept its
 // original Eastern Bærum answer and publish to its existing v4 board.
 const index=legacy.targets.indexOf(removed);[legacy.targets[0],legacy.targets[index]]=[legacy.targets[index],legacy.targets[0]];
 [legacy.plan[0],legacy.plan[index]]=[legacy.plan[index],legacy.plan[0]];
 legacy.plan.forEach((question,index)=>question.index=index);issue(legacy,now);
 const token='b'.repeat(64),key=Buffer.from(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(token))).toString('hex');
 db.prepare('INSERT INTO sessions(token_hash,board,state_json,revision,expires_at) VALUES(?,?,?,0,?)').run(key,'v1:{"game":"bydeler","variant":"oslo-areas-v4"}',JSON.stringify(legacy),now+60000);
 const call=async(url,input)=>{const response=await worker.fetch(req(url,input,token),env);return {status:response.status,body:await response.json()};};
 for(let i=0;i<legacy.targets.length;i++){
  if(i)assert.equal((await call('/next',{requestId:crypto.randomUUID()})).status,200);
  const question=legacy.plan[i],reply=await call('/answer',{requestId:crypto.randomUUID(),question:question.id,choice:question.target});
  assert.equal(reply.status,200);assert.equal(reply.body.board,'v1:{"game":"bydeler","variant":"oslo-areas-v4"}');assert.equal(reply.body.complete,i===34);
 }
 assert.equal((await call('/publish',{requestId:crypto.randomUUID(),nickname:'Active Oslo35'})).status,200);
 assert.equal(db.prepare('SELECT board FROM scores WHERE run_hash=?').get(key).board,board({game:'bydeler',variant:'oslo-areas-v4'}));
 assert.equal(db.prepare('SELECT COUNT(*) n FROM scores WHERE board=?').get(board({game:'bydeler',variant:'oslo-areas-v5'})).n,0);
 db.close();
});

test('local-map API validates publication and keeps every county and borough ranking isolated',async()=>{
 const {env,db}=fixture(),call=async(url,body,token)=>{const response=await worker.fetch(req(url,body,token),env);return {status:response.status,body:await response.json()};};
 const completed=[municipalityConfig('39'),municipalityConfig('03'),{game:'kommuner',county:'03'},{game:'bydeler',variant:'oslo-areas-v5'}];
 for(const c of completed){
  const start=await call('/session',c);assert.equal(start.status,201);const {token,questions}=start.body,mutate=(url,input={})=>call(url,{requestId:crypto.randomUUID(),...input},token);
  assert.equal((await mutate('/publish',{nickname:'Too early'})).status,400);assert.equal((await mutate('/finish')).status,400);
  for(let i=0;i<questions.length;i++){
   const q=questions[i];assert.equal((await mutate('/answer',{question:q.id,choice:q.target,score:999999})).status,200);
   if(i<questions.length-1){const next=await mutate('/next');assert.equal(next.status,200);assert.equal(next.body.question.id,questions[i+1].id);}
  }
  assert.equal((await mutate('/next')).status,400);assert.equal((await mutate('/publish',{nickname:c.game+' '+(c.county||'Oslo')})).status,200);
  const rows=async config=>(await call('/scores?config='+encodeURIComponent(JSON.stringify(config)))).body.rows,ranked=await rows(c);assert.equal(ranked.length,1);assert.equal(ranked[0].score,questions.length*100);assert.deepEqual(await rows({...c,language:'en'}),ranked);
 }
 const configs=Object.keys(data.kommuner).map(municipalityConfig);configs.push({game:'kommuner',county:'03'},{game:'bydeler',variant:'oslo-areas-v5'},{game:'fylker'},{game:'statle'});
 for(const c of configs){const response=await call('/scores?config='+encodeURIComponent(JSON.stringify(c)));assert.equal(response.status,200);assert.equal(response.body.rows.length,completed.some(done=>board(done)===board(c))?1:0);}
 assert.equal(db.prepare('SELECT COUNT(*) n FROM scores').get().n,4);db.close();
});

test('Oslo-surroundings preserves the cached54 map, original scores and active54 rounds on its old board',async()=>{
 const legacyConfig={game:'kommuner',county:'03'},currentConfig=municipalityConfig('03');
 const cachedMap=JSON.parse(fs.readFileSync(new URL('../assets/geography/municipalities/county-03.json',import.meta.url),'utf8'));
 const cachedIndex=JSON.parse(fs.readFileSync(new URL('../assets/geography/municipalities/index.json',import.meta.url),'utf8'));
 assert.deepEqual(data.kommunerOslo54,cachedMap.states.map(state=>state.n));assert.equal(cachedIndex.counties.find(county=>county.code==='03').quizCount,54);
 assert.equal(board(legacyConfig),'v1:{"game":"kommuner","county":"03"}');
 assert.equal(board(currentConfig),'v1:{"game":"kommuner","county":"03","variant":"oslo-surroundings-v3"}');
 assert.notEqual(board(legacyConfig),board(currentConfig));assert.equal(board({...currentConfig,language:'en'}),board(currentConfig));
 const {env,db}=fixture(),now=Date.now(),legacy=create(legacyConfig,now),removed=data.kommunerOslo54.find(name=>!data.kommuner['03'].includes(name));
 assert(removed,'The smaller municipality quiz removes an original54 target');assert.equal(legacy.targets.length,54);
 const current=create(currentConfig,now);assert.deepEqual(current.targets.slice().sort(),data.kommuner['03'].slice().sort());assert(!current.targets.includes(removed));
 // Restore a cached-client round at the original board, including a question
 // which is absent from the reduced map. Existing scores must stay alongside it.
 const index=legacy.targets.indexOf(removed);[legacy.targets[0],legacy.targets[index]]=[legacy.targets[index],legacy.targets[0]];
 [legacy.plan[0],legacy.plan[index]]=[legacy.plan[index],legacy.plan[0]];legacy.plan.forEach((question,index)=>question.index=index);issue(legacy,now);
 const token='c'.repeat(64),key=Buffer.from(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(token))).toString('hex');
 db.prepare('INSERT INTO sessions(token_hash,board,state_json,revision,expires_at) VALUES(?,?,?,0,?)').run(key,board(legacyConfig),JSON.stringify(legacy),now+60000);
 db.prepare('INSERT INTO scores(run_hash,board,nickname,score,time_ms,created_at) VALUES(?,?,?,?,?,?)').run('before-map-change',board(legacyConfig),'Existing54',5400,200,1);
 const call=async(url,input)=>{const response=await worker.fetch(req(url,input,token),env);return {status:response.status,body:await response.json()};};
 for(let i=0;i<legacy.targets.length;i++){
  if(i)assert.equal((await call('/next',{requestId:crypto.randomUUID()})).status,200);
  const question=legacy.plan[i],reply=await call('/answer',{requestId:crypto.randomUUID(),question:question.id,choice:question.target});
  assert.equal(reply.status,200);assert.equal(reply.body.board,board(legacyConfig));assert.equal(reply.body.complete,i===53);
 }
 assert.equal((await call('/publish',{requestId:crypto.randomUUID(),nickname:'Active54'})).status,200);
 const rows=(await call('/scores?config='+encodeURIComponent(JSON.stringify(legacyConfig)))).body.rows;
 assert.equal(rows.length,2);assert(rows.some(row=>row.nickname==='Existing54'&&row.score===5400));assert(rows.some(row=>row.nickname==='Active54'));
 assert.equal((await call('/scores?config='+encodeURIComponent(JSON.stringify(currentConfig)))).body.rows.length,0);
 assert.equal(db.prepare('SELECT board FROM sessions WHERE token_hash=?').get(key).board,board(legacyConfig));
 db.close();
});

test('Ringerike expands current Oslo to31 while cached30 sessions retain their own plan and board',async()=>{
 const oldConfig={game:'kommuner',county:'03',variant:'oslo-surroundings-v2'},currentConfig=municipalityConfig('03');
 const oldMap=JSON.parse(fs.readFileSync(new URL('../assets/geography/municipalities/county-03-v2.json',import.meta.url),'utf8'));
 assert.deepEqual(data.kommunerOslo30,oldMap.states.map(s=>s.n));assert.equal(data.kommunerOslo30.length,30);
 assert.deepEqual(data.kommuner['03'].slice().sort(),[...data.kommunerOslo30,'Ringerike'].sort());
 assert.equal(board(oldConfig),'v1:{"game":"kommuner","county":"03","variant":"oslo-surroundings-v2"}');assert.notEqual(board(oldConfig),board(currentConfig));
 const {env,db}=fixture(),now=Date.now(),old=create(oldConfig,now);assert.equal(old.targets.length,30);assert(!old.targets.includes('Ringerike'));
 const token='d'.repeat(64),key=Buffer.from(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(token))).toString('hex');
 db.prepare('INSERT INTO sessions(token_hash,board,state_json,revision,expires_at) VALUES(?,?,?,0,?)').run(key,board(oldConfig),JSON.stringify(old),now+60000);
 const call=async(url,input)=>{const r=await worker.fetch(req(url,input,token),env);return {status:r.status,body:await r.json()};};
 for(let i=0;i<30;i++){
  if(i)assert.equal((await call('/next',{requestId:crypto.randomUUID()})).status,200);
  const q=old.plan[i],reply=await call('/answer',{requestId:crypto.randomUUID(),question:q.id,choice:q.target});
  assert.equal(reply.status,200);assert.equal(reply.body.board,board(oldConfig));assert.equal(reply.body.complete,i===29);
 }
 assert.equal((await call('/publish',{requestId:crypto.randomUUID(),nickname:'Cached30'})).status,200);
 assert.equal((await call('/scores?config='+encodeURIComponent(JSON.stringify(oldConfig)))).body.rows[0].nickname,'Cached30');
 assert.deepEqual((await call('/scores?config='+encodeURIComponent(JSON.stringify(currentConfig)))).body.rows,[]);db.close();
});

test('language migration preserves scores and active runs and can be repeated',()=>{
 const {db}=fixture();
 for(const game of ['flags','capitals','flagcapital','places','countries','mapwiz'])for(const language of ['no','en']){
  const c=config({game,language,...(game==='mapwiz'?{categories:['flags']}:{} )}),old='v1:'+JSON.stringify(c),key=game+'-'+language;
  db.prepare('INSERT INTO scores VALUES(?,?,?,?,?,?)').run(key,old,key,123,456,789);
  db.prepare('INSERT INTO sessions VALUES(?,?,?,?,?)').run(key,old,JSON.stringify({config:c}),0,10000);
 }
 const migration=fs.readFileSync(new URL('../services/geography-scores/migrations/0001-shared-language-rankings.sql',import.meta.url),'utf8');db.exec(migration);db.exec(migration);
 assert.equal(db.prepare('SELECT COUNT(*) n FROM scores').get().n,12);assert.equal(db.prepare('SELECT COUNT(DISTINCT board) n FROM scores').get().n,6);
 for(const row of db.prepare('SELECT * FROM sessions').all()){
  const c=JSON.parse(row.state_json).config;assert.equal(row.board,board(c));assert.equal(c.language,row.token_hash.endsWith('-en')?'en':'no');
  const score=db.prepare('SELECT * FROM scores WHERE run_hash=?').get(row.token_hash);assert.equal(score.board,row.board);assert.equal(score.score,123);assert.equal(score.time_ms,456);assert.equal(score.nickname,row.token_hash);
 }
 db.close();
});


test('Statle Capitals has an isolated ranking and retains state-answer validation',()=>{
 const normal=config({game:'statle'}),capitals=config({game:'statle',variant:'capitals'});
 assert.notEqual(board(normal),board(capitals));
 assert.equal(board(capitals),board({...capitals,language:'en'}));
 assert.throws(()=>config({game:'statle',variant:'invented'}),/invalid_config/);
 const s=create(capitals,1000);
 assert.equal(s.targets.length,50);
 assert.throws(()=>answer(s,{question:s.current.id,choice:'Boston'},1100),/invalid_answer/);
 const wrong=s.targets.find(n=>n!==s.current.target);
 assert.equal(answer(s,{question:s.current.id,choice:wrong},1200).correct,false);
 for(let i=0;i<50;i++){
  answer(s,{question:s.current.id,choice:s.current.target},2000+i*1000);
  if(i<49)issue(s,2100+i*1000);
 }
 assert.ok(s.complete);assert.equal(s.found.length,50);
 assert.equal(s.config.variant,'capitals');
});


test('largest-city Statle rankings are separate from state and historical capital rounds',()=>{
 const original=config({game:'statle'}),old=config({game:'statle',variant:'capitals'}),advanced=config({game:'statle',variant:'largest-city'});
 assert.equal(new Set([original,old,advanced].map(board)).size,3);
 assert.equal(board(advanced),board({...advanced,language:'en'}));
 const s=create(advanced,1000);assert.equal(s.targets.length,50);
 for(let i=0;i<50;i++){
  answer(s,{question:s.current.id,choice:s.current.target},2000+i*1000);
  if(i<49)issue(s,2100+i*1000);
 }
 assert.ok(s.complete);assert.equal(s.found.length,50);assert.equal(s.config.variant,'largest-city');
});


test('six regional capital rounds keep their full country pools and separate rankings',()=>{
 for(const region of ['europe','asia','northAmerica','southAmerica','africa','oceania']){
  const normal=config({game:'kart',region}),capitals=config({game:'kart',region,variant:'capitals'});
  assert.notEqual(board(normal),board(capitals));assert.equal(board(capitals),board({...capitals,language:'en'}));
  const s=create(capitals,1000);assert.equal(s.targets.length,data.kart[region].length);
  assert.throws(()=>finish(s,1100),/incomplete/);
  const other=data.kart[region].find(n=>n!==s.current.target);
  assert.equal(answer(s,{question:s.current.id,choice:other},1200).correct,false);
  for(let i=0;i<s.targets.length;i++){
   answer(s,{question:s.current.id,choice:s.current.target},2000+i*1000);
   if(i<s.targets.length-1)issue(s,2100+i*1000);
  }
  assert.ok(s.complete);assert.equal(s.found.length,data.kart[region].length);assert.equal(s.config.variant,'capitals');
  assert.throws(()=>config({game:'kart',region,variant:'invented'}),/invalid_config/);
 }
 for(const region of ['rivers','lakes','seas','mountains'])assert.throws(()=>config({game:'kart',region,variant:'capitals'}),/invalid_config/);
});

test('regional capital API publishes a complete round only to its language-shared capital ranking',async()=>{
 const {env,db}=fixture(),capitalConfig={game:'kart',region:'southAmerica',variant:'capitals',language:'no'};
 const call=async(url,input,token)=>{const response=await worker.fetch(req(url,input,token),env);return{status:response.status,body:await response.json()};};
 try{
  assert.equal((await call('/session',{...capitalConfig,variant:'invented'})).status,400);
  assert.equal((await call('/session',{game:'kart',region:'rivers',variant:'capitals'})).status,400);
  const start=await call('/session',capitalConfig);assert.equal(start.status,201);assert.equal(start.body.config.variant,'capitals');
  assert.equal(start.body.questions.length,13);assert.deepEqual(start.body.questions.map(q=>q.target).sort(),[...data.kart.southAmerica].sort());
  const token=start.body.token,mutate=(url,input={})=>call(url,{requestId:crypto.randomUUID(),...input},token);
  assert.equal((await mutate('/publish',{nickname:'Too Early'})).status,400);
  assert.equal((await mutate('/answer',{question:start.body.question.id,choice:'Norge'})).status,400);
  for(let i=0;i<13;i++){
   const question=start.body.questions[i],input={requestId:crypto.randomUUID(),question:question.id,choice:question.target};
   const answerReply=await call('/answer',input,token);assert.equal(answerReply.status,200);assert.equal(answerReply.body.feedback.correct,true);
   assert.equal(answerReply.body.board,board(capitalConfig));assert.equal(answerReply.body.complete,i===12);
   if(i===0){const replay=await call('/answer',input,token);assert.equal(replay.status,200);assert.deepEqual(replay.body,answerReply.body,'an answer replay cannot add points twice');}
   if(i<12){const next=await mutate('/next');assert.equal(next.status,200);assert.equal(next.body.question.id,start.body.questions[i+1].id);}
  }
  const status=await call('/status',{},token);assert.equal(status.status,200);assert.equal(status.body.index,13);assert.equal(status.body.found,13);assert.equal(status.body.total,1300);
  const published=await mutate('/publish',{nickname:'South Cap Fixture'});assert.equal(published.status,200);assert.equal(published.body.saved,true);
  const rows=async input=>{const reply=await call('/scores?config='+encodeURIComponent(JSON.stringify(input)));assert.equal(reply.status,200);return reply.body.rows;};
  const norwegian=await rows(capitalConfig);assert.equal(norwegian.length,1);assert.equal(norwegian[0].nickname,'South Cap Fixture');assert.equal(norwegian[0].score,1300);
  assert.deepEqual(await rows({...capitalConfig,language:'en'}),norwegian);
  assert.deepEqual(await rows({game:'kart',region:'southAmerica'}),[],'normal country rounds use another ranking');
  assert.deepEqual(await rows({game:'kart',region:'southAmerica',variant:'strict'}),[],'legacy strict config still normalizes to the country ranking');
  assert.deepEqual(await rows({...capitalConfig,region:'europe'}),[],'other capital regions stay isolated');
  assert.equal(db.prepare('SELECT COUNT(*) n FROM scores').get().n,1);assert.equal(db.prepare('SELECT board FROM scores').get().board,board(capitalConfig));
 }finally{db.close();}
});

test('municipality centre rounds preserve all county pools and use separate language-shared boards',()=>{
 const boards=new Set();
 assert.equal(Object.keys(data.kommuner).length,15);
 for(const county of Object.keys(data.kommuner)){
  const normal=municipalityConfig(county),centres={...normal,questionMode:'centres'};
  const normalized=config(centres);assert.equal(normalized.questionMode,'centres');
  assert.notEqual(board(normal),board(centres));assert.equal(board(centres),board({...centres,language:'en'}));
  boards.add(board(normal));boards.add(board(centres));
  const s=create(centres,1000);assert.deepEqual(s.targets.slice().sort(),data.kommuner[county].slice().sort());
  assert.equal(s.plan.length,data.kommuner[county].length);assert.throws(()=>finish(s,1100),/incomplete/);
  for(let i=0;i<s.targets.length;i++){
   const q=s.current;assert.equal(answer(s,{question:q.id,choice:q.target},2000+i*1000).points,100);
   if(i<s.targets.length-1)issue(s,2100+i*1000);
  }
  assert.ok(s.complete);assert.equal(s.score,data.kommuner[county].length*100);
 }
 assert.equal(boards.size,30,'Each county has distinct normal and centre rankings');
 for(const variant of [undefined,'oslo-surroundings-v2','oslo-surroundings-v3']){
  const c={game:'kommuner',county:'03',...(variant?{variant}:{})},normal=create(c,1000),centres=create({...c,questionMode:'centres'},1000);
  assert.deepEqual(centres.targets.slice().sort(),normal.targets.slice().sort());
  assert.equal(normal.targets.length,variant===undefined?54:variant==='oslo-surroundings-v2'?30:31);
  assert.equal(board(c),'v1:'+JSON.stringify({game:'kommuner',county:'03',...(variant?{variant}:{})}));
 }
 for(const questionMode of ['capitals','normal','',null,0,{},[]])assert.throws(()=>config({...municipalityConfig('03'),questionMode}),/invalid_config/);
 for(const c of [{game:'bydeler',variant:'oslo-areas-v5'},{game:'kart',region:'europe'},{game:'statle'},{game:'flags'}])assert.throws(()=>config({...c,questionMode:'centres'}),/invalid_config/);
});

test('municipality centre API publishes only to its board while preserving normal scores and active sessions',async()=>{
 const {env,db}=fixture(),normalConfig=municipalityConfig('03'),centreConfig={...normalConfig,questionMode:'centres',language:'no'};
 const call=async(url,input,token)=>{const response=await worker.fetch(req(url,input,token),env);return{status:response.status,body:await response.json()};};
 const normalBoards=[normalConfig,{game:'kommuner',county:'03',variant:'oslo-surroundings-v2'},{game:'kommuner',county:'03'}];
 try{
  for(let i=0;i<normalBoards.length;i++)db.prepare('INSERT INTO scores VALUES(?,?,?,?,?,?)').run('normal-'+i,board(normalBoards[i]),'Existing '+i,666+i,1234,1000+i);
  const originalScores=db.prepare('SELECT * FROM scores ORDER BY run_hash').all();
  const normal=await call('/session',normalConfig);assert.equal(normal.status,201);
  const normalAnswer=await call('/answer',{requestId:crypto.randomUUID(),question:normal.body.question.id,choice:normal.body.question.target},normal.body.token);
  assert.equal(normalAnswer.status,200);assert.equal(normalAnswer.body.index,1);
  const normalStatus=await call('/status',{},normal.body.token);
  for(const invalid of [{...centreConfig,questionMode:'capital'},{game:'bydeler',variant:'oslo-areas-v5',questionMode:'centres'}])assert.equal((await call('/session',invalid)).status,400);
  const start=await call('/session',centreConfig);assert.equal(start.status,201);assert.equal(start.body.config.questionMode,'centres');
  assert.equal(start.body.config.variant,'oslo-surroundings-v3');assert.equal(start.body.questions.length,31);
  assert.deepEqual(start.body.questions.map(q=>q.target).sort(),data.kommuner['03'].slice().sort());
  const token=start.body.token,mutate=(url,input={})=>call(url,{requestId:crypto.randomUUID(),...input},token);
  assert.equal((await mutate('/publish',{nickname:'Too Early'})).status,400);
  assert.equal((await mutate('/answer',{question:start.body.question.id,choice:'Sandvika'})).status,400,'The server validates municipality identities rather than trusting a city label');
  for(let i=0;i<start.body.questions.length;i++){
   const q=start.body.questions[i],input={requestId:crypto.randomUUID(),question:q.id,choice:q.target};
   const reply=await call('/answer',input,token);assert.equal(reply.status,200);assert.equal(reply.body.board,board(centreConfig));
   assert.equal(reply.body.complete,i===30);
   if(!i)assert.deepEqual((await call('/answer',input,token)).body,reply.body,'An answer replay never awards duplicate points');
   if(i<30)assert.equal((await mutate('/next')).body.question.id,start.body.questions[i+1].id);
  }
  const published=await mutate('/publish',{nickname:'Centre Fixture'});assert.equal(published.status,200);assert.equal(published.body.saved,true);
  const rows=async c=>{const response=await call('/scores?config='+encodeURIComponent(JSON.stringify(c)));assert.equal(response.status,200);return response.body.rows;};
  const centreRows=await rows(centreConfig);assert.equal(centreRows.length,1);assert.equal(centreRows[0].nickname,'Centre Fixture');assert.equal(centreRows[0].score,3100);
  assert.deepEqual(await rows({...centreConfig,language:'en'}),centreRows);
  assert.deepEqual(await rows({...municipalityConfig('11'),questionMode:'centres'}),[],'Other counties do not inherit centre scores');
  for(let i=0;i<normalBoards.length;i++)assert.equal((await rows(normalBoards[i]))[0].nickname,'Existing '+i);
  assert.deepEqual(db.prepare('SELECT * FROM scores WHERE run_hash LIKE ? ORDER BY run_hash').all('normal-%'),originalScores);
  assert.deepEqual((await call('/status',{},normal.body.token)).body,normalStatus.body,'An already active normal round retains its state and board');
  assert.equal(db.prepare('SELECT COUNT(*) n FROM scores').get().n,4);
 }finally{db.close();}
});


test('attempt-only map scoring counts errors without a time penalty and preserves legacy timed sessions',()=>{
 const configs=[{game:'statle'},{game:'fylker'},{game:'kart',region:'europe'},{game:'kart',region:'rivers'},{game:'kart',region:'lakes',categories:['lakes','seas']},{game:'kommuner',county:'39'},{game:'bydeler',variant:'oslo-areas-v5'}];
 for(const c of configs)for(const misses of [0,1,2,3,5]){
  const s=create({...c,scoring:'attempts-v1'},0),q=s.current;
  const wrong=s.targets.find(name=>name!==q.target);
  for(let i=0;i<misses;i++)assert.equal(answer(s,{question:q.id,choice:wrong},60000+i*60000).correct,false);
  const result=answer(s,{question:q.id,choice:q.target},600000);
  assert.equal(result.band,Math.min(misses,3),c.game+' counts attempts after ten minutes');
  assert.equal(result.points,[100,75,50,0][Math.min(misses,3)]);
  assert.equal(s.index,1,'Wrong answers never advance to the next question');
  assert.equal(s.hints,0,'The error count resets per completed target');
  assert.equal(s.config.scoring,'attempts-v1');
  assert.equal(board(s.config),board(c),'The new rules retain the published normal board');
 }
 for(const c of configs){
  const old=create(c,0);assert.equal(answer(old,{question:old.current.id,choice:old.current.target},11000).band,2,'Cached pages and serialized sessions keep timed scoring');
  const current=create({...c,scoring:'attempts-v1'},0);assert.equal(answer(current,{question:current.current.id,choice:current.current.target,skip:true},1).band,3,'An explicit skip remains zero points');
 }
 for(const scoring of [null,'','attempts-v2',{},[]])assert.throws(()=>config({game:'statle',scoring}),/invalid_config/);
 assert.throws(()=>config({game:'capitals',scoring:'attempts-v1'}),/invalid_config/);
});

test('new attempts-based board queries retain every existing normal top ten without migrating records',async()=>{
 const {env,db}=fixture();
 const configs=[{game:'statle'},{game:'fylker'},...Object.keys(data.kart).map(region=>({game:'kart',region})),...Object.keys(data.kommuner).map(municipalityConfig),{game:'bydeler',variant:'oslo-areas-v5'}];
 for(const [i,c]of configs.entries())db.prepare('INSERT INTO scores VALUES(?,?,?,?,?,?)').run('existing-'+i,board(c),'Existing '+i,100+i,10000+i,1000+i);
 const before=db.prepare('SELECT * FROM scores ORDER BY run_hash').all();
 for(const [i,c]of configs.entries()){
  const response=await worker.fetch(req('/scores?config='+encodeURIComponent(JSON.stringify({...c,scoring:'attempts-v1',language:'en'}))),env);
  assert.equal(response.status,200);const {rows}=await response.json();assert.equal(rows.length,1);assert.equal(rows[0].nickname,'Existing '+i);assert.equal(rows[0].score,100+i);
 }
 assert.deepEqual(db.prepare('SELECT * FROM scores ORDER BY run_hash').all(),before,'Reading the new rule configuration never changes stored results');
 db.close();
});

test('flag-only country-click rounds have separate rankings and complete the same country pool',async()=>{
 const {env,db}=fixture(),call=async(url,body,token)=>{const r=await worker.fetch(req(url,body,token),env);return {status:r.status,body:await r.json()};};
 const c={game:'kart',region:'oceania',scoring:'attempts-v1',mode:'flags'};
 assert.deepEqual(config(c),{game:'kart',language:'no',region:'oceania',scoring:'attempts-v1',mode:'flags'});
 assert.notEqual(board(c),board({game:'kart',region:'oceania',scoring:'attempts-v1'}));
 assert.equal(board(c),board({...c,language:'en'}));
 assert.equal(board(c),board({...c,scoring:undefined}),'Session scoring does not split the mode leaderboard');
 const start=await call('/session',c);assert.equal(start.status,201);assert.equal(start.body.config.mode,'flags');
 assert.deepEqual(start.body.questions.map(q=>q.target).sort(),[...data.kart.oceania].sort());
 const token=start.body.token,mutate=(url,body={})=>call(url,{requestId:crypto.randomUUID(),...body},token);
 assert.equal((await mutate('/publish',{nickname:'Too early'})).status,400);
 for(const [i,q]of start.body.questions.entries()){
  const reply=await mutate('/answer',{question:q.id,choice:q.target});assert.equal(reply.status,200);assert.equal(reply.body.feedback.band,0);
  if(i<start.body.questions.length-1)assert.equal((await mutate('/next')).status,200);
 }
 assert.equal((await mutate('/publish',{nickname:'Flag cartographer'})).status,200);
 const rows=async c=>(await call('/scores?config='+encodeURIComponent(JSON.stringify(c)))).body.rows;
 assert.equal((await rows(c))[0].nickname,'Flag cartographer');assert.deepEqual(await rows({...c,language:'en'}),await rows(c));
 assert.deepEqual(await rows({game:'kart',region:'oceania'}),[],'A flag round never replaces a normal map result');
 for(const input of [{game:'statle',mode:'flags'},{game:'kart',region:'lakes',mode:'flags'},{game:'kart',region:'seas',mode:'flags'},{game:'kart',region:'mountains',mode:'flags'},{game:'kart',region:'europe',mode:'names'},{game:'kart',region:'europe',mode:null}])assert.throws(()=>config(input),/invalid_config/);
 db.close();
});

test('reduced rivers keep Lena, use a forty-one-target board and preserve cached49 targets',()=>{
 const removed=['Glomma','Ohio','Uruguay','Paraguay','Don','Elbe','Loire','Limpopo','Mackenzie','Jenisej'];
 assert.equal(data.kart.rivers.length,49,'The legacy pool remains frozen for old clients');
 assert.equal(data.kartRiversV2.length,41);assert.equal(new Set(data.kartRiversV2).size,41);
 assert.deepEqual(data.kart.rivers.filter(name=>!data.kartRiversV2.includes(name)).sort(),removed.slice().sort());
 assert.deepEqual(data.kartRiversV2.filter(name=>!data.kart.rivers.includes(name)).sort(),['Irrawaddy','Jordan']);
 for(const retained of ['Lena','Ob','Orange','Senegal','Irrawaddy','Jordan'])assert(data.kartRiversV2.includes(retained),retained+' was not approved for removal');
 const current={game:'kart',region:'rivers',variant:'rivers-v2',scoring:'attempts-v1'};
 const old={game:'kart',region:'rivers',scoring:'attempts-v1'};
 assert.notEqual(board(current),board(old),'Different question counts never compete on the same board');
 assert.equal(board(current),board({...current,language:'en'}));
 assert.equal(board(current),board({...current,scoring:undefined}));
 for(const [c,count]of [[current,41],[old,49]]){
  const session=create(c,0),restored=JSON.parse(JSON.stringify(session));
  assert.equal(restored.targets.length,count);assert.equal(restored.plan.length,count);
  assert.deepEqual(restored.targets.slice().sort(),(count===41?data.kartRiversV2:data.kart.rivers).slice().sort());
  for(const [i,q]of restored.plan.entries()){
   assert.equal(answer(restored,{question:q.id,choice:q.target},i*1000+100).correct,true);
   if(i<count-1)issue(restored,i*1000+200);
  }
  assert.equal(restored.complete,true);assert.equal(restored.score,count*100);
 }
 for(const c of [{game:'kart',region:'seas',variant:'rivers-v2'},{game:'kart',region:'europe',variant:'rivers-v2'},{game:'kart',region:'rivers',variant:'rivers-v3'},{game:'kart',region:'rivers',variant:'capitals'}])assert.throws(()=>config(c),/invalid_config/);
});

test('reduced river API publishes forty-one answers while old scores and active49 sessions survive',async()=>{
 const {env,db}=fixture(),call=async(url,body,token)=>{const response=await worker.fetch(req(url,body,token),env);return {status:response.status,body:await response.json()};};
 try{
  const old={game:'kart',region:'rivers',scoring:'attempts-v1'},current={...old,variant:'rivers-v2'};
  db.prepare('INSERT INTO scores VALUES(?,?,?,?,?,?)').run('published49',board(old),'Original49',4900,60000,1000);
  const original=db.prepare('SELECT * FROM scores WHERE run_hash=?').get('published49');
  const cached=await call('/session',old);assert.equal(cached.status,201);assert.equal(cached.body.questions.length,49);
  const prior=await call('/status',{},cached.body.token);
  assert.equal((await call('/answer',{requestId:crypto.randomUUID(),question:cached.body.question.id,choice:'Jordan'},cached.body.token)).status,400,'Cached49 clients cannot receive new targets');
  const start=await call('/session',current);assert.equal(start.status,201);assert.equal(start.body.questions.length,41);
  assert.equal(start.body.config.variant,'rivers-v2');
  assert.deepEqual(start.body.questions.map(q=>q.target).sort(),data.kartRiversV2.slice().sort());
  const token=start.body.token,mutate=(url,input={})=>call(url,{requestId:crypto.randomUUID(),...input},token);
  assert.equal((await mutate('/publish',{nickname:'Incomplete41'})).status,400);
  assert.equal((await mutate('/answer',{question:start.body.question.id,choice:'Ohio'})).status,400,'Removed targets cannot be submitted to the reduced round');
  for(const [i,q]of start.body.questions.entries()){
   const input={requestId:crypto.randomUUID(),question:q.id,choice:q.target};
   const response=await call('/answer',input,token);assert.equal(response.status,200);assert.equal(response.body.complete,i===40);
   if(i===0)assert.deepEqual((await call('/answer',input,token)).body,response.body,'Replayed reduced answers never score twice');
   if(i<40)assert.equal((await mutate('/next')).body.question.id,start.body.questions[i+1].id);
  }
  assert.equal((await mutate('/publish',{nickname:'Reduced41'})).status,200);
  const rows=async c=>{const response=await call('/scores?config='+encodeURIComponent(JSON.stringify(c)));assert.equal(response.status,200);return response.body.rows;};
  const reduced=await rows(current);assert.equal(reduced.length,1);assert.equal(reduced[0].nickname,'Reduced41');assert.equal(reduced[0].score,4100);
  assert.deepEqual(await rows({...current,language:'en'}),reduced);
  assert.equal((await rows(old))[0].nickname,'Original49');
  assert.deepEqual(db.prepare('SELECT * FROM scores WHERE run_hash=?').get('published49'),original,'Existing rankings never migrate or disappear');
  assert.deepEqual((await call('/status',{},cached.body.token)).body,prior.body,'An active49 session is unchanged by reduced sessions');
  assert(cached.body.questions.some(q=>q.target==='Ohio'));
  for(const [i,q]of cached.body.questions.entries()){
   const response=await call('/answer',{requestId:crypto.randomUUID(),question:q.id,choice:q.target},cached.body.token);assert.equal(response.status,200,'Cached49 questions still validate: '+q.target);
   if(i<48)assert.equal((await call('/next',{requestId:crypto.randomUUID()},cached.body.token)).status,200);
  }
  assert.equal((await call('/publish',{requestId:crypto.randomUUID(),nickname:'Cached49'},cached.body.token)).status,200);
  assert.equal((await rows(old)).length,2);assert.equal((await rows(current)).length,1);
  assert.deepEqual(db.prepare('SELECT * FROM scores WHERE run_hash=?').get('published49'),original);
 }finally{db.close();}
});

test('empty completed rounds cannot publish zero-point results',async()=>{
 const {env,db}=fixture();
 const call=async(url,body,token)=>{const response=await worker.fetch(req(url,body,token),env);return {status:response.status,body:await response.json()};};
 for(const game of ['countries','flags']){
  const start=await call('/session',{game}),token=start.body.token;
  let ended;
  if(game==='countries')ended=await call('/finish',{requestId:crypto.randomUUID()},token);
  else{const q=start.body.question;ended=await call('/answer',{requestId:crypto.randomUUID(),question:q.id,choice:q.options.find(x=>x!==q.target)},token);}
  assert.equal(ended.body.complete,true);assert.equal(ended.body.total,0);
  assert.equal((await call('/publish',{requestId:crypto.randomUUID(),nickname:'Empty round'},token)).status,400);
 }
 assert.equal(db.prepare('SELECT COUNT(*) AS n FROM scores').get().n,0);db.close();
});
