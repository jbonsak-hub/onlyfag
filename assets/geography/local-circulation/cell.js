/* 2 · From uneven heating to wind, built up one link at a time. */
LS.scenes.push((() => {
  const { TAU, clamp, lerp, smooth, ease, css, C, random } = LS;
  let app, W, H, u, ground, top, height, xw, xc, scene, t = 0, stage = 0, air, rnd = random(7), flag;
  const amp = { heat: 0, up: 0, aloft: 0, cloud: 0, down: 0, wind: 0 }, cloud = new LS.Cloud(21, 1.25, 30);
  const stages = [
    ['Sola varmer bakken', 'Bakken varmer lufta like over. Den tørre åkeren blir varmere enn skogen ved siden av.'],
    ['Den varme lufta stiger', 'Oppvarmet luft er mindre tett enn lufta rundt.'],
    ['Lavtrykk ved bakken', 'I høyden strømmer lufta ut til sidene. Da blir det mindre luft igjen over åkeren, og trykket ved bakken synker.'],
    ['Skyer og nedbør', 'Lufta avkjøles på vei opp. Da kondenserer vanndampen til skydråper.'],
    ['Høytrykk der lufta synker', 'Kjøligere luft synker over skogen. Her blir det mer luft over bakken, og trykket øker. Synkende luft gir klarvær.'],
    ['Vind fra høyt til lavt trykk', 'Ved bakken strømmer lufta fra høytrykket til lavtrykket. Det er vinden vi merker.']
  ];
  function spawn(i, first) {
    let x, z; for (;;) { x = rnd() * W; z = rnd() ** 1.15; const d = 1 - .62 * amp.aloft * Math.exp(-(((x - xw) / (W * .13)) ** 2)) * (1 - z * .6) + .75 * amp.down * Math.exp(-(((x - xc) / (W * .14)) ** 2)) * (1 - z * .6); if (rnd() * 1.75 < d) break; }
    air.place(i, x, ground - 5 * u - z * (height - 8 * u)); air.life[i] = 3 + rnd() * 4.5; air.age[i] = first ? rnd() * air.life[i] : 0; air.heat[i] = goal(x, z) * (first ? .3 : .8);
  }
  const goal = (x, z) => amp.heat * Math.exp(-(((x - xw) / (W * .17)) ** 2)) * (1 - z) ** 1.25 * 1.12;
  function velocity(x, y) {
    const z = clamp((ground - y) / height), [a, b] = LS.cellFlow(x, ground - y, xw, xc, height);
    const near = q => Math.exp(-(((x - q) / (W * .15)) ** 2)), up = near(xw), down = near(xc), hi = smooth(.45, .8, z), lo = 1 - smooth(.2, .5, z);
    const m = Math.max(amp.up * up * (1 - hi * (1 - amp.aloft)), amp.aloft * hi, amp.down * down * (1 - lo * (1 - amp.wind)), amp.wind * lo);
    return [a * m, -b * m * (b < 0 ? .8 : 1)];
  }
  function paint() {
    scene = LS.layer(W, H, app.dpr, c => {
      const g = c.createLinearGradient(0, 0, 0, ground); g.addColorStop(0, '#7fb7d8'); g.addColorStop(.7, '#cfe6ec'); g.addColorStop(1, '#e8efe2'); c.fillStyle = g; c.fillRect(0, 0, W, H);
      LS.ridge(c, W, H, ground - H * .1, H * .075, 21, '#aecad0', { rough: 1.4 }); LS.ridge(c, W, H, ground - H * .05, H * .045, 31, '#93b8ae');
      // Dry field to the left, forest to the right; both seen in slight perspective.
      const f = c.createLinearGradient(0, ground, 0, H); f.addColorStop(0, '#d9b873'); f.addColorStop(1, '#b98d4c'); c.fillStyle = f; c.fillRect(0, ground, W, H - ground);
      c.strokeStyle = 'rgba(125,86,40,.34)'; c.lineWidth = 1.6 * u; c.beginPath(); for (let i = -14; i < 26; i++) { c.moveTo(xw + i * 17 * u, ground + 1); c.lineTo(xw + i * 46 * u, H); } c.stroke();
      const q = c.createLinearGradient(0, ground, 0, H); q.addColorStop(0, '#6f9b6c'); q.addColorStop(1, '#4b7a56'); c.fillStyle = q; c.beginPath(); c.moveTo(lerp(xw, xc, .5), ground - 1); c.lineTo(W, ground - 1); c.lineTo(W, H); c.lineTo(lerp(xw, xc, .42), H); c.quadraticCurveTo(lerp(xw, xc, .5), (ground + H) / 2, lerp(xw, xc, .5), ground - 1); c.fill();
      const r = random(17), trees = []; for (let i = 0; i < 64; i++) { const x = lerp(xw, xc, .66) + r() * (W - lerp(xw, xc, .66) + 20 * u), d = r(); trees.push([x, ground + d * (H - ground) * .62, (24 + d * 26 + r() * 10) * u, d]); }
      trees.sort((a, b) => a[1] - b[1]).forEach(([x, y, h, d]) => LS.spruce(c, x, y, h, css(LS.mix([82, 128, 106], [38, 88, 66], d + r() * .15))));
      // A small farm marks the scale of the open field.
      const bx = xw - W * .17, by = ground + 3 * u; if (bx > 30 * u) { c.fillStyle = '#a63d2f'; c.fillRect(bx - 21 * u, by - 20 * u, 42 * u, 20 * u); c.fillStyle = '#5a4a44'; c.beginPath(); c.moveTo(bx - 25 * u, by - 19 * u); c.lineTo(bx - 14 * u, by - 34 * u); c.lineTo(bx + 14 * u, by - 34 * u); c.lineTo(bx + 25 * u, by - 19 * u); c.fill(); c.fillStyle = '#f4ead6'; c.fillRect(bx - 5 * u, by - 13 * u, 10 * u, 13 * u); }
    });
  }
  function pennant(c, x, y, h, wind) {
    c.strokeStyle = '#f7f4ea'; c.lineWidth = 3.4 * u; c.lineCap = 'round'; c.beginPath(); c.moveTo(x, y); c.lineTo(x, y - h); c.stroke(); c.strokeStyle = 'rgba(60,70,70,.5)'; c.lineWidth = 1 * u; c.beginPath(); c.moveTo(x + 2 * u, y); c.lineTo(x + 2 * u, y - h); c.stroke();
    const s = Math.sign(wind) || 1, f = clamp(Math.abs(wind)), L = 46 * u, pts = []; let px = x, py = y - h + 3 * u;
    for (let i = 0; i <= 12; i++) { const k = i / 12, a = lerp(1.45, .12, f) + Math.sin(t * (4 + 4 * f) - k * 6) * .28 * k * (.25 + f); pts.push([px, py, a]); px += Math.cos(a) * L / 12 * s; py += Math.sin(a) * L / 12; }
    for (const [from, to, color] of [[-.5, .5, '#c8372d'], [-.17, .17, '#fff'], [-.09, .09, '#20407e']]) { c.fillStyle = color; c.beginPath(); pts.forEach(([a, b], i) => { const w = 12 * u * (1 - i / 14); c.lineTo(a, b + (from + .5) * w); }); [...pts].reverse().forEach(([a, b], i) => { const w = 12 * u * (1 - (12 - i) / 14); c.lineTo(a, b + (to + .5) * w); }); c.fill(); }
  }
  LS.pennant = (c, o) => { const save = [u, t]; u = o.u; t = o.t; pennant(c, o.x, o.y, o.h, o.wind); [u, t] = save; };
  const targets = () => ({ heat: 1, up: stage >= 1 ? 1 : 0, aloft: stage >= 2 ? 1 : 0, cloud: stage >= 3 ? 1 : 0, down: stage >= 4 ? 1 : 0, wind: stage >= 5 ? 1 : 0 });
  return {
    id: 'sirkulasjon', tab: 'Sirkulasjon', title: 'Fra varm bakke til vind', stages,
    init(a) { app = a; },
    panel() {},
    enter() { for (const k in amp) amp[k] = 0; t = 0; if (air) for (let i = 0; i < air.n; i++) spawn(i, true); },
    stage(i) { stage = i; },
    resize(w, h) {
      W = w; H = h; u = app.u; ground = H * .835; top = H * .11; height = ground - top; xw = W * .3; xc = W * .77; paint();
      air = new LS.Trails(Math.round(clamp(W * H / 900, 230, 560)), 10, 1 / 30); for (let i = 0; i < air.n; i++) spawn(i, true);
    },
    update(dt) {
      t += dt; const goals = targets(); for (const k in amp) amp[k] = ease(amp[k], goals[k], goals[k] > amp[k] ? 1.15 : 3, dt);
      const speed = H * .15;
      for (let i = 0; i < air.n; i++) {
        air.age[i] += dt; const x = air.x[i], y = air.y[i], z = clamp((ground - y) / height), [vx, vy] = velocity(x, y);
        air.x[i] = x + (vx * speed + Math.sin(t * 1.3 + i) * 5 * u) * dt; air.y[i] = Math.min(ground - 4 * u, y + (vy * speed + Math.cos(t * 1.1 + i * 1.7) * 5 * u) * dt);
        air.heat[i] = ease(air.heat[i], goal(x, z), z < .2 ? 1.6 : .55, dt);
        if (air.age[i] > air.life[i] || air.x[i] < -8 || air.x[i] > W + 8 || air.y[i] < top * .35) spawn(i);
      }
      air.tick(dt);
    },
    draw(c) {
      c.drawImage(scene, 0, 0, W, H);
      const sx = W * .075, sy = H * .13, r = 30 * u;
      // Beams reach the field; pulses show energy travelling to the ground.
      c.save(); const beam = c.createLinearGradient(sx, sy, xw, ground); beam.addColorStop(0, 'rgba(255,222,120,.5)'); beam.addColorStop(1, 'rgba(255,214,110,.12)'); c.fillStyle = beam; c.beginPath(); c.moveTo(sx + r * .5, sy - r * .4); c.lineTo(xw + W * .13, ground); c.lineTo(xw - W * .13, ground); c.lineTo(sx - r * .3, sy + r * .6); c.fill();
      c.strokeStyle = 'rgba(243,170,40,.85)'; c.lineWidth = 2.6 * u; c.lineCap = 'round'; for (let k = 0; k < 5; k++) { const ex = xw + (k - 2) * W * .055, ey = ground - 2; for (let j = 0; j < 4; j++) { const f = (t * .32 + j / 4 + k * .07) % 1, g = Math.min(1, f + .055); if (f < .12) continue; c.globalAlpha = Math.sin(f * Math.PI); c.beginPath(); c.moveTo(lerp(sx, ex, f), lerp(sy, ey, f)); c.lineTo(lerp(sx, ex, g), lerp(sy, ey, g)); c.stroke(); } } c.restore();
      LS.sun(c, sx, sy, r);
      const glow = c.createRadialGradient(xw, ground + 8 * u, 0, xw, ground + 8 * u, W * .2); glow.addColorStop(0, `rgba(238,92,36,${.55 * amp.heat})`); glow.addColorStop(1, 'rgba(238,92,36,0)'); c.save(); c.translate(0, ground); c.scale(1, .34); c.translate(0, -ground); c.fillStyle = glow; c.fillRect(xw - W * .22, ground - W * .22, W * .44, W * .44); c.restore();
      // Columns: less air above the low, more above the high.
      for (const [x, a, color] of [[xw, amp.aloft, C.low], [xc, amp.down, C.high]]) { if (a < .02) continue; const R = height * .62, k = W * .115 / R, g = c.createRadialGradient(0, 0, 0, 0, 0, R); g.addColorStop(0, css(color, .17 * a)); g.addColorStop(.55, css(color, .11 * a)); g.addColorStop(1, css(color, 0)); c.save(); c.beginPath(); c.rect(0, 0, W, ground); c.clip(); c.translate(x, ground - height * .42); c.scale(k, 1); c.fillStyle = g; c.fillRect(-R, -R, R * 2, R * 2); c.restore(); }
      const cloudY = top + height * .17; LS.rain(c, xw, cloudY + 14 * u, W * .19, ground - cloudY - 16 * u, t, smooth(.8, 1, amp.cloud), u);
      air.project(LS.FLAT); const bucket = i => Math.round(clamp(air.heat[i]) * 6);
      air.stroke(c, { colors: LS.heat, bucket, width: 2.6 * u, alpha: .5 }); air.dots(c, { colors: LS.heat, bucket, radius: 2.9 * u, alpha: .92 });
      cloud.draw(c, xw, cloudY, 78 * u, { grow: amp.cloud, shade: .55, time: t });
      const P = (fx, fz) => [lerp(xw, xc, fx), ground - fz * height], w = 6 * u;
      const show = (k, from = 0) => smooth(from, 1, amp[k]);
      LS.arrow(c, LS.curve([P(0, .16), P(0, .4), P(0, .66)]), { color: css(C.warm), width: w, reveal: show('up') });
      LS.arrow(c, LS.curve([P(.17, .9), P(.45, .955), P(.78, .9)]), { color: '#7a6a86', width: w, reveal: show('aloft') });
      LS.arrow(c, LS.curve([P(1, .74), P(1, .5), P(1, .26)]), { color: css(C.cool), width: w, reveal: show('down') });
      LS.arrow(c, LS.curve([P(.8, .075), P(.5, .06), P(.2, .075)]), { color: css(C.green), width: w * 1.25, reveal: show('wind') });
      const px = lerp(xw, xc, .5); LS.pennant(c, { x: px, y: ground + 6 * u, h: 74 * u, wind: -amp.wind, u, t });
      const s = 13.5 * u;
      LS.pill(c, 'Varm luft stiger', xw + 14 * u, ground - height * (W < 520 ? .56 : .45), { size: s, align: 'left', alpha: show('up', .4) });
      LS.pill(c, 'Lufta strømmer utover', lerp(xw, xc, .5), ground - height * .85, { size: s, alpha: show('aloft', .4) });
      LS.pill(c, 'Kjølig luft synker', xc + 14 * u, ground - height * (W < 520 ? .36 : .45), { size: s, align: W - xc < 170 * u ? 'right' : 'left', alpha: show('down', .4) });
      LS.pill(c, 'Vind', lerp(xw, xc, .62), ground - height * .15, { size: s * 1.1, alpha: show('wind', .4) });
      const by = Math.min(H - 24 * u, ground + (H - ground) * .52);
      const hp = (v) => Math.round(v) + ' hPa';
      LS.letter(c, 'L', xw, by, 44 * u, show('aloft', .3)); LS.letter(c, 'H', xc, by, 44 * u, show('down', .3));
      LS.pill(c, hp(lerp(1013, 1006, amp.aloft)), xw + 26 * u, by, { size: s, align: 'left', alpha: show('aloft', .3) }); LS.pill(c, hp(lerp(1013, 1019, amp.down)), xc + 28 * u, by, { size: s, align: 'left', alpha: show('down', .3) });
    },
    describe: () => stages[stage].join('. '),
    probe: () => ({ ...amp, groundWind: velocity(lerp(xw, xc, .5), ground - height * .04)[0], aloftWind: velocity(lerp(xw, xc, .5), ground - height * .95)[0], warm: velocity(xw, ground - height * .5)[1], cool: velocity(xc, ground - height * .5)[1] })
  };
})());
