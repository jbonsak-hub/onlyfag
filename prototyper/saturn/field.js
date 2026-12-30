import { orbit, tau } from './sculpture.js';

// The quick, elastic push in the plane of the screen.
export function makeField() {
  const reach = 132;
  let cols = 0, rows = 0, w = 0, h = 0, dx, dy, vx, vy, pixels, live = false, revision = 0;
  function resize(width, height) {
    w = width; h = height; cols = Math.max(12, Math.min(96, Math.ceil(w/17))); rows = Math.max(12, Math.min(80, Math.ceil(h/17)));
    const n = cols*rows; dx = new Float32Array(n); dy = new Float32Array(n); vx = new Float32Array(n); vy = new Float32Array(n);
    pixels = new Uint8Array(n*4); for (let i = 0; i < n; i++) { pixels[4*i] = pixels[4*i+1] = 128; pixels[4*i+3] = 255; }
    live = false; revision++;
  }
  function tug(ax, ay, bx, by, strong) {
    if (!cols) return;
    const mx = bx-ax, my = by-ay, len = Math.hypot(mx, my);
    const radius = Math.max(30, Math.min(90, Math.min(w, h)*.128))*(strong ? 1.15 : 1);
    const power = (strong ? 1.30 : 1)*Math.min(1, 28/Math.max(1, len));
    const minX = Math.max(0, Math.floor((Math.min(ax, bx)-radius)*cols/w)), maxX = Math.min(cols-1, Math.ceil((Math.max(ax, bx)+radius)*cols/w));
    const minY = Math.max(0, Math.floor((Math.min(ay, by)-radius)*rows/h)), maxY = Math.min(rows-1, Math.ceil((Math.max(ay, by)+radius)*rows/h));
    for (let y = minY; y <= maxY; y++) for (let x = minX; x <= maxX; x++) {
      const xx = (x+.5)*w/cols, yy = (y+.5)*h/rows;
      const t = len ? Math.max(0, Math.min(1, ((xx-ax)*mx+(yy-ay)*my)/(len*len))) : 1;
      const sx = xx-(ax+t*mx), sy = yy-(ay+t*my), dist = Math.hypot(sx, sy);
      if (dist >= radius) continue;
      const weight = (1-(dist/radius)**2)**2;
      const push = (2.4+Math.min(len, 22)*1.45)/(dist+2), i = x+y*cols;
      const fx = power*mx+sx*push, fy = power*my+sy*push;
      vx[i] = Math.max(-720, Math.min(720, vx[i]+fx*weight*13.5));
      vy[i] = Math.max(-720, Math.min(720, vy[i]+fy*weight*13.5));
      dx[i] += fx*weight*.31; dy[i] += fy*weight*.31;
    }
    live = true;
  }
  // A resting finger attracts the grains around it, like a small moon.
  function gather(x, y, radius, pull) {
    const minX = Math.max(0, Math.floor((x-radius)*cols/w)), maxX = Math.min(cols-1, Math.ceil((x+radius)*cols/w));
    const minY = Math.max(0, Math.floor((y-radius)*rows/h)), maxY = Math.min(rows-1, Math.ceil((y+radius)*rows/h));
    for (let j = minY; j <= maxY; j++) for (let k = minX; k <= maxX; k++) {
      const sx = (k+.5)*w/cols-x, sy = (j+.5)*h/rows-y, dist = Math.hypot(sx, sy);
      if (dist >= radius) continue;
      const weight = (1-(dist/radius)**2)**2*pull, i = k+j*cols;
      vx[i] -= sx*weight; vy[i] -= sy*weight;
    }
    live = true;
  }
  function step(dt) {
    if (!live) return;
    let energy = 0;
    const damp = Math.exp(-6.3*dt);
    for (let i = 0; i < dx.length; i++) {
      // Semi-implicit damped springs. Energy travels to adjacent grid cells.
      const interior = i >= cols && i < dx.length-cols && i%cols > 0 && i%cols < cols-1;
      const ax = interior ? (dx[i-1]+dx[i+1]+dx[i-cols]+dx[i+cols]-4*dx[i])*36 : 0;
      const ay = interior ? (dy[i-1]+dy[i+1]+dy[i-cols]+dy[i+cols]-4*dy[i])*36 : 0;
      vx[i] = (vx[i]+(ax-54*dx[i])*dt)*damp; vy[i] = (vy[i]+(ay-54*dy[i])*dt)*damp;
    }
    for (let i = 0; i < dx.length; i++) {
      dx[i] = Math.max(-reach, Math.min(reach, dx[i]+vx[i]*dt));
      dy[i] = Math.max(-reach, Math.min(reach, dy[i]+vy[i]*dt));
      energy = Math.max(energy, Math.abs(dx[i]), Math.abs(dy[i]), .11*Math.abs(vx[i]), .11*Math.abs(vy[i]));
      pixels[i*4] = Math.round(128+127*dx[i]/reach); pixels[i*4+1] = Math.round(128+127*dy[i]/reach);
    }
    if (energy < .20) {
      dx.fill(0); dy.fill(0); vx.fill(0); vy.fill(0); live = false;
      for (let i = 0; i < dx.length; i++) { pixels[i*4] = 128; pixels[i*4+1] = 128; }
    }
    revision++;
  }
  return {resize, tug, gather, step, reach, get live() { return live; }, get cols() { return cols; }, get rows() { return rows; },
    get pixels() { return pixels; }, get dx() { return dx; }, get dy() { return dy; }, get revision() { return revision; }};
}

// The lasting trace in the rings. Every cell follows the grains in its own
// orbit. After a push they swing in and out of that orbit, and because the
// inner cells run ahead of the outer ones, the trace winds into spiral waves.
export const lanes = 96, sectors = 512, innermost = 1.20, outermost = 2.44, amplitude = .10, most = .058;
// Real grains swing in and out once per orbit. Here they do it faster, and the
// inner ones faster still, so that the waves become visible within seconds.
export const swing = r => 2.3*Math.pow(1.7/r, 3);
export function makeWakes() {
  const across = new Float32Array(lanes*sectors), along = new Float32Array(lanes*sectors);
  const pixels = new Uint8Array(lanes*sectors*4), radius = new Float32Array(lanes), speed = new Float32Array(lanes);
  for (let i = 0; i < lanes; i++) { radius[i] = innermost+(outermost-innermost)*(i+.5)/lanes; speed[i] = orbit(radius[i]); }
  for (let i = 0; i < pixels.length; i += 4) { pixels[i] = pixels[i+1] = 128; pixels[i+3] = 255; }
  let live = false, revision = 0;

  // Push the grains that are at (r, angle) right now. dr and da point the way the finger moved.
  function push(r, angle, dr, da, spread, part, time) {
    const width = spread*spread;
    for (let i = 0; i < lanes; i++) {
      const off = radius[i]-r;
      if (Math.abs(off) > spread*2) continue;
      const center = (angle-speed[i]*time)/tau*sectors, half = Math.ceil(spread*2/radius[i]/tau*sectors);
      for (let k = -half; k <= half; k++) {
        const at = Math.round(center)+k, side = (at-center)/sectors*tau*radius[i];
        const near = Math.exp(-(off*off+side*side)/width*1.6);
        if (near < .02) continue;
        const cell = i*sectors+((at%sectors)+sectors)%sectors, distance = Math.hypot(off, side)+spread*.2;
        let x = across[cell]+near*(dr+part*off/distance), y = along[cell]+near*(da+part*side/distance)*.5;
        const size = Math.hypot(x, y);
        if (size > most) { x *= most/size; y *= most/size; }
        across[cell] = x; along[cell] = y;
      }
    }
    live = true;
  }
  function step(dt) {
    if (!live) return;
    let peak = 0;
    const fade = Math.exp(-dt/20);
    for (let i = 0; i < lanes; i++) {
      const angle = swing(radius[i])*dt, c = Math.cos(angle)*fade, s = Math.sin(angle)*fade;
      for (let k = i*sectors, end = k+sectors; k < end; k++) {
        const x = across[k], y = along[k];
        if (x === 0 && y === 0) continue;
        across[k] = c*x+s*y; along[k] = c*y-s*x;
        const size = Math.abs(x)+Math.abs(y);
        if (size > peak) peak = size;
        pixels[4*k] = 128+Math.round(127*across[k]/amplitude); pixels[4*k+1] = 128+Math.round(127*along[k]/amplitude);
        pixels[4*k+2] = Math.min(255, Math.round(size/most*255));
      }
    }
    if (peak < .0009) {
      across.fill(0); along.fill(0); live = false;
      for (let i = 0; i < pixels.length; i += 4) { pixels[i] = pixels[i+1] = 128; pixels[i+2] = 0; }
    }
    revision++;
  }
  function clear() { across.fill(0); along.fill(0); live = true; step(0); }
  return {push, step, clear, across, along, pixels, get live() { return live; }, get revision() { return revision; }};
}
