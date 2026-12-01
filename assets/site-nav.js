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
    matematikk: ['Matematikk', 'Utforsk ellipser og Mandelbrotmengden, øv på faktorisering og test hvor mange desimaler av π du husker.'],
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
    print: '<path d="M7 9V4h10v5M7 17H4v-7h16v7h-3"/><path d="M7 14h10v6H7zM16.8 12h.5"/>',
    fullscreen: '<path d="M8.5 4H4v4.5M15.5 4H20v4.5M20 15.5V20h-4.5M8.5 20H4v-4.5"/>',
    close: '<path d="m6.5 6.5 11 11m0-11-11 11"/>',
    menu: '<path d="M4 7h16M4 12h16M4 17h16"/>'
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
    'pi-trener': ['π-treneren', 'Øv på desimalene i π og følg din egen rekord.'],
    hurtigfaktorisering: ['Hurtigfaktorisering', 'Øv på å skrive andregradsuttrykk som et produkt av faktorer.'],
    'juniper-green': ['Juniper Green', 'Velg et ubrukt tall som er en faktor eller et multiplum av forrige trekk. Spill mot datamaskinen eller en annen spiller.'],
    ellipse: ['Ellipser', 'Undersøk hvordan brennpunktene og aksene bestemmer ellipsens form.'],
    mandelbrot: ['Mandelbrotmengden', 'Zoom inn i fraktalen og undersøk hvordan iterasjon av komplekse tall danner Mandelbrotmengden.'],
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
    hotspot: ['Hotspot', 'Se hvordan ei vulkansk øyrekke dannes når en plate beveger seg over en varm flekk.'],
    plategrenser: ['Plategrenser', 'Sammenlign det som skjer der jordplater møtes, går fra hverandre eller glir forbi hverandre.'],
    tsunami: ['Tsunami', 'Følg en tsunami fra bevegelsen i havbunnen til bølgen når kysten.'],
    vassdrag: ['Vassdrag og nedbørfelt', 'Følg vannets vei gjennom landskapet.'],
    'geologiske-kart': ['Geologiske kart', 'Undersøk berggrunn og løsmasser i Norge.'],
    'marin-grense': ['Marin grense', 'Se hvor høyt havet sto etter siste istid.'],
    'global-sirkulasjon': ['Global sirkulasjon', 'Bygg opp en modell av de store vindsystemene på jorda.'],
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
    milankovitch: ['Milanković-sykluser', 'Utforsk hvordan endringer i jordas bane og akse påvirker solinnstrålingen.'],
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
    if (id === 'page-nutrition') return descriptions.ernaering;
    if (id === 'page-waves') return descriptions['bolger-straling'];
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

  async function prepare() {
    const hub = /^\/(fysikk2|matematikk|naturfag|geografi)\.html$/.test(path);
    if (path.startsWith('/geografi/') && !hub) {
      const {prepareGeographyNavigation} = await import('./geography/site-nav.js');
      prepareGeographyNavigation();
    } else if (!hub && !['/', '/index.html'].includes(path)) {
      const {prepareStandaloneNavigation} = await import('./standalone-nav.js');
      prepareStandaloneNavigation();
    }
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
    for (const button of document.querySelectorAll('[data-nav-tool]')) {
      button.replaceChildren(icon(button.dataset.navTool));
    }
    let buttons = document.querySelectorAll('[data-info-trigger]');
    if (!buttons.length) {
      const fallback = document.createElement('button');
      fallback.type = 'button';
      fallback.dataset.infoTrigger = '';
      fallback.className = 'of-info-fallback';
      document.body.append(fallback);
      buttons = [fallback];
    }
    wireInfo(buttons);
  }
  // Some hosts build their menu in their own DOMContentLoaded listener.
  if (document.readyState === 'complete') prepare();
  else window.addEventListener('DOMContentLoaded', () => queueMicrotask(prepare), {once: true});
})();
