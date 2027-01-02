# Platedrift og landformer

`geografi/platedrift-og-landformer.html`, kode i `assets/geography/platedrift/`. Siden ligger i en ramme på `geografi.html#indre-platedrift`, der hver fane har sin egen adresse, for eksempel `#indre-platedrift-himalaya`. Den erstattet Plategrenser og Hotspot-vulkanisme 2. januar 2027, etter at eieren hadde prøvd den.

Eieren likte animasjonene, men syntes det sto for mye på skjermen samtidig. Derfor er hver av dem delt i steg med én ny ting om gangen, og all tekst står i ett kort. Siden er bygd med stegene og kartet i `docs/blokk3d.md`, men figurene er tegninger i SVG og ikke 3D-blokker.

| Fane (`?del=`) | Hva som skjer | Filer |
|---|---|---|
| Andesfjellene (`andes`, 8 steg) | Havbunn synker under et kontinent. Alle ordene forklares her | `andes.js`, `subduksjon.js`, `plate.js` |
| Marianegropa (`marianene`, 7) | Havbunn synker under havbunn, og det blir en øybue | `marianene.js`, `subduksjon.js`, `plate.js` |
| Himalaya (`himalaya`, 6) | To kontinenter møtes, og skorpa blir kortere og tykkere | `himalaya.js`, `kollisjon.js` |
| Atlanterhavet (`atlanterhavet`, 7) | Et kontinent revner og blir til et hav | `atlanterhavet.js`, `rift.js` |
| San Andreas (`sanandreas`, 6) | Platene glir forbi hverandre: fast, bøyd, rykk | `sanandreas.js`, `glide.js` |
| Hawaii (`hawaii`, 8) | Plata glir over et hotspot. Til slutt Island, som har både hotspot og midthavsrygg | `hawaii.js`, `hotspot.js` |

Felles: `app.js` (fanene og de gamle adressene), `tegn.js` (tegnebrettet, kamera, navn og kart), `land.js` (fjell, vulkaner og øyer), `platedrift.css`.

## Slik er en fane bygd

Fila med navnet på stedet har bare steg: tekst, tall, kamera og navn. Tegningen ligger i sin egen fil og regnes alltid ut fra tallene i `S`, aldri fra forrige bilde.

```js
const D = hotspot();                                   // { bygg(b, S), liv(k, S, t, T), lever(S) }
return lagFane(rigg, D, { s0, k0: { x, y, d }, steg: [
  { t: 'Plata glir videre', p: '…', s: { gli: 1 }, spor: { gli: [700, 7600] }, ms: 8300, k: { x: -92, y: 72, d: 600 },
    m: [{ t: 'Sloknet', p: S => D.sted(S, 0), d: [-50, -70], vent: 7600 }] } ] });
```

- `bygg(b, S)` går gjennom delene i samme rekkefølge hver gang. `b.p(id, d, { … })` er en flate, `b.g(id, { … }, () => …)` en gruppe og `b.e(navn, id, { … })` et annet element. Brettet endrer bare det som er nytt. Hver `id` må være unik i hele tegningen. `o` er synligheten, og `f` gir `data-feature`, som testen leser.
- `liv` tegner røyk, dråper, bølger og gnister på et lerret oppå, ut fra klokka.
- Kameraet `k` er midten av utsnittet (`x`, `y`) og bredden (`d`) i tegningens mål. Utsnittet legges i den ledige flaten ved siden av kortet. Tegningen må derfor fortsette langt utenfor det som ser ut til å være kanten.
- Navn (`m`): `p` er stedet, fast eller `S => …`, og `d` er hvor langt unna lappen står. Da får den strek og prikk. `vent` er når navnet kommer. Det skal ikke komme før det som pekes på, er der. `over: true` lar navnet stå over kortet.
- Kartsteg: `kart` som i `docs/blokk3d.md`. Navn med `d` får strek her også, og alle navn holdes innenfor bildet. `inn: zoomTil(rigg, { … }, vent)` viser først et vidt kart og zoomer så inn én gang. `m` kan være en funksjon. Den leses på nytt når kartet er framme, så alderen på øyene i Hawaii kommer med selv om eleven svarer underveis. `skarpt: { p, km, maks }` henter flybilder helt nær (Carrizo).
- Kameraet og tallene gjelder til et senere steg endrer dem. Setter du `a` i `k` i ett steg, må steget etter sette den tilbake.
- Blar noen videre før en bevegelse er ferdig, henter `trinn.js` resten inn på et knapt halvsekund. Testen prøver dette i hver fane, for uten det blir tegningen stående halvferdig i alle stegene etter.
- Fra 1440 × 810 og oppover vokser kortet, knappene og navnene i takt med vinduet. Det er felles for alle sidene og står i `docs/blokk3d.md`. Tegningene her regner selv med `skala()`, også på kartet (`over.egen`).

## Hvordan de tegnede stedene begynner

- **Andesfjellene og Marianegropa** begynner med to flate plater side om side, så eleven ser forskjellen før noe skjer og kan svare på hvilken som synker. Møtet mellom dem er nesten loddrett og litt buet, med litt sand i. Det skal ikke røpe svaret. Marianegropa er speilvendt: Stillehavsplata kommer fra høyre, slik den gjør på kartet.
- **Himalaya** viser kalksteinen og fossilet i en lupe, for laget er for tynt og toppene for hvite til at man ellers ser det.
- **Mount Everest i Marianegropa** er i samme målestokk som gropa.

## Plata som synker

Eieren reagerte på at platene så kantete ut i Andesfjellene og Marianegropa, og på et rykk når den ene begynte å synke. Nå er det én tegning og én bevegelse (`subduksjon.js`, med selve plata i `plate.js`):

- **Ett tall styrer hele formen.** `boy` går fra 0 (to flate plater side om side) til 1 (ferdig bøyd). Banen til plata, enden av den, gropa, plata over, sanden og vannet regnes ut fra det samme tallet, så det ligger aldri to tegninger oppå hverandre. `gli` er hvor langt plata har sunket videre etterpå, i tegningens enheter.
- **Enden, fugene og strekene ligger fast i plata** og flytter seg like langt. Enden går gjennom tre former (`ENDE`): nesten loddrett mot naboen, en kile, og en avrundet tunge. Den er aldri skåret rett av.
- **Plata som synker, tegnes etter plata over.** Kanten av den er grensen mellom dem, så det kan ikke bli en glipe. Sanden og bunnen av vannet følger samme linje (`gulv`). I Marianegropa følger også det stive berget i plata over med nedover langs den som synker (`fot`), ellers ligger det varmt berg mellom platene.
- **Etter svaret** går `boy` til 0,08 på 1,6 sekunder, og neste steg fortsetter derfra. Går eleven videre uten å svare, begynner bevegelsen på 0.
- **Platene tegnes bare på nytt når `boy`, `gli`, `kile` eller `fj` endrer seg.** Skal et nytt tall påvirke formen på platene, må det også inn i `nyForm` i `bygg`.
- **`glatt(lagFane(…), rigg, { fart: 'boy' })`** i `tegn.js` brukes av alle fanene. Den lar tallene gli fra det eleven ser, også ved tilbake, prikkene og «Spill av igjen». Motoren setter dem ellers rett til sluttbildet. Det som steget fjerner med en gang, og som alt er borte, står stille (`staar`). Ellers blinker de gamle pilene når steget spilles av igjen.
- **Alt som kommer, kommer fra noe.** Magmakammeret fylles først når magmaen har nådd det (`naadd`), og gnistene går aldri høyere enn magmaen. Vulkanen står på bakken også når landet løftes. Øyene i øybuen vokser opp av havet én etter én, den nærmeste først (`vokst`), og ryker først når de er over vann.
- **Vulkanen i Marianegropa er skåret gjennom**, som plata den står på. Delen under havflata har et blått slør (`vkv`), så eleven ser hvor havet er.
- **Mindre bevegelse:** står maskinen til det, skal alt stå ferdig med en gang. Derfor har `platedrift.css` en regel som slår av overgangene i `.pl-bilde`, og Marianegropa går rett til det nære bildet.
- Kameraet i Marianegropa står bredt (`BREDT`) til plata er på vei ned, og zoomer så inn på gropa (`NAER`).

Måler du bevegelsen, skal farten til enden, merkene, gropa og kanten av plata over begynne på null og øke jevnt. Testen sjekker starten på merkene, at enden og gropa følger med uten hopp, og at platene ligger tett inntil hverandre hele veien. Om kanten er myk og pen, må du se på selv.

## To kontinenter som møtes

Himalaya (`kollisjon.js`) er bygd på samme måte, og eieren reagerte også her på at bildet hakket:

- **Hvert punkt i plata til India har et fast sted** (`X` langs plata og en dybde). Lag, farger og merker følger med når den flytter seg. Også den blå fargen på havbunnen ligger fast i plata. Den ble brun midt i bildet da fargen fulgte stedet i stedet.
- **Alt skjer i samme rekkefølge:** havet lukkes, den sunkne havbunnen ryker, og skorpa presses sammen. `orden` passer på det også når noen blar videre midt i et steg. `losVed` er regnet ut fra tidene i steg 3, så de to må endres samtidig.
- **Går eleven videre midt i en bevegelse**, gjøres resten ferdig på 0,9 sekunder (`RESTEN` i `himalaya.js`).
- Skorpa er opptil 70 km tykk under sørlige Tibet, like nord for de høyeste toppene. Under selve Himalaya er den 40–55 km. Derfor står målestreken til høyre for fjellene.

## Dette kommer fra de gamle figurene

Tegningene er laget på nytt, men bevegelsene og de faglige grepene er eierens:

- **Subduksjon:** plata følger en jevn, buet bane, og merker i havbunnen viser at den flytter seg. Sanden skrapes av litt etter litt. Skjelvene følger plata nedover, og smeltingen skjer i berget over den.
- **Kollisjon:** flak som foldes og skyves over hverandre, og skorpe som blir tykkere både opp og ned. Litt av den smelter sent, uten at det blir vulkaner.
- **Spredning:** de samme stykkene av havbunnen følges like langt ut på begge sider. Ryggen har en dal på toppen. Begynnelsen, der kontinentet revner, er ny.
- **Glidegrense:** vei, gjerde og bekk henger sammen mens grensen sitter fast, bøyes, og rykkes av i skjelvet.
- **Hotspot:** søylen står stille, og øyene følger plata mot nordvest og synker.

Glideren, listene med punkter og knappene i figurene er tatt bort. «Spill av igjen» og prikkene gjør samme nytte. Lenkene til Google My Maps er byttet ut med kartsteg på siden. Nytt er Mount Everest i Marianegropa, fossilet som følger kalksteinen opp, bekken ved Carrizo, aldrene på Hawaii og Island.

## Fakta som er lette å få feil

Kilder og forenklinger for hver fane står bak i-knappen på siden. Sjekk dette når noe endres:

- **Smelting:** vann fra plata, eller lavere trykk, får berget til å smelte. Plata selv smelter ikke til magmaen i vulkanene, og høyt trykk smelter ikke noe. Mantelen er fast.
- **Himalaya:** ikke «over 1 cm i året», og ikke ett sikkert tidspunkt for kollisjonen (mange mener 60–50 millioner år siden).
- **San Andreas:** grensen er ikke en åpen sprekk, og ingen vet når neste skjelv kommer.
- **Hawaii:** aldrene er omtrentlige og gjelder det meste av øya. Maui er ikke sloknet.
- **Øst-Afrika:** kan bli et hav, men det er ikke sikkert.

## Kontroll

```bash
node tests/platedrift.cjs            # alt, knapt to minutter
node tests/platedrift.cjs hawaii     # én fane, 12–22 sekunder («felles» tar adresser, i-knapp og tastatur)
BASE_URL=http://127.0.0.1:8000 VIS=1 node tests/trinn-sider.cjs geografi/platedrift-og-landformer.html 402x780 hawaii 1-8
```

`platedrift.cjs` går gjennom alle stegene på PC og telefon og de tegnede stegene på bred skjerm og i 1920 × 1080, og prøver spørsmålene og rask blaing. Navn, piler og skjelv skal ligge helt inne i bildet og ikke bak kortet, også etter at spørsmålet er besvart. Telefonen får sin egen side i testen, for `mobil` i `tegn.js` leses når siden lastes. Den måler også i tegningene at reglene holder: plata ligger flat til eleven har svart, enden og merkene i den flytter seg like langt, den kommer rolig i gang, dype skjelv ligger inne i plata, det smelter over den, skorpa blir tykkere begge veier, havbunnen er lik på begge sider, magmaen når ikke høyere enn vulkanen som er bygd til nå, grensen er låst før skjelvet, og hotspotet står stille. Den ser ikke om et bilde er pent eller lett å forstå. Se på bildene også, særlig midt i bevegelsene: `trinn.gaa(4); trinn.frys(1800)` i konsollen stanser steg 5 etter 1,8 sekunder. Testnettleseren skjuler rullefelt. Start den med `ignoreDefaultArgs: ['--hide-scrollbars']` for å se siden slik den er på en vanlig PC.

## Gamle adresser

`#indre-plategrenser` og `#indre-hotspot` er brukt i eierens presentasjoner og skal fortsatt virke. `flyttet` i `assets/geography/navigation.js` sender dem til `#indre-platedrift-andes` og `#indre-platedrift-hawaii`. `geografi/plategrenser.html` og `geografi/hotspot.html` er korte sider som sender videre, for flere gamle lenker går dit. Hashen følger med: `#ocean-continent`, `#ocean-ocean`, `#continent-continent`, `#divergent`, `#transform` og `#hotspot` åpner riktig fane. `tests/indre-krefter-meny.cjs` kontrollerer adressene.
