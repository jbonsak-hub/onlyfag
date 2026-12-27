import {drawQuestions,greatCircle,rankValue} from '../../assets/geography/globe-quiz/game.js';
import {catalog} from './catalog.mjs';

const ttl = 2*60*60*1000;
// Existing games have no marker and remain on the original board. A marker
// can only be added; turning borders off cannot reclassify the same round.
const marked = 'EXISTS (SELECT 1 FROM globe_border_games b WHERE b.id=globe_games.id)';
const mark = (db,id) => db.prepare('INSERT OR IGNORE INTO globe_border_games(id) VALUES(?)').bind(id);
const ranking = borders => `SELECT id, count, distance, name FROM globe_games
  WHERE finished IS NOT NULL AND ${borders?'':'NOT '}${marked}
  ORDER BY merit, count DESC, finished, rowid LIMIT 5`;
const schema = [
  `CREATE TABLE IF NOT EXISTS globe_games (
    id TEXT PRIMARY KEY, expires INTEGER NOT NULL, state TEXT,
    count INTEGER NOT NULL DEFAULT 0, distance REAL NOT NULL DEFAULT 0,
    finished INTEGER, merit REAL, name TEXT NOT NULL DEFAULT ''
  )`,
  'CREATE TABLE IF NOT EXISTS globe_border_games (id TEXT PRIMARY KEY REFERENCES globe_games(id) ON DELETE CASCADE)',
  'CREATE INDEX IF NOT EXISTS globe_top ON globe_games(merit,count DESC,finished) WHERE finished IS NOT NULL',
  'CREATE INDEX IF NOT EXISTS globe_expiry ON globe_games(expires)'
];
const initialized = new WeakMap();
function ensure(db) {
  if (!initialized.has(db)) initialized.set(db,db.batch(schema.map(s=>db.prepare(s))).catch(e=>{
    initialized.delete(db);
    throw e;
  }));
  return initialized.get(db);
}

const hex = bytes => Array.from(bytes,x=>x.toString(16).padStart(2,'0')).join('');
const hash = async value => hex(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(value))));
const validPoint = p => Number.isFinite(p?.lat) && Math.abs(p.lat)<=90 && Number.isFinite(p.lon) && Math.abs(p.lon)<=180;

async function list(db, borders, me) {
  const {results}=await db.prepare(ranking(borders)).all();
  return results.map(({id,count,distance,name})=>({count,mean:distance/count,name,mine:id===me}));
}

async function finishedBoard(db,id) {
  // A /borders call could have raced a batch or a final submission.
  const borders=!!await db.prepare('SELECT 1 FROM globe_border_games WHERE id=?').bind(id).first();
  return {borders,rows:await list(db,borders,id)};
}

async function handler(request,env) {
  const now=Date.now(), db=env.DB;
  const url=new URL(request.url);
  const path=url.pathname.replace(/^\/api\/globe-quiz\//,'/');
  const origin=request.headers.get('Origin');
  const headers={'Cache-Control':'no-store','X-Content-Type-Options':'nosniff',Vary:'Origin'};
  const json=(body,status=200)=>Response.json(body,{status,headers});
  const error=(message,status=400)=>json({error:message},status);
  if (path==='/health' && request.method==='GET') {
    await ensure(db);
    return json({ok:true});
  }
  if (origin && !['https://onlyfag.no','https://www.onlyfag.no'].includes(origin)) return error('origin',403);
  if (origin) headers['Access-Control-Allow-Origin']=origin;
  if (request.method==='OPTIONS') return new Response(null,{status:204,headers:{
    ...headers,'Access-Control-Allow-Headers':'Authorization, Content-Type','Access-Control-Allow-Methods':'GET, POST, OPTIONS',
    'Access-Control-Max-Age':'1800'
  }});
  if (env.LIMIT && !(await env.LIMIT.limit({key:request.headers.get('CF-Connecting-IP')||'shared'})).success) return error('rate',429);
  await ensure(db);
  if (path==='/scores' && request.method==='GET') {
    const borders=['1','true'].includes(url.searchParams.get('borders'));
    return json({borders,rows:await list(db,borders)});
  }
  if (!origin || request.method!=='POST' || !['/start','/batch','/finish','/name','/borders'].includes(path)) return error('request',404);
  if (!request.headers.get('Content-Type')?.startsWith('application/json') || Number(request.headers.get('Content-Length'))>8192) return error('body');
  let input;
  try {
    const text=await request.text();
    if (text.length>8192) return error('body');
    input=JSON.parse(text);
    if (!input || typeof input!=='object') return error('body');
  } catch {return error('body');}

  if ((input.borders!==undefined && typeof input.borders!=='boolean') ||
      (path==='/borders' && input.borders!==true)) return error('borders');
  if (path==='/start') {
    const token=hex(crypto.getRandomValues(new Uint8Array(32)));
    const {data,source,values}=await catalog(env);
    const state={values};
    state.questions=drawQuestions(data,40,state);
    const id=await hash(token), borders=input.borders===true;
    const create=db.prepare('INSERT INTO globe_games(id,expires,state) VALUES(?,?,?)')
      .bind(id,now+ttl,JSON.stringify(state));
    if(borders) await db.batch([create,mark(db,id)]);
    else await create.run();
    return json({token,questions:state.questions,source,borders},201);
  }

  const bearer=request.headers.get('Authorization')?.match(/^Bearer ([a-f\d]{64})$/)?.[1];
  if(!bearer) return error('unauthorized',401);
  const id=await hash(bearer);
  const game=await db.prepare(`SELECT *, ${marked} AS borders FROM globe_games WHERE id=?`).bind(id).first();
  if(!game || game.expires<=now) return error('expired',401);
  if (path==='/name') {
    if(!game.finished || typeof input.name!=='string') return error('name');
    const name=input.name.normalize('NFC').trim().replace(/\s+/gu,' ');
    if(name.length>20 || /[\p{C}<>@]|https?:|www\./iu.test(name)) return error('name');
    await db.prepare('UPDATE globe_games SET name=? WHERE id=?').bind(name,id).run();
    return json({name});
  }

  if(game.finished && path!=='/finish' && path!=='/borders') return error('finished',409);
  // Repeating the flag on batch and finish covers a dropped notification.
  // Keep this independent of game.state, which batch updates can overwrite.
  if(input.borders && !game.borders) await mark(db,id).run();
  if(game.finished) return json(await finishedBoard(db,id));
  if(path==='/borders') return json({borders:true});
  const borders=!!game.borders || input.borders===true;
  const state=JSON.parse(game.state);
  const {offset,guesses}=input;
  const finish=path==='/finish';
  if (!Number.isSafeInteger(offset) || offset<0 || !Array.isArray(guesses) ||
      guesses.length>state.questions.length || !guesses.every(validPoint)) return error('guesses');
  // Replay a lost batch response without adding any answers twice.
  if (!finish && guesses.length===24 && offset+24===game.count) {
    return json({count:game.count,questions:state.questions.slice(-24),borders});
  }
  if(offset!==game.count) return error('out_of_order',409);
  const count=offset+guesses.length;
  if (finish ? count<=20 : guesses.length!==24) return error('round');
  let distance=game.distance;
  for(let i=0;i<guesses.length;i++) distance+=greatCircle(guesses[i],state.questions[i]).distance;
  const questions=finish ? [] : drawQuestions((await catalog(env,state.values)).data,24,state);
  state.questions=state.questions.slice(guesses.length).concat(questions);
  const merit=finish ? rankValue({mean:distance/count,count}) : null;
  // Single conditional write: publication and the end of gameplay are atomic.
  const result=await db.prepare(`UPDATE globe_games SET count=?, distance=?, state=?, expires=?, finished=?, merit=?
    WHERE id=? AND count=? AND finished IS NULL`)
    .bind(count,distance,finish ? null : JSON.stringify(state),now+ttl,finish ? now : null,merit,id,offset).run();
  if (result.meta.changes!==1) return error('out_of_order',409);
  return json(finish ? await finishedBoard(db,id) : {questions,count,borders});
}

export default {
  async fetch(request,env) {
    try {return await handler(request,env);}
    catch {return Response.json({error:'unavailable'},{status:503,headers:{'Cache-Control':'no-store'}});}
  },
  async scheduled(_event,env) {
    await ensure(env.DB);
    // Keep five per board after the retry window. Foreign keys remove the
    // marker with its game, so unfinished and unranked sessions expire too.
    await env.DB.prepare(`DELETE FROM globe_games WHERE expires<? AND id NOT IN (
      SELECT id FROM (${ranking(false)}) UNION ALL SELECT id FROM (${ranking(true)})
    )`)
      .bind(Date.now()).run();
  }
};
