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
  function load(){
    if(!loading)loading=Promise.all([
      json('/assets/geography/mapwiz-levels.json?v=6',7000),
      json('/assets/geography/us-capitals.json',7000)
    ]).then(([seed,states])=>({seed,base:JBPlaces.prepare(seed,GEO_QUIZ_DATA,states,GEO_QUIZ_EN.texts)}))
      .catch(()=>{loading=null;return null});
    return loading;
  }
  directory.refresh=async()=>{
    const [source,settings]=await Promise.all([load(),json('/jb/levels?v=7',2800).catch(()=>null)]);
    if(!source)return false;
    if(directory.bank&&(!PlaceStore.valid(settings)||settings.revision<=revision))return true;
    const {seed,base}=source;
    const expanded=PlaceStore.expand(seed,settings);
    directory.bank=PlaceStore.bank(base,expanded);
    directory.themes=expanded.themes;
    directory.values=expanded.values;
    revision=PlaceStore.valid(settings)?settings.revision:-1;
    return true;
  };
  directory.ready=directory.refresh();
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
