// Visual layers only. The existing SVG paths, camera, answer events and scoring stay authoritative.
(() => {
  'use strict';
  const svg = document.getElementById('map'), viewport = document.getElementById('mapViewport');
  const states = document.getElementById('states'), camera = window.ClickMapZoom;
  if (!svg || !viewport || !states || !camera || viewport.querySelector('.kr-tools')) return;
  const body = document.body, oslo = body.dataset.quiz === 'bydeler';
  const assetBase = new URL('../',document.currentScript.src);
  const ns = 'http://www.w3.org/2000/svg';
  function make(name,attrs) {
    const el = document.createElementNS(ns,name);
    for (const [key,value] of Object.entries(attrs)) el.setAttribute(key,String(value));
    return el;
  }

  // Keep one set of controls for the original maps, aerial photos and shaded relief.
  const bar = document.createElement('div');
  bar.className = 'kr-tools';
  bar.setAttribute('role','group');
  const controls = [];
  const button = (no,en,d,fn) => {
    const b = document.createElement('button');
    b.type='button';
    const icon=make('svg',{viewBox:'0 0 24 24','aria-hidden':'true'});
    icon.append(make('path',{d}));
    b.append(icon);
    b.addEventListener('click', fn);
    controls.push([b,no,en]);
    bar.append(b);
    return b;
  };
  const plus = button('Zoom inn','Zoom in','M5 12h14M12 5v14',()=>camera.zoom(1.55));
  const minus = button('Zoom ut','Zoom out','M5 12h14',()=>camera.zoom(1/1.55));
  button(oslo?'Tilbake til bykartet':'Tilbakestill kartet',oslo?'City view':'Reset map','M3.5 9V4m0 5H9m-5.5 0A9 9 0 1 1 5 18',home);
  if(oslo)button('Vis alle områdene','Show all areas','M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5',()=>frame(true));
  function localize() {
    const en = window.QuizLanguage?.language==='en' || document.documentElement.lang==='en';
    bar.setAttribute('aria-label',en?'Map view':'Kartutsnitt');
    for(const [b,no,label] of controls) {
      b.title=en?label:no;
      b.setAttribute('aria-label',b.title);
    }
  }
  localize();
  addEventListener('quiz-language-change', localize);
  viewport.append(bar);

  // Use the public zoom API so panning, label placement and all three Oslo
  // backgrounds stay registered. Keep the original base for the 43-area overview.
  const names=document.getElementById('local-show-names');
  const overview=()=>body.dataset.phase!=='ready'||!!names?.checked;
  let snapshot, opening, initial, baseWidth, generation=0, showingAll=false;
  function home() { frame(false); }
  function frame(all) {
    showingAll=all;
    const turn=++generation;
    camera.reset();
    if(!oslo)return;
    requestAnimationFrame(()=>{
      if(turn!==generation || !snapshot || !states.querySelector('.state'))return;
      const [x,y,w,h]=snapshot.viewBox;
      const aspect=w/h;
      // While browsing, frame the city up to Lutvann and Nøklevann.
      // Every round starts at the SAME overview, irrespective of the target.
      // All 43 selectable centres fit in [520.93,712.39] × [520.32,674.62].
      const width=Math.min(w,all?Math.max(211,aspect*175):Math.max(151,Math.min(182,aspect*124)));
      const height=width/aspect;
      const east=all?Math.max(717,Math.min(736,605+width/2)):664;
      const left=Math.max(x,Math.min(x+w-width,east-width));
      const top=Math.max(y,Math.min(y+h-height,(all?597:569)-height/2));
      const ratio=width/w, matrix=svg.getScreenCTM();
      opening=[left,top,width,height];
      if(!matrix || ratio>=.999)return;
      const anchor = new DOMPoint(x+(left-x)/(1-ratio),y+(top-y)/(1-ratio)).matrixTransform(matrix);
      camera.zoom(1/ratio,anchor);
    });
  }
  camera.subscribe(s=>{
    const previous=snapshot;
    snapshot=s;
    if(!s.rect.width || !s.rect.height)return;
    if(oslo && states.querySelector('.state')) {
      if(!initial) {initial=true;frame(overview());}
      else if(previous && (previous.rect.width!==s.rect.width || previous.rect.height!==s.rect.height)
              && opening && opening.every((v,i)=>Math.abs(v-previous.viewBox[i])<.2))frame(showingAll);
    }
    minus.disabled=!svg.classList.contains('map-is-zoomed');
    if(minus.disabled)baseWidth=s.viewBox[2];
    plus.disabled=!!baseWidth && s.viewBox[2]*14<=baseWidth+.001;
  });
  if(oslo) {
    function fitPhase() { if(initial)frame(overview()); }
    new MutationObserver(fitPhase).observe(body,{attributes:true,attributeFilter:['data-phase']});
    names?.addEventListener('change',fitPhase);
    svg.addEventListener('keydown',e=>{
      if(e.key==='0'){e.stopImmediatePropagation();e.preventDefault();fitPhase();}
    },true);
  }

  // Project the graticule with the same Lambert azimuthal equal-area fit
  // used to produce the regional SVGs and their registered relief images.
  function graticule(projection){
    const f=projection.fit, r=Math.PI/180;
    const [lon0,lat0]=f.center, sin0=Math.sin(lat0*r), cos0=Math.cos(lat0*r);
    const project=(lon,lat)=>{
      const a=lat*r, d=(lon-lon0)*r, cos=Math.cos(a), sin=Math.sin(a);
      const k=Math.sqrt(2/(1+sin0*sin+cos0*cos*Math.cos(d)));
      const x= f.offsetX+f.scale*(k*cos*Math.sin(d)-f.left);
      const y= f.offsetY+f.scale*(k*(sin0*cos*Math.cos(d)-cos0*sin)-f.top);
      return x.toFixed(2)+' '+y.toFixed(2);
    };
    let path='';
    const lon=Math.floor(lon0/15)*15;
    for(let a=lon-105;a<=lon+105;a+=15){
      for(let b=-89;b<=89;b+=2)path+=(b===-89?'M':'L')+project(a,b);
    }
    for(let b=-75;b<=75;b+=15){
      for(let a=lon0-115;a<=lon0+115;a+=2)path+=(a===lon0-115?'M':'L')+project(a,b);
    }
    return make('path',{d:path,class:'kr-grid','vector-effect':'non-scaling-stroke'});
  }
  let relief, lastPath;
  async function reliefLayer(region,paths) {
    const first=paths[0];
    try {
      relief ||= fetch(new URL('region-relief.json?v=cb06677031d3',assetBase),{cache:'force-cache'}).then(r=>r.json());
      const data=(await relief).regions[region];
      if(!data || !first.isConnected || lastPath!==first)return;
      const layer=make('g',{'aria-hidden':true,'pointer-events':'none',class:'kr-geography'});
      layer.append(graticule(data.projection));
      states.prepend(layer);
      if(navigator.connection?.saveData)return;
      const {bounds:[x,y,width,height],image}=data.areas.main;
      const clip=make('clipPath',{id:'kr-extent'});
      // Clip to the playable land only. Context, labels and click targets
      // remain vectors, even while the image is loading or unavailable.
      for(const p of paths)clip.append(make('path',{d:p.getAttribute('d'),'clip-rule':'evenodd'}));
      const texture=make('image',{x,y,width,height,preserveAspectRatio:'none','clip-path':'url(#kr-extent)'});
      texture.addEventListener('load',()=>{
        if(first.isConnected && lastPath===first)states.classList.add('kr-textured');
      },{once:true});
      texture.addEventListener('error',()=>texture.remove(),{once:true});
      texture.setAttribute('href',new URL(image,assetBase).href);
      layer.append(clip,texture);
    }catch{relief=null;}
  }

  function update() {
    const paths=[...states.querySelectorAll('path.state[data-state]')];
    if(paths[0]===lastPath)return;
    lastPath=paths[0];
    states.classList.remove('kr-textured');
    states.querySelector('.kr-geography')?.remove();
    if(!paths.length || body.dataset.physical==='true')return;
    if(oslo && snapshot && !initial){initial=true;frame(overview());}
    if(body.dataset.countryRegion==='true')reliefLayer(body.dataset.region,paths);
    if(body.dataset.quiz==='statle'||body.dataset.quiz==='kommuner')return;
    // Vary adjacent tones subtly. The four score colours are reserved
    // exclusively for completed answers.
    const painted=[];
    for(const path of paths) {
      const b=path.getBBox();
      const centre=[b.x+b.width/2,b.y+b.height/2];
      const nearest=painted.map(({point,tone})=>({tone,d:Math.hypot(point[0]-centre[0],point[1]-centre[1])})).sort((a,b)=>a.d-b.d);
      const choices=[0,1,2,3].filter(n=>!nearest.slice(0,3).some(p=>p.tone===n));
      const tone=choices[0]??0;
      path.style.setProperty('--kr-tint','var(--kr-land-'+tone+')');
      painted.push({point:centre,tone});
    }
  }
  new MutationObserver(update).observe(states,{childList:true});
  update();
})();
