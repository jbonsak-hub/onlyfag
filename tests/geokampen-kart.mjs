import {test} from 'node:test';
import assert from 'node:assert/strict';
import {generate,grade,skip} from '../services/geography-scores/monster-maps.mjs';
import {data} from '../services/geography-scores/rules.mjs';

const continents = ['europe','asia','africa','northAmerica','southAmerica','oceania'];
const physical = ['rivers','mountains','lakes','seas'];
const regions = [...continents,'statle','fylker','bydeler',...physical];
const islands = new Set([
  'Antigua og Barbuda','Bahamas','Bahrain','Barbados','Brunei','Den dominikanske republikk',
  'Dominica','Fiji','Grenada','Haiti','Jamaica','Kapp Verde','Kiribati','Komorene','Kypros',
  'Maldivene','Malta','Marshalløyene','Mauritius','Mikronesia','Nauru','Palau','Saint Kitts og Nevis',
  'Salomonøyene','Samoa','Seychellene','Singapore','St. Lucia','St. Vincent og Grenadinene',
  'São Tomé og Príncipe','Taiwan','Tonga','Trinidad og Tobago','Tuvalu','Vanuatu','Øst-Timor'
]);

test('Kart allows at most one small island country, after three actual countries',()=>{
  let seed=107;
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const seenIslands=new Set(),seenMaps=new Set();
  for(let i=0;i<900;i++) {
    const count=1+i%30;
    const cards=generate('kart',count,random);
    assert.equal(cards.length,count);
    const seen=new Set();
    let countries=0,small=0;
    for(const {public:{name,region,attempts}} of cards){
      assert.equal(attempts,5);
      assert.ok(!seen.has(region+'|'+name));
      seen.add(region+'|'+name);
      seenMaps.add(region);
      if(!continents.includes(region))continue;
      if(islands.has(name)){
        assert.ok(countries>=3,name+' asked too soon');
        assert.equal(++small,1);
        seenIslands.add(name);
      }
      countries++;
    }
  }
  assert.deepEqual(seenMaps,new Set(regions));
  assert.ok(seenIslands.has('Palau')&&seenIslands.has('Haiti'));
});

test('Repeated Oceania draws still fill a full round without repeated targets',()=>{
  const cards=generate('kart',30,()=>.58);
  assert.equal(cards.length,30);
  assert.equal(new Set(cards.map(q=>q.public.name)).size,30);
  assert.deepEqual(new Set(cards.slice(0,3).map(q=>q.public.name)),new Set(['New Zealand','Australia','Papua Ny-Guinea']));
  assert.ok(islands.has(cards[3].public.name));
  assert.equal(cards.filter(q=>islands.has(q.public.name)).length,1);
});

test('Regional and physical maps award five point tiers and keep old quiz codes playable',()=>{
  for(const region of regions){
    const [name,...wrong]=region==='rivers'?data.kartRiversV2:data.kart[region]??data[region];
    const card={public:{name,region,physical:physical.includes(region),attempts:5},secret:name};
    const answer=guesses=>grade('kart',card,guesses);
    for(const [i,points] of [100,80,60,40,20].entries()){
      const guesses=wrong.slice(0,i);
      if(i)assert.deepEqual(answer(guesses),{points:0,retry:true});
      const solved=answer([...guesses,name]);
      assert.equal(solved.points,points,region);
      assert.equal(solved.reveal,name);
    }
    assert.deepEqual(answer(wrong.slice(0,5)),{points:0,feedback:name,reveal:name});
    assert.equal(skip('kart',card).reveal,name);
    for(const invalid of [[],null,name,['unknown'],[wrong[0],wrong[0]],[name,wrong[0]],wrong.slice(0,6)]){
      assert.throws(()=>answer(invalid),/invalid_answer/);
    }
    delete card.public.attempts;
    for(const [i,points] of [100,75,50].entries()){
      assert.equal(answer([...wrong.slice(0,i),name]).points,points);
    }
    assert.equal(answer(wrong.slice(0,3)).points,0);
    assert.throws(()=>answer([wrong[0]]),/invalid_answer/);
    assert.throws(()=>answer([...wrong.slice(0,3),name]),/invalid_answer/);
  }
});
