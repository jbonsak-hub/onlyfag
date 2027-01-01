/* Sider i geografimenyen der man klikker seg gjennom en animasjon. Hver seksjon har en iframe.trinn-ramme med data-src, som lastes første gang seksjonen åpnes. */
(() => {
  for (const frame of document.querySelectorAll('iframe.trinn-ramme')) {
    const section = frame.closest('.page-section'), apen = () => section.classList.contains('active');
    const send = () => { if (frame.hasAttribute('src')) frame.contentWindow?.postMessage({ type: 'trinn-host', visible: apen(), dark: document.body.classList.contains('dark-mode') }, location.origin); };
    const hoyde = () => { if (apen()) frame.style.height = Math.max(320, Math.floor(innerHeight - Math.max(0, section.getBoundingClientRect().top + scrollY))) + 'px'; };
    const sync = () => {
      const open = apen(), aktiv = document.querySelector('.page-section.active');
      document.body.classList.toggle('trinn-apen', !!document.querySelector('.page-section.active > .trinn-ramme'));
      if (open && !frame.hasAttribute('src')) frame.src = frame.dataset.src;
      if (open || location.hash === '#' + section.id) history.replaceState(null, '', location.pathname + location.search + (open ? '#' + section.id : aktiv ? '#' + aktiv.id : ''));
      hoyde(); send();
    };
    frame.addEventListener('load', send);
    addEventListener('resize', hoyde);
    addEventListener('message', e => { if (e.origin === location.origin && e.source === frame.contentWindow && e.data?.type === 'trinn-klar') send(); });
    new MutationObserver(sync).observe(section, { attributes: true, attributeFilter: ['class'] });
    new MutationObserver(() => { hoyde(); send(); }).observe(document.body, { attributes: true, attributeFilter: ['class'] });
    sync();
  }
})();
