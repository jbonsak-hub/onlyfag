import {drawQuestions,mapwizCatalog,currentLevels,globeSnapshot} from './game.js?v=c0abf9128cfd';

const service='https://onlyfag-globe-quiz.jack-bonsak.workers.dev';

async function post(path,body,token) {
  const headers={'Content-Type':'application/json'};
  if (token) headers.Authorization='Bearer '+token;
  const response=await fetch(service+'/'+path,{
    method:'POST', headers, body:JSON.stringify(body), keepalive:path==='name',
    signal:AbortSignal.timeout(path==='start'?5000:10000)
  });
  if (!response.ok) throw Object.assign(new Error('Kunne ikke kontakte poenglisten'),{status:response.status});
  return response.json();
}

// Practice reads the same published locations as offline play, but never
// creates a score session or sends answers to the ranking service.
export async function localCatalog() {
  const response=await fetch(new URL('targets.json?v=c57eed6033be',import.meta.url));
  if (!response.ok) throw Error('Stedene kunne ikke lastes');
  const targets=await response.json();
  const levels=await currentLevels('/jb/levels',targets);
  return mapwizCatalog(targets,globeSnapshot(targets,levels));
}

// Keep 16 questions in reserve while the server replenishes the deck. On a lost
// response we retry with the same offset before finishing or requesting more.
export async function startGame(borders=false) {
  let session;
  try {session=await post('start',{borders});}
  catch {
    const data=await localCatalog(), state={};
    return {
      offline:true,
      pick:()=>drawQuestions(data,1,state)[0],
      record() {},
      useBorders() {}
    };
  }
  const {token,questions}=session, guesses=[];
  let offset=0, pending;
  // A round can only move to the assisted list. Flag it immediately and repeat
  // the flag with every batch/finish so lost or delayed responses are safe.
  function useBorders() {
    if (borders) return;
    borders=true;
    post('borders',{borders:true},token).catch(()=>{});
  }
  function refill() {
    if (!pending) {
      pending=post('batch',{offset,guesses:guesses.slice(0,24),borders},token).then(batch=>{
        questions.push(...batch.questions);
        guesses.splice(0,24);
        offset=batch.count;
      }).finally(()=>{pending=null;});
    }
    return pending;
  }
  return {
    pick:()=>questions.shift(),
    refill, useBorders,
    record({lat,lon}) {
      // A click across the date line can project beyond ±180° on the current view.
      lon=((lon%360+540)%360)-180;
      guesses.push({lat,lon});
      if (guesses.length===24) refill().catch(()=>{}); // Retried on demand.
    },
    async finish() {
      if (guesses.length>=24) await refill();
      // During a rollout an older service may ignore unknown fields. Require
      // confirmation before it can accidentally rank this on the ordinary list.
      if (borders && typeof session.borders!=='boolean') {
        const mode=await post('borders',{borders:true},token);
        if (mode.borders!==true) throw Error('Fant ikke poenglisten med grenser');
      }
      const result=await post('finish',{offset,guesses,borders},token);
      if (borders && result.borders!==true) throw Error('Feil poengliste');
      return result.rows;
    },
    saveName:name=>post('name',{name},token)
  };
}
