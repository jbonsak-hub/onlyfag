import test from 'node:test';
import assert from 'node:assert/strict';
import targets from '../assets/geography/globe-quiz/targets.json' with {type:'json'};
import {globeSnapshot,mapwizCatalog} from '../assets/geography/globe-quiz/game.js';
import {groupPoints,projectPoints,groupVisible,nearby} from '../assets/geography/physical-globe/quiz-points.js';

const vector=(lon,lat)=>{
  lon*=Math.PI/180;
  lat*=Math.PI/180;
  return [Math.cos(lat)*Math.sin(lon),Math.sin(lat),Math.cos(lat)*Math.cos(lon)];
};
const view={cx:350,cy:260,radius:200,sin:0,cos:1,sl:0,cl:1};

test('Every quiz slot survives once, including JB edits, clues and paired flags',()=>{
  const snapshot=globeSnapshot(targets,null);
  snapshot.edits[0]=null;
  snapshot.edits[snapshot.values.length]={type:'cities',name:'Ny',description:'Ny by',geo:'EU',lat:10,lon:10};
  snapshot.values+='1';
  const catalog=mapwizCatalog(targets,snapshot);
  const points=groupPoints(catalog,vector);
  const slots=points.flatMap(p=>p.entries.map(t=>t.levelIndex));
  assert.deepEqual(new Set(slots),new Set(catalog.map(t=>t.levelIndex)));
  assert.equal(slots.length,new Set(slots).size);
  assert(!slots.includes(0));
  assert(points.some(p=>p.entries.some(t=>t.name==='Ny')));
  assert(points.some(p=>p.entries.some(t=>t.flag&&t.name==='Østerrike')));
  assert(points.some(p=>p.entries.length>1&&p.entries.some(t=>t.answer)));
});

test('Dots stay selectable through zoom, overlap, the horizon and the date line',()=>{
  const points=groupPoints([0,0,1,20,-179,180].map((lon,levelIndex)=>({lat:0,lon,levelIndex})),vector);
  const seen=projectPoints(points,view);
  assert.equal(groupVisible(seen,7).length,2);
  assert.deepEqual(nearby(seen,350,260,'mouse').map(h=>h.entry.levelIndex),[0,1,2]);
  assert.equal(nearby(seen,354,260,'touch')[0].entry.levelIndex,2);
  assert.equal(nearby(seen,336,260,'mouse').length,0);
  assert.equal(nearby(seen,338,260,'touch').length,3);
  const detail=projectPoints(points,{...view,radius:2000});
  assert.equal(detail.length,2);
  assert.equal(groupVisible(detail,10).length,2);
  assert.equal(nearby(detail,350,260,'keyboard').length,2);
  const far=projectPoints(points,{...view,cl:-1});
  assert.equal(groupVisible(far,7).length,1);
  assert.deepEqual(nearby(far,350,260,'mouse').map(h=>h.entry.levelIndex),[5,4]);
});
