import {readCatalog,splitLevels} from './mapwiz-live.mjs';
import * as streetView from './monster-streetview.mjs';
import * as grid from './grid.mjs';
import * as maps from './monster-maps.mjs';
import * as classic from './monster-classics.mjs';
import * as puzzles from './monster-puzzles.mjs';
import {data} from './rules.mjs';
import {lagDeck,velgFro,rett,fasit,lagHint,visHint,HINT,OVELSER} from './geokamp-motor.mjs';

const modes = new Map([
  ['flagg', classic], ['hovedsteder', classic], ['kart', maps],
  ['mapwiz', maps], ['steder',classic], ['streetview',streetView], ['worldle', maps], ['tradle', puzzles],
  ['travle', puzzles], ['geogrid', grid]
]);
const countries = data.countries.map(({id,country,flagCode})=>({id,country,flagCode}));
const tables = [
  'CREATE TABLE IF NOT EXISTS monster_quiz (code TEXT PRIMARY KEY, creation TEXT NOT NULL UNIQUE, title TEXT NOT NULL, layout TEXT NOT NULL, deck TEXT NOT NULL, created INTEGER NOT NULL)',
  'CREATE TABLE IF NOT EXISTS monster_run (id TEXT PRIMARY KEY, code TEXT NOT NULL, player TEXT NOT NULL, nickname TEXT NOT NULL, started INTEGER NOT NULL, idx INTEGER NOT NULL DEFAULT 0, score INTEGER NOT NULL DEFAULT 0, splits TEXT NOT NULL DEFAULT \'{}\', last TEXT, finished INTEGER, elapsed INTEGER)',
  'CREATE INDEX IF NOT EXISTS monster_ranking ON monster_run (code,score DESC,elapsed,finished)',
  'CREATE INDEX IF NOT EXISTS monster_abandoned ON monster_run (finished,started)'
];
const ready = new WeakMap();
async function ensure(db) {
  if (!ready.has(db)) ready.set(db,db.batch(tables.map(sql=>db.prepare(sql))).catch(e=>{ready.delete(db);throw e}));
  await ready.get(db);
}
const day = 86400000;
export async function cleanupMonster(db, now) {
  await ensure(db);
  await db.prepare('DELETE FROM monster_run WHERE finished IS NULL AND started < ?').bind(now-day).run();
}
const fail = message => { throw new Error(message) };
const codeAlphabet = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';
function makeCode(first) {
  return first + Array.from(crypto.getRandomValues(new Uint8Array(5)),n=>codeAlphabet[n%32]).join('');
}
function clean(text,max) {
  if(typeof text!=='string') fail('invalid_name');
  const s=text.normalize('NFC').trim().replace(/\s+/g,' ');
  if(!s || s.length>max || /[\p{C}<>@]|https?:|www\./iu.test(s)) fail('invalid_name');
  return s;
}
export function buildDeck(counts, random=Math.random, difficulties) {
  if(!counts || Array.isArray(counts) || typeof counts!=='object' || Object.keys(counts).some(k=>!modes.has(k))) fail('invalid_config');
  const deck=[], layout=[];
  // Keep the place round in the middle, even when the host picks a subset.
  const order=[...modes].filter(([mode])=>Object.hasOwn(counts,mode));
  const active=order.filter(([mode])=>counts[mode]>0);
  const places=active.find(([mode])=>mode==='steder');
  // With Street View the menu order takes priority, including for custom subsets.
  if(places && !(counts.streetview>0)){
    order.splice(order.indexOf(places),1);
    const before=active.filter(pair=>pair!==places)[Math.floor((active.length-1)/2)];
    order.splice(before ? order.indexOf(before) : 0,0,places);
  }
  for(const [mode,handler] of order) {
    if (!Object.hasOwn(counts,mode)) continue;
    const count=counts[mode];
    if(!Number.isInteger(count) || count<0 || count>30) fail('invalid_config');
    if(!count) continue;
    const batch=handler.generate(mode,count,random,difficulties);
    if(batch.length!==count) fail('invalid_config');
    layout.push({mode,count});
    for(const q of batch) deck.push({mode,public:q.public,secret:q.secret});
  }
  if(!deck.length) fail('invalid_config');
  return {layout,deck};
}
// Codes starting with G belong to the new Geokampen. They also store the region and the level.
const small = row => {
  const saved=JSON.parse(row.layout);
  return {code:row.code,title:row.title,created:row.created,...(Array.isArray(saved) ? {layout:saved} : saved)};
};
// The host's latest rounds, newest first, so a shared quiz avoids what they have just seen.
function recent(rounds) {
  if(rounds===undefined) return [];
  if(!Array.isArray(rounds) || rounds.length>12 || rounds.some(r=>!Array.isArray(r) || r.some(s=>typeof s!=='string' || s.length>80))) fail('invalid_config');
  if(rounds.reduce((n,r)=>n+r.length,0)>700) fail('invalid_config');
  return rounds;
}
async function create(db,input,now,key) {
  const existing=await db.prepare('SELECT code,title,layout,created FROM monster_quiz WHERE creation=?').bind(key).first();
  if(existing) return small(existing);
  const title=clean(input.title || 'Geokampen',52);
  // Only this path can draw tasks. Store even the option order and map locations.
  const modern=input.omrade!==undefined || input.niva!==undefined;
  const useJB=modern || ['mapwiz','steder','flagg','hovedsteder'].some(mode=>input.counts?.[mode]>0);
  const pools=useJB?splitLevels(await readCatalog()):undefined;
  if(modern && (!input.counts || typeof input.counts!=='object' || Array.isArray(input.counts))) fail('invalid_config');
  // The seed stays on the server. Few tries are enough, and keep the request short.
  const seen=recent(input.sett);
  const {deck,layout}=modern ? lagDeck(input,velgFro(input,crypto.randomUUID().replaceAll('-',''),seen,pools,{forsok:8}),pools) : buildDeck(input.counts,Math.random,pools);
  const saved=JSON.stringify(modern ? {layout,omrade:input.omrade ?? 'verden',niva:input.niva ?? 'blandet'} : layout);
  const serialized=JSON.stringify(deck);
  if(new TextEncoder().encode(serialized).length>1800000) fail('invalid_config');
  for(let i=0;i<5;i++){
    const code=makeCode(modern ? 'G' : 'M');
    const write=await db.prepare('INSERT OR IGNORE INTO monster_quiz (code,creation,title,layout,deck,created) VALUES (?,?,?,?,?,?)')
      .bind(code,key,title,saved,serialized,now).run();
    if(write.meta.changes) return small({code,title,layout:saved,created:now});
    const prior=await db.prepare('SELECT code,title,layout,created FROM monster_quiz WHERE creation=?').bind(key).first();
    if(prior) return small(prior);
  }
  fail('retry');
}
async function dashboard(db,code,now,live) {
  const quiz=await db.prepare('SELECT code,title,layout,created FROM monster_quiz WHERE code=?').bind(code).first();
  if(!quiz) fail('not_found');
  const [scores,active]=await db.batch([
    db.prepare('SELECT player,nickname,score,splits,elapsed FROM monster_run WHERE code=? AND finished IS NOT NULL ORDER BY score DESC,elapsed,finished,player').bind(code),
    live ? db.prepare('SELECT player,nickname,idx,score,splits,started FROM monster_run WHERE code=? AND finished IS NULL AND started>? ORDER BY started,player').bind(code,now-day) :
      db.prepare('SELECT COUNT(*) AS n FROM monster_run WHERE code=? AND finished IS NULL AND started>?').bind(code,now-day)
  ]);
  const parse=r=>({...r,splits:JSON.parse(r.splits)});
  const rows=scores.results.map(parse);
  if(!live) return {quiz:small(quiz),active:active.results[0].n,rows};
  const playing=active.results.map(({started,...r})=>({...parse(r),elapsed:Math.max(0,now-started)}));
  return {quiz:small(quiz),active:playing.length,rows,playing};
}
function state(row,deck,withCountries=false) {
  const next=deck[row.idx], last=row.last ? JSON.parse(row.last) : null;
  const pending=last?.pending;
  const extra={
    ...(pending?.hint ? {hint:visHint(pending.hint)} : {}),
    ...(pending?.guesses ? {guesses:pending.guesses} : {}),
    ...(pending?.hintMoves ? {hintMoves:pending.hintMoves} : {})
  };
  const question=Object.keys(extra).length ? {...next.public,...extra}
    : next?.public.kind==='descriptions' ? globalThis.OnlyFagPlaces.asNames(next.public,data.places)
    : next?.public;
  return {
    player:row.player,nickname:row.nickname,index:row.idx,score:row.score,
    elapsed:row.elapsed,finished:!!row.finished,last:pending ? null : last,
    ...(pending?.hintUsed ? {hintUsed:true} : {}),
    next:next ? {mode:next.mode,question} : null,
    ...(withCountries ? {countries} : {})
  };
}
async function play(db,code,action,input,now,id) {
  if(action==='start'){
    const nickname=clean(input.nickname,24);
    await db.prepare('INSERT OR IGNORE INTO monster_run (id,code,player,nickname,started) SELECT ?,code,?,?,? FROM monster_quiz WHERE code=?')
      .bind(id,crypto.randomUUID(),nickname,now,code).run();
  }
  // A session stores only progress. Everyone reads the same immutable deck.
  const row=await db.prepare('SELECT r.*,q.deck FROM monster_run r JOIN monster_quiz q ON q.code=r.code WHERE r.id=? AND r.code=?').bind(id,code).first();
  if(!row || (!row.finished && now-row.started>=day)) fail('expired');
  const deck=JSON.parse(row.deck);
  if(action==='start'||action==='status') return state(row,deck,true);
  if(!Number.isInteger(input.index) || input.index<0) fail('invalid_answer');
  const pending=(row.last && JSON.parse(row.last).pending) || {};
  // A hint from before an update had ten points on the map. The player can ask for the new one.
  if(pending.hint?.punkter) for(const k of ['hint','guesses','hintUsed']) delete pending[k];
  if(action==='answer' && input.index===row.idx-1 && !pending.guesses && !pending.hintUsed) return state(row,deck); // a lost reply is safe to retry
  if(row.finished || row.idx!==input.index) fail('retry');
  // Existing codes keep their full deck, including the retired Globle round.
  const q=deck[row.idx];
  const engine=code[0]==='G' ? {grade:(_,...args)=>rett(...args),skip:(_,question)=>fasit(question)}
    : q.mode==='globle' ? puzzles : modes.get(q.mode);
  // The same conditional write guards guesses, hints and scoring, even in two tabs.
  // Only the current run changes. The shared question is never modified.
  async function savePending(value) {
    const last=JSON.stringify({pending:value});
    if(last!==row.last) {
      const write=await db.prepare('UPDATE monster_run SET last=? WHERE id=? AND idx=? AND finished IS NULL AND last IS ?')
        .bind(last,id,row.idx,row.last).run();
      if(write.meta.changes!==1) fail('retry');
    }
    return state({...row,last},deck);
  }
  if(action==='hint'){
    if(q.mode==='geogrid'){
      if(pending.hintMoves) return state(row,deck);
      grid.validateHint(q,input.moves);
      return savePending({hintUsed:true,hintMoves:input.moves});
    }
    // MapWiz and Street View zoom in on the right area. Flag-only questions reveal the name, Worldle and Tradle the continent.
    if(HINT.includes(q.mode) || q.public.skjult || q.public.tips) return pending.hint ? state(row,deck) : savePending({...pending,hintUsed:true,hint:lagHint(q,input.forhold)});
    if(q.mode!=='travle' || !q.public.hints) fail('invalid_answer');
    return savePending({hintUsed:true});
  }
  if((q.mode==='kart' && q.public.attempts===5 || q.mode==='steder' && q.public.attempts) && input.skip!==true){
    const guesses=pending.guesses || [], answer=input.answer;
    if(!Array.isArray(answer)) fail('invalid_answer');
    if(guesses.length && JSON.stringify(answer)===JSON.stringify(guesses)) return state(row,deck);
    if(answer.length!==guesses.length+1 || guesses.some((g,i)=>g!==answer[i])) fail('retry');
  }
  const result=input.skip===true ? {...engine.skip?.(q.mode,q),points:0,skipped:true} : pending.hint ? rett(q,input.answer,pending.hint)
    : engine.grade(q.mode,q,input.answer,q.mode==='geogrid' ? pending.hintMoves : !!pending.hintUsed);
  if(result.retry) return savePending({...pending,guesses:input.answer});
  if(!Number.isFinite(result.points) || result.points<0 || result.points>100) fail('invalid_answer');
  result.points=Math.round(result.points);
  const splits=JSON.parse(row.splits);
  splits[q.mode]=(splits[q.mode]||0)+result.points;
  const finished=row.idx+1===deck.length ? now : null;
  const update={idx:row.idx+1,score:row.score+result.points,splits:JSON.stringify(splits),last:JSON.stringify(result),finished,elapsed:finished ? Math.max(0,now-row.started) : null};
  // One conditional write advances the question AND publishes a completed run.
  const write=await db.prepare('UPDATE monster_run SET idx=?,score=?,splits=?,last=?,finished=?,elapsed=? WHERE id=? AND idx=? AND finished IS NULL AND last IS ?')
    .bind(update.idx,update.score,update.splits,update.last,finished,update.elapsed,id,row.idx,row.last).run();
  if(write.meta.changes!==1) fail('retry');
  return state({...row,...update},deck);
}
export async function monster(request,env,{cors,now,json,hash}) {
  const path=new URL(request.url).pathname, route=path.match(/^\/monster\/([MG][23456789A-HJ-NP-Z]{5})(?:\/(start|status|answer|hint|scores))?$/);
  const reply=(value,status=200)=>json(value,status,cors);
  try {
    const db=env.DB;
    await ensure(db);
    // The page asks what this server supports before it offers regions, levels and new exercises.
    if(request.method==='GET' && path==='/monster/evner') return reply({ovelser:OVELSER,omrader:true,utsnitt:HINT,sett:true});
    if(request.method==='GET' && route) {
      if(route[2]==='scores') return reply(await dashboard(db,route[1],now,new URL(request.url).searchParams.get('live')==='1'));
      if(!route[2]) {
        const row=await db.prepare('SELECT code,title,layout,created FROM monster_quiz WHERE code=?').bind(route[1]).first();
        if(!row) fail('not_found');
        return reply({quiz:small(row)});
      }
    }
    if(request.method!=='POST') fail('not_found');
    const secret=request.headers.get('Authorization')?.match(/^Bearer ([a-f0-9]{64})$/)?.[1];
    if(!secret) fail('unauthorized');
    const raw=await request.text();
    if(raw.length>16384) fail('invalid_body');
    let input;
    try {input=JSON.parse(raw)} catch {fail('invalid_body')}
    if(!input || typeof input!=='object' || Array.isArray(input)) fail('invalid_body');
    if(path==='/monster/create') return reply({quiz:await create(db,input,now,await hash('create:'+secret))},201);
    if(!route || !['start','status','answer','hint'].includes(route[2])) fail('not_found');
    return reply(await play(db,route[1],route[2],input,now,await hash(route[1]+':'+secret)));
  } catch(e) {
    const status={invalid_config:400,invalid_body:400,invalid_name:400,invalid_answer:400,not_found:404,unauthorized:401,expired:410,retry:409}[e.message];
    if(!Number.isInteger(status)) throw e;
    return reply({error:e.message},status);
  }
}


