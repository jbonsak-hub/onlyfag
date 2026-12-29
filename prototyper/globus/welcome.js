(async () => {
  'use strict';
  const home = document.getElementById('welcome');
  const surface = home.querySelector('.earth-view');
  const canvas = document.getElementById('earth-canvas');
  const menu = document.getElementById('earth-menu');
  const navigation = document.getElementById('geography-navigation');
  const here = new URL('.', document.currentScript.src);
  const directory = new URL('/assets/geography/physical-globe/', here);
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const narrow = matchMedia('(max-width: 860px)');
  const rad = Math.PI / 180;
  const experimental=home.hasAttribute('data-satellite-lab');
  const publicGlobe=home.hasAttribute('data-globe-public');
  const radiusFraction=experimental ? .341 : .3728;
  const maxZoom = 512;
  const initialLatitude = 47, initialLongitude = 16;
  const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
  const pointers = new Map();
  let lat = initialLatitude, lon = initialLongitude, zoom = 1, rotationPreference = null;
  let visible = false, loading = false, frame = 0, timer = 0, previous = 0;
  let renderer, texture, transition, glide, fling, slide, slowSpins=0, lastTap;
  let camera, returnView, trail=[];
  let quiz, settling, moving=false, previousMove=0, motionScale=1, slowFrames=0;
  let requestedAt=0, lastInteraction=0;
  const quizButton=home.querySelector('#earth-quiz-start');
  const normalHelp=canvas.getAttribute('aria-description');
  let startingWithBorders=false,globeStarts=0;
  const mapOptions=publicGlobe?setupMapOptions():null;
  const globe={
    started() {
      if(publicGlobe)home.dataset.globeStarts=String(++globeStarts);
    },
    get borders(){return startingWithBorders||!!mapOptions?.borders;},
    get practice(){return mapOptions?.practice;},
    get canStart(){return mapOptions?.canStart??true;},
    begin() {
      startingWithBorders=false;
      mapOptions?.sync();
      rotationPreference=false;
      stopTransition();
      lastTap=null;
      canvas.setAttribute('aria-description','Dra for å rotere, rull eller klyp for å zoome. Klikk for å svare. Med tastatur bruker du piltastene, pluss og minus og velger midtpunktet med Enter.');
      requestFrame();
    },
    end() {
      // Keep the player's last view. Space or a click outside resumes rotation.
      stopTransition();
      returnView=null;
      canvas.setAttribute('aria-description',normalHelp);
      mapOptions?.sync();
      requestFrame();
    },
    view() {
      const {left,top,width,height}=canvas.getBoundingClientRect();
      // On the way back to the question, plan for the view we are returning to.
      const {lat:y,lon:x,zoom:scale}=transition?.settle?transition.to:{lat,lon,zoom};
      const blocked=[];
      for(const item of home.querySelectorAll('#earth-quiz,.globe-attribution,.plate-key:not([hidden])')){
        const box=item.getBoundingClientRect();
        if(box.width && box.height)blocked.push({left:box.left-left,top:box.top-top,right:box.right-left,bottom:box.bottom-top});
      }
      return {lat:y*rad,lon:x*rad,width,height,radius:Math.min(width,height)*radiusFraction*scale,blocked};
    },
    focus() {canvas.focus({preventScroll:true});},
    hold() {stopTransition();requestFrame();},
    redraw:requestFrame,
    get calm(){return reducedMotion.matches;},
    visit(place) {
      returnView??={lat,lon,zoom};
      aim(place.lat,place.lon,clamp(place.zoom,.78,maxZoom),{pace:470,least:900,most:2300});
    },
    restore() {
      if(!returnView)return;
      const {lat:y,lon:x,zoom:scale}=returnView;
      returnView=null;
      aim(y,x,scale,{pace:330,least:650,most:1250,settle:true});
    },
    // Out to a level where the next search can start. The place in the middle
    // stays, and a movement on its way to a good level is left to finish.
    rest(level,slack) {
      returnView=null;
      const goal=transition?.to??{lat,lon,zoom};
      if(reducedMotion.matches||goal.zoom<=level*slack)return;
      aim(goal.lat,goal.lon,level,{pace:820,least:600,most:1700,settle:true});
    },
    get away(){return !!returnView;},
    get zoom(){return zoom;}
  };
  quizButton.disabled=true;
  quizButton.addEventListener('click',async()=>{
    if(quizButton.disabled||!globe.canStart)return;
    startingWithBorders=!!mapOptions?.borders;
    // Stop any in-flight navigation before the lazy module loads.
    stopTransition();
    quizButton.disabled=true;
    quizButton.setAttribute('aria-busy','true');
    mapOptions?.sync();
    try {
      if (!quiz) {
        const {createQuiz}=await import(new URL('quiz.js?v=2',here));
        quiz=await createQuiz(home,globe);
      }
      if (home.style.display!=='none'&&globe.canStart) await quiz.open();
      quizButton.title='Start geografiquiz';
    } catch (error) {
      quizButton.title='Kunne ikke laste quizen. Prøv igjen.';
      console.warn(quizButton.title,error);
    } finally {
      quizButton.disabled=false;
      startingWithBorders=false;
      quizButton.removeAttribute('aria-busy');
      mapOptions?.sync();
      if (!quiz?.active) requestFrame();
    }
  });

  function setupMapOptions(){
    const options=home.querySelector('#globe-options');
    const sources=home.querySelector('#globe-sources');
    const borders=options.querySelector('#globe-borders');
    const names=options.querySelector('#globe-names');
    const plates=options.querySelector('#globe-plates');
    const points=options.querySelector('#globe-points');
    const night=options.querySelector('#globe-night');
    let explore=false;
    const layers=options.querySelector('#globe-layers');
    const filterButton=options.querySelector('#globe-filter-toggle');
    let filters;
    const legend=home.querySelector('.plate-key'),status=home.querySelector('.globe-status');
    const values={borders:false,names:false,plates:false,points:false,night:false};
    let overlay,loading,delay;

    // site-nav builds its shared dialog at DOMContentLoaded. Insert the tools
    // before either opener measures the dialog, without changing other subjects.
    function mount(event){
      if(!event.target.closest('[data-info-trigger]'))return;
      const info=document.getElementById('onlyfag-sideinfo');
      if(!info)return;
      info.querySelector('footer').before(options);
      options.hidden=false;
      filterButton.onclick=async()=>{
        filterButton.disabled=true;
        try {
          if(!filters){
            const {setupFilters}=await import(new URL('../globe-quiz/filters.js?v=g42-7404bd8d',directory));
            filters=setupFilters(info,options,quizButton,()=>quiz,sync);
          }
          if(info.open)filters.show();
        }catch{
          status.textContent='Kunne ikke åpne quizvalgene. Prøv igjen.';
        }finally{filterButton.disabled=false;}
      };
      document.removeEventListener('click',mount,true);
    }
    document.addEventListener('click',mount,true);
    const credit=home.querySelector('.globe-attribution');
    const dismiss=()=>credit.classList.add('credit-dismissed');
    const reveal=()=>credit.classList.remove('credit-dismissed');
    credit.addEventListener('pointerenter',reveal);
    credit.addEventListener('focusin',e=>{if(e.target.matches(':focus-visible'))reveal();});
    credit.addEventListener('click',dismiss);
    document.addEventListener('keydown',e=>{
      if(e.key==='Escape' && credit.matches(':hover,:focus-within') &&
          !credit.classList.contains('credit-dismissed') && !sources.open){
        dismiss();
        e.preventDefault();
        e.stopPropagation();
      }
    },true);
    for(const link of home.querySelectorAll('a[href="#globe-sources"]')){
      link.addEventListener('click',event=>{
        event.preventDefault();
        sources.querySelector('details').open=false;
        sources.showModal();
        sources.scrollTop=0;
      });
    }
    sources.querySelector('button').onclick=()=>sources.close();
    sources.addEventListener('keydown',event=>event.stopPropagation());
    sources.addEventListener('click',event=>{
      if(event.target!==sources)return;
      const {top,left,bottom,right}=sources.getBoundingClientRect();
      if(event.clientY<top||event.clientY>bottom||event.clientX<left||event.clientX>right)sources.close();
    });

    function report({pending=false,failed=[]}={}){
      clearTimeout(delay);
      status.textContent='';
      if(failed.some(key=>values[key])){
        status.textContent='Kartlaget kunne ikke lastes. Slå det av og på for å prøve igjen.';
      }else if(pending){
        delay=setTimeout(()=>{status.textContent='Henter kartlag …';},700);
      }
    }
    async function render(){
      if(!overlay && !values.borders && !values.plates && !values.points){report();return;}
      if(loading)return;
      try{
        if(!overlay){
          loading=true;
          report({pending:true});
          const {createOverlays}=await import(new URL('overlays.js?v=g48-points',directory));
          overlay=createOverlays(surface,requestFrame,report,place=>{
            aim(place.lat,place.lon,Math.min(maxZoom,Math.max(closeTo(),zoom*2.5)));
            canvas.focus({preventScroll:true});
          });
          report();
        }
        overlay.set({...values});
        requestFrame();
      }catch{report({failed:Object.keys(values)});}
      finally{loading=false;}
    }
    function canStart(){
      return filters?.filtered ? filters.ready : !values.names;
    }
    function sync(){
      const opening=quizButton.hasAttribute('aria-busy');
      borders.checked=values.borders;
      plates.checked=values.plates;
      names.checked=values.names;
      names.disabled=!values.borders||((!!quiz?.active||opening) && !quiz?.practice);
      // Keep exploration separate from answer clicks, including during quiz startup.
      points.disabled=!!quiz?.active||opening;
      points.checked=explore&&!points.disabled;
      // The dark side would hide the places, so a quiz is always in daylight.
      if(night){
        night.closest('label').hidden=!!renderer&&!renderer.streams;
        night.disabled=points.disabled;
        night.checked=values.night&&!night.disabled;
        renderer?.setNight?.(night.checked);
      }
      if(values.points!==points.checked){
        values.points=points.checked;
        canvas.classList.remove('over-quiz-point');
        if(!quiz?.active)canvas.setAttribute('aria-description',values.points
          ? 'Dra for å rotere, og rull eller klyp for å zoome. Velg et punkt for å lese mer. Bruk piltaster og Enter for å velge nærmeste synlige punkt.'
          : normalHelp);
        render();
      }
      legend.hidden=!values.plates;
      quizButton.disabled=!texture||opening||!canStart();
      const reason=filters?.filtered?'Endre utvalget i Quiz.':'Slå av landsnavn for å starte quizen.';
      quizButton.title=canStart()?'Start geografiquiz':reason;
      quizButton.setAttribute('aria-label',quizButton.title);
      filters?.sync();
    }
    layers.addEventListener('change',event=>{
      if(event.target===points){
        explore=points.checked;
        if(explore){rotationPreference=false;stopTransition();lastTap=null;}
        sync();
        return;
      }
      if(event.target===night){
        values.night=night.checked;
        sync();
        return;
      }
      const hadBorders=values.borders;
      values.borders=borders.checked;
      values.plates=plates.checked;
      values.names=values.borders && names.checked && !names.disabled;
      if(!hadBorders&&values.borders){
        if(quizButton.hasAttribute('aria-busy')&&!quiz?.active)startingWithBorders=true;
        quiz?.useBorders();
      }
      sync();
      render();
    });
    sync();
    return {
      sync,
      get points(){return values.points ? overlay?.points : null;},
      get borders(){return values.borders;},
      get canStart(){return canStart();},
      get practice(){return filters?.session;},
      draw(){
        if(!overlay)return;
        const width=canvas.clientWidth,height=canvas.clientHeight;
        overlay.draw({lat,lon,radius:Math.min(width,height)*radiusFraction*zoom,width,height});
      }
    };
  }

  // The camera is independent of tile loading. Never hold up a gesture, a
  // question or the result markers while a higher resolution view is loading.
  const layers=home.querySelector('.earth-layers'), credits=home.querySelector('.earth-credits');
  let lab=null;
  let createTiles,composition;
  const modern=import(new URL('tiles.js?v=g53',directory)).then(m=>{createTiles=m.createTiles;},()=>{});
  camera=await import(new URL('camera.js?v=g50',directory));
  if(experimental||publicGlobe){
    try{
      const {createLab,composition:formula}=await import(new URL('lab.js?v=2',here));
      lab=createLab(home,requestFrame);
      composition=formula;
    }catch(error){
      if(!publicGlobe)throw error;
      console.warn('Kunne ikke laste satellittmodulen.',error);
    }
  }
  // Close enough to see a town, a mountain or a coast around the place.
  function closeTo(){return clamp(1500/(Math.min(canvas.clientHeight,canvas.clientWidth)*radiusFraction),2,maxZoom);}
  const satelliteButton=layers?.querySelector('#earth-satellite');
  const terrainButton=layers?.querySelector('#earth-terrain');
  const layerStatus=layers?.querySelector('[role=status]');
  const satelliteZoom=8;
  let preferPhoto=!!lab, layerVisible=false;
  let photoImport, photoCache, photoRenderer, offMap=false, photoState='', statusTimer;
  function reportPhoto(state) {
    if(lab){lab.detailStatus(state);return;}
    if(!layerStatus)return;
    if (state===photoState && (state!=='ready'||photoRenderer===renderer))return;
    photoState=state;
    clearTimeout(statusTimer);
    layerStatus.textContent='';
    if(state==='loading'){
      statusTimer=setTimeout(()=>{layerStatus.textContent='Henter satellittbilde …';},550);
    }else if(state==='ready'){
      offMap=false;
      photoRenderer=renderer;
      requestFrame();
    }else if(state==='fallback'){
      layerStatus.textContent='Viser terreng her';
      offMap=true;
      requestFrame();
    }
  }
  function chooseLayer(photo){
    preferPhoto=photo;
    terrainButton.setAttribute('aria-pressed',String(!photo));
    satelliteButton.setAttribute('aria-pressed',String(photo));
    reportPhoto('');
    if(!photo || offMap){photoCache?.pause();credits.open=false;}
    requestFrame();
  }
  if(layers)layers.querySelector('#earth-overview').onclick=()=>{
    aim(initialLatitude,initialLongitude,1);
    globe.focus();
  };
  if(experimental){
    lab.controls((y,x,z)=>{rotationPreference=false;aim(y,x,z);},factor=>glideZoom(factor),
      ()=>{rotationPreference=false;});
  }else if(!publicGlobe){
    terrainButton.onclick=()=>chooseLayer(false);
    satelliteButton.onclick=()=>chooseLayer(true);
    chooseLayer(false);
  }
  // Leaving close zoom ends the user's opt-in, including during an animated
  // zoom or two zoom events delivered before the next animation frame.
  function resetLayer(){
    if(!lab && zoom<satelliteZoom && preferPhoto)chooseLayer(false);
  }
  if(credits)home.addEventListener('pointerdown',e=>{if(credits.open&&!credits.contains(e.target))credits.open=false;});
  credits?.addEventListener('keydown',event=>{
    if(event.key==='Escape'&&credits.open){event.stopPropagation();credits.open=false;}
  });
  function photosEnabled(){
    return !renderer?.streams && (!publicGlobe||!!lab) && !lab?.terrain && zoom>=(lab?2.1:satelliteZoom) && typeof createImageBitmap==='function';
  }
  function showPhotos(){
    resetLayer();
    const show=photosEnabled();
    if(lab){
      if(layerVisible&&!show){photoCache?.pause();lab.detailStatus('');}
      layerVisible=show;
      return show && lab.hasSheet(renderer,zoom*radiusFraction,canvas.clientWidth,canvas.clientHeight);
    }
    if(publicGlobe)return false;
    if(layerVisible!==show){
      layers.hidden=!show;
      layerVisible=show;
      if(!show){photoCache?.pause();reportPhoto('');credits.open=false;}
    }
    let active=false;
    if(show && preferPhoto && !offMap && photoRenderer===renderer) {
      const w=canvas.clientWidth,h=canvas.clientHeight;
      active=photoCache.covers(lat*rad,lon*rad,Math.min(w,h)*zoom*radiusFraction,w,h);
    }
    if (credits.hidden===active) credits.hidden=!active;
    return active;
  }
  const photoIdle=()=>visible && !document.hidden && photosEnabled() && preferPhoto &&
    !moving && !transition && !pointers.size && !!renderer && !(rotationPreference&&!quiz?.active);
  function updatePhoto(){
    if(!photoIdle())return;
    if(!photoCache) {
      photoImport??=import(new URL(lab?.photoSource || 'satellite.js?v=g34-6533affc',directory)).then(({satelliteCache})=>{
        photoCache=satelliteCache(requestFrame,photoIdle,reportPhoto,lab);
        updatePhoto();
      }).catch(()=>reportPhoto('fallback'));
      return;
    }
    const w=canvas.clientWidth,h=canvas.clientHeight;
    photoCache.update(renderer,lat*rad,lon*rad,Math.min(w,h)*zoom*radiusFraction,w,h,devicePixelRatio||1);
  }

  // Full quality at rest. Only scale down during a gesture if the device is
  // dropping frames, and restore the original pixel ratio after the gesture.
  function interact() {
    if (!moving && performance.now()-lastInteraction>5000) motionScale=1;
    lastInteraction=performance.now();
    moving=true;
    clearTimeout(settling);
    settling=setTimeout(()=>{moving=false;previousMove=slowFrames=0;requestFrame();},170);
    requestFrame();
  }

  function requestFrame() {
    clearTimeout(timer);
    if (!frame && visible && !document.hidden && renderer && texture) {
      requestedAt=performance.now();
      frame=requestAnimationFrame(draw);
    }
  }
  function draw(now) {
    frame = 0;
    if (!visible || document.hidden) return;
    const spinning = !(renderer.streams&&!renderer.ready) && !quizButton.hasAttribute('aria-busy') && !quiz?.active && !pointers.size && (rotationPreference ?? (!reducedMotion.matches && zoom<=1.15));
    const inMotion = moving || !!transition || !!glide || !!fling || !!slide;
    // Sparse key presses and wheel events should not be treated as dropped frames.
    const closeUp=lab || zoom>=satelliteZoom;
    if (inMotion && previousMove && now-previousMove>(closeUp?22:28) && requestedAt-previousMove<(closeUp?45:25)) slowFrames++;
    if (slowFrames>=3) {
      // In the lab, shed supersampling first. Heavy gestures still retain
      // almost one pixel per CSS pixel, even on long drags.
      motionScale=renderer.streams ? Math.max(.4,motionScale*.78) :
        lab ? (motionScale===1 ? .96 : .88) : (motionScale===1 ? .62 : .4);
      slowFrames=0;
    }
    previousMove=inMotion?now:0;
    // The idle rotation must never keep a slow computer busy.
    if (renderer.streams && renderer.ready && spinning && !inMotion && previous) {
      slowSpins=now-previous>110 ? slowSpins+1 : 0;
      if (slowSpins>=4) {
        if (motionScale<=.4) rotationPreference=false;
        motionScale=Math.max(.4,motionScale*.7);
        slowSpins=0;
      }
    }
    if (slide) {
      const part=1-Math.exp(-clamp(now-(previous||now-16),1,60)/85);
      lat=clamp(lat+slide.lat*part,-90,90);lon+=slide.lon*part;
      slide.lat*=1-part;slide.lon*=1-part;
      if(Math.hypot(slide.lat,slide.lon)*zoom<.02)slide=null;
    }
    if (transition) {
      const t=clamp((now-transition.start)/transition.duration,0,1);
      ({lat,lon,zoom}=transition.view(t));
      if(t===1)transition=null;
    } else if (glide) {
      // Ease towards the zoom level that was asked for, around the pointer.
      const rest=Math.log(glide.goal/zoom), step=clamp(now-(previous||now-16),1,60);
      zoomAround(Math.abs(rest)<.004 ? glide.goal : zoom*Math.exp(rest*(1-Math.exp(-step/85))),glide.anchor);
      if(zoom===glide.goal)glide=null;
    } else if (fling) {
      const step=clamp(now-(previous||now-16),1,60);
      lat=clamp(lat+fling.lat*step,-90,90);lon+=fling.lon*step;
      const fade=Math.exp(-step/310);
      fling.lat*=fade;fling.lon*=fade;
      if(Math.hypot(fling.lat,fling.lon)*zoom<.0025)fling=null;
    } else if (spinning && previous) lon += Math.min(now - previous, 80) * .0012;
    previous = now;
    lon = ((lon + 180) % 360 + 360) % 360 - 180;
    let pixelRadius;
    if (renderer.streams) {
      const side=Math.max(1,canvas.clientWidth,canvas.clientHeight),dpr=devicePixelRatio||1;
      const swift=inMotion||spinning;
      const sun=camera.overhead();
      try {
        renderer.draw(lat*rad,lon*rad,zoom,{moving:swift,dark:document.body.classList.contains('dark-mode'),sunLat:sun.lat*rad,sunLon:sun.lon*rad,
          ratio:Math.min(dpr,2,(swift?2600:3840)/side)*(swift?motionScale:1)});
      } catch(error) {
        // The graphics driver refused the program. Draw without it instead.
        console.warn('Kunne ikke starte den nye globusen.',error);
        renderer.pause();
        renderer=texture=null;createTiles=null;
        start();
        return;
      }
      if(renderer.ready)lab?.reveal();
    } else pixelRadius = renderer.draw(lat * rad, lon * rad, zoom, inMotion, showPhotos());
    mapOptions?.draw();
    if (quiz?.active) quiz.draw(lat*rad,lon*rad,Math.min(canvas.clientWidth,canvas.clientHeight)*radiusFraction*zoom,
      canvas.clientWidth/2,canvas.clientHeight/2,!inMotion && !pointers.size);
    // At the centre of the screen the atlas supplies one texel per 2πR pixels.
    if (lab && !renderer.streams && !inMotion && !navigator.connection?.saveData)improve();
    if (!lab && !renderer.streams && !inMotion && pixelRadius*2*Math.PI > texture.naturalWidth*.84 && (zoom>1 || !navigator.connection?.saveData)) improve();
    if (!renderer.streams && (!lab || lab.seafloor) && !inMotion && !spinning && !pointers.size && zoom>=4 &&
        (pixelRadius*2*Math.PI>6400 || zoom>=6)) requestDetails();
    if(!inMotion && !spinning && !pointers.size && layerVisible)updatePhoto();
    if (!renderer.streams || renderer.ready) surface.classList.add('has-surface');
    if (transition || glide || fling || slide || renderer.busy || inMotion && !moving) requestFrame();
    else if (spinning) timer = setTimeout(requestFrame, 30);
  }
  function stopFrame() {
    clearTimeout(timer);
    cancelAnimationFrame(frame);
    frame = previous = 0;
    photoCache?.pause();
    renderer?.pause?.();
  }
  function stopTransition() {
    transition = glide = fling = slide = null;
    previous = 0;
  }
  // Keep the geographic point under the cursor fixed, even across the date line.
  function zoomAround(next,anchor) {
    if (anchor && next!==zoom) {
      const x=anchor.px/next, y=anchor.py/next;
      if (x*x+y*y<.99) {
        const z=Math.sqrt(1-x*x-y*y);
        const angle=Math.asin(clamp(Math.sin(anchor.lat*rad)/Math.sqrt(1-x*x),-1,1));
        const tilt=clamp(angle-Math.atan2(y,z),-Math.PI/2,Math.PI/2);
        const bearing=anchor.lon-Math.atan2(x,z*Math.cos(tilt)-y*Math.sin(tilt))/rad;
        const delta=((bearing-lon+540)%360)-180;
        if (Math.abs(delta)<60) {lat=tilt/rad;lon+=delta;}
      }
    }
    zoom=next;
    resetLayer();
  }
  function setZoom(factor,anchor) {
    stopTransition();
    for (const pointer of pointers.values()) pointer.tap=false;
    zoomAround(clamp(zoom*factor,.78,maxZoom),anchor);
    interact();
  }
  // Wheel, touchpad and keys only move the goal. The picture follows evenly.
  function glideZoom(factor,anchor) {
    if (reducedMotion.matches) {setZoom(factor,anchor);return;}
    const goal=clamp((glide?.goal??zoom)*factor,.78,maxZoom);
    if (transition || fling) previous=0;
    transition=fling=null;
    for (const pointer of pointers.values()) pointer.tap=false;
    if (anchor) slide=null;
    glide={goal,anchor};
    interact();
  }
  function pan(north,east) {
    if (reducedMotion.matches) {
      stopTransition();
      lat=clamp(lat+north,-90,90);lon+=east;
      return;
    }
    if (!glide && !slide || transition || fling) previous=0;
    transition=fling=null;
    if (glide) glide.anchor=null;
    slide={lat:(slide?.lat||0)+north,lon:(slide?.lon||0)+east};
  }
  function setRotation() {
    if (quiz?.active) return;
    transition = null;
    rotationPreference = !(rotationPreference ?? (!reducedMotion.matches && zoom<=1.15));
    previous = 0;
    requestFrame();
  }

  // Draw an orthographic globe directly from geographic coordinates. The texture
  // contains the local terrain shading; this shader adds only planetary light.
  function makeGpu(gl) {
    const program = gl.createProgram();
    const vertex = `attribute vec2 point;uniform vec2 view;uniform float radius;
      void main(){gl_Position=vec4(point*2.*(radius+1.)/view,0.,1.);}`;
    // Correct the longitude derivative at the back meridian, where atan wraps
    // from +π to −π. Otherwise the sampler draws a blurry line near the pole.
    const gradients=gl.getExtension('OES_standard_derivatives')&&gl.getExtension('EXT_shader_texture_lod');
    const extensions=gradients?'#extension GL_OES_standard_derivatives : enable\n#extension GL_EXT_shader_texture_lod : enable\n':'';
    const sample=gradients?`vec2 dx=dFdx(uv),dy=dFdy(uv);
        dx.x-=floor(dx.x+.5);dy.x-=floor(dy.x+.5);
        vec3 land=texture2DGradEXT(relief,uv,dx*.78,dy*.78).rgb;`:'vec3 land=texture2D(relief,uv).rgb;';
    const fragment = extensions+`precision highp float;
      uniform sampler2D relief,tiles,pages,satellite;
      uniform vec4 bounds;
      uniform float showSatellite;
      uniform float detail;
      ${lab?.uniforms||''}
      uniform vec2 view;
      uniform float radius,longitude;
      uniform vec2 tilt;
      // The experimental seafloor and the ordinary terrain layer share
      // the same georeferenced tile atlas, including its edge blending.
      bool terrainDetail(vec2 uv,sampler2D atlas,out vec3 fine){
          vec2 q=vec2(fract(uv.x),clamp(uv.y,0.,.999999));
          vec2 grid=vec2(24.,12.);
          vec2 tile=q*grid;
          // Read at cell centres: rounding a page coordinate in the sampler
          // otherwise occasionally selects the opposite edge of the next tile.
          vec4 page=texture2D(pages,(floor(tile)+.5)/grid);
          if(page.a>.5){
            vec2 cell=floor(page.rg*255.+.5);
            vec2 local=fract(tile);
            vec2 pixel=local*900.+2.;
            fine=texture2D(tiles,(cell+pixel/904.)/4.).rgb;
            if(page.b>0.){
              // Blend into the overview only at edges missing a neighbour.
              float mask=floor(page.b*255.+.5);
              vec4 sides=mod(floor(mask/vec4(1.,2.,4.,8.)),2.);
              float fade=dot(sides,1.-smoothstep(vec4(0.),vec4(.12),vec4(local,1.-local)));
              if(fade>0.) fine=mix(fine,texture2D(atlas,uv,-6.).rgb,min(1.,fade));
            }
            return true;
          }
          return false;
      }
      void main(){
        vec2 p=(gl_FragCoord.xy-view*.5)/radius;
        float d=length(p);
        float coverage=clamp((1.-d)*radius+.5,0.,1.);
        if(coverage<=0.)discard;
        float z=sqrt(max(0.,1.-d*d));
        vec3 n=vec3(p,z);
        float north=p.y*tilt.y+z*tilt.x;
        float lat=showSatellite>0. ? atan(north,length(vec2(p.x,z*tilt.y-p.y*tilt.x))) : asin(clamp(north,-1.,1.));
        float lon=longitude+atan(p.x,z*tilt.y-p.y*tilt.x);
        vec2 uv=vec2(lon/6.283185307+.5,.5-lat/3.141592654);
        float light=dot(n,vec3(-.40,.44,.805));
        float gain=.68+.40*max(0.,light);
        ${lab ? `if(terrainOnly<.5){${lab.shader(sample)}return;}` : `if(showSatellite>0.){
          vec2 delta=uv-bounds.xy;
          delta.x-=floor(delta.x+.5);
          vec2 st=delta*bounds.zw+.5;
          // Coverage was checked once for the entire frame.
          vec3 c=texture2D(satellite,st).rgb;
          gl_FragColor=vec4(c*(1.73-.73*c)*gain,coverage);
          return;
        }`}
        vec3 tileColor;
        if(detail>0.&&terrainDetail(uv,relief,tileColor)){
          gl_FragColor=vec4(tileColor*gain,coverage);
          return;
        }
        ${sample}
        gl_FragColor=vec4(land*gain,coverage);
      }`;
    for (const [type, source] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]) {
      const shader = gl.createShader(type);
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      gl.attachShader(program, shader);
      gl.deleteShader(shader);
    }
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(program));
    gl.useProgram(program);
    const quad = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, quad);
    gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);
    const point = gl.getAttribLocation(program, 'point');
    gl.enableVertexAttribArray(point);
    gl.vertexAttribPointer(point, 2, gl.FLOAT, false, 0, 0);
    const locations = Object.fromEntries(['view','radius','longitude','tilt','detail','bounds','showSatellite'].map(n=>[n,gl.getUniformLocation(program,n)]));
    const map = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, map);
    const deviceMax = gl.getParameter(gl.MAX_TEXTURE_SIZE);
    // A small indirection texture maps visible WGS84 tiles to 16 reusable GPU
    // slots. Allocate the large backing store only after a close zoom.
    function textureUnit(name, number, filter) {
      gl.uniform1i(gl.getUniformLocation(program,name),number);
      gl.activeTexture(gl.TEXTURE0+number);
      gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,filter);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,filter);
      gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
      gl.activeTexture(gl.TEXTURE0);
    }
    textureUnit('tiles',1,gl.LINEAR);
    textureUnit('pages',2,gl.NEAREST);
    textureUnit('satellite',3,gl.LINEAR);
    const bindRelief=lab?.gpu(gl,program,textureUnit);
    const pages=new Uint8Array(24*12*4);
    let ready=false;
    return {
      maxMosaic:Math.min(12,Math.floor(deviceMax/256)),
      supportsDetail:deviceMax>=3616,
      satellite(sheet,bounds){
        lab?.sheet(this,sheet,bounds);
        gl.activeTexture(gl.TEXTURE3);
        gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,sheet);
        gl.uniform4fv(locations.bounds,bounds);
        gl.activeTexture(gl.TEXTURE0);
      },
      storeTile(index,slot,evicted,bitmap) {
        gl.activeTexture(gl.TEXTURE1);
        if (!ready) gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,3616,3616,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
        const x=slot%4, y=Math.floor(slot/4);
        gl.texSubImage2D(gl.TEXTURE_2D,0,x*904,y*904,gl.RGBA,gl.UNSIGNED_BYTE,bitmap);
        if (evicted!==undefined) pages[evicted*4+3]=0;
        pages.set([x,y,0,255],index*4);
        const missing=i=>!pages[i*4+3];
        for(let i=0;i<288;i++) if(!missing(i)) {
          const left=i%24===0?i+23:i-1, right=i%24===23?i-23:i+1;
          pages[i*4+2]=Number(missing(left))+2*missing(i-24)+4*missing(right)+8*missing(i+24);
        }
        gl.activeTexture(gl.TEXTURE2);
        gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,24,12,0,gl.RGBA,gl.UNSIGNED_BYTE,pages);
        gl.activeTexture(gl.TEXTURE0);
        ready=true;
      },
      image(image) {
        // A power-of-two atlas permits seamless longitude wrapping and mipmaps in WebGL 1.
        const width = Math.min(deviceMax, 2 ** Math.floor(Math.log2(image.naturalWidth||image.width)));
        let tile = image;
        if (width !== (image.naturalWidth||image.width) || (image.naturalHeight||image.height) !== width/2) {
          tile = document.createElement('canvas');
          tile.width = width; tile.height = width/2;
          tile.getContext('2d').drawImage(image,0,0,tile.width,tile.height);
        }
        gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,tile);
        gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.REPEAT);
        gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
        gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
        gl.generateMipmap(gl.TEXTURE_2D);
      },
      draw(latitude, longitude, scale, active, photo) {
        const limit=lab && motionScale===1 ? 1.4 : motionScale;
        const ratio = Math.min(devicePixelRatio || 1, active ? limit : 2, 2600/Math.max(1,canvas.clientWidth,canvas.clientHeight));
        const width = Math.max(1,Math.round(canvas.clientWidth*ratio)), height = Math.max(1,Math.round(canvas.clientHeight*ratio));
        if (width!==canvas.width || height!==canvas.height) {
          canvas.width=width; canvas.height=height; gl.viewport(0,0,width,height);
        }
        bindRelief?.(photo,scale);
        gl.clear(gl.COLOR_BUFFER_BIT);
        gl.uniform1f(locations.showSatellite,photo ? 1 : 0);
        gl.uniform2f(locations.view,width,height);
        const radius=Math.min(width,height)*radiusFraction*scale;
        gl.uniform1f(locations.radius,radius);
        gl.uniform1f(locations.longitude,longitude);
        gl.uniform1f(locations.detail,ready && scale>=4 ? 1 : 0);
        gl.uniform2f(locations.tilt,Math.sin(latitude),Math.cos(latitude));
        gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
        return radius;
      }
    };
  }

  // Without WebGL, reuse the latitude and lighting lookup as longitude turns.
  function makeSoftware(target=canvas) {
    const ctx=target.getContext('2d');
    if (!ctx) return null;
    let pixels, mapWidth, mapHeight, cachedLatitude, cachedRadius, cachedWidth, cachedHeight;
    let lookup, rows, lights, output, left, top;
    const detail=new Array(288);
    let tileContext, mosaic;
    const tone=Float32Array.from({length:256},(_,c)=>c*(1.73-.73*c/255));
    return {
      satellite(sheet,[cx,cy,spanX,spanY]){
        lab?.sheet(this,sheet,[cx,cy,spanX,spanY]);
        const {width,height}=sheet;
        mosaic={cx,cy,dx:spanX*width,dy:spanY*height,width,height,
          pixels:sheet.getContext('2d').getImageData(0,0,width,height).data};
      },
      supportsDetail:typeof createImageBitmap==='function',
      storeTile(index,slot,evicted,bitmap) {
        if (!tileContext) {
          const tile=document.createElement('canvas');
          tile.width=tile.height=904;
          tileContext=tile.getContext('2d',{willReadFrequently:true});
        }
        if (evicted!==undefined) detail[evicted]=null;
        tileContext.drawImage(bitmap,0,0);
        detail[index]=tileContext.getImageData(0,0,904,904).data;
      },
      image(image) {
        const tile=document.createElement('canvas');
        mapWidth=tile.width=image.naturalWidth||image.width;
        mapHeight=tile.height=Math.round(mapWidth/2);
        const off=tile.getContext('2d',{willReadFrequently:true});
        off.drawImage(image,0,0,mapWidth,mapHeight);
        pixels=off.getImageData(0,0,mapWidth,mapHeight).data;
        cachedLatitude=NaN;
      },
      draw(latitude,longitude,scale,active,photo) {
        // Limit work during gestures on devices without WebGL. Rebuild at
        // display resolution only once the viewport has settled.
        const rest=scale>1.15||quiz?.active?1460:960;
        const max=!active ? rest : lab ? Math.min(rest,Math.round(1060*motionScale)) :
          Math.max(448,(scale>1.15 ? 480 : 580)*motionScale);
        const ratio=Math.min(devicePixelRatio||1,max/Math.max(1,canvas.clientWidth,canvas.clientHeight));
        const w=Math.max(1,Math.round(canvas.clientWidth*ratio)), h=Math.max(1,Math.round(canvas.clientHeight*ratio));
        const radius=Math.min(w,h)*radiusFraction*scale;
        if (cachedWidth!==w || cachedHeight!==h || cachedLatitude!==latitude || cachedRadius!==radius) {
          if(target.width!==w||target.height!==h){target.width=w;target.height=h;}
          else if(cachedRadius!==radius)ctx.clearRect(0,0,w,h);
          left=Math.max(0,Math.floor(w/2-radius-.5));top=Math.max(0,Math.floor(h/2-radius-.5));
          const rw=Math.min(w-left,Math.ceil(w/2+radius+.5)-left),rh=Math.min(h-top,Math.ceil(h/2+radius+.5)-top);
          if (output?.width!==rw || output?.height!==rh) {
            output=ctx.createImageData(rw,rh);lookup=new Float32Array(rw*rh);rows=new Float32Array(rw*rh);lights=new Float32Array(rw*rh);
          } else output.data.fill(0);
          lookup.fill(-1);
          const sin=Math.sin(latitude),cos=Math.cos(latitude);
          for(let y=0;y<rh;y++){
            const ny=(h/2-y-top-.5)/radius;
            for(let x=0;x<rw;x++){
              const nx=(x+left+.5-w/2)/radius,d=nx*nx+ny*ny;
              const coverage=clamp((1-Math.sqrt(d))*radius+.5,0,1);
              if(!coverage)continue;
              const z=Math.sqrt(Math.max(0,1-d)),i=y*rw+x;
              lookup[i]=Math.atan2(nx,z*cos-ny*sin)/(2*Math.PI)+.5;
              rows[i]=clamp(.5-Math.asin(clamp(ny*cos+z*sin,-1,1))/Math.PI,0,.999999);
              lights[i]=.68+.40*Math.max(0,-.40*nx+.44*ny+.805*z);
              output.data[4*i+3]=255*coverage;
            }
          }
          cachedLatitude=latitude;cachedRadius=radius;cachedWidth=w;cachedHeight=h;
        }
        // Terrain uses the same lookup, tile cache and light as the geography home page.
        const terrain=lab?.terrainPixels;
        const composite=lab&&!terrain;
        const base=terrain?.data??pixels, width=terrain?.width??mapWidth, height=terrain?.height??mapHeight;
        const blend=composite&&lab.software(photo,output.data,scale>=4 ? detail : null,scale);
        const shift=longitude/(2*Math.PI)+1, fine=scale>=4 && !!tileContext;
        for(let i=0;i<lookup.length;i++)if(lookup[i]>=0){
          const u=lookup[i]+shift-Math.floor(lookup[i]+shift), v=rows[i], k=4*i,light=blend?1:lights[i];
          if(photo && mosaic){
            const du=u-mosaic.cx;
            const x=(du-Math.floor(du+.5))*mosaic.dx+mosaic.width*.5;
            const y=(v-mosaic.cy)*mosaic.dy+mosaic.height*.5;
            if(x>=0 && y>=0 && x<mosaic.width && y<mosaic.height){
              const tex=mosaic.pixels;
              if(active) {
                const j=4*(Math.floor(y)*mosaic.width+Math.floor(x));
                output.data[k]=tone[tex[j]]*light;output.data[k+1]=tone[tex[j+1]]*light;output.data[k+2]=tone[tex[j+2]]*light;
              } else {
                // Bilinear interpolation at rest, including across tile boundaries.
                const ix=clamp(x-.5,0,mosaic.width-1),iy=clamp(y-.5,0,mosaic.height-1);
                const x0=Math.floor(ix),y0=Math.floor(iy),fx=ix-x0,fy=iy-y0;
                const j=4*(y0*mosaic.width+x0),r=x0===mosaic.width-1?0:4,b=y0===mosaic.height-1?0:4*mosaic.width;
                for(let c=0;c<3;c++){
                  const top=tone[tex[j+c]]*(1-fx)+tone[tex[j+c+r]]*fx;
                  const bottom=tone[tex[j+c+b]]*(1-fx)+tone[tex[j+c+r+b]]*fx;
                  output.data[k+c]=(top*(1-fy)+bottom*fy)*light;
                }
              }
              if(blend)blend(k,u,v,lights[i],x/mosaic.width,y/mosaic.height);
              continue;
            }
          }
          let source=base, j=(Math.floor(v*height)*width+Math.floor(u*width))*4;
          if (fine && !composite) {
            const x=Math.floor(u*24),y=Math.floor(v*12),tile=detail[y*24+x];
            if (tile) {
              source=tile;
              j=4*((Math.floor(v*10800)-y*900+2)*904+Math.floor(u*21600)-x*900+2);
            }
          }
          if(composite){
            output.data[k]=tone[source[j]]*light;output.data[k+1]=tone[source[j+1]]*light;output.data[k+2]=tone[source[j+2]]*light;
            if(blend)blend(k,u,v,lights[i]);
            continue;
          }
          output.data[k]=source[j]*light;output.data[k+1]=source[j+1]*light;output.data[k+2]=source[j+2]*light;
        }
        ctx.putImageData(output,left,top);
        return radius;
      }
    };
  }

  const params=new URLSearchParams(location.search);
  let tiles;
  function requestDetails() {
    if (!renderer.supportsDetail) return;
    tiles ??= import(new URL('detail.js?v=aadfbd4df513',directory))
      .then(({detailCache}) => detailCache(requestFrame,() => (!lab || lab.seafloor) && visible && !document.hidden && zoom>=4 &&
        !moving && !transition && !pointers.size && !!renderer))
      .catch(()=>null);
    tiles.then(cache=>{
      if (renderer && cache) cache.update(renderer,lat*rad,lon*rad,zoom*radiusFraction,canvas.clientWidth,canvas.clientHeight);
    });
  }
  let routePending=Boolean(location.hash)||['section','mode','tab','quiz'].some(key=>params.has(key));
  let gl, detailed=false, improving=false, retryAfter=0;
  async function loadTexture(filename) {
    const image=new Image();
    image.src=new URL(filename,directory).href;
    await image.decode();
    return image;
  }
  async function improve() {
    if (detailed || improving || !visible || document.hidden || !renderer || performance.now()<retryAfter) return;
    improving=true;
    try {
      const image=lab ? await lab.improve() : await loadTexture('earth-relief.webp?v=20261201-2');
      if(!visible || document.hidden || !renderer || (!lab&&(moving||transition)))return;
      texture=image;
      renderer.image(image);
      detailed=true;
      requestFrame();
    } catch {
      retryAfter=performance.now()+60000;
    } finally {improving=false;}
  }
  // WebGL 2 streams its own tiles. Everything older keeps the previous globe.
  function startTiles() {
    if(document.hidden||home.style.display==='none')return true;
    gl=canvas.getContext('webgl2',{alpha:true,depth:false,antialias:false,powerPreference:'low-power'});
    if(!gl)return false;
    if("drawingBufferColorSpace" in gl)gl.drawingBufferColorSpace="srgb";
    try {
      renderer=createTiles(gl,{canvas,radiusFraction,composition,effects:lab.effects,redraw:requestFrame});
    } catch(error) {
      console.warn('Kunne ikke starte den nye globusen.',error);
      renderer=null;gl=null;
      return false;
    }
    lab.begin(true);
    texture=renderer;
    quizButton.disabled=false;
    mapOptions?.sync();
    requestFrame();
    return true;
  }
  async function start() {
    if (loading || document.hidden || routePending || home.style.display==='none') return;
    if (texture) return;
    loading=true;
    try {
      await modern;
      if(createTiles&&lab&&startTiles())return;
      let image;
      lab?.begin(false);
      if(lab)try{image=await lab.world();}
      catch(error){
        if(!publicGlobe)throw error;
        lab.observe(false);
        lab=null;
        preferPhoto=false;
        if(credits)credits.hidden=true;
      }
      if(!image)try {image=await loadTexture('earth-relief-standard.webp');}
      catch {image=await loadTexture('earth-relief.webp?v=20261201-2');detailed=true;}
      // Give the poster a paint opportunity before the GPU driver compiles the program.
      await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
      if(document.hidden || home.style.display==='none')return;
      gl=canvas.getContext('webgl',{alpha:true,depth:false,antialias:false,premultipliedAlpha:false,powerPreference:'low-power'});
      if(gl) {
        if("drawingBufferColorSpace" in gl)gl.drawingBufferColorSpace="srgb";
        try {renderer=makeGpu(gl);renderer.image(image);}
        catch {
          const layer=document.createElement('canvas');
          layer.setAttribute('aria-hidden','true');layer.style.pointerEvents='none';canvas.before(layer);
          renderer=makeSoftware(layer);renderer?.image(image);
        }
      } else {
        const free=canvas.getContext('2d');
        const layer=free?canvas:document.createElement('canvas');
        if(!free){layer.setAttribute('aria-hidden','true');layer.style.pointerEvents='none';canvas.before(layer);}
        renderer=makeSoftware(layer);renderer?.image(image);
      }
      if (renderer) {
        quizButton.disabled=false;
        texture=image;
        mapOptions?.sync();
        requestFrame();
      }
    } catch(error) {console.warn('Kunne ikke starte den interaktive relieffglobusen.',error);}
    finally {loading=false;}
  }
  const observer=new IntersectionObserver(entries=>{
    visible=entries[0].isIntersecting;
    if(publicGlobe)lab?.observe(visible&&!document.hidden);
    if(visible){start();requestFrame();}else stopFrame();
  });
  observer.observe(home);
  // Start the atlas while the articles and quiz scripts below the globe are still parsing.
  if(routePending && document.readyState==='loading') {
    document.addEventListener('DOMContentLoaded',()=>{routePending=false;if(visible)start();},{once:true});
  } else {routePending=false;start();}
  new ResizeObserver(requestFrame).observe(surface);
  document.addEventListener('visibilitychange',()=>{
    if(publicGlobe)lab?.observe(visible&&!document.hidden);
    if(document.hidden)stopFrame();else if(visible){start();requestFrame();}
  });
  canvas.addEventListener('webglcontextlost',event=>{event.preventDefault();stopFrame();renderer=null;surface.classList.remove('has-surface');});
  canvas.addEventListener('webglcontextrestored',()=>{
    if(texture?.streams){startTiles();return;}
    if(texture){renderer=makeGpu(gl);renderer.image(texture);requestFrame();}
  });
  reducedMotion.addEventListener('change',()=>{
    if(reducedMotion.matches){
      if(rotationPreference!==false)rotationPreference=null;
      if(transition){
        ({lat,lon,zoom}=transition.to);
        transition=null;
      }
      if(glide){zoomAround(glide.goal,glide.anchor);glide=null;}
      if(slide){lat=clamp(lat+slide.lat,-90,90);lon+=slide.lon;}
      fling=slide=null;
    }
    previous=0;requestFrame();
  });

  function gesture() {
    const [a,b]=pointers.values();
    return b?{x:(a.x+b.x)/2,y:(a.y+b.y)/2,gap:Math.hypot(a.x-b.x,a.y-b.y)}:{x:a.x,y:a.y,gap:0};
  }
  function aim(nextLat,nextLon,nextZoom,pace) {
    stopTransition();
    const to={lat:clamp(nextLat,-90,90),lon:nextLon,zoom:nextZoom};
    if(reducedMotion.matches)({lat,lon,zoom}=to);
    else transition={start:performance.now(),settle:pace?.settle,...camera.flight({lat,lon,zoom},to,pace)};
    requestFrame();
  }
  function pointAt(clientX,clientY) {
    // Invert the same orthographic projection used by both renderers.
    const box=canvas.getBoundingClientRect(),radius=Math.min(box.width,box.height)*radiusFraction*zoom;
    const x=(clientX-box.left-box.width/2)/radius, y=(box.top+box.height/2-clientY)/radius;
    const distance=x*x+y*y;
    if(distance>1)return null;
    const z=Math.sqrt(1-distance),sin=Math.sin(lat*rad),cos=Math.cos(lat*rad);
    const pointLat=Math.asin(clamp(y*cos+z*sin,-1,1))/rad;
    const pointLon=lon+Math.atan2(x,z*cos-y*sin)/rad;
    return {lat:pointLat,lon:pointLon,x,y,px:x*zoom,py:y*zoom};
  }
  canvas.addEventListener('pointerdown',event=>{
    if(event.button!==0 || pointers.size===2)return;
    canvas.focus({preventScroll:true});canvas.setPointerCapture(event.pointerId);
    const tap=pointers.size===0;
    if(!tap){for(const p of pointers.values())p.tap=false;lastTap=null;}
    pointers.set(event.pointerId,{x:event.clientX,y:event.clientY,originX:event.clientX,originY:event.clientY,start:event.timeStamp,tap});
    trail=[];
    stopTransition();
  });
  canvas.addEventListener('pointermove',event=>{
    const pointer=pointers.get(event.pointerId);
    if(!pointer){
      const points=mapOptions?.points;
      if(points && event.pointerType==='mouse')canvas.classList.toggle('over-quiz-point',points.hit(event.offsetX,event.offsetY));
      return;
    }
    const before=gesture();
    if(pointer.tap&&Math.hypot(event.clientX-pointer.originX,event.clientY-pointer.originY)<4)return;
    stopTransition();
    pointer.tap=false;lastTap=null;pointer.x=event.clientX;pointer.y=event.clientY;
    const after=gesture(),speed=1/(rad*Math.min(canvas.clientWidth,canvas.clientHeight)*radiusFraction*zoom);
    lon-=(after.x-before.x)*speed/Math.max(.42,Math.cos(lat*rad));
    lat=clamp(lat+(after.y-before.y)*speed,-90,90);
    if(before.gap>1&&after.gap>1){trail=[];setZoom(after.gap/before.gap,pointAt(after.x,after.y));}
    else {
      trail.push({lat,lon,time:event.timeStamp});
      if(trail.length>6)trail.shift();
      interact();
    }
  });
  canvas.addEventListener('pointerup',event=>{
    const pointer=pointers.get(event.pointerId);
    pointers.delete(event.pointerId);
    previous=0;requestFrame();
    // Let go while turning, and the globe rolls on and comes gently to rest.
    const [first,last]=[trail[0],trail.at(-1)],span=last?.time-first?.time;
    if(!pointer?.tap && !pointers.size && !reducedMotion.matches && span>12 && event.timeStamp-last.time<45){
      const limit=.16/zoom,pace=v=>clamp(v/span,-limit,limit);
      fling={lat:pace(last.lat-first.lat),lon:pace(camera.turn(last.lon-first.lon))};
    }
    trail=[];
    if(!pointer?.tap || event.timeStamp-pointer.start>500)return;
    const {clientX:x,clientY:y,timeStamp:time}=event;
    if (Math.hypot(x-pointer.originX,y-pointer.originY)>6) return;
    const point=pointAt(x,y);
    if (quiz?.active) {
      if (quiz.asking && point) quiz.guess(point);
      return;
    }
    if(mapOptions?.points?.pick(event.offsetX,event.offsetY,event.pointerType)){
      rotationPreference=false;
      lastTap=null;
      return;
    }
    if(lastTap&&time-lastTap.time<360&&Math.hypot(x-lastTap.x,y-lastTap.y)<22){
      lastTap=null;aim(initialLatitude,initialLongitude,1);
    } else {
      lastTap={x,y,time};
      if(point) aim(point.lat,point.lon,Math.min(maxZoom,zoom*1.45));
      else setRotation();
    }
  });
  canvas.addEventListener('lostpointercapture',event=>{
    if(pointers.delete(event.pointerId)){previous=0;requestFrame();}
  });
  canvas.addEventListener('wheel',event=>{
    event.preventDefault();
    // A touchpad pinch arrives as a wheel event with Ctrl and very small steps.
    const pixels=event.deltaY*(event.deltaMode===1?16:event.deltaMode===2?300:1);
    glideZoom(Math.exp(clamp(-pixels*(event.ctrlKey?.011:.0026),-.7,.7)),pointAt(event.clientX,event.clientY));
  },{passive:false});
  canvas.addEventListener('keydown',event=>{
    const step=(event.shiftKey?1:8)/(glide?.goal??zoom);
    switch(event.key) {
      case 'ArrowLeft': pan(0,-step);break;
      case 'ArrowRight': pan(0,step);break;
      case 'ArrowUp': pan(step,0);break;
      case 'ArrowDown': pan(-step,0);break;
      case 'Enter':
        if(quiz?.asking && !event.repeat)quiz.guess({lat,lon});
        else if(!event.repeat && mapOptions?.points?.pick(canvas.clientWidth/2,canvas.clientHeight/2,'keyboard'))rotationPreference=false;
        break;
      case 'Escape': if(!mapOptions?.points?.close())return;break;
      case '+':case '=':glideZoom(1.25);break;
      case '-':glideZoom(.8);break;
      case ' ':setRotation();break;
      case 'Home':aim(initialLatitude,initialLongitude,1);break;
      default:return;
    }
    event.preventDefault();
    if(event.key.startsWith('Arrow')) interact(); else requestFrame();
  });
  // The atmosphere follows the theme.
  new MutationObserver(()=>requestFrame()).observe(document.body,{attributes:true,attributeFilter:['class']});
  if(experimental||!navigation)return;
  const themeButton = document.getElementById('dark-mode-toggle');
  new MutationObserver(() => themeButton.setAttribute('aria-label', themeButton.title))
    .observe(themeButton, {attributes:true,attributeFilter:['title']});
  function placeThemeButton() {
    const toolbar = narrow.matches ? menu.parentElement : navigation.querySelector('h1');
    toolbar.insertBefore(themeButton, toolbar.querySelector('[data-info-trigger]'));
  }
  placeThemeButton();
  narrow.addEventListener('change', placeThemeButton);
  const menuItems=navigation.querySelectorAll('.menu-header,.submenu-item[onclick]');
  menuItems.forEach(item=>{item.tabIndex=0;item.setAttribute('role','button');});
  navigation.addEventListener('keydown',event=>{
    if((event.key==='Enter'||event.key===' ')&&event.target.matches('.menu-header,.submenu-item[onclick]')){
      event.preventDefault();event.target.click();
    }
  });
  const menuBackdrop=document.getElementById('geography-menu-backdrop');
  const content=document.querySelector('main.content');
  function setMenu(open,restoreFocus=false){
    document.body.classList.toggle('earth-menu-open',open);
    content.inert=open;
    menuBackdrop.hidden=!open;
    menu.setAttribute('aria-expanded',String(open));
    if(open)menuItems[0]?.focus({preventScroll:true});
    else if(restoreFocus)menu.focus();
  }
  menu.addEventListener('click',()=>setMenu(menu.getAttribute('aria-expanded')!=='true'));
  navigation.addEventListener('click',event=>{
    if(event.target.closest('.submenu-item')&&menu.getAttribute('aria-expanded')==='true')setMenu(false);
  });
  document.addEventListener('pointerdown',event=>{
    if(menu.getAttribute('aria-expanded')==='true'&&!navigation.contains(event.target)&&!menu.parentElement.contains(event.target))setMenu(false);
  });
  document.addEventListener('keydown',event=>{
    if(event.key==='Escape'&&menu.getAttribute('aria-expanded')==='true'&&!document.querySelector('dialog[open]'))setMenu(false,true);
  });
  narrow.addEventListener('change',()=>setMenu(false));
  function syncLayout(){
    const onHome=home.style.display!=='none';
    const wasHome=document.body.classList.contains('geo-home');
    document.body.classList.toggle('geo-home',onHome);
    if(!onHome){if(wasHome)setMenu(false);stopFrame();}
  }
  new MutationObserver(syncLayout).observe(home,{attributes:true,attributeFilter:['style']});
  syncLayout();
})();
