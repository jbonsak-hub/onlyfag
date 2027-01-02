# Oppgaver med egne figurer

Noen av oppgavene under «Interaktive oppgaver til temaet» har figurer og animasjoner som er laget bare for dem. De ligger i `assets/geography/indreoppgaver/` og `assets/geography/ytreoppgaver/` og vises av den samme motoren som de andre oppgavene (`landform-exercises/`). Vanlige kartoppgaver er beskrevet i `docs/kartoppgaver.md`.

## Slik er det satt sammen

- `oppgaver.js` i hver mappe er lista: `[id-en til oppgaven foran, navnet som eksporteres, import av fila, stilarket]`. Rekkefølgen i lista er rekkefølgen i menyen.
- `indreoppgaver/last.js` henter dem. Hver oppgave har sin egen fil og sin egen stil, så resten virker også om én ikke kan hentes. Oppgavene hentes når geografisiden er ferdig lastet, eller med en gang noen åpner dem (nederst i `landform-exercises/exercises.js`). Da blir ikke siden tregere å åpne av at det kommer flere oppgaver.
- `indreoppgaver/figur.js` er grunnmuren for figurene. `Lerretsfigur` tar seg av størrelse, skarphet, myke overganger, knapper, glider, innledning og fasit. Les toppen av fila før du lager en ny figur. `til()` gir en liste med ett svar per verdi, `false` når bevegelsen ble avbrutt. Skal noe skje etterpå, bruk `.then(l => l.every(Boolean) && …)`.
- Bruker to deloppgaver samme `kart`-objekt, blir figuren stående, og den neste deloppgaven fortsetter der den forrige slapp.
- En egen svartype lages med `svar: funksjon` på deloppgaven (se `kartoppgaver/svar.js`). Bruk den når eleven skal dra noe i selve figuren.
- «Kilder» under figuren åpner `KILDER.html` i samme mappe på oppgavens id.

## Regler

- Et sted vises først langt ute med en rød firkant, med en kort tekst om hvorfor det er verdt å se på. Eleven zoomer inn selv, og så kommer spørsmålet.
- Én ny idé i hver deloppgave. Forklaringen og animasjonen som røper svaret, kommer etter forsøket. Ord eleven ikke har lært, forklares med noe eleven kjenner, og spørres ikke etter.
- Alt annet som er riktig, skal også godtas, og eleven får vite hva hen fant.
- Ingenting fra én deloppgave får bli stående i den neste. Se på hver animasjon som film, også midtveis, ved raske klikk og når eleven kommer tilbake.
- Spørsmål, figur og svar skal være synlige samtidig på 1066×651 (meny åpen) og 1350×600 (meny lukket).
- Øk `?v=` i hele kjeden når noe endres: oppgavens egne importer, `oppgaver.js`, `exercises.js` og `geografi.html`.

## Kontroll

`tests/nye-oppgaver.cjs` løser hver oppgave galt og riktig og sjekker plassen på tre skjermer. Hver oppgave har sin egen fil i `tests/nye-oppgaver/`. `BARE=plata` kjører én, `DEL=svar` eller `DEL=plass` kjører halve testen, og `BILDER=<mappe>` lagrer bilder.

## Oppgavene

### Hvordan vet vi hva som er inni jorda?

`jordas-indre`: Første oppgave under Indre krefter. Eleven følger jordskjelvbølger gjennom jorda og finner selv kjernen, at den er flytende, og kula innerst. Hver deloppgave er en scene i tabellen `SCENER` i `jordas-indre-figur.js`. Bølgene regnes ut i `jordas-indre-baner.js` med jordmodellen AK135. Kloden tegnes med WebGL i `jordas-indre-klode.js`, som også har en enkel utgave for maskiner uten WebGL. Streker og navn ligger i `jordas-indre-tegning.js`, og filmen ned i Kola-hullet i `jordas-indre-kola.js`. Data og bilder lages av `scripts/indreoppgaver/jordas-indre.py`.

Den samme figuren står gjennom alle delene, og den forrige delen tones ut mens den neste tones inn. Alt som hører til en fasit, må derfor tegnes med `this.fas('scene')` og ikke `this.v.fasit`, ellers røpes svaret i neste del. `this.gammel` husker det den forrige delen trenger til den er borte. Fasiten skal bli stående når eleven sender en bølge til (b), spiller av skjelvet igjen eller ser på en annen stasjon (c). Stasjonsnavnene kan klikkes på, akkurat som lampene. Skjelvet i g stopper litt før Norge (`naermest`), så det aldri dekker stasjonen eller navnet.

`hel()` i `jordas-indre-svar.js` setter inn en bindestrek som ikke deles, i P-bølge og S-bølge, så mønstre i testene må skrives `S.bølgen`. Skriv alltid at bølgene kommer «rett fra skjelvet», for svake og reflekterte bølger når også fram i skyggen. Mantelen skal se ut som stein, aldri rød eller glødende. P er blå og S er gul overalt. Test med `BARE=jordas-indre DEL=svar node tests/nye-oppgaver.cjs` og det samme med `DEL=plass`.

### Skjelvene avslører plata

`plata`: Alle deloppgavene bruker `Platefigur` i `indreoppgaver/plata-figur.js`. Hver deloppgave har sin tilstand i `SCENE`. Parene i `MYKE` glir over i hverandre, og resten tones over fra et stillbilde. Kameraet står i `plata-data.js` og snittene i `plata-snitt.js`. Snittene skal alltid være i riktig målestokk. Formen på platene (`START`) er tilpasset skjelvene, og den skal gi rundt 118 km ned til skjelvene under vulkanene i Tonga (`VULKAN`). Endres den, må magmaen fortsatt ligge over plata og aldri i den. Kloden og kartet tegnes med WebGL i `plata-gl.js`, og en flat utgave brukes når WebGL mangler. Trådkorset for tastatur hører bare til a og slås av og på med `kors()`. Linja i c rettes mot de ekte skjelvene i `plata-linje.js`: Minst 80 prosent øverst, 75 midt på og 85 nederst må ligge innenfor 40 km, eller minst 85 prosent nederst og mer enn 91 i alt. Data lages med `scripts/indreoppgaver/plata.py kart|klode|data`. Test: `BARE=plata node tests/nye-oppgaver.cjs`.

### Hvor startet jordskjelvet?

`assets/geography/indreoppgaver/episenter*.js`, data og kart fra `scripts/indreoppgaver/episenter.py`. Eleven finner episenteret for skjelvet i Christchurch 22. februar 2011 fra ekte seismogrammer. Byen, året og dødstallet røpes først i del f, og testen vokter det. `episenter-figur.js` eier kartet, sirklene og strimmelen, `episenter-by.js` byen og snittet, `episenter-glass.js` forstørrelsesglasset i fasiten, `episenter-rulle.js` papirstrimmelen, `episenter-kart.js` kartlag og avstander, og `episenter-svar.js` de egne svartypene. Lake Taylor, Timaru og Rata Peaks er valgt fordi de ikke ligger på linje, så den tredje sirkelen skiller tydelig mellom de to stedene som er igjen. Sirkelen vises ikke før eleven selv har funnet tre steder som passer. Avlesningene følger med fra del til del (`figur.lest`), og den som hopper over en del, får fasitverdien. Tidene og slingringsmonnet for P og S står i `ST`.

Sirklene har opphold ved stasjonsnavnene (`utenomNavn`), og tallene på kartet finner selv en ledig plass (`ledig`). Et nytt skjelv i del a fjerner eldre skjelv som ville havnet under det (`skjelvfelt`). Snittet og glasset venter til kameraet er framme (`framme`), og neste steg i en fasit starter bare hvis det forrige fikk gå ferdig (`glid`, fordi `til` gir en liste). Klikk i kartet under innledningen zoomer inn. Testen leser teksten som tegnes i lerretet, og fanger tekst oppå tekst og ting som henger igjen fra en annen del.

### To jordskjelv i 2010

`haiti-chile` har fem moduler ved siden av `haiti-chile.js`: `haiti-chile-kart.js` (klode, to kart i samme målestokk og ringen som teller folk i 2021), `haiti-chile-hus.js` (ristebordet: fysikk i to dimensjoner, regnet ut på forhånd med `scripts/indreoppgaver/haiti-chile.py hus` og spilt av i 3D), `haiti-chile-byen.js` (hjemmene, tidsreisen og svartypen for årstallet, `aarSvar`), `haiti-chile-gl.js` (liten WebGL-tegner for bokser) og `haiti-chile-sorter.js` (kortsortering som egen svartype, `part.sorter`). Uten WebGL tegnes alt flatt. `this.paa` i `haiti-chile-hus.js` gir piksler for et punkt på husveggen både i 3D og flatt, så klikk og ringer skal alltid gå gjennom den. `etasje()` finner etasjen eleven klikket på ut fra hvor dekkene er akkurat da. Den lagrer svaret på klikket (`p.etasje` og `p.sto`), så vurderingen ikke endrer seg når filmen dras videre. Haiti står alltid til venstre og Chile til høyre. I delen om 2021 er knappen bare grepet og tallet; selve ringen tegnes i figuren, under navnene. Delen med kort har ingen figur, så `haiti-chile-sorter.js` ruller selv fram forklaringen. Kart og befolkningstall lages med `haiti-chile.py kart` og `data`. `klima.css` skjuler «Kilder» i tegnede figurer, så hver ny oppgave må slå lenka på for sin egen klasse. Testen er `BARE=haiti-chile node tests/nye-oppgaver.cjs`.

### Hvorfor flytter stranda seg?

`landet-stiger` viser at isen trykte landet ned, og at det fortsatt stiger. Den ender med fjellrota under Himalaya. Hver scene har sin egen fil: `-oy`, `-klippe`, `-brygger`, `-is` og `-rot`. `-felles` har kartkamera, merkelapper og innledning, `-gl` tegner landskap med snitt, `-vann` tegner vannet, og `-modell` regner ut is, nedbøyning og dagens fart. Alle figurene har en enkel tegning for maskiner uten WebGL. d, e og f deler én figur, så kartet og snittet glir over i hverandre. `deloppgave()` må derfor nullstille alt fra forrige del. d og f har hver sin innledning om isen, og eleven får bare den første. Kartet viser også isen over naboområdene (`nabois()` i `-modell`). Den er bare tegnet og er ikke med i utregningen. I f er både området som stiger fortest (minst 8 mm i året) og hele området innenfor den innerste isstreken riktig. I b kan mus og penn dra havet hvor som helst i bildet, og et klikk flytter havet dit. På telefon brukes håndtaket, så siden fortsatt kan rulles. Bildene til neste del hentes mens eleven arbeider (`forbered()` i `-felles`), så innledningene ikke begynner med en tom flate. Bilder og data lages med `scripts/indreoppgaver/landet-stiger.py`. Nevn ikke isostasi: det holder at Norge steg da isen forsvant.

### Vannskillene

«Tre dråper, tre hav» (`ytreoppgaver/vannskiller.js`) og «Vannskillet i Norge» (`vannskiller-norge.js`) har sitt eget kart, `Vannkart` i `vannskiller-kart.js`, som bygger på `Lerretsfigur`. Scenene ligger i `vannskiller-scener.js` og svartypene i `vannskiller-svar.js`. Posisjoner er i kilometer i et flatetro kartplan med midten i 52° N 15° Ø. Farger, dråper og retting bruker de samme flatene: Et klikk på feil side av vannskillet er feil, og alle riktige steder godtas. Klikket lagres i kilometer (`pekt` og `husk`), så svaret står når kartet flytter seg eller oppgaven åpnes igjen. En scene som venter på en animasjon, må sjekke `f.tur` etterpå og stoppe hvis tallet har endret seg. Ellers blir noe hengende igjen når eleven klikker fort. Navn som skal stå et annet sted i en smal eller høy figur, får plassen fra `form` i `node()`, så de flytter seg også når vinduet endres eller telefonen snus.

Dataene lages med `scripts/ytreoppgaver/`, og rekkefølgen står øverst i `vannskiller_kart.py`. Endres noe for Europa, må Norge lages på nytt etterpå, for Norgeskartet henter havet derfra for elver som renner ut av kartet. Grensene mellom havene ligger i `vannskiller_hav.py`, og Skagerrak og Kattegat i `vannskiller_norge_data.py`. I en fjord er det åpningen mot havet som teller, så elvene på Sunnmøre når Norskehavet og elvene i Porsanger når Barentshavet. Elver som mangler i Natural Earth, legges inn i `EKSTRA` i `vannskiller_felt.py`. Testene er `tests/nye-oppgaver/vannskiller.cjs` og `vannskille-norge.cjs`. Begge har en liste, `RENNER`, med kjente steder og havet vannet derfra når. Legg til stedet der når noen finner en feil i kartet.
