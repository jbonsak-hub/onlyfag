const style = `<style>
.topic-page .ema-electron-details {
  max-width: 900px;
  margin: 12px auto;
  border: 1px solid var(--line);
  border-radius: 12px;
  background: var(--surface);
}
.topic-page .ema-electron-details > summary {
  margin: 0;
  padding: 10px 14px;
  border-radius: 11px;
  font-size: .9rem;
  font-weight: 700;
  line-height: 1.45;
}
.topic-page .ema-electron-details > summary:hover {background: var(--green-soft);}
.topic-page .ema-electron-details[open] > summary {border-bottom: 1px solid var(--line); border-radius: 11px 11px 0 0;}
.model.ema-electron-field {
  --electron-field-ink: #244d65;
  --electron-field-line: #087899;
  --electron-field-ripple: #a04c19;
  --electron-field-axes: #778f9e;
  --electron-field-surface: #ecf6fa;
  --electron-field-core: #1e638e;
  display: grid;
  grid-template-columns: minmax(0, 1.45fr) minmax(0, 1fr);
  align-items: center;
  gap: .85rem 1.25rem;
}
.topic-page .ema-electron-details > .ema-electron-field {
  max-width: none;
  margin: 0;
  border: 0;
  background: transparent;
  box-shadow: none;
}
body.dark .model.ema-electron-field {
  --electron-field-ink: #daeffc;
  --electron-field-line: #70cced;
  --electron-field-ripple: #ffbb80;
  --electron-field-axes: #7999ad;
  --electron-field-surface: #132632;
  --electron-field-core: #237caf;
}
.ema-electron-visual {min-width: 0;}
.ema-electron-plot {
  display: block;
  width: 100%;
  height: auto;
  border-radius: .75rem;
  background: radial-gradient(ellipse at center, transparent 32%, var(--electron-field-surface)), var(--electron-field-surface);
}
.topic-page .model .ema-electron-plot {max-height: none;}
.ema-electron-copy p {margin: 0 0 .7rem;}
.ema-electron-copy p:last-child {margin-bottom: 0;}
.ema-electron-grid {fill: none; stroke: var(--electron-field-axes); stroke-opacity: .32; stroke-dasharray: 3 5;}
.ema-electron-rays {fill: none; stroke: var(--electron-field-line); stroke-width: 1.25; stroke-linecap: round;}
.ema-electron-back {opacity: .34;}
.ema-electron-front {opacity: .74;}
.ema-electron-wave {fill: none; stroke: var(--electron-field-ripple); stroke-width: 2.25; stroke-linecap: round;}
.ema-electron-wave-soft {opacity: .4;}
.ema-electron-wave-bright {opacity: .9;}
.ema-electron-handle {cursor: grab; touch-action: none; outline: none;}
.ema-electron-handle[data-dragging] {cursor: grabbing;}
.ema-electron-handle:focus-visible .ema-electron-focus {stroke: var(--electron-field-ink); stroke-width: 2;}
.ema-electron-legend {display: flex; flex-wrap: wrap; gap: .2rem 1rem; margin-top: .55rem; font-size: .82rem; color: var(--electron-field-ink);}
.ema-electron-legend span {display: inline-flex; gap: .3rem; align-items: center;}
.ema-electron-legend i {width: 1.1rem; border-top: 2px solid var(--electron-field-line);}
.ema-electron-legend span:last-child i {border-color: var(--electron-field-ripple);}
.ema-electron-instructions {font-size: .85rem;}
@media (max-width: 750px) {
  .model.ema-electron-field {grid-template-columns: minmax(0, 1fr);}
}
</style>`;

export function renderElectronField() {
  return `${style}<details class="ema-electron-details">
  <summary>Hvorfor gir et gyngende elektron radiobølger?</summary>
  <div class="model ema-electron-field" data-model-layout="custom">
    <div class="model-visual ema-electron-visual">
      <svg id="ema-electron-plot" class="ema-electron-plot" viewBox="0 0 400 280" role="group" aria-labelledby="ema-electron-svg-title" aria-describedby="ema-electron-svg-desc">
        <title id="ema-electron-svg-title">Det elektriske feltet rundt et elektron</title>
        <desc id="ema-electron-svg-desc">Feltlinjene peker inn mot elektronet. Når elektronet beveger seg, kan du se en endring i feltet bre seg utover.</desc>
        <defs>
          <radialGradient id="ema-electron-shading" cx="36%" cy="29%" r="70%">
            <stop stop-color="#d0f2ff"/><stop offset=".55" stop-color="var(--electron-field-core)"/><stop offset="1" stop-color="#123c59"/>
          </radialGradient>
        </defs>
        <g aria-hidden="true">
          <path class="ema-electron-grid"/>
          <path class="ema-electron-rays ema-electron-back"/>
          <path class="ema-electron-rays ema-electron-front"/>
          <path class="ema-electron-wave ema-electron-wave-soft"/>
          <path class="ema-electron-wave ema-electron-wave-bright"/>
        </g>
        <g class="ema-electron-handle" tabindex="0" role="button" aria-label="Beveg elektronet" aria-describedby="ema-electron-instructions" aria-keyshortcuts="ArrowUp ArrowDown ArrowLeft ArrowRight Enter Space">
          <circle fill="transparent" r="34"/>
          <circle class="ema-electron-focus" fill="none" r="19"/>
          <circle class="ema-electron-core" fill="url(#ema-electron-shading)" r="13"/>
          <path d="M-4.5 0h9" stroke="white" stroke-width="2.2" stroke-linecap="round"/>
        </g>
      </svg>
      <div class="ema-electron-legend"><span><i aria-hidden="true"></i> Elektrisk felt</span><span><i aria-hidden="true"></i> Endring i feltet</span></div>
    </div>
    <div class="ema-electron-copy">
      <p id="ema-electron-instructions" class="ema-electron-instructions"><strong>Dra i elektronet</strong> eller bruk piltastene når det har fokus. Trykk på elektronet eller bruk Enter for å gi det et lite puff.</p>
      <p>Når elektronet er i ro, peker feltlinjene inn mot det. Når elektronet endrer fart eller retning, brer <strong>endringen i feltet</strong> seg utover med lysfarten. Tenk på krusningene fra en badeball du gynger i vannet. I en antenne svinger mange elektroner sammen og sender ut radiobølger. Modellen viser feltet skjematisk i sakte film.</p>
      <p><strong>Kobling til Bohrs atommodell.</strong> Der sendes et foton ut når et elektron går til et lavere energinivå. Fotonets energi er lik forskjellen mellom nivåene.</p>
    </div>
  </div>
</details>`;
}

const originX = 200;
const originY = 146;
const yaw = .45;
const tilt = .37;
const cosYaw = Math.cos(yaw);
const sinYaw = Math.sin(yaw);
const cosTilt = Math.cos(tilt);
const sinTilt = Math.sin(tilt);
const view = (x, y, z) => ({
  x: x * cosYaw + z * sinYaw,
  y: y * cosTilt + (x * sinYaw - z * cosYaw) * sinTilt,
  depth: (-x * sinYaw + z * cosYaw) * cosTilt + y * sinTilt
});
const directions = [-1.04, -.51, 0, .51, 1.04].flatMap((latitude, ring) => {
  const rays = ring === 0 || ring === 4 ? 5 : 8;
  return Array.from({length: rays}, (_, index) => {
    const angle = (index + ring * .31) * 2 * Math.PI / rays;
    const x = Math.cos(latitude) * Math.cos(angle);
    const y = Math.sin(latitude);
    const z = Math.cos(latitude) * Math.sin(angle);
    return {x, y, projected: view(x, y, z)};
  });
});

const ranges = Array.from({length: 21}, (_, i) => 14 + i * 5.5);
const waveSpeed = 98;
const timeStep = 1 / 120;
const historySize = 256;
const response = 6.5;
const responseDecay = Math.exp(-response * timeStep);
const atRest = {x: 0, y: 0, vx: 0, vy: 0, ax: 0, ay: 0};
const point = (x, y) => `${x.toFixed(1)} ${y.toFixed(1)}`;
const limit = (value, max) => Math.max(-max, Math.min(max, value));

export function bindElectronField(root, api) {
  const svg = root.querySelector('#ema-electron-plot');
  if (!svg) return;

  const grid = svg.querySelector('.ema-electron-grid');
  const back = svg.querySelector('.ema-electron-back');
  const front = svg.querySelector('.ema-electron-front');
  const softWave = svg.querySelector('.ema-electron-wave-soft');
  const brightWave = svg.querySelector('.ema-electron-wave-bright');
  const handle = svg.querySelector('.ema-electron-handle');
  const history = Array(historySize).fill(atRest);
  let state = atRest;
  let goal = {x: 0, y: 0};
  let sampleIndex = 0;
  let drawUntil = 0;
  let pointer = null;
  let redraw = true;

  const plane = Array.from({length: 65}, (_, index) => {
    const angle = index * 2 * Math.PI / 64;
    const projected = view(124 * Math.cos(angle), 0, 124 * Math.sin(angle));
    return point(originX + projected.x, originY + projected.y);
  });
  const axis = view(0, 124, 0);
  grid.setAttribute('d', `M${plane.join('L')}Z M${point(originX - axis.x, originY - axis.y)}L${point(originX + axis.x, originY + axis.y)}`);

  function advance(steps) {
    // During idle time, skip old samples that no longer reach the diagram.
    if (steps - sampleIndex > historySize) {
      sampleIndex = steps - historySize;
      state = {...atRest, ...goal};
    }
    while (sampleIndex < steps) {
      const dx = state.x - goal.x;
      const dy = state.y - goal.y;
      const bx = state.vx + response * dx;
      const by = state.vy + response * dy;
      const vx = (state.vx - response * bx * timeStep) * responseDecay;
      const vy = (state.vy - response * by * timeStep) * responseDecay;
      state = {
        x: goal.x + (dx + bx * timeStep) * responseDecay,
        y: goal.y + (dy + by * timeStep) * responseDecay,
        vx, vy,
        ax: (vx - state.vx) / timeStep,
        ay: (vy - state.vy) / timeStep
      };
      sampleIndex++;
      history[sampleIndex % historySize] = state;
    }
  }

  function draw(time) {
    if (time > drawUntil && !redraw) return;
    // Render the final settled frame before leaving idle geometry alone.
    const shouldDraw = time <= drawUntil;
    const timeIndex = Math.floor(time / timeStep);
    advance(timeIndex);
    const centres = ranges.map(radius => {
      const delay = radius / waveSpeed;
      const previousIndex = Math.max(0, timeIndex - Math.round(delay / timeStep));
      const previous = history[previousIndex % historySize];
      // Carry the older field forward at its older velocity. Changes in velocity bend the lines.
      const centre = view(previous.x + delay * previous.vx, previous.y + delay * previous.vy, 0);
      return {...centre, ax: previous.ax, ay: previous.ay};
    });

    const backPaths = [];
    const frontPaths = [];
    const softPaths = [];
    const brightPaths = [];
    for (const {x, y, projected} of directions) {
      const path = projected.depth < 0 ? backPaths : frontPaths;
      const vertices = centres.map((centre, index) => ({
        x: originX + centre.x + ranges[index] * projected.x,
        y: originY + centre.y + ranges[index] * projected.y
      }));
      path.push(`M${vertices.map(vertex => point(vertex.x, vertex.y)).join('L')}`);

      const arrow = vertices[6];
      const before = vertices[5];
      const after = vertices[7];
      const dx = after.x - before.x;
      const dy = after.y - before.y;
      const length = Math.hypot(dx, dy);
      if (length > 2) {
        const rx = dx / length;
        const ry = dy / length;
        path.push(`M${point(arrow.x + 5 * rx - 2.7 * ry, arrow.y + 5 * ry + 2.7 * rx)}L${point(arrow.x, arrow.y)}L${point(arrow.x + 5 * rx + 2.7 * ry, arrow.y + 5 * ry - 2.7 * rx)}`);
      }

      for (let index = 1; index < vertices.length; index++) {
        const {ax, ay} = centres[index];
        const transverse = Math.sqrt(Math.max(0, ax * ax + ay * ay - (ax * x + ay * y) ** 2));
        if (transverse < 115) continue;
        const ridge = transverse > 360 && projected.depth >= 0 ? brightPaths : softPaths;
        ridge.push(`M${point(vertices[index - 1].x, vertices[index - 1].y)}L${point(vertices[index].x, vertices[index].y)}`);
      }
    }
    back.setAttribute('d', backPaths.join(''));
    front.setAttribute('d', frontPaths.join(''));
    softWave.setAttribute('d', softPaths.join(''));
    brightWave.setAttribute('d', brightPaths.join(''));
    const electron = view(state.x, state.y, 0);
    handle.setAttribute('transform', `translate(${point(originX + electron.x, originY + electron.y)})`);
    redraw = shouldDraw;
  }

  function move(x, y) {
    const time = api.now(svg);
    advance(Math.floor(time / timeStep));
    goal = {x: limit(x, 45), y: limit(y, 37)};
    if (api.isPaused(svg)) {
      state = {...atRest, ...goal};
      history.fill(state);
    }
    drawUntil = time + 3;
    redraw = true;
    api.repaint(svg);
  }

  function nudge() {
    move(goal.x > 0 ? -32 : 32, -goal.y);
  }

  handle.addEventListener('pointerdown', event => {
    if (pointer || event.button !== 0) return;
    const matrix = svg.getScreenCTM();
    if (!matrix) return;
    const start = new DOMPoint(event.clientX, event.clientY).matrixTransform(matrix.inverse());
    pointer = {id: event.pointerId, start, x: state.x, y: state.y, moved: false};
    handle.setPointerCapture(event.pointerId);
    handle.setAttribute('data-dragging', '');
  });
  handle.addEventListener('pointermove', event => {
    if (event.pointerId !== pointer?.id) return;
    const matrix = svg.getScreenCTM();
    if (!matrix) return;
    const position = new DOMPoint(event.clientX, event.clientY).matrixTransform(matrix.inverse());
    const dx = (position.x - pointer.start.x) / cosYaw;
    const dy = (position.y - pointer.start.y - dx * sinYaw * sinTilt) / cosTilt;
    pointer.moved ||= Math.hypot(dx, dy) > 3;
    if (pointer.moved) move(pointer.x + dx, pointer.y + dy);
  });
  const release = event => {
    if (event.pointerId !== pointer?.id) return;
    const shouldNudge = event.type === 'pointerup' && !pointer.moved;
    pointer = null;
    handle.removeAttribute('data-dragging');
    if (shouldNudge) nudge();
  };
  handle.addEventListener('pointerup', release);
  handle.addEventListener('pointercancel', release);
  handle.addEventListener('lostpointercapture', release);
  handle.addEventListener('keydown', event => {
    const steps = {
      ArrowLeft: [-22, 0], ArrowRight: [22, 0], ArrowUp: [0, -20], ArrowDown: [0, 20]
    };
    const step = steps[event.key];
    if (step) {
      move(goal.x + step[0], goal.y + step[1]);
    } else if (event.key === 'Enter' || event.key === ' ') {
      if (!event.repeat) nudge();
    } else {
      return;
    }
    event.preventDefault();
  });

  return api.onFrame(draw, svg);
}
