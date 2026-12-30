# Geokampen

`/geokampen/` er én runde som blander alle geografispillene på samme globus. Denne utgaven erstattet den forrige 30. desember 2026. Eieren vil ha den på `/geokampen/`, uten kopi under `/prototyper/`.

## Spillet

- Oppstart: område (hele verden, seks verdensdeler, Norge), nivå (Blandet, Normal, Vanskelig, Hjerterå), øvelser og lengde. Pilene over og under tallet på hver øvelse endrer antallet med en gang, og tallet kan også skrives. Kort, Middels og Lang setter tallene tilbake. Middels gir minst fire MapWiz, Flagg, Hovedsteder og Kart og tre Street View (`MINST` i `moduler.js`). Valgene huskes.
- 13 øvelser: MapWiz, Flagg, Hovedsteder, Kart, Kjente steder, Sett ovenfra, Street View, Worldle, Gjett tallet (`avstand` i koden), Ranger, Tradle, Travle og GeoGrid. Hver oppgave gir 0–100 poeng. Globle finnes bare i eldre koder.
- «Spill nå» lager runden i nettleseren av et frø, så lenken `?fro=…&omrade=…&niva=…&antall=…` gir alle de samme oppgavene. `&slo=<poeng>.<sekunder>` er en utfordring.
- «Lag felles quiz» lager en kode med resultatliste på serveren. `onlyfag.no/<kode>` går via `404.html`.
- Den som lager en felles quiz, spiller selv i en ny fane. Fanen med koden går over til resultatlista. De som kommer inn med kode, spiller i samme fane.
- Hint i MapWiz og Street View: «Zoom inn» viser et utsnitt med en ramme. Svaret ligger på et tilfeldig sted inni, aldri helt ute ved kanten, og et treff gir høyst 60 poeng. `lagHint(oppgave, forhold)` gir alltid samme utsnitt for samme oppgave. `forhold` er bredden delt på høyden av kartet spilleren ser.
- Hint i Worldle og Tradle: «Vis verdensdel» koster halvparten av poengene som er igjen, og knappen viser prisen. Spilles bare én verdensdel, heter knappen «Vis region» og viser en del av den, for eksempel Vest-Afrika. I Tradle farges landene på globusen. Inndelingen står i `geokamp-deler.mjs`. Oppgaven har `tips` når hintet finnes, så eldre koder viser ingen knapp.
- Fasiten sier alltid hvilket land stedet ligger i, og landet merkes på kartet. `stedsland.js` slår opp landet med grensene på globusen. Steder i flere land, på grenser og i omstridte områder står i lista `LISTE` i fila. Legg nye slike steder inn der. Hav, poler og store områder på tvers av mange land står uten land.
- «Avbryt» øverst til høyre går tilbake til oppstarten. En vanlig runde lagres og kan fortsettes. I en felles quiz går klokka videre, så der spør siden først.
- Kjente steder har tre forsøk: 100, 40 og 10 poeng. Alternativene er av samme slag som svaret (hav til hav, kanaler til kanaler), se `geokamp-steder.mjs`. Sjekk en ny oppgave mot lista der, og skriv egne alternativer i `egne` når slaget er smalt.
- Sett ovenfra: Ett trykk på «Zoom ut» gir nesten sju ganger så bredt utsnitt og koster 20 poeng. En ramme viser det første bildet.
- Gjett tallet veksler mellom avstand, folketall, høyde på fjell og lengde på elver, i den rekkefølgen. Tallene står i `geokamp-tall.mjs`. I Norge gjelder det fylker og norske fjell.
- Med tre eller flere oppgaver av samme slag i Hovedsteder, Kart, Ranger eller Gjett tallet viser én av dem bare flagget (to når det er seks eller flere). «Vis navnet» koster 20 poeng.
- Omrisset i Worldle kan zoomes inntil tre ganger (`ramme` i `klode.js`). Detaljene lastes først når noen zoomer.
- GeoGrid viser på en skala hvor mye ekstra et lite kjent land gir, og fasiten viser poengene for hvert land.
- Oppgaveboksen kan dras i toppen, eller flyttes med piltastene. Dobbeltklikk setter den tilbake. Plassen huskes.
- En påbegynt runde kan fortsettes. Nøklene begynner med `geokamp:`. De gamle nøklene `monster:run:<kode>` og `monster:recent` leses fortsatt.

## Vanskelighetsgrad og variasjon

- Hvert sted i Sett ovenfra og hvert bilde i Street View har nivå 0, 1 eller 2 (`geokamp-ovenfra.mjs`, `geokamp-gate.mjs`). Ukjente steder som bare lar seg finne ved flaks, hører hjemme på 2 (Hjerterå).
- Blandet starter lett og varierer etterpå. I Sett ovenfra og Street View kommer det høyst ett sted fra Hjerterå per runde, og bare av og til.
- Nettleseren husker de tolv siste rundene (`geokamp:sett`). `velgFro` prøver mange varianter av en runde og velger den som gjentar minst: spørsmål, land og steder, og til slutt alternativer. Valget ligger i frøet, så lenken gir fortsatt de samme oppgavene. Felles quizer sender historikken til serveren (`sett`), som gjør det samme.
- `spor.js` bestemmer hva som regnes som samme spørsmål. En ny øvelse må få sin linje der.

## Kartet skal ligge i ro

- Når man zoomer, blir stedet under pekeren liggende nøyaktig der det var (`fest` i `klode.js`).
- Etter et svar står kartet stille så lenge både nåla og fasiten synes (`vis`). Det zoomes først ut når man går til neste oppgave, og da bare litt.
- Flyttes boksen over et innzoomet kart, blir kartet liggende. Sentrum rettes ved neste flytur (`settStille`).

## Filer

- `geokampen/index.html` siden. `geokampen/qr.js`, `score-updates.js` og `atlas.svg` brukes også av andre.
- `assets/geography/geokampen/app.js` skjermbildene, `okt.js` runden og serverkallene, `oppgaver.js` ett kort per øvelse, `moduler.js` navn, ikoner og utsnitt, `klode.js` globusen (uten WebGL2: `?utengl`), `tavle.js` resultatlista, `felles.js` småting, `spor.js` kjennetegn på oppgavene, `stil.css`.
- `services/geography-scores/geokamp-motor.mjs` lager og retter oppgavene. Serveren og nettleseren bruker samme fil. `motor.js` er den pakkede utgaven og skal ikke redigeres.
- `geokamp-ovenfra.mjs` stedene i Sett ovenfra, `geokamp-gate.mjs` nivåene i Street View, `geokamp-steder.mjs` alternativene i Kjente steder, `geokamp-tall.mjs` tallene i Gjett tallet.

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
- Siden spør `GET /monster/evner`. Svarer serveren `not_found`, er den eldre. Da får hele verden, blandet nivå og de ti gamle øvelsene resultatliste som før. Andre valg kan deles som lenke uten resultatliste, eller forenkles i dialogen. `utsnitt` i svaret sier hvilke øvelser som har hintet, og `sett` at serveren tar imot historikken. Mangler de, skjules hintknappen i felles quizer og historikken sendes ikke.

## Nye steder i Sett ovenfra

Én linje per sted: navn, bredde, lengde, bredden på første utsnitt i km, nivå, område, type og én setning til fasiten. Se på stedet i spillet før det legges til: Bildet skal være skyfritt og stedet til å kjenne igjen uten navn. Svaralternativene er av samme type, og helst fra samme område.

## Tester

`node --test tests/geokampen-ny.mjs` (motor og server), `tests/monsterquiz.mjs` (gamle koder), `tests/geokampen-updates.mjs`, `tests/geokampen-kart.mjs`.
