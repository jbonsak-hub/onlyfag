# Tradle

`geografi/tradle.html` er et eget spill fra 30. desember 2026. Den gamle utgaven ligger fortsatt i `assets/geography/maplab.html`. Geokampen bruker den ikke lenger.

## Spillet

- **Dagens**: ett land om dagen, likt for alle, seks forsøk. Nr. 1 er 30. desember 2026. Rekkefølgen er stokket med fast frø, så alle de kjente landene kommer én gang før noen gjentas.
- **Fritt**: så mange land man vil. «Kjente land» eller «Alle land». De siste 55 (90) landene kommer ikke tilbake.
- **På rad**: fire svar. Svarene ligner mer på hverandre jo lenger rekka blir. Dette er startvalget på mobil.
- **Topp 5**: finn de fem landene som selger mest av én vare. Globusen er kartet.

Hvert forsøk viser avstand fra grense til grense, retning på kartet og hvor stor del av eksporten som er like varer. Klikk på et forsøk viser eksporten fra det landet, med felles varer i farger. Etter svaret kommer tre bonusspørsmål (største kunde, største importvare, og 1995 eller andel av verdens eksport). Deretter åpnes fanene Eksport, Import og 1995–2024.

Lagring i nettleseren: nøkler som starter med `tradle2_`. Bruksstatistikken teller et spill når `body[data-phase]` blir `playing`.

## Filer

- `assets/geography/tradle/app.js` spillet, `varekart.js` rutekartet, `globus.js` globusen (WebGL2, enklere tegning uten: `?utengl`), `tekst.js` all tekst på bokmål og engelsk, `stil.css`.
- `data/data.json` alt første runde trenger, `data/mer.json` import, tidligere år og leverandører (hentes etterpå), `data/id.png` hvilket land hver piksel hører til, `data/flagg.webp`, `data/ikoner.json`.

Når en av filene endres, øker du `?v=` der den hentes (`tradle.html` og toppen av `app.js`).

## Data

Kilden er Atlas of Economic Complexity (Growth Lab, Harvard), HS92 med fire siffer, varer og tjenester for 2024 og hvert femte år fra 1995 til 2020. `scripts/tradle/varer.txt` samler varekodene i 165 grupper med navn, ikon og kort forklaring. `scripts/tradle/land.txt` har nivå og teksten «hvorfor selger de dette». Handel uten oppgitt vare er holdt utenfor. «Annet» er alt som er for smått til å vises, så rutene viser riktig andel av hele eksporten.

Land med svært usikre tall (blant annet Belarus, Jemen, Palestina og Burundi), de minste statene, Hongkong og Macao kan gjettes, men er aldri svaret. Folketall som mangler i Atlas, står i `bygg.py`.

Bygg på nytt fra en tom arbeidsmappe:

```
npm i world-atlas topojson-client @mdi/svg
mkdir raa bygg
python3 <repo>/scripts/tradle/hent.py                      # raa/, tar noen minutter
node <repo>/scripts/tradle/geo.cjs . bygg <repo>/scripts/tradle/liste.json
python3 <repo>/scripts/tradle/kart.py bygg                 # bygg/id.png og bygg/geo.json (numpy, scipy, PIL)
python3 <repo>/scripts/tradle/bygg.py raa bygg <repo>/assets/geography/tradle/data node_modules/@mdi/svg/svg
node <repo>/scripts/tradle/flagg.cjs flagg.png             # lagres som data/flagg.webp
```

`id.png` kopieres fra `bygg/` til `data/`.

## Test

`BASE_URL=http://localhost:8123 node tests/tradle.cjs [data|pc|lav|mobil]`. Delene kan kjøres samtidig.
