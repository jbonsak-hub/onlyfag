# Oppgavene under Vær og klima

«Test deg selv» under Vær og klima har samme oppsett som Indre og Ytre krefter: Oppgaver til temaet, Fagsamtale, Fagbegreper (flashcards) og Sjekk hva du kan. Oppgavene ligger i `assets/geography/klimaoppgaver/` og bruker kartmotoren og svartypene i `kartoppgaver/`. Les `docs/kartoppgaver.md` først.

33 oppgaver med 156 deloppgaver, og 21 steder i Fagsamtale. Målet er at eleven leser vær og klima ut av ekte målinger fra ekte steder.

## Filer

| Fil | Innhold |
|---|---|
| `vaer.js` | Oppgave 1–13: vær og klima, klimasystemet, energi, lavtrykk og høytrykk, lokale vinder, nedbør, fronter |
| `sirkulasjon.js` | Oppgave 14–21: vindbelter, regnbeltet, monsun, polarfronten, klimasoner, havstrømmer, El Niño |
| `klimaendring.js` | Oppgave 22–33: klimaet før oss, CO₂, karbonkretsløpet, utslipp, oppvarming, is, havnivå, ekstremvær, forsuring, kutt og tilpasning |
| `steder.js` | Fagsamtale: beskriv, forklar, gå videre |
| `klima.js` | `Klimafigur` (kart med vær, tid og glider) og `Graffigur` (diagrammer), begge bygd på `Terrengkart` |
| `felt.js` | Værfelt på kartet: farger, isobarer, vindpartikler og tallskala |
| `graf.js` | Kurver, søyler og prikker som svarene kan legges oppå |
| `skisser.js`, `felles.js` | Tegninger og felles byggeklosser |
| `data/`, `serier.js`, `bilder/` | Generert. Ikke rediger for hånd |
| `KILDER.html` | Kildene elevene ser |

## Hva i fagstoffet som er dekket

| Fagstoff | Oppgaver | Fagsamtale |
|---|---|---|
| Vær og klima, klimasystemet, normal | 1, 2, 29d | varmerekorden |
| Innstråling, energibalanse, albedo, drivhuseffekt | 3, 4, 5 | arktis, co2 |
| Årstider og solhøyde | 6 | |
| Lufttrykk, vind, Coriolis, lavtrykk, høytrykk | 7, 8, 29a | lavtrykk, hoytrykk |
| Lokal sirkulasjon: pålandsvind, fralandsvind, føn | 9, 11 | havbris, varm-vintervind |
| Nedbør: orografisk, konvektiv, frontnedbør, regnskygge | 10, 12, 13 | fjell-og-regn, vatt-og-tort, ettermiddagsbyger, front |
| Global sirkulasjon: Hadley, passat, ITCZ, vestavind, polarfront, jetstrøm | 14, 15, 17 | orkenbeltet, regnbeltet |
| Monsun | 16 | monsun |
| Klimasoner | 18 | orkenbeltet |
| Havstrømmer, dypvann | 19, 20 | to-kyster |
| El Niño og La Niña | 21 | stillehavet |
| Naturlige klimaendringer: Milanković, vulkaner, sola, plater | 22 | |
| Klimagasser, karbonkretsløp, utslipp | 23, 24, 25 | co2, regnskogen |
| Global oppvarming, klimamodeller | 26 | hvor-varmt |
| Tilbakekoblinger, permafrost, vippepunkt | 27 | arktis, hullet |
| Havnivå | 28 | deltaet |
| Ekstremvær: styrtregn, hetebølge, tropiske stormer | 29, 30, 31 | varmerekorden, stormbanene |
| Havforsuring, arter på flytting | 32 | |
| Utslippskutt, tilpasning, rettferdighet | 25, 28d, 33 | deltaet |

Testen sjekker at alle begrepene i begrepslista for klima er brukt i minst én oppgave.

## Regler

- Bruk begreper fra fagstoffet. Det som er nytt, forklares i selve spørsmålet eller i fasiten (Fremantle-doktoren, ppm, pH-skalaen).
- Tall, kurver og værkart skal være målt eller fra ERA5. Skisser er bare til for å vise en prosess, og skal ikke ha tall på aksene.
- Stedene begynner med hvor i verden de er. Kart som allerede viser et helt hav eller hele verden, har samme introduksjon med knappen «Vis oppgaven».
- Introduksjonen vises i vanlige kartfarger. Bakgrunnen dempes (`dempet` eller `lyst`) når været legges oppå. Bruk aldri begge på samme kart.
- Hendelser og tall i teksten skal ha en kilde i `KILDER.html`. Makrellen ved Island er tatt ut som eksempel på oppvarming: Forskning peker på at bestanden vokste, mens temperaturen satte grensa. Torsk i Barentshavet er brukt i stedet.
- Sjekk at bilder ikke har årstall eller navn som røper svaret, også på store skjermer. Originalene fra Rondônia hadde det.
- Figuren blir stående mens eleven ruller i en lang forklaring.

## Nye svartyper

- `still: { min, maks, fasit, lavt, hoyt }`: eleven drar glideren til riktig tid, dato eller verdi. `omraader: [[fra, til], …]` brukes når flere områder er riktige.
- `pek` i et diagram: `mal: [{ x: [fra, til] }]` i aksens enheter.
- `plasser` kan ha `{ r: nr }` for å legge brikken på et diagram eller bilde.

## Lage dataene på nytt

Skriptene ligger i `scripts/klimaoppgaver/` og trenger numpy, scipy, pillow, numcodecs, fsspec, h5py og aiohttp. `KLIMALAGER` er en mappe for nedlastede filer. `DATASETT` er mappa med lesekopier av `datasets/co2-ppm`, `datasets/ocean-ph-hawaii`, `datasets/sea-level-rise` og `owid/co2-data`.

```bash
export KLIMALAGER=/en/mappe
cd scripts/klimaoppgaver
python3 felt.py aaret monsun temperatur pasific atlanter varmere albedo ingunn hans front fon isaias hoytrykk
python3 orkaner.py && python3 drivere.py
python3 serier.py && python3 ekstra.py luft && python3 ekstra.py straling && python3 ekstra.py snitt && python3 ekstra.py js
python3 bilder.py is && python3 bilder.py flater && python3 bilder.py nasa /mappe/med/originalene
```

`gistemp` hentes fra tabellen i «Hva varmer verden?» i `geografi.html`. Istidskurven hentes fra Milankovitch-modulen.

Øk `?v=` på `klimaoppgaver` i `geografi.html`, `landform-exercises/` og importene når filer endres.

## Test

```bash
BROWSER_EXECUTABLE=/opt/pw-browsers/chromium node tests/climate-exercises.cjs
```

Testen svarer riktig på alle deloppgavene gjennom skjermbildet i 1120 × 640 og sjekker at spørsmål, figur og svar får plass, at feil svar gir et hint, at værkartet spilles av, og at Fagsamtale fungerer på pc og mobil. `DEL=1/3` kjører en tredel, så tre kan kjøres samtidig. `SKUDD=<mappe>` lagrer bilde av hvert riktige svar.
