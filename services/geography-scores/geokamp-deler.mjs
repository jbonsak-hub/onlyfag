/* Verdensdelene og deler av dem, til hintet i Worldle og Tradle. Kodene er ISO 3166-1 alfa-3.
   Teksten står etter «Landet ligger». Inndelingen følger FN, bortsett fra i Sør-Amerika, som FN ikke deler. */
const DELER = {
  e: [['i Nord-Europa', 'NOR SWE DNK FIN ISL EST LVA LTU IRL GBR'], ['i Vest-Europa', 'FRA BEL NLD LUX DEU AUT CHE LIE MCO'], ['i Øst-Europa', 'POL CZE SVK HUN ROU BGR MDA UKR BLR RUS'], ['i Sør-Europa', 'PRT ESP AND ITA SMR VAT MLT SVN HRV BIH SRB MNE XKX MKD ALB GRC TUR CYP']],
  a: [['i Vest-Asia', 'ARM AZE GEO BHR ARE IRQ ISR JOR KWT LBN OMN PSE QAT SAU SYR YEM'], ['i Sentral-Asia', 'KAZ KGZ TJK TKM UZB'], ['i Sør-Asia', 'AFG BGD BTN IND IRN MDV NPL PAK LKA'], ['i Øst-Asia', 'CHN JPN MNG PRK KOR TWN'], ['i Sørøst-Asia', 'BRN KHM IDN LAO MYS MMR PHL SGP THA TLS VNM']],
  f: [['i Nord-Afrika', 'DZA EGY LBY MAR SDN TUN'], ['i Vest-Afrika', 'BEN BFA CIV CPV GMB GHA GIN GNB LBR MLI MRT NER NGA SEN SLE TGO'], ['i Sentral-Afrika', 'AGO CMR CAF TCD COD COG GNQ GAB STP'], ['i Øst-Afrika', 'BDI COM DJI ERI ETH KEN MDG MWI MUS MOZ RWA SYC SOM SSD TZA UGA ZMB ZWE'], ['sør i Afrika', 'BWA SWZ LSO NAM ZAF']],
  n: [['på fastlandet i Nord-Amerika', 'CAN USA MEX'], ['i Mellom-Amerika', 'BLZ CRI SLV GTM HND NIC PAN'], ['i Karibia', 'ATG BHS BRB CUB DOM DMA GRD HTI JAM KNA LCA VCT TTO']],
  s: [['nord i Sør-Amerika', 'COL VEN GUY SUR'], ['vest i Sør-Amerika', 'ECU PER BOL CHL'], ['sør eller øst i Sør-Amerika', 'BRA PRY URY ARG']],
  o: [['i Australia og New Zealand', 'AUS NZL'], ['i Melanesia', 'FJI PNG SLB VUT'], ['i Mikronesia', 'KIR MHL FSM NRU PLW'], ['i Polynesia', 'WSM TON TUV']]
};
const VERDENSDEL = { e: 'i Europa', a: 'i Asia', f: 'i Afrika', n: 'i Nord-Amerika', s: 'i Sør-Amerika', o: 'i Oseania' };
const deler = Object.entries(DELER).flatMap(([d, liste]) => liste.map(([navn, land]) => ({ d, navn, land: land.split(' ') }))), etter = new Map(deler.flatMap(x => x.land.map(i => [i, x])));
/* Hele verdensdelen, eller bare delen av den når spilleren alt vet verdensdelen. */
export function delAv(iso, fin) {
  const x = etter.get(iso); if (!x) return null;
  return fin ? { navn: x.navn, land: x.land.slice() } : { navn: VERDENSDEL[x.d], land: deler.filter(y => y.d === x.d).flatMap(y => y.land) };
}
export const alleDeler = deler;
