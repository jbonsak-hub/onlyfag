/* 1 · Warm air rises: a see-through hot-air balloon.
   Numbers use the ideal gas law at constant pressure; only the drawn dot count is exaggerated. */
LS.scenes.push((() => {
  const { TAU, clamp, lerp, smooth, ease, css, mix, C, random } = LS;
  const OUT = 10, P = 101325, RS = 287.05, density = t => P / (RS * (t + 273.15)), OUTSIDE = density(OUT);
  const LIFTOFF = 68, COLD = 170;
  let app, W, H, u, R, cx, ground, back, far, mid, near;
  let temp = OUT, target = OUT, demo = 0, lift = 0, t = 0, inside = [], outside = [], loose = [], rnd = random(4), bars, slider, note, flame = 0;
  // Half-width of the envelope, in radii, at distance y below the crown.
  const LEN = 2.36, MOUTH = .2;
  function half(y) { if (y <= 0 || y > LEN) return 0; if (y <= 1) return Math.sqrt(1 - (1 - y) ** 2); const f = (y - 1) / (LEN - 1), f2 = f * f, f3 = f2 * f; return (2 * f3 - 3 * f2 + 1) + (3 * f2 - 2 * f3) * MOUTH + (f3 - f2) * -.55 * (LEN - 1); }
  const amount = () => Math.round(COLD * (density(temp) / OUTSIDE) ** 2.3);
  function molecule(y) { for (;;) { const py = y ?? .06 + rnd() * (LEN - .1), px = rnd() * 2 - 1; if (y || Math.abs(px) < half(py) - .05) { const a = rnd() * TAU; return { x: y ? px * .1 : px, y: py, vx: Math.cos(a), vy: Math.sin(a), heat: 0 }; } } }
  function seed() {
    rnd = random(4); temp = OUT; lift = 0; inside = Array.from({ length: COLD }, () => molecule()); loose = [];
    outside = Array.from({ length: 1150 }, () => ({ x: rnd() * 7.2 - 3.6, y: rnd() * 5.4 - 1.5, vx: rnd() - .5, vy: rnd() - .5 }));
  }
  function paint() {
    const d = app.dpr;
    back = LS.layer(W, H, d, c => { const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#86bbd8'); g.addColorStop(.62, '#d6e9ec'); g.addColorStop(1, '#f3efe0'); c.fillStyle = g; c.fillRect(0, 0, W, H); });
    far = LS.layer(W, H, d, c => { LS.ridge(c, W, H, ground - H * .12, H * .07, 5, '#a9c6cb', { rough: 1.3 }); LS.ridge(c, W, H, ground - H * .065, H * .05, 9, '#8fb4af', { rough: 1.1 }); });
    mid = LS.layer(W, H, d, c => { LS.ridge(c, W, H, ground - H * .018, H * .03, 14, '#7aa58a'); const r = random(8); for (let i = 0; i < 46; i++) { const x = r() * W; if (Math.abs(x - cx) < R * .5) continue; LS.spruce(c, x, ground + r() * H * .012, (15 + r() * 15) * u, r() > .5 ? '#47765f' : '#558469'); } });
    near = LS.layer(W, H, d, c => { const g = c.createLinearGradient(0, ground, 0, H); g.addColorStop(0, '#a5bf78'); g.addColorStop(1, '#7da063'); c.fillStyle = g; c.beginPath(); c.moveTo(0, ground + 6 * u); c.quadraticCurveTo(W * .5, ground - 7 * u, W, ground + 7 * u); c.lineTo(W, H); c.lineTo(0, H); c.fill(); const r = random(3); c.strokeStyle = 'rgba(74,108,62,.4)'; c.lineWidth = 1.3 * u; c.beginPath(); for (let i = 0; i < 130; i++) { const x = r() * W, y = ground + 10 * u + r() * (H - ground); c.moveTo(x, y); c.lineTo(x + (r() - .5) * 4 * u, y - 5 * u); } c.stroke(); });
  }
  function envelope(c, x, top, squeeze = 1) { c.beginPath(); for (let i = 0; i <= 48; i++) { const y = i / 48 * LEN; c.lineTo(x + half(y || .001) * R * squeeze, top + y * R); } for (let i = 48; i >= 0; i--) { const y = i / 48 * LEN; c.lineTo(x - half(y || .001) * R * squeeze, top + y * R); } c.closePath(); }
  const gores = ['#c9503c', '#f2dfb8', '#e2a23a', '#f2dfb8', '#2f7f86', '#f2dfb8'];
  function balloon(c, x, top) {
    const hot = clamp((temp - OUT) / 90);
    c.save(); envelope(c, x, top); c.clip();
    const g = c.createLinearGradient(0, top, 0, top + LEN * R); g.addColorStop(0, css(mix([226, 236, 238], [255, 214, 170], hot), .72)); g.addColorStop(1, css(mix([226, 236, 238], [255, 188, 128], hot), .8)); c.fillStyle = g; c.fillRect(x - R, top, R * 2, LEN * R);
    // Molecules are drawn between the back and front of the fabric.
    const steps = 7, groups = Array.from({ length: steps }, () => []);
    for (const m of inside) groups[Math.round(clamp(m.heat) * (steps - 1))].push(m);
    groups.forEach((list, i) => { c.fillStyle = LS.heat[i]; c.beginPath(); for (const m of list) { const px = x + m.x * R, py = top + m.y * R; c.moveTo(px + 3 * u, py); c.arc(px, py, 3 * u, 0, TAU); } c.fill(); });
    // Gores: nearly transparent in front, opaque towards the limb.
    const n = 12;
    for (let i = 0; i < n; i++) {
      const a0 = -Math.PI / 2 + i * Math.PI / n, a1 = a0 + Math.PI / n, middle = Math.abs(Math.sin((a0 + a1) / 2));
      c.globalAlpha = .1 + .82 * smooth(.62, 1, middle); c.fillStyle = gores[i % gores.length]; c.beginPath();
      for (let k = 0; k <= 40; k++) { const y = k / 40 * LEN; c.lineTo(x + half(y || .001) * R * Math.sin(a0), top + y * R); }
      for (let k = 40; k >= 0; k--) { const y = k / 40 * LEN; c.lineTo(x + half(y || .001) * R * Math.sin(a1), top + y * R); }
      c.fill();
    }
    c.globalAlpha = .55; c.strokeStyle = 'rgba(120,70,50,.35)'; c.lineWidth = 1 * u;
    for (let i = 1; i < n; i++) { const a = -Math.PI / 2 + i * Math.PI / n; c.beginPath(); for (let k = 0; k <= 40; k++) { const y = k / 40 * LEN; c.lineTo(x + half(y || .001) * R * Math.sin(a), top + y * R); } c.stroke(); }
    // Crown and skirt
    for (const [from, to, color] of [[0, .17, '#c9503c'], [LEN - .3, LEN, '#c9503c']]) { c.globalAlpha = .88; c.fillStyle = color; c.beginPath(); const N = 24; for (let k = 0; k <= N; k++) { const px = x - R + k / N * 2 * R, edge = from ? from : to; c.lineTo(px, top + (edge + (k % 2 ? .05 : -.05) + (from ? -.03 : .03) * Math.cos((k / N * 2 - 1) * Math.PI / 2) * 2) * R); } c.lineTo(x + R, top + (from ? LEN + .1 : -.1) * R); c.lineTo(x - R, top + (from ? LEN + .1 : -.1) * R); c.closePath(); c.fill(); }
    c.globalAlpha = 1; const s = c.createRadialGradient(x - R * .4, top + R * .5, R * .1, x, top + R, R * 1.5); s.addColorStop(0, 'rgba(255,255,255,.26)'); s.addColorStop(.6, 'rgba(255,255,255,0)'); s.addColorStop(1, 'rgba(50,40,60,.22)'); c.fillStyle = s; c.fillRect(x - R, top, R * 2, LEN * R);
    c.restore();
    c.strokeStyle = 'rgba(110,60,45,.7)'; c.lineWidth = 1.5 * u; envelope(c, x, top); c.stroke();
    // Basket, ropes, burner and passengers
    const mouth = top + LEN * R, basket = mouth + R * .43, bw = R * .19, bh = R * .23;
    c.strokeStyle = '#6b5540'; c.lineWidth = 1.2 * u; c.beginPath(); for (const s of [-1, -.35, .35, 1]) { c.moveTo(x + s * MOUTH * R, mouth); c.lineTo(x + s * bw, basket); } c.stroke();
    for (const [dx, h, shirt] of [[-.08, .15, '#2f6f86'], [.085, .17, '#b04a3a']]) { c.fillStyle = shirt; LS.roundRect(c, x + (dx - .05) * R, basket - h * R * .62, .1 * R, .2 * R, .03 * R); c.fill(); c.fillStyle = '#e6b894'; c.beginPath(); c.arc(x + dx * R, basket - h * R * .85, .045 * R, 0, TAU); c.fill(); }
    const b = c.createLinearGradient(x - bw, 0, x + bw, 0); b.addColorStop(0, '#a87a4a'); b.addColorStop(.5, '#c9995f'); b.addColorStop(1, '#8a6038'); c.fillStyle = b; LS.roundRect(c, x - bw, basket, bw * 2, bh, 4 * u); c.fill(); c.strokeStyle = 'rgba(80,50,25,.45)'; c.lineWidth = 1 * u; c.beginPath(); for (let i = 1; i < 4; i++) { c.moveTo(x - bw, basket + bh * i / 4); c.lineTo(x + bw, basket + bh * i / 4); } c.stroke(); c.fillStyle = '#7c5432'; LS.roundRect(c, x - bw * 1.08, basket - 3 * u, bw * 2.16, 6 * u, 3 * u); c.fill();
    const by = mouth + R * .17; c.fillStyle = '#5a6367'; LS.roundRect(c, x - R * .05, by, R * .1, R * .06, 2 * u); c.fill();
    if (flame > .02) { c.save(); c.globalCompositeOperation = 'source-over'; for (const [w, h, color] of [[.085, .74, 'rgba(255,140,40,.75)'], [.058, .56, 'rgba(255,196,70,.9)'], [.03, .36, 'rgba(255,250,220,.95)']]) { const wob = Math.sin(t * 31 + h * 9) * .014 + Math.sin(t * 19) * .012, hh = h * flame * (.92 + .08 * Math.sin(t * 43 + h)) * R, ww = w * R; c.fillStyle = color; c.beginPath(); c.moveTo(x - ww * .5, by); c.bezierCurveTo(x - ww * 1.6, by - hh * .35, x - ww * .5 + wob * R, by - hh * .7, x + wob * R * 1.5, by - hh); c.bezierCurveTo(x + ww * .5 + wob * R, by - hh * .7, x + ww * 1.6, by - hh * .35, x + ww * .5, by); c.fill(); } c.restore(); }
  }
  function move(dt) {
    const speed = .3 + .5 * clamp((temp - OUT) / 90), rate = clamp((temp - OUT) / 90);
    for (const m of inside) {
      m.x += m.vx * speed * dt; m.y += m.vy * speed * dt; m.heat = ease(m.heat, rate, 1.6, dt);
      const h = half(m.y) - .045;
      if (m.y < .07) { m.y = .07; m.vy = Math.abs(m.vy); }
      if (m.y > LEN - .05) { m.y = LEN - .05; m.vy = -Math.abs(m.vy); }
      if (Math.abs(m.x) > h) { m.x = Math.sign(m.x) * Math.max(0, h); const a = Math.atan2(-Math.sign(m.x), m.y > 1 ? -.7 : (1 - m.y)) + (rnd() - .5) * 2; m.vx = -Math.sign(m.x) * Math.abs(Math.sin(a)); m.vy = Math.cos(a) * (m.y > 1 ? 1 : 1); const q = Math.hypot(m.vx, m.vy) || 1; m.vx /= q; m.vy /= q; }
    }
    // Heating pushes some air out through the opening; cooling lets air back in.
    const want = amount(); let budget = Math.ceil(Math.abs(inside.length - want) * dt * 3);
    while (inside.length > want && budget-- > 0) { let best = -1, low = 0; for (let k = 0; k < 14; k++) { const i = (rnd() * inside.length) | 0; if (inside[i].y > low) { low = inside[i].y; best = i; } } const m = inside.splice(best, 1)[0]; loose.push({ x: clamp(m.x, -.15, .15), y: LEN, vx: (rnd() - .5) * .9, vy: .5 + rnd() * .4, heat: m.heat, age: 0 }); }
    while (inside.length < want && budget-- > 0) { const m = molecule(LEN - .06); m.vy = -Math.abs(m.vy); inside.push(m); }
    for (const m of loose) { m.age += dt; m.x += m.vx * dt; m.y += m.vy * dt; m.vy = ease(m.vy, -.12, .8, dt); m.heat = ease(m.heat, 0, .5, dt); }
    loose = loose.filter(m => m.age < 4.5);
    for (const m of outside) { m.x += m.vx * .16 * dt; m.y += m.vy * .16 * dt; }
  }
  return {
    id: 'varm-luft', tab: 'Varm luft stiger', title: 'Varm luft stiger',
    init(a) { app = a; seed(); },
    panel(el) {
      const row = (label, id) => LS.el('div', { class: 'meter' }, LS.el('span', {}, label), LS.el('b', { id: 'm-' + id }), LS.el('i', { class: id }, LS.el('u')));
      slider = LS.slider('Temperatur i ballongen', { min: 10, max: 110, value: Math.round(target), format: v => Math.round(v) + ' °C', input: v => { target = v; demo = -1; app.wake(); } });
      bars = LS.el('div', { class: 'meters' }, LS.el('h3', {}, 'Tetthet'), row('Lufta i ballongen', 'in'), row('Lufta rundt', 'out'));
      el.append(LS.el('p', {}, 'Når lufta varmes opp, beveger molekylene seg raskere og trenger mer plass. Noe av lufta presses ut gjennom åpningen nederst.'), slider, bars, note = LS.el('p', { class: 'takeaway' }));
    },
    enter() { seed(); target = OUT; demo = 0; t = 0; },
    resize(w, h) { W = w; H = h; u = app.u; R = Math.min(H * .196, W * .27); cx = W * .5; ground = H * .87; paint(); },
    update(dt) {
      t += dt; if (demo >= 0) { demo += dt; if (demo > 1.6) { target = Math.min(95, target + dt * 15); if (target >= 95) demo = -1; } }
      const heating = target > temp + .4; temp = ease(temp, target, heating ? 1.3 : .8, dt); flame = ease(flame, heating ? 1 : target > OUT + 3 && Math.sin(t * 1.1) > .82 ? .6 : 0, 9, dt);
      lift = ease(lift, clamp((temp - LIFTOFF) / 42), .7, dt); move(dt);
      if (note) { const s = temp < OUT + 3 ? 'Lufta i ballongen er like tett som lufta rundt.' : temp < LIFTOFF ? 'Forskjellen i tetthet er for liten til å løfte ballongen.' : 'Lufta i ballongen er mindre tett enn lufta rundt. Da stiger ballongen. Oppvarmet luft i naturen stiger av samme grunn.'; if (note.textContent !== s) note.textContent = s; }
      if (bars) { const d = density(temp); slider.range.matches(':active') || demo < 0 || slider.show(Math.round(target)); const f = v => v.toFixed(2).replace('.', ',') + ' kg/m³'; bars.querySelector('#m-in').textContent = f(d); bars.querySelector('#m-out').textContent = f(OUTSIDE); bars.querySelector('.in u').style.width = d / 1.4 * 100 + '%'; bars.querySelector('.out u').style.width = OUTSIDE / 1.4 * 100 + '%'; }
    },
    draw(c) {
      const camera = lift * H * .3, rise = lift * H * .1, top = ground - (LEN + .43 + .23) * R + 3 * u - rise + Math.sin(t * .9) * 3 * u * smooth(.02, .3, lift);
      c.drawImage(back, 0, 0, W, H);
      LS.sun(c, W * .86, H * .15 + camera * .1, 26 * u, { glow: .8 });
      c.drawImage(far, 0, camera * .32, W, H); c.fillStyle = '#8fb4af'; c.fillRect(0, H + camera * .32 - 1, W, 0);
      c.drawImage(mid, 0, camera * .7, W, H); c.drawImage(near, 0, camera, W, H);
      const k = lift * H * .55; clouds[0].draw(c, W * .16, H * -.06 + k * .75, 74 * u, { time: t, alpha: .9 }); clouds[1].draw(c, W * .88, H * -.16 + k * 1.15, 92 * u, { time: t, alpha: .95 });
      if (lift < .5) { const s = 1 - lift * 2; c.fillStyle = `rgba(50,70,40,${.28 * s})`; c.beginPath(); c.ellipse(cx, ground + 4 * u + camera, R * (.2 + lift), 5 * u, 0, 0, TAU); c.fill(); }
      // Air around the balloon, at the same density as the cold air inside it.
      const reach = 2.05; c.fillStyle = LS.heat[0];
      for (const [near, far, alpha] of [[0, 1.4, .8], [1.4, 1.75, .45], [1.75, reach, .2]]) { c.globalAlpha = alpha; c.beginPath(); for (const m of outside) { const x = m.x, y = ((m.y + lift * 2.4 + 1.5) % 5.4 + 5.4) % 5.4 - 1.5; if (y > 0 && y < LEN && Math.abs(x) < half(y) + .05) continue; const d = Math.hypot(x, (y - 1.18) * .86); if (d < near || d >= far) continue; const px = cx + x * R, py = top + y * R; if (py > ground + camera - 2) continue; c.moveTo(px + 3 * u, py); c.arc(px, py, 3 * u, 0, TAU); } c.fill(); }
      c.globalAlpha = 1;
      for (const m of loose) { const py = top + m.y * R; if (py > ground + camera - 3) continue; c.globalAlpha = clamp((4.5 - m.age) / 1.5); c.fillStyle = LS.heat[Math.round(clamp(m.heat) * 6)]; c.beginPath(); c.arc(cx + m.x * R, py, 3 * u, 0, TAU); c.fill(); }
      c.globalAlpha = 1; balloon(c, cx, top);
      const spill = smooth(.5, 4, inside.length - amount()) * smooth(0, .1, clamp((temp - OUT) / 90));
      LS.pill(c, 'Luft presses ut', cx + R * .34, top + (LEN + .06) * R, { size: 13 * u, align: 'left', dot: css(C.warm), alpha: smooth(.12, .5, Math.max(spill, clamp(loose.length / 9))) });
    },
    describe: () => `Varmluftballong. Temperaturen i ballongen er ${Math.round(temp)} °C. ${lift > .05 ? 'Ballongen har steget fra bakken.' : 'Ballongen står på bakken.'}`,
    probe: () => ({ temp, count: inside.length, lift, density: density(temp), outside: OUTSIDE })
  };
})());
const clouds = [new LS.Cloud(3, 1), new LS.Cloud(12, 1.15), new LS.Cloud(21, 1.3, 30), new LS.Cloud(33, .9, 18)];
