// To like lange armer. Den ytre snurrer `ratio` ganger så fort som den indre.
// Etter n runder er spissen i z(n) = e^(2πi·n) + e^(2πi·ratio·n + iφ).
// Kurven lagres ikke. Den regnes ut på nytt for utsnittet som vises, i dobbel
// presisjon, og tåler derfor å bli forstørret flere millioner ganger.
function createPiSpirograph(canvas) {
  const context = canvas.getContext('2d', {alpha:false});
  const layer = document.createElement('canvas');
  const ink = layer.getContext('2d');
  const TAU = Math.PI * 2;
  // Med denne vinkelen mellom armene ligger naborundene lengst fra hverandre
  // akkurat ved startpunktet. Da er det lett å se om kurven traff.
  const bend = Math.acos(-1 / Math.PI);
  const tilt = -bend / 2 - .62;
  const c0 = Math.cos(tilt), s0 = Math.sin(tilt), c1 = Math.cos(bend + tilt), s1 = Math.sin(bend + tilt);
  // Så mange runder går det før π-kurven ligger nesten oppå seg selv (355/113).
  const PERIOD = 113;
  const PERIOD_GAP = 6.03e-5;
  const PAPER = '#10131b';
  const RAMP = [[184,132,255],[124,140,255],[84,176,255],[98,220,224],[168,232,176],[246,212,132],[255,160,128],[240,126,178]];
  const camera = {x:0, y:0, scale:1};
  const clamp = (value, low, high) => Math.max(low, Math.min(high, value));

  let ratio = {value:Math.PI, p:0, q:0};
  let width = 0, height = 0, dpr = 1, turn = 0;
  let drawnTurns = 0, drawnKey = '';

  // Hele runder tas ut før vinkelen regnes ut, så en brøk lukker seg nøyaktig.
  function wholeTurns(k) {
    return ratio.q ? (ratio.p * k % ratio.q) / ratio.q : (ratio.value * k) % 1;
  }
  function pose(n) {
    const k = Math.floor(n + 1e-12), part = n - k;
    const a = part * TAU, b = (wholeTurns(k) + ratio.value * part) * TAU;
    const jointX = Math.cos(a) * c0 - Math.sin(a) * s0, jointY = -(Math.sin(a) * c0 + Math.cos(a) * s0);
    return {jointX, jointY,
      x: jointX + Math.cos(b) * c1 - Math.sin(b) * s1,
      y: jointY - (Math.sin(b) * c1 + Math.cos(b) * s1)};
  }
  const start = pose(0);
  const fit = () => Math.max(1, Math.min(width, height) / 2 / 2.09);
  const project = point => [(point.x - camera.x) * camera.scale + width / 2, (point.y - camera.y) * camera.scale + height / 2];

  function color(k) {
    const span = ratio.q || PERIOD;
    const t = (k % span) / span * (RAMP.length - 1), i = Math.floor(t);
    return RAMP[i].map((v, c) => Math.round(v + (RAMP[i + 1][c] - v) * (t - i))).join();
  }

  // Tegn runde k mellom to brøkdeler av runden. Biter utenfor utsnittet hoppes
  // over, og synlige biter deles til de er glatte på skjermen.
  function trace(path, k, from, to) {
    const base = wholeTurns(k), rate = ratio.value, scale = camera.scale;
    const sagRate = (1 + rate * rate) * TAU * TAU / 8 * scale;
    const left = width / 2 - camera.x * scale, top = height / 2 - camera.y * scale;
    let open = false;
    function pixel(f) {
      const a = f * TAU, b = (base + rate * f) * TAU;
      const ca = Math.cos(a), sa = Math.sin(a), cb = Math.cos(b), sb = Math.sin(b);
      return [(ca * c0 - sa * s0 + cb * c1 - sb * s1 - camera.x) * scale + width / 2,
        (-(sa * c0 + ca * s0) - (sb * c1 + cb * s1) - camera.y) * scale + height / 2];
    }
    function piece(a, pa, b, pb) {
      const sag = sagRate * (b - a) * (b - a);
      const x = (pa[0] + pb[0]) / 2, y = (pa[1] + pb[1]) / 2;
      const reach = Math.hypot(pb[0] - pa[0], pb[1] - pa[1]) / 2 + sag + 3;
      if (x + reach < 0 || x - reach > width || y + reach < 0 || y - reach > height) { open = false; return; }
      if (sag < .16) {
        if (!open) { path.moveTo(pa[0], pa[1]); open = true; }
        path.lineTo(pb[0], pb[1]);
        return;
      }
      const middle = (a + b) / 2, point = pixel(middle);
      piece(a, pa, middle, point);
      piece(middle, point, b, pb);
    }
    const parts = Math.max(1, Math.ceil((to - from) * 20));
    let f = from, p = pixel(from);
    for (let i = 1; i <= parts; i++) {
      const next = from + (to - from) * i / parts, point = pixel(next);
      piece(f, p, next, point);
      f = next; p = point;
    }
  }
  function strokeTurn(target, k, from, to, lineWidth, alpha) {
    const path = new Path2D();
    trace(path, k, from, to);
    target.strokeStyle = 'rgba(' + color(k) + ',' + alpha + ')';
    target.lineWidth = lineWidth;
    target.stroke(path);
  }

  function resize() {
    const w = canvas.clientWidth, h = canvas.clientHeight, density = Math.min(2, window.devicePixelRatio || 1);
    if (!w || !h) return false;
    if (w === width && h === height && density === dpr) return true;
    const zoom = width ? camera.scale / fit() : 1;
    width = w; height = h; dpr = density;
    for (const target of [canvas, layer]) {
      target.width = Math.round(w * dpr);
      target.height = Math.round(h * dpr);
    }
    camera.scale = fit() * zoom;
    drawnKey = '';
    return true;
  }

  function draw({arms = 1, goal = 0, miss = ''} = {}) {
    if (!resize()) return;
    const whole = Math.floor(turn + 1e-9), part = Math.max(0, turn - whole);
    // Runder som havner oppå de forrige tegnes først når forstørrelsen skiller dem.
    const limit = ratio.q || (camera.scale * PERIOD_GAP < .3 ? PERIOD : Infinity);
    const count = Math.min(whole, limit);
    // Strekene er kraftige i starten og tynnere når nettet blir tett.
    const crowded = clamp(Math.log(Math.max(1, turn) / 5) / Math.log(22), 0, 1);
    const spread = clamp(Math.log2(camera.scale / fit()) / 5, 0, 1);
    const fine = Math.round(crowded * (1 - spread) * 20) / 20;
    const lineWidth = 1.8 - .95 * fine, alpha = .95 - .43 * fine;
    const key = [camera.x, camera.y, camera.scale, fine, ratio.value].join();

    if (key !== drawnKey || count < drawnTurns) {
      ink.setTransform(1, 0, 0, 1, 0, 0);
      ink.clearRect(0, 0, layer.width, layer.height);
      drawnTurns = 0; drawnKey = key;
    }
    ink.setTransform(dpr, 0, 0, dpr, 0, 0);
    ink.globalCompositeOperation = 'lighten';
    ink.lineJoin = 'round';
    for (; drawnTurns < count; drawnTurns++) strokeTurn(ink, drawnTurns, 0, 1, lineWidth, alpha);

    context.setTransform(1, 0, 0, 1, 0, 0);
    context.fillStyle = PAPER;
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.drawImage(layer, 0, 0);
    context.setTransform(dpr, 0, 0, dpr, 0, 0);
    context.lineJoin = context.lineCap = 'round';
    if (part && whole < limit) strokeTurn(context, whole, 0, part, lineWidth + .4, 1);

    const now = pose(turn), tip = project(now), first = project(start);
    // Avstanden mellom starten og kurven når utsnittet viser et nesten-treff.
    if (goal > 0) {
      const dx = tip[0] - first[0], dy = tip[1] - first[1], length = Math.hypot(dx, dy);
      if (length > 26) {
        const ux = dx / length, uy = dy / length;
        context.globalAlpha = goal;
        context.strokeStyle = '#f5f2f8'; context.lineWidth = 1.5;
        context.setLineDash([2, 5]); context.beginPath();
        context.moveTo(first[0] + ux * 10, first[1] + uy * 10); context.lineTo(tip[0] - ux * 9, tip[1] - uy * 9);
        context.stroke(); context.setLineDash([]); context.globalAlpha = 1;
      }
    }
    if (arms > 0) {
      const hub = project({x:0, y:0}), joint = project({x:now.jointX, y:now.jointY});
      context.globalAlpha = arms;
      context.lineWidth = 3.5;
      for (const [from, to, tone] of [[hub, joint, '#d9c4ff'], [joint, tip, '#94dcf3']]) {
        context.strokeStyle = PAPER; context.lineWidth = 7; line(from, to);
        context.strokeStyle = tone; context.lineWidth = 3; line(from, to);
      }
      for (const [point, tone] of [[hub, '#d9c4ff'], [joint, '#94dcf3']]) disc(point, 5, tone, PAPER, 2);
      context.globalAlpha = 1;
    }
    context.strokeStyle = '#f5f2f8'; context.lineWidth = 2;
    context.beginPath(); context.arc(first[0], first[1], 7, 0, TAU); context.stroke();
    const apart = Math.hypot(tip[0] - first[0], tip[1] - first[1]) > 26 ? goal : 0;
    label('Start', first, -1, Math.max(apart, clamp(2.2 - turn, 0, 1)));
    label(miss, tip, 1, apart);
    if (Math.abs(tip[0]) < 1e5 && Math.abs(tip[1]) < 1e5) {
      const glow = context.createRadialGradient(tip[0], tip[1], 0, tip[0], tip[1], 18);
      glow.addColorStop(0, 'rgba(' + color(Math.min(whole, limit - 1)) + ',.75)'); glow.addColorStop(1, 'rgba(0,0,0,0)');
      context.globalCompositeOperation = 'lighter';
      context.fillStyle = glow; context.beginPath(); context.arc(tip[0], tip[1], 18, 0, TAU); context.fill();
      context.globalCompositeOperation = 'source-over';
      disc(tip, 3.6, '#fff');
    }
  }
  function label(text, point, side, alpha) {
    if (!alpha) return;
    context.globalAlpha = alpha;
    context.font = '600 15px ' + getComputedStyle(canvas).fontFamily;
    context.textAlign = side < 0 ? 'right' : 'left'; context.textBaseline = 'middle';
    const x = point[0] + side * 17;
    context.strokeStyle = PAPER; context.lineWidth = 5; context.strokeText(text, x, point[1]);
    context.fillStyle = '#f5f2f8'; context.fillText(text, x, point[1]);
    context.globalAlpha = 1;
  }
  function line(a, b) { context.beginPath(); context.moveTo(a[0], a[1]); context.lineTo(b[0], b[1]); context.stroke(); }
  function disc(point, radius, fill, edge, edgeWidth) {
    context.beginPath(); context.arc(point[0], point[1], radius, 0, TAU);
    context.fillStyle = fill; context.fill();
    if (edge) { context.strokeStyle = edge; context.lineWidth = edgeWidth; context.stroke(); }
  }

  // Der kurven passerer nærmest startpunktet rundt et helt antall runder.
  function nearest(turns) {
    if (ratio.q && turns % ratio.q === 0) return {turn:turns, gap:0};
    const distance = n => { const p = pose(n); return Math.hypot(p.x - start.x, p.y - start.y); };
    let low = turns - .02, high = turns + .02;
    for (let i = 0; i < 90; i++) {
      const a = low + (high - low) / 3, b = high - (high - low) / 3;
      if (distance(a) < distance(b)) high = b; else low = a;
    }
    const best = (low + high) / 2;
    return {turn:best, gap:distance(best)};
  }

  return {
    camera, start, pose, fit, draw, nearest, resize,
    get turn() { return turn; }, set turn(value) { turn = value; },
    get ratio() { return ratio; }, set ratio(value) { ratio = value; drawnKey = ''; },
    get size() { return [width, height]; }
  };
}

// Avspilling, nesten-treff, zoom og knapper rundt spirografen.
function startPiSpirograph(root) {
  const find = name => root.querySelector('[data-spiro="' + name + '"]');
  const canvas = find('canvas'), message = find('message'), play = find('play'), whole = find('whole');
  const inner = find('inner'), outer = find('outer'), speedInput = document.getElementById('spiro-speed'), speedText = document.getElementById('spiro-rate');
  const choices = [...root.querySelectorAll('[data-ratio]')];
  const spiro = createPiSpirograph(canvas), {camera} = spiro;
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const clamp = (value, low, high) => Math.max(low, Math.min(high, value));
  const decimals = n => new Intl.NumberFormat('nb-NO', {minimumFractionDigits:n, maximumFractionDigits:n});
  const MAX_TURNS = 2260;
  const ratios = {
    'π':{value:Math.PI, p:0, q:0}, '3':{value:3, p:3, q:1},
    '22/7':{value:22 / 7, p:22, q:7}, '355/113':{value:355 / 113, p:355, q:113}
  };
  const near = {
    7:'Etter 7 runder har den ytre armen snurret nesten nøyaktig 22 ganger. Derfor er 22/7 nesten lik π. Men kurven bommer på starten.',
    113:'Etter 113 runder har den ytre armen snurret nesten nøyaktig 355 ganger. Du må forstørre tusenvis av ganger for å se at kurven bommer.'
  };
  const onward = 'π er ikke en brøk. Derfor lukker kurven seg aldri, uansett hvor lenge den går. Nå tegner den så å si oppå seg selv.';
  const closed = {
    '3':'Etter 1 runde er kurven lukket. Den går i samme spor for alltid.',
    '22/7':'22/7 er en brøk. Etter 7 runder er kurven lukket, og den går i samme spor for alltid.',
    '355/113':'Etter 113 runder er kurven lukket. På avstand ser den ut som π. Zoom inn ved starten og bytt til π, så ser du forskjellen.'
  };

  let name = 'π', active = false, playing = !still.matches, speed = 1;
  let stops = [], stop = null, frame = null, previous = null;
  let flight = null, goal = 0, arms = 1, dirty = true, userView = false, magnification = 0;

  function plan() {
    const ratio = spiro.ratio;
    stops = (ratio.q ? [ratio.q] : [7, 113]).map(turns => ({turns, ...spiro.nearest(turns)}));
    stop = null;
  }
  const nextStop = () => stops.find(item => item.turn > spiro.turn + 1e-9);
  // Farten øker etter hvert som bildet fylles, og bremser inn mot et nesten-treff.
  function rate() {
    let value = .5 * speed * (1 + Math.min(spiro.turn, 200) / 7);
    const next = nextStop();
    if (next) value = Math.min(value, .012 + (next.turn - spiro.turn) * 1.5);
    return value;
  }

  function say(text) { if (message.textContent !== text) message.textContent = text; }
  function readings() {
    const n = spiro.turn, exact = stop && stop.gap > 0, digits = exact ? (stop.turns > 100 ? 5 : 2) : 2;
    const shown = stop ? stop.turns : n;
    inner.textContent = decimals(stop ? 0 : 2).format(shown);
    outer.textContent = decimals(stop && !stop.gap ? 0 : digits).format(shown * spiro.ratio.value);
    const zoom = camera.scale / spiro.fit();
    whole.hidden = zoom < 1.04;
    const rounded = zoom < 10 ? Math.round(zoom * 10) / 10 : +zoom.toPrecision(2);
    magnification = rounded;
    whole.textContent = 'Vis hele · ' + new Intl.NumberFormat('nb-NO', {maximumFractionDigits:1}).format(rounded) + '×';
    const done = spiro.turn >= MAX_TURNS;
    play.textContent = playing ? 'Pause' : stop && !stop.gap ? 'Spill igjen' : done ? 'Spill igjen' : spiro.turn ? 'Fortsett' : 'Spill av';
  }

  function fly(x, y, scale, seconds) {
    if (still.matches) { Object.assign(camera, {x, y, scale}); flight = null; goal = stop && stop.gap ? 1 : 0; return; }
    flight = {fromX:camera.x, fromY:camera.y, fromScale:camera.scale, x, y, scale, seconds, time:0};
  }
  function flyHome() {
    const zoom = camera.scale / spiro.fit();
    if (zoom > 1.0001 || camera.x || camera.y) fly(0, 0, spiro.fit(), clamp(.6 + Math.log2(Math.max(1, zoom)) * .13, .6, 2.6));
  }
  function moveCamera(dt) {
    if (!flight) return;
    flight.time = Math.min(flight.seconds, flight.time + dt);
    const t = flight.time / flight.seconds, e = t * t * t * (t * (6 * t - 15) + 10);
    const {fromScale, scale} = flight;
    camera.scale = fromScale * (scale / fromScale) ** e;
    // Målet glir jevnt mot midten av bildet mens forstørrelsen øker.
    const amount = Math.abs(scale / fromScale - 1) < 1e-6 ? e : (1 / fromScale - 1 / camera.scale) / (1 / fromScale - 1 / scale);
    camera.x = flight.fromX + (flight.x - flight.fromX) * amount;
    camera.y = flight.fromY + (flight.y - flight.fromY) * amount;
    if (t === 1) { Object.assign(camera, {x:flight.x, y:flight.y, scale:flight.scale}); flight = null; }
  }
  function lookAtMiss() {
    const tip = spiro.pose(stop.turn), {start} = spiro, [w, h] = spiro.size;
    const scale = Math.min(w, h) * .3 / stop.gap;
    fly((tip.x + start.x) / 2, (tip.y + start.y) / 2, scale, 1.4 + Math.log2(scale / spiro.fit()) * .22);
  }

  function arrive(item) {
    spiro.turn = item.turn;
    playing = false;
    stop = item;
    say(item.gap ? near[item.turns] : closed[name]);
    if (item.gap && !userView) lookAtMiss();
  }
  function advance(dt) {
    const next = nextStop();
    const target = spiro.turn + rate() * dt;
    if (next && target >= next.turn - 2e-5) { arrive(next); return; }
    spiro.turn = Math.min(MAX_TURNS, target);
    if (spiro.turn > 113.5 && !spiro.ratio.q) say(onward);
    if (spiro.turn === MAX_TURNS) playing = false;
  }

  function tick(now) {
    frame = null;
    const dt = previous === null ? 1 / 60 : Math.min(.05, (now - previous) / 1000);
    previous = now;
    if (flight) moveCamera(dt);
    // Først når bildet er på plass igjen, går tegningen videre.
    else if (playing) advance(dt);
    const zoomed = Math.log2(camera.scale / spiro.fit());
    const wantedArms = clamp(1.6 - zoomed, 0, 1) * (playing ? clamp(1.7 - rate() / 2.4, 0, 1) : 1);
    const wantedGoal = stop && stop.gap && !flight ? 1 : 0;
    arms += (wantedArms - arms) * (1 - Math.exp(-9 * dt)); if (Math.abs(arms - wantedArms) < .01) arms = wantedArms;
    goal += (wantedGoal - goal) * (1 - Math.exp(-7 * dt)); if (Math.abs(goal - wantedGoal) < .01) goal = wantedGoal;
    spiro.draw({arms, goal, miss:stop ? stop.turns + ' runder' : ''});
    readings();
    dirty = arms !== wantedArms || goal !== wantedGoal;
    if (playing || flight || dirty) request(); else previous = null;
  }
  function request() {
    if (active && !document.hidden && frame === null) frame = requestAnimationFrame(tick);
  }
  function halt() { if (frame !== null) cancelAnimationFrame(frame); frame = null; previous = null; }

  function restart() {
    spiro.turn = 0; stop = null; userView = false; goal = 0;
    say('');
    flyHome();
    playing = true;
    request();
  }
  function toggle() {
    if (playing) playing = false;
    else if ((stop && !stop.gap) || spiro.turn >= MAX_TURNS) return restart();
    else {
      if (stop) {
        // Med dempet bevegelse går hvert trykk rett til neste nesten-treff.
        stop = null; goal = 0; userView = false;
        say(spiro.turn > 100 ? onward : '');
        flyHome();
      }
      playing = true;
    }
    request();
  }
  function choose(next) {
    if (next === name) return;
    const zoomed = camera.scale / spiro.fit() > 1.04, turns = Math.round(spiro.turn), wasStopped = !!stop;
    name = next;
    choices.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.ratio === name)));
    spiro.ratio = ratios[name];
    plan(); goal = 0;
    // Etter en hel runde i det ene tallet vises det samme stedet i det andre.
    const same = wasStopped && stops.find(item => item.turns === turns);
    if (same) {
      const keep = zoomed; playing = false; stop = same; spiro.turn = same.turn;
      say(same.gap ? near[same.turns] : closed[name]);
      userView = keep;
    } else { spiro.turn = 0; userView = false; say(''); flyHome(); playing = true; }
    request();
  }

  function zoomAt(px, py, factor) {
    const [w, h] = spiro.size, home = spiro.fit();
    const scale = clamp(camera.scale * factor, home, home * 2e7);
    const wx = camera.x + (px - w / 2) / camera.scale, wy = camera.y + (py - h / 2) / camera.scale;
    camera.scale = scale;
    setCenter(wx - (px - w / 2) / scale, wy - (py - h / 2) / scale);
    flight = null; userView = scale > home * 1.04;
    canvas.style.touchAction = userView ? 'none' : 'pan-y';
    request();
  }
  function setCenter(x, y) {
    const slack = 2.1 * (1 - spiro.fit() / camera.scale), length = Math.hypot(x, y), limit = length > slack ? slack / length : 1;
    camera.x = x * limit; camera.y = y * limit;
  }
  const pointers = new Map();
  const place = event => { const box = canvas.getBoundingClientRect(); return [event.clientX - box.left, event.clientY - box.top]; };
  canvas.addEventListener('wheel', event => {
    event.preventDefault();
    const [x, y] = place(event), unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? 300 : 1;
    zoomAt(x, y, Math.exp(-clamp(event.deltaY * unit, -240, 240) * (event.ctrlKey ? .011 : .0022)));
  }, {passive:false});
  canvas.addEventListener('pointerdown', event => {
    if (event.pointerType === 'mouse' && event.button) return;
    pointers.set(event.pointerId, place(event)); canvas.setPointerCapture(event.pointerId);
  });
  canvas.addEventListener('pointermove', event => {
    const before = pointers.get(event.pointerId);
    if (!before) return;
    const after = place(event), others = [...pointers].filter(([id]) => id !== event.pointerId).map(([, point]) => point);
    pointers.set(event.pointerId, after);
    if (others.length === 1) {
      const [other] = others;
      const old = Math.hypot(before[0] - other[0], before[1] - other[1]), distance = Math.hypot(after[0] - other[0], after[1] - other[1]);
      if (old > 8) zoomAt((after[0] + other[0]) / 2, (after[1] + other[1]) / 2, distance / old);
      return;
    }
    if (others.length || camera.scale <= spiro.fit() * 1.001) return;
    flight = null; userView = true;
    setCenter(camera.x - (after[0] - before[0]) / camera.scale, camera.y - (after[1] - before[1]) / camera.scale);
    request();
  });
  for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) canvas.addEventListener(type, event => pointers.delete(event.pointerId));
  canvas.addEventListener('dblclick', event => {
    const [w, h] = spiro.size, [x, y] = place(event), scale = camera.scale * 4;
    fly(camera.x + (x - w / 2) / camera.scale, camera.y + (y - h / 2) / camera.scale, scale, .7);
    userView = true; canvas.style.touchAction = 'none'; request();
  });
  canvas.addEventListener('keydown', event => {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    const [w, h] = spiro.size, step = 60 / camera.scale;
    const pan = {ArrowLeft:[-step, 0], ArrowRight:[step, 0], ArrowUp:[0, -step], ArrowDown:[0, step]}[event.key];
    if (event.key === '+' || event.key === '=') zoomAt(w / 2, h / 2, 1.5);
    else if (event.key === '-') zoomAt(w / 2, h / 2, 1 / 1.5);
    else if (event.key === '0') home();
    else if (event.key === ' ') toggle();
    else if (pan) { flight = null; setCenter(camera.x + pan[0], camera.y + pan[1]); request(); }
    else return;
    event.preventDefault();
  });
  function home() { userView = false; canvas.style.touchAction = 'pan-y'; flyHome(); request(); }

  choices.forEach(button => button.addEventListener('click', () => choose(button.dataset.ratio)));
  play.addEventListener('click', toggle);
  find('reset').addEventListener('click', restart);
  whole.addEventListener('click', home);
  speedInput.addEventListener('input', () => {
    speed = 2 ** Number(speedInput.value);
    speedText.textContent = new Intl.NumberFormat('nb-NO').format(speed) + '×';
    speedInput.setAttribute('aria-valuetext', speedText.textContent.replace('×', ' ganger normal fart'));
  });
  document.addEventListener('visibilitychange', () => { previous = null; if (document.hidden) halt(); else request(); });
  new ResizeObserver(request).observe(canvas);

  plan();
  if (still.matches) { spiro.turn = stops[0].turn; stop = stops[0]; userView = true; say(near[7]); }
  return {
    show() { active = true; request(); }, hide() { active = false; halt(); },
    // Brukes av testene.
    state: () => ({name, turn:spiro.turn, playing, stop, zoom:camera.scale / spiro.fit(), flying:!!flight, magnification}),
    jump(turns) { spiro.turn = turns; stop = null; request(); }
  };
}
