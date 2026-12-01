const regionColors = {
  main: {
    edge: '#b5afd8',
    lightEdge: '#786b97',
    stops: [
      [0, '#7b90e7', .37],
      [.47, '#ab9ad5', .36],
      [.75, '#d7a187', .31],
      [1, '#d27780', .41]
    ]
  },
  giant: {
    edge: '#f2b188',
    lightEdge: '#a6674e',
    stops: [
      [0, '#e5bf85', .36],
      [.53, '#d78e74', .42],
      [1, '#d86471', .48]
    ]
  },
  super: {
    edge: '#e1abd4',
    lightEdge: '#946789',
    stops: [
      [0, '#839ce2', .39],
      [.54, '#ab81c1', .46],
      [1, '#ce7d87', .45]
    ]
  },
  white: {
    edge: '#a6d8f2',
    lightEdge: '#568199',
    stops: [
      [0, '#83b8ec', .44],
      [.56, '#77b5da', .39],
      [1, '#a4bccd', .35]
    ]
  },
  subgiant: {
    edge: '#d0bfdc',
    lightEdge: '#88788e',
    stops: [
      [0, '#ab9ecf', .35],
      [1, '#dac09b', .38]
    ]
  }
};

const number = value => Number(value.toFixed(2));

function gradientStops(stops, opacityScale) {
  return stops.map(([offset, color, opacity]) =>
    `<stop offset="${offset}" stop-color="${color}" stop-opacity="${number(opacity * opacityScale)}"/>`
  ).join('');
}

const darkSurface = {
  frame: ['#17233c', '#121d33', '#151c31'],
  plot: ['#121e34', '#0e192d', '#141b30'],
  cobalt: ['#495a9c', '#263b72'], violet: ['#595286', '#271f51'], ruby: ['#9c5364', '#623d5c']
};
const lightSurface = {
  frame: ['#f6f8fc', '#ffffff', '#faf9fc'],
  plot: ['#f4f8ff', '#ffffff', '#fffaf7'],
  cobalt: ['#c4d8f5', '#e1ebf9'], violet: ['#e1dcea', '#eeeaf4'], ruby: ['#efd6c9', '#f5e7e0']
};

export function chartArtwork({w, h, left, right, top, bottom}, light = false) {
  const width = number(right - left);
  const height = number(bottom - top);
  const {frame, plot, cobalt, violet, ruby} = light ? lightSurface : darkSurface;
  const background = (gradient, opacity) =>
    `<rect x="${left}" y="${top}" width="${width}" height="${height}" fill="url(#${gradient})" opacity="${opacity}"/>`;
  return `<defs>
    <linearGradient id="hr-art-frame" x1="0" x2="1" y1="0" y2="1">
      <stop stop-color="${frame[0]}"/>
      <stop offset=".55" stop-color="${frame[1]}"/>
      <stop offset="1" stop-color="${frame[2]}"/>
    </linearGradient>
    <linearGradient id="hr-art-plot" x1="0" x2=".9" y1="0" y2="1">
      <stop stop-color="${plot[0]}"/>
      <stop offset=".53" stop-color="${plot[1]}"/>
      <stop offset="1" stop-color="${plot[2]}"/>
    </linearGradient>
    <radialGradient id="hr-art-cobalt" cx=".14" cy=".23" r=".72">
      <stop stop-color="${cobalt[0]}" stop-opacity=".34"/>
      <stop offset=".5" stop-color="${cobalt[1]}" stop-opacity=".22"/>
      <stop offset="1" stop-color="${cobalt[1]}" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="hr-art-violet" cx=".55" cy=".50" r=".66">
      <stop stop-color="${violet[0]}" stop-opacity=".26"/>
      <stop offset="1" stop-color="${violet[1]}" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="hr-art-ruby" cx=".97" cy=".25" r=".75">
      <stop stop-color="${ruby[0]}" stop-opacity=".27"/>
      <stop offset=".57" stop-color="${ruby[1]}" stop-opacity=".12"/>
      <stop offset="1" stop-color="${ruby[1]}" stop-opacity="0"/>
    </radialGradient>
    <filter id="hr-art-region-mist" x="-26%" y="-26%" width="152%" height="152%" color-interpolation-filters="sRGB">
      <feGaussianBlur stdDeviation="5.2"/>
    </filter>
    ${Object.entries(regionColors).map(([group, theme]) =>
      `<linearGradient id="hr-art-region-${group}" x1="0" x2="1" y1="0" y2=".12">${gradientStops(theme.stops, light ? .64 : 1)}</linearGradient>`
    ).join('')}
  </defs>
  <g data-hr-chart-artwork="true" aria-hidden="true" pointer-events="none">
    <rect width="${w}" height="${h}" rx="8" fill="url(#hr-art-frame)"/>
    ${background('hr-art-plot', 1)}
    ${background('hr-art-cobalt', 1)}
    ${background('hr-art-violet', .78)}
    ${background('hr-art-ruby', .87)}
  </g>`;
}

function roundedOutline(vertices) {
  const coordinate = ([x, y]) => `${number(x)} ${number(y)}`;
  const between = ([x, y], [nextX, nextY]) => coordinate([(x + nextX) / 2, (y + nextY) / 2]);
  return 'M' + between(vertices.at(-1), vertices[0]) + vertices.map((vertex, index) =>
    'Q' + coordinate(vertex) + ' ' + between(vertex, vertices[(index + 1) % vertices.length])
  ).join('') + 'Z';
}

export function stellarRegion(region, X, Y, light = false) {
  const {group, polygon} = region;
  if (!Object.hasOwn(regionColors, group)) return '';
  const vertices = [];
  const sideLength = polygon.length / 2;
  for (let index = 0; index < polygon.length; index++) {
    const [temperature, luminosity] = polygon[index];
    const [nextTemperature, nextLuminosity] = polygon[(index + 1) % polygon.length];
    vertices.push([X(temperature), Y(luminosity)]);
    // Sample the long edges in physical log coordinates. Leave their end
    // caps unsampled so the same smoothing can round both ends naturally.
    if ((index + 1) % sideLength !== 0) {
      const middleTemperature = Math.sqrt(temperature * nextTemperature);
      const middleLuminosity = Math.sqrt(luminosity * nextLuminosity);
      vertices.push([X(middleTemperature), Y(middleLuminosity)]);
    }
  }
  if (vertices.length < 3 || vertices.some(vertex => vertex.some(value => !Number.isFinite(value)))) return '';
  const outline = roundedOutline(vertices);
  const ink = light ? regionColors[group].lightEdge : regionColors[group].edge;
  return `<path d="${outline}" fill="${ink}" opacity="${light ? .06 : .13}" filter="url(#hr-art-region-mist)" aria-hidden="true"/>
    <path d="${outline}" data-region="${group}" fill="url(#hr-art-region-${group})"
      stroke="${ink}" stroke-opacity=".48" stroke-width="1.15" stroke-linejoin="round"/>`;
}

// An illustrative palette for plotted points. Equal-size symbols use colour
// for effective temperature independently of their displayed luminosity.
const temperatureColors = [
  // Kelvin, starlight on dark, and the corresponding inks on light.
  [2300, [237, 114, 120], [154, 36, 65]],
  [2900, [248, 135, 119], [170, 45, 45]],
  [3500, [255, 161, 122], [168, 59, 32]],
  [4400, [255, 194, 146], [157, 73, 17]],
  [5772, [255, 232, 180], [137, 89, 15]],
  [7200, [253, 241, 218], [111, 94, 71]],
  [10000, [222, 236, 255], [81, 100, 126]],
  [14500, [186, 214, 255], [61, 100, 150]],
  [22000, [153, 189, 255], [47, 88, 164]],
  [35000, [130, 169, 248], [44, 76, 167]],
  [50000, [114, 155, 245], [50, 64, 161]]
];

export function starAppearance(temperature, light = false) {
  const last = temperatureColors.at(-1);
  const first = temperatureColors[0];
  const kelvin = Number.isFinite(temperature) ? Math.min(last[0], Math.max(first[0], temperature)) : 5772;
  const upper = temperatureColors.findIndex(([stop]) => kelvin <= stop);
  const lowerStop = temperatureColors[Math.max(0, upper - 1)];
  const upperStop = temperatureColors[upper];
  const low = lowerStop[0], high = upperStop[0];
  const palette = light ? 2 : 1;
  const start = lowerStop[palette], end = upperStop[palette];
  const fraction = high === low ? 0 : Math.log(kelvin / low) / Math.log(high / low);
  return '#' + start.map((channel, index) =>
    Math.round(channel + (end[index] - channel) * fraction).toString(16).padStart(2, '0')
  ).join('');
}
