# Globusen på geografiforsiden

Globusen i `geografi.html` og kartpanelet på `/jb/globus` bruker de samme filene.

| Fil i `assets/geography/physical-globe/` | Oppgave |
|---|---|
| `welcome.js` | Side, kamera, inndata, valg i sideinformasjonen og grensesnittet mot quizen |
| `tiles.js` | Tegner globusen med WebGL 2 og henter kartfliser fortløpende |
| `tile-heights.js` | Worker som gjør høydefliser om til skygge og høyde |
| `camera.js` | Mykt flygende kamera, vinkler og solas posisjon |
| `lab.js` | Stilene og de seks prosentene fra JB. Fargeformelen (`composition`) er felles |
| `tiles/` | Lokale kartfliser for oversikt og mellomnivå, polene og bylys |

Quizen ligger i `assets/geography/globe-quiz/quiz.js`.

Nivå 1–5 ligger lokalt. Nærmere enn det kommer satellittbilder fra EOX, høyder og
havdybder fra Mapzen og vannkart fra EC JRC/Google, i samme rutenett. En grovere flis
vises til den skarpe er klar.

Vannkartet avgjør hva som er vann i nærbilder. Fargen på fotoet kan ikke brukes til det:
mørk skog, skygge og lava ser ut som vann. Vannfargen settes av dybden, og bare slam,
alger og rev beholder fargen fra fotoet. Vannkartet mangler nord for 78° og sør for 59° S;
der brukes havnivå. Er tjenesten blokkert, brukes det lokale vannkartet på nivå 5, og det som
ligger under havnivå og er nesten svart i fotoet. Et vannkart for et nærbilde er 12–24 filer på til sammen 50–220 kB,
3–12 % av det nærbildet ellers henter.

Lerretet har forhåndsmultiplisert alfa (`premultipliedAlpha`, standardvalget). Noen
nettlesere følger ikke det andre valget, og da blir atmosfæren en heldekkende ring.

Uten WebGL 2 brukes den eldre motoren (WebGL 1, deretter 2D-lerret) i `welcome.js`,
med `earth-relief.webp`, `detail/` og `satellite.js`. Behold disse filene.

Prosentene fra JB gjelder begge motorene.

## Quiz

- Utsnittet står stille etter et svar når fasiten er synlig.
- Ligger fasiten på baksiden, utenfor bildet eller under panelet, dreier globusen rolig dit.
- «Neste» zoomer aldri inn. Etter et nærbilde glir kameraet ut til `restZoom`, med samme
  sted i midten. Er utsnittet allerede omtrent så vidt, står det stille.
- Må kameraet ut for å vise fasiten, går det like langt ut med en gang. Da blir det én
  bevegelse per spørsmål.
- `restZoom` bygger bare på steder som allerede er spurt om: 1,8 som utgangspunkt, og
  nærmere (inntil 5) når de siste tolv ligger samlet, som i en runde om Europa.
- Lange ruter over polområdene vises med nord opp når begge endene får plass.
- «Kun synlig kartutsnitt» går tilbake til elevens eget utsnitt, siden det avgjør utvalget.
- Stedsnavnet i resultatet zoomer inn på stedet. `closeUp` i `quiz.js` styrer hvor nært.
- Med redusert bevegelse flytter kameraet seg ikke av seg selv.

Regelen er valgt etter en simulering med 4000 spørsmål fra `targets.json`. «Innsats» er
zoomtrinn (dobling eller halvering) pluss 1,2 × antall drag over skjermen.

| Etter et svar | Hele verden | Bare Europa | To bevegelser på rad |
|---|---|---|---|
| Tilbake til gammelt utsnitt | 3,58 | 2,13 | 27–30 % |
| Bli stående ved fasiten | 3,27 | 1,75 | 0 % |
| Alltid hjem til startbildet | 2,80 | 2,86 | 27–30 % |
| Valgt regel | 2,47 | 1,58 | 0 % |

Poeng, spørsmålsutvalg og toppliste er uendret og kontrolleres av `services/globe-quiz`.

## Vedlikehold

```bash
python3 scripts/build-globe-tiles.py fetch KILDEMAPPE
python3 scripts/build-globe-tiles.py build KILDEMAPPE
BASE_URL=http://127.0.0.1:8000 node scripts/build-globe-poster.mjs poster.png
```

Øk `version` i `tiles.js` når flisene endres, og `?v=` i `index.html` og `welcome.js`
når koden endres. Kilder og lisenser står i `sources.txt`.

JB-siden har en egen CSP i `services/stat/worker.mjs`. Nye karttjenester må legges til der, og
arbeideren må publiseres på nytt. Se `services/stat/README.md`.

Kontroller: `tests/globe-*.mjs`. `globe-quiz.mjs` prøver reserveløsningen. Med `WEBGL=1`
prøver den motoren i `tiles.js`.
