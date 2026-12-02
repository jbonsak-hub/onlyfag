// A family of closed streamlines around a (2,3) torus knot.
// Each arrow follows the tangent of its own streamline.
export const steps = 168;
export const coreLines = 30;
export const outerLines = 9;
export const lineCount = coreLines + outerLines;
const tau = Math.PI * 2;

export function buildField() {
  const points = new Float32Array(steps * lineCount * 6);
  const centers = new Float32Array(steps * 3);
  const axes = new Float32Array(steps * 6);
  for (let s = 0; s < steps; s++) {
    const t = tau * s / steps;
    const c = Math.cos(2 * t), h = Math.sin(2 * t);
    const r = 1.24 + .58 * Math.cos(3 * t);
    const dr = -1.74 * Math.sin(3 * t);
    const x = r * c, y = r * h, z = .82 * Math.sin(3 * t);
    centers.set([x, y, z], s * 3);

    let tx = dr * c - 2 * r * h, ty = dr * h + 2 * r * c, tz = 2.46 * Math.cos(3 * t);
    const length = Math.hypot(tx, ty, tz);
    tx /= length; ty /= length; tz /= length;
    // A smooth local frame that returns to the same orientation after a full turn.
    const along = tx * c + ty * h;
    let nx = c - along * tx, ny = h - along * ty, nz = -along * tz;
    const n = Math.hypot(nx, ny, nz);
    nx /= n; ny /= n; nz /= n;
    const bx = ty * nz - tz * ny, by = tz * nx - tx * nz, bz = tx * ny - ty * nx;

    const twist = t + .56 * Math.sin(2 * t + .35);
    const ct = Math.cos(twist), st = Math.sin(twist);
    const ax = nx * ct + bx * st, ay = ny * ct + by * st, az = nz * ct + bz * st;
    const ex = bx * ct - nx * st, ey = by * ct - ny * st, ez = bz * ct - nz * st;
    const width = .35 + .073 * Math.sin(3 * t + .75);
    const thickness = .18 + .049 * Math.cos(2 * t - .8);
    axes.set([ax * width, ay * width, az * width, ex * thickness, ey * thickness, ez * thickness], s * 6);

    for (let j = 0; j < lineCount; j++) {
      const outer = j >= coreLines;
      const phi = outer ? tau * (j - coreLines + .35) / outerLines : tau * j / coreLines;
      const angle = phi + t + .4 * Math.sin(3 * t + phi * .6) * (outer ? 1 : 0);
      const spread = outer ? 1.68 + .36 * Math.sin(2 * t + phi) : 1;
      const u = Math.cos(angle), v = Math.sin(angle);
      const a = u * width * spread, b = v * thickness * spread;
      const i = (s * lineCount + j) * 6;
      points[i] = x + ax * a + ex * b;
      points[i + 1] = y + ay * a + ey * b;
      points[i + 2] = z + az * a + ez * b;
      const normalLength = Math.hypot(u / width, v / thickness);
      points[i + 3] = (ax * u / width + ex * v / thickness) / normalLength;
      points[i + 4] = (ay * u / width + ey * v / thickness) / normalLength;
      points[i + 5] = (az * u / width + ez * v / thickness) / normalLength;
    }
  }
  return { points, centers, axes };
}
