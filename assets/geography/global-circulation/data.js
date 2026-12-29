'use strict';
/* Climate, vegetation and image layers. Large files are fetched the first time a step needs them. */
(() => {
  const { clamp } = LS, base = new URL('data/', document.currentScript.src), version = document.documentElement.dataset.version || '';
  const url = name => new URL(name + (version ? '?v=' + version : ''), base).href, waiting = new Map();
  async function image(name) { const img = new Image(); img.src = url(name); await img.decode(); return img; }
  function pixels(img, channels = 1) {
    const c = document.createElement('canvas'); c.width = img.naturalWidth; c.height = img.naturalHeight; const x = c.getContext('2d', { willReadFrequently: true, colorSpace: 'srgb' }); x.drawImage(img, 0, 0);
    const rgba = x.getImageData(0, 0, c.width, c.height).data, data = new Uint8Array(c.width * c.height * channels); for (let i = 0, o = 0; i < rgba.length; i += 4) for (let k = 0; k < channels; k++) data[o++] = rgba[i + k];
    return { data, width: c.width, height: c.height, channels };
  }
  // Twelve months stored 3 × 4 become twelve layers.
  function months(sheet) {
    const w = sheet.width / 3, h = sheet.height / 4, n = sheet.channels, data = new Uint8Array(w * h * 12 * n);
    for (let m = 0; m < 12; m++) for (let y = 0; y < h; y++) { const from = ((Math.floor(m / 3) * h + y) * sheet.width + (m % 3) * w) * n; data.set(sheet.data.subarray(from, from + w * n), (m * h + y) * w * n); }
    return { data, width: w, height: h, channels: n };
  }
  // Bilinear value at a longitude and latitude; columns wrap around the globe.
  function sample(f, lon, lat, month = 0, channel = 0) {
    const x = ((lon + 180) / 360 % 1 + 1) % 1 * f.width - .5, y = clamp((90 - lat) / 180 * f.height - .5, 0, f.height - 1), x0 = Math.floor(x), y0 = Math.floor(y), fx = x - x0, fy = y - y0, y1 = Math.min(y0 + 1, f.height - 1), w = f.width, n = f.channels, o = month * f.height;
    const at = (i, j) => f.data[((o + j) * w + (i + w) % w) * n + channel]; return (at(x0, y0) * (1 - fx) + at(x0 + 1, y0) * fx) * (1 - fy) + (at(x0, y1) * (1 - fx) + at(x0 + 1, y1) * fx) * fy;
  }
  const D = LS.data = {
    url, image, pixels, months, sample,
    load(name, make) { if (!waiting.has(name)) waiting.set(name, make().catch(error => { waiting.delete(name); throw error; })); return waiting.get(name); },
    temperature: (lon, lat, m) => sample(D.T, lon, lat, m) / 2 - 75,
    rain: (lon, lat, m) => (sample(D.P, lon, lat, m) / 8) ** 2,
    zone(lon, lat) {
      const z = D.zones, at = (x, y) => z.data[clamp(Math.floor((90 - y) / 180 * z.height), 0, z.height - 1) * z.width + Math.floor(((x + 180) / 360 % 1 + 1) % 1 * z.width)]; const here = at(lon, lat); if (here) return here;
      for (const r of [.25, .5, .9]) for (let k = 0; k < 8; k++) { const v = at(lon + r * Math.cos(k * Math.PI / 4), lat + r * Math.sin(k * Math.PI / 4)); if (v) return v; } return 0;
    },
    climate(lon, lat) { const t = [], p = []; for (let m = 0; m < 12; m++) { t.push(D.temperature(lon, lat, m)); p.push(D.rain(lon, lat, m)); } return { t, p, mean: t.reduce((a, b) => a + b) / 12, sum: p.reduce((a, b) => a + b) }; }
  };
  D.monthNames = ['januar', 'februar', 'mars', 'april', 'mai', 'juni', 'juli', 'august', 'september', 'oktober', 'november', 'desember'];
  D.zoneNames = ['Hav', 'Regnskog', 'Savanne', 'Ørken', 'Middelhavsvegetasjon', 'Steppe', 'Løvskog', 'Barskog', 'Tundra og høyfjell', 'Is'];
  D.zoneColors = [[20, 60, 96], [22, 110, 52], [203, 173, 58], [236, 205, 140], [156, 126, 54], [205, 208, 118], [96, 176, 78], [34, 104, 92], [158, 156, 176], [240, 246, 250]];
})();
