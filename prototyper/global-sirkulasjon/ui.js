'use strict';
/* Labels on the globe, colour scales and climate diagrams. */
(() => {
  const { el, clamp, lerp, smooth, font, css, C, data: D } = LS, NS = 'http://www.w3.org/2000/svg';
  const latName = lat => (lat ? Math.abs(Math.round(lat)) + '° ' + (lat > 0 ? 'N' : 'S') : 'Ekvator'), comma = (v, n = 1) => v.toFixed(n).replace('.', ',');
  const svg = (tag, props = {}, ...kids) => { const e = document.createElementNS(NS, tag); for (const k in props) e.setAttribute(k, props[k]); e.append(...kids); return e; };
  const ui = LS.ui = {
    latName, comma, svg,
    /* Plain light text for the dark space around the globe. */
    text(c, s, x, y, { size = 14, weight = 650, align = 'center', color = '#eef5f4', alpha = 1 } = {}) { if (alpha < .01) return; c.save(); c.globalAlpha = alpha; c.font = font(size, weight); c.textAlign = align; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.strokeStyle = 'rgba(6,16,30,.72)'; c.lineWidth = size * .30; c.strokeText(s, x, y); c.fillStyle = color; c.fillText(s, x, y); c.restore(); },
    /* Latitudes just outside the globe, or along the left side of the flat map. */
    latitudes(c, app, { side = -1, out = .05, alpha = 1, list = [60, 30, 0, -30, -60], names = true } = {}) {
      const E = app.earth, flat = E.v.curve < .5, size = 13 * app.u; for (const lat of list) { const lon = E.v.lon + side * (flat ? 179.9 : 90), p = E.project(lon, lat, flat ? 0 : out); if (!flat && !p.front) continue; const inside = flat || (side < 0 ? p.x < 66 * app.u : p.x > app.W - 66 * app.u); ui.text(c, lat || !names ? latName(lat) : 'Ekvator', flat ? clamp(p.x + side * -7 * app.u, 6, app.W - 6) : p.x + side * (inside ? -8 : 5) * app.u, p.y - (flat ? 9 * app.u : 0), { size, align: (side < 0) !== inside ? 'right' : 'left', alpha: alpha * (flat ? .95 : 1), color: '#e6eef0' }); }
    },
    /* L and H on the face of the globe, where the air rises and sinks. */
    pressure(c, app, { low = 1, high = 1, poles = high, lons = [-46, 0, 46], shift = 0, size = 30 } = {}) {
      const E = app.earth, list = [[0, 'L', low], [60, 'L', low], [-60, 'L', low], [30, 'H', high], [-30, 'H', high], [84, 'H', poles], [-84, 'H', poles]];
      for (const [lat, t, a] of list) { if (a < .02) continue; const at = lat + shift * (Math.abs(lat) < 20 ? 1 : Math.abs(lat) < 45 ? .55 : .28); for (const l of Math.abs(lat) > 80 ? [0] : lons) { const p = E.project(E.v.lon + l * (Math.abs(lat) === 60 && lons.length < 4 ? 1.25 : 1), at, .004), s = smooth(.10, .32, p.face); if (p.front && s > .05) LS.letter(c, t, p.x, p.y, size * app.u * (Math.abs(lat) > 50 ? .82 : 1), a * s); } }
    },
    /* A name next to one cell in the cross-section. */
    beside(c, app, text, lat, { h = .27, side = 1, color = null, alpha = 1, size = 14 } = {}) { if (alpha < .02) return; const E = app.earth, p = E.project(E.v.lon + side * 90, lat, h), b = [6, 6, app.W - 6, app.H - 6]; LS.pill(c, text, p.x, p.y, { size: size * app.u, align: side > 0 ? 'left' : 'right', dot: color, alpha, bounds: b }); },
    /* Colour scale at the bottom of the figure. */
    scale(c, app, row, title, marks, alpha = 1) {
      if (alpha < .02) return; const s = 12.5 * app.u, w = Math.min(300 * app.u, app.W * .46), h = 9 * app.u, x = 16 * app.u, y = app.H - 30 * app.u; c.save(); c.globalAlpha = alpha; const g = c.createLinearGradient(x, 0, x + w, 0); for (let i = 0; i <= 16; i++) g.addColorStop(i / 16, css(Array.isArray(row) ? row[0].map((v, k) => lerp(v, row[1][k], i / 16)) : LS.scale(row, i / 16))); c.fillStyle = g; LS.roundRect(c, x, y, w, h, h / 2); c.fill(); c.restore();
      ui.text(c, title, x, y - 13 * app.u, { size: s, align: 'left', alpha }); for (const [f, t] of marks) ui.text(c, t, x + clamp(f, .0, 1) * w, y + 19 * app.u, { size: s * .92, weight: 600, align: f <= 0 ? 'left' : f >= 1 ? 'right' : 'center', alpha });
    },
    pin(c, app, p, name, { color = '#ffd061', below = true, size = 14, alpha = 1 } = {}) { const u = app.u; c.save(); c.globalAlpha = alpha; c.fillStyle = color; c.strokeStyle = '#10302c'; c.lineWidth = 2.2 * u; c.beginPath(); c.arc(p.x, p.y, 6.5 * u, 0, LS.TAU); c.fill(); c.stroke(); c.restore(); if (name) LS.pill(c, name, p.x, p.y + (below ? 24 : -24) * u, { size: size * u, alpha, bounds: [6, 6, app.W - 6, app.H - 6] }); },
    choices(label, options, value, change) { const box = el('div', { class: 'choices', role: 'group', 'aria-label': label }); for (const [id, text, color] of options) box.append(el('button', { type: 'button', 'data-value': id, 'aria-pressed': String(id === value), onclick: () => { box.set(id); change(id); } }, color ? el('i', { style: `background:${color}` }) : null, text)); box.set = id => box.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.value === String(id)))); return box; },
    projection(app, change) { const s = LS.segment('Kartform', [['globe', 'Globus'], ['map', 'Kart']], app.flat ? 'map' : 'globe', v => { app.flat = v === 'map'; change(); app.wake(); }); s.classList.add('form'); app.overlay.append(s); return s; },

    /* Climate diagram: bars for precipitation, line for temperature. */
    diagram(climate, { month = null, scale = null } = {}) {
      const W = 300, H = 158, L = 26, R = 30, T = 8, B = 20, top = scale || [100, 200, 300, 400, 600, 800, 1200].find(v => v >= Math.max(...climate.p)) || 1600, low = Math.min(0, Math.floor(Math.min(...climate.t) / 10) * 10), high = Math.max(30, Math.ceil(Math.max(...climate.t) / 10) * 10), w = (W - L - R) / 12, x = m => L + (m + .5) * w, yT = v => T + (high - v) / (high - low) * (H - T - B), yP = v => H - B - v / top * (H - T - B);
      const s = svg('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img', class: 'climate', 'aria-label': `Klimadiagram. Middeltemperatur ${Math.round(climate.mean)} grader, årsnedbør ${Math.round(climate.sum / 10) * 10} millimeter. ${climate.t.map((t, m) => `${D.monthNames[m]} ${Math.round(t)} grader og ${Math.round(climate.p[m])} millimeter`).join(', ')}.` });
      const ticks = []; for (let v = low; v <= high; v += high - low > 50 ? 20 : 10) ticks.push(v); for (const v of ticks) s.append(svg('path', { class: v ? 'grid' : 'grid zero', d: `M${L} ${yT(v)}H${W - R}` }), svg('text', { x: L - 5, y: yT(v) + 3.5, 'text-anchor': 'end' }, String(v)));
      for (const f of [0, .5, 1]) s.append(svg('text', { x: W - R + 5, y: yP(top * f) + 3.5 }, String(top * f)));
      const now = svg('rect', { class: 'now', y: T, width: w, height: H - T - B, rx: 3 }); s.append(now);
      climate.p.forEach((p, m) => { const h = Math.max(.6, H - B - yP(p)); s.append(svg('rect', { class: 'wet', x: x(m) - w * .34, y: H - B - h, width: w * .68, height: h, rx: Math.min(2.5, h / 2) }, svg('title', {}, `${D.monthNames[m]}: ${Math.round(p)} mm, ${Math.round(climate.t[m])} °C`))); s.append(svg('text', { x: x(m), y: H - 6, 'text-anchor': 'middle' }, 'JFMAMJJASOND'[m])); });
      s.append(svg('path', { class: 'warm', d: 'M' + climate.t.map((t, m) => `${x(m).toFixed(1)} ${yT(t).toFixed(1)}`).join('L') })); s.month = m => { now.style.display = m === null ? 'none' : ''; if (m !== null) now.setAttribute('x', L + ((Math.round(m) % 12) + 12) % 12 * w); }; s.month(month);
      return s;
    },
    figure(climate, title, options) { const d = ui.diagram(climate, options), f = el('figure', { class: 'diagram' }, title ? el('figcaption', {}, el('b', {}, title)) : null, el('div', { class: 'units' }, el('span', { class: 'warm' }, '°C'), el('span', { class: 'wet' }, 'mm')), d, options?.plain ? null : el('p', {}, `${String(Math.round(climate.mean)).replace('-', '−')} °C i snitt · ${climate.sum < 95 ? 'under ' + Math.max(10, Math.ceil(climate.sum / 10) * 10) : Math.round(climate.sum / 50) * 50} mm i året`)); f.month = d.month; return f; }
  };
  /* The latitude of the tropical rain belt at each longitude, from observed monthly rain. */
  const lines = []; ui.rainBelt = month => {
    if (!D.P) return null; const at = m => lines[m] ||= (() => { const raw = []; for (let lon = -180; lon < 180; lon += 6) { let s = 0, w = 0; for (let lat = -26; lat <= 28; lat += 1.5) { let p = 0; for (const d of [-4, 0, 4]) p += D.rain(lon + d, lat, m); p = (p / 3) ** 2.4; s += p * lat; w += p; } raw.push(s / (w || 1)); } let r = raw; for (let k = 0; k < 5; k++) r = r.map((v, i) => (r[(i + 59) % 60] + 2 * v + r[(i + 1) % 60]) / 4); return r; })(), m = ((month % 12) + 12) % 12, a = Math.floor(m), f = smooth(0, 1, m - a), A = at(a), B = at((a + 1) % 12); return A.map((v, i) => lerp(v, B[i], f));
  };
  ui.declination = month => -23.44 * Math.cos(2 * Math.PI * ((month + .5) * 30.44 + 10) / 365.25);
})();
