# Front-page animations for Fysikk and Matematikk

Both front pages open with an animation instead of text: a stippled Saturn on
`fysikk2.html` and a trefoil knot of streamlines on `matematikk.html`. The owner
likes both and wants them kept as the kind of animation they are.

New versions are being tried out. The live pages are unchanged until the owner
says otherwise.

| Page | Live | Test version | Test address |
| --- | --- | --- | --- |
| `fysikk2.html` | `data/fysikk2/saturn/scene.js` | `prototyper/saturn/` | `/prototyper/saturn.html` → `?forside=saturn` |
| `matematikk.html` | `assets/matematikk/vektorfelt/` | `prototyper/trekloverknute/` | `/prototyper/trekloverknute.html` → `?forside=knute` |

## Saturn

- `sculpture.js`: all grains, ring by ring, plus the laws they follow. `orbit(r)`
  is Kepler's third law, so inner grains overtake outer ones. `wind(latitude)`
  moves each row of clouds as a unit. Moons are drawn far larger than life.
- `field.js`: `makeField()` is the quick elastic push in screen space.
  `makeWakes()` is the lasting trace in the rings. Each lane is stored in the
  frame of its own orbit, and neighbouring lanes drift apart without limit.
  A renderer must therefore look every lane up at the grain's present angle
  before blending lanes. Blending stored neighbours directly breaks after a minute.
- `scene.js`: light fixed relative to Saturn, input and the frame loop.
- `render-gl.js` and `render-flat.js`: WebGL, and a simpler Canvas fallback.

Controls: drag through the rings for waves, rest a finger there for the wake of
a small moon, tap the clouds for a storm, drag outside Saturn to turn it, pinch
or scroll to zoom, double-click outside Saturn to reset. Arrow keys push,
Shift+arrows turn, +/− zoom, Space pauses.

## Trefoil knot

The knot reuses `geometry.js` from the live folder. New here: `flow.js` (a
current that keeps its volume, carries colour and sends pulses around the knot),
ringing after release and two-handed grips in `contact.js`, and turning by hand
in `interaction.js`. Shift+arrows turn the knot.

## Tests

- `node tests/saturn-ringer.mjs`: orbits, gaps, waves and the elastic push.
- `node tests/trekloverknute.mjs` and
  `node tests/vektorfelt-kontakt.mjs prototyper/trekloverknute`: the knot.
- `node tests/forside-prover.cjs [part …]`: both pages in a browser, with mouse,
  touch, keyboard, reduced motion and fallback. Give part names to split the run.

## When a test version is approved

Move the folder's files over the live ones, remove the `?forside=` switch, the
prototype page and its entry in `prototyper/index.html`, and point the tests at
the live folder.
