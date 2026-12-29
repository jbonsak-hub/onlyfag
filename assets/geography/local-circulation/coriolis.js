/* 4 · The Coriolis effect: one motion, two observers. The parcel follows a great circle in
   space; its track on the ground is that path seen from the rotating Earth. */
LS.scenes.push((() => {
  const { TAU, clamp, lerp, smooth, ease, css, random } = LS, D = Math.PI / 180;
  let app, W, H, u, r, left, right, t = 0, flight = 0, spin = 1, spinning = true, turn = 0, hover = null, stars, sky, button;
  // Target in degrees; azimuth is measured in the drawn disc, 90° = straight up.
  const targets = { north: { lon: 10, lat: 22 }, south: { lon: 135, lat: -24 } };
  const FULL = 5.2, HOLD = 2.4, FADE = .5, RATE = 74 * D / FULL; // Earth turns 74° during a flight to the equator
  const sign = () => (app.hemi === 'north' ? 1 : -1), target = () => targets[app.hemi];
  const reach = () => 90 - Math.abs(target().lat), time = () => FULL * reach() / 90;
  // Disc angle of a longitude when the Earth has turned by `a` radians since launch.
  const base = () => Math.PI / 2 - sign() * target().lon * D;
  const disc = (lon, lat, a = 0) => { const q = base() + sign() * (lon * D + a), d = Math.cos(lat * D); return [Math.cos(q) * d, -Math.sin(q) * d]; };
  function setHome() { flight = 0; turn = 0; }
  function paint() {
    const rnd = random(5); sky = LS.layer(W, H, app.dpr, c => { const g = c.createRadialGradient(W * .5, H * .4, 0, W * .5, H * .5, Math.max(W, H) * .75); g.addColorStop(0, '#16324a'); g.addColorStop(1, '#0a1826'); c.fillStyle = g; c.fillRect(0, 0, W, H); });
    stars = Array.from({ length: 260 }, () => { const a = rnd() * TAU, d = Math.sqrt(rnd()) * 2.6; return [Math.cos(a) * d, Math.sin(a) * d, .4 + rnd() * 1.1, rnd()]; });
  }
  function starfield(c, [x, y], clip, a) { c.save(); c.beginPath(); c.rect(...clip); c.clip(); c.fillStyle = '#dfeaf2'; const ca = Math.cos(a), sa = Math.sin(a); for (const [sx, sy, s, b] of stars) { const px = x + (sx * ca - sy * sa) * r, py = y + (sx * sa + sy * ca) * r; c.globalAlpha = .25 + b * .6; c.beginPath(); c.arc(px, py, s * u, 0, TAU); c.fill(); } c.restore(); }
  function globe(c, [x, y], a) {
    const g = c.createRadialGradient(x, y, r * .96, x, y, r * 1.13); g.addColorStop(0, 'rgba(130,200,235,.55)'); g.addColorStop(1, 'rgba(130,200,235,0)'); c.fillStyle = g; c.beginPath(); c.arc(x, y, r * 1.13, 0, TAU); c.fill();
    const img = LS.images['pole-' + app.hemi];
    c.save(); c.translate(x, y); c.rotate(-(base() + sign() * a)); if (img) c.drawImage(img, -r, -r, r * 2, r * 2);
    c.strokeStyle = 'rgba(255,255,255,.3)'; c.lineWidth = 1 * u; for (const lat of [30, 60]) { c.beginPath(); c.arc(0, 0, r * Math.cos(lat * D), 0, TAU); c.stroke(); } c.beginPath(); for (let k = 0; k < 12; k++) { const q = k * 30 * D; c.moveTo(Math.cos(q) * r * .17, Math.sin(q) * r * .17); c.lineTo(Math.cos(q) * r, Math.sin(q) * r); } c.stroke(); c.restore();
    const s = c.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r); s.addColorStop(0, 'rgba(255,255,255,.16)'); s.addColorStop(.6, 'rgba(255,255,255,0)'); s.addColorStop(1, 'rgba(4,16,30,.5)'); c.fillStyle = s; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill();
  }
  function pin(c, x, y, alpha = 1) { c.save(); c.globalAlpha = alpha; c.strokeStyle = '#fff'; c.fillStyle = '#e24b35'; c.lineWidth = 2 * u; c.beginPath(); c.arc(x, y, 8 * u, 0, TAU); c.fill(); c.stroke(); c.fillStyle = '#fff'; c.beginPath(); c.arc(x, y, 2.8 * u, 0, TAU); c.fill(); c.restore(); }
  function path(c, pts, { color, width, dash = null, alpha = 1, halo = true }) { if (pts.length < 2) return; c.save(); c.globalAlpha = alpha; c.lineJoin = c.lineCap = 'round'; const line = () => { c.beginPath(); pts.forEach((p, i) => (i ? c.lineTo(...p) : c.moveTo(...p))); c.stroke(); }; if (halo) { c.strokeStyle = 'rgba(8,24,38,.55)'; c.lineWidth = width + 3.5 * u; line(); } if (dash) c.setLineDash(dash); c.strokeStyle = color; c.lineWidth = width; line(); c.restore(); }
  function ball(c, x, y, a) { const g = c.createRadialGradient(x, y, 0, x, y, 20 * u); g.addColorStop(0, 'rgba(255,214,120,.75)'); g.addColorStop(1, 'rgba(255,190,90,0)'); c.save(); c.globalAlpha = a; c.fillStyle = g; c.fillRect(x - 20 * u, y - 20 * u, 40 * u, 40 * u); c.fillStyle = '#ffd061'; c.strokeStyle = '#fff'; c.lineWidth = 2 * u; c.beginPath(); c.arc(x, y, 7 * u, 0, TAU); c.fill(); c.stroke(); c.restore(); }
  // Turn accumulated since launch, for any earlier moment of the current flight.
  const turned = s => RATE * spin * s;
  function pick(px, py) { for (const [i, c] of [left, right].entries()) { const x = (px - c[0]) / r, y = -(py - c[1]) / r, d = Math.hypot(x, y); if (d < .995 && d > .12) { const q = Math.atan2(y, x), a = i ? 0 : turn; let lon = sign() * ((q - base()) / D) - a / D; lon = ((lon + 540) % 360) - 180; return { lon, lat: sign() * Math.acos(d) / D }; } } return null; }
  return {
    id: 'corioliseffekten', tab: 'Corioliseffekten', title: 'Corioliseffekten', ratio: [1.75, .62], dark: true,
    init(a) { app = a; },
    panel(el) {
      const side = LS.el('b', {}, ''), sync = () => { side.textContent = app.hemi === 'north' ? 'høyre' : 'venstre'; }; sync();
      el.append(LS.el('p', {}, 'Fra verdensrommet ser vi at lufta beveger seg rett fram mens jorda dreier under den.'), LS.el('p', {}, 'For oss som følger med jorda, bøyer den samme bevegelsen av mot ', side, '. Det kalles corioliseffekten.'),
        app.hemisphere(() => { sync(); setHome(); }),
        LS.segment('Jordrotasjon', [['on', 'Jorda roterer'], ['off', 'Jorda står stille']], spinning ? 'on' : 'off', v => { spinning = v === 'on'; spin = spinning ? 1 : 0; setHome(); app.wake(); }),
        LS.el('p', { class: 'takeaway' }, 'Klikk på jorda for å sende lufta i en annen retning.'));
    },
    enter() { t = 0; setHome(); },
    resize(w, h) { W = w; H = h; u = app.u; const wide = W / H > 1.05; r = wide ? Math.min(W * .232, H * .4) : Math.min(W * .4, H * .215); left = wide ? [W * .255, H * .54] : [W * .5, H * .275]; right = wide ? [W * .745, H * .54] : [W * .5, H * .775]; paint(); },
    update(dt) { t += dt; flight += dt; const end = time(); if (flight < end) turn = turned(flight); if (flight > end + HOLD + FADE) setHome(); },
    draw(c) {
      const wide = left[1] === right[1], end = time(), f = Math.min(flight, end), done = flight >= end, alpha = 1 - smooth(end + HOLD, end + HOLD + FADE, flight);
      c.drawImage(sky, 0, 0, W, H); const la = wide ? [0, 0, W / 2, H] : [0, 0, W, H / 2], lb = wide ? [W / 2, 0, W / 2, H] : [0, H / 2, W, H / 2];
      starfield(c, left, la, 0); starfield(c, right, lb, sign() * turn);
      c.strokeStyle = 'rgba(255,255,255,.16)'; c.lineWidth = 1; c.beginPath(); if (wide) { c.moveTo(W / 2, H * .05); c.lineTo(W / 2, H * .95); } else { c.moveTo(W * .05, H / 2); c.lineTo(W * .95, H / 2); } c.stroke();
      globe(c, left, turn); globe(c, right, 0);
      const total = reach() * D, dist = s => Math.sin(total * s / end), at = (o, p) => [o[0] + p[0] * r, o[1] + p[1] * r], up = d => [0, -d], N = 60;
      const straight = [], ground = [], painted = [];
      for (let i = 0; i <= N; i++) { const s = f * i / N, d = dist(s), a = sign() * turned(s), g = [Math.sin(a) * d, -Math.cos(a) * d], b = sign() * (turn - turned(s)); straight.push(at(left, up(d))); ground.push(at(right, g)); painted.push(at(left, [-Math.sin(b) * d, -Math.cos(b) * d])); }
      const goal = Math.sin(total), aim = at(right, up(goal)), moved = disc(target().lon, target().lat, turn), goalLeft = at(left, moved);
      path(c, [at(right, up(.03)), aim], { color: 'rgba(255,255,255,.85)', width: 2 * u, dash: [2 * u, 8 * u], alpha, halo: false });
      path(c, painted, { color: 'rgba(255,190,96,.8)', width: 2.4 * u, dash: [7 * u, 6 * u], alpha: alpha * (spin ? 1 : 0), halo: false });
      path(c, straight, { color: '#fff', width: 4 * u, alpha }); path(c, ground, { color: '#ffb648', width: 4.4 * u, alpha });
      pin(c, ...goalLeft); pin(c, ...aim);
      const p1 = straight.at(-1), p2 = ground.at(-1); ball(c, ...p1, alpha); ball(c, ...p2, alpha);
      // Deviation from the aimed direction
      if (spin && f > end * .35) { const a = turned(f), rr = dist(f) * r * .8, pts = []; for (let i = 0; i <= 24; i++) { const q = sign() * a * i / 24 * .93; pts.push([right[0] + Math.sin(q) * rr, right[1] - Math.cos(q) * rr]); } LS.arrow(c, pts, { color: '#fff', width: 2.6 * u, head: 11 * u, halo: 'rgba(8,24,38,.5)', alpha: alpha * smooth(end * .35, end * .6, f) }); }
      const s = 14 * u, y = wide ? H * .06 + 6 * u : 18 * u; LS.pill(c, 'Sett fra verdensrommet', left[0], y, { size: s }); LS.pill(c, 'Sett fra jorda', right[0], wide ? y : H / 2 + 18 * u, { size: s });
      const bounds = [6, 6, W - 6, H - 6]; if (done) { LS.pill(c, 'Rett fram', p1[0] + (wide ? 0 : 15 * u), p1[1] - (wide ? 25 * u : 0), { size: s * .95, align: wide ? 'center' : 'left', alpha, bounds }); LS.pill(c, spin ? `Bøyer mot ${sign() > 0 ? 'høyre' : 'venstre'}` : 'Rett fram', p2[0] + (spin ? sign() * -12 * u : 0), p2[1] + (spin ? 26 : -25) * u, { size: s * .95, alpha, bounds, dot: '#f0a030' }); }
      // Direction of rotation around the rim of the globe seen from space
      if (spin) { const pts = [], q0 = sign() > 0 ? -30 * D : 210 * D; for (let i = 0; i <= 26; i++) { const q = q0 + sign() * i * 2.4 * D; pts.push([left[0] + Math.cos(q) * r * 1.1, left[1] - Math.sin(q) * r * 1.1]); } LS.arrow(c, pts, { color: '#a9d6ea', width: 3 * u, head: 12 * u, halo: null }); }
      const pole = sign() > 0 ? 'Nordpolen' : 'Sørpolen'; if (flight < 1.1) for (const o of [left, right]) LS.pill(c, pole, o[0], o[1] + 22 * u, { size: s * .85, alpha: 1 - smooth(.7, 1.1, flight) });
    },
    pointer(type, x, y) { const p = pick(x, y); app.cursor(p ? 'crosshair' : 'default'); if (type === 'down' && p) { targets[app.hemi] = p; setHome(); app.wake(); return true; } return false; },
    describe: () => `To visninger av den samme bevegelsen fra ${app.hemi === 'north' ? 'Nordpolen' : 'Sørpolen'}. Fra verdensrommet går lufta rett fram. ${spinning ? `Sett fra jorda bøyer den av mot ${app.hemi === 'north' ? 'høyre' : 'venstre'}.` : 'Når jorda står stille, går den rett fram også sett fra jorda.'}`,
    probe: () => { const end = time(), a = sign() * turned(Math.min(flight, end)); return { flight, end, spin, deflection: a / D, target: target() }; }
  };
})());
