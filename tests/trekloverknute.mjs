// Kjør med node tests/trekloverknute.mjs. Strømmen, bølgene og dreiingen i den nye trekløverknuten.
import assert from 'node:assert/strict';
import {performance} from 'node:perf_hooks';
import {buildField, coreLines, lineCount, steps} from '../assets/matematikk/vektorfelt/geometry.js';
import {createFlow} from '../prototyper/trekloverknute/flow.js';
import {createInteraction} from '../prototyper/trekloverknute/interaction.js';
import {createProjection} from '../prototyper/trekloverknute/projection.js';

globalThis.window = new EventTarget();
globalThis.matchMedia = () => ({matches: false});
class Canvas extends EventTarget {
  clientWidth = 1032; clientHeight = 760; held = new Set(); dataset = {};
  getBoundingClientRect() { return {left: 0, top: 0}; }
  setPointerCapture(id) { this.held.add(id); }
  hasPointerCapture(id) { return this.held.has(id); }
  releasePointerCapture(id) { this.held.delete(id); }
  send(type, x, y, id = 1, pointerType = 'mouse') {
    this.dispatchEvent(Object.assign(new Event(type), {pointerId: id, button: 0, pointerType, clientX: x, clientY: y}));
  }
}
const width = 1032, height = 760, scale = .8 * Math.min(width * .205, height * .193), dt = 1 / 60;
const field = buildField();
function setup() {
  const canvas = new Canvas(), interaction = createInteraction(canvas, () => {}), projection = createProjection(field), flow = createFlow(field);
  const frame = () => { interaction.step(dt, width, height); flow.step(dt, false); projection.project(0, width, height, scale, interaction, flow); flow.carry(); };
  frame(); frame();
  const center = s => { let x = 0, y = 0; for (let j = 0; j < coreLines; j++) { x += projection.mesh.px[s*lineCount+j] / coreLines; y += projection.mesh.py[s*lineCount+j] / coreLines; } return [x, y]; };
  return {canvas, interaction, projection, flow, frame, center};
}

// Volumet er bevart: like store dråper bruker like lang tid, og smale steder går fortest.
{
  const {q, pace} = createFlow(field);
  assert.ok(Math.abs(q[steps] - steps) < 1e-3);
  for (let s = 0; s < steps; s++) assert.ok(q[s+1] > q[s]);
  assert.ok(Math.max(...pace) / Math.min(...pace) > 1.8);
}
// Et stryk mot strømmen snur den. Etterpå finner den tilbake til hvilefarten.
{
  const {canvas, interaction, flow, frame, center} = setup(), rest = flow.rate;
  for (const direction of [-1, 1]) {
    for (let i = 0; i <= 24; i++) {
      const s = ((60 + direction * i * 1.4) + steps) % steps, [x, y] = center(Math.round(s) % steps);
      canvas.send('pointermove', x, y);
      for (const c of interaction.strokes()) if (c.speed) flow.stroke(c.speed, c.station, dt);
      frame();
    }
    assert.ok(direction * flow.rate > 6, `strømmen fulgte ikke strøket: ${flow.rate}`);
    canvas.send('pointerleave', 0, 0); interaction.strokes();
  }
  for (let i = 0; i < 60 * 25; i++) flow.step(dt, false);
  assert.ok(Math.abs(flow.rate - rest) < .1);
}
// Fargen følger væsken, forsvinner til slutt og sprer seg uten å vokse.
{
  const flow = createFlow(field);
  flow.release(40, 7, [200, 60, 20], .6); flow.carry();
  const at = () => { let best = 0, where = 0; for (let s = 0; s < steps; s++) if (flow.stain[4*(s*lineCount+7)+3] > best) { best = flow.stain[4*(s*lineCount+7)+3]; where = s; } return [where, best]; };
  const [from, strong] = at(); assert.equal(from, 40);
  for (let i = 0; i < 180; i++) flow.step(dt, false);
  flow.carry(); const [to, weak] = at();
  assert.ok(Math.abs(flow.q[to] - flow.q[40] - 3 * 2.65) < 1.6, `fargen havnet i ${to}`); assert.ok(weak < strong);
  for (let i = 0; i < 60 * 70; i++) flow.step(dt, false);
  assert.ok(!flow.stained && !flow.active);
}
// Et trykk sender en utvidelse begge veier. Den møtes på motsatt side og dør ut.
{
  const flow = createFlow(field);
  flow.pluck(20, .95); let far = 0;
  for (let i = 0; i < 60 * 3; i++) { flow.step(dt, false); far = Math.max(far, Math.abs(flow.swell[104])); assert.ok(flow.swell.every(v => Math.abs(v) < 1.3)); }
  assert.ok(far > .1, `bølgen kom ikke rundt: ${far}`);
  for (let i = 0; i < 60 * 12; i++) flow.step(dt, false);
  assert.ok(flow.swell.every(v => v === 0));
}
// To hender kan dra hver sin vei, og knuten faller til ro på nøyaktig samme sted.
{
  const {canvas, interaction, projection, frame, center} = setup();
  const before = projection.mesh.px.slice(), [ax, ay] = center(56), [bx, by] = center(140);
  canvas.send('pointerdown', ax, ay, 1, 'touch'); canvas.send('pointerdown', bx, by, 2, 'touch');
  for (let i = 1; i <= 30; i++) { canvas.send('pointermove', ax + 3*i, ay - i, 1, 'touch'); canvas.send('pointermove', bx - 3*i, by + i, 2, 'touch'); frame(); }
  assert.ok(center(56)[0] - ax > 50 && bx - center(140)[0] > 50, 'begge hendene må få med seg røret');
  canvas.send('pointerup', ax + 90, ay - 30, 1, 'touch'); canvas.send('pointerup', bx - 90, by + 30, 2, 'touch');
  assert.equal(canvas.held.size, 0);
  let frames = 0; do { frame(); frames++; } while (interaction.active && frames < 600);
  assert.ok(frames > 60 && frames < 420, `svingningene varte i ${frames} bilder`);
  assert.ok(projection.mesh.px.every((x, i) => Math.abs(x - before[i]) < 1e-3));
}
// Et drag utenfor røret dreier knuten uten å forvrenge den.
{
  const {canvas, interaction, projection, frame} = setup();
  canvas.send('pointerdown', 40, 700); for (let i = 1; i <= 40; i++) { canvas.send('pointermove', 40 + 9*i, 700 - 5*i); frame(); }
  canvas.send('pointerup', 400, 500); for (let i = 0; i < 40; i++) frame();
  const t = interaction.turn;
  for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) assert.ok(Math.abs(t[3*i]*t[3*j] + t[3*i+1]*t[3*j+1] + t[3*i+2]*t[3*j+2] - (i === j)) < 1e-9);
  assert.ok(Math.abs(t[0]) < .9, 'knuten dreide ikke');
  const {px, py} = projection.mesh; for (let k = 0; k < px.length; k++) assert.ok(px[k] > 0 && px[k] < width && py[k] > 0 && py[k] < height);
}
{
  const {canvas, flow, frame, center} = setup(); const [x, y] = center(56);
  canvas.send('pointerdown', x, y); flow.release(50, 4, [1, 2, 3], .5); flow.pluck(10, .5);
  const start = performance.now(); for (let i = 1; i <= 240; i++) { canvas.send('pointermove', x + i / 3, y); frame(); }
  console.log(`Regning per bilde med drag, farge og bølger: ${((performance.now() - start) / 240).toFixed(2)} ms`);
}
console.log('Strøm, farge, bølger, to hender og dreiing virker.');
