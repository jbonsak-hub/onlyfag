// Reuse each tool's own header or topic menu when it is opened in its own tab.
// Embedded tools already have the navigation of the surrounding subject page.
const subjectURLs = {
  fysikk: '/fysikk2.html',
  matematikk: '/matematikk.html',
  naturfag: '/naturfag.html',
  geografi: '/geografi.html'
};

const pages = {
  '/404.html': {bar: 'body', before: 'body > h1'},
  '/data/fysikk2/formelark/utskrift.html': {subject: 'fysikk', bar: '.toolbar', before: '.toolbar strong'},
  '/data/fysikk2/hr-diagram.html': {subject: 'fysikk', bar: '.hr-heading', before: '.hr-heading h1', context: '#hr-back'},
  '/data/fysikk2/nuklidekart.html': {subject: 'fysikk', bar: '.topbar', before: '.topbar .brand'},
  '/fysikk1.html': {subject: 'fysikk', bar: 'body > header', before: 'header > span', home: 'header .brand'},
  '/irrasjonal.html': {subject: 'matematikk', bar: '.wrap', before: '.wrap > .eyebrow'},
  '/matte/derivert/index.html': {subject: 'matematikk', bar: '.page-header', before: '.page-header .title'},
  '/prototyper/arstider-solbane.html': {subject: 'geografi', bar: '.site-head', before: '.site-head .brand'},
  '/prototyper/jord-mane-sol.html': {subject: 'geografi', bar: '.site-head', subjectLink: '.site-head .brand', before: '.prototype-nav'},
  '/prototyper/milankovitch.html': {subject: 'geografi', bar: '.site-head', subjectLink: '.site-head .brand', before: '.prototype-nav'},
  '/prototyper/michelson-morley.html': {subject: 'fysikk', bar: '.top', home: '.top .brand', before: '.top .back'},
  '/prototyper/relativistisk-akselerasjon.html': {subject: 'fysikk', bar: '.header', before: '.header .heading'},
  '/prototyper/relativitetslab.html': {subject: 'fysikk', bar: '.site-header', before: '.site-header .brand'},
  '/prototyper/solsystem/kilder.html': {subject: 'fysikk', bar: 'main', before: 'main h1'},
  '/prototyper/index.html': {bar: 'main', before: 'main ul'},
  '/jobb/index.html': {bar: 'header', home: 'header .back'},
  '/jobb/quizlab.html': {bar: '.site-header', home: '.site-header .brand'},
  '/klassekart.html': {bar: '.app-header', before: '#classPicker', home: '.app-header .brandmark'},
  '/puggenavn.html': {bar: 'header', before: 'header > div'},
  '/quiz/index.html': {bar: '.site-header', home: '.site-header .brand', before: '#quiz-theme'}
};

function element(tag, hook, href) {
  const node = document.createElement(tag);
  node.setAttribute(hook, '');
  if (href) node.href = href;
  if (tag === 'button') node.type = 'button';
  return node;
}

function homeLink(link) {
  link.href = '/';
  link.setAttribute('data-site-back', '');
  if (link.matches('.brandmark, .onlyfag-back-arrow')) link.classList.add('of-compact-back');
}

function links(subject, existingHome, existingSubject) {
  const group = document.createElement('div');
  group.className = 'of-tool-links';
  if (existingHome) {
    homeLink(existingHome);
  } else {
    const back = element('a', 'data-site-back', '/');
    homeLink(back);
    group.append(back);
  }
  if (subject) {
    document.body.dataset.subject = subject;
    if (existingSubject) {
      existingSubject.setAttribute('data-subject-home', '');
      existingSubject.href = subjectURLs[subject];
    } else {
      group.prepend(element('a', 'data-subject-home', subjectURLs[subject]));
    }
  }
  group.append(element('button', 'data-info-trigger'));
  return group;
}

function sidebarNavigation(path) {
  if (path === '/assets/geography/maplab.html') {
    // The map renderer hides its legacy sidebar even in a separate tab.
    document.querySelector('main.content').prepend(links('geografi'));
    return true;
  }
  if (path === '/matematikk_phi.html') {
    const subject = 'matematikk';
    const nav = document.querySelector('nav.sidebar');
    nav.setAttribute('data-subject-nav', '');
    const title = nav.querySelector('h1');
    const subjectLink = element('a', 'data-subject-home', subjectURLs[subject]);
    title.querySelector('span').replaceWith(subjectLink);
    const footer = links(subject, nav.querySelector('.onlyfag-back-arrow'), subjectLink);
    footer.prepend(nav.querySelector('.onlyfag-back-arrow'));
    nav.append(footer);
    return true;
  }
  if (['/naturfag/ernaering.html', '/naturfag/bolger-straling.html', '/prototyper/bolger-straling.html'].includes(path)) {
    const sidebar = document.querySelector('aside.sidebar');
    if (document.body.classList.contains('embedded')) {
      // Published waves lessons normally redirect direct visits into Naturfag.
      // A directly opened ?embedded=1 URL still needs a usable exit.
      const block = links('naturfag');
      document.querySelector('.workspace').prepend(block);
    } else {
      const brand = sidebar.querySelector('.brand');
      const slot = document.createComment('Fagnavigasjon');
      brand.before(slot);
      const group = links('naturfag', null, brand);
      group.prepend(brand);
      const narrow = matchMedia(path.includes('ernaering') ? '(max-width:760px)' : '(max-width:800px)');
      function positionLinks() {
        if (narrow.matches) document.querySelector('.workspace').prepend(group);
        else slot.after(group);
      }
      positionLinks();
      narrow.addEventListener('change', positionLinks);
    }
    return true;
  }
  return false;
}

export function prepareStandaloneNavigation() {
  const rawPath = location.pathname;
  const path = rawPath.endsWith('/') ? rawPath + 'index.html' :
    rawPath.split('/').pop().includes('.') ? rawPath : rawPath + '.html';
  const config = pages[path];
  if (window !== window.top || document.querySelector('[data-info-trigger]')) return;
  const handledSidebar = sidebarNavigation(path);
  if (!config && !handledSidebar) return;

  const css = document.createElement('link');
  css.rel = 'stylesheet';
  css.href = '/assets/standalone-nav.css';
  document.head.append(css);
  document.body.classList.add('of-standalone-page');
  if (handledSidebar) return;

  const find = selector => selector && document.querySelector(selector);
  const bar = find(config.bar);
  const before = find(config.before);
  const existingHome = find(config.home);
  const toolLabel = existingHome?.querySelector('span');
  if (toolLabel) {
    // Quizlab and the teacher tools show their section beside the site mark.
    const label = document.createElement('span');
    label.className = 'of-tool-section';
    label.textContent = toolLabel.textContent.replace(/^\s*\/\s*/, '');
    existingHome.after(label);
  }
  const group = links(config.subject, existingHome, find(config.subjectLink));
  if (config.subject && existingHome) group.insertBefore(existingHome, group.lastElementChild);
  const contextualLink = find(config.context);
  if (contextualLink) {
    // Keep the chart's existing deep link. Its title identifies the destination.
    contextualLink.classList.remove('hr-back');
    contextualLink.removeAttribute('aria-label');
    contextualLink.replaceChildren(...before.childNodes);
    before.append(contextualLink);
  }
  if (path === '/prototyper/arstider-solbane.html') {
    // This original link opens the climate chapter in the geography menu.
    document.querySelector('.site-head .brand').firstChild.textContent = 'Klima ';
  }
  if (before) before.before(group);
  else bar.append(group);
}
