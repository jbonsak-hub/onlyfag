# Hva varmer verden?

`geografi/hva-varmer-verden.html` shows what has warmed the earth since 1880, with real measurements and real climate model runs. It is embedded under Vær og klima on `/geografi#klima-oppvarming` by `assets/geography/romlab-embed.js`. On 30 December 2026 it replaced the earlier module in `geografi.html`, where the model curves were drawn from formulas.

## Parts

1. **Én årsak om gangen** – measured temperature first, then the sun, volcanoes, the ozone layer, land use, greenhouse gases, air pollution and everything together. Students drag a point to where they think the curve ends, then run the models. The greenhouse gas curve ends above the measurements, which leads to air pollution as the missing cooling.
2. **Sett sammen** – switch causes on and off. The curve, the map and the bars show the sum.

`#malt`, `#sol`, `#vulkan`, `#ozon`, `#areal`, `#drivhus`, `#partikler`, `#alt` and `#sett-sammen` open a part directly.

## Files

- `assets/geography/varmer/`: `steg.js` order, texts and answers; `graf.js` line chart, guess and year marker; `kart.js` map; `app.js` state; `kyst.js` coastlines in the Robinson projection.
- `data/modeller.json` curves (mean, lowest and highest model), `data/malt.json` measurements, `data/*.bin` maps: 72 × 36 cells, one image every second year from 1880, bytes from −5 to +8 °C, 255 = no data, difference from the previous image, gzip.
- Bump the `?v=` numbers in the page and in the imports after a change.

## Data

- Measurements: NASA GISTEMP v4, annual means to 2025. Zero is the mean for 1880–1910, also for the models. GISTEMP uses sea surface temperature over the ocean, while the model curves use air temperature everywhere; the models warm slightly more for that reason. On the map, cells with fewer than 10 years of data in 1880–1910 are grey.
- Models: near-surface air temperature (`tas`) from CMIP6, eleven models, 191 runs. `historical` + `ssp245` (everything), `hist-nat`, `hist-GHG`, `hist-aer`, `hist-stratO3`, `hist-sol`, `hist-volc`. Land use is `historical` minus `hist-noLu`. Each model counts once, whatever the number of runs.
- Models that stop in 2014 follow the mean change of the others to 2020. Land use is held at its 2005–2014 mean after 2014.
- MRI-ESM2-0 is left out of the ozone experiment: the run cools steadily from 1850, long before the ozone layer thinned.
- Some archived files have the decades in the wrong order (NorESM2-LM `ssp245`). `cmip6.py` sorts by date and skips runs with wrong dates.
- 2011–2020: measured +1.1 °C, everything +1.1, greenhouse gases +1.5, air pollution −0.6, land use −0.1, natural +0.1. The six causes add up to +0.8. Ozone near the ground is only in the run with everything.

## Rebuild

`katalog.csv` is `https://storage.googleapis.com/cmip6/pangeo-cmip6.csv`, saved in a work folder outside the repo.

1. `python -I scripts/varmer/cmip6.py FOLDER 1/4` (and 2/4, 3/4, 4/4 in parallel; a few minutes)
2. `python -I scripts/varmer/bygg.py FOLDER`
3. `python -I scripts/varmer/gistemp.py gistemp1200_GHCNv4_ERSSTv5.nc.gz GLB.Ts+dSST.csv` (from `data.giss.nasa.gov`)
4. `python -I scripts/varmer/kyst.py land-110m.json` (npm `world-atlas`)

Test: `node tests/varmer.cjs`. `tests/geography-space-labs.cjs` checks the page inside the geography menu.
