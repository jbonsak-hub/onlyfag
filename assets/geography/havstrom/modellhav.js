// Et firkantet hav mellom to kontinenter: vindstrøm med friksjon og jordrotasjon (Stommel 1948).
const klem = (v, a, b) => Math.max(a, Math.min(b, v)), PI = Math.PI, A = 1.15 * PI, N = 1500;
const blande = (p, q, t) => p.map((v, i) => Math.round(v + (q[i] - v) * t)), rgb = p => `rgb(${p.join(',')})`;
function form(B) { const r = Math.sqrt(B * B / 4 + A * A), p = -B / 2 + r, q = -B / 2 - r, d = Math.exp(q) - Math.exp(p), c1 = (1 - Math.exp(q)) / d, c2 = -1 - c1, F = X => 1 + c1 * Math.exp(p * X) + c2 * Math.exp(q * X), D = X => c1 * p * Math.exp(p * X) + c2 * q * Math.exp(q * X); let m = 0; for (let i = 0; i <= 60; i++) m = Math.max(m, F(i / 60)); return X => [F(X) / m, D(X) / m]; }
export class Modellhav {
  constructor() { this.vind = this.land = this.rot = 0; this.maal = { vind: 0, land: 0, rot: 0 }; this.P = Array.from({ length: N }, () => this.ny({})); this.spor = document.createElement('canvas'); this.klode = 0; this.pilfase = 0; this.f = form(0); }
  ny(p) { p.X = Math.random(); p.Y = Math.random(); p.T = p.Y; p.liv = 2 + Math.random() * 5; p.x = null; return p; }
  /** Fart i modellhavet, i bredder per sekund. */
  fart(X, Y) {
    const w = -Math.cos(PI * Y), V = this.vind, r = this.rot; const fu = w * (1 - .29 * r), fv = -w * .72 * r * 1.6; const [F, D] = this.f(X), u = -PI * Math.cos(PI * Y) * F / PI, v = Math.sin(PI * Y) * D / PI / 1.5;
    const L = this.land; return [V * (fu * (1 - L) + u * L) * .13, V * (fv * (1 - L) * .7 + v * L * 1.6) * .13];
  }
  kyst(Y, s) { const L = this.land; return s ? 1 + .2 * (1 - L) - (.155 + .035 * Math.sin(Y * 6.1 + 1) + .02 * Math.sin(Y * 15 + .6) + (Y < .42 ? .05 * Math.sin((.42 - Y) / .42 * PI) : 0)) * 1 : -.24 * (1 - L) + .165 + .05 * Math.sin(Y * 5.2 - .7) + .018 * Math.sin(Y * 17); }
  sted(X, Y) { const a = this.kyst(Y, 0) * this.land, b = 1 - (1 - this.kyst(Y, 1)) * this.land; return [(a + X * (b - a)) * this.W, (1 - Y) * this.H]; }
  tegn(x, W, H, dt) {
    if (W !== this.W || H !== this.H) { this.W = W; this.H = H; this.d = Math.min(2, devicePixelRatio || 1); this.spor.width = W * this.d; this.spor.height = H * this.d; for (const p of this.P) p.x = null; }
    for (const k of ['vind', 'land', 'rot']) this[k] += klem(this.maal[k] - this[k], -dt * .9, dt * .9); this.f = form(this.rot * 15);
    const g = x.createLinearGradient(0, H, 0, 0); g.addColorStop(0, '#1d5a78'); g.addColorStop(.5, '#143f5e'); g.addColorStop(1, '#0c2740'); x.fillStyle = g; x.fillRect(0, 0, W, H);
    const s = this.spor.getContext('2d'); s.setTransform(this.d, 0, 0, this.d, 0, 0); s.globalCompositeOperation = 'destination-out'; s.fillStyle = `rgba(0,0,0,${1 - Math.exp(-dt * 2.3)})`; s.fillRect(0, 0, W, H); s.globalCompositeOperation = 'source-over'; s.lineCap = 'round';
    const bolk = new Map(); for (const p of this.P) {
      if ((p.liv -= dt) < 0) this.ny(p); const [u, v] = this.fart(p.X, p.Y), sp = Math.hypot(u, v); p.X += u * dt; p.Y += v * dt; if (this.land < .5) { if (p.X > 1 || p.X < 0) { p.X -= Math.floor(p.X); p.x = null; p.T = p.Y; } } else p.X = klem(p.X, .004, .996); if (p.Y > .995 || p.Y < .005) this.ny(p); p.T += (p.Y - p.T) * Math.min(1, dt * .32);
      const [X, Y] = this.sted(p.X, p.Y); if (p.x !== null && sp > .001) { const d = klem((p.Y - p.T) * 7, -1, 1), n = Math.round(d * 5), w = sp > .12 ? 2 : sp > .05 ? 1 : 0, k = n * 10 + w; let b = bolk.get(k); if (!b) bolk.set(k, b = { n, w, L: [] }); b.L.push(p.x, p.y, X, Y); } else if (sp <= .001 && Math.random() < .05) { s.fillStyle = '#bfe0ee66'; s.fillRect(X, Y, 1.6, 1.6); } p.x = X; p.y = Y;
    }
    for (const { n, w, L } of bolk.values()) { s.strokeStyle = rgb(n > 0 ? blande([225, 238, 240], [255, 104, 48], n / 5) : blande([225, 238, 240], [72, 164, 255], -n / 5)); s.globalAlpha = [.55, .8, 1][w]; s.lineWidth = [1.2, 1.7, 2.5][w]; s.beginPath(); for (let i = 0; i < L.length; i += 4) { s.moveTo(L[i], L[i + 1]); s.lineTo(L[i + 2], L[i + 3]); } s.stroke(); } s.globalAlpha = 1; x.drawImage(this.spor, 0, 0, W, H);
    if (this.land > .01) this.tegnLand(x); if (this.vind > .02) this.tegnVind(x, dt); if (this.rot > .02) this.tegnKlode(x, dt);
  }
  tegnLand(x) {
    const { W, H } = this; for (const s of [0, 1]) { x.beginPath(); x.moveTo(s ? W + 2 : -2, H); for (let i = 0; i <= 60; i++) { const Y = i / 60, k = this.kyst(Y, s); x.lineTo((s ? 1 - (1 - k) * 1 : k) * W, (1 - Y) * H); } x.lineTo(s ? W + 2 : -2, 0); x.closePath(); const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#5f7b56'); g.addColorStop(.45, '#6d8a4e'); g.addColorStop(.75, s ? '#b59a62' : '#7c8f4a'); g.addColorStop(1, s ? '#a98f58' : '#5d8147'); x.globalAlpha = klem(this.land * 1.6, 0, 1); x.fillStyle = g; x.fill(); x.strokeStyle = '#dfe9d6aa'; x.lineWidth = 1.5; x.stroke(); x.globalAlpha = 1; }
  }
  tegnVind(x, dt) {
    const { W, H } = this; this.pilfase += dt; const v = this.vind; x.lineCap = 'round'; x.lineJoin = 'round';
    for (const [Y, r, navn] of [[.875, 1, 'Vestavinder'], [.125, -1, 'Passatvinder']]) { const y0 = (1 - Y) * H; for (let rad = 0; rad < 2; rad++) for (let i = 0; i < 6; i++) { const f = ((i / 6 + rad * .083 + this.pilfase * .075) % 1 + 1) % 1, X = (r > 0 ? f : 1 - f) * W, y = y0 + (rad - .5) * H * .12, al = Math.sin(f * PI), l = W * .055; x.globalAlpha = al * v * .9; x.strokeStyle = x.fillStyle = '#fff'; x.lineWidth = 2.4; x.beginPath(); x.moveTo(X - r * l, y); x.lineTo(X, y); x.stroke(); x.beginPath(); x.moveTo(X + r * 9, y); x.lineTo(X - r * 3, y - 6); x.lineTo(X - r * 3, y + 6); x.closePath(); x.fill(); }
      x.globalAlpha = v; x.font = '680 15px "Segoe UI",system-ui,sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineWidth = 5; x.strokeStyle = '#0c2740'; x.strokeText(navn, W / 2, y0); x.fillStyle = '#fff'; x.fillText(navn, W / 2, y0); } x.globalAlpha = 1;
  }
  tegnKlode(x, dt) {
    const r = Math.min(34, this.H * .1), X = this.W - r - 16, Y = this.H * .5; this.klode += dt * .8; x.globalAlpha = this.rot; x.save(); x.translate(X, Y); x.fillStyle = '#081624cc'; x.beginPath(); x.arc(0, 0, r + 9, 0, 7); x.fill(); x.fillStyle = '#2c6f9c'; x.beginPath(); x.arc(0, 0, r, 0, 7); x.fill(); x.save(); x.clip(); x.fillStyle = '#7fa860'; for (let i = 0; i < 4; i++) { const f = (this.klode + i * PI / 2) % (2 * PI) - PI / 2; if (f > PI / 2) continue; const c = Math.cos(f); x.beginPath(); x.ellipse(Math.sin(f) * r, [-.3, .25, -.1, .35][i] * r, r * .3 * c + .5, r * [.42, .36, .5, .3][i], 0, 0, 7); x.fill(); } x.restore(); x.strokeStyle = '#ffd257'; x.fillStyle = '#ffd257'; x.lineWidth = 2.4; x.beginPath(); x.ellipse(0, 0, r + 4, (r + 4) * .3, 0, PI * .1, PI * .9); x.stroke(); x.beginPath(); const e = PI * .1, ex = Math.cos(e) * (r + 4), ey = Math.sin(e) * (r + 4) * .3; x.moveTo(ex + 1, ey - 7); x.lineTo(ex - 6, ey + 3); x.lineTo(ex + 6, ey + 4); x.closePath(); x.fill(); x.restore(); x.globalAlpha = 1;
  }
}
