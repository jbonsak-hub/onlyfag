# Milankovitch-sykluser

`geografi/milankovitch.html` shows cause and effect in one picture: the orbit and the sun to the left, midsummer sun at 65° N in the middle, and a globe where ice sheets grow or melt to the right. It can be opened directly, or is embedded by `assets/geography/romlab-embed.js` in Vær og klima (`geografi.html#milankovitch`).

## Parts

1. **Prøv selv** – sliders for eccentricity, tilt and precession. Each slider track is coloured by the midsummer sun that position would give, on the same scale as the gauge. CO₂ can be set to the level before industry or today.
2. **Oppdrag** – six short tasks (`oppdrag.js`).
3. **Klimahistorien** – the last ice age or 800,000 years, with orbit, sun, ice and globe in step.

## Files in `assets/geography/milankovitch/`

- `fysikk.js` orbit, daily insolation, the ice model, colours and history. `scene.js` the three.js scene, cameras and labels. `klode.js` the globe shader and textures. `graf.js` the chart. `app.js` state, captions and controls.
- `land.webp`, `land-liten.webp`, `is.webp`, `sno.webp` are built by `scripts/milankovitch/klode.py`, which documents the sources and encoding.
- Bump the `?v=` numbers in the page and in the imports after a change. The page's own version is in `romlab-embed.js`, and that file's version is in `geografi.html`.

The host page sets `--lab-viewport` to the available height. Up to 700 px wide the embedded page scrolls inside its frame, so the scene stays in view above the sliders.

## Model and simplifications

- Orbital data: Berger (1978), and ice from the LR04 stack, both in `assets/astronomy-prototypes/milankovitch-data.json` (see `milankovitch-sources.md` there). Ice volume is scaled linearly from δ¹⁸O, 3.32 to 5.02 ‰.
- In Prøv selv and Oppdrag ice grows when midsummer sun is below `466 − 77 · ln(CO₂ / 280)` W/m², following the form in Ganopolski et al. (2016). The coefficients have not been checked against the paper; they fit the timing of past ice ages in the two series above. The time scales for growth and melting are chosen for teaching.
- CO₂ in Klimahistorien is estimated from ice volume, 280 to 185 ppm. Sea level and temperature follow ice volume, down to −130 m and −6 °C.
- Ice extent at the last glacial maximum follows the PMIP4 set-up in MPI-ESM1-2-LR. The stages in between are an interpretation.
- Eccentricity is drawn 8 times and tilt variations 6 times larger than in reality. «Ekte mål» shows true proportions.

## Tests

`node tests/milankovitch.cjs [fysikk|oppdrag|visning|geografi]` starts its own server. `tests/geography-space-labs.cjs` checks the shared embedding (needs a server at `BASE_URL`).
