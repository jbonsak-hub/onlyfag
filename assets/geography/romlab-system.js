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
  runScene,
} from "./romlab-common.js";

const sc = $("sysScene"),
  ss = new THREE.Scene();
const cam = new THREE.PerspectiveCamera(46, 1, 0.1, 1000);
const ren = rendererFor(sc),
  ctl = controlsFor(cam, ren);
cam.position.set(14, 17, 38);
ctl.maxDistance = 500;
ss.add(new THREE.AmbientLight(0x6f8790, 0.025));
const light = new THREE.PointLight(0xffffff, 980, 0, 2);
ss.add(light);

// A limb-darkened photosphere and a single static corona. Both are rotationally symmetric.
const sun = new THREE.Mesh(
  new THREE.SphereGeometry(1, 64, 40),
  new THREE.ShaderMaterial({
    uniforms: {
      centerColor: { value: new THREE.Color(0xffe2a3) },
      limbColor: { value: new THREE.Color(0xf5b35b) },
    },
    vertexShader: `
    varying vec3 solarNormal;
    varying vec3 solarView;
    void main() {
      vec4 eye = modelViewMatrix * vec4(position, 1.0);
      solarNormal = normalMatrix * normal;
      solarView = -eye.xyz;
      gl_Position = projectionMatrix * eye;
    }`,
    fragmentShader: `
    uniform vec3 centerColor;
    uniform vec3 limbColor;
    varying vec3 solarNormal;
    varying vec3 solarView;
    void main() {
      float mu = clamp(dot(normalize(solarNormal), normalize(solarView)), 0.0, 1.0);
      gl_FragColor = vec4(mix(limbColor, centerColor, mu), 1.0);
      #include <colorspace_fragment>
    }`,
  }),
);
const glow = new THREE.Sprite(
  new THREE.SpriteMaterial({
    map: glowTex(),
    transparent: true,
    opacity: 0.27,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  }),
);
ss.add(sun, glow);

const tex = new THREE.TextureLoader();
const emat = new THREE.MeshPhongMaterial({
  color: 0xffffff,
  shininess: 5,
  specular: 0x173845,
});
const mmat = new THREE.MeshPhongMaterial({ color: 0xe2dfd3, shininess: 1 });
tex.load(
  "../assets/geography/physical-globe/earth-relief-standard.webp",
  (t) => {
    t.colorSpace = THREE.SRGBColorSpace;
    emat.map = t;
    emat.needsUpdate = true;
  },
);
// WebP of the lunar map used by the original lab (Three.js r165).
// https://github.com/mrdoob/three.js/blob/r165/examples/textures/planets/moon_1024.jpg
tex.load("../assets/geography/romlab-vendor/moon.webp", (t) => {
  t.colorSpace = THREE.SRGBColorSpace;
  mmat.map = t;
  mmat.needsUpdate = true;
});

const es = new THREE.Group(),
  tilt = new THREE.Group();
ss.add(es);
es.add(tilt);
tilt.rotation.z = rad(23.44);
const earth = new THREE.Mesh(new THREE.SphereGeometry(1, 48, 32), emat);
const atm = new THREE.Mesh(
  new THREE.SphereGeometry(1.025, 40, 24),
  new THREE.MeshPhongMaterial({
    color: 0x6cc6e8,
    transparent: true,
    opacity: 0.08,
    depthWrite: false,
  }),
);
const axis = new THREE.Line(
  new THREE.BufferGeometry().setFromPoints([
    new THREE.Vector3(0, -1.7, 0),
    new THREE.Vector3(0, 1.7, 0),
  ]),
  new THREE.LineBasicMaterial({ color: 0x54d08a }),
);
tilt.add(earth, atm, axis);
const mt = new THREE.Group();
mt.rotation.x = rad(5.145);
es.add(mt);
const moon = new THREE.Mesh(new THREE.SphereGeometry(1, 40, 24), mmat);
mt.add(moon);
const eo = circleLine(1, 0x6a8995, 0.28),
  mo = circleLine(1, 0x78b89a, 0.48);
ss.add(eo);
mt.add(mo);
const mplane = new THREE.Mesh(
  new THREE.RingGeometry(0.1, 1.02, 96),
  new THREE.MeshBasicMaterial({
    color: 0x62b784,
    transparent: true,
    opacity: 0.08,
    side: THREE.DoubleSide,
    depthWrite: false,
  }),
);
mt.add(mplane);
mplane.rotation.x = -Math.PI / 2;
mplane.visible = false;

const st = {
  playing: true,
  days: 0,
  ea: 0,
  ma: Math.PI * 0.55,
  spin: 0,
  scale: "teaching",
};
const kmToScene = 100 / 149597870.7; // 100 scene units per astronomical unit.
const systemSizes = {
  teaching: { ed: 26, md: 4.2, er: 1, mr: 0.27, sr: 4.2 },
  real: {
    ed: 100,
    md: 384400 * kmToScene,
    er: 6371 * kmToScene,
    mr: 1737.4 * kmToScene,
    sr: 695700 * kmToScene,
  },
};
let followedBody = null;
const lastFocus = new THREE.Vector3(),
  currentFocus = new THREE.Vector3();
function scaleSys() {
  Object.assign(st, systemSizes[st.scale]);
  for (const b of $("sysScale").querySelectorAll("button")) {
    b.setAttribute("aria-pressed", String(b.dataset.scale === st.scale));
  }
  $("realNote").hidden = st.scale !== "real";
  light.intensity = st.ed * st.ed * 1.45;
  sun.scale.setScalar(st.sr);
  glow.scale.set(st.sr * 3.8, st.sr * 3.8, 1);
  earth.scale.setScalar(st.er);
  atm.scale.setScalar(st.er);
  axis.scale.setScalar(st.er);
  moon.scale.setScalar(st.mr);
  eo.scale.setScalar(st.ed);
  mo.scale.setScalar(st.md);
  mplane.scale.setScalar(st.md);
  posSys();
  overview();
}
function posSys() {
  es.position.set(Math.cos(st.ea) * st.ed, 0, Math.sin(st.ea) * st.ed);
  moon.position.set(Math.cos(st.ma) * st.md, 0, Math.sin(st.ma) * st.md);
  earth.rotation.y = st.spin;
  if (followedBody) {
    followedBody.getWorldPosition(currentFocus);
    currentFocus.sub(lastFocus);
    ctl.target.add(currentFocus);
    cam.position.add(currentFocus);
    followedBody.getWorldPosition(lastFocus);
  }
  updateBodyLabels();
}
function phase() {
  const e = new THREE.Vector3(),
    m = new THREE.Vector3();
  earth.getWorldPosition(e);
  moon.getWorldPosition(m);
  const vm = m.clone().sub(e),
    vs = sun.position.clone().sub(e),
    d = mod(Math.atan2(vm.z, vm.x) - Math.atan2(vs.z, vs.x), Math.PI * 2),
    elongationCos = clamp(vm.dot(vs) / (vm.length() * vs.length()), -1, 1),
    ill = (1 - elongationCos) / 2,
    p = d / (Math.PI * 2);
  let name =
    p < 0.035 || p > 0.965
      ? "Nymåne"
      : p < 0.22
        ? "Voksende sigd"
        : p < 0.285
          ? "Første kvarter"
          : p < 0.465
            ? "Voksende måne"
            : p < 0.535
              ? "Fullmåne"
              : p < 0.715
                ? "Minkende måne"
                : p < 0.785
                  ? "Siste kvarter"
                  : "Minkende sigd";
  return { elongationCos, ill, name, wax: p < 0.5 };
}
function phaseDraw(o) {
  const c = $("phaseCanvas"),
    x = c.getContext("2d"),
    r = 48,
    cx = 58,
    cy = 58,
    k = o.elongationCos;
  x.clearRect(0, 0, 116, 116);
  x.fillStyle = "#11181d";
  x.beginPath();
  x.arc(cx, cy, r, 0, Math.PI * 2);
  x.fill();
  x.save();
  x.beginPath();
  x.arc(cx, cy, r, 0, Math.PI * 2);
  x.clip();
  x.fillStyle = "#e9e5d2";
  if (o.wax) x.fillRect(cx, cy - r, r, r * 2);
  else x.fillRect(cx - r, cy - r, r, r * 2);
  x.beginPath();
  x.ellipse(cx, cy, Math.abs(k) * r, r, 0, 0, Math.PI * 2);
  x.fillStyle = k > 0 ? "#11181d" : "#e9e5d2";
  x.fill();
  x.restore();
}
// Include the Moon's latitude: most new and full Moons miss an eclipse.
// Allow the solar disk and lunar disk to touch as seen from anywhere on Earth.
const real = systemSizes.real;
const eclipseAlignmentCos = Math.cos(
  Math.asin(real.sr / real.ed) + Math.asin((real.er + real.mr) / real.md),
);
function uiSys() {
  const p = phase();
  $("phaseName").textContent = p.name;
  $("phaseText").textContent =
    `${Math.round(p.ill * 100)} % av måneskiven er belyst sett fra jorda.`;
  $("sysIllum").textContent = Math.round(p.ill * 100) + " %";
  $("sysDay").textContent = "Dag " + st.days.toFixed(1).replace(".", ",");
  $("sysRot").textContent = mod(deg(st.spin), 360).toFixed(0) + "°";
  $("sysMoonAng").textContent = mod(deg(st.ma), 360).toFixed(0) + "°";
  phaseDraw(p);
  let txt = "Ingen formørkelse akkurat nå",
    warn = false;
  if (p.elongationCos > eclipseAlignmentCos) {
    txt = "Geometrien ligger nær en solformørkelse";
    warn = true;
  } else if (p.elongationCos < -eclipseAlignmentCos) {
    txt = "Geometrien ligger nær en måneformørkelse";
    warn = true;
  }
  $("eclipseStatus").textContent = txt;
  $("eclipseStatus").className = "pill status" + (warn ? " warn" : "");
}
function spd() {
  return 0.05 * Math.pow(600, +$("sysSpeed").value / 100);
}
function spdui() {
  const s = spd();
  $("sysSpeedLabel").textContent =
    (s < 1 ? s.toFixed(2) : s.toFixed(1)).replace(".", ",") + " døgn/s";
}
function adv(d) {
  st.days += d;
  st.ea = mod(st.ea + (d / 365.256) * Math.PI * 2, Math.PI * 2);
  st.ma = mod(st.ma + (d / 27.322) * Math.PI * 2, Math.PI * 2);
  st.spin = mod(st.spin + (d / 0.99727) * Math.PI * 2, Math.PI * 2);
  posSys();
  uiSys();
}
let autoFrameSystem = true;
function focusBody(object) {
  autoFrameSystem = false;
  followedBody = object;
  object.getWorldPosition(lastFocus);
  const direction = cam.position.clone().sub(ctl.target).normalize();
  const distance =
    object.scale.x * (object === moon && st.scale === "teaching" ? 11 : 6.5);
  ctl.minDistance = object.scale.x * 1.18;
  ctl.target.copy(lastFocus);
  cam.position.copy(lastFocus).addScaledVector(direction, distance);
  ctl.update();
  updateBodyLabels();
}
function overview() {
  autoFrameSystem = true;
  followedBody = null;
  ctl.minDistance = 1.1 * st.sr;
  const separation = es.position.length();
  const radius = (separation + st.sr + st.md + st.mr) / 2;
  const halfFov = Math.atan(
    Math.tan(rad(cam.fov / 2)) *
      Math.min(1, sc.clientWidth / Math.max(1, sc.clientHeight)),
  );
  const distance = (radius * 1.09) / Math.sin(Math.max(0.12, halfFov));
  ctl.target
    .copy(es.position)
    .normalize()
    .multiplyScalar(radius - st.sr);
  cam.position
    .copy(ctl.target)
    .addScaledVector(new THREE.Vector3(0.2, 0.47, 1).normalize(), distance);
  ctl.update();
  updateBodyLabels();
}

const bodies = [
  { object: sun, name: "Sola" },
  { object: earth, name: "Jorda" },
  { object: moon, name: "Månen" },
];
for (const body of bodies) {
  body.label = document.createElement("button");
  body.label.className = "body-label";
  body.label.type = "button";
  body.label.textContent = body.name;
  body.label.setAttribute(
    "aria-label",
    "Se nærmere på " + body.name.toLocaleLowerCase("nb"),
  );
  body.label.onclick = () => focusBody(body.object);
  sc.append(body.label);
  body.center = new THREE.Vector3();
}
const projectedBody = new THREE.Vector3();
function updateBodyLabels() {
  const width = sc.clientWidth,
    height = sc.clientHeight;
  if (!width || !height) return;
  // Adapt depth precision as the camera crosses scales from the whole orbit to the Moon.
  const near = Math.max(
    0.000001,
    Math.min(1, cam.position.distanceTo(ctl.target) * 0.012),
  );
  if (near !== cam.near) {
    cam.near = near;
    cam.updateProjectionMatrix();
  }
  cam.updateMatrixWorld();
  for (const body of bodies) {
    body.object.getWorldPosition(body.center);
    projectedBody.copy(body.center).applyMatrix4(cam.matrixWorldInverse);
    const depth = -projectedBody.z;
    const radiusPx =
      (body.object.scale.x * height) / (2 * depth * Math.tan(rad(cam.fov / 2)));
    projectedBody.applyMatrix4(cam.projectionMatrix);
    body.x = (width * (projectedBody.x + 1)) / 2;
    body.y = (height * (1 - projectedBody.y)) / 2;
    body.radius = radiusPx;
    body.depth = depth;
    body.inView =
      depth > near &&
      body.x >= 0 &&
      body.x <= width &&
      body.y >= 0 &&
      body.y <= height;
    body.label.hidden = !body.inView || !$("sysLabels").checked;
    if (body.label.hidden) continue;
    // Put Moon and Earth labels on opposite sides even when their true positions almost coincide.
    const y =
      body.object === moon ? body.y + radiusPx + 4 : body.y - radiusPx - 22;
    const x = clamp(body.x, 24, width - 24);
    body.label.style.transform =
      "translate(" +
      x.toFixed(1) +
      "px," +
      clamp(y, 2, height - 21).toFixed(1) +
      "px) translateX(-50%)";
  }
}
ctl.addEventListener("change", updateBodyLabels);
ctl.addEventListener("start", () => {
  autoFrameSystem = false;
});
let systemPress;
ren.domElement.addEventListener("pointerdown", (e) => {
  systemPress = e.isPrimary && e.button === 0 ? [e.clientX, e.clientY] : null;
});
ren.domElement.addEventListener("pointercancel", () => {
  systemPress = null;
});
ren.domElement.addEventListener("pointerup", (e) => {
  const start = systemPress;
  systemPress = null;
  if (
    !start ||
    !e.isPrimary ||
    Math.hypot(e.clientX - start[0], e.clientY - start[1]) > 5
  )
    return;
  const rect = ren.domElement.getBoundingClientRect();
  const x = e.clientX - rect.left,
    y = e.clientY - rect.top;
  const hits = bodies
    .filter((body) => body.inView)
    .map((body) => ({
      body,
      distance: Math.hypot(x - body.x, y - body.y),
    }))
    .filter(
      (hit) =>
        hit.distance <=
        Math.max(e.pointerType === "touch" ? 19 : 10, hit.body.radius),
    );
  // True disk hits win front-to-back. In a magnified hit area, choose the nearest center.
  hits.sort((a, b) => {
    const inA = a.distance <= a.body.radius,
      inB = b.distance <= b.body.radius;
    if (inA && inB) return a.body.depth - b.body.depth;
    return inA !== inB ? (inA ? -1 : 1) : a.distance - b.distance;
  });
  if (hits.length) focusBody(hits[0].body.object);
});

$("sysPlay").onclick = () => {
  st.playing = !st.playing;
  $("sysPlay").textContent = st.playing ? "⏸ Pause" : "▶ Spill";
};
$("sysReset").onclick = () => {
  Object.assign(st, { days: 0, ea: 0, ma: Math.PI * 0.55, spin: 0 });
  posSys();
  uiSys();
};
$("sysSpeed").oninput = spdui;
for (const b of $("sysScale").querySelectorAll("button")) {
  b.onclick = () => {
    if (st.scale !== b.dataset.scale) {
      followedBody = null;
      st.scale = b.dataset.scale;
      scaleSys();
      uiSys();
    }
  };
}
$("sysOrbits").onchange = (e) => {
  eo.visible = mo.visible = e.target.checked;
};
$("sysAxes").onchange = (e) => {
  axis.visible = e.target.checked;
};
$("sysMoonPlane").onchange = (e) => {
  mplane.visible = e.target.checked;
};
$("sysLabels").onchange = updateBodyLabels;
$("sysEarth").onclick = () => focusBody(earth);
$("sysMoon").onclick = () => focusBody(moon);
$("sysAll").onclick = overview;
document.querySelectorAll(".sysJump").forEach((b) => {
  b.onclick = () => adv(+b.dataset.days);
});
function showEclipse(moonAngle) {
  autoFrameSystem = false;
  st.playing = false;
  $("sysPlay").textContent = "▶ Spill";
  followedBody = null;
  Object.assign(st, { ea: 0, ma: moonAngle, days: 0, spin: 0 });
  posSys();
  followedBody = earth;
  earth.getWorldPosition(lastFocus);
  ctl.target.copy(lastFocus);
  const view = new THREE.Vector3(0.18, 0.48, 1).normalize();
  ctl.minDistance = st.er * 1.18;
  const halfFov = Math.atan(
    Math.tan(rad(cam.fov / 2)) *
      Math.min(1, sc.clientWidth / Math.max(1, sc.clientHeight)),
  );
  cam.position
    .copy(lastFocus)
    .addScaledVector(
      view,
      ((st.md + st.mr) * 1.14) / Math.sin(Math.max(0.12, halfFov)),
    );
  ctl.update();
  updateBodyLabels();
  uiSys();
}
$("solarEclipse").onclick = () => showEclipse(Math.PI);
$("lunarEclipse").onclick = () => showEclipse(0);

window.addEventListener("keydown", (e) => {
  if (
    e.code === "Space" &&
    !e.repeat &&
    !e.target.closest(
      "button, input, select, textarea, summary, a, [contenteditable]",
    )
  ) {
    e.preventDefault();
    $("sysPlay").click();
  }
});
spdui();
scaleSys();
uiSys();
runScene(
  sc,
  () => {
    fit(sc, ren, cam);
    if (autoFrameSystem) overview();
    else updateBodyLabels();
  },
  (dt) => {
    if (st.playing) adv(spd() * dt);
    ctl.update();
    ren.render(ss, cam);
  },
);
