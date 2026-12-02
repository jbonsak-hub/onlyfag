import { steps } from './geometry.js';
import { createContactField } from './contact.js';

const clamp = (value, low, high) => Math.max(low, Math.min(high, value));
const directions = {ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1]};

export function createInteraction(canvas, invalidate) {
  const events = new AbortController();
  const listen = (target, name, callback) => target.addEventListener(name, callback, {signal: events.signal});
  const field = createContactField(steps);
  const keys = new Set();
  const hover = {x: 0, y: 0, toX: 0, toY: 0, strength: 0, inside: false, station: 0, wakeX: 0, wakeY: 0};
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  let view = null, grip = null, pointer = null;
  let width = canvas.clientWidth, height = canvas.clientHeight, dt = 1 / 60;
  let hoverRadius = 80, maxPull = 220, hoverMoving = false;

  function pick(x, y, padding, allowDistant) {
    if (!view) return null;
    const {cx, cy, cz, radius, scale, envelope} = view;
    const {dx, dy} = field.result;
    let nearest = Infinity, zFront = -Infinity, hit = null, fallback = null, inside = false;
    for (let i = 0; i < steps; i++) {
      const j = (i + 1) % steps;
      const ax = cx[i] + dx[i], ay = cy[i] + dy[i];
      const ex = cx[j] + dx[j] - ax, ey = cy[j] + dy[j] - ay;
      const t = clamp(((x - ax) * ex + (y - ay) * ey) / (ex * ex + ey * ey || 1), 0, 1);
      const px = ax + t * ex, py = ay + t * ey;
      const distance = Math.hypot(x - px, y - py);
      let r = radius[i] + t * (radius[j] - radius[i]);
      if (envelope) {
        const length = Math.sqrt(ex * ex + ey * ey) || 1, nx = -ey/length, ny = ex/length;
        const a = 3*i, b = 3*j;
        const qa = nx*nx*envelope[a] + 2*nx*ny*envelope[a+1] + ny*ny*envelope[a+2];
        const qb = nx*nx*envelope[b] + 2*nx*ny*envelope[b+1] + ny*ny*envelope[b+2];
        r = Math.sqrt(Math.max(0, qa + t*(qb-qa)));
      }
      const gap = Math.max(0, distance - r);
      const station = (i + t) % steps;
      if (gap < nearest || (gap === 0 && !fallback)) {
        nearest = gap; fallback = {station, px, py};
      }
      if (gap > padding) continue;
      // The first touched surface wins at a projected over/under crossing.
      // Touch slop can reach an edge only when the pointer missed all surfaces.
      if (gap === 0 && !inside) { inside = true; zFront = -Infinity; }
      if (inside && gap > 0) continue;
      const z = cz[i] + t * (cz[j] - cz[i]) +
        (Math.sqrt(Math.max(0, r * r - distance * distance)) - 5 * gap) / scale;
      if (z > zFront) { zFront = z; hit = {station, px, py}; }
    }
    return hit || (allowDistant ? fallback : null);
  }

  function makeGrip(x, y, padding, keyboard) {
    const hit = pick(x, y, padding, keyboard);
    if (!hit) return null;
    return {station: hit.station, startX: hit.px, startY: hit.py, dx: 0, dy: 0,
      travelX: 0, travelY: 0, originX: x, originY: y, keyboard, age: 0};
  }

  function pointerPosition(event) {
    const rect = canvas.getBoundingClientRect();
    return [event.clientX - rect.left, event.clientY - rect.top];
  }
  function moveHover(x, y, inside) {
    if (hover.strength < .002) { hover.x = x; hover.y = y; }
    hover.toX = x; hover.toY = y; hover.inside = inside;
  }
  function pointerMove(event) {
    if (pointer !== null && pointer !== event.pointerId) return;
    if (pointer === null && event.pointerType === 'touch') return;
    const [x, y] = pointerPosition(event);
    moveHover(x, y, event.pointerType !== 'touch' && x >= 0 && x < width && y >= 0 && y < height);
    if (pointer !== null && grip) {
      grip.travelX = x - grip.originX; grip.travelY = y - grip.originY;
    }
    invalidate();
  }
  function endPointer(event) {
    if (event.pointerId !== pointer) return;
    if (event.type === 'pointerup') pointerMove(event);
    else hover.inside = false;
    pointer = null; grip = null;
    if (canvas.hasPointerCapture(event.pointerId)) canvas.releasePointerCapture(event.pointerId);
    invalidate();
  }
  function reset() {
    const id = pointer;
    pointer = null; grip = null; keys.clear(); hover.inside = false;
    if (id !== null && canvas.hasPointerCapture(id)) canvas.releasePointerCapture(id);
    invalidate();
  }
  listen(canvas, 'pointerdown', event => {
    if (pointer !== null || event.button !== 0) return;
    const [x, y] = pointerPosition(event);
    keys.clear();
    grip = makeGrip(x, y, event.pointerType === 'touch' ? 16 : 8, false);
    moveHover(x, y, event.pointerType !== 'touch');
    if (grip) { pointer = event.pointerId; canvas.setPointerCapture(pointer); }
    invalidate();
  });
  listen(canvas, 'pointerenter', pointerMove);
  listen(canvas, 'pointermove', pointerMove);
  listen(canvas, 'pointerleave', event => {
    if (pointer !== null && pointer !== event.pointerId) return;
    hover.inside = false; invalidate();
  });
  for (const name of ['pointerup', 'pointercancel', 'lostpointercapture']) listen(canvas, name, endPointer);
  listen(canvas, 'keydown', event => {
    if (event.altKey || event.metaKey || event.ctrlKey || pointer !== null) return;
    if (event.key === 'Escape') { reset(); return; }
    if (!Object.hasOwn(directions, event.key)) return;
    event.preventDefault();
    if (keys.has(event.key)) return;
    if (!grip) {
      const x = hover.inside ? hover.x : width / 2, y = hover.inside ? hover.y : height / 2;
      grip = makeGrip(x, y, 4, true);
    }
    if (!grip) return;
    keys.add(event.key); grip.age = 0;
    const [dx, dy] = directions[event.key];
    grip.travelX += dx * hoverRadius * .52;
    grip.travelY += dy * hoverRadius * .52;
    invalidate();
  });
  listen(canvas, 'keyup', event => { if (keys.delete(event.key)) invalidate(); });
  listen(canvas, 'blur', reset);
  listen(window, 'blur', reset);

  function step(seconds, w, h) {
    dt = clamp(seconds, 0, .06); width = w; height = h;
    const size = Math.min(w, h);
    hoverRadius = clamp(size * .19, 52, 145);
    maxPull = clamp(size * .61, 110, 495);
    if (grip) {
      grip.age += dt;
      if (grip.keyboard) {
        for (const key of keys) {
          const [dx, dy] = directions[key];
          grip.travelX += dx * hoverRadius * dt; grip.travelY += dy * hoverRadius * dt;
        }
        if (!keys.size && grip.age > .14) grip = null;
      }
    }
    const target = hover.inside && !grip ? 1 : 0;
    const follow = 1 - Math.exp(-35 * dt);
    hover.x += (hover.toX - hover.x) * follow; hover.y += (hover.toY - hover.y) * follow;
    hover.wakeX = clamp((hover.toX - hover.x) * .36, -13, 13);
    hover.wakeY = clamp((hover.toY - hover.y) * .36, -13, 13);
    hover.strength += (target - hover.strength) * (1 - Math.exp(-20 * dt));
    if (Math.abs(target - hover.strength) < .002) hover.strength = target;
    hoverMoving = hover.strength !== target || (target && Math.abs(hover.x - hover.toX) + Math.abs(hover.y - hover.toY) > .05);
  }

  function deform(cx, cy, cz, radius, scale, envelope) {
    view = {cx, cy, cz, radius, scale, envelope};
    if (grip) {
      const i = Math.floor(grip.station), j = (i + 1) % steps, t = grip.station - i;
      grip.baseX = cx[i] + t * (cx[j] - cx[i]); grip.baseY = cy[i] + t * (cy[j] - cy[i]);
      const distance = Math.hypot(grip.travelX, grip.travelY);
      // Nearly one-to-one through a hole. Resistance increases continuously
      // only on longer pulls, without changing the selected material station.
      const ratio = 1 / Math.sqrt(1 + (distance / maxPull) ** 2);
      grip.dx = grip.startX - grip.baseX + grip.travelX * ratio;
      grip.dy = grip.startY - grip.baseY + grip.travelY * ratio;
      grip.spread = 10 + 5.5 * Math.min(1, distance / maxPull);
      grip.turn = reducedMotion.matches ? 0 : clamp((.9 * grip.dx - .5 * grip.dy) / scale, -1, 1) * .11;
    }
    let over = null;
    if (hover.strength > 0 && !grip) {
      const hit = pick(hover.x, hover.y, hoverRadius * .42, false);
      if (hit) { hover.station = hit.station; hover.radius = hoverRadius; over = hover; }
    }
    return field.advance(dt, cx, cy, cz, radius, scale, grip, over, envelope, reducedMotion.matches);
  }

  function destroy() { events.abort(); reset(); }
  return {step, deform, get active() { return !!(hoverMoving || field.changing || grip?.keyboard); },
    get gripping() { return !!grip; }, reset, destroy};
}
