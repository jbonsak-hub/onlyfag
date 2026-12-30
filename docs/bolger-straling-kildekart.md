# Bølger og stråling – prototype

Ferdige temaer ligger under Bølger og stråling på `/naturfag.html`. UV, ozon og drivhuseffekten ligger fortsatt på `/prototyper/bolger-straling.html`. Lenker til de flyttede temaene videresendes.

## Innhold

| Undertema | Fagstoff og modeller | Oppgaver |
| --- | --- | ---: |
| Bølger | Amplitude, frekvens, periode, bølgelengde, bølgefart; langs/tvers; stående bølger | 12 |
| Bølgefenomener | Refleksjon, absorpsjon, brytning, interferens, bøyning, resonans, dopplereffekt | 14 |
| Elektromagnetisk stråling | Spekter, fotonenergi, anvendelser, RGB | 12 |
| Stråling fra atomet | Energinivå, eksitasjon, emisjon/absorpsjon, hydrogenlinjer, nordlys | 12 |
| Stjerner og universet | Strålingskurve, temperatur, spektrallinjer, forskyvning, stjerneliv, Big Bang | 14 |
| Trådløs kommunikasjon | Sender/mottaker, binær informasjon, bærebølge, ASK/FSK, mobilnett | 12 |
| Radioaktivitet | Isotoper, henfall, reaksjoner, serier, halveringstid, C14 | 18 |
| Stråling og strålevern | Skjerming, feltavbøyning, dose, bakgrunn/radon, bruk, fisjon/fusjon | 17 |
| UV, ozon og klima | UV-typer, ozon, drivhus, albedo, energibalanse | 14 |

Totalt 123 oppgaver. Flervalg, tallkontroll og åpne forklaringer med veiledende svar. Oppgavevalg, egenvurdering, bokmerker og tekstutkast lagres lokalt. Flervalgsrekkefølge blandes deterministisk per oppgave. Modeller kjøres bare for aktivt tema, stopper i skjulte faner og tar hensyn til redusert bevegelse.

## Gjennomgåtte undervisningskilder

Alle 20 filer ble lest i fulltekst, inkludert fortsettelsen av PDF-samlingen på 40 sider. Oppgavetyper og faglig omfang er samlet, ikke duplisert.

1. Bølger og fenomener 1KDAA, 2425).pptx
2. Bølgefenomener, stasjonsundervisning.pptx
3. Bølger og stråling.pdf
4. Oppgaver til introduksjon til stråling.docx
5. Noen flervalgsoppgaver i bølger og stråling.docx
6. Radioaktivitet (1KDAA, 2025).pptx
7. Nedbrytningsserie.pptx
8. Oppgaveark - alfa, beta, gamma (2025).docx
9. Oppgaveark2, radioaktivitet.docx
10. Stafett Radioaktivitet.docx
11. Repetisjonsspørsmål, stråling og radioaktivitet.docx
12. Mulige åpneish oppgaver til radioaktivitet.docx
13. Stråling, verdensrommet (1KDAA, des24).pptx
14. Stråling3, UV, ozonlaget, drrivhuseffekten (nov18).pptx
15. Oppgaver til stråling fra atomet.docx
16. Oppgaver om universet.docx
17. Oppgave, forsøk og bruk av ioniserende stråling.docx
18. Radiation_Dose_Chart_by_Xkcd.png
19. Prøve i bølger, stråling og radioaktivitet (1KDAA, 2025).pdf
20. Prøve naturfag kap 4.1 - 4.5 (Anders).docx

Figurbegrensning: flere innebygde prøvefigurer og Word-formler er ikke tolkningsbare i tekstuttrekket. Sidemodus returnerte bildepekere, og forsøk på originalnedlasting feilet. Gamle bokstavfasiter er derfor ikke gjettet; nye selvstendige figurer og eksplisitte oppgaveverdier er laget. Dosekartet er brukt som tematisk innspill, ikke som kilde for OCR-tall.

## Faglige rettinger

- Ved brytning: frekvensen bevares; lavere fart gir kortere bølgelengde.
- Solnedgang forklares med bølgelengdeavhengig spredning, ikke bare absorpsjon av blått lys.
- Frekvens knyttes til energi per foton, ikke automatisk total intensitet. Mikrobølger inngår i radiobølgeområdet.
- Hvitt kan lages med RGB; det krever ikke alle synlige bølgelengder. Vannoverflatebølger er mer sammensatte enn den enkle tversmodellen.
- Balmer-eksempler bruker synlige 3→2, 4→2, 5→2 og 6→2; ikke alle overganger til nivå 2 er synlige.
- Temperatur bestemmer ikke stjernestørrelse alene. Universet blir gjennomsiktig når frie elektroner bindes til atomer; kvarker dannet ikke direkte atomkjerner etter tre minutter.
- UVA kan skade hud; UVB/UVC er ikke en presis universell grense mellom ikke-ioniserende og ioniserende. O₂ og O₃ bidrar til UV-skjerming.
- Alfa/beta/gamma sammenliknes med dose, sted og skjerming som kontekst; ingen kategorisk rangering av risiko eller betaenergi.
- Gamma dempes gradvis. Bly med null tykkelse virker som ingen skjerm. Halveringstid beskriver opprinnelige kjerner; henfallsproduktene forsvinner ikke.
- Pa-234m skilles fra Pa-234; gamma vises fra eksplisitt eksitert kjerne. Ba-137m-forsøk omtales ikke som betahenfall av stabilt Ba-137.
- 1 kg Th-234 med ca. 24 døgns halveringstid gir ca. 0,03 g etter ett år, ikke 30 g. Eldre doseterskler og daterte prognoser videreføres ikke.

## Vedlikehold og kontroll

Inngangssiden og `bolger-straling/app.js` eier navigasjon, animasjonsklokke og oppgavebank. De fire fagfilene eksporterer temaer med fagstoff, begreper, spørsmål, ressurser og monteringsfunksjoner. Ingen byggesteg eller tredjepartsbiblioteker kreves.

Kjør `node tests/bolger-straling.cjs --data-only` for dataintegritet og uavhengig kontroll av 24 regnesvar. Nettlesertesten kjører samme fil uten flagg, med `PLAYWRIGHT_MODULE` og eventuelt `BROWSER_EXECUTABLE`. Lokal nettleserstart var blokkert av Windows-miljøet ved opprettelsen; visuell test skal ikke rapporteres som bestått uten faktisk gjennomkjøring.

Etter publisering ble faktisk nettleserkontroll gjennomført på `https://onlyfag.no/prototyper/bolger-straling.html`: alle 27 kombinasjoner av tema/visning ble åpnet, samtlige fagstoff- og oppgavesider passet i 390 px bredde, og alle fagstoffsider passet i 320 px. Det ble kontrollert at modellvalg og glidere oppdaterer figurene, at riktige flervalgs- og desimalsvar gir tilbakemelding, og at mestring, bokmerker og tekstutkast overlever ny innlasting. Skipplenken bevarer valgt tema; mobilmeny åpner/lukker. Skjermbilder av hovedside, mobilside og refleksjonsmodell i mørk visning ble inspisert. Ingen JavaScript-feil ble registrert. Dette supplerer datatesten; den lokale Playwright-testen var fortsatt blokkert før nettleserstart.

Primærressurser: NASA om EM-spekter, stjerner og universet; DSA om stråling, dose og radon; WHO om UV; PhET for videre utforsking. Lenkene står under hvert tema.

## Kompakt visning og nye modeller, 14. november 2026

- Temasider har bare hovedtittel; de ekstra overskriftslinjene og ingressene er fjernet. Animasjonsfart og pauseknapp er fjernet etter ønske. Nettleserens preferanse for redusert bevegelse respekteres fortsatt.
- Diagrammer har kortere viewBox og strammere geometri, begrenset visningshøyde og samlede kontroller. Lange modellmerknader og det store kjernefeltet i halveringsmodellen ligger i åpne/lukke-felt. Temafaner følger med ved rulling.
- `wave-basics.js` eier bølgegrunnlaget. Begreper står i rader ved siden av formler, forklaring og regneeksempel. Modusvelgeren viser tversbølge, langsbølge, stående bølge, drevet/dempet huske, lyd fra membran til trommehinne og vannpartikkelbaner som avtar med dybden.
- `waves.js` eier bølgefenomener. Interferens har to uavhengige bølgelengder, startfase og tydelige enkeltbølger/sum. Med felles fart gir ulike bølgelengder ulike frekvenser og svevning. Bøyning har sammenhengende fronter med adskilte klippeområder ved spalten; figuren er en kvalitativ Huygens-modell.
- Oppgavebanken for bølgefenomener ligger i `phenomena-tasks.js`. `phenomena-light.js` har speil, hegre og fisk, stoffer og lys inn i glass. `phenomena-waves.js` har havn, dør, stillhet og to høyttalere. `phenomena-sound.js` har huske, vinglass, sirene, ringer og den samlende oppgaven. `phenomena-kit.js` har felles oppsett, bølgefelt og lyd. Hver oppgave er en modell eleven bruker, med ett delmål om gangen, tastaturstyring og svar som kan finnes uten lyd. `tests/bolgefenomener-oppgaver.cjs` løser alle oppgavene i nettleseren (`SHARD=1/5` deler den opp).
- Lydfarten er 340 m/s i alle modeller og oppgaver.
- Nederst i atomtemaet finnes en modell av fotoionisering av hydrogen i grunntilstanden. Velg fotonenergi og send fotonet. Ionisering krever minst 13,6 eV; overskuddet vises som kinetisk energi. Andre eksitasjons-/spredningsprosesser og absorpsjonssannsynlighet er avgrenset eksplisitt.
- De opprinnelige 123 oppgavene og identitetene deres er beholdt. Datatesten kontrollerer også bølgesummer, bøyningsgeometri, alle seks bølgemoduser og ioniseringsterskelen.

Publisert kompaktversjon er kontrollert i nettleser. Ved 1366 × 768 ligger hele første bølgemodell innenfor skjermen (bunn ca. 741 px), med alle tre glidere innenfor 666 px. Alle modellrammer er kontrollert ved 900 × 650 (maksimal høyde ca. 471 px), og alle ni fagstoffsider uten horisontal overflyt ved 390 px. Alle seks bølgemoduser, interferensforvalgene og endring av bølgelengde er kjørt. Fotoionisering viser bundet elektron ved 2 eV og H⁺/fritt elektron ved 30 eV; datatesten kontrollerer også nøyaktig terskel. Ingen JavaScript-feil ble registrert. Ny visuell kontroll av bølgegrunnlag, interferens, bøyning, lyd og ionisering er utført.

## Korrigering: lesbare figurer med kontroller til høyre

Jack ønsket tydelige diagrammer nærmere den første versjonen, med litt mindre horisontal bredde og betjening i den frigjorte plassen. Den lave høydebegrensningen fra kompaktversjonen brukes derfor ikke lenger på modellfigurene. `arrangeModels` i app.js samler figurer til venstre og eksisterende kontroller/avlesninger i en høyrekolonne, uten å bytte ut elementene eller deres hendelser. Ved smalere visning legges kontrollene under for å bevare lesbar figur.

Bølgegrunnlaget er igjen inndelt i egne deler for bølgeegenskaper, tvers/langs, stående bølger og resonans. Bare tvers- og langsbølge deler en velger med to knapper. Lyd og vann er hvert sitt åpne/lukke-eksempel under bølgetypene, med egne figurer og uavhengige kontroller. Stående bølge og huske har hver sin figur. Alle 123 oppgaveidentiteter og eksisterende faglige forbedringer, inkludert ionisering og to justerbare interferensbølgelengder, er beholdt.

Kontrollert etter publisering: figuren og kontrollkolonnen ligger side om side i alle ni undertemaer på desktop, og kontrollene fungerer etter flyttingen. Lyd og vann kan åpnes uavhengig uten å bytte den opprinnelige bølgetypen. Antall buker styres i egen stående-bølgefigur. Ved 390 px legges betjening under, uten horisontal overflyt. Ingen JavaScript-feil er registrert. Datatesten kontrollerer de separate modellene, de 123 oppgavene, de 24 regnesvarene og ioniseringsterskelen.


## Visuell og faglig omarbeiding, 14. november 2026

Denne revisjonen erstatter modellvalgene og størrelsesbegrensningene beskrevet i de to foregående historiske avsnittene. Begrepene står som lister, seksjonslenkene øverst og neste-undertema-boksene er fjernet. Regnesvarene presenteres med brøkstreker og likhetstegn under hverandre gjennom en egen presentasjonsmodul; oppgavenes verdier og identiteter er beholdt.

- Bølgegrunnlaget har amplitude, uavhengig bølgelengde og bølgefart. Frekvensen avledes som v/λ. Endring av fart endrer faseutviklingen, ikke bølgelengden. Lyd og vann er fortsatt egne eksempler under tvers/langs. Resonans ligger bare under bølgefenomener.
- Bølgefenomener viser fast bølgelengde og justerbar fase for konstruktiv/destruktiv interferens, et sammenhengende bølgefelt bak en spalte, en drevet huske og Dopplereffekt med ambulanse og personer. Regnbue og prisme er selvstendige Snell-baserte illustrasjoner; originale PhET-bilder eller animasjoner er ikke kopiert.
- EM-spekteret oppgir egnede prefikser og standardform; fotonenergi i joule. Formeloversikten har større regneeksempel. RGB-figuren er ikke beskåret. Trådløs kommunikasjon har figurer for signalvei og nettverk/radioveier.
- atom-lab.js knytter atom og energinivådiagram sammen. Overganger mellom n=1–6 viser absorpsjon/emisjon og UV/synlig/IR. Eksitasjon med ett foton krever passende energi. Én atoms kaskade skilles eksplisitt fra alle mulige linjer for mange atomer.
- Stjernetemaet starter med absolutt Planck-spekter Mλ=πBλ, termisk effekt σT⁴ og automatisk tilpassing av begge akser. Kurven er ikke normalisert; aksenes tall endres. Visuelt glødelys bruker en fast komprimering av lysstyrkeområdet.
- Bygg en isotop bruker alle grunntilstandene fra hydrogen til kalsium i nuklidekartets innebygde datasett. `node scripts/build-isotope-data.cjs` oppdaterer øvingsversjonen fra kartet. Oppgavebanken starter med å gruppere isotoper etter protontall. En oversiktsoppgave viser stabilitetsbåndet i hele nuklidekartet, og seks oppgaver bruker nærbilder. Detaljpanelet er tilgjengelig i den siste kartoppgaven. Strålingstabellen og modellen viser alfa, beta minus, beta pluss og gamma.

De nye modellene er opprinnelige SVG-/canvas-illustrasjoner med oppgitte forenklinger. Atomfiguren viser energinivåmarkører, ikke klassiske elektronbaner. Risting er en visuell markør for radioaktivitet og angir ikke et forvarsel om fysisk henfall.


Kontroll i faktisk nettleser: alle ni fagstoffsider ved 1366 × 768 og alle 27 tema/visning-kombinasjoner ved 390 px er åpnet uten JavaScript-feil eller vannrett side-overflyt. Det er kontrollert at fart beholder bølgelengden, at lysmodellene viser hele figuren, at temperaturpreseter tilpasser aksene, at ett-atom/mange-atomer-modus gir forskjellige forløp, at feil fotonenergi ikke eksiterer, og at C-14-knappen gir stabilt N-14. Bøyning ved to yttertilfeller, destruktiv interferens, huskas oppbygging av utslag, ambulansemottakere, regnbue/prisme og kommunikasjonsvalg er inspisert visuelt. Etter denne runden ble noen tettstilte etiketter og grønne avlesninger ryddet opp; bølgeeksempelet kan åpnes for å bevare kompakt førsteside, og nuklidesymbolet følger kjernefiguren.


## Layout, lokale pauser og optikk, 15. november 2026

Denne revisjonen følger nye ønsker om en liten pauseknapp per animasjon. animation-clock.js gir hver modell egen lokal tid. Pause, gjenopptak, parameterendringer under pause og hendelsesstart bruker samme lokale klokke, slik at ingen modell hopper frem når den fortsetter. Statiske refleksjons-, absorpsjons-, brytnings- og RGB-figurer har ingen meningsløs pauseknapp. Lukkede detaljfelt/dialoger og skjulte faner stanser tidsutviklingen.

- Toppfanene er fjernet; venstremenyen eier visningsvalgene. Delene har større avstand. Bølgeegenskaper har fem adskilte definisjonsrader, to sentrerte formler og et regneeksempel med to kolonner. Duplisert mekanisk/EM-forklaring står nå først i EM-temaet. Etterspurte modellmerknader er fjernet.
- Spektrumbåndet fyller hele modellbredden. Under ligger bølge og avlesninger til venstre, betjening til høyre. RGB er tegnet om til en lav, bred figur med alle sirklene synlige. Atomlabens tilleggsforklaringer ligger utenfor selve animasjonsrammen.
- Huskeillustrasjonen bruker samme kontaktpunkt og kontaktstatus som kraftberegningen. Armen består av to deler med begrenset rekkevidde. Kontaktavlesningen oppdateres umiddelbart sammen med hånden og teksten i figuren.
- Brytning bruker valg av mediepar og retning, uten synlige brytningsindekser. Totalrefleksjon vises bare fra vann/glass mot luft, med vinkel opp til 90 grader. Fysikken tillater ikke totalrefleksjon i motsatt retning.
- Prisme og regnbue åpnes som ett modalvindu med én figur om gangen. Hele hovedregnbuen og sekundærregnbuen vises med riktig omvendt fargerekkefølge; én/to reflekterende strålevei og omtrentlige vinkler 40–42°/51–54° kan sammenlignes.
- Doppler beregner mottatt frekvens fra det forsinkede utsendelsespunktet. Sirenen og kildefarten er konstante; hastighetskomponenten mot mottakeren endres når kilden passerer. Lydens reisetid tas med.

Regresjoner: tests/bolger-straling.cjs --data-only og tests/bolger-straling-clock.cjs kontrollerer de 123 oppgave-ID-ene, 24 regnesvarene, selvstendige klokker, armrekkevidde, brytningsgrenser, forsinket Doppler og begge regnbuene. Faktisk nettleserkontroll brukes i tillegg for størrelse, lesbarhet, overlapping, modalvalg og kontrollplassering.

Faktisk visuell kontroll i denne revisjonen: alle ni fagstoffsider er åpnet ved 1366 × 650 og 390 px bredde uten JavaScript-feil eller vannrett side-overflyt. Pause av bølgefiguren er kontrollert mens partikkelfiguren fortsetter. Regneeksemplets to kolonner, komplett RGB (ca. 250 px høy modell), spekterets fulle innholdsbredde, eksitasjonsrammen (ca. 520 px), huskas håndkontakt, retning/totalrefleksjon og modalens primære/sekundære regnbue er inspisert. Diagrametiketter som overlappet kurver, er flyttet. Dialogen kan åpnes, bytte visning og lukkes på mobil.


## Fly, optikk og atomlaboratorium, 16. november 2026

Bølgefenomenene er delt i selvstendige implementasjoner med samme oppgavebank. flight-doppler.js bruker et fly over én mottaker, høyde 20–300 m og fart 0,05–1,00Mach. Retardert utsendelsestid og endelig kildehistorikk håndterer også nøyaktig Mach 1. Valgfri motorlyd er av ved start; WebAudio-stemmen bruker samme mottatte grunntone som figuren og stanser ved pause, skjult fane og navigasjon. Avspillingsområdet dempes uten å endre den fysiske frekvensavlesningen.

- diffraction-lab.js summerer koherent over én eller to åpninger. Åpningsbredde, bølgelengde og avstand mellom to åpninger gir bøyning og interferens i samme felt.
- resonance-swing.js bruker en sammenhengende armstilling med to armsegmenter; håndens kontaktpunkt følger huska uten tidligere posisjonshopp. En valgfri, tydelig merket tegnefilmbonus gir et overdrevet superdytt etter 8 s riktig rytme, med videre ballistisk flukt. Den ordinære pendelmodellen kan brukes med bonusen avslått.
- refraction-lab.js har uavhengige medievelgere i figurens to områder, vinkel 10–80°, bølgelengde 380–780 nm og hvitt lys. Snell og upolariserte Fresnel-effektandeler gir retning/reflektert/transmittert effekt; like medier gir ingen påvirkning. Den lille reelle fargespredningen ved én grenseflate har et tydelig merket forstørret utsnitt.
- refraction-examples.js viser strandbølger over dybdegradient og en lekebil med ett hjul som først bremses på teppet. Begge bruker sammenhengende beregnet dreining, ikke en vilkårlig tegnet rotasjon.
- Bohr-delen bruker faste hydrogennivåer i aJ, flyttbare nivåvelgere, eksitasjon/emisjon og hydrogenspekter. Modellatomene har flyttbare energier og en vedvarende fotonstrøm gjennom gjentatte kaskader. Like energiforskjeller kan gi overlappende linjer; mange atomer trengs for alle mulige veier. Presetet hydrogen bruker reelle Bohr-energiforskjeller; når nivåene endres, merkes det som tilpasset atom. Atom A/B er eksplisitt oppdiktede modeller.
- element-spectra-data.js bygger på alle 99 NIST Handbook-tabeller, med 3635 sterke synlige linjer fordelt på 93 nøytrale og 80 enkelt ioniserte grunnstoffspektre. element-spectra.js viser alle 118 grunnstoffene, men fabrikkerer ikke data for tomme/manglende tabeller. Stadiene I/II holdes atskilt, kilder lenkes per grunnstoff, og linjene er et begrenset utvalg (maks 48 per stadium).
- Sammenhengene introduseres med navn før symbolene. Synlig elektronvolt er fjernet fra fagstoff, begreper og oppgaver; atom-05 bruker nå −0,24→−0,54 aJ med svar 0,30 aJ. Stjernekurven har større høyde i samme ramme og tydeligere UV/synlig/IR-områder.

Regresjonene i bolger-straling.cjs, bolger-straling-revision.cjs og bolger-straling-clock.cjs kontrollerer oppgaveidentiteter, omregnede regnesvar, pauser, Mach1-grensen og lydens faktiske frekvensparameter, effektbevaring og like medier, dobbeltspalte, sammenhengende arm/bonus, atomnivåer og draghendelser samt NIST-referanselinjer. Lokal Edge-start er blokkert i dette miljøet; faktisk nettleserkontroll må derfor gjennomføres separat på publisert side, og lyd er foreløpig kontrollert med en AudioContext-modell fremfor lytting.

Separat nettleserkontroll etter publisering bekreftet at de nye bølgefigurene lastes og tegnes, og at hydrogenets nivåmenyer, eksitasjon/emisjon, overgang, fotonstrøm med ulike linjer, grunnstoffvinduets 118 ruter og lukking fungerer. Kontrollene brukte omtrent 982×963 og 1200×1050, ikke den ønskede 1366×768. Alle dra-/gliderendepunkter og fysisk lydavspilling ble ikke bekreftet i denne nettleserkontrollen; disse støttes av de automatiserte kontrolltestene, og lyd er ikke lyttet gjennom. Etter kontrollen er spektrenes aksetekst forstørret med mer vertikal plass, energiens ulike nullpunkter forklart og manglende NIST-tabell skilt fra tomt synlig linjeutvalg. Tegnefilmbonusen er av som standard og aktiveres eksplisitt, så stuntet ikke skjer før eleven ser modellen.

## Radioaktivitet og ioniserende stråling, 30. desember 2026

Avsnittet erstatter notatet fra 29. desember om Radioaktivitet2 og to utgaver av fisjon og fusjon.

### Meny og ruter

- Radioaktivitet har fire valg: Kom i gang, Fagstoff, Oppgavebank og Begreper. Et klikk på emnet i menyen åpner Kom i gang.
- Kom i gang (`radioaktivitet-start/`) står for innlæringen. Ti kapitler innfører én idé om gangen: atomkjernen, isotoper, stabilitet, nuklidekartet, henfall, reaksjonslikninger, veien mot stabil kjerne, ladning, halveringstid og karbon-14-datering. Fagstoff er en kort oversikt for den som kjenner stoffet.
- Rutene er `radioaktivitet/kom-i-gang[/<kapittel>]`. Gamle adresser videresendes: `radioaktivitet2/fagstoff/<kapittel>` går til kapitlet i Kom i gang, og `stralevern/fagstoff/kjerneenergi2` går til `kjerneenergi`.
- Pkt. 2 i Fagstoff viser det fulle nuklidekartet fra Fysikk 2, bygd inn med `embedded=1`. Kartsiden skjuler da sin egen logo og temaknapp. Den trinnvise guiden i kartsiden (`guide=1`) brukes ikke lenger av Naturfag.

### Modeller

- `nucleon-engine.js` tegner kjerner, partikler og spor. `rays.js` holder navn, symbol og farge for hver strålingstype, og `figures.js` tegner personer og ikoner. Redusert bevegelse gir stillbilder og en avspillingsknapp.
- `nuclide-map-data.js` lages av `scripts/build-isotope-data.cjs` fra samme datasett som det store nuklidekartet. Kjør skriptet med `--check` for kontroll.
- Pkt. 1–5 i Ioniserende stråling: `ionisation-models.js`, `shielding.js`, `background-radiation.js` med `radon-cellar.js` og `radon-series.js`, `dose-source.js` med `dose-model.js` og `dose-scale.js`, og `radiation-uses.js`. Bly halverer antallet gammafotoner per centimeter i modellen. Tellingene i landskapet er eksempelverdier, der forholdet mellom stedene er poenget.
- Fisjon og fusjon (`nuclear-energy.js`, `nuclear-scenes.js`, `nuclear-core.js`, `chain-field.js`, `steam-cycle.js`) er én modell med klikkbare trinn: kjernekraftverk, løpsk fisjon og fusjon i sola. Effekten i kraftverket avhenger av hvor langt kontrollstavene er trukket opp. Stavene faller ned av seg selv hvis effekten blir for høy.
- Dosene i `dose-scale.js` er avrundet. Årsdosen på 4 mSv og radon som største kilde følger DSAs StrålevernRapport 13:2015, der snittet er 5,2 mSv med medisinsk bruk og omtrent 4 mSv uten. Grensen for yrkeseksponerte er 20 mSv i året. Tiltaksgrensen for radon er 100 Bq/m³.

### Oppgavebanker

- Radioaktivitet (28 oppgaver) og Ioniserende stråling (20 oppgaver) viser én oppgave om gangen. `bank-path.js` tegner oversikten over oppgavene, og `group` på hver oppgave gir tema.
- `nucleus-tasks.js` har fire oppgaver som gir en mykere overgang: bygge et nøytralt atom (ra-q32), finne ruter i nuklidekartet (ra-q29), få en likning til å gå opp (ra-q31) og følge en halvering (ra-q30).
- `radiation-tasks.js` har alle oppgavene om ioniserende stråling. De løses ved å måle, sortere, skjerme og planlegge. `task-kit.js` har felles brikker og felt, som virker med dra, trykk og tastatur.
- I de trinnvise bankene viser et galt tallsvar ikke fasit. Eleven kan prøve igjen eller åpne forklaringen selv.

- De seks andre emnene bruker det samme oppsettet. Tema og rekkefølge for dem står i `bank-groups.js`. En ny oppgave må legges inn der, ellers havner den sist under «Flere oppgaver».

### Reaksjonslikninger

- Kapitlet «Reaksjonslikning» i Kom i gang har en runde for hver av α, β⁻, β⁺ og γ. Fanen «ukjent» gir deretter nye likninger så lenge eleven vil (`equation-practice.js`).
- `reactions.js` har 46 kjente reaksjoner: henfall, kollisjoner, fisjon og fusjon, hver med en kort opplysning om hvor reaksjonen brukes eller finnes. Det som mangler, varierer mellom kjernen, nukleontallet, protontallet, partikkelen og antallet partikler. Ti andre reaksjoner kommer før en reaksjon vises igjen.
- Likningen tilpasser størrelsen til bildet, slik at også de lange fisjonslikningene får plass på mobil.

### Tekst i fisjon og fusjon

- Hvert trinn har en kort forklaring ved siden av knappen. Den sier hva som nettopp skjedde, setter navn på begrepet og gir et tall eller et eksempel. Mens animasjonen går, står det hva eleven skal se etter.
- Tallene er avrundet: bitene fra en fisjon får rundt 10 000 km/s og nøytronene rundt 20 000 km/s, ett gram uran-235 gir omtrent like mye varme som tre tonn kull, og sola mister fire millioner tonn i sekundet. Tallene for Hiroshima er 64 kg uran, under ett kilo spaltet og 15 000 tonn sprengstoff.

`tests/radioaktivitet-start.cjs` kontrollerer kapitlene, adressene, reaksjonslikningene, trinnene i fisjon og fusjon, og løser alle oppgavene om ioniserende stråling. `WAVES_SHARD=1/4 node tests/bolger-straling.cjs` kjører en fjerdedel av de øvrige nettleserkontrollene, slik at fire deler kan kjøres samtidig.

## Kom i gang for Stråling fra atomet, 30. desember 2026

- Rutene er `atomer/kom-i-gang[/<kapittel>]`, og et klikk på emnet i menyen åpner Kom i gang. Fagstoff beholder de opprinnelige modellene.
- De ti kapitlene ligger i `atomer-start/`: stjernelys, energinivåer, fotonet, absorpsjon, nordlys, linjespekter, usynlig lys, fingeravtrykk, mørke linjer og «Les stjerna». Det første kapitlet stiller spørsmålet som det siste svarer på: Hva er en stjerne laget av?
- `lesson-kit.js` er den felles motoren for alle Kom i gang-emner (brett, kapittelrad, oppgaver, forklaring). `lesson-style.js` har den felles stilen. Et nytt emne trenger bare kapitler og et kall til `createLesson`.
- Energitrappa er ikke tegnet i riktig målestokk. De øverste nivåene er trukket fra hverandre så eleven kan se dem. Bølgelengdene regnes ut med hydrogenformelen og er riktige.
- I kapitlet om absorpsjon starter hydrogen i grunntilstanden. Fotonene er derfor ultrafiolette, og fargen i tegningen viser bare hvor mye energi de har.
- `elements.js` har de sterkeste synlige linjene for 16 grunnstoffer og seks stoffer i stjernelys, fra NIST-tabellen i `element-spectra-data.js`. Testen godtar et avvik på 0,15 nm. Kalsium i stjerner er et ion, så linjene er andre enn i lampa.
- Lyset fra stjernene er forenklet: Bare noen få av linjene til hvert stoff er tegnet.
- Tall i teksten er avrundet: Sirius 8,6 lysår (80 000 milliarder km), Rigel rundt 860 lysår, Procyon 11,5 lysår. Den gule linja i sola ble sett i 1868 og helium funnet på jorda i 1895.
- Høydene i nordlyset: rødt fra oksygen over omtrent 200 km, grønt fra oksygen mellom 100 og 200 km, og rosa fra nitrogen rundt 100 km og lavere.

`SHARD=1/4 node tests/atomer-start.cjs` løser alle kapitlene på bærbar PC og mobil og sjekker linjene mot NIST-tabellen.

## Oppgavene til Stråling fra atomet, 30. desember 2026

Alle de 19 oppgavene er beholdt. Figurene har fått det mørke uttrykket fra Kom i gang, og de seks åpne «forklar»-oppgavene er gjort om til oppgaver med svar med en gang. Åtte oppgaver er nye. Banken har nå 27 oppgaver: 8 Start, 11 Bruk og 8 Utfordring.

- `atom-questions.js` har de faste figurene og rekkefølgen, `atom-see.js` bildene som sorteres og sammenlignes, og `atom-do.js` modellene som eleven styrer.
- **Neonskilt:** elektroner i strømmen gir energien når de kolliderer med atomene. Neon lyser rødoransje.
- **Flammen med skygge:** natriumatomer i flammen tar opp lyset fra en natriumlampe (589 nm). De sender det ut igjen i alle retninger, så lite når fram til veggen. Litiumsalt og hvitt eller rødt lys gir ikke skygge. En virkelig hvit lampe gir en smal, mørk linje i spekteret, men skyggen er for svak til å se.
- **Fyrverkeri:** linjene er de samme som i Kom i gang (NIST). I ekte raketter kommer mye av fargen fra molekyler som SrCl og BaCl. Det står i forklaringen.
- **Samme linjer fra to trapper:** modellen regner bølgelengden som 124 000 delt på energien i vilkårlige enheter. Tre nivåer gir to korte hopp og summen av dem, så de korte hoppene kan bytte plass.
- **Selvlysende stjerner:** grensen for å lade er satt til 490 nm. Rødt og gult lys lader ikke, blått og UV gjør det. Virkelige stoffer har ikke en helt skarp grense.
- **Fotonduellen:** de fem første parene blir gradvis vanskeligere. Etterpå er alle typene blandet uten stopp.
- **Fysikk 1, `at-linje`:** nivåene er avrundet til to desimaler i attojoule, så forskjellen mellom nivåene kan avvike med 0,01 aJ fra E = hc/λ.

`tests/atomer-oppgaver.cjs` løser alle de 13 interaktive oppgavene i nettleseren. De andre blir kontrollert i `tests/bolger-straling.cjs`.

## Kom i gang og ny oppgavebank for Bølger og svingninger, 30. desember 2026

- Rutene er `bolger/kom-i-gang[/<kapittel>]`, og et klikk på emnet i menyen åpner Kom i gang. Fagstoff beholder de opprinnelige modellene med definisjoner og formler.
- De sju kapitlene ligger i `bolger-start/`: et rykk i et tau, amplitude og bølgelengde, en havbølge som måles med klokke og målebånd, lyd i luft, toner dyr og mennesker hører, en gitarstreng, og regning på ekte bølger. Regningen har nye oppgaver så lenge eleven vil, og det som er ukjent, skifter.
- `wave-kit.js` har `Track`, som husker hva kilden gjorde. Bølgen på et sted er det kilden gjorde litt tidligere. `Tone` lager toner og stopper når kapitlet forlates. Lyd starter bare når eleven trykker.
- Tall: lydfart 340 m/s i luft, 1500 m/s i vann og 5000 m/s i stål. Havbølgen er 10 m lang med periode 2,5 s, som passer med dypt vann. Høreområder: elefant 17–10 500 Hz, hund 67–45 000 Hz og flaggermus 10 300–115 000 Hz (Heffner og Heffner), menneske 20–20 000 Hz.
- Oppgavebanken ligger i `bolger-tasks.js`. `bolger-shape.js` har målepilen, sortering av tverr- og langsbølger, bånd på tauet, badeanda, bølgebassenget og tsunamien. `bolger-sound.js` har lyder og bølger, kappløpet, rørene, tordenen, ekkoloddet og strikken. Regnetreningen `wv-b14` og vanndybden `wv-b17` er beholdt.
- Tsunamien bruker farten √(g · dybde). Rørene er lukket i bunnen og gir bølgelengden 4 · luftsøylen.

`SHARD=1/5 node tests/bolger-start.cjs` løser kapitlene, og `SHARD=1/5 node tests/bolger-oppgaver.cjs` løser oppgavene. `tests/lesson-checks.cjs` er det felles oppsettet for tester av Kom i gang.

## Det elektromagnetiske spekteret: Kom i gang og ny oppgavebank (30. desember 2026)

Kom i gang ligger i `naturfag/bolger-straling/em-start/` og har seks kapitler: et kamera som ser rommet i radio, infrarødt, synlig lys, UV og røntgen, bølgelengder fra fotballbane til atomkjerne, lysfarten, fotoner og hud, farger og et forsøk der eleven måler lysfarten med sjokolade i mikrobølgeovnen. `em-kit.js` har inndelingen av spekteret og fargene i varmekameraet. Rommet tegnes av `paintRoom` i `chapters-camera.js`, og brukes også i oppgaven `em-bilder`.

Oppgavene ligger i `em-tasks.js` (`em-see.js` og `em-do.js`). De erstatter alle de åpne oppgavene og de korte flervalgsoppgavene. Huskeregelen GRUS I MIKRO-RADIO står nå i forklaringen til `em-15`, og sammenlikningen mellom mobil og mikrobølgeovn er siste spørsmål i `em-ovn`. Fagstoff begynner med spekteret, og utregningene ligger bak «Vis utregning».

Tallene i modellene:

- Avstand til månen 384 400 km og til sola 150 millioner km. Lyset bruker 1,28 s og 499 s.
- Mikrobølgeovn: 2450 MHz gir bølgelengden 12,2 cm i luft og 6,1 cm mellom flekkene i sjokoladen.
- 800 W i 60 s varmer 0,25 kg vann 46 grader (4180 J per kg og grad). En mobil som sender ut 0,2 W, gir 0,01 grad.
- `goalRunner.choose` i `phenomena-kit.js` stokker svarene. Svar med tall beholder rekkefølgen.

`tests/em-start.cjs` og `tests/em-oppgaver.cjs` løser alle kapitlene og oppgavene. `tests/bank-checks.cjs` er felles for nye oppgavebanker.

## Stjerner og universet: Kom i gang og ny oppgavebank (30. desember 2026)

Kom i gang ligger i `naturfag/bolger-straling/universet-start/` og har sju kapitler: fargene på stjernene i Orion, strålingskurven, lysår, livet til en stjerne eleven velger massen til, linjene som røper en planet, utvidelsen av universet og det eldste lyset. `star-kit.js` har stjernefarger fra temperatur, stjernehimmel, jord og galakser, og brukes også i oppgavene.

Oppgavene ligger i `universet-tasks.js` (`universet-see.js` og `universet-do.js`). De erstatter de åpne oppgavene og de korte flervalgsoppgavene. `ce-u-07` og `ce-u-15` har samme figur som før, men eleven velger svar og får respons med en gang.

Tallene i modellene:

- Betelgeuse er omtrent 600 lysår unna og 3500 K. Rigel er 12 100 K. Sirius er 8,6 lysår unna og 9900 K, Altair 16,7 lysår, Vega 25 lysår og Proxima Centauri 4,24 lysår.
- Levetiden går fra omtrent 7 millioner år ved 25 solmasser til 10 milliarder år for sola. Under 8 solmasser blir det igjen en hvit dverg, fra 8 til omtrent 25 en nøytronstjerne, og over det et sort hull. Grensene er omtrentlige.
- 51 Pegasi b går rundt stjerna på fire døgn. Den ble funnet i 1995 og ga Nobelprisen i 2019.
- Kosmisk bakgrunnsstråling: 3000 K ved 380 000 år, strukket 1100 ganger til 2,7 K.
- Kalenderen i `un-kalender` regner 13,8 milliarder år som 365 døgn: sola og jorda (4,57 milliarder år siden) 2. september, dinosaurene (66 millioner år siden) 30. desember, de første menneskene (300 000 år siden) kl. 23.48 og vikingtida 2 sekunder før midnatt.
- Forskyvningen av linjene i `un-ferd` og `un-spor` er tegnet større enn i virkeligheten. Det står i forklaringen til `un-ferd`.

`tests/universet-start.cjs` og `tests/universet-oppgaver.cjs` løser alle kapitlene og oppgavene.

## Trådløs kommunikasjon: Kom i gang og oppgaver (30. desember 2026)

Kom i gang ligger i `naturfag/bolger-straling/kommunikasjon-start/` og følger én melding, «HEI», fra mobil til mobil: meldingen, 0 og 1, bølgen, antenna, støy og huset. Oppgavene ligger i `wireless-see.js` (bilder og bokstaver som plasseres) og `wireless-do.js` (modeller som eleven styrer). `com-07`, `com-08`, `com-09` og `com-10` er beholdt. De åpne «forklar»-oppgavene er erstattet av oppgaver med svar med en gang.

Tall og forenklinger:

- **Veien:** 2 km til masta, 500 km til datasenteret, 300 000 km/s i luft og 200 000 km/s i fiber.
- **Bokstaver:** åtte biter for hver bokstav. De store bokstavene A–Z følger ASCII og begynner med 010. De fem siste bitene er nummeret i alfabetet.
- **Antenna:** 2 GHz gir 15 cm bølgelengde og 7,5 cm halv bølgelengde. En virkelig mobilantenne er ofte brettet og kan være kortere.
- **Støy:** signalet avtar med avstanden, mens støyen er like sterk hele veien. Støyen har faste startverdier, slik at alle får samme feil ved 8 km.
- **Huset:** signalet avtar med avstanden, og hver vegg tar et fast tillegg i desibel, mer for mur og mer ved 5 GHz enn ved 2,4 GHz. Refleksjoner er utelatt. En forsterker kan ikke sende bedre enn den selv hører.
- **Data:** tekstmelding 100 byte, talemelding 30 kB, bilde 3 MB, ett minutt video 100 MB og film 4 GB. Dette er runde, typiske størrelser.
- **Fjell:** masta dekker det den har fri sikt til. Bøyning rundt fjellet vises først når eleven har svart på spørsmålet om lange bølger.
- **Batteri:** timene er eksempler som viser retningen, ikke målinger. Sendestyrken øker med kvadratet av avstanden til den når full styrke ved 12 km.
- **Satellitt:** omløpstiden følger Keplers tredje lov med jordradius 6371 km. 35 786 km gir ett døgn. Svaret går fire ganger høyden, altså omtrent 0,5 s.

`tests/kommunikasjon-start.cjs` og `tests/kommunikasjon-oppgaver.cjs` løser alt i nettleseren og kontrollerer tallene.

## Kom i gang for Bølgefenomener (30. desember 2026)

Rutene er `fenomener/kom-i-gang[/<kapittel>]`, og et klikk på emnet i menyen åpner Kom i gang. Fagstoff beholder de opprinnelige modellene. Kapitlene ligger i `naturfag/bolger-straling/fenomener-start/`:

- `chapters-bounce.js`: ekko i fjellet og ekkolodd, og katten som jager lysflekken fra et speil (refleksjonsloven).
- `chapters-bend.js`: mynten i koppen (brytning), hjulene som svinger i sanda (farten bestemmer retningen), og regnbuen (fargespredning).
- `chapters-meet.js`: naboens bass rundt hjørnet (bøyning), to bølger på et tau, og fargene i en såpeboble (interferens).
- `chapters-rhythm.js`: hus i et jordskjelv (resonans) og racerbilen (dopplereffekten).
- `chapters-harbour.js`: eleven finner sju fenomener i ett bilde. Navnene er de samme som i Begreper.

Tall og forenklinger:

- **Ekko:** 340 m/s i luft, og fjellet er 510 m unna. Ekkoloddet bruker 1500 m/s. Dybdene og plassen til vraket er funnet på, og vraket flytter seg fra gang til gang.
- **Hjulene:** farten i sand er en fast del av farten på asfalt. Svingen følger brytningsloven.
- **Mynten:** strålen er regnet ut med brytningsindeks 1,33 for vann.
- **Regnbuen:** buen er tegnet bredere enn i virkeligheten, og fargene er trukket fra hverandre inne i dråpen.
- **Bassen:** tonene er 100, 500 og 1700 Hz, og døra er 1 m bred. Lydstyrken i hagen er regnet ut for åpningen i en tynn vegg. Lyd gjennom veggen er utelatt i modellen og nevnt i teksten.
- **Såpebobla:** brytningsindeks 1,33, og bølgen som snur foran, blir vendt opp ned. Fargene er regnet ut fra tykkelsen med like sterkt lys for alle bølgelengder.
- **Husene:** det høye huset svinger 0,5 ganger i sekundet og det lave 2,4. Virkelige hus varierer. Bakken rister med samme fart uansett rytme. Kula i Taipei 101 veier 660 tonn.
- **Racerbilen:** 300 km/t. Forholdet mellom tonene er regnet ut fra farten til bilen og lyden.

Lyd starter bare når eleven trykker. `SHARD=1/5 node tests/fenomener-start.cjs` løser alle kapitlene på bærbar PC og mobil og kontrollerer tallene.
