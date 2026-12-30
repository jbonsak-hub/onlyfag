import { steps } from '../../assets/matematikk/vektorfelt/geometry.js';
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
  // A finger either holds a piece of the tube or turns the whole knot.
  const grips = new Map(), turning = new Map();
  let view = null, keyGrip = null;
  let width = canvas.clientWidth, height = canvas.clientHeight, dt = 1 / 60;
  let hoverRadius = 80, maxPull = 220, hoverMoving = false, ringing = 0;
  let spinX = 0, spinY = 0, spinZ = 0, movedX = 0, movedY = 0;
  // Turns made by hand, applied after the slow drift of the camera.
  const turn = new Float64Array([1, 0, 0, 0, 1, 0, 0, 0, 1]);
  let released = [];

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
      if (z > zFront) { zFront = z; hit = {station, px, py, ex, ey, gap}; }
    }
    return hit || (allowDistant ? fallback : null);
  }

  function makeGrip(x, y, padding, keyboard) {
    const hit = pick(x, y, padding, keyboard);
    if (!hit) return null;
    return {station: hit.station, startX: hit.px, startY: hit.py, dx: 0, dy: 0, x, y,
      travelX: 0, travelY: 0, originX: x, originY: y, keyboard, age: 0, farthest: 0};
  }
  function letGo(grip) {
    const reach = Math.hypot(grip.dx, grip.dy) / hoverRadius;
    released.push({station: grip.station, tap: grip.farthest < 7 && grip.age < .4, reach});
    if (!reducedMotion.matches) { ringing = 1.3; hover.strength = 0; }
  }
  function turnBy(x, y, z) {
    const angle = Math.hypot(x, y, z);
    if (angle < 1e-9) return;
    const a = x/angle, b = y/angle, c = z/angle, s = Math.sin(angle), k = 1 - Math.cos(angle), old = turn.slice();
    const r = [1-k*(b*b+c*c), k*a*b-s*c, k*a*c+s*b, k*a*b+s*c, 1-k*(a*a+c*c), k*b*c-s*a, k*a*c-s*b, k*b*c+s*a, 1-k*(a*a+b*b)];
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) turn[3*i+j] = r[3*i]*old[j] + r[3*i+1]*old[3+j] + r[3*i+2]*old[6+j];
    // Repeated turns would otherwise slowly skew the drawing.
    const n = Math.hypot(turn[0], turn[1], turn[2]);
    for (let j = 0; j < 3; j++) turn[j] /= n;
    const dot = turn[0]*turn[3] + turn[1]*turn[4] + turn[2]*turn[5];
    for (let j = 0; j < 3; j++) turn[3+j] -= dot * turn[j];
    const m = Math.hypot(turn[3], turn[4], turn[5]);
    for (let j = 0; j < 3; j++) turn[3+j] /= m;
    turn[6] = turn[1]*turn[5] - turn[2]*turn[4]; turn[7] = turn[2]*turn[3] - turn[0]*turn[5]; turn[8] = turn[0]*turn[4] - turn[1]*turn[3];
  }

  function pointerPosition(event) {
    const rect = canvas.getBoundingClientRect();
    return [event.clientX - rect.left, event.clientY - rect.top];
  }
  function moveHover(x, y, inside) {
    if (hover.strength < .002) { hover.x = x; hover.y = y; }
    movedX += x - hover.toX; movedY += y - hover.toY;
    if (!hover.inside) { movedX = 0; movedY = 0; }
    hover.toX = x; hover.toY = y; hover.inside = inside;
  }
  function pointerMove(event) {
    const [x, y] = pointerPosition(event);
    const grip = grips.get(event.pointerId), hand = turning.get(event.pointerId);
    if (hand) {
      const ex = x - hand.x, ey = y - hand.y, size = Math.min(width, height) * .36;
      if (turning.size > 1) {
        // Two fingers beside the knot twist it like a steering wheel.
        const other = [...turning].find(([id]) => id !== event.pointerId)[1];
        const ax = hand.x - other.x, ay = hand.y - other.y;
        spinTo(ex/size*.5, ey/size*.5, clamp((ax*ey - ay*ex) / Math.max(400, ax*ax + ay*ay), -.4, .4), event);
      } else spinTo(ex/size, ey/size, 0, event);
      hand.x = x; hand.y = y;
      invalidate(); return;
    }
    if (grip) {
      grip.moveX = (grip.moveX || 0) + x - grip.x; grip.moveY = (grip.moveY || 0) + y - grip.y;
      grip.x = x; grip.y = y;
      grip.travelX = x - grip.originX; grip.travelY = y - grip.originY;
      grip.farthest = Math.max(grip.farthest, Math.hypot(grip.travelX, grip.travelY));
    } else if (event.pointerType === 'touch') return;
    if (event.pointerType !== 'touch') moveHover(x, y, x >= 0 && x < width && y >= 0 && y < height);
    invalidate();
  }
  let spunAt = 0;
  function spinTo(ex, ey, ez, event) {
    turnBy(-ey, ex, ez);
    const seconds = clamp((event.timeStamp - spunAt) / 1000, .006, .1), mix = .35;
    spunAt = event.timeStamp;
    spinX += (-ey/seconds - spinX) * mix; spinY += (ex/seconds - spinY) * mix; spinZ += (ez/seconds - spinZ) * mix;
  }
  function endPointer(event) {
    const id = event.pointerId, grip = grips.get(id);
    if (!grip && !turning.has(id)) return;
    if (event.type === 'pointerup') pointerMove(event);
    else hover.inside = false;
    if (grip) { grips.delete(id); letGo(grip); }
    if (turning.delete(id)) {
      if (event.timeStamp - spunAt > 90 || reducedMotion.matches) spinX = spinY = spinZ = 0;
    }
    if (canvas.hasPointerCapture(id)) canvas.releasePointerCapture(id);
    mark();
    invalidate();
  }
  function mark() { if (canvas.dataset) canvas.dataset.hand = grips.size ? 'hold' : turning.size ? 'turn' : ''; }
  function reset() {
    const held = [...grips.keys(), ...turning.keys()];
    grips.clear(); turning.clear(); keyGrip = null; keys.clear(); hover.inside = false;
    for (const id of held) if (canvas.hasPointerCapture(id)) canvas.releasePointerCapture(id);
    mark(); invalidate();
  }
  listen(canvas, 'pointerdown', event => {
    if (event.button !== 0 || grips.size + turning.size > 1) return;
    const [x, y] = pointerPosition(event), touch = event.pointerType === 'touch';
    keys.clear(); keyGrip = null; ringing = 0;
    const grip = makeGrip(x, y, touch ? 16 : 8, false);
    if (!touch) moveHover(x, y, true);
    if (grip) grips.set(event.pointerId, grip);
    else { turning.set(event.pointerId, {x, y}); spinX = spinY = spinZ = 0; spunAt = event.timeStamp; }
    mark();
    canvas.setPointerCapture(event.pointerId);
    invalidate();
  });
  listen(canvas, 'pointerenter', pointerMove);
  listen(canvas, 'pointermove', pointerMove);
  listen(canvas, 'pointerleave', event => {
    if (grips.has(event.pointerId) || turning.has(event.pointerId)) return;
    hover.inside = false; invalidate();
  });
  for (const name of ['pointerup', 'pointercancel', 'lostpointercapture']) listen(canvas, name, endPointer);
  listen(canvas, 'keydown', event => {
    if (event.altKey || event.metaKey || event.ctrlKey || grips.size) return;
    if (event.key === 'Escape') { reset(); return; }
    if (!Object.hasOwn(directions, event.key)) return;
    event.preventDefault();
    const [dx, dy] = directions[event.key];
    if (event.shiftKey) { turnBy(-dy*.12, dx*.12, 0); if (!reducedMotion.matches) { spinX = -dy*.9; spinY = dx*.9; } invalidate(); return; }
    if (keys.has(event.key)) return;
    if (!keyGrip) {
      const x = hover.inside ? hover.x : width / 2, y = hover.inside ? hover.y : height / 2;
      keyGrip = makeGrip(x, y, 4, true);
    }
    if (!keyGrip) return;
    ringing = 0;
    keys.add(event.key); keyGrip.age = 0;
    keyGrip.travelX += dx * hoverRadius * .52;
    keyGrip.travelY += dy * hoverRadius * .52;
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
    ringing = Math.max(0, ringing - dt);
    for (const grip of grips.values()) grip.age += dt;
    if (keyGrip) {
      keyGrip.age += dt;
      for (const key of keys) {
        const [dx, dy] = directions[key];
        keyGrip.travelX += dx * hoverRadius * dt; keyGrip.travelY += dy * hoverRadius * dt;
      }
      if (!keys.size && keyGrip.age > .14) { letGo(keyGrip); keyGrip = null; }
    }
    if (!turning.size && (spinX || spinY || spinZ)) {
      turnBy(spinX*dt, spinY*dt, spinZ*dt);
      const slow = Math.exp(-1.5 * dt);
      spinX *= slow; spinY *= slow; spinZ *= slow;
      if (Math.hypot(spinX, spinY, spinZ) < .004) spinX = spinY = spinZ = 0;
    }
    const target = hover.inside && !grips.size && !turning.size && !keyGrip && !ringing ? 1 : 0;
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
    const holds = [...grips.values()];
    if (keyGrip) holds.push(keyGrip);
    for (const grip of holds) {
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
    if (hover.strength > 0 && !holds.length) {
      const hit = pick(hover.x, hover.y, hoverRadius * .42, false);
      if (hit) { hover.station = hit.station; hover.radius = hoverRadius; over = hover; }
    }
    return field.advance(dt, cx, cy, cz, radius, scale, holds, over, envelope, reducedMotion.matches);
  }

  // Where fingers and pointer slide over the surface, and how fast along the tube.
  function strokes() {
    const list = [];
    const slide = (x, y, moveX, moveY, pressed) => {
      if (!moveX && !moveY) return;
      const hit = pick(x, y, pressed ? 14 : 3, false);
      if (!hit || !hit.ex && !hit.ey) return;
      const length2 = hit.ex*hit.ex + hit.ey*hit.ey, along = moveX*hit.ex + moveY*hit.ey;
      const share = along / Math.sqrt(length2) / Math.hypot(moveX, moveY);
      // Where the tube points at the eye, one step covers almost no pixels.
      const speed = along / Math.max(length2, 9) / Math.max(dt, 1/120);
      list.push({station: hit.station, x, y, path: Math.hypot(moveX, moveY), speed: Math.abs(share) > .55 ? speed : 0, pressed});
    };
    for (const grip of grips.values()) {
      slide(grip.x, grip.y, grip.moveX || 0, grip.moveY || 0, true);
      grip.moveX = grip.moveY = 0;
    }
    if (!grips.size && !turning.size && hover.inside) slide(hover.toX, hover.toY, movedX, movedY, false);
    movedX = movedY = 0;
    return list;
  }
  function takeReleased() { const list = released; released = []; return list; }

  function destroy() { events.abort(); reset(); }
  return {step, deform, strokes, takeReleased, turn, turnBy,
    get active() { return !!(hoverMoving || field.changing || keyGrip || ringing || spinX || spinY || spinZ); },
    get gripping() { return grips.size > 0 || !!keyGrip; }, get turning() { return turning.size > 0; }, reset, destroy};
}
