# Kartoppgaver under Indre og Ytre krefter

Oppgavene med fysiske kart ligger i `assets/geography/kartoppgaver/`. De brukes to steder i `geografi.html`:

- **Oppgaver til temaet**: `indre.js` og `ytre.js` legger nye deloppgaver til oppgavene som finnes fra før (`deler`), og nye oppgaver mellom dem (`oppgaver`). Sammenslåingen skjer i `withMaps` nederst i `landform-exercises/practice-data.js`.
- **Fagsamtale**: `steder.js` har stedene, `fagsamtale.js` viser dem. Hvert sted har tre spørsmål: beskriv, forklar, gå videre. Overskriften sier bare hvor i verden stedet ligger. Stedsnavn og lenka til Google Earth vises først sammen med fasiten. De ti siste stedene gjentas ikke.

## Filer

| Fil | Innhold |
|---|---|
| `kart.js` | `Terrengkart`: kart, zoom, galleri, bilder, linjal, høydeprofil, havnivå, platebevegelse, utsiktsbilde |
| `tegning.js` | Enkle figurer som viser en prosess (`kart: { tegning: 'dodis' }`). Svaret tegnes inn sammen med fasiten |
| `svar.js` | Svartyper: `pek` (klikk i kartet), `plasser` (brikker), `matching`, `brok` (måling som teller i en brøk), `choices`, tekst med `sjekk` (sjekkliste) |
| `omland.js` | Kartene rundt: viser større kart når eleven zoomer ut forbi kanten |
| `utsnitt.js` | Generert. `p('andes', lengde, bredde)` gir posisjonen i prosent av kartet |
| `kart/`, `utsikt/`, `bilder/` | Generert: kart, detaljfliser, høydedata, grenser, jordskjelv, elver, utsikt og landskapsbilder |

Posisjoner i oppgavene er alltid prosent av kartet. Bruk `p()` når koordinatene er kjent. Svarene i `pek` måles i kilometer.

## Lage eller endre kart

Skriptene ligger i `scripts/kartoppgaver/` og trenger Python med numpy, scipy, pillow, shapely, pyproj, rasterio og numba. `RAA` er en mappe for nedlastede rådata.

```bash
RAA=/en/mappe python3 scripts/kartoppgaver/lag.py tambora fuji
python3 scripts/kartoppgaver/bokser.py
```

Utsnittene står i `kartene.py`. `bokser.py` må kjøres etter hver endring av et utsnitt. Øk `?v=` i `V` i `kart.js` og i importene når filer endres.

Oppløsning: Eleven skal kunne avgjøre svaret ved å se på kartet. Bruk `skarp=1` for nye kart. `kilde='ark'` gir 2 m nord for 60 grader (ArcticDEM), `kilde='glo'` gir 30 m i hele verden (Copernicus GLO-30), og uten `kilde` brukes Terrain Tiles, som er best i USA. `d=3` lager 3 × 3 detaljfliser som lastes når eleven zoomer inn. `sat` gir satellittfarger, men vanlig relieff viser som regel landformene bedre. Se på kartet i den størrelsen det får i oppgaven før det tas i bruk.

## Vise hvor i verden

Alle kart har knappen «Vis hvor i verden». Med `ute: 430` starter kartet 430 km bredt med stedet i en rød firkant, og oppgaven ber eleven zoome inn. Bruk det når eleven kan kjenne igjen området rundt.

## Nye begreper

Begreper elevene ikke har lært, som ravine og dødisgrop, skal bygges opp fra noe de kjenner. «Da havet nådde Gardermoen» gjør det i to trinn: Først et enkelt forsøk (vann på sand og leire, en isklump i en sandkasse), så leter eleven etter det samme i kartet. Navnet kommer i fasiten.

## Zoome ut

Alle oppgaver med ett kart kan zoomes ut forbi kanten. `omland.js` finner selv de større kartene som inneholder stedet, og laster dem først når de trengs. Kandidatene er alle kart som heter `u-…`, og noen av de vanlige kartene (`OMLAND` i `bokser.py`). Et nytt sted bør ha et kart rundt seg som er 5–20 ganger så bredt. Byer og land som vises langt ute, står i `omland.js`. Ikke legg inn navn på landformer der, for det kan røpe svar.

## Hvor står du?

Bildet er regnet ut fra høydedata og satellittbilder i `utsiktene.py`. Hvert punkt har et svakt, gjennomsiktig synsfelt uten strek rundt, så terrenget under er lett å lese. Toppen vises bare med ▲. Bilde og kart står ved siden av hverandre på PC, og begge kan åpnes store.

## Hvem har formet landskapet?

Oppgaven bruker bilder i stedet for små kart. Fire er foto (se `KILDER.html`), resten er beregnet i `utsiktene.py` (`BILDER`). Et bilde må vise landformen tydelig også i liten størrelse. I stor visning kan eleven bytte mellom bildet og kartet over samme sted.

## Kontroll

`tests/map-exercises.cjs` sjekker at alle kart finnes, at riktige svar blir godkjent, og at brikker virker med mus, trykk og tastatur.
