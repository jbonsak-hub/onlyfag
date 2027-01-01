# Steg-for-steg-sidene: motor, kort og 3D-blokker

Geofarer, Norges geologiske historie og Platedrift og landformer er bygd med de samme tre delene:

| Mappe | Hva den gjør |
|---|---|
| `assets/geography/trinn/` | Kortet med tekst, stegene, styringen, kartlaget og overgangen fra kart til 3D |
| `assets/geography/blokk3d/` | 3D-blokka (et stykke av jorda skåret ut), lys, kamera, merkelapper, aske, steiner, hus og ekte terreng |
| `scripts/geofarer/utsnitt.py` | Lager ekte terreng og satellittbilde til en blokk |

Målet er alltid det samme: **ett bilde, ett kort, én ny ting om gangen.** Bildet fyller hele flaten. All tekst ligger i kortet nede til venstre (nederst på mobil). I bildet står bare korte navn, og helst 1–4 om gangen. Bildet hopper aldri: kameraet og tallene glir fra der de er, til dit de skal.

## Siden

```html
<link rel="stylesheet" href="../assets/geography/trinn/trinn.css?v=2">
<script type="module" src="../assets/geography/<modul>/app.js?v=1"></script>
<main id="app" class="t3"><h1 class="skjult">…</h1><div class="scene"></div>
  <header class="topp"><a class="rund hjem" …></a><div class="seg" role="tablist"></div><div class="verktoy"></div></header>
  <section class="kort" aria-label="Forklaring"></section></main>
<dialog id="om" class="dialog">…kilder og forenklinger…</dialog>
```

`geografi/geofarer.html` er malen. Har siden bare én del, utelates `.seg`.

```js
import { start } from '../trinn/trinn.js?v=1'; import { Rigg } from '../trinn/rigg.js?v=1';
let rigg; const del = f => async ctx => { rigg ??= window.trinn.rigg = new Rigg(ctx); return (await f()).default(rigg, ctx); };
start({ deler: [{ id: 'jordskjelv', navn: 'Jordskjelv', last: del(() => import('./skjelv.js?v=1')) }] });
```

Alle importer har `?v=`, og samme modul må ha samme tall overalt, ellers lastes den to ganger.

## En del

```js
export default async function (rigg, ctx) {
  const M = rigg.motor(), rot = rigg.rot();     // 3D-motoren og rota til delen (utelates når delen bare har kart eller egen SVG)
  return lagDel({ rigg, rot, s0, k0, steg, scene(S, t, dt, K, i) { … }, lever: (S, i) => …, grenser: { az: [-50, 50], el: [-12, 40] } });
}
```

- `rot`: alle delene på en side deler 3D-scenen. Legg derfor alt delen tegner, under `rot` (`rot.add(…)`), aldri rett i scenen. Rota er bare synlig mens delen er åpen, så ingenting blir stående igjen når eleven bytter fane. Egne elementer over bildet, som en teller, skjules i `ut()`. Det delen endrer på lys og skygge, settes tilbake av `M.nullstill()`.
- `s0`: starttilstanden, et flatt objekt med tall. `k0`: startkameraet.
- `scene` kalles i hvert bilde og setter alt ut fra tallene i `S` (og klokka `t` i sekunder). Regn alltid fra `S`, aldri fra forrige bilde. Da virker Forrige, prikkene, spoling og redusert bevegelse.
- `lever(S, i)`: `true` når noe beveger seg av seg selv (bølger, røyk). Ellers tegnes det bare når noe endrer seg.
- `lag`: navnet på et eget lag (`rigg.lagEl('tegn')`) når stegene uten kart skal vises i SVG i stedet for 3D. Da lages ikke 3D-motoren.

### Steg

| Felt | Betydning |
|---|---|
| `t`, `p` | Tittel og tekst. `\n` gir nytt avsnitt. `<b>` på det nye fagordet |
| `s` | Tallene scenen skal ende i. De følger med til neste steg. Klikker eleven videre før de er framme, eller har dratt i en spak, glir de dit de skulle |
| `spor` | `{ navn: [start ms, varighet ms, kurve, fra] }`. Kurver: `lin`, `myk` (standard), `ut`, `inn`, `smell`. `[0, 1]` setter verdien med en gang |
| `ms` | Hvor lenge tallene uten spor bruker (1600) |
| `k`, `kms` | Kamera `{ x, y, z, d, az, el, fov, bredt }` og hvor lenge det flytter seg. Følger også med videre |
| `m`, `mms` | Merkelapper, og når de kommer |
| `kart` | Steget viser kartet i stedet for 3D |
| `blokk` | Stedet blokka ligger på. Kommer man fra kartet, ser kameraet først rett ned i samme målestokk, og så vippes blokka opp |
| `styr` | Styring i kortet (liste eller funksjon) |
| `trykk(ctx, x, y, M)` | Trykk på selve bildet |
| `neste`, `igjen`, `ro` | Tekst på knappen, om «Spill av igjen» vises, og verdier ved redusert bevegelse |
| `inn(ctx, { tilbake, hopp, om })` | Kjøres når steget åpnes |

`S.scene` er et nummer på hvilken 3D-scene som vises. Den byttes med en gang, og bildet toner over. Kameraet flyr ellers fra det forrige steget. Er de to scenene ulike steder, skal kameraet i stedet stå riktig fra første bilde og bare gli litt nærmere. Ellers ser man det nye stedet fra en vinkel landskapet ikke er laget for. Det gjelder også når man går tilbake. Se `merk` i `vulkan-inni-bytte.js` og løkka over stegene i `vulkan-farer.js`.

Styring: `{ type: 'valg', navn, alt: [{ t, v }], verdi, sett(v) }`, `{ type: 'knapp', t, gjor(ctx) }`, `{ type: 'spak', navn, var, min, maks, steg, vis(v), ender: ['', ''], sett }`, `{ type: 'spill', navn, var, fra, til, sek, vis }` (tidsspak med avspilling), `{ type: 'sporsmal', t, alt: [{ t, rett, svar }], svar }` og `{ type: 'html', klasse, html, koble(el, ctx), hver(el, S) }`.

`ctx`: `s`, `k`, `rolig.matches`, `sett({ … }, ms, kurve)`, `flytt({ kamera }, ms)`, `be()` (tegn på nytt), `gaa(n)`, `styr()` (bygg styringen på nytt), `app`. `rigg.etter(ms, f)` kjører noe senere i steget og avbrytes når man går videre.

### Kart

```js
kart: { p: [lat, lon], km: 1350, lag: { plater: true, piler: true, vulkaner: true, skjelv: true }, boks: { lat, lon, km },
  figurer: [{ punkter: [lon, lat, …], strek: '#fff', bredde: 5, pil: true, vent: 500, ms: 700 }, { ringer: [[lon, lat, …]], fyll, dekk, strek }],
  m: [{ t: 'Den anatolske plata', p: [lat, lon], d: [dx, dy], klasse: 'plate' }], naaler: [{ lat, lon }], grenser: false, visning: 'k' | 't' | 's',
  over(k, pro, S, t, K) { … }, lever: true }
```

`km` er høyden på det som vises. `over` tegner fritt på et 2D-lerret over kartet, og `pro(lat, lon)` gir `[x, y, synlig]`. Slik er bruddet i Tyrkia tegnet (`bruddkart` i `geofarer/skjelv.js`). Piksler per km: `K.R0 * K.zoom / 6371`.

Kartet tegnes bare når det vises. Ligger 3D-blokka foran, hviler det, så animasjonen går jevnt også på trege maskiner.

Når et sted er viktig, begynner delen på kartet: først der i verden det er, med rød ramme, så ett jevnt zoom.

## Blokka

```js
const b = new Blokk({ l: 560, b: 350, dyp: 160, nx: 320, nz: 150,
  topp: (x, z, s, t) => høyde, lag: (x, s, t, ut) => { ut[1][0] = bunn; ut[1][1] = u; … },
  lagene: [{ a: '#cdb185', b: '#ab8b5c', monster: 'lag', tett: 1 }, …] });
rot.add(b.G); b.oppdater({ spenn: S.spenn }, t);   // i scene()
```

- x går mot høyre, y opp, z mot den som ser. Snittet ligger i z = 0, og blokka går bakover til z = −b. Bunnen er −dyp.
- `topp`, `lag`, `skyv` og `aux` får akkurat det objektet som sendes til `oppdater`. Ingenting regnes ut på nytt hvis ingen av verdiene er endret. Send derfor bare det som faktisk former blokka.
- `lag` fyller `ut[i] = [undersiden av lag i, stedet langs laget]`. `ut[0]` er overflaten. Lar man `u` følge bevegelsen, følger mønsteret med når laget flytter seg.
- Mønstre: `jevn, lag, gneis, basalt, sand, kalk, skifer, korn, mantel, is, salt, glo, vann, skraa` (`skraa`: lag som heller mot høyre).
- `aux(x, z, y, s, t, v)` setter `v = [fjell, sand, snø, glød]` (0–1). Glød er lava på bakken.
- `hav: { topp: (x, z, s, t) => høyde, dyp, farge, snitt }` legger vann over, også i snittet. `is: { tykk: (x, z, s, t, h) => m, snitt: true }` legger is over. `snitt` tegner isen også i snittet.
- `brudd: [x]` gir en skarp kant (forkastning). `skyv(x, s, t, z)` flytter bakken langs z.
- `teppe`: et tegnet lerret eller satellittbilde oppå landskapet. `b.U.uTeppeMin` (høyde, overgang) skjuler det under en viss høyde, for eksempel på havbunnen.
- `b.U` (bakken): `uSjo` og `uSno` (høyder for strand og snø, sett −1e4 og 1e4 for å slå av), `uSkog`, `uGress`, `uTeppeA`, `uMork`, `uLinje` (hvite striper), `uPunkt` (lysende punkt: x, z, radius, styrke). `b.Us` (snittet): `uQ`/`uQa` (jordskjelvbølger), `uSpenn` (rød spenning), `uDemp` med `b.fram(i, …)` (dempe alt unntatt noen lag).
- `b.hoyde(x, z)` gir høyden på bakken akkurat nå.

Regn ut støy én gang med `rutenett(f, x0, x1, z0, z1, n, m)` og bruk resultatet i `topp`. `ru` er myk støy, `rygger` er skarpe fjellrygger. `myk(a, b, v)`, `bl(a, b, u)`, `klem(v, a, b)` og `klokke(x, midt, bredde)` er hjelpefunksjoner.

### Kamera, lys og merkelapper

- Kamera: punktet det ser på (`x, y, z`), avstand `d`, retning `az` (0 er rett forfra, negativ er fra venstre), høyde `el` i grader, `fov`. `bredt` er hvor bredt motivet er i forhold til høyden (1,5); en smalere flate gir automatisk større avstand.
- `M.lys({ az, el, styrke, farge, himmel })`, `M.bakgrunn({ topp, midt, bunn, h, stjerner, sol })`, `M.skyggefelt(radius, x, y, z)`. Kall skyggefeltet før lyset.
- Merkelapper: `{ id, t, p: [x, y, z] eller () => …, d: [dx, dy], klasse, foran }`. Med `d` får de en strek til punktet. De skyves automatisk inn i den ledige flaten. `foran: true` skjuler en lapp som peker på snittflaten, når kameraet står over eller bak den. Da ser den ikke ut til å peke på bakken. Klasser: `navn` (uten bakgrunn), `plate` (stor), `tall`, `sted` (rød), `pa` (gul). `p` kan gi `null` når lappen skal være borte.
- `M.piler([{ p, r: retning, l, b, farge, a }])`: flate piler på bakken.

### Aske, steiner og hus

- `new Dotter(maks)`: røyk, aske, støv og skum. Legg til med `D.legg(x, y, z, radius, dekk, [r, g, b], lys, glød, frø)` i hvert bilde, og avslutt med `M.kamera(); D.ferdig(M.kam, t)`. `soyle(D, { x, y, z, h, r, styrke, vind, paraply }, t)` er en hel askesøyle.
- `new Gnister(maks)` og `steiner(G, { x, y, z, n, fart }, t, grunn)`: glødende steiner i bue.
- `new Ting([{ type, x, z, b, d, h, rot, vegg, tak }])`: `hus, blokk, etasje, tre, lauv, bil, boks, baat`. `ting.oppdater(b, (v, o) => { o.x = …; o.rz = …; o.sx = svai; o.hy = høyde })`.

### Ekte terreng

Legg stedet inn i `STEDER` i `scripts/geofarer/utsnitt.py` og kjør skriptet. Det gir `steder/<navn>.bin` (høyder), `<navn>.webp` (satellittbilde) og `<navn>-om.webp` (landet rundt, til overgangen fra kartet). `retning` er kompassretningen til x-aksen; z-aksen peker 90 grader med klokka fra den. Hold det samlede bildet under ca. 700 kB.

```js
const T = await hentSted('tyrkia'), K = L / T.l, om = await hentOmland(T, 'tyrkia', K, { vidde: 3.4 });   // K = enheter per km
```

`om` er landet rundt. Det dekker hele bildet når man ser rett ned, og tones bort når blokka vippes opp. Synes kanten av det, økes `vidde`. Da fortsetter fargene utover uten detaljer.

Overgangen fra kart til blokk ser best ut når landet rundt har samme lysstyrke og dekker samme flate som kartet. `om` (km), `ompx` og `omlys` i `STEDER` styrer det. Sammenlikn de to bildene side om side før tallene låses. For Tyrkia ble det 430 km, 1280 piksler og `omlys=.82`. Kartlaget har mørk bakgrunn i `trinn.css`, så ingenting lyser gjennom mens bildene toner over.

### Egne fargelegginger (shadere)

- Har et materiale en egen `onBeforeCompile`, må det også ha sin egen `customProgramCacheKey`. Ellers kan to steder få samme ferdige program, og det ene ser ut som det andre.
- `geofarer/vulkan-farer-*.js` bytter ut linjer i shaderne fra `blokk.js` og `steder.js`. Endres teksten i dem, må vulkansteg 26–28, 30, 31 og 33 ses på igjen.

### Storskjerm

Fra 1440 × 810 og oppover vokser kortet, knappene, navnene og det som er tegnet på kartet, i takt med vinduet, så de bakerste i klasserommet kan lese. Regelen står to steder og må være lik: `--s` nederst i `trinn.css` og `skala()` i `trinn.js`. En tegning med `over` får mål som på en vanlig skjerm, og lerretet forstørrer den. Regner den selv med skalaen, settes `over.egen = true`. Ny CSS med faste mål skrives `calc(14*var(--s,1px))`.

### Hvor figuren får plass

Kameraet og kartet sikter på midten av den flaten kortet ikke dekker (`fri()` i `trinn.js`). Den er til høyre for kortet på PC, og over kortet på telefon og stående nettbrett.

### Trege maskiner og telefon på tvers

Går en animasjon tregere enn 30 bilder i sekundet, senker `Motor.fart` oppløsningen på 3D-bildet trinnvis, ned til omtrent halvparten. Automatiske tester tegner alltid skarpt. Telefon på tvers (under 460 punkter høy) har tettere kort, så tekst, spak og knapp får plass ved siden av bildet.

## Når noe ikke vil lastes

- Går det galt å hente en del, kartet eller en 3D-scene, sier kortet eller bildet fra med «Prøv igjen». `ctx.melding(tekst, igjen)` viser en slik beskjed over bildet.
- `engang(last, etter)` i `samle.js` laster hver 3D-scene én gang. Feiler den, glemmes løftet, så neste forsøk henter den på nytt.
- Kartet vises først når selve kartbildet er der. Tar det tid, står det «Laster …». Da blir ikke navn og rammer stående på mørk bunn.
- Uten 3D-grafikk får eleven beskjed om å prøve en annen nettleser eller maskin.
- Går bredden forbi 700 piksler, for eksempel når nettbrettet snus, lastes siden på nytt på samme steg. Figurene er bygd for enten smal eller bred flate.

## Kontroll

`window.trinn` har `gaa(n, { hopp: true })`, `ferdig()` og `frys(ms)` (stopper steget akkurat `ms` etter start), så alle øyeblikk kan fotograferes. Se på hvert steg i 1066×651 (slik siden står i menyen), 1357×651 og 402×780, lyst og mørkt, før noe publiseres.

## Flere filer i én del (`samle.js`)
En lang fortelling deles i flere filer. Hver fil eier sine egne scenenumre og lages med `export default async (rigg, ctx, rot) => ({ … })`. Alt den tegner i 3D, legges under `rot`:

| Felt | Hva det gjør |
|---|---|
| `s0`, `steg`, `k0` | som i en vanlig del |
| `scene(S, n, t, dt, K, i)` | tegner scene `n` (`S.scene`); `i` er steget innenfor fila |
| `vis(n)` | skjuler alt unntatt scene `n`; kalles i hvert bilde og får 0 når en annen fil eier scenen |
| `klar(n)` | lager 3D-scene `n` første gang den trengs og gir et løfte. Neste scene gjøres klar mens eleven leser |
| `lever(S, n, i)` | sant når scenen skal tegnes hele tiden |

`samle(rigg, ctx, filer, { felles, lever, kapitler })` setter dem sammen. `felles` kjøres til slutt i hvert bilde (for eksempel tida og kloden i historien). `kapitler: [{ navn, fil }]` gir én fane for hvert kapittel, og stegstreken viser bare stegene i kapittelet.

### Avsnitt i en lang del
Har en del mange steg, deles den i avsnitt. De får sin egen rad ved siden av fanene (under fanene på mobil), og stegstreken viser bare stegene i avsnittet eleven er i. Enten har steget der avsnittet begynner, feltet `avsnitt: 'Navn'`, eller så settes `avsnitt: [{ navn, fra }]` på den ferdige delen, slik `geofarer/vulkan.js` gjør. Hold hvert avsnitt under 13 steg.

Siden kan åpnes på ett sted med `?del=vulkan&steg=4`, og en del av en samlet side med `?bit=…`.

## Inn i geografisiden
`assets/geography/trinn/embed.js` og `embed.css` laster hver `iframe.trinn-ramme[data-src]` når seksjonen åpnes, gir den hele flaten og sender tema og synlighet (`trinn-host`). En ny side trenger bare seksjonen og menypunktene i `geografi.html` og i `assets/geography/quiz-assets/kart-meny.js`.

Med `data-deler="jordskjelv tsunami vulkan"` på ramma får hver fane sin egen adresse, for eksempel `#indre-geofarer-vulkan`, og adressefeltet følger fanen eleven velger.

## Måling av alle stegene
```bash
BASE_URL=http://127.0.0.1:8000 VIS=1 node tests/trinn-sider.cjs geografi/geofarer.html 402x780 jordskjelv 1-6
```
Testen går gjennom stegene og melder fra om tekst som må rulles, kort og merkelapper utenfor vinduet, merkelapper som overlapper, knapper uten navn og feil i konsollen. Se likevel på bildene: den sier ikke om figuren er god.

Eleven klikker gjennom alle fanene uten å laste siden på nytt. Derfor må også byttene prøves:

```bash
BASE_URL=http://127.0.0.1:8000 node tests/trinn-bytte.cjs geografi/geofarer.html tsunami jordskjelv,vulkan 1-10
```
Testen åpner først de andre fanene, klikker seg så over og sammenlikner hvert steg med det samme steget når fanen åpnes direkte: alt som er synlig i 3D-scenen, lys og skygge, piler, tekst og kartlag. Den melder også fra om navn (id) som er brukt to ganger på siden. Ta bilder på samme måte, ved å klikke seg fram fra en annen fane.
