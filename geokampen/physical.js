// Use the same compact SVG geometry, water masks and feature centres as Kart.
const base = '/assets/geography/physical-maps/';
const files = new Map();
function load(region) {
  const url = base + (region === 'mountains' ? 'mountain-europe.json' : 'world-water-v2-4922430d0e6b.json');
  if (!files.has(url)) {
    files.set(url,fetch(url,{cache:'force-cache',signal:AbortSignal.timeout(18000)})
      .then(response => {
        if (!response.ok) throw Error('Kartdata mangler');
        return response.json();
      }).catch(e => {files.delete(url);throw e;}));
  }
  return files.get(url);
}

const instructions = {rivers:'elva',lakes:'innsjøen',seas:'havområdet',mountains:'fjellområdet'};

export async function render(ctx,{viewport,zoomControl,kartPicks,mapHeading}) {
  const {root,signal,question:q,escape:esc} = ctx;
  const el = document.createElement('div');
  el.className = 'mqm mp-map';
  el.innerHTML = '<div class="mqm-loading" role="status">Laster kart …</div>';
  root.replaceChildren(el);
  const file = await load(q.region);
  if (signal.aborted) return;
  const map = file.regions[q.region];
  const target = map.states.find(s => s.n === q.name);
  if (!target) throw Error('Ukjent kartmål');
  const valid = new Set(map.states.map(s=>s.n));
  const background = [...(file.background || map.background),...(map.extraLand || [])]
    .map(s=>'<path class="mp-'+(s.kind === 'lake' ? 'pool' : 'land')+'" d="'+s.d+'" fill-rule="evenodd"/>').join('');
  const pick = s => 'data-pick="'+esc(s.n)+'"';
  const shapes = map.states.map(s => '<path '+pick(s)+' class="mp-'+s.kind+'" d="'+s.d+'" fill-rule="evenodd"/>').join('');
  // A transparent, screen-width stroke supplements the narrower visible river.
  // Keep all visible lines above these enlarged hit areas at confluences.
  const hits = q.region === 'rivers' ? map.states.map(s =>
    '<path '+pick(s)+' class="mp-hit" d="'+s.d+'"/>').join('') : '';
  const markers = map.states.filter(s => s.marker || q.region === 'lakes').map(s =>
    '<circle '+pick(s)+' class="mp-dot" cx="'+s.c[0]+'" cy="'+s.c[1]+'" r="4.5"/>').join('');
  el.innerHTML = mapHeading(ctx,map.title)+
    '<div class="mqm-stage mp-stage"><svg class="mqm-surface" tabindex="0" role="application" aria-label="Velg på kartet. Bruk piltastene for å flytte kartet, pluss og minus for å zoome, og Enter for å velge i midten.">'+
    background+'<g class="mp-shapes">'+hits+shapes+markers+'</g></svg>'+zoomControl+'</div>';
  const svg=el.querySelector('svg');
  const picks=kartPicks(ctx,el,valid,instructions[q.region],'mp');
  // The atlas covers 360° by 154° on the 1000 by 540 original canvas.
  const camera=viewport(svg,signal,map.viewBox,map.viewBox,(_,p)=>select(p),360/154*540/1000);
  function select(p) {
    const hit=document.elementFromPoint(...p);
    if (!svg.contains(hit)) return;
    let name=hit.dataset.pick;
    // A zoomed-out lake can be smaller than a fingertip. Prefer the closest
    // centre for taps just outside a highlighted feature.
    if (!name && (q.region === 'lakes' || q.region === 'mountains')) {
      const m=svg.getScreenCTM();
      let nearest=9;
      for (const s of map.states) {
        const c=new DOMPoint(...s.c).matrixTransform(m);
        const distance=Math.hypot(c.x-p[0],c.y-p[1]);
        if (distance < nearest) { nearest=distance; name=s.n; }
      }
    }
    picks.choose(name);
  }
  svg.addEventListener('keydown',e=>{
    if(e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      const b=svg.getBoundingClientRect();
      select([b.x+b.width/2,b.y+b.height/2]);
    }
  },{signal});
  return result => {
    if (!picks.finish(result)) return;
    camera.reset();
    const [x,y]=target.c;
    svg.insertAdjacentHTML('beforeend','<g transform="translate('+x+' '+y+')" pointer-events="none"><g class="mqm-marker">'+
      '<circle r="15" fill="none" stroke="white" stroke-width="6"/><circle r="15" fill="none" stroke="#147354" stroke-width="3"/>'+
      '<circle r="4" fill="#0c5538" stroke="white" stroke-width="2"/></g></g>');
    camera.showResult(target.c);
  };
}
