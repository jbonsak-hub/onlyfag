import { values, orbit, wind, tau } from './sculpture.js';
import { lanes, sectors, innermost, outermost } from './field.js';

// The same grains and orbits without WebGL, in 64 tones.
export function flatRenderer(canvas, sculpture, field, wakes) {
  const context = canvas.getContext('2d'), points = sculpture.points;
  const tones = Array.from({length: 64}, (_, i) => {
    const warm = i >= 32, k = (i%32)/31;
    return warm ? `rgb(${47+200*k},${40+172*k},${40+128*k})` : `rgb(${39+176*k},${46+168*k},${61+156*k})`;
  });
  return ({width: w, height: h, dpr, scale, camera: m, light, time, moons}) => {
    context.setTransform(dpr, 0, 0, dpr, 0, 0); context.clearRect(0, 0, w, h);
    const paths = tones.map(() => new Path2D()), dot = (scale/140)**.48;
    const {cols, rows, dx, dy} = field, far = .60*Math.max(w, h);
    for (let i = 0; i < points.length; i += values) {
      const kind = points[i+3], grain = points[i+8];
      let u = points[i], v = points[i+1], x0, y0, z0, shade = 1;
      if (kind === 1) {
        v += time*orbit(u);
        if (wakes.live && u < outermost) {
          const lane = Math.min(lanes-1, Math.floor((u-innermost)/(outermost-innermost)*lanes));
          const own = points[i+1]+time*(orbit(u)-orbit(innermost+(lane+.5)*(outermost-innermost)/lanes));
          const k = lane*sectors+((Math.floor(own/tau*sectors)%sectors)+sectors)%sectors;
          u += wakes.across[k]; v += 2*wakes.along[k]/u;
        }
        x0 = u*Math.cos(v); y0 = points[i+2]; z0 = u*Math.sin(v);
      } else {
        if (kind === 0) v += time*wind(points[i+2]);
        const c = Math.cos(u); x0 = c*Math.cos(v); y0 = Math.sin(u); z0 = c*Math.sin(v);
        if (kind === 0) y0 *= .943;
        if (kind === 2) { const n = 4*points[i+2], size = moons[n+3]; x0 = moons[n]+x0*size; y0 = moons[n+1]+y0*size; z0 = moons[n+2]+z0*size; }
      }
      const x = m[0]*x0+m[3]*y0+m[6]*z0, y = m[1]*x0+m[4]*y0+m[7]*z0, z = m[2]*x0+m[5]*y0+m[8]*z0;
      let px, py;
      if (kind === 3) {
        if (z > -.12) continue;
        px = w*.5-x/z*far; py = h*.5+y/z*far;
        if (Math.hypot(px-w*.5, py-h*.5) < scale) continue;
      } else {
        if (kind === 0 ? z < 0 : z < 0 && x*x+y*y < .975) continue;
        const k = scale/(1-z*.047);
        px = w*.5+x*k; py = h*.5-y*k;
        const sun = light[0]*x+light[1]*y+light[2]*z;
        shade = kind === 0 ? .20+1.18*Math.pow(Math.max(0, sun), .62) : sun < 0 && x*x+y*y+z*z-sun*sun < 1 ? .15 : 1.2;
      }
      if (field.live) {
        const gx = Math.max(0, Math.min(cols-1.01, px*cols/w-.5)), gy = Math.max(0, Math.min(rows-1.01, py*rows/h-.5));
        const ix = Math.floor(gx), iy = Math.floor(gy), a = gx-ix, b = gy-iy, j = ix+iy*cols;
        const p0 = (1-a)*(1-b), p1 = a*(1-b), p2 = (1-a)*b, p3 = a*b, own = .61+.73*grain;
        px += own*(p0*dx[j]+p1*dx[j+1]+p2*dx[j+cols]+p3*dx[j+cols+1]);
        py += own*(p0*dy[j]+p1*dy[j+1]+p2*dy[j+cols]+p3*dy[j+cols+1]);
      }
      const value = Math.max(0, Math.min(31, Math.round(31*(points[i+4]*shade-.12))));
      const size = Math.max(1.05, dot*(points[i+7]+.38));
      paths[(points[i+4] > points[i+6]*1.2 && shade > .4 ? 32 : 0)+value].rect(px-size/2, py-size/2, size, size);
    }
    for (let i = 0; i < paths.length; i++) { context.fillStyle = tones[i]; context.fill(paths[i]); }
  };
}
