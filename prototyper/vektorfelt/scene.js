import { buildField, steps, coreLines, lineCount } from './geometry.js';
import { createInkRenderer } from './ink-gl.js';
import { createCanvasRenderer } from './ink-canvas.js';
import { createInteraction } from './interaction.js';

let canvas = document.getElementById('vector-field');
const { points, centers } = buildField();
const count = steps * lineCount;
const px = new Float32Array(count);
const py = new Float32Array(count);
const depth = new Float32Array(count);
const facing = new Float32Array(count);
const centerX = new Float32Array(steps);
const centerY = new Float32Array(steps);
const centerZ = new Float32Array(steps);
const left = new Uint16Array(steps), right = new Uint16Array(steps);
const offset = new Float64Array(2);
const patchLength = 4;
const gpu = createInkRenderer(canvas, invalidate);
let renderer = gpu;
if (!gpu) {
  // A rejected GL context still owns its canvas. Use a fresh, CPU-backed
  // surface so the fallback doesn't send every pen stroke through software GL.
  const paperCanvas = canvas.cloneNode(false);
  canvas.replaceWith(paperCanvas);
  canvas = paperCanvas;
  renderer = createCanvasRenderer(canvas, patchLength);
}
const patches = Array.from({ length: steps / patchLength }, (_, k) => ({ start: k * patchLength, depth: 0 }));
const clamp = (x, low, high) => Math.max(low, Math.min(high, x));

const palettes = {
  light: { paper: [233, 237, 230], ink: [[21, 97, 89], [39, 107, 122], [63, 80, 110], [110, 86, 104], [158, 81, 41]] },
  dark: { paper: [20, 25, 30], ink: [[81, 192, 172], [120, 210, 207], [151, 179, 213], [201, 175, 184], [249, 181, 116]] }
};
function mix(a, b, t) { return a.map((v, i) => Math.round(v + (b[i] - v) * t)); }
function css(rgb) { return 'rgb(' + rgb.join(',') + ')'; }
// Cache ink mixtures. A streamline takes its hue from its position in the field.
function makeInks(palette) {
  return Array.from({ length: steps }, (_, s) => {
    const t = s * Math.PI * 2 / steps;
    const hue = clamp(.44 + .28 * centers[s * 3] - .09 * centers[s * 3 + 1] + .095 * Math.sin(3 * t), 0, 1) * 4;
    const k = Math.min(3, Math.floor(hue));
    const color = mix(palette.ink[k], palette.ink[k + 1], hue - k);
    return {
      ink: css(color), rgb: color,
      wash: css(mix(palette.paper, color, .23)),
      shadow: css(mix(palette.paper, color, palette === palettes.dark ? .22 : .38)),
      highlight: css(mix(palette.paper, color, palette === palettes.dark ? .46 : .13)),
      edge: css(mix(palette.paper, color, .67))
    };
  });
}
const colors = { light: makeInks(palettes.light), dark: makeInks(palettes.dark) };

const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
let width = 0, height = 0, scale = 1, pixelRatio = 1;
let elapsed = 0, lastTime = 0, request = 0;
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
  scale = Math.min(width * .205, height * .193);
  invalidate();
}

function project() {
  const tilt = -.16 + .16 * Math.sin(.080 * elapsed);
  const turn = .20 + .62 * Math.sin(.064 * elapsed);
  const roll = -.27 + .10 * Math.sin(.105 * elapsed);
  const a = Math.cos(tilt), b = Math.sin(tilt), c = Math.cos(turn), d = Math.sin(turn);
  const e = Math.cos(roll), f = Math.sin(roll);
  // Rows of the camera rotation; the second row is flipped for canvas coordinates.
  const xx = e*c - f*b*d, xy = -f*a, xz = e*d + f*b*c;
  const yx = -f*c - e*b*d, yy = -e*a, yz = -f*d + e*b*c;
  const zx = -a*d, zy = b, zz = a*c;
  let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
  for (let s = 0; s < steps; s++) {
    const i = s * 3, x = centers[i], y = centers[i + 1], z = centers[i + 2];
    const depth = zx*x + zy*y + zz*z;
    const zoom = scale / (1 - .074 * depth);
    centerX[s] = (xx*x + xy*y + xz*z) * zoom;
    centerY[s] = (yx*x + yy*y + yz*z) * zoom;
    centerZ[s] = depth;
    minX = Math.min(minX, centerX[s]); maxX = Math.max(maxX, centerX[s]);
    minY = Math.min(minY, centerY[s]); maxY = Math.max(maxY, centerY[s]);
  }
  const ox = (width - minX - maxX) / 2, oy = (height - minY - maxY) / 2;
  for (let s = 0; s < steps; s++) {
    const prev = (s + steps - 1) % steps, next = (s + 1) % steps;
    const normalX = centerY[prev] - centerY[next], normalY = centerX[next] - centerX[prev];
    let low = Infinity, high = -Infinity;
    for (let j = 0; j < lineCount; j++) {
      const k = s * lineCount + j, i = 6 * k;
      const x = points[i], y = points[i+1], z = points[i+2];
      const cameraZ = zx*x + zy*y + zz*z;
      depth[k] = cameraZ;
      const zoom = scale / (1 - .074 * cameraZ);
      const sx = ox + (xx*x + xy*y + xz*z) * zoom, sy = oy + (yx*x + yy*y + yz*z) * zoom;
      interaction.distort(sx, sy, cameraZ * .72, offset);
      px[k] = sx + offset[0]; py[k] = sy + offset[1];
      facing[k] = zx*points[i+3] + zy*points[i+4] + zz*points[i+5];
      if (!gpu && j < coreLines) {
        const side = normalX * sx + normalY * sy;
        if (side < low) { low = side; left[s] = k; }
        if (side > high) { high = side; right[s] = k; }
      }
    }
  }
  if (!gpu) {
    for (const patch of patches) patch.depth = centerZ[patch.start + patchLength / 2];
    patches.sort((a,b) => a.depth - b.depth);
  }
}

function draw() {
  if (!width || !height) return;
  const dark = document.documentElement.dataset.theme === 'dark';
  const inks = colors[dark ? 'dark' : 'light'];
  const unit = clamp(scale / 128, .75, 1.56);
  project();
  renderer.draw({ width, height, px, py, depth, facing, inks, dark, unit, elapsed,
    left, right, pixelRatio, patches });
}

function invalidate() {
  if (!request && !document.hidden) request = requestAnimationFrame(frame);
}
function frame(now) {
  request = 0;
  const dt = lastTime ? Math.min((now - lastTime) / 1000, .045) : 1 / 60;
  lastTime = now;
  if (!motion.matches) elapsed += dt;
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
