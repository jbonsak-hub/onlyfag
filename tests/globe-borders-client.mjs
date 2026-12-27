// Exercise the browser's score transport without reaching the live leaderboard.
import test from 'node:test';
import assert from 'node:assert/strict';
import {startGame} from '../assets/geography/globe-quiz/online.js';

const guess={lat:47,lon:16};
const play=(game,count)=>{for(let i=0;i<count;i++)game.record(guess);};

function scores(t,reply){
  const calls=[];
  t.mock.method(globalThis,'fetch',async(url,{headers,body})=>{
    const path=new URL(url).pathname;
    const data=JSON.parse(body);
    calls.push({path,...data});
    if(path!=='/start')assert.equal(headers.Authorization,'Bearer test-session');
    if(reply){
      const override=await reply(path,data);
      if(override)return override;
    }
    if(path==='/start')return Response.json({token:'test-session',questions:[],borders:data.borders});
    if(path==='/batch')return Response.json({count:24,questions:[],borders:data.borders});
    if(path==='/finish')return Response.json({rows:[{mine:true}],borders:data.borders});
    if(path==='/borders')return Response.json({borders:true});
    throw Error('Unexpected request '+path);
  });
  return calls;
}

test('Starting with borders selects the assisted list, then a new round can rank normally',async t=>{
  const calls=scores(t);
  const first=await startGame(true);
  first.useBorders();
  play(first,21);
  await first.finish();
  const second=await startGame();
  play(second,21);
  await second.finish();
  assert.deepEqual(calls.map(c=>[c.path,c.borders]),[
    ['/start',true],['/finish',true],['/start',false],['/finish',false]
  ]);
});

test('One immediate switch sticks across a lost acknowledgement and a refill',async t=>{
  const calls=scores(t,path=>path==='/borders'?Response.error():null);
  const game=await startGame();
  play(game,8);
  game.useBorders();
  game.useBorders();
  assert.deepEqual(calls.at(-1),{path:'/borders',borders:true});
  play(game,17);
  assert.deepEqual(await game.finish(),[{mine:true}]);
  assert.deepEqual(calls.map(c=>[c.path,c.borders]),[
    ['/start',false],['/borders',true],['/batch',true],['/finish',true]
  ]);
  assert.equal(calls.at(-1).offset,24);
  assert.equal(calls.at(-1).guesses.length,1);
});

test('A batch already in flight cannot switch the final result back',async t=>{
  const calls=scores(t);
  const game=await startGame();
  play(game,24);
  game.useBorders();
  await game.finish();
  assert.deepEqual(calls.map(c=>[c.path,c.borders]),[
    ['/start',false],['/batch',false],['/borders',true],['/finish',true]
  ]);
});

test('An old score service cannot put an assisted result on the ordinary list',async t=>{
  const calls=scores(t,path=>path==='/start'
    ?Response.json({token:'test-session',questions:[]})
    :new Response(null,{status:404}));
  const game=await startGame(true);
  play(game,21);
  await assert.rejects(game.finish(),{status:404});
  assert(!calls.some(c=>c.path==='/finish'));
});
