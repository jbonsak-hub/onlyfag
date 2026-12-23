# Statistikk på OnlyFag

Cloudflare Worker på `onlyfag.no/stat` med separat D1-database i EU. GitHub Pages publiserer måleskriptet. Worker må publiseres separat. Passordet er en kryptert Worker-hemmelighet med navnet `STAT_PASSWORD`. Uten den er tjenesten stengt.

Kjør fra `services/stat` med Node 24 og Wrangler 4.

```sh
node build.cjs
node test.mjs
wrangler deploy
```

Ved bytte av passord brukes `wrangler secret put STAT_PASSWORD`. Innloggede økter ugyldiggjøres når passordet endres. Ingen produksjonshemmeligheter skal lagres i Git. De to sidemalene inneholder ingen besøksdata.

## Telling

- Fagvalg kommer fra den synlige hovedkategorien og fra selvstendige adresser. Bare dokumentet øverst i nettleseren telles. Oppdater katalogen og `assets/usage.js` når menyen endres.
- Samme besøk fortsetter fram til det har gått 30 minutter uten målt aktivitet. En quiz telles som spilt ved første registrerte spillaktivitet per quiz per dokument. Separate spillrunder kan inngå i samme åpning.
- Et besøksanslag lages med en privat HMAC-nøkkel og kombinasjonen av IP og nettleser. Skolenett kan gi undertelling. Adresser, full nettleserstreng, henvisende nettadresse, søkestreng, navn, svar, spillkoder og elevopplysninger skrives ikke til statistikkdatabasen. Respekterer DNT og GPC. Land og region er nettverksanslag fra Cloudflare.
- Råhendelser med pseudonyme nøkler brukes i inntil 90 kalenderdager, deretter ryddes det daglig. Bare aggregerte tall returneres fra lesetjenesten. Lærerverktøy, prøver, retting og statistikkvisning faller utenfor målingen.
- Begynnelsen på måleperioden loggføres ved første initialisering. Tidligere trafikktall og HTTP-forespørsler i Cloudflare ligger utenfor disse målingene.
