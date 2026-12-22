/* Shared presentation and navigation. Game engines, IDs and storage stay intact. */
(() => {
  const mode = document.body.dataset.quiz;
  if (!mode) return;
  const header = document.querySelector('.quiz-page-header');
  const menu = header.querySelector('.quiz-page-menu');
  const theme = header.querySelector('.quiz-page-theme');
  theme.replaceChildren(); // site-nav.css draws the active icon for both colour schemes
  const back = header.querySelector('.quiz-page-back');
  const overviewHref=back.getAttribute('href');
  const cssUrl = document.querySelector('link[data-quiz-layout]').href;
  header.prepend(menu);
  header.addEventListener('click', event => event.stopPropagation());
  back.textContent = '← Quizoversikt';
  const setupLabels={flags:'Flaggquiz',capitals:'Hovedstadsquiz',flagcapital:'Flagg/hovedstad',places:'Stedsquiz'};
  if(setupLabels[mode]){
    const syncBack=()=>{
      const local=!!document.querySelector('.world-game');
      const label=local?'← '+setupLabels[mode]:'← Quizoversikt';
      if(back.textContent!==(window.QuizLanguage?.translate(label)||label))back.textContent=label;
      const href=local?location.pathname+location.search:overviewHref;if(back.getAttribute('href')!==href)back.setAttribute('href',href);
    };
    back.addEventListener('click',event=>{
      if(!document.querySelector('.world-game')||event.button!==0||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;
      event.preventDefault();initWorldTrainer(mode);window.scrollTo(0,0);document.querySelector('.world-setup .selected')?.focus();
    });
    new MutationObserver(syncBack).observe(document.querySelector('main.content'),{childList:true,subtree:true});
    syncBack();
  }
  const footer = document.createElement('div'); footer.className = 'quiz-layout-footer'; footer.append(back);
  let topTen=null;
  if(setupLabels[mode]||mode==='countries'){
    topTen=document.createElement('button');topTen.type='button';topTen.className='quiz-in-game-top-ten';topTen.textContent='Topp 10';topTen.hidden=true;
    topTen.addEventListener('click',()=>{if(!window.GeoOnline?.showWorld(mode))window.geoHsShowCurrentWorld?.(mode,topTen);});
    if(mode==='countries')footer.append(topTen);else footer.prepend(topTen);
  }
  const rail = document.createElement('aside'); rail.className = 'quiz-control-rail';
  rail.append(header, footer); document.body.append(rail);
  // Map-only host documents do not load core.js, so provide the same drawer actions.
  menu.setAttribute('aria-label', 'Åpne eller lukk geografimenyen');
  menu.setAttribute('aria-expanded', 'false');
  const drawer = document.querySelector('.sidebar');
  const closeDrawer = document.createElement('button'); closeDrawer.type = 'button'; closeDrawer.className = 'quiz-drawer-close'; closeDrawer.textContent = '×'; closeDrawer.title = 'Lukk geografimenyen'; closeDrawer.setAttribute('aria-label','Lukk geografimenyen'); drawer.prepend(closeDrawer);
  const shade = document.createElement('button'); shade.type = 'button'; shade.className = 'quiz-drawer-shade'; shade.setAttribute('aria-label','Lukk geografimenyen'); document.body.append(shade);
  closeDrawer.addEventListener('click', () => window.toggleQuizSidebar());
  shade.addEventListener('click', () => { if(document.body.classList.contains('sidebar-open')) window.toggleQuizSidebar(); });
  window.toggleQuizSidebar = () => {
    document.body.classList.toggle('sidebar-open');
  };
  const syncDrawer = () => {
    const open = document.body.classList.contains('sidebar-open');
    if (menu.getAttribute('aria-expanded')===String(open)) return;
    menu.setAttribute('aria-expanded', String(open));
    document.querySelectorAll('iframe').forEach(frame => {try{frame.contentDocument?.querySelector('.quiz-frame-nav .quiz-page-menu')?.setAttribute('aria-expanded',String(open));}catch(_){}});
    if (open && !drawer.contains(document.activeElement)) closeDrawer.focus();
  };
  new MutationObserver(syncDrawer).observe(document.body,{attributes:true,attributeFilter:['class']});
  if (typeof window.toggleMenu !== 'function') window.toggleMenu = el => el.nextElementSibling.classList.toggle('open');
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && document.body.classList.contains('sidebar-open')) window.toggleQuizSidebar(); });
  document.querySelector('.sidebar').addEventListener('click', e => {
    if (e.target.closest('.submenu-item')) document.body.classList.remove('sidebar-open');
  });
  function collectHelp(container, selector) {
    const notes = [...container.querySelectorAll(selector)].filter(n => !n.closest('.quiz-help'));
    if (mode !== 'geogrid') {
      notes.forEach(note => {
        if (mode === 'globle' && note.classList.contains('geo-distance-note')) return;
        note.remove();
      });
      return;
    }
    if (!notes.length) return;
    let details = container.querySelector(':scope > .quiz-help');
    if (!details) {
      details = document.createElement('details'); details.className = 'quiz-help';
      const summary = document.createElement('summary'); summary.textContent = 'Slik fungerer det';
      details.append(summary); container.append(details);
    }
    notes.forEach(note => details.append(note));
  }
  if (mode === 'openguessr') {
    document.body.classList.add('quiz-external-host');
    const tools=document.createElement('div');tools.className='quiz-external-tools';
    menu.classList.add('quiz-floating-menu');tools.append(menu,theme);document.body.append(tools);
    footer.classList.add('quiz-external-overview'); document.body.append(footer);
    rail.remove(); return;
  }
  const mapModes = ['globle','travle','tradle','geogrid'];
  function frameLayout(frame) {
    const doc = frame.contentDocument;
    if (!doc || doc.querySelector('[data-quiz-layout-style]')) return;
    const side = doc.querySelector('.' + mode + '-side');
    if (!side) return; // The frame may still be its initial about:blank document.
    doc.body.dataset.quizLayout = mode;
    const style = doc.createElement('link'); style.rel = 'stylesheet'; style.href = cssUrl; style.dataset.quizLayoutStyle = '';
    const nav = doc.createElement('div'); nav.className = 'quiz-frame-nav';
    const toggle = doc.createElement('button'); toggle.type = 'button'; toggle.className = 'quiz-page-theme'; toggle.setAttribute('aria-label','Lys eller mørk modus'); toggle.title='Lys eller mørk modus';
    const localMenu = doc.createElement('button'); localMenu.type = 'button'; localMenu.className = 'quiz-page-menu'; localMenu.textContent = '☰ Meny';
    localMenu.setAttribute('aria-label', 'Åpne geografimenyen'); localMenu.title='Fagmeny'; localMenu.setAttribute('aria-expanded','false'); localMenu.addEventListener('click', () => {window.toggleQuizSidebar(); localMenu.setAttribute('aria-expanded', String(document.body.classList.contains('sidebar-open')));});
    doc.addEventListener('keydown', event => {if(event.key === 'Escape'){document.body.classList.remove('sidebar-open');menu.setAttribute('aria-expanded','false');localMenu.setAttribute('aria-expanded','false');}});
    toggle.addEventListener('click', () => theme.click()); nav.append(localMenu, toggle);
    menu.hidden = true;
    side.prepend(nav);
    const end = doc.createElement('div'); end.className = 'quiz-layout-footer';
    const overview = doc.createElement('a'); overview.className = 'quiz-page-back'; overview.href = '../../geografi.html#verden-quiz'; overview.target = '_top'; overview.textContent = '← Quizoversikt'; end.append(overview); side.append(end);
    collectHelp(side, ':scope > p,.geo-distance-note,.geogrid-score-note,.travle-rules');
    // Place every explanation inside one closed section, below the game.
    const help = side.querySelector(':scope > .quiz-help');
    if (help) side.insertBefore(help, end);
    if (mode === 'globle') {
      const distance = side.querySelector('.geo-distance-note');
      if (distance) { distance.classList.add('quiz-distance-help'); side.insertBefore(distance, end); }
    }
    if(mode==='tradle'){
      const placeNavigation=()=>{const target=doc.body.classList.contains('quiz-mobile-streak')&&doc.querySelector('.mobile-streak-shell')||side;if(nav.parentElement!==target)target.prepend(nav);if(end.parentElement!==target)target.append(end);};
      const navigationObserver=new MutationObserver(placeNavigation);navigationObserver.observe(doc.querySelector('#tradle'),{childList:true,subtree:true});navigationObserver.observe(doc.body,{attributes:true,attributeFilter:['class']});frame.contentWindow.addEventListener('resize',placeNavigation);placeNavigation();
    }
    const resize = () => frame.contentWindow.dispatchEvent(new frame.contentWindow.Event('resize'));
    style.addEventListener('load', resize); doc.head.append(style);
    if (window.ResizeObserver) new ResizeObserver(resize).observe(frame);
    window.OnlyfagPanelResize({document:doc,defaultWidth:mode==='tradle'?338:280});
  }
  if (mapModes.includes(mode)) {
    document.body.classList.add('quiz-frame-host');
    const frame = document.getElementById('maplab-frame');
    frame.addEventListener('load', () => frameLayout(frame));
    if (frame.contentDocument?.readyState === 'complete') frameLayout(frame);
    return;
  }
  const panelResize = window.OnlyfagPanelResize({defaultWidth:mode==='countries'?425:setupLabels[mode]?220:280,active:() => !document.body.classList.contains('quiz-mapwiz-playing')});
  function update() {
    if(topTen)topTen.hidden=!document.querySelector('.world-game,.country-map-game');
    document.querySelectorAll('.jeopardy-value.done,.jeopardy-value.used').forEach(cell => {
      if (!cell.hasAttribute('aria-disabled')) {cell.setAttribute('aria-disabled','true');cell.setAttribute('aria-label',cell.textContent.trim()+' poeng, allerede valgt');}
    });
    document.querySelectorAll('.world-setup,.country-region-setup,.geo-guessr-setup,.jeopardy-setup').forEach(setup => {
      collectHelp(setup, ':scope > p,.jeopardy-setup-header > p');
    });
    // Keep status inside the engine's own app so a restart removes it atomically.
    document.querySelectorAll('.world-game').forEach(game => {
      const status = game.querySelector(':scope > .world-statusbar');
      if (status) {
        const panel = document.createElement('aside'); panel.className = 'quiz-status-panel';
        game.append(panel); panel.append(status);
      }
    });
    const stage = mode === 'geoguessr' && document.querySelector('.geo-map-stage');
    document.body.classList.toggle('quiz-mapwiz-playing', !!stage);
    if (stage) {
      document.body.classList.add('quiz-integrated-nav');
      if (header.parentElement !== stage) stage.prepend(header);
      if (footer.parentElement !== header) header.append(footer);
      rail.hidden = true;
      panelResize.refresh();
      return;
    }
    let target = document.body.classList.contains('quiz-mobile-streak')&&document.querySelector('.mobile-streak-shell')||document.querySelector('.worldle-side,.geo-hud,.country-map-side,.country-map-bottom-bar,.quiz-status-panel');
    if (mode === 'jeopardy') target = document.querySelector('#jeopardy-shell.playing .jeopardy-side, #jeopardy-shell:not(.playing) .jeopardy-settings');
    document.body.classList.toggle('quiz-integrated-nav', !!target);
    if (target) {
      if (header.parentElement !== target) target.prepend(header);
      if (target.classList.contains('quiz-status-panel')) {
        const game = target.closest('.world-game');
        game.querySelectorAll('#world-play > .world-end').forEach(result => target.insertBefore(result, footer.parentElement === target ? footer : null));
      }
      if (footer.parentElement !== target) target.append(footer);
      rail.hidden = true;
      if (mode === 'countries') {
        const found = document.querySelector('.country-found-section');
        if (found && found.parentElement !== target) target.insertBefore(found, footer);
        const wrap = document.querySelector('.country-map-wrap');
        if (wrap && !wrap.querySelector('.country-zoom-tip')) {
          const tip = document.createElement('span'); tip.className = 'country-zoom-tip';
          tip.textContent = 'Dra for å flytte'; wrap.append(tip);
          if(typeof updateCountryMapProjectionControls==='function')updateCountryMapProjectionControls();
        }
      }
      if (mode === 'geoguessr') {
        collectHelp(target, '.geo-hint');
        const help = target.querySelector(':scope > .quiz-help');
        if (help && help.nextElementSibling !== footer) target.insertBefore(help, footer);
      }
      if (mode === 'geoguessr') {
        const exit = document.querySelector('.geo-map-exit');
        if (exit && exit.parentElement !== target) target.insertBefore(exit, footer);
      }
    } else {
      rail.hidden = false;
      if (header.parentElement !== rail) rail.prepend(header);
      if (footer.parentElement !== rail) rail.append(footer);
    }
    panelResize.refresh();
  }
  const content = document.querySelector('main.content');
  new MutationObserver(update).observe(content, {childList:true,subtree:true});
  matchMedia('(max-width:700px),(max-width:1000px) and (max-height:500px)').addEventListener('change',()=>queueMicrotask(update));
  update();
})();
