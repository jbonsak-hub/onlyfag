# Nuklidekart – databasen (kontroll 17. desember 2026)

Innebygget IAEA LiveChart-uttrekk: 18.10.2023, 3 386 grunntilstander/rader.
IAEA-endepunktet returnerte fortsatt samme 3 386 rader ved kontroll
17.12.2026; CORS-header manglet. Det innebygde datasettet har 3 433 rader
etter supplering med 47 først manglende nuklider. De 56 nuklidene i
2026-årgangens seks publikasjoner har originalreferanse i detaljpanelet.
Ni var allerede representert i IAEA; tidligere oppgitte årstall er ikke
overskrevet, da enkelte funn tidligere var omtalt i konferanserapporter.

Kilder:
- [FRIB Discovery of Nuclides Project, liste](https://frib.msu.edu/public-engagement/learning-resources-and-programs/brief-history-of-rare-isotopes/list-of-new-isotope-discoveries).
- [Sumikama mfl., JPSJ 95 024202](https://doi.org/10.7566/JPSJ.95.024202) – 7.
- [Suzuki mfl., PTEP 023D02](https://doi.org/10.1093/ptep/ptaf190) – 14.
  Første nettversjon 26.12.2025; publikasjonsårgang 2026. Originalen
  bekrefter Er-143 (ikke Er-142 som i FRIB-listens tekst).
- [Wang mfl., PLB 875 140365](https://doi.org/10.1016/j.physletb.2026.140365) – 2.
  [Corrigendum](https://doi.org/10.1016/j.physletb.2026.140665) korrigerer
  energitilknytning og produksjonstverrsnitt, ikke halveringstid eller
  henfallsdata. Se tabell 1 og drøfting i original artikkel.
- [Shimizu mfl., PTEP 033D06](https://doi.org/10.1093/ptep/ptag036) – 8.
- [Fukuda mfl., PTEP 061D01](https://doi.org/10.1093/ptep/ptag082) – 22.
- [Suzuki mfl., PTEP 093D01](https://doi.org/10.1093/ptep/ptag135) – 3 ytterligere.
- [IAEA API-guide](https://www-nds.iaea.org/relnsd/vcharthtml/api_v0_guide.html):
  `unc_hl` er ENSDF-usikkerhet i siste signifikante sifre (kan være
  asymmetrisk); `unc_hls` er symmetrisert og brukes ikke til å overskrive
  den opprinnelige usikkerheten. Atommasse i mikro-u, masseoverskudd,
  bindingsenergi per nukleon og Q-/separasjonsenergier i keV.
  `me_systematics` = Y markerer systematisk estimat, ikke en direkte måling.

Nye rader uten målt halveringstid/henfallsgren fra publikasjonen beholder
feltene som ukjente. Kartets eksisterende semiempiriske formel gir
modellestimater i 3D, ikke målte atommasseverdier.
Am-231: 75 (+137/-30) s, alfaenergi 7109 ± 18 keV, estimert alfagren
17 (+65/-15) %. Bk-235: alfaenergi 7632 ± 17 keV; verken total
halveringstid eller grenandel pålitelig bestemt (antydet nedre grense
på størrelsesorden noen sekunder). Q-alfa og QEC er avledede verdier, ikke
direkte målt alfaenergi. I begge tilfeller er dominerende henfall ikke
fastslått av disse observasjonene.

Nettoppdateringen prøver IAEA og den publiserte OnlyFag-filen parallelt.
Nuklidedata fra sistnevnte leses kun som JSON, aldri som kode. Dersom
begge nettressurser feiler, brukes den eksisterende reservekilden.
Lokalt dokumenterte rader beholdes også mot ufullstendige nettdata.
Cache-skjemaet er versjonert så gamle kopier ikke skjuler nye data.
Ingen nettforespørsler er lagt til på vanlig oppstart.

Tester: `node tests/nuclide-refresh.cjs`, `node tests/nuclide-surface.cjs`
og `node tests/nuclide-pinch.cjs` (Playwright/Chromium).
