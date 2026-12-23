// Detail for a single visible region. This worker never owns input or scoring.
// Source: same public-domain Natural Earth II as the two MapWiz palettes.
'use strict';
const root = '/assets/geography/sources/mapwiz-world/';
const north = Math.asinh(Math.tan(81 * Math.PI / 180));
const span = north - Math.asinh(Math.tan(-84 * Math.PI / 180));
const latitude = v => Math.atan(Math.sinh(north - v * span)) / Math.PI;
let terrain, coastline, hydro, last;
async function download(path) {
  const response = await fetch(path, {cache:'force-cache'});
  if (!response.ok) throw Error('MapWiz');
  return response;
}

async function land() {
  const response = await download(root + 'land-50m-289cdd844986.geojson.gz');
  const bytes = await response.blob();
  const first = new Uint8Array(await bytes.slice(0,2).arrayBuffer());
  const source = first[0] === 31 && first[1] === 139
    ? new Response(bytes.stream().pipeThrough(new DecompressionStream('gzip'))) : new Response(bytes);
  const {features} = await source.json();
  const coast = new Path2D();
  for (const {geometry} of features) {
    const polygons = geometry.type === 'Polygon' ? [geometry.coordinates] : geometry.coordinates;
    for (const polygon of polygons) for (const ring of polygon) {
      let previous;
      for (const [lon, lat] of ring) {
        const x = (lon + 180) / 360;
        const y = (north - Math.asinh(Math.tan(lat * Math.PI / 180))) / span;
        if (previous === undefined || Math.abs(previous - lon) > 180 ||
            Math.abs(lon) === 180 && previous === lon) coast.moveTo(x,y);
        else coast.lineTo(x,y);
        previous = lon;
      }
    }
  }
  return coast;
}

async function water(source) {
  // Both published SVG palettes use the same coordinate paths. Redraw
  // those paths at the final screen resolution, never on a wheel event.
  const svg = await (await download(source)).text();
  const rivers = new Path2D(), lakes = new Path2D();
  for (const [,attrs,path] of svg.matchAll(/<path ([^>]*?) d="([^"]+)"/g)) {
    const layer = attrs.includes('data-lake=') ? lakes : rivers;
    layer.addPath(new Path2D(path));
  }
  return {rivers,lakes};
}

// Inject fine-scale luminance from the 5400 x 2700 source. Preserve the exact
// hue and broad shading of the already-loaded light or dark Mercator image.
function detail(ctx,source,[x,y,w,h],W,H,dark) {
  const top = .5 - latitude(y), bottom = .5 - latitude(y + h);
  const sx = Math.max(0, Math.floor(x * source.width) - 2);
  const sy = Math.max(0, Math.floor(top * source.height) - 2);
  const sw = Math.min(source.width, Math.ceil((x+w) * source.width) + 2) - sx;
  const sh = Math.min(source.height, Math.ceil(bottom * source.height) + 2) - sy;
  const buffer = new OffscreenCanvas(sw, sh);
  const input = buffer.getContext('2d',{willReadFrequently:true});
  input.drawImage(source, sx,sy,sw,sh,0,0,sw,sh);
  const data = input.getImageData(0,0,sw,sh).data;
  const lum = new Uint8Array(sw * sh), fine = new Float32Array(sw * sh);
  for (let i = 0, p = 0; i < lum.length; i++, p += 4)
    lum[i] = (data[p] * 77 + data[p+1] * 150 + data[p+2] * 29) >> 8;
  const gain = dark ? .76 : 1.25;
  for (let j = 1; j < sh - 1; j++) for (let i = 1; i < sw - 1; i++) {
    const p = j * sw + i;
    const diff = lum[p] - (lum[p-1] + lum[p+1] + lum[p-sw] + lum[p+sw]) * .25;
    fine[p] = gain * Math.max(-24,Math.min(24,diff));
  }
  const frame = ctx.getImageData(0,0,W,H), pixels = frame.data;
  const xs = Float32Array.from({length:W}, (_,i) =>
    Math.min(sw-1.001,Math.max(0,(x + w * (i+.5) / W) * source.width - sx - .5)));
  for (let j = 0; j < H; j++) {
    const v = (.5 - latitude(y + h * (j+.5) / H)) * source.height - sy - .5;
    const row = Math.floor(v), t = v - row;
    for (let i = 0; i < W; i++) {
      const col = xs[i] | 0, s = xs[i] - col;
      const k = row * sw + col;
      const extra = (fine[k] * (1-s) + fine[k+1] * s) * (1-t) +
                    (fine[k+sw] * (1-s) + fine[k+sw+1] * s) * t;
      const p = 4 * (j * W + i);
      pixels[p] += extra;
      pixels[p+1] += extra;
      pixels[p+2] += extra;
    }
  }
  ctx.putImageData(frame,0,0);
}

self.onmessage = async ({data}) => {
  const {id,rect,output,bitmap,waterSrc,dark} = data;
  last = id;
  try {
    terrain ||= download(root + 'natural-earth-ii-8648628c3415.webp').then(r=>r.blob()).then(blob=>createImageBitmap(blob));
    coastline ||= land().catch(()=>null);
    if (waterSrc) hydro ||= water(waterSrc);
    const [source,coast,hydrology] = await Promise.all([terrain,coastline,waterSrc && hydro]);
    if (id !== last) return;
    const [W,H] = output, [x,y,w,h] = rect;
    const canvas = new OffscreenCanvas(W,H);
    const ctx = canvas.getContext('2d',{alpha:false,willReadFrequently:true});
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(bitmap,0,0,W,H);
    detail(ctx,source,rect,W,H,dark);
    const scale = W / w;
    ctx.lineCap = ctx.lineJoin = 'round';
    if (coast) {
      ctx.setTransform(scale,0,0,H/h,-x*scale,-y*H/h);
      ctx.strokeStyle = dark ? 'rgba(176,206,185,.28)' : 'rgba(45,102,119,.38)';
      ctx.lineWidth = Math.min(1.45,scale / 6500) / scale;
      ctx.stroke(coast);
    }
    if (hydrology) {
      ctx.setTransform(scale/3840,0,0,H/h/3356,-x*scale,-y*H/h);
      ctx.lineWidth = .48;
      ctx.strokeStyle = dark ? '#416978' : '#428ead';
      ctx.globalAlpha = .7;
      ctx.stroke(hydrology.rivers);
      ctx.globalAlpha = 1;
      ctx.fillStyle = dark ? '#355e6c' : '#78b9d0';
      ctx.strokeStyle = dark ? '#527987' : '#418ba7';
      ctx.lineWidth = .24;
      ctx.fill(hydrology.lakes,'evenodd');
      ctx.stroke(hydrology.lakes);
    }
    const result = canvas.transferToImageBitmap();
    self.postMessage({id,bitmap:result},[result]);
  } catch {
    terrain = hydro = null;
    self.postMessage({id});
  } finally { bitmap.close(); }
};
