import test from 'node:test';
import assert from 'node:assert/strict';
import {editSettings, favourite, followSettings} from '../assets/geography/physical-globe/settings.js';

const tick=()=>new Promise(resolve=>setImmediate(resolve));
const response=(revision,values,status=200)=>({ok:status===200,status,json:async()=>({revision,values})});

function setup(t,fetch){
  const events={};
  const mocks={
    fetch,document:{hidden:false,addEventListener(){}},
    window:{addEventListener:(name,fn)=>{events[name]=fn;}},
    BroadcastChannel:class{
      constructor(){events.channel=this;}
      postMessage(value){events.notified=value;}
    }
  };
  for(const [key,value] of Object.entries(mocks)){
    const old=globalThis[key];
    globalThis[key]=value;
    t.after(()=>{if(old===undefined)delete globalThis[key];else globalThis[key]=old;});
  }
  return events;
}

test('Visible geography reads only newer, complete public profiles and ignores channel payloads',async t=>{
  const changed=[70,20,80,0,135,40];
  const responses=[response(0,favourite),response(1,[0]),response(2,changed),response(1,favourite)];
  const events=setup(t,async(url,options)=>{
    assert.equal(url,'/jb/globus-data');
    assert.equal(options.credentials,'omit');
    assert.equal(options.cache,'no-store');
    return responses.shift();
  });
  const applied=[];
  const observe=followSettings(values=>applied.push(values));
  t.after(()=>observe(false));
  observe(true);
  await tick();
  await events.channel.onmessage({data:[1,2,3,4,5,6]});
  assert.deepEqual(applied,[favourite]);
  observe(false);
  await events.online();
  assert.equal(responses.length,2);
  observe(true);
  await tick();
  await events.online();
  assert.deepEqual(applied,[favourite,changed]);
});

test('JB serializes edits, preserves the last input and refuses to overwrite another tab',async t=>{
  const posts=[],finish=[];
  const events=setup(t,async(url,options)=>{
    assert.equal(url,'/jb/globus-data');
    if(!options.body)return response(3,favourite);
    assert.equal(options.credentials,'same-origin');
    posts.push(JSON.parse(options.body));
    return new Promise(resolve=>finish.push(resolve));
  });
  const panel={dataset:{}},action={},combined={hidden:false};
  const dom={'#publication':panel,'#publication-state':{},'#publication-action':action,'#combined':combined};
  const sliders=favourite.map(()=>({addEventListener(name,fn){this[name]=fn;}}));
  const show=editSettings({querySelector:id=>dom[id]},sliders,()=>{});
  await tick();
  assert.equal(panel.dataset.state,'ok');
  combined.hidden=true;
  show();
  assert.equal(panel.dataset.state,'preview');
  combined.hidden=false;
  show();
  assert.equal(posts.length,0);
  const slider=sliders[0];
  for(const value of [78,92,94]){
    slider.value=String(value);
    slider.input();
    slider.change();
  }
  assert.equal(posts.length,1);
  assert.equal(posts[0].revision,3);
  finish.shift()(response(4,posts[0].values));
  await tick();
  assert.deepEqual(posts[1],{revision:4,values:[94,35,60,78,128,55]});
  finish.shift()(response(5,posts[1].values));
  await tick();
  assert.equal(events.notified,5);
  action.onclick();
  assert.deepEqual(posts[2],{revision:5,values:favourite});
  finish.shift()(response(6,posts[0].values,409));
  await tick();
  assert.equal(panel.dataset.state,'error');
  assert(sliders.every(knob=>knob.disabled));
  assert.equal(posts.length,3);
  assert.equal(events.notified,5);
});
