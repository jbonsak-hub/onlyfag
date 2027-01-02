# Geofarer

`geografi/geofarer.html`, i menyen under **Indre krefter** (`geografi.html#indre-geofarer`). Kode i `assets/geography/geofarer/`, bygd med stegene og blokkene i `docs/blokk3d.md`. Målet er at en elev uten forkunnskaper skal forstå hvordan jordskjelv, tsunamier og vulkanutbrudd oppstår.

Hver fane er én fortelling fra et virkelig sted, med én ny ting i hvert steg:

| Fane | Filer | Fortellingen |
|---|---|---|
| Jordskjelv | `skjelv.js` | Tyrkia 2023: stedet, spenningen, bruddet, bølgene, hvorfor noen hus faller, styrke, skjelv i verden og i Norge, og varsling |
| Tsunami | `tsunami*.js` | Andre juledag 2004: fra havbunnen utenfor Sumatra til stranda i Thailand, og så fjellskred og Storegga i Norge |
| Vulkanutbrudd | `vulkan.js` samler `vulkan-inni*`, `vulkan-typer*` og `vulkan-farer*` | Vesuv år 79: hvorfor steinen smelter, utbruddstypene, vulkantypene, hva som kommer ut og hvor langt det når, og hvordan det varsles |

Hver fane har sin egen adresse, så man kan lenke rett til den fra en presentasjon: `geografi.html#indre-geofarer-jordskjelv`, `#indre-geofarer-tsunami` og `#indre-geofarer-vulkan`. `#indre-geofarer` åpner fanen som sist var i bruk, eller den første. Navnene står i `data-deler` på ramma i `geografi.html`.

I tsunamidelen holder kameraet samme bilde hele veien: kartet vippes opp, ramma blir til blokka, og snittet kommer fram. Det ligger i `tsunami-gli.js`, og hvert steg sier med feltet `gli` hvordan kameraet kommer dit (`ned` til en blokk, `opp` til kartet, `inn` i en ny scene). Rødt betyr løftet og blått betyr senket, både for vannet og for havbunnen. Hver del av reisen har sitt eget steg: kartet, blokka, havbunnen, låsingen, bruddet, vannet som løftes, bølgen på åpent hav, grunt vann og stranda. Norge kommer etter det, og rådene på stranda til slutt.

I steget om energi i jordskjelvdelen er gulvet en flate som følger kameraet og tones ut mot kanten. Kulene har riktig rominnhold: hver er 32 ganger så stor som den forrige.

I vulkandelen sørger `vulkan-inni-bytte.js` for at det forrige bildet blir stående til neste 3D-scene er ferdig laget, så ingen ser et tomt bilde.

Vulkanutbrudd har mange steg og er derfor delt i avsnitt. Stegnummeret hvert avsnitt begynner på, står i `vulkan.js`. Flyttes et steg, må tallene der følge med.

## Terreng og data

- Ekte terreng og satellittbilder lages av `scripts/geofarer/utsnitt.py` og ligger i `assets/geography/blokk3d/steder/`.
- `scripts/geofarer/tsunami.py` lager kyst, havbunn og bølgen for tsunamidelen.
- Plategrenser, vulkaner og jordskjelv på kartene er de samme dataene som i Fagsamtale.
- `assets/geography/geofarer/data/vulkan-vesuv-om.*` og `vulkan-ruiz-om.*` er grovere terreng rundt de to stedene, så landskapet fortsetter helt til horisonten. `vulkan-janmayen.*` er øya i 20 meters ruter. De har samme format og de samme kildene som utsnittene i `blokk3d/steder/`.

## Fakta

Kilder og usikkerhet står i `docs/indre-krefter-fakta/` (`jordskjelv.md`, `tsunami.md`, `vulkan.md`). Det er lett å skrive noe galt her, så sjekk dette når tekstene endres:

- **Smelting:** Vann fra plata som synker, og lavere trykk får mantelen til å smelte. Høyt trykk gjør det vanskeligere å smelte.
- **Glohet aske (pyroklastiske strømmer):** ofte rundt 100 km/t og flere hundre grader. Ikke oppgi toppfarten som vanlig.
- **Gjørmestrømmer (laharer):** 30–60 km/t er vanlig.
- **Kaldere klima:** Det er svovelgassen som kjøler, ikke asken.
- **Tsunami:** Havet trekker seg ikke alltid tilbake først, og også skred og vulkaner kan lage tsunamier.
- **Styrke:** Si «styrke 7,8», ikke «Richters skala». Ett trinn opp er omtrent 32 ganger mer energi.
- **Vesuv:** Ikke oppgi klokkeslett som sikre.

## Den gamle adressen

Tsunami hadde tidligere en egen side. `geografi.html#indre-tsunami` og `geografi/tsunami.html` er delt med elever og åpner nå tsunamidelen her. Det styres av `flyttet` i `assets/geography/navigation.js` og av den korte siden `geografi/tsunami.html`.
