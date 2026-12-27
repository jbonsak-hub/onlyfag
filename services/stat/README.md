# JB, statistikk og MapWiz på OnlyFag

Cloudflare Worker på `onlyfag.no/jb*` og `onlyfag.no/stat*` med separat D1-database i EU. GitHub Pages publiserer måleskriptet. Worker må publiseres separat. Passordet er en kryptert Worker-hemmelighet med navnet `STAT_PASSWORD`. Uten den er tjenesten stengt.

Kjør fra `services/stat` med Node 24 og Wrangler 4.

```sh
node build.cjs
node test.mjs
wrangler deploy
```

Ved bytte av passord brukes `wrangler secret put STAT_PASSWORD`. Innloggede økter ugyldiggjøres når passordet endres. Ingen produksjonshemmeligheter skal lagres i Git. Sidemalene inneholder ingen besøksdata.

## Innlogging og Steder

Innlogging på `/jb` gir åtte timers tilgang til arbeidsmenyen, `/stat`, `/jb/mapwiz` og `/jb/globus`. Jobb og lærerinnlogging har egne tilgangskrav. Bygg med hele repoet tilgjengelig. Bygget setter en egen CSP for hvert dokument og leser standardnivåene fra `assets/geography/mapwiz-levels.json`.

Steder i `/jb/mapwiz` bruker D1-bindingen `DB`. De første 1124 plassene i registeret følger rekkefølgen i `mapwiz-levels.json`. Behold denne rekkefølgen. Før første publisering brukes de nyeste lagrede nivåene i v6 eller en tidligere versjon, supplert med fem trippelgrenser fra `place-store.js`. Publisering oppretter `mapwiz_settings_v7` ved behov. Eldre tabeller beholdes.

`GET /jb/levels?v=7` og `GET /stat/mapwiz-levels?v=7` gir samme offentlige data. `values` inneholder ett nivåsiffer per plass, og `edits` inneholder endrede og nye oppføringer med stabile plassnumre. En slettet oppføring markeres med `null`. Spillene hopper over slettede plasser når de bygger en ny runde. Eldre klienter kan fremdeles lese nivåene for sin versjon.

`POST /jb/levels?v=7` krever samme opphav, gyldig økt og JSON med `revision`, `values` og `edits`. Publisering kontrollerer koordinater, tekst, duplikater og nivåfordeling. Utdatert revisjon gir 409 og gjeldende register. Behold minst 14 kartmål per nivå til Geokampen.

`?filter=new` viser trippelgrensene og nye steder. `?filter=themes` viser de tidligere temaoppgavene, `?filter=previous` det tidligere tillegget med steder og flagg og `?filter=states` USAs delstater. Utkast lagres lokalt fram til publisering.

## Globus

Åpne `/jb/globus` for å justere kartet på geografiforsiden. Det offentlige endepunktet `GET /jb/globus-data` gir `revision` og seks prosentverdier i `values`. Rekkefølgen er fjellskygge, høydefarger, dybdefarger, havbunn, fargemetning og fjellstruktur.

`POST /jb/globus-data` krever samme opphav, en gyldig JB-økt og JSON med gjeldende revisjon og seks heltall fra 0 til 150. Fargemetning kan gå opp til 200. Første lagring oppretter den separate tabellen `globe_settings` i samme D1-database. En eldre revisjon gir HTTP 409 med de nyeste verdiene.

## Telling

- Fagvalg kommer fra den synlige hovedkategorien og fra selvstendige adresser. Bare dokumentet øverst i nettleseren telles. Oppdater katalogen og `assets/usage.js` når menyen endres.
- Samme besøk fortsetter fram til det har gått 30 minutter uten målt aktivitet.
- Globusquizen på geografiforsiden (`globusquiz`) teller hver ny runde som én `play`, også ved øving og med landegrenser. Neste spørsmål og filterbytter i samme runde gir ingen ny start. Tallet vises for valgt periode under Geografiquizer og er inkludert i «Spilt». I CSV står rundestartene i «Spilt» med tomme felt for sidevisninger og åpninger, siden globusquizen er en del av forsiden.
- Andre quizer telles som spilt ved første registrerte spillaktivitet per quiz per dokument. Separate spillrunder kan inngå i samme åpning.
- Et besøksanslag lages med en privat HMAC-nøkkel og kombinasjonen av IP og nettleser. Skolenett kan gi undertelling. Adresser, full nettleserstreng, henvisende nettadresse, søkestreng, navn, svar, spillkoder og elevopplysninger skrives ikke til statistikkdatabasen. Respekterer DNT og GPC. Land og region er nettverksanslag fra Cloudflare.
- Råhendelser med pseudonyme nøkler brukes i inntil 90 kalenderdager, deretter ryddes det daglig. Bare aggregerte tall returneres fra lesetjenesten. Lærerverktøy, prøver, retting og statistikkvisning faller utenfor målingen.
- Begynnelsen på måleperioden loggføres ved første initialisering. Tidligere trafikktall og HTTP-forespørsler i Cloudflare ligger utenfor disse målingene.
