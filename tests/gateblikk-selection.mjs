import {test} from 'node:test';
import assert from 'node:assert/strict';
import {active,entries,heritage,nature,featured,drawPlaces} from '../prototyper/gateblikk-360/selection.js';
import {encodeGame,parseGame,getPlace} from '../prototyper/gateblikk-360/round.js';

const country=id=>entries.get(id)[2].replace('Myanmar (Burma)','Myanmar');
const regions=ids=>new Set(ids.map(id=>entries.get(id)[6]));
function seeded(seed){
  return ()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/2**32);
}

test('A shared game keeps its exact places and order, including older links',()=>{
  const sample=['mlsphinx','ml185936502','mp84651731','mp22536034','mlparis'];
  assert.deepEqual(parseGame(encodeGame(sample)),sample);
  assert.deepEqual(parseGame('#2.s3.s6.s17.s14.w51'),['s3','s6','s17','s14','w51']);
  assert.equal(parseGame('#3.s3.s6.s17.s14.w51'),null);
  const ids=new Set(active.map(r=>r[0]));
  for(const id of featured)assert.ok(ids.has(id),id);
  for(const id of [...heritage,...nature])assert.ok(featured.has(id),id);
});

test('Every Geokampen length has distinct countries, even with a constant RNG',()=>{
  for(const random of [seeded(123),()=>0,()=>.5,()=>.999999]){
    for(let n=1;n<=30;n++){
      const ids=drawPlaces(n,[],random);
      assert.equal(ids.length,n);
      assert.equal(new Set(ids.map(country)).size,n);
      assert.equal(regions(ids.slice(0,5)).size,Math.min(5,n));
    }
  }
  for(const n of [0,31,1.5])assert.throws(()=>drawPlaces(n),RangeError);
});

test('Familiar sights and larger collections get a boost without taking over',()=>{
  const sizes=new Map();
  for(const [id] of active)sizes.set(country(id),1+(sizes.get(country(id))||0));
  for(const n of [5,10]){
    const random=seeded(17);
    const totals=new Map();
    let popular=0,large=0,listed=0;
    const games=1000;
    for(let i=0;i<games;i++){
      const ids=drawPlaces(n,[],random);
      for(const id of ids){
        const c=country(id);
        totals.set(c,1+(totals.get(c)||0));
        if(sizes.get(c)>10)large++;
        if(featured.has(id))popular++;
        if(heritage.has(id)||nature.has(id))listed++;
      }
    }
    const count=n*games;
    assert.ok(large/count>.23&&large/count<.37);
    assert.ok(popular/count>.22&&popular/count<.33);
    assert.ok(listed/count>.11&&listed/count<.23);
    assert.ok(Math.max(...totals.values())/count<.05);
  }
});

test('A returning player gets a country break of 10 games and a photo break of 50',()=>{
  const random=seeded(53);
  let history=[];
  for(let i=0;i<500;i++){
    const ids=drawPlaces(5,history,random);
    const recent=new Set(history.slice(0,50).map(country));
    assert.ok(regions(ids).size>=3);
    for(const id of ids){
      assert.ok(!recent.has(country(id)));
      assert.ok(!history.slice(0,250).includes(id));
    }
    history=[...ids.reverse(),...history.filter(id=>!ids.includes(id))];
  }
});

test('All active photos load by immutable URL without waiting for a metadata service', async t=>{
  const previous=globalThis.location;
  globalThis.location={hash:'#3.'};
  t.after(()=>{if(previous===undefined)delete globalThis.location;else globalThis.location=previous});
  const network=t.mock.method(globalThis,'fetch',async()=>{throw Error('offline')});
  const {signal}=new AbortController();
  for(const [key,,country,lat,lon,yaw] of active){
    const p=await getPlace(key,signal);
    assert.deepEqual([p.key,p.country,p.lat,p.lon,p.yaw],[key,country,lat,lon,yaw]);
    assert.ok(p.author&&p.license&&p.licenseURL&&p.link,key);
    assert.ok(p.urls.length>0&&p.urls.every(u=>u.startsWith('https://')),key);
    if(/^[as]/.test(key)){
      assert.ok(p.urls[0]!==p.hd&&p.urls.includes(p.hd),key);
      assert.ok(p.hd.endsWith('.jpg'),key);
    }
  }
  assert.equal(network.mock.callCount(),0);
});
