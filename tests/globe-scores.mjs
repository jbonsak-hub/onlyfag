// node --test tests/globe-scores.mjs (Node 24). No HTTP calls or Cloudflare bindings.
import test from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {readFileSync} from 'node:fs';
import worker from '../services/globe-quiz/worker.mjs';
import {drawQuestions,mapwizCatalog,currentLevels} from '../assets/geography/globe-quiz/game.js';

const targets = JSON.parse(readFileSync(new URL('../assets/geography/globe-quiz/targets.json', import.meta.url)));
const origin = 'https://onlyfag.no';

function fixture(t) {
  const db = new DatabaseSync(':memory:');
  t.after(() => db.close());
  // Existing geography tables deliberately have no globe-specific columns.
  db.exec(`CREATE TABLE scores (id TEXT PRIMARY KEY);
           INSERT INTO scores VALUES ('mapwiz');
           CREATE TABLE sessions (id TEXT PRIMARY KEY);
           INSERT INTO sessions VALUES ('another-game');`);
  const statement = (sql, args=[]) => ({
    bind: (...values) => statement(sql, values),
    async first() { return db.prepare(sql).get(...args) ?? null; },
    async all() { return {results:db.prepare(sql).all(...args)}; },
    async run() { return {meta:{changes:db.prepare(sql).run(...args).changes}}; }
  });
  const env = {
    CATALOG:targets,
    DB:{
      prepare:statement,
      async batch(statements) {
        db.exec('BEGIN');
        try {
          const result = [];
          for (const s of statements) result.push(await s.run());
          db.exec('COMMIT');
          return result;
        } catch (err) {
          db.exec('ROLLBACK');
          throw err;
        }
      }
    }
  };
  async function call(path, body, token, expected=200, site=origin) {
    const headers = {'Content-Type':'application/json'};
    if (site) headers.Origin = site;
    if (token) headers.Authorization = 'Bearer ' + token;
    const request = new Request('https://scores.test' + path, {
      method:body===undefined ? 'GET' : 'POST', body:JSON.stringify(body), headers
    });
    const response = await worker.fetch(request, env);
    const result = await response.json();
    assert.equal(response.status, expected, path + ' returned ' + JSON.stringify(result.error));
    return result;
  }
  const start = () => call('/start',{},null,201);
  return {db,env,call,start};
}

// A known displacement on the same meridian, independent of the game's
// distance calculation. Move towards the equator to avoid crossing a pole.
const guesses = (questions, km) => questions.map(({lat,lon}) => ({
  lat:lat + (lat>0 ? -1 : 1)*km*180/(Math.PI*6371.0088), lon
}));
const close = (value, expected) => assert(Math.abs(value-expected)<1e-7, value+' ≠ '+expected);

test('Published MapWiz inputs and the fallback snapshot agree, and level changes propagate', () => {
  const seed = JSON.parse(readFileSync(new URL('../assets/geography/mapwiz-levels.json',import.meta.url)));
  assert.deepEqual(mapwizCatalog(targets,seed.values),targets);
  assert.equal(mapwizCatalog(targets,'garbage'),targets);
  assert.equal(mapwizCatalog(targets,'0'.repeat(seed.ids.length)),targets);
  const clues=targets.filter(t=>t.answer);
  assert.equal(clues.length,Object.keys(seed.themes).length);
  assert.equal(clues.filter(t=>t.level==='medium').length,33);
  assert.equal(clues.filter(t=>t.level==='hard').length,3);
  assert.equal(clues.filter(t=>t.categoryLabel==='Fotballstadion').length,6);
  for (const t of clues) {
    assert.equal(t.answer,seed.themes[seed.ids[t.levelIndex]].answer);
    assert.equal(t.level,['easy','medium','hard'][seed.values[t.levelIndex]]);
  }
  assert.equal(clues.find(t=>t.site==='Sørpolen').lat,-90);
  assert.equal(targets.filter(t=>t.category==='states').length,50);
  assert.equal(targets.filter(t=>t.flag).length,139);
  assert.equal(targets.filter(t=>t.category==='countries').length,139);
  assert(targets.every(t=>t.description && t.name && t.id));
  assert.equal(new Set(targets.map(t=>t.levelIndex)).size,seed.ids.length);
  const flag=targets.find(t=>t.level==='easy' && t.flag);
  const values=[...seed.values];
  values[flag.levelIndex]='2';
  const changed=mapwizCatalog(targets,values.join('')).filter(t=>t.levelIndex===flag.levelIndex);
  assert.deepEqual(changed.map(t=>t.level),['hard','hard']);
  assert.equal(flag.level,'easy');
});

test('New games read public MapWiz levels, batches retain their own revision', async t=>{
  const {env,start,call}=fixture(t);
  delete env.CATALOG;
  const seed=JSON.parse(readFileSync(new URL('../assets/geography/mapwiz-levels.json',import.meta.url)));
  const assignments=seed.ids.map((id,i)=>JSON.parse(id)[0]==='states'?'0':1+i%2).join('');
  let reads=0;
  t.mock.method(globalThis,'fetch',async(url,options)=>{
    assert.equal(url,'https://onlyfag.no/stat/mapwiz-levels?v=7');
    assert.equal(options.method,'GET');
    return Response.json({revision:++reads,values:reads===1?assignments:seed.values});
  });
  const first=await start();
  assert.equal(first.source,'mapwiz');
  await start();
  const {questions}=await call('/batch',{offset:0,guesses:guesses(first.questions.slice(0,24),80)},first.token);
  assert.equal(reads,2);
  for (const t of [...first.questions,...questions]) {
    assert.equal(t.level,['easy','medium','hard'][assignments[t.levelIndex]]);
  }
});

test('Only authorized sessions can play and invalid data does not advance a round', async t => {
  const {db,env,call,start} = fixture(t);
  await call('/start',{},null,403,'https://unrelated.test');
  await call('/start',{},null,404,null);
  const {token,source,questions} = await start();
  assert.equal(source,'test');
  assert.match(token,/^[a-f0-9]{64}$/);
  assert.equal(questions.length,40);
  assert.notEqual(db.prepare('SELECT id FROM globe_games').get().id,token);
  const valid = guesses(questions.slice(0,21),120);
  for (const route of ['/batch','/finish','/name']) {
    for (const invalid of [null,'invalid','f'.repeat(64)]) await call(route,{},invalid,401);
  }
  await call('/name',{name:'Premature'},token,400);
  for (const bad of [{lat:91,lon:0},{lat:0,lon:-181},{lat:'0',lon:1},null]) {
    await call('/finish',{offset:0,guesses:[bad,...valid]},token,400);
  }
  await call('/finish',{offset:1,guesses:valid},token,409);
  await call('/batch',{offset:0,guesses:valid},token,400);
  await call('/finish',{offset:0,guesses:[...valid,...valid]},token,400);
  assert.equal(db.prepare('SELECT count FROM globe_games').get().count,0);
  env.LIMIT = {limit:async () => ({success:false})};
  await call('/start',{},null,429);
});

test('Qualification starts at 21, uses actual clicks and reveals no session data', async t => {
  const {db,call,start} = fixture(t);
  const {token,questions} = await start();
  const points = guesses(questions.slice(0,21),123);
  await call('/finish',{offset:0,guesses:points.slice(0,20)},token,400);
  assert.deepEqual((await call('/scores')).rows,[]);
  const payload = {offset:0,guesses:points,mean:0,count:999,merit:0,name:'Fake'};
  const finished = await call('/api/globe-quiz/finish',payload,token);
  const [row] = finished.rows;
  assert.equal(row.mine,true);
  assert.equal(row.count,21);
  assert.equal(row.name,'');
  close(row.mean,123);
  assert.equal(db.prepare('SELECT state FROM globe_games').get().state,null);
  assert.deepEqual(await call('/finish',payload,token),finished);
  await call('/batch',{offset:21,guesses:[]},token,409);
  assert.deepEqual((await call('/api/globe-quiz/scores')).rows,[{count:21,mean:row.mean,name:'',mine:false}]);
});

test('Batches append to the unplayed tail and retries never count twice', async t => {
  const {call,start} = fixture(t);
  const {token,questions} = await start();
  const first = {offset:0,guesses:guesses(questions.slice(0,24),10)};
  const response = await call('/batch',first,token);
  assert.equal(response.count,24);
  assert.equal(response.questions.length,24);
  assert.deepEqual(await call('/batch',first,token),response);
  questions.push(...response.questions);
  const next = {offset:24,guesses:guesses(questions.slice(24,48),30)};
  const more = await call('/batch',next,token);
  assert.equal(more.count,48);
  assert.deepEqual(await call('/batch',next,token),more);
  await call('/batch',first,token,409);
  const last = {offset:48,guesses:guesses(questions.slice(48,50),45)};
  const {rows} = await call('/finish',last,token);
  assert.equal(rows[0].count,50);
  close(rows[0].mean,(24*10+24*30+2*45)/50);
  const other = await start();
  await call('/batch',{offset:0,guesses:guesses(other.questions.slice(0,24),8)},other.token);
  const finished = await call('/finish',{offset:24,guesses:[]},other.token);
  assert.equal(finished.rows[0].count,24);
  close(finished.rows[0].mean,8);
});

test('Global top five favours precision, rewards long play, and isolates names and cleanup', async t => {
  const {db,env,call,start} = fixture(t);
  async function play(km,count=21) {
    const {token,questions} = await start();
    let offset=0;
    if (count>40) {
      const batch = await call('/batch',{offset,guesses:guesses(questions.slice(0,24),km)},token);
      questions.push(...batch.questions);
      offset=batch.count;
    }
    const {rows} = await call('/finish',{offset,guesses:guesses(questions.slice(offset,count),km)},token);
    return {token,rows};
  }
  const short = await play(75);
  const long = await play(80,50);
  assert.deepEqual(long.rows.map(r=>r.count),[50,21]);
  for (const name of ['<b>', 'www.example.com','a@b.example','x'.repeat(21),null]) {
    await call('/name',{name},short.token,400);
  }
  await call('/name',{name:'  A\u030Ase   E. '},short.token);
  await call('/name',{name:'Kai'},long.token);
  await call('/name',{name:'  '},long.token);
  const named = (await call('/scores')).rows;
  assert.deepEqual(named.map(r=>r.name),['','Åse E.']);
  for (const km of [110,50,100]) await play(km);
  const outside = await play(135,50);
  assert.equal(outside.rows.length,5);
  assert.equal(outside.rows.some(r=>r.mine),false);
  assert.deepEqual(outside.rows.map(r=>Math.round(r.mean)),[50,80,75,100,110]);
  const unfinished = await start();
  db.exec('UPDATE globe_games SET expires=0');
  await call('/finish',{offset:0,guesses:[]},unfinished.token,401);
  await call('/name',{name:'Late'},short.token,401);
  await worker.scheduled({},env);
  assert.equal(db.prepare('SELECT count(*) AS n FROM globe_games').get().n,5);
  assert.deepEqual((await call('/scores')).rows,outside.rows);
  assert.equal(db.prepare('SELECT id FROM scores').get().id,'mapwiz');
  assert.equal(db.prepare('SELECT id FROM sessions').get().id,'another-game');
});

test('Border mode sticks from start, midway, delayed activation or a retried finish', async t=>{
  const {call,start}=fixture(t);
  const read=async borders=>(await call('/scores'+(borders?'?borders=1':''))).rows;
  await call('/start',{borders:'no'},null,400);
  await call('/borders',{borders:true},null,401);
  const game=await call('/start',{borders:true},null,201);
  assert.equal(game.borders,true);
  const finish=async({token,questions},km,borders)=>call('/finish',{
    offset:0,guesses:guesses(questions.slice(0,21),km),borders
  },token);
  const first=await finish(game,10,false);
  assert.equal(first.borders,true);
  assert.deepEqual(await read(false),[]);
  assert.equal((await read(true)).length,1);

  const mid=await start();
  assert.equal(mid.borders,false);
  await call('/borders',{borders:false},mid.token,400);
  const mark=token=>call('/api/globe-quiz/borders',{borders:true},token);
  assert.deepEqual(await mark(mid.token),{borders:true});
  assert.deepEqual(await mark(mid.token),{borders:true});
  const batch={offset:0,guesses:guesses(mid.questions.slice(0,24),20),borders:false};
  assert((await call('/batch',batch,mid.token)).borders);
  const midway=await call('/finish',{offset:24,guesses:[]},mid.token);
  assert(midway.borders && midway.rows.some(r=>r.mine && r.count===24));

  // If the immediate notification fails, either subsequent call is enough.
  const missed=await start();
  assert((await call('/batch',{...batch,borders:true},missed.token)).borders);
  assert((await call('/finish',{offset:24,guesses:[]},missed.token)).borders);
  assert((await finish(await start(),30,true)).borders);
  assert.deepEqual(await read(false),[]);

  const late=await start();
  assert.equal((await finish(late,40)).borders,false);
  await call('/name',{name:'Tora'},late.token);
  assert.equal((await read(false))[0].name,'Tora');
  const moved=await mark(late.token);
  assert(moved.borders && moved.rows.some(r=>r.mine && r.name==='Tora'));
  assert.deepEqual(await finish(late,40,false),moved);
  assert.deepEqual(await read(false),[]);
  const publicRows=await read(true);
  assert.equal(publicRows.length,5);
  assert(publicRows.every(r=>!r.mine));
});

test('Old results need no migration, and cleanup keeps five on each board', async t=>{
  const {db,env,call}=fixture(t);
  db.exec(`CREATE TABLE globe_games (
    id TEXT PRIMARY KEY, expires INTEGER NOT NULL, state TEXT,
    count INTEGER NOT NULL DEFAULT 0, distance REAL NOT NULL DEFAULT 0,
    finished INTEGER, merit REAL, name TEXT NOT NULL DEFAULT ''
  );
  INSERT INTO globe_games VALUES ('existing',0,NULL,21,21,1,1,'Ada');`);
  for (const borders of [false,true]) {
    for(let i=1;i<=6;i++){
      const {token,questions}=await call('/start',{borders},null,201);
      const km=borders?i+10:i+20;
      await call('/finish',{offset:0,guesses:guesses(questions.slice(0,21),km)},token);
      await call('/name',{name:String(km)},token);
    }
  }
  const unfinished=await call('/start',{borders:true},null,201);
  db.exec('UPDATE globe_games SET expires=0');
  await call('/borders',{borders:true},unfinished.token,401);
  await worker.scheduled({},env);
  const normal=await call('/api/globe-quiz/scores');
  const assisted=await call('/api/globe-quiz/scores?borders=1');
  assert.equal(normal.borders,false);
  assert.equal(assisted.borders,true);
  assert.deepEqual(normal.rows.map(r=>r.name),['Ada','21','22','23','24']);
  assert.deepEqual(assisted.rows.map(r=>r.name),['11','12','13','14','15']);
  assert.equal(db.prepare('SELECT count(*) AS n FROM globe_games').get().n,10);
  assert.equal(db.prepare('SELECT count(*) AS n FROM globe_border_games').get().n,5);
});

test('Geography is varied across globe refills and offline single draws', () => {
  let n=583;
  const random=()=>((n=Math.imul(n,1664525)+1013904223>>>0)/4294967296);
  for(const size of [1,24,40]) {
    const state={}, stream=[];
    for(let i=0;i<400;i+=size) stream.push(...drawQuestions(targets,size,state,random));
    assert(stream.some(t=>t.geo==='EU:NO'));
    for(let i=0;i<stream.length;i++){
      const recent=stream.slice(Math.max(i-9,0),i+1);
      assert(recent.filter(t=>t.geo==='EU:NO').length<=1);
      assert.equal(new Set(recent.map(t=>t.name)).size,recent.length);
      assert.equal(new Set(recent.map(t=>t.site||t.name)).size,recent.length);
      assert(!(stream[i].answer && stream[i-1]?.answer));
    }
  }
});

test('An older level service preserves all manual assignments during rollout', async t=>{
  const edits='2010'.repeat(248);
  t.mock.method(globalThis,'fetch',async url=>Response.json({
    revision:3, values:url.endsWith('?v=4') ? edits : edits.slice(0,842)
  }));
  const {values}=await currentLevels('/jb/levels',targets);
  const seed=JSON.parse(readFileSync(new URL('../assets/geography/mapwiz-levels.json',import.meta.url)));
  assert.equal(values,edits+seed.values.slice(992));
});
