import { geographicToUTM } from './projection.js?v=20261101-2';

const presetsByMap = {
  geology: {
    // Ask (Kartverket SSR 126555) is north-east of the ravine terrain in the view.
    ask: { center: [11.025, 60.065], km: 3.1, marker: [11.03469, 60.07163, 'Ask'], layers: ['superficial'], opacity: 42 },
    eidfjord: { center: [7.080, 60.466], km: 4.2, marker: [7.08333, 60.46667, 'Hæreid'], layers: ['superficial'], opacity: 50 },
  },
  marine: {
    gauldalen: { center: [10.29, 63.23], km: 9, layers: ['marine'], opacity: 39 },
    myralokka: { center: [10.7575, 59.933], km: 2.4, marker: [10.757414, 59.935817, 'Myraløkka'], layers: ['marine', 'clay'], opacity: 35 },
  },
};

const geologyLayers = new Map([
  ['losmasser', ['superficial']],
  ['both', ['bedrock', 'superficial']],
  ['topography', []],
]);

function project(lon, lat) {
  if (!(lon >= 4 && lon <= 32 && lat >= 57 && lat <= 72)) return null;
  const [x, north] = geographicToUTM(lon, lat);
  return [x, -north];
}

export function exerciseMapOptions(params, map) {
  if (params.get('embed') !== 'exercise') return null;

  const presets = presetsByMap[map];
  const key = params.get('case');
  const preset = Object.hasOwn(presets, key) ? presets[key] : null;
  const [lon, lat] = preset?.center ?? ['lon', 'lat'].map(name => Number(params.get(name)));
  const km = preset?.km ?? Number(params.get('km'));
  const center = project(lon, lat);
  const view = center && km >= 2 && km <= 1800
    ? { x: center[0], y: center[1], metres: km * 1000 }
    : null;

  const layers = preset?.layers ?? (map === 'marine'
    ? ['marine']
    : geologyLayers.get(params.get('layer')) ?? ['bedrock']);
  const [markerLon, markerLat, label] = preset?.marker ?? (params.get('mark') || '').split(',').slice(0, 2).map(Number);
  const point = project(markerLon, markerLat);

  return {
    view, layers,
    opacity: preset?.opacity ?? (map === 'marine' ? 45 : 50),
    marker: point ? { point, label } : null,
  };
}

export function setupExerciseMap(options, wrap) {
  if (!options) return null;
  document.body.classList.add('exercise-map');
  document.body.setAttribute('data-info-native', '');
  const layers = wrap.querySelector('.layers');
  const legend = wrap.querySelector('.legend');
  layers.open = false;
  layers.hidden = options.layers.length === 0;
  const layerNames = { bedrock: 'Berggrunn', superficial: 'Løsmasser', marine: 'Marin grense' };
  layers.querySelector('summary').textContent = options.layers.length === 1
    ? layerNames[options.layers[0]] : 'Kartlag';

  for (const key of Object.keys(layerNames)) {
    const toggle = layers.querySelector('#' + key + '-layer');
    if (!toggle) continue;
    toggle.checked = options.layers.includes(key);
    toggle.closest('.layer-group')?.toggleAttribute('hidden', !toggle.checked);
    const slider = layers.querySelector('#' + key + '-opacity');
    if (slider) slider.value = String(options.opacity);
    const output = layers.querySelector('#' + key + '-opacity-value');
    if (output) output.textContent = `${options.opacity} %`;
  }

  if (legend) {
    legend.hidden = options.layers.length === 0;
    layers.addEventListener('toggle', () => {
      if (layers.open) legend.open = false;
    });
    legend.addEventListener('toggle', () => {
      if (legend.open) layers.open = false;
    });
  }

  if (!options.marker) return null;
  const marker = document.createElement('span');
  marker.className = 'exercise-map-marker';
  marker.textContent = options.marker.label || '';
  marker.hidden = true;
  if (!options.marker.label) marker.setAttribute('aria-hidden', 'true');
  wrap.append(marker);

  return function positionMarker(screen, width, height) {
    const [x, y] = screen(...options.marker.point);
    marker.hidden = x < 8 || x > width - 8 || y < 10 || y > height - 12;
    marker.style.transform = `translate(${x}px, ${y}px)`;
  };
}
