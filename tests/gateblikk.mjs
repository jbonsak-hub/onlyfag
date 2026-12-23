import assert from 'node:assert/strict';
import {test} from 'node:test';
import {encodeGame,parseGame,km,points,getPlace,generate} from '../prototyper/gateblikk/places.js';

test('Share one exact sequence and reject unknown photos',()=>{
  const photos=['p0_d163faf7-baa4-40fc-bb7c-7fd4fe96a730','w2','w7','w6','w8'];
  assert.deepEqual(parseGame(encodeGame(photos)),photos);
  for(const hash of ['#1.w1.w2.w3.w4.w5.w6','#1.w0.w0.w1.w2.w3','#1.w101.w1.w2.w3.w4',
    '#2.w0.w1.w2.w3.w4','#1.w1.w3.w2.w4.https://example.org']){
    assert.equal(parseGame(hash),null);
  }
});
test('Geodesic score across the date line and near the pin',()=>{
  assert.ok(Math.abs(km({lat:0,lon:179},{lat:0,lon:-179})-222.39)<.01);
  assert.equal(points(0),100);
  assert.equal(points(10),100);
  assert.equal(points(1430),50);
  assert.equal(points(20000),0);
  for(let i=1;i<=20016;i++)assert.ok(points(i)<=points(i-1));
});
test('Starting position survives street navigation',async()=>{
  const place=await getPlace('w2');
  const next=await getPlace(place.next);
  const prev=await getPlace(next.prev);
  assert.ok(km(place,next)>12/1000);
  assert.deepEqual(place,prev);
  assert.equal(km(place,prev),0);
});
test('A missing provider can only affect a fresh draw',async t=>{
  const hit=t.mock.method(globalThis,'fetch',async()=>{throw Error('offline')});
  const {signal}=new AbortController();
  const keys=await Promise.all(generate(signal));
  assert.equal(new Set(keys).size,5);
  assert.deepEqual(parseGame(encodeGame(keys)),keys);
  assert.ok(keys.every(k=>k.startsWith('w')));
  const count=hit.mock.callCount();
  await assert.rejects(getPlace('p0_d163faf7-baa4-40fc-bb7c-7fd4fe96a730',signal));
  assert.equal(hit.mock.callCount(),count+1);
});
