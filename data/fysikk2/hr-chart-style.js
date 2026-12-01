const regionColors = {
  main: {
    edge: '#b5afd8',
    stops: [
      [0, '#7b90e7', .37],
      [.47, '#ab9ad5', .36],
      [.75, '#d7a187', .31],
      [1, '#d27780', .41]
    ]
  },
  giant: {
    edge: '#f2b188',
    stops: [
      [0, '#e5bf85', .36],
      [.53, '#d78e74', .42],
      [1, '#d86471', .48]
    ]
  },
  super: {
    edge: '#e1abd4',
    stops: [
      [0, '#839ce2', .39],
      [.54, '#ab81c1', .46],
      [1, '#ce7d87', .45]
    ]
  },
  white: {
    edge: '#a6d8f2',
    stops: [
      [0, '#83b8ec', .44],
      [.56, '#77b5da', .39],
      [1, '#a4bccd', .35]
    ]
  },
  subgiant: {
    edge: '#d0bfdc',
    stops: [
      [0, '#ab9ecf', .35],
      [1, '#dac09b', .38]
    ]
  }
};

const number = value => Number(value.toFixed(2));

function gradientStops(stops) {
  return stops.map(([offset, color, opacity]) =>
    `<stop offset="${offset}" stop-color="${color}" stop-opacity="${opacity}"/>`
  ).join('');
}

export function chartArtwork({w, h, left, right, top, bottom}) {
  const width = number(right - left);
  const height = number(bottom - top);
  const background = (gradient, opacity) =>
    `<rect x="${left}" y="${top}" width="${width}" height="${height}" fill="url(#${gradient})" opacity="${opacity}"/>`;
  return `<defs>
    <linearGradient id="hr-art-frame" x1="0" x2="1" y1="0" y2="1">
      <stop stop-color="#17233c"/>
      <stop offset=".55" stop-color="#121d33"/>
      <stop offset="1" stop-color="#151c31"/>
    </linearGradient>
    <linearGradient id="hr-art-plot" x1="0" x2=".9" y1="0" y2="1">
      <stop stop-color="#121e34"/>
      <stop offset=".53" stop-color="#0e192d"/>
      <stop offset="1" stop-color="#141b30"/>
    </linearGradient>
    <radialGradient id="hr-art-cobalt" cx=".14" cy=".23" r=".72">
      <stop stop-color="#495a9c" stop-opacity=".34"/>
      <stop offset=".5" stop-color="#263b72" stop-opacity=".22"/>
      <stop offset="1" stop-color="#263b72" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="hr-art-violet" cx=".55" cy=".50" r=".66">
      <stop stop-color="#595286" stop-opacity=".26"/>
      <stop offset="1" stop-color="#271f51" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="hr-art-ruby" cx=".97" cy=".25" r=".75">
      <stop stop-color="#9c5364" stop-opacity=".27"/>
      <stop offset=".57" stop-color="#623d5c" stop-opacity=".12"/>
      <stop offset="1" stop-color="#623d5c" stop-opacity="0"/>
    </radialGradient>
    <filter id="hr-art-region-mist" x="-26%" y="-26%" width="152%" height="152%" color-interpolation-filters="sRGB">
      <feGaussianBlur stdDeviation="5.2"/>
    </filter>
    ${Object.entries(regionColors).map(([group, theme]) =>
      `<linearGradient id="hr-art-region-${group}" x1="0" x2="1" y1="0" y2=".12">${gradientStops(theme.stops)}</linearGradient>`
    ).join('')}
  </defs>
  <g data-hr-chart-artwork aria-hidden="true" pointer-events="none">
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

export function stellarRegion(region, X, Y) {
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
  const ink = regionColors[group].edge;
  return `<path d="${outline}" fill="${ink}" opacity=".13" filter="url(#hr-art-region-mist)" aria-hidden="true"/>
    <path d="${outline}" data-region="${group}" fill="url(#hr-art-region-${group})"
      stroke="${ink}" stroke-opacity=".48" stroke-width="1.15" stroke-linejoin="round"/>`;
}

// An illustrative palette for plotted points. Equal-size symbols use colour
// for effective temperature independently of their displayed luminosity.
const temperatureColors = [
  [2300, [237, 114, 120]],
  [2900, [248, 135, 119]],
  [3500, [255, 161, 122]],
  [4400, [255, 194, 146]],
  [5772, [255, 232, 180]],
  [7200, [253, 241, 218]],
  [10000, [222, 236, 255]],
  [14500, [186, 214, 255]],
  [22000, [153, 189, 255]],
  [35000, [130, 169, 248]],
  [50000, [114, 155, 245]]
];

export function starAppearance(temperature) {
  const last = temperatureColors.at(-1);
  const first = temperatureColors[0];
  const kelvin = Number.isFinite(temperature) ? Math.min(last[0], Math.max(first[0], temperature)) : 5772;
  const upper = temperatureColors.findIndex(([stop]) => kelvin <= stop);
  const [low, start] = temperatureColors[Math.max(0, upper - 1)];
  const [high, end] = temperatureColors[upper];
  const fraction = high === low ? 0 : Math.log(kelvin / low) / Math.log(high / low);
  return '#' + start.map((channel, index) =>
    Math.round(channel + (end[index] - channel) * fraction).toString(16).padStart(2, '0')
  ).join('');
}
