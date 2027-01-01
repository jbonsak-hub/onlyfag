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
| `oslofeltet*.js`, `nordsjoen*.js`, `atlanteren*.js` | Oslofeltet, olja i Nordsjøen og Atlanterhavet |
| `norge.js`, `fjord.js`, `oslo.js` | blokkene med ekte terreng |

Hvert steg skal ha én hendelse, et sted eleven kan kjenne igjen og et svar på «hva så?». Nye steg settes inn i fila for den tida de hører til. Kapitlene og prikkene ordner seg selv.

- **Scenenumre:** hver 3D-scene har sitt eget nummer i `S.scene`. To steg etter hverandre med samme nummer deler scene, og da blir det ingen toning mellom dem. Skal bildet skifte helt, må nummeret være nytt. Sletta (steg 4) og den skrå blokka (steg 5) har derfor hvert sitt.
- **Nordsjøen** er fire steg: havbunnen synker, plankton dør og synker, slammet blir til olje, og olja blir fanget. Det er samme blokk hele veien.
- **Telefon:** noen lapper flyttes eller utelates når flaten er smal (`innerWidth < 700`), for eksempel «Mantelen» i steg 4 og «Ny havbunn» når havet er for smalt til å få plass til navnet.

## Kloden

- `klode_rot.py` regner ut hvor hvert kontinent ligger. Fra i dag til 430 mill. år siden følges platemodellen. Før det er breddegradene tatt fra magnetiske målinger (`LAT`), og Grønland og Nord-Amerika er flyttet så Øst-Grønland ligger ved 10° sør. Da blir Iapetushavet nesten 5000 km bredt.
- `klode_kart.py` lager kystlinjer, fjell og «ungt land». `ungt()` er land som ikke fantes i eldre tid, for eksempel Island. Det får en uregelmessig kyst og vokser fram av havet når tida kommer dit.
- Landene har dagens form, så elevene kjenner dem igjen. Klimabeltene og fjellene er tegnet etter breddegrad og alder.
- `node tests/norgesklode.mjs` sjekker breddegradene, bredden på havet og farten.

## Fakta
Grunnlaget med kilder og usikkerhet ligger i `docs/indre-krefter-fakta/norge-1.md` (til 400 mill. år siden) og `norge-2.md` (etter). Viktigst når noe endres:

- Ikke oppgi breddegrad før 550 mill. år siden. Før 430 kan den være 10–15° feil, og lengdegraden er valgt.
- Baltika dykket mot **vest** under Grønland, og flakene ble skjøvet mot **øst** og sørøst.
- Isen var tykkest over Nord-Sverige (opptil 3 km). Ikke oppgi en tykkelse for et sted i Norge.
- Hvorfor Norge ligger så høyt, er omstridt. Derfor kan eleven velge mellom to forklaringer.
- Høyder og lag er overdrevet i snittene. Det står under «i».
