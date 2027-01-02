# Oppgavene under Vær og klima

«Test deg selv» under Vær og klima har samme oppsett som Indre og Ytre krefter: Interaktive oppgaver, Fagsamtale med kart, Fagbegreper (flashcards), Finn en feil og Er du klar for prøven. Fagsamtalen er en egen side, se `docs/fagsamtale-globus.md`. Oppgavene ligger i `assets/geography/klimaoppgaver/` og bruker kartmotoren og svartypene i `kartoppgaver/`. Les `docs/kartoppgaver.md` først.

36 oppgaver med 169 deloppgaver. Målet er at eleven leser vær og klima ut av ekte målinger fra ekte steder.

## Filer

| Fil | Innhold |
|---|---|
| `vaer.js` | Oppgave 1–13: vær og klima, klimasystemet, energi, lavtrykk og høytrykk, lokale vinder, nedbør, fronter |
| `sirkulasjon.js` | Oppgave 14–21: vindbelter, regnbeltet, monsun, polarfronten, klimasoner, havstrømmer, El Niño |
| `platedrift.js` | Oppgave 23–25: landbrua ved Panama, fjellene og CO₂ i lufta, kontinenter på vandring. Bruker `fortidsfigur.js` |
| `klimaendring.js` | Oppgave 22 og 26–36: klimaet før oss, CO₂, karbonkretsløpet, utslipp, oppvarming, is, havnivå, ekstremvær, forsuring, kutt og tilpasning |
| `klima.js` | `Klimafigur` (kart med vær, tid og glider) og `Graffigur` (diagrammer), begge bygd på `Terrengkart` |
| `felt.js` | Værfelt på kartet: farger, isobarer, vindpartikler og tallskala |
| `graf.js` | Kurver, søyler og prikker som svarene kan legges oppå |
| `skisser.js`, `felles.js` | Tegninger og felles byggeklosser |
| `data/`, `serier.js`, `bilder/` | Generert. Ikke rediger for hånd |
| `KILDER.html` | Kildene elevene ser |

## Hva i fagstoffet som er dekket

| Fagstoff | Oppgaver |
|---|---|
| Vær og klima, klimasystemet, normal | 1, 2, 32d |
| Innstråling, energibalanse, albedo, drivhuseffekt | 3, 4, 5 |
| Årstider og solhøyde | 6 |
| Lufttrykk, vind, Coriolis, lavtrykk, høytrykk | 7, 8, 32a |
| Lokal sirkulasjon: pålandsvind, fralandsvind, føn | 9, 11 |
| Nedbør: orografisk, konvektiv, frontnedbør, regnskygge | 10, 12, 13 |
| Global sirkulasjon: Hadley, passat, ITCZ, vestavind, polarfront, jetstrøm | 14, 15, 17 |
| Monsun | 16 |
| Klimasoner | 18 |
| Havstrømmer, dypvann | 19, 20 |
| El Niño og La Niña | 21 |
| Naturlige klimaendringer: Milanković, vulkaner, sola, plater | 22 |
| Platedrift og klima: Panama, Himalaya, Antarktis, Norges reise nordover | 23, 24, 25 |
| Klimagasser, karbonkretsløp, utslipp | 26, 27, 28 |
| Global oppvarming, klimamodeller | 29 |
| Tilbakekoblinger, permafrost, vippepunkt | 30 |
| Havnivå | 31 |
| Ekstremvær: styrtregn, hetebølge, tropiske stormer | 32, 33, 34 |
| Havforsuring, arter på flytting | 35 |
| Utslippskutt, tilpasning, rettferdighet | 28, 31d, 36 |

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
- `pek` i et værkart bør bruke `mal: { ved: … }`, så svaret vurderes mot de samme tallene som eleven ser. Se «Klikk som er riktige, skal godtas» i `docs/kartoppgaver.md`.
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

Testen svarer riktig på alle deloppgavene gjennom skjermbildet i 1120 × 640 og sjekker at spørsmål, figur og svar får plass, at feil svar gir et hint, at værkartet spilles av, og at menyen er lik den for Indre og Ytre krefter. `DEL=1/3` kjører en tredel, så tre kan kjøres samtidig. `SKUDD=<mappe>` lagrer bilde av hvert riktige svar.
