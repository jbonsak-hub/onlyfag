import * as THREE from "./romlab-vendor/three-0.165.0.module.min.js";
import { OrbitControls } from "./romlab-vendor/OrbitControls-0.165.0.js";
export { THREE };
export const $ = (id) => document.getElementById(id);
export const rad = THREE.MathUtils.degToRad,
  deg = THREE.MathUtils.radToDeg,
  clamp = (v, a, b) => Math.max(a, Math.min(b, v)),
  mod = (a, n) => ((a % n) + n) % n;
export function rendererFor(c) {
  let r;
  try {
    r = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  } catch (error) {
    const message = document.createElement("p");
    message.className = "scene-error";
    message.textContent =
      "3D-visningen trenger WebGL. Prøv å slå på maskinvareakselerasjon i nettleseren.";
    c.append(message);
    throw error;
  }
  r.setPixelRatio(Math.min(devicePixelRatio, 2));
  r.outputColorSpace = THREE.SRGBColorSpace;
  r.shadowMap.enabled = true;
  c.appendChild(r.domElement);
  return r;
}
export function controlsFor(cam, r, t = new THREE.Vector3()) {
  const c = new OrbitControls(cam, r.domElement);
  c.enableDamping = true;
  c.dampingFactor = 0.055;
  c.target.copy(t);
  return c;
}
export function fit(c, r, cam) {
  const w = Math.max(2, c.clientWidth),
    h = Math.max(2, c.clientHeight);
  r.setSize(w, h, false);
  cam.aspect = w / h;
  cam.updateProjectionMatrix();
}
export function circleLine(R, color = 0x6e8f9b, opacity = 0.45, n = 192) {
  const p = [];
  for (let i = 0; i <= n; i++) {
    const a = (i / n) * Math.PI * 2;
    p.push(new THREE.Vector3(Math.cos(a) * R, 0, Math.sin(a) * R));
  }
  return new THREE.Line(
    new THREE.BufferGeometry().setFromPoints(p),
    new THREE.LineBasicMaterial({ color, transparent: true, opacity }),
  );
}
export function glowTex() {
  const c = document.createElement("canvas");
  c.width = c.height = 256;
  const x = c.getContext("2d"),
    g = x.createRadialGradient(128, 128, 12, 128, 128, 128);
  g.addColorStop(0, "rgba(255,246,174,1)");
  g.addColorStop(0.25, "rgba(255,191,65,.8)");
  g.addColorStop(0.62, "rgba(255,132,25,.2)");
  g.addColorStop(1, "rgba(255,120,20,0)");
  x.fillStyle = g;
  x.fillRect(0, 0, 256, 256);
  return new THREE.CanvasTexture(c);
}
export function label(txt) {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 80;
  const x = c.getContext("2d");
  x.font = "800 30px Segoe UI";
  x.textAlign = "center";
  x.textBaseline = "middle";
  x.fillStyle = "rgba(4,18,24,.70)";
  x.beginPath();
  x.roundRect(18, 10, 220, 60, 16);
  x.fill();
  x.fillStyle = "#fff";
  x.fillText(txt, 128, 40);
  const s = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: new THREE.CanvasTexture(c),
      transparent: true,
      depthTest: false,
    }),
  );
  s.scale.set(2.7, 0.84, 1);
  return s;
}
// Pause rendering while the model or its geography topic is off screen.
export function runScene(container, resize, draw) {
  let frame = 0,
    last = 0,
    inView = false;
  function animate(now) {
    draw(last ? Math.min(0.05, (now - last) / 1000) : 0);
    last = now;
    frame = requestAnimationFrame(animate);
  }
  function sync() {
    cancelAnimationFrame(frame);
    last = 0;
    if (inView && !document.hidden) {
      resize();
      frame = requestAnimationFrame(animate);
    }
  }
  new IntersectionObserver(([entry]) => {
    inView = entry.isIntersecting;
    sync();
  }).observe(container);
  new ResizeObserver(() => {
    if (container.clientWidth) resize();
  }).observe(container);
  document.addEventListener("visibilitychange", sync);
}
