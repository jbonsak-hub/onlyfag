import { buildField, steps } from './geometry.js';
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
const projection = createProjection(field);
const clamp = (x, low, high) => Math.max(low, Math.min(high, x));

const palettes = {
  light: [[21, 97, 89], [39, 107, 122], [63, 80, 110], [110, 86, 104], [158, 81, 41]],
  dark: [[81, 192, 172], [120, 210, 207], [151, 179, 213], [201, 175, 184], [249, 181, 116]]
};
function mix(a, b, t) { return a.map((v, i) => Math.round(v + (b[i] - v) * t)); }
function css(rgb) { return 'rgb(' + rgb.join(',') + ')'; }
// Cache ink mixtures. A streamline takes its hue from its position in the field.
function makeInks(palette) {
  return Array.from({ length: steps }, (_, s) => {
    const t = s * Math.PI * 2 / steps;
    const hue = clamp(.44 + .28 * centers[s * 3] - .09 * centers[s * 3 + 1] + .095 * Math.sin(3 * t), 0, 1) * 4;
    const k = Math.min(3, Math.floor(hue));
    const color = mix(palette[k], palette[k + 1], hue - k);
    return { ink: css(color), rgb: color };
  });
}
const colors = { light: makeInks(palettes.light), dark: makeInks(palettes.dark) };

const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
let width = 0, height = 0, scale = 1, pixelRatio = 1;
let elapsed = 0, cameraTime = 0, lastTime = 0, request = 0;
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
  projection.project(cameraTime, width, height, scale, interaction);
  renderer.draw({ ...projection.mesh, width, height, scale, inks, dark, unit, elapsed, pixelRatio });
}

function invalidate() {
  if (!request && width && height && !document.hidden) request = requestAnimationFrame(frame);
}
function frame(now) {
  request = 0;
  const dt = lastTime ? Math.min((now - lastTime) / 1000, .045) : 1 / 60;
  lastTime = now;
  if (!motion.matches) {
    elapsed += dt;
    if (!interaction.gripping) cameraTime += dt;
  }
  interaction.step(dt, width, height);
  draw();
  if (!motion.matches || interaction.active) invalidate();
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
