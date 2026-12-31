# Fagsamtale med kart

`/geografi/fagsamtale.html` åpnes fra «Test deg selv» under Indre og Ytre krefter. Kortet lenker med `?tema=indre` eller `?tema=ytre`, og temaet blir stående til eleven selv bytter. Vær og klima har samme opplegg på `/geografi/fagsamtale-klima.html`, se nederst.

## Slik virker den

- Kartet fyller hele flaten, og spørsmålet ligger i et kort til venstre (nederst på mobil). Kartet kan alltid flyttes og zoomes.
- Hvert sted starter langt ute med stedet i en rød ramme og en kort innledning. «Zoom inn» gir én rolig flytur, og først da kommer spørsmålet. Fliser til målområdet hentes mens innledningen leses (`prime` i `tiles.js`).
- Spørsmålene som før var a, b, c kommer etter hverandre som egne steg. Prikkene øverst går tilbake til tidligere steg.
- Omtrent hver fjerde gang skal eleven selv finne et sted, for eksempel en subduksjonssone. Oppfølgingen velges etter hva eleven fant. Et feil klikk forklarer hva som finnes der.
- Et sted kommer ikke igjen før 45 andre er vist, og steder eleven har fått til, kommer sjeldnere. Lagret i nettleseren under `fagsamtale:`.
- «Åpne i Google Earth» kommer først etter svaret.

## Filer (`assets/geography/fagsamtale/`)

- `app.js`: felles motor. `start(oppsett)` får steder, tema, kart, figurer og kartlag. `krefter.js` er oppsettet for indre og ytre krefter, `klima/oppsett.js` for vær og klima. Endringer her gjelder begge sidene.
  Motoren har kortet, valg av sted, tegning på kartet og stedslista. `kart.js`: bygger på `geokampen/klode.js` med terreng, plategrenser, piler, vulkaner og jordskjelv.
- `svar.js`: svartypene. `forklar` (stikkord å krysse av), `valg`, `klikk`, `tegn`, `rekke`, `par` og `anslag`.
- `indre.js`, `ytre.js`: faste steder. `finn.js`: finn-og-klikk, deltaer, vulkaner, jordskjelv, breer, fjordsjøer og elvesvinger, der spørsmålene trekkes på nytt hver gang.
- En tegnet strek (`tegn`) vurderes av `vurderStrek` i `svar.js`: Den må ligge nær linja (`km`, omtrent 5 % av utsnittet), gå samme vei som linja og følge mer enn halvparten av den. `vei: 1` krever også at den er tegnet fra riktig ende, for eksempel for vind. `vei: 2` ser bare på retningen.
- Et klikk (`klikk`) skal bare godtas der svaret faktisk er. Sett `km` eller `nar` så feil side av et fjell eller en kyst faller utenfor, og se på området i kartet før oppgaven legges ut. `er` på en sone og `bare` på et felt er egne tilleggskrav. Avstander regnes riktig over datolinja.
- `mal.js`: korte skrivemåter. I flervalg står det riktige svaret først, eller `rett` peker på det.
- `figurer.js`: figurer. `fasit`-delen vises først etter svaret. `snitt:<sone>` tegnes av virkelige jordskjelv.
- `data/`: lages med skriptene i `scripts/fagsamtale/`. Kildene står bak i-knappen på siden.

## Kartet

- **Kombinert** (`k`) er standard: satellittbildet med samme relieff og farger som globusen på forsiden for geografi, og litt ekstra lys fra terrenget helt nær. **Terreng** (`t`) passer bedre for elver, vannskiller, havbunn og flatt land. **Satellitt** (`s`) er bildet uten relieff. Velg med `kart: 't'` på stedet eller spørsmålet.
- Satellittbildene er skarpe ned til 10 meter. På steder med et utsnitt på 80 km eller mindre hentes flybilder (Esri World Imagery) når eleven zoomer så nær at satellittbildet ikke holder, bare rundt stedet (`setClose` i `tiles.js`, `skarpt` i `kart.js`). Kreditering vises i kartet så lenge flybildene er framme. `grov: true` slår dem av der flybildet har snø eller skyer, eller mangler. Da stopper zoomen ved rundt 2,4 km.
- Felt og streker over små steder må tegnes etter et skarpt bilde. Skredet i Gjerdrum er avlest i Sentinel-2-bilder fra før og etter.

## Figurer

Forklarende figurer og animasjoner kommer etter at eleven har prøvd seg på en forklaring. Bruk `etter:` for dem og `fig:` bare for figurer eleven skal lese av, som et klimadiagram eller et snitt med jordskjelv. Testene stopper en `fig:` som forklarer svaret i indre og ytre krefter. En figur etter svaret ligger over kartet ved siden av kortet (over det på mobil) og kan legges ned.

Ord som ikke står i begrepslista, blir forklart og aldri spurt etter. Kaldera er et eksempel: Eleven får vite at et så stort hull kalles en kaldera, og forklarer hvordan det ble til. Vær også på vakt mot direkte oversettelser. «Roaring forties» viser til den førtiende breddegraden, og heter «de brave vestenvinder» på norsk.

`tegninger.js` beskriver landskapsblokkene (høyde, farge og snitt som funksjoner), og `blokk.js` tegner dem i et lerret. `figurer.js` legger bokstaver og piler oppå. Figurer med trinn (tsunami, landheving, kroksjø, fjordsjø og kvikkleire) har knappene 1, 2, 3 og går gjennom trinnene av seg selv første gang. `fig` vises sammen med spørsmålet, `etter` først når svaret er vist. Bruk `etter` når figuren ville røpet svaret.

## Nytt sted

Legg det i `indre.js` eller `ytre.js` med `sted(tema, emne)(id, navn, land, [bredde, lengde], km, innledning, spørsmål)`. `km` er bredden på utsnittet, minst rundt 1. Se på stedet i Kombinert, Terreng og Satellitt før det legges ut: det spørsmålet handler om, må faktisk synes. Hvis det bare synes litt, legg på `tegn` (linje eller felt) eller en figur.

## Tester

```
node --test tests/fagsamtale-globus.mjs
NODE_PATH=$(npm root -g) node --test tests/fagsamtale-flyt.mjs
node --test tests/fagsamtale-klima.mjs
FAGSAMTALE=klima NODE_PATH=$(npm root -g) node --test tests/fagsamtale-flyt.mjs
```

Den første kontrollerer innhold, koordinater og retting. Den andre åpner alle stedene i nettleseren og svarer riktig og galt på hvert spørsmål.

## Vær og klima (`assets/geography/fagsamtale/klima/`)

64 faste steder om vær, klima og klimaendringer og 11 oppgaver der eleven finner stedet selv. Erstattet den gamle fagsamtalen i `geografi.html` 31. desember 2026.

- `vaer.js`, `klima.js`, `endring.js`: faste steder. `finn.js`: eleven finner et lavtrykk, en ørken, passatvinden og lignende. Svaret regnes ut fra de samme dataene som kartet viser, og et feil klikk forklarer hva som finnes der.
- `felt.js`: leser dataene. `vaerlag.js`: fargefelt, isobarer, natt og vindpartikler i et eget WebGL-lerret over kartet. `kart.js`: høytrykk, lavtrykk, fronter og stormbaner. `lag.js`: knappene øverst, tidslinja og tegnforklaringen.
- `figurer.js`: skisser, klimadiagrammer (`klima:bergen:roros:skjult`), måleserier (`kurve:co2`) og sløyfer som forsterker seg selv (`ring:a|b|c`).

`vaer` på et sted gjelder alle spørsmålene der. `vaer` på et spørsmål kommer i stedet, `null` slår det av, og `fasit.vaer` legges til når svaret er gitt:

- `d`: datasett. `farge`: `temp`, `regn`, `aar`, `sst`, `avvik`, `regnendring`, `endring`, `is` eller `flom`. `skala: 'tempfront'` og `'tempsommer'` gir tydeligere forskjeller i et smalt område.
- `iso`: avstand mellom linjene for lufttrykk. `HL`: bokstavene H og L (`0` skjuler dem når de ville røpet svaret). `vind`, `strom`, `baner`: på eller av.
- `t`: tidspunkt. `spill: 1` starter avspillingen, `fast: 1` skjuler tidslinja. `sol`: viser dag og natt på et bestemt tidspunkt (UTC).

Data lages med `scripts/fagsamtale/lag-klima.py`. Månedene er middel for 1990–2019 fra ERA5, og værhendelsene er ERA5 time for time. Fasiten om vind, temperatur og nedbør er kontrollert mot dataene i `tests/fagsamtale-klima.mjs`. Lufttrykket ved bakken viser ikke alltid høytrykket høyere oppe: Under hetebølgen i Lytton lå det et varmelavtrykk ved bakken, så der vises bare temperaturen.
