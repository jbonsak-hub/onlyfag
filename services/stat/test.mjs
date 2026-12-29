import { DatabaseSync } from 'node:sqlite';
import assert from 'node:assert/strict';
import worker from './worker.mjs';
import {defaultLevels,playableMask} from './pages.mjs';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
const sql = new DatabaseSync(':memory:');
const adapter=sql=>({
  prepare(query){
    const stmt=()=>sql.prepare(query);
    return {args:[],bind(...args){this.args=args;return this;},first(){return stmt().get(...this.args)},all(){return {results:stmt().all(...this.args)}},run(){return stmt().run(...this.args)}};
  },batch(list){return Promise.resolve(list.map(s=>s.all()))}
});
const DB=adapter(sql);
const origin='https://onlyfag.no';
let cookie='',now=Date.parse('2026-12-23T08:00:00Z');
Date.now=()=>now;
const env={DB,STAT_PASSWORD:'local-test-only'};
const send=async(path,body,opts={})=>{
  const text=typeof body==='object'?JSON.stringify(body):body;
  let req=new Request(origin+path,{method:body!==undefined?'POST':'GET',body:text,
    headers:{Cookie:cookie,'CF-Connecting-IP':opts.ip||'192.0.2.1','User-Agent':opts.ua||'Mozilla/5.0 testing',
      'Content-Type':typeof body==='object'?'application/json':'application/x-www-form-urlencoded',
      'Content-Length':String(text?.length||0),Origin:origin,...opts.headers}});
  Object.defineProperty(req,'cf',{value:{country:opts.country||'NO',region:'Oslo'}});
  const result=await worker.fetch(req,env,{waitUntil(){}});return result;
};
const event=(row,opts)=>send('/stat/event',{subject:'geografi',category:'verden',quiz:'geokampen',kind:'page',source:'search',...row},opts);
const get=async(period='7')=>(await send('/stat/data?period='+period)).json();
for(const [path,next] of [['/jb/globus','globus'],['/jb/globus/','globus'],['/stat','stat'],['/stat/','stat'],['/jb/mapwiz','mapwiz'],['/jb/mapwiz/','mapwiz'],['/jb/mapwiz?filter=previous','mapwiz-previous'],['/jb/mapwiz?filter=new','mapwiz-new'],['/jb/mapwiz?filter=states','mapwiz-states']]){
  const res=await send(path);
  assert.equal(res.status,303);
  assert.equal(res.headers.get('location'),'/jb?next='+next);
  const login=await (await send(res.headers.get('location'))).text();
  assert.match(login,/action="\/jb\/login"/);
  assert(login.includes('name="next" value="'+next+'"'));
}
assert.match(await (await send('/jb')).text(),/type="password"/);
assert.equal((await send('/jb/not-a-page')).status,404);
assert.equal((await send('/jb/login')).status,405);
assert.equal((await send('/stat/login','password=x')).status,404);
const globePath='/jb/globus-data';
const initialGlobe={revision:0,values:[109,35,60,78,128,55]};
const globeRead=await send(globePath);
assert.equal(globeRead.status,200);
assert.match(globeRead.headers.get('cache-control'),/no-store/);
assert.equal(globeRead.headers.get('cdn-cache-control'),'no-store');
assert.deepEqual(await globeRead.json(),initialGlobe);
assert.equal((await send(globePath,initialGlobe)).status,401);
assert.equal((await send('/jb/globus',initialGlobe)).status,405);
assert.equal((await worker.fetch(new Request(origin+globePath,{method:'DELETE'}),env,{})).status,405);
const seed={revision:0,values:defaultLevels};
const levels=()=>send('/jb/levels?v=6');
const publicPath='/stat/mapwiz-levels?v=6';
const save=(version,headers)=>send('/jb/levels?v=6',version,{headers});
assert.equal(defaultLevels.length,1124);
assert.deepEqual([0,1,2].map(i=>defaultLevels.slice(1093).split(i).length-1),[13,15,3]);
assert.equal(defaultLevels.slice(992,1093).split('1').length-1,18);
assert.match(defaultLevels.slice(992,1093),/^[01]+$/);
const previousDefault=defaultLevels.slice(0,992);
for(const url of ['/jb/levels?v=4','/stat/mapwiz-levels?v=4']){
  assert.deepEqual(await (await send(url)).json(),{revision:0,values:previousDefault});
}
const legacyDefault=defaultLevels.slice(0,842);
for(const url of ['/jb/levels','/stat/mapwiz-levels','/jb/levels?v=3']){
  assert.deepEqual(await (await send(url)).json(),{revision:0,values:legacyDefault});
}
assert.deepEqual(await (await send(publicPath)).json(),seed);
assert.deepEqual(await (await levels()).json(),seed);
assert.equal(sql.prepare("SELECT count(*) c FROM sqlite_master WHERE name LIKE 'mapwiz_settings%'").get().c,0);
assert.equal((await send(publicPath,seed)).status,405);
for(const method of ['HEAD','PUT','DELETE','OPTIONS'])assert.equal((await worker.fetch(new Request(origin+publicPath,{method}),env,{})).status,405);
assert.equal((await save(seed)).status,401);
assert.equal((await save(seed,{Origin:'https://example.invalid'})).status,403);
assert.equal((await send('/stat/data')).status,401);
assert.equal((await send('/jb/login','password=wrong')).status,401);
assert.equal((await send('/jb/login','password=local-test-only',{headers:{Origin:'https://example.org'}})).status,403);
const login=await send('/jb/login','password=local-test-only');
assert.equal(login.status,303);
assert.equal(login.headers.get('location'),'/jb');
assert.match(login.headers.get('Set-Cookie'),/^__Host-ofJB=.*Path=\/; Secure;/);
assert.match(login.headers.get('Set-Cookie'),/HttpOnly; SameSite=Strict/);
cookie=login.headers.get('Set-Cookie').split(';')[0];
for(const path of ['/stat','/jb','/jb/mapwiz','/jb/globus','/jb/globus/']){
  const res=await send(path);
  assert.equal(res.status,200);
  assert.match(res.headers.get('cache-control'),/no-store/);
  const html=await res.text();
  assert.doesNotMatch(html,/type="password"/);
  if(path==='/stat')assert(html.includes('id="globe-starts"'));
  if(path==='/jb')assert(html.includes('href="/jb/globus"'));
  const csp=res.headers.get('content-security-policy');
  if(path.startsWith('/jb/globus')){
    assert(csp.includes("script-src 'self'"));
    assert(csp.includes("worker-src 'self'"));
    assert(csp.includes("img-src 'self' data: blob:"));
    assert(csp.includes('https://tiles.maps.eox.at'));
    assert(csp.includes('https://elevation-tiles-prod.s3.amazonaws.com'));
    assert(csp.includes('https://storage.googleapis.com/global-surface-water/;'));
    assert(html.includes('physical-globe/welcome.js'));
  }else{
    assert(!csp.includes("script-src 'self'"));
    assert(!csp.includes('tiles.maps.eox.at'));
  }
  if(path==='/jb/mapwiz'){
    const {rows,previousSize,themeLabels}=JSON.parse(html.match(/<script id="data" type="application\/json">([\s\S]+?)<\/script>/)[1]);
    assert.equal(previousSize,992);
    assert.equal(rows.length,defaultLevels.length);
    for(const [index,[kind,,base,,answer]] of rows.slice(previousSize).entries()){
      assert(themeLabels[kind]&&answer);
      assert.equal(base,+defaultLevels[previousSize+index]);
    }
  }
  for(const [,src] of html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script\s*>/gi)){
    const hash=createHash('sha256').update(src).digest('base64');
    assert(res.headers.get('content-security-policy').includes("'sha256-"+hash+"'"));
  }
}
assert.equal((await send('/jb?next=globus')).headers.get('location'),'/jb/globus');
const globeSave=(data,headers)=>send(globePath,data,{headers});
assert.equal((await globeSave(initialGlobe,{Origin:'https://example.invalid'})).status,403);
assert.equal((await globeSave(initialGlobe,{'Content-Length':'1025'})).status,413);
assert.equal((await globeSave(initialGlobe,{'Content-Type':'text/plain'})).status,415);
assert.equal((await globeSave('{',{'Content-Type':'application/json'})).status,400);
assert.equal((await globeSave({...initialGlobe,extra:true})).status,400);
for(const revision of [null,-1,'0',1.1,Number.MAX_SAFE_INTEGER,Number.MAX_SAFE_INTEGER+1])
  assert.equal((await globeSave({...initialGlobe,revision})).status,400);
for(const values of [null,'',[],[1,1,1,1,1],[1,1,1,1,1,1,1],[-1,1,1,1,1,1],[1,'1',1,1,1,1],[1,1,1.1,1,1,1],
  [1,1,1,151,1,1],[1,1,1,1,201,1],[1,1,1,1,1,151]])assert.equal((await globeSave({revision:0,values})).status,400);
assert.equal((await globeSave({...initialGlobe,revision:1})).status,409);
assert.equal(sql.prepare("SELECT count(*) c FROM sqlite_master WHERE name='globe_settings'").get().c,0);
let latestGlobe=initialGlobe;
for(const values of [[0,150,150,150,200,150],[150,0,0,0,0,0]]){
  const change={revision:latestGlobe.revision,values};
  const results=await Promise.all([globeSave(change),globeSave(change)]);
  assert.deepEqual(results.map(r=>r.status).sort(),[200,409]);
  latestGlobe={revision:change.revision+1,values};
  for(const res of results)assert.deepEqual(await res.json(),latestGlobe);
  assert.deepEqual(await (await send(globePath)).json(),latestGlobe);
}
const staleGlobe=await globeSave(initialGlobe);
assert.equal(staleGlobe.status,409);
assert.deepEqual(await staleGlobe.json(),latestGlobe);
assert.equal((await send('/jb?next=stat')).headers.get('location'),'/stat');
assert.equal((await send('/jb?next=mapwiz')).headers.get('location'),'/jb/mapwiz');
assert.equal((await send('/jb?next=mapwiz-new')).headers.get('location'),'/jb/mapwiz?filter=new');
assert.equal((await send('/jb?next=mapwiz-previous')).headers.get('location'),'/jb/mapwiz?filter=previous');
assert.equal((await send('/jb?next=mapwiz-states')).headers.get('location'),'/jb/mapwiz?filter=states');
assert.equal((await send('/jb?next=https://example.invalid')).status,200);
assert.equal((await save(seed,{'Content-Type':'text/plain'})).status,415);
assert.equal((await save(seed,{'Content-Length':String(defaultLevels.length+129)})).status,413);
assert.equal((await send('/jb/levels',{...seed,values:legacyDefault})).status,426);
assert.equal((await send('/jb/levels?v=4',{...seed,values:previousDefault})).status,426);
assert.equal((await save({...seed,extra:1})).status,400);
for(const revision of [null,-1,1.1,'0'])assert.equal((await save({...seed,revision})).status,400);
for(const values of [null,[],{},false,'',defaultLevels+'2','x'+defaultLevels.slice(1)])assert.equal((await save({...seed,values})).status,400);
for(const count of [13,14]){
  let remain=count;
  const values=[...defaultLevels].map((v,i)=>playableMask[i]==='0'?'0':remain-->0?'0':v==='0'?'1':v).join('');
  assert.equal((await save({revision:4,values})).status,count===13?422:409);
}
const assigned={revision:1,values:[...defaultLevels].map(x=>String((Number(x)+1)%3)).join('')};
const concurrent=await Promise.all([save({...assigned,revision:0}),save({...assigned,revision:0})]);
assert.deepEqual(concurrent.map(x=>x.status).sort(),[200,409]);
for(const result of concurrent)assert.deepEqual(await result.json(),assigned);
assert.deepEqual(await (await levels()).json(),assigned);
assert.deepEqual(await (await send(publicPath)).json(),assigned);
assert.equal((await send(publicPath,assigned)).status,405);
const update=await save({...seed,revision:1});
assert.equal(update.status,200);
assert.deepEqual(await update.json(),{revision:2,values:defaultLevels});
assert.equal((await save(assigned)).status,409);
assert.equal(sql.prepare('SELECT revision FROM mapwiz_settings_v6 WHERE id=1').get().revision,2);
// A fresh v6 read may extend older tables, but cannot modify them.
const migrated=new DatabaseSync(':memory:');
migrated.exec(readFileSync(new URL('./migrations/20261225_jb_mapwiz_settings.sql',import.meta.url),'utf8'));
const old=assigned.values.slice(0,842);
migrated.prepare("INSERT INTO mapwiz_settings VALUES (1,99,?)").run(old);
env.DB=adapter(migrated);
const extended={revision:99,values:old+defaultLevels.slice(842)};
assert.deepEqual(await (await levels()).json(),extended);
assert.deepEqual(await (await send(publicPath)).json(),extended);
assert.equal(migrated.prepare("SELECT count(*) c FROM sqlite_master WHERE name='mapwiz_settings_v4'").get().c,0);
migrated.exec(readFileSync(new URL('./migrations/20261225_jb_mapwiz_v4.sql',import.meta.url),'utf8'));
const v4=assigned.values.slice(0,992);
migrated.prepare("INSERT INTO mapwiz_settings_v4 VALUES (1,100,?)").run(v4);
const upgraded={revision:100,values:v4+defaultLevels.slice(992)};
assert.deepEqual(await (await levels()).json(),upgraded);
assert.deepEqual(await (await send(publicPath)).json(),upgraded);
assert.deepEqual(await (await send('/jb/levels?v=4')).json(),{revision:100,values:v4});
assert.deepEqual(await (await send('/stat/mapwiz-levels')).json(),{revision:100,values:old});
assert.equal(migrated.prepare("SELECT count(*) c FROM sqlite_master WHERE name='mapwiz_settings_v6'").get().c,0);
migrated.exec(readFileSync(new URL('./migrations/20261225_jb_mapwiz_v5.sql',import.meta.url),'utf8'));
const v5=v4+assigned.values.slice(992,1093).replace(/[012]/g,x=>String((+x+1)%3));
migrated.prepare("INSERT INTO mapwiz_settings_v5 VALUES (1,100,?)").run(v5);
assert.deepEqual(await (await levels()).json(),{revision:100,values:v5+defaultLevels.slice(1093)});
assert.deepEqual(await (await send('/stat/mapwiz-levels?v=5')).json(),{revision:100,values:v5});
const loginV4=await send('/jb/login','password=local-test-only&next=mapwiz-new');
const originalCookie=cookie;
cookie=loginV4.headers.get('Set-Cookie').split(';')[0];
assert.equal(loginV4.headers.get('location'),'/jb/mapwiz?filter=new');
assert.equal((await save({revision:99,values:old})).status,400);
assert.equal((await send('/jb/levels',{revision:99,values:old})).status,426);
assert.equal((await send('/jb/levels?v=4',{revision:100,values:v4})).status,426);
assert.equal((await send('/jb/levels?v=5',{revision:100,values:v5})).status,426);
assert.equal((await save(extended)).status,409);
const newer={revision:100,values:defaultLevels.slice(0,842)+assigned.values.slice(842)};
const results=await Promise.all([save(newer),save(newer)]);
assert.deepEqual(results.map(x=>x.status).sort(),[200,409]);
const updated={...newer,revision:101};
assert.equal(migrated.prepare("SELECT levels FROM mapwiz_settings_v5").get().levels,v5);
assert.deepEqual(await (await send('/stat/mapwiz-levels?v=5')).json(),{revision:101,values:updated.values.slice(0,1093)});
for(const res of results)assert.deepEqual(await res.json(),updated);
assert.deepEqual(await (await send('/stat/mapwiz-levels')).json(),{revision:101,values:legacyDefault});
assert.deepEqual(await (await send('/stat/mapwiz-levels?v=4')).json(),{revision:101,values:updated.values.slice(0,992)});
assert.equal((await send('/jb/levels',{revision:100,values:old})).status,426);
assert.equal((await save(updated)).status,200);
assert.deepEqual(await (await levels()).json(),{...updated,revision:102});
assert.equal(migrated.prepare('SELECT levels FROM mapwiz_settings_v4 WHERE id=1').get().levels,v4);
assert.equal(migrated.prepare('SELECT levels FROM mapwiz_settings WHERE id=1').get().levels,old);
const path7='/jb/levels?v=7';
const first7=await (await send(path7)).json();
assert.equal(first7.values,updated.values+'101011100');
assert.equal(first7.revision,102);
assert.equal(first7.edits[1128].name,'Kazungula');
assert.deepEqual([1129,1130,1131,1132].map(i=>first7.edits[i].name),['Mississippideltaet','Madeira','Mallorca','Ibiza']);
assert.equal((await send('/jb?next=mapwiz-map')).headers.get('location'),'/jb/mapwiz?view=map');
assert.equal((await send(path7,first7,{headers:{Cookie:''}})).status,401);
const custom={name:'Testbyen',type:'cities',lat:-23.5,lon:0,description:'Ved elva',geo:'AF'};
const body7={...first7,values:first7.values+'2',edits:{...first7.edits,0:null,1133:custom}};
for(const invalid of [{lat:91},{lon:-181},{type:'bad'},{description:'<img>'},{name:''},{lat:'12'}]){
  assert.equal((await send(path7,{...body7,edits:{...body7.edits,1133:{...custom,...invalid}}})).status,400);
}
assert.equal((await send(path7,{...first7,values:body7.values})).status,400);
const both=await Promise.all([send(path7,body7),send(path7,body7)]);
assert.deepEqual(both.map(r=>r.status).sort(),[200,409]);
const persisted=await (await send('/stat/mapwiz-levels?v=7')).json();
assert.deepEqual(persisted,{...body7,revision:103});
assert.equal((await save({...updated,revision:103})).status,426);
assert.deepEqual(await (await levels()).json(),{revision:103,values:updated.values});
persisted.edits[1133]={...custom,lat:38.9,name:'Testby 2'};
assert.equal((await send(path7,persisted)).status,200);
assert.deepEqual((await (await send(path7)).json()).edits[1133],persisted.edits[1133]);
// A v7 database with a custom row at 1129 must keep that ID. A v8 deletion
// must stay deleted even when the old v7 table still exists.
migrated.exec('DROP TABLE mapwiz_settings_v8; CREATE TABLE mapwiz_settings_v7(id INTEGER PRIMARY KEY,revision INTEGER,levels TEXT,edits TEXT)');
migrated.prepare('INSERT INTO mapwiz_settings_v7 VALUES (1,105,?,?)').run(first7.values.slice(0,1129)+'2',JSON.stringify({...Object.fromEntries(Object.entries(first7.edits).slice(0,5)),1129:custom}));
const existing=await (await send(path7)).json();
assert.equal(existing.revision,106);
assert.deepEqual(existing.edits[1129],custom);
assert.equal(existing.edits[1130].name,'Mississippideltaet');
existing.edits[1130]=null;
assert.equal((await send(path7,existing)).status,200);
assert.deepEqual(await (await send(path7)).json(),{...existing,revision:107});
migrated.close();env.DB=DB;cookie=originalCookie;
assert.deepEqual((await get()).total.visitors,0);
assert.equal((await event({foo:'illegal'})).status,400);
assert.equal((await event({quiz:'__proto__'})).status,400);
assert.equal((await event({subject:'naturfag'})).status,400);
assert.equal((await event({},{headers:{DNT:'1'}})).status,204);
assert.equal((await event({},{ua:'Googlebot'})).status,204);
assert.equal((await event({},{headers:{Origin:'https://example.com'}})).status,403);
assert.equal((await get()).total.views,0);
assert.equal((await event({})).status,204);
now+=1000;
assert.equal((await event({kind:'play',source:'internal'})).status,204);
now+=1000;
assert.equal((await event({subject:'fysikk',category:'',quiz:'',source:'internal'})).status,204);
now+=1000;
assert.equal((await event({subject:'fysikk',category:'formler',quiz:'',source:'internal',kind:'open'})).status,204);
now+=1800000;
assert.equal((await event({subject:'home',category:'',quiz:'',source:'direct'})).status,204);
assert.equal((await event({subject:'naturfag',category:'kjemi',quiz:'',source:'school'},{ip:'192.0.2.2',country:'SE',ua:'iPhone Mobile'})).status,204);
const r=await get('today');
console.log(r.total,r.timeline,r.subjects,r.quizzes,r.sources);
assert.equal(r.total.visits,3);assert.equal(r.total.visitors,2);assert.equal(r.total.views,4);
assert.equal(r.total.opens,3);assert.equal(r.total.plays,1);
assert.equal(r.timeline[0].key,'09');
assert.equal(r.subjects.length,3);assert.equal(r.categories.length,3);assert.equal(r.quizzes[0].visits,1);
assert.equal(r.sources.length,3);assert.equal(r.countries.length,2);assert.equal(r.regions.length,1);
assert.equal((await get('yesterday')).total.views,0);
// Repeated starts in the same document and visit are distinct games, not page opens.
const globePlay={quiz:'globusquiz',kind:'play',source:'internal'};
for(let i=0;i<3;i++){
  now+=1000;
  assert.equal((await event(globePlay)).status,204);
}
const afterStarts=await get('today');
assert.equal(afterStarts.catalog.quizzes.globusquiz,'Globusquiz på forsiden');
const globeRow=afterStarts.quizzes.find(q=>q.key==='globusquiz');
assert.equal(globeRow.plays,3);
assert.equal(globeRow.visits,1);
assert.equal(globeRow.opens,0);
assert.equal(globeRow.views,0);
assert.equal(afterStarts.total.plays,r.total.plays+3);
assert.equal(afterStarts.total.opens,r.total.opens);
assert.equal(afterStarts.total.views,r.total.views);
assert.equal(afterStarts.total.visits,r.total.visits);
assert.equal((await get('7')).quizzes.find(q=>q.key==='globusquiz').plays,3);
assert.equal((await get('yesterday')).quizzes.some(q=>q.key==='globusquiz'),false);
assert.equal((await send('/stat/data?period=999')).status,400);
assert.doesNotMatch(JSON.stringify(sql.prepare('select * from activity').all()),/192\.0\.2|Mozilla|iPhone|local-test-only/);
const s=cookie;
assert.equal((await send('/jb/logout','',{headers:{Origin:'https://example.invalid'}})).status,403);
assert.equal((await send('/jb/logout','')).status,204);
assert.equal((await globeSave(latestGlobe)).status,401);
assert.deepEqual(await (await send(globePath)).json(),latestGlobe);
assert.equal((await send('/jb/globus')).status,303);
assert.equal((await save(seed)).status,401);
assert.equal((await send('/jb/mapwiz')).status,303);
assert.equal((await send('/stat/logout','')).status,204);
assert.equal((await send('/stat/data')).status,401);
for(let n=0;n<7;n++)assert.equal((await send('/jb/login','password=x')).status,n<6?401:429);
now+=960000;
const afterDelay=await send('/jb/login','password=local-test-only&next=mapwiz');
assert.equal(afterDelay.headers.get('Location'),'/jb/mapwiz');
cookie=afterDelay.headers.get('Set-Cookie').split(';')[0];
assert.notEqual(cookie,s);
assert.equal((await send('/stat/data')).status,200);
now+=28800001;
assert.equal((await send('/stat/data')).status,401);
await worker.scheduled({scheduledTime:now+90*86400000},env);
assert.equal(sql.prepare('select count(*) as c from activity').get().c,0);
assert.deepEqual(await (await send(publicPath)).json(),{...seed,revision:2});
console.log('PASS: JB, MapWiz GET alias, revision, validation, CSP, auth, throttle, inputs, aggregate counts, timezone, daily ranges, retention');
