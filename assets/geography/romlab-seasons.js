import {
  THREE,
  $,
  rad,
  deg,
  clamp,
  mod,
  rendererFor,
  controlsFor,
  fit,
  circleLine,
  glowTex,
  label,
  runScene,
} from "./romlab-common.js";
const S0 = 1361;
function dailyMeanFlux(latD, decD, solar) {
  const phi = rad(latD),
    d = rad(decD),
    c = -Math.tan(phi) * Math.tan(d);
  if (c >= 1) return 0;
  const h0 = c <= -1 ? Math.PI : Math.acos(clamp(c, -1, 1));
  return (
    (solar / Math.PI) *
    (h0 * Math.sin(phi) * Math.sin(d) +
      Math.cos(phi) * Math.cos(d) * Math.sin(h0))
  );
}

const tex = new THREE.TextureLoader();

// Solar geometry and observation points.
const qc = $("seasonScene"),
  qs = new THREE.Scene(),
  qcam = new THREE.PerspectiveCamera(48, 1, 0.1, 800),
  qr = rendererFor(qc),
  qctl = controlsFor(qcam, qr);
qcam.position.set(12, 7, 14);
qctl.minDistance = 5;
qctl.maxDistance = 45;
const qambient = new THREE.AmbientLight(0xe2eaf2, 0.44);
qs.add(qambient);
const qlight = new THREE.DirectionalLight(0xfff5e3, 2.8);
const qlightTarget = new THREE.Object3D();
qs.add(qlight, qlightTarget);
qlight.target = qlightTarget;
const space = new THREE.Group(),
  groundG = new THREE.Group();
qs.add(space, groundG);
groundG.visible = false;
const eroot = new THREE.Group();
space.add(eroot);
const etilt = new THREE.Group();
etilt.rotation.z = rad(23.44);
eroot.add(etilt);
const qmat = new THREE.MeshPhongMaterial({
  color: 0xffffff,
  shininess: 5,
  specular: 0x1c3541,
  emissive: 0x10262d,
  emissiveIntensity: 0.06,
});
tex.load("/assets/geography/physical-globe/earth-relief-standard.webp", (t) => {
  t.colorSpace = THREE.SRGBColorSpace;
  qmat.map = t;
  qmat.needsUpdate = true;
});
const qearth = new THREE.Mesh(new THREE.SphereGeometry(4.25, 72, 48), qmat);
etilt.add(qearth);
const qaxis = new THREE.Line(
  new THREE.BufferGeometry().setFromPoints([
    new THREE.Vector3(0, -5.35, 0),
    new THREE.Vector3(0, 5.35, 0),
  ]),
  new THREE.LineBasicMaterial({
    color: 0x54d08a,
    transparent: true,
    opacity: 0.72,
  }),
);
etilt.add(qaxis);
const groundMat = new THREE.MeshPhongMaterial({
  color: 0x2d4a35,
  side: THREE.DoubleSide,
});
const grd = new THREE.Mesh(new THREE.CircleGeometry(13, 96), groundMat);
grd.rotation.x = -Math.PI / 2;
groundG.add(grd);
const horizon = circleLine(13, 0xd9efe3, 0.62);
horizon.position.y = 0.025;
groundG.add(horizon);
// Altitude circles and azimuth meridians define the local celestial hemisphere.
const skyGrid = [];
function skyGridPoint(alt, az) {
  return new THREE.Vector3(
    13 * Math.cos(rad(alt)) * Math.cos(rad(az)),
    13 * Math.sin(rad(alt)),
    13 * Math.cos(rad(alt)) * Math.sin(rad(az)),
  );
}
for (const alt of [30, 60]) {
  for (let az = 0; az < 360; az += 5)
    skyGrid.push(skyGridPoint(alt, az), skyGridPoint(alt, az + 5));
}
for (let az = 0; az < 360; az += 30) {
  for (let alt = 0; alt < 90; alt += 3)
    skyGrid.push(skyGridPoint(alt, az), skyGridPoint(alt + 3, az));
}
groundG.add(new THREE.LineSegments(
  new THREE.BufferGeometry().setFromPoints(skyGrid),
  new THREE.LineBasicMaterial({ color: 0xa8d3e4, transparent: true, opacity: 0.14 }),
));
const sb = new THREE.Mesh(
  new THREE.SphereGeometry(0.42, 24, 16),
  new THREE.MeshBasicMaterial({ color: 0xffc928 }),
);
groundG.add(sb);
const sh = new THREE.Sprite(
  new THREE.SpriteMaterial({
    map: glowTex(),
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  }),
);
sh.scale.set(2.2, 2.2, 1);
groundG.add(sh);
const paths = new THREE.Group();
groundG.add(paths);
function cLabel(t, p, major = false) {
  const s = label(t);
  s.scale.set(major ? 3.4 : 2.25, major ? 1.06 : 0.7, 1);
  s.position.copy(p);
  groundG.add(s);
}
cLabel("N", new THREE.Vector3(0, 0.55, -11.7), true);
cLabel("S", new THREE.Vector3(0, 0.55, 11.7), true);
cLabel("Ø", new THREE.Vector3(11.7, 0.55, 0), true);
cLabel("V", new THREE.Vector3(-11.7, 0.55, 0), true);
cLabel("Zenit", new THREE.Vector3(0, 11.4, 0));
const qst = {
  view: "space",
  day: 172,
  hour: 12,
  playing: false,
  fluxMode: "noon",
  points: {
    a: {
      key: "a",
      lat: 39,
      lon: -18,
      color: 0xffd24b,
      label: "A",
    },
    b: {
      key: "b",
      lat: 69.7,
      lon: 19,
      color: 0x7fe8ff,
      label: "B",
    },
  },
};
function fmtCoord(v, pos, neg) {
  return Math.abs(v).toFixed(1).replace(".", ",") + "° " + (v >= 0 ? pos : neg);
}
function fmtLat(v) {
  return fmtCoord(v, "N", "S");
}
function fmtLon(v) {
  return fmtCoord(v, "Ø", "V");
}
function wrap24(h) {
  return mod(h, 24);
}
function focusPoint() {
  return qst.points.a;
}
const pointVisuals = {};
function seasonPointMarker(point) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 96;
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "#" + point.color.toString(16).padStart(6, "0");
  ctx.strokeStyle = "#172b37";
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(48, 48, 41, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.font = "bold 53px system-ui";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = "#18272e";
  ctx.fillText(point.label, 48, 49);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  const sprite = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: texture,
      transparent: true,
      depthWrite: false,
    }),
  );
  sprite.scale.set(0.62, 0.62, 1);
  sprite.renderOrder = 3;
  return sprite;
}
function makePointVisual(point) {
  const marker = seasonPointMarker(point);
  const glow = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: glowTex(),
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      color: point.color,
    }),
  );
  glow.scale.set(0.95, 0.95, 1);
  qearth.add(marker, glow);
  const footprint = new THREE.Mesh(
    new THREE.BufferGeometry(),
    new THREE.MeshBasicMaterial({
      color: point.color,
      transparent: true,
      opacity: 0.33,
      side: THREE.DoubleSide,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    }),
  );
  const outline = new THREE.Line(
    new THREE.BufferGeometry(),
    new THREE.LineBasicMaterial({
      color: point.color,
      transparent: true,
      opacity: 0.98,
      depthTest: false,
    }),
  );
  const beam = new THREE.Mesh(
    new THREE.CylinderGeometry(0.08, 0.72, 1, 18, 1, true),
    new THREE.MeshBasicMaterial({
      color: point.color,
      transparent: true,
      opacity: 0.14,
      depthWrite: false,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
    }),
  );
  space.add(footprint, outline, beam);
  pointVisuals[point.key] = { marker, glow, footprint, outline, beam };
}
makePointVisual(qst.points.a);
makePointVisual(qst.points.b);
function syncPointUI(key) {
  const p = qst.points[key],
    cap = key.toUpperCase();
  $("point" + cap + "Coords").textContent =
    `${fmtLat(p.lat)} · ${fmtLon(p.lon)}`;
}
function decl(day) {
  return 23.44 * Math.sin((2 * Math.PI * (day - 80)) / 365.242);
}
function solarAtDay(day) {
  return S0 * (1 + 0.033 * Math.cos((2 * Math.PI * (day - 3)) / 365.242));
}
function svec(latD, decD, h) {
  const phi = rad(latD),
    d = rad(decD),
    H = rad((h - 12) * 15);
  return new THREE.Vector3(
    -Math.cos(d) * Math.sin(H),
    Math.sin(phi) * Math.sin(d) + Math.cos(phi) * Math.cos(d) * Math.cos(H),
    -(Math.sin(d) * Math.cos(phi) - Math.cos(d) * Math.cos(H) * Math.sin(phi)),
  );
}
function pointMetrics(point, day, localHour) {
  const d = decl(day),
    phi = rad(point.lat),
    dr = rad(d),
    c = -Math.tan(phi) * Math.tan(dr),
    dl = c <= -1 ? 24 : c >= 1 ? 0 : (2 * deg(Math.acos(c))) / 15,
    noon = 90 - Math.abs(point.lat - d),
    solar = solarAtDay(day),
    noonFlux = Math.max(0, solar * Math.sin(rad(noon))),
    daily = dailyMeanFlux(point.lat, d, solar),
    v = svec(point.lat, d, localHour),
    currentAlt = deg(Math.asin(clamp(v.y, -1, 1))),
    currentFlux = Math.max(0, solar * Math.sin(rad(currentAlt)));
  return {
    de: d,
    dl,
    noon,
    noonFlux,
    daily,
    solar,
    currentAlt,
    currentFlux,
    localHour: wrap24(localHour),
    skyVec: v,
  };
}
function dname(n) {
  const months = [
      "januar",
      "februar",
      "mars",
      "april",
      "mai",
      "juni",
      "juli",
      "august",
      "september",
      "oktober",
      "november",
      "desember",
    ],
    day = Math.max(1, Math.min(365, Math.round(n))),
    d = new Date(Date.UTC(2025, 0, day));
  return d.getUTCDate() + ". " + months[d.getUTCMonth()];
}
function geoVec(latD, lonD, R = 4.25) {
  const p = rad(latD),
    l = rad(lonD);
  return new THREE.Vector3(
    Math.cos(p) * Math.cos(l) * R,
    Math.sin(p) * R,
    -Math.cos(p) * Math.sin(l) * R,
  );
}
function sunDirForState(day, hour, anchorLon) {
  qearth.updateMatrixWorld(true);
  const center = new THREE.Vector3();
  qearth.getWorldPosition(center);
  const subsolarLat = decl(day),
    subsolarLon = anchorLon - (hour - 12) * 15;
  return qearth
    .localToWorld(geoVec(subsolarLat, subsolarLon, 1))
    .sub(center)
    .normalize();
}
function updateFootprintMesh(obj, pWorld, n, sunDir, altD) {
  const cutoff = 4,
    fadeEnd = 11,
    show = $("showFootprint").checked && altD > cutoff && qst.view === "space";
  if (!show) {
    obj.footprint.visible = obj.outline.visible = false;
    return;
  }
  let along = sunDir.clone().sub(n.clone().multiplyScalar(sunDir.dot(n)));
  if (along.lengthSq() < 1e-5) along = new THREE.Vector3(0, 0, 1);
  along.normalize();
  const across = new THREE.Vector3().crossVectors(n, along).normalize(),
    s = Math.max(0.31, Math.sin(rad(altD))),
    stretch = clamp(1 / s, 1, 3.2),
    fade = clamp((altD - cutoff) / (fadeEnd - cutoff), 0, 1),
    base = 0.34,
    R = 4.285,
    N = 76,
    verts = [n.clone().multiplyScalar(R)],
    ring = [];
  for (let i = 0; i < N; i++) {
    const a = (i / N) * Math.PI * 2,
      u = Math.cos(a) * base * stretch,
      v = Math.sin(a) * base,
      pp = n
        .clone()
        .multiplyScalar(4.25)
        .add(along.clone().multiplyScalar(u))
        .add(across.clone().multiplyScalar(v))
        .normalize()
        .multiplyScalar(R);
    verts.push(pp);
    ring.push(pp.clone());
  }
  const pos = [];
  for (let i = 0; i < N; i++) {
    const a = verts[0],
      b = verts[i + 1],
      c = verts[((i + 1) % N) + 1];
    pos.push(a.x, a.y, a.z, b.x, b.y, b.z, c.x, c.y, c.z);
  }
  obj.footprint.geometry.dispose();
  obj.footprint.geometry = new THREE.BufferGeometry();
  obj.footprint.geometry.setAttribute(
    "position",
    new THREE.Float32BufferAttribute(pos, 3),
  );
  ring.push(ring[0].clone());
  obj.outline.geometry.dispose();
  obj.outline.geometry = new THREE.BufferGeometry().setFromPoints(ring);
  obj.footprint.material.opacity = 0.33 * fade;
  obj.outline.material.opacity = 0.98 * fade;
  obj.footprint.visible = obj.outline.visible = true;
}
function updateBeam(obj, pWorld, n, sunDir, altD) {
  const cutoff = 4,
    fadeEnd = 11,
    show = $("showFootprint").checked && altD > cutoff && qst.view === "space";
  if (!show) {
    obj.beam.visible = false;
    return;
  }
  const travel = sunDir.clone().multiplyScalar(-1),
    end = pWorld.clone().add(n.clone().multiplyScalar(0.18)),
    start = end.clone().sub(travel.clone().multiplyScalar(11.4)),
    dir = end.clone().sub(start),
    len = dir.length(),
    fade = clamp((altD - cutoff) / (fadeEnd - cutoff), 0, 1),
    spread = clamp(
      0.5 + 0.035 * (1 / Math.max(0.31, Math.sin(rad(altD)))),
      0.52,
      0.68,
    );
  obj.beam.position.copy(start.clone().add(end).multiplyScalar(0.5));
  obj.beam.quaternion.setFromUnitVectors(
    new THREE.Vector3(0, 1, 0),
    dir.clone().normalize(),
  );
  obj.beam.scale.set(spread, len, spread);
  obj.beam.material.opacity = 0.14 * fade;
  obj.beam.visible = true;
}
function setSpaceGeometry() {
  const anchor = focusPoint();
  qearth.rotation.y = 0;
  qearth.updateMatrixWorld(true);
  const sunDir = sunDirForState(qst.day, qst.hour, anchor.lon),
    center = new THREE.Vector3();
  qearth.getWorldPosition(center);
  qlight.position.copy(center).add(sunDir.clone().multiplyScalar(24));
  qlightTarget.position.copy(center);
  const data = {};
  for (const key of ["a", "b"]) {
    const p = qst.points[key],
      obj = pointVisuals[key],
      localHour = qst.hour + (p.lon - anchor.lon) / 15,
      metric = pointMetrics(p, qst.day, localHour),
      localPos = geoVec(p.lat, p.lon, 4.38),
      surfLocal = geoVec(p.lat, p.lon, 4.25),
      pWorld = qearth.localToWorld(surfLocal.clone()),
      n = pWorld.clone().sub(center).normalize();
    obj.marker.position.copy(localPos);
    obj.glow.position.copy(localPos);
    const visualAlt = deg(Math.asin(clamp(n.dot(sunDir), -1, 1)));
    updateFootprintMesh(obj, pWorld, n, sunDir, visualAlt);
    updateBeam(obj, pWorld, n, sunDir, visualAlt);
    data[key] = { point: p, metric, pWorld, n };
  }
  return data;
}
const SEASON_CAMERA_STORE = "geoSeasonsCameraV3";
let seasonCameraStates = {};
try {
  seasonCameraStates =
    JSON.parse(localStorage.getItem(SEASON_CAMERA_STORE) || "{}") || {};
} catch (e) {
  seasonCameraStates = {};
}
function seasonVec(v) {
  return Array.isArray(v) && v.length === 3 && v.every(Number.isFinite)
    ? new THREE.Vector3(v[0], v[1], v[2])
    : null;
}
function saveSeasonCamera(view = qst.view) {
  if (!view) return;
  seasonCameraStates[view] = {
    pos: [qcam.position.x, qcam.position.y, qcam.position.z],
    target: [qctl.target.x, qctl.target.y, qctl.target.z],
  };
  try {
    localStorage.setItem(
      SEASON_CAMERA_STORE,
      JSON.stringify(seasonCameraStates),
    );
  } catch (e) {}
}
function defaultSpaceCamera() {
  const data = setSpaceGeometry(),
    center = new THREE.Vector3();
  qearth.getWorldPosition(center);
  const front = data.a.n.clone().add(data.b.n).normalize();
  const axis = new THREE.Vector3(0, 1, 0)
    .applyQuaternion(etilt.getWorldQuaternion(new THREE.Quaternion()))
    .normalize();
  qctl.target.copy(center);
  qcam.position
    .copy(center)
    .add(front.multiplyScalar(14.2))
    .add(axis.multiplyScalar(0.65));
  qctl.update();
}
function defaultGroundCamera() {
  const stage = qc.closest(".season-stage");
  const aspect = stage.clientWidth / Math.max(1, stage.clientHeight);
  const halfAngle = Math.atan(Math.tan(rad(qcam.fov / 2)) * Math.min(1, aspect));
  const distance = 13.9 / Math.sin(halfAngle);
  qctl.target.set(0, 4, 0);
  qcam.position.set(1, 0.48, 1).setLength(distance).add(qctl.target);
  qctl.update();
}
function restoreSeasonCamera(view) {
  const saved = seasonCameraStates[view],
    pos = seasonVec(saved?.pos),
    target = seasonVec(saved?.target);
  if (pos && target) {
    qcam.position.copy(pos);
    qctl.target.copy(target);
    qctl.update();
    return true;
  }
  if (view === "space") defaultSpaceCamera();
  else defaultGroundCamera();
  return false;
}
function lpath(day, col) {
  const fp = focusPoint(),
    p = [],
    d = decl(day);
  for (let h = 0; h <= 24; h += 0.08) {
    const v = svec(fp.lat, d, h);
    if (v.y >= 0) p.push(v.multiplyScalar(11.5));
  }
  return p.length < 2
    ? null
    : new THREE.Line(
        new THREE.BufferGeometry().setFromPoints(p),
        new THREE.LineBasicMaterial({
          color: col,
          transparent: true,
          opacity: 0.95,
        }),
      );
}
let currentPathLatitude = null;
function rebuild() {
  const latitude = qst.view === "ground" ? focusPoint().lat : null;
  if (latitude === currentPathLatitude) return;
  currentPathLatitude = latitude;
  paths.children.slice().forEach((obj) => {
    paths.remove(obj);
    obj.geometry?.dispose?.();
    obj.material?.dispose?.();
  });
  if (qst.view !== "ground") return;
  [
    [172, 0xd08b24],
    [80, 0x38916a],
    [355, 0x5579a8],
  ].forEach(([day, col]) => {
    const line = lpath(day, col);
    if (line) paths.add(line);
  });
}
// The annual series depends on latitude and the selected measure, not the current hour.
let yearSeries = null;
let lastYearPaint = "";
let lastPathPaint = "";
function seasonPalette() {
  const css = getComputedStyle($("seasons"));
  return Object.fromEntries(
    ["--ink", "--muted", "--line", "--season-a", "--season-b"].map((name) => [
      name,
      css.getPropertyValue(name).trim(),
    ]),
  );
}
function mini() {
  const canvas = $("miniSunPath");
  const width = canvas.clientWidth,
    height = canvas.clientHeight;
  if (!width || !height) return;
  const latitude = focusPoint().lat;
  const dark = document.documentElement.dataset.theme === "dark";
  const dpr = Math.min(devicePixelRatio, 2);
  const key = [latitude, width, height, dpr, dark].join("|");
  if (lastPathPaint === key) return;
  lastPathPaint = key;
  canvas.width = width * dpr;
  canvas.height = height * dpr;
  const ctx = canvas.getContext("2d"),
    palette = seasonPalette();
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  const left = 17,
    right = width - 12,
    top = 9,
    bottom = height - 20;
  ctx.strokeStyle = palette["--line"];
  ctx.lineWidth = 1;
  for (const angle of [0, 45, 90]) {
    const y = bottom - ((bottom - top) * angle) / 90;
    ctx.beginPath();
    ctx.moveTo(left, y);
    ctx.lineTo(right, y);
    ctx.stroke();
  }
  ctx.font = "10px system-ui";
  ctx.textAlign = "center";
  ctx.fillStyle = palette["--muted"];
  ["N", "Ø", "S", "V", "N"].forEach((text, index) =>
    ctx.fillText(text, left + (index * (right - left)) / 4, height - 4),
  );
  for (const [day, color] of [
    [172, "#d08b24"],
    [80, "#38916a"],
    [355, "#5579a8"],
  ]) {
    ctx.beginPath();
    ctx.strokeStyle = color;
    ctx.lineWidth = 2;
    let previous = null;
    for (let minute = 0; minute <= 1440; minute += 4) {
      const direction = svec(latitude, decl(day), minute / 60);
      if (direction.y < 0) {
        previous = null;
        continue;
      }
      const azimuth = mod(Math.atan2(direction.x, -direction.z), 2 * Math.PI);
      const x = left + ((right - left) * azimuth) / (2 * Math.PI);
      const y =
        bottom -
        ((bottom - top) * Math.asin(Math.min(1, direction.y))) / (Math.PI / 2);
      if (previous === null || Math.abs(x - previous) > (right - left) / 2)
        ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
      previous = x;
    }
    ctx.stroke();
  }
}
function drawSeasonYear() {
  const canvas = $("seasonYearChart");
  const width = canvas.clientWidth,
    height = canvas.clientHeight;
  if (!width || !height) return;
  const dpr = Math.min(devicePixelRatio, 2);
  const dark = document.documentElement.dataset.theme === "dark";
  const dataKey = [qst.points.a.lat, qst.points.b.lat, qst.fluxMode].join("|");
  const paintKey = [dataKey, qst.day, width, height, dpr, dark].join("|");
  if (lastYearPaint === paintKey) return;
  lastYearPaint = paintKey;
  if (yearSeries?.key !== dataKey) {
    const values = ["a", "b"].map((key) =>
      Array.from({ length: 365 }, (_, index) => {
        const metrics = pointMetrics(qst.points[key], index + 1, 12);
        return qst.fluxMode === "noon" ? metrics.noonFlux : metrics.daily;
      }),
    );
    yearSeries = {
      key: dataKey,
      values,
      max: Math.max(
        200,
        Math.ceil(Math.max(...values[0], ...values[1]) / 200) * 200,
      ),
    };
  }
  if (canvas.width !== Math.floor(width * dpr)) canvas.width = width * dpr;
  if (canvas.height !== Math.floor(height * dpr)) canvas.height = height * dpr;
  const ctx = canvas.getContext("2d"),
    palette = seasonPalette();
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, width, height);
  const left = 34,
    right = width - 9,
    top = 9,
    bottom = height - 19;
  const x = (day) => left + ((day - 1) / 364) * (right - left);
  const y = (value) => bottom - (value / yearSeries.max) * (bottom - top);
  ctx.font = "10px system-ui";
  ctx.textBaseline = "middle";
  ctx.fillStyle = palette["--muted"];
  ctx.strokeStyle = palette["--line"];
  ctx.lineWidth = 1;
  ctx.setLineDash([]);
  for (const value of [0, yearSeries.max / 2, yearSeries.max]) {
    ctx.beginPath();
    ctx.moveTo(left, y(value));
    ctx.lineTo(right, y(value));
    ctx.stroke();
    ctx.textAlign = "right";
    ctx.fillText(String(value), left - 5, y(value));
  }
  ctx.textAlign = "center";
  for (const [label, day] of [
    ["jan.", 1],
    ["apr.", 91],
    ["jul.", 182],
    ["okt.", 274],
    ["des.", 335],
  ])
    ctx.fillText(label, x(day), height - 6);
  const today = x(qst.day);
  ctx.strokeStyle = palette["--muted"];
  ctx.setLineDash([2, 3]);
  ctx.beginPath();
  ctx.moveTo(today, top);
  ctx.lineTo(today, bottom);
  ctx.stroke();
  yearSeries.values.forEach((values, index) => {
    const color = palette[index === 0 ? "--season-a" : "--season-b"];
    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    ctx.lineWidth = 2;
    ctx.setLineDash(index === 0 ? [] : [5, 3]);
    ctx.beginPath();
    values.forEach((value, i) =>
      i ? ctx.lineTo(x(i + 1), y(value)) : ctx.moveTo(left, y(value)),
    );
    ctx.stroke();
    const value = values[qst.day - 1];
    ctx.beginPath();
    ctx.arc(today, y(value), 3, 0, Math.PI * 2);
    ctx.fill();
    $(index === 0 ? "seasonChartA" : "seasonChartB").textContent =
      (index === 0 ? "A" : "B") + " " + Math.round(value) + " W/m²";
  });
  ctx.setLineDash([]);
}
$("miniSunPath").closest("details").addEventListener("toggle", mini);
new MutationObserver(() => {
  drawSeasonYear();
  mini();
}).observe(document.documentElement, {
  attributes: true,
  attributeFilter: ["data-theme"],
});

function updateStageUi() {
  const showSpace = qst.view === "space";
  $("seasonChartWrap").classList.toggle("season-hidden", !showSpace);
  const key = $("seasonGroundPathKey");
  if (key) key.style.display = showSpace ? "none" : "flex";
  $("seasonSpace").setAttribute("aria-pressed", String(showSpace));
  $("seasonGround").setAttribute("aria-pressed", String(!showSpace));
}
function qview(view) {
  if (qst._cameraReady && qst.view !== view) saveSeasonCamera(qst.view);
  qst.view = view;
  space.visible = view === "space";
  groundG.visible = view === "ground";
  $("seasonSpace").classList.toggle("active", view === "space");
  $("seasonGround").classList.toggle("active", view === "ground");
  if (view === "space") {
    qctl.minDistance = 6;
    qctl.maxDistance = 40;
  } else {
    qctl.minDistance = 8;
    qctl.maxDistance = 72;
  }
  restoreSeasonCamera(view);
  qst._cameraReady = true;
  updateStageUi();
  qui();
}
qctl.addEventListener("end", () => {
  if (qst._cameraReady) saveSeasonCamera(qst.view);
});
function qui() {
  const focus = focusPoint(),
    focusMetrics = pointMetrics(focus, qst.day, qst.hour),
    data = setSpaceGeometry();
  syncPointUI("a");
  syncPointUI("b");
  $("hourLabel").textContent =
    Math.floor(Math.round(qst.hour * 60) / 60)
      .toString()
      .padStart(2, "0") +
    ":" +
    (Math.round(qst.hour * 60) % 60).toString().padStart(2, "0");
  $("dateLabel").textContent = dname(qst.day);
  $("declination").textContent =
    Math.abs(focusMetrics.de).toFixed(1).replace(".", ",") +
    "° " +
    (focusMetrics.de >= 0 ? "N" : "S");
  $("currentAlt").textContent =
    focusMetrics.currentAlt > 0
      ? focusMetrics.currentAlt.toFixed(1).replace(".", ",") + "°"
      : "under horisonten";
  $("currentFlux").textContent = Math.round(focusMetrics.currentFlux) + " W/m²";
  $("noonAlt").textContent =
    focusMetrics.noon.toFixed(1).replace(".", ",") + "°";
  $("noonFlux").textContent = Math.round(focusMetrics.noonFlux) + " W/m²";
  $("dailyFlux").textContent = Math.round(focusMetrics.daily) + " W/m²";
  $("dayLength").textContent =
    focusMetrics.dl === 24
      ? "24 t"
      : focusMetrics.dl === 0
        ? "0 t"
        : focusMetrics.dl.toFixed(1).replace(".", ",") + " t";
  $("footprintFactor").textContent =
    focusMetrics.currentAlt <= 0
      ? "–"
      : "×" +
        clamp(1 / Math.max(0.14, Math.sin(rad(focusMetrics.currentAlt))), 1, 12)
          .toFixed(focusMetrics.currentAlt > 15 ? 1 : 0)
          .replace(".", ",");
  $("seasonFluxA").textContent =
    Math.round(data.a.metric.currentFlux) + " W/m²";
  $("seasonFluxB").textContent =
    Math.round(data.b.metric.currentFlux) + " W/m²";
  const gpos = focusMetrics.skyVec.clone().multiplyScalar(11.5);
  sb.position.copy(gpos);
  sh.position.copy(gpos);
  sb.visible = sh.visible = focusMetrics.skyVec.y >= 0;
  rebuild();
  mini();
  drawSeasonYear();
}

const SEASON_CHART_STORE = "geoSeasonsChartCollapsedV1";
function setSeasonChartCollapsed(collapsed, save = true) {
  const card = $("seasonChartWrap"),
    btn = $("seasonChartToggle");
  if (!card || !btn) return;
  card.classList.toggle("chart-collapsed", collapsed);
  btn.textContent = collapsed ? "+" : "−";
  btn.setAttribute("aria-expanded", String(!collapsed));
  btn.title = collapsed ? "Vis grafen" : "Minimer grafen";
  btn.setAttribute(
    "aria-label",
    collapsed ? "Vis innstrålingsgrafen" : "Minimer innstrålingsgrafen",
  );
  if (save) {
    try {
      localStorage.setItem(SEASON_CHART_STORE, collapsed ? "1" : "0");
    } catch (e) {}
  }
  if (!collapsed) requestAnimationFrame(drawSeasonYear);
}
let seasonChartCollapsed = false;
try {
  seasonChartCollapsed = localStorage.getItem(SEASON_CHART_STORE) === "1";
} catch (e) {}
setSeasonChartCollapsed(seasonChartCollapsed, false);
$("seasonChartToggle").onclick = () =>
  setSeasonChartCollapsed(
    !$("seasonChartWrap").classList.contains("chart-collapsed"),
  );

$("seasonSpace").onclick = () => qview("space");
$("seasonGround").onclick = () => qview("ground");
$("dateSlider").oninput = (e) => {
  qst.day = +e.target.value;
  qui();
};
$("hourSlider").oninput = (e) => {
  qst.hour = +e.target.value;
  qui();
};
$("seasonPlayDay").onclick = () => {
  qst.playing = !qst.playing;
  $("seasonPlayDay").textContent = qst.playing ? "Pause" : "Spill av døgnet";
  $("seasonPlayDay").setAttribute("aria-pressed", String(qst.playing));
};
$("seasonNoon").onclick = () => {
  $("hourSlider").value = 12;
  qst.hour = 12;
  qui();
};
$("fluxNoon").onclick = () => {
  qst.fluxMode = "noon";
  $("fluxNoon").classList.add("active");
  $("fluxDaily").classList.remove("active");
  $("fluxNoon").setAttribute("aria-pressed", "true");
  $("fluxDaily").setAttribute("aria-pressed", "false");
  drawSeasonYear();
};
$("fluxDaily").onclick = () => {
  qst.fluxMode = "daily";
  $("fluxDaily").classList.add("active");
  $("fluxNoon").classList.remove("active");
  $("fluxDaily").setAttribute("aria-pressed", "true");
  $("fluxNoon").setAttribute("aria-pressed", "false");
  drawSeasonYear();
};
$("showFootprint").onchange = qui;
$("showTerminator").onchange = (e) => {
  qambient.intensity = e.target.checked ? 0.44 : 0.96;
  qmat.emissive = new THREE.Color(e.target.checked ? 0x10262d : 0x274b50);
  qmat.emissiveIntensity = e.target.checked ? 0.06 : 0.22;
  qui();
};
syncPointUI("a");
syncPointUI("b");
updateStageUi();

const qRaycaster = new THREE.Raycaster(),
  qPointer = new THREE.Vector2();
let qDragKey = null;
function seasonPointerNdc(e) {
  const r = qr.domElement.getBoundingClientRect();
  qPointer.x = ((e.clientX - r.left) / r.width) * 2 - 1;
  qPointer.y = -((e.clientY - r.top) / r.height) * 2 + 1;
}
function projectedPointDistance(key, e) {
  const r = qr.domElement.getBoundingClientRect(),
    obj = pointVisuals[key].marker;
  const w = new THREE.Vector3();
  obj.getWorldPosition(w);
  const normal = w.clone().sub(qearth.getWorldPosition(new THREE.Vector3()));
  if (normal.dot(qcam.position.clone().sub(w)) <= 0) return Infinity;
  w.project(qcam);
  const x = r.left + (w.x + 1) * 0.5 * r.width,
    y = r.top + (1 - w.y) * 0.5 * r.height;
  return Math.hypot(e.clientX - x, e.clientY - y);
}
function dragPointToPointer(key, e) {
  seasonPointerNdc(e);
  qRaycaster.setFromCamera(qPointer, qcam);
  const hit = qRaycaster.intersectObject(qearth, false)[0];
  if (!hit) return;
  const local = qearth.worldToLocal(hit.point.clone()).normalize();
  const p = qst.points[key];
  p.lat = clamp(deg(Math.asin(clamp(local.y, -1, 1))), -80, 80);
  p.lon = deg(Math.atan2(-local.z, local.x));
  syncPointUI(key);
  qui();
}
qr.domElement.addEventListener("pointerdown", (e) => {
  if (qst.view !== "space") return;
  const candidates = ["a", "b"]
    .map((key) => ({ key, d: projectedPointDistance(key, e) }))
    .sort((x, y) => x.d - y.d);
  if (candidates[0].d > (e.pointerType === "touch" ? 34 : 22)) return;
  qDragKey = candidates[0].key;
  qctl.enabled = false;
  qr.domElement.setPointerCapture?.(e.pointerId);
  e.preventDefault();
  e.stopPropagation();
});
qr.domElement.addEventListener("pointermove", (e) => {
  if (!qDragKey) return;
  dragPointToPointer(qDragKey, e);
  e.preventDefault();
  e.stopPropagation();
});
function endSeasonPointDrag(e) {
  if (!qDragKey) return;
  qDragKey = null;
  qctl.enabled = true;
  try {
    qr.domElement.releasePointerCapture?.(e.pointerId);
  } catch (_) {}
  qui();
}
qr.domElement.addEventListener("pointerup", endSeasonPointDrag);
qr.domElement.addEventListener("pointercancel", endSeasonPointDrag);

qui();
qview("space");
runScene(
  qc,
  () => {
    fit(qc, qr, qcam);
    drawSeasonYear();
  },
  (dt) => {
    if (qst.playing) {
      qst.hour = (qst.hour + dt * 1.4) % 24;
      $("hourSlider").value = qst.hour;
      qui();
    }
    qctl.update();
    qr.render(qs, qcam);
  },
);
