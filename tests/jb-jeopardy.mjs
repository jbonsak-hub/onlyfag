import {test} from 'node:test';
import assert from 'node:assert/strict';
import {jbBank} from '../services/geography-scores/jb-bank.mjs';
import '../assets/geography/jb-jeopardy.js';

const {board,columns}=globalThis.JBJeopardy;
function randomSource() {
  let state=13721;
  return ()=>((state=(Math.imul(state,1664525)+1013904223)>>>0)/4294967296);
}
const regular=['flagg','hovedsteder','delstater','elver','hav'];
test('Each JB column has five distinct questions. Point levels follow the selected snapshot',()=>{
  const random=randomSource();
  for(const values of [jbBank.values,jbBank.values.replace(/[012]/g,x=>(Number(x)+1)%3)]) {
    for(let n=0;n<100;n++) {
      const round=board(jbBank,values,Object.keys(columns),random);
      const used=new Set();
      for(const [id,picks] of round) {
        assert.deepEqual(picks.map(p=>p.value),[100,200,300,400,500]);
        for(const {row,level} of picks) {
          if(['rekorder','historie','kultur','mysterier'].includes(id)){
            assert.ok(row.theme&&row.theme!==322);
            assert.ok(jbBank.items.includes(row)&&row.explanation);
          }
          assert.equal(values[row.index],String(level));
          assert.equal(jbBank.targets[row.index].key,row.key);
          assert(!used.has(row.place),row.place);
          if(row.country) {
            assert(!used.has(row.country.country),row.country.country);
            used.add(row.country.country);
          }
          used.add(row.place);
        }
        if(regular.includes(id)){
          assert.equal(picks[0].level,0);
          assert.equal(picks[1].level,0);
          assert(picks[2].level<=1);
          assert.equal(picks[3].level,1);
          assert(picks[4].level>=1);
        }
      }
    }
  }
});
test('Every three 500s include one Hjerterå. Small boards have the same long-run proportion',()=>{
  const random=randomSource();
  for(const count of [1,2,3,4,5]){
    let hard=0;
    for(let i=0;i<600;i++){
      const cols=board(jbBank,jbBank.values,regular.slice(0,count),random);
      const hits=[...cols.values()].filter(p=>p[4].level===2).length;
      assert(hits>=Math.floor(count/3)&&hits<=Math.ceil(count/3));
      hard+=hits;
    }
    assert(Math.abs(hard/(600*count)-1/3)<.04);
  }
});
test('Scarce historical levels keep the 400 without showing answer choices',()=>{
  const ids=['historiske-navn','flagg','hovedsteder'];
  const values=jbBank.values.split('');
  const history=jbBank.targets.filter(t=>t.type==='historical');
  for(const t of history)values[t.index]='2';
  values[history[0].index]='1';
  const game=board(jbBank,values.join(''),ids,randomSource());
  const picks=game.get(ids[0]);
  assert.equal(picks[3].row,history[0]);
  assert.equal(picks[4].level,2);
  assert.equal(game.get('flagg')[4].level,1);
  assert.equal(game.get('hovedsteder')[4].level,1);
  for(const p of picks)assert.ok(!('options' in p));
});
test('All-one-level topic still gets five questions without borrowing from another subject',()=>{
  for(const level of [0,1,2]){
    const values=jbBank.values.split('');
    for(const row of jbBank.targets)if(row.type==='deserts')values[row.index]=String(level);
    const items=board(jbBank,values.join(''),['orkener']).get('orkener');
    assert.equal(new Set(items.map(p=>p.row.key)).size,5);
    assert(items.every(p=>p.row.type==='deserts'&&p.level===level));
  }
});
