# Geokampen

`/geokampen/` er én runde som blander alle geografispillene på samme globus. Denne utgaven erstattet den forrige 30. desember 2026. Eieren vil ha den på `/geokampen/`, uten kopi under `/prototyper/`.

## Spillet

- Oppstart: område (hele verden, seks verdensdeler, Norge), nivå (Blandet, Normal, Vanskelig, Hjerterå), øvelser og lengde. «Velg antall selv» gir et eget antall for hver øvelse. Valgene huskes.
- 13 øvelser: MapWiz, Flagg, Hovedsteder, Kart, Kjente steder, Sett ovenfra, Street View, Worldle, Avstand, Ranger, Tradle, Travle og GeoGrid. Hver oppgave gir 0–100 poeng. Globle finnes bare i eldre koder.
- «Spill nå» lager runden i nettleseren av et frø, så lenken `?fro=…&omrade=…&niva=…&antall=…` gir alle de samme oppgavene. `&slo=<poeng>.<sekunder>` er en utfordring.
- «Lag felles quiz» lager en kode med resultatliste på serveren. `onlyfag.no/<kode>` går via `404.html`.
- En påbegynt runde kan fortsettes. Nøklene begynner med `geokamp:`. De gamle nøklene `monster:run:<kode>` og `monster:recent` leses fortsatt.

## Filer

- `geokampen/index.html` siden. `geokampen/qr.js`, `score-updates.js` og `atlas.svg` brukes også av andre.
- `assets/geography/geokampen/app.js` skjermbildene, `okt.js` runden og serverkallene, `oppgaver.js` ett kort per øvelse, `moduler.js` navn, ikoner og utsnitt, `klode.js` globusen (uten WebGL2: `?utengl`), `tavle.js` resultatlista, `felles.js` småting, `stil.css`.
- `services/geography-scores/geokamp-motor.mjs` lager og retter oppgavene. Serveren og nettleseren bruker samme fil. `motor.js` er den pakkede utgaven og skal ikke redigeres.
- `services/geography-scores/geokamp-ovenfra.mjs` stedene i Sett ovenfra.

Når en fil endres, øker du `?v=` alle steder den hentes. `klode.js`, `felles.js` og `moduler.js` hentes fra flere filer og må ha samme tall overalt.

## Bygge

Trenger en egen mappe med `npm i esbuild world-atlas@2 us-atlas@3 topojson-client@3`.

```
node scripts/geokampen/bygg.mjs <mappe>           # kartdata og hvilke land som hører til hvert område
node scripts/geokampen/pakk.mjs <mappe>           # motor.js, tilbud.json og globle.json
node scripts/geokampen/pakk.mjs <mappe> --check   # er de oppdatert?
```

Pakk på nytt når `geokamp-*.mjs`, `data.json`, stedene i JB eller Gateblikk endres. Nye oppgaver i motoren forandrer hva gamle `?fro=`-lenker gir. Felles quizer er lagret på serveren og påvirkes ikke.

## Koder og server

- `M…` er quizer fra den forrige utgaven eller laget mot en eldre server. `G…` er nye, med område, nivå og de tre nye øvelsene. Begge spilles på samme side.
- Worker rulles ikke ut fra repoet: `wrangler deploy --config services/geography-scores/wrangler.jsonc`. Ingen ny tabell trengs.
- Siden spør `GET /monster/evner`. Svarer serveren `not_found`, er den eldre. Da får hele verden, blandet nivå og de ti gamle øvelsene resultatliste som før. Andre valg kan deles som lenke uten resultatliste, eller forenkles i dialogen.

## Nye steder i Sett ovenfra

Én linje per sted: navn, bredde, lengde, bredden på første utsnitt i km, nivå, område, type og én setning til fasiten. Se på stedet i spillet før det legges til: Bildet skal være skyfritt og stedet til å kjenne igjen uten navn. Svaralternativene er av samme type, og helst fra samme område.

## Tester

`node --test tests/geokampen-ny.mjs` (motor og server), `tests/monsterquiz.mjs` (gamle koder), `tests/geokampen-updates.mjs`, `tests/geokampen-kart.mjs`.
