# Oslo-quizen (`/geografi/oslo-bydeler.html`)

Oslo vist som en modell: ekte bygninger, trær og relieff i Oslo, dempede nabokommuner, og alt lenger ute
tonet helt bort. Modulen er selvstendig og bruker ikke den felles kartmotoren `statle-*.js`. Panelet deler
stilark, id-er og topp 10-tjeneste med de andre kartquizene.

| Fil | Innhold |
| --- | --- |
| `assets/geography/oslo-quiz/quiz.js` | Kamera, flisvisning, områder, navn, runder, poeng, kartlag |
| `assets/geography/oslo-quiz/quiz.css` | Alt som gjelder kartet, pluss rundevalget |
| `assets/geography/oslo-quiz/omrader.json` | 43 områder og grenselinjer |
| `assets/geography/oslo-quiz/fliser/{dag,natt}/z-x-y.webp` | Modellen i fem nivåer; `oversikt.json` sier hvilke fliser som finnes |
| `assets/geography/oslo-quiz/{tone,slor}.webp` | Uttoningen utenfor Oslo, og det motsatte |
| `assets/geography/oslo-quiz/KILDER.md` | Kilder og lisenser (lenket fra siden) |
| `scripts/oslo-quiz/` | Byggeskriptene |

Endres noe i modulen, må `?v=o1` økes i HTML-siden **og** i `V` øverst i `quiz.js`.

## Runder

- **Bydeler** (15, forvalgt), **Øyer** (9) og **Alle** (43). Valget huskes i `onlyfag-oslo-runde`.
- Bare **Alle** sendes til topp 10-tjenesten, med uendret `variant: "oslo-areas-v5"` og de samme 43 navnene.
  Ikke endre navn eller antall uten ny variant i `services/geography-scores`. De korte rundene lagrer egen
  rekord i nettleseren (`onlyfag-oslo-rekord-*`).
- Poeng: 100/75/50/0 etter antall forsøk. Etter tre feil blinker riktig område til det blir funnet.
- Klikk på et sted utenfor runden viser navnet uten å telle som feil. Sentrum er ikke en bydel, og er derfor
  bare med i **Alle**.
- Ligger klikket i målet, er det riktig også når et mindre område ligger oppå (`h` i dataene): Bygdøy er en del
  av bydel Frogner, og Nøklevann ligger i Østmarka.

## Kart

Koordinatene er de samme som i `assets/geography/oslo-bydeler/`: EPSG:25833, der én enhet er 124,14 m og
`x = 16 + (øst − 190000)/124,14`, `y = 16 + (6720000 − nord)/124,14`. Tallene i `omrader.json` er ganget med 100.
Modellen dekker x 494–750 og y 466–722. Nivå z har 2^(z+1) piksler per enhet. Det fineste (3,9 m per piksel)
finnes bare der det er bebyggelse.

- Tre synlige kartvalg oppe til venstre: modell, terreng (det lokale, navnløse relieffet) og satellittfoto.
  Bytte av kartlag beholder runden og utsnittet. Terreng og satellitt tones ut utenfor Oslo som modellen.
- Mørk modus viser den samme modellen om natten, med lys fra veier og bygninger. Lysene er tegnet ut fra
  kartdata, ikke fotografert.
- I **Alle** viser lupen øyene forstørret. Den bruker de samme områdene (`<use>`), så klikk og farger følger med.
- Fargen i fjorden viser avstand til land, ikke målt dybde. Bygninger og terreng er noe forhøyet.
- Kartet skal aldri vise navn på svar mens runden pågår.

## Bygge på nytt

Kjør i en tom arbeidsmappe utenfor depotet. Python med `numpy scipy pillow shapely pyproj rasterio pyarrow numba requests`.

```sh
S=/sti/til/onlyfag/scripts/oslo-quiz; M=/sti/til/onlyfag/assets/geography/oslo-quiz
python $S/hent.py base water id,geometry,subtype,class,names,is_salt,level
python $S/hent.py base land id,geometry,subtype,class,names,elevation
python $S/hent.py base land_use id,geometry,subtype,class,names
python $S/hent.py divisions division_area id,geometry,subtype,class,names,admin_level,region
python $S/hent.py buildings building id,geometry,subtype,class,height,num_floors
python $S/hent.py transportation segment id,geometry,subtype,class,names,rail_flags,road_flags
python $S/hoyder.py
for d in dekke dekke2 vann bygg oslo; do python $S/lag.py 8 $d; done
python $S/omrader.py && cp omrader.json $M/
python $S/modell.py felles
for t in dag natt; do for y in 0 1 2 3; do for x in 0 1 2 3; do python $S/modell.py rute $t $x $y; done; done; done
python $S/fliser.py dag $M; python $S/fliser.py natt $M; python $S/fliser.py tone $M
```

`omrader.py` stopper hvis de 43 navnene ikke stemmer med `oslo-bydeler/oslo.json`. Grensene er bygget som en felles
dekning, så naboer deler nøyaktig samme linje.

Test: `node tests/oslo-quiz.cjs`.
