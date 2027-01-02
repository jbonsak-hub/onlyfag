/* Steder i hele verden som er riktige svar når eleven skal finne noe i kartet, og reglene for hva som er riktig.
   Noen av dem har egne spørsmål (i finn.js). De andre er små eller lite kjent: Et klikk der er like riktig, men oppgaven går videre et annet sted der det samme skjer.
   Linjene er [bredde, lengde]. tekst er en hel setning om stedet. Se «Klikk i kartet» i docs/fagsamtale-globus.md. */
import { last } from './kart.js?v=6';
import { km } from '../geokampen/klode.js?v=6';
import { breiSokkel, grenserVed, hoydeflis, inni, naermest, retning } from './maaling.js?v=1';
const lag = L => L.map(([navn, land, l, tekst, x]) => ({ navn, land, l: typeof l[0] === 'number' ? [l] : l, tekst, liten: true, ...x }));

// ======================= Steder med egne spørsmål =======================
// side: siden vulkanene ligger på, sett fra gropa. under: plata som synker. land: true når det er et kontinent øverst.
const S = (id, navn, land, l, p, km, under, over, side, kont, vulk, ender, snitt = id) => ({ id, navn, land, l, p, km, under, over, side, kont, vulk, ender, snitt });
export const SONER = [
  S('chile', 'Peru–Chile-gropa', 'Sør-Amerika', [[0, -80.9], [-4, -81.6], [-8, -81], [-12, -78.5], [-15.5, -76], [-18, -72.8], [-21, -71.3], [-25, -71.3], [-30, -72.2], [-35, -73.6], [-40, -75], [-45, -75.8]], [-21, -69.5], 2600, 'Nazcaplata', 'den søramerikanske plata', 'øst', 1, 'Vulkanene i Andesfjellene', 'Stillehavet:Bolivia', 'chile-nord'),
  S('mellomamerika', 'Mellom-Amerika-gropa', 'Mexico og Mellom-Amerika', [[19, -105.5], [16.5, -100.5], [15.2, -97], [14, -93.5], [12.8, -90], [11.3, -87.5], [9, -85]], [13.3, -89.5], 1700, 'Cocosplata', 'den nordamerikanske og den karibiske plata', 'nordøst', 1, 'Vulkanene i Guatemala, El Salvador og Nicaragua', 'Stillehavet:Nicaragua'),
  S('cascadia', 'Cascadia', 'USA og Canada', [[49.5, -127.6], [47, -126], [44, -125.3], [40.6, -125]], [45.5, -123.5], 1300, 'Juan de Fuca-plata', 'den nordamerikanske plata', 'øst', 1, 'Mount St. Helens og Mount Rainier', '', ''),
  S('alaska', 'Alaskagropa', 'Alaska', [[59.3, -145.8], [57.5, -149], [55.5, -153.5], [54, -159]], [57.8, -153], 1700, 'Stillehavsplata', 'den nordamerikanske plata', 'nord', 1, 'Vulkanene på Alaskahalvøya', 'Stillehavet:Alaska'),
  S('aleutene', 'Aleutergropa', 'Alaska', [[53.5, -162], [51, -171], [50.5, -178], [51.3, 174], [54, 166]], [52, -176], 2300, 'Stillehavsplata', 'den nordamerikanske plata', 'nord', 0, 'Øyene i Aleutene', 'Stillehavet:Beringhavet'),
  S('kurilene', 'Kuril–Kamtsjatka-gropa', 'Russland', [[55, 163.5], [52, 160.5], [48.5, 156], [45, 151], [42.5, 146.5]], [50.5, 156.5], 1900, 'Stillehavsplata', 'den nordamerikanske plata', 'nordvest', 0, 'Vulkanene på Kamtsjatka og Kurilene', 'Stillehavet:Russland', 'kamtsjatka'),
  S('japan', 'Japangropa', 'Japan', [[41.5, 145], [40, 144.3], [38, 143.9], [36, 142.7], [34.8, 142]], [38.5, 141.5], 1400, 'Stillehavsplata', 'plata som Nord-Japan ligger på', 'vest', 1, 'Vulkanene i Nord-Japan', 'Stillehavet:Japan'),
  S('nankai', 'Nankaigropa', 'Japan', [[34.4, 138.2], [33, 136], [32, 133.5], [30.5, 132]], [33, 134.5], 1200, 'Filippinplata', 'den eurasiske plata', 'nordvest', 1, 'Vulkanene på øya Kyushu', '', ''),
  S('izubonin', 'Izu–Bonin-gropa', 'Japan', [[33.5, 142], [30, 142.6], [27, 143.2], [25, 143.5]], [29.5, 141.5], 1500, 'Stillehavsplata', 'Filippinplata', 'vest', 0, 'Vulkanøyene sør for Tokyo', 'Stillehavet:Filippinhavet', 'izu-bonin'),
  S('marianene', 'Marianegropa', 'Det vestlige Stillehavet', [[23, 144.5], [20, 147], [17, 147.9], [14, 147.3], [11.8, 144.3], [11.3, 142]], [16.5, 146], 1700, 'Stillehavsplata', 'Filippinplata', 'vest', 0, 'Marianene', 'Stillehavet:Filippinhavet'),
  S('ryukyu', 'Ryukyugropa', 'Japan', [[28.5, 131], [26, 129], [24, 126.5], [23.3, 123]], [26.5, 128], 1400, 'Filippinplata', 'den eurasiske plata', 'nordvest', 0, 'Vulkanene nord i Ryukyuøyene', 'Filippinhavet:Øst-Kina-havet'),
  S('filippinene', 'Filippingropa', 'Filippinene', [[13, 125.6], [10, 126.8], [7, 127.2], [5, 127.7], [2.6, 128.9]], [10, 125.5], 1500, 'Filippinplata', 'småplatene under Filippinene', 'vest', 0, 'Vulkanene øst i Filippinene', 'Filippinhavet:Filippinene'),
  S('java', 'Javagropa', 'Indonesia', [[-6.5, 102], [-9, 106], [-10.3, 110], [-11, 115], [-11.2, 119]], [-8, 111], 1900, 'den indo-australske plata', 'den eurasiske plata', 'nord', 0, 'Vulkanene på Java og Bali', 'Indiahavet:Java'),
  S('sumatra', 'Sundagropa ved Sumatra', 'Indonesia', [[-5, 101], [-2, 98.5], [1, 96.5], [4, 93.5], [8, 92], [12, 91.8]], [1, 98.5], 1800, 'den indo-australske plata', 'den eurasiske plata', 'nordøst', 1, 'Vulkanene på Sumatra', 'Indiahavet:Sumatra'),
  S('nybritannia', 'Ny-Britannia-gropa', 'Papua Ny-Guinea og Salomonøyene', [[-6.9, 148], [-7, 150], [-6.4, 152.6], [-7.3, 154.8], [-9.5, 158.5], [-11, 161.5]], [-6.5, 152.5], 1700, 'den indo-australske plata og Salomonhavplata', 'Stillehavsplata', 'nord', 0, 'Vulkanene på Ny-Britannia og Salomonøyene', 'Salomonhavet:Bismarckhavet', 'ny-britannia'),
  S('vanuatu', 'Vanuatugropa', 'Vanuatu', [[-12, 165.6], [-15, 166.6], [-18, 167.5], [-20.5, 168.8], [-22, 171]], [-17, 168], 1500, 'den indo-australske plata', 'plata under Vanuatu', 'øst', 0, 'Vulkanene på Vanuatu', 'Korallhavet:Fiji'),
  S('tonga', 'Tonga–Kermadec-gropa', 'Tonga', [[-15.3, -172.7], [-18, -172.5], [-22, -174.3], [-26, -175.8], [-31, -177.2], [-36, -179]], [-22, -176], 2200, 'Stillehavsplata', 'den indo-australske plata', 'vest', 0, 'Vulkanøyene i Tonga', 'Stillehavet:Fiji'),
  S('hikurangi', 'Hikurangigropa', 'New Zealand', [[-37.5, 179.3], [-39.5, 178.8], [-41.5, 177.2], [-42.3, 175.2]], [-39.5, 177], 1200, 'Stillehavsplata', 'den indo-australske plata', 'nordvest', 1, 'Vulkanene på Nordøya', 'Stillehavet:Nordøya', 'new-zealand'),
  S('antillene', 'Gropa ved De små Antillene', 'Karibia', [[19.6, -66], [19.3, -62.3], [17, -59.6], [14, -57.9], [11.5, -58]], [15.5, -60.8], 1500, 'havbunnen i Atlanterhavet', 'den karibiske plata', 'vest', 0, 'Vulkanøyene i De små Antillene', 'Atlanterhavet:Karibiahavet'),
  S('sorsandwich', 'Sør-Sandwich-gropa', 'Sørishavet', [[-55.4, -28.5], [-56, -25.3], [-58, -24], [-60, -25.5]], [-57.5, -26], 1300, 'den søramerikanske plata', 'den lille Sandwichplata', 'vest', 0, 'Sør-Sandwichøyene', 'Atlanterhavet:Scotiahavet', 'sor-sandwich'),
  S('hellas', 'Den hellenske gropa', 'Hellas', [[36.6, 21.1], [35, 22.6], [34.3, 24.5], [34.5, 27], [35.8, 28.8]], [35.9, 25], 1100, 'den afrikanske plata', 'den lille egeiske plata', 'nord', 1, 'Santorini og Nisyros', 'Libyahavet:Egeerhavet'),
];
export const RYGGER = [
  ['Midt-Atlanterhavsryggen', 'Atlanterhavet', [[66.5, -17], [64.5, -17.5], [63.8, -22], [60, -29], [57, -33.5], [52.5, -34], [45, -28], [40, -29.5], [35, -35.5], [30, -42], [24, -46], [15, -46.5], [10, -41], [2, -31], [0, -25], [-1, -15], [-8, -13.5], [-20, -12], [-30, -13.5], [-40, -16.5], [-48, -10], [-54, -2]], 'rundt 2–3 cm i året'],
  ['Øst-Stillehavsryggen', 'Stillehavet', [[18, -105.5], [13, -104], [5, -102.7], [0, -102.3], [-10, -110.5], [-20, -114], [-27, -113], [-35, -110.8], [-45, -112], [-50, -114.5], [-55, -122], [-56.5, -140], [-58, -150]], 'opptil 15 cm i året'],
  ['Den sørøstindiske ryggen', 'Indiahavet', [[-25.8, 70.5], [-33, 77.5], [-38, 78.5], [-42, 88], [-48, 100], [-50, 115], [-50, 128], [-51, 140], [-57, 147], [-62, 158]], 'rundt 6–7 cm i året'],
  ['Den sørvestindiske ryggen', 'Indiahavet', [[-25.8, 69.8], [-31.5, 59], [-37, 52], [-41, 43], [-47, 33], [-53, 24], [-53, 14], [-54.3, 2]], 'rundt 1,5 cm i året'],
  ['Den sentralindiske ryggen', 'Indiahavet', [[-25, 70], [-19, 66], [-12, 66.5], [-6, 68.3], [0, 67], [4, 63], [8, 59.5], [10, 57]], 'rundt 3–4 cm i året'],
  ['Gakkelryggen', 'Polhavet', [[83, -5], [84.5, 5], [86, 40], [86.5, 70], [83, 110], [80.5, 122]], 'rundt 1 cm i året'],
  ['Knipovitsjryggen', 'Havet vest for Svalbard', [[74, 8.5], [76.5, 7.2], [78.5, 7.5]], 'rundt 1,5 cm i året'], ['Mohnsryggen', 'Norskehavet', [[71.3, -6], [72.5, 2], [73.5, 7.5]], 'rundt 1,5 cm i året'], ['Kolbeinseyryggen', 'Havet nord for Island', [[66.8, -18.5], [69.5, -16.5], [71.6, -14]], 'rundt 2 cm i året'],
  ['Rødehavet', '', [[27, 34.7], [22, 37.8], [18, 40], [14.5, 42]], 'rundt 1–2 cm i året'], ['Adenbukta', '', [[11.7, 43.5], [12.2, 46], [13.5, 49], [14.5, 53], [13.5, 57]], 'rundt 1,5–2 cm i året'],
  ['Juan de Fuca-ryggen', 'Stillehavet', [[50, -130], [48, -129], [44.6, -130.3], [43, -126.8], [41, -127.4]], 'rundt 6 cm i året'], ['Galápagosryggen', 'Stillehavet', [[2.2, -101.5], [1.5, -97.5], [2.3, -94], [1, -90], [.8, -86], [1, -84]], 'rundt 6 cm i året'],
].map(([navn, land, l, fart]) => ({ navn, land, l, fart, p: l[l.length >> 1], km: 2600 }));
export const GLIDE = [
  ['San Andreas', 'California', [[33, -116], [34.7, -118.8], [36, -120.6], [38, -123], [40.2, -124.3]], [36, -120], 1300], ['Den nordanatolske forkastningen', 'Tyrkia', [[40.6, 26.5], [40.7, 30], [41, 33], [40.8, 35], [39.9, 38.5], [39.4, 41]], [40.3, 34], 1300], ['Den østanatolske forkastningen', 'Tyrkia', [[36.3, 36.2], [37.4, 37.2], [38.2, 38.6], [39.2, 41]], [37.9, 38.2], 900], ['Alpeforkastningen', 'New Zealand', [[-41.7, 174], [-42.5, 172.5], [-43.4, 170.3], [-44.5, 168]], [-43.3, 170.5], 900], ['Dødehavsforkastningen', 'Midtøsten', [[28.2, 34.5], [29.5, 35], [32, 35.5], [34, 36.1], [36, 36.4]], [32, 35.6], 900],
  ['Forkastningen gjennom Haiti og Cuba', 'Karibia', [[19.3, -81], [19.7, -75.5], [19.9, -73], [18.5, -72.3], [18, -76.5]], [19, -75], 1300], ['Dronning Charlotte-forkastningen', 'Canada', [[51.5, -131], [53.5, -133.5], [56, -136], [58.3, -137.5]], [53.5, -133], 1000], ['Sagaingforkastningen', 'Myanmar', [[16.6, 96.5], [19.5, 96.2], [22, 96], [25, 96.3], [26.8, 97]], [21, 96], 1400],
].map(([navn, land, l, p, km]) => ({ navn, land, l, p, km }));
export const HOTS = [['Hawaii', 'USA', 19.4, -155.3], ['Island', '', 64.4, -17.3], ['Yellowstone', 'USA', 44.4, -110.7], ['Galápagosøyene', 'Ecuador', -.4, -91.4], ['Réunion', 'Frankrike', -21.2, 55.7], ['Kanariøyene', 'Spania', 28.5, -17.5], ['Kapp Verde', '', 14.9, -24.3], ['Azorene', 'Portugal', 38.5, -28.5], ['Tahiti', 'Fransk Polynesia', -17.9, -149], ['Samoa', '', -14.2, -169], ['Påskeøya', 'Chile', -27.1, -109.4], ['Tristan da Cunha', 'Storbritannia', -37.1, -12.3], ['Komorene', '', -11.8, 43.3], ['Kerguelen', 'Frankrike', -49.3, 69.5]].map(([navn, land, a, b]) => ({ navn, land, l: [[a, b]], p: [a, b], km: 1500 }));
export const FJELL = [{ navn: 'Himalaya', land: '', l: [[34, 74], [30, 80], [27.8, 87], [27.8, 94]], p: [29, 84], km: 2400, hvem: 'India og Asia' }, { navn: 'Alpene', land: '', l: [[44.3, 7], [46, 8], [47, 12]], p: [46.2, 9.5], km: 1000, hvem: 'Afrika og Europa' }, { navn: 'Zagrosfjellene', land: 'Iran', l: [[37, 45], [33, 48], [29, 52], [27.8, 56]], p: [31.5, 50.5], km: 1500, hvem: 'Arabia og Asia' }, { navn: 'Kaukasus', land: '', l: [[43.5, 40], [42.5, 45], [41, 48.5]], p: [42.5, 44.5], km: 1000, hvem: 'Arabia og Europa' }, { navn: 'Pyreneene', land: '', l: [[43, -1], [42.6, 2.5]], p: [42.7, .8], km: 700, hvem: 'Spania og Frankrike' }, { navn: 'Hindu Kush og Pamir', land: '', l: [[35, 68], [37, 72], [39, 73]], p: [36.8, 71.5], km: 1100, hvem: 'India og Asia' }];

// ======================= Steder uten egne spørsmål =======================
// ---------- Der en plate synker ned under en annen ----------
// grop: false når det ikke er noen tydelig grop i havbunnen. vulk: det er en rekke vulkaner her, på den siden av grensa som står i side.
export const SYNKER = lag([
  ['Manilagropa', 'Filippinene', [[21.6, 120.5], [18.2, 119.3], [16.6, 119.1], [15, 119.1], [13.5, 119.8]], 'Havbunnen i Sør-Kina-havet synker ned under øya Luzon.', { vulk: true, side: 'øst' }],
  ['Negrosgropa', 'Filippinene', [[11, 121.8], [9.5, 121.9], [8.2, 122.2], [7.3, 122.8]], 'Havbunnen i Sulusjøen synker ned under øyene Negros og Panay.', { vulk: true, side: 'øst' }],
  ['Cotabatogropa', 'Filippinene', [[7.2, 123.6], [6, 124], [5, 124.6]], 'Havbunnen i Celebessjøen synker ned under øya Mindanao.', { vulk: true, side: 'øst' }],
  ['Gropa nord for Sulawesi', 'Indonesia', [[2, 123.4], [2, 121.5], [2, 119.7], [.7, 119.2]], 'Havbunnen i Celebessjøen synker ned under Sulawesi.'],
  ['Havet mellom Sulawesi og Halmahera', 'Indonesia', [[4.5, 126.6], [3, 126.8], [1.7, 126.4], [.2, 126]], 'Her synker den samme lille plata ned på begge sider, under to øybuer som nærmer seg hverandre.', { grop: false, vulk: true }],
  ['Gropa nord for Ny-Guinea', 'Indonesia og Papua Ny-Guinea', [[.1, 133.9], [-.6, 137.4], [-1.9, 140.8], [-2.7, 142.2]], 'Havbunnen i Stillehavet synker ned under Ny-Guinea.'],
  ['Manusgropa', 'Papua Ny-Guinea', [[-2.7, 142.2], [-.5, 145], [-.4, 148.7], [-.7, 149.3], [-2.1, 152.6], [-3.6, 154.3], [-4.5, 155]], 'Her går det så sakte at det nesten har stoppet.'],
  ['Timortrauet', 'Øst-Timor og Indonesia', [[-11.4, 121.8], [-10.4, 124.7], [-9.6, 127], [-8.6, 130], [-7.2, 132.4], [-5.6, 133]], 'Kanten av Australia er på vei ned under øyene, men den er for lett til å synke dypt.', { vulk: true, side: 'nord' }],
  ['Seramtrauet', 'Indonesia', [[-1.8, 127.7], [-2.9, 131.1], [-4.8, 133.9]], 'Kanten av den indo-australske plata presses ned under øya Seram.'],
  ['Havet nord for Bali og Flores', 'Indonesia', [[-7.8, 115.5], [-7.8, 120.5], [-7.8, 124.2], [-7, 127.9]], 'Havbunnen nord for øyene har begynt å skyves inn under dem.', { grop: false }],
  ['Yapgropa og Palaugropa', 'Det vestlige Stillehavet', [[6.3, 134], [7.6, 137.1], [9.5, 138.4], [11.1, 138.8], [11.4, 141]], 'Havbunnen i øst synker svært sakte ned under Filippinplata.'],
  ['Puysegurgropa', 'New Zealand', [[-50.1, 163.2], [-46.6, 165], [-45.2, 166.3]], 'Den indo-australske plata synker ned under Stillehavsplata.', { vulk: true, side: 'øst' }],
  ['Hjortgropa', 'Sørishavet', [[-57.5, 157.6], [-59.4, 159.1], [-61.1, 160.7]], 'Den indo-australske plata har så vidt begynt å synke ned under Stillehavsplata.'],
  ['Kysten av Myanmar', 'Myanmar', [[12.5, 92.3], [14.4, 92.8], [17, 93.6], [19.5, 92.9], [21.3, 91.8]], 'Den indiske delen av plata synker på skrå ned under Myanmar.', { grop: false, vulk: true, side: 'øst' }],
  ['Makrankysten', 'Iran og Pakistan', [[25.3, 66.3], [24.3, 63.4], [24.4, 58.7], [25.5, 57.1]], 'Havbunnen i Arabiahavet synker ned under Iran og Pakistan.', { grop: false, vulk: true, side: 'nord' }],
  ['Havet utenfor Calabria', 'Italia', [[39, 18.1], [37.8, 18], [37.3, 15.8]], 'Havbunnen i Det joniske hav synker ned under Sør-Italia.', { grop: false, vulk: true, side: 'nordvest' }],
  ['Havet sør for Kypros', 'Kypros', [[35.2, 29.6], [34.6, 31.7], [34.8, 34.5]], 'Den afrikanske plata synker sakte ned under Kypros.', { grop: false }],
  ['Gropa ved Sør-Chile', 'Chile', [[-46.5, -75.9], [-50.7, -76.8], [-54.3, -75.2], [-56.6, -70.4]], 'Den antarktiske plata synker sakte ned under den sørligste delen av Sør-Amerika.', { vulk: true, side: 'øst' }],
  ['Gropa ved Sør-Shetlandsøyene', 'Antarktis', [[-60.6, -56.9], [-61.6, -60.5], [-62.4, -64]], 'En rest av gammel havbunn har sunket ned under øyene. I dag har det nesten stoppet.'],
  ['Gropa utenfor Ecuador og Colombia', 'Sør-Amerika', [[-.3, -81.2], [2.4, -79.5], [4.5, -78.2], [6.8, -77.9]], 'Nazcaplata synker ned under Sør-Amerika.', { vulk: true, side: 'øst' }],
  ['Kysten av Nord-Colombia', 'Colombia', [[8.7, -76.7], [11.8, -75.1], [13.5, -71.8], [12.9, -70]], 'Havbunnen i Karibiahavet skyves sakte inn under Sør-Amerika.', { grop: false }],
  ['Havet nord for Panama', 'Panama', [[9.1, -76.8], [10.4, -79.7], [9.9, -83]], 'Havbunnen i Karibiahavet har begynt å skyves inn under Panama.', { grop: false }],
  ['Kysten vest i Mexico', 'Mexico', [[21.9, -108.4], [19.9, -106.3], [18.8, -105.2]], 'Riveraplata, en av de minste platene på jorda, synker ned under Mexico.', { vulk: true, side: 'nordøst' }],
  ['Kysten nord for Hispaniola', 'Den dominikanske republikk', [[19.6, -67.5], [19.9, -70], [20.2, -71.8]], 'Havbunnen i Atlanterhavet presses på skrå inn under øya.'],
]);

// ---------- Der platene går mot hverandre uten at noen av dem synker dypt ----------
// tsunami: true der skjelvene har gitt store tsunamier likevel.
export const STOTER = lag([
  ['Himalaya', '', [[34, 73.5], [31.6, 75.7], [29.4, 79.2], [27.9, 82.9], [26.7, 86.8], [27, 91.3], [28, 96]], 'Her støter to kontinenter sammen. Ingen av dem synker dypt, for begge har kontinentalskorpe.'],
  ['Zagrosfjellene', 'Iran', [[26.5, 57], [26.7, 53.9], [29.1, 51], [32.3, 48.2], [34.6, 45], [37.1, 44]], 'Her støter to kontinenter sammen. Ingen av dem synker dypt, for begge har kontinentalskorpe.'],
  ['Kaukasus', '', [[43.5, 40], [42.5, 45], [41, 48.5]], 'Her støter to kontinenter sammen. Ingen av dem synker dypt, for begge har kontinentalskorpe.'],
  ['Øst-Tyrkia', '', [[38.5, 39.4], [38.8, 41], [38, 43]], 'Her presses Arabia mot Tyrkia. Ingen av platene synker dypt, for begge har kontinentalskorpe.'],
  ['Hindu Kush', '', [[30, 68], [31.9, 69.9], [34.2, 71], [36, 71]], 'Her støter India mot Asia. Begge har kontinentalskorpe.'],
  ['Alpene', '', [[44.3, 7], [46, 8], [47, 12]], 'Her støter to kontinenter sammen. Ingen av dem synker dypt, for begge har kontinentalskorpe.'],
  ['Nordkysten av Afrika', '', [[34, -5.8], [36, -2.9], [36.5, 2], [37.3, 6.8], [38.4, 10.8], [38.3, 15]], 'Her presses Afrika sakte mot Europa, men ingen av platene synker dypt.'],
  ['Havet sørvest for Portugal', '', [[37.2, -19], [37.2, -14.5], [36.3, -11], [36.3, -8.5]], 'Her presses den afrikanske plata mot den eurasiske. I 1755 kom det et skjelv og en tsunami som ødela Lisboa.', { tsunami: true }],
  ['Østsida av Japanhavet', 'Japan', [[46, 139.4], [44.8, 138.9], [41.1, 138.5], [37.5, 137.9]], 'Her presses havbunnen i Japanhavet mot Nord-Japan, men den synker ikke dypt ennå. I 1983 og 1993 kom det store tsunamier herfra.', { tsunami: true }],
  ['Taiwan', '', [[24.5, 121.3], [23.2, 120.5], [22, 120.5]], 'Her støter en øybue mot kanten av Kina, og fjellene på Taiwan løftes fort.'],
  ['Ny-Guineas høyland', '', [[-3.5, 136], [-4.2, 139], [-5.1, 141], [-6.5, 144.1], [-7.7, 145.7]], 'Her presses Australia mot øybuer i nord, og fjellene løftes.'],
  ['Vestkysten av Sulawesi', 'Indonesia', [[-.1, 119.4], [-2, 118.8], [-3.6, 118.8]], 'Her presses småplater sammen, men ingen av dem synker dypt.'],
  ['Havet midt mellom India og Australia', '', [[-5.1, 77.4], [-4.2, 81.1], [-3.2, 85], [-3, 88.6], [-.1, 91.4]], 'Her bøyes og brytes havbunnen fordi den indo-australske plata er i ferd med å dele seg. Ingen av delene synker.'],
  ['Kysten ved Yakutat', 'Alaska', [[60.2, -143.3], [59.9, -140.5], [58.4, -137.1]], 'Her støter et tykt stykke skorpe mot Alaska. Det er for tykt til å synke lett, og derfor løftes fjellene.'],
  ['Havet nord for Scotiahavet', '', [[-55.3, -34], [-54.6, -39.7], [-52.9, -45.2], [-52.7, -49.2]], 'Her går platene mot hverandre, men ingen av dem synker dypt.'],
  ['Nordøst i Sibir', 'Russland', [[56, 164], [58.5, 164.5], [61, 169.9], [61.7, 170.7]], 'Her presses småplater sakte sammen, men ingen av dem synker dypt.'],
]);

// Dype renner i havbunnen som er laget på andre måter.
const RENNER = lag([
  ['Caymangropa', 'Karibia', [[18, -82], [19, -79]], 'Caymangropa er dyp, men den ble til der to plater glir sidelengs.'],
  ['Romanchedjupet', 'Atlanterhavet', [[-.2, -18.5]], 'Dette er en dyp sprekk på tvers av midthavsryggen, der platene glir sidelengs.'],
]);

// ---------- Der platene går fra hverandre ----------
// Her dannes det ny havbunn, men ryggene er korte eller lite kjent.
export const RYGGBITER = lag([
  ['Laubassenget', 'Tonga', [[-15, -175.8], [-18, -176.4], [-21, -176.6], [-24.5, -177.2]], 'Havbunnen bak Tongagropa revner, og det dannes ny havbunn mellom øyene.'],
  ['Nord-Fijibassenget', 'Stillehavet', [[-13.4, 174.6], [-16, 173.8], [-18.5, 173.6], [-22, 173.3]], 'Havbunnen bak Vanuatugropa revner, og det dannes ny havbunn.'],
  ['Marianetrauet', 'Det vestlige Stillehavet', [[12, 143.2], [14, 144.1], [17, 144.8], [20, 144.4], [23.3, 142.6]], 'Havbunnen bak Marianegropa revner, og det dannes ny havbunn mellom to rekker av øyer og fjell.'],
  ['Bismarckhavet', 'Papua Ny-Guinea', [[-3, 147.3], [-3.4, 149.9], [-3.9, 152]], 'En liten plate deler seg, og det dannes ny havbunn.'],
  ['Woodlarkbassenget', 'Papua Ny-Guinea', [[-10.3, 156.4], [-10.2, 154.1], [-9.6, 151.8]], 'En ny midthavsrygg vokser vestover og er på vei inn i Papua Ny-Guinea.'],
  ['Andamansjøen', 'Thailand og Myanmar', [[7.5, 94.4], [10.5, 94.3], [11.5, 95.4], [13.8, 96.1]], 'Havbunnen mellom Andamanene og Thailand revner, og det dannes ny havbunn.'],
  ['Øst-Scotiaryggen', 'Sørishavet', [[-56, -30.3], [-58, -30], [-60.3, -29.2]], 'Havbunnen bak Sør-Sandwich-gropa revner, og det dannes ny havbunn.'],
  ['Ryggen mellom Sør-Amerika og Antarktis', 'Sørishavet', [[-55, -1.5], [-57, -7], [-58.5, -15], [-60.5, -20], [-60.8, -24]], 'Den søramerikanske og den antarktiske plata går sakte fra hverandre.'],
  ['Chileryggen', 'Stillehavet', [[-35.8, -104], [-36.5, -97.4], [-38, -93.5], [-41, -91], [-41.8, -85], [-43.5, -82.5], [-45.9, -77]], 'Nazcaplata og den antarktiske plata går fra hverandre. Ryggen er på vei ned i dyphavsgropa utenfor Chile.'],
  ['Ryggen mellom Stillehavet og Antarktis', 'Sørishavet', [[-60, -152], [-62.9, -160], [-63.5, -167], [-65.5, -174], [-64.6, 177], [-62, 170]], 'Stillehavsplata og den antarktiske plata går fra hverandre.'],
  ['Midt i Caymangropa', 'Karibia', [[17.9, -81.7], [18.8, -81.7]], 'Mellom Cuba og Honduras ligger en av de korteste og dypeste midthavsryggene på jorda.'],
  ['Californiagolfen', 'Mexico', [[20.5, -107.5], [23.5, -108.5], [25.5, -109.9], [27.2, -111.4], [29.5, -113.4], [31.3, -114.5]], 'Baja California løsner fra Mexico. I de dype bassengene dannes det ny havbunn.'],
  ['Ayutrauet', 'Det vestlige Stillehavet', [[.4, 132.7], [3, 132.8], [6, 133.5]], 'Karolineplata og Filippinplata går sakte fra hverandre.'],
]);
// Kontinenter som strekkes. Her er det ikke blitt ny havbunn ennå.
export const REVNER = lag([
  ['Den østafrikanske riftdalen', '', [[12.3, 41], [10.5, 40.3], [8.5, 39.2], [6.2, 37.7], [3.5, 36.2], [0, 36.1], [-3, 35.9], [-5.5, 35.7]], 'Afrika er i ferd med å revne.'],
  ['Den østafrikanske riftdalen', '', [[5.3, 31.9], [2.5, 31.2], [0, 29.7], [-3, 29.2], [-7, 29.8], [-9, 32.5], [-12, 34.4], [-15, 35], [-18.5, 34.7], [-21, 34]], 'Afrika er i ferd med å revne.'],
  ['Bajkal', 'Russland', [[51.5, 104], [53.3, 108], [55.6, 109.8]], 'Verdens dypeste innsjø ligger i en sprekk der Asia strekkes.'],
  ['Egeerhavet og Vest-Tyrkia', '', [[38.3, 21.6], [38.8, 24], [38.6, 27], [37.9, 29], [39.8, 29.5]], 'Her strekkes skorpa og blir tynnere.'],
  ['Okinawatrauet', 'Japan', [[25, 123.5], [27.5, 127], [30, 128.8], [31.9, 130.3]], 'Her strekkes kanten av Asia.'],
  ['Bransfieldstredet', 'Antarktis', [[-61.8, -55.5], [-62.5, -58.5], [-63.2, -61.5]], 'Her løsner Sør-Shetlandsøyene fra Antarktis.'],
  ['Laptevhavet og Nordøst-Sibir', 'Russland', [[78, 126], [75, 130], [72.5, 133], [69.8, 137.1], [67.2, 140.8], [63.5, 145.5]], 'Gakkelryggen fortsetter inn i Sibir, og skorpa strekkes.'],
  ['Taupo', 'New Zealand', [[-37.5, 177], [-38.7, 176]], 'Her strekkes Nordøya.'],
  ['Rio Grande-riften', 'USA', [[31.8, -106.6], [34.5, -106.8], [37.7, -105.8]], 'Her strekkes Nord-Amerika langs elva Rio Grande.'],
  ['Nevada og Utah', 'USA', [[37, -116], [39, -116.5], [41, -116], [40.5, -112.5]], 'Her strekkes Nord-Amerika.'],
  ['Rhindalen', 'Tyskland og Frankrike', [[47.8, 7.6], [49, 8.3], [50, 8.3]], 'For rundt 35 millioner år siden begynte Europa å revne her. Så stoppet det opp.', { stoppet: true }],
  ['Honduras og El Salvador', '', [[16.1, -88], [14.6, -89.3], [13.6, -90]], 'Her strekkes Mellom-Amerika.'],
]);

// ---------- Der platene glir sidelengs ----------
export const GLIR = lag([
  ['Den store sumatraforkastningen', 'Indonesia', [[5.5, 95.4], [3, 98], [0, 100.1], [-3, 102.3], [-5.7, 104.6]], 'Sprekken går gjennom hele øya, og vestkysten glir mot nordvest.'],
  ['Den filippinske forkastningen', 'Filippinene', [[16.2, 120.9], [14.5, 121.9], [12.5, 123.4], [10.8, 124.9], [8, 126], [6.5, 126.2]], 'Sprekken går gjennom øyene fra nord til sør.'],
  ['Denaliforkastningen', 'Alaska', [[60.5, -138], [62.8, -143], [63.5, -147.5], [63, -151.5], [61.7, -156]], 'I 2002 glapp den i et skjelv med styrke 7,9.'],
  ['Chamanforkastningen', 'Pakistan og Afghanistan', [[25.8, 66.7], [27.7, 66.3], [30, 66.5], [33, 68], [35, 69.2]], 'Her glir India nordover langs Asia.'],
  ['Altyn Tagh-forkastningen', 'Kina', [[36, 84], [38, 89], [39.5, 94]], 'India presser mot Asia, og Tibet skyves østover langs denne sprekken.'],
  ['Kunlunforkastningen', 'Kina', [[36, 90], [35.7, 94], [34.9, 98], [34, 102]], 'India presser mot Asia, og Tibet skyves østover langs denne sprekken.'],
  ['Motaguaforkastningen', 'Guatemala', [[14.8, -91.3], [15, -89.8], [15.8, -88.2], [16.3, -86.5], [17.1, -84], [17.5, -81.8]], 'Her glir Karibia østover langs Nord-Amerika.'],
  ['Nordkysten av Venezuela', 'Venezuela og Trinidad', [[10.6, -70], [10.6, -66], [10.5, -63], [10.4, -60.5], [10.4, -58.5]], 'Her glir Karibia østover langs Sør-Amerika.'],
  ['Magellanstredet og Ildlandet', 'Chile og Argentina', [[-52.6, -75], [-53.7, -71.5], [-54.5, -68], [-54.3, -63.5], [-53.6, -56], [-53, -50]], 'Her glir den lille Scotiaplata østover langs Sør-Amerika.'],
  ['Den sørlige Scotiaryggen', 'Sørishavet', [[-61, -52], [-60.3, -48], [-60.5, -43], [-61.2, -37.5], [-60.5, -31]], 'Her glir den lille Scotiaplata langs Antarktis.'],
  ['Macquarieryggen', 'Sørishavet', [[-50.5, 162.5], [-53, 160], [-55.5, 158.6], [-57.4, 157.8]], 'Her glir Stillehavsplata og den indo-australske plata forbi hverandre.'],
  ['Havet nord for Fiji', 'Stillehavet', [[-14.3, -176], [-15, -179], [-16.3, 177.5], [-17.5, 177.2]], 'Her glir Stillehavsplata vestover forbi Fiji.'],
  ['Sorongforkastningen', 'Indonesia', [[-.9, 130], [-.9, 132.5], [-1.2, 134], [-2.2, 137.8]], 'Her glir Stillehavsplata og noen småplater vestover langs Ny-Guinea.'],
  ['Ny-Guineas nordkyst', 'Indonesia og Papua Ny-Guinea', [[-4.5, 134.8], [-4.3, 137.5], [-4.8, 140.5]], 'Her glir småplater forbi hverandre.'],
  ['Palu-Koro-forkastningen', 'Indonesia', [[.5, 119.8], [-1, 119.9], [-2.5, 121]], 'I 2018 glapp den rett gjennom byen Palu.'],
  ['Bismarckhavet', 'Papua Ny-Guinea', [[-3.5, 144.8], [-3.3, 147], [-3.7, 149], [-4.3, 153]], 'Her glir to småplater forbi hverandre.'],
  ['Karolineryggen', 'Det vestlige Stillehavet', [[9.3, 138.6], [7.5, 142], [6, 145], [3.3, 148.6]], 'Her glir Stillehavsplata og Karolineplata forbi hverandre.'],
  ['Owen-bruddsonen', 'Arabiahavet', [[13.3, 57.6], [15.6, 59.9], [19.8, 61.2], [22.5, 62.7], [24.6, 65.6]], 'Her glir Arabia nordover langs India.'],
  ['Gloriaforkastningen', 'Atlanterhavet', [[37, -24.5], [37.1, -21], [37.3, -17], [36.9, -12.5]], 'Her glir den afrikanske og den eurasiske plata forbi hverandre mellom Azorene og Portugal.'],
  ['Gibraltar', '', [[35.9, -9.5], [35.5, -7.5], [35.2, -5.8]], 'Her glir den afrikanske og den eurasiske plata på skrå forbi hverandre.'],
  ['Jan Mayen-bruddsonen', 'Norskehavet', [[71.7, -13], [71.3, -8], [70.7, -4]], 'Her glir havbunnen sidelengs rett nord for Jan Mayen.'],
  ['Framstredet', 'Mellom Svalbard og Grønland', [[78.5, 5], [79.3, 2.5], [81, -2], [82.7, -5.5]], 'Her glir platene sidelengs mellom Svalbard og Grønland.'],
  ['Nord-Island', 'Island', [[66.2, -17.2], [66.5, -18.6]], 'Her glir platene sidelengs mellom to deler av midthavsryggen.'],
  ['Sør-Island', 'Island', [[63.9, -19.7], [64, -21.4]], 'Her glir platene sidelengs mellom to deler av midthavsryggen.'],
  ['Californiagolfen', 'Mexico', [[20.3, -106.5], [23, -108.2], [25, -109.5], [28, -112.3], [31, -114.6]], 'Her glir Baja California mot nordvest, bort fra resten av Mexico.'],
  ['Nordøst i Sibir', 'Russland', [[66.8, 142], [64, 147], [61.7, 154.6], [61.5, 163]], 'Her glir småplater sakte forbi hverandre.'],
  ['Kysten sør for Mandalaybukta', 'Myanmar', [[14.5, 93], [15.5, 95], [16.3, 96.4]], 'Her glir småplater forbi hverandre.'],
  ['Øst for Luzon', 'Filippinene', [[16.4, 119.6], [15.5, 122.3], [14.9, 124.6]], 'Her glir småplater forbi hverandre.'],
  ['Panamabruddsonen', 'Stillehavet', [[2.5, -83], [7, -82.8]], 'Her glir Cocosplata og Nazcaplata forbi hverandre.'],
  ['Kommandørøyene', 'Russland', [[55.4, 164.5], [54.6, 168.5], [53.5, 172.5]], 'Her glir Stillehavsplata langs kanten av Beringhavet.'],
  ['Puerto Rico-gropa', 'Puerto Rico', [[19.7, -68.5], [19.7, -65], [18.9, -62.3]], 'Her glir Karibia langs Nord-Amerika. Bare litt av havbunnen presses ned.'],
  ['Vestsida av Flores', 'Indonesia', [[-10.8, 120.6], [-8.7, 120.7], [-6.4, 120.9]], 'Her glir småplater forbi hverandre.'],
  ['Molukkene', 'Indonesia', [[1.9, 123.6], [-.4, 126], [-3.8, 127.6]], 'Her glir småplater forbi hverandre.'],
]);

// ---------- Hotspoter ----------
export const PUNKT = lag([
  ['Afar', 'Etiopia', [11.8, 41.2]], ['Jan Mayen', 'Norge', [71, -8.5]], ['Bouvetøya', 'Norge', [-54.4, 3.4]], ['Peter I Øy', 'Norge', [-68.8, -90.6]], ['Madeira', 'Portugal', [32.7, -17]], ['Sankt Helena', 'Storbritannia', [-16, -5.7]], ['Ascension', 'Storbritannia', [-7.9, -14.4]], ['Trindade', 'Brasil', [-20.5, -29.3]], ['Fernando de Noronha', 'Brasil', [-3.9, -32.4]],
  ['Marquesasøyene', 'Fransk Polynesia', [-10.5, -139]], ['Pitcairn', 'Storbritannia', [-25.1, -130.1]], ['Macdonald', 'Fransk Polynesia', [-29, -140.3]], ['Rurutu', 'Fransk Polynesia', [-22.5, -151.3]], ['Louisvillerekka', 'Stillehavet', [-50.9, -138.1]], ['Juan Fernández-øyene', 'Chile', [-33.6, -79.5]], ['San Félix', 'Chile', [-26.3, -80.1]], ['Karolinene', 'Mikronesia', [5.3, 163]], ['Socorro', 'Mexico', [18.8, -111]], ['Axial', 'utenfor Oregon', [46, -130]], ['Bowie', 'utenfor Canada', [53.3, -135.6]],
  ['Marion- og Prince Edward-øyene', 'Sør-Afrika', [-46.9, 37.8]], ['Crozetøyene', 'Frankrike', [-46.4, 51.8]], ['Amsterdam og Saint-Paul', 'Frankrike', [-38.3, 77.5]], ['Ballenyøyene', 'Antarktis', [-66.6, 163.3]], ['Mount Erebus', 'Antarktis', [-77.5, 167.2]], ['Marrafjellene', 'Sudan', [12.9, 24.3]], ['Tibesti', 'Tsjad', [20.8, 17.5]], ['Ahaggar', 'Algerie', [23.3, 5.5]], ['Kamerunfjellet', 'Kamerun', [4.2, 9.2]], ['Eifel', 'Tyskland', [50.2, 6.9]], ['Sørøst-Australia', 'Australia', [-37.8, 142.5]],
].map(([navn, land, p]) => [navn, land, p, 'Mange forskere regner det som et hotspot.']));

// ---------- Fjellkjeder laget av kontinenter som har støtt sammen ----------
export const UNGE = lag([
  ['Tibetplatået', 'Kina', [[32, 81], [33, 88], [33.5, 95], [31, 99]], 'Hele området er løftet fordi India presser mot Asia.'], ['Tian Shan', '', [[41, 74], [42.3, 80], [43.2, 86]], 'Fjellene ligger langt inne i Asia, men løftes fordi India presser på fra sør.'], ['Karakorum', '', [[36.5, 74.5], [35.5, 77]], 'Fjellene ble til da India støtte mot Asia.'], ['Kunlun Shan', 'Kina', [[36.5, 78], [36, 86], [35.8, 93]], 'Fjellene løftes fordi India presser mot Asia.'], ['Sulaimanfjellene', 'Pakistan', [[27, 67], [30, 69.3], [32, 69.9]], 'Fjellene ble til da India støtte mot Asia.'],
  ['Karpatene', '', [[49.2, 19.5], [48, 24.5], [46.5, 25.8], [45.4, 24.5]], 'Fjellene ble til da småkontinenter støtte mot Europa.'], ['De dinariske Alper', '', [[45.5, 14.5], [43.8, 17.5], [42.3, 19.7]], 'Fjellene ble til da Italia og havbunnen utenfor ble presset mot Balkan.'], ['Appenninene', 'Italia', [[44.3, 9.8], [42.5, 13.3], [40.3, 15.8]], 'Fjellene ble til mens Afrika og Europa presset småplater sammen.'], ['Taurusfjellene', 'Tyrkia', [[36.9, 30.5], [37.2, 34.5], [38, 38.5]], 'Fjellene ble til da Afrika og Arabia presset mot Tyrkia.'], ['Atlasfjellene', 'Nord-Afrika', [[31.2, -7.5], [32.3, -4.5], [34.5, 2], [35.5, 7]], 'Fjellene løftes fordi Afrika presses mot Europa.'], ['Sierra Nevada', 'Spania', [[36.8, -4.5], [37.2, -2.5]], 'Fjellene ble til da Afrika ble presset mot Spania.'], ['Altaj', '', [[48, 88.5], [50, 88]], 'Fjellene ligger langt inne i Asia, men løftes fordi India presser på fra sør.'], ['Elburs', 'Iran', [[36.5, 50], [36.2, 53], [37.3, 57]], 'Fjellene løftes fordi Arabia presser mot Asia.'],
]);
export const GAMLE = lag([
  ['De skandinaviske fjellene', 'Norge og Sverige', [[58.8, 6.8], [61.7, 8.3], [65, 14], [68.5, 18]], 'Fjellkjeden ble til da Norge og Grønland støtte sammen for over 400 millioner år siden.'], ['Uralfjellene', 'Russland', [[52, 58.3], [57, 59], [62, 59.3], [67, 65.5]], 'Fjellkjeden ble til da Europa og Asia støtte sammen for rundt 300 millioner år siden.'], ['Appalachene', 'USA', [[34.5, -84], [38, -80], [41.5, -76], [44.3, -71.3]], 'Fjellkjeden ble til da Afrika støtte mot Nord-Amerika for rundt 300 millioner år siden.'], ['Høylandet i Skottland', '', [[56.5, -4.7], [57.6, -5]], 'Fjellene er en del av den samme gamle fjellkjeden som i Norge, og er over 400 millioner år gamle.'], ['Fjellene på Øst-Grønland', 'Grønland', [[71.5, -26], [75.5, -23]], 'Fjellkjeden ble til da Norge og Grønland støtte sammen for over 400 millioner år siden.'], ['Verkhojanskfjellene', 'Russland', [[68.5, 128.5], [64, 134]], 'Fjellkjeden ble til da et lite kontinent støtte mot Sibir for over 100 millioner år siden.'], ['Qinling', 'Kina', [[33.8, 105.5], [33.7, 111]], 'Fjellkjeden ble til da to deler av Kina støtte sammen for over 200 millioner år siden.'],
]);
// Fjell som er laget på andre måter. Teksten sier hvordan.
const ANDRE = lag([
  ['', '', [[9, -73], [2, -76.5], [-5, -78.5], [-12, -75.5], [-17, -69.5], [-25, -68], [-33, -70], [-41, -71.8], [-50, -73.3]], 'Andesfjellene ble til fordi havbunn synker ned under Sør-Amerika.'], ['', '', [[35.7, -106], [39, -106], [44, -110], [49, -115], [54, -120], [59, -127]], 'Rocky Mountains ble til mens havbunn sank ned under Nord-Amerika.'], ['', '', [[37, -118.5], [41, -121.5], [46.5, -121.5], [51, -124.5], [57, -132], [60.5, -140], [63, -150], [60, -154]], 'Fjellene her ble til fordi havbunn har sunket ned under Nord-Amerika.'], ['', '', [[17.5, -100], [19.3, -99], [15, -91.5], [10, -84]], 'Fjellene her ble til fordi havbunn synker ned under Mexico og Mellom-Amerika.'],
  ['', '', [[-42.5, 172], [-43.5, 170.4], [-45, 168]], 'De sørlige Alper på New Zealand løftes der to plater glir forbi hverandre og presses litt sammen.'], ['', '', [[35.2, 137.5], [36.5, 137.8], [40, 140.7], [43, 142.8]], 'Fjellene i Japan ble til fordi havbunn synker ned under øyene.'], ['', '', [[-3.8, 136], [-5, 141], [-6.2, 145]], 'På Ny-Guinea støter Australia mot øybuer, ikke mot et annet kontinent.'], ['', '', [[22.8, 120.8], [24.3, 121.4]], 'På Taiwan støter en øybue mot Kina, ikke et annet kontinent.'], ['', '', [[-.5, 100.5], [-4, 102.8], [-7.3, 109], [-8.3, 115]], 'Fjellene her er vulkaner. De ble til fordi havbunn synker ned under øyene.'], ['', '', [[6.5, 38], [9, 39], [13, 38.5]], 'Høylandet i Etiopia er bygd av lava og løftet av varmt berg fra mantelen.'], ['', '', [[54.5, 160], [57, 161]], 'Fjellene på Kamtsjatka er vulkaner. De ble til fordi havbunn synker ned under landet.'], ['', '', [[-29.5, 29.3], [-28.5, 28.7]], 'Drakensberg er kanten av et høyt platå med gammel lava.'], ['', '', [[-20, 147], [-28, 152], [-36.5, 148.3]], 'Fjellene i Øst-Australia ble til for svært lenge siden, mens havbunn sank ned under kontinentet.'], ['', '', [[-72, 166], [-78, 160], [-84, 168]], 'Fjellene her er kanten av et område i Antarktis som er strukket og har revnet.'],
  ['', '', [[15, 74], [11, 76.5]], 'Fjellene langs kysten er kanten av et høyt platå, ikke en fjellkjede som er presset sammen.'],
]);

// ---------- Deltaer ----------
export const ELVER = lag([
  ['Rhindeltaet', 'Nederland', [51.8, 4.5]], ['Rhônedeltaet', 'Frankrike', [43.45, 4.6]], ['Wisładeltaet', 'Polen', [54.25, 19]], ['Nemunasdeltaet', 'Litauen', [55.35, 21.3]], ['Tanadeltaet', 'Finnmark', [70.5, 28.4]], ['Kubandeltaet', 'Russland', [45.3, 37.9]], ['Terekdeltaet', 'Russland', [43.7, 47.4]], ['Kuradeltaet', 'Aserbajdsjan', [39.3, 49.3]], ['Dnjeprdeltaet', 'Ukraina', [46.5, 32.4]], ['Evrosdeltaet', 'Hellas og Tyrkia', [40.8, 26.1]], ['Kızılırmakdeltaet', 'Tyrkia', [41.7, 36]], ['Gökşudeltaet', 'Tyrkia', [36.3, 34]],
  ['Shatt al-Arab', 'Irak og Iran', [30.1, 48.5]], ['Indusdeltaet', 'Pakistan', [24, 67.7]], ['Narmadadeltaet', 'India', [21.65, 72.7]], ['Mahanadideltaet', 'India', [20.3, 86.5]], ['Godavarideltaet', 'India', [16.5, 82]], ['Krishnadeltaet', 'India', [15.8, 80.9]], ['Kaverideltaet', 'India', [11.1, 79.7]], ['Chao Phraya-deltaet', 'Thailand', [13.7, 100.5]], ['Den røde elvas delta', 'Vietnam', [20.3, 106.5]], ['Perleelvdeltaet', 'Kina', [22.6, 113.4]], ['Chang Jiang-deltaet', 'Kina', [31.5, 121.7]], ['Liaohedeltaet', 'Kina', [40.9, 121.8]], ['Amurdeltaet', 'Russland', [53.1, 140.8]],
  ['Rajangdeltaet', 'Malaysia', [2.4, 111.3]], ['Kapuasdeltaet', 'Indonesia', [-.2, 109.2]], ['Baritodeltaet', 'Indonesia', [-3.4, 114.5]], ['Kayandeltaet', 'Indonesia', [3.4, 117.5]], ['Flydeltaet', 'Papua Ny-Guinea', [-8.4, 143.2]], ['Purarideltaet', 'Papua Ny-Guinea', [-7.7, 145.1]], ['Mamberamodeltaet', 'Indonesia', [-1.5, 137.9]], ['Burdekindeltaet', 'Australia', [-19.65, 147.5]],
  ['Yukondeltaet', 'Alaska', [62.6, -164.5]], ['Copper River-deltaet', 'Alaska', [60.35, -144.9]], ['Mackenziedeltaet', 'Canada', [69, -135.3]], ['Fraserdeltaet', 'Canada', [49.1, -123.1]], ['Deltaet til Peace og Athabasca', 'Canada', [58.7, -111.6]], ['Sacramentodeltaet', 'USA', [38.05, -121.6]], ['Orinocodeltaet', 'Venezuela', [9, -61.4]], ['Magdalenadeltaet', 'Colombia', [10.9, -74.7]], ['Atratodeltaet', 'Colombia', [8.1, -76.9]], ['Amazonas', 'Brasil', [-.3, -50.3], 'Elva har bygd store øyer i munningen, men strømmen i havet fører mye av slammet bort.'], ['Parnaíbadeltaet', 'Brasil', [-2.8, -41.9]], ['São Francisco-deltaet', 'Brasil', [-10.45, -36.45]], ['Doce-deltaet', 'Brasil', [-19.6, -39.85]], ['Paraíba do Sul-deltaet', 'Brasil', [-21.6, -41.1]], ['Paranádeltaet', 'Argentina', [-34, -58.8]],
  ['Senegaldeltaet', 'Senegal og Mauritania', [16.1, -16.4]], ['Voltadeltaet', 'Ghana', [5.8, .7]], ['Det indre Nigerdeltaet', 'Mali', [15, -4.2]], ['Ogoouédeltaet', 'Gabon', [-1, 9]], ['Zambezideltaet', 'Mosambik', [-18.7, 36.1]], ['Rufijideltaet', 'Tanzania', [-7.9, 39.3]], ['Tanadeltaet', 'Kenya', [-2.5, 40.4]], ['Omodeltaet', 'Etiopia', [4.5, 36.1]], ['Medjerdadeltaet', 'Tunisia', [37, 10.2]], ['Mouloyadeltaet', 'Marokko', [35.1, -2.35]],
  ['Ob', 'Russland', [66.6, 69.5]], ['Jenisejdeltaet', 'Russland', [71.3, 83]], ['Janadeltaet', 'Russland', [71.3, 136]], ['Indigirkadeltaet', 'Russland', [71.1, 150.5]], ['Kolymadeltaet', 'Russland', [69.5, 161.3]], ['Petsjoradeltaet', 'Russland', [68.2, 53.8]], ['Dvinadeltaet', 'Russland', [64.6, 40.5]], ['Ilideltaet', 'Kasakhstan', [45.4, 74.3]], ['Amu Darja-deltaet', 'Usbekistan', [43.6, 59.2]], ['Uraldeltaet', 'Kasakhstan', [46.9, 51.8]],
].map(([navn, land, p, tekst = '']) => [navn, land, p, tekst]));

// ---------- Ørkener med vind og sand ----------
export const ORKNER = [['Sahara', 'Nord-Afrika', [[19, -14], [25, -8], [27, 5], [28, 14], [25, 26], [18, 0], [19, 18], [21, 30]], 600], ['Rub al-Khali', 'Saudi-Arabia', [[20, 47], [20, 53]], 380], ['Taklamakan', 'Kina', [[39, 79], [39, 86]], 300], ['Gobi', 'Mongolia og Kina', [[42, 100], [43, 108], [43.5, 112]], 380], ['Namib', 'Namibia', [[-18, 12.3], [-20, 13.4], [-25, 15.2], [-27.5, 15.7]], 170], ['Kalahari', 'Botswana', [[-24, 21]], 380], ['De australske ørkenene', 'Australia', [[-20.5, 124], [-26, 126], [-26, 131], [-29, 133], [-25.5, 138]], 420], ['Atacama', 'Chile', [[-19, -69.8], [-26, -70]], 200], ['Tharørkenen', 'India og Pakistan', [[27, 71]], 260]].map(([navn, land, l, nar]) => ({ navn, land, l, nar, p: l[l.length >> 1], km: 1300 }));
export const SAND = lag([
  ['Karakum', 'Turkmenistan', [[39.5, 57], [39, 62]], '', { nar: 320 }], ['Kysylkum', 'Usbekistan og Kasakhstan', [[42.5, 64]], '', { nar: 320 }], ['Dasht-e Lut', 'Iran', [[30.5, 59]], '', { nar: 260 }], ['Dasht-e Kavir', 'Iran', [[34.5, 55]], '', { nar: 260 }], ['Registan', 'Afghanistan', [[30.2, 65]], '', { nar: 200 }], ['An-Nafud', 'Saudi-Arabia', [[28.3, 41]], '', { nar: 260 }], ['Den syriske ørkenen', 'Syria, Irak og Jordan', [[32.8, 39.5]], '', { nar: 260 }], ['Wahiba', 'Oman', [[22, 58.7]], '', { nar: 140 }], ['Sinai og Negev', 'Egypt og Israel', [[30.2, 34]], '', { nar: 170 }], ['Den nubiske ørkenen', 'Sudan', [[20.5, 33]], '', { nar: 320 }], ['Danakil', 'Etiopia', [[13, 41]], '', { nar: 180 }], ['Somalia og Ogaden', '', [[7, 47]], '', { nar: 350 }],
  ['Mojave og Sonora', 'USA og Mexico', [[35, -116], [32.3, -113.8], [30, -112.5]], '', { nar: 230 }], ['Chihuahuaørkenen', 'Mexico og USA', [[30.5, -105.5], [27, -103.5]], '', { nar: 260 }], ['Det store bassenget', 'USA', [[40, -116]], '', { nar: 320 }], ['Sechuraørkenen og kystørkenen i Peru', 'Peru', [[-6, -80.4], [-12, -76.9], [-16, -73.8]], '', { nar: 110 }], ['Patagonia', 'Argentina', [[-44, -68], [-48, -69]], '', { nar: 320 }], ['Dzungaria', 'Kina', [[45.3, 87.5]], '', { nar: 260 }], ['Qaidam', 'Kina', [[37.5, 93.5]], '', { nar: 230 }], ['Ordosørkenen', 'Kina', [[39.5, 108.5]], '', { nar: 220 }], ['Karoo', 'Sør-Afrika', [[-31.5, 21]], '', { nar: 260 }],
]);

// Elver som ikke har bygd noe delta.
const UTEN_DELTA = lag([
  ['Kongo', '', [[-6.05, 12.6]], 'Kongo har nesten ikke noe delta. En dyp kløft i havbunnen starter i selve munningen, og slammet raser ned i den.'],
  ...[[53.9, 9], [51.5, .7], [49.45, .2], [45.5, -1], [49, -65.5], [46.25, -124], [-35.3, -56.5], [38.7, -9.3], [51.6, -2.9]].map(p => ['', '', p, 'Her har ikke elva bygd noe delta. Strømmen og tidevannet fører slammet bort.']),
]);

// ---------- Kyster med mange fjorder ----------
export const FJORDER = lag([
  ['Norge', '', [[58.9, 5.9], [61, 6], [63.5, 9.5], [65.5, 12.5], [68, 15.5], [69.7, 19], [70.8, 26.5]], '', { nar: 170 }], ['Svalbard', '', [[77.3, 15], [79.3, 13.5], [80, 19]], '', { nar: 170 }], ['Island', '', [[65.8, -23.5], [66, -18.5], [65.1, -14]], '', { nar: 120 }], ['Færøyene', '', [62.1, -7], '', { nar: 80 }], ['Skottland', '', [[55.8, -5.5], [57.3, -5.8], [58.4, -5]], '', { nar: 110 }], ['Kolahalvøya', '', [[69.6, 31.3], [69.2, 33.6]], '', { nar: 110 }], ['Novaja Semlja', '', [[71.3, 53], [73.5, 55], [76.2, 62]], '', { nar: 180 }], ['Severnaja Semlja', '', [79.2, 98], '', { nar: 190 }], ['Tsjukotka', '', [64.6, -173.5], '', { nar: 130 }],
  ['Grønland', '', [[60.3, -44.5], [64.3, -51], [68, -52.5], [70.7, -52], [73, -55], [76, -64], [77.5, -69], [80, -62], [82, -50], [83, -35]], '', { nar: 200 }], ['Grønland', '', [[60.3, -43.8], [65.7, -38], [68.3, -30], [70.7, -25], [73.3, -23], [76, -20], [80.3, -18]], '', { nar: 200 }],
  ['Baffinøya', '', [[62.5, -66.5], [66.5, -63], [69.3, -69], [71.5, -75], [73.3, -82]], '', { nar: 190 }], ['Ellesmereøya', '', [[76.6, -85], [79.3, -80], [81.5, -76], [82.5, -68]], '', { nar: 230 }], ['Axel Heiberg-øya', '', [80, -92], '', { nar: 200 }], ['Labrador', '', [[54, -58.8], [57, -61.9], [59.8, -64.3]], '', { nar: 130 }], ['Newfoundland', '', [[47.7, -56.3], [49.5, -57.9], [49.6, -55.8]], '', { nar: 130 }],
  ['Vestkysten av Canada', '', [[49.5, -123.6], [51.5, -127], [54, -129.8]], '', { nar: 170 }], ['Sørkysten av Alaska', '', [[56, -132], [58.6, -135.6], [60, -140], [60.9, -147.5], [59.7, -150.3], [57.6, -154]], '', { nar: 170 }], ['Puget Sound', '', [47.8, -122.6], '', { nar: 90 }],
  ['Det sørlige Chile', '', [[-41.8, -72.8], [-45.5, -73.5], [-49, -74.4], [-52.5, -73.5], [-55, -69.5]], '', { nar: 190 }], ['Sør-Georgia', '', [-54.4, -36.7], '', { nar: 110 }], ['Kerguelen', '', [-49.3, 69.5], '', { nar: 110 }], ['Antarktishalvøya', '', [[-63.8, -58.5], [-65, -62.5], [-67.7, -67]], '', { nar: 210 }],
]);

// ---------- Innlandsisene, og breer som er mindre ----------
const IS = [{ navn: 'Grønlandsisen', land: 'Grønland', p: [72, -41], km: 3000 }, { navn: 'Isen i Antarktis', land: '', p: [-82, 60], km: 5600 }];
// Kanten av Grønlandsisen, omtrent [lengde, bredde, …].
const GRONLANDSISEN = [-45, 60.8, -43.2, 61.5, -42, 63, -40.8, 64.5, -38.5, 66, -35, 67, -31.5, 68.4, -28.5, 69, -29, 70.3, -29.5, 71.5, -28.5, 72.5, -27, 74, -25, 75.5, -22.5, 77, -21.5, 79, -24, 80.2, -29, 81.1, -36, 81.8, -44, 82, -52, 81.3, -58, 80.9, -63, 80.1, -66, 79, -68, 77.9, -66.5, 76.8, -62, 76.3, -58.5, 75.8, -56, 74.5, -54.5, 73, -53, 71.6, -50.8, 70.4, -50, 69.3, -50.2, 68, -50.2, 66.9, -49.8, 65, -49.3, 63.2, -48, 62, -46.5, 61.1];
const BREER = lag([['Vatnajökull', '', [64.4, -16.8]], ['Jostedalsbreen', '', [61.7, 7]], ['Austfonna på Svalbard', '', [79.7, 24]], ['Isen midt på Spitsbergen', '', [78.6, 17.5]], ['Isen på Ellesmereøya', '', [80.5, -75]], ['Isen på Devonøya', '', [75.3, -82]], ['Isen på Baffinøya', '', [[70, -73.5], [67, -66]]], ['Isen på Novaja Semlja', '', [76, 61.5]], ['Isen på Severnaja Semlja', '', [79.7, 96]], ['Isen på Frans Josefs land', '', [80.7, 55]], ['Isen i Patagonia', '', [[-46.9, -73.5], [-50, -73.5]]], ['Breene i Himalaya', '', [[36, 76], [30.5, 80], [28, 87]]], ['Breene i Alaska', '', [[60.5, -140.5], [61.5, -147]]]].map(([n, l, p]) => [n, l, p, n + (/^(Breene|Isen)/.test(n) ? ' er mye mindre enn en innlandsis.' : ' er en platåbre. En innlandsis er mye større.')]));

// ======================= Reglene =======================
// Hver regel er et mål for treff() i svar.js. Riktig sted med egne spørsmål: { ok, sone }. Riktig sted uten egne spørsmål: også neste, stedet oppgaven går videre på.
// soner og flere er listene regelen bruker, med og uten egne spørsmål. Testene går gjennom dem.
const stor = t => t[0].toUpperCase() + t.slice(1), ved = (z, p, km = 2600) => ({ ...z, p: [p.lat, p.lon], km });
const nær = (p, liste, grense) => { const [d, z] = naermest(p, liste); return d <= (z.nar || grense) ? z : null; };
const annet = (p, sone, videre) => ({ ok: true, sone: ved(sone, p), neste: Array.isArray(videre) ? naermest(p, videre)[1] : videre });
// her: hva som er der eleven klikket. råd: hjelp til neste forsøk.
const nei = (sone, her, råd = 'Prøv en gang til.', x) => ({ ok: false, sone, her, tekst: [her, råd].filter(Boolean).join(' '), ...x });
async function hvaErHer(p, slakk, g) {
  g ??= await grenserVed(p); const [slag, d] = Object.entries(g).sort((a, b) => a[1] - b[1])[0];
  if (d > Math.max(220, slakk)) return 'Her er det ingen plategrense i nærheten.';
  return { spredning: 'Her går platene fra hverandre.', glide: 'Her glir platene sidelengs forbi hverandre.', kollisjon: nær(p, STOTER, 300)?.tekst || 'Her går platene mot hverandre, men ingen av dem synker dypt.' }[slag];
}

// Er p på den siden av gropa der vulkanene er, altså på plata som ligger øverst?
const HIMMEL = { nord: [0, 1], nordøst: [.7, .7], øst: [1, 0], sørøst: [.7, -.7], sør: [0, -1], sørvest: [-.7, -.7], vest: [-1, 0], nordvest: [-.7, .7] };
const oversiden = (p, z) => { const [x, y] = retning(p, z.ll), h = HIMMEL[z.side]; return x * h[0] + y * h[1] > .1; };

/** En plategrense der en plate synker. krav: 'grop' når det skal være en dyphavsgrop, 'tsunami' når skjelv kan gi en stor tsunami. fast: id-en til sonen oppgaven handler om, uansett hvilken eleven finner. */
export const plateSynker = ({ krav, fast } = {}) => ({ soner: SONER.filter(z => !fast || z.id === fast), flere: krav === 'grop' ? SYNKER.filter(z => z.grop !== false) : krav === 'tsunami' ? [...SYNKER, ...STOTER.filter(z => z.tsunami)] : SYNKER, async test(p, { slakk }) {
  const nok = Math.max(240, slakk), [a, naer] = naermest(p, SONER), [b, liten] = naermest(p, SYNKER), maal = fast && SONER.find(s => s.id === fast), sone = maal || naer;
  if (Math.min(a, b) <= nok) {
    if (a <= b) return naer === sone ? { ok: true, sone } : annet(p, { ...naer, tekst: `${stor(naer.under)} synker ned under ${naer.over}.` }, maal);
    if (krav === 'grop' && liten.grop === false) return nei(sone, `${liten.tekst} Men her er det ingen tydelig grop i havbunnen.`);
    return annet(p, liten, maal || SONER);
  }
  const g = await grenserVed(p), stoter = nær(p, STOTER, 300), uten = Math.min(...Object.values(g)) > Math.max(220, slakk);
  if (krav === 'tsunami' && stoter) return stoter.tsunami ? annet(p, stoter, SONER) : nei(sone, `${stoter.tekst} De største tsunamiene kommer der havbunn synker.`);
  const renne = krav === 'grop' && nær(p, RENNER, Math.max(260, slakk)); if (renne) return nei(sone, renne.tekst);
  if (a < 650 && (uten || (a < 450 && oversiden(p, naer)))) return nei(sone, 'Du er ikke langt unna. Selve plategrensa går ute i havet, der gropa er.');
  if (krav === 'tsunami' && !uten && g.kollisjon > Math.min(g.spredning, g.glide)) return nei(sone, g.glide < g.spredning ? 'Her glir platene sidelengs. Da løftes havbunnen lite.' : 'Her går platene fra hverandre. Skjelvene er for svake til å lage store tsunamier.');
  return nei(sone, await hvaErHer(p, slakk, g));
} });

/** En rekke vulkaner over en plate som synker. Klikket må ligge ved vulkanene, ikke bare ved gropa, og på plata som ligger øverst. */
export const vulkanrekke = () => ({ soner: SONER, async test(p, { slakk }) {
  const nok = Math.max(140, slakk), her = (await last.vulkaner()).filter(v => Math.abs(v.lat - p.lat) < 12 && km(p, v) <= nok && !nær(v, HOTS, 120)).sort((a, b) => km(p, a) - km(p, b)), [a, sone] = naermest(p, SONER), d = Math.min(a, naermest(p, SYNKER)[0]);
  const over = (v, L) => L.map(z => [naermest(v, [z])[0], z]).filter(([d, z]) => d < 520 && (!z.side || oversiden(v, z))).sort((a, b) => a[0] - b[0])[0]?.[1];
  for (const v of her) { const z = over(v, SONER); if (z) return { ok: true, sone: z }; }
  for (const v of her) { const z = over(v, SYNKER.filter(z => z.vulk)); if (z) return annet(p, z, SONER); }
  if (d <= Math.max(240, slakk)) return nei(sone, 'Her synker plata. Vulkanene kommer lenger inn på plata som ligger øverst, der den andre har nådd rundt 100 km ned.', undefined, { nesten: true });
  if (nær(p, [...HOTS, ...PUNKT], 330)) return nei(sone, 'Her er det vulkaner, men de ligger over et hotspot.');
  if (her.length) return nei(sone, (await grenserVed(p)).spredning < 400 || nær(p, REVNER, 300) ? 'Her er det vulkaner, men de kommer av at platene går fra hverandre.' : 'Her er det vulkaner, men de ligger ikke på rekke over en plate som synker.');
  if (a <= 620) return oversiden(p, sone) ? nei(sone, 'Plata synker her også, men akkurat her er det et hull i vulkanrekka.', 'Prøv lenger bort langs grensa.', { nesten: true }) : nei(sone, 'Her er du på plata som skal synke. Vulkanene ligger på den andre siden av gropa.');
  return nei(sone, await hvaErHer(p, slakk));
} });

/** Et sted der det dannes ny havbunn. */
export const nyHavbunn = () => ({ soner: RYGGER, flere: RYGGBITER, async test(p, { slakk }) {
  const nok = Math.max(200, slakk), g = await grenserVed(p), [a, sone] = naermest(p, RYGGER), [b, bit] = naermest(p, RYGGBITER), [c, rift] = naermest(p, REVNER);
  if (b <= nok && b <= a && b <= c) return annet(p, bit, RYGGER);
  if (c <= Math.max(260, slakk) && c < a) return nei(sone, `${rift.tekst} Det har ikke blitt ny havbunn her${rift.stoppet ? '' : ' ennå'}.`);
  if (g.spredning <= nok) return a <= 900 ? { ok: true, sone: ved(sone, p) } : nei(sone, 'Her går platene så vidt fra hverandre, og det dannes nesten ikke ny havbunn.');
  if (g.glide <= nok && a <= 400) return nei(sone, 'Dette er en sprekk på tvers av ryggen, der platene glir sidelengs.', 'Flytt deg til selve ryggen.', { nesten: true });
  return nei(sone, await hvaErHer(p, slakk, g));
} });

/** En plategrense der platene glir sidelengs. Langs midthavsryggene er det sprekker på tvers overalt, og da handler spørsmålene om stedet eleven klikket på. */
const tvers = z => ({ navn: 'Tverrsprekkene ' + (/^(Den|Ryggen)|ryggen$/.test(z.navn) ? 'langs ' + z.navn.replace(/^[DR]/, b => b.toLowerCase()) : 'i ' + z.navn.replace(/^M(idt i)/, 'm$1')), land: '' });
export const sidelengs = () => ({ soner: GLIDE, flere: GLIR, async test(p, { slakk }) {
  const nok = Math.max(150, slakk), g = await grenserVed(p), [a, sone] = naermest(p, GLIDE), [b, liten] = naermest(p, GLIR), [c, rygg] = naermest(p, [...RYGGER, ...RYGGBITER]);
  // I utkanten av et kjent område følger vi kartet over plategrensene, for linjene i lista er forenklet.
  const grense = g.glide <= nok && Math.min(a, b) <= c ? 350 : nok;
  if (a <= grense && a <= b) return { ok: true, sone };
  if (b <= grense) return annet(p, liten, GLIDE);
  if (g.glide <= nok && c <= 450) return { ok: true, sone: ved(tvers(rygg), p) };
  if (g.glide <= nok && g.glide <= Math.min(g.kollisjon, g.spredning)) return annet(p, { navn: '', land: '', tekst: 'Her glir småplater sakte forbi hverandre.' }, GLIDE);
  return nei(sone, (await hvaErHer(p, slakk, g)).replace(', men ingen av dem synker dypt', ''));
} });

/** Vulkaner over et hotspot. */
export const hotspot = () => ({ soner: HOTS, flere: PUNKT, async test(p, { slakk }) {
  const nok = Math.max(330, slakk), [a, sone] = naermest(p, HOTS), [b, liten] = naermest(p, PUNKT);
  if (a <= nok && a <= b) return { ok: true, sone };
  if (b <= nok) return annet(p, liten, HOTS);
  if (!(await last.vulkaner()).some(v => km(p, v) <= Math.max(160, slakk))) return nei(sone, '', 'Tenk på vulkaner som ligger langt fra plategrensene, eller på et sted med uvanlig mye lava.');
  return nei(sone, Math.min(naermest(p, SYNKER)[0], naermest(p, SONER)[0]) <= 620 ? 'Her er det vulkaner, men de kommer av at en plate synker ned under en annen.' : (await grenserVed(p)).spredning < 400 || nær(p, REVNER, 300) ? 'Her er det vulkaner, men de kommer av at platene går fra hverandre.' : 'Her er det vulkaner, men forskerne er ikke enige om hvorfor.');
} });

/** En fjellkjede laget av to kontinenter. Gamle fjellkjeder er også riktige, men spørsmålene handler om en som vokser i dag. */
export const fjellkjede = () => ({ soner: FJELL, flere: [...UNGE, ...GAMLE], async test(p, { slakk }) {
  const nok = Math.max(260, slakk), [a, sone] = naermest(p, FJELL), [b, annen] = naermest(p, [...UNGE, ...GAMLE]), [c, feil] = naermest(p, ANDRE), d = Math.min(a, b);
  if (d <= nok && d <= c) return a <= b ? { ok: true, sone } : annet(p, annen, FJELL);
  return c <= nok ? nei(sone, feil.tekst) : nei(sone, '', 'Tenk på høye fjell inne på land, uten dyphavsgrop ved siden av.');
} });

/** Et sted i en av listene. Stedene i STEDER har egne spørsmål. nar er hvor mange km unna klikket kan være. */
export const stedet = (STEDER, FLERE, grense, råd, FEIL = []) => ({ soner: STEDER, flere: FLERE, async test(p, { slakk }) {
  const nok = z => Math.max(z.nar || grense, slakk), [a, sone] = naermest(p, STEDER), [b, liten] = naermest(p, FLERE), [c, feil] = naermest(p, FEIL);
  if (feil && c <= nok(feil) && c < Math.min(a, b)) return nei(sone, feil.tekst);
  return a <= nok(sone) && (a <= b || b > nok(liten)) ? { ok: true, sone } : b <= nok(liten) ? annet(p, liten, STEDER) : nei(sone, '', råd);
} });
/** Et sted der en elv har bygd et delta. */
export const delta = (STEDER, råd) => stedet(STEDER, ELVER, 90, råd, UTEN_DELTA);

/** En av de to innlandsisene. */
export const innlandsis = () => ({ soner: IS, async test(p, { slakk }) {
  const kant = Math.min(...GRONLANDSISEN.map((_, i, a) => i % 2 ? Infinity : km(p, { lon: a[i], lat: a[i + 1] }))), bre = nær(p, BREER, Math.max(130, slakk * .6));
  if (p.lat < -72 || (p.lat < -67.5 && p.lon > 45 && p.lon < 150)) return { ok: true, sone: IS[1] };
  if (inni(GRONLANDSISEN, p.lon, p.lat) || (kant < Math.max(40, slakk * .6) && !bre)) return { ok: true, sone: IS[0] };
  return nei(IS[+(p.lat < 0)], bre ? bre.tekst : p.lat > 82 || p.lat < -60 ? 'Her er det is som flyter på havet.' : '', bre || p.lat > 82 || p.lat < -60 ? undefined : 'Det finnes bare to slike på jorda. De dekker nesten hele landet de ligger på.');
} });

/** En kyst med mange fjorder, et annet sted enn der oppgaven er. */
export const fjordkyst = ([lat, lon], navn) => ({ async test(p, { slakk }) {
  if (km(p, { lat, lon }) < Math.max(300, slakk)) return nei(null, `${navn} ligger her.`, 'Finn et sted i en annen del av verden.');
  const z = nær(p, FJORDER.map(f => ({ ...f, nar: Math.max(f.nar, slakk) })), 0); return z ? { ok: true, sone: z } : nei(null, '', 'Tenk på steder langs kysten der det har vært store isbreer.');
} });

/** En brei kontinentalsokkel, lest av i høydedataene. [sør, vest, nord, øst] er sokkelen oppgaven handler om. Kan ikke høydene hentes, brukes lista over kjente sokler. */
export const sokkel = ([s, v, n, e], navn, liste) => ({ async test(p, { slakk }) {
  if (p.lat > s && p.lat < n && p.lon > v && p.lon < e) return nei(null, `Dette er ${navn}.`, 'Finn et sted i en annen del av verden.');
  let f = null; try { f = await hoydeflis(p); } catch { return liste.some(([lat, lon]) => km(p, { lat, lon }) < Math.max(520, slakk)) ? { ok: true } : nei(null, '', 'Se etter lyseblått, grunt hav langs kysten.'); }
  const h = f.h[Math.min(255, Math.floor(f.y)) * 256 + Math.min(255, Math.floor(f.x))], dyp = Math.round(-h / (h > -300 ? 10 : 100)) * (h > -300 ? 10 : 100), m = dyp.toLocaleString('nb-NO').replace(/\s/g, '\u00a0');
  if (breiSokkel(f, Math.max(25, slakk))) return { ok: true, sone: { dyp: h < -2 && h > -215 ? Math.max(10, dyp) : null } };
  return h > -2 ? nei(null, 'Her er det land.', 'Sokkelen er den grunne havbunnen utenfor kysten.') : h < -215 ? nei(null, `Her er havet rundt ${m} meter dypt. En sokkel er grunnere enn 200 meter.`) : nei(null, 'Her er sokkelen smal.');
} });
