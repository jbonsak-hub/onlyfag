# JB, statistikk og MapWiz på OnlyFag

Cloudflare Worker på `onlyfag.no/jb*` og `onlyfag.no/stat*` med separat D1-database i EU. GitHub Pages publiserer måleskriptet. Worker må publiseres separat. Passordet er en kryptert Worker-hemmelighet med navnet `STAT_PASSWORD`. Uten den er tjenesten stengt.

Kjør fra `services/stat` med Node 24 og Wrangler 4.

```sh
node build.cjs
node test.mjs
wrangler deploy
```

Ved bytte av passord brukes `wrangler secret put STAT_PASSWORD`. Innloggede økter ugyldiggjøres når passordet endres. Ingen produksjonshemmeligheter skal lagres i Git. Sidemalene inneholder ingen besøksdata.

## Innlogging og nivåer

Innlogging på `/jb` gir åtte timers tilgang til arbeidsmenyen, `/stat` og `/jb/mapwiz`. Jobb og lærerinnlogging har egne tilgangskrav. Bygg med hele repoet tilgjengelig. Bygget setter en egen CSP for hvert dokument og leser standardnivåene fra `assets/geography/mapwiz-levels.json`.

Nivåene ligger i den eksisterende D1-databasen `onlyfag-stat` med bindingen `DB`. Før første publisering av versjon 6 brukes de 1093 lagrede nivåene fra `mapwiz_settings_v5`, eventuelt de 992 lagrede nivåene fra `mapwiz_settings_v4`, eventuelt de 842 fra `mapwiz_settings`. Nye oppgaver får standardnivåene fra fila. Kun publisering oppretter tabellen `mapwiz_settings_v6` og lagrer hele fordelingen med økt revisjon. De eldre tabellene står urørt. Spiltjenesten leser den offentlige fordelingen via HTTP uten tilgang til statistikkdatabasen.

Alle kan lese `GET /jb/levels?v=6` og `GET /stat/mapwiz-levels?v=6`. Sistnevnte godtar bare GET. Svaret inneholder en revisjon og ett siffer per ID i rekkefølgen i standardfila. Med `v=5` får eldre klienter de første 1093 sifrene, med `v=4` de første 992 sifrene, uten versjon får de 842. Kun `POST /jb/levels?v=6` kan lagre. Det krever samme opphav, gyldig økt og JSON med feltene `revision` og `values`. Utdatert revisjon gir 409 og gjeldende versjon. Hvert nivå må ha minst 14 mål i de aktuelle stedskategoriene, ellers blir svaret 422. Hold ID-rekkefølgen fast. Endres den, må den lagrede fordelingen migreres samtidig.

Filteret `/jb/mapwiz?filter=new` viser de 31 nye rekordene og kuriositetene med søkbar fasit. `?filter=themes` viser de 101 forrige temaoppgavene. `?filter=previous` viser forrige tillegg med 130 steder og 20 flagg. `?filter=states` viser USAs delstater. Filtrene bevares ved innlogging. Redigering gjenoppretter også lokale utkast fra versjon 3, 4 og 5. En tidligere eksport med 842, 992 eller 1093 oppgaver kan importeres uten å endre nivåene til de nye oppgavene.

## Telling

- Fagvalg kommer fra den synlige hovedkategorien og fra selvstendige adresser. Bare dokumentet øverst i nettleseren telles. Oppdater katalogen og `assets/usage.js` når menyen endres.
- Samme besøk fortsetter fram til det har gått 30 minutter uten målt aktivitet. En quiz telles som spilt ved første registrerte spillaktivitet per quiz per dokument. Separate spillrunder kan inngå i samme åpning.
- Et besøksanslag lages med en privat HMAC-nøkkel og kombinasjonen av IP og nettleser. Skolenett kan gi undertelling. Adresser, full nettleserstreng, henvisende nettadresse, søkestreng, navn, svar, spillkoder og elevopplysninger skrives ikke til statistikkdatabasen. Respekterer DNT og GPC. Land og region er nettverksanslag fra Cloudflare.
- Råhendelser med pseudonyme nøkler brukes i inntil 90 kalenderdager, deretter ryddes det daglig. Bare aggregerte tall returneres fra lesetjenesten. Lærerverktøy, prøver, retting og statistikkvisning faller utenfor målingen.
- Begynnelsen på måleperioden loggføres ved første initialisering. Tidligere trafikktall og HTTP-forespørsler i Cloudflare ligger utenfor disse målingene.
