/* 3 · Solgangsbris: the same cell on a Norwegian west coast, seen towards the south. */
LS.scenes.push((() => {
  const { TAU, clamp, lerp, smooth, ease, css, mix, C, random } = LS;
  let app, W, H, u, sea, top, height, shore, xl, xs, day, night, t = 0, clock = 10, playing = true, air, rnd = random(19), chart, slider, text, play, smoke = [], stars, moonlit;
  const cloudsHere = [new LS.Cloud(41, 1.1, 24), new LS.Cloud(52, .9, 18), new LS.Cloud(63, 1, 20)];
  // Hourly key points for a clear summer day. Sea temperature hardly changes.
  const LAND = [[0, 12.4], [3, 10.6], [5, 10.1], [7, 12.4], [9, 16.4], [11, 20], [13, 22.5], [15, 23.2], [17, 21.8], [19, 18.6], [21, 15.5], [24, 12.4]];
  const land = h => { h = ((h % 24) + 24) % 24; let i = 0; while (h > LAND[i + 1][0]) i++; const [a, b] = LAND[i], [d, e] = LAND[i + 1], pa = LAND[(i - 1 + LAND.length - 1) % (LAND.length - 1)], pb = LAND[(i + 2) % (LAND.length - 1)] || LAND[1], f = (h - a) / (d - a), m0 = (e - pa[1]) / 2, m1 = ((pb[1]) - b) / 2, f2 = f * f, f3 = f2 * f; return (2 * f3 - 3 * f2 + 1) * b + (f3 - 2 * f2 + f) * m0 + (-2 * f3 + 3 * f2) * e + (f3 - f2) * m1; };
  const water = h => 15.4 + .5 * Math.sin((h - 11) / 24 * TAU);
  // Onshore wind is positive. The breeze lags the temperature difference by about an hour.
  const breeze = h => { const d = land(h - 1) - water(h - 1); return d > 0 ? d / 7.6 * 5.6 : d / 5.4 * 2.4; };
  const dayLight = h => smooth(4.2, 7, h) * (1 - smooth(20.2, 22.8, h));
  const SKY = [[0, '#101c38', '#2c4468'], [3.6, '#16264a', '#42587c'], [5.2, '#4f6f9d', '#f0b48c'], [7.2, '#79b3d8', '#f1e3c9'], [10, '#66aeda', '#d5ebf0'], [17, '#69aed8', '#dceaea'], [20, '#6f9cc4', '#f6d7a4'], [21.7, '#4a5f92', '#ef9a6c'], [23, '#1c2c52', '#5d6488'], [24, '#101c38', '#2c4468']];
  const hex = s => [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16));
  const sky = h => { let i = 0; while (i < SKY.length - 2 && h > SKY[i + 1][0]) i++; const f = clamp((h - SKY[i][0]) / (SKY[i + 1][0] - SKY[i][0])); return [1, 2].map(k => css(mix(hex(SKY[i][k]), hex(SKY[i + 1][k]), f))); };
  const strength = () => { const b = breeze(clock); return b > 0 ? b / 5.6 : b / 3.4; };
  const landLine = x => { const f = clamp((shore - x) / shore); return sea - (smooth(0, .16, f) * .045 + smooth(.25, 1, f) * .075 + Math.sin(f * 7) * .006 * smooth(.2, .4, f)) * H; };
  function paint() {
    const base = c => {
      LS.ridge(c, W, sea + 2, sea - H * .13, H * .17, 44, '#a6c2c6', { to: .47, rough: 1.2, taper: .55 }); LS.ridge(c, W, sea + 2, sea - H * .085, H * .1, 47, '#86ab9d', { to: .46, taper: .6 });
      // Land and sea floor are one surface; the beach is a band of sand along it.
      const g = c.createLinearGradient(0, sea - H * .12, 0, H); g.addColorStop(0, '#8fb573'); g.addColorStop(.35, '#a9b978'); g.addColorStop(1, '#8c7450'); const top = () => { for (let i = 0; i <= 60; i++) { const x = shore * i / 60; c.lineTo(x, landLine(x)); } c.bezierCurveTo(shore + W * .05, sea + H * .02, shore + W * .07, H * .93, shore + W * .2, H * .955); c.quadraticCurveTo(shore + W * .36, H * .985, W, H * .97); };
      c.fillStyle = g; c.beginPath(); c.moveTo(0, H); top(); c.lineTo(W, H); c.fill();
      c.save(); c.beginPath(); c.moveTo(0, H); top(); c.lineTo(W, H); c.clip(); const q = c.createLinearGradient(shore - W * .075, 0, W, 0); q.addColorStop(0, 'rgba(232,215,168,0)'); q.addColorStop(.06, 'rgba(232,215,168,1)'); q.addColorStop(.3, 'rgba(214,196,150,1)'); q.addColorStop(1, 'rgba(176,160,122,.7)'); c.strokeStyle = q; c.lineWidth = 20 * u; c.lineJoin = 'round'; c.beginPath(); top(); c.stroke(); c.restore();
      const r = random(23), trees = Array.from({ length: 30 }, () => [r() * shore * .62, (20 + r() * 22) * u]).sort((a, b) => a[1] - b[1]); for (const [x, h] of trees) if (Math.abs(x - shore * .42) > 36 * u) LS.spruce(c, x, landLine(x) + 3 * u, h, r() > .5 ? '#3d7259' : '#4c8366');
      house(c, shore * .42, landLine(shore * .42) + 2 * u, 1.1, '#f1ead9'); house(c, shore * .82, landLine(shore * .82) + 3 * u, .95, '#b03d2e');
    };
    day = LS.layer(W, H, app.dpr, base);
    night = LS.layer(W, H, app.dpr, c => { base(c); c.globalCompositeOperation = 'source-atop'; c.fillStyle = 'rgba(14,26,58,.72)'; c.fillRect(0, 0, W, H); c.globalCompositeOperation = 'source-over'; for (const [x, s] of [[shore * .42, 1.1], [shore * .82, .95]]) { const y = landLine(x) + 2 * u, k = s * u; c.fillStyle = '#ffd98a'; c.fillRect(x - 11 * k, y - 15 * k, 6 * k, 7 * k); c.fillRect(x + 5 * k, y - 15 * k, 6 * k, 7 * k); const g = c.createRadialGradient(x, y - 12 * k, 0, x, y - 12 * k, 34 * k); g.addColorStop(0, 'rgba(255,214,130,.35)'); g.addColorStop(1, 'rgba(255,214,130,0)'); c.fillStyle = g; c.fillRect(x - 34 * k, y - 46 * k, 68 * k, 68 * k); } });
    const r = random(77); stars = Array.from({ length: 90 }, () => [r() * W, r() * H * .5, .5 + r() * 1.1]);
  }
  function house(c, x, y, s, color) { const k = s * u; c.fillStyle = '#6a625c'; c.fillRect(x + 7 * k, y - 38 * k, 5 * k, 12 * k); c.fillStyle = color; c.fillRect(x - 17 * k, y - 20 * k, 34 * k, 20 * k); c.fillStyle = '#4f4a4a'; c.beginPath(); c.moveTo(x - 21 * k, y - 19 * k); c.lineTo(x - 11 * k, y - 33 * k); c.lineTo(x + 11 * k, y - 33 * k); c.lineTo(x + 21 * k, y - 19 * k); c.fill(); c.fillStyle = color === '#f1ead9' ? '#7b99a8' : '#f3e8d2'; c.fillRect(x - 11 * k, y - 15 * k, 6 * k, 7 * k); c.fillRect(x + 5 * k, y - 15 * k, 6 * k, 7 * k); c.fillStyle = '#5b4636'; c.fillRect(x - 3 * k, y - 13 * k, 6 * k, 13 * k); }
  function boat(c, x, y, wind, dark) {
    const heel = wind * -.13, k = u * 1.25; c.save(); c.translate(x, y + Math.sin(t * 1.5) * 1.6 * u); c.rotate(heel + Math.sin(t * 1.1) * .018);
    c.strokeStyle = '#6a5646'; c.lineWidth = 2 * k; c.beginPath(); c.moveTo(0, -4 * k); c.lineTo(0, -62 * k); c.stroke();
    // The sail fills to the leeward side.
    const s = -Math.sign(wind || 1), f = .3 + .7 * clamp(Math.abs(wind) * 1.6), sail = dark ? '#aeb9cc' : '#fdfaf0';
    c.fillStyle = sail; c.beginPath(); c.moveTo(s * 1.5 * k, -60 * k); c.quadraticCurveTo(s * 30 * f * k, -32 * k, s * 27 * f * k, -10 * k); c.lineTo(s * 1.5 * k, -10 * k); c.fill(); c.fillStyle = dark ? '#9fb0c6' : '#eef0ea'; c.beginPath(); c.moveTo(-s * 1.5 * k, -52 * k); c.quadraticCurveTo(-s * 4 * k, -28 * k, -s * 17 * k, -8 * k); c.lineTo(-s * 1.5 * k, -10 * k); c.fill(); c.strokeStyle = 'rgba(70,80,90,.35)'; c.lineWidth = .8 * k; c.stroke();
    c.fillStyle = dark ? '#3c2f3a' : '#8c4a2e'; c.beginPath(); c.moveTo(-25 * k, -5 * k); c.lineTo(27 * k, -5 * k); c.quadraticCurveTo(20 * k, 6 * k, 9 * k, 7 * k); c.lineTo(-15 * k, 7 * k); c.quadraticCurveTo(-23 * k, 4 * k, -25 * k, -5 * k); c.fill(); c.fillStyle = dark ? '#aab4c4' : '#f5efe0'; c.fillRect(-25 * k, -6.5 * k, 52 * k, 2.4 * k); c.restore();
  }
  const local = (x, z) => { const l = clamp((land(clock) - 9) / 15), s = clamp((water(clock) - 9) / 15), f = smooth(xs, xl, x); return lerp(s, l, f) * (1 - z) ** .8; };
  function spawn(i, first) { const x = rnd() * W, z = rnd(); air.place(i, x, sea - 6 * u - z * (height - 10 * u)); air.life[i] = 3 + rnd() * 4; air.age[i] = first ? rnd() * air.life[i] : 0; air.heat[i] = local(x, z); }
  function velocity(x, y) { const a = strength(), [vx, vy] = a >= 0 ? LS.cellFlow(x, sea - y, xl, xs, height) : LS.cellFlow(x, sea - y, xs, xl, height); return [vx * Math.abs(a), -vy * Math.abs(a)]; }
  const hour = v => { const m = Math.round(v * 60) % 1440; return String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0'); };
  function setPlay(v) { playing = v; if (play) { play.textContent = v ? 'Pause' : 'Spill av'; play.setAttribute('aria-pressed', String(v)); } if (v) app.wake(); }
  const state = () => { const b = breeze(clock); return b > 1.3 ? 'day' : b < -.8 ? 'night' : 'calm'; };
  const texts = {
    day: ['Pålandsvind', 'Sola varmer land raskere enn sjøen. Den varme lufta over land stiger, og kjøligere luft strømmer inn fra sjøen.'],
    night: ['Fralandsvind', 'Land avkjøles raskere enn sjøen. Nå er lufta varmest over sjøen. Der stiger den, og vinden snur.'],
    calm: ['Nesten vindstille', 'Land og sjø er omtrent like varme. Da er det liten trykkforskjell som kan drive vinden.']
  };
  let shown = '';
  function sync() {
    if (!chart) return; slider.show(clock); const s = state();
    if (s !== shown) { shown = s; text.querySelector('h3').textContent = texts[s][0]; text.querySelector('p').textContent = texts[s][1]; }
    const x = v => 26 + v / 24 * 268, y = v => 92 - (v - 8) / 17 * 82, a = land(clock), b = water(clock); chart.querySelector('.now').setAttribute('transform', `translate(${x(clock)} 0)`); chart.querySelector('.dot-land').setAttribute('cy', y(a)); chart.querySelector('.dot-sea').setAttribute('cy', y(b)); chart.querySelector('#v-land').textContent = Math.round(a) + ' °C'; chart.querySelector('#v-sea').textContent = Math.round(b) + ' °C';
  }
  return {
    id: 'solgangsbris', tab: 'Solgangsbris', title: 'Solgangsbris',
    init(a) { app = a; },
    panel(el) {
      const x = v => 26 + v / 24 * 268, y = v => 92 - (v - 8) / 17 * 82, line = f => Array.from({ length: 97 }, (_, i) => (i ? 'L' : 'M') + x(i / 4).toFixed(1) + ' ' + y(f(i / 4)).toFixed(1)).join('');
      shown = ''; text = LS.el('div', { class: 'state', 'aria-live': 'polite' }, LS.el('h3'), LS.el('p'));
      chart = LS.el('figure', { class: 'chart', html: `<figcaption><span><i class="land"></i>Land <b id="v-land"></b></span><span><i class="sea"></i>Sjø <b id="v-sea"></b></span></figcaption><svg viewBox="0 0 300 110" role="img" aria-label="Temperaturen over land går fra omtrent 10 grader tidlig om morgenen til 23 grader om ettermiddagen. Sjøtemperaturen holder seg rundt 15 grader hele døgnet."><g class="grid">${[10, 15, 20].map(v => `<path d="M26 ${y(v)}H294"/><text x="21" y="${y(v) + 3.5}" text-anchor="end">${v}</text>`).join('')}${[0, 6, 12, 18, 24].map(v => `<text x="${x(v)}" y="107" text-anchor="middle">${String(v).padStart(2, '0')}</text>`).join('')}</g><path class="sea" d="${line(water)}"/><path class="land" d="${line(land)}"/><g class="now"><path d="M0 6V94"/><circle class="dot-sea" r="4.5"/><circle class="dot-land" r="4.5"/></g></svg>` });
      slider = LS.slider('Klokka', { min: 0, max: 24, step: .25, value: clock, format: hour, input: v => { clock = v % 24.0001; setPlay(false); sync(); app.wake(); } }); slider.classList.add('clock');
      play = LS.el('button', { type: 'button', class: 'small', onclick: () => setPlay(!playing) });
      slider.append(play); setPlay(playing);
      el.append(text, chart, slider, LS.el('p', { class: 'takeaway' }, 'Utover dagen dreier solgangsbrisen gradvis og blåser mer langs kysten. Det skyldes jordrotasjonen.')); sync();
    },
    enter() { clock = 10; t = 0; setPlay(!app.reduced); if (air) for (let i = 0; i < air.n; i++) spawn(i, true); },
    resize(w, h) {
      W = w; H = h; u = app.u; sea = H * .8; top = H * .1; height = sea - top; shore = W * .47; xl = W * .23; xs = W * .75; paint();
      air = new LS.Trails(Math.round(clamp(W * H / 1000, 220, 500)), 12, 1 / 30); for (let i = 0; i < air.n; i++) spawn(i, true);
    },
    update(dt) {
      t += dt; if (playing) { const n = clock + dt * (Math.abs(breeze(clock)) > 1.6 ? .55 : .9); clock = n >= 24 ? n - 24 : n; } sync();
      const speed = H * .17;
      for (let i = 0; i < air.n; i++) {
        air.age[i] += dt; const x = air.x[i], y = air.y[i], [vx, vy] = velocity(x, y), z = clamp((sea - y) / height), floor = x < shore ? landLine(x) : sea;
        air.x[i] = x + (vx * speed + Math.sin(t * 1.3 + i) * 4 * u) * dt; air.y[i] = Math.min(floor - 5 * u, y + (vy * speed + Math.cos(t * 1.1 + i * 1.7) * 4 * u) * dt); air.heat[i] = ease(air.heat[i], local(x, z), 1.1, dt);
        if (air.age[i] > air.life[i] || air.x[i] < -8 || air.x[i] > W + 8 || air.y[i] < top * .4) spawn(i);
      }
      air.tick(dt);
      const wind = strength(); if (smoke.length < 60 && rnd() < dt * 11) smoke.push({ x: 0, y: 0, a: 0, r: rnd() }); for (const p of smoke) { p.a += dt; p.x += (-wind * 62 * smooth(0, 1.2, p.a) + (p.r - .5) * 7) * u * dt; p.y -= (30 - 17 * Math.abs(wind)) * u * dt; } smoke = smoke.filter(p => p.a < 3.6);
    },
    draw(c) {
      const wind = strength(), light = dayLight(clock), [a, b] = sky(clock), g = c.createLinearGradient(0, 0, 0, sea); g.addColorStop(0, a); g.addColorStop(1, b); c.fillStyle = g; c.fillRect(0, 0, W, H);
      if (light < .6) { c.fillStyle = '#fff'; for (const [x, y, r] of stars) { c.globalAlpha = (.6 - light) * (.6 + .4 * Math.sin(t * 2 + x)); c.beginPath(); c.arc(x, y, r * u, 0, TAU); c.fill(); } c.globalAlpha = 1; }
      const f = (clock - 4.4) / 17.7, sx = lerp(W * .03, W * .95, f), sy = sea - Math.sin(clamp(f) * Math.PI) * H * .69 + (f < 0 || f > 1 ? H * .2 : 0); if (f > -.02 && f < 1.02) LS.sun(c, sx, sy, 27 * u, { color: mix([255, 142, 72], [255, 210, 92], smooth(0, .25, Math.min(f, 1 - f))) });
      const n = ((clock - 21.5 + 24) % 24) / 7.4; if (n < 1) { const mx = lerp(W * .16, W * .84, n), my = sea - Math.sin(n * Math.PI) * H * .55 - H * .08; c.globalAlpha = 1 - light; c.fillStyle = '#eef1f4'; c.beginPath(); c.arc(mx, my, 17 * u, 0, TAU); c.fill(); c.fillStyle = 'rgba(180,190,205,.5)'; for (const [q, w, r] of [[-5, -4, 4], [5, 3, 5], [-2, 8, 2.6]]) { c.beginPath(); c.arc(mx + q * u, my + w * u, r * u, 0, TAU); c.fill(); } c.globalAlpha = 1; }
      const cum = smooth(.45, .95, wind); cloudsHere[0].draw(c, xl - W * .03, top + height * .12, 62 * u, { grow: cum, alpha: .4 + .6 * light, time: t, shade: .12 }); cloudsHere[1].draw(c, xl + W * .13, top + height * .05, 44 * u, { grow: cum * .9, alpha: .4 + .6 * light, time: t });
      const cumNight = smooth(.4, .75, -wind); cloudsHere[2].draw(c, xs, top + height * .1, 48 * u, { grow: cumNight * .8, alpha: .3, time: t, shade: .4 });
      // Sea, cut open so the depth that shares the heat is visible.
      const depth = c.createLinearGradient(0, sea, 0, H); depth.addColorStop(0, css(mix([28, 52, 92], [86, 164, 196], light), .96)); depth.addColorStop(1, css(mix([12, 28, 58], [28, 88, 128], light), 1)); c.fillStyle = depth; c.beginPath(); c.moveTo(shore - W * .06, H); c.lineTo(shore - W * .06, sea); for (let i = 0; i <= 80; i++) { const x = lerp(shore - W * .06, W, i / 80); c.lineTo(x, sea + Math.sin(x / (17 * u) + t * 1.6) * 1.4 * u + Math.sin(x / (41 * u) - t) * 1.2 * u); } c.lineTo(W, H); c.fill();
      if (f > .5 && f < 1.02) { c.save(); c.globalAlpha = smooth(.55, .95, f) * .55; c.strokeStyle = '#ffdca0'; c.lineWidth = 2 * u; c.lineCap = 'round'; for (let i = 0; i < 9; i++) { const w = (30 - i * 2.4) * u * (.7 + .3 * Math.sin(t * 2 + i)); c.beginPath(); c.moveTo(sx - w, sea + (5 + i * 5) * u); c.lineTo(sx + w, sea + (5 + i * 5) * u); c.stroke(); } c.restore(); }
      c.drawImage(day, 0, 0, W, H); if (light < 1) { c.globalAlpha = 1 - light; c.drawImage(night, 0, 0, W, H); c.globalAlpha = 1; }
      // Surface temperature as a glow along the ground and the water.
      for (const [x, v] of [[xl, land(clock)], [xs, water(clock)]]) { const h = clamp((v - 14.5) / 9, -.5, 1); if (h > .08) { const q = c.createRadialGradient(x, 0, 0, x, 0, W * .2); q.addColorStop(0, `rgba(240,96,36,${.5 * h})`); q.addColorStop(1, 'rgba(240,96,36,0)'); c.save(); c.translate(0, x < shore ? landLine(x) + 6 * u : sea + 4 * u); c.scale(1, .2); c.fillStyle = q; c.fillRect(x - W * .2, -W * .2, W * .4, W * .4); c.restore(); } }
      boat(c, lerp(xs, W, .32), sea + 1 * u, wind, light < .4);
      const hx = shore * .42, hy = landLine(hx); c.fillStyle = light > .5 ? '#eef0ee' : '#a4afc0'; for (const p of smoke) { c.globalAlpha = .5 * (1 - p.a / 3.6); c.beginPath(); c.arc(hx + 10.5 * u + p.x, hy - 42 * u + p.y, (3 + p.a * 5) * u, 0, TAU); c.fill(); } c.globalAlpha = 1;
      LS.pennant(c, { x: shore * .965, y: landLine(shore * .965) + 2 * u, h: 56 * u, wind: -wind * 1.25, u, t });
      air.project(LS.FLAT); const bucket = i => Math.round(clamp(air.heat[i]) * 6), pal = light < .5 ? cold : LS.heat; air.stroke(c, { colors: pal, bucket, width: 2.5 * u, alpha: .55 }); air.dots(c, { colors: pal, bucket, radius: 2.7 * u, alpha: .92 });
      const m = Math.abs(wind), on = smooth(.2, .42, m), P = (q, z) => [q, sea - z * height], s = 13.5 * u, wide = 6 * u, dayWind = wind > 0, up = dayWind ? xl : xs, down = dayWind ? xs : xl;
      LS.arrow(c, [P(up, .26), P(up, .62)], { color: css(C.warm), width: wide, reveal: on }); LS.arrow(c, [P(down, .66), P(down, .3)], { color: css(C.cool), width: wide, reveal: on });
      LS.arrow(c, LS.curve([P(lerp(up, down, .22), .9), P(lerp(up, down, .5), .95), P(lerp(up, down, .78), .9)]), { color: '#7a6a86', width: wide, reveal: on });
      const low = .215; LS.arrow(c, LS.curve([P(lerp(down, up, .16), low - .05), P(lerp(down, up, .45), low), P(lerp(down, up, .74), low + (dayWind ? .02 : -.05))]), { color: css(C.green), width: wide * (.75 + .6 * m), reveal: on });
      const speed = Math.round(Math.abs(breeze(clock))); LS.pill(c, state() !== 'calm' ? `${dayWind ? 'Pålandsvind' : 'Fralandsvind'} ${speed} m/s` : 'Nesten vindstille', lerp(xl, xs, .5), sea - height * .335, { size: s * 1.08 });
      const by = lerp(sea, H, .66); LS.letter(c, 'L', up, by, 40 * u, on); LS.letter(c, 'H', down, by, 40 * u, on);
      LS.pill(c, hour(clock), W * .5, 24 * u, { size: 17 * u });
    },
    describe: () => `Klokka er ${hour(clock)}. ${texts[state()].join('. ')}`,
    probe: () => ({ clock, land: land(clock), water: water(clock), breeze: breeze(clock), playing, ground: velocity(shore, sea - height * .05)[0] }),
    set: v => { clock = v; setPlay(false); sync(); }
  };
})());
const cold = Array.from({ length: 7 }, (_, i) => LS.css(LS.mix([122, 176, 232], [250, 146, 88], i / 6)));
