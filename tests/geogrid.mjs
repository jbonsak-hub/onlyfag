import {test} from 'node:test';
import assert from 'node:assert/strict';
import {catalogue,pool,bonus,drawBoards,candidates,safeForNine,cellPoints} from '../assets/geography/quiz-assets/geogrid-rules.js';
import {grade,generate} from '../services/geography-scores/grid.mjs';

function seeded(s) {
  return () => ((s = Math.imul(1664525,s)+1013904223 >>> 0) / 4294967296);
}
const countries=id=>catalogue.find(c=>c.id===id).indices.map(i=>pool[i]);
test('94 categories, complete country bonus data and explicit geography',()=>{
 assert.equal(catalogue.length,94);
 assert.equal(new Set(catalogue.map(c=>c.label)).size,94);
 assert.equal(new Set(pool).size,175);
 assert.equal(pool.length,bonus.length);
 assert.ok(bonus.every(v=>Number.isInteger(v)&&v>=0&&v<=80));
 for(const {indices} of catalogue) {
   assert.equal(new Set(indices).size,indices.length);
   assert.ok(indices.every(i=>pool[i]));
 }
 for(const [id,n] of Object.entries({g20:19,nato:32,stars:19,crescent:11,russia:14,china:14,danube:10,peak:15,equator:11,landlocked:45,eu27:27,med:22}))assert.equal(countries(id).length,n,id);
 for(const [id,name] of [['nob','Sri Lanka'],['landlocked','Kosovo'],['manyb','Sveits'],['manyb','Mali'],['danube','Moldova'],['four','Sør-Afrika'],['capS','Sri Lanka']])assert.ok(countries(id).includes(name));
 for(const [id,yes,no] of [['nato','Sverige','Østerrike'],['g20','Sør-Afrika','Spania'],['stars','Panama','Vietnam'],['crescent','Nepal','Japan']]){
   assert.ok(countries(id).includes(yes));
   assert.ok(!countries(id).includes(no));
 }
 assert.ok(!countries('peak').includes('Canada'));
 assert.ok(!countries('fra').includes('Mali'));
});
test('Fewer familiar names give more points in both modes. Preserve old boards',()=>{
 const ch=pool.indexOf('Sveits'), ml=pool.indexOf('Mali'), ids=[ch,ml,pool.indexOf('Canada')];
 assert.equal(cellPoints({bonus},ids,ml)-cellPoints({bonus},ids,ch),34);
 assert.equal(cellPoints({},ids,ch),203);
 assert.equal(cellPoints({},ids,ml),190);
 const old={public:{profile:pool.map((_,i)=>ids.includes(i)?63:0),max:570}};
 assert.equal(grade('geogrid',old,ids.map((id,i)=>[i,pool[id]])).points,100);
});
test('Real variety, regional boards, equal border-count chances, no dead ends',()=>{
 for(const full of [false,true]){
  const random=seeded(2354), appeared=new Set(), borders=[0,0,0,0];
  let continents=0;
  for(let i=0;i<200;i++){
   const boards=drawBoards(30,random,{full});
   assert.equal(new Set(boards.map(b=>b.ids.slice().sort().join())).size,30);
   for(const {rows,cols,ids,cells,profile} of boards){
    assert.equal(new Set(ids).size,6);
    ids.forEach(id=>appeared.add(id));
    assert.ok(cells.every(c=>c.length>=3&&c.length<=42));
    assert.deepEqual(candidates(profile),cells);
    if(full)assert.ok(safeForNine(cells));
    borders[cols.filter(c=>c.border).length]++;
    if(cols.every(c=>c.topic==='Verdensdeler'))continents++;
   }
  }
  console.log({full,continents,borders,seen:appeared.size});
  assert.equal(appeared.size,catalogue.length);
  assert.ok(continents>600&&continents<2000);
  assert.ok(borders.slice(1).every(n=>n>190&&n<410));
 }
 assert.equal(drawBoards(30,()=>0).length,30);
 assert.equal(safeForNine([[1,2,3],[1,2,3],[1,2,3],[1,2,3]]),false);
});
test('Exact attainable maximum across three distinct countries and cells, with penalties',()=>{
 for(const q of generate('geogrid',30,seeded(498))){
  const cells=candidates(q.public.profile);
  let max=0,best;
  const entries=cells.map((ids,i)=>ids.map(id=>[i,pool[id],cellPoints(q.public,ids,id)]));
  for(let i=0;i<7;i++)for(let j=i+1;j<8;j++)for(let k=j+1;k<9;k++)
   for(const a of entries[i])for(const b of entries[j])if(b[1]!==a[1])for(const c of entries[k]){
    const total=a[2]+b[2]+c[2];
    if(total>max&&a[1]!==c[1]&&b[1]!==c[1]){max=total;best=[a,b,c].map(x=>x.slice(0,2))}
   }
  assert.equal(max,q.public.max);
  assert.equal(grade('geogrid',q,best).points,100);
  const cell=best[0][0],miss=pool.find((_,i)=>!cells[cell].includes(i));
  assert.equal(grade('geogrid',q,[[cell,miss],...best]).points,Math.round(100*(max-10)/max));
 }
});

