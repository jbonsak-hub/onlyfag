# Mandelbrot

The new version is at `/prototyper/mandelbrot.html` while the owner tests it. The old version stays at `/mandelbrot.html`, linked from the mathematics menu, until the owner approves the replacement. When it is approved, move the page to `/mandelbrot.html`, and remove the timer (`#time`), the prototype entry and the `/prototyper/` paths in the test and the thumbnail script. The page was rebuilt on 30 December 2026, when the owner asked for better resolution, loading speed and colours, and for it to become the ultimate Mandelbrot page. The page is one full-screen picture with a small tool row and a side panel: Steder, Farger and Mer.

## What the visitor can do

- Zoom with the wheel, by holding the pointer still, by double-clicking or by pinching. Drag to move. Keys: arrows, `+` and `−`, Space (pause), `F` (full screen), `D` (Dykk), `J` (Julia lens), Escape.
- **Steder** flies from the whole set to a place in one zoom. The bar at the top pauses, sets the speed and skips to the end.
- **Dykk** finds a small copy of the set (a minibrot) in the current view and flies to it. It can be repeated down to about 10⁻¹³⁰.
- **Julia-lupe** shows the Julia set of the point under the pointer together with the orbit of 0.
- **Farger** has 12 palettes, density, shift, relief and flowing colours. Changing colours never recalculates the fractal.
- **Lagre bilde** exports a PNG with 3840 pixels on the long side. **Kopier lenke** stores place, colours and steps in the address. Links from the old page still open the same place.

## Files in `assets/matematikk/mandelbrot/`

- `math.js` arbitrary-precision positions (BigInt), reference orbits, linear shortcuts, a JavaScript version of the pixel calculation, and the search for minibrots. No DOM, so the tests use it directly.
- `shaders.js` and `gpu.js` WebGL2. `cpu.js` is the fallback with the same interface, used when WebGL2 is missing or with `?cpu` in the address.
- `worker.js` reference orbits, the Dykk search and the tiles for the fallback.
- `renderer.js` what to calculate and when: movement, flights, layers, tempo, colour range and export. `app.js` the controls. `palettes.js`, `gallery.js`, `style.css`.
- `steder/*.webp` thumbnails, made by `node scripts/build-mandelbrot-thumbs.cjs [id …]` with the page's own renderer. Rerun it for changed places.
- Bump the `?v=` numbers in the page and in the imports after a change.

## How it works

- **Three calculation modes.** Wide views use plain 32-bit numbers and start at once. From a pixel width of 5·10⁻⁶, each pixel is calculated as a small deviation from one exact orbit (perturbation with rebasing). Below 10⁻²⁸ the deviation carries its own exponent, which gives zoom to 10²⁸⁰. Linear shortcuts skip many steps at a time.
- **The reference orbit may only repeat when it has closed down to the last bits.** An orbit can pass close to a cycle for several rounds and then escape. An earlier version accepted three shrinking rounds, which gave a wrong picture at 10¹⁰⁰. `tests/mandelbrot-math.mjs` checks this against step-by-step arithmetic without shortcuts.
- **The raw result is stored, not the colour:** a smooth step count, the distance to the edge and the direction of the slope. Colouring is a separate pass, so palettes and flowing colours are free.
- **Colours** are mixed in OKLab with smooth curves between the stops, spread over the actual range of step counts in the view, and averaged in linear light. Thin filaments are darkened by distance, which removes the noise the old page had. The relief comes from the slope.
- **Sharpness.** The picture follows the screen's real pixels. When it is still, up to eight samples per pixel are added.
- **Tempo.** Work is split into portions sized from measured time, so the page stays responsive. During movement the resolution and the flight speed follow what the machine can do.
- **Steps** are raised automatically while pixels are unresolved. This stops when a raise no longer resolves much or takes too long. A number under Mer overrides it.

## Tests

`node tests/mandelbrot-math.mjs` and `node tests/mandelbrot.cjs [regning|dypt|styring|lenker|farger|mobil|reserve]`. The parts are independent and can run at the same time. Headless tests use software rendering, so their times say nothing about a real graphics card. In software rendering the new page is slower than the old one at the same places (seahorse valley: 1.3 s against 0.6 s for a first picture); the gain depends on a real graphics card and must be measured there. The timer in the prototype is for that.
