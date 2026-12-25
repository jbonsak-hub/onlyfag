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
      json('/assets/geography/mapwiz-levels.json?v=4',7000),
      json('/assets/geography/us-capitals.json',7000)
    ]).then(([seed,states])=>{
      directory.bank=JBPlaces.prepare(seed,GEO_QUIZ_DATA,states,GEO_QUIZ_EN.texts);
      directory.values=directory.bank.values;
    }).catch(()=>{loading=null;});
    return loading;
  }
  load();
  directory.refresh=async()=>{
    const [,settings]=await Promise.all([load(),json('/jb/levels?v=4',2800).catch(()=>null)]);
    if(!directory.bank)return false;
    const values=settings?.values;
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
