// Jorda sett fra siden i «Skjelvene avslører plata»: plata, mantelen, havet og vulkanen. X er avstand fra dyphavsgropa i km, d er dypet. Alt er i riktig målestokk.
import { bl, klem, skriv } from './figur.js?v=1';
import { css, glatt, RAD } from './plata-data.js?v=1';

/* Formen på platene er tilpasset de ekte skjelvene: hellingen er en glatt kurve gjennom noen få punkter langs plata.
   Oversiden ligger 20 km over skjelvene og undersiden 70 km under, så plata er 90 km tykk. */
export const OVER = 20, UNDER = 70;
const STEG = 6, FRA = -900, N = 490;
const helling = kn => Array.from({ length: N }, (_, j) => {
  const s = FRA + j * STEG, i = kn.findIndex(k => s <= k[0]); if (i <= 0) return (i < 0 ? kn.at(-1) : kn[0])[1] * RAD;
  const [a, p] = kn[i - 1], [b, q] = kn[i], u = (s - a) / (b - a); return (p + (q - p) * u * u * (3 - 2 * u)) * RAD;
});
function bane(V, d0) {
  const X = [], D = [], S = [], C = []; let x = FRA, d = d0;
  for (const a of V) { X.push(x); D.push(d); S.push(Math.sin(a)); C.push(Math.cos(a)); x += Math.cos(a) * STEG; d += Math.sin(a) * STEG; }
  return { X, D, S, C, n: N };
}
const START = { tonga: [helling([[45, 0], [220, 58]]), 26], japan: [helling([[85, 0], [195, 26.7]]), 26], marianene: [helling([[18, 0], [305, 67], [512, 88]]), 26] };
export const FORM = Object.fromEntries(Object.entries(START).map(([n, s]) => [n, bane(...s)]));
// På vei fra formen ved Tonga til en av de andre, slik en vifte åpner seg.
export const svingt = (navn, u) => u >= 1 ? FORM[navn] : bane(START.tonga[0].map((a, i) => bl(a, START[navn][0][i], u)), bl(START.tonga[1], START[navn][1], u));
export const dypVed = (F, x) => { const i = F.X.findIndex(q => q >= x); return i < 1 ? F.D[0] : bl(F.D[i - 1], F.D[i], (x - F.X[i - 1]) / (F.X[i] - F.X[i - 1])); };

// ── Plata ─────────────────────────────────────────────────────────────────────
// En strek langs plata, o km over linja skjelvene følger.
function langs(c, K, F, o, fra, til) { c.beginPath(); for (let i = fra; i < til; i++) { const x = K.x(F.X[i] + F.S[i] * o), y = K.y(F.D[i] - F.C[i] * o); i === fra ? c.moveTo(x, y) : c.lineTo(x, y); } }
const LAG = [[0, [116, 165, 196]], [.1, [93, 145, 178]], [.55, [67, 113, 147]], [1, [45, 82, 111]]];
const farge = t => { const i = Math.max(1, LAG.findIndex(l => t <= l[0])), [a, f] = LAG[i - 1], [b, g] = LAG[i]; return f.map((x, j) => Math.round(bl(x, g[j], (t - a) / (b - a)))); };
// fram: hvor langt plata har kommet, 0–1. Den blekner nederst, for den slutter ikke der skjelvene slutter. Undersiden er myk, for der går kaldt berg gradvis over i varmt.
export function tegnPlate(c, K, F, { fram = 1, a = 1, blek = [640, 790], lag = 20 } = {}) {
  if (a < .01 || fram < .01) return;
  const { s } = K, fra = Math.max(0, F.X.findIndex(x => K.x(x) < K.B + 90) - 1), slutt = F.D.findIndex(d => d > blek[1]), m = Math.max(fra + 2, Math.round(bl(fra, slutt < 0 ? F.n : slutt, fram))), h = (OVER + UNDER) / lag, y0 = K.y(blek[0]), y1 = K.y(blek[1]);
  const mal = c => {
    c.lineJoin = 'round';
    for (let i = lag - 1; i >= 0; i--) { const t = (i + .5) / lag; langs(c, K, F, OVER - (i + .5) * h, fra, m); c.strokeStyle = css(farge(t), t > .84 ? bl(1, .12, (t - .84) / .16) : 1); c.lineWidth = h * s * 1.5 + .6; c.stroke(); }
    c.strokeStyle = css([176, 214, 236], .13); c.lineWidth = klem(1.6 * s, 1, 2.2); [[9, [26, 34]], [-4, [60, 44, 18, 30]], [-19, [34, 52]], [-33, [70, 38, 22, 60]], [-47, [40, 74]]].forEach(([o, d], i) => { c.setLineDash(d.map(q => q * s)); c.lineDashOffset = -i * 37 * s; langs(c, K, F, o, fra, m); c.stroke(); }); c.setLineDash([]);
    langs(c, K, F, OVER - 3.5, fra, m); c.strokeStyle = css([44, 60, 75], .85); c.lineWidth = 7 * s; c.stroke(); langs(c, K, F, OVER, fra, m); c.strokeStyle = css([190, 222, 239], .9); c.lineWidth = Math.max(1.1, 1.3 * s); c.stroke();
  };
  c.save(); c.globalAlpha = a; if (fram >= 1 && y0 >= K.H) mal(c);
  else { // et eget lag, så enden kan tones mykt ut
    const l = tegnPlate.lag ??= document.createElement('canvas'), q = c.canvas, T = c.getTransform(), R = 130 * s; if (l.width !== q.width || l.height !== q.height) { l.width = q.width; l.height = q.height; } const g = l.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, l.width, l.height); g.setTransform(T); g.save(); mal(g); g.globalCompositeOperation = 'destination-out';
    if (y0 < K.H) { const G = g.createLinearGradient(0, y0, 0, y1); G.addColorStop(0, 'rgba(0,0,0,0)'); G.addColorStop(1, '#000'); g.fillStyle = G; g.fillRect(0, y0, K.B, K.H - y0); }
    if (fram < 1) { const x = K.x(F.X[m - 1] - F.S[m - 1] * 25), y = K.y(F.D[m - 1] + F.C[m - 1] * 25), G = g.createRadialGradient(x, y, R * .3, x, y, R); G.addColorStop(0, '#000'); G.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = G; g.fillRect(x - R, y - R, 2 * R, 2 * R); }
    g.restore(); c.drawImage(l, 0, 0, K.B, K.H);
  }
  c.restore();
}
// Navn langs plata, under skjelvene.
export function platenavn(c, K, F, tekst, d, a, px) {
  if (a < .01) return; const i = F.D.findIndex(q => q >= d), o = -UNDER / 2 - 2; c.save(); c.globalAlpha = a; c.translate(K.x(F.X[i] + F.S[i] * o), K.y(F.D[i] - F.C[i] * o)); c.rotate(-Math.atan2(F.S[i], F.C[i]));
  skriv(c, tekst, 0, 0, { px, just: 'center', vekt: 750, f: '#eef7fc', halo: 'rgba(16,40,60,.5)' }); c.restore();
}

// ── Mantelen, plata over og havet ─────────────────────────────────────────────
// Varm mantel: mørk terrakotta som blir litt lysere nedover. Den er fast berg, ikke lava.
let korn; const kornet = () => korn ??= (() => {
  const c = document.createElement('canvas'); c.width = 900; c.height = 520; const g = c.getContext('2d'); let t = 7; const r = () => (t = t * 16807 % 2147483647) / 2147483647;
  for (let i = 0; i < 420; i++) { const x = r() * 900, y = r() * 520, b = 30 + r() * 150, h = 4 + r() * 16, G = g.createRadialGradient(0, 0, 0, 0, 0, 1), f = r() < .55 ? '255,170,110' : '30,8,4'; G.addColorStop(0, `rgba(${f},${f[0] === '2' ? .12 : .2})`); G.addColorStop(1, `rgba(${f},0)`); g.save(); g.translate(x, y); g.rotate(-.5 + r() * .5); g.scale(b, h); g.fillStyle = G; g.fillRect(-1, -1, 2, 2); g.restore(); }
  return c;
})();
export function tegnMantel(c, K, a) {
  if (a < .01) return; const y0 = K.y(0), h = K.H - y0 + 2, dyp = h / K.s; c.save(); c.globalAlpha = a; const g = c.createLinearGradient(0, y0, 0, y0 + 760 * K.s);
  g.addColorStop(0, '#4a3029'); g.addColorStop(.14, '#5a3426'); g.addColorStop(.5, '#713f22'); g.addColorStop(1, '#864923'); c.fillStyle = g; c.fillRect(0, y0, K.B, h); c.globalAlpha = a * .9; c.drawImage(kornet(), 0, 0, 900, Math.min(520, 520 * dyp / 500), 0, y0, K.B, h); c.restore();
}
// Plata på den andre siden av gropa: et roligere, gråbrunt lag som Stillehavsplata dukker under.
export function tegnOverplate(c, K, F, a, tykk = 62) {
  if (a < .01) return; const i0 = F.X.findIndex(x => x >= -2); let i1 = i0; while (i1 < F.n - 1 && F.D[i1] - F.C[i1] * OVER < tykk) i1++; c.save(); c.globalAlpha = a; c.beginPath(); c.moveTo(K.x(F.X[i0]), K.y(4));
  for (let i = i0; i <= i1; i++) c.lineTo(K.x(F.X[i] + F.S[i] * OVER), K.y(Math.max(4, F.D[i] - F.C[i] * OVER))); c.lineTo(K.x(2400), K.y(tykk)); c.lineTo(K.x(2400), K.y(0)); c.lineTo(K.x(20), K.y(0)); c.closePath();
  const g = c.createLinearGradient(0, K.y(0), 0, K.y(tykk)); g.addColorStop(0, '#918a7e'); g.addColorStop(.35, '#6c665f'); g.addColorStop(1, 'rgba(84,76,72,.2)'); c.fillStyle = g; c.fill(); c.restore();
}
// Et tynt, blått skinn av luft over havet. I riktig målestokk er lufta bare noen titalls kilometer tykk.
export function tegnLuft(c, K, a) { if (a < .01) return; const h = Math.max(24, 52 * K.s), y = K.y(0), g = c.createLinearGradient(0, y, 0, y - h); g.addColorStop(0, `rgba(104,178,236,${.42 * a})`); g.addColorStop(.35, `rgba(84,150,214,${.17 * a})`); g.addColorStop(1, 'rgba(70,130,200,0)'); c.fillStyle = g; c.fillRect(0, y - h, K.B, h); }
// Havet og bunnen med ekte dybder. I riktig målestokk er det dypeste havet bare et lite hakk. bred: 0 er så langt kartet rekker, 1 er hele figuren.
export function tegnHav(c, K, bunn, a, bred = 1) {
  if (a < .01) return; const { s } = K, x0 = bl(-300, (K.X0 - K.B) / s - 20, bred), x1 = bl(880, K.X0 / s + 20, bred), P = []; const m = x => bunn[klem(Math.round((x + 400) / 5), 0, bunn.length - 1)];
  for (let x = Math.ceil(x0 / 5) * 5; x <= x1; x += 5) P.push([K.x(x), K.y(Math.max(-3, -m(x) / 1000))]); if (P.length < 2) return;
  c.save(); c.globalAlpha = a; c.beginPath(); c.moveTo(P[0][0], K.y(0) - 1); for (const p of P) c.lineTo(p[0], Math.max(p[1], K.y(0))); c.lineTo(P.at(-1)[0], K.y(0) - 1); c.closePath();
  const g = c.createLinearGradient(0, K.y(0), 0, K.y(11)); g.addColorStop(0, '#7ccdf7'); g.addColorStop(1, '#2a77b8'); c.fillStyle = g; c.fill(); c.beginPath(); P.forEach((p, i) => i ? c.lineTo(...p) : c.moveTo(...p)); c.strokeStyle = '#d9cbb2'; c.lineWidth = Math.max(1, 1.1 * s); c.stroke(); c.restore();
}

// ── Vulkanen ──────────────────────────────────────────────────────────────────
// Vulkanen er tegnet større enn den er, så den synes. aktiv: 0–1, gir glød i toppen.
export function tegnVulkan(c, x, y, b, a = 1, aktiv = 0) {
  if (a < .01) return; const h = b * .5, k = b * .1; c.save(); c.globalAlpha = a; c.translate(x, y);
  const form = () => { c.beginPath(); c.moveTo(-b / 2, 0); c.bezierCurveTo(-b * .27, -h * .16, -b * .17, -h * .62, -k, -h); c.quadraticCurveTo(0, -h * .9, k, -h); c.bezierCurveTo(b * .17, -h * .62, b * .27, -h * .16, b / 2, 0); c.closePath(); };
  form(); const g = c.createLinearGradient(-b * .3, 0, b * .3, 0); g.addColorStop(0, '#9a8d82'); g.addColorStop(.42, '#6d6159'); g.addColorStop(.6, '#473e3b'); g.addColorStop(1, '#332d2c'); c.fillStyle = g; c.fill(); c.strokeStyle = 'rgba(255,255,255,.34)'; c.lineWidth = 1; c.stroke();
  if (aktiv > .01) { c.globalAlpha = a * aktiv; c.globalCompositeOperation = 'lighter'; const G = c.createRadialGradient(0, -h, 0, 0, -h, b * .42); G.addColorStop(0, 'rgba(255,190,90,.95)'); G.addColorStop(.3, 'rgba(255,110,40,.5)'); G.addColorStop(1, 'rgba(255,80,20,0)'); c.fillStyle = G; c.fillRect(-b / 2, -h - b / 2, b, b); } c.restore();
}

// Askeskya i riktig høyde: 57 km. Mange myke dotter som velter opp og breier seg ut. t går fra 0 til 1.
const DOTTER = (() => {
  let t = 11; const r = () => (t = t * 16807 % 2147483647) / 2147483647, ut = [];
  for (let i = 0; i < 26; i++) { const h = 2 + i * 1.15; ut.push([(r() - .5) * (3 + h * .16), h, 2.6 + h * .13, i / 26 * .42]); }
  for (let i = 0; i < 64; i++) { const u = (r() * 2 - 1), a = Math.abs(u), x = u * 62, h = 31 + (r() - .5) * 9 * (1 - a * .5) + (1 - a) * 2; ut.push([x, h, 6.6 * (1 - a * .55) + r() * 1.6, .4 + a * .5]); }
  for (let i = 0; i < 22; i++) { const u = r() * 2 - 1, h = 37 + r() * 17.5; ut.push([u * (13 - (h - 37) * .36), h, 5.4 - (h - 37) * .1, .42 + (h - 37) / 17.5 * .2]); }
  return ut.sort((a, b) => a[1] - b[1]);
})();
const dott = [[246, 240, 232], [214, 205, 197], [150, 141, 137]].map(f => { let c; return () => c ??= (() => { c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), G = g.createRadialGradient(27, 24, 2, 32, 32, 31); G.addColorStop(0, css(f, .95)); G.addColorStop(.5, css(f, .62)); G.addColorStop(1, css(f, 0)); g.fillStyle = G; g.fillRect(0, 0, 64, 64); return c; })(); });
export function tegnSky(c, K, x, t, a = 1) {
  if (t < .005 || a < .01) return; c.save(); const x0 = K.x(x), y0 = K.y(0);
  for (const [dx, h, r, f] of DOTTER) { const u = klem((t - f) / .5, 0, 1); if (!u) continue; const v = 1 - (1 - u) ** 3, R = r * K.s * bl(.4, 1, v), px = x0 + dx * K.s * v ** 1.6, py = y0 - h * K.s * v; for (const [i, q, o] of [[2, .3, .5], [1, 0, .75], [0, -.24, .55]]) { c.globalAlpha = a * o * Math.min(1, u * 3); c.drawImage(dott[i](), px - R + q * R * .5, py - R + q * R, 2 * R, 2 * R); } }
  c.restore();
}

// Vann siver opp fra plata, og litt av det varme berget over smelter. Magmaen samler seg i en kile over plata og stiger til vulkanen. tid i sekunder, a1 og a2 er styrken på vannet og magmaen.
const DRAAPER = Array.from({ length: 54 }, (_, i) => { const q = n => (Math.sin(i * 127.1 + n * 311.7) * 43758.5453 % 1 + 1) % 1; return [q(1), q(2), q(3), q(4)]; });
export function tegnSmelte(c, K, F, xv, tid, a1, a2) {
  if (a1 < .01) return; c.save(); const st = klem(K.s, .8, 1.7), flate = d => F.D.findIndex((q, j) => q - F.C[j] * OVER > d && F.X[j] > 60), m = flate(104);
  // Et sted i kilen: a km langs plata og o km over den.
  const kile = (a, o) => [F.X[m] + F.S[m] * (OVER + o) + F.C[m] * a, F.D[m] - F.C[m] * (OVER + o) + F.S[m] * a];
  if (a2 > .01) { c.save(); c.globalCompositeOperation = 'lighter'; const [x, d] = kile(-4, 21), G = c.createRadialGradient(0, 0, 0, 0, 0, 1); G.addColorStop(0, `rgba(255,140,50,${.6 * a2})`); G.addColorStop(.5, `rgba(255,100,30,${.27 * a2})`); G.addColorStop(1, 'rgba(255,80,20,0)'); c.translate(K.x(x), K.y(d)); c.rotate(-Math.atan2(F.S[m], F.C[m])); c.scale(35 * K.s, 18 * K.s); c.fillStyle = G; c.fillRect(-1, -1, 2, 2); c.restore(); }
  for (const [p, q, r, w] of DRAAPER) {
    const u = (tid / 4.2 + p) % 1, d0 = bl(86, 136, q), i = flate(d0), x = F.X[i] + F.S[i] * OVER + 2 + (w - .5) * 9 * u, d = d0 - 2 - bl(18, 30, r) * u, al = a1 * Math.sin(Math.PI * u) ** .7;
    if (al > .02) { const R = (1.5 + r * 1.1) * st; c.globalAlpha = al; c.fillStyle = '#8fdcff'; c.beginPath(); c.moveTo(K.x(x), K.y(d) - R * 2.1); c.quadraticCurveTo(K.x(x) + R * 1.15, K.y(d) - R * .3, K.x(x) + R * .8, K.y(d) + R * .35); c.arc(K.x(x), K.y(d) + R * .2, R * .85, 0, Math.PI); c.quadraticCurveTo(K.x(x) - R * 1.15, K.y(d) - R * .3, K.x(x), K.y(d) - R * 2.1); c.fill(); }
  }
  if (a2 > .01) for (const [p, q, r, w] of DRAAPER) {
    const u = (tid / 5.2 + q) % 1, [x0, d0] = kile((p - .5) * 46 - 4, 15 + r * 14), x = bl(x0, xv + (w - .5) * 2.5, glatt(0, .72, u)), d = bl(d0, 1, u ** 1.15), al = a2 * Math.min(1, u * 5, (1 - u) * 9), R = (1.7 + r * 1.9) * st * bl(1, .72, u); if (al < .02) continue;
    c.globalAlpha = al * .32; c.fillStyle = '#ff7a2c'; c.beginPath(); c.arc(K.x(x), K.y(d), R * 2.1, 0, 7); c.fill(); c.globalAlpha = al; c.fillStyle = u > .5 ? '#ffc766' : '#ffa047'; c.beginPath(); c.ellipse(K.x(x), K.y(d), R * .85, R * 1.12, 0, 0, 7); c.fill();
  }
  c.restore();
}

// Veiene berget i mantelen siger langs, som [x, dyp, lengde fra starten]. På begge sider av plata kommer det inn fra siden, svinger og dras med ned.
const veier = F => {
  const m = F.D.findIndex(d => d > 400), v = [F.C[m], F.S[m]];
  // o: avstanden fra linja skjelvene følger, d0: dypet der berget kommer inn, side: fra venstre (1) eller høyre (-1)
  const vei = (o, d0, side, R) => { const x = F.X[m] + v[1] * o + v[0] * (d0 - F.D[m] + v[0] * o) / v[1], P = [[x + side * 680, d0 + 20]]; for (let i = 0; i <= 14; i++) { const u = i / 14, a = (1 - u) ** 2 * R, b = u * u * R; P.push([x + side * a + b * v[0], d0 + b * v[1]]); } P.push([x + v[0] * 900, d0 + v[1] * 900]); let l = 0; return P.map((p, i) => [...p, l += i ? Math.hypot(p[0] - P[i - 1][0], p[1] - P[i - 1][1]) : 0]); };
  return [...[46, 94, 144, 198].map((o, k) => vei(OVER + o, 104 + k * 48, 1, 130)), ...[30, 76, 126, 180].map(o => vei(-UNDER - o, 30 + UNDER + o, -1, 110 + o * .6))];
};
// Mantelen siger sakte: bløte drag som glir langs veiene. tid i sekunder, fri: stedet som skal være fritt, [x, dyp, halv bredde, halv høyde].
const DRAG = 4, LANG = 210;
export function tegnSiging(c, K, F, tid, a, fri) {
  if (a < .01) return; const n = 16; c.save(); c.fillStyle = '#ffb988';
  (F.veier ??= veier(F)).forEach((V, k) => {
    const slutt = V.at(-1)[2], paa = s => { const i = klem(V.findIndex(p => p[2] >= s), 1, V.length - 1), [p, q] = [V[i - 1], V[i]], u = (s - p[2]) / (q[2] - p[2]); return [bl(p[0], q[0], u), bl(p[1], q[1], u)]; };
    for (let j = 0; j < DRAG; j++) {
      const s = ((tid * (34 - k % 4 * 4) / slutt + (j + (k * .618) % 1) / DRAG) % 1) * (slutt - LANG), P = Array.from({ length: n + 1 }, (_, i) => paa(s + LANG * i / n)), [x, d] = P[n >> 1];
      const al = a * klem(s / 90, 0, 1) * klem((slutt - LANG - s) / 90, 0, 1) * (.6 - k % 4 * .1) * (fri ? glatt(1, 1.7, Math.max(Math.abs(x - fri[0]) / fri[2], Math.abs(d - fri[1] - 14) / fri[3])) : 1); if (al < .01) continue;
      // Draget er tykkest foran midten og spisst i begge ender. Tre lag gir en myk kant.
      for (const [w, l] of [[15, .15], [9, .22], [3.6, .42]]) { const A = [], B = []; for (let i = 0; i <= n; i++) { const [p, r] = P[i], [e, g] = P[Math.min(n, i + 1)], [h, o] = P[Math.max(0, i - 1)], dx = e - h, dy = g - o, z = Math.hypot(dx, dy) || 1, b = w / 2 * Math.sin(Math.PI * (i / n) ** 1.5); A.push([K.x(p - dy / z * b), K.y(r + dx / z * b)]); B.unshift([K.x(p + dy / z * b), K.y(r - dx / z * b)]); } c.globalAlpha = al * l; c.beginPath(); [...A, ...B].forEach((p, i) => i ? c.lineTo(...p) : c.moveTo(...p)); c.closePath(); c.fill(); }
    }
  });
  c.restore();
}
