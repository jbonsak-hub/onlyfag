import { DatabaseSync } from 'node:sqlite';
import assert from 'node:assert/strict';
import worker from './worker.mjs';
const sql = new DatabaseSync(':memory:');
const DB={
  prepare(query){
    const stmt=()=>sql.prepare(query);
    return {args:[],bind(...args){this.args=args;return this;},first(){return stmt().get(...this.args)},all(){return {results:stmt().all(...this.args)}},run(){return stmt().run(...this.args)}};
  },batch(list){return Promise.resolve(list.map(s=>s.all()))}
};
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
assert.match(await (await send('/stat')).text(),/type="password"/);
assert.equal((await send('/stat/data')).status,401);
assert.equal((await send('/stat/login','password=wrong')).status,401);
assert.equal((await send('/stat/login','password=local-test-only',{headers:{Origin:'https://example.org'}})).status,403);
const login=await send('/stat/login','password=local-test-only');
assert.equal(login.status,303);
assert.match(login.headers.get('Set-Cookie'),/HttpOnly; SameSite=Strict/);
cookie=login.headers.get('Set-Cookie').split(';')[0];
assert.doesNotMatch(await (await send('/stat')).text(),/type="password"/);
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
assert.equal((await send('/stat/logout','')).status,204);
assert.equal((await send('/stat/data')).status,401);
for(let n=0;n<7;n++)assert.equal((await send('/stat/login','password=x')).status,n<6?401:429);
now+=960000;
cookie=(await send('/stat/login','password=local-test-only')).headers.get('Set-Cookie').split(';')[0];
assert.notEqual(cookie,s);
assert.equal((await send('/stat/data')).status,200);
now+=28800001;
assert.equal((await send('/stat/data')).status,401);
await worker.scheduled({scheduledTime:now+90*86400000},env);
assert.equal(sql.prepare('select count(*) as c from activity').get().c,0);
console.log('PASS: auth, throttle, inputs, aggregate counts, timezone, daily ranges, retention');
