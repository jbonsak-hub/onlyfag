// Monsterquiz adapters for OnlyFag's Kart, Worldle and MapWiz.
// Reuses the standalone page assets and the geography score service's catalogues.
const base = '/assets/geography/';
const relief = base + 'mapwiz-world-map/physical-dc1c74a143b2.webp';
const atlasURL = base + 'worldle-art/countries-d26f6b871891.json';
const regionsURL = base + 'continent-maps.json?v=8856fe595a16';
const localMaps = {
  statle:{url:base+'us-states.json?v=6416e46fca2d',title:'USAs delstater',label:'delstaten',viewBox:[16,4,940,600]},
  fylker:{url:base+'norway-counties.json?v=a785cd12272f',title:'Norske fylker',label:'fylket',viewBox:[10,-16,1290,1530]},
  bydeler:{url:base+'oslo-bydeler/oslo-04c271a123f5.json',title:'Oslo',label:'området',viewBox:[458,492,270,210]}
};
async function mapFor(region) {
  if (!Object.hasOwn(localMaps,region)) return (await json(regionsURL)).regions[region];
  const meta=localMaps[region], source=await json(meta.url);
  return {...meta,states:source.states || source,context:source.context || '',neighbours:source.contextRegions || []};
}
const cache = new Map();
function memo(url, load) {
  if (!cache.has(url)) cache.set(url, load().catch(e => { cache.delete(url); throw e; }));
  return cache.get(url);
}
function json(url) {
  return memo(url, async () => {
    const req = await fetch(url,{cache:'force-cache',signal:AbortSignal.timeout(8500)});
    if (!req.ok) throw Error('Kartdata mangler');
    return req.json();
  });
}
function imageReady(url) {
  return memo(url, async () => {
    const img = new Image();
    img.src = url;
    await img.decode();
    return img;
  });
}
export function warmMaps(modes) {
  const tasks = [];
  if (modes.includes('kart')) tasks.push(json(regionsURL));
  if (modes.includes('worldle')) tasks.push(json(atlasURL));
  if (modes.includes('mapwiz')) tasks.push(imageReady(relief));
  return Promise.allSettled(tasks);
}

const clamp = (a,min,max) => Math.max(min,Math.min(a,max));
const xy = p => [p.clientX,p.clientY];
const middle = (a,b) => [(a[0]+b[0])/2,(a[1]+b[1])/2];
const separation = (a,b) => Math.hypot(a[0]-b[0],a[1]-b[1]);
export const zoomControl = `<div class="mqm-tools">
  <button type="button" aria-label="Zoom inn" data-zoom="1.65">+</button>
  <button type="button" aria-label="Zoom ut" data-zoom="0.606">−</button>
  <button type="button" aria-label="Tilbakestill kart" data-zoom="0"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9V4m0 5h5M3 9a9 9 0 1 1 1 8" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg></button>
</div>`;
function gestures(el,signal,{zoom,pan,tap,reset}) {
  const active = new Map();
  let start, dragged;
  el.addEventListener('pointerdown', e => {
    if (e.button !== 0) return;
    el.setPointerCapture(e.pointerId);
    active.set(e.pointerId,xy(e));
    if (active.size === 1) { start=xy(e); dragged=false; }
    else dragged=true;
  },{signal});
  el.addEventListener('pointermove', e => {
    if (!active.has(e.pointerId)) return;
    const prev = [...active.values()], p=xy(e);
    if (!dragged && separation(p,start)<6) return;
    dragged=true;
    active.set(e.pointerId,p);
    const now = [...active.values()];
    if (now.length === 1) pan(p[0]-prev[0][0],p[1]-prev[0][1]);
    if (now.length === 2) {
      const a = middle(...prev), b = middle(...now);
      pan(b[0]-a[0],b[1]-a[1]);
      zoom(separation(...now)/Math.max(1,separation(...prev)),b);
    }
  },{signal});
  el.addEventListener('pointerup', e => {
    if (!active.delete(e.pointerId)) return;
    if (!dragged && separation(xy(e),start)<6) tap?.(xy(e));
  },{signal});
  for (const type of ['pointercancel','lostpointercapture']) el.addEventListener(type,e=>active.delete(e.pointerId),{signal});
  el.addEventListener('wheel', e => {
    e.preventDefault();
    zoom(e.deltaY>0 ? .8 : 1.25,xy(e));
  },{signal,passive:false});
  el.addEventListener('keydown', e => {
    const moves = {ArrowLeft:[36,0],ArrowRight:[-36,0],ArrowUp:[0,36],ArrowDown:[0,-36]};
    if (e.key === '+' || e.key === '=') zoom(1.65);
    else if (e.key === '-') zoom(1/1.65);
    else if (e.key === '0') reset();
    else if (Object.hasOwn(moves,e.key)) pan(...moves[e.key]);
    else return;
    e.preventDefault();
  },{signal});
  for (const btn of el.parentNode.querySelectorAll('[data-zoom]')) btn.addEventListener('click',() => {
    const f=Number(btn.dataset.zoom);
    if (f) zoom(f); else reset();
  },{signal});
}

// Keep the map's native coordinates under the pinch centre or mouse pointer.
// A short movement is a tap; dragging and pinching never submit an answer.
export function viewport(svg,signal,home,bounds,tap,wide=1) {
  const [x0,y0,width,height]=home;
  const centre = () => [x0+width/2,y0+height/2];
  let focus=centre(), scale=1,frameW=width,frameH=height;
  const coord = ([x,y]) => {
    const p=new DOMPoint(x,y).matrixTransform(svg.getScreenCTM().inverse());
    return [p.x,p.y];
  };
  function draw() {
    const w=frameW/scale,h=frameH/scale;
    for(let i=0;i<2;i++){
      // Even at 1×, allow the player to drag an edge out from under a card.
      const inset=(i?height:width)*.24/scale;
      focus[i]=clamp(focus[i],bounds[i]+inset,bounds[i]+bounds[i+2]-inset);
    }
    svg.setAttribute('viewBox',[focus[0]-w/2,focus[1]-h/2,w,h].join(' '));
    svg.style.setProperty('--marker-scale',String(1/scale));
  }
  function zoom(by,p) {
    const anchor = p ? coord(p) : focus;
    const next = clamp(scale * by,1,22);
    focus=focus.map((n,i)=>anchor[i]+(n-anchor[i])*scale/next);
    scale=next;
    draw();
  }
  function pan(dx,dy) {
    const matrix=svg.getScreenCTM();
    focus=[focus[0]-dx/matrix.a,focus[1]-dy/matrix.d];
    draw();
  }
  function reset(){focus=centre();scale=1;draw();}
  // The result and Next button are laid out after the answer renderer.
  // Reframe only if the correct marker would be hidden on this screen.
  function showResult(point) {
    requestAnimationFrame(()=>{
      if(signal.aborted || !svg.isConnected)return;
      const markers=svg.querySelectorAll('.mqm-marker');
      const marker=markers[markers.length-1]?.getBoundingClientRect();
      if(!marker)return;
      const frame=svg.getBoundingClientRect();
      const clipped=marker.top<frame.top||marker.bottom>frame.bottom||marker.left<frame.left||marker.right>frame.right;
      const boxes=svg.closest('.game').querySelectorAll('.mqm-card,.mqm-tools,#feedback');
      const covered=[...boxes].some(el=>{
        const b=el.getBoundingClientRect();
        return marker.left<b.right+4 && marker.right>b.left-4 && marker.top<b.bottom+4 && marker.bottom>b.top-4;
      });
      if(clipped||covered){focus=point.slice();scale=Math.max(scale,1.6);draw();}
    });
  }
  gestures(svg,signal,{pan,zoom,reset,tap:p=>tap(coord(p),p)});
  if(wide>1){
    // Fit both world projections to the pane without sacrificing the poles
    // or the date line. The SVG is the coordinate system for all hit tests.
    svg.setAttribute('preserveAspectRatio','none');
    const fit=()=>{
      if(!svg.clientHeight||!svg.clientWidth)return;
      const aspect=svg.clientWidth/svg.clientHeight;
      const stretch=clamp(aspect*height/width,1,wide);
      frameW=Math.max(width,height*aspect/stretch);
      frameH=Math.max(height,width*stretch/aspect);
      svg.style.setProperty('--mqm-x',1/stretch);
      draw();
    };
    const observer=new ResizeObserver(fit);
    observer.observe(svg);
    signal.addEventListener('abort',()=>observer.disconnect(),{once:true});
    fit();
  }else draw();
  return {
    reset, showResult, focus(p,k){focus=p.slice();scale=clamp(k,1,22);draw();},
    center(){return focus.slice();}
  };
}

const heading=(title,detail='')=>`<div class="mqm-heading"><h2>${title}</h2><span>${detail}</span></div>`;
const stage=(svg,cls='')=>`<div class="mqm-stage ${cls}">${svg}${zoomControl}</div>`;
function mapHeading(ctx,detail) {
  const {root,question,escape}=ctx;
  const themed=ctx.mode==='mapwiz'&&question.categoryLabel;
  const name=question.category==='states'?question.name.replace(/^Delstaten /,''):question.name;
  const progress=root.closest('.game')?.querySelector('#progress')?.textContent;
  const meta=[detail,question.level].filter(Boolean).map(escape).join(' · ');
  const subtitle=`<div class="mqm-meta">${meta}</div>`;
  return `<div class="mqm-card" title="Dra for å flytte boksen">
    <div class="mqm-heading"><div class="mqm-progress">${escape(progress||'')}</div>
      ${themed?subtitle:''}
      <h2>${themed?'':ctx.mode==='mapwiz'?'Plasser ':'Finn '}${escape(name)}</h2>
      ${themed?'':subtitle}</div>
    <div class="mqm-note" role="status"></div></div>`;
}
function floatCard(el,signal) {
  const card=el.querySelector('.mqm-card');
  let start;
  card.addEventListener('pointerdown',e=>{
    if(!e.isPrimary||e.button!==0)return;
    card.setPointerCapture(e.pointerId);
    start=[e.clientX-card.offsetLeft,e.clientY-card.offsetTop];
  },{signal});
  card.addEventListener('pointermove',e=>{
    if(!start||!card.hasPointerCapture(e.pointerId))return;
    card.style.left=clamp(e.clientX-start[0],6,el.clientWidth-card.offsetWidth-6)+'px';
    card.style.bottom=clamp(el.clientHeight-card.offsetHeight-e.clientY+start[1],6,el.clientHeight-card.offsetHeight-6)+'px';
    card.style.top='auto';
  },{signal});
  const reset=()=>{start=null;card.removeAttribute('style')};
  card.addEventListener('lostpointercapture',()=>{start=null},{signal});
  card.addEventListener('dblclick',reset,{signal});
  const resize=new ResizeObserver(reset);
  resize.observe(el);
  signal.addEventListener('abort',()=>resize.disconnect(),{once:true});
}
function flagLocked(el) {
  el.classList.add('mqm-done');
  el.querySelector('.mqm-card')?.removeAttribute('style');
  for(const control of el.querySelectorAll('input,button:not([data-zoom])'))control.disabled=true;
}

// A refresh may occur after saving the final guess locally but before the
// server has acknowledged it. Never abandon the round or take another guess.
function resumeFinal(ctx,attempts,target,limit) {
  if(!attempts.length || (attempts.at(-1)!==target && attempts.length<limit))return false;
  setTimeout(()=>{ if(!ctx.signal.aborted) ctx.submit(attempts.slice()); },0);
  return true;
}

// Keep the same camera and hit areas between attempts on all thirteen maps.
// Only older decks count guesses locally and submit the complete list once.
function kartPicks(ctx,el,names,label,prefix) {
  const {question:q,root,signal,submit,save,draft}=ctx;
  floatCard(el,signal);
  const perGuess=q.attempts===5;
  const scores=perGuess?[100,80,60,40,20]:[100,75,50];
  const history=perGuess?q.guesses:draft;
  let guesses=Array.isArray(history)?[...new Set(history.filter(n=>names.has(n)))].slice(0,scores.length):[];
  let locked=false,keyboard=false;
  const surface=el.querySelector('.mqm-surface');
  const shapes=surface.querySelectorAll('[data-pick]');
  const note=el.querySelector('.mqm-note');
  const message=document.createElement('span');
  const scale=document.createElement('span');
  scale.className='mqm-points';
  scale.setAttribute('aria-hidden','true');
  const steps=scores.map(value=>{
    const step=document.createElement('b');
    step.textContent=value;
    scale.append(step);
    return step;
  });
  note.append(message,scale);
  function paint(done=false) {
    for (const shape of shapes) {
      const name=shape.dataset.pick;
      shape.classList.toggle(prefix+'-wrong',guesses.includes(name)&&name!==q.name);
      shape.classList.toggle(prefix+'-right',done&&name===q.name);
    }
    if (done) { note.replaceChildren(); return; }
    const n=guesses.length;
    const hint=n?'Du valgte '+guesses.at(-1):'Trykk på '+label;
    message.textContent=hint+' · '+(scores.length-n)+' forsøk'+(n?' igjen':'');
    message.setAttribute('aria-label',message.textContent+' · '+scores[n]+' poeng');
    steps.forEach((step,i)=>{
      step.classList.toggle('current',i===n);
      step.classList.toggle('spent',i<n);
    });
  }
  function choose(name) {
    if (locked || signal.aborted || root.inert || !names.has(name) || guesses.includes(name)) return;
    guesses.push(name);
    if (!perGuess) save(guesses.slice());
    if (perGuess || name===q.name || guesses.length===scores.length) {
      locked=true;
      keyboard=surface.matches(':focus-visible');
      submit(guesses.slice());
    } else paint();
  }
  function finish(result) {
    if (perGuess && result?.retry) {
      guesses=result.guesses.slice();
      locked=false;
      paint();
      // The shared loading state temporarily makes the question inert.
      if (keyboard && document.activeElement===document.body) surface.focus({preventScroll:true});
      return false;
    }
    locked=true;
    flagLocked(el);
    paint(true);
    return true;
  }
  locked=!perGuess && resumeFinal(ctx,guesses,q.name,scores.length);
  if(!locked)paint();
  return {choose,finish};
}

async function kart(ctx,el) {
  const {question:q,signal,escape,countries}=ctx;
  const map=await mapFor(q.region);
  if(signal.aborted)return;
  const names=new Set(map.label ? map.states.map(s=>s.n) : countries.map(c=>c.country));
  const markers=map.states.filter(s=>s.marker);
  const marker=s=>`<circle data-pick="${escape(s.n)}" cx="${s.c[0]}" cy="${s.c[1]}" r="6" />`;
  const extras = [];
  function extra(name,x,y,r) {
    const s=map.states.find(s=>s.n===name);
    extras.push(`<path class="mqm-connector" d="M${s.c.join(' ')}L${x} ${y}"/>
      <circle class="mqm-extra" data-pick="${escape(name)}" cx="${x}" cy="${y}" r="${r}"/>`);
  }
  if(q.region==='statle') {
    ['New Hampshire','Vermont','Massachusetts','Rhode Island','Connecticut','New Jersey','Delaware','Maryland']
      .forEach((n,i)=>extra(n,910,121+i*50,16));
  }
  if(q.region==='fylker')extra('Oslo',640,1345,30);
  const background=[map.context,...(map.neighbours||[]).map(s=>s.d)].filter(Boolean)
    .map(d=>`<path class="mqm-back" d="${d}" fill-rule="evenodd"/>`).join('');
  el.innerHTML=mapHeading(ctx,map.title)+
    stage(`<svg class="mqm-surface" tabindex="0" role="application" aria-label="Velg område på kartet. Bruk piltastene til å flytte kartet, pluss og minus for å zoome, og Enter for å velge i midten.">
      ${background}
      <g class="mqm-shapes">${map.states.map(s=>`<path ${names.has(s.n)?'data-pick="'+escape(s.n)+'"':'class="mqm-back"'} data-kind="${s.kind||''}" d="${s.d}" fill-rule="evenodd"/>`).join('')}
      ${markers.map(marker).join('')}${extras.join('')}</g></svg>`,'mqm-continent mqm-'+q.region);
  const svg=el.querySelector('.mqm-surface');
  const picks=kartPicks(ctx,el,names,map.label||'landet','mqm');
  function select(p){
    const hit=document.elementFromPoint(...p);
    if(!svg.contains(hit))return;
    let name=hit.dataset.pick;
    // A smaller area like Bygdøy can also be inside the requested borough.
    if(q.region==='bydeler' && name!==q.name){
      const path=[...svg.querySelectorAll('path[data-pick]')].find(s=>s.dataset.pick===q.name);
      if(path?.isPointInFill(new DOMPoint(...p).matrixTransform(path.getScreenCTM().inverse())))name=q.name;
    }
    picks.choose(name);
  }
  const camera=viewport(svg,signal,map.viewBox,map.viewBox,(_,p)=>select(p));
  svg.addEventListener('keydown',e=>{
    if(e.key==='Enter'||e.key===' '){
      e.preventDefault();
      const b=svg.getBoundingClientRect();
      select([b.x+b.width/2,b.y+b.height/2]);
    }
  },{signal});
  return result => {
    if(!picks.finish(result))return;
    const target=map.states.find(s=>s.n===q.name);
    if(!target)return;
    camera.reset();
    const [x,y]=target.c;
    // Fixed-size halo also locates city-states and small island countries.
    svg.insertAdjacentHTML('beforeend',`<g transform="translate(${x} ${y}) scale(${map.viewBox[2]/900})" pointer-events="none"><g class="mqm-marker">
      <circle r="15" fill="none" stroke="white" stroke-width="6"/>
      <circle r="15" fill="none" stroke="#157451" stroke-width="3"/>
      <circle r="4" fill="#07593c" stroke="white" stroke-width="2"/></g></g>`);
    camera.showResult(target.c);
  };
}

const categories={
  capitals:'Hovedstad',cities:'By',landmarks:'Severdighet',nature:'Natur',mountains:'Fjelltopp',
  straits:'Sund og streder',islands:'Øy eller øygruppe',lakes:'Innsjø',seas:'Havområde',
  deserts:'Ørken',ranges:'Fjellkjede',rivers:'Elv','place:Norge':'Norge',
  states:'Delstat i USA',regions:'Region'
};
const rad=Math.PI/180;
const mercator=lat=>Math.asinh(Math.tan(lat*rad))/rad;
const top=mercator(81),bottom=mercator(-84);
const project=({lat,lon})=>[lon+180,top-mercator(lat)];
const invert=([x,y])=>({lon:x-180,lat:Math.atan(Math.sinh((top-y)*rad))/rad});
function marker([x,y],color,correct=false) {
  return `<g transform="translate(${x} ${y})"><g class="mqm-marker">
    <circle r="6" fill="${color}" stroke="#fff" stroke-width="1.8"/>
    ${correct?'<path d="M-3 0l2 2 4-4" fill="none" stroke="#fff" stroke-width="1.4"/>':'<circle r="1.7" fill="white"/>'}
  </g></g>`;
}
async function mapwiz(ctx,el){
  const {question:q,signal,submit,save,draft,escape}=ctx;
  const home=[0,top-mercator(78.5),360,mercator(78.5)-mercator(-58.8)];
  const bounds=[0,0,360,top-bottom];
  let pin=draft && Number.isFinite(draft.lat) ? project(draft):null,locked=false;
  const terrain=(await imageReady(relief)).cloneNode();
  if(signal.aborted)return;
  const category=['Alaska','Florida','Hawaii'].includes(q.name)?'states':q.category;
  el.innerHTML=mapHeading(ctx,q.categoryLabel||categories[category])+
    stage(`<svg class="mqm-surface" role="application" aria-label="Verdenskart. Velg punkt med mus eller berøring. Bruk piltaster og Enter for å plassere i midten." tabindex="0">
      <g class="mqm-pins"></g>
    </svg>`,'mqm-world')+
    `<div class="mqm-actions"><button class="btn primary" type="button" data-confirm>Svar</button></div>`;
  floatCard(el,signal);
  const svg=el.querySelector('.mqm-surface'), pins=el.querySelector('.mqm-pins');
  const button=el.querySelector('[data-confirm]'), note=el.querySelector('.mqm-note');
  function place(p){
    if(locked)return;
    if(p && (p[0]<0||p[0]>360||p[1]<0||p[1]>top-bottom))return;
    pin=p;
    if(pin)save(invert(pin));
    pins.innerHTML=pin ? marker(pin,'#bd452b'):'';
    note.textContent=pin ? 'Trykk igjen for å flytte nåla' : 'Trykk i kartet · Full pott innen 90 km';
    button.disabled=!pin;
  }
  const camera=viewport(svg,signal,home,bounds,place,1.3);
  // Keep the relief on its own compositor layer. The SVG still controls the
  // projection, score markers and aim point, including the letterbox margins.
  terrain.className='mqm-relief';
  terrain.alt='';
  svg.before(terrain);
  let refine;
  function syncRelief() {
    const box=svg.viewBox.baseVal, vw=svg.clientWidth, vh=svg.clientHeight;
    if(!vw || !vh || !box.width || !box.height)return;
    const kx=vw/box.width,ky=vh/box.height;
    const width=kx*360, height=ky*(top-bottom);
    const left=kx*box.x, y=ky*box.y;
    terrain.style.transform=`translate3d(${-left}px,${-y}px,0) scale(${width/3840},${height/3356})`;
    refine?.({width,height,left,top:y,vw,vh,zoom:360/box.width});
  }
  const changes=new MutationObserver(syncRelief), sizing=new ResizeObserver(syncRelief);
  changes.observe(svg,{attributes:true,attributeFilter:['viewBox']});
  sizing.observe(svg);
  signal.addEventListener('abort',()=>{changes.disconnect();sizing.disconnect();},{once:true});
  syncRelief();
  import('/assets/geography/quiz-assets/mapwiz-detail.js?v=1').then(()=>{
    if(signal.aborted)return;
    refine=window.MapWizDetail(terrain,null,signal);
    syncRelief();
  }).catch(()=>{}); // The native-resolution map remains playable offline.
  svg.addEventListener('keydown',e=>{
    if(e.key==='Enter'||e.key===' '){
      e.preventDefault();
      place(camera.center());
    }
  },{signal});
  place(pin);
  button.addEventListener('click',()=>{
    if(!pin||locked)return;
    locked=true;
    button.disabled=true;
    submit(invert(pin));
  },{signal});
  return result=>{
    flagLocked(el);
    locked=true;
    const loc=result?.reveal;
    button.hidden=true;
    note.textContent='';
    if(!loc || !Number.isFinite(loc.lat))return;
    if(q.categoryLabel&&loc.name)el.querySelector('.mqm-heading h2').textContent=loc.name;
    const target=project(loc);
    let line='';
    if(pin){
      const delta=Math.abs(target[0]-pin[0]);
      const span=Math.max(delta/home[2],Math.abs(target[1]-pin[1])/home[3],.055);
      if(delta<180){
        camera.focus(middle(target,pin),Math.min(12,.58/span));
        line=`<path d="M${pin.join(' ')}L${target.join(' ')}" vector-effect="non-scaling-stroke" stroke="#fff" stroke-width="3.8"/><path d="M${pin.join(' ')}L${target.join(' ')}" vector-effect="non-scaling-stroke" stroke="#243840" stroke-dasharray="5 3" stroke-width="1.8"/>`;
      }else camera.reset();
    }else camera.focus(target,2.2);
    pins.innerHTML=line+(pin?marker(pin,'#bd452b'):'')+marker(target,'#08704d',true);
    note.innerHTML=(pin?'<span class="mqm-key mqm-mine">Ditt svar</span>':'')+'<span class="mqm-key">Riktig sted</span>';
    camera.showResult(target);
  };
}

// Worldle accepts the existing English country aliases and uses capital anchors for distance hints.
const englishNames={"Afghanistan":"Afghanistan","Albania":"Albania","Algerie":"Algeria","Angola":"Angola","Argentina":"Argentina","Armenia":"Armenia","Aserbajdsjan":"Azerbaijan","Australia":"Australia","Bahamas":"Bahamas","Bangladesh":"Bangladesh","Belarus":"Belarus","Belgia":"Belgium","Belize":"Belize","Benin":"Benin","Bhutan":"Bhutan","Bolivia":"Bolivia","Bosnia-Hercegovina":"Bosnia and Herz.","Botswana":"Botswana","Brasil":"Brazil","Brunei":"Brunei","Bulgaria":"Bulgaria","Burkina Faso":"Burkina Faso","Burundi":"Burundi","Canada":"Canada","Chile":"Chile","Colombia":"Colombia","Costa Rica":"Costa Rica","Cuba":"Cuba","DR Kongo":"Dem. Rep. Congo","Danmark":"Denmark","De forente arabiske emirater":"United Arab Emirates","Den dominikanske republikk":"Dominican Rep.","Den sentralafrikanske republikk":"Central African Rep.","Djibouti":"Djibouti","Ecuador":"Ecuador","Egypt":"Egypt","Ekvatorial-Guinea":"Eq. Guinea","El Salvador":"El Salvador","Elfenbenskysten":"Côte d'Ivoire","Eritrea":"Eritrea","Estland":"Estonia","Eswatini":"eSwatini","Etiopia":"Ethiopia","Fiji":"Fiji","Filippinene":"Philippines","Finland":"Finland","Frankrike":"France","Gabon":"Gabon","Gambia":"Gambia","Georgia":"Georgia","Ghana":"Ghana","Guatemala":"Guatemala","Guinea":"Guinea","Guinea-Bissau":"Guinea-Bissau","Guyana":"Guyana","Haiti":"Haiti","Hellas":"Greece","Honduras":"Honduras","India":"India","Indonesia":"Indonesia","Irak":"Iraq","Iran":"Iran","Irland":"Ireland","Island":"Iceland","Israel":"Israel","Italia":"Italy","Jamaica":"Jamaica","Japan":"Japan","Jemen":"Yemen","Jordan":"Jordan","Kambodsja":"Cambodia","Kamerun":"Cameroon","Kasakhstan":"Kazakhstan","Kenya":"Kenya","Kina":"China","Kirgisistan":"Kyrgyzstan","Kongo-Brazzaville":"Congo","Kroatia":"Croatia","Kuwait":"Kuwait","Kypros":"Cyprus","Laos":"Laos","Latvia":"Latvia","Lesotho":"Lesotho","Libanon":"Lebanon","Liberia":"Liberia","Libya":"Libya","Litauen":"Lithuania","Luxemburg":"Luxembourg","Madagaskar":"Madagascar","Malawi":"Malawi","Malaysia":"Malaysia","Mali":"Mali","Marokko":"Morocco","Mauritania":"Mauritania","Mexico":"Mexico","Moldova":"Moldova","Mongolia":"Mongolia","Mosambik":"Mozambique","Myanmar":"Myanmar","Namibia":"Namibia","Nederland":"Netherlands","Nepal":"Nepal","New Zealand":"New Zealand","Nicaragua":"Nicaragua","Niger":"Niger","Nigeria":"Nigeria","Nord-Korea":"North Korea","Nord-Makedonia":"Macedonia","Norge":"Norway","Oman":"Oman","Pakistan":"Pakistan","Palestina":"Palestine","Panama":"Panama","Papua Ny-Guinea":"Papua New Guinea","Paraguay":"Paraguay","Peru":"Peru","Polen":"Poland","Portugal":"Portugal","Qatar":"Qatar","Romania":"Romania","Russland":"Russia","Rwanda":"Rwanda","Salomonøyene":"Solomon Is.","Saudi-Arabia":"Saudi Arabia","Senegal":"Senegal","Serbia":"Serbia","Sierra Leone":"Sierra Leone","Slovakia":"Slovakia","Slovenia":"Slovenia","Somalia":"Somalia","Spania":"Spain","Sri Lanka":"Sri Lanka","Storbritannia":"United Kingdom","Sudan":"Sudan","Surinam":"Suriname","Sveits":"Switzerland","Sverige":"Sweden","Syria":"Syria","Sør-Afrika":"South Africa","Sør-Korea":"South Korea","Sør-Sudan":"S. Sudan","Tadsjikistan":"Tajikistan","Taiwan":"Taiwan","Tanzania":"Tanzania","Thailand":"Thailand","Togo":"Togo","Trinidad og Tobago":"Trinidad and Tobago","Tsjad":"Chad","Tsjekkia":"Czechia","Tunisia":"Tunisia","Turkmenistan":"Turkmenistan","Tyskland":"Germany","USA":"United States of America","Uganda":"Uganda","Ukraina":"Ukraine","Ungarn":"Hungary","Uruguay":"Uruguay","Usbekistan":"Uzbekistan","Vanuatu":"Vanuatu","Venezuela":"Venezuela","Vietnam":"Vietnam","Zambia":"Zambia","Zimbabwe":"Zimbabwe","Øst-Timor":"Timor-Leste","Østerrike":"Austria","Montenegro":"Montenegro","Kosovo":"Kosovo","Tyrkia":"Turkey"};
const anchors={"Afghanistan":[69.1725,34.5289],"Albania":[19.8189,41.3275],"Algerie":[3.042,36.7525],"Angola":[13.2343,-8.8368],"Antigua og Barbuda":[-61.8456,17.1175],"Argentina":[-58.4004,-34.6051],"Armenia":[44.5146,40.182],"Aserbajdsjan":[49.892,40.3777],"Australia":[149.1281,-35.2835],"Bahamas":[-77.3431,25.0582],"Bahrain":[50.586,26.2285],"Bangladesh":[90.4074,23.7104],"Barbados":[-59.6167,13.0975],"Belarus":[27.5667,53.9],"Belgia":[4.3499,50.8467],"Belize":[-88.7667,17.25],"Benin":[2.6289,6.4969],"Bhutan":[89.6419,27.4661],"Bolivia":[-65.2592,-19.0353],"Bosnia-Hercegovina":[18.3564,43.8486],"Botswana":[25.9086,-24.6545],"Brasil":[-47.9297,-15.7797],"Brunei":[114.9481,4.9403],"Bulgaria":[23.3242,42.6975],"Burkina Faso":[-1.5383,12.3642],"Burundi":[29.3644,-3.3822],"Canada":[-75.698,45.4166],"Chile":[-70.6483,-33.4569],"Colombia":[-74.0818,4.6097],"Costa Rica":[-84.0807,9.9278],"Cuba":[-82.3785,23.1195],"DR Kongo":[15.3136,-4.3276],"Danmark":[12.5655,55.6759],"De forente arabiske emirater":[54.3618,24.4648],"Den dominikanske republikk":[-69.9018,18.4896],"Den sentralafrikanske republikk":[18.555,4.3612],"Djibouti":[43.1447,11.5877],"Dominica":[-61.387,15.3017],"Ecuador":[-78.525,-0.2299],"Egypt":[31.2357,30.0444],"Ekvatorial-Guinea":[8.7833,3.75],"El Salvador":[-89.1872,13.6894],"Elfenbenskysten":[-5.2893,6.8276],"Eritrea":[38.9333,15.3333],"Estland":[24.7535,59.437],"Eswatini":[31.1367,-26.3054],"Etiopia":[38.7469,9.025],"Fiji":[178.4415,-18.1416],"Filippinene":[120.9822,14.6042],"Finland":[24.9402,60.1692],"Frankrike":[2.3488,48.8534],"Gabon":[9.4537,0.3925],"Gambia":[-16.6794,13.4531],"Georgia":[44.8337,41.6941],"Ghana":[-0.1969,5.556],"Grenada":[-61.7486,12.0561],"Guatemala":[-90.5307,14.6127],"Guinea":[-13.6476,9.5716],"Guinea-Bissau":[-15.5977,11.8636],"Guyana":[-58.1553,6.8045],"Haiti":[-72.335,18.5392],"Hellas":[23.7275,37.9838],"Honduras":[-87.2068,14.0818],"India":[77.2167,28.6667],"Indonesia":[106.8416,-6.2118],"Irak":[44.3661,33.3152],"Iran":[51.389,35.6892],"Irland":[-6.2489,53.3331],"Island":[-21.8954,64.1355],"Israel":[35.2163,31.769],"Italia":[12.4811,41.8947],"Jamaica":[-76.7936,17.997],"Japan":[139.6917,35.6895],"Jemen":[44.2078,15.3531],"Jordan":[35.945,31.9552],"Kambodsja":[104.916,11.5625],"Kamerun":[11.5167,3.8667],"Kapp Verde":[-23.5133,14.933],"Kasakhstan":[71.446,51.1801],"Kenya":[36.8167,-1.2833],"Kina":[116.3972,39.9075],"Kirgisistan":[74.59,42.87],"Kiribati":[173,1.5],"Komorene":[43.2551,-11.7172],"Kongo-Brazzaville":[15.2832,-4.2658],"Kosovo":[21.1655,42.6629],"Kroatia":[15.978,45.8144],"Kuwait":[47.9783,29.3697],"Kypros":[33.3823,35.1856],"Laos":[102.6,17.9667],"Latvia":[24.1059,56.946],"Lesotho":[27.4833,-29.3167],"Libanon":[35.5018,33.8938],"Liberia":[-10.7969,6.3005],"Libya":[13.1913,32.8872],"Liechtenstein":[9.5215,47.141],"Litauen":[25.2798,54.6892],"Luxemburg":[6.13,49.6117],"Madagaskar":[47.5361,-18.9137],"Malawi":[33.7873,-13.9669],"Malaysia":[101.6865,3.1412],"Maldivene":[73.51,4.18],"Mali":[-8,12.65],"Malta":[14.5146,35.8997],"Marokko":[-6.8326,34.0133],"Marshalløyene":[171.1845,7.0897],"Mauritania":[-15.9785,18.0858],"Mauritius":[57.4989,-20.1609],"Mexico":[-99.1419,19.4273],"Mikronesia":[158.1499,6.9248],"Moldova":[28.8575,47.0056],"Monaco":[7.4246,43.7384],"Mongolia":[106.8832,47.9077],"Mosambik":[32.5892,-25.9653],"Namibia":[17.0832,-22.5594],"Nauru":[166.9315,-0.5477],"Nederland":[4.8897,52.374],"Nepal":[85.3206,27.7017],"New Zealand":[174.7756,-41.2866],"Nicaragua":[-86.2504,12.1328],"Niger":[2.1098,13.5137],"Nigeria":[7.4898,9.0574],"Nord-Korea":[125.7543,39.0339],"Nord-Makedonia":[21.4333,42],"Norge":[10.7461,59.9127],"Oman":[58.5922,23.6139],"Pakistan":[73.0594,33.7035],"Palau":[134.5825,7.5006],"Panama":[-79.5196,8.9958],"Papua Ny-Guinea":[147.1797,-9.4431],"Paraguay":[-57.6359,-25.3007],"Peru":[-77.0282,-12.0432],"Polen":[21.0118,52.2298],"Portugal":[-9.1399,38.7169],"Qatar":[51.5245,25.2747],"Romania":[26.1043,44.4328],"Russland":[37.6218,55.755],"Rwanda":[30.0579,-1.9474],"Saint Kitts og Nevis":[-62.7241,17.3026],"Salomonøyene":[159.95,-9.4333],"Samoa":[-171.75,-13.83],"San Marino":[12.4463,43.9361],"Saudi-Arabia":[46.7096,24.6905],"Senegal":[-17.4441,14.6937],"Serbia":[20.4633,44.8176],"Seychellene":[55.4513,-4.6191],"Sierra Leone":[-13.2299,8.484],"Singapore":[103.8198,1.3521],"Slovakia":[17.1067,48.1482],"Slovenia":[14.5051,46.0511],"Somalia":[45.3435,2.0416],"Spania":[-3.7026,40.4165],"Sri Lanka":[79.8478,6.9319],"St. Lucia":[-60.9875,14.0101],"St. Vincent og Grenadinene":[-61.2248,13.16],"Storbritannia":[-0.1257,51.5085],"Sudan":[32.5324,15.5518],"Surinam":[-55.1668,5.8664],"Sveits":[7.4474,46.9481],"Sverige":[18.0649,59.3326],"Syria":[36.2765,33.5138],"São Tomé og Príncipe":[6.7273,0.3365],"Sør-Afrika":[28.2293,-25.7479],"Sør-Korea":[126.9778,37.5683],"Sør-Sudan":[31.5825,4.8517],"Tadsjikistan":[68.7791,38.5358],"Taiwan":[121.5457,25.047],"Tanzania":[35.7395,-6.1722],"Thailand":[100.5252,13.722],"Togo":[1.2123,6.1375],"Tonga":[-175.2,-21.14],"Trinidad og Tobago":[-61.5166,10.6662],"Tsjad":[15.0444,12.1067],"Tsjekkia":[14.4208,50.088],"Tunisia":[10.1658,36.819],"Turkmenistan":[58.3833,37.95],"Tuvalu":[179.1942,-8.5211],"Tyrkia":[32.8543,39.9199],"Tyskland":[13.4105,52.5244],"USA":[-77.0364,38.8951],"Uganda":[32.5822,0.3163],"Ukraina":[30.5186,50.4454],"Ungarn":[19.0399,47.498],"Uruguay":[-56.1674,-34.8335],"Usbekistan":[69.2163,41.2647],"Vanuatu":[168.3219,-17.7338],"Venezuela":[-66.8792,10.488],"Vietnam":[105.8412,21.0245],"Zambia":[28.2771,-15.4134],"Zimbabwe":[31.0539,-17.8294],"Øst-Timor":[125.5668,-8.5601],"Østerrike":[16.3707,48.2064],"Andorra":[1.5218,42.5063],"Palestina":[35.2332,31.9522],"Vatikanstaten":[12.4534,41.9029],"Myanmar":[96.0785,19.7633],"Montenegro":[19.26,42.43]};
const countryKey=s=>s.trim().toLocaleLowerCase('nb').normalize('NFD').replace(/\p{Diacritic}/gu,'').replaceAll('ø','o').replaceAll('æ','ae').replace(/[^a-z0-9]/g,'');
const aliases={
  usa:['amerika','sambandsstatene','de forente stater','united states','united states of america'],
  storbritannia:['uk','det forente kongerike','united kingdom'],
  drkongo:['kongo kinshasa','den demokratiske republikken kongo','dr congo'],
  kongobrazzaville:['republikken kongo'], belarus:['hviterussland'], osttimor:['timor leste'],
  elfenbenskysten:['côte d’ivoire'], eswatini:['swaziland'], myanmar:['burma'], kappverde:['cabo verde']
};
function countryPicker(ctx,form,attempts,choose) {
  const {signal,countries}=ctx;
  const input=form.querySelector('input'), list=form.querySelector('ul'), msg=form.querySelector('.mqm-message');
  const choices=countries.map(({country})=>{
    const key=countryKey(country), options=[country,englishNames[country],...(aliases[key]||[])].filter(Boolean);
    return {country,keys:options.map(countryKey)};
  }).sort((a,b)=>a.country.localeCompare(b.country,'nb'));
  let selected=-1, items=[];
  function close(){
    selected=-1;list.hidden=true;input.setAttribute('aria-expanded','false');input.removeAttribute('aria-activedescendant');
  }
  function show(){
    const key=countryKey(input.value);
    msg.textContent='';
    close();
    if(!key)return;
    items=choices.filter(c=>!attempts.includes(c.country)&&c.keys.some(k=>k.startsWith(key))).slice(0,6);
    if(!items.length)return;
    list.replaceChildren(...items.map(({country},i)=>{
      const node=document.createElement('li');
      node.id='mqm-opt-'+i;node.setAttribute('role','option');node.textContent=country;
      node.addEventListener('pointerdown',e=>e.preventDefault());
      node.addEventListener('click',()=>accept(country));
      return node;
    }));
    list.hidden=false;input.setAttribute('aria-expanded','true');
  }
  function accept(name){
    close();
    if(!name){msg.textContent='Velg et land fra listen.';input.focus();return;}
    if(attempts.includes(name)){msg.textContent='Du har allerede gjettet '+name+'.';input.select();return;}
    input.value='';
    choose(name);
  }
  input.addEventListener('input',show,{signal});
  input.addEventListener('focus',show,{signal});
  input.addEventListener('blur',close,{signal});
  input.addEventListener('keydown',e=>{
    if(e.key==='Escape')close();
    if(!list.hidden && ['ArrowUp','ArrowDown'].includes(e.key)){
      e.preventDefault();
      selected=clamp(selected+(e.key==='ArrowDown'?1:-1),0,items.length-1);
      [...list.children].forEach((node,i)=>node.setAttribute('aria-selected',String(i===selected)));
      list.children[selected].scrollIntoView({block:'nearest'});
      input.setAttribute('aria-activedescendant',list.children[selected].id);
    }
  },{signal});
  form.addEventListener('submit',e=>{
    e.preventDefault();
    const key=countryKey(input.value);
    const exact=choices.find(c=>c.keys.includes(key));
    const matches=key && choices.filter(c=>c.keys.some(k=>k.startsWith(key)));
    accept(selected>=0?items[selected].country:exact?.country||(matches.length===1&&key.length>=3?matches[0].country:null));
  },{signal});
}
const countryForm=`<form class="mqm-form">
  <div class="mqm-suggest">
    <input type="text" class="field" role="combobox" aria-label="Skriv land" placeholder="Skriv land …" aria-autocomplete="list" aria-controls="mqm-list" aria-expanded="false" autocomplete="off" autocorrect="off" spellcheck="false" maxlength="55"/>
    <ul role="listbox" id="mqm-list" hidden></ul>
  </div>
  <button class="btn primary" type="submit">Svar</button>
  <div class="mqm-message" role="status"></div>
</form>`;

function distanceHint(from,to){
  const [a,b]=anchors[from].map(x=>x*rad),[c,d]=anchors[to].map(x=>x*rad);
  const h=Math.sin((d-b)/2)**2+Math.cos(b)*Math.cos(d)*Math.sin((c-a)/2)**2;
  const km=Math.round(12742.0176*Math.asin(Math.min(1,Math.sqrt(h))));
  const bearing=Math.atan2(Math.sin(c-a)*Math.cos(d),Math.cos(b)*Math.sin(d)-Math.sin(b)*Math.cos(d)*Math.cos(c-a))/rad;
  const i=Math.round(bearing/45+8)%8;
  const dir=['nord','nordøst','øst','sørøst','sør','sørvest','vest','nordvest'][i];
  return `<span>${km.toLocaleString('nb-NO')} km</span><b aria-label="${dir}" title="${dir}">${'↑↗→↘↓↙←↖'[i]}</b>`;
}

async function flatCountry(el,q,name,signal){
  const map=(await json(regionsURL)).regions[q.region];
  if(signal.aborted)return;
  const country=map.states.find(s=>s.n===name);
  el.innerHTML='<svg role="img" aria-label="Landet du skal gjette"><path class="mqm-right" fill-rule="evenodd" d="'+country.d+'"/></svg>';
  const box=el.querySelector('path').getBBox(), pad=Math.max(box.width,box.height)*.085;
  el.firstElementChild.setAttribute('viewBox',[box.x-pad,box.y-pad,box.width+2*pad,box.height+2*pad].join(' '));
}

async function worldle(el,q,name,signal) {
  try {
    const atlas=await json(atlasURL);
    const record=await json(atlas.countries[name].data);
    if(signal.aborted)return;
    const {width:w,height:h}=atlas;
    const url='https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/export?bbox='+
      encodeURIComponent(record.bbox.join(','))+'&bboxSR=3857&imageSR=3857&size='+w+','+h+'&adjustAspectRatio=false&format=jpg&compressionQuality=85&f=image';
    el.innerHTML=`<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="Landets omriss og terreng">
      <defs><clipPath id="mqm-clip"><path d="${record.path}" clip-rule="evenodd"/></clipPath></defs>
      <g clip-path="url(#mqm-clip)">
        <rect width="${w}" height="${h}" fill="#669373"/>
        <image href="${record.image}" width="${w}" height="${h}" preserveAspectRatio="none"/>
      </g><path d="${record.path}" fill="none" stroke="#34594e" stroke-width="1.8" stroke-linejoin="round"/>
    </svg><small>Omriss · OnlyFag</small>`;
    const local=el.querySelector('image');
    local.addEventListener('load',()=>{
      if(!el.querySelector('.mqm-satellite'))el.querySelector('small').textContent='Terreng · OnlyFag';
    },{once:true,signal});
    // Show the local relief immediately, as the original Worldle does.
    if(record.bbox[0]>=-20037508.34 && record.bbox[2]<=20037508.34 && navigator.onLine) {
      const layer=document.createElementNS('http://www.w3.org/2000/svg','image');
      layer.setAttribute('width',w);layer.setAttribute('height',h);layer.setAttribute('preserveAspectRatio','none');
      layer.addEventListener('load',()=>{
        layer.classList.add('mqm-satellite');
        el.querySelector('small').textContent='Satellitt · Esri World Imagery';
      },{once:true,signal});
      layer.addEventListener('error',()=>layer.remove(),{once:true,signal});
      layer.setAttribute('href',url);
      el.querySelector('g').append(layer);
    }
  } catch {
    await flatCountry(el,q,name,signal);
  }
}

async function identify(ctx,el) {
  const {question:q,countries,draft,save,signal,escape,submit}=ctx;
  const target=countries[q.index].country;
  const limit=6;
  const attempts=Array.isArray(draft)?draft.filter(n=>Object.hasOwn(anchors,n)).slice(0,limit):[];
  let locked=false;
  el.innerHTML=heading('Hvilket land ser du?')+
    `<div class="mqm-layout"><div class="mqm-art mqm-terrain"></div>
      <div class="mqm-side">${countryForm}<div class="mqm-history" aria-live="polite"></div></div>
    </div>`;
  const art=el.querySelector('.mqm-art'), form=el.querySelector('form');
  const input=form.querySelector('input'), history=el.querySelector('.mqm-history');
  form.querySelector('button').disabled=true;
  input.disabled=true;
  function paint(finished=false) {
    el.querySelector('.mqm-heading span').textContent=finished?'':Math.max(0,limit-attempts.length)+' forsøk igjen';
    history.innerHTML=attempts.slice().reverse().map(n=>
      `<div class="${n===target?'mqm-hit':''}"><strong>${escape(n)}</strong>${
        n===target?'<b>✓</b>':distanceHint(n,target)}</div>`
    ).join('');
  }
  paint();
  await worldle(art,q,target,signal);
  if(signal.aborted)return;
  locked=resumeFinal(ctx,attempts,target,limit);
  input.disabled=locked;form.querySelector('button').disabled=locked;
  countryPicker(ctx,form,attempts,name=>{
    if(locked || attempts.length>=limit)return;
    attempts.push(name);
    save(attempts.slice());
    if(name===target||attempts.length===limit){
      locked=true;
      input.disabled=true;
      form.querySelector('button').disabled=true;
      submit(attempts.slice());
    }else{
      paint();
      input.focus();
    }
  });
  if(matchMedia('(pointer:fine)').matches && document.activeElement===document.body) input.focus({preventScroll:true});
  return ()=>{
    locked=true;
    flagLocked(el);
    paint(true);
    form.hidden=true;
  };
}

export async function render(ctx) {
  const {mode,root,signal}=ctx;
  if(mode==='kart' && ctx.question.physical){
    const physical=await import('./physical.js?v=5');
    if(!signal.aborted)return physical.render(ctx,{viewport,zoomControl,kartPicks,mapHeading});
    return;
  }
  const el=document.createElement('div');
  el.className='mqm';
  root.replaceChildren(el);
  el.innerHTML='<div class="mqm-loading" role="status">Laster kart …</div>';
  if(!['kart','mapwiz','worldle'].includes(mode))throw Error('invalid_config');
  const show=mode==='kart'?kart:mode==='mapwiz'?mapwiz:identify;
  return show(ctx,el);
}
