# Global sirkulasjon

`geografi/global-sirkulasjon.html` follows the energy from the sun through the air to rain, wind and vegetation on a WebGL 2 globe. It can be opened directly or is lazily embedded in the geography section `klima-sirkulasjon`. The host page shares its theme, pauses the globe and the cloud film when another section is open, handles the back link and lets the frame fill the window. On phones the model scrolls inside the frame, so the globe stays in view. It replaced an earlier five-step SVG model in December 2026.

## Teaching sequence

1. **Sola** – two equal beams hit the globe at different angles; absorbed sunlight; surplus and deficit of energy.
2. **Én celle** – the circulation on an earth that does not rotate, built up in four stages.
3. **Tre celler** – rotation turns the air aloft; Hadley, polar and Ferrel cells are added one by one.
4. **Trykk og nedbør** – low pressure and rain, high pressure and clear skies, real clouds, a year of rain with the mean for each latitude.
5. **Vindbelter** – without and with rotation, observed mean wind, the route of Columbus, and the jet stream as an extra.
6. **Årstider** – belts, cells and the tropical rain belt follow the sun; wet and dry seasons in four places.
7. **Vegetasjon** – the chain from sun to plants in eight zones; the Andes from east to west; any place on earth with its climate diagram.
8. **Øv** – generated tasks. Wind directions come from the model and climate diagrams from the data. No task returns within ten others.

A step opens directly with its scene id, for example `geografi/global-sirkulasjon.html#vegetasjon`.

## Files

The model lives in `assets/geography/global-circulation/`.

- `gl.js` small WebGL helpers, `shaders.js` all shaders, `earth.js` the globe. A step calls `earth.set({...})` with the values it wants; everything else falls back to the base picture, and the globe eases towards the result.
- `data.js` loads the layers and answers questions about temperature, rain and vegetation at a place. `ui.js` draws labels, scales and climate diagrams.
- `sun.js`, `cells.js`, `pressure.js`, `winds.js`, `seasons.js`, `vegetation.js`, `practice.js` hold the steps; `app.js` is the shell.
- Drawing helpers and the base layout are shared with Lokal sirkulasjon (`assets/geography/local-circulation/lib.js` and `model.css`). `embed.js` and `embed.css` in the same folder connect both models to the geography page.
- `earth-physical.webp` is not used by the globe. The radiation lab in Naturfag and `build-local-circulation-maps.py` read it.
- `scripts/build-global-circulation-assets.cjs` gives files, data and the frame content versions. Run it after every change; `--check` verifies.
- `scripts/build-global-circulation-data.py` bakes `data/` from the sources below.

Heights of the atmosphere, mountains, clouds and plants are strongly exaggerated. The cells and belts are the usual idealised mean, the Ferrel cell an average of travelling lows and highs. Slower machines get a coarser picture; reduced motion shows a settled picture with a play button.

## Data

| File | Content and encoding | Source |
| --- | --- | --- |
| `earth.webp`, `earth-small.webp`, `season-0…3.webp`, `andes.webp` | satellite images, seasons January, April, July, October | NASA Earth Observatory, Blue Marble Next Generation |
| `relief.webp`, `andes-relief.webp` | 0 = sea, land from 32, square root of height up to 6400 m | Terrain Tiles (AWS Open Data) |
| `temperature.webp`, `rain.webp` | twelve months in 3 × 4 fields; °C = v / 2 − 75, mm per month = (v / 8)² | ERA5 1990–2019 |
| `rain-year.webp` | mm per year = (v / 4)² | ERA5 1990–2019 |
| `radiation.webp` | red: absorbed sunlight, v / 255 · 400 W/m²; green: net radiation, v − 128 W/m² | ERA5 2010–2018, sampled hours |
| `wind.webp` | twelve months, red east and green north component, (v − 128) / 8 m/s at 10 m | ERA5 1990–2019 |
| `jet.webp` | as wind, (v − 128) / 1.4 m/s at 250 hPa, 15 April 2019 12 UTC | ERA5 |
| `clouds.webp`, `clouds.mp4`, `clouds.webm` | cloud cover from cloud water and ice, 12–17 April 2019, one frame per hour, looped | ERA5 |
| `zones.webp` | 0 sea, 1 rainforest, 2 savanna, 3 desert, 4 mediterranean, 5 steppe, 6 deciduous forest, 7 boreal forest, 8 tundra and high mountains, 9 ice | RESOLVE Ecoregions 2017, grouped and adjusted with the ERA5 climate |

Licences and credits:

- NASA Earth Observatory, Blue Marble Next Generation (Reto Stöckli, NASA GSFC). Free to use with credit.
- Contains modified Copernicus Climate Change Service information. Hersbach et al. (2023), ERA5 hourly data on single levels, [doi:10.24381/cds.adbb2d47](https://doi.org/10.24381/cds.adbb2d47). Read from the public copies of WeatherBench 2 and ARCO ERA5 on Google Cloud. Neither the European Commission nor ECMWF is responsible for the use made of it.
- Dinerstein et al. (2017), An Ecoregion-Based Approach to Protecting Half the Terrestrial Realm, [doi:10.1093/biosci/bix014](https://doi.org/10.1093/biosci/bix014). Ecoregions2017 © RESOLVE, CC BY 4.0, simplified.
- Terrain Tiles by Mapzen/Tilezen, [attribution for the elevation sources](https://github.com/tilezen/joerd/blob/master/docs/attribution.md). Land outlines from Natural Earth (public domain).

## Tests

`node tests/global-circulation.cjs [name…]` with a server for the repository at `BASE_URL` (default `http://127.0.0.1:58390`). Names: `physics controls tasks special host desktop laptop notebook wide tablet phone small landscape section sectionlow sectiontablet sectionsmall sectionphone`. The `section` names check the model inside the geography page.
