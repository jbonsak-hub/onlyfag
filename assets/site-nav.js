// Shared presentation for the navigation. Each subject retains its own routes,
// menu state, keyboard controls and saved theme.
(() => {
  'use strict';

  const path = location.pathname;
  const solarWrapper = path === '/prototyper/solsystem.html';
  const solarFrame = /\/fysikk2\.html$/.test(path) && new URLSearchParams(location.search).get('forside') === 'solsystem';
  if (solarWrapper || (self !== top && !solarFrame)) return;

  const subjects = {
    fysikk: ['Fysikk', 'Utforsk fysiske modeller og slå opp formler, konstanter og eksamensoppgaver.'],
    matematikk: ['Matematikk', 'Trekk i en trekløverknute, utforsk Mandelbrotmengden, øv på faktorisering og test hvor mange desimaler av π du husker.'],
    geografi: ['Geografi', 'Undersøk landskap, vær og befolkning med kart, modeller og geografiquizer.'],
    naturfag: ['Naturfag', 'Utforsk kjemi, næringsstoffer og fordøyelse, bølger og stråling med modeller og oppgaver.']
  };

  // All navigation marks share a 24-unit grid and optical centre.
  const drawings = {
    fysikk: '<ellipse cx="12" cy="12" rx="10" ry="4" transform="rotate(-35 12 12)"/><ellipse cx="12" cy="12" rx="10" ry="4" transform="rotate(35 12 12)"/><circle cx="12" cy="12" r="1" fill="currentColor"/>',
    geografi: '<circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4" ry="9"/><path d="M3 12h18"/>',
    matematikk: '<path d="M18 6V4.5H6l7.2 7.5L6 19.5h12V18"/>',
    naturfag: '<path d="M5 18C.9 9.1 8.1 3.6 20.5 3.5c0 12.8-5.7 18.3-13.1 15.1M3.7 21l11-11"/>',
    back: '<path d="M19 12H5m6-6-6 6 6 6"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11.3V16"/><circle cx="12" cy="8" r="1" fill="currentColor" stroke="none"/>',
    close: '<path d="m6.5 6.5 11 11m0-11-11 11"/>',
    reference: '<path d="M3 5.5c3.2-.8 6.5-.2 9 1.6 2.5-1.8 5.8-2.4 9-1.6V18c-3.2-.8-6.5-.2-9 1.6-2.5-1.8-5.8-2.4-9-1.6zM12 7.1v12.5"/>',
    'periodic-table': '<path d="M2.5 4h4.7v7.5h7V7.7h3.5V4h3.8v15.5h-19zM2.5 15.4h19M7.2 11.5v8m7-8v8m3.5-11.8v11.8"/>',
    nuclides: '<path d="M3.5 14.5h5v5h-5zM8.5 9.5h5v5h-5zM8.5 14.5h5v5h-5zM13.5 4.5h5v5h-5zM13.5 9.5h5v5h-5z"/>',
    'hr-diagram': '<path d="M3.5 3.5v16.8h17"/><circle cx="7.5" cy="7" r="1.45"/><circle cx="11.8" cy="11.7" r="1.2"/><circle cx="16.4" cy="16" r="1"/><circle cx="17.9" cy="6.2" r="2.1"/>',
    exam: '<path d="M6.5 3.5H15l3.5 3.6v13.4h-12zM14.5 4v4h4M9.5 12h6M9.5 15.5h4"/>',
    choices: '<rect x="3.5" y="4" width="7" height="7" rx="1.2"/><path d="m5.2 7.5 1.4 1.4 2.5-3M14 7.5h6.5M14 16.5h6.5"/><rect x="3.5" y="13" width="7" height="7" rx="1.2"/>',
    trivia: '<path d="M8 4h8v5c0 3.3-1.8 5.4-4 5.4S8 12.3 8 9zM8 6H4.5v2.2c0 2 1.7 3.4 4 3.4m7-5.6h4v2.2c0 2-1.7 3.4-4 3.4M12 14.5v4.8m-3.6.7h7.2"/>',
    map: '<path d="m3.5 6.3 5.6-2.6 5.8 2.6 5.6-2.6v14l-5.6 2.6-5.8-2.6-5.6 2.6zm5.6-2.6v14m5.8-11.4v14"/>',
    interior: '<path d="m3 15 5-3 3 .8 3.5-2L21 13M3 18.4l5-3 3 .8 3.5-2L21 16.4M6 10l4.8-6 4.5 5.1"/>',
    landforms: '<path d="m2.8 12.5 5-7 4.2 5.3 3.3-4.2 5.8 7.2M3 18.8c4.9 2.9 10.6.8 7.6-1.5-2.3-1.8.2-3.9 4.6-3.6"/>',
    climate: '<path d="M6.2 12a3.8 3.8 0 1 1 7.4-1.6M4 5.7 2.8 4.5M9.7 3.6V2m5.5 3.9 1.2-1.2M3.8 10.2H2"/><path d="M7 19.5a3.8 3.8 0 0 1-.4-7.5 5.1 5.1 0 0 1 9.8 1.1 3.2 3.2 0 1 1 .8 6.4z"/>',
    industry: '<path d="M3.5 20V10.7l6.2-3.5v4l6.1-3.5v5l2.3-.4.5-7.8h2l.6 15.5zM7 16h1m3 0h1m4 0h1"/>',
    population: '<circle cx="9" cy="8" r="3"/><path d="M3 19v-1.4c0-3.2 2.7-5.2 6-5.2s6 2 6 5.2V19m.5-13.7a2.7 2.7 0 0 1 0 5.3m1.6 2.5c2.2.5 3.9 2 3.9 4.5V19"/>',
    'geography-quiz': '<circle cx="12" cy="12" r="9"/><path d="m15.6 8.4-1.9 5.3-5.3 1.9 1.9-5.3z"/>',
    chemistry: '<path d="M9 3h6m-5.1 0v6.5L4.5 18a1.7 1.7 0 0 0 1.4 2.5h12.2a1.7 1.7 0 0 0 1.4-2.5l-5.4-8.5V3M7 14.7h10"/>',
    nutrition: '<path d="M12 7c1-2.6 3.1-4.1 5.5-4.1-.4 2-1.7 3.5-3.9 4.2M11.8 7.1c-.2-1.7-1.3-2.7-2.8-3.4M12 8.7c-2.4-1.5-5.3-1.4-6.8.6-2.2 3.1-.2 9.6 3.2 10.9 1.2.4 2.3-.1 3.6-.5 1.3.4 2.4.9 3.6.5 3.4-1.3 5.4-7.8 3.2-10.9-1.5-2-4.4-2.1-6.8-.6z"/>',
    waves: '<path d="M2 12c1.6 0 2.4-6.5 5-6.5 3.2 0 3.4 13 7 13 3.1 0 3.7-10.5 5.9-10.5 1.1 0 1.5 2.1 2.1 3.7"/>',
    factor: '<rect x="9.5" y="3" width="5" height="5" rx="1"/><path d="M12 8v3.6m-6 4.3v-4.3h12v4.3"/><rect x="3.5" y="16" width="5" height="5" rx="1"/><rect x="15.5" y="16" width="5" height="5" rx="1"/>',
    fractal: '<path d="M8 12.3c-2.4 1.4-4.7-.1-4.6-2.2.2-2.3 2.6-3.4 4.4-1.8.8-3.8 4.6-5.5 7.5-4.4 3.5 1.3 4.7 5 3.1 7.7 1.9.3 3 1.9 2.5 3.4-.5 1.6-2.1 2.3-3.6 1.6-.5 2.6-2.5 4.3-4.9 4-3.4-.4-4.1-3.6-2.2-5.6-1.2-.5-1.9-1.5-2.2-2.7z"/>',
    circle: '<circle cx="12" cy="12" r="8.5"/><path d="m4.6 16.2 14.8-8.4"/><circle cx="12" cy="12" r="1" fill="currentColor"/>',
    game: '<rect x="3.5" y="3.5" width="17" height="17" rx="2.4"/><path d="M9 4v16M15 4v16M4 9h16M4 15h16"/>',
    spiral: '<path d="M20.8 11.4c.6 5.7-3.6 9.5-8.7 9.1-5.3-.3-9-4.6-8.6-9.6.4-4.6 4.3-7.8 8.6-7.5 4.1.3 6.8 3.6 6.5 7.1-.3 3.4-2.9 5.7-5.9 5.4-2.7-.3-4.7-2.2-4.4-4.7.2-2.2 1.9-3.7 3.8-3.4 1.8.2 2.9 1.5 2.6 3-.2 1.1-1.1 1.9-2.2 1.7"/>',
    menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
    collapse: '<path d="m14.5 5.5-6.5 6.5 6.5 6.5"/>'
  };

  function icon(name) {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('class', 'of-icon');
    svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('focusable', 'false');
    svg.setAttribute('fill', 'none');
    svg.setAttribute('stroke', 'currentColor');
    svg.setAttribute('stroke-width', '1.7');
    svg.setAttribute('stroke-linejoin', 'round');
    svg.setAttribute('stroke-linecap', 'round');
    svg.innerHTML = drawings[name];
    return svg;
  }

  const descriptions = {
    'hr-diagram': ['HR-diagrammet', 'Se hvordan temperatur, lysstyrke og radius henger sammen for stjerner og stjernehoper.'],
    nuklidekart: ['Nuklidekartet', 'Undersøk isotoper, henfall og bindingsenergi i et kart over atomkjerner.'],
    utskrift: ['Formelarket', 'Sett sammen et utskriftsklart ark med de formlene, tabellene og figurene du trenger.'],
    fysikkformler: ['Fysikkformler', 'Slå opp formler etter tema eller sett sammen et formelark til utskrift.'],
    'matematiske-formler': ['Matematiske formler', 'Slå opp matematiske sammenhenger som brukes i fysikk.'],
    periodesystem: ['Periodesystemet', 'Velg et grunnstoff og sammenlign atomenes egenskaper.'],
    konstanter: ['Fysiske konstanter', 'Slå opp verdier og enheter for fysiske konstanter.'],
    prefikser: ['SI-prefikser', 'Se hvilket symbol og hvilken tierpotens som hører til hvert prefiks.'],
    greske: ['Greske bokstaver', 'Slå opp navnet og se stor og liten form av hver bokstav.'],
    'pi-trener': ['π', 'Øv på desimalene i π og følg din egen rekord.'],
    hurtigfaktorisering: ['Hurtigfaktorisering', 'Øv på å skrive andregradsuttrykk som et produkt av faktorer.'],
    'juniper-green': ['Juniper Green', 'Velg et ubrukt tall som er en faktor eller et multiplum av forrige trekk. Spill mot datamaskinen eller en annen spiller.'],
    ellipse: ['Ellipser', 'Undersøk hvordan brennpunktene og aksene bestemmer ellipsens form.'],
    mandelbrot: ['Mandelbrotmengden', 'Hvert punkt på skjermen er et tall c. Start med z = 0 og regn ut z² + c om og om igjen. Hvis tallene aldri vokser seg store, er punktet med i den svarte mengden. Fargene viser hvor fort de andre slipper unna.'],
    solsystem: ['Solsystemet', 'Roter solsystemet og se nærmere på planetene og asteroidebeltet.'],
    geogrid: ['GeoGrid', 'Fyll rutenettet med land som passer til både raden og kolonnen.'],
    geoguessr: ['GeoGuessr', 'Bruk det du ser i et landskap til å plassere det på kartet.'],
    globle: ['Globle', 'Gjett landet og bruk avstanden fra hvert forsøk til å komme nærmere.'],
    worldle: ['Worldle', 'Kjenn igjen landet ut fra omrisset.'],
    travle: ['Travle', 'Finn en sammenhengende rute gjennom landene på kartet.'],
    tradle: ['Tradle', 'Finn landet ved å studere varene det eksporterer.'],
    statle: ['Statle', 'Plasser USAs 50 delstater på kartet, og prøv deg på delstatshovedstedene.'],
    jeopardy: ['Jeopardy', 'Velg en kategori og en poengsum på geografibrettet.'],
    flaggquiz: ['Flaggquizen', 'Kjenn igjen landene ut fra flaggene deres.'],
    hovedstadsquiz: ['Hovedstadsquizen', 'Test hvilke hovedsteder du kan knytte til riktig land.'],
    landquiz: ['Landquizen', 'Finn land på kartet eller globusen, verdensdel for verdensdel.'],
    stedsquiz: ['Kjente steder på jorda', 'Test hvor godt du kjenner igjen kjente steder rundt om i verden.'],
    mapwiz: ['MapWiz', 'Test stedskunnskapene dine på kartet.'],
    'mapwiz-steder': ['Stedskatalogen', 'Bla gjennom stedene som er med i MapWiz.'],
    kart: ['Kart', 'Utforsk kartet og prøv deg på kartoppgavene.'],
    fylker: ['Norske fylker', 'Finn fylkene på norgeskartet.'],
    kommuner: ['Norske kommuner', 'Øv på å plassere kommunene på kartet.'],
    'oslo-bydeler': ['Oslo', 'Bli kjent med bydelene og stedene i Oslo.'],
    platedrift: ['Platedrift og landformer', 'Se steg for steg hva som skjer der platene møtes, går fra hverandre eller glir forbi hverandre, og hvordan Hawaii blir til.'],
    geofarer: ['Geofarer', 'Se hvordan jordskjelv, tsunamier og vulkanutbrudd oppstår, og hva de kan gjøre.'],
    historie: ['Norges geologiske historie', 'Følg Norge fra de eldste steinene til i dag: kollisjoner, fjellkjeder, vulkaner, olje og istider.'],
    vassdrag: ['Vassdrag og nedbørfelt', 'Følg vannets vei gjennom landskapet.'],
    'geologiske-kart': ['Geologiske kart', 'Undersøk berggrunn og løsmasser i Norge.'],
    'marin-grense': ['Marin grense', 'Se hvor høyt havet sto etter siste istid.'],
    'lokal-sirkulasjon': ['Lokal sirkulasjon', 'Se hvordan varm luft stiger, hvordan solgangsbris oppstår, og hvorfor vinden følger isobarene.'],
    'global-sirkulasjon': ['Global sirkulasjon', 'Følg energien fra sola gjennom lufta til regn, vind og vegetasjon.'],
    maplab: ['Kartlaboratoriet', 'Utforsk verden med ulike kartlag.'],
    'bolger-straling': ['Bølger og stråling', 'Undersøk bølgefenomener, lys og stråling med modeller og oppgaver.'],
    ernaering: ['Næringsstoffer og fordøyelsen', 'Øv på næringsstoffene, hvordan maten fordøyes og hvordan kroppen bruker energien.'],
    irrasjonal: ['Sifferlaboratoriet', 'Se desimalene bli til bilder og let etter mønstre i ulike tall.'],
    klassekart: ['Klassekart', 'Lag og tilpass en plassering av elevene i klasserommet.'],
    puggenavn: ['Elevbilder', 'Øv på navn ved hjelp av puggekort med elevbilder.'],
    quizlab: ['QuizLab', 'Sett sammen en quiz og led den for en gruppe.'],
    jobb: ['Jobb', 'Samling av verktøy for undervisning og klassearbeid.'],
    quiz: ['Quizlab', 'Bli med i en quiz og svar på spørsmål sammen med de andre deltakerne.'],
    prototyper: ['Prototyper', 'Prøv undervisningsmodeller og verktøy som er under utvikling.'],
    derivert: ['Den deriverte', 'Undersøk sammenhengen mellom en graf, tangentens stigningstall og den deriverte.'],
    'jord-mane-sol': ['Jord, måne og sol', 'Undersøk hvordan plasseringen av jorda, månen og sola påvirker det vi ser på himmelen.'],
    'arstider-solbane': ['Årstider og solbane', 'Se hvordan solbanen endrer seg med årstid og breddegrad.'],
    milankovitch: ['Milankovitch-sykluser', 'Endre jordas bane og akse, og se hvordan sommersola i nord får isen til å vokse eller smelte.'],
    'michelson-morley': ['Michelson–Morley', 'Følg lyset gjennom interferometeret i forsøket til Michelson og Morley.'],
    'relativistisk-akselerasjon': ['Relativistisk mekanikk', 'Sammenlign klassiske og relativistiske beregninger når farten nærmer seg lysfarten.'],
    relativitetslab: ['Relativitetslab', 'Utforsk hendelser og referansesystemer i et romtidsdiagram.'],
    kilder: ['Bildekilder', 'Kilder og lisenser for bildene brukt i solsystemet.'],
    '404': ['OnlyFag', 'Gå til fagoversikten for å finne en side.']
  };
  const main = ['OnlyFag', 'Oppgaver, modeller og oppslagsverk i fysikk, matematikk, geografi og naturfag.'];

  function sectionInfo(section) {
    if (!section) return null;
    const id = section.id;
    const topic = id.replace(/^(?:indre|ytre)-/, '');
    if (descriptions[topic]) return descriptions[topic];
    if (id === 'indre-fagstoff') return ['Fagstoff: indre krefter', 'Jordas oppbygning, platene, vulkaner, jordskjelv, bergarter og Norges historie, med én figur til hvert tema.'];
    if (id === 'page-nutrition') return descriptions.ernaering;
    if (id === 'page-waves') return descriptions['bolger-straling'];
    if (id === 'klima-lokal-sirkulasjon') return descriptions['lokal-sirkulasjon'];
    if (id === 'klima-sirkulasjon') return descriptions['global-sirkulasjon'];
    if (id === 'kart-laboratorium') return descriptions.maplab;
    const heading = section.querySelector('h2')?.textContent.trim();
    if (/^(eksamen|losning)-/.test(id)) {
      const title = section.querySelector('iframe')?.title;
      if (title) return [title, id.startsWith('eksamen-') ? 'Les eksamensoppgavene, eller åpne løsningsforslaget fra fagmenyen.' : 'Følg utregningene og resonnementene i løsningsforslaget.'];
    }
    if (!heading) return null;
    if (id.startsWith('mc-')) return [heading.replace(/^.*?– /, ''), 'Øv på flervalgsoppgaver fra eksamen i Fysikk 2.'];
    if (id === 'page-subjects') return subjects.naturfag;
    if (id.startsWith('page-')) return [heading, 'Løs oppgaver og få tilbakemelding på svarene dine i kjemi.'];
    if (id.endsWith('-begreper')) return [heading, 'Slå opp fagbegrepene og forklaringene som hører til dette temaet.'];
    if (id.endsWith('-sporsmal')) return [heading, 'Test fagkunnskapene dine med oppgaver om dette temaet.'];
    const lead = section.querySelector('p.lead');
    const sentence = lead?.textContent.trim().split(/(?<=[.!?])\s/, 1)[0];
    if (sentence && sentence.length <= 180) return [heading, sentence];
    return null;
  }

  function pageInfo() {
    const parts = path.split('/').filter(Boolean);
    let key = (parts.at(-1) || '').replace(/\.html$/, '');
    if (key === 'index') key = parts.at(-2) || '';
    const subject = subjects[document.body.dataset.subject];
    if (document.body.dataset.pageDescription) return [document.body.dataset.pageName || document.title.split(' – ')[0], document.body.dataset.pageDescription];
    if (document.querySelector('[data-subject-nav]') && ['fysikk2','geografi','matematikk','naturfag'].includes(key)) {
      const active = document.querySelector('.page-section.active, .page.active');
      const detail = sectionInfo(active);
      if (detail) return detail;
      if (solarFrame && document.body.classList.contains('solar-home')) return descriptions.solsystem;
      return subject || main;
    }
    if (descriptions[key]) return descriptions[key];
    if (key === 'matematikk_phi') return subjects.matematikk;
    if (key === 'fysikk1') return ['Fysikk 1', 'Utforsk modeller og oppgaver fra Fysikk 1.'];
    if (!key) return main;
    const title = document.title.split(/\s[·|–—]\s/)[0].trim();
    return [title, document.querySelector('meta[name="description"]')?.content || subject?.[1] || main[1]];
  }

  function wireInfo(buttons) {
    const panel = document.createElement('dialog');
    panel.className = 'of-about';
    panel.id = 'onlyfag-sideinfo';
    panel.setAttribute('aria-labelledby', 'of-info-title');
    panel.setAttribute('aria-describedby', 'of-info-copy');
    panel.innerHTML = '<div class="of-about-head"><h2 id="of-info-title"></h2><button type="button" aria-label="Lukk sideinformasjon"></button></div><p id="of-info-copy"></p><footer>Jack Bonsak, Elvebakken vgs</footer>';
    // A parent drawer has its own outside-press and Escape handlers.
    panel.addEventListener('pointerdown', event => event.stopPropagation());
    panel.addEventListener('keydown', event => {
      if (event.key === 'Escape') event.stopPropagation();
    });
    const close = panel.querySelector('button');
    close.append(icon('close'));
    close.addEventListener('click', () => panel.close());
    panel.addEventListener('click', event => {
      const rect = panel.getBoundingClientRect();
      if (event.target === panel && (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom)) panel.close();
    });
    let opener;
    panel.addEventListener('close', () => {
      opener?.setAttribute('aria-expanded', 'false');
      opener?.focus({ preventScroll: true });
    });
    document.body.append(panel);
    function place() {
      if (!panel.open || !opener) return;
      const rect = opener.getBoundingClientRect();
      const gutter = 10;
      panel.style.left = Math.max(gutter, Math.min(rect.left, innerWidth - panel.offsetWidth - gutter)) + 'px';
      const below = rect.bottom + 8;
      panel.style.top = (below + panel.offsetHeight <= innerHeight - gutter ? below : Math.max(gutter, rect.top - panel.offsetHeight - 8)) + 'px';
    }
    window.addEventListener('resize', place);
    for (const button of buttons) {
      button.replaceChildren(icon('info'));
      button.setAttribute('aria-label', 'Om denne siden');
      button.title = 'Om denne siden';
      button.setAttribute('aria-haspopup', 'dialog');
      button.setAttribute('aria-controls', panel.id);
      button.setAttribute('aria-expanded', 'false');
      button.addEventListener('click', () => {
        opener = button;
        const [name, description] = pageInfo();
        panel.querySelector('h2').textContent = name;
        panel.querySelector('p').textContent = description;
        button.setAttribute('aria-expanded', 'true');
        panel.showModal();
        place();
      });
    }
  }

  function setupSubjectTools(toolbar) {
    const fullscreen = toolbar.querySelector('[data-nav-tool="fullscreen"]');
    const print = toolbar.querySelector('[data-nav-tool="print"]');
    toolbar.setAttribute('role', 'group');
    toolbar.setAttribute('aria-label', 'Sideverktøy');
    function updateFullscreen() {
      const active = Boolean(document.fullscreenElement);
      fullscreen.setAttribute('aria-pressed', String(active));
      fullscreen.title = active ? 'Avslutt fullskjerm' : 'Fullskjerm';
    }
    updateFullscreen();
    document.addEventListener('fullscreenchange', updateFullscreen);
    fullscreen.addEventListener('click', () => {
      if (document.fullscreenElement) document.exitFullscreen();
      else document.documentElement.requestFullscreen?.();
    });
    print.addEventListener('click', () => {
      if (document.body.dataset.subject === 'geografi' && typeof window.saveAsPdf === 'function') {
        window.saveAsPdf();
        return;
      }
      // Embedded subject tools prepare their own chart or worksheet for print.
      const frame = document.querySelector('.page-section.active iframe[src], .page.active iframe[src]');
      if (frame?.contentDocument?.body && frame.contentWindow) {
        frame.contentWindow.print();
        return;
      }
      window.print();
    });
  }

  function setupMenuWidth(separator) {
    const root = document.documentElement;
    const geography = document.body.hasAttribute('data-geography-page');
    const min = geography ? 176 : 240;
    const limit = 680;
    const sharedKey = 'onlyfag-menu-width';
    const key = geography ? 'onlyfag-geografi-menu-width' : sharedKey;
    const oldKeys = {
      fysikk: 'fys2-sidebar-width', geografi: 'geoSidebarWidth',
      naturfag: 'naturfagSidebarWidthV40', matematikk: 'onlyfag-math-sidebar'
    };
    const desktop = matchMedia('(min-width:861px)');
    const max = () => Math.max(min, Math.min(limit, Math.floor(innerWidth / 2)));
    let preferred = 248;
    let current = preferred;
    let drag;
    function save() {
      try { localStorage.setItem(key, String(preferred)); } catch {}
    }
    try {
      // Inherit the existing width when no preference is saved for this layout.
      const keys = new Set([key, sharedKey, oldKeys[document.body.dataset.subject], ...Object.values(oldKeys)]);
      for (const oldKey of keys) {
        const value = Number(localStorage.getItem(oldKey));
        if (Number.isFinite(value) && value > 0) {
          preferred = Math.round(Math.max(min, Math.min(limit, value)));
          if (oldKey !== key) save();
          break;
        }
      }
    } catch {}
    separator.setAttribute('role', 'separator');
    separator.setAttribute('aria-orientation', 'vertical');
    separator.setAttribute('aria-label', 'Endre bredden på fagmenyen');
    separator.title = 'Endre menybredden ved å dra eller bruke piltastene';
    separator.setAttribute('aria-valuemin', min);
    separator.tabIndex = 0;
    const nav = document.querySelector('[data-subject-nav]');
    if (!nav.id) nav.id = 'onlyfag-subject-navigation';
    separator.setAttribute('aria-controls', nav.id);
    function apply() {
      if (!desktop.matches) return;
      current = Math.max(min, Math.min(max(), preferred));
      root.style.setProperty('--of-nav-width', current + 'px');
      separator.setAttribute('aria-valuenow', current);
      separator.setAttribute('aria-valuemax', max());
    }
    function setWidth(value) {
      preferred = Math.round(Math.max(min, Math.min(max(), value)));
      apply();
    }
    function finish() {
      save();
      // Existing full-width diagrams and formulae respond to resize notifications.
      window.dispatchEvent(new Event('resize'));
    }
    apply();
    window.addEventListener('resize', apply);
    separator.addEventListener('pointerdown', event => {
      if (event.button !== 0 || !desktop.matches) return;
      event.preventDefault();
      drag = {id: event.pointerId, x: event.clientX, width: current};
      separator.setPointerCapture(event.pointerId);
      document.body.classList.add('of-resizing');
    });
    separator.addEventListener('pointermove', event => {
      if (drag?.id === event.pointerId) setWidth(drag.width + event.clientX - drag.x);
    });
    separator.addEventListener('lostpointercapture', () => {
      if (!drag) return;
      drag = undefined;
      document.body.classList.remove('of-resizing');
      finish();
    });
    separator.addEventListener('keydown', event => {
      const step = event.shiftKey ? 32 : 8;
      const values = {ArrowLeft: current - step, ArrowRight: current + step, Home: min, End: max()};
      if (!Object.hasOwn(values, event.key)) return;
      event.preventDefault();
      setWidth(values[event.key]);
      finish();
    });
    window.addEventListener('storage', event => {
      if (event.key !== key) return;
      preferred = Number(event.newValue) || 248;
      apply();
    });
  }

  function setupMenuCollapse(nav) {
    const desktop = matchMedia(nav.dataset.navMinimizable || '(min-width:861px)');
    const temporary = nav.hasAttribute('data-nav-start-closed');
    const key = nav.dataset.navPreference || 'onlyfag-menu-minimized';
    const button = document.createElement('button');
    button.type = 'button';
    button.dataset.navCollapse = '';
    if (!nav.id) nav.id = 'onlyfag-subject-navigation';
    button.setAttribute('aria-controls', nav.id);
    button.append(icon('collapse'));
    nav.before(button);
    let minimized = false;

    function apply() {
      const collapsed = desktop.matches && minimized;
      const changed = document.body.classList.contains('of-nav-minimized') !== collapsed;
      const focus = document.activeElement;
      button.hidden = !desktop.matches;
      if (collapsed && (nav.contains(focus) || focus?.matches('[data-nav-resizer]'))) {
        button.focus({preventScroll:true});
      }
      document.body.classList.toggle('of-nav-minimized', collapsed);
      if (button.hidden && focus === button) {
        const mobileMenu = [...document.querySelectorAll('[data-menu-trigger], #menu-button')].find(el => el.offsetWidth);
        mobileMenu?.focus({preventScroll:true});
      }
      button.setAttribute('aria-expanded', String(!collapsed));
      button.title = collapsed ? 'Vis sidemenyen' : 'Minimer sidemenyen';
      button.setAttribute('aria-label', button.title);
      if (changed) window.dispatchEvent(new Event('resize'));
    }
    function restore() {
      try { minimized = temporary || localStorage.getItem(key) === '1'; } catch {}
      apply();
    }
    restore();
    button.addEventListener('click', () => {
      minimized = !minimized;
      if (!temporary) try { localStorage.setItem(key, minimized ? '1' : '0'); } catch {}
      apply();
    });
    desktop.addEventListener('change', apply);
    window.addEventListener('storage', event => {
      if (!temporary && (event.key === key || event.key === null)) restore();
    });
    window.addEventListener('pageshow', event => { if (event.persisted) restore(); });
  }

  async function prepare() {
    const hub = /^\/(fysikk2|matematikk|naturfag|geografi)\.html$/.test(path);
    if (path.startsWith('/geografi/') && !hub) {
      const {prepareGeographyNavigation} = await import('./geography/site-nav.js?v=20261201-2');
      prepareGeographyNavigation();
    } else if (!hub && !['/', '/index.html'].includes(path)) {
      const {prepareStandaloneNavigation} = await import('./standalone-nav.js?v=20261213-nuklidekart');
      prepareStandaloneNavigation();
    }
    const toolbar = document.querySelector('[data-nav-tools]');
    if (toolbar) setupSubjectTools(toolbar);
    const separator = document.querySelector('[data-nav-resizer]');
    if (separator) setupMenuWidth(separator);
    const collapsibleNav = document.querySelector('[data-subject-nav], [data-nav-minimizable]');
    if (collapsibleNav) setupMenuCollapse(collapsibleNav);
    const subject = document.body.dataset.subject;
    if (subjects[subject]) {
      for (const link of document.querySelectorAll('[data-subject-home]')) {
        link.replaceChildren(icon(subject), document.createTextNode(subjects[subject][0]));
        link.title = 'Til forsiden for ' + subjects[subject][0].toLocaleLowerCase('nb');
      }
    }
    for (const link of document.querySelectorAll('[data-site-back]')) {
      const label = document.createElement('span');
      label.textContent = 'OnlyFag';
      link.replaceChildren(icon('back'), label);
      link.setAttribute('aria-label', 'Til hovedsiden for OnlyFag');
      link.title = 'Til hovedsiden for OnlyFag';
    }
    for (const button of document.querySelectorAll('[data-menu-trigger]')) {
      button.replaceChildren(icon('menu'), document.createTextNode('Fagmeny'));
    }
    for (const row of document.querySelectorAll('[data-nav-icon]')) {
      const mark = icon(row.dataset.navIcon);
      mark.classList.add('of-topic-icon');
      row.prepend(mark);
    }
    let buttons = document.querySelectorAll('[data-info-trigger]');
    if (!buttons.length && !document.querySelector('[data-info-native]')) {
      const fallback = document.createElement('button');
      fallback.type = 'button';
      fallback.dataset.infoTrigger = '';
      fallback.className = 'of-info-fallback';
      document.body.append(fallback);
      buttons = [fallback];
    }
    if (buttons.length) wireInfo(buttons);
  }
  // Some hosts build their menu in their own DOMContentLoaded listener.
  if (document.readyState === 'complete') prepare();
  else window.addEventListener('DOMContentLoaded', () => queueMicrotask(prepare), {once: true});
})();

