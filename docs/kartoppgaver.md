# Kartoppgaver under Indre og Ytre krefter

Oppgavene med fysiske kart ligger i `assets/geography/kartoppgaver/`. De brukes to steder i `geografi.html`:

- **Oppgaver til temaet**: `indre.js` og `ytre.js` legger nye deloppgaver til oppgavene som finnes fra før (`deler`), og nye oppgaver mellom dem (`oppgaver`). Sammenslåingen skjer i `withMaps` nederst i `landform-exercises/practice-data.js`.
- **Fagsamtale**: `steder.js` har stedene, `fagsamtale.js` viser dem. Hvert sted har tre spørsmål: beskriv, forklar, gå videre. Overskriften sier bare hvor i verden stedet ligger. Stedsnavn og lenka til Google Earth vises først sammen med fasiten. De ti siste stedene gjentas ikke.

## Filer

| Fil | Innhold |
|---|---|
| `kart.js` | `Terrengkart`: kart, zoom, galleri, linjal, høydeprofil, havnivå, platebevegelse, utsiktsbilde |
| `svar.js` | Svartyper: `pek` (klikk i kartet), `plasser` (brikker), `matching`, `brok` (måling som teller i en brøk), `choices`, tekst med `sjekk` (sjekkliste) |
| `omland.js` | Kartene rundt: viser større kart når eleven zoomer ut forbi kanten |
| `utsnitt.js` | Generert. `p('andes', lengde, bredde)` gir posisjonen i prosent av kartet |
| `kart/`, `utsikt/` | Generert: bilder, høydedata, grenser, jordskjelv, elver |

Posisjoner i oppgavene er alltid prosent av kartet. Bruk `p()` når koordinatene er kjent. Svarene i `pek` måles i kilometer.

## Lage eller endre kart

Skriptene ligger i `scripts/kartoppgaver/` og trenger Python med numpy, scipy, pillow, shapely, pyproj, rasterio og numba. `RAA` er en mappe for nedlastede rådata.

```bash
RAA=/en/mappe python3 scripts/kartoppgaver/lag.py tambora fuji
python3 scripts/kartoppgaver/bokser.py
```

Utsnittene står i `kartene.py`. `bokser.py` må kjøres etter hver endring av et utsnitt. Øk `?v=` i `V` i `kart.js` og i importene når filer endres.

## Zoome ut

Alle oppgaver med ett kart kan zoomes ut forbi kanten. `omland.js` finner selv de større kartene som inneholder stedet, og laster dem først når de trengs. Kandidatene er alle kart som heter `u-…`, og noen av de vanlige kartene (`OMLAND` i `bokser.py`). Et nytt sted bør ha et kart rundt seg som er 5–20 ganger så bredt. Byer og land som vises langt ute, står i `omland.js`. Ikke legg inn navn på landformer der, for det kan røpe svar.

## Hvor står du?

Bildet er regnet ut fra høydedata og satellittbilder i `utsiktene.py`. Kartet bruker de samme fargene (`sat=1` i `kartene.py`), så eleven kan kjenne igjen det samme i bilde og kart. Hvert punkt har en vifte som viser synsretningen.

## Kontroll

`tests/map-exercises.cjs` sjekker at alle kart finnes, at riktige svar blir godkjent, og at brikker virker med mus, trykk og tastatur.
