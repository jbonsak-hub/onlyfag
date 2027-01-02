# Fagstoff for indre krefter

`geografi/fagstoff-indre-krefter.html`, kode i `assets/geography/fagstoff-indre/`. Siden er Fagstoff under Indre krefter på `geografi.html#indre-fagstoff`, der den ligger i en ramme (se «Inn i geografisiden» i `docs/blokk3d.md`). Den tok over for den gamle fagstoffsiden 2. januar 2027, etter at eieren hadde prøvd den.

Ett bilde er innholdsfortegnelsen: et snitt fra en vulkanøy i havet til en fjord i Norge. Velger man et tema, krymper bildet til en stripe over teksten, og delen temaet handler om, lyser opp. Alle de åtte temaene har samme form: overskrift, én setning som sier det viktigste, litt tekst, én figur og én lenke videre. Har et tema flere ideer, er det delt i sider, og da skifter tekst og figur sammen.

Adressen er `#tema` eller `#tema-side`, for eksempel `#platene-pangea` og `#grenser-rift`. I ramme virker også `?del=tema`, og temaene har egne adresser på geografisiden, for eksempel `geografi.html#indre-fagstoff-vulkaner`.

## Filene

| Fil | Innhold |
|---|---|
| `temaer.js` | all tekst: temaene, de sju tilfellene i Plategrenser, tidslinja for Norge og forklaringene av ordene |
| `figurer.js` | figurene: bilder med navn, streker, piler og tall oppå, og zoomen fra kloden inn i kanten av den |
| `pangea.js` | kartet som flytter kontinentene fra Pangea til i dag. Bruker rotasjonene i `assets/geography/fortid/`. Halv dekning i `pangea.webp` er kontinent under vann, og tegnes lyseblått |
| `snitt.js` | navnene i det store bildet, og hva som lyser opp for hvert tema |
| `lenker.js` | «Lenker og filer», kildene og det som er tegnet annerledes enn det er |
| `app.js`, `stil.css` | rammen, adressene, boksen med forklaringer, vinduene og lys/mørk |
| `plater.json` | plategrensene og pilene på verdenskartet, laget av `sources/kloden.py` |
| `bilder/` | de ferdige bildene, til sammen knapt 1,4 MB. Testen sier fra hvis det blir mer. Bare bildene til temaet som vises, blir hentet |
| `sources/` | skriptene som tegner bildene |

- **Ord man kan trykke på:** skriv `[[nøkkel|ordet]]` i teksten og legg forklaringen i `ORD`. Forklaringene er de samme som i Begreper i `geografi.html`. Et navn i en figur får det samme med `{ ord: 'nøkkel' }`.
- **Navn i figurene:** `[tekst, x, y, pek-x, pek-y, { m: [x, y], kort: '…' }]` i prosent av bildet. `m` og `kort` gjelder på telefon. Det er aldri skrift i selve bildet. Navn som begynner med et tall, blir til numre, og på telefon kommer teksten som en liste under bildet. På platekartet skjuler et ettall sist i `BRUK` et par piler på telefon, der de andre er tegnet større.
- **Bytte av side:** det nye bildet toner inn oppå det gamle, og navnene kommer til slutt, så to sett med navn aldri vises samtidig. Zoomen mellom «Lagene» og «Ytterst» kan snus midtveis.
- **Størrelser:** opptil 940 px bredde ruller siden nedover, med figuren først. Over det får alt plass uten rulling. I vinduer lavere enn 690 px blir stripa lavere og luften mindre, og i Norge ligger årstallet oppå bildet, så bildene får plassen. Er vinduet enda lavere, kan teksten rulle. Fra 1580 × 820 blir skriften større, så den kan leses på storskjerm.

- **Bergarter** har to sider. «Tre typer» viser to steiner av hver type med et sted i Norge der man kan se dem, og «Kretsløpet» viser hvordan den ene blir til den andre.
- **Utbrudd** har avstandene i selve bildet, ved siden av det de gjelder: aske, pyroklastisk strøm, lava og lahar.

## Tegne bildene på nytt

Skriptene regner ut alt selv. Bare kartene og havbunnens alder bygger på data som alt ligger på nettstedet. De trenger Python med `numpy`, `scipy`, `numba`, `Pillow` og `shapely`. Lagre først i en egen mappe utenfor nettstedet, og pakk derfra:

```
export PYTHONDONTWRITEBYTECODE=1 NUMBA_CACHE_DIR=/tmp/numba; mkdir -p /tmp/b
cd assets/geography/fagstoff-indre/sources
python snitt.py /tmp/b/snitt.webp 1.2          # det store bildet
python kloden.py ../../../.. /tmp/b            # klode, verden (og plater.json), alder og pangea. Legg til navn for bare noen av dem
python grenser.py /tmp/b 2.7 rift              # grense-*, alle sju uten navn
python vulkaner.py /tmp/b 2.6                  # skjold og strato
python utbrudd.py /tmp/b 3
python skjelv.py /tmp/b 2.8                    # skjelv og tsunami
python soyler.py /tmp/b                        # soyle-hav, soyle-land og lupe
python bergarter.py /tmp/b                     # kretslop
python stein.py /tmp/b                         # de seks steinene og literne
python norge.py /tmp/b 2 istid                 # norge-*, alle åtte uten navn
python pakk.py /tmp/b ../bilder                # riktig bredde og komprimering
```

Skriv ut tallene fra skriptet når et snitt blir flyttet på: navnene, pilene og bruddflaten i `figurer.js` bruker de samme stedene i bildet. Øk `?v=` der bildet hentes når det er endret.

## Fakta

Tallene er hentet fra `docs/indre-krefter-fakta/` og kontrollert mot kildene i «Kilder og forenklinger». Viktigst når noe endres:

- Mantelen er fast. Magmaen kommer av at trykket synker eller at berget får vann i seg, ikke av at plata som synker, smelter.
- Ett tall høyere magnitude er 32 ganger så mye energi, ikke så mye kraftigere risting.
- Søylene av havbunn og kontinent, og omrisset av Mauna Loa og Fuji, er i riktig målestokk. I de andre snittene er høydene overdrevet.

## Lenker ut av siden

- «Se det skje» går til fanen i Platedrift og landformer, og «Geofarer: …» til delen i Geofarer. Begge er adresser på geografisiden (`/geografi.html#indre-platedrift-himalaya`), så menyen følger med og siden lastes ikke på nytt.
- Alt eieren har samlet, står i «Lenker og filer» (`lenker.js`): Google My Maps-kartet, USGS, EarthScope, EarthRef, SERC og de fire filene til Google Earth. Testen har en egen liste over det, så ingenting kan forsvinne uten at det merkes.
- Begreper (`#indre-begreper` i `geografi.html`) bygger på de samme forklaringene som `ORD`. Endrer du en av dem, så se på den andre også.

## Test

`node tests/fagstoff-indre.cjs` åpner alle sidene i fire størrelser. Den måler at alt får plass, at navnene ligger i bildet og ikke oppå hverandre, at hvert ord kan åpnes med tastatur og berøring uten at forklaringen dekker det man leser, og at siden virker i ramme. `STR=1920x1080 node tests/fagstoff-indre.cjs plass` prøver én størrelse.
