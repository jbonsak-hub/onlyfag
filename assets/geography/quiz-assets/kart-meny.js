// Keep the subject drawer independent of the resizable quiz controls.
(() => {
  const body=document.body, dialog=document.getElementById('geoMenu');
  if(!dialog || window.top!==window.self)return;
  const groups=[
    ["map","Kart",[["projection","Kartprojeksjoner"],["coordinates","Koordinater"],["coordinatequiz","↳ Test deg selv"],["routes","Flyruter"],["antipodes","Antipoder"],["scale","Målestokk"],["terrain","Høydekurver og terreng"],["daynight","Hvor er sola?"],["kart-begreper","Begrepsliste"]]],
    ["interior","Indre krefter og landformer",[["indre-fagstoff","Fagstoff"],["indre-geologiske-kart","Berggrunn og løsmasser"],["indre-plategrenser","Plategrenser"],["indre-hotspot","Hotspot-vulkanisme"],["indre-tsunami","Tsunami"],["indre-begreper","Begrepsliste"],["indre-sporsmal","Test deg selv"]]],
    ["landforms","Ytre krefter og landformer",[["ytre-fagstoff","Fagstoff"],["ytre-vassdrag","Vassdrag og nedbørfelt"],["ytre-marin-grense","Marin grense"],["ytre-begreper","Begrepsliste"],["ytre-sporsmal","Test deg selv"]]],
    ["climate","Vær og klima",[["klima-fagstoff","Fagstoff"],["klima-sirkulasjon","Global sirkulasjon"],["system","Jord · måne · sol"],["seasons","Årstider og solbane"],["milankovitch","Milankovitch-sykluser"],["klima-oppvarming","Hva varmer verden?"],["klima-begreper","Begrepsliste"],["klima-sporsmal","Test deg selv"]]],
    ["industry","Ressurser, næring, lokalisering og interessekonflikter",[["ressurs-fagstoff","Fagstoff"],["ressurs-begreper","Begrepsliste"],["ressurs-sporsmal","Test deg selv"]]],
    ["population","Demografi",[["demografi-fagstoff","Fagstoff"],["demografi-overgang","Demografisk overgang"],["demografi-pyramider","Befolkningspyramider"],["demografi-begreper","Begrepsliste"],["demografi-sporsmal","Test deg selv"]]],
    ["geography-quiz","Fakta og quiz",[["verden-land","Verdens land"],["verden-quiz","Geo-quiz"]]]
  ];
  const topics=groups.map(([icon,title,links])=>
    '<details class="menu-item"><summary data-nav-group data-nav-icon="'+icon+'">'+title+'</summary><div class="submenu">'+
    links.map(([id,label])=>'<a class="submenu-item" href="/geografi.html#'+id+'">'+label+'</a>').join('')+'</div></details>').join('');
  const home='<a href="/geografi.html" data-subject-home>Geografi</a>';
  const back='<a href="/" data-site-back>OnlyFag</a>';
  const about='<button type="button" data-info-trigger aria-label="Om OnlyFag"></button>';
  body.dataset.subject='geografi';
  body.setAttribute('data-geography-page','');
  body.classList.add('atlas-nav','of-nav-minimized');
  body.insertAdjacentHTML('afterbegin',`
    <nav class="sidebar" id="geography-navigation" data-subject-nav data-nav-start-closed aria-label="Geografimeny">
      <h1>${home}<button type="button" data-nav-theme aria-label="Lys eller mørk modus" title="Lys eller mørk modus"></button>${about}</h1>
      ${topics}
      <div class="sidebar-tools" data-nav-tools aria-label="Sideverktøy">
        <button type="button" data-nav-tool="print" title="Skriv ut" aria-label="Skriv ut" data-icon-only></button>
        <button type="button" data-nav-tool="fullscreen" title="Fullskjerm" aria-label="Fullskjerm" data-icon-only></button>
      </div>${back}
    </nav><div data-nav-resizer title="Dra for å endre bredden på menyen"></div>`);
  document.querySelector('#geography-navigation [data-nav-theme]').onclick=()=>document.querySelector('.map-theme-toggle')?.click();
  dialog.querySelector('nav').innerHTML=topics+back;
  dialog.querySelector('.geo-menu-head a').outerHTML=home+about;
  for(const nav of [document.getElementById('geography-navigation'),dialog]){
    const sections=nav.querySelectorAll('details');
    sections.forEach(section=>section.addEventListener('toggle',()=>{
      if(section.open)for(const other of sections)if(other!==section)other.open=false;
    }));
  }
  for (const el of document.querySelectorAll('.map-toolbar')) {
    el.insertAdjacentHTML('afterbegin',home);
    el.querySelector('.map-theme-toggle').setAttribute('data-nav-theme','');
    const menu=el.querySelector('.geo-menu-toggle');
    menu.setAttribute('data-menu-trigger','');
    menu.setAttribute('aria-label','Åpne geografimenyen');
    menu.title='Åpne geografimenyen';
  }
  // The floatable world-map panel uses viewport coordinates. Keep its handle in reach.
  function boundPanel(){
    if(body.dataset.physical!=='true')return;
    const panel=document.querySelector('.game-panel');
    const edge=document.querySelector('.game').getBoundingClientRect().left;
    if(panel.style.left && panel.getBoundingClientRect().left<edge+8)panel.style.left=(edge+8)+'px';
  }
  addEventListener('resize',boundPanel);
  addEventListener('pointerup',boundPanel);
})();

