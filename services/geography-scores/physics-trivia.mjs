import {sequence,triviaCategoryLabels} from '../../data/fysikk2/trivia-v1.js';

// Immutable public challenges. Store only the recipe for the questions and the
// two scores, never the player's answers, identity or a client-supplied score.
const schema='CREATE TABLE IF NOT EXISTS physics_trivia (code TEXT PRIMARY KEY, spec TEXT NOT NULL UNIQUE, created INTEGER NOT NULL)';
const ready=new WeakMap();
const valid=code=>typeof code==='string' && /^F[23456789A-HJ-NP-Z]{5}$/.test(code);
const alphabet='23456789ABCDEFGHJKLMNPQRSTUVWXYZ';
function newCode(){
  return 'F'+Array.from(crypto.getRandomValues(new Uint8Array(5)),n=>alphabet[n%32]).join('');
}
async function lookup(db,code){
  if(!valid(code))return null;
  const row=await db.prepare('SELECT spec FROM physics_trivia WHERE code=?').bind(code).first();
  return row && {code,...JSON.parse(row.spec)};
}
function verify(seed,selected,answers){
  if(!Number.isInteger(seed)||seed<0||seed>0xffffffff||!Array.isArray(selected)||
     !selected.length||selected.length>Object.keys(triviaCategoryLabels).length||
     new Set(selected).size!==selected.length||
     !selected.every(k=>typeof k==='string'&&Object.hasOwn(triviaCategoryLabels,k)))throw Error('invalid_config');
  if(typeof answers!=='string'||!/^[0-3]+$/.test(answers))throw Error('invalid_answer');
  const next=sequence(selected,seed);
  for(let i=0;i<answers.length;i++){
    const question=next();
    if(question.options[Number(answers[i])]!==question.answer){
      if(i!==answers.length-1)throw Error('invalid_answer');
      return i;
    }
  }
  // A player can also end a run voluntarily after several correct answers.
  return answers.length;
}

export async function physicsTrivia(request,env,{cors,now,json,body}){
  const db=env.DB;
  if(!ready.has(db))ready.set(db,db.prepare(schema).run().catch(e=>{ready.delete(db);throw e}));
  await ready.get(db);
  const reply=(data,status=200)=>json(data,status,cors);
  const path=new URL(request.url).pathname;
  const missing=()=>reply({error:'not_found'},404);
  if(request.method==='GET'){
    const challenge=await lookup(db,path.slice('/physics-trivia/'.length));
    return challenge?reply(challenge):missing();
  }
  if(path!=='/physics-trivia/create'||request.method!=='POST')return missing();
  const input=await body(request);
  if(input?.version!==1)throw Error('invalid_config');
  let {seed,selected}=input;
  let source=null;
  if(input.parent!=null){
    source=await lookup(db,input.parent);
    if(!source)return missing();
    seed=source.seed;
    selected=source.selected;
  }
  const target=verify(seed,selected,input.answers);
  if(source && target<=source.target)throw Error('invalid_answer');
  const record={version:1,seed,selected,target,original:source?.original??target};
  const spec=JSON.stringify(record);
  for(let i=0;i<5;i++){
    const code=newCode();
    const result=await db.prepare('INSERT OR IGNORE INTO physics_trivia (code,spec,created) VALUES (?,?,?)').bind(code,spec,now).run();
    if(result.meta.changes)return reply({code,...record},201);
    const prior=await db.prepare('SELECT code FROM physics_trivia WHERE spec=?').bind(spec).first();
    if(prior)return reply({...prior,...record},201);
  }
  throw Error('retry');
}
