import { DatabaseSync } from 'node:sqlite';
import assert from 'node:assert/strict';
import worker from './worker.mjs';
import {defaultLevels,playableMask} from './pages.mjs';
import {createHash} from 'node:crypto';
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
for(const [path,next] of [['/stat','stat'],['/stat/','stat'],['/jb/mapwiz','mapwiz'],['/jb/mapwiz/','mapwiz']]){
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
const seed={revision:0,values:defaultLevels};
const levels=()=>send('/jb/levels');
const publicPath='/stat/mapwiz-levels';
const save=(version,headers)=>send('/jb/levels',version,{headers});
assert.deepEqual(await (await send(publicPath)).json(),seed);
assert.deepEqual(await (await levels()).json(),seed);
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
for(const path of ['/stat','/jb','/jb/mapwiz']){
  const res=await send(path);
  assert.equal(res.status,200);
  assert.match(res.headers.get('cache-control'),/no-store/);
  const html=await res.text();
  assert.doesNotMatch(html,/type="password"/);
  for(const [,src] of html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script\s*>/gi)){
    const hash=createHash('sha256').update(src).digest('base64');
    assert(res.headers.get('content-security-policy').includes("'sha256-"+hash+"'"));
  }
}
assert.equal((await send('/jb?next=stat')).headers.get('location'),'/stat');
assert.equal((await send('/jb?next=mapwiz')).headers.get('location'),'/jb/mapwiz');
assert.equal((await send('/jb?next=https://example.invalid')).status,200);
assert.equal((await save(seed,{'Content-Type':'text/plain'})).status,415);
assert.equal((await save(seed,{'Content-Length':'1025'})).status,413);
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
assert.equal(sql.prepare('SELECT revision FROM mapwiz_settings WHERE id=1').get().revision,2);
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
assert.equal((await send('/stat/data?period=999')).status,400);
assert.doesNotMatch(JSON.stringify(sql.prepare('select * from activity').all()),/192\.0\.2|Mozilla|iPhone|local-test-only/);
const s=cookie;
assert.equal((await send('/jb/logout','',{headers:{Origin:'https://example.invalid'}})).status,403);
assert.equal((await send('/jb/logout','')).status,204);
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
