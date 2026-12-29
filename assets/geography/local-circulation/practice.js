/* 7 · Practice on generated weather maps. The answer always comes from the same pressure
   field that draws the isobars and the wind. */
LS.scenes.push((() => {
  const { TAU, clamp, lerp, smooth, ease, css, C } = LS, D = Math.PI / 180;
  let app, W, H, u, map, streaks, task = null, bag = [], recent = [], body, angle = 0, checked = false, reveal = 0, knob = null, handles = [], tally = { right: 0, total: 0 }, first = true, rnd = Math.random;
  const pick = list => list[Math.floor(rnd() * list.length)], between = (a, b) => a + rnd() * (b - a);
  const half = () => { const k = map.cover(W, H, 1.02); return [W / 2 / k, H / 2 / k]; };
  function setHemi(hemi) { map.hemi = hemi; map.half = LS.WeatherMap.size[hemi].map(v => v / 2); }
  function places(margin = 330) { const [w, h] = half(); return Object.entries(LS.WeatherMap.places[map.hemi]).filter(([, [x, y]]) => Math.abs(x) < w - margin && Math.abs(y) < h - margin); }
  const fresh = list => { const l = list.filter(([n]) => !recent.includes(n)); return pick(l.length ? l : list); };
  const spot = (margin = 380) => { const [w, h] = half(); return [between(-w + margin, w - margin), between(-h + margin, h - margin)]; };
  const L = (x, y) => ({ type: 'L', x, y, a: -between(28, 38), r: between(430, 540) }), Hi = (x, y) => ({ type: 'H', x, y, a: between(15, 23), r: between(480, 600) });
  const speed = p => Math.hypot(...map.wind(...p)), dist = (s, p) => Math.hypot(s.x - p[0], s.y - p[1]);
  const from = p => { const [a, b] = map.wind(...p); return map.bearing(...p, -a, -b); };
  function weather(ok) { for (let i = 0; i < 900; i++) { const l = L(...spot()), h = Hi(...spot()); if (Math.hypot(l.x - h.x, l.y - h.y) < 1150) continue; map.systems = [l, h]; if (ok()) { map.contour(); return true; } } return false; }
  const rule = () => `På ${map.hemi === 'north' ? 'nordlige' : 'sørlige'} halvkule går vinden ${map.hemi === 'north' ? 'mot' : 'med'} klokka rundt lavtrykk og ${map.hemi === 'north' ? 'med' : 'mot'} klokka rundt høytrykk.`;
  const clear = p => map.systems.every(s => dist(s, p) > 520);
  const at = name => (name === 'Færøyene' ? 'på ' : 'i ') + name;
  const makers = {
    direction() { const [name, p] = fresh(places()); if (!weather(() => clear(p) && speed(p) > 8)) return null; return { name, p, text: `Hvilken vei blåser vinden ${at(name)}? Drei pila.` }; },
    move() {
      const [name, p] = fresh(places()), h = Hi(...spot()); let l = null;
      for (let i = 0; i < 600 && !l; i++) { const q = L(...spot()); map.systems = [q, h]; if (Math.hypot(q.x - h.x, q.y - h.y) > 1150 && clear(p) && speed(p) > 9) l = q; } if (!l) return null;
      const wanted = LS.direction(from(p)), solution = [l.x, l.y], centre = ['nord', 'nordøst', 'øst', 'sørøst', 'sør', 'sørvest', 'vest', 'nordvest'].indexOf(wanted) * 45;
      for (let i = 0; i < 600; i++) { [l.x, l.y] = spot(); if (dist(l, p) > 500 && Math.hypot(l.x - h.x, l.y - h.y) > 900 && Math.abs(LS.angleDiff(from(p), centre)) > 75) { map.contour(); return { name, p, wanted, centre, solution, text: `Flytt lavtrykket slik at vinden blåser fra ${wanted} ${at(name)}.` }; } } return null;
    },
    strength() { const list = places(); let a, b; const ok = weather(() => { a = fresh(list); b = pick(list); if (Math.hypot(a[1][0] - b[1][0], a[1][1] - b[1][1]) < 500 || !clear(a[1]) || !clear(b[1])) return false; const x = speed(a[1]), y = speed(b[1]); return Math.max(x, y) > 11 && Math.max(x, y) / Math.min(x, y) > 2.1; }); if (!ok) return null; const best = speed(a[1]) > speed(b[1]) ? a[0] : b[0]; return { name: a[0], marks: [a, b], options: rnd() < .5 ? [a[0], b[0]] : [b[0], a[0]], answer: best, text: `Hvor blåser det sterkest, ${at(a[0])} eller ${at(b[0]).replace(/^i /, a[0] === 'Færøyene' ? 'i ' : '')}?`, why: `Isobarene ligger tettest ved ${best}. Da er trykkforskjellen størst der, og vinden sterkest.` }; },
    weather() { const [name, p] = fresh(places()), wantLow = rnd() < .5; const near = weather(() => { const s = map.systems[wantLow ? 0 : 1]; s.x = p[0] + between(-150, 150); s.y = p[1] + (rnd() < .5 ? -1 : 1) * between(170, 240); return Math.hypot(map.systems[0].x - map.systems[1].x, map.systems[0].y - map.systems[1].y) > 1200; }); if (!near) return null; const answer = wantLow ? 'Skyer og nedbør' : 'Klarvær og svak vind'; return { name, marks: [[name, p]], options: ['Skyer og nedbør', 'Klarvær og svak vind'].sort(() => rnd() - .5), answer, text: `Hva slags vær er mest sannsynlig ${at(name)}?`, why: wantLow ? `${name} ligger ved et lavtrykk. Der stiger lufta, avkjøles og danner skyer.` : `${name} ligger ved et høytrykk. Der synker lufta, og skyene løses opp.` }; },
    cyclone() { const want = pick(['nordlige', 'sørlige']), order = rnd() < .5 ? ['north', 'south'] : ['south', 'north']; return { name: 'syklon', photos: order, answer: want === 'nordlige' ? 'north' : 'south', text: `Tropiske sykloner er kraftige lavtrykk. Hvilken av disse er på den ${want} halvkule?`, why: 'Hernan (2002) lå ved Mexico og roterte mot klokka. Larry (2006) lå ved Australia og roterte med klokka.' }; }
  };
  function next() {
    checked = false; reveal = 0; angle = 0; let made = null, kind;
    for (let i = 0; i < 30 && !made; i++) {
      if (!bag.length) { bag = ['direction', 'move', 'direction', 'strength', 'southern', 'cyclone', 'direction', 'move', 'weather', 'southern'].map(k => [first ? 0 : rnd(), k]).sort((a, b) => a[0] - b[0]).map(v => v[1]); first = false; if (task && bag[0] === task.kind) bag.push(bag.shift()); }
      kind = bag.shift(); setHemi(kind === 'southern' ? 'south' : 'north'); made = makers[kind === 'southern' ? 'direction' : kind]();
    }
    task = { kind: kind === 'southern' ? 'direction' : kind, ...made }; recent.push(task.name); if (recent.length > (map.hemi === 'south' ? 3 : 6)) recent.shift();
    if (task.kind === 'direction') { const a = from(task.p); do { angle = Math.floor(rnd() * 8) * 45; } while (Math.abs(LS.angleDiff(angle, a + 180)) < 60); }
    camera(); streaks.map = map; fit(); streaks.fill(); mount(); render(); app.wake(); app.announce();
  }
  function camera() { map.scale = map.cover(W, H, 1.02); map.ox = W / 2; map.oy = H / 2; map.yaw = map.tilt = map.cx = map.cy = 0; }
  function fit() { const [w, h] = half(); streaks.box = [-w, -h, w, h]; }
  const limit = () => { const [w, h] = half(); return [-w + 220, -h + 220, w - 220, h - 220]; };
  function mount() {
    app.overlay.replaceChildren(); knob = null; handles = [];
    if (task.kind === 'direction') {
      knob = LS.el('div', { class: 'knob', role: 'slider', tabindex: 0, 'aria-label': `Vindretning ${at(task.name)}`, 'aria-valuemin': 0, 'aria-valuemax': 359, html: '<svg viewBox="-70 -70 140 140"><circle class="ring" r="58"/><g class="north"><text y="-53" text-anchor="middle">N</text></g><g class="needle"><path class="halo" d="M0 36V-20"/><path class="halo-head" d="M0-47 19-13H-19z"/><path class="line" d="M0 36V-20"/><path class="head" d="M0-43 14.500-16H-14.500z"/></g><circle class="pin" r="7"/></svg>' });
      const turn = e => { const b = knob.getBoundingClientRect(), x = e.clientX - b.left - b.width / 2, y = e.clientY - b.top - b.height / 2; if (Math.hypot(x, y) < 8) return; setAngle(Math.atan2(x, -y) / D); };
      knob.addEventListener('pointerdown', e => { if (checked) return; e.preventDefault(); knob.focus({ preventScroll: true }); knob.setPointerCapture(e.pointerId); knob.classList.add('held'); turn(e); });
      knob.addEventListener('pointermove', e => { if (knob.hasPointerCapture(e.pointerId) && !checked) turn(e); }); knob.addEventListener('pointerup', () => knob.classList.remove('held'));
      knob.addEventListener('keydown', e => { const d = { ArrowLeft: -15, ArrowDown: -15, ArrowRight: 15, ArrowUp: 15 }[e.key]; if (!d || checked) return; e.preventDefault(); e.stopPropagation(); setAngle(angle + d); }); app.overlay.append(knob); setAngle(angle);
    }
    if (task.kind === 'move') { handles = map.systems.filter(s => s.type === 'L').map(s => LS.handle(app, map, s, { limit, change: () => { if (checked) judgeMove(); } })); app.overlay.append(...handles); }
    if (task.photos) { const row = LS.el('div', { class: 'photos' }); for (const k of task.photos) row.append(LS.el('button', { type: 'button', 'data-photo': k, 'aria-label': 'Velg bilde ' + (row.children.length + 1), onclick: () => choose(k) }, LS.el('img', { src: LS.images['cyclone-' + k]?.src, alt: 'Satellittbilde av en tropisk syklon' }), LS.el('span', { hidden: true }, k === 'north' ? 'Hernan, Mexico: nordlige halvkule' : 'Larry, Australia: sørlige halvkule'))); app.overlay.append(row); }
  }
  // Knob angle: degrees clockwise from straight up on the screen, towards which the wind blows.
  function setAngle(a) { angle = ((a % 360) + 360) % 360; if (!knob) return; knob.querySelector('.needle').setAttribute('transform', `rotate(${angle})`); knob.querySelector('.north').setAttribute('transform', `rotate(${map.northAt(...task.p)})`); const to = angle - map.northAt(...task.p); knob.setAttribute('aria-valuenow', Math.round(angle)); knob.setAttribute('aria-valuetext', 'Mot ' + LS.direction(to)); }
  // The true direction is drawn as a second needle on top of the learner's own.
  function showTruth(deg) { const n = knob.querySelector('.needle').cloneNode(true); n.classList.add('truth'); n.classList.remove('needle'); n.setAttribute('transform', `rotate(${deg})`); knob.querySelector('.pin').before(n); }
  function result(ok, html) { if (!checked) { tally.total++; if (ok) tally.right++; } checked = true; const f = body.querySelector('.feedback'); f.className = 'feedback ' + (ok ? 'ok' : 'no'); f.innerHTML = `<b>${ok ? 'Riktig.' : 'Ikke helt.'}</b> ${html}`; body.querySelector('.check').hidden = task.kind !== 'move' || ok; body.querySelector('.check').textContent = 'Sjekk igjen'; body.querySelector('.tally').textContent = `${tally.right} av ${tally.total} riktige`; const n = body.querySelector('.again'); n.hidden = false; app.wake(); }
  function judge() {
    if (task.kind === 'direction') { const [a, b] = map.wind(...task.p), real = LS.bearing(a, b), off = Math.abs(LS.angleDiff(angle, real)), ok = off <= 38; result(ok, `${ok ? '' : off > 140 ? 'Pila peker motsatt vei. ' : ''}Det blåser fra ${LS.direction(from(task.p))} ${at(task.name)}. ${rule()}`); showTruth(real); knob.setAttribute('aria-disabled', 'true'); body.querySelector('.again').focus({ preventScroll: true }); }
    if (task.kind === 'move') judgeMove(true);
  }
  function judgeMove(press) { const f = from(task.p), ok = Math.abs(LS.angleDiff(f, task.centre)) <= 30 && speed(task.p) >= 5; if (!press && !ok) { body.querySelector('.check').hidden = false; return; } if (ok && !press && body.querySelector('.feedback').classList.contains('ok')) return; result(ok, speed(task.p) < 5 ? `Vinden er for svak ${at(task.name)}. Flytt lavtrykket nærmere.` : ok ? `Nå blåser det fra ${task.wanted} ${at(task.name)}. ${rule()}` : `Nå blåser det fra ${LS.direction(f)} ${at(task.name)}. Flytt lavtrykket og se hvordan vinden endrer seg.`); }
  function choose(v) { if (checked) return; const ok = v === task.answer; result(ok, task.why); body.querySelectorAll('.options button').forEach(b => { b.disabled = true; if (b.textContent === task.answer) b.classList.add('right'); else if (b.textContent === v) b.classList.add('wrong'); }); app.overlay.querySelectorAll('.photos button').forEach(b => { b.querySelector('span').hidden = false; b.classList.toggle('right', b.dataset.photo === task.answer); b.classList.toggle('wrong', b.dataset.photo === v && !ok); }); body.querySelector('.again').focus({ preventScroll: true }); }
  function render() {
    if (!body || !task) return; body.replaceChildren(LS.el('p', { class: 'question' }, task.text));
    if (task.options) body.append(LS.el('div', { class: 'options' }, ...task.options.map(o => LS.el('button', { type: 'button', onclick: () => choose(o) }, o))));
    body.append(LS.el('button', { type: 'button', class: 'check', hidden: Boolean(task.options || task.photos), onclick: judge }, 'Sjekk'), LS.el('div', { class: 'feedback', role: 'status' }), LS.el('button', { type: 'button', class: 'again', hidden: true, onclick: next }, 'Neste oppgave'), LS.el('p', { class: 'tally' }, tally.total ? `${tally.right} av ${tally.total} riktige` : ''));
  }
  return {
    id: 'vaerkart', tab: 'Øv på værkart', title: 'Øv på værkart',
    init(a) { app = a; map = new LS.WeatherMap(); },
    panel(el) { body = LS.el('div', { class: 'practice' }); el.append(body); render(); },
    enter() { if (!task) next(); else { mount(); if (checked) next(); } },
    leave() { app.overlay.replaceChildren(); },
    resize(w, h) { W = w; H = h; u = app.u; setHemi(map.hemi); camera(); streaks = new LS.Streaks(map, Math.round(clamp(W * H / 800, 240, 700)), 5); fit(); streaks.fill(); },
    update(dt) { reveal = ease(reveal, checked && !task?.photos ? 1 : 0, 4, dt); if (reveal > .02) streaks.update(dt); },
    draw(c) {
      const dark = app.dark; if (!task || task.photos) { c.fillStyle = dark ? '#14262b' : '#dfe9e6'; c.fillRect(0, 0, W, H); return; }
      const marks = task.marks || [[task.name, task.p]]; map.avoid = [...map.systems.map(s => [...map.screen(s.x, s.y), 38 * u]), ...marks.map(([, p]) => [...map.screen(...p), task.kind === 'direction' ? 74 * u : 34 * u])];
      map.drawMap(c, { dark, u }); map.drawIsobars(c, { dark, u, bounds: [0, 0, W, H] }); if (reveal > .02) streaks.draw(c, { dark, u, alpha: reveal });
      const m = map.matrix(); for (const s of map.systems) if (!(task.kind === 'move' && s.type === 'L')) LS.letter(c, s.type, ...map.screen(s.x, s.y, 0, m), 46 * u);
      for (const [name, p] of marks) {
        const q = map.screen(...p, 0, m), size = 14 * u, b = [6, 6, W - 6, H - 6];
        if (reveal > .02 && task.kind !== 'direction') { const [a, d] = map.wind(...p), v = Math.hypot(a, d), k = (30 + v * 3) * u; LS.arrow(c, [q, [q[0] + a / v * k, q[1] - d / v * k]], { color: css(C.green), width: 6.5 * u, reveal, alpha: 1 }); }
        c.fillStyle = '#ffd061'; c.strokeStyle = '#173c36'; c.lineWidth = 2.2 * u; c.beginPath(); c.arc(...q, 7 * u, 0, TAU); c.fill(); c.stroke();
        const low = q[1] > H - 105 * u, down = map.wind(...p)[1] < 0 && reveal > .02; LS.pill(c, name, q[0], q[1] + (task.kind === 'direction' ? (low ? -80 : 80) : down ? -26 : 26) * u, { size, bounds: b });
      }
      if (knob) { const q = map.screen(...task.p, 0, m); knob.style.transform = `translate(${q[0]}px,${q[1]}px) translate(-50%,-50%)`; knob.style.setProperty('--size', 140 * u + 'px'); } for (const h of handles) h.place();
    },
    describe: () => task?.photos ? 'To satellittbilder av tropiske sykloner.' : task ? `Værkart med isobarer, ett lavtrykk og ett høytrykk. ${task.text}` : '',
    seed(v) { rnd = LS.random(v); bag = []; recent = []; first = true; tally = { right: 0, total: 0 }; next(); },
    only(kind) { bag = [kind]; next(); },
    probe: () => ({ task, angle, checked, map, tally: { ...tally }, truth: task?.p && LS.bearing(...map.wind(...task.p)), from: task?.p && from(task.p) }), setAngle
  };
})());
