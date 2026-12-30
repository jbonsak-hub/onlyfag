# Kjemi: oppgavebanken

Kjemimodulen i `naturfag.html` er en ren oppgavebank. Elevene mengdetrener mønstre i reaksjoner, formler og periodesystemet. Den skal ikke innføre nytt stoff og ikke pakke kjemien inn i historier fra hverdagen.

30. desember 2026 fikk den 117 nye oppgavetyper ved siden av de opprinnelige. De opprinnelige ligger fortsatt i `naturfag.html` og trekkes i omtrent én av fem oppgaver.

## Filer i `naturfag/kjemi/`

| Fil | Oppgave |
|---|---|
| `index.js` | Kobler de nye typene til `newAtom`, `newIonSalt` og de andre generatorene på siden. Bestemmer hvor stor andel de opprinnelige får |
| `mix.js` | Velger neste type. En type hviler i inntil tre trekk, typer med lik utforming (`look`) får lavere vekt rett etter hverandre, og samme oppgave hviler i minst ti trekk der utvalget er stort nok |
| `forms.js` | Svarformene: `choice`, `multi`, `place` (brikker), `numbers`, `table` (klikk i periodesystemet) og `custom` |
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

- `node --test tests/kjemi-oppgaver.mjs`: trekker alle typene mange ganger og kontrollerer balansering, ladning og trender med egen kode.
- `node tests/kjemi-oppgaver.cjs`: blanding, svarformer, tastatur, dra, poeng, quiz og mobil i nettleser. `PART=phone` kjører én del.
