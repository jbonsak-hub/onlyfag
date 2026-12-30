// A stippled Saturn. Both renderers draw the same grains, orbits and pushes.
import { makeSculpture, moons, orbit, wind, tau } from './sculpture.js';
import { makeField, makeWakes, innermost, outermost } from './field.js';
import { gpuRenderer } from './render-gl.js';
import { flatRenderer } from './render-flat.js';

const clamp = (value, low, high) => Math.max(low, Math.min(high, value));

function drift(clock, portrait) {
  const spin = .43, tilt = .42+.072*Math.sin(clock*.045+.45);
  const roll = (portrait ? .69 : .31)+.046*Math.sin(clock*.035-.72);
  const cr = Math.cos(roll), sr = Math.sin(roll), ct = Math.cos(tilt), st = Math.sin(tilt), ca = Math.cos(spin), sa = Math.sin(spin);
  // Columns give local x, y (pole) and z in camera coordinates.
  return [cr*ca+sr*st*sa, sr*ca-cr*st*sa, ct*sa, -sr*ct, cr*ct, st, -cr*sa+sr*st*ca, -sr*sa-cr*st*ca, ct*ca];
}
// The sun stands 27 degrees above the rings and stays there when the view turns.
const sun = (() => {
  const m = drift(0, false), aim = [-.80, .16, .58];
  const local = [0, 1, 2].map(i => m[3*i]*aim[0]+m[3*i+1]*aim[1]+m[3*i+2]*aim[2]);
  const flat = Math.hypot(local[0], local[2]), high = Math.sin(27*Math.PI/180), wide = Math.cos(27*Math.PI/180);
  return [local[0]/flat*wide, high, local[2]/flat*wide];
})();

export function mount(section) {
  const canvas = document.createElement('canvas');
  canvas.tabIndex = 0; canvas.setAttribute('role', 'img');
  canvas.setAttribute('aria-label', 'Saturn formet av partikler i bane. Dra gjennom ringene for å lage bølger, eller hold fingeren i ro. Dra utenfor Saturn for å snu den. Piltastene skyver partiklene, Shift og piltastene snur, pluss og minus zoomer, og mellomrom pauser.');
  section.replaceChildren(canvas);
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const sculpture = makeSculpture(clamp(Math.min(section.clientWidth, section.clientHeight*1.3)/900, .72, 1.12)), field = makeField(), wakes = makeWakes();
  let draw = null, fallback = null, w = 0, h = 0, dpr = 1, home = 1, zoom = 1, wantedZoom = 1, time = 0, frame = 0, last = 0, dirty = true, runs = !motion.matches;
  let isInView = true, hasLayout = false, spinX = 0, spinY = 0, turnedAt = 0;
  let camera = new Float32Array(9), light = new Float32Array(3), portrait = false;
  const hand = [1, 0, 0, 0, 1, 0, 0, 0, 1];
  const bodies = new Float32Array(moons.length*4), shepherds = new Float32Array(2), storms = new Float32Array(16);
  // One storm is always there. The others are made by hand and fade away.
  const weather = [{lon: 2.0, lat: .60, size: .085, age: 0, life: Infinity, power: .72}];

  function setupRenderer() {
    try { draw = gpuRenderer(canvas, sculpture, field, wakes); } catch (error) { console.warn('Saturn:', error.message); draw = null; }
    if (!draw) {
      fallback ??= document.createElement('canvas'); fallback.setAttribute('aria-hidden', 'true');
      if (!fallback.isConnected) section.prepend(fallback);
      fallback.hidden = false; canvas.style.background = 'transparent';
      draw = flatRenderer(fallback, sculpture, field, wakes);
    } else if (fallback) fallback.hidden = true;
  }

  function look() {
    const m = drift(time, portrait);
    for (let c = 0; c < 3; c++) for (let i = 0; i < 3; i++) camera[3*c+i] = hand[3*i]*m[3*c]+hand[3*i+1]*m[3*c+1]+hand[3*i+2]*m[3*c+2];
    for (let i = 0; i < 3; i++) light[i] = camera[i]*sun[0]+camera[3+i]*sun[1]+camera[6+i]*sun[2];
    moons.forEach((moon, i) => {
      const angle = moon.angle+time*orbit(moon.orbit), high = moon.tilt*Math.sin(angle*.97+i);
      bodies.set([moon.orbit*Math.cos(angle), moon.orbit*high, moon.orbit*Math.sin(angle), moon.size], 4*i);
      if (i < 2) shepherds[i] = angle%tau;
    });
    storms.fill(0);
    weather.forEach((storm, i) => storms.set([(storm.lon+time*wind(storm.lat))%tau, storm.lat, storm.size,
      storm.power*Math.min(1, storm.age/1.6)*(storm.life === Infinity ? 1 : clamp((storm.life-storm.age)/9, 0, 1))], 4*i));
  }
  weather[0].age = 9;

  const canDraw = () => hasLayout && isInView && !document.hidden && section.isConnected;
  function request() { dirty = true; if (!frame && canDraw()) frame = requestAnimationFrame(tick); }
  function tick(now) {
    frame = 0;
    if (!canDraw()) { last = 0; return; }
    // At rest everything moves slowly, so half the frames are enough and save power.
    const calm = !field.live && !wakes.live && !spinX && !spinY && !touching.size && !turning.size && zoom === wantedZoom && !dirty;
    if (calm && last && now-last < 30) { frame = requestAnimationFrame(tick); return; }
    const dt = last ? clamp((now-last)/1000, .001, .10) : .016;
    last = now;
    if (runs) time += dt;
    for (const storm of weather) storm.age += dt;
    for (let i = weather.length-1; i > 0; i--) if (weather[i].age > weather[i].life) weather.splice(i, 1);
    rest(dt);
    if (field.live) { const steps = Math.ceil(dt/.016); for (let i = 0; i < steps && field.live; i++) field.step(dt/steps); }
    if (wakes.live && runs) wakes.step(dt);
    if (!turning.size && (spinX || spinY)) {
      turnBy(spinX*dt, spinY*dt);
      const slow = Math.exp(-1.4*dt); spinX *= slow; spinY *= slow;
      if (Math.hypot(spinX, spinY) < .004) spinX = spinY = 0;
    }
    zoom += (wantedZoom-zoom)*(1-Math.exp(-11*dt)); if (Math.abs(zoom/wantedZoom-1) < .001) zoom = wantedZoom;
    look();
    draw({width: w, height: h, dpr, scale: home*zoom, camera, light, time, moons: bodies, storms, shepherds});
    dirty = false;
    if (runs || field.live || spinX || spinY || zoom !== wantedZoom || touching.size) frame = requestAnimationFrame(tick); else last = 0;
  }
  function resize() {
    const box = section.getBoundingClientRect(); hasLayout = box.width > 0 && box.height > 0;
    if (!hasLayout) { if (frame) cancelAnimationFrame(frame); frame = 0; last = 0; return; }
    w = box.width; h = box.height; dpr = Math.min(2, window.devicePixelRatio || 1);
    portrait = w/h < .9;
    const roll = portrait ? .69 : .31;
    const halfWidth = 2.40*Math.hypot(Math.cos(roll), .46*Math.sin(roll)), halfHeight = Math.max(1, 2.40*Math.hypot(Math.sin(roll), .46*Math.cos(roll)));
    home = .66*Math.min(.45*w/halfWidth, .43*h/halfHeight);
    for (const target of [canvas, fallback]) if (target) { target.width = Math.round(w*dpr); target.height = Math.round(h*dpr); }
    field.resize(w, h); look(); request();
  }

  // What lies under a point on the screen: a place in the rings, on the globe, or nothing.
  function find(x, y) {
    const scale = home*zoom, X = (x-w/2)/scale, Y = (h/2-y)/scale, flat = X*X+Y*Y;
    const local = z => [camera[0]*X+camera[1]*Y+camera[2]*z, camera[3]*X+camera[4]*Y+camera[5]*z, camera[6]*X+camera[7]*Y+camera[8]*z];
    const globe = flat < 1 ? Math.sqrt(1-flat) : -Infinity;
    if (Math.abs(camera[5]) > .03) {
      const z = -(camera[3]*X+camera[4]*Y)/camera[5], r = Math.sqrt(flat+z*z);
      if (r > innermost && r < outermost && z > globe) { const q = local(z); return {ring: true, r, angle: Math.atan2(q[2], q[0]), q}; }
    }
    if (flat < 1.02) { const q = local(Math.sqrt(Math.max(0, 1-flat))); return {globe: true, lat: Math.asin(clamp(q[1], -1, 1)), lon: Math.atan2(q[2], q[0])}; }
    // Seen edge-on, the rings are too thin to hit exactly.
    const reach = Math.hypot(X, Y), off = Math.abs(camera[3]*X+camera[4]*Y)/Math.hypot(camera[3], camera[4]);
    return reach < outermost && off < Math.abs(camera[5])*outermost*.98+.06 && Math.abs(camera[5]) < .12 ? {edge: true} : null;
  }
  function pushRing(from, to, strength) {
    const a = find(...from), b = find(...to);
    if (!a?.ring || !b?.ring) return;
    const mx = b.q[0]-a.q[0], mz = b.q[2]-a.q[2], length = Math.hypot(mx, mz);
    const steps = Math.min(12, Math.max(1, Math.ceil(length/.06)));
    for (let i = 1; i <= steps; i++) {
      const x = a.q[0]+mx*i/steps, z = a.q[2]+mz*i/steps, r = Math.hypot(x, z), angle = Math.atan2(z, x);
      const k = strength/steps, limit = Math.min(1, .12/Math.max(.001, length));
      wakes.push(r, angle, (mx*x+mz*z)/r*limit*k*1.5, (mz*x-mx*z)/r*limit*k*1.5, .19, .02*k*Math.min(1, length*14), time);
    }
  }

  function turnBy(aboutX, aboutY) {
    const a = Math.cos(aboutX), b = Math.sin(aboutX), c = Math.cos(aboutY), d = Math.sin(aboutY);
    const r = [c, 0, d, b*d, a, -b*c, -a*d, b, a*c], old = hand.slice();
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) hand[3*i+j] = r[3*i]*old[j]+r[3*i+1]*old[3+j]+r[3*i+2]*old[6+j];
    const n = Math.hypot(hand[0], hand[1], hand[2]); for (let j = 0; j < 3; j++) hand[j] /= n;
    const dot = hand[0]*hand[3]+hand[1]*hand[4]+hand[2]*hand[5]; for (let j = 0; j < 3; j++) hand[3+j] -= dot*hand[j];
    const m = Math.hypot(hand[3], hand[4], hand[5]); for (let j = 0; j < 3; j++) hand[3+j] /= m;
    hand[6] = hand[1]*hand[5]-hand[2]*hand[4]; hand[7] = hand[2]*hand[3]-hand[0]*hand[5]; hand[8] = hand[0]*hand[4]-hand[1]*hand[3];
  }

  const previous = new Map(), touching = new Map(), turning = new Map();
  let pinch = 0;
  const position = event => { const rect = canvas.getBoundingClientRect(); return [event.clientX-rect.left, event.clientY-rect.top]; };
  // A finger that rests in the rings works like a small moon: it gathers grains and leaves waves behind it.
  function rest(dt) {
    for (const hold of touching.values()) {
      hold.still += dt; hold.age += dt;
      if (hold.still < .22) continue;
      const grow = Math.min(1, (hold.still-.22)/.8);
      field.gather(hold.x, hold.y, clamp(home*zoom*.36, 26, 90), 26*grow*dt*60*.35);
      const at = find(hold.x, hold.y);
      if (at?.ring && runs) wakes.push(at.r, at.angle, 0, 0, .15, -.30*grow*dt, time);
    }
  }
  const spread = () => { const [a, b] = [...previous.values()]; return a && b ? Math.hypot(a[0]-b[0], a[1]-b[1]) : 0; };
  canvas.addEventListener('pointerdown', event => {
    if (event.pointerType === 'mouse' && event.button !== 0) return;
    const [x, y] = position(event), at = find(x, y); previous.set(event.pointerId, [x, y]); canvas.setPointerCapture(event.pointerId);
    const down = touching.size+turning.size;
    if (down === 1) { pinch = spread(); touching.clear(); turning.clear(); turning.set(event.pointerId, true); spinX = spinY = 0; return; }
    if (at) { touching.set(event.pointerId, {x, y, startX: x, startY: y, still: 0, age: 0, far: 0}); field.tug(x, y, x, y, true); }
    else { turning.set(event.pointerId, true); spinX = spinY = 0; turnedAt = event.timeStamp; }
    canvas.style.cursor = at ? '' : 'grabbing';
    request();
  });
  canvas.addEventListener('pointermove', event => {
    const [x, y] = position(event), p = previous.get(event.pointerId), hold = touching.get(event.pointerId); previous.set(event.pointerId, [x, y]);
    if (pinch) { const now = spread(); if (now > 12) { wantedZoom = clamp(wantedZoom*now/pinch, .8, 4); pinch = now; request(); } return; }
    if (!event.buttons && event.pointerType === 'mouse') canvas.style.cursor = find(x, y) ? '' : 'grab';
    if (!p || p[0] === x && p[1] === y) return;
    if (turning.has(event.pointerId)) {
      const size = home*zoom*1.6, ax = (y-p[1])/size, ay = (x-p[0])/size, seconds = clamp((event.timeStamp-turnedAt)/1000, .006, .1);
      turnBy(ax, ay); turnedAt = event.timeStamp;
      spinX += (ax/seconds-spinX)*.35; spinY += (ay/seconds-spinY)*.35;
      request(); return;
    }
    if (hold) { hold.x = x; hold.y = y; hold.far = Math.max(hold.far, Math.hypot(x-hold.startX, y-hold.startY)); if (Math.hypot(x-p[0], y-p[1]) > 1.5) hold.still = 0; }
    field.tug(p[0], p[1], x, y, Boolean(event.buttons));
    pushRing(p, [x, y], hold ? 1 : .55);
    request();
  });
  function release(event) {
    const hold = touching.get(event.pointerId);
    if (event.type === 'pointerup' && hold && hold.far < 7 && hold.age < .45) {
      // A tap on the clouds starts a storm; a tap in the rings sends out a ripple.
      const at = find(hold.x, hold.y);
      if (at?.globe && Math.abs(at.lat) < 1.25) {
        if (weather.length > 3) weather.splice(1, 1);
        weather.push({lon: at.lon-time*wind(at.lat), lat: at.lat, size: .15, age: 0, life: 45, power: 1});
      } else if (at?.ring) wakes.push(at.r, at.angle, 0, 0, .20, .07, time);
    }
    if (turning.delete(event.pointerId) && (event.timeStamp-turnedAt > 140 || motion.matches || pinch)) spinX = spinY = 0;
    touching.delete(event.pointerId); previous.delete(event.pointerId); pinch = 0;
    canvas.style.cursor = ''; request();
  }
  for (const name of ['pointerup', 'pointercancel', 'lostpointercapture']) canvas.addEventListener(name, release);
  canvas.addEventListener('pointerleave', event => { if (!canvas.hasPointerCapture(event.pointerId)) previous.delete(event.pointerId); });
  canvas.addEventListener('wheel', event => {
    event.preventDefault();
    wantedZoom = clamp(wantedZoom*Math.exp(-clamp(event.deltaY*(event.deltaMode === 1 ? 16 : 1), -200, 200)*(event.ctrlKey ? .01 : .0018)), .8, 4); request();
  }, {passive: false});
  canvas.addEventListener('dblclick', event => { const [x, y] = position(event); if (!find(x, y)) { hand.splice(0, 9, 1, 0, 0, 0, 1, 0, 0, 0, 1); spinX = spinY = 0; wantedZoom = 1; request(); } });
  canvas.addEventListener('keydown', event => {
    if (event.altKey || event.metaKey || event.ctrlKey) return;
    if (event.key === ' ') { event.preventDefault(); runs = !runs; request(); return; }
    if (event.key === '+' || event.key === '=' || event.key === '-') { event.preventDefault(); wantedZoom = clamp(wantedZoom*(event.key === '-' ? 1/1.25 : 1.25), .8, 4); request(); return; }
    const dir = {ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1]}[event.key];
    if (!dir) return; event.preventDefault();
    if (event.shiftKey) { turnBy(dir[1]*.12, dir[0]*.12); if (!motion.matches) { spinX = dir[1]*.8; spinY = dir[0]*.8; } request(); return; }
    const x = w*.5, y = h*.5, reach = home*zoom;
    field.tug(x, y, x+dir[0]*reach*.3, y+dir[1]*reach*.3, true);
    const front = [x+dir[0]*reach*1.75, y+dir[1]*reach*.75];
    pushRing(front, [front[0]+dir[0]*reach*.12+.5, front[1]+dir[1]*reach*.12+.5], 1); request();
  });
  function onVisibility() {
    if (!canDraw()) { if (frame) cancelAnimationFrame(frame); frame = 0; last = 0; previous.clear(); touching.clear(); turning.clear(); return; }
    last = 0; request();
  }
  setupRenderer();
  new IntersectionObserver(([entry]) => { isInView = entry.isIntersecting; onVisibility(); }).observe(section);
  new ResizeObserver(resize).observe(section);
  document.addEventListener('visibilitychange', onVisibility);
  motion.addEventListener('change', () => { runs = !motion.matches; request(); });
  canvas.addEventListener('webglcontextlost', event => {
    event.preventDefault(); fallback ??= document.createElement('canvas'); fallback.setAttribute('aria-hidden', 'true');
    if (!fallback.isConnected) section.prepend(fallback);
    fallback.hidden = false; draw = flatRenderer(fallback, sculpture, field, wakes); resize();
  });
  canvas.addEventListener('webglcontextrestored', () => { setupRenderer(); resize(); });
  resize();
  // Used by the tests.
  return {find, get camera() { return camera; }, get light() { return light; }, get zoom() { return zoom; }, get time() { return time; }, wakes, field, weather, get runs() { return runs; }, set time(value) { time = value; request(); }, turnBy(x, y) { turnBy(x, y); request(); }};
}

const root = document.querySelector('#welcome.partikkelrom');
if (root) root.saturn = mount(root);
