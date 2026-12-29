# Lokal sirkulasjon

`geografi/lokal-sirkulasjon.html` can be opened directly or is lazily embedded in the geography section `klima-lokal-sirkulasjon`, right above Global sirkulasjon in every geography menu. The host page shares its theme, pauses the model when another section is open, handles the back link and sets the frame height.

## Teaching sequence

1. **Varm luft stiger** – a hot-air balloon. Density follows the ideal gas law at constant pressure. The number of drawn particles inside the balloon follows the density.
2. **Sirkulasjon** – six builds from heated ground to wind from high to low pressure.
3. **Solgangsbris** – a full day at the coast. Land and sea temperature drive both direction and strength; the breeze turns offshore at night.
4. **Corioliseffekten** – the same motion seen from space and from the rotating Earth, on either hemisphere, with or without rotation.
5. **Langs isobarene** – pressure force, coriolis force and friction are added one at a time until the wind follows, and then crosses, the isobars.
6. **Lavtrykk og høytrykk** – a movable pressure field over a map with vertical motion and the right-hand (southern hemisphere: left-hand) rule.
7. **Øv på værkart** – generated tasks. Answers are calculated from the same pressure field that draws the isobars.

Deep links to a step use the scene id, for example `geografi/lokal-sirkulasjon.html#solgangsbris`.

Density differences and the height of the atmosphere are exaggerated. The coriolis scene shows free motion near the pole without other forces. The weather maps are invented pressure fields, not forecasts.

## Photographs

Both are resized crops of NASA Earth Observatory images from the MODIS instrument on Terra, and are linked from the footer of step 7:

- `cyclone-north.webp`: [Hurricane Hernan, 2 September 2002](https://science.nasa.gov/earth/earth-observatory/hurricane-hernan-10145/). Image courtesy Jacques Descloitres, MODIS Land Rapid Response Team at NASA GSFC.
- `cyclone-south.webp`: [Tropical Cyclone Larry, 19 March 2006](https://science.nasa.gov/earth/earth-observatory/tropical-cyclone-larry-16268/). NASA image by Jeff Schmaltz, MODIS Rapid Response Team, Goddard Space Flight Center.

## Files

- `assets/geography/local-circulation/lib.js` holds drawing and maths helpers. Each scene has its own file; `weathermap.js` is the map and pressure field shared by steps 6 and 7. `app.js` is the shell.
- `scripts/build-local-circulation-maps.py` bakes the two weather maps and two polar globes from Natural Earth and NASA Blue Marble files in this repository.
- `scripts/build-local-circulation-assets.cjs` versions the files by content. Run it after every change; `--check` verifies.
- The model has no external dependencies. Reduced motion shows a settled picture with a play button. Slower machines get a coarser canvas.

Run `node tests/local-circulation.cjs` with a server for the repository at `BASE_URL` (default `http://127.0.0.1:58390`). `PLAYWRIGHT_MODULE` and `BROWSER_EXECUTABLE` are optional.
