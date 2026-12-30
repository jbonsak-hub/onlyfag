# Globale geografiresultater

Cloudflare Worker `onlyfag-geography-scores` bruker den separate D1-databasen med samme navn. Nettstedet fortsetter på GitHub Pages. Ingen prøvedatabase, elevkonto eller tilgangsbeskyttelse endres.

## Spill og rangering

Alle nye klikkartrunder bruker `scoring: "attempts-v1"`: grønn ved riktig på
første forsøk (100 poeng), gul på andre (75), oransje på tredje (50), og rød
etter tre feil (0). Tidsbruk påvirker ikke farge eller poeng. Samlet rundetid
registreres fortsatt og brukes til å skille like poengsummer. Klienten viser
hint først etter tre feil.

Den nye scoringsmarkøren lagres i sesjonen, men inngår **ikke** i den normale
resultatlistens identitet. Alle eksisterende topp 10-resultater forblir på de
samme listene; ingen rader slettes, flyttes eller omskrives. Bufrede sider og
allerede aktive sesjoner uten markøren fortsetter med sine opprinnelige
regler for tid og feil. Dette lar også en gammel runde fullføres etter utrulling.

Landkart kan i tillegg sende `mode: "flags"` for å vise flagget uten navnet.
Denne modusen har en egen liste per verdensdel og endrer ingen normal liste.
Fysiske kart og andre karttyper godtar ikke flaggmodusen. Oppdater Worker før
nettsiden; endringen trenger ingen databaseskjemaendring eller migrering.


- MapWiz: topp 10 for fullførte runder med ti spørsmål, egen liste per nivåvalg (`difficulties`: én eller flere av `easy`, `medium`, `hard`). Serveren fordeler spørsmålene jevnt mellom valgte nivåer. Nye klienter sender `map: "world"` og bruker verdensformelen for alle oppgaver, også norske steder. `map` godtar bare `"world"` og er bare gyldig for MapWiz; feltet holdes utenfor topplistenøkkelen slik at nivålistene beholdes. Bufrede klienter og pågående økter uten `map` bruker fortsatt sine opprinnelige kartspesifikke poengregler. Tidligere klienters kategorivalg (`categories`) og topplister støttes fortsatt. Et spill velger enten nivåer eller kategorier. Versjon 6 har 1124 aktive mål, inkludert 132 temaspørsmål. Tidligere resultater beholdes.
- Flagg, Hovedsteder og Flagg+Hovedstad: topp 10, egen liste per område og retning. Runde avsluttes ved første feil eller når alle oppgavene er løst.
- Kjente steder: topp 10 for «på rad», egen liste per retning. Varianten med 20 spørsmål forblir lokal uten ny konkurranseregel.
- Statle: topp 10 etter fullførte 50 stater. Serveren tildeler 100/75/50/0 poeng etter grønn/gul/oransje/rød kategori, maksimalt 5000. Feil, tidsbruk og hopp over kontrolleres; ufullførte runder kan ikke publiseres.
- Norske fylker: egen topp 10 etter fullførte 15 fylker, med samme regler som Statle og maksimalt 1500 poeng. Norsk og engelsk deler listen. Krever oppdatert Worker ved publisering; ingen databaseendring eller migrering er nødvendig.
- Kart, verdensdeler: én topp 10 per verdensdel etter at alle målene i kartet er besvart. De seks kartene omfatter til sammen 197 land uten gjentakelser og tre uttrykkelig merkede territorier: Fransk Guyana (fransk), Ny-Caledonia (fransk) og Vest-Sahara (omstridt). Samme poengregler som Statle, med maksimalt 100 poeng per mål. Fylker-valget i Kart bruker fylkenes eksisterende liste; USA-valget lenker til Statle og beholder listen der. Norsk og engelsk deler hver liste. Krever oppdatert Worker ved publisering, uten databaseendring.
- Kart, elver/fjellkjeder/vannområder: samme regler som Statle, med 100/75/50/0 poeng etter antall forsøk, ubegrenset antall rettingsforsøk og 0 for hopp over. Alle mål må fullføres. Egen liste per kart og valgt kombinasjon av vannkategorier.
- Kommuner: én topp 10 per fylkeskart, med `game: "kommuner"` og fylkets tosifrede `county`, for eksempel `"39"` for Vestfold. Det reduserte «Oslo og omegn»-kartet bruker `county: "03", variant: "oslo-surroundings-v3"` og en egen ny liste for 31 kommuner, med maksimalt 3100 poeng. Målene hentes fra gjeldende `index-v3.json` / `county-03-v3.json`. Serveren bruker nøyaktig de samme navnene som kartet; alle kommunene i valgt kart må fullføres. De andre fjorten fylkeskartene beholder målsett og resultatidentitet uten `variant`.
- Bufrede kommunevelgere bruker fortsatt den bevarte `index.json` og `county-03.json` med alle 54 gamle mål. Oslo-runder uten `variant` beholder den opprinnelige listen (`v1:{"game":"kommuner","county":"03"}`) og de 54 navnene i `legacy-oslo-surroundings-54-targets.json`, inkludert Sør-Odal og Kongsvinger. Allerede aktive 54-runder kan svare, fullføre og publisere på sin eksisterende liste etter oppdateringen. De gamle resultatene flyttes eller slettes ikke. Andre varianter, og `variant` på andre fylker, avvises.
- Oslo: egen topp 10 med `game: "bydeler", variant: "oslo-areas-v5"` for kartets 43 gjeldende land-, skog-, innsjø- og øyområder. Alle mål er polygoner; punktmarkører brukes ikke. Antall oppgaver og maksimal poengsum hentes fra `oslo.json`: 100/75/50/0-reglene gir maksimalt 100 poeng per mål (4300 for denne utgaven). Norsk og engelsk deler listen, som holdes adskilt fra alle fire historiske Oslo-varianter og andre quizer.
- Bufrede Oslo-sider og aktive eldre runder uten `variant` beholder de 16 tidligere målene og den opprinnelige listen med maksimalt 1600 poeng. Navnene er fastlåst i `legacy-oslo-targets.json`.
- Den tidligere utvidelsen med `variant: "oslo-28"` beholder nøyaktig sine 28 mål og sin eksisterende liste med maksimalt 2800 poeng. Navnene i `legacy-oslo-28-targets.json` kommer fra den publiserte, uforanderlige filen `oslo-00fc86a8a4bf.json`, ikke fra den nye arbeidsfilen.
- Polygonutgaven med `variant: "oslo-areas-v3"` beholder alle sine 57 mål og sin egen eksisterende liste med maksimalt 5700 poeng. Navnene i `legacy-oslo-57-targets.json` er fastlåst fra den publiserte, uforanderlige filen `oslo-fa9842cf0c7a.json`. Nye v3-runder fra bufrede sider og allerede aktive v3-runder bruker dette gamle målsettet, også når et mål er fjernet fra det gjeldende kartet.
- Den forenklede utgaven med `variant: "oslo-areas-v4"` beholder alle sine 35 mål og sin eksisterende liste med maksimalt 3500 poeng. Navnene i `legacy-oslo-35-targets.json` beholder navn og rekkefølge fra den publiserte, uforanderlige filen `oslo-8350eadb74db.json`. Aktive v4-runder kan fortsatt svare «Østre Bærum», selv om det gjeldende v5-kartet i stedet bruker egne postområder.
- Alle fem Oslo-varianter har separate resultatidentiteter. De fire historiske variantene kan fortsatt svare, fullføre og publisere aktive runder. Ingen resultater slettes eller migreres. Ukjente varianter avvises.
- Finn land: topp 10 per geografisk område. Serveren kontrollerer land, gjentakelser, hint og tidsbonus.

Kart bruker disse separate listevalgene:

| Kart | API-region | Mål | Maks poeng |
| --- | --- | ---: | ---: |
| Europa | `europe` | 47 | 4700 |
| Asia | `asia` | 47 | 4700 |
| Nord- og Mellom-Amerika | `northAmerica` | 23 | 2300 |
| Sør-Amerika | `southAmerica` | 13 | 1300 |
| Afrika | `africa` | 55 | 5500 |
| Oseania | `oceania` | 15 | 1500 |

De tre fysiske kartene bruker `game: "kart"` og `region: "rivers"`,
`"mountains"` eller `"lakes"`. Det finnes ikke lenger egne spillmåter.
Vannkartet tar `categories`, en normalisert liste av `"lakes"`, `"seas"` og
`"gulfsStraits"`; standard er bare `["lakes"]`. Tomme/ukjente kategorier avvises.
Serveren tildeler og godtar bare mål fra valget. Norsk og engelsk deler liste,
og kategoriorden påvirker ikke listeidentiteten. Gamle verdensdelslister beholdes.

| Fysisk kart | Mål | Maks poeng |
| --- | ---: | ---: |
| Verdens elver | 41 | 4100 |
| Fjellkjeder og høyland | 34 | 3400 |
| Innsjøer | 33 | 3300 |
| Hav og sjøområder | 44 | 4400 |
| Bukter og stred | 29 | 2900 |

Oppdatert Worker må publiseres sammen med nettsiden. Det kreves ingen ny
D1-tabell eller migrering. Havkartets forenklede inndeling og innlemmede navn er dokumentert i `docs/marine-coverage.md`.

Kartgruppene følger nettstedets eksisterende quizområder. Armenia, Aserbajdsjan og Georgia er lagt til Asia slik at alle 197 land er med. Russland, Tyrkia og Kypros ligger i Europa. Serverens mål er hentet fra de samme kartfilene som klienten, og byggeprosessen avviser manglende land eller gjentakelser. Territoriene er egne Kart-mål med metadata i kontinentkartene; de endrer ikke landkatalogen i Finn land eller andre spill. De fysiske kartene hentes fra `physical-maps/world-water.json` og `physical-maps/mountain-europe.json`.

Norsk og engelsk deler resultatliste. Språket styrer spørsmål og knapper. Når et fullført resultat kvalifiserer til topp 10, åpnes kallenavnvinduet automatisk. Brukeren velger fortsatt selv om resultatet skal publiseres. Vinduet viser bare «Du er på topp 10!», kallenavn og lagreknapp. En åpen resultatliste oppdateres hvert femte sekund og når fanen blir synlig igjen. Oppdateringen stopper når listen lukkes eller fanen skjules.

Tid er servermålt og inkluderer nettverksforsinkelse. Ved like poeng rangeres kortere tid foran. Gamle lokale resultater lastes ikke opp; de beholdes i nettleserlagringen, men har ingen knapp i nettlistene. Worldle, Tradle og de andre spillene uten slike resultatlister får ingen nye rangeringer i denne endringen.

## Kontroll og begrensninger

Serveren oppretter runder og kontrollerer hvert svar/klikk. Oppgavene forhåndshentes. Spillet viser lokal tilbakemelding straks, mens en ordnet kø sender svar til serveren. Sluttskjermen venter på kontrollen før et resultat kan publiseres. Ved feil i køen blir runden ikke rangert på nett; klientpoeng stoles aldri på. Nettleseren kan ikke sende inn et fritt valgt poengtall. Tilfeldige sesjonstoken finnes bare i nettleserens minne; databasen lagrer SHA-256-hash. Fullførte runder kan publiseres én gang. Revisjonskontroll hindrer parallelle svar i å telle dobbelt, og identiske forespørsler kan gjentas ved nettverksfeil.

Dette er en åpen spilltjeneste uten brukerinnlogging. Kallenavn verifiserer ikke identitet. Offentlige geografidata og automatiserte oppslag gjør tjenesten uegnet som manipulasjonssikker konkurranse med premier eller vurdering av elever. Origin-kontroll og forespørselsgrenser reduserer misbruk, men erstatter ikke identitetskontroll eller botvern. Turnstile er ikke aktivert.

Det er 120 nye runder per ti minutter og 2400 API-kall per minutt per offentlig nettverksadresse, slik at en skoleklasse kan dele samme adresse. Begrensningsnøkler er saltede hasher, ikke rå IP-adresser. Utgåtte nøkler og sesjoner slettes hver time. Sesjoner utløper etter to timer og blir normalt slettet innen tre timer; de inneholder midlertidig spilltilstand. Publiserte kallenavn, poeng, tid og spillvariant lagres til de slettes av eieren. Det finnes ingen e-post-/elevregistrering.

Ingen spilldata, kallenavn eller token sendes til Web Analytics. API-et har ingen applikasjonslogging av forespørsler eller svar. Cloudflare behandler nettverkstrafikken som leverandør. Kontoautentisering og serverhemmeligheter finnes ikke i repoet.

## Oppdatering og tester

1. `node scripts/build-geography-score-data.cjs` bygger serverens offentlige referansedata fra eksisterende geografikilder. `--check` verifiserer at de er oppdatert. Øk regelversjonen ved endringer som gjør resultater usammenlignbare.
2. `node --test tests/geography-score-api.mjs` tester reglene og API-et mot en isolert SQLite-database (Node 24).
3. `node tests/geography-online-browser.cjs` tester spill, to nettlesere, språk, mobil, lokale lister og offline-fallback mot en isolert database. Krever Playwright og eventuell `BROWSER_EXECUTABLE`.
   `node tests/kart-online.cjs` tester komplette kontinent-/fylkesrunder, separate kartlister, automatisk kallenavnvindu og bytte av kart mens en nettøkt opprettes.
4. `node scripts/build-quiz-language.cjs` og `node scripts/build-geography-quiz-assets.cjs` versjonerer nettleserressursene.
5. `wrangler deploy --config services/geography-scores/wrangler.jsonc` publiserer Worker. `wrangler d1 execute onlyfag-geography-scores --remote --file services/geography-scores/schema.sql --config services/geography-scores/wrangler.jsonc` oppretter tabeller ved førstegangsoppsett.

Wrangler 4.151.3 ble brukt ved oppsett. `RATE_SECRET` opprettes som en Worker-secret, aldri som en variabel i nettleseren. API-adressen i `assets/geography/score-service.js` er offentlig. Hvis API-et svikter, vises beskjed og runden fortsetter lokalt uten å sende inn en uverifisert score. Ved lagringsfeil på sluttskjermen kan brukeren prøve igjen innen sesjonen utløper.

For fylker og Kart skal referansedata bygges og Worker publiseres før de nye nettlistene brukes på nettstedet. Denne utvidelsen krever verken endring av databaseskjemaet eller en migrering; eksisterende Statle-, fylkes- og andre resultater beholder listeidentiteten sin. Det er ikke nødvendig å kjøre `schema.sql` på nytt.

Det samme gjelder nye kommune- og bydelslister, inkludert det gjeldende Oslo-kartet (`oslo-areas-v5`). Denne utgaven krever ingen ny tabell eller databasemigrering; de historiske 16-/28-/57-/35-målslistene og aktive rundene beholdes. Det reduserte «Oslo og omegn»-kartet (`oslo-surroundings-v3`) krever heller ingen migrering: gamle 54- og 30-målsrunder og resultater bruker sin opprinnelige liste, mens den nye utgaven får egen variant. Kjør `node scripts/build-geography-score-data.cjs`, `node --test tests/geography-score-api.mjs` og `BROWSER_EXECUTABLE=/usr/bin/chromium node tests/local-maps-online.cjs`, og publiser deretter Worker med kommandoen ovenfor. Det ligger ingen automatisk Worker-utrulling i repoet. GitHub Pages-publisering av HTML/JavaScript oppdaterer ikke Worker. Uten oppdatert Worker avviser API-et de nye spillkonfigurasjonene, klienten gir beskjed om manglende nettrangering og lar runden fortsette lokalt. Den hevder aldri at et uverifisert resultat er lagret.

Databasesletting/moderering utføres av kontoeieren i D1, med betingelser for den aktuelle resultat-ID-en. Ingen offentlig slette- eller administrasjons-API er tilgjengelig.

Ved oppgradering fra språkdelte lister kjøres `migrations/0001-shared-language-rankings.sql` mot den separate geografi-databasen etter Worker-deploy. Migreringen beholder alle poeng, kallenavn, tider og aktive runder; bare listeinndelingen endres. Den kan kjøres flere ganger.

Innsjøer og hav er egne Kart-valg. Innsjøer bruker fortsatt region=lakes med standardkategorien lakes. Hav bruker region=seas, med kategoriene seas/gulfsStraits. Eldre kombinasjoner av region=lakes beholdes i API-et for kompatibilitet med publiserte klienter. Kontinentvis øving i elver/fjell/innsjøer sender ingen API-kall og gir ingen rangering.

Kommunevarianten `oslo-surroundings-v2` beholder sitt frosne 30-målssett og sin opprinnelige liste. Gjeldende v3 legger bare Ringerike til dette utvalget.

## Revised river map:41 questions

The current river map sends `{game:"kart",region:"rivers",variant:"rivers-v2"}`
(and `scoring:"attempts-v1"`). Its forty-one-target pool is `kartRiversV2` in the
server catalogue and comes from `physical-maps/world-water-v2.json`. Lena,
Ob, Orange and Senegal remain included. The approved ten names are removed:
Glomma, Ohio, Uruguay, Paraguay, Don, Elbe, Loire, Limpopo, Mackenzie and Jenisej.
Irrawaddy and Jordan are added as new quiz targets. MapWiz's river pool is unchanged.

The original `physical-maps/world-water.json` is frozen byte-for-byte for cached
clients. A Kart river configuration without a variant still uses its original
49 targets, score board and active-session validation. The new forty-one-target
variant has a separate, language-shared board, so records from different round
lengths are not compared. Existing49 results and serialized sessions are neither
deleted nor migrated. The data builder checks the old file checksum and the
exact approved removal and addition sets before emitting the catalogue.

The current frontend only offers the 41-river top ten. It does not expose the
former 49-river board through a selection control. The legacy backend contract
remains for cached clients; this interface change neither deletes database
records nor changes the current board identity.

For future reductions of quiz target pools, ask the user how existing results
should be handled before implementing a ranking policy. Do not automatically
add historical-board controls, migrate results, or delete them.

Build `world-water-v2.json` and `data.json`, run the API/browser checks, then
publish the compatible Worker before the frontend. No D1 schema change or
migration is required; do not rerun `schema.sql` for this release.

## Country representation in the capital quiz

The capital quiz accepts `countryDisplay: "both" | "name" | "flag"` for either
question direction. Omitted or explicit `both` keeps the original capital
configuration and board. Name-only play uses a separate board. Flag-only play
shares the corresponding historical `flagcapital` board, including its region
and direction, without moving or deleting records. The standalone flag/capital
page now redirects to the capital quiz; legacy API clients and active sessions
remain supported. Deploy the Worker before publishing the new frontend.

## JB place catalog and difficulty levels

The 1124 ordered IDs in `assets/geography/mapwiz-levels.json` form the fixed
baseline. Do not reorder them. The public GET routes `/jb/levels?v=7` and
`/stat/mapwiz-levels?v=7` return the same revision, one digit per slot
(0 Normal, 1 Vanskelig, 2 Hjerterå) and a sparse set of edited and new places.
A null edit retires a slot. `place-store.js` removes retired places and builds
the same catalog in the browser and Workers. Only new rounds use new revisions.
No rebuild is needed when editing a place in JB.

The first 842 IDs are shared with v3, the first 992 with v4 and the first
1093 with v5. Keep these prefixes intact. MapWiz v6 appends 31 records
and geography questions across all three levels.
Look up the answer, category label and site in `seed.themes[id]`. The
initial level comes from `seed.values`, including for record clues. A draw
prefers a theme roughly one time in five when the selected level permits it.
Place names and nearby coordinates are checked to avoid repeated solutions.
Kjente steder and Jeopardy use the same live IDs. Theme clues use the place
represented by the pin as their answer. A named site may have several clues,
but a round selects only one. Kjente steder includes every capital and skips
flags and map-only instructions. Its study list uses the same filter.
Geokampen codes starting with M omit all targets outside the old map crop. On the flat map the South
Pole spans the bottom edge.

Publish the settings Worker before the scores Worker so the latest level
edits are available when new games start. The scores Worker preserves active
sessions and accepts earlier client versions with their original target IDs.

MapWiz and Quizlab use the current levels via `mapwiz-live.mjs`. Geokampen
takes one snapshot when a code is created. Kjente steder uses the same
`jb-places.js` rules for its local and scored rounds. The extra dictionaries
supply descriptions, translations and distractor groups. The available names
come from the shared IDs. A theme may provide `place`, `clue` and `clueEn`
in the catalog itself. Otherwise `jb-descriptions.js` supplies bilingual text
by question number and capital name. A new theme can also use its explanation
when this is a standalone clue. Older cached clients can still use their original
IDs and scoreboards. The globus quiz derives its coordinate and description
snapshot with `node scripts/build-globe-quiz-targets.cjs` and uses the live
levels at the start of every round.

Jeopardy uses JB for locations, flags and capitals. For a typical column the
first two clues use Normal, the middle clue alternates randomly between Normal
and Vanskelig, and 400 uses Vanskelig. One third of the 500 slots use Hjerterå,
distributed across the board. The rest use Vanskelig. Sparse categories fall
back to available levels. All Jeopardy clues are open-ended.

New clients send `map: "world"` and use the world map and 90 km/1800 km formula
for every target. The world map covers the polar answers too. Omitted `map`
retains the previous category-specific scoring for cached clients. The map marker
is excluded from board identity so existing level scores remain visible. Each
normalized difficulty combination has its own language-independent board,
separate from every historical category board. No database migration is needed.
