// Same draw in local MapWiz, the score worker, Geokampen and Quizlab.
// Each slot owns its level. Prefer travel across the globe within that level.
(() => {
  'use strict';
  const cache = new WeakMap();
  function index(seed) {
    if (cache.has(seed)) return cache.get(seed);
    const byId = new Map();
    seed.ids.forEach((id,i) => {
      const [category,name,lat,lon] = JSON.parse(id);
      const [area,country] = seed.geo[i].split(':');
      const theme=seed.themes?.[id];
      const site=(theme?.site||name).trim().toLowerCase();
      byId.set(id,{category,name,site,themed:!!theme,lat,lon,area,country,point:lat+'|'+lon});
    });
    const lookup = target => {
      const id = typeof target==='string' ? target :
        JSON.stringify([target.quizCategory||target.category,target.name,target.lat,target.lon]);
      const info = byId.get(id);
      if (!info) throw Error('Unknown MapWiz target: '+id);
      return info;
    };
    cache.set(seed,lookup);
    return lookup;
  }

  const rad = Math.PI/180;
  const limit = Math.sin(1800/12742)**2;
  const samePlace = Math.sin(20/12742)**2;
  const close = (a,b,threshold=limit) => Math.sin((a.lat-b.lat)*rad/2)**2 +
    Math.cos(a.lat*rad)*Math.cos(b.lat*rad)*Math.sin((a.lon-b.lon)*rad/2)**2 < threshold;

  function draw({pools,seed,random=Math.random,history=[]}) {
    const lookup = index(seed);
    const recent = history.slice(-12).map(lookup);
    const names = new Set(), points = new Set(), chosen = [];
    const hasThemes = new Map();
    return pools.map(pool => {
      if (!pool.length) throw Error('invalid_config');
      const last = recent.at(-1);
      // A soft preference, never a quota. Harder or edited pools can contain
      // very few clues. Preserve geographic spread and the selected level.
      if (!hasThemes.has(pool)) hasThemes.set(pool,pool.some(candidate=>lookup(candidate).themed));
      const preferTheme = hasThemes.get(pool) && random()<.2;
      const window = recent.slice(-9), countries = new Set(), areas = new Map();
      for (const t of window) {
        if (t.country) countries.add(t.country);
        areas.set(t.area,(areas.get(t.area)||0)+1);
      }
      const hadNorway = recent.some(t=>t.country==='NO');
      // Open-ocean prompts do not count toward the four-continent goal.
      const continents = areas.size - Number(areas.has('XX'));
      const encourageNewArea = window.length>=5 && continents<4;
      let best = null, score = Infinity;
      function consider(candidate) {
        const t = lookup(candidate);
        if (names.has(t.name)||points.has(t.point)) return;
        // In a very narrow edited level, relax variety before changing
        // level. Norway includes Oslo, the flag, Svalbard and landmarks.
        const n = areas.get(t.area)||0;
        const duplicate=prev=>prev.site===t.site||(Math.abs(prev.lat-t.lat)<.19&&close(prev,t,samePlace));
        const penalty =
          (t.country==='NO' && hadNorway ? 10000 : 0) +
          (chosen.some(duplicate) ? 5000 : 0) +
          (last && (last.category===t.category || close(last,t)) ? 1000 : 0) +
          (countries.has(t.country) ? 200 : 0) +
          (recent.some(duplicate) ? 100 : 0) +
          (n>=3 || ((n || t.area==='XX') && encourageNewArea) ? 40 : 0) +
          (last?.area===t.area ? 10 : 0) +
          (preferTheme!==t.themed ? 2 : 0) +
          // Thin the unusually large Norwegian pool before its first
          // appearance, too. A Norwegian slot is never compulsory.
          (t.country==='NO' && random()<.75 ? 1 : 0);
        if (penalty<score) { best=candidate;score=penalty; }
      }
      for (let i=0;i<24 && score!==0;i++) consider(pool[Math.floor(random()*pool.length)]);
      // A bounded scan handles small pools, test RNGs and heavy custom edits.
      if (score!==0) {
        const start = Math.floor(random()*pool.length);
        for (let i=0;i<pool.length && score!==0;i++) consider(pool[(start+i)%pool.length]);
      }
      if (!best) throw Error('invalid_config');
      const t = lookup(best);
      recent.push(t);chosen.push(t);
      if (recent.length>12) recent.shift();
      names.add(t.name);points.add(t.point);
      return best;
    });
  }
  globalThis.MapWizDraw = Object.freeze({draw});
})();
