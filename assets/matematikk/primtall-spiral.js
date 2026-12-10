import {isPrime} from './primtall.js';

const canvas = document.getElementById('prime-plot');
const context = canvas.getContext('2d');
const slider = document.getElementById('prime-limit');
const label = document.getElementById('prime-number');
const play = document.getElementById('prime-play');
const all = document.getElementById('prime-all');
const min = Number(slider.min), max = Number(slider.max);
const duration = 12000;
const formatter = new Intl.NumberFormat('nb-NO');
const xs = new Float32Array(max + 1), ys = new Float32Array(max + 1);
const primes = new Uint8Array(max + 1);

for (let n = 1; n <= max; n++) {
  xs[n] = n * Math.cos(n);
  ys[n] = -n * Math.sin(n);
  primes[n] = isPrime(n);
}

let elapsed = 0, lastFrame = null, frame = null;

function draw() {
  const n = Number(slider.value);
  const {width, height} = canvas.getBoundingClientRect();
  const dpr = Math.min(devicePixelRatio || 1, 2);
  const pixelWidth = Math.max(1, Math.round(width * dpr));
  const pixelHeight = Math.max(1, Math.round(height * dpr));
  if (canvas.width !== pixelWidth) canvas.width = pixelWidth;
  if (canvas.height !== pixelHeight) canvas.height = pixelHeight;
  context.setTransform(dpr, 0, 0, dpr, 0, 0);
  context.clearRect(0, 0, width, height);

  const centerX = width / 2, centerY = height / 2;
  const plotRadius = Math.min(width, height) * .471;
  const scale = plotRadius / n;
  const dotRadius = Math.max(.62, Math.min(2.9, plotRadius * 1.5 / Math.sqrt(n)));
  context.strokeStyle = '#ae8cc52d';
  context.beginPath();
  for (const fraction of [.25, .5, .75, 1]) {
    const radius = plotRadius * fraction;
    context.moveTo(centerX + radius, centerY);
    context.arc(centerX, centerY, radius, 0, 2 * Math.PI);
  }
  context.stroke();

  function points(prime, radius, color) {
    context.fillStyle = color;
    context.beginPath();
    for (let i = 1; i <= n; i++) {
      if (Boolean(primes[i]) !== prime) continue;
      const x = centerX + xs[i] * scale, y = centerY + ys[i] * scale;
      context.moveTo(x + radius, y);
      context.arc(x, y, radius, 0, 2 * Math.PI);
    }
    context.fill();
  }

  if (all.checked) points(false, dotRadius * .73, '#b497c963');
  points(true, dotRadius, '#dcb7ff');
  label.textContent = formatter.format(n);
}

function pause() {
  if (frame !== null) cancelAnimationFrame(frame);
  frame = null;
  lastFrame = null;
  play.textContent = Number(slider.value) === max ? 'Spill igjen' : 'Spill av';
}

function step(timestamp) {
  if (lastFrame !== null) elapsed += timestamp - lastFrame;
  lastFrame = timestamp;
  const progress = Math.min(1, elapsed / duration);
  slider.value = Math.round(min * (max / min) ** progress);
  draw();
  if (progress === 1) pause();
  else frame = requestAnimationFrame(step);
}

function start() {
  if (Number(slider.value) === max) elapsed = 0;
  play.textContent = 'Pause';
  frame = requestAnimationFrame(step);
}

play.addEventListener('click', () => { if (frame === null) start(); else pause(); });
all.addEventListener('change', draw);
slider.addEventListener('input', () => {
  pause();
  elapsed = duration * Math.log(Number(slider.value) / min) / Math.log(max / min);
  draw();
});
new ResizeObserver(draw).observe(canvas);
document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); });

if (matchMedia('(prefers-reduced-motion:reduce)').matches) {
  slider.value = max;
  pause();
  draw();
} else {
  draw();
  start();
}
