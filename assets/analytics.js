/* One Cloudflare instance per top-level document, shared across Onlyfag. */
(function () {
  if (window.top !== window.self || window.__onlyfagRedirecting || window.__onlyfagAnalytics) return;
  // The host also serves HTML files without their extension. Use one browser
  // address before loading Cloudflare, so /naturfag and /naturfag.html agree.
  // Directory indexes use their directory URL; query and fragment stay local.
  const path = location.pathname;
  const canonicalPath = /\/index(?:\.html)?$/.test(path)
    ? path.replace(/index(?:\.html)?$/, '')
    : /\/[^/.]+$/.test(path) ? path + '.html' : path;
  if (canonicalPath !== path) {
    window.__onlyfagRedirecting = true;
    location.replace(canonicalPath + location.search + location.hash);
    return;
  }
  window.__onlyfagAnalytics = true;
  if (document.querySelector('script[src*="static.cloudflareinsights.com/beacon.min.js"]') || window.__cfBeacon) return;
  const script = document.createElement('script');
  script.type = 'module';
  script.src = 'https://static.cloudflareinsights.com/beacon.min.js';
  // Internal panels have no distinct pathname. Do not count each hash/answer change
  // as another visit to the same page. Quiz HTML pages are measured separately.
  script.setAttribute('data-cf-beacon', JSON.stringify({token:'1b3cf01bc1c645a99f02736c18c9ab78', spa:false}));
  document.head.appendChild(script);
})();

/* The page tracker and subject usage counters have different scopes. */
if (self === top && !window.__onlyfagRedirecting && location.hostname === 'onlyfag.no' &&
    /^\/(?:$|(?:index|fysikk[12]|matematikk(?:_phi)?|irrasjonal|mandelbrot|naturfag|geografi)(?:\.html)?$|(?:geografi|naturfag|matematikk|matte|data\/fysikk2)\/)/.test(location.pathname)) {
  const usage = document.createElement('script');
  usage.src = '/assets/usage.js?v=20261230-tradle';
  usage.referrerPolicy = 'no-referrer';
  document.head.appendChild(usage);
}
