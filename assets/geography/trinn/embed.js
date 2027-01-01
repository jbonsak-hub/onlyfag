/* Sider i geografimenyen der man klikker seg gjennom en animasjon. Hver seksjon har en iframe.trinn-ramme med data-src, som lastes første gang seksjonen åpnes.
   data-deler lister fanene på siden. Da har hver fane sin egen adresse, for eksempel #indre-geofarer-vulkan. Den første fanen har bare navnet på seksjonen. */
(() => {
  const adresse = h => history.replaceState(null, '', location.pathname + location.search + h);
  for (const frame of document.querySelectorAll('iframe.trinn-ramme')) {
    const section = frame.closest('.page-section'), deler = (frame.dataset.deler || '').split(' ').filter(Boolean), apen = () => section.classList.contains('active'); let del = deler[0], onske = null, var_apen = false;
    const navn = () => '#' + section.id + (del && del !== deler[0] ? '-' + del : ''), var_her = () => location.hash === '#' + section.id || location.hash.startsWith('#' + section.id + '-');
    const send = () => { if (!frame.hasAttribute('src')) return; frame.contentWindow?.postMessage({ type: 'trinn-host', visible: apen(), dark: document.body.classList.contains('dark-mode'), ...(onske && { del: onske }) }, location.origin); onske = null; };
    const hoyde = () => { if (apen()) frame.style.height = Math.max(320, Math.floor(innerHeight - Math.max(0, section.getBoundingClientRect().top + scrollY))) + 'px'; };
    const sync = () => {
      const open = apen(), aktiv = document.querySelector('.page-section.active');
      document.body.classList.toggle('trinn-apen', !!document.querySelector('.page-section.active > .trinn-ramme'));
      if (open && !frame.hasAttribute('src')) { frame.src = frame.dataset.src + (onske ? '&del=' + onske : ''); onske = null; }
      if (open || var_her()) adresse(open ? navn() : aktiv ? '#' + aktiv.id : '');
      // Piltastene virker med en gang siden er åpnet
      if (open && !var_apen && document.readyState === 'complete') frame.focus({ preventScroll: true }); var_apen = open;
      hoyde(); send();
    };
    // En adresse som peker på en fane, åpner seksjonen med den fanen
    const lenke = () => { const d = deler.find(d => location.hash === `#${section.id}-${d}`); if (!d) return; onske = del = d; if (apen()) return sync(); adresse('#' + section.id); dispatchEvent(new HashChangeEvent('hashchange')); };
    addEventListener('hashchange', lenke);
    frame.addEventListener('load', send);
    addEventListener('resize', hoyde);
    addEventListener('message', e => { if (e.origin !== location.origin || e.source !== frame.contentWindow) return; if (e.data?.type === 'trinn-klar') send(); else if (e.data?.type === 'trinn-del' && deler.includes(e.data.del)) { del = e.data.del; if (apen()) adresse(navn()); } });
    new MutationObserver(sync).observe(section, { attributes: true, attributeFilter: ['class'] });
    new MutationObserver(() => { hoyde(); send(); }).observe(document.body, { attributes: true, attributeFilter: ['class'] });
    lenke(); sync();
  }
})();
