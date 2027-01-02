# Kartoppgaver under Indre og Ytre krefter

Oppgaver med egne animasjoner (jordas indre, episenteret og flere) er beskrevet i `docs/oppgaver-egne-figurer.md`.

Oppgavene med fysiske kart ligger i `assets/geography/kartoppgaver/`. De brukes to steder i `geografi.html`:

- **Oppgaver til temaet**: `indre.js` og `ytre.js` legger nye deloppgaver til oppgavene som finnes fra før (`deler`), og nye oppgaver mellom dem (`oppgaver`). Sammenslåingen skjer i `withMaps` nederst i `landform-exercises/practice-data.js`.
- **Menyen «Test deg selv»** (alle temaene): stilen er i `assets/geography/test-meny/meny.css`, og bildene lages med `scripts/fagsamtale/lag-menybilder.cjs`.
- **Fagsamtale med kart** har egne sider, se `docs/fagsamtale-globus.md`.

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

## Først hvor i verden, så inn til stedet

Alle oppgaver med kart over ett sted begynner slik: Kartet ligger langt ute med stedet i en rød firkant. Ved siden av står to–tre korte setninger om hvor stedet er, og hvorfor det er verdt å kjenne til. Eleven trykker «Zoom inn på firkanten», kartet glir rolig inn, og først da kommer spørsmålet. Stedet introduseres bare første gang det vises i en økt.

- Tekstene ligger i `intro.js` som `[bredde i km, tekst]` per kart. Et enkelt kart kan ha sin egen med `intro: [km, tekst]`, slik «Hvor står du?» har. Testen feiler hvis et nytt kart mangler introduksjon. Områder elevene kjenner igjen uten hjelp, står i `kjent`.
- Velg noe elevene kan ha hørt om eller bry seg om: folk som bor der, en hendelse, et rekordtall, noe fra film eller reiser. Bruk hverdagsord.
- Ikke røp svaret eller landformen. I Fagsamtale skal heller ikke stedsnavnet røpe den.
- Velg bredden så eleven kjenner igjen området: rundt 1000 km i Norge og Alpene, 3500–6000 km i land elevene kjenner dårligere, og hele verdensdelen for store kart.
- Kartet skal stå på samme sted på siden før og etter. Med redusert bevegelse hopper det rett inn.

«Vis hvor i verden» under kartet går ut til det samme utsnittet igjen.

### Grunnlag for faktaene i introduksjonene

- Tonga uten internett i fem uker i 2022: [NPR](https://www.npr.org/2022/02/22/1082483555/tongas-internet-restored-5-weeks-after-big-eruption)
- Dødsdalen og varmerekorden på 56,7 °C (10. juli 1913): [National Park Service](https://nps.gov/deva/naturescience/weather-and-climate.htm)
- Grand Canyon, besøk og bergartenes alder: [National Park Service](https://www.nps.gov/grca/learn/management/statistics.htm)
- Geiranger, 402 000 cruisepassasjerer i 2019: [Géoconfluences](https://geoconfluences.ens-lyon.fr/programmes/dnl/dnl-hg-anglais/fjord-geiranger-norway)
- Tolkien i Lauterbrunnen i 1911: [Princeton University Press](https://press.princeton.edu/node/44590)
- Li-elva på 20-yuanseddelen: [China Highlights](https://www.chinahighlights.com/travelguide/article-six-tourist-attractions-banknotes.htm)
- Delstatsgrensa som ligger igjen der Mississippi rant før: [Arkansas v. Tennessee, 246 U.S. 158](https://supreme.justia.com/cases/federal/us/246/158/case.html)
- Juruá som ferdselsåre: [Portal Amazônia](https://portalamazonia.com/meio-ambiente/danca-dos-rios-sinuosidade-rio-jurua/)

## Nye begreper

Begreper elevene ikke har lært, som ravine og dødisgrop, skal bygges opp fra noe de kjenner. «Da havet nådde Gardermoen» gjør det i to trinn: Først et enkelt forsøk (vann på sand og leire, en isklump i en sandkasse), så leter eleven etter det samme i kartet. Navnet kommer i fasiten.

## Klikk som er riktige, skal godtas

Klikker eleven riktig et annet sted enn det oppgaven gjelder, sier oppgaven at det er riktig og hva eleven fant (ønsket 2. januar 2027). Et klikk på feil side av et fjell, en kyst eller et vannskille er fortsatt feil. I `pek`:

- `mal: { ved: (p, rute, kart) => true }` avgjør svaret med de samme tallene som kartet viser, for eksempel nedbøren eller oppvarmingen i punktet. Da godtas alle riktige steder, ikke bare de vi tenkte på. Hjelperne `storstVed`, `verdiVed` og `paaLand` ligger i `klimaoppgaver/felles.js`.
- `ogsa: [{ …form, tekst }]` er steder som er like riktige, men fortjener en egen kommentar. Meldingen blir «Riktig. …».
- `tips: [{ …form, tekst }]` gir et hint for et bestemt feilklikk.
- `tekst` kan være en funksjon `(p, rute, kart)`, og `hoyder: true` henter høydene i kartet først.

Lag alltid et bilde av hvilke områder som godtas, når en slik regel er ny eller endret, og se etter flekker som ikke skal være der. I Fagsamtale gjør `fagsamtale/soner.js` det samme på globusen.

## Zoome ut

Alle oppgaver med ett kart kan zoomes ut forbi kanten. `omland.js` finner selv de større kartene som inneholder stedet, og laster dem først når de trengs. Kandidatene er alle kart som heter `u-…`, og noen av de vanlige kartene (`OMLAND` i `bokser.py`). Et nytt sted bør ha et kart rundt seg som er 5–20 ganger så bredt. Byer og land som vises langt ute, står i `omland.js`. Ikke legg inn navn på landformer der, for det kan røpe svar.

## Hvor står du?

Bildet er regnet ut fra høydedata og satellittbilder i `utsiktene.py`. Hvert punkt har et svakt, gjennomsiktig synsfelt uten strek rundt, så terrenget under er lett å lese. Toppen vises bare med ▲. Bilde og kart står ved siden av hverandre på PC, og begge kan åpnes store.

## Hvem har formet landskapet?

Oppgaven bruker bilder i stedet for små kart. Fire er foto (se `KILDER.html`), resten er beregnet i `utsiktene.py` (`BILDER`). Et bilde må vise landformen tydelig også i liten størrelse. I stor visning kan eleven bytte mellom bildet og kartet over samme sted.

## Kontroll

`tests/map-exercises.cjs` sjekker at alle kart finnes, at riktige svar blir godkjent, og at brikker virker med mus, trykk og tastatur.
