// Nivået på bildene i Street View. Normal er steder de fleste har sett bilder av. Vanskelig er kjente byer
// og steder med tydelige spor. Alt annet, også små og ukjente steder, er Hjerterå.
const NORMAL = 'mlathens mlangkor mlchichen p7 mp30666363 ml185936502 mp108350131 mlpompeii mlstones mlthames mlberlin mp77013428 mlcn mlparis mlmidtown ml180149742 mlcristo mlrushmore mlsphinx mlforbidden mlwhitehouse mlhagia mlsagrada w65 mlnotre mlmoscow mltaj mlversailles mlgolden w28 mlniagara mf71274322 mlcanyon mp182102817 mf121086914 mp84651731 mlyellow mlyosemite w2 w16 w36 w61 p6 p17 p18 p39 p90 p95 p253 m135242873 ma18 ma24 ma26 m146033080 mf2493208 mlteotihuacan mp19194455 mp53883042 mp183278268 mp58581712 mp56564118 s1 s35 s59 ph3 w35 w87 p3 p82 s24 s29'.split(' ');
const VANSKELIG = (
  'mlbagan mldelphi mlefes mlbel mlpers mltikal mlalhambra mlvalley mp54526861 mlokavango mlrum w14 w18 w66 p8 p23 p320 p346 m146393414 mf1525740 mf93734381 mx198600138 mx110303315 mp54243029 mp78307371 mp105367911 mp22536034 mp27628434 mp35462632 mp87424168 mp33041499 ' + // steder
  'p72 s104 m195757637 m110602889 s63 w88 w95 w89 w96 w90 w93 w92 w91 w5 p5 p32 m183752255 m188484476 s58 w47 m190709022 m203704874 s127 a3752e7 afc776b m191643276 p121 w41 s11 s119 m184169022 s47 p38 p198 p201 p210 af09f56 ae3af37 w40 s108 w49 m184235275 p2 p73 m200972062 s100 m183757545 p24 p27 a15198c a59cd3e ' + // Europa
  's7 w55 ph47 ma23 a7fe20e m200778924 ad5a603 af0df20 w68 s4 w74 af4cedb mp50018957 w85 mp163221972 w83 mp82602411 w33 ma45 ma27 mb47 w84 mb49 mx128251421 w13 mp195956075 w75 w72 ma37 ma28 w86 ma7 w37 mp72263153 ma13 ma40 w25 ma12 mp19934992 w30 w77 w71 mp51105608 ' + // Asia
  'w67 ma35 ma36 ma0 mp60282198 mp40609888 w24 w73 mf11803638 w79 ma42 w22 w32 w82 p12 p14 p235 ph10 ph227 mf7021572 mp39522752 mp114878496 ' + // Afrika
  'w70 s51 s92 a640d08 m197108529 m184054052 m187437932 m186721755 m185016295 m186495858 p28 p29 w52 s107 s132 s30 w48 m189324293 m187305722 w43 m187301358 a9b023e m182291433 mlvalley ' + // Amerika
  's43 s69 a43960a w54 w78 m175726891').split(' '); // Oseania og Grønland
export const gatenivaer = new Map([...VANSKELIG.map(k => [k, 1]), ...NORMAL.map(k => [k, 0])]);
export const gateniva = key => gatenivaer.get(key) ?? 2;
