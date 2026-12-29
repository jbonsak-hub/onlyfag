/* 6 · Low and high pressure in three dimensions, tilting into an ordinary weather map. */
LS.scenes.push((() => {
  const { TAU, clamp, lerp, smooth, ease, css, mix, C, random } = LS;
  let app, W, H, u, map, view = 1, goal = 1, yaw = -.3, tilt = 1.03, t = 0, streaks, handles = [], probe = null, drag = null, panel, tip, spiral, drops;
  const setups = {
    north: [{ type: 'L', x: -640, y: -430, a: -36, r: 430 }, { type: 'H', x: 930, y: 60, a: 21, r: 500 }],
    south: [{ type: 'L', x: 760, y: -720, a: -36, r: 430 }, { type: 'H', x: -760, y: -60, a: 21, r: 500 }]
  };
  const low = () => map.systems[0], high = () => map.systems[1];
  const slab = () => { const [w, h] = LS.WeatherMap.size[map.hemi]; return [lerp(w / 2, 2050, view), lerp(h / 2, 1330, view)]; };
  function camera() {
    const [w, h] = slab(); map.half = [w, h]; map.yaw = yaw * view; map.tilt = tilt * view;
    const wide = 2 * (w * Math.cos(yaw) + h * Math.abs(Math.sin(yaw))), deep = (w * Math.abs(Math.sin(yaw)) + h * Math.cos(yaw)) * Math.cos(tilt), tall = map.lift * Math.sin(tilt) * 1.06 + deep, oblique = Math.min(W * 1.01 / wide, (H - 74 * u) / tall), top = map.cover(W, H, 1.02);
    map.scale = Math.exp(lerp(Math.log(top), Math.log(oblique), view)); map.cx = 0; map.cy = 0; map.ox = W / 2; const spare = Math.max(0, H - 74 * u - tall * oblique); map.oy = lerp(H / 2, H - 30 * u - deep * oblique - spare / 2, view);
  }
  function limits() { const [w, h] = map.half, vw = Math.min(w, W / 2 / map.scale) - 250, vh = Math.min(h, H / 2 / map.scale) - 250; return view > .5 ? [-w + 450, -h + 380, w - 450, h - 380] : [-vw, -vh, vw, vh]; }
  /* One arm is one journey through the system, in units of its radius: along the ground
     towards a low and up through it, or down through a high and out along the ground. */
  function journey(type, sign, start) {
    const raw = [], low = type === 'L', PITCH = .47, near = .36, far = 1.95; let turn = start;
    for (let i = 0; i <= 60; i++) { const r = lerp(far, near, i / 60); raw.push([r, start + Math.log(far / r) / PITCH, .02 + .03 * (i / 60) ** 3]); } turn = raw.at(-1)[1];
    for (let i = 1; i <= 60; i++) { const f = i / 60; raw.push([near, turn + f * 7, lerp(.05, .68, f)]); } turn = raw.at(-1)[1];
    for (let i = 1; i <= 24; i++) { const f = i / 24; raw.push([lerp(near, .98, f), turn + 1.35 * f ** .7, lerp(.68, .88, smooth(0, 1, f) * .5 + f * .5)]); }
    // Run backwards, the same shape sinks, flows out and turns the opposite way.
    const pts = raw.map(([r, a, z]) => { const q = sign * a; return [Math.cos(q) * r, Math.sin(q) * r, z]; }); if (!low) pts.reverse();
    const len = [0]; for (let i = 1; i < pts.length; i++) len.push(len[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1], (pts[i][2] - pts[i - 1][2]) * 3.2));
    const out = []; let n = 1; for (let i = 0; i <= STEPS; i++) { const d = len.at(-1) * i / STEPS; while (n < len.length - 1 && len[n] < d) n++; const f = (d - len[n - 1]) / (len[n] - len[n - 1]); out.push(pts[n].map((v, q) => lerp(pts[n - 1][q], v, f))); } return out;
  }
  const STEPS = 150; let arms = {};
  function shape() { const s = map.sign; arms = { L: [0, 1, 2, 3].map(i => journey('L', s, i * TAU / 4)), H: [0, 1, 2, 3].map(i => journey('H', s, i * TAU / 4 + .5)) }; }
  // Ribbons: a faint track with air running along it. `part` picks ground, back or front pieces.
  function ribbons(c, s, m, part, v, dark) {
    const color = dark ? mix(C[s.type === 'L' ? 'low' : 'high'], [255, 255, 255], .3) : C[s.type === 'L' ? 'low' : 'high'], sy = Math.sin(yaw * view), cy = Math.cos(yaw * view), halo = dark ? 'rgba(12,30,36,.5)' : 'rgba(255,254,251,.75)';
    const kind = p => (p[2] < .06 ? 'ground' : p[0] * sy + p[1] * cy > 0 ? 'back' : 'front'), dim = part === 'back' ? .62 : 1;
    c.save(); c.lineCap = 'round'; c.lineJoin = 'round';
    arms[s.type].forEach((arm, n) => {
      const q = arm.map(p => map.screen(s.x + p[0] * s.r, s.y + p[1] * s.r, p[2], m)), mine = arm.map(p => kind(p) === part), edge = i => Math.min(1, i / 14, (STEPS - i) / 14);
      c.strokeStyle = css(color); c.lineWidth = 2 * u; c.globalAlpha = .3 * v * dim; c.beginPath(); for (let i = 1; i <= STEPS; i++) if (mine[i]) { c.moveTo(...q[i - 1]); c.lineTo(...q[i]); } c.stroke();
      for (let k = 0; k < 3; k++) {
        const head = ((t * .085 + k / 3 + [0, .19, .07, .26][n]) % 1) * STEPS, tail = 15, at = d => { const i = Math.min(STEPS - 1, Math.floor(d)), f = d - i; return [lerp(q[i][0], q[i + 1][0], f), lerp(q[i][1], q[i + 1][1], f)]; }, fade = edge(head) * v * dim;
        for (const pass of [0, 1]) for (let i = 0; i < tail; i += 3) { const a = head - tail + i, b = a + 3; if (a < 0 || !mine[Math.min(STEPS, Math.round(b))]) continue; const f = (i + 3) / tail; c.globalAlpha = fade * f * (pass ? 1 : .8); c.strokeStyle = pass ? css(color) : halo; c.lineWidth = (pass ? 4.6 : 7.6) * u * (.35 + .65 * f); c.beginPath(); c.moveTo(...at(a)); c.lineTo(...at(a + 1)); c.lineTo(...at(a + 2)); c.lineTo(...at(b)); c.stroke(); }
        if (mine[Math.min(STEPS, Math.round(head))] && head > 3) { const a = at(Math.max(0, head - 1.5)), b = at(head), g = Math.atan2(b[1] - a[1], b[0] - a[0]), z = 13 * u; c.globalAlpha = fade; c.save(); c.translate(...b); c.rotate(g); c.beginPath(); c.moveTo(z * .85, 0); c.lineTo(-z * .35, z * .62); c.lineTo(-z * .35, -z * .62); c.closePath(); c.strokeStyle = halo; c.lineWidth = 3 * u; c.stroke(); c.fillStyle = css(color); c.fill(); c.restore(); }
      }
    });
    c.restore();
  }
  function reset() { map.hemi = app.hemi; map.set(setups[app.hemi]); shape(); probe = null; if (W) { camera(); fit(); streaks.fill(); } mount(); }
  function fit() { const top = map.cover(W, H, 1.02); streaks.box = [-W / 2 / top, -H / 2 / top, W / 2 / top, H / 2 / top]; }
  function mount() { app.overlay.replaceChildren(); handles = map.systems.map(s => LS.handle(app, map, s, { limit: limits, change: () => { probe = null; } })); app.overlay.append(...handles); }
  // Cloud bands trail behind the inflowing air, so the arms wind the right way in each hemisphere.
  function clouds(c, alpha) {
    const s = low(), k = map.scale, turn = map.sign * t * .16, w = LS.puffSprites.white(), g = LS.puffSprites.dark(), m = map.matrix(), flat = lerp(1, .74, view);
    c.save(); const list = spiral.map(p => { const a = p.arm + turn - map.sign * p.r * 3, d = (.1 + p.r * 1.3) * s.r; return { q: map.screen(s.x + Math.cos(a) * d, s.y + Math.sin(a) * d, .64 + p.h * .07, m), size: p.size * s.r * k * (1.15 - p.r * .45), f: 1 - p.r * .45 }; }).sort((a, b) => a.q[1] - b.q[1]);
    for (const p of list) { c.globalAlpha = alpha * .34 * p.f * lerp(.35, 1, view); c.drawImage(g, p.q[0] - p.size * 1.08, p.q[1] - p.size * flat * .82, p.size * 2.16, p.size * 2.16 * flat); }
    for (const p of list) { c.globalAlpha = alpha * .82 * p.f; c.drawImage(w, p.q[0] - p.size, p.q[1] - p.size * flat, p.size * 2, p.size * 2 * flat); } c.restore();
  }
  // The curled fingers follow the ring, whose near side is drawn in front of the hand.
  function hand(up, right) {
    const cy = up ? 71 : 53, d = up === right ? 1 : -1, near = `M${60 - 50 * d} ${cy + 3}A51 17 0 0 ${d > 0 ? 0 : 1} ${60 + 40 * d} ${cy + 11}`;
    return `<svg viewBox="0 0 120 124" aria-hidden="true"><path class="turn far" d="M${60 - 50 * d} ${cy + 3}A51 17 0 0 ${d > 0 ? 1 : 0} ${60 + 50 * d} ${cy - 3}"/><g transform="${up ? '' : 'rotate(180 60 62) '}${right ? '' : 'translate(120 0) scale(-1 1)'}"><path class="sleeve" d="M92 47h24v36H92z"/><path class="skin" d="M52 46C49 34 51 22 55 13c4-9 17-7 17 4 0 9 3 17 12 26h6c6 0 8 3 8 8v28c0 6-3 9-9 9H52c-9 0-14-5-14-13V58c0-7 6-12 14-12z"/>${[0, 1, 2, 3].map(i => `<rect class="skin" x="${30 + (i === 3 ? 3 : 0)}" y="${43 + i * 11.6}" width="${42 - (i === 3 ? 6 : 0)}" height="12.4" rx="6.2"/>`).join('')}</g><path class="turn halo" d="${near}"/><path class="turn" d="${near}"/><path class="turn-head" transform="translate(${60 + 40 * d} ${cy + 11}) scale(${d} 1) rotate(-20)" d="M12 0-5-9V9z"/></svg>`;
  }
  const hint = () => { tip.textContent = goal ? 'Dra H og L for å flytte trykksystemene. Dra i kartet for å snu det.' : 'Dra H og L for å flytte trykksystemene. Klikk på kartet for å måle vinden der.'; };
  function facts() { const n = app.hemi === 'north', w = ['mot klokka', 'med klokka']; return `<div class="pair"><div class="L"><h3>Lavtrykk</h3>${hand(true, n)}<p>Lufta stiger.<br>Vinden går <b>${w[n ? 0 : 1]}</b>, inn mot sentrum.</p></div><div class="H"><h3>Høytrykk</h3>${hand(false, n)}<p>Lufta synker.<br>Vinden går <b>${w[n ? 1 : 0]}</b>, ut fra sentrum.</p></div></div><p class="rule"><b>${n ? 'Høyrehåndsregel' : 'Venstrehåndsregel'}:</b> Tommelen viser om lufta stiger eller synker. Fingrene viser hvilken vei vinden går.</p>`; }
  return {
    id: 'trykksystemer', tab: 'Lavtrykk og høytrykk', title: 'Lavtrykk og høytrykk',
    init(a) { app = a; map = new LS.WeatherMap(); const r = random(8); spiral = Array.from({ length: 112 }, (_, i) => { const f = Math.pow(r(), .75); return { arm: (i % 2) * Math.PI + (r() - .5) * (1.1 - f * .5), r: f, size: .27 + r() * .16, h: r() - .5 }; }); drops = Array.from({ length: 80 }, () => ({ a: r() * TAU, d: Math.sqrt(r()), f: r(), v: .7 + r() * .5 })); },
    panel(el) {
      panel = LS.el('div', { html: facts() });
      el.append(LS.segment('Synsvinkel', [['1', 'Skrått fra siden'], ['0', 'Rett ovenfra']], String(goal), v => { goal = Number(v); probe = null; hint(); app.wake(); }), app.hemisphere(() => { panel.innerHTML = facts(); reset(); }), panel, tip = LS.el('p', { class: 'takeaway' })); hint();
    },
    enter() { t = 0; view = goal; for (const k in setups) Object.assign(setups[k][0], k === 'north' ? { x: -640, y: -430 } : { x: 760, y: -720 }), Object.assign(setups[k][1], k === 'north' ? { x: 930, y: 60 } : { x: -760, y: -60 }); reset(); },
    leave() { app.overlay.replaceChildren(); },
    resize(w, h) { W = w; H = h; u = app.u; if (!map.systems.length) { map.hemi = app.hemi; map.set(setups[app.hemi]); shape(); } camera(); streaks = new LS.Streaks(map, Math.round(clamp(W * H / 800, 260, 700))); fit(); streaks.fill(); },
    update(dt) {
      t += dt; if (Math.abs(view - goal) > .001) { view += Math.sign(goal - view) * Math.min(Math.abs(goal - view), dt / 1.5); } else view = goal; camera();
      streaks.update(dt);
    },
    draw(c) {
      const dark = app.dark, v = smooth(0, 1, view), g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, dark ? '#132a36' : '#a9d0e4'); g.addColorStop(1, dark ? '#1d3a42' : '#f1f6f2'); c.fillStyle = g; c.fillRect(0, 0, W, H);
      map.avoid = map.systems.map(s => [...map.screen(s.x, s.y), 40 * u]); map.drawMap(c, { dark, slab: v, u }); map.drawIsobars(c, { dark, u, alpha: lerp(1, .6, v), labels: view < .35, bounds: [0, 0, W, H] });
      const m = map.matrix(), L = low(), Hi = high(), wide = 8 * u;
      c.save(); c.beginPath(); map.clip.forEach((p, i) => (i ? c.lineTo(...p) : c.moveTo(...p))); c.clip(); streaks.draw(c, { dark, u: u * lerp(1, .75, v), alpha: lerp(1, .42, v) }); c.restore();
      if (view > .02) {
        const sh = map.screen(L.x, L.y, 0, m), rr = L.r * 1.5 * map.scale; c.globalAlpha = .22 * v; c.drawImage(LS.puffSprites.dark(), sh[0] - rr, sh[1] - rr * .52, rr * 2, rr * 1.04); c.globalAlpha = 1;
        const P = (s, z, dx = 0) => map.screen(s.x + dx, s.y, z, m), between = (f, z) => map.screen(lerp(L.x, Hi.x, f), lerp(L.y, Hi.y, f), z, m), order = [L, Hi].sort((a, b) => P(a, 0)[1] - P(b, 0)[1]);
        for (const s of order) ribbons(c, s, m, 'ground', v, dark);
        for (const s of order) {
          ribbons(c, s, m, 'back', v, dark);
          if (s === L) { c.save(); c.globalAlpha = .75 * v; c.strokeStyle = dark ? '#9fd0ee' : '#3f83b0'; c.lineWidth = 1.4 * u; c.beginPath(); for (const d of drops) { const f = (d.f + t * d.v) % 1, x = L.x + Math.cos(d.a) * d.d * L.r * .7, y = L.y + Math.sin(d.a) * d.d * L.r * .7, a = map.screen(x, y, .62 * (1 - f), m), b = map.screen(x, y, .62 * (1 - f) - .04, m); c.moveTo(...a); c.lineTo(...b); } c.stroke(); c.restore(); clouds(c, v); }
          ribbons(c, s, m, 'front', v, dark);
        }
        LS.arrow(c, LS.curve([between(.27, .93), between(.5, 1.03), between(.73, .95)]), { color: dark ? '#cfe0e4' : '#546f7b', width: wide * .75, alpha: v });
        const s = 13.5 * u, b = [6, 6, W - 6, H - 6], out = q => q.r * .46 * map.scale, a = P(L, .3), d = P(Hi, .42), e = P(L, .9), k = P(Hi, 1); LS.pill(c, 'Lufta stiger', a[0] + out(L) + 8 * u, a[1], { size: s, align: 'left', alpha: v, bounds: b }); LS.pill(c, 'Lufta synker', d[0] + out(Hi) + 8 * u, d[1], { size: s, align: 'left', alpha: v, bounds: b }); LS.pill(c, 'Skyer og nedbør', e[0] - L.r * .5 * map.scale, e[1] - 16 * u, { size: s, alpha: v, bounds: b }); LS.pill(c, 'Klarvær', k[0] + Hi.r * .5 * map.scale, k[1], { size: s, alpha: v, bounds: b });
      }
      if (view < .6) { clouds(c, (1 - v) * .42); }
      for (const h of handles) h.place();
      if (probe && view < .1) { const [a, b] = map.wind(...probe), m0 = Math.hypot(a, b), p = map.screen(...probe, 0, m), k = (34 + m0 * 3.2) * u, q = [p[0] + a / m0 * k, p[1] - b / m0 * k]; LS.arrow(c, [p, q], { color: css(C.green), width: 6 * u }); c.fillStyle = '#ffd061'; c.strokeStyle = '#173c36'; c.lineWidth = 2 * u; c.beginPath(); c.arc(...p, 6 * u, 0, TAU); c.fill(); c.stroke(); LS.pill(c, `${Math.round(m0)} m/s fra ${LS.direction(map.bearing(...probe, -a, -b))}`, p[0], p[1] + (b > 0 ? 24 : -24) * u, { size: 13.5 * u, bounds: [6, 6, W - 6, H - 6] }); }
    },
    pointer(type, x, y) {
      if (view > .5) { app.cursor(drag ? 'grabbing' : 'grab'); if (type === 'down') { drag = [x, y, yaw, tilt]; return true; } if (type === 'move' && drag) { yaw = clamp(drag[2] + (x - drag[0]) * -.005, -1, 1); tilt = clamp(drag[3] - (y - drag[1]) * .004, .7, 1.25); app.wake(); } if (type === 'up') drag = null; return Boolean(drag); }
      app.cursor('crosshair'); if (type === 'down' || (type === 'move' && drag)) { drag = [x, y, yaw, tilt]; probe = map.ground(x, y); app.wake(); return true; } if (type === 'up') drag = null; return false;
    },
    describe: () => `${goal ? 'Skrå visning' : 'Værkart ovenfra'} av et lavtrykk og et høytrykk på ${app.hemi === 'north' ? 'nordlige' : 'sørlige'} halvkule. Rundt lavtrykket går vinden ${app.hemi === 'north' ? 'mot' : 'med'} klokka og inn mot sentrum. Rundt høytrykket går den ${app.hemi === 'north' ? 'med' : 'mot'} klokka og ut fra sentrum.`,
    probe: () => ({ arms, view, hemi: map.hemi, systems: map.systems.map(s => ({ ...s })), map, probe })
  };
})());
