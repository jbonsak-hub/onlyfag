# Globusen på geografiforsiden

`assets/geography/physical-globe/`:

| Fil | Oppgave |
|---|---|
| `welcome.js` | Side, kamera, inndata, valg i sideinformasjonen og grensesnittet mot quizen |
| `tiles.js` | Tegner globusen med WebGL 2 og henter kartfliser fortløpende |
| `tile-heights.js` | Worker som gjør høydefliser om til skygge og høyde |
| `camera.js` | Mykt flygende kamera, vinkler og solas posisjon |
| `lab.js` | Stilene og de seks prosentene fra JB. Fargeformelen (`composition`) er felles |
| `tiles/` | Lokale kartfliser for oversikt og mellomnivå, polene og bylys |

Nivå 1–5 ligger lokalt. Nærmere enn det kommer satellittbilder fra EOX og høyder
fra Mapzen, i samme rutenett. En grovere flis vises til den skarpe er klar.

Uten WebGL 2 brukes den eldre motoren (WebGL 1, deretter 2D-lerret) i `welcome.js`,
med `earth-relief.webp`, `detail/` og `satellite.js`. Behold disse filene.

JB-panelet `/jb/globus` laster `welcome.js` fra nettstedet og får derfor samme globus.
Prosentene publiseres som før og gjelder begge motorene.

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

Øk `version` i `tiles.js` når flisene endres, og `?v=` i `geografi.html` og `welcome.js`
når koden endres. Kilder og lisenser står i `sources.txt`.

Kontroller: `tests/globe-*.mjs`. `WEBGL=1 node tests/globe-quiz.mjs` prøver den nye motoren,
uten `WEBGL` prøves reserveløsningen.
