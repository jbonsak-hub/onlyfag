import { steps, coreLines, lineCount } from '../../assets/matematikk/vektorfelt/geometry.js';

const perspective = .074;

// Rotate each cross-section as a single ellipse. Rotating the frame by the
// shortest arc between the old and new tangents preserves the twist of the ink.
function bendFrame(original, deformed, s, camera, frame) {
  const prev = ((s+steps-1)%steps)*3, next = ((s+1)%steps)*3;
  let ax = original[next] - original[prev], ay = original[next+1] - original[prev+1], az = original[next+2] - original[prev+2];
  // Average the change in tangent over a small arc. A point contact should
  // turn adjacent sections together instead of alternating their orientations.
  let bx = ax, by = ay, bz = az;
  for (let span = 1; span <= 3; span++) {
    const lo = ((s+steps-span)%steps)*3, hi = ((s+span)%steps)*3;
    const weight = span === 1 ? .50 : span === 2 ? .19 : .04;
    bx += weight * (deformed[hi]-deformed[lo] - (original[hi]-original[lo]));
    by += weight * (deformed[hi+1]-deformed[lo+1] - (original[hi+1]-original[lo+1]));
    bz += weight * (deformed[hi+2]-deformed[lo+2] - (original[hi+2]-original[lo+2]));
  }
  const a = Math.hypot(ax, ay, az), b = Math.hypot(bx, by, bz);
  if (b < 1e-8) return camera;
  ax /= a; ay /= a; az /= a;
  bx /= b; by /= b; bz /= b;
  let qx = ay*bz - az*by, qy = az*bx - ax*bz, qz = ax*by - ay*bx;
  let qw = 1 + ax*bx + ay*by + az*bz;
  if (qw < 1e-7) {
    // At a half turn, either perpendicular axis is a valid axis of rotation.
    const useX = Math.abs(ax) < .8;
    qx = useX ? 0 : -az; qy = useX ? az : 0; qz = useX ? -ay : ax; qw = 0;
  }
  const length = Math.hypot(qx, qy, qz, qw);
  qx /= length; qy /= length; qz /= length; qw /= length;
  for (let k = 0; k < 9; k += 3) {
    const x = camera[k], y = camera[k+1], z = camera[k+2];
    const tx = 2 * (qz*y - qy*z), ty = 2 * (qx*z - qz*x), tz = 2 * (qy*x - qx*y);
    frame[k] = x + qw*tx + qz*ty - qy*tz;
    frame[k+1] = y + qw*ty + qx*tz - qz*tx;
    frame[k+2] = z + qw*tz + qy*tx - qx*ty;
  }
  return frame;
}

// Curvature from three points on the centreline: inverse circumcircle radius.
function curvature(curve, s) {
  const prev = ((s + steps - 2) % steps) * 3, next = ((s + 2) % steps) * 3, i = s * 3;
  const ax = curve[i]-curve[prev], ay = curve[i+1]-curve[prev+1], az = curve[i+2]-curve[prev+2];
  const bx = curve[next]-curve[i], by = curve[next+1]-curve[i+1], bz = curve[next+2]-curve[i+2];
  const lengthProduct = Math.hypot(ax,ay,az) * Math.hypot(bx,by,bz) * Math.hypot(ax+bx,ay+by,az+bz);
  return 2 * Math.hypot(ay*bz-az*by, az*bx-ax*bz, ax*by-ay*bx) / Math.max(1e-9, lengthProduct);
}

// The two projected semiaxes A and B define an ellipse. Its squared half-width
// in *any* contact direction n is nᵀ (AAᵀ + BBᵀ) n.
function projectEllipse(axes, basis, s, kx, ky, factor, envelope) {
  const i = s*6, k = s*3;
  const x = axes[i], y = axes[i+1], z = axes[i+2];
  const u = axes[i+3], v = axes[i+4], w = axes[i+5];
  const za = basis[6]*x + basis[7]*y + basis[8]*z, zb = basis[6]*u + basis[7]*v + basis[8]*w;
  const ax = factor*(basis[0]*x + basis[1]*y + basis[2]*z + kx*za);
  const ay = factor*(basis[3]*x + basis[4]*y + basis[5]*z + ky*za);
  const bx = factor*(basis[0]*u + basis[1]*v + basis[2]*w + kx*zb);
  const by = factor*(basis[3]*u + basis[4]*v + basis[5]*w + ky*zb);
  envelope[k] = ax*ax + bx*bx;
  envelope[k+1] = ax*ay + bx*by;
  envelope[k+2] = ay*ay + by*by;
}

export function createProjection({ points, centers, axes }) {
  const count = steps * lineCount;
  const px = new Float32Array(count), py = new Float32Array(count);
  const depth = new Float32Array(count), facing = new Float32Array(count);
  const cx = new Float32Array(steps), cy = new Float32Array(steps), centerZ = new Float32Array(steps);
  const radius = new Float32Array(steps), zoom = new Float32Array(steps);
  const restEnvelope = new Float32Array(steps*3), envelope = new Float32Array(steps*3);
  let previousScale = 0;
  const deformed = new Float32Array(centers.length), squeeze = new Float32Array(steps);
  const camera = new Float64Array(9), ringFrame = new Float64Array(9);
  const bendLimit = Float32Array.from(cx, (_, s) =>
    Math.max(curvature(centers, s), .82 / Math.hypot(axes[s*6], axes[s*6+1], axes[s*6+2])));

  const posX = new Float32Array(count), posY = new Float32Array(count), shade = new Float32Array(count);
  const thinness = new Float32Array(steps), even = new Float32Array(steps), restLength = new Float32Array(steps);
  for (let s = 0; s < steps; s++) {
    const i = s*3, k = ((s+1)%steps)*3;
    restLength[s] = Math.hypot(centers[k]-centers[i], centers[k+1]-centers[i+1], centers[k+2]-centers[i+2]);
  }

  // Shadow where another part of the tube blocks the light, plus a soft
  // darkening where two parts nearly touch. Both follow the bent tube.
  function castShadows(ox, oy) {
    const lx = -.424, ly = -.464, lz = .778;
    const nodes = steps/2;
    for (let s = 0; s < steps; s += 2) {
      for (let j = 0; j < coreLines; j += 2) {
        const k = s*lineCount + j;
        if (facing[k] < -.2) { shade[k] = 0; continue; }
        const x = posX[k], y = posY[k], z = depth[k];
        let dark = 0;
        for (let n = 0; n < nodes; n++) {
          const m = 2*n, raw = Math.abs(m - s), along = Math.min(raw, steps - raw);
          if (along < 11) continue;
          const ex = (cx[m]-ox+cxOff[m])/zoom[m] - x, ey = (cy[m]-oy+cyOff[m])/zoom[m] - y, ez = centerZ[m] - z;
          const size = thickness[m], near2 = ex*ex + ey*ey + ez*ez;
          if (near2 > 2.6) continue;
          const own = Math.min(1, (along - 11) / 7);
          const t = ex*lx + ey*ly + ez*lz;
          if (t > .02) {
            const miss = Math.sqrt(Math.max(0, near2 - t*t)), soft = size*(1.22 + .34*t);
            if (miss < soft) {
              const a = Math.min(1, (soft - miss) / (soft - .5*size));
              dark = Math.max(dark, own * a*a*(3-2*a) / (1 + .42*t));
            }
          }
          const gap = (size*2.05 - Math.sqrt(near2)) / (size*1.05);
          if (gap > 0 && ez > -.05) dark = Math.max(dark, own * .75 * Math.min(1, gap) ** 2);
        }
        shade[k] = dark;
      }
      for (let j = 1; j < coreLines; j += 2) shade[s*lineCount+j] = .5*(shade[s*lineCount+j-1] + shade[s*lineCount+(j+1)%coreLines]);
    }
    for (let s = 1; s < steps; s += 2) {
      const a = (s-1)*lineCount, b = ((s+1)%steps)*lineCount, row = s*lineCount;
      for (let j = 0; j < coreLines; j++) shade[row+j] = .5*(shade[a+j] + shade[b+j]);
    }
  }
  const thickness = new Float32Array(steps);
  let cxOff, cyOff;

  function project(time, width, height, scale, interaction, flow) {
    const tilt = -.16 + .16 * Math.sin(.080 * time), turn = .20 + .62 * Math.sin(.064 * time);
    const roll = -.27 + .10 * Math.sin(.105 * time);
    const a = Math.cos(tilt), b = Math.sin(tilt), c = Math.cos(turn), d = Math.sin(turn);
    const e = Math.cos(roll), f = Math.sin(roll);
    let xx = e*c-f*b*d, xy = -f*a, xz = e*d+f*b*c;
    let yx = -f*c-e*b*d, yy = -e*a, yz = -f*d+e*b*c;
    let zx = -a*d, zy = b, zz = a*c;
    camera.set([xx,xy,xz,yx,yy,yz,zx,zy,zz]);
    // Hand turns act in the plane of the screen, on top of the drift.
    const hand = interaction.turn;
    if (hand) {
      const drift = camera.slice();
      for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) camera[3*i+j] = hand[3*i]*drift[j] + hand[3*i+1]*drift[3+j] + hand[3*i+2]*drift[6+j];
      [xx,xy,xz,yx,yy,yz,zx,zy,zz] = camera;
    }
    let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
    for (let s = 0; s < steps; s++) {
      const i = s*3, x = centers[i], y = centers[i+1], z = centers[i+2];
      centerZ[s] = zx*x + zy*y + zz*z;
      zoom[s] = scale / (1 - perspective*centerZ[s]);
      cx[s] = (xx*x + xy*y + xz*z) * zoom[s];
      cy[s] = (yx*x + yy*y + yz*z) * zoom[s];
      minX = Math.min(minX, cx[s]); maxX = Math.max(maxX, cx[s]);
      minY = Math.min(minY, cy[s]); maxY = Math.max(maxY, cy[s]);
    }
    const ox = (width-minX-maxX)/2, oy = (height-minY-maxY)/2;
    for (let s = 0; s < steps; s++) { cx[s] += ox; cy[s] += oy; }
    for (let s = 0; s < steps; s++) {
      const prev = (s+steps-1)%steps, next = (s+1)%steps, i = s*3;
      let nx = cy[prev]-cy[next], ny = cx[next]-cx[prev];
      const length = Math.hypot(nx,ny) || 1;
      nx /= length; ny /= length;
      // Project the two actual ellipse axes onto the screen-space curve normal.
      projectEllipse(axes, camera, s, (cx[s]-ox)*perspective/scale, (cy[s]-oy)*perspective/scale, zoom[s], restEnvelope);
      radius[s] = Math.sqrt(Math.max(0, nx*nx*restEnvelope[i] + 2*nx*ny*restEnvelope[i+1] + ny*ny*restEnvelope[i+2]));
    }

    if (previousScale !== scale) { envelope.set(restEnvelope); previousScale = scale; }
    const {dx,dy} = interaction.deform(cx, cy, centerZ, radius, scale, envelope);
    for (let s = 0; s < steps; s++) {
      const i = s*3, u = dx[s]/zoom[s], v = dy[s]/zoom[s];
      deformed[i] = centers[i] + xx*u + yx*v;
      deformed[i+1] = centers[i+1] + xy*u + yy*v;
      deformed[i+2] = centers[i+2] + xz*u + yz*v;
    }
    for (let s = 0; s < steps; s++) {
      const prev = (s+steps-1)%steps, next = (s+1)%steps;
      const bent = dx[s] || dy[s] || dx[prev] || dy[prev] || dx[next] || dy[next];
      squeeze[s] = bent ? Math.min(1, bendLimit[s] / Math.max(1e-8, curvature(deformed,s))) : 1;
    }
    // Let a pressure-induced narrowing taper gradually on both sides, including
    // across the periodic join. Two traversals also cover a minimum at the seam.
    for (let j = 0; j < 2*steps; j++) {
      const s = j%steps;
      squeeze[s] = Math.min(squeeze[s], squeeze[(s+steps-1)%steps]+.055);
    }
    for (let j = 2*steps-1; j >= 0; j--) {
      const s = j%steps;
      squeeze[s] = Math.min(squeeze[s], squeeze[(s+1)%steps]+.055);
    }
    // Stretching draws the tube thin; pushing it together makes it stouter.
    for (let s = 0; s < steps; s++) {
      const i = s*3, k = ((s+1)%steps)*3;
      const length = Math.hypot(deformed[k]-deformed[i], deformed[k+1]-deformed[i+1], deformed[k+2]-deformed[i+2]);
      thinness[s] = Math.max(.68, Math.min(1.06, Math.sqrt(restLength[s] / Math.max(1e-6, length))));
    }
    for (let s = 0; s < steps; s++) {
      let sum = 0, weight = 0;
      for (let d = -7; d <= 7; d++) { const w = 8 - Math.abs(d); sum += w * thinness[(s+d+steps)%steps]; weight += w; }
      even[s] = sum / weight;
    }
    for (let s = 0; s < steps; s++) {
      const prev = (s+steps-1)%steps, next = (s+1)%steps, i = s*3;
      const bentTangent = dx[prev] || dy[prev] || dx[next] || dy[next];
      const basis = bentTangent ? bendFrame(centers,deformed,s,camera,ringFrame) : camera;
      // A tight bend gently compresses the section before its inside edge folds over.
      const swelling = flow ? flow.swell[s] : 0;
      const thick = squeeze[s] * (squeeze[s] < 1 ? 1 : even[s]) * (1 + .40*swelling);
      thickness[s] = thick * .62*(Math.hypot(axes[s*6],axes[s*6+1],axes[s*6+2]) + Math.hypot(axes[s*6+3],axes[s*6+4],axes[s*6+5]));
      projectEllipse(axes,basis,s,(cx[s]-ox+dx[s])*perspective/scale,
        (cy[s]-oy+dy[s])*perspective/scale,zoom[s]*thick,envelope);
      const cameraX = (cx[s] - ox + dx[s])/zoom[s], cameraY = (cy[s] - oy + dy[s])/zoom[s];
      for (let j = 0; j < lineCount; j++) {
        const k = s*lineCount+j, p = 6*k;
        const x = points[p]-centers[i], y = points[p+1]-centers[i+1], z = points[p+2]-centers[i+2];
        const cameraZ = centerZ[s] + thick * (basis[6]*x + basis[7]*y + basis[8]*z);
        const factor = scale / (1-perspective*cameraZ);
        depth[k] = cameraZ;
        posX[k] = cameraX + thick * (basis[0]*x + basis[1]*y + basis[2]*z);
        posY[k] = cameraY + thick * (basis[3]*x + basis[4]*y + basis[5]*z);
        px[k] = ox + posX[k] * factor;
        py[k] = oy + posY[k] * factor;
        facing[k] = basis[6]*points[p+3] + basis[7]*points[p+4] + basis[8]*points[p+5];
      }
    }
    cxOff = dx; cyOff = dy;
    castShadows(ox, oy);
  }
  return { project, mesh: {px,py,depth,facing,shade} };
}
