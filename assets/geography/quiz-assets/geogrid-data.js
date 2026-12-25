// Country order is part of the wire format. Never renumber a saved GeoGrid.
// [ISO code, Norwegian display name, recognition index]. See the linked methods on geogrid-kategorier.
const index = [
  ["va","Vatikanstaten",57],
  ["mc","Monaco",49],
  ["sm","San Marino",39],
  ["li","Liechtenstein",38],
  ["mt","Malta",52],
  ["ad","Andorra",50],
  ["st","São Tomé og Príncipe",8],
  ["lu","Luxemburg",65],
  ["ps","Palestina",58],
  ["cy","Kypros",51],
  ["vu","Vanuatu",4],
  ["tt","Trinidad og Tobago",16],
  ["lb","Libanon",42],
  ["bn","Brunei",13],
  ["xk","Kosovo",45],
  ["qa","Qatar",49],
  ["jm","Jamaica",51],
  ["me","Montenegro",42],
  ["gm","Gambia",15],
  ["tl","Øst-Timor",13],
  ["bs","Bahamas",38],
  ["kw","Kuwait",30],
  ["sz","Eswatini",13],
  ["si","Slovenia",60],
  ["fj","Fiji",29],
  ["sv","El Salvador",34],
  ["dj","Djibouti",19],
  ["bz","Belize",26],
  ["il","Israel",72],
  ["rw","Rwanda",22],
  ["sb","Salomonøyene",5],
  ["mk","Nord-Makedonia",49],
  ["bi","Burundi",8],
  ["gq","Ekvatorial-Guinea",14],
  ["ls","Lesotho",21],
  ["ht","Haiti",49],
  ["am","Armenia",41],
  ["al","Albania",67],
  ["be","Belgia",85],
  ["md","Moldova",46],
  ["tw","Taiwan",50],
  ["gw","Guinea-Bissau",13],
  ["bt","Bhutan",30],
  ["nl","Nederland",85],
  ["dk","Danmark",89],
  ["ee","Estland",72],
  ["ch","Sveits",85],
  ["sk","Slovakia",66],
  ["do","Den dominikanske republikk",41],
  ["ba","Bosnia-Hercegovina",59],
  ["cr","Costa Rica",44],
  ["hr","Kroatia",73],
  ["ie","Irland",91],
  ["tg","Togo",27],
  ["lt","Litauen",69],
  ["lv","Latvia",72],
  ["lk","Sri Lanka",50],
  ["ge","Georgia",46],
  ["pa","Panama",65],
  ["sl","Sierra Leone",16],
  ["rs","Serbia",60],
  ["ae","De forente arabiske emirater",57],
  ["cz","Tsjekkia",71],
  ["at","Østerrike",82],
  ["jo","Jordan",48],
  ["az","Aserbajdsjan",39],
  ["hu","Ungarn",71],
  ["pt","Portugal",94],
  ["lr","Liberia",17],
  ["kr","Sør-Korea",85],
  ["is","Island",88],
  ["gt","Guatemala",39],
  ["bg","Bulgaria",64],
  ["mw","Malawi",13],
  ["hn","Honduras",38],
  ["cu","Cuba",74],
  ["bj","Benin",20],
  ["er","Eritrea",26],
  ["kp","Nord-Korea",83],
  ["ni","Nicaragua",32],
  ["gr","Hellas",88],
  ["bd","Bangladesh",49],
  ["tj","Tadsjikistan",22],
  ["sr","Surinam",32],
  ["np","Nepal",59],
  ["tn","Tunisia",58],
  ["uy","Uruguay",67],
  ["kh","Kambodsja",43],
  ["sy","Syria",60],
  ["sn","Senegal",37],
  ["kg","Kirgisistan",27],
  ["by","Belarus",70],
  ["gy","Guyana",35],
  ["la","Laos",47],
  ["ro","Romania",73],
  ["gn","Guinea",13],
  ["gh","Ghana",40],
  ["ug","Uganda",26],
  ["gb","Storbritannia",95],
  ["ec","Ecuador",55],
  ["ga","Gabon",16],
  ["bf","Burkina Faso",16],
  ["nz","New Zealand",78],
  ["ph","Filippinene",64],
  ["om","Oman",54],
  ["pl","Polen",88],
  ["it","Italia",96],
  ["ci","Elfenbenskysten",32],
  ["vn","Vietnam",69],
  ["my","Malaysia",50],
  ["cg","Kongo-Brazzaville",26],
  ["fi","Finland",89],
  ["de","Tyskland",96],
  ["zw","Zimbabwe",35],
  ["no","Norge",91],
  ["py","Paraguay",60],
  ["jp","Japan",92],
  ["iq","Irak",77],
  ["se","Sverige",92],
  ["ye","Jemen",58],
  ["cm","Kamerun",27],
  ["uz","Usbekistan",46],
  ["pg","Papua Ny-Guinea",42],
  ["tm","Turkmenistan",38],
  ["so","Somalia",56],
  ["es","Spania",97],
  ["th","Thailand",74],
  ["ua","Ukraina",87],
  ["mg","Madagaskar",72],
  ["ke","Kenya",50],
  ["ma","Marokko",76],
  ["bw","Botswana",23],
  ["cf","Den sentralafrikanske republikk",23],
  ["ss","Sør-Sudan",38],
  ["fr","Frankrike",98],
  ["af","Afghanistan",68],
  ["mm","Myanmar",37],
  ["zm","Zambia",27],
  ["tr","Tyrkia",86],
  ["mz","Mosambik",23],
  ["cl","Chile",84],
  ["na","Namibia",29],
  ["pk","Pakistan",73],
  ["ng","Nigeria",59],
  ["ve","Venezuela",66],
  ["tz","Tanzania",30],
  ["eg","Egypt",88],
  ["mr","Mauritania",22],
  ["bo","Bolivia",65],
  ["et","Etiopia",51],
  ["co","Colombia",74],
  ["ne","Niger",34],
  ["za","Sør-Afrika",85],
  ["ml","Mali",43],
  ["ao","Angola",36],
  ["td","Tsjad",42],
  ["pe","Peru",78],
  ["mn","Mongolia",74],
  ["ir","Iran",80],
  ["ly","Libya",55],
  ["id","Indonesia",75],
  ["sd","Sudan",58],
  ["sa","Saudi-Arabia",73],
  ["mx","Mexico",94],
  ["dz","Algerie",69],
  ["cd","DR Kongo",54],
  ["kz","Kasakhstan",66],
  ["ar","Argentina",88],
  ["in","India",91],
  ["au","Australia",92],
  ["br","Brasil",94],
  ["cn","Kina",95],
  ["us","USA",99],
  ["ca","Canada",96],
  ["ru","Russland",98]
];
export const pool = index.map(row => row[1]);
export const bonus = index.map(([, ,score]) => Math.round(0.8 * (100 - score)));
const positions = new Map(index.map(([code], i) => [code, i]));

export const catalogue = [];
function group(topic, entries) {
  for (const [id, label, en, codes] of entries) {
    const indices = codes.split(" ").map(code => positions.get(code));
    catalogue.push({id, topic, label, en, indices});
  }
}

group("Verdensdeler", [
  ["eu","Europa","Europe","ad al at ba be bg by ch cy cz de dk ee es fi fr gb gr hr hu ie is it li lt lu lv mc md me mk mt nl no pl pt ro rs ru se si sk sm ua va xk"],
  ["af","Afrika","Africa","ao bf bi bj bw cd cf cg ci cm dj dz eg er et ga gh gm gn gq gw ke lr ls ly ma mg ml mr mw mz na ne ng rw sd sl sn so ss st sz td tg tn tz ug za zm zw"],
  ["as","Asia","Asia","ae af am az bd bn bt cn ge id il in iq ir jo jp kg kh kp kr kw kz la lb lk mm mn my np om ph pk ps qa sa sy th tj tl tm tr tw uz vn ye"],
  ["na","Nord-Amerika","North America","bs bz ca cr cu do gt hn ht jm mx ni pa sv tt us"],
  ["sa","Sør-Amerika","South America","ar bo br cl co ec gy pe py sr uy ve"],
  ["oc","Oseania","Oceania","au fj nz pg sb vu"]
]);

group("Hav og kyst", [
  ["landlocked","Uten kyst mot havet","Landlocked","ad af am at az bf bi bo bt bw by cf ch cz et hu kg kz la li ls lu md mk ml mn mw ne np py rs rw sk sm ss sz td tj tm ug uz va xk zm zw"],
  ["fewlandlocked","Uten havkyst, maks to naboer","Landlocked, at most 2 neighbours","ad bt li ls md mn np sm sz va"],
  ["med","Kyst ved Middelhavet","Mediterranean coast","al ba cy dz eg es fr gr hr il it lb ly ma mc me mt ps si sy tn tr"],
  ["baltic","Kyst ved Østersjøen","Baltic Sea coast","de dk ee fi lt lv pl ru se"],
  ["blacksea","Kyst ved Svartehavet","Black Sea coast","bg ge ro ru tr ua"],
  ["caribbean","Kyst ved Det karibiske hav","Caribbean Sea coast","bz co cr cu do gt hn ht jm mx ni pa tt ve"]
]);

group("Naboland", [
  ["manyb","Minst 5 landegrenser","At least 5 land neighbours","af ar at az bf bg bo br by cd cf cg ch ci cm cn co de dz es et fr gn hr hu il in iq ir it jo ke kz la ly me mk ml mm mz ne pe pl ro rs ru sa sd sk sn ss sy td tr tz ua ug uz za zm"],
  ["manymanyb","Minst 7 landegrenser","At least 7 land neighbours","at br cd cn de dz fr hu ir ml ne pl rs ru sa sd tr tz ua zm"],
  ["oneb","Akkurat 1 landegrense","Exactly 1 land neighbour","bn cy dk do gb gm ht ie kr ls mc pg pt qa sm tl va"],
  ["twob","Akkurat 2 landegrenser","Exactly 2 land neighbours","ad ae bd bt bz ca cr ec ee gq gw kw lb li md mn ni nl np pa se sl sv sz tn us uy ye"],
  ["nob","Ingen landegrense","No land border","au bs cu fj is jm jp lk mg mt nz ph sb st tt tw vu"],
  ["morebNorway","Flere naboland enn Norge","More land neighbours than Norway","af al am ao ar at az be bf bg bj bo br bw by cd cf cg ch ci cm cn co cz de dz eg es et fr ge gn gr gt hr hu il in iq ir it jo ke kg kz la lt lv ly me mk ml mm mr mz na ne ng pe pk pl ro rs ru rw sa sd si sk sn ss sy td th tj tm tr tz ua ug uz xk za zm zw"],
  ["china","Har grense mot Kina","Borders China","af bt in kg kp kz la mm mn np pk ru tj vn"],
  ["russia","Har grense mot Russland","Borders Russia","az by cn ee fi ge kp kz lt lv mn no pl ua"]
]);

group("Natur og klima", [
  ["peak","Høyeste fjell over 6 000 moh.","Highest peak above 6,000 m","af ar bo bt cl cn ec in kg kz np pe pk tj us"],
  ["danube","Donau går gjennom eller langs landet","The Danube flows through or along it","at bg de hr hu md ro rs sk ua"],
  ["equator","Ekvator krysser land","Equator crosses the country","br cd cg co ec ga id ke so st ug"],
  ["cancer","Krepsens vendekrets","Tropic of Cancer crosses it","ae bd bs cn dz eg in ly ml mm mr mx ne om sa tw"],
  ["capricorn","Steinbukkens vendekrets","Tropic of Capricorn crosses it","ar au br bw cl mg mz na py za"],
  ["cold","Årsmiddel under 10 °C (1991–2020)","Annual mean below 10 °C (1991–2020)","ad am at by ca ch cl cn cz de dk ee fi gb ge ie is kg kp kz li lt lv me mn no pl ru se si sk tj ua us"],
  ["hot","Årsmiddel over 24 °C (1991–2020)","Annual mean above 24 °C (1991–2020)","ae bd bf bj bn br bs bz cd cf cg ci cm co cr cu dj do er fj ga gh gm gn gq gw gy hn ht id in jm ke kh kw la lk lr ml mr my mz ne ng ni om pa pg ph qa sa sb sd sl sn so sr ss st sv td tg th tl tt ve vn vu ye"]
]);

group("Historie og samfunn", [
  ["fromUK","Selvstendig fra britisk styre","Independence from British rule","ae au bn bs bw bz ca cy eg fj gh gm gy ie il in iq jm jo ke kw lk ls mm mt mw my ng nz pk qa sb sd sl so sz tt tz ug us vu ye za zm zw"],
  ["fromFR","Selvstendig fra fransk styre","Independence from French rule","bf bj cf cg ci cm dj dz ga gn ht kh la lb ma mg ml mr ne sn sy td tg tn vn vu"],
  ["fromES","Slutt på spansk styre 1801–1900","Spanish rule ended in 1801–1900","ar bo cl co cr cu do ec gt hn mx ni pa pe ph py sv uy ve"],
  ["ussr","Var en del av Sovjetunionen","Former Soviet republic","am az by ee ge kg kz lt lv md ru tj tm ua uz"],
  ["g20","G20-medlem","G20 member","ar au br ca cn de fr gb id in it jp kr mx ru sa tr us za"],
  ["nato","NATO-medlem","NATO member","al be bg ca cz de dk ee es fi fr gb gr hr hu is it lt lu lv me mk nl no pl pt ro se si sk tr us"],
  ["eu27","Medlem av EU","EU member","at be bg cy cz de dk ee es fi fr gr hr hu ie it lt lu lv mt nl pl pt ro se si sk"],
  ["currency","Bruker euro som valuta","Uses the euro","ad at be bg cy de ee es fi fr gr hr ie it lt lu lv mc me mt nl pt si sk sm va xk"],
  ["left","Venstrekjøring","Drives on the left","au bd bn bs bt bw cy fj gb gy id ie in jm jp ke lk ls mt mw my mz na np nz pg pk sb sr sz th tl tt tz ug za zm zw"],
  ["summer","Har hatt vertsby for sommer-OL","Home to a Summer Olympics host city","au be br ca cn de es fi fr gb gr it jp kr mx nl ru se us"]
]);

group("Religion", [
  ["christian","Over 60 % kristne (2020)","Over 60% Christian (2020)","ad am ao ar at bg bi bo br bs bw by bz cd cf cg ch cl cm co cr cu cy dk do ec es et fi fj ga ge gh gq gr gt gy hn hr ht hu ie is it jm ke li lr ls lt lu lv mc md me mg mk mt mw mx mz na ni no pa pe pg ph pl pt py ro rs ru rw sb se si sk sm ss st sv sz tl tt tz ua ug us va ve vu za zm zw"],
  ["muslim","Over 60 % muslimer (2020)","Over 60% Muslim (2020)","ae af al az bd bf bn dj dz eg gm gn id iq ir jo kg kw kz lb ly ma ml mr my ne om pk ps qa sa sd sl sn so sy tj tm tn tr uz xk ye"],
  ["buddhist","Over 60 % buddhister (2020)","Over 60% Buddhist (2020)","bt kh la lk mm th"]
]);

group("Flagg", [
  ["stars","Minst to stjerner i flagget","At least two stars on the flag","au ba bi br cn hn nz pa pg ph sb st sy tj tm us uz ve xk"],
  ["crescent","Halvmåne i flagget","Crescent on the flag","az dz ly mr my np pk tm tn tr uz"],
  ["blue","Blått i flagget","Blue in the flag","ad am ar au az ba br bs bw bz cd cf cl co cr cu cz dj do ec ee er et fi fj fr ga gb gm gq gr gt hn hr ht il in is kh kp kr kz la li lr ls lu md mn my na ni nl no np nz pa ph py ro rs ru rw sb se si sk sl sm so ss sv sz td th tw tz ua us uy uz ve xk za"],
  ["green","Grønt i flagget","Green in the flag","ae az bd bf bg bi bj bo br by cf cg ci cm cy dj dz er et ga gh gm gn gq gw gy hu ie in iq ir it jm jo ke kw lb lk ls lt ly ma mg ml mm mr mw mx mz na ne ng om pk ps pt rw sa sb sd sl sn sr ss st sy tg tj tm tz uz vu za zm zw"],
  ["yellow","Gult i flagget","Yellow in the flag","ad ao ar ba be bf bj bn bo br bs bt cd cf cg cm cn co de ec er es et ga gh gn gw gy jm kg kz li lk lt md me mk ml mm mn mr my mz na pg ph ro rw sb se sn sr ss st sz td tg tj tl tz ua ug uy va ve vn vu xk za zw"],
  ["black","Svart i flagget","Black in the flag","ae af al ao be bn bs bw de ee eg gh gw gy iq jm jo ke kr kw ls ly mw mz pg ps sd ss st sy sz tl tt tz ug vu ye za zm zw"],
  ["redWhite","Rødt og hvitt i flagget","Red and white in the flag","ae at au az bg bi bn by bz ca cf ch cl cr cu cz dj dk do dz eg fj fr gb ge gm gq gy hr ht hu id iq ir is it jo jp ke kh kp kr kw la lb lr lu lv ly mc mg mm mt mx my mz na nl no np nz om pa pe pg ph pl ps py qa rs ru sd si sk sr ss sy sz tg th tj tl tm tn tr tt tw ug us uz ve ye za zw"],
  ["blueWhite","Blått og hvitt i flagget","Blue and white in the flag","ar au az ba br bw bz cf cl cr cu cz dj do ee fi fj fr gb gm gq gr gt hn hr ht il in is kh kp kr la lr ls lu my na ni nl no np nz pa ph py rs ru sb si sk sl sm so ss sv sz th tw us uy uz ve xk za"],
  ["redGreen","Rødt og grønt i flagget","Red and green in the flag","ae az bd bf bg bi bj bo by cf cg cm dj dz er et gh gm gn gq gw gy hu iq ir it jo ke kw lb lk lt ly ma mg ml mm mr mw mx mz na om ps pt sd sn sr ss st sy tg tj tm uz vu za zm zw"],
  ["blueYellow","Blått og gult i flagget","Blue and yellow in the flag","ad ar ba br bs cd cf co ec er et ga kz li md mn my na ph ro rw sb se ss sz td tz ua uy ve xk za"],
  ["redWhiteBlue","Rødt, hvitt og blått i flagget","Red, white and blue in the flag","au az bz cf cl cr cu cz dj do fj fr gb gm gq hr ht is kh kp kr la lr lu my na nl no np nz pa ph py rs ru si sk ss sz th tw us uz ve za"],
  ["redYellowGreen","Rødt, gult og grønt i flagget","Red, yellow and green in the flag","bf bj bo cf cg cm er et gh gn gw gy lk lt ml mm mr mz na sn sr ss st tg tj vu za zw"],
  ["blackRedYellow","Svart, rødt og gult i flagget","Black, red and yellow in the flag","ao be bn de gh gw gy mz pg ss st sz tl ug vu za zw"],
  ["redWhiteGreen","Rødt, hvitt og grønt i flagget","Red, white and green in the flag","ae az bg bi by cf dj dz gm gq gy hu iq ir it jo ke kw lb ly mg mm mx mz na om ps sd sr ss sy tg tj tm uz za zw"],
  ["four","Rødt, grønt, svart og hvitt i flagget","Red, green, black and white in the flag","ae gy iq jo ke kw ly mz ps sd ss sy za zw"]
]);

group("Språk", [
  ["eng","Engelsk er offisielt språk","English is an official language","au bi bs bw bz ca cm fj gb gh gm gy ie in jm ke lr ls mt mw na ng nz pg ph pk rw sb sd sl ss sz tt tz ug us vu za zm zw"],
  ["fra","Fransk er offisielt språk","French is an official language","be bi bj ca cd cf cg ch ci cm dj fr ga gn gq ht lu mc mg rw sn td tg vu"],
  ["spa","Spansk er offisielt språk","Spanish is an official language","ar bo cl co cr cu do ec es gq gt hn mx ni pa pe py sv uy ve"],
  ["ara","Arabisk er offisielt språk","Arabic is an official language","ae dj dz eg iq jo kw lb ly ma mr om ps qa sa sd so sy td tn ye"],
  ["por","Portugisisk er offisielt språk","Portuguese is an official language","ao br gw mz pt st tl"],
  ["ger","Tysk er offisielt språk","German is an official language","at be ch de li lu"]
]);

group("Areal", [
  ["mega","Areal over 1 mill. km²","Area over 1 million km²","ao ar au bo br ca cd cn co dz eg et id in ir kz ly ml mn mr mx ne pe ru sa sd td us za"],
  ["big","Areal over 500 000 km²","Area over 500,000 km²","af ao ar au bo br bw ca cd cf cl cn co dz eg es et fr id in ir ke kz ly mg ml mm mn mr mx mz na ne ng pe pk ru sa sd so ss td th tr tz ua us ve ye za zm"],
  ["midarea","Areal 100 000–500 000 km²","Area 100,000–500,000 km²","bd bf bg bj by cg ci cm cu de ec er fi ga gb gh gn gr gt gy hn iq is it jp kg kh kp kr la lr ma mw my ni no np nz om pg ph pl py ro se sn sr sy tj tm tn ug uy uz vn zw"],
  ["small","Areal under 100 000 km²","Area under 100,000 km²","ad ae al am at az ba be bi bn bs bt bz ch cr cy cz dj dk do ee fj ge gm gq gw hr ht hu ie il jm jo kw lb li lk ls lt lu lv mc md me mk mt nl pa ps pt qa rs rw sb si sk sl sm st sv sz tg tl tt tw va vu xk"],
  ["tinyarea","Areal under 50 000 km²","Area under 50,000 km²","ad al am be bi bn bs bt bz ch cy dj dk do ee fj gm gq gw ht il jm kw lb li ls lu mc md me mk mt nl ps qa rw sb si sk sm st sv sz tl tt tw va vu xk"],
  ["biggerNorway","Større enn Norge","Larger than Norway","af ao ar au bo br bw ca cd cf cl cm cn co dz eg es et fr id in iq ir ke kz ly ma mg ml mm mn mr mx mz na ne ng pe pg pk py ru sa sd se so ss td th tm tr tz ua us uz ve ye za zm zw"],
  ["smallerDenmark","Mindre enn Danmark","Smaller than Denmark","ad al am be bi bn bs bt bz ch cy dj fj gm gq gw ht il jm kw lb li ls lu mc md me mk mt nl ps qa rw sb si sm st sv sz tl tt tw va vu xk"]
]);

group("Hovedstadens plassering", [
  ["north50","Hovedstad nord for 50° N","Capital north of 50° N","be by cz de dk ee fi gb ie is kz lt lv nl no pl ru se ua"],
  ["southcap","Hovedstad sør for ekvator","Capital south of the equator","ao ar au bi bo br bw cd cg cl ec fj id ke ls mg mw mz na nz pe pg py rw sb sz tl tz uy vu za zm zw"],
  ["south20","Hovedstad sør for 20° S","Capital south of 20° S","ar au bw cl ls mz na nz py sz uy za"],
  ["tropicalcap","Hovedstad mellom vendekretsene","Capital between the tropics","ao bf bi bj bn bo br bz cd cf cg ci cm co cr cu dj do ec er et fj ga gh gm gn gq gt gw gy hn ht id jm ke kh la lk lr mg ml mm mr mw mx my na ne ng ni pa pe pg ph rw sb sd sl sn so sr ss st sv td tg th tl tt tz ug ve vn vu ye zm zw"],
  ["eqcap","Hovedstad innen 10° fra ekvator","Capital within 10° of the equator","ao bi bj bn cd cf cg ci cm co cr ec et ga gh gn gq gy id ke lk lr my ng pa pg rw sb sl so sr ss st tg tl tz ug"],
  ["westgreen","Hovedstad vest for nullmeridianen","Capital west of the prime meridian","ar bf bo br bs bz ca ci cl co cr cu do ec es gb gh gm gn gt gw gy hn ht ie is jm lr ma ml mr mx ni pa pe pt py sl sn sr sv tt us uy ve"],
  ["east60","Hovedstad øst for 60° Ø","Capital east of 60° E","af au bd bn bt cn fj id in jp kg kh kp kr kz la lk mm mn my np nz pg ph pk sb th tj tl tw uz vn vu"],
  ["east100","Hovedstad øst for 100° Ø","Capital east of 100° E","au bn cn fj id jp kh kp kr la mn my nz pg ph sb th tl tw vn vu"],
  ["west60","Hovedstad vest for 60° V","Capital west of 60° W","bo bs bz ca cl co cr cu do ec gt hn ht jm mx ni pa pe sv tt us ve"]
]);

group("Landnavn", [
  ["nameA","Landet starter på A","Country starts with A","ad af al am ao ar au az dz"],
  ["nameB","Landet starter på B","Country starts with B","ba bd be bf bg bi bj bn bo br bs bt bw by bz"],
  ["nameK","Landet starter på K","Country starts with K","cg cm cn cy hr ke kg kh kw kz xk"],
  ["nameM","Landet starter på M","Country starts with M","ma mc md me mg ml mm mn mr mt mw mx my mz"],
  ["nameS","Landet starter på S","Country starts with S","ch es gb kr lk rs sa sb sd se si sk sl sm sn so sr ss st sy za"],
  ["nameT","Landet starter på T","Country starts with T","cz de td tg th tj tm tn tr tt tw tz"],
  ["longname","Landnavnet har minst 10 bokstaver","Country name has at least 10 letters","ae af az ba bd bf cf cg ci do gb gq gw kg kz li me mg mk mr nz pg ph sa sb sl st sv tj tm tt uz va"],
  ["shortname","Landnavnet har maks 6 bokstaver","Country name has at most 6 letters","ao be bj bn br bt bz ca ch cl cn cu cy eg es fj ga gh gm gn gr gy ht hu ie il in iq ir is it jo jp ke kw la lv ly mc ml mt mw mx ne no np om pa pe pl qa rs rw sd sy td tg tr tw ug us xk ye zm"],
  ["direction","Himmelretning i landnavnet","Compass direction in country name","kp kr mk ss tl za"]
]);

group("Hovedstadsnavn", [
  ["capA","Hovedstad starter på A","Capital starts with A","ad ae dz er et gh gr jo kz mg ng nl py tm tr"],
  ["capB","Hovedstad starter på B","Capital starts with B","ar az be bn br bz cf cg ch cn co de gm gw hu iq kg lb ml ro rs sk th"],
  ["capM","Hovedstad starter på M","Capital starts with M","by es gq lr ls mc mx mz ni om ph ru so sz uy"],
  ["capS","Hovedstad starter på S","Capital starts with S","ba bg bo cl cr do fj kr lk mk se sm st sv ye"],
  ["longcap","Hovedstad med minst 9 bokstaver","Capital has at least 9 letters","ad ar bf bj bn cg ci dk do et ga gt gy hn ht il is kh kp la lk lu me mg mm mn mr my nl nz pg pk ro se si sk sm so sr sv tm tt us uy va"],
  ["sameinitial","Land og hovedstad starter likt","Country and capital start alike","ad be bn br bz dj dz gt gy kr kw lk lu mc mx mz ne pa pg se sm st tn tw va"],
  ["sameending","Land og hovedstad har lik slutt (3 bokstaver)","Country and capital share last 3 letters","cg gw ir ni sv"],
  ["capsameends","Hovedstad med lik første og siste bokstav","Capital begins and ends with the same letter","ad er et gh kz ng no tr uz"]
]);

