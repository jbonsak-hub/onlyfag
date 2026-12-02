/* Each model keeps its controls when pupils switch topics in the geography menu. */
(() => {
  const section = document.getElementById('klima-romlab');
  const modules = {
    system: ['jord-mane-sol.html', 'Jord · måne · sol'],
    seasons: ['arstider-solbane.html', 'Årstider og solbane'],
    milankovitch: ['milankovitch.html?v=20261202-samlet', 'Milankovitch-sykluser']
  };
  const frames = new Map();
  let selected;

  function sync() {
    const visible = section.classList.contains('active');
    document.body.classList.toggle('weather-lab-wide', visible);
    if (!visible || !selected) return;
    const doc = selected.contentDocument;
    if (!doc?.body || doc.URL === 'about:blank') return;
    doc.documentElement.dataset.theme = document.body.classList.contains('dark-mode') ? 'dark' : 'light';
    const sectionTop = Math.max(0, section.getBoundingClientRect().top + window.scrollY);
    const viewport = Math.max(240, Math.round(window.innerHeight - sectionTop - 8));
    doc.documentElement.style.setProperty('--lab-viewport', viewport + 'px');
    const height = Math.ceil(doc.body.getBoundingClientRect().height);
    if (height) selected.style.setProperty('--lab-height', height + 'px');
  }

  window.openGeoSpaceLab = function (tab, item) {
    if (!Object.hasOwn(modules, tab)) return;
    const [path, title] = modules[tab];
    const link = item || document.querySelector('[data-space-tab="' + tab + '"]');
    window.showContent('klima-romlab', link);
    if (link && !item) {
      link.parentElement.classList.add('open');
      link.parentElement.previousElementSibling?.classList.add('active');
    }
    let frame = frames.get(tab);
    if (!frame) {
      frame = document.createElement('iframe');
      frame.className = 'geo-space-lab-frame';
      frame.title = title;
      frame.allow = 'fullscreen';
      frame.addEventListener('load', () => {
        const body = frame.contentDocument?.body;
        if (body) new ResizeObserver(() => { if (frame === selected) sync(); }).observe(body);
        sync();
      });
      frame.src = 'geografi/' + path;
      frames.set(tab, frame);
      section.append(frame);
    }
    if (selected && selected !== frame) {
      selected.hidden = true;
      selected.removeAttribute('id');
    }
    frame.id = 'geo-space-lab-frame';
    frame.hidden = false;
    selected = frame;
    sync();
  };

  new MutationObserver(sync).observe(section, { attributes: true, attributeFilter: ['class'] });
  new MutationObserver(sync).observe(document.body, { attributes: true, attributeFilter: ['class'] });
  window.addEventListener('resize', sync);
})();
