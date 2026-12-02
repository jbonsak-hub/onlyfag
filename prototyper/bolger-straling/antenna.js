/* An antenna viewed broadside. All observations use one history of the charge's
   acceleration and one propagation speed, including the oscilloscope on the phone. */
const height = 255;
const axis = 108;
const travelTime = 2.15;         // Slow-motion travel time from mast to phone
const frequency = 1.02;
const sampleRate = 100;
const range = 46;
const clamp = (x, lo, hi) => Math.min(hi, Math.max(lo, x));
const fixed = n => n.toFixed(1);

const styles = `<style>
.topic-page .model.ema-antenna { display:block; max-width:900px; padding:0; overflow:hidden; }
.ema-antenna { --ant-sky:#ebf4f2; --ant-ridge:#d5e5df; --ant-ground:#bccfc3; --ant-grid:#789994; --ant-ink:#284e49; --ant-field:#167d83; --ant-front:#318485; --ant-metal:#49716d; --ant-glass:#c9e4dc; }
body.dark .ema-antenna { --ant-sky:#182e32; --ant-ridge:#253c3d; --ant-ground:#2e4844; --ant-grid:#6b9290; --ant-ink:#d5e8df; --ant-field:#7fd9d1; --ant-front:#78b9b2; --ant-metal:#a3c5b8; --ant-glass:#36544f; }
.ema-antenna #ema-antenna-plot { display:block; width:100%; height:auto; max-height:none; min-height:0; border:0; border-radius:0; background:var(--ant-sky); }
.ema-antenna .ema-ant-label { font:600 12px/1.2 Inter,system-ui,sans-serif; letter-spacing:.01em; }
.ema-antenna [data-antenna-charge] { cursor:ns-resize; touch-action:none; outline:0; }
.ema-antenna [data-antenna-charge] .ema-ant-ring { opacity:0; }
.ema-antenna [data-antenna-charge]:is(:hover,:focus-visible,[data-gripped]) .ema-ant-ring { opacity:1; }
.ema-antenna .ema-ant-panel { display:flex; gap:12px 22px; align-items:center; justify-content:space-between; padding:10px 15px; border-top:1px solid var(--line); }
.ema-antenna .ema-ant-panel p { margin:0; color:var(--ink); font-size:13px; line-height:1.45; }
.ema-antenna .ema-ant-panel label { display:flex; align-items:center; gap:7px; flex:none; cursor:pointer; font-size:13px; min-height:34px; }
.ema-antenna .ema-ant-panel input { margin:0; width:17px; height:17px; accent-color:var(--green); }
.ema-antenna .ema-ant-model-note { margin:0; padding:0 15px 12px; font-size:12px; line-height:1.55; color:var(--muted); }
@media(max-width:570px) { .ema-antenna .ema-ant-panel { flex-wrap:wrap; gap:2px 14px; padding:9px 12px 4px; } .ema-antenna .ema-ant-model-note { padding:0 12px 11px; } }
</style>`;

export function renderAntenna() {
  return styles + `<div class="model ema-antenna" data-model-layout="custom">
    <svg id="ema-antenna-plot" viewBox="0 0 720 ${height}" aria-labelledby="ema-ant-title ema-ant-desc">
      <title id="ema-ant-title">Fra senderantenne til mobil</title>
      <desc id="ema-ant-desc">Elektronet er festet til et loddrett spor. Feltpiler mellom antennen og mobilen viser det elektriske strålingsfeltet. Mobilen tegner et spor av signalet den har mottatt.</desc>
      <path data-ant-fronts stroke="var(--ant-front)" stroke-width="1.4" fill="none" opacity=".48" aria-hidden="true"/>
      <path data-ant-baseline stroke="var(--ant-grid)" stroke-width="1" stroke-dasharray="3 5" fill="none" aria-hidden="true"/>
      <g fill="none" stroke="var(--ant-field)" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path data-ant-arrows stroke-width="1.4" opacity=".85"/>
        <path id="ema-antenna-field" stroke-width="2.3"/>
      </g>
      <g data-ant-landscape aria-hidden="true"><path fill="var(--ant-ridge)"/><path fill="var(--ant-ground)"/></g>
      <g data-ant-tower>
        <g aria-hidden="true">
          <ellipse cy="212" rx="33" ry="4" fill="var(--ant-metal)" opacity=".22"/>
          <path d="M-27 210 -7 131H7L27 210M-19 185H19M-12 158H12M-26 208 19 185 -12 158 7 135M26 208 -19 185 12 158 -7 135" stroke="var(--ant-metal)" stroke-linejoin="round" stroke-width="2.8" fill="none"/>
          <path d="M-30 211h60" stroke="var(--ant-ink)" stroke-width="4" stroke-linecap="round"/>
          <rect x="-8" y="47" width="16" height="122" rx="8" fill="var(--ant-glass)" stroke="var(--ant-metal)" stroke-width="1.8"/>
          <path d="M0 52v112" stroke="var(--ant-metal)" opacity=".55" stroke-dasharray="2 3"/>
          <path d="m-5 41 5-5 5 5m-10 134 5 5 5-5" fill="none" stroke="var(--ant-metal)" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
        </g>
        <g data-antenna-charge tabindex="0" role="slider" aria-label="Elektronets høyde i senderantennen" aria-orientation="vertical" aria-valuemin="-100" aria-valuemax="100" aria-valuenow="0" aria-describedby="ema-ant-instruction">
          <rect x="-24" y="38" width="48" height="145" fill="transparent"/>
          <g data-ant-dot aria-hidden="true">
            <circle class="ema-ant-ring" r="15.5" fill="none" stroke="var(--ant-ink)" stroke-width="1.8"/>
            <circle r="11.5" fill="#e3a259" stroke="#653d24" stroke-width="1.6"/>
            <path d="M-4.5 0h9" fill="none" stroke="#392e27" stroke-width="2.6" stroke-linecap="round"/>
          </g>
        </g>
        <text y="239" text-anchor="middle" fill="var(--ant-ink)" class="ema-ant-label">Senderantenne</text>
      </g>
      <g data-ant-phone aria-hidden="true">
        <ellipse cy="212" rx="33" ry="4" fill="var(--ant-metal)" opacity=".22"/>
        <rect x="-29" y="84" width="58" height="127" rx="10" fill="#182e32" stroke="var(--ant-metal)" stroke-width="2.4"/>
        <rect x="-25" y="89" width="50" height="115" rx="7" fill="#234247" stroke="#45676a" stroke-width="1"/>
        <rect x="-8" y="93" width="16" height="3" rx="1.5" fill="#a3c4c0"/>
        <path d="M-23 139h46m-46 8h46m-46 8h46m-35-22v28m11-28v28m11-28v28" fill="none" stroke="#789492" stroke-width=".7" opacity=".46"/>
        <text y="121" text-anchor="middle" fill="#cde9df" font-family="system-ui,sans-serif" font-size="8.6">Signal</text>
        <path id="ema-antenna-trace" stroke="#9debd7" stroke-width="1.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
        <circle data-ant-sample r="2.1" fill="#c3ffe9"/>
        <path d="M-8 197h16" stroke="#809c9c" stroke-width="1.8" stroke-linecap="round"/>
        <text y="239" text-anchor="middle" fill="var(--ant-ink)" class="ema-ant-label">Mobil</text>
      </g>
    </svg>
    <div class="ema-ant-panel"><p id="ema-ant-instruction"><strong>Dra elektronet opp og ned</strong>, eller bruk piltastene. Se når signalet når mobilen.</p>
    <label><input type="checkbox" checked id="ema-antenna-auto">Sving automatisk</label></div>
    <p class="ema-ant-model-note">Når elektronet endrer fart eller snur, sender antennen ut en radiobølge. Pilene viser retningen og styrken til det elektriske feltet i bølgen. Modellen viser strålingsfeltet i sakte film, med forstørrede utslag.</p>
  </div>`;
}

// A critically damped response makes pointer events at different rates produce
// comparable, finite accelerations. At constant velocity the radiated field is zero.
function chargeHistory() {
  const capacity = 1024;
  const signal = new Float32Array(capacity);
  const index = n => (n % capacity + capacity) % capacity;
  const step = 1 / sampleRate, spring = 25, decay = Math.exp(-spring * step);
  let position = 0, velocity = 0, tick = -6 * sampleRate;
  let automatic = true, target = 0, phase = 0;

  function advance(time) {
    const end = Math.floor(time * sampleRate + 1e-7);
    while (tick < end) {
      const t = ++tick * step;
      const goal = automatic ? 35 * Math.sin(2 * Math.PI * frequency * t + phase) : target;
      const d = position - goal, v = velocity, b = v + spring * d;
      position = goal + (d + b * step) * decay;
      velocity = (v - spring * b * step) * decay;
      signal[index(tick)] = Math.tanh((velocity - v) / (step * 1700));
    }
  }
  advance(0);
  function signalAt(time) {
    const n = time * sampleRate, i = Math.floor(n);
    if (i < tick - capacity + 1) return 0;
    if (i >= tick) return signal[index(tick)];
    const w = n - i;
    return signal[index(i)] * (1 - w) + signal[index(i+1)] * w;
  }
  function setAuto(enabled) {
    if (automatic === enabled) return;
    automatic = enabled;
    target = position;
    if (enabled) {
      // Begin close to the current source position, with the previous velocity preserved.
      phase = Math.asin(clamp(position / 35, -1, 1)) - 2 * Math.PI * frequency * tick * step;
    }
  }
  let pausedTick = null, pausedOrigin = 0;
  function move(to, paused) {
    setAuto(false);
    target = clamp(to, -range, range);
    if (!paused) { pausedTick = null; return; }
    // Scrub one short, smooth source stroke at the frozen instant. Propagation
    // remains frozen and resumes from the released position without teleporting.
    if (pausedTick !== tick) { pausedTick = tick; pausedOrigin = position; }
    const samples = 18, duration = samples * step, delta = target - pausedOrigin;
    for (let j = 0; j <= samples; j++) {
      const u = j / samples;
      const acceleration = delta * (60*u - 180*u*u + 120*u*u*u) / (duration*duration);
      signal[index(tick - samples + j)] = Math.tanh(acceleration / 1700);
    }
    position = target;
    velocity = 0;
  }
  return {advance, signalAt, move, setAuto, get position() {return position;}, get target() {return target;}};
}

export function bindAntenna(root, api) {
  const svg = root.querySelector('#ema-antenna-plot');
  if (!svg) return;
  const q = selector => svg.querySelector(selector);
  const auto = root.querySelector('#ema-antenna-auto');
  const charge = q('[data-antenna-charge]'), dot = q('[data-ant-dot]');
  const fronts = q('[data-ant-fronts]'), field = q('#ema-antenna-field'), arrows = q('[data-ant-arrows]');
  const trace = q('#ema-antenna-trace'), sample = q('[data-ant-sample]');
  const source = chargeHistory();
  let width, tx, rx, distance, speed, pointer = null, pointerOffset = 0;

  function layout() {
    // Keep the labels and the touch target at a readable absolute size on a phone.
    width = clamp(Math.round(svg.clientWidth) || 720, 245, 830);
    tx = clamp(width * .155, 49, 106);
    rx = width - clamp(width * .097, 37, 80);
    distance = rx - tx;
    speed = distance / travelTime;
    svg.setAttribute('viewBox', `0 0 ${width} ${height}`);
    q('[data-ant-tower]').setAttribute('transform', `translate(${tx} 0)`);
    q('[data-ant-phone]').setAttribute('transform', `translate(${rx} 0)`);
    q('[data-ant-baseline]').setAttribute('d', `M0 ${axis}H${width}`);
    const [ridge, ground] = q('[data-ant-landscape]').children;
    ridge.setAttribute('d', `M0 198Q${width*.13} 178 ${width*.32} 190T${width*.64} 183Q${width*.78} 172 ${width} 187V255H0Z`);
    ground.setAttribute('d', `M0 207Q${width*.23} 196 ${width*.46} 205T${width} 200V255H0Z`);
  }
  const attenuation = r => 1 / (1 + .9*r/distance);
  function draw(time) {
    source.advance(time);
    dot.setAttribute('transform', `translate(0 ${fixed(axis - source.position)})`);
    const value = String(Math.round(source.position / range * 100));
    if (charge.getAttribute('aria-valuenow') !== value) charge.setAttribute('aria-valuenow', value);

    // A radial phase front marks an extremum in |E|. Draw the lobes on either
    // side of the dipole, fading them out near its two axial nulls.
    let shells = '', previousRadius = -24;
    const maxRadius = Math.hypot(width - tx, height - axis);
    const dr = Math.min(2.6, speed / 65);
    for (let r = 3; r < maxRadius; r += dr) {
      const magnitude = Math.abs(source.signalAt(time-r/speed));
      if (magnitude < .18 || r-previousRadius < 8 || magnitude < Math.abs(source.signalAt(time-(r-dr)/speed)) || magnitude <= Math.abs(source.signalAt(time-(r+dr)/speed))) continue;
      previousRadius = r;
      const angle = Math.min(1.15, .33 + magnitude*.79);
      const x = r * Math.cos(angle), y = r * Math.sin(angle), radius = fixed(r);
      shells += `M${fixed(tx+x)} ${fixed(axis-y)}a${radius} ${radius} 0 0 1 0 ${fixed(2*y)}M${fixed(tx-x)} ${fixed(axis-y)}a${radius} ${radius} 0 0 0 0 ${fixed(2*y)}`;
    }
    fronts.setAttribute('d', shells);
    let curve = '', vectors = '';
    const n = Math.max(45, Math.ceil(distance/3.5));
    for (let i = 0; i <= n; i++) {
      const r = distance * i/n;
      curve += `${i?'L':'M'}${fixed(tx+r)} ${fixed(axis-41*attenuation(r)*source.signalAt(time-r/speed))}`;
    }
    const count = Math.max(6, Math.round(distance/23));
    for (let i = 1; i < count; i++) {
      const r = distance * i/count, x = tx+r;
      const offset = 41*attenuation(r)*source.signalAt(time-r/speed);
      if (Math.abs(offset) < 2.4) continue;
      const base = axis-offset, wing = Math.min(Math.abs(offset)*.36, 4)*Math.sign(offset);
      vectors += `M${fixed(x)} ${axis}V${fixed(base)}m${fixed(-Math.abs(wing)*.7)} ${fixed(wing)}l${fixed(Math.abs(wing)*.7)} ${fixed(-wing)} ${fixed(Math.abs(wing)*.7)} ${fixed(wing)}`;
    }
    field.setAttribute('d', curve);
    arrows.setAttribute('d', vectors);

    let scope = '', lastY = 147;
    for (let i = 0; i <= 52; i++) {
      // The phone amplifies a sliding record of the same field that reaches its antenna.
      lastY = 147 - 32 * attenuation(distance) * source.signalAt(time - travelTime - (1-i/52)*1.38);
      scope += `${i?'L':'M'}${fixed(-23 + i*46/52)} ${fixed(lastY)}`;
    }
    trace.setAttribute('d', scope);
    sample.setAttribute('cx', '23');
    sample.setAttribute('cy', fixed(lastY));
  }

  layout();
  const off = api.onFrame(draw, svg);
  const observer = new ResizeObserver(() => {layout(); api.repaint(svg);});
  observer.observe(svg);
  auto.addEventListener('change', () => {source.setAuto(auto.checked); api.repaint(svg);});
  function move(y) {
    auto.checked = false;
    source.move(y, Boolean(api.isPaused?.(svg)));
    api.repaint(svg);
  }
  function localY(event) {
    const matrix = svg.getScreenCTM();
    return matrix ? new DOMPoint(event.clientX, event.clientY).matrixTransform(matrix.inverse()).y : axis;
  }
  charge.addEventListener('pointerdown', event => {
    if (pointer !== null || event.button !== 0) return;
    event.preventDefault();
    charge.focus({preventScroll:true});
    pointer = event.pointerId;
    charge.setPointerCapture(pointer);
    charge.setAttribute('data-gripped', '');
    const at = axis - localY(event);
    pointerOffset = Math.abs(source.position-at) <= 15 ? source.position-at : 0;
    move(at+pointerOffset);
  });
  charge.addEventListener('pointermove', event => {
    if (event.pointerId === pointer) move(axis-localY(event)+pointerOffset);
  });
  function release(event) {
    if (event.pointerId !== pointer) return;
    pointer = null;
    charge.removeAttribute('data-gripped');
  }
  charge.addEventListener('pointerup', release);
  charge.addEventListener('pointercancel', release);
  charge.addEventListener('lostpointercapture', release);
  charge.addEventListener('keydown', event => {
    const position = auto.checked ? source.position : source.target;
    const step = event.shiftKey ? 15 : 6;
    const requested = {ArrowUp:position+step, ArrowDown:position-step, Home:-range, End:range}[event.key];
    if (requested === undefined) return;
    event.preventDefault();
    move(requested);
  });
  return () => {observer.disconnect(); off?.();};
}
