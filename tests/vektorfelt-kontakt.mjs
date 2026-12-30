// Run with node tests/vektorfelt-kontakt.mjs [prototyper/trekloverknute]. Measure the rendered tube, including after a fast pointer jump.
import assert from 'node:assert/strict';
import {buildField, coreLines, lineCount} from '../assets/matematikk/vektorfelt/geometry.js';

const folder = process.argv[2] || 'assets/matematikk/vektorfelt';
const {createInteraction} = await import(`../${folder}/interaction.js`);
const {createProjection} = await import(`../${folder}/projection.js`);

globalThis.window = new EventTarget();
globalThis.matchMedia = () => ({matches: true});

class CanvasInput extends EventTarget {
  getBoundingClientRect() { return {left: 0, top: 0}; }
  setPointerCapture(id) { this.captured = id; }
  hasPointerCapture(id) { return this.captured === id; }
  releasePointerCapture() { this.captured = null; }
  send(type, point, pointerType) {
    this.dispatchEvent(Object.assign(new Event(type), {
      pointerId: 1, button: 0, pointerType, clientX: point.x, clientY: point.y
    }));
  }
}

function ringCenter(mesh, station) {
  let x = 0, y = 0;
  for (let j = 0; j < coreLines; j++) {
    const k = station * lineCount + j;
    x += mesh.px[k]; y += mesh.py[k];
  }
  return {x: x / coreLines, y: y / coreLines};
}

// The centre lines can stay apart while two rotated elliptical sections still
// cut through one another. Test the actual polygons drawn by both renderers.
function sectionsAreSeparate({px, py}, a, b) {
  for (const station of [a, b]) {
    for (let j = 0; j < coreLines; j++) {
      const i = station*lineCount+j, k = station*lineCount+(j+1)%coreLines;
      const nx = py[k]-py[i], ny = px[i]-px[k];
      const length = Math.hypot(nx,ny);
      if (length < 1e-5) continue;
      let minA = Infinity, minB = Infinity, maxA = -Infinity, maxB = -Infinity;
      for (let lane = 0; lane < coreLines; lane++) {
        const u = a*lineCount+lane, v = b*lineCount+lane;
        const x = px[u]*nx + py[u]*ny, y = px[v]*nx + py[v]*ny;
        minA = Math.min(minA,x); maxA = Math.max(maxA,x);
        minB = Math.min(minB,y); maxB = Math.max(maxB,y);
      }
      // One screen pixel of tolerance at a tangent contact.
      if (Math.max(minA-maxB,minB-maxA) >= -length) return true;
    }
  }
  return false;
}

function checkDrag(width, height, source, receiver, pointerType, reach = 1.5, moves = 1, sections = [source,receiver]) {
  const input = new CanvasInput();
  const interaction = createInteraction(input, () => {});
  const projection = createProjection(buildField());
  const scale = .8 * Math.min(width * .205, height * .193);
  function frame() {
    interaction.step(1 / 60, width, height);
    projection.project(0, width, height, scale, interaction);
  }
  frame();
  const start = ringCenter(projection.mesh, source);
  const other = ringCenter(projection.mesh, receiver);
  const vx = other.x - start.x, vy = other.y - start.y;
  // Component along the line joining the two loops, in units of their initial gap.
  const along = (x, y) => (x * vx + y * vy) / (vx * vx + vy * vy);
  const beyond = {x: start.x + reach * vx, y: start.y + reach * vy};
  const restingX = projection.mesh.px.slice(), restingY = projection.mesh.py.slice();
  input.send('pointerdown', start, pointerType);
  let push = 0;
  for (let i = 1; i <= moves+75; i++) {
    if (i <= moves) input.send('pointermove', {x: start.x + reach*vx*i/moves, y: start.y + reach*vy*i/moves}, pointerType);
    frame();
    const a = ringCenter(projection.mesh, source), b = ringCenter(projection.mesh, receiver);
    assert.ok(along(b.x-a.x, b.y-a.y) > .12, 'The moving arc must stay on its side of the receiving arc.');
    assert.ok(sectionsAreSeparate(projection.mesh, ...sections), 'The drawn sections must meet without penetrating.');
    push = along(b.x-other.x, b.y-other.y);
  }
  assert.ok(push > .25, 'Contact must visibly displace the other loop.');
  input.send('pointerup', beyond, pointerType);
  input.send('pointerleave', beyond, pointerType);
  frame(); // The release event requests a frame even after a stationary hold.
  for (let i = 0; i < 180 && interaction.active; i++) frame();
  assert.ok(projection.mesh.px.every((x, i) => x === restingX[i]));
  assert.ok(projection.mesh.py.every((y, i) => y === restingY[i]));
  interaction.destroy();
}

// Each pair lies far apart along the knot and close together across an opening.
checkDrag(1060, 720, 49, 140, 'mouse');
checkDrag(390, 797, 4, 87, 'touch');
checkDrag(1118, 768, 76, 143, 'mouse', 2.15, 55, [82,136]);
console.log('Mouse and touch pushes move a separate loop, preserve separation, and release to rest.');
