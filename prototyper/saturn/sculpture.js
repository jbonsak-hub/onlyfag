// Saturn as separate grains. Distances are in equatorial radii and follow the
// real rings. Each grain keeps its own orbit, so nothing here is animated.
export const tau = 2 * Math.PI;

// Kepler's third law: the inner grains overtake the outer ones.
export const orbit = r => .235 * Math.pow(1.23 / r, 1.5);
// The clouds near the equator drift faster than those further north and south.
export const wind = latitude => .118 * (1 + .13 * Math.exp(-((latitude / .30) ** 2)) + .035 * Math.cos(latitude * 9));

// Clouds: latitude, longitude, latitude of the whole row. Rings: radius, angle, height.
export const values = 10; // u, v, w, kind, red, green, blue, size, grain, phase
export const moons = [
  // Two shepherds beside the F ring, then Mimas, Enceladus and Tethys. Drawn far larger than life.
  {orbit: 2.300, size: .017, angle: 1.05, tilt: 0, tone: [.90, .84, .76]},
  {orbit: 2.408, size: .015, angle: 4.4, tilt: 0, tone: [.90, .84, .76]},
  {orbit: 3.08, size: .033, angle: 3.55, tilt: .027, tone: [.86, .85, .84]},
  {orbit: 3.95, size: .041, angle: 5.70, tilt: 0, tone: [.97, .99, 1.]},
  {orbit: 4.89, size: .055, angle: 2.55, tilt: .02, tone: [.92, .90, .86]}
];

export function makeSculpture(detail = 1) {
  let seed = 1789122;
  const random = () => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return (seed + .5) / 4294967296; };
  const points = [], threads = [];
  function point(u, v, height, kind, ink, size, grain) {
    const index = points.length / values;
    points.push(u, v, height, kind, ...ink, size, grain, random());
    return index;
  }
  const mix = (a, b, t) => a.map((x, i) => x + (b[i] - x) * t);

  // The stars come first, so that rings and moons can cover them.
  for (let i = 0; i < 620; i++) {
    const bright = random() ** 5, warmth = random();
    const ink = mix([.62, .74, 1.], [1., .84, .66], warmth).map(c => c * (.46 + .54 * bright));
    point(Math.asin(2 * random() - 1), random() * tau, 0, 3, ink, .5 + bright * 1.8, random());
  }
  const stars = points.length / values;

  // Broken, closely spaced latitude filaments preserve the cloud belts when
  // individual grains separate. Their gentle meander is locked to the clouds.
  const cream = [1., .925, .77], ochre = [.90, .735, .52], pale = [.95, .93, .885], blue = [.60, .70, .80], gold = [.93, .76, .47];
  const rows = Math.round(118 * detail);
  for (let row = 1; row < rows; row++) {
    const lat = Math.PI * (row / rows - .5), cos = Math.cos(lat), polar = Math.max(0, lat - 1.05) / .5;
    const count = Math.max(14, Math.round(262 * detail * cos * (1 + 1.5 * polar))), phase = random() * tau;
    let first, last;
    for (let j = 0; j < count; j++) {
      const lon = phase + tau * (j + .36 * (random() - .5)) / count;
      const phi = lat + .0072 * Math.sin(3 * lon + row * .06) * cos + .0035 * Math.sin(7 * lon - lat * 5) + .005 * (random() - .5);
      const y = Math.sin(phi);
      const band = Math.sin(y * 54 + 1.2 * Math.sin(lon * 2 + y * 5)) * .52 + .26 * Math.sin(y * 108 + lon * .8) + .22 * Math.cos(y * 15);
      // Broad belts and zones, as seen through a telescope, carry the finer bands.
      const belt = .5 + .5 * Math.sin(y * 19 + .5 + .22 * Math.sin(lon * 3 + y * 7)), grain = random(), fleck = .90 + .14 * random(), warm = Math.min(1, Math.max(0, .34 * (1 + band) / 2 + .66 * belt));
      let ink = mix(ochre, warm > .5 ? cream : pale, Math.min(1, .18 + warm * 1.02));
      ink = mix(ink, blue, .62 * Math.max(0, Math.min(1, (phi - .82) / .42)));
      // Inside the hexagon at the north pole the haze is warm again.
      ink = mix(ink, gold, .85 * Math.max(0, Math.min(1, (phi - 1.33) / .07)));
      const i = point(phi, lon, lat, 0, ink.map(c => c * fleck * (.60 + .44 * warm)), .53 + grain ** 1.7 * 1.24, grain);
      if (j === 0) first = i;
      if (row % 5 === 0 && j > 0 && random() > .11) threads.push(last, i);
      if (row % 5 === 0 && j === count - 1) threads.push(i, first);
      last = i;
    }
  }

  // C, B, A and the thin F ring, separated by the Cassini Division and the Encke gap.
  const rings = [
    [1.23, 1.52, 19, 165, [.62, .61, .69]],
    [1.53, 1.942, 54, 252, [1., .80, .55]],
    [1.952, 1.967, 2, 130, [.73, .66, .62]],
    [2.015, 2.205, 24, 196, [.84, .80, .77]],
    [2.220, 2.292, 10, 172, [.88, .82, .75]],
    [2.346, 2.358, 3, 250, [.95, .89, .78]]
  ];
  for (const [inner, outer, lanes, base, color] of rings) {
    for (let lane = 0; lane < lanes; lane++) {
      const rad = inner + (outer - inner) * (lane + .4 + .2 * random()) / lanes;
      const phase = random() * tau, count = Math.floor(detail * base * (.83 + .26 * random()) * rad / 1.72);
      const groove = .86 + .20 * Math.sin(rad * 137) + .15 * Math.sin(rad * 44);
      let first, last;
      for (let j = 0; j < count; j++) {
        const a = phase + tau * (j + .90 * (random() - .5)) / count;
        const r = rad + (random() - .5) * (outer - inner) / lanes * .85;
        const grain = random(), v = groove * (.75 + .43 * grain);
        // Neighbours in a thread share one orbit; otherwise the line would wind up.
        const thread = lane === 0 || lane % 7 === 2;
        const i = point(thread ? rad : r, a, (random() - .5) * .016, 1, color.map(c => c * v), .41 + 1.20 * grain ** 1.7, grain);
        if (j === 0) first = i;
        if (thread && j > 0 && random() > .13) threads.push(last, i);
        if (thread && j === count - 1) threads.push(i, first);
        last = i;
      }
    }
  }
  // A few escaped grains keep the outermost ring from reading as a solid rim.
  for (let i = 0; i < 620; i++) {
    const e = random();
    point(2.27 + random() ** 2 * .37, random() * tau, (random() - .5) * .045, 1, [.48, .46, .48], .45 + e * .68, e);
  }
  // The wide, thin E ring is ice from Enceladus.
  for (let i = 0; i < 760; i++) {
    const e = random(), spread = random() + random() + random() - 1.5;
    point(3.95 + spread * .62, random() * tau, (random() - .5) * .12, 1, [.27, .33, .41], .34 + e * .4, e);
  }
  moons.forEach((moon, index) => {
    const count = Math.round(16 + moon.size * 2300);
    for (let i = 0; i < count; i++) {
      const g = random();
      point(Math.asin(1 - 2 * (i + .5) / count), i * 2.39996, index, 2, moon.tone.map(c => c * (.86 + .14 * g)), .8 + g * .5, g);
    }
  });
  return {points: new Float32Array(points), threads: new Uint32Array(threads), stars};
}
