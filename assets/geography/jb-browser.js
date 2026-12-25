// Page adapter shared by Kjente steder and Jeopardy. Fetch the public level
// assignments once per new game. An open board or score plan never changes.
(() => {
  'use strict';
  const directory=window.JBDirectory={};
  async function json(url,timeout) {
    const r=await fetch(url,{cache:'no-cache',signal:AbortSignal.timeout(timeout)});
    if(!r.ok)throw Error('Could not load '+url);
    return r.json();
  }
  let loading,revision=-1;
  function load() {
    if(!loading)loading=Promise.all([
      json('/assets/geography/mapwiz-levels.json?v=6',7000),
      json('/assets/geography/us-capitals.json',7000)
    ]).then(([seed,states])=>{
      directory.bank=JBPlaces.prepare(seed,GEO_QUIZ_DATA,states,GEO_QUIZ_EN.texts);
      directory.themes=seed.themes;
      directory.values=directory.bank.values;
    }).catch(()=>{loading=null;});
    return loading;
  }
  directory.ready=load();
  directory.refresh=async()=>{
    let [,settings]=await Promise.all([load(),json('/jb/levels?v=6',2800).catch(()=>null)]);
    if(settings?.values?.length===842)settings=await json('/jb/levels?v=5',2800).catch(()=>null);
    if(!directory.bank)return false;
    let values=settings?.values;
    // A refreshed tab can be on the previous static catalog during a rollout.
    // Read the new catalog when JB announces a new size. Never mix indices.
    if(typeof values==='string'&&values.length!==directory.bank.targets.length&&
       settings.revision>=revision&&values.length>=992){
      const saved=directory.values;
      loading=null;
      await load();
      if(directory.bank.targets.length===saved.length)directory.values=saved;
      if([992,1093].includes(values.length)&&revision===-1)values+=directory.bank.values.slice(values.length);
    }
    if(Number.isSafeInteger(settings?.revision)&&settings.revision>=revision&&
       typeof values==='string'&&values.length===directory.bank.targets.length&&!/[^012]/.test(values)) {
      revision=settings.revision;
      directory.values=values;
    }
    return true;
  };
  // Load a score plan only once, even on double taps. Its clock starts
  // after resolving JB, so a slow connection cannot cost the first point.
  directory.beforeStart=(start,button,needed=()=>true)=>{
    let pending=false;
    return async function(...args) {
      if(pending)return;
      if(!needed(...args))return start.apply(this,args);
      pending=true;
      const el=document.querySelector(button);
      if(el)el.setAttribute('aria-busy','true');
      try {
        if(!await directory.refresh()) {
          if(el)el.textContent=QuizLanguage.language==='en'?'Try again':'Prøv igjen';
          return;
        }
        if(!el||el.isConnected)return await start.apply(this,args);
      } finally {
        if(el)el.removeAttribute('aria-busy');
        pending=false;
      }
    };
  };
  if(document.body.dataset.quiz==='places') {
    window.startWorldTrainer=directory.beforeStart(startWorldTrainer,'.streak-start-btn');
  }
})();
