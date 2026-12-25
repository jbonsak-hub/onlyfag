import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {jbBank} from '../services/geography-scores/jb-bank.mjs';
import {answer,board,config,create,pool} from '../services/geography-scores/rules.mjs';
import {data,defaultLevels,splitLevels} from '../services/geography-scores/mapwiz-live.mjs';
import seed from '../assets/geography/mapwiz-levels.json' with {type:'json'};
import states from '../assets/geography/us-capitals.json' with {type:'json'};

const {JBPlaces}=globalThis;
const byId=new Map(jbBank.items.map(t=>[t.id,t]));
const changed=[...seed.values].map(v=>(Number(v)+1)%3).join('');
const source=file=>readFileSync(new URL('../assets/geography/'+file,import.meta.url),'utf8');

test('All geographic targets and theme questions keep their original order and levels',()=>{
  const {targets,items,groups}=jbBank;
  const ids=seed.ids;
  assert.equal(new Set(ids).size,ids.length);
  assert.equal(ids.length,992+Object.keys(seed.themes).length);
  assert.deepEqual(targets.map(t=>t.key),ids);
  targets.forEach((t,i)=>assert.equal(t.index,i));
  assert.equal(JBPlaces.levels(jbBank),defaultLevels);
  assert.equal(JBPlaces.levels(jbBank,splitLevels(changed)),changed);
  const flags=targets.filter(t=>t.type==='flags');
  const capitals=targets.filter(t=>t.type==='capitals');
  assert.equal(flags.length,139);
  assert.equal(new Set(flags.map(t=>t.country.flagCode)).size,139);
  assert.equal(capitals.length,200);
  for(const t of flags)assert.equal(t.country.country,t.place);
  for(const t of capitals)assert.ok(t.country.capital.includes(t.place),t.place);
  assert.deepEqual(items,targets.filter(t=>t.type!=='flags'&&t.theme!==322));
  assert.equal(items.filter(t=>t.type==='capitals').length,200);
  assert.equal(items.filter(t=>t.theme).length,131);
  assert.equal(new Set(items.map(t=>t.place)).size,889);
  assert.equal(byId.size,984);
  assert.equal(items.filter(t=>t.topic==='Norge').length,143);
  const stateNames=groups.get('delstater').map(t=>t.place.replace(/^Delstaten /,''));
  assert.deepEqual(stateNames.sort(),Object.keys(states).sort());
  assert.equal(stateNames.length,50);
  for(const [group,rows] of groups){
    assert.ok(rows.length>=6,group);
    for(const t of rows)assert.equal(t.group,group);
  }
  for(const t of items)assert.ok(groups.get(t.group).some(o=>o.place===t.place),t.id);
});

test('New JB sites with clues enter the game automatically, map instructions stay out',()=>{
  const next=structuredClone(seed);
  const append=(site,number,fields)=>{
    const id=JSON.stringify(['events','Test '+number,0,0]);
    next.ids.push(id);
    next.values+='2';
    next.themes[id]={number,site,categoryLabel:'Historie',...fields};
    return id;
  };
  const key=append('York',600,{clue:'Her lå vikingbyen Jorvik.',clueEn:'The Vikings called this city Jorvik.'});
  append('Winchester',601,{explanation:'Byen var hovedstad i det angelsaksiske kongeriket Wessex.'});
  append('Kent',602,{explanation:'Klikk i det sørøstre hjørnet av England.'});
  const bank=JBPlaces.prepare(next,data,states);
  assert.equal(bank.items.length,jbBank.items.length+2);
  assert.equal(bank.items.at(-2).key,key);
  assert.equal(bank.items.at(-2).place,'York');
  assert.equal(bank.items.at(-1).place,'Winchester');
  assert.equal(bank.values[bank.items.at(-1).index],'2');
  assert.deepEqual(bank.targets.map(t=>t.key),next.ids);
});

test('Browser and worker agree on every clue and ID, with distinct answers in both languages',async()=>{
  let settings=PlaceStore.defaults(changed,3);
  const context={JBPlaces,AbortSignal,document:{body:{dataset:{quiz:'places'}}},startWorldTrainer(){},
    fetch:async url=>({ok:true,json:()=>url.startsWith('/jb/')?settings:url.includes('us-capitals')?states:seed})};
  context.window=context;
  runInNewContext(source('quiz-data.js'),context);
  // Use the generated dictionary without running the DOM translation hooks.
  runInNewContext(source('quiz-language.js').split('\n').find(line=>line.startsWith('window.GEO_QUIZ_EN=')),context);
  context.PlaceStore=PlaceStore;
  runInNewContext(source('jb-browser.js'),context);
  const directory=context.JBDirectory;
  assert.equal(await directory.refresh(),true);
  assert.equal(directory.values,changed+'101011100');
  const fields=({country,slot,...row})=>({...row,country:country?.country,flag:country?.flagCode});
  assert.deepEqual(directory.bank.targets.slice(0,1124).map(fields),jbBank.targets.map(fields));
  const {texts,names}=context.GEO_QUIZ_EN;
  assert.equal(directory.bank.items.filter(t=>t.type==='borders').length,5);
  const rows=directory.bank.items.filter(t=>t.slot<1124);
  for(const english of [false,true]){
    const places=new Set(),clues=new Set();
    for(const t of rows){
      const place=(english?texts[t.place]||names[t.place]||t.place:t.place).trim().toLowerCase();
      const clue=(english?texts[t.explanation]:t.explanation)?.trim().toLowerCase();
      assert.ok(place&&clue,t.id);
      if(!t.theme)assert.ok(!places.has(place),place);
      assert.ok(!clues.has(clue),clue);
      if(place.length>2)assert.ok(!clue.includes(place),t.id);
      places.add(place);
      clues.add(clue);
    }
  }
  for(const revision of [2,4]){
    settings={revision,values:revision===2?defaultLevels:'012'};
    await directory.refresh();
    assert.equal(directory.values,changed+'101011100');
  }
});

function checkDraw(rows,values){
  assert.equal(new Set(rows.map(t=>t.id)).size,rows.length);
  assert.equal(new Set(rows.map(t=>t.place)).size,rows.length);
  assert.equal(rows.filter(t=>t.topic!=='Norge').length,new Set(jbBank.items.filter(t=>t.topic!=='Norge').map(t=>t.place)).size);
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
  assert.equal(jbBank.values,defaultLevels);
});

for(const variant of ['desc-place-mc','place-desc-mc']){
  test('Online '+variant+' uses JB v5 with six comparable options and keeps the existing board',()=>{
    const old={game:'places',variant},input={...old,contentVersion:5};
    assert.throws(()=>config({...input,contentVersion:3}),/invalid_config/);
    assert.equal(board(input),board(old));
    assert.ok(pool(config(old)).length<byId.size);
    assert.deepEqual(pool(config(input)),jbBank.items);
    for(const values of [defaultLevels,changed]){
      const session=create({...input,language:values===changed?'en':'no'},0,splitLevels(values));
      assert.equal(session.config.contentVersion,5);
      assert.deepEqual(session.plan.map(q=>q.target),session.targets);
      checkDraw(session.targets.map(id=>byId.get(id)),values);
      for(const q of session.plan){
        assert.equal(session.current.id,q.id);
        assert.equal(q.options.length,6);
        assert.equal(new Set(q.options).size,6);
        assert.ok(q.options.includes(q.target));
        assert.equal(new Set(q.options.map(id=>byId.get(id).place)).size,6);
        for(const id of q.options)assert.equal(byId.get(id).group,byId.get(q.target).group);
        assert.ok(answer(session,{question:q.id,choice:q.target},q.index+1).correct);
      }
      assert.ok(session.complete);
      assert.equal(session.score,session.targets.length);
    }
  });
}

test('Existing v4 place clients still get their original 654 IDs',()=>{
  const legacy=pool(config({game:'places',contentVersion:4}));
  assert.equal(legacy.length,654);
  assert.ok(legacy.some(row=>row.id==='Innsjøer|Victoria'));
  assert.equal(legacy.filter(t=>t.type==='capitals').length,1);
});

import {liveBank} from '../services/geography-scores/jb-bank.mjs';
import {buildDeck} from '../services/geography-scores/monster.mjs';
import {createQuizSession} from '../services/geography-scores/quizlab-rules.mjs';
import {mapwizCatalog} from '../assets/geography/globe-quiz/game.js';
import globe from '../assets/geography/globe-quiz/targets.json' with {type:'json'};

test('Published places share IDs, points and clues, even after an earlier place is deleted',()=>{
  const snapshot=PlaceStore.defaults(defaultLevels,10);
  const borders=splitLevels(structuredClone(snapshot)).catalog;
  assert.equal(borders.ids.length,1133);
  assert.equal(borders.values.slice(-9),'101011100');
  assert.ok(borders.ids.slice(1124,1129).every(id=>borders.byId.get(id).categoryLabel==='Trippelgrenser'));
  // Restrict the easy pool to the two Norwegian tripoints and one new city.
  const edit={type:'cities',name:'Testbyen',description:'Et teststed ved elva.',lat:-20,lon:30,geo:'AF'};
  snapshot.edits[0]=null;
  snapshot.edits[1]={...edit,type:'capitals',name:'Testhovedstad'};
  snapshot.edits[1133]=edit;
  snapshot.values='1'.repeat(1124)+'1010111110';
  const pools=splitLevels(snapshot), bank=liveBank(pools);
  const t=bank.targets.find(t=>t.place===edit.name);
  assert.equal(t.index,1132);
  assert.equal(t.explanation,edit.description);
  assert.equal(bank.targets[0].place,'Testhovedstad');
  assert.ok(!bank.targets.some(t=>t.slot===0));
  assert.equal(pools.catalog.byId.get(t.key).lon,30);
  const world=mapwizCatalog(globe,snapshot);
  assert.equal(world.find(t=>t.levelIndex===1133).name,edit.name);
  assert.ok(!world.some(t=>t.levelIndex===0));
  const deck=buildDeck({mapwiz:3,steder:5},Math.random,pools).deck;
  assert.ok(deck.some(q=>q.mode==='mapwiz'&&q.public.name===edit.name&&q.secret.lat===-20));
  assert.ok(deck.some(q=>q.mode==='steder'&&q.public.title===edit.description));
  const plan=create({game:'places',contentVersion:7},0,pools);
  assert.ok(plan.targets.includes(t.id));
  assert.ok(plan.plan.every(q=>q.options.length===6&&q.options.includes(q.target)));
  // Normal gameplay uses a minimum of fourteen targets at each level.
  const playable=structuredClone(snapshot);
  playable.values=playable.values.slice(0,2)+'0'.repeat(16)+playable.values.slice(18);
  const quiz=createQuizSession({mode:'fixed',categories:[{id:'mapwiz',difficulty:'easy'}],questionCount:10},0,playable);
  assert.ok(splitLevels(playable).easy.includes(quiz.current.location.id));
  const active=JSON.parse(JSON.stringify(create({game:'mapwiz',map:'world',difficulties:['easy'],contentVersion:7},0,splitLevels(playable))));
  const point=active.points[0];
  const next=structuredClone(snapshot);
  next.edits[1133]=null;
  assert.ok(!splitLevels(next).catalog.byId.has(t.key));
  assert.equal(answer(active,{question:active.current.id,lat:point.lat,lon:point.lon},1).km,0);
});
