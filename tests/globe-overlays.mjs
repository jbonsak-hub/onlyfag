import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createOverlays} from '../assets/geography/physical-globe/overlays.js';

const read=name=>JSON.parse(readFileSync(new URL('../assets/geography/physical-globe/'+name+'.json',import.meta.url)));
const view={lat:0,lon:0,radius:300,width:900,height:800};
const settle=()=>new Promise(resolve=>setImmediate(resolve));

function harness(t,data){
  const lines=[],names=[],states=[],loads=[];
  const ctx={
    setTransform(){},clearRect(){lines.length=names.length=0;},save(){},restore(){},arc(){},clip(){},beginPath(){},
    moveTo(x,y){lines.push(['move',x,y]);},lineTo(x,y){lines.push(['line',x,y]);},stroke(){},
    measureText(name){return {width:name.length*7};},strokeText(){},fillText(name,x,y){names.push([name,x,y]);}
  };
  const canvas={setAttribute(){},style:{},getContext:()=>ctx};
  const surface={querySelector:s=>{assert.equal(s,'#earth-canvas');return {after:el=>assert.equal(el,canvas)};}};
  const mocks={
    document:{createElement:()=>canvas},
    fetch:async url=>{
      const name=url.pathname.split('/').pop().split('.')[0];
      loads.push(name);
      return {ok:Boolean(data[name]),json:async()=>data[name]};
    }
  };
  for(const [key,value] of Object.entries(mocks)){
    const old=globalThis[key];
    globalThis[key]=value;
    t.after(()=>{if(old===undefined)delete globalThis[key];else globalThis[key]=old;});
  }
  return {lines,names,states,loads,canvas,map:createOverlays(surface,()=>{},s=>states.push(s))};
}

test('Country and plate layers are lazy, independent and retry failed requests',async t=>{
  const data={};
  const {map,states,canvas,loads,names}=harness(t,data);
  map.set({names:true});
  map.draw(view);
  assert.deepEqual(loads,[]);
  map.set({borders:true});
  assert.equal(states.at(-1).pending,true);
  await settle();
  assert.deepEqual(states.at(-1).failed,['borders']);
  data.plates=read('plates');
  map.set({plates:true});
  await settle();
  assert.deepEqual(states.at(-1),{pending:false,failed:[]});
  data.borders=read('borders');
  map.set({borders:true,plates:true});
  await settle();
  map.draw(view);
  assert.equal(names.length,0);
  map.set({borders:true,names:true});
  map.draw({...view,lat:61.3571,lon:9.68,radius:5000});
  assert(names.some(([name])=>name==='Norge'));
  assert.deepEqual(loads,['borders','plates','borders']);
  map.set({});
  assert.equal(canvas.style.display,'none');
});

test('Orthographic overlays match the camera and never bridge the back of the globe',async t=>{
  const {map,lines,names}=harness(t,{borders:{
    borders:[[0,0,300000,0],[890000,0,20000,0],[1790000,0,-3580000,0]],
    labels:[['Midt',0,0,100],['Bak',180,0,100],['Kolliderer',0,0,100],['Liten',30,0,600]]
  }});
  map.set({borders:true,names:true});
  await settle();
  map.draw(view);
  assert.deepEqual(names,[['Midt',450,400]]);
  assert.deepEqual(lines[0],['move',450,400]);
  assert(Math.abs(lines[1][1]-600)<.001);
  assert(Math.abs(lines.at(-1)[1]-750)<.1);
  assert.equal(lines.length,4);
  map.draw({...view,lon:180});
  assert.deepEqual(names,[['Bak',450,400]]);
  assert(lines.some(([type,x])=>type==='line'&&x>455&&x<456));
  map.draw({...view,lat:30});
  assert(Math.abs(names[0][2]-550)<.001);
});

test('All 197 names, country borders and 5819 PB2002 steps are geographically valid',()=>{
  const {borders,labels}=read('borders'),{plates}=read('plates');
  assert.equal(new Set(labels.map(([name])=>name)).size,197);
  assert.equal(plates.length,3);
  assert.equal(plates.flat().reduce((n,line)=>n+line.length/2-1,0),5819);
  assert(borders.length>300);
  for(const line of [...borders,...plates.flat()]){
    assert(line.length>=4&&!(line.length%2));
    let lon=0,lat=0;
    for(let i=0;i<line.length;i+=2){
      lon+=line[i];lat+=line[i+1];
      assert(Math.abs(lon)<=1800000&&Math.abs(lat)<=900000);
    }
  }
});
