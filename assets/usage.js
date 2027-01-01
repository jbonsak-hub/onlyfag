/* OnlyFag • top-level public learning pages only. No browser IDs, URLs, answers or names. */
(() => {
  'use strict';
  if (self !== top || window.__onlyfagRedirecting || window.__ofUsage ||
      location.hostname !== 'onlyfag.no' || navigator.globalPrivacyControl || navigator.doNotTrack === '1') return;
  window.__ofUsage = true;

  function detectSubject() {
    const path = location.pathname.replace(/(?:\/index)?(?:\.html)?\/?$/, '');
    // Use the displayed section. Opening a drawer alone is not a category visit.
    switch (path) {
      case '/fysikk2': {
        const id = document.querySelector('.page-section.active')?.id || '';
        if (['fysikkformler', 'matematiske-formler', 'konstanter', 'prefikser', 'greske'].includes(id))
          return ['fysikk', 'formler'];
        if (/^(?:eksamen-|losning-|mc-)/.test(id) || id === 'new-exam-practice')
          return ['fysikk', 'eksamen'];
        return ['fysikk', ['periodesystem', 'nuklidekart', 'hr-diagram', 'trivia-quiz'].includes(id) ? id : ''];
      }
      case '/fysikk1': {
        const tab = document.querySelector('[data-tab][aria-pressed="true"]')?.dataset.tab;
        return ['fysikk', tab === 'hr' ? 'hr-diagram' : tab === 'planck' ? 'planck' : 'bohr'];
      }
      case '/data/fysikk2/hr-diagram': return ['fysikk', 'hr-diagram'];
      case '/data/fysikk2/nuklidekart': return ['fysikk', 'nuklidekart'];
      case '/data/fysikk2/formelark/utskrift': return ['fysikk', 'formler'];
      case '/matematikk':
      case '/matematikk_phi': {
        const id = document.querySelector('.page-section.active')?.id || '';
        return ['matematikk', ['hurtigfaktorisering', 'pi-trener', 'primtall', 'juniper-green', 'phi-lab'].includes(id) ? id : ''];
      }
      case '/mandelbrot': return ['matematikk', 'mandelbrot'];
      case '/matematikk/pi': return ['matematikk', 'pi-trener'];
      case '/matematikk/primtall': return ['matematikk', 'primtall'];
      case '/irrasjonal': return ['matematikk', 'irrasjonal'];
      case '/matte/derivert': return ['matematikk', 'derivert'];
      case '/naturfag': {
        const state = document.body.classList;
        if (state.contains('nf-subjects-active')) return ['naturfag', ''];
        if (state.contains('nf-nutrition-active')) return ['naturfag', 'ernaering'];
        if (state.contains('nf-waves-active')) return ['naturfag', 'bolger-straling'];
        return ['naturfag', 'kjemi'];
      }
      case '/naturfag/fyll-ut-periodesystemet': return ['naturfag', 'kjemi'];
      case '/naturfag/ernaering': return ['naturfag', 'ernaering'];
      case '/naturfag/bolger-straling':
        // Non-embedded links redirect to the main Naturfag view.
        return new URLSearchParams(location.search).get('embedded') === '1' ? ['naturfag', 'bolger-straling'] : null;
      default: return null;
    }
  }

  function detectGeo() {
    if (window.top !== window.self || window.__onlyfagRedirecting) return null;
    const path = location.pathname.replace(/\.html$/, '').replace(/\/(?:index)?$/, '');
    if (path === '/geografi') {
      // The menu can be expanded without opening anything. Only the active page counts.
      const id = document.querySelector('.page-section.active')?.id || '';
      const category = /^(kart|indre|ytre|klima|ressurs|demografi|verden)-/.exec(id)?.[1] || '';
      return ['geografi', category, ''];
    }
    if (path === '/geokampen') return ['geografi', 'verden', 'geokampen'];
    if (!path.startsWith('/geografi/')) return null;
    const page = path.slice('/geografi/'.length);
    if (/^(plategrenser|hotspot|tsunami|geologiske-kart|geofarer|norges-geologiske-historie|platedrift-og-landformer|fagstoff-indre-krefter)$/.test(page)) return ['geografi', 'indre', ''];
    if (/^(marin-grense|vassdrag)$/.test(page)) return ['geografi', 'ytre', ''];
    if (/^(lokal-sirkulasjon|global-sirkulasjon|havstrommer|himmelen|hva-varmer-verden|milankovitch|fagsamtale-klima)$/.test(page)) return ['geografi', 'klima', ''];
    if (page === 'fagsamtale') return ['geografi', new URLSearchParams(location.search).get('tema') === 'ytre' ? 'ytre' : 'indre', ''];
    if (page === 'ressursatlas') return ['geografi', 'ressurs', ''];
    if (page === 'mapwiz-steder') return ['geografi', 'verden', ''];
    if (page === 'kart') {
      // The map engine sets data-region on menu choice and on validated deep links.
      const region = document.body?.dataset.region || '';
      const subquiz = /^(europe|asia|northAmerica|southAmerica|africa|oceania|rivers|mountains|lakes|seas)$/.test(region);
      const quiz = region === 'fylker' ? 'fylker' : subquiz ? 'kart-' + region.toLowerCase() : 'kart';
      return ['geografi', 'verden', quiz];
    }
    if (/^(flaggquiz|hovedstadsquiz|landquiz|mapwiz|geoguessr|worldle|tradle|globle|travle|geogrid|jeopardy|stedsquiz|statle|fylker|oslo-bydeler|kommuner)$/.test(page)) {
      return ['geografi', 'verden', page];
    }
    return null;
  }

  // The front-page globe can start multiple games in one document. Read
  // the page-local count on attachment too, in case this script loaded late.
  function watchGlobe() {
    if (!/^\/geografi(?:\.html)?\/?$/.test(location.pathname)) return;
    const globe=document.querySelector('#welcome[data-globe-public]');
    if (!globe) return;
    let sent=0;
    function update() {
      const starts=Number(globe.dataset.globeStarts);
      if (!Number.isSafeInteger(starts) || starts<=sent) return;
      const pending=starts-sent;
      sent=starts;
      for (let i=0;i<Math.min(pending,120);i++) send('play',['geografi','verden','globusquiz']);
    }
    new MutationObserver(update).observe(globe,{attributeFilter:['data-globe-starts']});
    update();
  }

  // Optional. Run once after DOMContentLoaded. Fires once per quiz per page, not once per round.
  // Detect actual play using state changes only. Never read guesses, scores, names or game codes.
  function watchGeoPlay(onPlay) {
    const quiz = detectGeo()?.[2];
    if (!quiz || quiz === 'geoguessr') return; // OpenGuessr is cross-origin.
    const seen = new Set();
    let observer;
    function record() {
      const event = detectGeo();
      if (!event?.[2] || event[2] === 'kart' || seen.has(event[2])) return;
      seen.add(event[2]);
      if (document.body.dataset.quiz !== 'kart') observer?.disconnect();
      onPlay(event);
    }
    function watch(node, options, playing) {
      if (!node) return;
      observer?.disconnect();
      const check = () => { if (playing()) record(); };
      observer = new MutationObserver(check);
      observer.observe(node, options);
      check();
    }
    if (/^(kart|kart-.+|oslo-bydeler|kommuner|fylker|statle|tradle)$/.test(quiz)) {
      watch(document.body, {attributeFilter: ['data-phase']}, () => document.body.dataset.phase === 'playing');
      return;
    }
    if (quiz === 'geokampen' || quiz === 'jeopardy') {
      const node = document.getElementById(quiz === 'geokampen' ? 'app' : 'jeopardy-shell');
      watch(node, {attributeFilter: ['class']}, () => node.classList.contains('playing'));
      return;
    }
    // Auto-loaded puzzles only count when the visitor guesses or requests a hint.
    const puzzle = {
      globle: ['globleHistory', '.globle-row'],
      travle: ['travleHistory', '.travle-guess-chip'],
      geogrid: ['geogrid', '.geogrid-cell.correct, .geogrid-cell.flash-wrong, #geogridPopupHintText:not([hidden])']
    }[quiz];
    if (puzzle) {
      const frame = document.getElementById('maplab-frame');
      function listen() {
        const node = frame?.contentDocument?.getElementById(puzzle[0]);
        if (!node || seen.size) return;
        watch(node, quiz === 'geogrid' ? {childList:true, subtree:true, attributeFilter:['class','hidden']} : {childList:true},
          () => node.querySelector(puzzle[1]));
      }
      frame?.addEventListener('load', listen);
      listen();
      return;
    }
    const app = document.querySelector('.world-trainer, #geo-guessr-app, #world-detective2-app');
    watch(app, {childList:true, subtree:true}, () => app.querySelector(
      '#world-play .world-card, .country-map-game, #geo-hud, .worldle-history-row, .worldle-hint-chip'));
  }

  function source() {
    if (!document.referrer) return 'direct';
    try {
      const h = new URL(document.referrer).hostname;
      if (/(^|\.)onlyfag\.no$/.test(h)) return 'internal';
      if (/(^|\.)(google\.[a-z.]+|bing\.com|duckduckgo\.com|yahoo\.com|ecosia\.org)$/.test(h)) return 'search';
      if (/(^|\.)(teams\.(microsoft|live)\.com|teams\.cloud\.microsoft|sharepoint\.com|office\.com|onenote\.com|microsoft365\.com)$/.test(h)) return 'school';
      if (/(^|\.)(instagram\.com|facebook\.com|snapchat\.com|youtube\.com|tiktok\.com|reddit\.com)$/.test(h)) return 'social';
      if (/(^|\.)(chatgpt\.com|perplexity\.ai|claude\.ai)$/.test(h)) return 'ai';
    } catch {}
    return 'other';
  }
  function send(kind, route) {
    const [subject, category = '', quiz = ''] = route;
    fetch('/stat/event', {
      method:'POST', credentials:'omit', referrerPolicy:'origin', keepalive:true,
      headers:{'Content-Type':'application/json'},
      body:JSON.stringify({subject, category, quiz, kind, source:kind === 'page' ? source() : 'internal'})
    }).catch(() => {});
  }
  function current() {
    return location.pathname === '/' ? ['home'] : detectSubject() || detectGeo();
  }
  function start() {
    if (window.__onlyfagRedirecting || !current()) return;
    let previous = '', pending = false;
    function update() {
      pending = false;
      if (document.visibilityState !== 'visible' || window.__onlyfagRedirecting) return;
      const route = current();
      if (!route || previous === route.join('/')) return;
      const kind = previous ? 'open' : 'page';
      previous = route.join('/');
      send(kind, route);
    }
    function queue() {
      if (pending) return;
      pending = true;
      requestAnimationFrame(update);
    }
    const observer = new MutationObserver(queue);
    observer.observe(document.body, {attributeFilter:['class','data-region']});
    for (const el of document.querySelectorAll('.page-section, [data-tab]')) {
      observer.observe(el, {attributeFilter:['class','aria-pressed','hidden']});
    }
    addEventListener('hashchange', queue);
    addEventListener('popstate', queue);
    addEventListener('pageshow', queue);
    document.addEventListener('visibilitychange', queue);
    update();
    watchGlobe();
    watchGeoPlay(route => {
      if (document.visibilityState !== 'visible') return;
      update();
      send('play', route);
    });
  }
  const ready = () => requestAnimationFrame(start);
  if (document.readyState === 'loading') addEventListener('DOMContentLoaded', ready, {once:true});
  else ready();
})();
