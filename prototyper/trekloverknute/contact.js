// The centreline is a closed elastic rod. Two display stations share each
// solver node; cubic interpolation gives the renderer one offset per station.
export function createContactField(stations) {
  const n = stations / 2;
  const array = () => new Float64Array(n);
  const restX = array(), restY = array(), restZ = array(), width = array();
  const x = array(), y = array(), u = array(), v = array(), vx = array(), vy = array();
  const aimX = array(), aimY = array(), mobility = array(), edgeLength = array();
  // Only the nearby pairs are visited in the repeated constraint passes.
  const limit = new Float32Array(n * n), permission = new Float32Array(n * n);
  const pairI = new Uint8Array(n * n), pairJ = new Uint8Array(n * n);
  const qxx = array(), qxy = array(), qyy = array(), reach = array();
  const neighbours = Array.from({length: n}, (_, i) =>
    Array.from({length: 9}, (_, d) => (i + d - 4 + n) % n));
  const kernel = [1, .79, .47, .20, .05, 0];
  const dx = new Float32Array(stations), dy = new Float32Array(stations);
  const result = {dx, dy};
  let displaced = false, changing = false, pairCount = 0;
  let scale = 1;

  function restPermission(i, j, k, index) {
    const ex = restX[k] - restX[j], ey = restY[k] - restY[j];
    const ax = restX[i] - restX[j], ay = restY[i] - restY[j];
    const t = Math.max(0, Math.min(1, (ax * ex + ay * ey) / (ex * ex + ey * ey || 1)));
    const initial = Math.sqrt((ax - t * ex) ** 2 + (ay - t * ey) ** 2);
    const thickness = Math.max(1, width[i] + width[j] + t * (width[k] - width[j]));
    const depthGap = Math.abs(restZ[i] - restZ[j] - t * (restZ[k] - restZ[j])) * scale;
    // Preserve the natural over/under passage, tapering the exemption at the
    // ends of an existing crossing. The permission uses untouched geometry.
    permission[index] = depthGap > thickness * .9
      ? Math.max(0, Math.min(1, (initial / thickness - 1.02) / .26)) : 1;
    limit[index] = initial;
  }

  function findCandidates() {
    pairCount = 0;
    for (let i = 0; i < n; i++) {
      // Skip the continuous piece of tube on both sides of the test node.
      for (let d = 6; d < n - 6; d++) {
        const j = (i + d) % n, k = (j + 1) % n;
        const span = 1.32 * (reach[i] + Math.max(reach[j], reach[k]));
        if (x[i] < Math.min(x[j], x[k]) - span || x[i] > Math.max(x[j], x[k]) + span ||
            y[i] < Math.min(y[j], y[k]) - span || y[i] > Math.max(y[j], y[k]) + span) continue;
        const index = i * n + j;
        if (limit[index] < 0) restPermission(i, j, k, index);
        if (!permission[index]) continue;
        pairI[pairCount] = i; pairJ[pairCount] = j; pairCount++;
      }
    }
  }

  function support(i, nx, ny) {
    return Math.sqrt(Math.max(0, qxx[i]*nx*nx + 2*qxy[i]*nx*ny + qyy[i]*ny*ny));
  }

  function move(i, cx, cy, weight) {
    const amount = mobility[i] * weight;
    x[i] += cx * amount; y[i] += cy * amount;
  }

  function solveContacts() {
    for (let p = 0; p < pairCount; p++) {
      const i = pairI[p], j = pairJ[p], k = (j + 1) % n;
      const ax = x[i] - x[j], ay = y[i] - y[j];
      const ex = x[k] - x[j], ey = y[k] - y[j];
      const t = Math.max(0, Math.min(1, (ax * ex + ay * ey) / (ex * ex + ey * ey || 1)));
      let nx = ax - t * ex, ny = ay - t * ey;
      const distance = Math.sqrt(nx * nx + ny * ny);
      if (distance > reach[i] + Math.max(reach[j], reach[k])) continue;
      if (distance > .001) { nx /= distance; ny /= distance; }
      else {
        const length = Math.sqrt(ex * ex + ey * ey) || 1;
        nx = -ey / length; ny = ex / length;
      }
      const index = i * n + j, one = 1 - t;
      const envelope = support(i,nx,ny) + one*support(j,nx,ny) + t*support(k,nx,ny);
      const gap = Math.min(.997 * envelope, limit[index]) * permission[index];
      if (distance >= gap) continue;

      // Push the receiving length of tube, not a single tessellation node.
      // A smooth compact kernel spreads both the reaction and the grip's force
      // along each arc. Normalization at the interpolated hit keeps contact firm.
      const wj = one + kernel[1] * t, wk = t + kernel[1] * one;
      const sum = mobility[i] + mobility[j]*one*wj + mobility[k]*t*wk;
      const amount = .83 * (gap - distance) / sum;
      const cx = nx * amount, cy = ny * amount;
      move(i, cx, cy, 1); move(j, -cx, -cy, wj); move(k, -cx, -cy, wk);
      for (let d = 1; d <= 4; d++) {
        move(neighbours[i][4-d], cx, cy, kernel[d]);
        move(neighbours[i][4+d], cx, cy, kernel[d]);
        move(neighbours[j][4-d], -cx, -cy, one*kernel[d] + t*kernel[d+1]);
        move(neighbours[k][4+d], -cx, -cy, t*kernel[d] + one*kernel[d+1]);
      }
    }
  }

  function smoothRod() {
    // Restore bending continuity using the curvature of the rest pose; an
    // untouched curved section therefore stays precisely in its original pose.
    for (let i = 0; i < n; i++) {
      const prev = (i + n - 1) % n, next = (i + 1) % n;
      const bx = (x[prev] - restX[prev] + x[next] - restX[next]) * .5 - (x[i] - restX[i]);
      const by = (y[prev] - restY[prev] + y[next] - restY[next]) * .5 - (y[i] - restY[i]);
      x[i] += .22 * bx; y[i] += .22 * by;
      const ex = x[next] - x[i], ey = y[next] - y[i];
      const limit = edgeLength[i];
      const length2 = ex * ex + ey * ey;
      if (length2 <= limit * limit) continue;
      const amount = .82 * (1 - limit / Math.sqrt(length2)) / (mobility[i] + mobility[next]);
      x[i] += mobility[i] * ex * amount; y[i] += mobility[i] * ey * amount;
      x[next] -= mobility[next] * ex * amount; y[next] -= mobility[next] * ey * amount;
    }
  }

  function sample() {
    for (let i = 0; i < n; i++) {
      const a = (i + n - 1) % n, b = (i + 1) % n, c = (i + 2) % n;
      dx[2 * i] = u[i]; dy[2 * i] = v[i];
      dx[2 * i + 1] = (9 * (u[i] + u[b]) - u[a] - u[c]) / 16;
      dy[2 * i + 1] = (9 * (v[i] + v[b]) - v[a] - v[c]) / 16;
    }
  }

  function advance(dt, cx, cy, cz, radius, projectionScale, grips, hover, envelope, reducedMotion) {
    const grip = grips.length > 0;
    if (!displaced && !grip && !hover) return result;
    scale = projectionScale;
    let hasDrive = false, restChanged = false;
    for (let i = 0; i < n; i++) {
      const s = 2 * i, next = (s + 2) % stations;
      if (cx[s] !== restX[i] || cy[s] !== restY[i] || cz[s] !== restZ[i] || radius[s] !== width[i]) restChanged = true;
      const index = 3 * s;
      qxx[i] = envelope ? envelope[index] : radius[s] ** 2;
      qxy[i] = envelope ? envelope[index+1] : 0;
      qyy[i] = envelope ? envelope[index+2] : radius[s] ** 2;
      const diff = qxx[i] - qyy[i];
      reach[i] = Math.sqrt(.5 * (qxx[i] + qyy[i] + Math.sqrt(diff*diff + 4*qxy[i]*qxy[i])));
      restX[i] = cx[s]; restY[i] = cy[s]; restZ[i] = cz[s]; width[i] = radius[s];
      const ex = cx[next] - cx[s], ey = cy[next] - cy[s], ez = scale * (cz[next] - cz[s]);
      const restLength2 = ex*ex + ey*ey + ez*ez;
      edgeLength[i] = Math.sqrt(1.21**2 * restLength2 - ez*ez);
      let tx = 0, ty = 0, weight = 0, total = 0;
      for (const hold of grips) {
        const raw = Math.abs(s - hold.station), along = Math.min(raw, stations - raw);
        // Tension spreads through the material as the pull grows. The weights
        // follow arc order, so a back crossing cannot stick to the front grip.
        const share = Math.exp(-.5 * (along / hold.spread) ** 2);
        const twist = hold.turn * share * share;
        tx += share * (share * hold.dx - twist * (cy[s] - hold.baseY));
        ty += share * (share * hold.dy + twist * (cx[s] - hold.baseX));
        total += share; weight = Math.max(weight, share);
      }
      // Between two hands, each one leads the part of the tube closest to it.
      if (total) { tx /= total; ty /= total; }
      if (hover) {
        const raw = Math.abs(s - hover.station), along = Math.min(raw, stations - raw);
        const rx = cx[s] - hover.x, ry = cy[s] - hover.y;
        const h = Math.max(0, 1 - (rx * rx + ry * ry) / hover.radius ** 2);
        const weight = h * h * Math.exp(-.5 * (along / 11) ** 2) * hover.strength;
        tx += weight * (.43 * rx - .34 * ry + hover.wakeX);
        ty += weight * (.43 * ry + .34 * rx + hover.wakeY - .045 * hover.radius);
      }
      aimX[i] = tx; aimY[i] = ty;
      if (Math.abs(tx) + Math.abs(ty) > .05) hasDrive = true;
      mobility[i] = 1 - .93 * weight;
    }
    if (restChanged) limit.fill(-1);
    if (!displaced && !hasDrive) return result;

    let peak = 0, speed = 0, change = 0;
    // Bound the travel before each contact projection even on a single fast
    // touchmove covering the entire hole. An arc cannot jump across a neighbour.
    const substeps = Math.max(1, Math.ceil(dt * 90));
    const t = Math.max(.0001, dt / substeps);
    // Released and undisturbed, the tube rings like a loose spring: the pull runs
    // along it in both directions before it settles.
    const free = !grip && !hover && !reducedMotion;
    const stiffness = grip ? 920 : (hover ? 470 : reducedMotion ? 440 : 74);
    const tension = free ? 2300 : 0;
    const damping = grip ? 49 : (hover ? 37 : reducedMotion ? 42 : 4.6);
    const damp = 1 / (1 + damping * t);
    const maxVelocity = Math.max(40, scale * 6.4);
    for (let pass = 0; pass < substeps; pass++) {
      for (let i = 0; i < n; i++) {
        const prev = (i + n - 1) % n, next = (i + 1) % n;
        vx[i] = (vx[i] + ((aimX[i] - u[i]) * stiffness + tension * (u[prev] + u[next] - 2 * u[i])) * t) * damp;
        vy[i] = (vy[i] + ((aimY[i] - v[i]) * stiffness + tension * (v[prev] + v[next] - 2 * v[i])) * t) * damp;
        const speed2 = vx[i] * vx[i] + vy[i] * vy[i];
        if (speed2 > maxVelocity * maxVelocity) {
          const limited = maxVelocity / Math.sqrt(speed2);
          vx[i] *= limited; vy[i] *= limited;
        }
        x[i] = restX[i] + u[i] + vx[i] * t;
        y[i] = restY[i] + v[i] + vy[i] * t;
      }
      findCandidates();
      for (let iteration = 0; iteration < 3; iteration++) {
        smoothRod();
        solveContacts();
      }
      for (let i = 0; i < n; i++) {
        const nu = x[i] - restX[i], nv = y[i] - restY[i];
        const du = nu - u[i], dv = nv - v[i];
        vx[i] = .25 * vx[i] + .75 * du / t;
        vy[i] = .25 * vy[i] + .75 * dv / t;
        u[i] = nu; v[i] = nv;
        peak = Math.max(peak, Math.abs(nu), Math.abs(nv));
        change = Math.max(change, Math.abs(du), Math.abs(dv));
        speed = Math.max(speed, Math.abs(vx[i]), Math.abs(vy[i]));
      }
    }
    displaced = hasDrive || peak > .045 || speed > .7;
    changing = displaced && (!hasDrive || change > .012);
    if (!displaced) { u.fill(0); v.fill(0); vx.fill(0); vy.fill(0); }
    sample();
    return result;
  }
  return {advance, result, get changing() { return changing; }};
}
