// The globe owns projection and camera input. The quiz only receives taps on land or sea.
const radians = Math.PI / 180;
const storageKey = 'onlyfag.globeQuiz.top5.v1';
const categoryNames = {
  flags:'Flagg', countries:'Land', capitals:'Hovedstad', cities:'By', rivers:'Elv',
  mountains:'Fjell', ranges:'Fjellkjede', deserts:'Ørken', lakes:'Innsjø',
  islands:'Øy', regions:'Område', seas:'Havområde', straits:'Sund eller kanal',
  landmarks:'Landemerke', nature:'Natursted', 'place:Norge':'Sted',
  states:'Delstat i USA', historical:'Historisk navn'
};
function categoryFor(target) {
  if (target.name==='Glomma') return 'Elv';
  if (['Jylland','Krim'].includes(target.name)) return 'Halvøy';
  if (['Færøyene','Kanariøyene'].includes(target.name)) return 'Øygruppe';
  return categoryNames[target.category];
}
const km = n => n.toLocaleString('nb-NO', {maximumFractionDigits:n < 100 ? 1 : 0});

// A diminishing discount: 0% at 20, 7.2% at 50, never more than 12%.
// Always display the actual mean, including rounds outside the top five.
export function rankValue({mean, count}) {
  return mean * (1 - .12 * (1 - 20 / count));
}
function topFive(result) {
  let rows = [], saved = false;
  try {
    const stored = JSON.parse(localStorage.getItem(storageKey));
    if (Array.isArray(stored)) rows = stored.filter(r => Number.isSafeInteger(r?.count) && r.count > 20 &&
      Number.isFinite(r.mean) && r.mean >= 0 && r.mean <= 20016);
  } catch {}
  rows.push(result);
  rows.sort((a,b) => rankValue(a) - rankValue(b) || b.count - a.count);
  rows = rows.slice(0,5);
  try {
    localStorage.setItem(storageKey, JSON.stringify(rows));
    saved = true;
  } catch {}
  return {rows, saved};
}

function vector({lat,lon}) {
  const a = lat*radians, b = lon*radians;
  return [Math.cos(a)*Math.cos(b), Math.cos(a)*Math.sin(b), Math.sin(a)];
}

// Points on a great circle, also well-defined across the date line and near the poles.
export function greatCircle(guess, target) {
  const a = vector(guess), b = vector(target);
  const dot = a.reduce((s,x,i) => s + x*b[i],0);
  let tangent = b.map((x,i) => x - dot*a[i]);
  const length = Math.hypot(...tangent);
  const angle = Math.atan2(length, dot);
  if (length < 1e-12) tangent = [-Math.sin(guess.lon*radians), Math.cos(guess.lon*radians), 0];
  else tangent = tangent.map(x => x / length);
  const at = t => a.map((x,i) => x*Math.cos(t) + tangent[i]*Math.sin(t));
  // Look slightly across the plane of the route. Looking straight at the
  // midpoint would flatten every projected arc to a straight line.
  const normal = [a[1]*tangent[2]-a[2]*tangent[1], a[2]*tangent[0]-a[0]*tangent[2], a[0]*tangent[1]-a[1]*tangent[0]];
  const offset = .32*Math.sin(angle/2)*(normal[2]<0?-1:1);
  const [x,y,z] = at(angle/2).map((value,i) => value+offset*normal[i]);
  const steps = Math.max(2,Math.ceil(angle*64));
  return {
    distance:angle * 6371.0088,
    lat:Math.atan2(z,Math.hypot(x,y)) / radians, lon:Math.atan2(y,x) / radians,
    fit:.89 / Math.max(.01,Math.sin(angle/2)),
    points:Array.from({length:steps+1},(_,i) => at(i*angle/steps))
  };
}

function draggable(panel) {
  const head = panel.querySelector('header');
  let drag, position;
  function place() {
    if (!position || panel.hidden) return;
    const parent = panel.parentElement;
    const clamp = (value,size) => Math.max(6,Math.min(size-6,value));
    panel.style.left = clamp(position.x, parent.clientWidth-panel.offsetWidth)+'px';
    panel.style.top = clamp(position.y, parent.clientHeight-panel.offsetHeight)+'px';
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
  head.addEventListener('lostpointercapture',() => {drag=null;});
  const resize = new ResizeObserver(place);
  resize.observe(panel.parentElement);
  resize.observe(panel);
}

// The ID includes the category. Several rivers, countries and US states share a name.
// Retain the four globe-specific centres documented in build-globe-quiz-targets.cjs.
const centres = {
  'seas|Nordishavet': {lat:90, lon:0},
  'place:Norge|Glomma': {lat:61.055725, lon:11.363465},
  'place:Norge|Sognefjorden': {lat:61.096, lon:6.344},
  'place:Norge|Trondheimsfjorden': {lat:63.583, lon:10.611}
};
export function normalTargets(seed, values, symbols=globalThis.MapSymbols) {
  if (typeof values!=='string' || values.length!==seed.ids.length || /[^012]/.test(values)) values=seed.values;
  const prompts=[], named=[];
  seed.ids.forEach((id,i)=>{
    if (values[i]!=='0') return;
    const [category,name,lat,lon]=JSON.parse(id);
    const target={category,name,lat,lon,...centres[category+'|'+name]};
    // Alaska, Florida and Hawaii retain their old MapWiz IDs for existing games.
    if (category==='states' || (category==='regions' && ['Alaska','Florida'].includes(name)) ||
        (category==='islands' && name==='Hawaii')) {
      target.category='states';
      target.name=name.replace(/^Delstaten /,'');
    }
    if (category==='flags') {
      named.push({category:'countries',name,lat,lon});
      target.flag=symbols?.lookup(name)?.src;
      if (!target.flag) return;
    }
    prompts.push(target);
  });
  return prompts.concat(named);
}

async function roundTargets(seed) {
  // A round keeps its own snapshot. The static seed also works without the JB service.
  const controller=new AbortController();
  const timer=setTimeout(()=>controller.abort(),2300);
  let values;
  try {
    const response=await fetch(new URL('/jb/levels',import.meta.url),{cache:'no-store',signal:controller.signal});
    if (response.ok) values=(await response.json()).values;
  } catch {} finally { clearTimeout(timer); }
  return normalTargets(seed,values);
}

// Mix categories and leave at least ten questions between a flag and its country.
function deck(data, recent) {
  const remaining = data.slice();
  return () => {
    if (!remaining.length) remaining.push(...data);
    const options = remaining.filter(t => !recent.some(r => r.name===t.name));
    // At the end of a deck, borrow a new question to avoid consecutive repeats.
    const different = options.filter(t => t.category !== recent.at(-1)?.category);
    const pool = different.length ? different : options.length ? options : data.filter(t => !recent.some(r => r.name===t.name));
    // A deliberately small Normal pool can run out of distinct names.
    const chosen = pool.length ? pool[Math.floor(Math.random()*pool.length)] :
      data.find(t => t.name!==recent.at(-1)?.name) || data[0];
    const index = remaining.indexOf(chosen);
    if (index>=0) remaining.splice(index,1);
    recent.push(chosen);
    if (recent.length>10) recent.shift();
    return chosen;
  };
}

export async function createQuiz(home, globe) {
  const response = await fetch(new URL('../mapwiz-levels.json',import.meta.url),{cache:'no-cache'});
  if (!response.ok) throw Error('Stedene kunne ikke lastes');
  const seed = await response.json();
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
      <button class="eq-info" type="button" title="Slik spiller du" aria-label="Slik spiller du" aria-expanded="false" aria-controls="eq-help">
        <svg width="16" height="16" aria-hidden="true" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round">
          <circle cx="10" cy="10" r="8"/><path d="M10 9v5m0-8v.1"/>
        </svg>
      </button>
      <button class="eq-close" type="button" title="Lukk quiz" aria-label="Lukk quiz">
        <svg width="16" height="16" aria-hidden="true" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><path d="m5 5 10 10M5 15 15 5"/></svg>
      </button>
    </header>
    <div aria-live="polite" aria-atomic="true" class="eq-body"></div>
    <div id="eq-help" hidden></div>
    <button class="eq-next" type="button" hidden>Neste <span aria-hidden="true">→</span></button>
    <button class="eq-finish" type="button" hidden>Avslutt og high-score</button>`;
  const route = document.createElementNS('http://www.w3.org/2000/svg','svg');
  route.setAttribute('class','earth-route');
  route.setAttribute('aria-hidden','true');
  route.innerHTML = `<path stroke="#132f36" stroke-width="3.8"/><path stroke="white" stroke-width="2"/>
    <circle r="5.5" fill="#d34a36" stroke="white" stroke-width="2"/>
    <g stroke="white" stroke-width="2"><circle r="8" fill="#097751"/><circle r="2.5" fill="white" stroke="none"/></g>`;
  home.append(route,panel);
  draggable(panel);
  const find = s => panel.querySelector(s);
  const category = find('.eq-category'), body = find('.eq-body'), info = find('.eq-info');
  const help = find('#eq-help'), next = find('.eq-next'), finish = find('.eq-finish');
  const recent = [];
  let count, sum, target, result, pick, ended;
  function showHelp(open) {
    help.hidden = !open;
    info.setAttribute('aria-expanded',String(open));
    if (!open) return;
    help.textContent = ended
      ? 'Lavt snitt teller mest. Lange runder får en fordel på 7,2 % ved 50 svar og opptil 12 %. Tabellen viser faktisk snitt.'
      : 'Sikt mot midten av området. For elver velger du punktet halvveis langs løpet. For flagg velger du midten av landet.';
  }
  function question() {
    if (result) globe.resetZoom();
    result = null;
    route.style.display='none';
    target = pick();
    category.textContent = categoryFor(target);
    if (target.flag) {
      const img = new Image();
      img.alt = 'Finn landet som har dette flagget';
      img.onerror = () => {
        if (!img.isConnected) return;
        category.textContent=categoryNames.countries;
        body.textContent=target.name;
      };
      img.src = target.flag;
      body.replaceChildren(img);
    } else body.textContent=target.name;
    next.hidden=true;
    home.classList.add('eq-guessing');
    showHelp(false);
    globe.focus();
  }
  let opening=false;
  async function open() {
    if (opening) return;
    const restarting=!panel.hidden;
    opening=next.disabled=true;
    let data;
    try {
      data=await roundTargets(seed);
    } finally { opening=next.disabled=false; }
    if (home.style.display==='none' || (restarting && panel.hidden)) return;
    start.hidden = true;
    panel.hidden = false;
    count = sum = 0;
    result = null;
    ended = false;
    pick = deck(data, recent);
    next.textContent='Neste →';
    finish.hidden = true;
    globe.begin();
    if (!data.length) {
      ended=true;
      category.textContent='MapWiz';
      body.textContent='Ingen oppgaver på Normal. Prøv igjen senere.';
      next.textContent='Prøv igjen';
      next.hidden=false;
      return;
    }
    question();
  }
  function guess(point) {
    if (panel.hidden || ended || result) return;
    result = greatCircle(point,target);
    sum += result.distance;
    count++;
    home.classList.remove('eq-guessing');
    showHelp(false);
    route.style.display='block';
    category.textContent='Resultat';
    body.innerHTML=`<div class="eq-place"></div>
      <strong>${km(result.distance)} km unna</strong>
      <div class="eq-stats"><span>Antall <b>${count}</b></span><span>Snitt <b>${km(sum/count)} km</b></span></div>`;
    find('.eq-place').textContent=target.name;
    next.hidden=false;
    finish.hidden=count<=20;
    globe.reveal(result);
    next.focus({preventScroll:true});
  }
  function end() {
    if (count<=20 || ended) return;
    ended=true;
    result=null;
    route.style.display='none';
    home.classList.remove('eq-guessing');
    showHelp(false);
    const score={mean:sum/count,count};
    const {rows,saved} = topFive(score);
    category.textContent='Topp 5';
    body.innerHTML=`<table><thead><tr><th>#</th><th>Antall</th><th>Snitt</th></tr></thead>
      <tbody>${rows.map((r,i) => `<tr${r===score?' class="eq-current"':''}><td>${i+1}</td><td>${r.count}</td><td>${km(r.mean)} km</td></tr>`).join('')}</tbody></table>
      ${rows.includes(score)?'':`<small>Din runde · ${count} svar · ${km(score.mean)} km</small>`}
      <small>${saved?'Lagret i denne nettleseren':'Kunne ikke lagre i nettleseren'}</small>`;
    finish.hidden=true;
    next.hidden=false;
    next.textContent='Ny runde';
    next.focus({preventScroll:true});
    globe.resetZoom();
  }
  function close() {
    if (panel.hidden) return;
    if (count>20 && !ended) {end();return;}
    result=null;
    panel.hidden=true;
    route.style.display='none';
    home.classList.remove('eq-guessing');
    start.hidden=false;
    globe.end();
    start.focus({preventScroll:true});
  }
  next.onclick=() => ended ? open() : question();
  info.onclick=() => showHelp(help.hidden);
  finish.onclick=end;
  find('.eq-close').onclick=close;
  home.addEventListener('keydown',e => {
    if (e.key==='Escape' && !panel.hidden) {
      if (!help.hidden) showHelp(false); else close();
      e.preventDefault();
    }
  });
  return {
    open, guess,
    get active() {return !panel.hidden;},
    get asking() {return !panel.hidden && !result && !ended;},
    // Reproject as the player turns the globe. Never draw through its back.
    draw(lat,lon,radius,cx,cy) {
      if (!result) return;
      const sl=Math.sin(lon), cl=Math.cos(lon), st=Math.sin(lat), ct=Math.cos(lat);
      const [, , marker, correct]=route.children;
      let path='', drawing=false;
      result.points.forEach(([a,b,c],i) => {
        const forward=a*cl+b*sl, visible=forward*ct+c*st>=-1e-8;
        const x=(cx+radius*(b*cl-a*sl)).toFixed(2), y=(cy-radius*(c*ct-forward*st)).toFixed(2);
        if (visible) path+=(drawing?'L':'M')+x+' '+y;
        drawing=visible;
        const pin=i===0?marker:i===result.points.length-1?correct:null;
        if (pin) {
          pin.style.display=visible?'':'none';
          pin.setAttribute('transform',`translate(${x} ${y})`);
        }
      });
      for (const line of route.querySelectorAll('path')) line.setAttribute('d',path);
    }
  };
}
