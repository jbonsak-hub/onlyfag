import { pangeaPlates, pangeaOslo, pangeaPosition, pangeaRotation } from './pangea-geometry.js?v=20261208-3';
import { pangeaFossils } from './pangea-fossils.js?v=20261208-3';

const width = 1080;
const height = 540;
const resolution = 1.5;
const { lon: osloLon, lat: osloLat, plateId: osloPlate } = pangeaOslo;

function element(tag, attributes = {}, ...children) {
  const node = document.createElement(tag);
  for (const [name, value] of Object.entries(attributes)) node.setAttribute(name, value);
  node.append(...children);
  return node;
}

function project(lon, lat) {
  return [(lon + 180) * width / 360, (90 - lat) * height / 180];
}

function continuousX(x, previous) {
  return x - width * Math.round((x - previous) / width);
}

function drawRing(path, ring, rotate) {
  if (ring.length < 3) return;
  const points = [];
  let left = Infinity;
  let right = -Infinity;
  let latitudeSum = 0;
  for (const [lon, lat] of ring) {
    const [x, y] = project(...rotate(lon, lat));
    const continuous = points.length ? continuousX(x, points.at(-1)[0]) : x;
    points.push([continuous, y]);
    left = Math.min(left, continuous);
    right = Math.max(right, continuous);
    latitudeSum += height / 2 - y;
  }

  const [startX, startY] = points[0];
  const lastX = continuousX(startX, points.at(-1)[0]);
  if (Math.abs(lastX - startX) > width / 2) {
    // A ring that winds around a pole needs an edge along the top or bottom of the map.
    const pole = latitudeSum > 0 ? 0 : height;
    points.push([lastX, startY], [lastX, pole], [startX, pole]);
    left = Math.min(left, lastX);
    right = Math.max(right, lastX);
  }
  const firstCopy = Math.ceil(-right / width);
  const lastCopy = Math.floor((width - left) / width);
  for (let copy = firstCopy; copy <= lastCopy; copy += 1) {
    const offset = copy * width;
    path.moveTo(startX + offset, startY);
    for (let i = 1; i < points.length; i += 1) {
      path.lineTo(points[i][0] + offset, points[i][1]);
    }
    path.closePath();
  }
}

function drawWater(ctx, trackOslo) {
  const ocean = ctx.createLinearGradient(0, 0, 0, height);
  ocean.addColorStop(0, '#daeff1');
  ocean.addColorStop(.51, '#abdbe0');
  ocean.addColorStop(1, '#d1e9ed');
  ctx.fillStyle = ocean;
  ctx.fillRect(0, 0, width, height);
  ctx.lineWidth = 1;
  for (let lon = -150; lon <= 150; lon += 30) {
    const [x] = project(lon, 0);
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, height);
    ctx.strokeStyle = lon === 0 ? '#426c7e30' : '#426c7e22';
    ctx.stroke();
  }
  for (let lat = -60; lat <= 60; lat += 30) {
    if (lat === 0 && trackOslo) continue;
    const [, y] = project(0, lat);
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(width, y);
    ctx.strokeStyle = '#426c7e26';
    ctx.stroke();
  }
}

function drawLand(ctx, age, showFossils) {
  ctx.lineWidth = 1.2;
  ctx.lineJoin = 'round';
  for (const plate of pangeaPlates) {
    const path = new Path2D();
    const rotate = pangeaRotation(plate.id, age);
    for (const ring of plate.polygons) drawRing(path, ring, rotate);
    ctx.fillStyle = showFossils ? '#e9e3d1' : plate.color;
    ctx.strokeStyle = ctx.fillStyle;
    ctx.fill(path);
    ctx.stroke(path);
    if (showFossils) drawFossils(ctx, path, plate.id, rotate);
  }
}

function drawFossils(ctx, land, plateId, rotate) {
  ctx.save();
  ctx.clip(land);
  for (const fossil of pangeaFossils) {
    const bands = new Path2D();
    for (const region of fossil.regions) {
      if (region.plateId === plateId) drawRing(bands, region.ring, rotate);
    }
    ctx.fillStyle = fossil.color;
    ctx.strokeStyle = fossil.outline;
    ctx.fill(bands);
    ctx.stroke(bands);
  }
  ctx.restore();
}

function drawEquator(ctx) {
  ctx.save();
  ctx.strokeStyle = '#326c83b5';
  ctx.lineWidth = 1.4;
  ctx.setLineDash([7, 5]);
  ctx.beginPath();
  ctx.moveTo(0, height / 2);
  ctx.lineTo(width, height / 2);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.font = '600 18px system-ui, sans-serif';
  ctx.fillStyle = '#154a63';
  ctx.fillText('Ekvator', 17, height / 2 - 9);
  ctx.restore();
}

function drawOslo(ctx, age, trace) {
  drawEquator(ctx);
  const [lon, lat] = pangeaPosition(osloLon, osloLat, osloPlate, age);
  const [x, y] = project(lon, lat);
  if (age > 0) {
    ctx.beginPath();
    for (const [index, [px, py]] of [...trace.slice(0, Math.ceil(age / 3)), [x, y]].entries()) {
      const previous = trace[index - 1];
      if (!previous || Math.abs(px - previous[0]) > width / 2) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.lineWidth = 2.6;
    ctx.strokeStyle = '#874413b7';
    ctx.setLineDash([4, 5]);
    ctx.stroke();
    ctx.setLineDash([]);
  }

  ctx.beginPath();
  ctx.arc(x, y, 7, 0, 2 * Math.PI);
  ctx.fillStyle = '#974511';
  ctx.strokeStyle = '#fffcf2';
  ctx.lineWidth = 3;
  ctx.fill();
  ctx.stroke();

  const latLabel = Math.round(Math.abs(lat)) + '° ' + (lat >= 0 ? 'N' : 'S');
  const label = 'Dagens Oslo · ' + latLabel;
  ctx.font = '700 21px system-ui, sans-serif';
  const flip = x + 18 + ctx.measureText(label).width > width;
  ctx.textAlign = flip ? 'right' : 'left';
  const labelX = x + (flip ? -14 : 14);
  const labelY = y < 25 ? y + 29 : y - 10;
  ctx.fillStyle = '#3d2012';
  ctx.strokeStyle = '#fffaf1';
  ctx.lineWidth = 4;
  ctx.strokeText(label, labelX, labelY);
  ctx.fillText(label, labelX, labelY);
  ctx.textAlign = 'left';
  return latLabel;
}

export function renderPangea({ trackOslo }) {
  const maxAge = trackOslo ? 450 : 300;
  const slider = element('input', {
    type: 'range', min: '0', max: String(maxAge), step: '1', value: String(maxAge),
    'aria-label': 'Tid i millioner år før nå',
  });
  const ageLabel = element('output', { 'aria-live': 'off' });
  const canvas = element('canvas', {
    width: String(width * resolution), height: String(height * resolution), role: 'img',
  });
  const ctx = canvas.getContext('2d');
  ctx.scale(resolution, resolution);
  const trace = trackOslo ? Array.from({ length: maxAge / 3 + 1 }, (_, i) =>
    project(...pangeaPosition(osloLon, osloLat, osloPlate, i * 3))) : [];
  const legend = trackOslo ? null : element('ul', { class: 'land-reconstruction-fossils', 'aria-label': 'Fossilfunn' },
    ...pangeaFossils.map(fossil => {
      const swatch = element('span', { 'aria-hidden': 'true' });
      swatch.style.background = fossil.color;
      return element('li', {}, swatch, element('i', {}, fossil.name));
    }));
  const credit = element('figcaption', { class: 'land-reconstruction-credit' },
    element('span', {}, 'Modellen viser hvor dagens landområder lå. Kystlinjene har endret seg.'),
    element('span', {},
      element('a', { href: 'https://doi.org/10.5281/zenodo.10346400', target: '_blank', rel: 'noopener' }, 'Platebevegelser: Merdith mfl. (2021), CC BY 4.0'),
      ' · ',
      element('a', { href: 'https://www.naturalearthdata.com/', target: '_blank', rel: 'noopener' }, 'Natural Earth'),
      ...(trackOslo ? [] : [' · ', element('a', {
        href: 'https://commons.wikimedia.org/wiki/File:Snider-Pellegrini_Wegener_fossil_map-i18n.png', target: '_blank', rel: 'noopener',
      }, 'Fossilfunn etter USGS')])));
  const heading = element('div', { class: 'land-reconstruction-heading' },
    element('h4', {}, trackOslo ? 'Oslo gjennom tid' : 'Kontinentene gjennom tid'), ageLabel);
  const controls = element('div', { class: 'land-reconstruction-controls' },
    element('span', {}, 'Fortid'), slider, element('span', {}, 'I dag'));
  const surface = element('figure', { class: 'land-practice-figure land-reconstruction' },
    heading, canvas, controls, ...(legend ? [legend] : []), credit);

  function draw() {
    const age = maxAge - slider.valueAsNumber;
    const time = age === 0 ? 'I dag' : age + ' millioner år siden';
    ageLabel.value = time;
    slider.setAttribute('aria-valuetext', time);
    drawWater(ctx, trackOslo);
    drawLand(ctx, age, !trackOslo);
    const marker = trackOslo ? ' Dagens Oslo ligger her ved ' + drawOslo(ctx, age, trace) + '.' :
      ' Fargefeltene viser fossilfunn og følger landområdene.';
    canvas.setAttribute('aria-label', 'Verdenskart. ' + time + '.' + marker);
  }

  let frame = 0;
  slider.addEventListener('input', () => {
    if (frame) return;
    frame = requestAnimationFrame(() => {
      frame = 0;
      if (surface.isConnected) draw();
    });
  });
  draw();
  return surface;
}
