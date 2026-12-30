# Geokampen

`/geokampen/` er én runde som blander alle geografispillene på samme globus. Denne utgaven erstattet den forrige 30. desember 2026. Eieren vil ha den på `/geokampen/`, uten kopi under `/prototyper/`.

## Spillet

- Oppstart: område (hele verden, seks verdensdeler, Norge), nivå (Blandet, Normal, Vanskelig, Hjerterå), øvelser og lengde. Pilene over og under tallet på hver øvelse endrer antallet med en gang, og tallet kan også skrives. Kort, Middels og Lang setter tallene tilbake. Middels gir minst fire MapWiz, Flagg, Hovedsteder og Kart og tre Street View (`MINST` i `moduler.js`). Valgene huskes.
- 13 øvelser: MapWiz, Flagg, Hovedsteder, Kart, Kjente steder, Sett ovenfra, Street View, Worldle, Avstand, Ranger, Tradle, Travle og GeoGrid. Hver oppgave gir 0–100 poeng. Globle finnes bare i eldre koder.
- «Spill nå» lager runden i nettleseren av et frø, så lenken `?fro=…&omrade=…&niva=…&antall=…` gir alle de samme oppgavene. `&slo=<poeng>.<sekunder>` er en utfordring.
- «Lag felles quiz» lager en kode med resultatliste på serveren. `onlyfag.no/<kode>` går via `404.html`.
- Den som lager en felles quiz, spiller selv i en ny fane. Fanen med koden går over til resultatlista. De som kommer inn med kode, spiller i samme fane.
- Hint i MapWiz og Street View: ti punkter i samme del av verden, der ett er svaret. Riktig på første forsøk gir 50 poeng, og hvert feil punkt koster 10. `lagHint` i motoren velger punkter av samme slag som svaret (elver til en elv, fylker til et fylke) og gir alltid de samme punktene for samme oppgave. Navnene vises først når et punkt er prøvd.
- GeoGrid viser på en skala hvor mye ekstra et lite kjent land gir, og fasiten viser poengene for hvert land.
- Oppgaveboksen kan dras i toppen, eller flyttes med piltastene. Dobbeltklikk setter den tilbake. Plassen huskes.
- En påbegynt runde kan fortsettes. Nøklene begynner med `geokamp:`. De gamle nøklene `monster:run:<kode>` og `monster:recent` leses fortsatt.

## Kartet skal ligge i ro

- Når man zoomer, blir stedet under pekeren liggende nøyaktig der det var (`fest` i `klode.js`).
- Etter et svar står kartet stille så lenge både nåla og fasiten synes (`vis`). Det zoomes først ut når man går til neste oppgave, og da bare litt.
- Flyttes boksen over et innzoomet kart, blir kartet liggende. Sentrum rettes ved neste flytur (`settStille`).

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
- Siden spør `GET /monster/evner`. Svarer serveren `not_found`, er den eldre. Da får hele verden, blandet nivå og de ti gamle øvelsene resultatliste som før. Andre valg kan deles som lenke uten resultatliste, eller forenkles i dialogen. `hint` i svaret sier hvilke øvelser som har de ti punktene. Mangler det, skjules knappen i felles quizer.

## Nye steder i Sett ovenfra

Én linje per sted: navn, bredde, lengde, bredden på første utsnitt i km, nivå, område, type og én setning til fasiten. Se på stedet i spillet før det legges til: Bildet skal være skyfritt og stedet til å kjenne igjen uten navn. Svaralternativene er av samme type, og helst fra samme område.

## Tester

`node --test tests/geokampen-ny.mjs` (motor og server), `tests/monsterquiz.mjs` (gamle koder), `tests/geokampen-updates.mjs`, `tests/geokampen-kart.mjs`.
