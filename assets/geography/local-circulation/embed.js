/* Load the model when its section opens, and share theme, visibility and height with it. */
(() => {
  const section = document.getElementById('klima-lokal-sirkulasjon');
  const frame = document.getElementById('local-circulation-frame');
  if (!section || !frame) return;
  let contentHeight = 900;

  // Phones let the frame grow with its content. Larger screens show the whole step at once.
  const flows = () => frame.getBoundingClientRect().width <= 730 || innerHeight <= 480;
  function size() {
    const top = Math.max(0, frame.getBoundingClientRect().top + scrollY), margin = parseFloat(getComputedStyle(section.parentElement).paddingBottom) || 0;
    frame.style.height = Math.ceil(flows() ? contentHeight : Math.max(320, innerHeight - top - margin)) + 'px';
  }
  function sync() {
    const active = section.classList.contains('active');
    if (active && !frame.hasAttribute('src')) frame.src = frame.dataset.src;
    if (!frame.hasAttribute('src')) return;
    if (active) size();
    frame.contentWindow?.postMessage({
      type: 'local-circulation-host', visible: active, flow: flows(),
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
    if (event.data?.type === 'local-circulation-size' && Number.isFinite(event.data.height)) {
      contentHeight = Math.max(320, Math.min(3000, event.data.height));
      if (section.classList.contains('active')) size();
    }
    if (event.data?.type === 'local-circulation-back') {
      const item = [...document.querySelectorAll('.submenu-item')].find(el => el.getAttribute('onclick')?.includes("'klima-fagstoff'"));
      showContent('klima-fagstoff', item);
    }
  });
  sync();
})();
