// Reuse Gateblikk's locked images and map. Only the shared quiz server
// chooses the photograph, grades the pin and advances to the next task.
const paths={
  plus:'M5 12h14M12 5v14',minus:'M5 12h14',
  home:'M4 5v6h6M4 11a8 8 0 1 1 2 7',
  open:'M14 4h6v6m0-6-7 7m-9 3v6h6m-6 0 7-7',close:'M6 6l12 12M18 6 6 18',
  map:'M2 5l7-3 6 3 7-3v17l-7 3-6-3-7 3zM9 2v17M15 5v17',
  pin:'M12 22S4 14.5 4 9a8 8 0 1 1 16 0c0 5.5-8 13-8 13Zm3-13a3 3 0 1 1-6 0 3 3 0 1 1 6 0'
};
const icon=k=>'<svg aria-hidden="true" width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2"><path d="'+paths[k]+'"/></svg>';
const tool=(key,label)=>'<button type="button" class="sv-'+key+'" title="'+label+'" aria-label="'+label+'">'+icon(key)+'</button>';

function credit(box,photo){
  const link=(url,title)=>{
    const a=document.createElement('a');
    a.href=url;a.textContent=title;a.target='_blank';a.rel='noopener noreferrer';
    return a;
  };
  box.append(link(photo.link,photo.source+' · '+photo.author),' · ',link(photo.licenseURL,photo.license));
}

function image(url,ratio,signal){
  return new Promise((resolve,reject)=>{
    const img=new Image();
    img.crossOrigin='anonymous';
    img.decoding='async';
    const abort=()=>{
      clearTimeout(timer);
      img.onload=img.onerror=null;
      signal.removeEventListener('abort',abort);
      img.removeAttribute('src');
      reject(Error('Kunne ikke vise bildet'));
    };
    const timer=setTimeout(abort,12000);
    img.onload=()=>{
      if(Math.abs(img.naturalWidth/img.naturalHeight-ratio)>.06)return abort();
      clearTimeout(timer);
      signal.removeEventListener('abort',abort);
      resolve(img);
    };
    img.onerror=abort;
    signal.addEventListener('abort',abort,{once:true});
    img.src=url;
  });
}

export async function render({root,question,signal,save,draft,submit}){
  root.innerHTML=`
    <div class="sv-stage">
      <link rel="stylesheet" href="../prototyper/gateblikk/atlas.css?v=1">
      <div class="sv-wait" role="status"><span>Henter bilde …</span><button hidden type="button" class="btn">Prøv igjen</button></div>
      <div class="sv-scene" role="application" aria-label="Dra i bildet eller bruk piltastene. Zoom med pluss og minus."></div>
      <div class="sv-lens">
        ${tool('plus','Zoom inn i bildet')}${tool('minus','Zoom ut av bildet')}${tool('home','Til startutsnittet')}
      </div>
      <details class="sv-credit"><summary>Bildekilde og lisens</summary></details>
      <button type="button" class="sv-mobile btn primary">${icon('map')} <span>Velg på kartet</span></button>
      <div class="sv-panel">
        <div class="sv-wrap">
          <div class="sv-map"></div>
          ${tool('open','Større kart')}
        </div>
        <button type="button" class="sv-answer btn primary" disabled>${icon('pin')} <span>Velg sted på kartet</span></button>
        <div class="sv-legend"><span>Ditt svar</span><span>Fasit</span></div>
      </div>
    </div>`;
  const el=root.querySelector('.sv-stage');
  const get=s=>el.querySelector('.sv-'+s);
  const map=get('map'),scene=get('scene'),button=get('answer'),enlarge=get('open'),mobile=get('mobile');
  const [{createAtlas},{createViewer},{getPlace}]=await Promise.all([
    import('../prototyper/gateblikk/atlas.js?v=3'),
    import('../prototyper/gateblikk/viewer.js?v=3'),
    import('../prototyper/gateblikk-360/round.js?v=7')
  ]);
  if(signal.aborted)return;
  let finished=false,large=false,pin=null,preview=false;
  const load=new AbortController();
  const atlas=createAtlas(map,point=>{
    if(finished)return;
    pin=point;
    save(point);
    mark();
  });
  const viewer=createViewer(scene);
  signal.addEventListener('abort',()=>{
    load.abort();
    atlas.destroy();
    viewer.destroy();
  },{once:true});
  function mark(){
    button.disabled=false;
    button.querySelector('span').textContent='Svar';
    mobile.querySelector('span').textContent='Se nålen';
  }
  if(Number.isFinite(draft?.lat)&&Number.isFinite(draft?.lon)&&Math.abs(draft.lat)<=90&&Math.abs(draft.lon)<=180){
    pin=draft;
    atlas.reveal(pin,null);
    map.querySelector('canvas').classList.remove('is-result');
    mark();
  }
  function expand(yes){
    large=yes;
    el.classList.toggle('sv-large',large);
    scene.inert=large;
    get('credit').open=false;
    enlarge.innerHTML=icon(yes?'close':'open');
    enlarge.title=yes?'Vis bildet': 'Større kart';
    enlarge.setAttribute('aria-label',enlarge.title);
    atlas.resize();
    if(!finished){
      const focus=large?map.querySelector('canvas'):mobile.offsetWidth?mobile:enlarge;
      focus.focus({preventScroll:true});
    }
  }
  enlarge.onclick=()=>expand(!large);
  mobile.onclick=()=>expand(true);
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape'&&large&&preview&&!document.querySelector('dialog[open]'))expand(false);
  },{signal});
  get('plus').onclick=()=>viewer.zoom(1.4);
  get('minus').onclick=()=>viewer.zoom(1/1.4);
  get('home').onclick=()=>viewer.reset();
  button.onclick=()=>{
    if(!pin||finished||button.disabled)return;
    button.disabled=true;
    submit(pin);
  };

  // Never substitute another photo if a provider fails. Try different sizes
  // of this same capture, then offer retry while leaving Skip available.
  const wait=get('wait'),retry=wait.querySelector('button'),status=wait.querySelector('span');
  async function show(){
    retry.hidden=true;
    status.textContent='Henter bilde …';
    const s=load.signal;
    try{
      const photo=await getPlace(question.key,s);
      const ratio=photo.panorama?.ratio||2;
      let img;
      for(const url of photo.urls){
        if(s.aborted)return;
        try{img=await image(url,ratio,s);break}catch{}
      }
      if(s.aborted)return;
      if(!img)throw Error();
      viewer.set(img,photo.offset,photo.offset+question.yaw,photo.coverage,photo.panorama);
      credit(get('credit'),photo);
      preview=true;
      wait.hidden=true;
      el.classList.add('sv-ready');
      atlas.resize();
      if(photo.hd&&photo.hd!==img.src){
        image(photo.hd,ratio,s).then(full=>{
          if(!s.aborted&&full.naturalWidth>img.naturalWidth)viewer.refine(full);
        }).catch(()=>{}); // Keep the playable preview if HD is unavailable.
      }
    }catch{
      if(s.aborted)return;
      status.textContent='Bildet kunne ikke lastes inn.';
      retry.hidden=false;
    }
  }
  retry.onclick=show;
  show();
  return result=>{
    finished=true;
    load.abort();
    wait.hidden=true;
    el.classList.add('sv-finished');
    enlarge.hidden=!preview;
    get('legend').firstElementChild.hidden=!!result.skipped;
    mobile.querySelector('span').textContent='Vis fasit';
    expand(true);
    atlas.reveal(result.skipped?null:pin,{lat:result.lat,lon:result.lon});
  };
}
