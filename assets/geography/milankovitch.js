/* Solar longitudes in the data are measured from the northern spring equinox.
   Positive time is in thousands of years after 1950. */
(() => {
  'use strict';
  const byId = id => document.getElementById(id);
  const radians = Math.PI / 180;
  const year = 365.2422;
  const solarConstant = 1361;
  const dataURL = new URL('../astronomy-prototypes/milankovitch-data-e5cbf41c741b.json', document.currentScript.src);
  const temperatureURL = new URL('milankovitch-temperature.json', document.currentScript.src);
  const number = [0, 1, 2, 3].map(digits => new Intl.NumberFormat('nb-NO', {
    minimumFractionDigits: digits, maximumFractionDigits: digits
  }));
  const fmt = (n, digits = 0) => number[digits].format(n);
  const clamp = (v, min, max) => Math.min(max, Math.max(min, v));
  const wrap = n => ((n % 360) + 360) % 360;
  const mechanisms = {
    eccentricity: {title:'Eksentrisitet', period:'Omtrent 100 000 og 405 000 år', copy:'Jordbanen veksler mellom mer og mindre oval. I en mer oval bane varierer avstanden til sola mer gjennom året.', key:'e', digits:3, unit:'', ticks:[0, .03, .06], tickDigits:2},
    tilt: {title:'Aksehelning', period:'Omtrent 41 000 år', copy:'Når jordaksen heller mer, står sola høyere og dagen varer lenger om sommeren langt mot nord. Da får snø og is mer energi til smelting.', key:'tilt', digits:2, unit:'°', ticks:[22, 23.5, 25], tickDigits:1},
    combined: {title:'Samlet effekt', period:'Solenergi og istider', copy:'Baneform, helning og presesjon styrer sommersola ved 65° N. Svake somre gir mindre snøsmelting. Is, hav og drivhusgasser kan forsterke og forsinke klimaets respons.'},
    precession: {title:'Presesjonsindeks', period:'Omtrent 19 000–23 000 år', copy:'Jordaksens retning og jordbanen dreier langsomt. Over tid flyttes jordas nærmeste passering av sola fra én årstid til en annen.', key:'precession', digits:3, unit:'', ticks:[-.06,0,.06], tickDigits:2}
  };
  const effects = {
    solstice: {title:'Sommersol ved 65° N', unit:'W/m²', digits:0, ticks:[400,500,600], note:'Døgnmiddel ved nordlig sommersolverv, øverst i atmosfæren.'},
    temperature: {title:'Temperaturavvik · Dome C i Antarktis', unit:'°C', digits:1, ticks:[-10,-5,0,5], note:'Rekonstruert lokal temperatur i Antarktis.'},
    summer: {title:'Sommerenergi ved 65° N', unit:'MJ/m²', digits:0, ticks:[3600,4200,4800], note:'Samlet solenergi fra 1. mai til 31. august, regnet fra vårjevndøgn 20. mars.'},
    global: {title:'Globalt årsmiddel', unit:'W/m²', digits:2, ticks:[340.2,340.5,340.8], tickDigits:1, note:'Gjennomsnittlig solinnstråling til hele jorda over året. Den forstørrede verdiaksen viser de små utslagene.'},
    proxy: {title:'LR04 · oksygenisotoper', unit:'‰', digits:2, ticks:[3,4,5], note:'Målt δ¹⁸O i 57 havbunnskjerner. Høyere verdier tyder på mer is på land og/eller kaldere dyphav. Serien slutter i 1950.'},
    ice: {title:'Forenklet ismodell', unit:'', digits:2, ticks:[-1,0,1], note:'I denne modellen bygger svake somre opp is, mens sterke somre smelter den. Responstiden er 15 000 år for vekst og 9 000 år for smelting.'}
  };
  const windows = {standard:[-250,50],long:[-800,0],future:[0,100]};
  const state = {time:0,mechanism:'eccentricity',comparison:'solstice',period:'standard',playing:false,trueShape:false,glacial:false,combinedGlacial:true,extra:'',speed:4};
  const scene = window.createMilankovitchScene(byId('mil-diagram'));
  const sceneNotes = {
    eccentricity:'I tegningen er eksentrisiteten ganget med ti.',
    tilt:'I tegningen er avviket fra dagens helning (23,44°) ganget med åtte.',
    combined:'I tegningen er eksentrisiteten ganget med ti og avviket fra dagens helning ganget med åtte. Innstrålingen beregnes med de faktiske baneparametrene.',
    precession:'Presesjonsindeksen er e · sin(ϖ), der ϖ er solas lengde ved perihel. Positiv verdi betyr nærmere sol i nordlig sommer.'
  };
  let orbit = [], proxy = [], series = [], optionalSeries = false;
  let charts = [], frame = 0, previousTime = 0, lastDraw = 0;
  const plotCache = new Map();
  let temperature = [], temperatureLoading = true, temperatureFailed = false, timeChosen = false, visitedCombined = false;
  const isCombined = () => state.mechanism==='combined';
  const showBands = () => isCombined() ? state.combinedGlacial : state.glacial;

  function parameters(time) {
    if (!orbit.length) return {e:.016724,tilt:23.446,perihelion:282.04};
    const position = clamp(time + 800, 0, orbit.length - 1);
    const i = Math.min(Math.floor(position), orbit.length - 2);
    const a = orbit[i], b = orbit[i + 1], f = position - i;
    return {e:a[1]+f*(b[1]-a[1]), tilt:a[3]+f*(b[3]-a[3]), perihelion:wrap(a[2]+f*(wrap(b[2]-a[2]+180)-180))};
  }
  function observationAt(rows,t) {
    if (!rows.length || t < rows[0][0] || t > rows.at(-1)[0]) return null;
    let lo=0, hi=rows.length-1;
    while (hi-lo>1) {
      const mid=(lo+hi)>>1;
      if (rows[mid][0]<=t) lo=mid; else hi=mid;
    }
    const a=rows[lo], b=rows[hi];
    return a[1]+(b[1]-a[1])*(t-a[0])/(b[0]-a[0]);
  }
  // Daily mean at the top of the atmosphere, integrated over one rotation at 65° N.
  function daily65(p, longitude) {
    const lat = 65 * radians;
    const declination = Math.asin(Math.sin(p.tilt*radians) * Math.sin(longitude));
    const H = Math.acos(clamp(-Math.tan(lat)*Math.tan(declination),-1,1));
    const r = (1-p.e*p.e) / (1+p.e*Math.cos(longitude-p.perihelion*radians));
    return solarConstant / (Math.PI*r*r) * (H*Math.sin(lat)*Math.sin(declination)+Math.cos(lat)*Math.cos(declination)*Math.sin(H));
  }
  function summerEnergy(p) {
    const peri = p.perihelion*radians, e = p.e, k = Math.sqrt((1+e)/(1-e));
    const springE = 2*Math.atan2(Math.sin(-peri/2), k*Math.cos(-peri/2));
    const springMean = springE-e*Math.sin(springE);
    let total = 0;
    // Non-leap year anchored at spring equinox. Kepler's equation preserves seasonal duration.
    for (let day=121; day<=243; day++) {
      const M = springMean + 2*Math.PI*(day-79)/year;
      let E = M;
      for (let j=0; j<3; j++) E -= (E-e*Math.sin(E)-M)/(1-e*Math.cos(E));
      const longitude = 2*Math.atan2(k*Math.sin(E/2),Math.cos(E/2)) + peri;
      total += daily65(p,longitude)*.0864;
    }
    return total;
  }
  function valuesAt(t) {
    const p = parameters(t);
    return {...p, t, precession:p.e*Math.sin(p.perihelion*radians), solstice:daily65(p,Math.PI/2),
      global:solarConstant/(4*Math.sqrt(1-p.e*p.e)), proxy:observationAt(proxy,t)};
  }
  function prepareOptionalSeries() {
    if (optionalSeries) return;
    for (const row of series) row.summer = summerEnergy(row);
    const history = series.filter(row => row.t <= 0);
    const mean = history.reduce((sum,row) => sum+row.summer,0) / history.length;
    let ice = 0;
    for (const row of series) {
      const target = clamp((mean-row.summer)/250,-1,1);
      const responseYears = target > ice ? 15 : 9; // millennia
      ice += (target-ice)*(1-Math.exp(-1/responseYears));
      row.ice = ice;
    }
    optionalSeries = true;
  }
  function currentValues() {
    const row = valuesAt(state.time);
    if (isCombined()) row.temperature = observationAt(temperature,state.time);
    if (optionalSeries) {
      row.summer = summerEnergy(row);
      const i = Math.min(series.length-2,Math.floor(state.time+800));
      row.ice = series[i].ice+(series[i+1].ice-series[i].ice)*(state.time-series[i].t);
    }
    return row;
  }
  function timeLabel(t) {
    const years = Math.abs(Math.round(t*1000));
    return years ? fmt(years)+' år '+(t < 0 ? 'før' : 'etter')+' 1950' : '1950';
  }
  function tickLabel(t) {return t>0?'+'+fmt(t):fmt(t);}
  function displayValue(id, value, config) {
    const output = byId(id);
    if (value == null) {
      let label='Ingen data';
      if (config===effects.temperature && temperatureLoading) label='Laster …';
      if (config===effects.temperature && temperatureFailed) label='Kunne ikke lastes';
      output.textContent=label; return;
    }
    output.innerHTML = (config===effects.temperature && value>0 ? '+' : '') + fmt(value,config.digits) + (config.unit ? (config.unit==='°' ? '°' : ' <small>'+config.unit+'</small>') : '');
  }
  function plotRow(id,key,config,axis) {
    const svg=byId(id+'-plot'), row=byId(id+'-row');
    byId(id+'-title').textContent = config.title;
    row.hidden=false;
    row.classList.toggle('energy',['solstice','summer','global'].includes(key));
    row.classList.toggle('temperature',key==='temperature');
    row.classList.toggle('proxy',['proxy','ice'].includes(key));
    svg.classList.toggle('has-x-axis',axis);
    const width = Math.max(170,Math.round(svg.getBoundingClientRect().width));
    const height = Math.round(svg.getBoundingClientRect().height);
    const [start,end] = windows[state.period], left = 39, right = width-9, top = 8, bottom = height-(axis?22:8);
    let rows = series.slice(start+800,end+801);
    if (key==='temperature') {
      // Preserve the irregularly spaced ice-core samples, including near the youngest end.
      rows=temperature.filter(([t])=>t>start&&t<end).map(([t,value])=>({t,temperature:value}));
      rows.unshift({t:start,temperature:observationAt(temperature,start)});
      rows.push({t:end,temperature:observationAt(temperature,end)});
    }
    // Include all observed values, even when a chosen time window exceeds the usual tick range.
    const ticks = config.ticks, low = Math.min(ticks[0],...rows.map(row => row[key]??Infinity)), high = Math.max(ticks.at(-1),...rows.map(row => row[key]??-Infinity));
    const x = t => left+(t-start)/(end-start)*(right-left);
    const inverted = isCombined() && key==='proxy';
    const y = v => inverted ? top+(v-low)/(high-low)*(bottom-top) : bottom-(v-low)/(high-low)*(bottom-top);
    let markup = '<desc>Kurve for '+config.title+' fra '+timeLabel(start)+' til '+timeLabel(end)+'.</desc>';
    if (showBands() && (isCombined() || ['ice','proxy'].includes(key))) {
      for (const [a,b] of [[-250,-243],[-191,-130],[-115,-11.7]]) {
        const x0 = x(clamp(a,start,end)), x1 = x(clamp(b,start,end));
        if (x0<x1) markup += '<rect class="band" x="'+x0+'" y="'+top+'" width="'+(x1-x0)+'" height="'+(bottom-top)+'"/>';
      }
    }
    for (const v of ticks) {
      const yy = y(v);
      markup += '<path class="grid" d="M'+left+' '+yy+'H'+right+'"/><text x="'+(left-7)+'" y="'+(yy+3.6)+'" text-anchor="end">'+fmt(v,config.tickDigits||0)+'</text>';
    }
    if (start < 0 && end > 0) markup += '<path class="grid baseline" d="M'+x(0)+' '+top+'V'+bottom+'"/>';
    if (axis) {
      const step = state.period==='long'?(width>510?100:200):state.period==='future'?(width>510?10:25):(width>510?50:100);
      const marks = state.period==='standard' && width<345 ? [start,-125,0,end] : [start,...Array.from({length:Math.floor((end-start)/step)+2},(_,i)=>Math.ceil(start/step)*step+i*step).filter(t=>t>start&&t<end),end];
      for (const t of marks) {
        const anchor=t===start?'start':t===end?'end':'middle';
        markup += '<text x="'+x(t)+'" y="'+(height-5)+'" text-anchor="'+anchor+'">'+tickLabel(t)+'</text>';
      }
    }
    const cacheKey = [key,start,end,width,bottom,low,high,inverted].join('/');
    let path = plotCache.get(cacheKey);
    if (!path) {
      let pen = false; path = '';
      for (const row of rows) {
        if (row[key] == null) {pen=false; continue;}
        path += (pen?'L':'M')+x(row.t).toFixed(2)+','+y(row[key]).toFixed(2);
        pen = true;
      }
      if (plotCache.size>24) plotCache.clear();
      plotCache.set(cacheKey,path);
    }
    svg.setAttribute('viewBox','0 0 '+width+' '+height);
    svg.innerHTML = markup+'<path class="curve" d="'+path+'"/><path class="cursor" d="M0 '+top+'V'+bottom+'"/><circle class="dot" r="3.8"/>';
    return {id, svg, key, config, x, y, left, right, cursor:svg.querySelector('.cursor'), dot:svg.querySelector('.dot')};
  }
  function rebuildPlots() {
    if (!series.length) return;
    const combined=isCombined(), cycle=mechanisms[state.mechanism], effect=effects[state.comparison];
    const rows=combined
      ? [['orbital','solstice',effects.solstice],['effect','temperature',effects.temperature],['proxy','proxy',effects.proxy]]
      : [['orbital',cycle.key,cycle],['effect',state.comparison,effect]];
    if (combined && state.extra) rows.push(['extra',state.extra,effects[state.extra]]);
    if (rows.some(([,key])=>key==='summer'||key==='ice')) prepareOptionalSeries();
    byId('proxy-row').hidden=!combined;
    byId('extra-row').hidden=!combined || !state.extra;
    byId('glacial-label').hidden=state.period==='future' || (!combined && !['ice','proxy'].includes(state.comparison));
    byId('glacial').checked=showBands();
    byId('band-key').hidden=!combined || !showBands() || state.period==='future';
    byId('graph-explanation').textContent=combined
      ? 'Høye LR04-verdier ligger nederst og tyder på mer is på land eller kaldere dyphav.'+(state.period==='future'?' Klimaarkivene dekker bare fortiden.':'')
      : effect.note;
    charts=rows.map(([id,key,config],i)=>plotRow(id,key,config,i===rows.length-1));
    render();
  }
  function render() {
    const values = currentValues();
    scene.update({...values,mechanism:state.mechanism,playing:state.playing,trueShape:state.trueShape});
    const dateText = timeLabel(state.time);
    byId('time-value').textContent = dateText;
    const slider = byId('time'), [start,end] = windows[state.period];
    slider.value = state.time;
    slider.style.setProperty('--progress',(100*(state.time-start)/(end-start))+'%');
    byId('time').setAttribute('aria-valuetext',dateText);
    if (isCombined()) {
      const t=state.time;
      let phase='Solenergi og istider';
      if (t>=-129 && t<=-116) phase='Forrige mellomistid';
      else if (t>=-26.5 && t<=-19) phase='Siste istidsmaksimum';
      else if (t>=-115 && t< -11.7) phase='Siste istid';
      else if (t>=-11.7 && t<=0) phase='Nåværende mellomistid';
      byId('cycle-period').textContent=phase;
      byId('joint-e').textContent=fmt(values.e,3);
      byId('joint-tilt').textContent=fmt(values.tilt,2)+'°';
      byId('joint-precession').textContent=fmt(values.precession,3);
    } else {
      byId('orbit-reading').textContent = state.mechanism==='precession'
        ? (values.precession>=0?'Nærmest sola i nordlig sommerhalvår.':'Nærmest sola i nordlig vinterhalvår.')
        : (state.mechanism==='tilt'?'Fra normalen til baneplanet.':'0 tilsvarer en sirkelbane.');
    }
    for (const chart of charts) {
      displayValue(chart.id+'-value',values[chart.key],chart.config);
      const x = chart.x(state.time), val = values[chart.key];
      chart.cursor.setAttribute('transform','translate('+x+' 0)');
      chart.dot.style.display = val == null ? 'none' : '';
      if (val != null) {chart.dot.setAttribute('cx',x); chart.dot.setAttribute('cy',chart.y(val));}
    }
  }
  function showMechanism() {
    const key = state.mechanism, cycle = mechanisms[key];
    document.querySelectorAll('[data-mechanism]').forEach(button => {
      button.setAttribute('aria-pressed',String(button.dataset.mechanism===key));
    });
    const combined=isCombined();
    document.querySelector('main').classList.toggle('combined',combined);
    byId('combined-parameters').hidden=!combined;
    byId('orbit-reading').hidden=combined;
    document.querySelector('[for="comparison"]').hidden=combined;
    document.querySelector('[for="combined-extra"]').hidden=!combined;
    const notes = state.trueShape&&key!=='precession'?'Baneform og helning er tegnet med de virkelige verdiene.':sceneNotes[key];
    byId('cycle-period').textContent = cycle.period;
    byId('cycle-explanation').textContent = cycle.copy;
    byId('scale-note').textContent = notes+' Jorda og sola er forstørret.';
    byId('mil-diagram').setAttribute('aria-label',cycle.title+'. '+cycle.copy);
    if (charts.length) rebuildPlots(); else render();
  }
  function togglePlay(playing) {
    cancelAnimationFrame(frame);
    state.playing = playing;
    byId('play').setAttribute('aria-pressed',String(playing));
    byId('play').querySelector('span').textContent = playing?'Pause':'Spill av';
    const [start,end] = windows[state.period];
    if (playing && state.time>=end) state.time=start;
    previousTime = performance.now(); lastDraw = 0;
    render();
    if (playing) frame=requestAnimationFrame(advance);
  }
  function advance(now) {
    if (!state.playing) return;
    const end = windows[state.period][1];
    state.time = Math.min(end,state.time+state.speed*Math.min((now-previousTime)/1000,.15));
    previousTime = now;
    if (state.time>=end) {togglePlay(false);return;}
    if (now-lastDraw>=40) {render();lastDraw=now;}
    frame=requestAnimationFrame(advance);
  }
  function setTime(t) {
    timeChosen=true;
    if (state.playing) togglePlay(false);
    state.time = clamp(t,...windows[state.period]); render();
  }
  function changeWindow() {
    timeChosen=true;
    state.period = byId('window').value;
    const [start,end] = windows[state.period], time = byId('time');
    time.min=start; time.max=end;
    const ends = document.querySelector('.range-ends').children;
    ends[0].textContent = timeLabel(start); ends[1].textContent = end>0?fmt(end*1000)+' år etter':'1950';
    const noProxy = state.period==='future';
    byId('comparison').querySelector('[value="proxy"]').disabled = noProxy;
    if (noProxy && state.comparison==='proxy') {state.comparison='solstice';byId('comparison').value='solstice';}
    state.time = clamp(state.time,start,end);
    togglePlay(false);
    rebuildPlots();
  }
  document.querySelectorAll('[data-mechanism]').forEach(button => button.addEventListener('click',() => {
    state.mechanism=button.dataset.mechanism;
    if (isCombined() && !visitedCombined) {
      visitedCombined=true;
      loadTemperature();
      if (!timeChosen) {state.time=-125;togglePlay(false);}
    }
    showMechanism();
  }));
  byId('time').addEventListener('input',e => setTime(Number(e.target.value)));
  byId('reset').addEventListener('click',() => setTime(0));
  byId('play').addEventListener('click',() => {timeChosen=true;togglePlay(!state.playing);});
  byId('speed').addEventListener('change',e => {state.speed=Number(e.target.value);});
  byId('window').addEventListener('change',changeWindow);
  byId('true-shape').addEventListener('change',e => {state.trueShape=e.target.checked;showMechanism();});
  byId('glacial').addEventListener('change',e => {
    if (isCombined()) state.combinedGlacial=e.target.checked; else state.glacial=e.target.checked;
    rebuildPlots();
  });
  byId('combined-extra').addEventListener('change',e => {state.extra=e.target.value;rebuildPlots();});
  byId('comparison').addEventListener('change',e => {state.comparison=e.target.value;rebuildPlots();});
  document.querySelectorAll('.plot').forEach(svg => {
    function scrub(event) {
      const chart = charts.find(plot=>plot.svg===svg);
      if (!chart) return;
      const u = (event.clientX-svg.getBoundingClientRect().left-chart.left)/(chart.right-chart.left);
      const [start,end] = windows[state.period]; setTime(Math.round((start+clamp(u,0,1)*(end-start))*10)/10);
    }
    svg.addEventListener('pointerdown',e => {if(e.isPrimary&&e.button===0){svg.setPointerCapture(e.pointerId);scrub(e);}});
    svg.addEventListener('pointermove',e => {if(svg.hasPointerCapture(e.pointerId)) scrub(e);});
  });
  // Give the reference year a moment on screen. A pupil who has already touched
  // any controls retains control of playback, including when returning to the lab.
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  let firstVisit = true, sceneVisible = false, startTimer = 0;
  function cancelIntro() {
    firstVisit=false;
    clearTimeout(startTimer);
  }
  function scheduleIntro() {
    clearTimeout(startTimer);
    if (!firstVisit || !series.length || document.hidden || !sceneVisible || motion.matches) return;
    startTimer=setTimeout(() => {cancelIntro(); togglePlay(true);},1500);
  }
  document.addEventListener('pointerdown',cancelIntro,{once:true,capture:true});
  document.addEventListener('keydown',cancelIntro,{once:true,capture:true});
  motion.addEventListener('change',() => {if(motion.matches){cancelIntro();togglePlay(false);}});
  new IntersectionObserver(([entry]) => {
    sceneVisible=entry.isIntersecting&&entry.intersectionRatio>=.30;
    scheduleIntro();
  },{threshold:[0,.3]}).observe(byId('mil-diagram'));
  document.addEventListener('visibilitychange',() => {scheduleIntro();if (document.hidden && state.playing) togglePlay(false);});
  window.addEventListener('pagehide',() => {if (state.playing) togglePlay(false);});
  let wasVisible = true;
  new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting && wasVisible && state.playing) togglePlay(false);
    wasVisible = entry.isIntersecting;
  }).observe(document.querySelector('main'));
  new ResizeObserver(rebuildPlots).observe(byId('orbital-plot'));
  showMechanism();
  async function loadTemperature() {
    try {
      const response=await fetch(temperatureURL);
      if (!response.ok) throw Error();
      temperature=(await response.json()).series;
    } catch {
      temperatureFailed=true;
    } finally {
      temperatureLoading=false;
      if (isCombined()) rebuildPlots();
    }
  }
  fetch(dataURL).then(response => {
    if (!response.ok) throw Error();
    return response.json();
  }).then(data => {
    orbit=data.orbital;proxy=data.proxy;
    series=orbit.map(([t]) => valuesAt(t));
    byId('play').disabled=false; byId('time').disabled=false;
    rebuildPlots(); scheduleIntro();
  }).catch(() => {
    byId('status').hidden=false;byId('status').textContent='Banedataene kunne ikke lastes. Last siden på nytt for å se tidskurvene.';
  });
})();
