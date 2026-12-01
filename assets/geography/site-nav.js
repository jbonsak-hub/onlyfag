function subjectLink() {
  const link = document.createElement('a');
  link.href = '/geografi.html';
  link.textContent = 'Geografi';
  link.setAttribute('data-subject-home', '');
  return link;
}

function siteLink() {
  const link = document.createElement('a');
  link.href = '/';
  link.textContent = 'OnlyFag';
  link.setAttribute('data-site-back', '');
  return link;
}

function infoButton() {
  const button = document.createElement('button');
  button.type = 'button';
  button.setAttribute('data-info-trigger', '');
  return button;
}

function lessonNavigation(header) {
  const group = document.createElement('div');
  group.className = 'geo-lesson-links';
  const menu = document.createElement('button');
  menu.type = 'button';
  menu.setAttribute('data-menu-trigger', '');
  menu.setAttribute('aria-label', 'Åpne geografimenyen');
  const links = document.createElement('nav');
  links.id = 'geo-lesson-menu';
  links.setAttribute('aria-label', 'Geografimeny');
  links.setAttribute('popover', 'auto');
  menu.setAttribute('popovertarget', links.id);
  menu.setAttribute('aria-controls', links.id);
  const sections = [
    ['Kart', 'projection'], ['Indre krefter', 'indre-fagstoff'], ['Ytre krefter', 'ytre-fagstoff'],
    ['Vær og klima', 'klima-fagstoff'], ['Ressurser og næring', 'ressurs-fagstoff'],
    ['Demografi', 'demografi-fagstoff'], ['Fakta og quiz', 'verden-quiz']
  ];
  const context = header.querySelector('a[href]');
  if (context) {
    const section = sections.find(([, id]) => '#' + id === context.hash);
    const mapName = {'#indre-geologiske-kart': 'Geologiske kart', '#ytre-marin-grense': 'Marin grense'}[context.hash];
    if (section || mapName) context.textContent = '← ' + (section?.[0] || mapName);
    links.append(context);
  }
  for (const [name, section] of sections) {
    const anchor = document.createElement('a');
    anchor.href = '/geografi.html#' + section;
    anchor.textContent = name;
    if (anchor.href !== context?.href) links.append(anchor);
  }
  links.append(siteLink());
  group.append(subjectLink(), menu, infoButton());
  header.prepend(group);
  document.body.append(links);
  const place = () => {
    const rect = menu.getBoundingClientRect();
    links.style.left = Math.max(6, Math.min(rect.left, innerWidth - links.offsetWidth - 6)) + 'px';
    links.style.top = Math.min(rect.bottom + 4, innerHeight - links.offsetHeight - 6) + 'px';
  };
  links.addEventListener('toggle', event => {
    const open = event.newState === 'open';
    menu.setAttribute('aria-expanded', String(open));
    if (open) place();
  });
  menu.setAttribute('aria-expanded', 'false');
  window.addEventListener('resize', () => { if (links.matches(':popover-open')) place(); });
}

export function prepareGeographyNavigation() {
  if (window.self !== window.top || !location.pathname.startsWith('/geografi/') ||
      document.querySelector('meta[http-equiv="refresh" i], [data-info-trigger]')) return;
  document.body.dataset.subject = 'geografi';
  const css = document.createElement('link');
  css.rel = 'stylesheet';
  css.href = '/assets/geography/site-nav.css';
  document.head.append(css);

  const drawer = document.querySelector('body[data-quiz] nav.sidebar');
  if (drawer) {
    drawer.querySelector('h1').replaceChildren(subjectLink(), infoButton());
    drawer.querySelector('.onlyfag-back-arrow').setAttribute('data-site-back', '');
    const header = document.querySelector('.quiz-external-tools, .quiz-page-header');
    const home = subjectLink();
    header.prepend(home);
    if (header.classList.contains('quiz-external-tools')) {
      header.append(document.querySelector('.quiz-external-overview'));
    }
    header.querySelector('.quiz-page-menu').setAttribute('data-menu-trigger', '');
    drawer.querySelectorAll('.menu-header').forEach(group => group.setAttribute('data-nav-group', ''));
    // Globle, Geogrid, Travle and Tradle place the quiz's native menu inside its map frame.
    const frame = document.querySelector('.quiz-frame-host #maplab-frame');
    if (frame) {
      const showFrameHome = () => {
        const doc = frame.contentDocument;
        const nav = doc?.querySelector('.quiz-frame-nav');
        if (!nav || nav.querySelector('[data-subject-home]')) return;
        const link = home.cloneNode(true);
        link.target = '_top';
        nav.prepend(link);
        doc.head.append(css.cloneNode());
      };
      frame.addEventListener('load', showFrameHome);
      queueMicrotask(showFrameHome);
    }
    return;
  }

  const mapMenu = document.querySelector('dialog#geoMenu .geo-menu-head');
  if (mapMenu) {
    const home = mapMenu.querySelector('a');
    home.setAttribute('data-subject-home', '');
    const row = document.createElement('span');
    row.className = 'geo-menu-title';
    home.replaceWith(row);
    row.append(home, infoButton());
    mapMenu.parentElement.querySelector('nav').append(siteLink());
    for (const button of document.querySelectorAll('.geo-menu-toggle')) {
      button.before(subjectLink());
      button.setAttribute('data-menu-trigger', '');
    }
    return;
  }

  const header = document.querySelector('.catalog-topbar, header.lab-header, header.lab-head, header.toolbar, header.masthead, .tsunami .topbar');
  if (header) lessonNavigation(header);
}
