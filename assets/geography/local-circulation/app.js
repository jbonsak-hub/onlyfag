/* Shell: tabs, explanation panel, animation clock, input, and the messages shared with the geography page. */
(() => {
  const $ = id => document.getElementById(id), canvas = $('stage'), figure = $('figure'), body = $('panel-body'), scenes = LS.scenes, media = matchMedia('(prefers-reduced-motion: reduce)');
  let current = -1, stage = 0, last = 0, frame = 0, running = false, list = null, settle = 0, held = false, size = '', sharp = 2, slow = 0, visible = true;
  const root = document.documentElement, embedded = parent !== window;
  const ctx = canvas.getContext('2d');
  const app = LS.app = {
    hemi: 'north', dark: document.documentElement.dataset.theme === 'dark', dpr: 1, u: 1, W: 0, H: 0, reduced: media.matches, overlay: $('overlay'),
    cursor(v) { canvas.style.cursor = v; }, wake, refresh() { listText(); announce(); }, announce,
    point(e) { const b = canvas.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top]; },
    hemisphere(change) { return LS.segment('Halvkule', [['north', 'Nordlige halvkule'], ['south', 'Sørlige halvkule']], app.hemi, v => { app.hemi = v; change(); announce(); wake(); }); }
  };
  const scene = () => scenes[current];
  function announce() { canvas.setAttribute('aria-label', scene()?.describe?.() || ''); }
  function wake() { if (app.reduced && !held) settle = Math.max(settle, 2.6); if (!running && visible && !document.hidden) { running = true; last = 0; frame = requestAnimationFrame(tick); } }
  function tick(now) {
    if (document.hidden || !visible) { running = false; return; }
    const gap = last ? now - last : 16, dt = Math.min(.05, gap / 1000); last = now;
    // Slower machines get a coarser canvas instead of a stuttering animation.
    slow = LS.clamp(slow + (gap > 27 && gap < 400 ? 1 : -1), 0, 90); if (slow === 90 && app.dpr > 1) { slow = 0; sharp = Math.max(1, app.dpr * .72); measure(); } const s = scene();
    if (app.reduced && !held) { // Reduced motion: jump to a settled picture instead of animating towards it.
      while (settle > 0) { s.update(1 / 30); settle -= 1 / 30; } render(); running = false; return;
    }
    s.update(dt); render(); frame = requestAnimationFrame(tick);
  }
  function render() { ctx.setTransform(app.dpr, 0, 0, app.dpr, 0, 0); ctx.globalAlpha = 1; scene().draw(ctx); if (app.dark && current < 3) { ctx.fillStyle = 'rgba(8,22,24,.2)'; ctx.fillRect(0, 0, app.W, app.H); } }
  function measure() {
    const b = figure.getBoundingClientRect(); if (b.width < 20 || b.height < 20) return; const key = [Math.round(b.width), Math.round(b.height), devicePixelRatio, sharp, Boolean(scene())].join(); if (key === size) return; size = key; app.W = Math.round(b.width); app.H = Math.round(b.height); app.dpr = Math.min(sharp, devicePixelRatio || 1); app.u = LS.clamp(Math.min(app.W / 760, app.H / 560), app.W < 520 ? .72 : .6, 1.75);
    canvas.width = Math.round(app.W * app.dpr); canvas.height = Math.round(app.H * app.dpr); if (!scene()) return; scene().resize(app.W, app.H); if (app.reduced) settle = 3; wake(); if (!running) render();
  }
  function listText() { if (!list) return; scene().stages.forEach(([, text], i) => { list.children[i].querySelector('p').textContent = typeof text === 'function' ? text() : text; }); }
  function setStage(i) {
    stage = i; scene().stage?.(i); if (list) [...list.children].forEach((li, k) => { li.classList.toggle('on', k === i); li.classList.toggle('done', k < i); const b = li.querySelector('button'); b.setAttribute('aria-expanded', String(k === i)); k === i ? b.setAttribute('aria-current', 'step') : b.removeAttribute('aria-current'); li.querySelector('p').hidden = k !== i; });
    const s = scene(); $('previous').disabled = !current && !stage; $('next').hidden = current === scenes.length - 1; announce(); if (app.reduced) settle = 6; wake(); void s;
  }
  function open(i, at = 0, focus = false) {
    if (scene()) { scene().leave?.(); } app.overlay.replaceChildren(); current = i; const s = scene(); canvas.style.cursor = ''; document.body.dataset.scene = s.id; $('title').textContent = s.title;
    document.querySelectorAll('[role=tab]').forEach((b, k) => { b.setAttribute('aria-selected', String(k === i)); b.tabIndex = k === i ? 0 : -1; if (k === i) { $('panel').setAttribute('aria-labelledby', b.id); if (focus) b.focus(); } });
    body.replaceChildren(); list = null;
    if (s.stages) { list = LS.el('ol', { class: 'stages' }, ...s.stages.map(([title], k) => LS.el('li', {}, LS.el('button', { type: 'button', onclick: () => setStage(k) }, LS.el('i', {}, String(k + 1)), LS.el('span', {}, title)), LS.el('p')))); body.append(list); listText(); }
    s.panel(body); s.stage?.(at); if (app.W) s.resize(app.W, app.H); s.enter?.(); setStage(at); if (app.reduced) settle = 6; wake(); try { history.replaceState(null, '', '#' + s.id); } catch { /* file:// in some browsers */ }
  }
  function step(d) { const n = scene().stages?.length || 1; if (stage + d >= 0 && stage + d < n) return setStage(stage + d); const i = current + d; if (i < 0 || i >= scenes.length) return; open(i, d < 0 ? (scenes[i].stages?.length || 1) - 1 : 0); }
  const tabs = $('tabs'); scenes.forEach((s, i) => { s.init(app); tabs.append(LS.el('button', { type: 'button', role: 'tab', id: 'tab-' + s.id, 'aria-controls': 'panel', 'aria-label': `${i + 1}. ${s.tab}`, onclick: () => open(i) }, LS.el('b', {}, String(i + 1)), LS.el('span', {}, s.tab))); });
  tabs.addEventListener('keydown', e => { const n = scenes.length, k = { ArrowRight: (current + 1) % n, ArrowLeft: (current + n - 1) % n, Home: 0, End: n - 1 }[e.key]; if (k === undefined) return; e.preventDefault(); e.stopPropagation(); open(k, 0, true); });
  $('previous').addEventListener('click', () => step(-1)); $('next').addEventListener('click', () => step(1));
  // Arrow keys and presentation remotes (Page Up / Page Down) move through the lesson.
  document.addEventListener('keydown', e => { if (e.altKey || e.ctrlKey || e.metaKey || e.target.closest('input,[role=slider],[role=tab],.system')) return; const d = { ArrowRight: 1, PageDown: 1, ArrowLeft: -1, PageUp: -1 }[e.key]; if (!d) return; if (e.key.startsWith('Page') && root.classList.contains('flow')) return; e.preventDefault(); step(d); });
  for (const [type, name] of [['pointerdown', 'down'], ['pointermove', 'move'], ['pointerup', 'up'], ['pointercancel', 'up']]) canvas.addEventListener(type, e => { if (name === 'down' && e.button) return; if (scene().pointer?.(name, ...app.point(e)) && name === 'down') { canvas.setPointerCapture(e.pointerId); } });
  document.addEventListener('visibilitychange', () => { if (!document.hidden) wake(); });
  const play = $('play'); const motion = () => { app.reduced = media.matches; play.hidden = !app.reduced; if (!app.reduced) held = false; play.textContent = held ? 'Pause' : 'Spill av'; wake(); }; play.addEventListener('click', () => { held = !held; play.textContent = held ? 'Pause' : 'Spill av'; wake(); }); media.addEventListener('change', motion);
  function theme(dark) { app.dark = dark; root.dataset.theme = dark ? 'dark' : 'light'; scene()?.theme?.(dark); wake(); }
  $('fullscreen').addEventListener('click', () => { if (document.fullscreenElement) document.exitFullscreen?.(); else root.requestFullscreen?.(); }); if (!root.requestFullscreen) $('fullscreen').hidden = true;
  // The geography page owns theme, visibility and frame height. Opened directly, the page looks after itself.
  const tell = message => parent.postMessage(message, location.origin);
  if (embedded) {
    addEventListener('message', e => {
      if (e.origin !== location.origin || e.source !== parent || e.data?.type !== 'local-circulation-host') return;
      root.classList.toggle('flow', Boolean(e.data.flow)); visible = Boolean(e.data.visible); if (app.dark !== Boolean(e.data.dark)) theme(Boolean(e.data.dark)); wake();
    });
    $('back').addEventListener('click', e => { e.preventDefault(); tell({ type: 'local-circulation-back' }); });
    new ResizeObserver(([entry]) => tell({ type: 'local-circulation-size', height: Math.ceil(entry.target.getBoundingClientRect().height) })).observe(document.querySelector('.lab'));
  } else addEventListener('resize', () => root.classList.toggle('flow', innerWidth <= 730 || innerHeight <= 480));
  const load = [...document.querySelectorAll('#assets img')].map(img => { LS.images[img.dataset.name] = img; return img.decode().catch(() => {}); });
  const start = Math.max(0, scenes.findIndex(s => '#' + s.id === location.hash)); measure(); open(start); theme(app.dark); motion(); new ResizeObserver(measure).observe(figure); Promise.all(load).then(() => { document.documentElement.dataset.ready = ''; wake(); });
  addEventListener('hashchange', () => { const i = scenes.findIndex(s => '#' + s.id === location.hash); if (i >= 0 && i !== current) open(i); });
  Object.defineProperty(app, 'state', { get: () => ({ current, stage, running, id: scene().id }) });
  Object.assign(app, { open, step, setStage, render, advance(sec) { for (let i = 0; i < sec * 30; i++) scene().update(1 / 30); render(); } });
})();
