// Label-free, equirectangular basemap shared by Kart and Geokampen.
// Globe imagery and attribution: /assets/geography/physical-globe/sources.txt
(() => {
  'use strict';
  const SVG = 'http://www.w3.org/2000/svg';
  const earth = '/assets/geography/physical-globe/earth-relief';
  const node = (tag,attrs={}) => {
    const el = document.createElementNS(SVG,tag);
    for (const [key,value] of Object.entries(attrs)) el.setAttribute(key,value);
    return el;
  };

  // Both map builders use [-180°, 180°] and [84°N, 70°S] on a 1000 × 540
  // viewBox. Crop the full 180° of latitude without shifting the overlays.
  const y = latitude => (84-latitude)*540/154;
  function baseLayer() {
    const layer = node('svg',{class:'kf-base',x:0,y:0,width:1000,height:540,
      overflow:'hidden','pointer-events':'none','aria-hidden':'true'});
    const raster = node('image',{class:'kf-relief',x:0,y:y(90),width:1000,
      height:180*540/154,preserveAspectRatio:'none'});
    const light = earth + '-standard.webp';
    const full = earth + '.webp?v=20261201-2';
    raster.addEventListener('load',()=>layer.classList.add('kf-ready'),{once:true});
    raster.addEventListener('error',()=>{
      if (raster.getAttribute('href')!==light) raster.setAttribute('href',light);
      else raster.remove();
    });
    raster.setAttribute('href',navigator.connection?.saveData ? light : full);
    layer.append(node('rect',{class:'kf-ocean',width:1000,height:540}),raster);
    let lines='';
    for (let lon=-150;lon<=150;lon+=30) lines+='M'+((lon+180)*1000/360)+' 0V540';
    for (const lat of [-60,-30,30,60]) lines+='M0 '+y(lat)+'H1000';
    layer.append(node('path',{class:'kf-grid',d:lines,'vector-effect':'non-scaling-stroke'}),
      node('path',{class:'kf-equator',d:'M0 '+y(0)+'H1000','vector-effect':'non-scaling-stroke'}));
    return layer;
  }

  function enhance(svg,holder,mode) {
    if (holder.querySelector(':scope > .kf-base')) return;
    svg.setAttribute('data-kf',mode);
    holder.prepend(baseLayer());
    // A single contrasting casing preserves the entire course at crossings.
    // It never takes pointer events or makes a new selectable answer.
    if (mode === 'rivers') {
      const rivers = [...holder.querySelectorAll('.physical-target.river .physical-shape, .mp-river')];
      const first = holder.querySelector('.physical-target.river, .mp-shapes');
      if (first && rivers.length) first.before(node('path',{class:'kf-river-bank',
        d:rivers.map(el=>el.getAttribute('d')).join(' '),fill:'none',
        'vector-effect':'non-scaling-stroke','pointer-events':'none','aria-hidden':'true'}));
    }
  }

  const map = document.getElementById('map');
  const states = map?.querySelector('#states');
  if (states) {
    function refresh() {
      if (document.body.dataset.physical !== 'true' || !states.querySelector('.physical-background')) {
        map.removeAttribute('data-kf');
        return;
      }
      // The legacy full-screen canvas sets 'none' on wide windows. Preserve
      // the native proportions when the map is a narrow pane alongside controls.
      if (map.getAttribute('preserveAspectRatio')!=='xMidYMid meet') {
        map.setAttribute('preserveAspectRatio','xMidYMid meet');
      }
      enhance(map,states,document.body.dataset.region);
    }
    const observer = new MutationObserver(refresh);
    observer.observe(states,{childList:true});
    observer.observe(map,{attributes:true,attributeFilter:['preserveAspectRatio']});
    refresh();
  }

  // Geokampen creates and retires a fresh SVG for each question. Its controls
  // and submission lifecycle remain entirely inside the game's own renderer.
  const app = document.getElementById('app');
  if (app) {
    function attach(svg) {
      if (svg.hasAttribute('data-kf')) return;
      const type = svg.querySelector('.mp-river') ? 'rivers' :
        svg.querySelector('.mp-range') ? 'mountains' : svg.querySelector('.mp-sea') ? 'seas' : 'lakes';
      enhance(svg,svg,type);
      const shapes = [...svg.querySelectorAll('[data-pick]')];
      function highlight(name) {
        for (const item of shapes) item.classList.toggle('kf-hot',item.dataset.pick===name);
      }
      svg.addEventListener('pointerover',e=>{if(e.pointerType!=='touch')highlight(e.target.dataset.pick);});
      svg.addEventListener('pointerleave',()=>highlight(null));
    }
    const selector = '.mp-map svg.mqm-surface';
    app.querySelectorAll(selector).forEach(attach);
    new MutationObserver(changes=>{
      for(const change of changes) for(const el of change.addedNodes) {
        if(el.nodeType!==1 || el.namespaceURI===SVG) continue;
        el.querySelectorAll(selector).forEach(attach);
      }
    }).observe(app,{childList:true,subtree:true});
  }
})();
