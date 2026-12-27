import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {mapwizCatalog,globeSnapshot} from '../assets/geography/globe-quiz/game.js';
import {createPractice,topicFor} from '../assets/geography/globe-quiz/practice.js';

const raw=JSON.parse(readFileSync(new URL('../assets/geography/globe-quiz/targets.json',import.meta.url)));
const snapshot=globeSnapshot(raw,null);
const data=mapwizCatalog(raw,snapshot);
const areas=['EU','AS','AF','NA','SA','OC','AN','XX'];
const topics=['cities','countries','sights','nature','regions','trivia'];
const site=t=>t.site||t.name;
const draw=(game,count)=>Array.from({length:count},()=>game.pick());

test('Every MapWiz category has a topic, including Norwegian and newly published places',()=>{
  for(const t of data)assert.ok(topics.includes(topicFor(t)),t.id);
  for(const [topic,names] of Object.entries({
    cities:['Oslo','Nairobi','Drammen','Longyearbyen'],
    nature:['Glomma','Mjøsa','Nildeltaet','Himalaya','Kilimanjaro','Mississippideltaet','Ibiza'],
    countries:['Kina','Brasil'],
    sights:['Akropolis','Anfield','Nidarosdomen'],
    regions:['Trøndelag','Alabama','Sibir','Trippelgrensen ved Basel'],
    trivia:['Verdens høyeste fjell over havet?','Hvor sank Titanic?','Hvor spilles Wimbledon?','Nidaros']
  })){
    for(const name of names){
      const matches=data.filter(t=>t.name===name||t.site===name&&t.category==='borders');
      assert.ok(matches.length,name);
      for(const t of matches)assert.equal(topicFor(t),topic,t.id);
    }
  }
});

test('Selected areas intersect selected topics and the full country set alternates flags and names',()=>{
  const filter={areas:['AF','SA'],topics:['countries']};
  const expected=data.filter(t=>['flags','countries'].includes(t.category)&&filter.areas.includes(t.geo.split(':')[0]));
  const size=expected.length/2;
  const game=createPractice(data,filter,()=>0);
  const first=draw(game,size),second=draw(game,size);
  for(const pass of [first,second])assert.equal(new Set(pass.map(site)).size,size);
  assert.deepEqual(new Set([...first,...second]),new Set(expected));
  assert.notEqual(site(first.at(-1)),site(second[0]));
  const oc=createPractice(data,{areas:['OC'],topics:['cities']});
  const names=draw(oc,50).map(t=>t.name);
  assert.ok(names.includes('Honolulu')&&names.includes('Canberra'));
  assert.ok(!names.includes('Oslo'));
});

test('A practice pass is finite, evenly spreads Norway and has no score transport',t=>{
  t.mock.method(globalThis,'fetch',()=>assert.fail('practice must be local'));
  const game=createPractice(data,{areas,topics},()=>.6);
  assert.equal(game.practice,true);
  assert.equal(game.finish,undefined);
  assert.equal(game.saveName,undefined);
  game.useBorders();
  const count=new Set(data.map(site)).size;
  const deck=draw(game,count);
  assert.equal(new Set(deck.map(site)).size,count);
  let last=-Infinity;
  for(const [index,item] of deck.entries()){
    game.record({lat:0,lon:0});
    if(item.geo!=='EU:NO')continue;
    assert.ok(index-last>=4);
    last=index;
  }
  assert.notEqual(site(game.pick()),site(deck.at(-1)));
});

test('Empty and tiny combinations do not stall, including after edits and removals',()=>{
  assert.equal(createPractice(data,{areas:['AN'],topics:['countries']}),null);
  assert.equal(createPractice(data,{areas:[],topics}),null);
  assert.equal(createPractice(data,{areas,topics:[]}),null);
  const changes=structuredClone(snapshot);
  const slot=changes.values.length;
  changes.edits[slot]={type:'cities',name:'Ny testby',description:'Test',lat:1,lon:2,geo:'AN'};
  changes.values+='2';
  const filter={areas:['AN'],topics:['cities']};
  const only=createPractice(mapwizCatalog(raw,changes),filter);
  assert.ok(draw(only,50).every(t=>t.name==='Ny testby'));
  changes.edits[slot]=null;
  assert.equal(createPractice(mapwizCatalog(raw,changes),filter),null);
  const pair=data.filter(t=>t.category==='cities').slice(0,2);
  let bit=0;
  const sequence=draw(createPractice(pair,{areas,topics},()=>.9*(bit^=1)),40);
  for(let i=1;i<sequence.length;i++)assert.notEqual(sequence[i],sequence[i-1]);
});

const rad=Math.PI/180;
const view={lat:0,lon:0,radius:200,width:600,height:440};
const place=(name,lon,lat=0)=>({name,lon,lat,category:'cities',geo:'EU'});
const visibleGame=entries=>createPractice(entries,{areas,topics,visibleOnly:true},()=>.24);

test('Visible practice projects at draw time, across the date line and near the pole',()=>{
  const entries=[place('Origin',0),place('East',179),place('West',-179),
    place('North',90,89),place('South',-90,-89),place('Horizon',89)];
  const game=visibleGame(entries);
  assert.equal(game.visibleOnly,true);
  assert.equal(game.pick(),null);
  assert.equal(game.pick(null),null);
  assert.equal(game.pick({...view,width:0}),null);
  assert.equal(game.pick(view).name,'Origin');
  const dateline={...view,lon:Math.PI,radius:5000};
  const first=game.pick(dateline);
  assert.ok(['East','West'].includes(first.name));
  assert.equal(game.pick({...dateline,lat:Math.PI/2}).name,'North');
  assert.equal(game.pick({...dateline,lat:-Math.PI/2}).name,'South');
  const second=game.pick({...dateline,lon:-Math.PI});
  assert.deepEqual(new Set([first.name,second.name]),new Set(['East','West']));
  assert.equal(game.pick({...dateline,lon:Math.PI/2}),entries[5]);
});

test('Zoom and panel bounds exclude clipped or hidden targets, even in an existing deck',()=>{
  const center=place('Center',0),right=place('Right',30),north=place('North',0,30);
  const game=visibleGame([center,right,north]);
  const cut={...view,radius:580};
  assert.equal(game.pick(cut),center); // Right is 10px from edge, North is above screen.
  const below={left:280,top:200,right:320,bottom:250};
  const top={left:250,top:100,right:350,bottom:112};
  const mask={...view,blocked:[below,top]};
  assert.equal(game.pick(mask),right); // North is only 8px below the panel.
  assert.equal(game.isVisible(right,mask),true);
  assert.equal(game.isVisible(north,mask),false);
  assert.equal(game.pick({...cut,blocked:[below]}),null);
  assert.equal(game.pick(view),north);
  const next=game.pick(view);
  assert.notEqual(next,north);
  assert.equal(game.pick({...mask,blocked:[{left:0,top:0,right:600,bottom:440}]}),null);
  assert.equal(game.pick(mask),right);
});

test('Each variant must itself be visible. A quiz never leaks out of the selected region or topic',()=>{
  const town=place('Town',0),stadium={...place('Arena',2),site:'Town',category:'sport'};
  const afar={...place('Other',0),geo:'NA'};
  const trivia={...place('Trivia',0),category:'records'};
  const game=createPractice([town,stadium,afar,trivia],{
    areas:['EU'],topics:['sights','cities'],visibleOnly:true
  });
  const close={...view,radius:20000};
  for(let i=0;i<50;i++)assert.equal(game.pick(close),town);
  assert.equal(game.pick({...close,lon:2*rad}),stadium);
  assert.equal(game.pick({...close,lon:rad}),null);
  assert.equal(game.pick(close),town);
});

test('Stable views spread countries, rotate flags and never repeat a place within a pass',()=>{
  const entries=Array.from({length:24},(_,i)=>({
    ...place('Country '+i,i),category:'countries',geo:i<6?'EU:NO':'EU:'+i
  }));
  const game=visibleGame([...entries,...entries.map(t=>({...t,category:'flags'}))]);
  const picks=Array.from({length:480},()=>game.pick(view));
  for(let i=0;i<picks.length;i+=24){
    const pass=picks.slice(i,i+24);
    assert.equal(new Set(pass.map(site)).size,24);
    if(i)assert.notEqual(site(picks[i-1]),site(picks[i]));
    const norway=pass.map((t,j)=>t.geo==='EU:NO'?j:-1).filter(j=>j>=0);
    assert.equal(norway.length,6);
    for(let j=1;j<norway.length;j++)assert.ok(norway[j]-norway[j-1]>=3);
  }
  for(const t of entries){
    const variants=picks.filter(p=>p.name===t.name);
    for(let i=1;i<variants.length;i++)assert.notEqual(variants[i].category,variants[i-1].category);
  }
  assert.equal(game.finish,undefined);
});

test('Real catalog stays on screen through repeated pans and changes of scale',()=>{
  const game=visibleGame(data);
  let found=0,empty=0;
  for(let i=0;i<360;i++){
    const lat=(i%161-80)*rad,lon=(i*29-180)*rad,radius=[200,800,4000,35000][i%4];
    const t=game.pick({...view,lat,lon,radius});
    if(!t){empty++;continue;}
    found++;
    const phi=t.lat*rad,delta=t.lon*rad-lon;
    const x=Math.cos(phi)*Math.sin(delta);
    const y=Math.cos(lat)*Math.sin(phi)-Math.sin(lat)*Math.cos(phi)*Math.cos(delta);
    const z=Math.sin(lat)*Math.sin(phi)+Math.cos(lat)*Math.cos(phi)*Math.cos(delta);
    assert.ok(z>.2 && Math.abs(x*radius)<=288 && Math.abs(y*radius)<=208,t.name);
  }
  assert.ok(found>100&&empty>0);
});
