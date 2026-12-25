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

// Keep 16 questions in reserve while the server replenishes the deck. On a lost
// response we retry with the same offset before finishing or requesting more.
export async function startGame() {
  let session;
  try {session=await post('start',{});}
  catch {
    const response=await fetch(new URL('targets.json?v=c57eed6033be',import.meta.url));
    if (!response.ok) throw Error('Stedene kunne ikke lastes');
    const targets=await response.json();
    const levels=await currentLevels('/jb/levels',targets);
    const data=mapwizCatalog(targets,globeSnapshot(targets,levels)), state={};
    return {
      offline:true,
      pick:()=>drawQuestions(data,1,state)[0],
      record() {}
    };
  }
  const {token,questions}=session, guesses=[];
  let offset=0, pending;
  function refill() {
    if (!pending) {
      pending=post('batch',{offset,guesses:guesses.slice(0,24)},token).then(batch=>{
        questions.push(...batch.questions);
        guesses.splice(0,24);
        offset=batch.count;
      }).finally(()=>{pending=null;});
    }
    return pending;
  }
  return {
    pick:()=>questions.shift(),
    refill,
    record({lat,lon}) {
      // A click across the date line can project beyond ±180° on the current view.
      lon=((lon%360+540)%360)-180;
      guesses.push({lat,lon});
      if (guesses.length===24) refill().catch(()=>{}); // Retried on demand.
    },
    async finish() {
      if (guesses.length>=24) await refill();
      return (await post('finish',{offset,guesses},token)).rows;
    },
    saveName:name=>post('name',{name},token)
  };
}

