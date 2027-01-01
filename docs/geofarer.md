# Geofarer

`geografi/geofarer.html`, i menyen under **Indre krefter** (`geografi.html#indre-geofarer`). Kode i `assets/geography/geofarer/`, bygd med stegene og blokkene i `docs/blokk3d.md`. Målet er at en elev uten forkunnskaper skal forstå hvordan jordskjelv, tsunamier og vulkanutbrudd oppstår.

Hver fane er én fortelling fra et virkelig sted, med én ny ting i hvert steg:

| Fane | Filer | Fortellingen |
|---|---|---|
| Jordskjelv | `skjelv.js` | Tyrkia 2023: stedet, spenningen, bruddet, bølgene, hvorfor noen hus faller, styrke og varsling |
| Tsunami | `tsunami*.js` | Japan 2011 fra havbunnen til kysten i ett og samme bilde, og så fjellskred og Storegga i Norge |
| Vulkanutbrudd | `vulkan.js` samler `vulkan-inni*`, `vulkan-typer*` og `vulkan-farer*` | Vesuv år 79: hvorfor steinen smelter, utbruddstypene, vulkantypene, hva som kommer ut og hvor langt det når, og hvordan det varsles |

Hver fane har sin egen adresse, så man kan lenke rett til den fra en presentasjon: `geografi.html#indre-geofarer` (jordskjelv), `#indre-geofarer-tsunami` og `#indre-geofarer-vulkan`. Navnene står i `data-deler` på ramma i `geografi.html`.

Vulkanutbrudd har mange steg og er derfor delt i avsnitt. Stegnummeret hvert avsnitt begynner på, står i `vulkan.js`. Flyttes et steg, må tallene der følge med.

## Terreng og data

- Ekte terreng og satellittbilder lages av `scripts/geofarer/utsnitt.py` og ligger i `assets/geography/blokk3d/steder/`.
- `scripts/geofarer/tsunami.py` lager kyst, havbunn og bølgen for tsunamidelen.
- Plategrenser, vulkaner og jordskjelv på kartene er de samme dataene som i Fagsamtale.

## Fakta

Kilder og usikkerhet står i `docs/indre-krefter-fakta/` (`jordskjelv.md`, `tsunami.md`, `vulkan.md`). Det er lett å skrive noe galt her, så sjekk dette når tekstene endres:

- **Smelting:** Vann fra plata som synker, og lavere trykk får mantelen til å smelte. Høyt trykk gjør det vanskeligere å smelte.
- **Glohet aske (pyroklastiske strømmer):** ofte rundt 100 km/t og flere hundre grader. Ikke oppgi toppfarten som vanlig.
- **Gjørmestrømmer (laharer):** 30–60 km/t er vanlig.
- **Kaldere klima:** Det er svovelgassen som kjøler, ikke asken.
- **Tsunami:** Havet trekker seg ikke alltid tilbake først, og også skred og vulkaner kan lage tsunamier.
- **Styrke:** Si «styrke 7,8», ikke «Richters skala». Ett trinn opp er omtrent 32 ganger mer energi.
- **Vesuv:** Ikke oppgi klokkeslett som sikre.

## Den gamle tsunamisiden

`geografi.html#indre-tsunami` er den eldre animasjonen. Den står i menyen til den nye er godkjent. Adressen skal virke også etterpå, for den er delt med elever.
