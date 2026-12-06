(() => {
  const params = new URLSearchParams(location.search);
  document.documentElement.dataset.embed = params.get('embed') === 'exercise' ? 'exercise' : '';
  const allLayers = ['boundaries', 'quakes', 'volcanoes', 'age'];
  const cases = {
    world: {
      lon: 0, lat: 10, width: 360, height: 168,
      layers: ['boundaries'],
      allowed: allLayers,
      labels: [[-100, 43, 'Nord-Amerika'], [-60, -16, 'Sør-Amerika'], [18, 12, 'Afrika'], [83, 48, 'Asia']]
    },
    'south-atlantic': {
      lon: -14, lat: -24, width: 77, height: 52,
      layers: ['age'],
      labels: [[-50, -15, 'Sør-Amerika'], [17, -15, 'Afrika'], [-17, -39, 'Sør-Atlanteren']]
    },
    'central-america': {
      lon: -87, lat: 13, width: 34, height: 20,
      layers: ['boundaries', 'quakes'],
      allowed: ['boundaries', 'quakes', 'volcanoes'],
      labels: [[-100, 20, 'Mexico'], [-90.8, 16.5, 'Guatemala'], [-84, 10.3, 'Costa Rica'], [-79.2, 22, 'Cuba'], [-77.3, 18, 'Jamaica'], [-78, 15.5, 'Karibiske hav'], [-101, 5.7, 'Stillehavet']]
    },
    'east-africa': {
      lon: 35, lat: 0, width: 26, height: 30,
      layers: ['boundaries', 'volcanoes'],
      labels: [[42, 10.5, 'Etiopia'], [39, 1, 'Kenya'], [35, -8.5, 'Tanzania'], [27, -3.5, 'Kongo'], [47, -2.5, 'Indiahavet']]
    },
    sumatra: {
      lon: 88, lat: 6, width: 43, height: 29,
      layers: ['boundaries'],
      labels: [[78, 15.2, 'India'], [80.8, 7.5, 'Sri Lanka'], [98.35, 7.9, 'Phuket'], [98, 4, 'Sumatra'], [89.5, -6, 'Indiahavet'], [95, 12, 'Andamanhavet']]
    },
    'nepal-myanmar': {
      lon: 90, lat: 25, width: 32, height: 22,
      layers: ['boundaries'],
      markers: [[84.731, 28.231, 'A'], [95.926, 21.996, 'B']],
      labels: [[82, 25.4, 'India'], [80.95, 29.7, 'Nepal'], [96.6, 18.7, 'Myanmar'], [88.5, 16.7, 'Bengalbukta']]
    },
    'andes-relief': {
      lon: -70.7, lat: -23.6, width: 18, height: 13,
      terrain: true, layers: [],
      markers: [[-71.5, -24.1, '1'], [-68.2, -23.5, '2']]
    },
    'japan-relief': {
      lon: 141.8, lat: 38.6, width: 14, height: 11,
      terrain: true, layers: [],
      markers: [[143.7, 38, '1'], [139.7, 37.9, '2']]
    },
    'iceland-relief': {
      lon: -22, lat: 63.7, width: 29, height: 14,
      terrain: true, layers: [],
      markers: [[-29.4, 60, '1'], [-20, 64.7, '2'], [-18.3, 67.5, '3']]
    },
    'hawaii-relief': {
      lon: -160, lat: 21.6, width: 14, height: 9,
      terrain: true, layers: [],
      markers: [[-155.5, 19.6, '1'], [-159.6, 22.05, '2'], [-164, 23.8, '3']]
    },
    'indonesia-labels': {
      lon: 116.5, lat: -6.8, width: 26, height: 14,
      terrain: true, layers: [],
      markers: [[109, -10.2, 'A'], [110.45, -7.54, 'B'], [111.5, -4.55, 'C'], [125.8, -5.1, 'D']]
    }
  };
  const preset = Object.hasOwn(cases, params.get('case')) ? cases[params.get('case')] : cases.world;
  const camera = { lon: preset.lon, lat: preset.lat, zoom: 1 };
  const viewport = document.querySelector('.map');
  const canvas = viewport.querySelector('canvas');
  const ctx = canvas.getContext('2d');
  const status = document.querySelector('#status');
  const selection = document.querySelector('#selection');
  const inputs = [...document.querySelectorAll('.layers input')];
  const allowed = new Set(preset.allowed ?? preset.layers);
  const enabled = new Set(preset.layers);
  const background = preset.terrain ? 'terrain' : 'base';
  const layersForm = document.querySelector('.layers');
  const data = new Map();
  const loading = new Set();
  const failed = new Set();
  const layerNames = { base: 'kystlinjer', terrain: 'terreng og havbunn', boundaries: 'plategrenser', quakes: 'jordskjelv', volcanoes: 'vulkaner', age: 'havbunnens alder' };
  const lineDashes = { convergent: [], divergent: [6, 3], transform: [2, 3], other: [9, 4, 2, 4] };
  const depthColors = ['shallow', 'intermediate', 'deep'];
  const worker = new Worker(new URL('exercise-map-data.js?v=20261205-2', document.currentScript.src));
  let width = 0;
  let height = 0;
  let dpr = 1;
  let frame = 0;
  let visible = true;

  function updateStatus() {
    const relevant = layer => layer === background || layer === 'base' || enabled.has(layer);
    const missing = [...failed].filter(relevant).map(layer => layerNames[layer]);
    const waiting = [...loading].filter(relevant).map(layer => layerNames[layer]);
    status.textContent = missing.length
      ? 'Kunne ikke laste ' + missing.join(', ') + '.'
      : waiting.length ? 'Laster ' + waiting.join(', ') + ' …' : '';
    status.hidden = !status.textContent;
  }

  function requestLayer(layer) {
    if (data.has(layer) || loading.has(layer)) return;
    failed.delete(layer);
    loading.add(layer);
    worker.postMessage(layer);
  }

  function pathWithLines(lines) {
    const path = new Path2D();
    for (const line of lines) {
      let previous;
      for (const [longitude, latitude] of line) {
        const lon = previous === undefined ? longitude : unwrap(longitude, previous);
        if (previous === undefined) path.moveTo(lon, -latitude);
        else path.lineTo(lon, -latitude);
        previous = lon;
      }
    }
    return path;
  }

  function landPath(features) {
    const path = new Path2D();
    for (const { geometry } of features) {
      const polygons = geometry.type === 'Polygon' ? [geometry.coordinates] : geometry.coordinates;
      for (const polygon of polygons) {
        for (const ring of polygon) {
          for (const [index, [lon, lat]] of ring.entries()) {
            if (index) path.lineTo(lon, -lat);
            else path.moveTo(lon, -lat);
          }
          path.closePath();
        }
      }
    }
    return path;
  }

  worker.addEventListener('message', ({ data: message }) => {
    const { layer, failed: unavailable } = message;
    let value = message.data;
    loading.delete(layer);
    if (unavailable) {
      failed.add(layer);
      if (layer === 'terrain') requestLayer('base');
    } else {
      if (layer === 'base') value = landPath(value);
      if (layer === 'boundaries') value = Object.entries(value).map(([kind, lines]) => [kind, pathWithLines(lines)]);
      data.set(layer, value);
    }
    updateStatus();
    schedule();
  });
  worker.addEventListener('error', () => {
    for (const layer of loading) failed.add(layer);
    loading.clear();
    updateStatus();
  });

  function applyLayers() {
    for (const input of inputs) {
      const layer = input.value;
      const selected = allowed.has(layer) && input.checked;
      if (selected) {
        enabled.add(layer);
        requestLayer(layer);
      } else {
        enabled.delete(layer);
      }
      document.querySelector('[data-layer="' + layer + '"]').hidden = !selected;
    }
    selection.hidden = true;
    updateStatus();
    schedule();
  }

  for (const input of inputs) {
    const available = allowed.has(input.value);
    input.checked = enabled.has(input.value);
    input.disabled = !available;
    input.closest('label').hidden = !available;
    input.addEventListener('change', applyLayers);
  }
  for (const source of document.querySelectorAll('[data-source]')) {
    const layer = source.dataset.source;
    source.hidden = layer !== background && !allowed.has(layer);
  }
  document.querySelector('[data-layer="terrain"]').hidden = !preset.terrain;
  layersForm.hidden = !allowed.size;
  layersForm.addEventListener('submit', event => event.preventDefault());
  if (preset.markers) {
    const markers = new Intl.ListFormat('nb').format(preset.markers.map(([, , label]) => label));
    canvas.setAttribute('aria-label', 'Kart med punktene ' + markers + '. Dra eller bruk piltastene for å flytte kartet. Bruk pluss og minus for å zoome.');
  }
  requestLayer(background);
  applyLayers();

  function measure() {
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    dpr = Math.min(devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    schedule();
  }

  function scale() {
    return camera.zoom * Math.min(width / preset.width, height / preset.height);
  }

  function unwrap(lon, near) {
    return lon + 360 * Math.round((near - lon) / 360);
  }

  function clampCamera() {
    camera.lon = unwrap(camera.lon, 0);
    camera.lat = Math.max(-85, Math.min(85, camera.lat));
  }

  function screen(lon, lat, pixels) {
    return [(unwrap(lon, camera.lon) - camera.lon) * pixels + width / 2, (camera.lat - lat) * pixels + height / 2];
  }

  function world(x, y) {
    const pixels = scale();
    return [camera.lon + (x - width / 2) / pixels, camera.lat - (y - height / 2) / pixels];
  }

  function worldOffsets(pixels) {
    const halfWidth = width / 2 / pixels;
    const first = Math.floor((camera.lon - halfWidth + 180) / 360);
    const last = Math.floor((camera.lon + halfWidth + 180) / 360);
    const offsets = [];
    for (let i = first; i <= last; i++) offsets.push(i * 360);
    return offsets;
  }

  function setWorldTransform(pixels, offset) {
    ctx.setTransform(dpr * pixels, 0, 0, dpr * pixels,
      dpr * (width / 2 - (camera.lon - offset) * pixels), dpr * (height / 2 + camera.lat * pixels));
  }

  function drawGrid(pixels, color) {
    const step = pixels < 3 ? 30 : pixels < 7 ? 10 : 5;
    const [left, top] = world(0, 0);
    const [right, bottom] = world(width, height);
    ctx.strokeStyle = color('--grid');
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let lon = Math.ceil(left / step) * step; lon < right; lon += step) {
      const x = (lon - camera.lon) * pixels + width / 2;
      ctx.moveTo(x, Math.max(0, (camera.lat - 90) * pixels + height / 2));
      ctx.lineTo(x, Math.min(height, (camera.lat + 90) * pixels + height / 2));
    }
    for (let lat = Math.ceil(Math.max(bottom, -90) / step) * step; lat < Math.min(top, 90); lat += step) {
      const y = (camera.lat - lat) * pixels + height / 2;
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
    }
    ctx.stroke();
  }

  function drawBase(pixels, offsets, color) {
    const land = data.get('base');
    const terrain = data.get('terrain');
    const age = enabled.has('age') && data.get('age');
    for (const offset of offsets) {
      setWorldTransform(pixels, offset);
      if (terrain) ctx.drawImage(terrain, -180, -90, 360, 180);
      if (age) ctx.drawImage(age, -180, -90, 360, 180);
      if (land) {
        ctx.fillStyle = color('--land');
        ctx.strokeStyle = color('--coast');
        ctx.lineWidth = .8 / pixels;
        ctx.fill(land, 'evenodd');
        ctx.stroke(land);
      }
    }
  }

  function drawLines(pixels, offsets, color) {
    const allLines = enabled.has('boundaries') && data.get('boundaries');
    if (!allLines) return;
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    for (const offset of offsets) {
      setWorldTransform(pixels, offset);
      for (const [kind, path] of allLines) {
        ctx.lineWidth = 3.8 / pixels;
        ctx.strokeStyle = '#ffffffbf';
        ctx.stroke(path);
        ctx.strokeStyle = color('--' + kind);
        ctx.lineWidth = 1.85 / pixels;
        ctx.setLineDash(lineDashes[kind].map(length => length / pixels));
        ctx.stroke(path);
        ctx.setLineDash([]);
      }
    }
  }

  function depthIndex(depth) {
    return depth < 70 ? 0 : depth < 300 ? 1 : 2;
  }

  function visitQuakes(visit) {
    const triples = enabled.has('quakes') && data.get('quakes');
    if (!triples) return;
    for (let i = 0; i < triples.length; i += 3) visit(triples[i], triples[i + 1], triples[i + 2]);
  }

  function drawPoints(pixels, color) {
    const circles = depthColors.map(() => new Path2D());
    const radius = pixels < 2.2 ? 1 : pixels < 9 ? 1.6 : 2.2;
    visitQuakes((lon, lat, depth) => {
      const [x, y] = screen(lon, lat, pixels);
      if (x < -radius || x > width + radius || y < -radius || y > height + radius) return;
      const path = circles[depthIndex(depth)];
      path.moveTo(x + radius, y);
      path.arc(x, y, radius, 0, 2 * Math.PI);
    });
    for (const [index, path] of circles.entries()) {
      ctx.globalAlpha = .68;
      ctx.fillStyle = color('--' + depthColors[index]);
      ctx.fill(path);
    }
    ctx.globalAlpha = 1;

    const volcanoes = enabled.has('volcanoes') && data.get('volcanoes');
    if (!volcanoes) return;
    const triangles = new Path2D();
    const size = pixels < 2.2 ? 2 : 4;
    for (const [lon, lat] of volcanoes) {
      const [x, y] = screen(lon, lat, pixels);
      if (x < -size || x > width + size || y < -size || y > height + size) continue;
      triangles.moveTo(x, y - size);
      triangles.lineTo(x + size, y + size);
      triangles.lineTo(x - size, y + size);
      triangles.closePath();
    }
    ctx.fillStyle = color('--volcano');
    ctx.strokeStyle = color('--paper');
    ctx.lineWidth = 1;
    ctx.stroke(triangles);
    ctx.fill(triangles);
  }

  function drawLabels(pixels, color) {
    ctx.fillStyle = color('--ink');
    ctx.strokeStyle = color('--paper');
    ctx.font = '600 12px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.lineWidth = 3;
    for (const [lon, lat, text] of preset.labels ?? []) {
      const [x, y] = screen(lon, lat, pixels);
      if (x > 20 && x < width - 20 && y > 17 && y < height - 8) {
        ctx.strokeText(text, x, y);
        ctx.fillText(text, x, y);
      }
    }
  }

  function drawMarkers(pixels) {
    ctx.font = 'bold 14px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (const [lon, lat, label] of preset.markers ?? []) {
      const [x, y] = screen(lon, lat, pixels);
      if (x < 0 || x > width || y < 0 || y > height) continue;
      ctx.beginPath();
      ctx.arc(x, y, 12, 0, 2 * Math.PI);
      ctx.fillStyle = '#143e35';
      ctx.fill();
      ctx.strokeStyle = '#fff';
      ctx.lineWidth = 2.5;
      ctx.stroke();
      ctx.fillStyle = '#fff';
      ctx.fillText(label, x, y + .3);
    }
    ctx.textBaseline = 'alphabetic';
  }

  function draw() {
    if (!width || !height || !visible) return;
    const css = getComputedStyle(document.documentElement);
    const color = name => css.getPropertyValue(name).trim();
    const pixels = scale();
    const offsets = worldOffsets(pixels);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = color('--water');
    ctx.fillRect(0, 0, width, height);
    drawBase(pixels, offsets, color);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (!preset.terrain) drawGrid(pixels, color);
    drawLines(pixels, offsets, color);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    drawPoints(pixels, color);
    drawLabels(pixels, color);
    if (preset.markers) drawMarkers(pixels);
  }

  function schedule() {
    if (!frame) frame = requestAnimationFrame(() => {
      frame = 0;
      draw();
    });
  }

  function zoomTo(factor, x = width / 2, y = height / 2, nextX = x, nextY = y) {
    if (!width || !height) return;
    const [lon, lat] = world(x, y);
    const minZoom = Math.max(preset.width / 360, preset.height / 180);
    camera.zoom = Math.min(14, Math.max(minZoom, camera.zoom * factor));
    const pixels = scale();
    camera.lon = lon - (nextX - width / 2) / pixels;
    camera.lat = lat + (nextY - height / 2) / pixels;
    clampCamera();
    selection.hidden = true;
    schedule();
  }

  function pan(dx, dy) {
    const pixels = scale();
    if (!pixels) return;
    camera.lon -= dx / pixels;
    camera.lat += dy / pixels;
    clampCamera();
    selection.hidden = true;
    schedule();
  }

  function reset() {
    Object.assign(camera, { lon: preset.lon, lat: preset.lat, zoom: 1 });
    selection.hidden = true;
    schedule();
  }

  function inspect(x, y) {
    const pixels = scale();
    let nearest;
    let distance = 10;
    const consider = (lon, lat, text) => {
      const [sx, sy] = screen(lon, lat, pixels);
      const delta = Math.hypot(x - sx, y - sy);
      if (delta < distance) {
        nearest = text;
        distance = delta;
      }
    };
    const volcanoes = enabled.has('volcanoes') && data.get('volcanoes');
    if (volcanoes) {
      for (const [lon, lat, name] of volcanoes) consider(lon, lat, name);
    }
    visitQuakes((lon, lat, depth) => consider(lon, lat, depth));
    selection.textContent = typeof nearest === 'number' ? 'Jordskjelv · ' + Math.round(nearest) + ' km dypt' : nearest || '';
    selection.hidden = !selection.textContent;
  }

  document.querySelector('#zoom-in').onclick = () => zoomTo(1.45);
  document.querySelector('#zoom-out').onclick = () => zoomTo(1 / 1.45);
  document.querySelector('#reset').onclick = reset;

  function relative(event) {
    const rect = canvas.getBoundingClientRect();
    return [event.clientX - rect.left, event.clientY - rect.top];
  }
  canvas.addEventListener('wheel', event => {
    event.preventDefault();
    zoomTo(Math.exp(Math.max(-150, Math.min(150, -event.deltaY)) * .003), ...relative(event));
  }, { passive: false });
  canvas.addEventListener('dblclick', event => zoomTo(1.6, ...relative(event)));
  canvas.addEventListener('keydown', event => {
    const actions = {
      '+': () => zoomTo(1.45),
      '=': () => zoomTo(1.45),
      '-': () => zoomTo(1 / 1.45),
      Home: reset,
      ArrowUp: () => pan(0, 46),
      ArrowDown: () => pan(0, -46),
      ArrowLeft: () => pan(46, 0),
      ArrowRight: () => pan(-46, 0)
    };
    if (!Object.hasOwn(actions, event.key)) return;
    event.preventDefault();
    actions[event.key]();
  });

  const pointers = new Map();
  let moved = false;
  function pinch() {
    const [[ax, ay], [bx, by]] = pointers.values();
    return { mid: [(ax + bx) / 2, (ay + by) / 2], distance: Math.hypot(ax - bx, ay - by) };
  }
  canvas.addEventListener('pointerdown', event => {
    if (event.button !== 0) return;
    canvas.setPointerCapture(event.pointerId);
    moved = pointers.size > 0;
    pointers.set(event.pointerId, relative(event));
    canvas.dataset.dragging = '';
  });
  canvas.addEventListener('pointermove', event => {
    const previous = pointers.get(event.pointerId);
    if (!previous) return;
    const before = pointers.size > 1 ? pinch() : null;
    const current = relative(event);
    pointers.set(event.pointerId, current);
    if (before) {
      const after = pinch();
      zoomTo(after.distance / Math.max(1, before.distance), ...before.mid, ...after.mid);
      return;
    }
    const dx = current[0] - previous[0];
    const dy = current[1] - previous[1];
    if (dx || dy) {
      moved = true;
      pan(dx, dy);
    }
  });
  function release(event) {
    if (!pointers.delete(event.pointerId)) return;
    if (event.type === 'pointerup' && !moved && !pointers.size) inspect(...relative(event));
    if (!pointers.size) delete canvas.dataset.dragging;
  }
  for (const event of ['pointerup', 'pointercancel', 'lostpointercapture']) canvas.addEventListener(event, release);

  function setTheme(dark) {
    document.documentElement.dataset.theme = dark ? 'dark' : 'light';
    schedule();
  }
  try { setTheme(localStorage.getItem('geoDarkMode') === '1'); } catch {}
  window.addEventListener('message', event => {
    if (event.source !== parent || event.origin !== location.origin || event.data?.type !== 'geo-exercise-map-host') return;
    if (typeof event.data.dark === 'boolean') setTheme(event.data.dark);
    if (typeof event.data.visible === 'boolean') {
      visible = event.data.visible;
      if (visible) schedule();
    }
  });
  new ResizeObserver(measure).observe(viewport);
  measure();
})();
