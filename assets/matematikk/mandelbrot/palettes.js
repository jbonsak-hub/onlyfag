// Paletter i OKLab: jevne overganger i lyshet og kulør, uten de grå eller skitne
// mellomtonene som oppstår når RGB-verdier blandes direkte.

const lin = v => v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4;
const enc = v => v <= .0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - .055;
export function toLinear(hex) { return [1, 3, 5].map(i => lin(parseInt(hex.slice(i, i + 2), 16) / 255)); }
function toLab(hex) {
  const [r, g, b] = toLinear(hex);
  const l = Math.cbrt(.4122214708 * r + .5363325363 * g + .0514459929 * b), m = Math.cbrt(.2119034982 * r + .6806995451 * g + .1073969566 * b), s = Math.cbrt(.0883024619 * r + .2817188376 * g + .6299787005 * b);
  return [.2104542553 * l + .793617785 * m - .0040720468 * s, 1.9779984951 * l - 2.428592205 * m + .4505937099 * s, .0259040371 * l + .7827717662 * m - .808675766 * s];
}
function toRgb([L, a, b]) {
  const l = (L + .3963377774 * a + .2158037573 * b) ** 3, m = (L - .1055613458 * a - .0638541728 * b) ** 3, s = (L - .0894841775 * a - 1.291485548 * b) ** 3;
  return [4.0767416621 * l - 3.3077115913 * m + .2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - .3413193965 * s, -.0041960863 * l - .7034186147 * m + 1.707614701 * s];
}

// stops: [plassering 0–1, farge]. Paletten går i ring.
export const PALETTES = [
  {id: 'classic', name: 'Klassisk', inside: '#000002', edge: '#0a0418', stops: [[0, '#050d3a'], [.16, '#1b57bd'], [.34, '#8fd3f4'], [.45, '#fffaf0'], [.58, '#ffc247'], [.72, '#c4500f'], [.87, '#2a0820']]},
  {id: 'nordlys', name: 'Nordlys', inside: '#00030a', edge: '#010812', stops: [[0, '#030a1f'], [.18, '#0b3f5c'], [.34, '#12a58a'], [.46, '#c4ffd2'], [.58, '#43c6c0'], [.72, '#5a4fcf'], [.86, '#3a1260']]},
  {id: 'fire', name: 'Glød', inside: '#030000', edge: '#0c0202', stops: [[0, '#0a0303'], [.2, '#5a0a0a'], [.38, '#d0330a'], [.52, '#ff9a1f'], [.62, '#fff2c4'], [.74, '#f0761a'], [.88, '#4a0b16']]},
  {id: 'ocean', name: 'Dyphav', inside: '#00020a', edge: '#000814', stops: [[0, '#010b24'], [.2, '#0a3d7a'], [.4, '#1c9ccb'], [.54, '#e9fdf6'], [.68, '#5cc5c0'], [.84, '#0c4a63']]},
  {id: 'solnedgang', name: 'Solnedgang', inside: '#04000a', edge: '#12041c', stops: [[0, '#170a3a'], [.18, '#5b1a78'], [.34, '#c42f7c'], [.48, '#ff7a56'], [.6, '#ffdf9e'], [.72, '#f59a7a'], [.86, '#5a2a86']]},
  {id: 'gull', name: 'Gull og safir', inside: '#010108', edge: '#050512', stops: [[0, '#04061c'], [.2, '#13296b'], [.36, '#3f6ec9'], [.47, '#e8ecf5'], [.57, '#f3d089'], [.72, '#a8691c'], [.88, '#1d0f12']]},
  {id: 'psychedelic', name: 'Neon', inside: '#030006', edge: '#08001a', stops: [[0, '#0b0030'], [.17, '#6a11f0'], [.33, '#ff2fa8'], [.45, '#ffe3f4'], [.56, '#4fe6ff'], [.72, '#0a63e0'], [.87, '#12004a']]},
  {id: 'rainbow', name: 'Spektrum', inside: '#020204', edge: '#08060e', stops: [[0, '#2a1a86'], [.14, '#2563eb'], [.28, '#16b8c4'], [.42, '#5bd66a'], [.55, '#f7e463'], [.68, '#ff9438'], [.8, '#ea3a5c'], [.9, '#8d2aa6']]},
  {id: 'greenpink', name: 'Orkidé', inside: '#020604', edge: '#04120c', stops: [[0, '#05231a'], [.2, '#136b4a'], [.36, '#7fd6a0'], [.48, '#fdf6f2'], [.6, '#f7a8c9'], [.76, '#c02f7d'], [.9, '#3a0d34']]},
  {id: 'whitered', name: 'Rubin', inside: '#080003', edge: '#1c0208', stops: [[0, '#fff6f0'], [.2, '#f7b9a6'], [.4, '#d8283f'], [.6, '#5c0620'], [.72, '#1f0410'], [.86, '#c0425a']]},
  {id: 'patternrich', name: 'Jord og himmel', inside: '#040404', edge: '#0d0a08', stops: [[0, '#10231f'], [.14, '#3f7a5a'], [.27, '#d9e4b4'], [.4, '#f0b54a'], [.52, '#a8492a'], [.64, '#3b1f35'], [.76, '#5a78b8'], [.88, '#cfe6f2']]},
  {id: 'bw', name: 'Sølv', inside: '#000000', edge: '#050506', stops: [[0, '#0c0d10'], [.3, '#5f646c'], [.52, '#f5f6f7'], [.74, '#8b9098'], [.9, '#25272c']]},
];

export function lut(palette, size = 2048) {
  const s = palette.stops.map(([t, c]) => [t, ...toLab(c)]), n = s.length, out = new Uint8Array(size * 4);
  const at = i => { const w = Math.floor(i / n), q = s[i - w * n]; return [q[0] + w, q[1], q[2], q[3]]; };
  // Monoton kubisk interpolasjon (Fritsch–Carlson) gir myke topper uten oversving.
  const slope = (i, k) => {
    const a = at(i - 1), b = at(i), c = at(i + 1), h0 = b[0] - a[0], h1 = c[0] - b[0], d0 = (b[k] - a[k]) / h0, d1 = (c[k] - b[k]) / h1;
    if (d0 * d1 <= 0) return 0;
    const w1 = 2 * h1 + h0, w2 = h1 + 2 * h0; return (w1 + w2) / (w1 / d0 + w2 / d1);
  };
  for (let j = 0, i = 0; j < size; j++) {
    let t = j / size; if (t < s[0][0]) t += 1;
    i = 0; while (i < n - 1 && t >= s[i + 1][0]) i++;
    const a = at(i), b = at(i + 1), h = b[0] - a[0], u = (t - a[0]) / h, u2 = u * u, u3 = u2 * u;
    const lab = [1, 2, 3].map(k => (2 * u3 - 3 * u2 + 1) * a[k] + (u3 - 2 * u2 + u) * h * slope(i, k) + (3 * u2 - 2 * u3) * b[k] + (u3 - u2) * h * slope(i + 1, k));
    let rgb = toRgb(lab);
    // Utenfor fargerommet: demp kuløren, behold lysheten.
    const outside = c => c.some(v => v < -1e-4 || v > 1.0001);
    if (outside(rgb)) {
      const L = Math.min(1, lab[0]); let lo = 0, hi = 1;
      for (let k = 0; k < 12; k++) { const f = (lo + hi) / 2; if (outside(toRgb([L, lab[1] * f, lab[2] * f]))) hi = f; else lo = f; }
      rgb = toRgb([L, lab[1] * lo, lab[2] * lo]);
    }
    for (let k = 0; k < 3; k++) out[4 * j + k] = Math.round(255 * enc(Math.max(0, Math.min(1, rgb[k]))));
    out[4 * j + 3] = 255;
  }
  return out;
}
export function css(palette, steps = 24) {
  const l = lut(palette, steps * 4), c = []; for (let i = 0; i <= steps; i++) { const k = 16 * (i % steps); c.push(`rgb(${l[k]},${l[k + 1]},${l[k + 2]})`); }
  return `linear-gradient(90deg,${c.join(',')})`;
}

// Tilpasser fargene til utsnittet: gulv, bredde og forsterkning fra fordelingen
// av iterasjonstall, slik at paletten alltid strekker seg over hele motivet.
export function normalize(sample, span = 1e-3) {
  const v = Array.from(sample).filter(x => x > 0).sort((a, b) => a - b);
  if (v.length < 12) return null;
  const at = f => v[Math.min(v.length - 1, Math.floor(f * v.length))];
  // Hele mengden sett utenfra har få detaljer og skal ha rolige overganger.
  const calm = 1 - .5 * Math.max(0, Math.min(1, (Math.log10(span) + 1.6) / 2.1));
  const floor = at(.01), width = Math.max((at(.5) - floor) * .55, (at(.97) - floor) * .02, 1e-3 * floor, .02);
  return {floor, width, gain: 1.35 * calm / Math.log2(1.6 + (at(.97) - floor) / width)};
}
