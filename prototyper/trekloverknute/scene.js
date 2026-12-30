import { buildField, steps, coreLines, lineCount } from '../../assets/matematikk/vektorfelt/geometry.js';
import { createFlow } from './flow.js';
import { createProjection } from './projection.js';
import { createInkRenderer } from './ink-gl.js';
import { createCanvasRenderer } from './ink-canvas.js';
import { createInteraction } from './interaction.js';

let canvas = document.getElementById('vector-field');
const field = buildField();
const {centers} = field;
let renderer = createInkRenderer(canvas, invalidate);
if (!renderer) {
  // A rejected GL context still owns its canvas. Use a fresh, CPU-backed
  // surface so the fallback doesn't send every pen stroke through software GL.
  const paperCanvas = canvas.cloneNode(false);
  canvas.replaceWith(paperCanvas);
  canvas = paperCanvas;
  renderer = createCanvasRenderer(canvas);
}
canvas.setAttribute('aria-label', 'Et tredimensjonalt vektorfelt som danner en trekløverknute. Piltastene trekker i røret, og Shift og piltastene snur knuten.');
const projection = createProjection(field);
const flow = createFlow(field);
const clamp = (x, low, high) => Math.max(low, Math.min(high, x));

const palettes = {
  light: [[21, 97, 89], [39, 107, 122], [63, 80, 110], [110, 86, 104], [158, 81, 41]],
  dark: [[81, 192, 172], [120, 210, 207], [151, 179, 213], [201, 175, 184], [249, 181, 116]]
};
// Colour released by a touch. Each region gives off a contrasting ink, so the
// drifting traces stay visible wherever the current takes them.
const traces = {
  light: [[205, 74, 30], [198, 52, 84], [138, 58, 160], [22, 104, 176], [0, 128, 116]],
  dark: [[255, 150, 84], [255, 128, 142], [214, 146, 255], [96, 190, 255], [72, 226, 196]]
};
function mix(a, b, t) { return a.map((v, i) => Math.round(v + (b[i] - v) * t)); }
function css(rgb) { return 'rgb(' + rgb.join(',') + ')'; }
// Cache ink mixtures. A streamline takes its hue from its position in the field.
function makeInks(palette, trace) {
  return Array.from({ length: steps }, (_, s) => {
    const t = s * Math.PI * 2 / steps;
    const hue = clamp(.44 + .28 * centers[s * 3] - .09 * centers[s * 3 + 1] + .095 * Math.sin(3 * t), 0, 1) * 4;
    const k = Math.min(3, Math.floor(hue));
    const color = mix(palette[k], palette[k + 1], hue - k);
    return { ink: css(color), rgb: color, trace: mix(trace[k], trace[k + 1], hue - k) };
  });
}
const colors = { light: makeInks(palettes.light, traces.light), dark: makeInks(palettes.dark, traces.dark) };

const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
let width = 0, height = 0, scale = 1, pixelRatio = 1;
let cameraTime = 0, lastTime = 0, request = 0;
const interaction = createInteraction(canvas, invalidate);

function resize() {
  const rect = canvas.getBoundingClientRect();
  width = rect.width;
  height = rect.height;
  pixelRatio = Math.min(window.devicePixelRatio || 1, 2, Math.sqrt(3200000 / Math.max(1, width * height)));
  const w = Math.max(1, Math.round(width * pixelRatio)), h = Math.max(1, Math.round(height * pixelRatio));
  if (canvas.width !== w || canvas.height !== h) {
    canvas.width = w;
    canvas.height = h;
  }
  scale = .8 * Math.min(width * .205, height * .193);
  if (!width || !height) {
    cancelAnimationFrame(request);
    request = lastTime = 0;
    interaction.reset();
    return;
  }
  invalidate();
}

function draw() {
  if (!width || !height) return;
  const dark = document.documentElement.dataset.theme === 'dark';
  const inks = colors[dark ? 'dark' : 'light'];
  const unit = clamp(scale / 128, .75, 1.56);
  projection.project(cameraTime, width, height, scale, interaction, flow);
  flow.carry();
  renderer.draw({ ...projection.mesh, flow, width, height, scale, inks, dark, unit, pixelRatio });
}

// The line under a finger, on the side of the tube that faces the reader.
function laneAt(station, x, y) {
  const {px, py, facing} = projection.mesh, row = (Math.round(station) % steps) * lineCount;
  let best = Infinity, lane = 0;
  for (let j = 0; j < coreLines; j++) {
    const distance = Math.hypot(px[row+j] - x, py[row+j] - y);
    if (facing[row+j] > -.05 && distance < best) { best = distance; lane = j; }
  }
  return lane;
}
let quiet = 0, nextPulse = 1.6, pulseAt = 96;
function dyeRing(station, inks, amount) {
  for (let j = 0; j < coreLines; j += 3) flow.release(station, j, inks[Math.floor(station) % steps].trace, amount);
}
function touch(dt) {
  const dark = document.documentElement.dataset.theme === 'dark', inks = colors[dark ? 'dark' : 'light'];
  for (const contact of interaction.strokes()) {
    if (contact.speed) flow.stroke(contact.speed, contact.station, dt);
    const amount = Math.min(.7, contact.path * (contact.pressed ? .030 : .016));
    flow.release(contact.station, laneAt(contact.station, contact.x, contact.y), inks[Math.floor(contact.station) % steps].trace, amount);
    quiet = 0;
  }
  for (const {station, tap, reach} of interaction.takeReleased()) {
    quiet = 0;
    if (motion.matches) continue;
    if (tap || reach > .25) flow.pluck(station, tap ? .95 : -Math.min(.8, reach * .45));
    if (tap) dyeRing(station, inks, .8);
  }
  // Left alone, the knot sends a calm pulse through itself now and then.
  quiet += dt;
  if (quiet > nextPulse && !motion.matches) {
    dyeRing(pulseAt, inks, .62);
    flow.pluck(pulseAt, .72);
    pulseAt = (pulseAt + 65) % steps; quiet = 0; nextPulse = 8.5;
  }
}

function invalidate() {
  if (!request && width && height && !document.hidden) request = requestAnimationFrame(frame);
}
function frame(now) {
  request = 0;
  const dt = lastTime ? Math.min((now - lastTime) / 1000, .045) : 1 / 60;
  lastTime = now;
  if (!motion.matches && !interaction.gripping && !interaction.turning) cameraTime += dt;
  touch(dt);
  flow.step(dt, motion.matches);
  interaction.step(dt, width, height);
  draw();
  if (!motion.matches || interaction.active || flow.active) invalidate();
  else lastTime = 0;
}
new ResizeObserver(resize).observe(canvas);
new MutationObserver(invalidate).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
motion.addEventListener('change', invalidate);
document.addEventListener('visibilitychange', () => {
  lastTime = 0;
  if (document.hidden) { cancelAnimationFrame(request); request = 0; }
  else invalidate();
});
window.addEventListener('resize', resize);
resize();
