import {test} from 'node:test';
import assert from 'node:assert/strict';
import {sequence, triviaCategoryLabels, triviaQuestionCounts} from '../data/fysikk2/trivia-v1.js';

const all = Object.keys(triviaCategoryLabels);

test('A challenge repeats the failed question, then continues past each new record', () => {
  const seed = 42;
  const original = sequence(all,seed);
  // Seven correct answers followed by a miss. The link only needs the seed
  // and categories, never a saved answer or the rest of the question stream.
  const firstRun = Array.from({length:8},original);
  const challenge = sequence([...all],seed);
  assert.deepEqual(Array.from({length:8},challenge),firstRun);
  // Pin the two sides of the record boundary for existing edition 1 links.
  assert.equal(firstRun[7].signature,'formulas:expression-name:mekanisk energi:kinetisk energi');
  assert.deepEqual(firstRun[7].options,[
    'arbeid utført av en konstant kraft','gravitasjonsfeltstyrke','kinetisk energi','gjennomsnittlig effekt'
  ]);
  const ninth = challenge();
  assert.equal(ninth.signature,'greek:name-upper:khi');
  assert.deepEqual(ninth.options,['Χ','Π','Γ','Μ']);
  const longerRun = [...firstRun,ninth,...Array.from({length:17},challenge)];
  const forwarded = sequence([...all],seed);
  assert.deepEqual(Array.from({length:longerRun.length},forwarded),longerRun);
  assert.deepEqual(forwarded(),challenge());
});

test('Long solo, mixed and all-category challenges keep four choices and one answer in the same order', () => {
  for(const categories of [...all.map(key=>[key]),['elements','symbols','units'],all]){
    const length = 4 * categories.reduce((n,key)=>n+triviaQuestionCounts[key],0);
    assert.ok(length>0);
    for(const seed of [0,42,0xffffffff]){
      const next = sequence(categories,seed);
      const replay = sequence([...categories],seed);
      const seen = new Set();
      for(let i=1;i<=length;i++){
        const where = categories.join(',')+' seed='+seed+' question='+i;
        const q = next();
        assert.ok(q,where);
        assert.deepEqual(replay(),q,where);
        assert.ok(categories.includes(q.category),where);
        seen.add(q.category);
        assert.equal(q.options.length,4,where);
        assert.equal(new Set(q.options).size,4,where);
        for(const value of [q.prompt,q.answer,...q.options]){
          assert.ok(typeof value==='string' && value.trim(),where);
        }
        assert.ok(q.options.includes(q.answer),where);
      }
      assert.deepEqual(seen,new Set(categories));
    }
  }
});
