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
