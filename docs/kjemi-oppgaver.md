# Kjemi: oppgavebanken

Kjemimodulen i `naturfag.html` er en ren oppgavebank. Elevene mengdetrener mønstre i reaksjoner, formler og periodesystemet. Den skal ikke innføre nytt stoff og ikke pakke kjemien inn i historier fra hverdagen.

30. desember 2026 fikk den nye oppgavetyper ved siden av de opprinnelige. Etter gjennomgangen 31. desember er det 122 nye typer. De opprinnelige ligger fortsatt i `naturfag.html` og trekkes i omtrent én av fem oppgaver.

## Hver oppgave skal kreve kjemi

Etter å ha prøvd omtrent tjue typer fant eieren flere som var for opplagte. Nivået i de opprinnelige oppgavene er målestokken. Noen kan være enklere, men det må være litt motstand. En type er for lett når eleven kan løse den ved å

- telle det som er tegnet, eller finne det svaralternativet som ser annerledes ut
- slå opp en plass i periodesystemet uten å bruke det til noe
- klikke til noe stopper. Byggeoppgaver har derfor ingen grense ved riktig svar
- sette sammen svaret av atomene som står i rad og kolonne. Gi alternativer med de samme atomene, eller la eleven skrive formelen
- bruke opp brikkene. Legg inn brikker som blir til overs (`loose`), når det trengs

Periodesystemet vises alltid helt, med innskuddsmetallene. Bruk `table()` i `figures.js`. På mobil er innskuddsmetallene smalere, så hovedgruppene er store nok til å trykke på.

## Filer i `naturfag/kjemi/`

| Fil | Oppgave |
|---|---|
| `index.js` | Kobler de nye typene til `newAtom`, `newIonSalt` og de andre generatorene på siden. Bestemmer hvor stor andel de opprinnelige får |
| `mix.js` | Velger neste type. En type hviler i inntil tre trekk, typer med lik utforming (`look`) får lavere vekt rett etter hverandre, og samme oppgave hviler i minst ti trekk der utvalget er stort nok |
| `forms.js` | Svarformene: `choice`, `multi`, `place` (brikker, også med noen til overs), `numbers`, `table` (klikk i periodesystemet) og `custom` |
| `figures.js` | Atomer, molekyler, strukturformler, ioner, gitter, glass, karbonformer og periodesystem som SVG |
| `data.js` | Grunnstoffer, ioner, molekyler og hjelpere for formler og balansering |
| `topics/*.js` | Oppgavetypene, delt etter tema |
| `home.js` | Bildene på kjemiens forside |

## Lage en ny type

En type er `{id, look, weight, quiz, make()}`. `make()` gir en ny oppgave hver gang, med `form`, `q`, `key`, svarene og `e` (forklaringen). `key` skal være lik for oppgaver som er tilnærmet like. `quiz: true` tar flervalgsoppgaver med i Kjemiquiz.

- Grunnstoffrutene er nøytrale til eleven har svart. Fargen for metall og ikke-metall avslører ellers svaret.
- Rangeringer etter størrelse og elektronegativitet må kunne avgjøres med trendene. `line()` i `topics/atoms.js` sørger for det.
- Første svar teller i prosenten. «Vis svar» teller som støttet øving, altså ikke riktig.
- Bytt versjonsmerket `?v=` i alle importene når en fil endres.

## Tester

- `node --test tests/kjemi-oppgaver.mjs`: trekker alle typene mange ganger og kontrollerer balansering, ladning, molekylformler, trender og at periodesystemet er helt, med egen kode.
- `node tests/kjemi-oppgaver.cjs`: blanding, svarformer, tastatur, dra, poeng, quiz og mobil i nettleser. `PART=phone` kjører én del.

## Se gjennom alle typene

`node scripts/build-chemistry-overview.mjs ut.html 2dc028e` lager én fil med alle typene, nummerert og sortert etter tema. Den virker uten nett. Med en versjon til slutt merkes typene som er nye eller endret siden den.
