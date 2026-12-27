// The shared profile is the six percentages in the order used by Kombinert.
// The theme, quiz and camera belong to this tab, never to the published profile.
export const favourite=Object.freeze([109,35,60,78,128,55]);
const endpoint='/jb/globus-data';
const equal=(a,b)=>a.every((v,i)=>v===b[i]);

function channel(){
  try{return new BroadcastChannel('onlyfag-globus');}catch{return null;}
}

async function request(change){
  const controller=new AbortController();
  const timer=setTimeout(()=>controller.abort(),8500);
  try{
    const options=change?{
      method:'POST',headers:{'Content-Type':'application/json'},
      credentials:'same-origin',body:JSON.stringify(change),keepalive:true
    }:{credentials:'omit'};
    const response=await fetch(endpoint,{...options,cache:'no-store',signal:controller.signal});
    if(!response.ok&&response.status!==409)throw Object.assign(new Error(),{status:response.status});
    const {revision,values}=await response.json();
    if(!Number.isSafeInteger(revision)||revision<0||!Array.isArray(values)||values.length!==6||
      !values.every((n,i)=>Number.isInteger(n)&&n>=0&&n<=(i===4?200:150)))throw new Error();
    return {revision,values,conflict:response.status===409};
  }finally{clearTimeout(timer);}
}

// Re-read the server on notifications. A different tab cannot supply map data.
export function followSettings(apply){
  const updates=channel();
  let visible=false,pending=false,again=false,revision=-1,timer;
  async function refresh(){
    if(!visible||document.hidden)return;
    if(pending){again=true;return;}
    pending=true;
    clearTimeout(timer);
    try{
      const profile=await request();
      if(profile.revision>revision){
        revision=profile.revision;
        apply(profile.values);
      }
    }catch{/* Keep the last verified look, or the built-in favourite on first visit. */}
    finally{
      pending=false;
      if(visible&&!document.hidden)timer=setTimeout(refresh,again?0:15000);
      again=false;
    }
  }
  if(updates)updates.onmessage=refresh;
  window.addEventListener('online',refresh);
  window.addEventListener('pageshow',event=>{if(event.persisted)refresh();});
  return active=>{
    visible=active;
    if(active)refresh();else clearTimeout(timer);
  };
}

export function editSettings(home,knobs,render){
  const panel=home.querySelector('#publication'),message=home.querySelector('#publication-state');
  const action=home.querySelector('#publication-action');
  const updates=channel();
  let published,draft,sending=false,problem=null,timer;
  const enable=on=>knobs.forEach(input=>{input.disabled=!on;});
  function status(state,text,label,callback){
    panel.dataset.state=state;
    message.textContent=text;
    action.hidden=!label;
    action.textContent=label||'';
    action.onclick=callback||null;
  }
  function show(){
    if(problem){status(...problem);return;}
    if(!published){status('busy','Henter innstillinger …');return;}
    if(sending||!equal(draft,published.values)){status('busy','Publiserer …');return;}
    if(home.querySelector('#combined').hidden){
      status('preview','Forhåndsvisning','Til redigering',()=>home.querySelector('[data-style="5"]').click());
      return;
    }
    status('ok','Publisert på geografi',!equal(draft,favourite)?'Bruk favoritt':'',()=>{
      setKnobs(favourite);
      save();
    });
  }
  function setKnobs(values){
    draft=values.slice();
    knobs.forEach((input,i)=>{input.value=String(draft[i]);});
    render();
  }
  async function load(){
    problem=null;
    enable(false);
    show();
    try{
      published=await request();
      setKnobs(published.values);
      enable(true);
    }catch{
      problem=['error','Fikk ikke hentet kartet','Prøv igjen',load];
    }
    show();
  }

  // Only a slider change (or an explicit reset) publishes. Keep one write
  // in flight and send the last drag position with the returned revision.
  async function save(){
    clearTimeout(timer);
    if(!published||sending||problem)return;
    if(equal(draft,published.values)){show();return;}
    sending=true;
    show();
    const change={revision:published.revision,values:draft.slice()};
    try{
      const result=await request(change);
      if(result.conflict&&!equal(result.values,change.values)){
        enable(false);
        problem=['error','Endret i en annen fane','Hent siste',load];
      }else{
        published=result;
        updates?.postMessage(result.revision);
      }
    }catch(error){
      enable(false);
      problem=error.status===401
        ? ['error','Økten er utløpt','Logg inn',()=>location.assign('/jb?next=globus')]
        : ['error','Ikke publisert','Prøv igjen',()=>{problem=null;enable(true);save();}];
    }finally{
      sending=false;
      show();
      if(!problem&&!equal(draft,published.values))save();
    }
  }
  for(const knob of knobs){
    knob.addEventListener('input',()=>{
      if(!published||problem)return;
      draft=knobs.map(input=>Number(input.value));
      show();
      clearTimeout(timer);
      timer=setTimeout(save,350);
    });
    knob.addEventListener('change',save);
  }
  document.addEventListener('visibilitychange',()=>{if(document.hidden)save();});
  window.addEventListener('pagehide',save);
  load();
  return show;
}
