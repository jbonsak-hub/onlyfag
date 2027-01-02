# Norges geologiske historie

`geografi/norges-geologiske-historie.html`, i menyen under både **Indre krefter** og **Ytre krefter** (`geografi.html#indre-historie`). Kode i `assets/geography/norgeshistorie/`, bygd med stegene og blokkene i `docs/blokk3d.md`.

Siden er en film eleven klikker seg gjennom, fra de eldste steinene i Finnmark til i dag, i 27 steg og fire kapitler: Urtida, Oldtida, Mellomtida og Nytida. Tallet oppe til høyre er tida, og den lille kloden viser hvor på jorda Norge lå. I stegene om reisen over kloden vokser den til hele bildet.

## Filene

| Fil | Innhold |
|---|---|
| `app.js` | rekkefølgen på filene og kapitlene. `?bit=isen` viser bare én fil |
| `tid.js` | tida, kloden og navnene på kloden, styrt av `S.ma` (millioner år siden) og `S.klode` (0 liten, 1 stor) |
| `klode.js`, `data/klode-*` | kloden for 0–550 mill. år siden: `lagKlode`, `norge(ma)`, `utsikt(ma)`, `NAVN`. Laget av `scripts/norgeshistorie/klode_*.py`, testet av `tests/norgesklode.mjs` |
| `start.js`, `isen.js` | i dag, landet som løftes, isen, Sognefjorden, landhevingen ved Oslo og «Hva har du under føttene?» |
| `urtid.js`, `slette.js` | jernmalmen ved Kirkenes, den første fjellkjeden og sletta den ble slitt ned til |
| `hav.js`, `dyr.js` | Norge langt mot sør, havet over landet, trilobitter og blekkspruter |
| `kollisjon.js` | Iapetushavet, kollisjonen med Grønland, skyvedekkene, sammenrasingen og Pangea |
| `kollisjon-dekker.js` | skyvedekkene sett nært: det gamle landet, de tre flakene, bruddet i vest og grusen som fyller dalen |
| `oslofeltet*.js`, `nordsjoen*.js`, `atlanteren*.js` | Oslofeltet, olja i Nordsjøen og Atlanterhavet |
| `norge.js`, `fjord.js`, `oslo.js` | blokkene med ekte terreng |
| `innsjo.js`, `data/*-vann.png` | vannet i innsjøer og store elver ved Oslo og i Sogn. Maskene lages av `scripts/norgeshistorie/innsjoer.py` |

Hvert steg skal ha én hendelse, et sted eleven kan kjenne igjen og et svar på «hva så?». Nye steg settes inn i fila for den tida de hører til. Kapitlene og prikkene ordner seg selv.

- **Scenenumre:** hver 3D-scene har sitt eget nummer i `S.scene`. To steg etter hverandre med samme nummer deler scene, og da blir det ingen toning mellom dem. Skal bildet skifte helt, må nummeret være nytt. Sletta (steg 4) og den skrå blokka (steg 5) har derfor hvert sitt.
- **Nordsjøen** er fire steg: havbunnen synker, plankton dør og synker, slammet blir til olje, og olja blir fanget. Det er samme blokk hele veien.
- **Telefon:** noen lapper flyttes eller utelates når flaten er smal (`innerWidth < 700`), for eksempel «Mantelen» i steg 4 og «Ny havbunn» når havet er for smalt til å få plass til navnet.

## Havet som lukkes, og kollisjonen

Steg 8 «Et hav forsvinner» og steg 9 «Norge og Grønland kolliderer» er samme scene, `hav()` i `kollisjon.js`. `kg` og `kn` flytter Grønland og Norge, `kv` flytter vannkanten i Norge, og `kfj` reiser fjellene.

- **Landet stiger innenfra og utover** (`xV`), så vannkanten er én strek som trekker seg mot det siste av havet. Da alt land steg samtidig, ble det liggende grunne dammer overalt. Det siste av havet lukker seg bakfra.
- **Skummet i vannet tegnes bare etter dybden.** Derfor er sokkelen 4 dyp, bølgene blir mindre når havet lukker seg, og skummet blir borte når fjellene reiser seg (`uSkum`). På en grunnere sokkel blir det hvite flekker langt fra land.
- **Norge er en kile** som blir tykkere innover (`tykk`). Undersiden er rett, ellers får plata en kul. Skiferen ligger som en jevn, tynn stripe øverst. Det er den flakene glir på i steg 10.
- **Fjellkjeden er ni topper etter hverandre** (`TOPPER`). Én sammenhengende rygg så ut som et krater, og én topp så ut som ett stort fjell. Snøen kommer litt etter litt mot slutten, og navnet står over toppene.
- **Høyden regnes ut for 58 000 punkter i hvert bilde.** Det som bare avhenger av x, slås opp i tabeller som fylles én gang per bilde (`foer`). Det gjør regningen mer enn dobbelt så rask.

## Skyvedekkene

Steg 10 «Flak på flak» og steg 11 «Fjellene raser sammen» er samme scene, `dekker()` i `kollisjon-dekker.js`. Etter ti sekunder skal eleven kunne si: Landet lå flatt her, og så ble store flak av stein skjøvet inn over det, det ene oppå det andre.

- **Det som lå der fra før, ligger stille.** Det gamle landet er en vanlig blokk med svart skifer øverst og grunnfjell under. Det synes foran flakene hele veien, og gir bare litt etter for vekten (`NED`).
- **Hvert flak er sin egen figur** med sin egen stein, egne fjell og en bratt kant foran. `FLAK` sier hvor tykt det er (`T`), hvor fronten ender (`f`) og hvor mange kilometer det er skjøvet (`d`). Det nederste er skjøvet kortest og det øverste lengst, så de ender som en trapp. Spaken viser det midterste flaket, som er skjøvet 300 km.
- **Farge og form følger flaket.** Alt regnes ut i flakets egne mål: langs flaket, høyden over undersiden og innover i bildet. Da går mønsteret rett over fra snittet til kanten og oversiden, og ingenting står stille oppå noe som flytter seg. Steinen har fargene i `FARGE`. Snittet får det samme varme lyset som oversiden (`sol`), og `hav()` bruker de samme fargene i steg 9. Endres de ett sted, må de endres alle stedene.
- **Grensene i snittet møter kantene på overflata** fordi snittet har de samme kolonnene som oversiden. Flakene flyttes på skjermkortet. `topp(i, x, z)` er den samme regningen i JavaScript og brukes til merkelappen, den knuste steinen og venstre side av blokka. De to må endres sammen.
- **Galdhøpiggen** (`gald()`) er en stein på det midterste flaket og er inne på blokka fra starten.
- **Det øverste flaket kommer inn fra utsiden av blokka.** Da er fronten en lav tunge som blir bratt etter hvert som den glir inn (`kile`, både i skyggeprogrammet og i JavaScript). Uten den ville overhenget kommet inn først og hengt som løse biter i lufta.
- **Steg 11:** alt glir `RAS` km tilbake, og stykket i vest glir `DEL` km videre ned langs et brudd som er bratt øverst og flater ut nedover. Så lenge sprekken er trang, ligger bergveggen i skygge (`trang`), ellers ser de tynne stripene av flakene under ut som løse prikker. Dalen som åpner seg, fylles med rød sand og grus fra bunnen og opp (`settFyll`). Merkelappen venter til det finnes grus å peke på (`grus()`). Den knuste steinen blir liggende der fronten sto.
- **Tida følger spaken:** `S.ma` regnes ut av `dsk` og `dras` i `scene()`.
- **Tilbake og «Spill av igjen»** (`inn`, steg 8–11): motoren toner bare når scenen skifter. Starter den samme scenen på nytt, toner `inn` derfor bildet selv, ellers ville det hoppet. Navnene kommer med en gang når eleven går tilbake, for da er bildet ferdig. Navn merket `sen` venter når steget spilles av igjen, så «Den kaledonske fjellkjeden» ikke står over åpent hav. Fra den store kloden i steg 12 krymper kloden ned i hjørnet mens tida spoles tilbake.
- **Flakene lages mens eleven leser steg 9**, litt om gangen (`pust`), og så gjøres skyggeprogrammene klare (`varm`). Klikker eleven fort videre, blir kollisjonen stående til flakene er ferdige. Blokka i steg 8 lages på samme måte mens eleven leser steg 7.
- **Forenklet:** tre flak i stedet for mange, og mye tykkere enn i virkeligheten.

## Fra Oslofeltet til i dag

- **Steg 14 «På ski i et magmakammer»** har to scener. Spaken `oslitt` styrer landet, himmelen og årstallet. Skiløperen kommer når alt er slitt bort, og bildet toner over uten at kameraet hopper (`naer`, `kSist`). Går eleven rett til steget, venter det til begge scenene er lastet.
- **Fjellene ved Atlanterhavet** er jevnet ut og trykt sammen (`mildne()` i `atlanteren-blokk.js`). Med dagens høyder ser de ut som pigger når høyden er overdrevet. Kystlinja og dypene er ikke endret.
- **Isen:** `nis` (0–1) styrer både isen over Norge og isen på den lille kloden. I steg 25 og 26 regnes den ut i `scene()`, så isen på kloden krymper når årstallet nærmer seg i dag.
- **Innsjøene** har ikke dyp i høydedataene. Uten maskene ser Øyeren og Tyrifjorden ut som tørre groper når havet trekker seg tilbake.
- **Himmelen** glir mellom mild og kald farge (`luft()` i `isen.js`). Et brått bytte ser ut som et blink.

## Kloden

- `klode_rot.py` regner ut hvor hvert kontinent ligger. Fra i dag til 430 mill. år siden følges platemodellen. Før det er breddegradene tatt fra magnetiske målinger (`LAT`), og Grønland og Nord-Amerika er flyttet så Øst-Grønland ligger ved 10° sør. Da blir Iapetushavet nesten 5000 km bredt.
- `klode_kart.py` lager kystlinjer, fjell og «ungt land». `ungt()` er land som ikke fantes i eldre tid, for eksempel Island. Det får en uregelmessig kyst og vokser fram av havet når tida kommer dit.
- Landene har dagens form, så elevene kjenner dem igjen. Klimabeltene og fjellene er tegnet etter breddegrad og alder.
- `node tests/norgesklode.mjs` sjekker breddegradene, bredden på havet og farten.

## Fakta
Grunnlaget med kilder og usikkerhet ligger i `docs/indre-krefter-fakta/norge-1.md` (til 400 mill. år siden) og `norge-2.md` (etter). Viktigst når noe endres:

- Ikke oppgi breddegrad før 550 mill. år siden. Før 430 kan den være 10–15° feil, og lengdegraden er valgt.
- Baltika dykket mot **vest** under Grønland, og flakene ble skjøvet mot **øst** og sørøst, inn **oppå** landet som lå der fra før. Nedenfra og opp: grunnfjell, svart skifer som flakene gled på, sandstein, gneis (der Galdhøpiggen hører til) og gammel havbunn. De øverste er skjøvet lengst.
- Isen var tykkest over Nord-Sverige (opptil 3 km). Ikke oppgi en tykkelse for et sted i Norge.
- Hvorfor Norge ligger så høyt, er omstridt. Derfor kan eleven velge mellom to forklaringer.
- Høyder og lag er overdrevet i snittene. Det står under «i».
