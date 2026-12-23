import {test} from 'node:test';
import assert from 'node:assert/strict';
import {scoreUpdates} from '../geokampen/score-updates.js';

function setup(t, result={active:1,rows:[]}){
 const clock=t.mock.timers;
 clock.enable({apis:['Date','setInterval','setTimeout'], now:1_000});
 const log={requests:[],views:[],ticks:0,states:[],result};
 const updates=scoreUpdates({
  load(live,signal){
   log.requests.push({live,signal});
   return typeof log.result==='function'?log.result():log.result;
  },
  show:r=>log.views.push(r),
  status:s=>log.states.push(s),
  tick:()=>log.ticks++
 });
 const advance=async(ms=0)=>{clock.tick(ms);await Promise.resolve()};
 return {advance,updates,log};
}

test('Stop as soon as the last player finishes. Refresh only on request',async t=>{
 const {advance,updates,log}=setup(t);
 updates.resume();
 await advance();
 await advance(14999);
 assert.equal(log.requests.length,1);
 log.result={active:0,rows:[{score:900}]};
 await advance(1);
 assert.equal(log.requests.length,2);
 assert.equal(log.states.at(-1),'finished');
 assert.equal(log.views.at(-1).rows[0].score,900);
 updates.visibility(false);updates.visibility(true);
 updates.view(true);
 await advance(3600000);
 assert.equal(log.requests.length,2);
 updates.resume();await advance();
 assert.equal(log.requests.length,3);
 assert.ok(updates.paused);
});

test('An empty lobby stops after 5 minutes, even in live mode',async t=>{
 const {advance,updates,log}=setup(t,{active:0,rows:[]});
 updates.view(true);updates.resume();await advance();
 for(let i=0;i<21;i++)await advance(15000);
 assert.equal(log.requests.length,20);
 assert.ok(updates.paused);
 const ticks=log.ticks;
 await advance(60000);
 assert.equal(log.ticks,ticks);
});

test('A player joining extends the lobby to 30 minutes total. Switching tabs or views does not extend this',async t=>{
 const {advance,updates,log}=setup(t,{active:0,rows:[]});
 updates.resume();await advance();
 log.result={active:1,rows:[]};
 await advance(15000);
 updates.visibility(false);
 await advance(1755000);
 assert.equal(log.requests.length,2);
 updates.visibility(true);
 await advance();
 assert.equal(log.requests.length,3);
 updates.view(true);
 await advance();
 assert.ok(log.requests.at(-1).live);
 await advance(4999);
 assert.equal(log.requests.length,4);
 await advance(1);
 assert.equal(log.requests.length,5);
 await advance(25000);
 assert.ok(updates.paused);
 const count=log.requests.length;
 await advance(3600000);
 assert.equal(log.requests.length,count);
});

test('Pause or hide aborts in-flight fetches and ignores late scores',async t=>{
 let resolve;
 const {advance,updates,log}=setup(t,()=>new Promise(r=>{resolve=r}));
 updates.visibility(false);
 updates.resume();await advance();
 assert.equal(log.requests.length,0);
 updates.visibility(true);
 updates.pause();
 assert.ok(log.requests[0].signal.aborted);
 resolve({active:0,rows:[{}]});
 await advance(20000);
 assert.equal(log.views.length,0);
 updates.resume();updates.visibility(false);
 assert.ok(log.requests[1].signal.aborted);
 await advance(1800000);
 updates.visibility(true);
 assert.ok(updates.paused);
 assert.equal(log.requests.length,2);
});

test('Connection failures back off and stop, including in Live',async t=>{
 const {advance,updates,log}=setup(t,()=>Promise.reject(new Error('offline')));
 updates.view(true);updates.resume();await advance();
 assert.equal(log.states.at(-1),'retry');
 await advance(29999);
 assert.equal(log.requests.length,1);
 await advance(1);
 assert.equal(log.requests.length,2);
 await advance(1800000);
 assert.ok(updates.paused);
});
