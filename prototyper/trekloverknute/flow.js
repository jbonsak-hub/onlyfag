import { steps, coreLines, lineCount } from '../../assets/matematikk/vektorfelt/geometry.js';

const calm = 2.65;
const clamp = (value, low, high) => Math.max(low, Math.min(high, value));

// The current through the tube. The same volume passes every section, so the
// arrows hurry through the narrow parts and slow down in the wide ones.
export function createFlow({ axes }) {
  // q counts volume along the knot. It increases evenly for a drop in the current.
  const q = new Float32Array(steps + 1), pace = new Float32Array(steps);
  const area = s => Math.hypot(axes[s*6], axes[s*6+1], axes[s*6+2]) * Math.hypot(axes[s*6+3], axes[s*6+4], axes[s*6+5]);
  let volume = 0;
  for (let s = 0; s < steps; s++) volume += area(s);
  for (let s = 0; s < steps; s++) {
    const share = steps * area(s) / volume;
    pace[s] = 1 / share;
    q[s+1] = q[s] + .5 * share + .5 * steps * area((s+1) % steps) / volume;
  }

  // Colour released by a touch is stored in the moving liquid itself.
  const pigment = new Float32Array(steps * coreLines * 4), spare = new Float32Array(pigment.length);
  const stain = new Float32Array(steps * lineCount * 4);
  // A swelling travels both ways around the closed tube.
  const swell = new Float32Array(steps), speed = new Float32Array(steps);
  let offset = 0, rate = calm, stained = false, swelling = false;

  function release(station, lane, color, amount) {
    const row = Math.floor(station), t = station - row;
    const center = q[row] + t * (q[row+1] - q[row]) - offset;
    for (let dq = -4; dq <= 4; dq++) for (let dj = -4; dj <= 4; dj++) {
      const at = Math.round(center) + dq;
      const weight = amount * Math.exp(-((at-center)**2) / 4.5 - dj*dj / 5);
      const k = 4 * (((at % steps) + steps) % steps * coreLines + (Math.round(lane) + dj + coreLines) % coreLines);
      const room = Math.min(weight, Math.max(0, 1 - pigment[k+3]));
      for (let c = 0; c < 3; c++) pigment[k+c] += room * color[c];
      pigment[k+3] += room;
    }
    stained = true;
  }

  function pluck(station, strength) {
    for (let d = -14; d <= 14; d++) {
      const s = ((Math.round(station) + d) % steps + steps) % steps;
      swell[s] = clamp(swell[s] + strength * Math.exp(-d*d / 30), -1.2, 1.2);
    }
    swelling = true;
  }

  // A stroke along the tube drags the liquid with it; standing still does not brake it.
  function stroke(stationsPerSecond, station, dt) {
    const pull = clamp(stationsPerSecond / pace[Math.floor(station)], -58, 58);
    if (Math.abs(pull) < 4) return;
    rate += (pull - rate) * (1 - Math.exp(-3.4 * dt));
  }

  function step(dt, still) {
    rate += (calm - rate) * (1 - Math.exp(-.24 * dt));
    if (!still) offset = (offset + rate * dt) % steps;
    if (swelling) {
      const count = Math.max(1, Math.ceil(dt * 150)), t = dt / count;
      let peak = 0;
      for (let pass = 0; pass < count; pass++) {
        for (let s = 0; s < steps; s++) {
          const a = swell[(s+steps-1)%steps], b = swell[(s+1)%steps];
          speed[s] += ((a + b - 2*swell[s]) * 5200 - 7 * swell[s] - 1.15 * speed[s]) * t;
        }
        for (let s = 0; s < steps; s++) { swell[s] += speed[s] * t; peak = Math.max(peak, Math.abs(swell[s]), Math.abs(speed[s]) * .02); }
      }
      if (peak < .004) { swell.fill(0); speed.fill(0); swelling = false; }
    }
    if (stained) {
      const fade = Math.exp(-dt / 10), across = Math.min(.2, 1.1 * dt), along = Math.min(.2, .7 * dt);
      let most = 0;
      for (let s = 0; s < steps; s++) for (let j = 0; j < coreLines; j++) {
        const k = 4 * (s*coreLines + j);
        const left = 4 * (s*coreLines + (j+coreLines-1)%coreLines), right = 4 * (s*coreLines + (j+1)%coreLines);
        const back = 4 * ((s+steps-1)%steps*coreLines + j), ahead = 4 * ((s+1)%steps*coreLines + j);
        for (let c = 0; c < 4; c++) {
          spare[k+c] = fade * (pigment[k+c] * (1 - 2*across - 2*along) + across * (pigment[left+c] + pigment[right+c]) + along * (pigment[back+c] + pigment[ahead+c]));
        }
        most = Math.max(most, spare[k+3]);
      }
      pigment.set(spare);
      if (most < .006) { pigment.fill(0); stain.fill(0); stained = false; }
    }
  }

  // Look up the drifting colour at every drawn vertex.
  function carry() {
    if (!stained) return;
    for (let s = 0; s < steps; s++) {
      const at = ((q[s] - offset) % steps + steps) % steps, low = Math.floor(at), t = at - low;
      const a = low % steps * coreLines, b = (low + 1) % steps * coreLines;
      for (let j = 0; j < lineCount; j++) {
        const outer = j >= coreLines;
        const lane = outer ? Math.round((j - coreLines + .35) / (lineCount - coreLines) * coreLines) % coreLines : j;
        const k = 4 * (s*lineCount + j), strength = outer ? .7 : 1;
        for (let c = 0; c < 4; c++) stain[k+c] = strength * ((1-t) * pigment[4*(a+lane)+c] + t * pigment[4*(b+lane)+c]);
      }
    }
  }

  return { q, pace, stain, swell, release, pluck, stroke, step, carry,
    get offset() { return offset; }, get rate() { return rate; }, set rate(value) { rate = value; },
    // 1 at the resting speed; negative when the current runs backwards.
    get tempo() { return rate / calm; },
    get stained() { return stained; },
    get active() { return stained || swelling || Math.abs(rate - calm) > .03; } };
}
