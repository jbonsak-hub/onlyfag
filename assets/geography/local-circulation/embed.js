/* Load the two circulation models when their sections open, and share theme and visibility with them. */
(() => {
  // Lokal sirkulasjon grows with its content on phones. Global sirkulasjon scrolls by itself, so the globe stays in view.
  for (const [name, sectionId, frameId, grows] of [
    ['local-circulation', 'klima-lokal-sirkulasjon', 'local-circulation-frame', true],
    ['circulation', 'klima-sirkulasjon', 'global-circulation-frame', false]
  ]) {
    const section = document.getElementById(sectionId), frame = document.getElementById(frameId);
    if (!section || !frame) continue;
    let contentHeight = 900;

    const flows = () => frame.getBoundingClientRect().width <= 730 || innerHeight <= 480;
    function size() {
      const top = Math.max(0, frame.getBoundingClientRect().top + scrollY), margin = parseFloat(getComputedStyle(section.parentElement).paddingBottom) || 0;
      frame.style.height = Math.ceil(grows && flows() ? contentHeight : Math.max(320, innerHeight - top - margin)) + 'px';
    }
    function sync() {
      const active = section.classList.contains('active');
      if (active && !frame.hasAttribute('src')) frame.src = frame.dataset.src;
      if (!frame.hasAttribute('src')) return;
      if (active) size();
      frame.contentWindow?.postMessage({
        type: name + '-host', visible: active, flow: flows(),
        dark: document.body.classList.contains('dark-mode')
      }, location.origin);
    }

    frame.addEventListener('load', sync);
    new MutationObserver(sync).observe(section, {attributes: true, attributeFilter: ['class']});
    new MutationObserver(sync).observe(document.body, {attributes: true, attributeFilter: ['class']});
    new ResizeObserver(sync).observe(section);
    addEventListener('resize', sync);
    addEventListener('message', event => {
      if (event.origin !== location.origin || event.source !== frame.contentWindow) return;
      if (grows && event.data?.type === name + '-size' && Number.isFinite(event.data.height)) {
        contentHeight = Math.max(320, Math.min(3000, event.data.height));
        if (section.classList.contains('active')) size();
      }
      if (event.data?.type === name + '-back') {
        const item = [...document.querySelectorAll('.submenu-item')].find(el => el.getAttribute('onclick')?.includes("'klima-fagstoff'"));
        showContent('klima-fagstoff', item);
      }
    });
    sync();
  }
})();
