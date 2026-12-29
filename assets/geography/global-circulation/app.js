'use strict';
/* Shell: tabs, explanation panel, clock, camera control and picture quality. */
(() => {
  const $ = id => document.getElementById(id), canvas = $('stage'), figure = $('figure'), body = $('panel-body'), scenes = LS.scenes, media = matchMedia('(prefers-reduced-motion: reduce)'), root = document.documentElement, ctx = canvas.getContext('2d'), embedded = parent !== window;
  let current = -1, stage = 0, list = null, last = 0, running = false, visible = true, held = false, settle = 0, size = '', sharp = 2, slow = 0, grab = null, keyboard = false;
  if (embedded) $('back').addEventListener('click', e => { e.preventDefault(); parent.postMessage({ type: 'circulation-back' }, location.origin); });
  let earth; try { earth = new LS.Earth($('globe')); } catch (error) { figure.append(LS.el('p', { class: 'missing' }, 'Nettleseren viser ikke 3D-grafikk (WebGL 2). Prøv en oppdatert nettleser, eller slå på maskinvareakselerasjon i innstillingene.')); console.warn(error); return; }
  const app = LS.app = { earth, dark: root.dataset.theme === 'dark', flat: false, dpr: 1, u: 1, W: 0, H: 0, reduced: media.matches, overlay: $('overlay'), cursor(v) { canvas.style.cursor = v || 'grab'; }, wake, announce, refresh: listText, point(e) { const b = canvas.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top]; } };
  earth.small = Math.min(innerWidth, innerHeight) * (devicePixelRatio || 1) < 1000 || (navigator.deviceMemory || 8) <= 2;
  const scene = () => scenes[current];
  function announce() { canvas.setAttribute('aria-label', scene()?.describe?.() || ''); }
  function wake() { if (app.reduced && !held) settle = Math.max(settle, .7); if (!running && visible && !document.hidden) { running = true; last = 0; requestAnimationFrame(tick); } }
  function step1(dt) { earth.update(dt); scene().update?.(dt); }
  function tick(now) {
    if (document.hidden || !visible) { running = false; return; }
    const gap = last ? now - last : 16, dt = Math.min(.05, gap / 1000); last = now;
    // Slower machines get a coarser picture instead of a stuttering animation.
    slow = LS.clamp(slow + (gap > 27 && gap < 400 ? 1 : -.5), 0, 60); if (slow === 60 && sharp > .75) { slow = 0; sharp = Math.max(.75, Math.min(sharp, app.dpr) * .78); measure(); }
    if (app.reduced && !held) { const n = Math.ceil(settle * 30); for (let i = 0; i < n; i++) step1(1 / 30); settle = 0; earth.jumpSoft?.(); render(); running = false; return; }
    step1(dt); render(); requestAnimationFrame(tick);
  }
  function render() {
    earth.draw(); ctx.setTransform(app.labels, 0, 0, app.labels, 0, 0); ctx.clearRect(0, 0, app.W, app.H); ctx.globalAlpha = 1; scene().draw(ctx);
    if (keyboard && document.activeElement === canvas) { ctx.strokeStyle = '#ffd061'; ctx.lineWidth = 2; ctx.beginPath(); const [x, y] = earth.center; ctx.arc(x, y, 9, 0, LS.TAU); ctx.moveTo(x - 15, y); ctx.lineTo(x + 15, y); ctx.moveTo(x, y - 15); ctx.lineTo(x, y + 15); ctx.stroke(); }
  }
  function measure() {
    const b = figure.getBoundingClientRect(); if (b.width < 20 || b.height < 20) return; const key = [Math.round(b.width), Math.round(b.height), devicePixelRatio, sharp].join(); if (key === size) return; const same = size && key.split(',').slice(0, 2).join() === size.split(',').slice(0, 2).join(); size = key;
    app.W = Math.round(b.width); app.H = Math.round(b.height); app.labels = Math.min(2, devicePixelRatio || 1); app.dpr = Math.min(sharp, devicePixelRatio || 1); app.u = LS.clamp(Math.min(app.W / 760, app.H / 560), app.W < 520 ? .80 : .74, 1.7); canvas.width = Math.round(app.W * app.labels); canvas.height = Math.round(app.H * app.labels); earth.resize(app.W, app.H, app.dpr); if (scene() && !same) { scene().resize?.(app.W, app.H); } if (scene()) { earth.camera(); wake(); if (!running) render(); }
  }
  function listText() { if (list) scene().stages.forEach(([, text], i) => { list.children[i].querySelector('p').textContent = text; }); }
  function setStage(i) {
    stage = i; scene().stage?.(i); if (list) [...list.children].forEach((li, k) => { li.classList.toggle('on', k === i); li.classList.toggle('done', k < i); const b = li.querySelector('button'); b.setAttribute('aria-expanded', String(k === i)); k === i ? b.setAttribute('aria-current', 'step') : b.removeAttribute('aria-current'); const p = li.querySelector('p'); p.hidden = k !== i || !p.textContent; });
    $('previous').disabled = !current && !stage; $('next').hidden = current === scenes.length - 1; announce(); if (app.reduced) settle = 4; wake();
  }
  function open(i, at = 0, focus = false) {
    scene()?.leave?.(); app.overlay.replaceChildren(); current = i; const s = scene(); app.cursor(); document.body.dataset.scene = s.id; $('title').textContent = s.title; earth.windBox = null;
    document.querySelectorAll('[role=tab]').forEach((b, k) => { b.setAttribute('aria-selected', String(k === i)); b.tabIndex = k === i ? 0 : -1; if (k === i) { $('panel').setAttribute('aria-labelledby', b.id); if (focus) b.focus(); } });
    body.replaceChildren(); list = null; if (s.stages) { list = LS.el('ol', { class: 'stages' }, ...s.stages.map(([title], k) => LS.el('li', {}, LS.el('button', { type: 'button', onclick: () => setStage(k) }, LS.el('i', {}, String(k + 1)), LS.el('span', {}, title)), LS.el('p')))); body.append(list); listText(); }
    earth.need(...s.needs || []).catch(() => { $('status').textContent = 'Kartet kunne ikke lastes. Last siden på nytt.'; }); s.panel(body); setStage(at); s.enter?.(); wake(); try { history.replaceState(null, '', '#' + s.id); } catch { /* file:// in some browsers */ }
    document.querySelector('aside').scrollTop = 0;
  }
  function step(d) { const n = scene().stages?.length || 1; if (stage + d >= 0 && stage + d < n) return setStage(stage + d); const i = current + d; if (i < 0 || i >= scenes.length) return; open(i, d < 0 ? (scenes[i].stages?.length || 1) - 1 : 0); }
  const tabs = $('tabs'); scenes.forEach((s, i) => { s.init(app); tabs.append(LS.el('button', { type: 'button', role: 'tab', id: 'tab-' + s.id, 'aria-controls': 'panel', 'aria-label': `${i + 1}. ${s.tab}`, onclick: () => open(i) }, LS.el('b', {}, String(i + 1)), LS.el('span', {}, s.tab))); });
  tabs.addEventListener('keydown', e => { const n = scenes.length, k = { ArrowRight: (current + 1) % n, ArrowLeft: (current + n - 1) % n, Home: 0, End: n - 1 }[e.key]; if (k === undefined) return; e.preventDefault(); e.stopPropagation(); open(k, 0, true); });
  $('previous').addEventListener('click', () => step(-1)); $('next').addEventListener('click', () => step(1));
  // Arrow keys and presentation remotes (Page Up / Page Down) move through the lesson; with the globe in focus the arrows turn it.
  document.addEventListener('keydown', e => {
    if (e.altKey || e.ctrlKey || e.metaKey) return; keyboard = true;
    if (e.target === canvas) { const t = { ArrowLeft: [-10, 0], ArrowRight: [10, 0], ArrowUp: [0, 8], ArrowDown: [0, -8] }[e.key]; if (t) { e.preventDefault(); earth.t.spin = 0; earth.t.lon += t[0]; earth.t.lat = LS.clamp(earth.t.lat + t[1], -75, 75); if (app.reduced) settle = 2; return wake(); } if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); const p = earth.pick(...earth.center); if (p) scene().tap?.(...p); return wake(); } }
    if (e.target.closest('input,[role=slider],[role=tab]')) return; const d = { ArrowRight: 1, PageDown: 1, ArrowLeft: -1, PageUp: -1 }[e.key]; if (!d) return; if (e.key.startsWith('Page') && root.classList.contains('flow')) return; e.preventDefault(); step(d);
  });
  canvas.addEventListener('pointerdown', e => { keyboard = false; if (e.button) return; const p = app.point(e); if (scene().pointer?.('down', ...p)) { grab = { id: e.pointerId, scene: true }; canvas.setPointerCapture(e.pointerId); return; } grab = { id: e.pointerId, from: p, at: p, moved: false }; canvas.setPointerCapture(e.pointerId); });
  canvas.addEventListener('pointermove', e => {
    const p = app.point(e); if (!grab || grab.id !== e.pointerId) { scene().pointer?.('hover', ...p); return; } if (grab.scene) { scene().pointer('move', ...p); return wake(); }
    if (!grab.moved && Math.hypot(p[0] - grab.from[0], p[1] - grab.from[1]) > 6) { grab.moved = true; earth.t.spin = 0; canvas.style.cursor = 'grabbing'; } if (!grab.moved) return; const flat = earth.v.curve < .5, k = flat ? 360 / (app.W * .94) : 57.3 / earth.radius * (earth.v.size > 1.2 ? .55 : 1); earth.turn(-(p[0] - grab.at[0]) * k, flat || e.pointerType === 'touch' ? 0 : (p[1] - grab.at[1]) * k * .8); grab.at = p; wake();
  });
  for (const type of ['pointerup', 'pointercancel']) canvas.addEventListener(type, e => { if (!grab || grab.id !== e.pointerId) return; const g = grab, p = app.point(e); grab = null; if (g.scene) scene().pointer('up', ...p); else if (type === 'pointerup' && !g.moved) { const at = earth.pick(...p); if (at) scene().tap?.(...at); } app.cursor(); wake(); });
  document.addEventListener('visibilitychange', () => { if (!document.hidden) wake(); });
  const play = $('play'), motion = () => { app.reduced = media.matches; play.hidden = !app.reduced; if (!app.reduced) held = false; play.textContent = held ? 'Pause' : 'Spill av'; wake(); }; play.addEventListener('click', () => { held = !held; play.textContent = held ? 'Pause' : 'Spill av'; wake(); }); media.addEventListener('change', motion);
  $('fullscreen').addEventListener('click', () => { if (document.fullscreenElement) document.exitFullscreen?.(); else root.requestFullscreen?.(); }); if (!root.requestFullscreen) $('fullscreen').hidden = true;
  addEventListener('resize', () => root.classList.toggle('flow', innerWidth <= 730 || innerHeight <= 480)); new MutationObserver(() => { app.dark = root.dataset.theme === 'dark'; }).observe(root, { attributes: true, attributeFilter: ['data-theme'] });
  // The geography page owns theme and visibility. Opened directly, the page looks after itself.
  let film = false;
  function show(on) { if (on === visible) return; visible = on; if (on) { if (film) earth.startFilm(); wake(); } else { film = Boolean(earth.film && !earth.film.paused); earth.stopFilm(); } }
  if (embedded) addEventListener('message', e => { if (e.origin !== location.origin || e.source !== parent || e.data?.type !== 'circulation-host') return; root.dataset.theme = e.data.dark ? 'dark' : 'light'; if (scene()) show(Boolean(e.data.visible)); });
  measure(); const start = Math.max(0, scenes.findIndex(s => '#' + s.id === location.hash)); open(start); earth.jump(); earth.camera(); motion(); new ResizeObserver(measure).observe(figure);
  Promise.all((scene().needs || []).map(n => earth.need(n))).then(() => { root.dataset.ready = ''; wake(); setTimeout(() => earth.need('zones', 'clouds').catch(() => {}), 800); }, () => {});
  addEventListener('hashchange', () => { const i = scenes.findIndex(s => '#' + s.id === location.hash); if (i >= 0 && i !== current) open(i); });
  Object.defineProperty(app, 'state', { get: () => ({ current, stage, running, id: scene().id, sharp }) });
  // `advance` lets tests and screenshots move the model without waiting for the clock.
  Object.assign(app, { open, step, setStage, render, stop() { visible = false; }, start() { visible = true; wake(); }, advance(sec) { for (let i = 0; i < sec * 30; i++) step1(1 / 30); render(); } });
})();
