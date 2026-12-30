// Rekkefølge, navn og tekster. {tall:x} byttes ut med snittet for 2011–2020 i dataene.
export const faktorer = {
  sol: { navn: 'Sola', farge: '--sol' }, vulkan: { navn: 'Vulkaner', farge: '--vulkan' }, ozon: { navn: 'Ozonlaget', farge: '--ozon' }, areal: { navn: 'Arealbruk', farge: '--areal' },
  partikler: { navn: 'Luftforurensning', farge: '--partikler' }, drivhus: { navn: 'Drivhusgasser', farge: '--drivhus' }, natur: { navn: 'Bare naturen', farge: '--natur' }, alt: { navn: 'Alt samlet', farge: '--alt' }, sum: { navn: 'Modellene', farge: '--alt' },
};
export const utbrudd = [[1883, 'Krakatau'], [1902, 'Santa María'], [1912, 'Novarupta'], [1963, 'Agung'], [1982, 'El Chichón'], [1991, 'Pinatubo']];
export const steg = [
  { id: 'malt', aar: 2025, navn: 'Målt', tittel: 'Hva har varmet jorda?',
    tekst: ['Værstasjoner, skip og bøyer viser at de siste ti årene har vært {tall:malt10} °C varmere enn rundt 1900. I Norge er økningen nesten dobbelt så stor.', 'Klimamodeller kan regne ut hva som ville skjedd hvis bare <b>én</b> ting hadde endret seg. Prøv én mulig årsak om gangen.'] },
  { id: 'sol', navn: 'Sola', tittel: 'Hva om bare sola hadde endret seg?',
    for: 'Sola lyser litt sterkere noen år og litt svakere andre år. Tenk deg at alt annet var som i 1880.',
    tekst: ['Nesten ingen endring. Solstrålingen svinger i takt på omtrent elleve år, men forskjellen er bare rundt én tusendel.', 'Siden 1980 har sola ikke blitt sterkere, mens jorda har blitt mye varmere. Jordas bane endrer seg også, men så sakte at det ikke merkes på 150 år.'] },
  { id: 'vulkan', aar: 1992, navn: 'Vulkaner', tittel: 'Hva om bare vulkanene hadde virket?',
    for: 'Store utbrudd sender gass og støv høyt opp i lufta. Gjør det jorda varmere eller kaldere?',
    tekst: ['Hvert dykk i kurven er et stort utbrudd. Svovelgass fra vulkanen blir et tynt slør som stenger ute litt sollys.', 'Etter to–tre år er sløret borte, og temperaturen er tilbake. Kartet viser 1992, året etter Pinatubo på Filippinene.'] },
  { id: 'ozon', navn: 'Ozonlaget', tittel: 'Er det hullet i ozonlaget?',
    for: 'På 1980-tallet oppdaget forskere at ozonlaget var blitt tynnere. Mange tror det er derfor jorda blir varmere. Hva tror du?',
    tekst: ['Nei. Et tynnere ozonlag slipper gjennom mer UV-stråling, og det er farlig for huden. Men det varmer ikke jorda.', 'Ozon er selv en drivhusgass. Mindre ozon der oppe kjøler heller litt.'] },
  { id: 'areal', navn: 'Arealbruk', tittel: 'Hva om bare bruken av jorda hadde endret seg?',
    for: 'Store skoger har blitt til åker, beite og byer.',
    tekst: ['Litt kaldere. Åker og beite er lysere enn skog og sender mer sollys tilbake. Albedoen øker.', 'Når skog hogges, slipper den også ut CO₂. Den er regnet med under drivhusgasser.'] },
  { id: 'drivhus', navn: 'Drivhusgasser', tittel: 'Hva om bare drivhusgassene hadde økt?',
    for: 'Vi har sluppet ut CO₂, metan og lystgass. Gassene slipper inn sollyset, men holder på varmen jorda sender ut.',
    tekst: ['Kraftig oppvarming: {tall:drivhus} °C. Arktis varmes mest.', 'Men se: Kurven havner <b>over</b> målingene. Noe må ha kjølt jorda ned samtidig.'] },
  { id: 'partikler', navn: 'Luftforurensning', tittel: 'Hva om bare forurensningen hadde økt?',
    for: 'Røyk fra kull og olje blir til ørsmå partikler i lufta, aerosoler. De reflekterer sollys og gjør skyene lysere.',
    tekst: ['Her er det som manglet: {tall:partikler} °C, og mest i nord, der det meste av industrien har ligget. Forurensningen har skjult en del av oppvarmingen.', 'Partiklene regner ned etter noen dager, mens CO₂ blir værende i hundrevis av år. Når lufta blir renere, forsvinner kjølingen.'] },
  { id: 'alt', navn: 'Alt samlet', tittel: 'Hva om alt får virke samtidig?',
    for: 'Nå får modellene både sola, vulkanene og alt mennesker har gjort.',
    tekst: ['Nå treffer modellene. I 2011–2020 var det {tall:alt} °C varmere både i modellene og i målingene.', '«Bare naturen» viser jorda uten mennesker. Den holder seg nær null, mens målingene fortsetter opp.'] },
];
// Første regel som passer, blir vist i «Sett sammen».
export const svar = p => {
  const natur = p.has('sol') || p.has('vulkan');
  if (!p.size) return 'Slå på det du mener må til for å forklare målingene.';
  if (p.size === 6) return 'Alt er på. Det lille som mangler på slutten, kommer blant annet fra ozon nær bakken, som ikke har fått en egen kjøring.';
  if (p.has('drivhus') && p.has('partikler')) return 'Nå ligner kurven på målingene. Resten flytter den bare litt.';
  if (p.has('drivhus')) return 'Nå stiger kurven over målingene. Noe må ha kjølt jorda ned.';
  if (p.has('partikler')) return 'Nå blir jorda kaldere enn den var i 1880. Det stemmer ikke med målingene.';
  if (natur && p.size <= 2 && !p.has('ozon') && !p.has('areal')) return 'Naturen alene gir svingninger, men ingen oppvarming som ligner målingene.';
  return 'Kurven holder seg nær null. Dette forklarer ikke oppvarmingen.';
};
