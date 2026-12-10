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
      lon: -63, lat: -15, width: 219, height: 101,
      layers: ['age'],
      labels: [[-57, -12, 'Sør-Amerika'], [19, -8, 'Afrika'], [-25, -37, 'Sør-Atlanteren'], [-131, -21, 'Stillehavet']]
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
      terrain: true, layers: ['boundaries'],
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
    },
    selenga: {
      lon: 106.46, lat: 52.25, width: .65, height: .30,
      terrain: true, satellite: true, layers: [],
      labels: [[106.23, 52.34, 'Bajkalsjøen'], [106.6073, 52.1296, 'Selenga']]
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
  const boundaryStrokes = {
    convergent: { width: 2.8, dash: [] },
    divergent: { width: 2.7, dash: [11, 6] },
    transform: { width: 2.6, dash: [1, 6] },
    other: { width: 1.7, dash: [8, 5, 1, 5] }
  };
  for (const path of document.querySelectorAll('[data-boundary-symbol]')) {
    const kind = path.dataset.boundarySymbol;
    const style = boundaryStrokes[kind];
    path.setAttribute('stroke', `var(--${kind})`);
    path.setAttribute('stroke-width', style.width);
    if (style.dash.length) path.setAttribute('stroke-dasharray', style.dash.join(' '));
  }
  const depthColors = ['shallow', 'intermediate', 'deep'];
  const worker = new Worker(new URL('exercise-map-data.js?v=20261205-2', document.currentScript.src));
  const earthLink = document.querySelector('#earth-link');
  const tileNotice = document.querySelector('#tile-notice');
  const tileCache = new Map();
  const latitudeFactor = preset.terrain ? Math.cos(preset.lat * Math.PI / 180) : 1;
  let activeTiles = 0;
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
  document.querySelector('[data-layer="terrain"]').hidden = !preset.terrain || preset.satellite;
  document.querySelector('#satellite-credit').hidden = !preset.satellite;
  let photoVisible = false;
  let drawSelenga;
  if (preset.satellite) {
    const switcher = document.querySelector('#selenga-views');
    const mapButton = document.querySelector('#show-map');
    const photoButton = document.querySelector('#show-photo');
    const photo = document.querySelector('#selenga-photo');
    const picture = photo.querySelector('img');
    const locator = document.querySelector('#selenga-locator');
    const channelControl = document.querySelector('#selenga-channel-control');
    const channels = document.querySelector('#selenga-channels');
    let waterways;
    switcher.hidden = false;
    const riverData = new URL('selenga-rivers.geojson', document.currentScript.src);
    fetch(riverData).then(response => {
      if (!response.ok) throw Error(response.status);
      return response.json();
    }).then(feature => {
      waterways = pathWithLines(feature.geometry.coordinates);
      schedule();
    }).catch(() => {
      channels.disabled = true;
      channelControl.hidden = true;
    });
    channels.addEventListener('change', schedule);
    drawSelenga = pixels => {
      if (waterways && channels.checked) {
        ctx.save();
        setWorldTransform(pixels, 0);
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.lineWidth = 2.2 / pixels;
        ctx.strokeStyle = '#133a52c9';
        ctx.stroke(waterways);
        ctx.lineWidth = 1.12 / pixels;
        ctx.strokeStyle = '#6dcde3ee';
        ctx.stroke(waterways);
        ctx.restore();
      }
      // Author's geotag for the aerial photograph, not an estimated image footprint.
      const [x, y] = screen(106.3565, 52.2828, pixels);
      locator.hidden = x < 1 || x > width - 65 || y < 12 || y > height - 12;
      if (!locator.hidden) {
        locator.style.left = x + 'px';
        locator.style.top = y + 'px';
      }
    };
    document.querySelector('#gebco-credit').hidden = true;
    viewport.setAttribute('aria-label', 'Selengas utløp i Bajkalsjøen');
    tileNotice.textContent = 'Deler av satellittkartet er utilgjengelige. Du kan se stedet på flyfotoet.';
    function setPhoto(show) {
      photoVisible = show;
      if (show && !picture.hasAttribute('src')) {
        picture.src = 'https://imaggeo.egu.eu/media/thumbs/previews/2014/02/25/2049/2049.webp.960x720_q85.webp';
      }
      photo.hidden = !show;
      canvas.hidden = show;
      locator.hidden = true;
      channelControl.hidden = show || channels.disabled;
      viewport.querySelector('.zoom').hidden = show;
      tileNotice.hidden = true;
      earthLink.hidden = show;
      document.querySelector('#satellite-credit').hidden = show;
      document.querySelector('.sources').hidden = show;
      mapButton.setAttribute('aria-pressed', String(!show));
      photoButton.setAttribute('aria-pressed', String(show));
      if (!show) measure();
    }
    mapButton.onclick = () => setPhoto(false);
    photoButton.onclick = () => setPhoto(true);
    locator.onclick = () => {
      setPhoto(true);
      photoButton.focus();
    };
  }
  earthLink.hidden = !preset.terrain;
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
    return camera.zoom * Math.min(width / preset.width, height * latitudeFactor / preset.height);
  }

  function unwrap(lon, near) {
    return lon + 360 * Math.round((near - lon) / 360);
  }

  function clampCamera() {
    camera.lon = unwrap(camera.lon, 0);
    camera.lat = Math.max(-85, Math.min(85, camera.lat));
  }

  function screen(lon, lat, pixels) {
    return [(unwrap(lon, camera.lon) - camera.lon) * pixels + width / 2, (camera.lat - lat) * pixels / latitudeFactor + height / 2];
  }

  function world(x, y) {
    const pixels = scale();
    return [camera.lon + (x - width / 2) / pixels, camera.lat - (y - height / 2) * latitudeFactor / pixels];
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
    const vertical = pixels / latitudeFactor;
    ctx.setTransform(dpr * pixels, 0, 0, dpr * vertical,
      dpr * (width / 2 - (camera.lon - offset) * pixels), dpr * (height / 2 + camera.lat * vertical));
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
      if (age) {
        ctx.globalAlpha = enabled.has('boundaries') ? .55 : 1;
        ctx.drawImage(age, -180, -90, 360, 180);
        ctx.globalAlpha = 1;
      }
      if (land) {
        ctx.fillStyle = color('--land');
        ctx.strokeStyle = color('--coast');
        ctx.lineWidth = .8 / pixels;
        ctx.fill(land, 'evenodd');
        ctx.stroke(land);
      }
    }
  }

  // Both services use a geographic grid with its origin at 180°W, 90°N.
  // Keep the bundled world relief underneath while higher resolution tiles load.
  function tileUrl(level, column, row, span) {
    if (preset.satellite) {
      return 'https://tiles.maps.eox.at/wmts/1.0.0/s2cloudless/default/WGS84/' +
        [level, row, column].join('/') + '.jpg';
    }
    const west = -180 + column * span;
    const north = 90 - row * span;
    const query = new URLSearchParams({
      SERVICE: 'WMS', VERSION: '1.3.0', REQUEST: 'GetMap', LAYERS: 'GEBCO_LATEST',
      STYLES: '', CRS: 'EPSG:4326', BBOX: [north - span, west, north, west + span].join(','),
      WIDTH: '256', HEIGHT: '256', FORMAT: 'image/jpeg'
    });
    return 'https://wms.gebco.net/mapserv?' + query;
  }

  function fetchTile(key, url, attempts) {
    const image = new Image();
    const entry = { image, ready: false, failedAt: 0, attempts };
    tileCache.set(key, entry);
    activeTiles++;
    image.onload = image.onerror = event => {
      activeTiles--;
      entry.ready = event.type === 'load' && image.naturalWidth > 0;
      if (entry.ready && preset.satellite) {
        const enhanced = document.createElement('canvas');
        enhanced.width = image.naturalWidth;
        enhanced.height = image.naturalHeight;
        const raster = enhanced.getContext('2d');
        raster.filter = 'brightness(1.53) saturate(1.6) contrast(1.06)';
        raster.drawImage(image, 0, 0);
        entry.image = enhanced;
      }
      if (!entry.ready) {
        entry.failedAt = Date.now();
        if (attempts < 2) setTimeout(schedule, 12500);
      }
      schedule();
    };
    image.src = url;
  }

  function drawDetail(pixels) {
    const level = Math.max(0, Math.min(preset.satellite ? 15 : 8,
      Math.round(Math.log2(pixels * Math.min(dpr, 1.5) * 180 / (256 * latitudeFactor)))));
    const rows = 2 ** level, cols = 2 * rows, span = 180 / rows;
    const [west, north] = world(0, 0), [east, south] = world(width, height);
    const startRow = Math.max(0, Math.floor((90 - north) / span));
    const endRow = Math.min(rows - 1, Math.ceil((90 - south) / span) - 1);
    const requests = [];
    let failedCount = 0;
    for (let row = startRow; row <= endRow; row++) {
      for (let col = Math.floor((west + 180) / span); col < Math.ceil((east + 180) / span); col++) {
        const column = ((col % cols) + cols) % cols;
        const key = [level, column, row].join('/');
        const entry = tileCache.get(key);
        const left = Math.round((col * span - 180 - west) * pixels * dpr) / dpr;
        const right = Math.round(((col + 1) * span - 180 - west) * pixels * dpr) / dpr;
        const top = Math.round((north - 90 + row * span) * pixels * dpr / latitudeFactor) / dpr;
        const bottom = Math.round((north - 90 + (row + 1) * span) * pixels * dpr / latitudeFactor) / dpr;
        if (entry?.ready) {
          ctx.drawImage(entry.image, left, top, right - left, bottom - top);
          tileCache.delete(key);
          tileCache.set(key, entry);
          continue;
        }
        if (entry?.failedAt) failedCount++;
        if (!entry || (entry.failedAt && entry.attempts < 2 && Date.now() - entry.failedAt > 12000)) {
          requests.push({ key, column, row, attempts: (entry?.attempts || 0) + 1,
            distance: Math.hypot((left + right - width) / 2, (top + bottom - height) / 2) });
        }
        for (let steps = 1; steps <= level; steps++) {
          const factor = 2 ** steps;
          const parentTile = tileCache.get([level - steps, Math.floor(column / factor), Math.floor(row / factor)].join('/'));
          if (!parentTile?.ready) continue;
          const tileSize = 256 / factor;
          ctx.drawImage(parentTile.image, (column % factor) * tileSize, (row % factor) * tileSize,
            tileSize, tileSize, left, top, right - left, bottom - top);
          break;
        }
      }
    }
    for (const request of requests.sort((a, b) => a.distance - b.distance)) {
      if (activeTiles >= 6) break;
      fetchTile(request.key, tileUrl(level, request.column, request.row, span), request.attempts);
    }
    for (const [key, entry] of tileCache) {
      if (tileCache.size <= 144) break;
      if (entry.ready || entry.failedAt) tileCache.delete(key);
    }
    tileNotice.hidden = failedCount === 0;
    const viewMetres = Math.max(300, Math.round(111320 * height * latitudeFactor / pixels * 1.55));
    earthLink.href = 'https://earth.google.com/web/@' + camera.lat.toFixed(5) + ',' +
      camera.lon.toFixed(5) + ',0a,' + viewMetres + 'd,35y,0h,0t,0r';
  }

  function drawLines(pixels, offsets, color) {
    const allLines = enabled.has('boundaries') && data.get('boundaries');
    if (!allLines) return;
    ctx.save();
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    for (const offset of offsets) {
      setWorldTransform(pixels, offset);
      for (const [kind, path] of allLines) {
        const style = boundaryStrokes[kind];
        ctx.setLineDash(style.dash.map(length => length / pixels));
        ctx.lineWidth = (style.width + 1.6) / pixels;
        ctx.strokeStyle = color('--boundary-halo');
        ctx.stroke(path);
        ctx.strokeStyle = color('--' + kind);
        ctx.lineWidth = style.width / pixels;
        ctx.stroke(path);
      }
    }
    ctx.restore();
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
    if (!width || !height || !visible || photoVisible) return;
    const css = getComputedStyle(document.documentElement);
    const color = name => css.getPropertyValue(name).trim();
    const pixels = scale();
    const offsets = worldOffsets(pixels);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = color('--water');
    ctx.fillRect(0, 0, width, height);
    drawBase(pixels, offsets, color);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (preset.terrain) drawDetail(pixels);
    else drawGrid(pixels, color);
    if (drawSelenga) drawSelenga(pixels);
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
    camera.lat = lat + (nextY - height / 2) * latitudeFactor / pixels;
    clampCamera();
    selection.hidden = true;
    schedule();
  }

  function pan(dx, dy) {
    const pixels = scale();
    if (!pixels) return;
    camera.lon -= dx / pixels;
    camera.lat += dy * latitudeFactor / pixels;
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
