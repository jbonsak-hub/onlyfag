# Fagsamtale med kart (indre og ytre krefter)

`/geografi/fagsamtale.html` åpnes fra «Test deg selv» under Indre og Ytre krefter. Kortet lenker med `?tema=indre` eller `?tema=ytre`, og temaet blir stående til eleven selv bytter. Fagsamtale for Vær og klima ligger fortsatt i `geografi.html` (`kartoppgaver/fagsamtale.js` og `klimaoppgaver/steder.js`).

## Slik virker den

- Kartet fyller hele flaten, og spørsmålet ligger i et kort til venstre (nederst på mobil). Kartet kan alltid flyttes og zoomes.
- Hvert sted starter langt ute med stedet i en rød ramme og en kort innledning. «Zoom inn» gir én rolig flytur, og først da kommer spørsmålet. Fliser til målområdet hentes mens innledningen leses (`prime` i `tiles.js`).
- Spørsmålene som før var a, b, c kommer etter hverandre som egne steg. Prikkene øverst går tilbake til tidligere steg.
- Omtrent hver fjerde gang skal eleven selv finne et sted, for eksempel en subduksjonssone. Oppfølgingen velges etter hva eleven fant. Et feil klikk forklarer hva som finnes der.
- Et sted kommer ikke igjen før 45 andre er vist, og steder eleven har fått til, kommer sjeldnere. Lagret i nettleseren under `fagsamtale:`.
- «Åpne i Google Earth» kommer først etter svaret.

## Filer (`assets/geography/fagsamtale/`)

- `app.js`: kortet, valg av sted, tegning på kartet og stedslista. `kart.js`: bygger på `geokampen/klode.js` med terreng, plategrenser, piler, vulkaner og jordskjelv.
- `svar.js`: svartypene. `forklar` (stikkord å krysse av), `valg`, `klikk`, `tegn`, `rekke`, `par` og `anslag`.
- `indre.js`, `ytre.js`: faste steder. `finn.js`: finn-og-klikk, deltaer, vulkaner, jordskjelv, breer, fjordsjøer og elvesvinger, der spørsmålene trekkes på nytt hver gang.
- `mal.js`: korte skrivemåter. I flervalg står det riktige svaret først, eller `rett` peker på det.
- `figurer.js`: figurer. `fasit`-delen vises først etter svaret. `snitt:<sone>` tegnes av virkelige jordskjelv.
- `data/`: lages med skriptene i `scripts/fagsamtale/`. Kildene står bak i-knappen på siden.

## Kartet

- **Kombinert** (`k`) er standard: satellittbildet med samme relieff og farger som globusen på forsiden for geografi, og litt ekstra lys fra terrenget helt nær. **Terreng** (`t`) passer bedre for elver, vannskiller, havbunn og flatt land. **Satellitt** (`s`) er bildet uten relieff. Velg med `kart: 't'` på stedet eller spørsmålet.
- Satellittbildene er skarpe ned til 10 meter. På steder med et utsnitt på 80 km eller mindre hentes flybilder (Esri World Imagery) når eleven zoomer så nær at satellittbildet ikke holder, bare rundt stedet (`setClose` i `tiles.js`, `skarpt` i `kart.js`). Kreditering vises i kartet så lenge flybildene er framme. `grov: true` slår dem av der flybildet har snø eller skyer, eller mangler. Da stopper zoomen ved rundt 2,4 km.
- Felt og streker over små steder må tegnes etter et skarpt bilde. Skredet i Gjerdrum er avlest i Sentinel-2-bilder fra før og etter.

## Figurer

`tegninger.js` beskriver landskapsblokkene (høyde, farge og snitt som funksjoner), og `blokk.js` tegner dem i et lerret. `figurer.js` legger bokstaver og piler oppå. Figurer med trinn (tsunami, landheving, kroksjø, fjordsjø og kvikkleire) har knappene 1, 2, 3 og går gjennom trinnene av seg selv første gang. `fig` vises sammen med spørsmålet, `etter` først når svaret er vist. Bruk `etter` når figuren ville røpet svaret.

## Nytt sted

Legg det i `indre.js` eller `ytre.js` med `sted(tema, emne)(id, navn, land, [bredde, lengde], km, innledning, spørsmål)`. `km` er bredden på utsnittet, minst rundt 1. Se på stedet i Kombinert, Terreng og Satellitt før det legges ut: det spørsmålet handler om, må faktisk synes. Hvis det bare synes litt, legg på `tegn` (linje eller felt) eller en figur.

## Tester

```
node --test tests/fagsamtale-globus.mjs
NODE_PATH=$(npm root -g) node --test tests/fagsamtale-flyt.mjs
```

Den første kontrollerer innhold, koordinater og retting. Den andre åpner alle stedene i nettleseren og svarer riktig og galt på hvert spørsmål.
