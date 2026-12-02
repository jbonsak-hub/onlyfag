import { steps, coreLines, lineCount } from './geometry.js';

// Depth-ordered, pen-plotted rendering for browsers without GPU acceleration.
export function createCanvasRenderer(canvas, patchLength) {
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  let px, py, facing, left, right, elapsed;
  const clamp = (x, low, high) => Math.max(low, Math.min(high, x));

  function strokeLine(start, j) {
    ctx.beginPath();
    let i = start * lineCount + j;
    ctx.moveTo(px[i], py[i]);
    for (let n = 1; n <= patchLength; n++) {
      i = ((start + n) % steps) * lineCount + j;
      ctx.lineTo(px[i], py[i]);
    }
    ctx.stroke();
  }

  function wash(start, ink) {
    ctx.beginPath();
    for (let n = 0; n <= patchLength; n++) {
      const i = left[(start + n) % steps];
      if (!n) ctx.moveTo(px[i], py[i]); else ctx.lineTo(px[i], py[i]);
    }
    for (let n = patchLength; n >= 0; n--) {
      const i = right[(start + n) % steps];
      ctx.lineTo(px[i], py[i]);
    }
    ctx.closePath();
    const mid = start + patchLength / 2;
    const a = left[mid], b = right[mid];
    let paint = ink.wash;
    if (Math.abs(px[a] - px[b]) + Math.abs(py[a] - py[b]) > 1) {
      paint = ctx.createLinearGradient(px[a], py[a], px[b], py[b]);
      const litFromLeft = px[a] + py[a] < px[b] + py[b];
      paint.addColorStop(0, ink.shadow);
      paint.addColorStop(litFromLeft ? .30 : .70, ink.highlight);
      paint.addColorStop(1, ink.shadow);
    }
    ctx.globalAlpha = .98;
    ctx.fillStyle = paint;
    ctx.fill();
  }

  function arrow(i, next, fraction, size) {
    const dx = px[next] - px[i], dy = py[next] - py[i];
    const length = Math.hypot(dx, dy);
    if (length < .5) return;
    const sx = dx / length, sy = dy / length;
    const x = px[i] + fraction*dx, y = py[i] + fraction*dy;
    const backX = x - sx * size, backY = y - sy * size;
    const wing = size * .36;
    ctx.beginPath();
    ctx.moveTo(x,y);
    ctx.lineTo(backX - sy*wing, backY + sx*wing);
    ctx.lineTo(backX + sx*size*.24, backY + sy*size*.24);
    ctx.lineTo(backX + sy*wing, backY - sx*wing);
    ctx.closePath();
    ctx.fill();
  }

  function strands(patch, exterior, ink, unit) {
    const start = patch.start;
    const time = elapsed * 2.65;
    const first = exterior ? coreLines : 0;
    const end = exterior ? lineCount : coreLines;
    for (let j = first; j < end; j++) {
      const view = facing[(start + 3) * lineCount + j];
      if (!exterior && view < -.39) continue;
      const vivid = clamp(.38 + .8 * view + .06 * patch.depth, .02, 1);
      ctx.strokeStyle = exterior ? ink.edge : ink.ink;
      ctx.lineWidth = exterior ? .67 * unit : (.66 + .48 * vivid) * unit;
      ctx.globalAlpha = exterior ? clamp(.32 + view*.26, .14, .62) : vivid;
      strokeLine(start, j);

      if (!exterior && (j % 2 || view < .06)) continue;
      const period = exterior ? 21 : 14;
      const phase = (j * 5.71 + time) % period;
      const pos = (phase - start % period + period) % period;
      if (pos >= patchLength) continue;
      const s = (start + Math.floor(pos)) % steps;
      const i = s*lineCount + j, next = ((s+1) % steps)*lineCount + j;
      ctx.fillStyle = ink.ink;
      ctx.globalAlpha = exterior ? .64 + .16 * view : .74 + .26 * vivid;
      arrow(i, next, pos % 1, (exterior ? 6.7 : 7.7) * unit);
    }
  }

  function draw(frame) {
    const { inks, unit, patches, width, height, pixelRatio } = frame;
    ({ px, py, facing, left, right, elapsed } = frame);
    ctx.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
    ctx.clearRect(0, 0, width, height);
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    for (const patch of patches) {
      const ink = inks[patch.start + Math.floor(patchLength / 2)];
      strands(patch, true, ink, unit);
      wash(patch.start, ink);
      strands(patch, false, ink, unit);
    }
    ctx.globalAlpha = 1;
  }
  return {draw};
}
