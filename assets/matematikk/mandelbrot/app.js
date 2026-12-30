// Grensesnittet på fraktalsiden: bevegelser, galleri, farger, lupe, lenker og bilder.
import {parse, decimal, toNum, fromNum, FORMULAS, MIN_SPAN} from './math.js?v=1';
import {Renderer, MAX_SPAN} from './renderer.js?v=1';
import {PALETTES, css} from './palettes.js?v=1';
import {GALLERY} from './gallery.js?v=1';

const $ = id => document.getElementById(id), canvas = $('canvas'), viewer = $('viewer'), stage = $('stage');
const coarse = matchMedia('(pointer:coarse)').matches, small = matchMedia('(max-width:760px)');
const store = {get: k => { try { return localStorage.getItem('onlyfag-mandelbrot-' + k); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem('onlyfag-mandelbrot-' + k, v); } catch {} }};
const places = GALLERY.map(p => ({...p, re: parse(p.re), im: parse(p.im), span: +p.span, juliaRe: +(p.juliaRe || 0), juliaIm: +(p.juliaIm || 0)}));
const UNIT = 4.2;                      // bredden av hele mengden på skjermen = zoom 1
const comma = (x, d = 2) => x.toLocaleString('nb-NO', {maximumFractionDigits: d, minimumFractionDigits: 0}).replace('-', '−');

// ------------------------------------------------------------ oppstart
const worker = new Worker(new URL('./worker.js?v=1', import.meta.url), {type: 'module'});
let renderer, diveID = 0;
worker.onmessage = ({data}) => data.type === 'dive' ? landed(data) : data.type === 'error' && data.id === diveID ? landed({id: data.id, found: null}) : renderer.receive(data);
try {
  if (new URLSearchParams(location.search).has('cpu')) throw Error('CPU');
  renderer = new Renderer(canvas, worker, status);
} catch (error) {
  // Et lerret som har fått en WebGL-kontekst, kan ikke brukes til 2D.
  const {Cpu} = await import('./cpu.js?v=1');
  const fresh = canvas.cloneNode(); canvas.replaceWith(fresh);
  renderer = new Renderer(fresh, worker, status, c => new Cpu(c));
}
const surface = renderer.canvas;

// ------------------------------------------------------------ sted og lenke
function current() {
  const v = renderer.view, digits = Math.max(6, Math.ceil(-Math.log10(v.span)) + 6);
  return {formula: v.formula, re: decimal(v.re, digits), im: decimal(v.im, digits), span: String(+v.span.toPrecision(8))};
}
function link() {
  const v = renderer.view, l = renderer.look, q = {...current()};
  if (v.formula === 'julia') { q.juliaRe = String(+v.juliaRe.toPrecision(12)); q.juliaIm = String(+v.juliaIm.toPrecision(12)); }
  if (renderer.fixedIterations) q.iterations = String(renderer.fixedIterations);
  else q.iter = String(renderer.iterations(v.span));
  q.palette = l.palette;
  if (l.density !== 1) q.tetthet = String(+l.density.toFixed(3));
  if (l.phase) q.fase = String(+l.phase.toFixed(3));
  if (l.relief !== .6) q.relieff = String(+l.relief.toFixed(2));
  return '#' + new URLSearchParams(q);
}
let saved = '';
function save() { try { saved = link(); history.replaceState(null, '', saved); } catch {} }
function read(hash) {
  const q = new URLSearchParams(hash.slice(1));
  if (!q.has('re')) return null;
  const formula = FORMULAS.includes(q.get('formula')) ? q.get('formula') : 'mandelbrot', span = Number(q.get('span'));
  const re = parse(q.get('re')), im = parse(q.get('im')), juliaRe = Number(q.get('juliaRe') ?? -.8), juliaIm = Number(q.get('juliaIm') ?? .156);
  if (!(span >= MIN_SPAN && span <= MAX_SPAN[formula]) || Math.abs(toNum(re)) > 8 || Math.abs(toNum(im)) > 8 || !(Math.abs(juliaRe) <= 4 && Math.abs(juliaIm) <= 4)) throw Error('Ugyldig sted i lenken');
  const look = {}, number = (key, low, high) => { const x = Number(q.get(key)); return q.has(key) && Number.isFinite(x) ? Math.max(low, Math.min(high, x)) : null; };
  if (PALETTES.some(p => p.id === q.get('palette'))) look.palette = q.get('palette');
  look.density = number('tetthet', .2, 5) ?? 1; look.phase = number('fase', 0, 1) ?? 0; look.relief = number('relieff', 0, 1) ?? .6;
  return {place: {formula, re, im, span, juliaRe, juliaIm}, look, iterations: number('iter', 100, 5e5) || 0, fixed: Math.round(number('iterations', 50, 2e5) || 0)};
}
function open(hash) {
  try {
    const r = read(hash);
    if (!r) return false;
    renderer.fixedIterations = r.fixed; $('iterations').value = r.fixed || '';
    renderer.jump(r.place, r.iterations); renderer.setLook(r.look); syncLook(); syncPlace(); return true;
  } catch (error) { say(error.message); return false; }
}
addEventListener('hashchange', () => { if (location.hash !== saved) open(location.hash); });

// ------------------------------------------------------------ meldinger og mål
let messageTimer = 0;
function say(text, time = 2600) { const m = $('message'); m.textContent = text; m.classList.add('on'); clearTimeout(messageTimer); messageTimer = setTimeout(() => m.classList.remove('on'), time); }

const SIZES = [[12, 'en buss'], [330, 'Eiffeltårnet'], [8849, 'Mount Everest'], [1.75e6, 'Norge'], [1.27e7, 'Jorda'], [1.4e8, 'Jupiter'], [1.39e9, 'Sola'], [9e12, 'banen til Neptun'], [4e16, 'avstanden til nærmeste stjerne'], [1e21, 'Melkeveien'], [8.8e26, 'det observerbare universet']];
function power(x) {
  if (x < 1e5) return comma(x, x < 10 ? 1 : 0);
  const e = Math.floor(Math.log10(x)), m = x / 10 ** e;
  return `${m.toFixed(1).replace('.', ',')} · 10<sup>${e}</sup>`;
}
function comparison(span) {
  // Skjermen regnes som 30 cm bred og mengden som 2,5 enheter.
  const meters = .3 * 2.5 / span, whole = {mandelbrot: 'Hele mengden', julia: 'Hele mengden', ship: 'Hele skipet', feather: 'Hele fjæra'}[renderer.view.formula];
  const hit = SIZES.filter(s => meters >= s[0]).pop();
  if (!hit) return '';
  if (hit === SIZES.at(-1) && meters / hit[0] > 1000) return `${whole} ville vært 10<sup>${Math.floor(Math.log10(meters / hit[0]))}</sup> ganger større enn universet vi kan se`;
  return `${whole} ville vært større enn ${hit[1]}`;
}
let shownSpan = 0, lastSave = 0, wasBusy = false;
function status(s) {
  if (s.error) return say(s.error);
  if (s.landed) { flightEnded(); return; }
  const v = renderer.view;
  if (v.span !== shownSpan) {
    shownSpan = v.span; $('zoom').innerHTML = power(UNIT / v.span) + ' ×'; $('scale').innerHTML = comparison(v.span);
  }
  const line = $('line'), slow = s.busy && !s.moving && performance.now() - (wasBusy || performance.now()) > 250;
  if (s.busy && !wasBusy) wasBusy = performance.now(); if (!s.busy) wasBusy = false;
  line.classList.toggle('on', slow); line.firstElementChild.style.width = 100 * s.progress + '%';
  if (!s.busy && !s.moving && performance.now() - lastSave > 400) { lastSave = performance.now(); save(); syncPosition(); }
  if (lens) lensOverlay();
  if (renderer.morphing) syncJulia();
}

// ------------------------------------------------------------ galleri
let kind = 'mandelbrot', chosen = 'overview';
const kinds = {mandelbrot: 'Mandelbrot', julia: 'Julia', ship: 'Burning Ship', feather: 'Feather'};
for (const [id, name] of Object.entries(kinds)) {
  const b = document.createElement('button'); b.type = 'button'; b.textContent = name; b.dataset.kind = id;
  b.onclick = () => { if (id !== renderer.view.formula) go(places.find(p => p.formula === id), true); }; $('kinds').append(b);
}
function gallery() {
  $('gallery').replaceChildren(...places.filter(p => p.formula === kind).map(p => {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'place'; b.dataset.place = p.id;
    const zoom = UNIT / p.span, deep = zoom >= 1000 ? `<small>${zoom < 1e5 ? power(zoom) : `10<sup>${Math.round(Math.log10(zoom))}</sup>`} ×</small>` : '';
    b.innerHTML = `<img src="/assets/matematikk/mandelbrot/steder/${p.id}.webp?v=1" alt="" loading="lazy" decoding="async" width="304" height="190"><span>${p.name}${deep}</span>`;
    b.onclick = () => go(p); return b;
  }));
  mark();
}
function mark() { document.querySelectorAll('.place').forEach(b => b.setAttribute('aria-current', String(b.dataset.place === chosen))); }
function go(p, instant = false) {
  chosen = p.id; mark(); stopMorph(); renderer.setLook({palette: p.palette, phase: 0, density: 1}); syncLook();
  if (small.matches && !instant) stage.classList.add('closed'), layout();
  const still = matchMedia('(prefers-reduced-motion:reduce)').matches;
  // Er vi alt framme eller på vei dit, hopper et nytt trykk helt fram.
  const target = renderer.motion?.to, again = renderer.flying && target.re === p.re && target.im === p.im && target.span === p.span;
  if (instant || still || again || UNIT / p.span < 2) { renderer.jump(p, p.iterations, p.period); flightEnded(); }
  else { renderer.fly(p, {iterations: p.iterations, period: p.period, speed: +$('speed').dataset.set || 0}); flightStarted(); }
  syncPlace();
}
function syncPlace() {
  const f = renderer.view.formula;
  if (f !== kind || !$('gallery').childElementCount) { kind = f; gallery(); }
  document.querySelectorAll('#kinds button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.kind === f)));
  $('julia').hidden = f !== 'julia'; $('dive').hidden = $('lens').hidden = f !== 'mandelbrot';
  if (f !== 'mandelbrot' && lens) toggleLens(false);
  syncJulia(); syncPosition();
}

// ------------------------------------------------------------ flytur
function flightStarted() {
  $('flight').hidden = !renderer.flying; $('pause').innerHTML = icon('pause'); $('pause').setAttribute('aria-label', 'Pause');
  if (renderer.motion) $('speed').value = Math.log2(renderer.motion.wanted);
}
function flightEnded() { $('flight').hidden = true; renderer.paused = false; }
function pause() {
  renderer.paused = !renderer.paused; renderer.wake();
  $('pause').innerHTML = icon(renderer.paused ? 'play' : 'pause'); $('pause').setAttribute('aria-label', renderer.paused ? 'Fortsett' : 'Pause');
}
$('pause').onclick = pause;
$('speed').oninput = () => { const s = 2 ** +$('speed').value; $('speed').dataset.set = s; if (renderer.flying) renderer.motion.wanted = s; };
$('skip').onclick = () => { const m = renderer.motion; if (renderer.flying) { renderer.jump(m.to, m.iterations, m.period); flightEnded(); syncPosition(); } };
function halt() { if (renderer.flying) flightEnded(); }

// Dykk: finn en minibrot nær et detaljrikt punkt i utsnittet, og zoom dit.
function dive() {
  const v = renderer.view;
  if (v.formula !== 'mandelbrot' || diveID) return;
  if (v.span < 1e-130) return say('Dypere enn dette rekker ikke tallene. Prøv fra et nytt sted.');
  const radius = v.span * .012, points = [], a = canvasRatio();
  for (let i = 0; i < 6000 && points.length < 60; i++) {
    const p = renderer.pointAt((Math.random() - .5) * .72, (Math.random() - .5) * .72 * a);
    // I store utsnitt siles punktene med vanlige flyttall.
    if (v.span > 1e-10) { const o = orbit(toNum(p.re), toNum(p.im), 3000); if (o.inside || o.steps < 14 + 4 * Math.log2(4 / v.span)) continue; }
    points.push([p.re, p.im]);
  }
  if (!points.length) return say('Fant ingen minibrot her. Flytt utsnittet nærmere kanten.');
  diveID = Date.now(); $('dive').disabled = true;
  worker.postMessage({type: 'dive', id: diveID, points, radius, minimum: 1e-265, maxIter: 40000});
}
function landed({id, found}) {
  if (id !== diveID) return;
  diveID = 0; $('dive').disabled = false;
  if (!found) return say('Fant ingen minibrot her. Flytt utsnittet nærmere kanten.');
  chosen = ''; mark();
  const place = {formula: 'mandelbrot', re: found.re, im: found.im, span: found.size * 4.2, juliaRe: 0, juliaIm: 0};
  renderer.fly(place, {iterations: found.period * 12 + 1500, period: found.period, speed: +$('speed').dataset.set || 0}); flightStarted();
}
$('dive').onclick = dive;
const canvasRatio = () => surface.height / surface.width;

// ------------------------------------------------------------ farger
$('swatches').append(...PALETTES.map(p => {
  const b = document.createElement('button'); b.type = 'button'; b.className = 'swatch'; b.dataset.palette = p.id;
  const strip = document.createElement('i'); strip.style.background = css(p); b.append(strip, p.name);
  b.onclick = () => { renderer.setLook({palette: p.id}); syncLook(); save(); }; return b;
}));
const sliders = {density: [v => 2 ** v, v => Math.log2(v), v => comma(v) + ' ×'], phase: [v => +v, v => v, v => Math.round(v * 100) + ' %'], relief: [v => +v, v => v, v => Math.round(v * 100) + ' %']};
for (const [id, [from]] of Object.entries(sliders)) $(id).oninput = () => { renderer.setLook({[id]: from($(id).value)}); syncLook(); lastSave = 0; };
function syncLook() {
  for (const [id, [, to, text]] of Object.entries(sliders)) { $(id).value = to(renderer.look[id]); $(id + 'Out').textContent = text(renderer.look[id]); }
  document.querySelectorAll('.swatch').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.palette === renderer.look.palette)));
  $('cycle').setAttribute('aria-pressed', String(!!renderer.look.cycle));
}
$('cycle').onclick = () => { renderer.setLook({cycle: renderer.look.cycle ? 0 : .06}); syncLook(); };

// ------------------------------------------------------------ Julia
function syncJulia() {
  const v = renderer.view;
  for (const [id, value] of [['juliaRe', v.juliaRe], ['juliaIm', v.juliaIm]]) { if (document.activeElement !== $(id) || renderer.morphing) $(id).value = value; $(id + 'Out').textContent = comma(value, 4); }
}
const setJulia = () => { stopMorph(); chosen = ''; mark(); renderer.setJulia(+$('juliaRe').value, +$('juliaIm').value); syncJulia(); };
$('juliaRe').oninput = $('juliaIm').oninput = setJulia;
function stopMorph() { if (renderer.morphing) { renderer.morph(false); $('morph').setAttribute('aria-pressed', 'false'); } }
$('morph').onclick = () => { if (renderer.morphing) stopMorph(); else { chosen = ''; mark(); renderer.morph(true); $('morph').setAttribute('aria-pressed', 'true'); } };

// Lupen: Julia-mengden til punktet c, med banen fra 0 tegnet inn.
let lens = null;
function orbit(cr, ci, max) {
  let x = 0, y = 0, sx = 9, sy = 9, saved = 0, next = 8; const points = [[0, 0]];
  for (let n = 1; n <= max; n++) {
    [x, y] = [x * x - y * y + cr, 2 * x * y + ci];
    if (n <= 160) points.push([x, y]);
    if (x * x + y * y > 4) return {points, steps: n, inside: false};
    if (Math.abs(x - sx) + Math.abs(y - sy) < 1e-9) return {points, steps: n, inside: true, period: n - saved};
    if (n === next) { sx = x; sy = y; saved = n; next *= 2; }
  }
  return {points, steps: max, inside: true, period: 0};
}
function lensAt(fx, fy) {
  const p = renderer.pointAt(fx, fy), c = [toNum(p.re), toNum(p.im)];
  lens = {...lens, fx, fy, c}; lensOverlay();
}
function lensOverlay() {
  if (!lens) return;
  if (coarse || !lens.hover) { const v = renderer.view; lens.c = [toNum(v.re), toNum(v.im)]; }
  const [cr, ci] = lens.c, box = $('lensView').getBoundingClientRect(), base = viewer.getBoundingClientRect(), key = [cr, ci, box.width, box.left, box.top, base.left].join();
  if (key === lens.key) return;
  lens.key = key;
  renderer.setLens({re: cr, im: ci, box: {left: box.left - base.left, top: box.top - base.top, width: box.width, height: box.height}});
  const o = orbit(cr, ci, 20000), w = 300, k = w / 3.3, at = ([x, y]) => [(w / 2 + x * k).toFixed(1), (100 - y * k).toFixed(1)];
  $('orbit').setAttribute('points', o.points.map(at).join(' '));
  $('dots').innerHTML = o.points.slice(0, 60).map(p => { const [x, y] = at(p); return `<circle cx="${x}" cy="${y}" r="1.7"/>`; }).join('');
  $('lensText').innerHTML = `<b>c = ${comma(cr, 4)} ${ci < 0 ? '−' : '+'} ${comma(Math.abs(ci), 4)}i</b><br>${o.inside ? (o.period ? (o.period === 1 ? 'Banen nærmer seg ett punkt' : `Banen gjentar seg med periode ${o.period}`) : 'Banen slipper ikke ut') : `Banen slipper ut etter ${o.steps} steg`}`;
}
function toggleLens(on) {
  lens = on ? {c: [0, 0], hover: false} : null;
  $('lensBox').hidden = !on; $('aim').hidden = !on || !coarse; $('lens').setAttribute('aria-pressed', String(on)); surface.classList.toggle('picking', on);
  if (on) lensOverlay(); else renderer.setLens(null);
}
$('lens').onclick = () => toggleLens(!lens);
$('lensOpen').onclick = () => {
  const [juliaRe, juliaIm] = lens.c; toggleLens(false); chosen = '';
  renderer.jump({formula: 'julia', re: 0n, im: 0n, span: 3.4, juliaRe, juliaIm}); syncPlace();
};

// ------------------------------------------------------------ mus, berøring og tastatur
const pointers = new Map(); let gesture = null, holdTimer = 0;
const now = () => performance.now();
surface.addEventListener('wheel', e => {
  e.preventDefault(); halt();
  const pixels = Math.max(-240, Math.min(240, e.deltaY * (e.deltaMode === 1 ? 18 : e.deltaMode === 2 ? 240 : 1)));
  renderer.zoomBy(Math.exp(pixels * (e.ctrlKey ? .011 : .0026)), ...renderer.fraction(e.clientX, e.clientY));
}, {passive: false});
surface.addEventListener('pointerdown', e => {
  if (e.button > 2 || (e.button === 1)) return;
  viewer.focus({preventScroll: true}); surface.setPointerCapture(e.pointerId); halt(); renderer.stop();
  const [fx, fy] = renderer.fraction(e.clientX, e.clientY);
  pointers.set(e.pointerId, {x: fx, y: fy}); clearTimeout(holdTimer);
  if (pointers.size === 1) {
    gesture = {kind: 'press', x: fx, y: fy, at: now(), button: e.button, trail: []};
    // Hold inne for å zoome mot pekeren, høyre knapp eller Shift for å zoome ut.
    holdTimer = setTimeout(() => { if (gesture?.kind === 'press') { gesture.kind = 'hold'; gesture.direction = e.button === 2 || e.shiftKey ? -1 : 1; surface.classList.add('zooming'); renderer.hold(gesture.x, gesture.y, gesture.direction); } }, e.button === 2 ? 60 : 260);
  } else if (pointers.size === 2) {
    const [a, b] = [...pointers.values()], cx = (a.x + b.x) / 2, cy = (a.y + b.y) / 2; surface.classList.remove('zooming');
    gesture = {kind: 'pinch', anchor: renderer.pointAt(cx, cy), distance: Math.hypot(a.x - b.x, a.y - b.y), span: renderer.view.span};
  }
});
surface.addEventListener('pointermove', e => {
  const [fx, fy] = renderer.fraction(e.clientX, e.clientY), p = pointers.get(e.pointerId);
  if (!p) { if (lens && e.pointerType !== 'touch') { lens.hover = true; lensAt(fx, fy); } return; }
  const dx = fx - p.x, dy = fy - p.y; p.x = fx; p.y = fy;
  if (!gesture) return;
  if (gesture.kind === 'pinch' && pointers.size === 2) {
    const [a, b] = [...pointers.values()], d = Math.hypot(a.x - b.x, a.y - b.y);
    if (d > .02) renderer.pinch(gesture.anchor, (a.x + b.x) / 2, (a.y + b.y) / 2, gesture.span * gesture.distance / d);
  } else if (gesture.kind === 'hold') { gesture.x = fx; gesture.y = fy; renderer.hold(fx, fy, gesture.direction); }
  else if (gesture.kind === 'press' && Math.hypot(fx - gesture.x, fy - gesture.y) * surface.clientWidth > 5) { clearTimeout(holdTimer); gesture.kind = 'drag'; surface.classList.add('dragging'); renderer.panBy(fx - gesture.x, fy - gesture.y); }
  else if (gesture.kind === 'drag') renderer.panBy(dx, dy);
  if (gesture.kind === 'drag') { gesture.trail.push([now(), fx, fy]); if (gesture.trail.length > 12) gesture.trail.shift(); chosen && (chosen = '', mark()); }
  if (lens && e.pointerType !== 'touch') lensAt(fx, fy);
});
let lastTap = {at: 0, x: 0, y: 0};
function release(e) {
  if (!pointers.delete(e.pointerId)) return;
  clearTimeout(holdTimer); surface.classList.remove('dragging', 'zooming');
  const g = gesture;
  if (pointers.size) { gesture = {kind: 'drag', trail: []}; return; }
  gesture = null;
  if (g?.kind === 'hold') renderer.stop();
  else if (g?.kind === 'drag') {
    const t = now(), old = g.trail.find(p => t - p[0] < 90), last = g.trail.at(-1);
    if (old && last && last[0] > old[0] && t - last[0] < 60) { const dt = (last[0] - old[0]) / 1000; renderer.glide((last[1] - old[1]) / dt, (last[2] - old[2]) / dt); }
  } else if (g?.kind === 'press' && e.type === 'pointerup' && g.button === 0) {
    const near = Math.hypot(g.x - lastTap.x, g.y - lastTap.y) < .04;
    if (now() - lastTap.at < 350 && near) { renderer.zoomBy(e.shiftKey ? 3 : 1 / 3, g.x, g.y, 6); lastTap = {at: 0, x: 0, y: 0}; } else lastTap = {at: now(), x: g.x, y: g.y};
  }
}
surface.addEventListener('pointerup', release); surface.addEventListener('pointercancel', release);
surface.addEventListener('contextmenu', e => e.preventDefault());
surface.addEventListener('pointerleave', () => { if (lens && !coarse) lens.key = ''; });
$('zoomIn').onclick = () => { halt(); renderer.zoomBy(.5, 0, 0, 7); }; $('zoomOut').onclick = () => { halt(); renderer.zoomBy(2, 0, 0, 7); };
document.addEventListener('keydown', e => {
  if (e.target.closest('input') || e.ctrlKey || e.metaKey || e.altKey) return;
  const k = e.key, onButton = e.target.closest('button,a,summary');
  if (k === 'Escape') { if (lens) toggleLens(false); else if (renderer.flying) { halt(); renderer.stop(); } else if (document.querySelector('.immersive')) immersive(false); }
  else if (k === '+' || k === '=') $('zoomIn').click(); else if (k === '-') $('zoomOut').click();
  else if (/^Arrow/.test(k) && (e.target === viewer || e.target === document.body)) { halt(); renderer.slide(k === 'ArrowRight' ? .16 : k === 'ArrowLeft' ? -.16 : 0, k === 'ArrowDown' ? .16 : k === 'ArrowUp' ? -.16 : 0); }
  else if (k === ' ' && !onButton && (renderer.flying || renderer.look.cycle)) pause();
  else if (k === 'f') toggleFull(); else if (k === 'd') dive(); else if (k === 'j' && renderer.view.formula === 'mandelbrot') toggleLens(!lens); else return;
  e.preventDefault();
});

// ------------------------------------------------------------ panel og fullskjerm
const tabs = [...document.querySelectorAll('[role=tab]')];
function select(tab, open = true) { tabs.forEach(t => { const on = t === tab; t.setAttribute('aria-selected', String(on)); t.tabIndex = on ? 0 : -1; $(t.getAttribute('aria-controls')).hidden = !on; }); if (open) stage.classList.remove('closed'); layout(); }
tabs.forEach((t, i) => {
  t.onclick = () => { if (small.matches && t.getAttribute('aria-selected') === 'true' && !stage.classList.contains('closed')) { stage.classList.add('closed'); layout(); } else select(t); };
  t.onkeydown = e => { const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (d) { const n = tabs[(i + d + tabs.length) % tabs.length]; select(n); n.focus(); e.stopPropagation(); e.preventDefault(); } };
});
function fold(closed) { stage.classList.toggle('closed', closed); $('fold').setAttribute('aria-expanded', String(!closed)); $('fold').setAttribute('aria-label', closed ? 'Vis panelet' : 'Skjul panelet'); $('fold').innerHTML = icon(closed ? 'open' : 'close'); if (!small.matches) store.set('panel', closed ? '0' : '1'); layout(); }
$('fold').onclick = () => fold(!stage.classList.contains('closed'));
function immersive(on) { document.querySelector('.app').classList.toggle('immersive', on); $('full').setAttribute('aria-pressed', String(on)); layout(); quiet(); }
async function toggleFull() {
  const on = !document.querySelector('.immersive'); immersive(on);
  try { if (on) await document.documentElement.requestFullscreen?.(); else if (document.fullscreenElement) await document.exitFullscreen(); } catch {}
}
$('full').onclick = toggleFull;
document.addEventListener('fullscreenchange', () => { if (!document.fullscreenElement) immersive(false); });
// Knappene trekker seg unna når zoomen ses i fullskjerm.
let quietTimer = 0;
function quiet() { viewer.classList.remove('quiet'); clearTimeout(quietTimer); if (document.querySelector('.immersive')) quietTimer = setTimeout(() => { if (!lens && !viewer.querySelector('button:focus-visible')) viewer.classList.add('quiet'); }, 2600); }
viewer.addEventListener('pointermove', quiet); viewer.addEventListener('pointerdown', quiet); document.addEventListener('keydown', quiet);
function layout() { renderer.resize(); if (lens) { lens.key = ''; lensOverlay(); } }
new ResizeObserver(layout).observe(viewer);

// ------------------------------------------------------------ mer: steg, sted, bilde
$('iterations').onchange = () => { const n = Math.round(+$('iterations').value); renderer.setIterations(n >= 50 ? Math.min(2e5, n) : 0); $('iterations').value = renderer.fixedIterations || ''; lastSave = 0; };
document.querySelectorAll('[data-quality]').forEach(b => { b.onclick = () => { renderer.setQuality(b.dataset.quality); store.set('quality', b.dataset.quality); syncQuality(); }; });
function syncQuality() { document.querySelectorAll('[data-quality]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.quality === renderer.quality))); }
function syncPosition() {
  const p = current(), f = document.activeElement?.closest?.('#position');
  if (!f) { $('re').value = p.re; $('im').value = p.im; $('zoomValue').value = (UNIT / renderer.view.span).toPrecision(6).replace(/\.?0+(e|$)/, '$1'); }
  $('iterations').placeholder = `Automatisk (${comma(renderer.iterations(renderer.view.span), 0)})`;
  $('facts').textContent = `${renderer.canvas.width} × ${renderer.canvas.height} piksler · ${renderer.targetSamples} prøver per piksel${renderer.gpu.cpu ? ' · CPU' : ''}`;
}
$('position').onsubmit = e => {
  e.preventDefault();
  try {
    const span = UNIT / Number($('zoomValue').value.replace(',', '.')), clean = s => s.replace(',', '.').replace('−', '-');
    if (!(span >= MIN_SPAN && span <= MAX_SPAN[renderer.view.formula])) throw Error('Zoom må være mellom 0,4 og 10²⁸⁰');
    const v = renderer.view; chosen = ''; mark(); halt(); document.activeElement.blur();
    renderer.jump({...v, re: parse(clean($('re').value)), im: parse(clean($('im').value)), span});
  } catch (error) { say(error.message); }
};
$('home').onclick = () => { stopMorph(); const p = places.find(p => p.formula === renderer.view.formula), v = renderer.view; halt(); chosen = p.formula === 'julia' ? chosen : p.id; mark(); renderer.jump({...p, juliaRe: v.juliaRe, juliaIm: v.juliaIm}, 0); syncPosition(); };
$('share').onclick = async () => { save(); try { await navigator.clipboard.writeText(location.href); say('Lenken er kopiert'); } catch { say('Lenken ligger i adressefeltet'); } };
$('image').onclick = async () => {
  const b = $('image'), r = canvasRatio(), wide = r <= 1, long = renderer.gpu.software ? 1920 : 3840, w = wide ? long : Math.round(long * 1 / r), h = wide ? Math.round(long * r) : long, label = b.lastElementChild;
  b.disabled = true; b.classList.add('busy'); halt(); renderer.stop();
  try {
    const c = await renderer.image(w, h, renderer.gpu.software ? 2 : 8, f => { label.textContent = Math.round(f * 100) + ' %'; });
    const blob = await new Promise(done => c.toBlob(done, 'image/png')), a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = `${renderer.view.formula}-${(UNIT / renderer.view.span).toExponential(1).replace('+', '')}.png`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 60000);
  } catch (error) { say('Bildet kunne ikke lages. ' + error.message); }
  label.textContent = 'Lagre bilde'; b.classList.remove('busy'); b.disabled = false;
};

// ------------------------------------------------------------ ikoner
function icon(name) {
  const d = {pause: 'M9 6v12M15 6v12', play: 'M8 5.5v13l10.5-6.5z', open: 'M14 6l-6 6 6 6', close: 'M10 6l6 6-6 6'}[name];
  return `<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
}

// ------------------------------------------------------------ start
renderer.quality = store.get('quality') === 'full' ? 'full' : 'auto'; syncQuality();
if (small.matches || store.get('panel') === '0') fold(true); else fold(false);
renderer.resize();
if (!open(location.hash)) { const p = places[0]; renderer.jump(p, p.iterations); syncLook(); syncPlace(); }
window.fraktal = renderer;            // for tester og nysgjerrige
