// The globe owns projection and camera input. The quiz only receives taps on land or sea.
import {greatCircle} from '../../assets/geography/globe-quiz/game.js?v=c0abf9128cfd';
import {startGame} from '../../assets/geography/globe-quiz/online.js?v=g41-446f283c';
import {angle,turn} from '../../assets/geography/physical-globe/camera.js?v=g50';
import {topicFor} from '../../assets/geography/globe-quiz/practice.js?v=7ea1250f7a71';
const categoryNames = {
  historical:'Historisk navn', states:'Delstat i USA', flags:'Flagg', countries:'Land', capitals:'Hovedstad', cities:'By', rivers:'Elv',
  mountains:'Fjell', ranges:'Fjellkjede', deserts:'Ørken', lakes:'Innsjø',
  islands:'Øy', regions:'Område', seas:'Havområde', straits:'Sund eller kanal',
  landmarks:'Landemerke', nature:'Natursted', 'place:Norge':'Sted'
};
function categoryFor(target) {
  if (target.categoryLabel) return target.categoryLabel;
  if (target.name==='Glomma') return 'Elv';
  if (['Jylland','Krim','Kamtsjatkahalvøya'].includes(target.name)) return 'Halvøy';
  if (['Færøyene','Kanariøyene','Aleutene','Bermuda'].includes(target.name)) return 'Øygruppe';
  if (['Nordøstpassasjen','Nordvestpassasjen','Drakepassasjen'].includes(target.name)) return 'Passasje';
  if (target.name.startsWith('Kapp ')) return 'Kapp';
  if (target.name==='Bikiniatollen') return 'Atoll';
  return categoryNames[target.category] || 'Sted';
}
const km = n => n.toLocaleString('nb-NO', {maximumFractionDigits:n < 100 ? 1 : 0});

function draggable(panel, onMove) {
  const head = panel.querySelector('header');
  const credit = panel.parentElement.querySelector('.globe-attribution');
  let drag, position;
  function place() {
    if (!position || panel.hidden) return;
    const parent = panel.parentElement;
    const clamp = (value,size) => Math.max(6,Math.min(size-6,value));
    panel.style.left = clamp(position.x, parent.clientWidth-panel.offsetWidth)+'px';
    panel.style.top = clamp(position.y, parent.clientHeight-panel.offsetHeight-(credit?.offsetHeight||0))+'px';
  }
  head.addEventListener('pointerdown',e => {
    if (e.button !== 0 || e.target.closest('button') || drag) return;
    drag = {id:e.pointerId, x:e.clientX-panel.offsetLeft, y:e.clientY-panel.offsetTop};
    head.setPointerCapture(e.pointerId);
    e.preventDefault();
  });
  head.addEventListener('pointermove',e => {
    if (drag?.id !== e.pointerId) return;
    position = {x:e.clientX-drag.x, y:e.clientY-drag.y};
    place();
  });
  head.addEventListener('lostpointercapture',() => {drag=null;onMove();});
  const resize = new ResizeObserver(place);
  resize.observe(panel.parentElement);
  resize.observe(panel);
  return place;
}

// The tooltip is a sibling, so hovering never shifts the panel or its buttons.
function tooltip(home,panel) {
  const tip=document.createElement('div');
  tip.id='eq-help';
  tip.setAttribute('role','tooltip');
  tip.hidden=true;
  home.append(tip);
  let trigger;
  function hide() {
    trigger?.removeAttribute('aria-describedby');
    trigger=null;
    tip.hidden=true;
  }
  function bind(el,content) {
    function show() {
      hide();
      trigger=el;
      el.setAttribute('aria-describedby',tip.id);
      tip.textContent=content();
      tip.hidden=false;
      const x=panel.offsetLeft, y=panel.offsetTop, w=tip.offsetWidth, h=tip.offsetHeight;
      const below=y+panel.offsetHeight+6;
      const top=below+h<=home.clientHeight-5 ? below : y-h-6;
      tip.style.left=Math.max(5,Math.min(home.clientWidth-w-5,x+panel.offsetWidth-w))+'px';
      tip.style.top=Math.max(5,Math.min(home.clientHeight-h-5,top))+'px';
    }
    el.addEventListener('pointerenter',e=>{if (e.pointerType!=='touch') show();});
    el.addEventListener('pointerleave',e=>{if (e.pointerType!=='touch' && trigger===el) hide();});
    el.addEventListener('focus',()=>{if (el.matches(':focus-visible')) show();});
    el.addEventListener('blur',()=>{if (trigger===el) hide();});
    el.addEventListener('click',e=>{
      if (e.pointerType==='touch') trigger===el ? hide() : show();
      else if (!e.detail) show();
    });
  }
  home.addEventListener('pointerdown',e=>{if (!trigger?.contains(e.target)) hide();},true);
  window.addEventListener('resize',hide);
  return {bind,hide,get visible(){return !tip.hidden;}};
}

// The score already exists with an empty name. Write edits in order, including
// clearing a name. No other player receives the capability to change this row.
function editName(cell,game,initial) {
  const input=document.createElement('input');
  input.maxLength=20;
  input.autocomplete='off';
  input.spellcheck=false;
  input.value=initial;
  input.setAttribute('aria-label','Navn på poenglisten (valgfritt)');
  const status=document.createElement('small');
  status.setAttribute('role','status');
  cell.append(input);
  cell.closest('table').after(status);
  let saved=initial, timer, saving=false;
  async function save() {
    clearTimeout(timer);
    const text=input.value.trim();
    if (saving || text===saved) return;
    saving=true;
    try {
      const {name}=await game.saveName(text);
      saved=name;
      if (input.value.trim()===text && document.activeElement!==input) input.value=name;
      status.textContent='';
    } catch (error) {
      status.textContent=error.status===400?'Velg et annet navn.':'Navnet ble ikke lagret. Trykk Enter for å prøve igjen.';
    } finally {
      saving=false;
      if (input.value.trim()!==text) save();
    }
  }
  input.addEventListener('input',()=>{
    clearTimeout(timer);
    status.textContent='';
    timer=setTimeout(save,700);
  });
  input.addEventListener('keydown',e=>{
    if (e.key==='Enter' && !e.isComposing) {e.preventDefault();input.blur();}
  });
  input.addEventListener('blur',save);
  input.focus({preventScroll:true});
  return save;
}

// Point along the route at the viewport edge, or over the horizon. If the
// whole route has left the view, use the bearing from the centre of the globe.
function guide(arrow, exit, target, radius, cx, cy) {
  const {x,y,dx,dy} = exit ?? {x:0,y:0,dx:target.x,dy:target.y};
  const angle = Math.atan2(dy,dx), u = Math.cos(angle), v = Math.sin(angle);
  const edge = (limit,origin,direction) => Math.abs(direction)<1e-8 ? Infinity
    : (limit-12-Math.sign(direction)*origin)/Math.abs(direction);
  const distance = Math.min(radius-9,edge(cx,x,u),edge(cy,y,v));
  arrow.setAttribute('transform',`translate(${cx+x+distance*u} ${cy+y+distance*v}) rotate(${angle*180/Math.PI})`);
}

// How close «Se stedet» goes. Landscapes need more room than a town.
const scales={countries:6,flags:6,regions:6,states:9,ranges:7,deserts:5,seas:4.5,rivers:8,nature:9,oldnames:8,
  straits:22,lakes:22,islands:24,borders:16,mountains:110,landmarks:300,sport:300};
export const closeUp=target=>scales[target.category]??(topicFor(target)==='regions'?18:120);

// The zoom to start a question from. Close-ups glide out to this level, so the
// next place is never searched for through a keyhole. It depends only on places
// already asked: about a continent wide, and closer when all of them were near
// each other, as in a round about Europe. Tested against other rules in
// docs/geography-globe.md.
export function restZoom(places){
  if(places.length<4)return 1.8;
  let widest=0;
  for(const a of places)for(const b of places)widest=Math.max(widest,angle(a,b));
  return Math.max(1.8,Math.min(5,1.15/Math.sin(Math.max(.15,Math.min(Math.PI,widest)/2))));
}
// Leave the camera alone when it is already near that level.
const slack=1.6;

// Is a point on the front of the globe and clear of the panels?
export function inView([a,b,c],{lat,lon,radius,width,height,blocked=[]},pad=26){
  const forward=a*Math.cos(lon)+b*Math.sin(lon);
  if(forward*Math.cos(lat)+c*Math.sin(lat)<.22)return false;
  const x=width/2+radius*(b*Math.cos(lon)-a*Math.sin(lon)),y=height/2+radius*(forward*Math.sin(lat)-c*Math.cos(lat));
  return x>pad&&x<width-pad&&y>pad&&y<height-pad&&
    !blocked.some(r=>x>r.left-pad&&x<r.right+pad&&y>r.top-pad&&y<r.bottom+pad);
}

// Where to look to see both the guess and the place. A long route bends over
// the pole, but looking down on the pole would turn the next map upside down.
// Stay further south (or north) when both ends still fit.
export function overview(guess,target,result,view,zoom){
  if(Math.abs(result.lat)>55){
    const lat=Math.sign(result.lat)*55,middle=guess.lon+turn(target.lon-guess.lon)/2;
    for(const aside of [0,12,-12,24,-24,36,-36]){ // clear of the result card
      const lon=turn(middle+aside),upright={...view,lat:lat*Math.PI/180,lon:lon*Math.PI/180};
      if(inView(result.points[0],upright)&&inView(result.points.at(-1),upright))return {lat,lon,zoom};
    }
  }
  return {lat:result.lat,lon:result.lon,zoom};
}

export function createQuiz(home, globe) {
  const start = home.querySelector('#earth-quiz-start');
  const panel = document.createElement('aside');
  panel.id = 'earth-quiz';
  panel.hidden = true;
  panel.setAttribute('aria-label','Geografiquiz');
  panel.innerHTML = `
    <header>
      <svg class="eq-handle" width="10" height="14" aria-hidden="true" viewBox="0 0 10 14" fill="currentColor">
        <circle cx="2" cy="2" r="1.25"/><circle cx="7" cy="2" r="1.25"/>
        <circle cx="2" cy="7" r="1.25"/><circle cx="7" cy="7" r="1.25"/>
        <circle cx="2" cy="12" r="1.25"/><circle cx="7" cy="12" r="1.25"/>
      </svg>
      <span class="eq-category"></span>
      <button class="eq-info" type="button" aria-label="Slik spiller du">
        <svg width="16" height="16" aria-hidden="true" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round">
          <circle cx="10" cy="10" r="8"/><path d="M10 9v5m0-8v.1"/>
        </svg>
      </button>
      <button class="eq-close" type="button" title="Lukk quiz" aria-label="Lukk quiz">
        <svg width="16" height="16" aria-hidden="true" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><path d="m5 5 10 10M5 15 15 5"/></svg>
      </button>
    </header>
    <div aria-live="polite" aria-atomic="true" class="eq-body"></div>
    <button class="eq-next" type="button" hidden>Neste <span aria-hidden="true">→</span></button>
    <button class="eq-finish" type="button" hidden>Avslutt og high-score</button>`;
  const route = document.createElementNS('http://www.w3.org/2000/svg','svg');
  route.setAttribute('class','earth-route');
  route.setAttribute('aria-hidden','true');
  route.innerHTML = `<path stroke="#132f36" stroke-width="3.8"/><path stroke="white" stroke-width="2"/>
    <circle r="5.5" fill="#d34a36" stroke="white" stroke-width="2"/>
    <g stroke="white" stroke-width="2"><circle r="8" fill="#097751"/><circle r="2.5" fill="white" stroke="none"/></g>
    <polygon points="-7,-6 8,0 -7,6 -4,0" fill="#097751" stroke="white" stroke-width="1.8"/>`;
  home.append(route,panel);
  let waitingForView=null;
  const placePanel=draggable(panel,()=>{if(waitingForView)globe.hold();});
  const find = s => panel.querySelector(s);
  const category = find('.eq-category'), body = find('.eq-body'), info = find('.eq-info');
  const next=find('.eq-next'), finish=find('.eq-finish'), tip=tooltip(home,panel);
  let asked=[];
  let count, sum, target, result, game, ended, retry, save, round=0, withBorders=false, practice=false;
  function useBorders() {
    if (panel.hidden || ended || practice || withBorders) return;
    withBorders=true;
    game?.useBorders();
  }
  tip.bind(info,()=>'Sikt mot midten av området. For elver velger du punktet halvveis langs løpet. For flagg velger du midten av landet.');
  // Remember each step separately, including when a player closes the quiz before answering.
  const seen = new Set();
  function guideOnce(step, text) {
    const key='onlyfag:globus:tips:'+step;
    if (seen.has(step)) return;
    seen.add(step);
    try {
      if (localStorage.getItem(key)==='1') return;
      localStorage.setItem(key,'1');
    } catch { /* A private browser can still remember the tips for this page. */ }
    const note=document.createElement('small');
    note.className='eq-intro';
    note.textContent=text;
    body.append(note);
  }
  function wait(message) {
    waitingForView=null;
    tip.hide();
    next.hidden=true;
    retry=null;
    body.innerHTML='<small></small>';
    body.firstElementChild.textContent=message;
  }
  function failed(again) {
    wait('Ingen kontakt. Prøv igjen.');
    retry=again;
    next.hidden=false;
    next.textContent='Prøv igjen';
  }
  // A game starts at its first playable question. Filters can replace the
  // session mid-round, and a visible-only game may have to wait for a view.
  let started=false;
  function firstQuestion() {
    if(started)return;
    started=true;
    globe.started?.();
  }
  function question() {
    // «Kun synlig kartutsnitt» asks inside the player's own view, so return to it.
    // Otherwise glide out from a close-up, straight away and in the same direction.
    if (result) {
      if (!game.visibleOnly) globe.rest(restZoom(asked),slack);
      else {globe.hold();if (globe.away) globe.restore();}
    }
    result=null;
    route.style.display='none';
    tip.hide();
    if(game.visibleOnly){
      // The previous result panel is taller than the next question. Start
      // from a compact card and check again once the real prompt is laid out.
      wait('');
      category.textContent='Quiz';
      placePanel();
      const view=globe.view();
      target=game.pick(view);
      while(target){
        renderTarget();
        placePanel();
        const actual=globe.view();
        if(game.isVisible(target,actual))return firstQuestion();
        // Exclude every failed card footprint. This also bounds retries for
        // very small views, where there may only be one candidate.
        view.blocked.push(...actual.blocked);
        target=game.pick(view);
      }
      home.classList.remove('eq-guessing');
      category.textContent='Quiz';
      wait('Flytt kartet eller zoom ut.');
      placePanel();
      waitingForView=JSON.stringify(globe.view());
      globe.focus();
      return;
    }
    target=game.pick();
    if (!target) {
      wait('Henter steder …');
      const current=game;
      game.refill().then(()=>{
        if (game===current && !ended) question();
      }).catch(()=>{
        if (game===current && !ended) failed(question);
      });
      return;
    }
    renderTarget();
    firstQuestion();
  }
  function renderTarget() {
    next.textContent='Neste →';
    category.textContent = categoryFor(target);
    if (target.flag) {
      const img = new Image();
      img.alt = 'Finn landet som har dette flagget';
      img.onerror = () => {
        if (!img.isConnected) return;
        category.textContent=categoryNames.countries;
        img.replaceWith(document.createTextNode(target.name));
      };
      img.src = target.flag;
      body.replaceChildren(img);
    } else body.textContent=target.name;
    next.hidden=true;
    home.classList.add('eq-guessing');
    if (!count) guideOnce('start','Klikk på stedet i kartet.');
    if (game.offline) body.insertAdjacentHTML('beforeend','<small>Frakoblet · uten poengliste</small>');
    globe.focus();
  }
  // A changed filter retires the ranked session immediately, even when a
  // start or refill is in flight. Restoring every option cannot revive it.
  function changePractice(session, message) {
    if (panel.hidden || ended) return;
    round++;
    practice=true;
    game=session;
    target=result=null;
    finish.hidden=true;
    route.style.display='none';
    home.classList.remove('eq-guessing');
    category.textContent='Geografiquiz';
    wait(message);
    if (game) question();
  }
  async function open() {
    if (globe.canStart===false) return;
    save?.();
    save=null;
    const id=++round;
    start.hidden=true;
    panel.hidden=false;
    count=sum=0;
    asked=[];
    started=false;
    target=result=game=null;
    ended=false;
    const local=globe.practice;
    practice=!!local;
    withBorders=!practice && !!globe.borders;
    info.hidden=false;
    finish.hidden=true;
    category.textContent='Geografiquiz';
    wait('Henter steder …');
    globe.begin();
    try {
      const session=local || await startGame(withBorders);
      if (round!==id) return;
      game=session;
      // Also catch a brief toggle while the first questions were in flight.
      if (withBorders) game.useBorders();
      question();
    } catch {
      if (round===id) failed(open);
    }
  }
  function guess(point) {
    if (panel.hidden || !target || ended || result) return;
    result = greatCircle(point,target);
    sum += result.distance;
    count++;
    home.classList.remove('eq-guessing');
    tip.hide();
    game.record(point);
    route.style.display='block';
    category.textContent='Resultat';
    body.innerHTML=`<button type="button" class="eq-place" title="Se stedet"><span></span>
        <svg width="16" height="16" aria-hidden="true" viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><circle cx="7.5" cy="7.5" r="5.75"/><path d="m12 12 4.5 4.5M5 7.5h5m-2.5-2.5v5"/></svg>
      </button>
      <strong><span aria-hidden="true"></span><span class="eq-spoken">${km(result.distance)} km unna</span></strong>
      <p class="eq-fact"></p>
      <div class="eq-stats"><span>Antall <b>${count}</b></span><span>Snitt <b>${km(sum/count)} km</b></span></div>`;
    const place=find('.eq-place'), answer=target;
    place.firstElementChild.textContent=answer.answer||answer.name;
    place.setAttribute('aria-label',(answer.answer||answer.name)+'. Se stedet');
    place.onclick=()=>{globe.visit({lat:answer.lat,lon:answer.lon,zoom:closeUp(answer)});next.focus({preventScroll:true});};
    find('.eq-fact').textContent=answer.description||'';
    find('.eq-fact').hidden=!answer.description;
    grow(result,find('strong span'));
    if (count===1) guideOnce('resultat','Sikt mot midten av området – landet, elva eller fjellkjeden.');
    next.hidden=false;
    finish.hidden=practice || count<=20;
    globe.hold();
    placePanel();
    asked.push({lat:answer.lat,lon:answer.lon});
    if (asked.length>12) asked.shift();
    // Only move when the answer cannot be seen from here. A movement that has to
    // zoom out goes all the way to the level of the next question, so there is
    // one calm movement for each place, not two.
    if (!globe.calm && !inView(result.points.at(-1),globe.view())) {
      const zoom=globe.zoom<=result.fit ? globe.zoom : Math.min(result.fit,game.visibleOnly ? result.fit : slack*restZoom(asked));
      const view=globe.view();
      globe.visit(overview(point,answer,result,{...view,radius:view.radius*zoom/globe.zoom},zoom));
    }
    next.focus({preventScroll:true});
  }
  // Draw the line from the guess towards the place while the kilometres count.
  function grow(current,number) {
    const show=value=>{
      current.grown=value;
      number.textContent=km(current.distance*value)+' km unna';
      globe.redraw();
    };
    if (globe.calm) {show(1);return;}
    const started=performance.now(),length=700+Math.min(900,current.distance/7);
    show(0);
    requestAnimationFrame(function step(now){
      if (result!==current) return;
      const t=Math.max(0,Math.min(1,(now-started)/length));
      show(t===1?1:1-(1-t)**3);
      if (t<1) requestAnimationFrame(step);
    });
  }
  function showBoard(rows) {
    body.innerHTML='<table><thead><tr><th>#</th><th>Navn</th><th>Antall</th><th>Snitt</th></tr></thead><tbody></tbody></table>';
    const table=find('tbody');
    let mine;
    rows.forEach((score,i)=>{
      const row=table.insertRow();
      row.insertCell().textContent=i+1;
      const cell=row.insertCell();
      cell.textContent=score.name;
      row.insertCell().textContent=score.count;
      row.insertCell().textContent=km(score.mean)+' km';
      if (score.mine) {
        row.className='eq-current';
        mine=cell;
      }
    });
    if (mine) {
      const name=mine.textContent;
      mine.textContent='';
      save=editName(mine,game,name);
    } else {
      body.insertAdjacentHTML('beforeend',`<small>Din runde · ${count} svar · ${km(sum/count)} km</small>`);
      next.focus({preventScroll:true});
    }
  }
  async function publish() {
    wait('Henter topp 5 …');
    const current=game;
    try {
      const rows=await game.finish();
      if (current!==game) return;
      next.hidden=false;
      next.textContent='Ny runde';
      showBoard(rows);
    } catch (error) {
      if (current!==game) return;
      if (error.status===401) {
        wait('Runden er utløpt.');
        next.hidden=false;
        next.textContent='Ny runde';
      } else failed(publish);
    }
  }
  function end() {
    if (practice || count<=20 || ended) return;
    ended=true;
    result=target=null;
    route.style.display='none';
    home.classList.remove('eq-guessing');
    tip.hide();
    globe.hold();
    finish.hidden=true;
    if (game.offline) {
      category.textContent='Din runde';
      body.innerHTML=`${km(sum/count)} km i snitt<small>${count} svar · Frakoblet</small>`;
      next.textContent='Ny runde';
      next.hidden=false;
      return;
    }
    info.hidden=true;
    category.textContent='Topp 5';
    publish();
  }
  function close() {
    if (panel.hidden) return;
    if (!practice && count>20 && !ended) {end();return;}
    save?.();
    save=null;
    round++;
    game=target=result=null;
    waitingForView=null;
    tip.hide();
    panel.hidden=true;
    route.style.display='none';
    home.classList.remove('eq-guessing');
    start.hidden=false;
    globe.end();
    start.focus({preventScroll:true});
  }
  window.addEventListener('pagehide',()=>save?.());
  next.onclick=()=>retry ? retry() : ended ? open() : question();
  finish.onclick=end;
  find('.eq-close').onclick=close;
  home.addEventListener('keydown',e=>{
    if (e.key==='Escape' && !panel.hidden) {
      if (tip.visible) tip.hide(); else close();
      e.preventDefault();
    }
  });
  return {
    open, guess, useBorders, changePractice,
    get practice() {return !panel.hidden && practice;},
    get active() {return !panel.hidden;},
    get playing() {return !panel.hidden && !ended;},
    get withBorders() {return !panel.hidden && withBorders;},
    get asking() {return !!target && !result && !ended;},
    // Reproject as the player turns the globe. Never draw through its back.
    draw(lat,lon,radius,cx,cy,settled=true) {
      // Keep a question stable while exploring. Only resume an empty view
      // after the camera has actually moved, never because a map tile arrived.
      if(waitingForView && settled && waitingForView!==JSON.stringify(globe.view()))question();
      if (!result) return;
      const sl=Math.sin(lon), cl=Math.cos(lon), st=Math.sin(lat), ct=Math.cos(lat);
      const [outline,line,marker,correct,arrow]=route.children;
      let path='', drawing=false, last, exit;
      const {points,grown=1}=result, end=grown*(points.length-1), tail=Math.ceil(end);
      const shown=grown===1 ? points : points.slice(0,tail+1);
      if (grown<1 && tail) shown[tail]=points[tail].map((v,i)=>points[tail-1][i]+(v-points[tail-1][i])*(end-tail+1));
      if (grown<1) correct.style.display=arrow.style.display='none';
      shown.forEach(([a,b,c],i) => {
        const forward=a*cl+b*sl, visible=forward*ct+c*st>=-1e-8;
        const x=radius*(b*cl-a*sl), y=radius*(forward*st-c*ct);
        const onScreen=visible && Math.abs(x)<=cx-12 && Math.abs(y)<=cy-12;
        if (onScreen) {
          last={x,y};
          exit=null;
        } else if (last && !exit) {
          exit=visible ? {...last,dx:x-last.x,dy:y-last.y} : {x:0,y:0,dx:last.x,dy:last.y};
        }
        if (visible) path+=(drawing?'L':'M')+(cx+x).toFixed(2)+' '+(cy+y).toFixed(2);
        drawing=visible;
        const pin=i===0?marker:grown===1&&i===points.length-1?correct:null;
        if (pin) {
          pin.style.display=(pin===correct ? onScreen : visible)?'':'none';
          pin.setAttribute('transform',`translate(${cx+x} ${cy+y})`);
          if (pin===correct) {
            arrow.style.display=onScreen?'none':'';
            if (!onScreen) guide(arrow,exit,{x,y},radius,cx,cy);
          }
        }
      });
      outline.setAttribute('d',path);
      line.setAttribute('d',path);
    }
  };
}
