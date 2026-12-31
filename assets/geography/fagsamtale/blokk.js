/* Blokkdiagrammer: et stykke av landskapet skåret ut, med snitt i forkant og på høyre side.
   Alt måles i figurens egne enheter (360 bred). x går mot høyre, y fra forkant (0) til bakkant (1), z oppover.
   hoyde(x, y) gir terrenget, farge(x, y, z, bratt) fargen på det, snitt(x, z, topp, y) fargen inne i grunnen.
   Lag legger seg oppå terrenget (vann, is): { z(x, y, t), farge(x, y, tykkelse, t) -> [r, g, b, dekk], snitt: [r, g, b, dekk] }. */
export const klem = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
export const myk = (a, b, v) => { v = klem((v - a) / (b - a)); return v * v * (3 - 2 * v); };
export const bl = (a, b, u) => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u];
export const topp = (v, m, s) => Math.exp(-((v - m) ** 2) / (2 * s * s));
const kast = (x, y) => { let n = Math.imul(x, 374761393) + Math.imul(y, 668265263) | 0; n = Math.imul(n ^ n >>> 13, 1274126177); return ((n ^ n >>> 16) >>> 0) / 4294967296; };
export const sus = (x, y) => { const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v), p = kast(i, j), q = kast(i, j + 1); return p + (kast(i + 1, j) - p) * a + (q + (kast(i + 1, j + 1) - q) * a - p - (kast(i + 1, j) - p) * a) * b; };
export const ru = (x, y, n = 4) => { let s = 0, a = .5; for (; n--; x = x * 2.03 + 17, y = y * 2.03 + 31, a *= .5) s += a * sus(x, y); return s; };
export const rygger = (x, y, n = 4) => { let s = 0, a = .55; for (; n--; x = x * 2.07 + 9, y = y * 2.07 + 23, a *= .48) s += a * (1 - Math.abs(2 * sus(x, y) - 1)); return s; };
export const FARGER = { gress: [126, 163, 92], skog: [74, 116, 72], fjell: [139, 134, 124], stein: [168, 160, 146], sno: [246, 250, 253], sand: [226, 196, 137], jord: [176, 141, 96], jord2: [150, 116, 78], leire: [150, 168, 180], hav: [64, 140, 190], grunt: [124, 199, 219], dypt: [28, 82, 138], is: [226, 242, 250], isblå: [140, 194, 224], skorpe: [92, 104, 116], skorpe2: [72, 83, 96], mantel: [232, 148, 94], mantel2: [206, 104, 66], magma: [255, 122, 40], lava: [214, 52, 28], bunn: [122, 116, 112] };

// Terrenget regnes ut én gang. En bevegelig figur tegner bare lagene på nytt.
export function blokk(lerret, s, skala = 2) {
  const B = Math.round((s.b || 360) * skala), H = Math.round(s.h * skala), c = lerret.getContext('2d'), bilde = c.createImageData(B, H), ut = bilde.data;
  const { x0, y0, lx, dyp: [dx, dy], bunn } = s, N = Math.ceil(Math.max(dy, 24) * skala * (s.fin || 1.6)), X0 = x0 * skala, LX = lx * skala, DX = dx * skala, DY = dy * skala, ramme = Math.min(B, Math.ceil(X0 + LX + DX));
  lerret.width = B; lerret.height = H;
  const grunn = new Uint8ClampedArray(B * H * 4), dybde = new Float32Array(B * H).fill(9), topper = new Float32Array(B).fill(H);
  const sett = (i, f, l, d) => { grunn[4 * i] = f[0] * l; grunn[4 * i + 1] = f[1] * l; grunn[4 * i + 2] = f[2] * l; grunn[4 * i + 3] = 255; dybde[i] = d; };
  const rad = (z, y) => (y0 - z) * skala - y * DY, e = .8, ey = e / Math.hypot(dx, dy * 1.6), lengde = s.dybde || dy * 2.2;
  // Lyset kommer skrått ovenfra, fra venstre forkant.
  const lys = (gx, gy) => klem(.36 + .8 * Math.max(0, (.52 * gx + .3 * gy + .8) / Math.sqrt(1 + gx * gx + gy * gy)), .3, 1.3);
  function terreng(t) {
    grunn.fill(0); dybde.fill(9); topper.fill(H);
    // Snittet i forkant og på siden
    for (let sx = Math.floor(X0); sx < ramme; sx++) {
      const front = sx < X0 + LX, y = front ? 0 : (sx - X0 - LX) / DX, x = front ? (sx - X0) / skala : lx - .01; if (y > 1) continue;
      const z = s.hoyde(x, y, t), a = Math.max(0, Math.round(rad(z, y))), b = Math.min(H, Math.round(rad(bunn, y)));
      for (let r = a; r < b; r++) { const h = y0 - (r + y * DY) / skala, f = s.snitt(front ? x : lx + y * lengde, h, z, y, t); sett(r * B + sx, f, front ? 1 : .8, front ? 0 : y); }
      topper[sx] = Math.min(topper[sx], a);
    }
    // Overflaten, fra forkant og bakover
    for (let j = 0; j <= N; j++) {
      const y = j / N, sk = y * DX, fra = Math.max(0, Math.ceil(X0 + sk)), til = Math.min(B, Math.floor(X0 + LX + sk));
      for (let sx = fra; sx < til; sx++) {
        const x = (sx - X0 - sk) / skala, z = s.hoyde(x, y, t), r = Math.max(0, Math.round(rad(z, y))); if (r >= topper[sx]) continue;
        const gx = (s.hoyde(x + e, y, t) - z) / e, gy = (s.hoyde(x, Math.min(1, y + ey), t) - z) / (ey * lengde), l = lys(gx, gy);
        const f = s.farge(x, y, z, Math.hypot(gx, gy), t); for (let q = r; q < topper[sx]; q++) sett(q * B + sx, f, l, y); topper[sx] = r;
      }
    }
  }
  function lag(t) {
    ut.set(grunn);
    const bland = (i, f, l = 1) => { const a = f[3], g = ut[4 * i + 3] / 255; for (let k = 0; k < 3; k++) ut[4 * i + k] = f[k] * l * a + ut[4 * i + k] * (1 - a); ut[4 * i + 3] = 255 * (a + g * (1 - a)); };
    for (const L of s.lag || []) {
      const kant = new Float32Array(B).fill(H);
      for (let sx = Math.floor(X0); sx < ramme; sx++) {
        const front = sx < X0 + LX, y = front ? 0 : (sx - X0 - LX) / DX, x = front ? (sx - X0) / skala : lx - .01; if (y > 1) continue; const z = s.hoyde(x, y, t), v = L.z(x, y, t); if (v <= z) { kant[sx] = Math.round(rad(z, y)); continue; }
        const a = Math.max(0, Math.round(rad(v, y))), b = Math.min(H, Math.round(rad(z, y))); for (let r = a; r < b; r++) bland(r * B + sx, typeof L.snitt === 'function' ? L.snitt(x, y0 - (r + y * DY) / skala, v, z) : L.snitt, front ? 1 : .84); kant[sx] = a;
      }
      for (let j = 0; j <= N; j++) {
        const y = j / N, sk = y * DX, fra = Math.max(0, Math.ceil(X0 + sk)), til = Math.min(B, Math.floor(X0 + LX + sk));
        for (let sx = fra; sx < til; sx++) {
          const x = (sx - X0 - sk) / skala, v = L.z(x, y, t), z = s.hoyde(x, y, t), r = Math.max(0, Math.round(rad(Math.max(v, z), y))); if (r >= kant[sx]) continue;
          if (v > z) { const gx = (L.z(x + e, y, t) - v) / e, gy = (L.z(x, Math.min(1, y + ey), t) - v) / (ey * lengde), l = 1 + (lys(gx, gy) - lys(0, 0)) * (L.lys ?? 1), f = L.farge(x, y, v - z, t); for (let q = r; q < kant[sx]; q++) if (dybde[q * B + sx] >= y - 1.5 / N) bland(q * B + sx, f, l); }
          kant[sx] = r;
        }
      }
    }
    c.putImageData(bilde, 0, 0);
  }
  terreng(0); lag(0);
  return { tegn(t, nyttTerreng) { if (nyttTerreng) terreng(t); lag(t); } };
}
