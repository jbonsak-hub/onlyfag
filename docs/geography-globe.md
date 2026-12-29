# Ny globus

Den nye globusen ligger som prototype på `/prototyper/globus/`, for sammenlikning med
globusen på geografiforsiden. Forsiden og JB-panelet bruker fortsatt filene i
`assets/geography/physical-globe/` og `assets/geography/globe-quiz/`. Ikke legg de nye
utgavene av `welcome.js`, `welcome.css`, `lab.js`, `quiz.js` eller `poster.webp` dit før
den nye globusen skal ut på forsiden. Uendrede filer og kartdata er felles.

| Fil i `prototyper/globus/` | Oppgave |
|---|---|
| `welcome.js` | Side, kamera, inndata, valg i sideinformasjonen og grensesnittet mot quizen |
| `lab.js` | Stilene og de seks prosentene fra JB. Fargeformelen (`composition`) er felles |
| `quiz.js` | Quizen, med rolig kamera og fakta om stedet |

| Ny fil i `assets/geography/physical-globe/` | Oppgave |
|---|---|
| `tiles.js` | Tegner globusen med WebGL 2 og henter kartfliser fortløpende |
| `tile-heights.js` | Worker som gjør høydefliser om til skygge og høyde |
| `camera.js` | Mykt flygende kamera, vinkler og solas posisjon |
| `tiles/` | Lokale kartfliser for oversikt og mellomnivå, polene og bylys |

Nivå 1–5 ligger lokalt. Nærmere enn det kommer satellittbilder fra EOX og høyder
fra Mapzen, i samme rutenett. En grovere flis vises til den skarpe er klar.

Uten WebGL 2 brukes den eldre motoren (WebGL 1, deretter 2D-lerret) i `welcome.js`,
med `earth-relief.webp`, `detail/` og `satellite.js`. Behold disse filene.

Prosentene som publiseres fra JB, gjelder både forsiden og prototypen. Panelet selv viser
globusen fra forsiden.

## Quiz

- Utsnittet står stille etter et svar når fasiten er synlig.
- Ligger fasiten på baksiden, utenfor bildet eller under panelet, dreier globusen rolig dit.
- «Neste» går tilbake til utsnittet og zoomen eleven hadde.
- Stedsnavnet i resultatet zoomer inn på stedet. `closeUp` i `quiz.js` styrer hvor nært.
- Med redusert bevegelse flytter kameraet seg ikke av seg selv.

Poeng, spørsmålsutvalg og toppliste er uendret og kontrolleres av `services/globe-quiz`.

## Vedlikehold

```bash
python3 scripts/build-globe-tiles.py fetch KILDEMAPPE
python3 scripts/build-globe-tiles.py build KILDEMAPPE
BASE_URL=http://127.0.0.1:8000 node scripts/build-globe-poster.mjs poster.png
```

Øk `version` i `tiles.js` når flisene endres, og `?v=` i `index.html` og `welcome.js`
når koden endres. Kilder og lisenser står i `sources.txt`.

Kontroller: `tests/globe-*.mjs`. `globe-quiz.mjs` prøver forsiden. Med
`PAGE=/prototyper/globus/` prøver den prototypen, og med `WEBGL=1` maskinvaretegning
i stedet for reserveløsningen.

## Når den skal ut på forsiden

Flytt de fem filene tilbake til `assets/geography/`, rett stiene, ta med globusseksjonen
fra `index.html` i `geografi.html`, og fjern prototypen og lenken i `prototyper/index.html`.
Commit `b049a23` viser den ferdige koblingen.
