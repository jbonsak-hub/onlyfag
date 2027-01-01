# Platedrift og landformer

`prototyper/platedrift-og-landformer.html`, kode i `assets/geography/platedrift/`. Siden skal erstatte Plategrenser (`geografi/plategrenser.html`) og Hotspot-vulkanisme (`geografi/hotspot.html`) når eieren har prøvd den. Til da skal de gamle sidene stå urørt.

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

- **Andesfjellene og Marianegropa** begynner med to flate plater side om side, så eleven ser forskjellen før noe skjer og kan svare på hvilken som synker. Marianegropa er speilvendt: Stillehavsplata kommer fra høyre, slik den gjør på kartet.
- **Himalaya** viser kalksteinen og fossilet i en lupe, for laget er for tynt og toppene for hvite til at man ellers ser det.
- **Mount Everest i Marianegropa** er i samme målestokk som gropa.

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
BASE_URL=http://127.0.0.1:8000 VIS=1 node tests/trinn-sider.cjs prototyper/platedrift-og-landformer.html 402x780 hawaii 1-8
```

`platedrift.cjs` går gjennom alle stegene på PC og telefon og de tegnede stegene på bred skjerm og i 1920 × 1080, og prøver spørsmålene og rask blaing. Navn, piler og skjelv skal ligge helt inne i bildet og ikke bak kortet, også etter at spørsmålet er besvart. Telefonen får sin egen side i testen, for `mobil` i `tegn.js` leses når siden lastes. Den måler også i tegningene at reglene holder: dype skjelv ligger inne i plata, det smelter over den, skorpa blir tykkere begge veier, havbunnen er lik på begge sider, magmaen når ikke høyere enn vulkanen som er bygd til nå, grensen er låst før skjelvet, og hotspotet står stille. Den ser ikke om et bilde er pent eller lett å forstå. Se på bildene også, særlig midt i bevegelsene: `trinn.gaa(4); trinn.frys(1800)` i konsollen stanser steg 5 etter 1,8 sekunder. Testnettleseren skjuler rullefelt. Start den med `ignoreDefaultArgs: ['--hide-scrollbars']` for å se siden slik den er på en vanlig PC.

## Når siden tar over

1. Flytt siden til `geografi/platedrift-og-landformer.html`. Stiene i fila virker der også. Fjern lenken i `prototyper/index.html`, og rett `SIDE` og siste linje i `felles` i testen.
2. I `geografi.html`: bytt de to menypunktene med «Platedrift og landformer», og de to seksjonene med én:
   ```html
   <section class="page-section" id="indre-platedrift" aria-label="Platedrift og landformer"><iframe class="trinn-ramme" title="Platedrift og landformer" data-deler="andes marianene himalaya atlanterhavet sanandreas hawaii" data-src="geografi/platedrift-og-landformer.html?embedded=1&amp;v=…" allow="fullscreen"></iframe></section>
   ```
   Da får hver fane sin egen adresse, for eksempel `#indre-platedrift-himalaya`. Ta bort `embed.js` og `embed.css` for `plate-boundaries` og `hotspot`. Menyen i `assets/geography/quiz-assets/kart-meny.js` må få samme endring.
3. **`#indre-plategrenser` og `#indre-hotspot` er delt med elever og skal fortsatt virke.** Legg dette først i `openLink` i `assets/geography/navigation.js`, og bygg filene på nytt med `scripts/build-geography-quiz-assets.cjs`:
   ```js
   const flyttet = { '#indre-plategrenser': '#indre-platedrift-andes', '#indre-hotspot': '#indre-platedrift-hawaii' }[location.hash];
   if (flyttet) history.replaceState(null, '', location.pathname + location.search + flyttet);
   ```
   Dette er prøvd med en kopi av geografisiden. `location.replace` virker ikke, for da tømmer `trinn/embed.js` adressen før seksjonen er åpnet.
4. La `geografi/plategrenser.html` og `geografi/hotspot.html` stå igjen som korte sider som sender videre, slik `geografi/arstider-solbane.html` gjør. Flere quizsider lenker til dem. Ta med hashen: `#ocean-continent`, `#ocean-ocean`, `#continent-continent`, `#divergent`, `#transform` og `#hotspot` åpner riktig fane på den nye siden. `hotspot.html` sendes til `#hotspot`.
5. Rett lenkene i `assets/geography/fagstoff-indre/temaer.js`, og legg sidenavnet til i lista over indre krefter i `assets/usage.js`.
6. Fjern `assets/geography/plate-boundaries/`, `assets/geography/hotspot/`, `tests/plate-boundaries.cjs`, `scripts/export-plate-boundaries.cjs` og `docs/plate-boundaries.md`. I `tests/earth-hotspot.cjs` og `docs/earth-and-hotspot.md` skal delen om jordas lag bli stående. Rett `tests/inner-forces-resources.cjs`, som klikker på lenken til Plategrenser.
