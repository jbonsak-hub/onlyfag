/* 5 · From pressure difference to wind along the isobars, as a balance of forces. */
LS.scenes.push((() => {
  const { TAU, clamp, lerp, smooth, ease, css, C, random } = LS;
  let app, W, H, u, stage = 0, gradient = 1, t = 0, since = 0, camera = 0, paper, air, rnd = random(3), parcels = [], hold = 0, slider;
  const F = .95, DRAG = .5; // relative Coriolis and surface friction rates, 1/s
  const stages = [
    ['Trykkforskjellen setter lufta i bevegelse', 'Langs en isobar er lufttrykket likt. Uten jordrotasjon ville lufta strømmet rett fra høyt til lavt trykk.'],
    ['Jordrotasjonen bøyer vinden', n => `Jo raskere lufta beveger seg, desto sterkere virker corioliskraften. Den virker alltid mot ${n ? 'høyre' : 'venstre'} for fartsretningen.`],
    ['Kreftene balanserer', n => `Trykkraften og corioliskraften er like store og motsatt rettet. Da blåser vinden langs isobarene, med lavtrykket til ${n ? 'venstre' : 'høyre'}.`],
    ['Nær bakken virker friksjon', 'Friksjonen bremser vinden, og corioliskraften blir svakere. Da blåser vinden på skrå inn mot lavtrykket.']
  ];
  const s = () => (app.hemi === 'north' ? 1 : -1), push = () => H * .245 * F * gradient, gap = () => H * .118 / gradient, startY = () => H * .865;
  function release(settled = false) {
    since = 0; hold = 0; if (!settled) camera = 0; const y = startY();
    parcels = [-.3, -.15, 0, .15, .3].map((o, i) => ({ x: (s() > 0 ? W * .27 : W * .73) + o * W * (stage ? .62 : .9) * (stage ? 1 : 1), y, vx: 0, vy: 0, main: i === 2, trail: [], fc: 0 }));
    if (stage === 0) parcels.forEach((p, i) => { p.x = W * (.5 + [-.3, -.15, 0, .15, .3][i]); });
    if (settled) { const p = parcels[2]; parcels = [p]; p.x = camera + W * .42; const [a, b] = steady(stage === 3); p.vx = a; p.vy = b; p.y = stage === 3 ? H * .78 : H * .52; }
  }
  // Steady wind: along the isobars aloft, turned towards low pressure near the ground.
  function steady(friction) { const k = friction ? DRAG : 0, g = push(), n = F * F + k * k; return [s() * g * F / n, -g * k / n]; }
  function paint() {
    const sizeKey = [W, H, app.dpr, app.dark, app.hemi].join(); if (paper?.key === sizeKey) return;
    const canvas = LS.layer(W, H, app.dpr, c => { const g = c.createLinearGradient(0, 0, 0, H); const k = app.dark; g.addColorStop(0, k ? '#3c2f35' : '#f7e0da'); g.addColorStop(.5, k ? '#26363b' : '#eef3f0'); g.addColorStop(1, k ? '#22344f' : '#d9e5f6'); c.fillStyle = g; c.fillRect(0, 0, W, H); });
    paper = { key: sizeKey, canvas };
  }
  function spawn(i, first) { const x = camera + rnd() * W * 1.2 - W * .1, y = rnd() * H; air.place(i, x, y); air.life[i] = 2 + rnd() * 3.5; air.age[i] = first ? rnd() * air.life[i] : 0; }
  return {
    id: 'isobarer', tab: 'Langs isobarene', title: 'Vind langs isobarene', stages: stages.map(([a, b]) => [a, typeof b === 'function' ? () => b(app.hemi === 'north') : b]),
    init(a) { app = a; },
    panel(el) { slider = LS.slider('Trykkforskjell', { min: 60, max: 150, step: 5, value: Math.round(gradient * 100), format: v => (v < 85 ? 'liten' : v > 120 ? 'stor' : 'middels'), input: v => { gradient = v / 100; if (stage < 2) release(); app.wake(); } }); el.append(slider, app.hemisphere(() => { camera = 0; paint(); release(stage >= 2); for (let i = 0; i < air.n; i++) spawn(i, true); app.refresh(); })); },
    enter() { t = 0; camera = 0; if (W) { release(stage >= 2); for (let i = 0; i < air.n; i++) spawn(i, true); } },
    stage(i) { stage = i; if (W) release(stage >= 2); },
    theme() { if (W) paint(); },
    resize(w, h) { W = w; H = h; u = app.u; paint(); air = new LS.Trails(Math.round(clamp(W * H / 2900, 80, 220)), 20, 1 / 24); for (let i = 0; i < air.n; i++) spawn(i, true); release(stage >= 2); },
    update(dt) {
      t += dt; since += dt; const g = push(), sub = 3, d = dt / sub, settled = stage >= 2;
      for (const p of parcels) {
        if (since < .7 && !settled) continue; const k = stage === 3 ? DRAG : 0, f = stage ? F * s() : 0, [gx, gy] = steady(false);
        for (let i = 0; i < sub; i++) {
          // Without friction, imbalance fades as it does when real air adjusts to the pressure field.
          const ax = -f * p.vy - k * p.vx - (stage && !k ? .42 * (p.vx - gx) : 0), ay = -g + f * p.vx - k * p.vy - (stage && !k ? .42 * (p.vy - gy) : 0);
          if (settled) { const [sx, sy] = steady(stage === 3); p.vx = ease(p.vx, sx, 1.4, d); p.vy = ease(p.vy, sy, 1.4, d); } else { p.vx += ax * d; p.vy += ay * d; } p.x += p.vx * d; p.y += p.vy * d;
        }
        p.trail.push([p.x, p.y]); if (p.trail.length > 420) p.trail.shift();
      }
      const main = parcels.find(p => p.main), speed = Math.hypot(main.vx, main.vy);
      if (stage === 0 && main.y < H * .27) { hold += dt; for (const p of parcels) { p.y = H * .27; } if (hold > 1.1) release(); }
      if (stage === 1 && since > 9.5) release();
      if (stage === 3 && main.y < H * .27) { main.y += H * .5; main.trail = []; }
      if (stage) { const want = settled ? main.x - W * .42 : s() > 0 ? Math.max(0, main.x - W * (W < 520 ? .4 : .55)) : Math.min(0, main.x - W * (W < 520 ? .6 : .45)); camera = settled ? want : ease(camera, want, 2.5, dt); } else camera = 0;
      const [sx, sy] = steady(stage === 3); for (let i = 0; i < air.n; i++) { air.age[i] += dt; air.x[i] += sx * 1.05 * dt; air.y[i] += sy * 1.05 * dt; if (air.age[i] > air.life[i] || air.y[i] < -10 || air.x[i] < camera - W * .15 || air.x[i] > camera + W * 1.15) spawn(i); } air.tick(dt); void speed;
    },
    draw(c) {
      const ink = app.dark ? '#d5e2de' : '#33484a'; c.drawImage(paper.canvas, 0, 0, W, H);
      // Meridian ticks move with the map while the camera follows the air.
      c.strokeStyle = app.dark ? 'rgba(255,255,255,.07)' : 'rgba(40,70,80,.1)'; c.lineWidth = 1; c.beginPath(); const grid = W / 5; for (let x = -(((camera % grid) + grid) % grid); x < W + grid; x += grid) { c.moveTo(x, 0); c.lineTo(x, H); } c.stroke();
      if (stage >= 2) { air.project([1, 0, 0, -camera, 0, 1, 0, 0]); air.stroke(c, { colors: [app.dark ? '#a9cfc4' : '#4c8577'], bucket: () => 0, width: 2.6 * u, alpha: .7 }); }
      const mid = H * .5, dy = gap(), n = Math.ceil(H / dy / 2) + 1; c.strokeStyle = ink; c.fillStyle = ink; c.font = LS.font(12.5 * u, 600); c.textBaseline = 'middle'; c.textAlign = 'center';
      for (let k = -n; k <= n; k++) { const y = mid - k * dy; if (y < 6 || y > H - 6) continue; c.globalAlpha = .75; c.lineWidth = 1.5 * u; const lx = W - 34 * u; c.beginPath(); c.moveTo(0, y); c.lineTo(lx - 22 * u, y); c.moveTo(lx + 22 * u, y); c.lineTo(W, y); c.stroke(); c.globalAlpha = 1; c.lineJoin = 'round'; c.lineWidth = 5 * u; c.strokeStyle = app.dark ? '#263a40' : '#eef1ef'; c.strokeText(1010 - k * 5, lx, y); c.strokeStyle = ink; c.fillText(1010 - k * 5, lx, y); }
      const lx = 40 * u; LS.letter(c, 'L', lx, 34 * u, 46 * u); LS.letter(c, 'H', lx, H - 34 * u, 46 * u);
      c.save(); c.translate(-camera, 0);
      if (stage < 2) for (const p of parcels) { c.strokeStyle = p.main ? '#235b48' : app.dark ? '#8fb7aa' : '#5d8f82'; if (app.dark && p.main) c.strokeStyle = '#9fe0c4'; c.globalAlpha = p.main ? .95 : .5; c.lineWidth = (p.main ? 4 : 2.4) * u; c.lineJoin = c.lineCap = 'round'; c.beginPath(); p.trail.forEach((q, i) => (i ? c.lineTo(...q) : c.moveTo(...q))); c.stroke(); if (!p.main) { c.beginPath(); c.fillStyle = c.strokeStyle; c.arc(p.x, p.y, 5.5 * u, 0, TAU); c.fill(); } } c.globalAlpha = 1;
      const p = parcels.find(q => q.main), v = Math.hypot(p.vx, p.vy), vg = push() / F, unit = 96 * u, wide = 6.5 * u, halo = app.dark ? 'rgba(20,34,34,.75)' : 'rgba(255,254,251,.92)', opt = { width: wide, halo }, o = [p.x, p.y];
      const force = (dx, dy, color) => { LS.arrow(c, [o, [o[0] + dx, o[1] + dy]], { ...opt, color: css(color) }); return [o[0] + dx, o[1] + dy]; };
      const label = (text, at, color, side = 0, down = 0) => LS.pill(c, text, at[0] + side, at[1] + down, { size: 13.5 * u, align: side > 0 ? 'left' : side < 0 ? 'right' : 'center', dot: css(color), bounds: [camera + 8, 8, camera + W - 8, H - 8] });
      const Lp = unit * gradient, side = stage ? 0 : 10 * u, up = [o[0] + side, o[1] - Lp]; LS.arrow(c, [[o[0] + side, o[1]], up], { ...opt, color: css(C.pressure) }); let co = null, fr = null, wi = null; const q = s();
      if (stage && v > vg * .06) { const k = Lp * v / vg; co = force(-p.vy / v * k * q, p.vx / v * k * q, C.coriolis); }
      if (stage === 3) { const k = Lp * DRAG / F * v / vg; fr = force(-p.vx / v * k, -p.vy / v * k, C.friction); }
      if (v > vg * .08) { const k = stage ? 128 * u * v / vg * lerp(.75, 1, gradient) : Math.min(150 * u, 62 * u * v / vg); wi = [o[0] + p.vx / v * k - side, o[1] + p.vy / v * k]; LS.arrow(c, [[o[0] - side, o[1]], wi], { ...opt, width: wide * 1.35, color: app.dark ? '#dff3ea' : '#173c36', halo: app.dark ? 'rgba(20,34,34,.75)' : halo }); }
      c.fillStyle = '#ffd061'; c.strokeStyle = '#173c36'; c.lineWidth = 2.2 * u; c.beginPath(); c.arc(...o, 10 * u, 0, TAU); c.fill(); c.stroke();
      label('Trykkraft', up, C.pressure, stage ? 0 : 16 * u, stage ? -16 * u : 10 * u); if (co) label('Corioliskraft', co, C.coriolis, stage === 1 ? q * 12 * u : 0, stage === 1 ? 8 * u : 18 * u); if (fr) label('Friksjon', fr, C.friction, -q * 10 * u, 0); if (wi && stage) label('Vind', wi, app.dark ? [160, 215, 190] : [23, 60, 54], q * 10 * u, 0);
      if (wi && !stage) label('Vind', wi, [23, 60, 54], -16 * u, 8 * u);
      c.restore();
    },
    describe: () => { const b = stages[stage][1]; return stages[stage][0] + '. ' + (typeof b === 'function' ? b(app.hemi === 'north') : b); },
    probe: () => { const p = parcels.find(q => q.main); return { stage, since, vx: p.vx, vy: p.vy, y: p.y / H, vg: push() / F, gradient, hemi: app.hemi }; }
  };
})());
