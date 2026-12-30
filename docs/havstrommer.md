# Havstrømmer

Modul om havstrømmer: `geografi/havstrommer.html`, vist under Vær og klima på `/geografi#havstrommer` gjennom `assets/geography/romlab-embed.js`. Koden ligger i `assets/geography/havstrom/`, dataskriptene i `scripts/havstrom/` og testen i `tests/havstrommer.cjs`.

## Hva elevene skal sitte igjen med

Eieren ba om å ta utgangspunkt i at elevene ikke kan noe fra før, bruke kart godt, vise hele verdenskartet koblet til vindmønsteret, og **ikke gi inntrykk av at de må kunne mange strømmer**. Golfstrømmen og El Niño er viktigst. Navnene på de andre strømmene er noe man kan se på, ikke noe som prøves. «Sett navn på strømmene» bruker bare fem.

| Del | Innhold |
|---|---|
| Badeendene | Containerulykken 10. januar 1992. Gjett hvor de strandet, følg driften, slipp egne ender. |
| Drivkreftene | «Bygg et hav»: slå vind, land og jordrotasjon av og på, og sammenlign med Atlanterhavet. |
| Verdenskartet | Alle de store strømmene, vinden, de fem ringene, varmt og kaldt, Vestavindsdriften. |
| Golfstrømmen | Virkelige bøyer fra Florida til Møre, én dag på nært hold, postskipene i 1769, 60° nord, hvorfor Norge er mildt. |
| Dypet | Snitt gjennom Atlanterhavet, kar med temperatur og salt, dypvannsdannelse, smeltevann, klimamodeller. |
| El Niño | Peru, oppvelling, fiskeområder i verden, vanlig år, 1997–98 måned for måned, nedbør, 2026. |
| Oppdrag | And til Norge, Columbus, navn på kartet, varm eller kald, El Niño-detektiv, forklar med egne ord. |

## Oppbygning

- `app.js` styrer deler og trinn. Hver `del-*.js` gir en liste med trinn: `{ tekst, neste, kart, start }`. `kart` beskriver hele kartoppsettet, og det som ikke nevnes, slås av. Alt et trinn lager med `a.*`, ryddes bort når trinnet er over.
- `kart.js` er kartmotoren (WebGL 2, uten bibliotek): sylindrisk projeksjon som går fra Miller-lignende til Mercator når man zoomer, rulling rundt jorda, fargelag på havet, is, relieff på land, og partikler for strøm og vind. Navn er vanlige HTML-elementer oppå kartet.
- `ender.js` er drivmodellen: gjennomsnittsstrøm + 1 % av vinden + tilfeldig spredning (3000 m²/s). Med dette når de første endene Alaska etter omtrent 265 døgn. I virkeligheten ble de første funnet etter 311.
- `modellhav.js` (Stommel 1948), `snitt.js` (snitt og kar), `peru.js` (oppvelling) tegnes på eget lerret.
- `data.js` leser rutenettene. En `.bin` er gzip av byte, delta-kodet langs radene. `data/meta.json` beskriver form og skala.
- Ved redusert bevegelse vises stillbilder av strømmene, og simuleringene går raskt til resultatet.
- `window.havstrom.vis(del, trinn)` åpner et bestemt trinn. Adressen kan ende på `#golf`, `#nino` osv.

## Data

Alt er hentet fra åpne kilder og lagret lokalt (omtrent 2,5 MB, det meste lastes først når det trengs).

| Fil | Kilde | Skript |
|---|---|---|
| `strom`, `golf`, `nino-strom`, `ekvator`, `atlanter` | HYCOM GOFS 3.1-reanalyse på AWS (528 øyeblikksbilder 1994–2015; én dag 10. mai 2009; månedsbilder 1997–98) | `hycom.py`, `snittstrom.py`, `verden.py`, `nino.py`, `snittatl.py` |
| Havbunnen i `atlanter` | Terrengfliser på AWS (ETOPO1/GEBCO) | `dybde.py` |
| `temp`, `vinter`, `nino-temp` | NOAA OISST, normal 1991–2020 | `oisst.py` |
| `vind`, `nino-vind`, `regn`, 60° nord i `linjer.json` | ERA5 | `era.py` og `scripts/klimaoppgaver/era5.py` |
| `plankton` | NASA klorofyll fra MODIS, lest fra månedsvideoen | `klorofyll.py` |
| bøyene i `linjer.json` | NOAA Global Drifter Program: bøye 55110 (Florida, 2005) og 25371 (2000–2002) | `boyer.py` |
| omveltingen i `linjer.json` | CMIP6 `msftmz` ved 26,5° N, historisk + SSP2-4.5, åtte modeller | `amoc.py` |
| `kyst` | Natural Earth 1:50 mill. (world-atlas) | `bygg.py` |

Skriptene kjøres fra en arbeidsmappe med undermappene `raa/` og `ut/`. `python scripts/havstrom/bygg.py raa <klimalager> <world-atlas> [navn …]` pakker det ferdige datasettet. Øk `V` i `data.js` når data endres.

## Faglige valg

- Oppvelling forklares med at vinden skyver overflatevannet ut fra land. At vinden egentlig blåser langs kysten og at jordrotasjonen fører vannet ut, står under «Kilder og modell».
- Norge har ikke jevn oppvelling. Det gode fisket forklares med vinterblanding, lys om våren og møtet mellom varmt og kaldt vann.
- Mildt klima i Norge skyldes havet **og** vestavindene. Tallet 10–15 grader er fra Bjerknessenteret og gjelder begge deler samlet.
- Svekkes omveltingen, stopper ikke den vinddrevne Golfstrømmen. Teksten skiller mellom de to.
- El Niño i 2026 omtales som «svært kraftig», med måned og år. Påstander om rekord er utelatt. Oppdater teksten og `nino-*` når 2027 er i gang.
- Sørlige Afrika er tatt med for å vise at mønsteret ikke slår til hver gang.

## Test

```
BASE_URL=http://localhost:8123 node tests/havstrommer.cjs [pc|bred|mobil|innfelt|innmobil] [1|2|3]
```

Testen åpner alle trinn, løser oppgavene og kontrollerer at tekst og knapper får plass i tre størrelser, og slik modulen vises på `/geografi` (`innfelt` og `innmobil`). Den trenger nettleser med WebGL 2 (programvaretegning er nok). `LOGG=1` skriver ut resultatene av simuleringene.
