import {test} from 'node:test';
import assert from 'node:assert/strict';
import {footprint,covers,satelliteCache} from '../assets/geography/physical-globe/satellite.js';

const rad=Math.PI/180;
test('The photo sheet covers the orthographic viewport, including the date line',()=>{
  for(const [width,height] of [[390,804],[1124,653],[1920,1080],[2560,1200]]){
    for(const lat of [-72,-43,0,43,61,76])for(const lon of [-179.98,11,179.99]){
      for(const zoom of [8,16,48,125,512]){
        const r=Math.min(width,height)*.3728*zoom;
        const view=[lat*rad,lon*rad,r,width,height];
        const p=footprint(...view,2);
        if(!p){
          assert(zoom===8 && Math.abs(lat)>=72);
          continue;
        }
        assert(covers(p.bounds,...view));
        assert(p.tiles.length<=50 && p.width<=3072 && p.height<=3072);
        const keys=p.tiles.map(t=>t.key);
        assert.equal(new Set(keys).size,keys.length);
        for(const key of keys){
          const [z,y,x]=key.split('/').map(Number);
          assert(x>=0 && x<2**(z+1) && y>=0 && y<2**z);
        }
        const [cx,cy,sx,sy]=p.bounds;
        const sin=Math.sin(view[0]),cos=Math.cos(view[0]);
        for(let i=-6;i<=6;i++)for(let j=-6;j<=6;j++){
          const x=i*width/(12*r), y=j*height/(12*r), z=Math.sqrt(1-x*x-y*y);
          const u=.5+(view[1]+Math.atan2(x,z*cos-y*sin))/(2*Math.PI);
          const v=.5-Math.asin(y*cos+z*sin)/Math.PI;
          assert(Math.abs((u-cx)*sx)<=.500001 && Math.abs((v-cy)*sy)<=.500001);
        }
      }
    }
  }
});
test('Never leave a small old image over the terrain during navigation',()=>{
  const p=footprint(.6,1,10000,1124,653,1);
  assert(!covers(p.bounds,.6,1,2400,1124,653));
  assert(!covers(p.bounds,.7,1.8,10000,1124,653));
  assert(covers(p.bounds,.6,1,20000,1124,653));
  assert(!footprint(Math.PI/2,0,8000,1100,600));
});
test('Requests are bounded, cached and discarded when a pan changes the target',async t=>{
  const requests=[],sheets=[],log=[];
  let idle=true,installed;
  const renderer={satellite(sheet,bounds){sheets.push(bounds);installed?.();}};
  const cache=satelliteCache(()=>{},()=>idle,s=>log.push(s));
  const previous={fetch:globalThis.fetch,createImageBitmap:globalThis.createImageBitmap,document:globalThis.document};
  t.after(()=>{cache.pause();Object.assign(globalThis,previous);});
  globalThis.fetch=async(url,options)=>{
    requests.push({url,options});
    return {ok:true,blob:async()=>({})};
  };
  globalThis.createImageBitmap=async()=>({width:256,height:256,close(){}});
  globalThis.document={createElement:()=>({getContext:()=>({drawImage(){}})})};
  const first=[.2,1,3500,1100,640,1],second=[.5,3.14,4400,1100,640,1];
  idle=false;cache.update(renderer,...first);assert.equal(requests.length,0);
  idle=true;
  cache.update(renderer,...first);
  assert.equal(requests.length,4);
  const ready=new Promise(resolve=>{installed=resolve;});
  cache.update(renderer,...second);
  assert(requests.slice(0,4).every(r=>r.options.signal.aborted));
  await ready;
  assert.equal(sheets.length,1);
  assert(covers(sheets[0],...second));
  const count=requests.length;
  cache.update(renderer,...second);
  assert.equal(requests.length,count);
  assert.equal(log.at(-1),'ready');
  assert(requests.every(r=>r.options.credentials==='omit' && r.options.referrerPolicy==='no-referrer'));
  globalThis.fetch=async()=>({ok:false,status:429});
  cache.update(renderer,...first);
  await new Promise(resolve=>setImmediate(resolve));
  assert.equal(log.at(-1),'fallback');
  cache.update(renderer,...first);
  assert.equal(log.at(-1),'fallback');
  assert.equal(sheets.length,1);
});
