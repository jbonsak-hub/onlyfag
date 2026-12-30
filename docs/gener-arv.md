# Gener og arv

Prototype for vg1 naturfag på `/prototyper/gener-arv.html`. Den erstattet en eldre modul med samme adresse 30. desember 2026. Den gamle ligger i git-historikken.

Eieren har bedt om at denne modulen skal være den andre moduler strekker seg etter: visuelt sterk, komplett og styrt av det elevene skal lære.

## Oppbygning

Sju temaer: Celler og DNA, Proteinsyntesen, Celledeling, Mutasjoner, Arv og miljø, Evolusjon, Bioteknologi. Hvert tema har fire visninger.

| Visning | Innhold | Filer |
|---|---|---|
| Kom i gang | 56 kapitler. Et fenomen først, noe å gjøre, én idé om gangen, og øving til slutt | `start/<tema>.js` og `start/<tema>-1.js` … |
| Fagstoff | 36 korte oversikter med figur eleven kan styre. Proteinsyntesen har en film på 72 sekunder | `fagstoff/<tema>.js`, `fagstoff/protein-film.js` |
| Oppgavebank | 109 oppgaver på tre nivåer, gruppert i en nummerert sti. Mange får nye tall eller figurer for hver gang | `bank/<tema>.js` |
| Begreper | 124 begreper med søk, alfabetisk liste og kort | `terms.js`, `words.js` |

I tillegg: Blandet øving, Alle begreper og Begreper flashcards på tvers av temaene.

Adresser: `#<tema>/<kom-i-gang|fagstoff|oppgaver|begreper>/<del>` og `#alle/<oppgaver|begreper|kort>`.

Hemoglobin går igjen gjennom modulen. Eleven møter det i det første kapitlet om proteiner, leser starten av genet, bytter én bokstav og får sigdceller, og ser til slutt en behandling med CRISPR.

## Felles verktøy i `kit/`

| Fil | Oppgave |
|---|---|
| `paint.js` | Bilder, baser, tråder, celler, etiketter. `stampCell` tegner ferdige cellebilder. Bruk den når scenen har mer enn omtrent 50 celler |
| `lesson.js` | Bygger på `naturfag/bolger-straling/lesson-kit.js` |
| `overview.js` | Fagstoffsidene |
| `bank.js` | Oppgavetypene, hint, tilbakemelding, prosent og repetisjon |
| `carry.js`, `spots.js`, `sort.js` | Brikker som kan dras, trykkes og styres med tastatur |
| `ribosome.js`, `polymerase.js`, `fold.js` | Proteinsyntesen |
| `division.js`, `karyotype.js`, `family.js`, `peas.js`, `gel.js`, `vessel.js`, `cells.js` | Figurer som brukes flere steder |

`fold.js` folder kjeden mens eleven ser på. Den ender i den målte formen til en ekte hemoglobinkjede.

Framgang lagres i `onlyfag-gener-v2`. Bare første svar på en oppgave teller, og svar etter hint eller fasit teller ikke.

## Farger

A oransje, T blå, G gul, C grønn, U lilla. Kromosomer fra mor er røde, fra far blå. Den store delen av ribosomet er blå, den lille grønn. Bruk de samme fargene i nye figurer.

## Bilder

Alle bildene i `art/` er laget til modulen.

- **Molekylene** er tegnet atom for atom etter strukturer i Protein Data Bank, som er fri å bruke: ribosom 6Y0G, RNA-polymerase 1I6H, DNA 1BNA, nukleosom 1KX5, hemoglobin 1GZX, amylase 1SMD, antistoff 1IGT, kollagen 1BKV, insulin 3I40, CFTR 5UAK, opsin 1U19, Cas9 5F9R, Taq-polymerase 1TAU.
- **Celler, dyr og planter** er tegnet med egne 3D-former i GLSL.

Skriptene ligger i `scripts/gener-arv/`. De trenger Python med numpy og Pillow, og Playwright. Strukturene lastes ned fra `https://files.rcsb.org/download/<ID>.cif.gz`.

```bash
export GENER_ARV_WORK=/en/mappe
mkdir -p $GENER_ARV_WORK/pdb $GENER_ARV_WORK/art $GENER_ARV_WORK/clay
python3 scripts/gener-arv/ribosome.py
python3 scripts/gener-arv/molecules.py ribo pol prot nuc dna
node scripts/gener-arv/clay.cjs animal:1100:900
python3 scripts/gener-arv/pack.py animal hemoglobin
```

## Faglige valg

- DNA-tråden som leses, og kopien mRNA vises med de samme formene, slik at eleven ser hvorfor A passer med T eller U, og G med C.
- Ribosomet, tRNA og mRNA er tegnet i samme målestokk. Farten er satt ned.
- Tegningene viser fire kromosomer i celledeling. Teksten sier at mennesker har 46.
- Det som ligger utenfor læreplanen, for eksempel genregulering med merker på DNA, presenteres som noe nytt, og fakta gis i oppgaven.
- Tall om mutasjoner, arv, lovverk og behandling er hentet fra kildene i modulen. Lovverket kan endre seg og bør sjekkes når modulen oppdateres.

## Tester

```bash
node tests/gener-arv.cjs
node tests/gener-arv-browser.cjs [tema,tema] [--mobile] [--dark] [--size=1280x680] [--shots=mappe]
node tests/gener-arv-start.cjs [tema|tema/kapittel,…] [--mobile] [--dark] [--reduced] [--shots=mappe]
```

Den første sjekker innholdet og tar et sekund. Den andre svarer feil og riktig på alle oppgavene. Den tredje går gjennom alle kapitlene i Kom i gang til de er merket som ferdige. De to siste måler også om innholdet får plass på skjermen. Kjør gjerne temaene hver for seg samtidig.

Øk versjonsmerket `?v=` i alle filene i modulen samtidig når noe endres. Testen sier fra hvis de er ulike.
