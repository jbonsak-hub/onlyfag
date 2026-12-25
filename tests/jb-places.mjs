import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {jbBank} from '../services/geography-scores/jb-bank.mjs';
import {answer,board,config,create,pool} from '../services/geography-scores/rules.mjs';
import {defaultLevels,splitLevels} from '../services/geography-scores/mapwiz-live.mjs';
import seed from '../assets/geography/mapwiz-levels.json' with {type:'json'};
import states from '../assets/geography/us-capitals.json' with {type:'json'};

const {JBPlaces}=globalThis;
const byId=new Map(jbBank.items.map(t=>[t.id,t]));
const changed=[...seed.values].map(v=>(Number(v)+1)%3).join('');
const source=file=>readFileSync(new URL('../assets/geography/'+file,import.meta.url),'utf8');

test('The 992 geographic targets keep their original order and levels',()=>{
  const {targets,items,groups}=jbBank;
  const ids=seed.ids.filter(key=>!seed.themes?.[key]);
  assert.equal(new Set(ids).size,992);
  assert.equal(ids.length,992);
  assert.deepEqual(targets.map(t=>t.key),ids);
  targets.forEach((t,i)=>assert.equal(t.index,i));
  assert.equal(JBPlaces.levels(jbBank),defaultLevels.slice(0,992));
  assert.equal(JBPlaces.levels(jbBank,splitLevels(changed)),changed.slice(0,992));
  const flags=targets.filter(t=>t.type==='flags');
  const capitals=targets.filter(t=>t.type==='capitals');
  assert.equal(flags.length,139);
  assert.equal(new Set(flags.map(t=>t.country.flagCode)).size,139);
  assert.equal(capitals.length,200);
  for(const t of flags)assert.equal(t.country.country,t.place);
  for(const t of capitals)assert.ok(t.country.capital.includes(t.place),t.place);
  assert.deepEqual(items,targets.filter(t=>!['flags','capitals'].includes(t.type)||t.place==='Oslo'));
  assert.equal(byId.size,654);
  assert.equal(items.filter(t=>t.topic==='Norge').length,134);
  const stateNames=groups.get('delstater').map(t=>t.place.replace(/^Delstaten /,''));
  assert.deepEqual(stateNames.sort(),Object.keys(states).sort());
  assert.equal(stateNames.length,50);
  for(const [group,rows] of groups){
    assert.ok(rows.length>=6,group);
    for(const t of rows)assert.equal(t.group,group);
  }
  for(const t of items)assert.ok(groups.get(t.group).includes(t),t.id);
});

test('Browser and worker agree on every clue and ID, with distinct answers in both languages',async()=>{
  let settings={revision:3,values:changed.slice(0,992)};
  const context={JBPlaces,AbortSignal,document:{body:{dataset:{quiz:'places'}}},startWorldTrainer(){},
    fetch:async url=>({ok:true,json:()=>url.startsWith('/jb/')?settings:url.includes('us-capitals')?states:seed})};
  context.window=context;
  runInNewContext(source('quiz-data.js'),context);
  // Use the generated dictionary without running the DOM translation hooks.
  runInNewContext(source('quiz-language.js').split('\n').find(line=>line.startsWith('window.GEO_QUIZ_EN=')),context);
  runInNewContext(source('jb-browser.js'),context);
  const directory=context.JBDirectory;
  assert.equal(await directory.refresh(),true);
  assert.equal(directory.values,changed.slice(0,992));
  const fields=({country,...row})=>({...row,country:country?.country,flag:country?.flagCode});
  assert.deepEqual(directory.bank.targets.map(fields),jbBank.targets.map(fields));
  const {texts,names}=context.GEO_QUIZ_EN;
  const rows=directory.bank.items;
  for(const english of [false,true]){
    const places=new Set(),clues=new Set();
    for(const t of rows){
      const place=(english?texts[t.place]||names[t.place]||t.place:t.place).trim().toLowerCase();
      const clue=(english?texts[t.explanation]:t.explanation)?.trim().toLowerCase();
      assert.ok(place&&clue,t.id);
      assert.ok(!places.has(place),place);
      assert.ok(!clues.has(clue),clue);
      if(place.length>2)assert.ok(!clue.includes(place),t.id);
      places.add(place);
      clues.add(clue);
    }
  }
  for(const revision of [2,4]){
    settings={revision,values:revision===2?defaultLevels:'012'};
    await directory.refresh();
    assert.equal(directory.values,changed.slice(0,992));
  }
});

function checkDraw(rows,values){
  assert.equal(new Set(rows.map(t=>t.id)).size,rows.length);
  assert.equal(rows.filter(t=>t.topic!=='Norge').length,520);
  for(let i=0;i+13<=rows.length;i+=13){
    assert.equal(rows.slice(i,i+13).filter(t=>t.topic==='Norge').length,1);
  }
  // Check the intended progression before any difficulty bucket runs out.
  for(let i=0;i<39;i++)assert.equal(Number(values[rows[i].index]),i<5?0:(i-5)%3);
}

test('Offline draws use live levels without mutating the default bank',()=>{
  for(const values of [defaultLevels,changed]){
    const draw=limit=>JBPlaces.draw(jbBank.items,values,list=>list,limit);
    const all=draw();
    checkDraw(all,values);
    assert.deepEqual(draw(10),all.slice(0,10));
  }
  assert.equal(jbBank.values,defaultLevels.slice(0,992));
});

for(const variant of ['desc-place-mc','place-desc-mc']){
  test('Online '+variant+' uses JB v4 with six comparable options and keeps the existing board',()=>{
    const old={game:'places',variant},input={...old,contentVersion:4};
    assert.throws(()=>config({...input,contentVersion:3}),/invalid_config/);
    assert.equal(board(input),board(old));
    assert.ok(pool(config(old)).length<byId.size);
    assert.deepEqual(pool(config(input)),jbBank.items);
    for(const values of [defaultLevels,changed]){
      const session=create({...input,language:values===changed?'en':'no'},0,splitLevels(values));
      assert.equal(session.config.contentVersion,4);
      assert.deepEqual(session.plan.map(q=>q.target),session.targets);
      checkDraw(session.targets.map(id=>byId.get(id)),values);
      for(const q of session.plan){
        assert.equal(session.current.id,q.id);
        assert.equal(q.options.length,6);
        assert.equal(new Set(q.options).size,6);
        assert.ok(q.options.includes(q.target));
        for(const id of q.options)assert.equal(byId.get(id).group,byId.get(q.target).group);
        assert.ok(answer(session,{question:q.id,choice:q.target},q.index+1).correct);
      }
      assert.ok(session.complete);
      assert.equal(session.score,session.targets.length);
    }
  });
}
