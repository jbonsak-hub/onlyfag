/* Tallene i «Gjett tallet». Høydene og elvelengdene er kontrollert mot Store norske leksikon, og folketallet
   i fylkene er fra SSB (tabell 07459, 1. januar 2026). Folketallet i landene ligger i geokamp-land.json. */
const rader = t => t.trim().split('\n').map(l => l.split('|'));
// Høyeste fjell i hvert land: land, fjell, meter over havet, bredde, lengde.
export const fjell = new Map(rader(`
Norge|Galdhøpiggen|2469|61.636|8.313
Sverige|Kebnekaise|2097|67.90|18.52
Finland|Halti|1324|69.308|21.265
Danmark|Møllehøj|171|55.976|9.825
Island|Hvannadalshnjúkur|2110|64.014|-16.675
Storbritannia|Ben Nevis|1345|56.797|-5.004
Irland|Carrauntoohil|1039|51.999|-9.743
Frankrike|Mont Blanc|4806|45.833|6.865
Spania|Teide|3715|28.272|-16.642
Portugal|Pico|2351|38.468|-28.399
Tyskland|Zugspitze|2962|47.421|10.985
Nederland|Vaalserberg|322|50.755|6.021
Belgia|Botrange|694|50.501|6.093
Sveits|Dufourspitze|4634|45.937|7.867
Østerrike|Großglockner|3798|47.074|12.694
Italia|Mont Blanc|4806|45.833|6.865
Hellas|Olympos|2917|40.086|22.359
Polen|Rysy|2499|49.179|20.088
Tsjekkia|Sněžka|1603|50.736|15.740
Slovakia|Gerlachovský štít|2655|49.164|20.134
Ungarn|Kékes|1014|47.873|20.008
Romania|Moldoveanu|2544|45.600|24.736
Bulgaria|Musala|2925|42.179|23.585
Slovenia|Triglav|2864|46.379|13.837
Albania|Korab|2764|41.790|20.547
Nord-Makedonia|Korab|2764|41.790|20.547
Kroatia|Dinara|1831|44.062|16.383
Bosnia-Hercegovina|Maglić|2386|43.281|18.733
Serbia|Midžor|2169|43.396|22.677
Ukraina|Hoverla|2061|48.160|24.500
Estland|Suur Munamägi|318|57.714|27.059
Latvia|Gaiziņkalns|312|56.870|25.959
Litauen|Aukštojas|294|54.529|25.631
Kypros|Olympos|1952|34.937|32.863
Russland|Elbrus|5642|43.353|42.439
Tyrkia|Ararat|5137|39.702|44.298
Iran|Damavand|5610|35.955|52.110
Georgia|Sjkhara|5193|42.999|43.112
Armenia|Aragats|4090|40.533|44.200
Aserbajdsjan|Bazardüzü|4466|41.224|47.858
Pakistan|K2|8611|35.881|76.513
India|Kangchenjunga|8586|27.702|88.147
Nepal|Mount Everest|8849|27.988|86.925
Kina|Mount Everest|8849|27.988|86.925
Bhutan|Gangkhar Puensum|7570|28.047|90.455
Afghanistan|Noshaq|7492|36.433|71.829
Tadsjikistan|Ismoil Somoni|7495|38.943|72.016
Kirgisistan|Pobeda|7439|42.035|80.129
Kasakhstan|Khan Tengri|7010|42.211|80.175
Mongolia|Khüiten|4374|49.146|87.819
Japan|Fuji|3776|35.361|138.727
Taiwan|Yushan|3952|23.470|120.957
Sør-Korea|Hallasan|1947|33.362|126.533
Nord-Korea|Paektusan|2744|41.993|128.077
Vietnam|Fansipan|3143|22.303|103.775
Thailand|Doi Inthanon|2565|18.588|98.487
Kambodsja|Phnom Aural|1813|12.033|104.167
Laos|Phou Bia|2819|18.982|103.152
Myanmar|Hkakabo Razi|5881|28.328|97.536
Malaysia|Kinabalu|4095|6.075|116.558
Indonesia|Puncak Jaya|4884|-4.079|137.158
Filippinene|Apo|2954|6.989|125.271
Sri Lanka|Pidurutalagala|2524|7.001|80.773
Saudi-Arabia|Jabal Sawda|3015|18.267|42.367
Jemen|Jabal an-Nabi Shu’ayb|3666|15.279|43.976
Libanon|Qurnat as-Sawda|3088|34.300|36.117
Egypt|Katarina|2637|28.510|33.956
Marokko|Toubkal|4167|31.060|-7.915
Algerie|Tahat|2908|23.289|5.534
Etiopia|Ras Dashen|4550|13.236|38.372
Eritrea|Emba Soira|3018|14.744|39.533
Kenya|Mount Kenya|5199|-0.151|37.308
Tanzania|Kilimanjaro|5895|-3.066|37.359
Uganda|Margherita|5109|0.386|29.872
DR Kongo|Margherita|5109|0.386|29.872
Rwanda|Karisimbi|4507|-1.507|29.447
Kamerun|Kamerunfjellet|4040|4.217|9.172
Tsjad|Emi Koussi|3415|19.794|18.551
Sudan|Deriba|3042|12.941|24.228
Sør-Afrika|Mafadi|3450|-29.202|29.357
Lesotho|Thabana Ntlenyana|3482|-29.468|29.268
Malawi|Mulanje|3002|-15.950|35.590
Mosambik|Binga|2436|-19.783|33.063
Zimbabwe|Nyangani|2592|-18.300|32.842
Namibia|Brandberg|2573|-21.148|14.578
Madagaskar|Maromokotro|2876|-14.022|48.967
Kapp Verde|Pico do Fogo|2829|14.950|-24.342
Canada|Mount Logan|5959|60.567|-140.405
USA|Denali|6190|63.069|-151.007
Mexico|Pico de Orizaba|5636|19.030|-97.268
Guatemala|Tajumulco|4220|15.043|-91.904
El Salvador|Cerro El Pital|2730|14.384|-89.129
Costa Rica|Chirripó|3819|9.484|-83.489
Panama|Barú|3475|8.809|-82.543
Cuba|Pico Turquino|1974|19.990|-76.836
Jamaica|Blue Mountain Peak|2256|18.046|-76.579
Haiti|Pic la Selle|2674|18.360|-71.976
Den dominikanske republikk|Pico Duarte|3098|19.023|-70.998
Colombia|Pico Cristóbal Colón|5750|10.838|-73.687
Venezuela|Pico Bolívar|4978|8.541|-71.047
Ecuador|Chimborazo|6263|-1.469|-78.817
Peru|Huascarán|6768|-9.122|-77.604
Bolivia|Sajama|6542|-18.108|-68.883
Chile|Ojos del Salado|6893|-27.109|-68.541
Argentina|Aconcagua|6961|-32.653|-70.011
Brasil|Pico da Neblina|2995|0.800|-66.007
Australia|Mount Kosciuszko|2228|-36.456|148.263
New Zealand|Aoraki/Mount Cook|3724|-43.595|170.142
Papua Ny-Guinea|Mount Wilhelm|4509|-5.780|145.030
Fiji|Tomanivi|1324|-17.614|178.017`).map(([land, n, m, lat, lon]) => [land, { n, m: +m, lat: +lat, lon: +lon }]));
// Elver der streken på kartet følger omtrent hele løpet: navn, km, områder, nivå. Nilen tegnes sammen med Hvite Nilen.
export const elver = rader(`
Nilen|6670|f|0
Yangtze|6300|a|0
Mississippi|3770|n|0
Volga|3530|e|0
Kongo|4670|f|0
Mekong|4500|a|0
Colorado|2320|n|0
Rio Grande|3050|n|0
Themsen|346|e|0
Huang He (Gule flod)|5464|a|1
Indus|3180|a|1
Ob|3650|a|1
Lena|4400|a|1
Yukon|3185|n|1
Orinoco|2140|s|1
Zambezi|2700|f|1
Po|652|e|1
Rhône|812|e|1
Dnipro|2200|e|1
São Francisco|2900|s|2
Orange|2090|f|2`).map(([n, km, d, v]) => ({ n, km: +km, d, v: +v, former: n === 'Nilen' ? ['Nilen', 'Hvite Nilen'] : [n] }));
// Fjell og andre høyder i Norge: navn, meter over havet, bredde, lengde, nivå.
export const topper = rader(`
Galdhøpiggen|2469|61.636|8.313|0
Preikestolen|604|58.986|6.190|0
Ulriken|643|60.377|5.387|0
Gaustatoppen|1883|59.854|8.657|0
Nordkapp-platået|307|71.170|25.784|0
Snøhetta|2286|62.320|9.268|1
Trolltunga|1180|60.124|6.740|1
Rondslottet|2178|61.915|9.850|1
Romsdalshornet|1550|62.483|7.790|1
Torghatten|258|65.396|12.103|1
Store Skagastølstind|2405|61.461|7.872|1
Stetind|1392|68.165|16.593|1
Beerenberg|2277|71.080|-8.160|2
Newtontoppen|1713|79.010|17.500|2
Slogen|1564|62.190|6.720|2
Lodalskåpa|2083|61.785|7.205|2
Oksskolten|1916|66.030|14.330|2
Jiehkkevárri|1834|69.470|19.880|2
Hårteigen|1690|60.200|7.070|2`).map(([n, m, lat, lon, v]) => ({ n, m: +m, lat: +lat, lon: +lon, v: +v }));
export const fylker = rader(`
Oslo|728714|0
Akershus|749207|0
Rogaland|508922|0
Vestland|658342|0
Trøndelag|489166|0
Finnmark|75288|0
Innlandet|379488|1
Agder|323930|1
Østfold|316448|1
Troms|171218|1
Nordland|243272|1
Buskerud|272981|2
Møre og Romsdal|273169|2
Vestfold|259332|2
Telemark|177923|2`).map(([n, b, v]) => ({ n, b: +b, v: +v }));
