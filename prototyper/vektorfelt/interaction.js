// Pointer positions, spring displacements and the projection all use CSS pixels.
const clamp = (value, low, high) => Math.max(low, Math.min(high, value));
const directions = {ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1]};

export function createInteraction(canvas, invalidate) {
  const events = new AbortController();
  const listen = (target, name, callback) => target.addEventListener(name, callback, {signal: events.signal});
  const pulls = [];
  const keys = new Set();
  const hover = {x: 0, y: 0, toX: 0, toY: 0, strength: 0, inside: false, wakeX: 0, wakeY: 0};
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  let pointer = null, held = null, keyPull = null, pick = null;
  let width = canvas.clientWidth, height = canvas.clientHeight;
  let hoverRadius = 90, pullRadius = 110, maxPull = 240, moving = false;

  function wake() { moving = true; invalidate(); }
  function newPull(x, y) {
    const pull = {x, y, dx: 0, dy: 0, vx: 0, vy: 0, toX: 0, toY: 0, pressure: 0, turn: 0, held: true,
      wave: 0, waveAge: 0};
    pulls.push(pull);
    return pull;
  }
  function release(pull) {
    if (!pull) return;
    pull.held = false;
    pull.wave = reducedMotion.matches ? 0 : clamp(Math.hypot(pull.dx, pull.dy) / pullRadius, 0, 1);
    pull.waveAge = 0;
    pull.toX = pull.toY = 0;
  }
  function clearKeys() {
    keys.clear(); pick = null;
    release(keyPull); keyPull = null;
  }
  function moveHover(x, y, inside) {
    if (hover.strength < .005) { hover.x = x; hover.y = y; }
    hover.toX = x; hover.toY = y; hover.inside = inside;
  }
  function pointerPosition(event) {
    const rect = canvas.getBoundingClientRect();
    return [event.clientX - rect.left, event.clientY - rect.top];
  }
  function stretch(pull, dx, dy) {
    // Track small motions closely, with progressive resistance to a long drag.
    const ratio = maxPull / Math.hypot(maxPull, dx, dy);
    pull.toX = dx * ratio; pull.toY = dy * ratio;
  }
  function pointerMove(event) {
    if (pointer !== null && pointer !== event.pointerId) return;
    if (event.pointerType === 'touch' && pointer === null) return;
    const [x, y] = pointerPosition(event);
    moveHover(x, y, event.pointerType !== 'touch' && x >= 0 && x < width && y >= 0 && y < height);
    if (held) stretch(held, x - held.x, y - held.y);
    wake();
  }
  function endPointer(event) {
    if (event.pointerId !== pointer) return;
    if (event.type === 'pointerup') pointerMove(event);
    else hover.inside = false;
    release(held); held = null; pointer = null;
    if (canvas.hasPointerCapture(event.pointerId)) canvas.releasePointerCapture(event.pointerId);
    wake();
  }
  function releaseInputs() {
    const id = pointer;
    pointer = null; release(held); held = null;
    if (id !== null && canvas.hasPointerCapture(id)) canvas.releasePointerCapture(id);
    hover.inside = false; clearKeys();
  }
  function reset() { releaseInputs(); wake(); }
  listen(canvas, 'pointerdown', event => {
    if (pointer !== null || event.button !== 0) return;
    const [x, y] = pointerPosition(event);
    clearKeys(); pointer = event.pointerId; held = newPull(x, y);
    moveHover(x, y, event.pointerType !== 'touch');
    canvas.setPointerCapture(pointer);
    wake();
  });
  listen(canvas, 'pointerenter', pointerMove);
  listen(canvas, 'pointermove', pointerMove);
  listen(canvas, 'pointerleave', event => {
    if (pointer !== null && pointer !== event.pointerId) return;
    hover.inside = false; wake();
  });
  for (const event of ['pointerup', 'pointercancel', 'lostpointercapture']) listen(canvas, event, endPointer);
  listen(canvas, 'keydown', event => {
    if (event.altKey || event.metaKey || event.ctrlKey || pointer !== null) return;
    if (event.key === 'Escape') { reset(); return; }
    if (!Object.hasOwn(directions, event.key)) return;
    event.preventDefault();
    if (keys.has(event.key)) return;
    keys.add(event.key);
    const [dx, dy] = directions[event.key];
    if (!keyPull && !pick) {
      // Pick an actual filament on the next projection, including when the
      // centre of the sculpture is an empty space between loops.
      pick = {x: hover.inside ? hover.x : width / 2, y: hover.inside ? hover.y : height / 2,
        nearest: Infinity, nearX: 0, nearY: 0, startX: 0, startY: 0};
    }
    const nudge = pullRadius * .4;
    if (pick) { pick.startX += dx * nudge; pick.startY += dy * nudge; }
    else { keyPull.dragX += dx * nudge; keyPull.dragY += dy * nudge; }
    wake();
  });
  listen(canvas, 'keyup', event => { if (keys.delete(event.key)) wake(); });
  listen(canvas, 'blur', () => { clearKeys(); wake(); });
  listen(window, 'blur', reset);

  function step(dt, w, h) {
    width = w; height = h;
    const size = Math.min(w, h);
    hoverRadius = clamp(size * .19, 60, 165);
    pullRadius = clamp(size * .235, 75, 190);
    maxPull = clamp(size * .55, 110, 475);
    dt = clamp(dt, 0, .08);
    if (pick && Number.isFinite(pick.nearest)) {
      keyPull = newPull(pick.nearX, pick.nearY);
      keyPull.dragX = pick.startX; keyPull.dragY = pick.startY;
      keyPull.minimumHold = .12; pick = null;
    }
    if (keyPull) {
      keyPull.minimumHold -= dt;
      for (const key of keys) {
        const [dx, dy] = directions[key];
        keyPull.dragX += dx * pullRadius * dt; keyPull.dragY += dy * pullRadius * dt;
      }
      stretch(keyPull, keyPull.dragX, keyPull.dragY);
      if (!keys.size && keyPull.minimumHold <= 0) { release(keyPull); keyPull = null; }
    }
    const target = hover.inside && !held && !keyPull ? 1 : 0;
    const follow = 1 - Math.exp(-32 * dt);
    hover.x += (hover.toX - hover.x) * follow; hover.y += (hover.toY - hover.y) * follow;
    hover.strength += (target - hover.strength) * (1 - Math.exp(-18 * dt));
    if (Math.abs(target - hover.strength) < .002) hover.strength = target;
    hover.wakeX = clamp((hover.toX - hover.x) * .42, -16, 16);
    hover.wakeY = clamp((hover.toY - hover.y) * .42, -16, 16);
    moving = !!(pick || keyPull || hover.strength !== target ||
      (target && Math.abs(hover.x - hover.toX) + Math.abs(hover.y - hover.toY) > .05));
    // Short substeps keep the spring stable at 30 Hz and after a dropped frame.
    const count = Math.max(1, Math.ceil(dt * 150)), t = dt / count;
    for (let i = pulls.length - 1; i >= 0; i--) {
      const p = pulls[i], stiffness = p.held ? 1720 : 240, damping = p.held ? 72 : 18;
      for (let j = 0; j < count; j++) {
        p.vx += ((p.toX - p.dx) * stiffness - p.vx * damping) * t;
        p.vy += ((p.toY - p.dy) * stiffness - p.vy * damping) * t;
        p.dx += p.vx * t; p.dy += p.vy * t;
      }
      const pressure = p.held ? 1 : 0;
      p.pressure += (pressure - p.pressure) * (1 - Math.exp(-20 * dt));
      p.turn = clamp((.9 * p.dx - .55 * p.dy) / pullRadius, -1, 1);
      if (p.wave) {
        p.waveAge += dt / .75;
        if (p.waveAge >= 1) p.wave = 0;
      }
      if (Math.abs(p.dx-p.toX)+Math.abs(p.dy-p.toY) < .08 && Math.abs(p.vx)+Math.abs(p.vy) < .65 && Math.abs(p.pressure-pressure) < .002) {
        p.dx = p.toX; p.dy = p.toY; p.vx = p.vy = 0; p.pressure = pressure;
        if (!p.held && !p.wave) pulls.splice(i, 1);
      } else moving = true;
      if (p.wave) moving = true;
    }
  }

  function distort(x, y, z, out) {
    let dx = 0, dy = 0;
    const depth = clamp(.79 + .21 * z, .48, 1);
    if (pick) {
      const distance = (x-pick.x)**2 + (y-pick.y)**2;
      if (distance < pick.nearest) { pick.nearest = distance; pick.nearX = x; pick.nearY = y; }
    }
    if (hover.strength > 0) {
      const rx = x-hover.x, ry = y-hover.y;
      const weight = 1 - (rx*rx + ry*ry)/(hoverRadius*hoverRadius);
      if (weight > 0) {
        const influence = depth * hover.strength * weight*weight*weight;
        dx += influence * (.52*rx - .43*ry + hover.wakeX);
        dy += influence * (.52*ry + .43*rx + hover.wakeY - .045*hoverRadius);
      }
    }
    for (let i = 0; i < pulls.length; i++) {
      const p = pulls[i], rx = x-p.x, ry = y-p.y;
      const distanceSquared = (rx*rx + ry*ry)/(pullRadius*pullRadius);
      const weight = 1 - distanceSquared;
      if (weight > 0) {
        const influence = depth * weight*weight*weight;
        dx += influence * (p.dx - .12*rx*p.pressure - p.turn*ry);
        dy += influence * (p.dy - (.12*ry + .06*pullRadius)*p.pressure + p.turn*rx);
      }
      if (p.wave && distanceSquared < 2.6) {
        // A small bend travels out from the grip as tension is released.
        const distance = Math.sqrt(distanceSquared);
        const band = 1 - Math.abs(distance - .17 - 1.15 * p.waveAge) / .31;
        if (band > 0) {
          const pulse = .14 * depth * p.wave * (1 - p.waveAge) * band * band;
          dx += pulse * (rx - .45*ry);
          dy += pulse * (ry + .45*rx);
        }
      }
    }
    const total = dx*dx + dy*dy;
    if (total > maxPull*maxPull) { const k = maxPull/Math.sqrt(total); dx *= k; dy *= k; }
    out[0] = dx; out[1] = dy;
    if (out.length > 2) out[2] = 0;
    return out;
  }
  function destroy() {
    events.abort(); releaseInputs(); pulls.length = 0;
    hover.strength = 0; moving = false;
  }
  return {step, distort, get active() { return moving; }, reset, destroy};
}
