import test from 'node:test';
import assert from 'node:assert/strict';
import {createLab} from '../assets/geography/physical-globe/lab.js';
import {satelliteCache} from '../assets/geography/physical-globe/satellite.js';

// Control both services so a fast test machine cannot hide serial downloads.
test('Combined starts heights alongside photos and only pairs matching views', async t=>{
  const jobs=[], photos=[], shown=[];
  let worker,frames=0;
  const button={dataset:{style:'5'},setAttribute(){}};
  const sliders=[85,65,60,110,100,55].map(value=>({
    value,previousElementSibling:{},setAttribute(){}
  }));
  const elements={};
  const lab=createLab({
    querySelectorAll:()=>[button],
    querySelector:s=>elements[s]??={querySelectorAll:()=>sliders}
  },()=>{frames++;});
  const mocks={
    Worker:class{
      constructor(){worker=this;}
      postMessage(data){if(!data.world&&!data.cancel)jobs.push(data);}
    },
    Image:class{async decode(){}},
    document:{createElement:()=>({getContext:()=>({drawImage(){}})})},
    fetch:async url=>{photos.push(url);return {ok:true,blob:async()=>({})};},
    createImageBitmap:async()=>({width:256,height:256,close(){}})
  };
  for(const [key,value] of Object.entries(mocks)){
    const old=globalThis[key];
    globalThis[key]=value;
    t.after(()=>{if(old===undefined)delete globalThis[key];else globalThis[key]=old;});
  }
  lab.controls(()=>{},()=>{});
  button.onclick();
  const renderer={satellite(sheet,bounds){shown.push(bounds);lab.sheet(this,sheet,bounds);}};
  const cache=satelliteCache(()=>{},()=>true,state=>lab.detailStatus(state),lab);
  t.after(()=>cache.pause());
  const visit=lon=>cache.update(renderer,.5,lon,4000,1024,640,1);
  const finish=job=>worker.onmessage({data:{...job,mask:new Uint8Array(4)}});
  const tick=()=>new Promise(resolve=>setImmediate(resolve));

  const frame=frames;
  finish({world:true,id:0});
  assert.equal(frames,frame+1,'the global texture must update independently');
  visit(0);
  assert.equal(jobs.length,1);
  assert.equal(photos.length,4);
  await tick();
  assert.equal(shown.length,0);
  visit(1);
  assert.equal(jobs.length,2);
  finish(jobs[0]);
  await tick();
  assert.equal(shown.length,0,'obsolete response must not release new photos');
  finish(jobs[1]);
  assert.deepEqual(shown,[jobs[1].bounds]);
  visit(2);
  finish(jobs[2]);
  await tick();
  visit(1);
  await tick();
  assert.equal(jobs.length,3,'a quick return should reuse the previous mask');
  assert.deepEqual(shown,[jobs[1].bounds,jobs[2].bounds,jobs[1].bounds]);
  visit(3);
  await new Promise(resolve=>setTimeout(resolve,230));
  assert.equal(shown.length,4,'a stalled height server must not block satellite imagery');
  finish(jobs[3]);
  assert.equal(shown.length,4);
});

test('Favourite is independent of Combined and starts in Satellite', t=>{
  const previous=globalThis.Image;
  globalThis.Image=class{decode(){return new Promise(()=>{});}};
  t.after(()=>{if(previous===undefined)delete globalThis.Image;else globalThis.Image=previous;});
  const buttons=[0,5,6].map(style=>({dataset:{style},setAttribute(){}}));
  const sliders=[85,65,60,110,127,55].map(value=>({value,previousElementSibling:{},setAttribute(){}}));
  const elements={};
  const lab=createLab({
    querySelectorAll:()=>buttons,
    querySelector:s=>elements[s]??={querySelectorAll:()=>sliders}
  },()=>{});
  lab.controls(()=>{},()=>{});
  const uniforms={};
  function capture(k,v){uniforms[k]=Array.from(v,x=>Math.round(x*100));}
  const bind=lab.gpu({getUniformLocation:(_,name)=>name,uniform1f(){},uniform4fv:capture,uniform2fv:capture},{},()=>{});
  function values(){bind(false,2);return [...uniforms.effects,...uniforms.landStyle];}
  assert.deepEqual(values(),[0,0,0,0,100,0]);
  buttons[1].onclick();
  const custom=values();
  buttons[2].onclick();
  assert.deepEqual(values(),[109,35,60,78,128,55]);
  assert.equal(elements['#combined'].hidden,true);
  assert.equal(elements['#blend'].hidden,true);
  buttons[1].onclick();
  assert.deepEqual(values(),custom);
  buttons[0].onclick();
  assert.deepEqual(values(),[0,0,0,0,100,0]);
});
