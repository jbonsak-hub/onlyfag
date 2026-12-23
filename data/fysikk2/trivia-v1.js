// Physics trivia, edition 1. Existing challenge links replay this sequence.
// Keep the questions, generator and ordering in this file stable for future editions.
const triviaData = {
  symbols:[
    {name:'strekning eller posisjon', symbol:'\\(s\\)'},
    {name:'tid', symbol:'\\(t\\)'},
    {name:'fart', symbol:'\\(v\\)'},
    {name:'akselerasjon', symbol:'\\(a\\)'},
    {name:'masse', symbol:'\\(m\\)'},
    {name:'kraft', symbol:'\\(\\vec F\\)'},
    {name:'arbeid', symbol:'\\(W\\)'},
    {name:'effekt', symbol:'\\(P\\)'},
    {name:'energi', symbol:'\\(E\\)'},
    {name:'bevegelsesmengde', symbol:'\\(\\vec p\\)'},
    {name:'frekvens', symbol:'\\(f\\)'},
    {name:'periode', symbol:'\\(T\\)'},
    {name:'elektrisk ladning', symbol:'\\(Q\\)'},
    {name:'elektrisk strøm', symbol:'\\(I\\)'},
    {name:'spenning', symbol:'\\(U\\)'},
    {name:'resistans', symbol:'\\(R\\)'},
    {name:'elektrisk feltstyrke', symbol:'\\(\\vec E\\)'},
    {name:'magnetisk flukstetthet', symbol:'\\(\\vec B\\)'},
    {name:'magnetisk fluks', symbol:'\\(\\Phi\\)'},
    {name:'indusert elektromotorisk spenning', symbol:'\\(\\varepsilon\\)'},
    {name:'bølgelengde', symbol:'\\(\\lambda\\)'},
    {name:'vinkelfart', symbol:'\\(\\omega\\)'},
    {name:'tetthet', symbol:'\\(\\rho\\)'},
    {name:'virkningsgrad', symbol:'\\(\\eta\\)'},
    {name:'friksjonstall', symbol:'\\(\\mu\\)'},
    {name:'usikkerhet i en størrelse', symbol:'\\(\\Delta x\\)'}
  ],
  units:[
    {quantity:'lengde', symbol:'m', name:'meter'},
    {quantity:'masse', symbol:'kg', name:'kilogram'},
    {quantity:'tid', symbol:'s', name:'sekund'},
    {quantity:'elektrisk strøm', symbol:'A', name:'ampere'},
    {quantity:'temperatur', symbol:'K', name:'kelvin'},
    {quantity:'stoffmengde', symbol:'mol', name:'mol'},
    {quantity:'kraft', symbol:'N', name:'newton'},
    {quantity:'energi og arbeid', symbol:'J', name:'joule'},
    {quantity:'effekt', symbol:'W', name:'watt'},
    {quantity:'trykk', symbol:'Pa', name:'pascal'},
    {quantity:'frekvens', symbol:'Hz', name:'hertz'},
    {quantity:'elektrisk ladning', symbol:'C', name:'coulomb'},
    {quantity:'spenning', symbol:'V', name:'volt'},
    {quantity:'resistans', symbol:'Ω', name:'ohm'},
    {quantity:'kapasitans', symbol:'F', name:'farad'},
    {quantity:'induktans', symbol:'H', name:'henry'},
    {quantity:'magnetisk fluks', symbol:'Wb', name:'weber'},
    {quantity:'magnetisk flukstetthet', symbol:'T', name:'tesla'},
    {quantity:'radioaktiv aktivitet', symbol:'Bq', name:'becquerel'},
    {quantity:'absorbert stråledose', symbol:'Gy', name:'gray'},
    {quantity:'doseekvivalent', symbol:'Sv', name:'sievert'},
    {quantity:'lysfluks', symbol:'lm', name:'lumen'}
  ],
  constants:[
    {name:'lyshastigheten i vakuum', symbol:'\\(c\\)', value:'3,00 · 10<sup>8</sup> m/s'},
    {name:'gravitasjonskonstanten', symbol:'\\(\\gamma\\)', value:'6,67 · 10<sup>−11</sup> N m²/kg²'},
    {name:'Plancks konstant', symbol:'\\(h\\)', value:'6,63 · 10<sup>−34</sup> J s'},
    {name:'elementærladningen', symbol:'\\(e\\)', value:'1,602 · 10<sup>−19</sup> C'},
    {name:'Coulombkonstanten', symbol:'\\(k_e\\)', value:'8,99 · 10<sup>9</sup> N m²/C²'},
    {name:'Biot–Savarts konstant', symbol:'\\(k_m\\)', value:'2,00 · 10<sup>−7</sup> N/A²'},
    {name:'Boltzmanns konstant', symbol:'\\(k_B\\)', value:'1,38 · 10<sup>−23</sup> J/K'},
    {name:'Avogadros tall', symbol:'\\(N_A\\)', value:'6,02 · 10<sup>23</sup> mol<sup>−1</sup>'},
    {name:'Stefan–Boltzmanns konstant', symbol:'\\(\\sigma\\)', value:'5,67 · 10<sup>−8</sup> W/(m² K⁴)'},
    {name:'Wiens konstant', symbol:'\\(a\\)', value:'2,90 · 10<sup>−3</sup> m K'},
    {name:'solarkonstanten', symbol:'\\(S\\)', value:'1361 W/m²', distractors:['136,1 W/m²','13 610 W/m²','1,361 W/m²']},
    {name:'standard tyngdeakselerasjon', symbol:'\\(g\\)', value:'9,81 m/s²', distractors:['0,981 m/s²','98,1 m/s²','981 m/s²']}
  ],
  mathConstants:[
    {key:'pi', name:'pi', symbol:'π', value:'3,141592653589793', digits:'3141592653'},
    {key:'phi', name:'det gylne snitt', symbol:'φ', value:'1,618033988749895', digits:''},
    {key:'euler', name:'Eulers tall', symbol:'e', value:'2,718281828459045', digits:'2718281828459045'}
  ],
  values:[
    {name:'elektronets hvilemasse', value:'9,109 · 10<sup>−31</sup> kg'},
    {name:'muonets hvilemasse', value:'1,884 · 10<sup>−28</sup> kg'},
    {name:'protonets hvilemasse', value:'1,673 · 10<sup>−27</sup> kg'},
    {name:'nøytronets hvilemasse', value:'1,675 · 10<sup>−27</sup> kg', exponents:[-30,-24,-21]},
    {name:'alfapartikkelens masse', value:'6,645 · 10<sup>−27</sup> kg'},
    {name:'Månens masse', value:'7,35 · 10<sup>22</sup> kg'},
    {name:'Jordas masse', value:'5,97 · 10<sup>24</sup> kg'},
    {name:'Jupiters masse', value:'1,90 · 10<sup>27</sup> kg', exponents:[18,33,41]},
    {name:'Solas masse', value:'1,99 · 10<sup>30</sup> kg'},
    {name:'Månens middelradius', value:'1,737 · 10<sup>6</sup> m'},
    {name:'Jordas middelradius', value:'6,371 · 10<sup>6</sup> m'},
    {name:'Jupiters middelradius', value:'6,991 · 10<sup>7</sup> m'},
    {name:'Solas radius', value:'6,96 · 10<sup>8</sup> m'},
    {name:'middelavstanden mellom Jorda og Månen', value:'3,84 · 10<sup>8</sup> m'},
    {name:'én astronomisk enhet (1 AU)', value:'1,496 · 10<sup>11</sup> m'},
    {name:'ett lysår', value:'9,46 · 10<sup>15</sup> m'},
    {name:'én parsec', value:'3,09 · 10<sup>16</sup> m'},
    {name:'lydhastigheten i luft ved 20 °C', value:'343 m/s', distractors:['3,43 m/s','34,3 m/s','3430 m/s']},
    {name:'banefarten til ISS', value:'7,66 · 10<sup>3</sup> m/s'},
    {name:'Jordas gjennomsnittlige banefart rundt Sola', value:'2,98 · 10<sup>4</sup> m/s'},
    {name:'unnslipningsfarten fra Jordas overflate', value:'1,12 · 10<sup>4</sup> m/s'}
  ],
  prefixes:[
    {name:'yotta', symbol:'Y', factor:'10<sup>24</sup>'},
    {name:'zetta', symbol:'Z', factor:'10<sup>21</sup>'},
    {name:'exa', symbol:'E', factor:'10<sup>18</sup>'},
    {name:'peta', symbol:'P', factor:'10<sup>15</sup>'},
    {name:'tera', symbol:'T', factor:'10<sup>12</sup>'},
    {name:'giga', symbol:'G', factor:'10<sup>9</sup>'},
    {name:'mega', symbol:'M', factor:'10<sup>6</sup>'},
    {name:'kilo', symbol:'k', factor:'10<sup>3</sup>'},
    {name:'hekto', symbol:'h', factor:'10<sup>2</sup>'},
    {name:'deka', symbol:'da', factor:'10<sup>1</sup>'},
    {name:'desi', symbol:'d', factor:'10<sup>−1</sup>'},
    {name:'centi', symbol:'c', factor:'10<sup>−2</sup>'},
    {name:'milli', symbol:'m', factor:'10<sup>−3</sup>'},
    {name:'mikro', symbol:'µ', factor:'10<sup>−6</sup>'},
    {name:'nano', symbol:'n', factor:'10<sup>−9</sup>'},
    {name:'piko', symbol:'p', factor:'10<sup>−12</sup>'},
    {name:'femto', symbol:'f', factor:'10<sup>−15</sup>'},
    {name:'atto', symbol:'a', factor:'10<sup>−18</sup>'},
    {name:'zepto', symbol:'z', factor:'10<sup>−21</sup>'},
    {name:'yocto', symbol:'y', factor:'10<sup>−24</sup>'}
  ],
  formulas:[
    {name:'summen av kreftene', symbol:'\\(\\sum \\vec F\\)', expression:'\\(m\\vec a\\)', context:'Newtons 2. lov'},
    {name:'strekning ved konstant akselerasjon', symbol:'\\(s\\)', expression:'\\(v_0t+\\frac12at^2\\)', context:'den første veiformelen'},
    {name:'fart ved konstant akselerasjon', symbol:'\\(v\\)', expression:'\\(v_0+at\\)', context:'fartsformelen'},
    {name:'sentripetalakselerasjon', symbol:'\\(a_s\\)', expression:'\\(\\frac{v^2}{r}\\)', context:'jevn sirkelbevegelse'},
    {name:'kinetisk energi', symbol:'\\(E_k\\)', expression:'\\(\\frac12mv^2\\)', context:'mekanisk energi'},
    {name:'potensiell energi nær jordoverflaten', symbol:'\\(E_p\\)', expression:'\\(mgh\\)', context:'et homogent tyngdefelt'},
    {name:'bevegelsesmengde', symbol:'\\(\\vec p\\)', expression:'\\(m\\vec v\\)', context:'klassisk mekanikk'},
    {name:'arbeid utført av en konstant kraft', symbol:'\\(W\\)', expression:'\\(Fs\\cos\\alpha\\)', context:'arbeidsformelen'},
    {name:'gjennomsnittlig effekt', symbol:'\\(P\\)', expression:'\\(\\frac{W}{t}\\)', context:'effektformelen'},
    {name:'elektrisk strøm', symbol:'\\(I\\)', expression:'\\(\\frac{Q}{t}\\)', context:'definisjonen av strøm'},
    {name:'elektrisk spenning', symbol:'\\(U\\)', expression:'\\(\\frac{W}{q}\\)', context:'definisjonen av spenning'},
    {name:'resistans', symbol:'\\(R\\)', expression:'\\(\\frac{U}{I}\\)', context:'Ohms lov'},
    {name:'elektrisk feltstyrke', symbol:'\\(\\vec E\\)', expression:'\\(\\frac{\\vec F_e}{q}\\)', context:'definisjonen av elektrisk feltstyrke'},
    {name:'gravitasjonsfeltstyrke', symbol:'\\(\\vec g\\)', expression:'\\(\\frac{\\vec G}{m}\\)', context:'definisjonen av gravitasjonsfeltstyrke'},
    {name:'gravitasjonskraft', symbol:'\\(G\\)', expression:'\\(\\gamma\\frac{Mm}{r^2}\\)', context:'Newtons gravitasjonslov'},
    {name:'gravitasjonell potensiell energi', symbol:'\\(E_p\\)', expression:'\\(-\\gamma\\frac{Mm}{r}\\)', context:'gravitasjonsfeltet rundt en kuleformet masse'},
    {name:'magnetisk fluks', symbol:'\\(\\Phi\\)', expression:'\\(BA\\cos\\alpha\\)', context:'definisjonen av magnetisk fluks'},
    {name:'indusert elektromotorisk spenning', symbol:'\\(\\varepsilon\\)', expression:'\\(-N\\frac{\\Delta\\Phi}{\\Delta t}\\)', context:'Faradays induksjonslov'},
    {name:'magnetisk kraft på en ladning', symbol:'\\(F_m\\)', expression:'\\(qvB\\sin\\alpha\\)', context:'Lorentzkraften'},
    {name:'fotonenergi', symbol:'\\(E\\)', expression:'\\(hf\\)', context:'Plancks energirelasjon'},
    {name:'de Broglie-bølgelengde', symbol:'\\(\\lambda\\)', expression:'\\(\\frac{h}{p}\\)', context:'de Broglies relasjon'},
    {name:'Lorentzfaktor', symbol:'\\(\\gamma\\)', expression:'\\(\\frac{1}{\\sqrt{1-(v/c)^2}}\\)', context:'spesiell relativitetsteori'},
    {name:'relativistisk kinetisk energi', symbol:'\\(E_k\\)', expression:'\\((\\gamma-1)mc^2\\)', context:'spesiell relativitetsteori'},
    {name:'hvileenergi', symbol:'\\(E_0\\)', expression:'\\(mc^2\\)', context:'energi–masse-relasjonen'}
  ],
  formulaGaps:[
    {context:'Newtons 2. lov',formula:'\\(\\sum\\vec F=\\boxed{\\phantom{m}}\\vec a\\)',answer:'\\(m\\)',distractors:['\\(a\\)','\\(v\\)','\\(t\\)']},
    {context:'den første veiformelen',formula:'\\(s=v_0t+\\frac12a\\boxed{\\phantom{t}}^2\\)',answer:'\\(t\\)',distractors:['\\(s\\)','\\(v\\)','\\(r\\)']},
    {context:'fartsformelen',formula:'\\(v=v_0+\\boxed{\\phantom{a}}t\\)',answer:'\\(a\\)',distractors:['\\(s\\)','\\(m\\)','\\(F\\)']},
    {context:'sentripetalakselerasjon',formula:'\\(a_s=\\frac{v^2}{\\boxed{\\phantom{r}}}\\)',answer:'\\(r\\)',distractors:['\\(t\\)','\\(m\\)','\\(s\\)']},
    {context:'kinetisk energi',formula:'\\(E_k=\\frac12\\boxed{\\phantom{m}}v^2\\)',answer:'\\(m\\)',distractors:['\\(a\\)','\\(t\\)','\\(s\\)']},
    {context:'potensiell energi nær jordoverflaten',formula:'\\(E_p=mg\\boxed{\\phantom{h}}\\)',answer:'\\(h\\)',distractors:['\\(r\\)','\\(t\\)','\\(v\\)']},
    {context:'bevegelsesmengde',formula:'\\(\\vec p=m\\boxed{\\phantom{\\vec v}}\\)',answer:'\\(\\vec v\\)',distractors:['\\(\\vec a\\)','\\(\\vec F\\)','\\(\\vec E\\)']},
    {context:'arbeid ved konstant kraft',formula:'\\(W=\\boxed{\\phantom{F}}s\\cos\\alpha\\)',answer:'\\(F\\)',distractors:['\\(P\\)','\\(p\\)','\\(E\\)']},
    {context:'effekt',formula:'\\(P=\\frac{W}{\\boxed{\\phantom{t}}}\\)',answer:'\\(t\\)',distractors:['\\(E\\)','\\(s\\)','\\(v\\)']},
    {context:'elektrisk strøm',formula:'\\(I=\\frac{Q}{\\boxed{\\phantom{t}}}\\)',answer:'\\(t\\)',distractors:['\\(U\\)','\\(R\\)','\\(P\\)']},
    {context:'elektrisk spenning',formula:'\\(U=\\frac{W}{\\boxed{\\phantom{q}}}\\)',answer:'\\(q\\)',distractors:['\\(I\\)','\\(R\\)','\\(t\\)']},
    {context:'Ohms lov',formula:'\\(R=\\frac{U}{\\boxed{\\phantom{I}}}\\)',answer:'\\(I\\)',distractors:['\\(Q\\)','\\(P\\)','\\(E\\)']},
    {context:'elektrisk feltstyrke',formula:'\\(\\vec E=\\frac{\\vec F_e}{\\boxed{\\phantom{q}}}\\)',answer:'\\(q\\)',distractors:['\\(m\\)','\\(I\\)','\\(U\\)']},
    {context:'gravitasjonsfeltstyrke',formula:'\\(\\vec g=\\frac{\\vec G}{\\boxed{\\phantom{m}}}\\)',answer:'\\(m\\)',distractors:['\\(q\\)','\\(r\\)','\\(t\\)']},
    {context:'Newtons gravitasjonslov',formula:'\\(G=\\gamma\\frac{M\\boxed{\\phantom{m}}}{r^2}\\)',answer:'\\(m\\)',distractors:['\\(q\\)','\\(g\\)','\\(h\\)']},
    {context:'gravitasjonell potensiell energi',formula:'\\(E_p=-\\gamma\\frac{Mm}{\\boxed{\\phantom{r}}}\\)',answer:'\\(r\\)',distractors:['\\(h\\)','\\(t\\)','\\(s\\)']},
    {context:'magnetisk fluks',formula:'\\(\\Phi=B\\boxed{\\phantom{A}}\\cos\\alpha\\)',answer:'\\(A\\)',distractors:['\\(I\\)','\\(U\\)','\\(R\\)']},
    {context:'Faradays induksjonslov',formula:'\\(\\varepsilon=-\\boxed{\\phantom{N}}\\frac{\\Delta\\Phi}{\\Delta t}\\)',answer:'\\(N\\)',distractors:['\\(B\\)','\\(I\\)','\\(A\\)']},
    {context:'magnetisk kraft på en ladning',formula:'\\(F_m=qv\\boxed{\\phantom{B}}\\sin\\alpha\\)',answer:'\\(B\\)',distractors:['\\(E\\)','\\(I\\)','\\(U\\)']},
    {context:'Plancks energirelasjon',formula:'\\(E=\\boxed{\\phantom{h}}f\\)',answer:'\\(h\\)',distractors:['\\(c\\)','\\(p\\)','\\(\\lambda\\)']}
  ],
  greek:[
    {name:'alfa', upper:'Α', lower:'α'},{name:'beta', upper:'Β', lower:'β'},
    {name:'gamma', upper:'Γ', lower:'γ'},{name:'delta', upper:'Δ', lower:'δ'},
    {name:'epsilon', upper:'Ε', lower:'ε'},{name:'zeta', upper:'Ζ', lower:'ζ'},
    {name:'eta', upper:'Η', lower:'η'},{name:'theta', upper:'Θ', lower:'θ'},
    {name:'iota', upper:'Ι', lower:'ι'},{name:'kappa', upper:'Κ', lower:'κ'},
    {name:'lambda', upper:'Λ', lower:'λ'},{name:'my', upper:'Μ', lower:'μ'},
    {name:'ny', upper:'Ν', lower:'ν'},{name:'ksi', upper:'Ξ', lower:'ξ'},
    {name:'omikron', upper:'Ο', lower:'ο'},{name:'pi', upper:'Π', lower:'π'},
    {name:'rho', upper:'Ρ', lower:'ρ'},{name:'sigma', upper:'Σ', lower:'σ'},
    {name:'tau', upper:'Τ', lower:'τ'},{name:'ypsilon', upper:'Υ', lower:'υ'},
    {name:'phi', upper:'Φ', lower:'φ'},{name:'khi', upper:'Χ', lower:'χ'},
    {name:'psi', upper:'Ψ', lower:'ψ'},{name:'omega', upper:'Ω', lower:'ω'}
  ],
  elements:[
    {number:1,symbol:'H',name:'hydrogen',mass:'1,0080'},{number:2,symbol:'He',name:'helium',mass:'4,00260'},
    {number:3,symbol:'Li',name:'litium',mass:'7,0'},{number:4,symbol:'Be',name:'beryllium',mass:'9,012183'},
    {number:5,symbol:'B',name:'bor',mass:'10,81'},{number:6,symbol:'C',name:'karbon',mass:'12,011'},
    {number:7,symbol:'N',name:'nitrogen',mass:'14,007'},{number:8,symbol:'O',name:'oksygen',mass:'15,999'},
    {number:9,symbol:'F',name:'fluor',mass:'18,99840316'},{number:10,symbol:'Ne',name:'neon',mass:'20,180'},
    {number:11,symbol:'Na',name:'natrium',mass:'22,9897693'},{number:12,symbol:'Mg',name:'magnesium',mass:'24,305'},
    {number:13,symbol:'Al',name:'aluminium',mass:'26,981538'},{number:14,symbol:'Si',name:'silisium',mass:'28,085'},
    {number:15,symbol:'P',name:'fosfor',mass:'30,97376200'},{number:16,symbol:'S',name:'svovel',mass:'32,07'},
    {number:17,symbol:'Cl',name:'klor',mass:'35,45'},{number:18,symbol:'Ar',name:'argon',mass:'39,9'},
    {number:19,symbol:'K',name:'kalium',mass:'39,0983'},{number:20,symbol:'Ca',name:'kalsium',mass:'40,08'},
    {number:21,symbol:'Sc',name:'skandium',mass:'44,95591'},{number:22,symbol:'Ti',name:'titan',mass:'47,867'},
    {number:23,symbol:'V',name:'vanadium',mass:'50,9415'},{number:24,symbol:'Cr',name:'krom',mass:'51,996'},
    {number:25,symbol:'Mn',name:'mangan',mass:'54,93804'},{number:26,symbol:'Fe',name:'jern',mass:'55,84'},
    {number:27,symbol:'Co',name:'kobolt',mass:'58,93319'},{number:28,symbol:'Ni',name:'nikkel',mass:'58,693'},
    {number:29,symbol:'Cu',name:'kobber',mass:'63,55'},{number:30,symbol:'Zn',name:'sink',mass:'65,4'},
    {number:35,symbol:'Br',name:'brom',mass:'79,90'},{number:36,symbol:'Kr',name:'krypton',mass:'83,80'},
    {number:47,symbol:'Ag',name:'sølv',mass:'107,868'},{number:50,symbol:'Sn',name:'tinn',mass:'118,71'},
    {number:53,symbol:'I',name:'jod',mass:'126,9045'},{number:56,symbol:'Ba',name:'barium',mass:'137,33'},
    {number:74,symbol:'W',name:'wolfram',mass:'183,84'},{number:78,symbol:'Pt',name:'platina',mass:'195,08'},
    {number:79,symbol:'Au',name:'gull',mass:'196,96657'},{number:80,symbol:'Hg',name:'kvikksølv',mass:'200,59'},
    {number:82,symbol:'Pb',name:'bly',mass:'207'},{number:92,symbol:'U',name:'uran',mass:'238,0289'}
  ]
};

const triviaKahootQuestions = {
  values:[
    {id:'kahoot-earth-mass', replaces:'name-value:Jordas masse',
      prompt:'Hva er <strong>Jordas masse</strong>?', answer:'5,97 · 10<sup>24</sup> kg',
      distractors:['1,99 · 10<sup>30</sup> kg','7,35 · 10<sup>22</sup> kg','3,83 · 10<sup>26</sup> kg']},
    {id:'kahoot-particle-masses',
      prompt:'Hvilken av disse partiklene har størst hvilemasse?', answer:'nøytronet',
      distractors:['protonet','nøytrinoet','elektronet']},
    {id:'kahoot-au-kilometres',
      prompt:'Hvilken avstand eller lengde er omtrent <strong>150 millioner kilometer</strong>?', answer:'1 AU',
      distractors:['Solas radius','Jordas radius','middelavstanden mellom Jorda og Månen']}
  ],
  constants:[
    {id:'kahoot-constant-k',
      prompt:'Hvilken konstant har et symbol som begynner med en annen bokstav enn <i>k</i> i konstanttabellen?', answer:'Wiens konstant',
      distractors:['Boltzmanns konstant','Coulombkonstanten','Biot–Savarts konstant']},
    {id:'kahoot-largest-si-value',
      prompt:'Hvilken av disse konstantene har størst tallverdi når hver verdi oppgis i SI-enheter?', answer:'gravitasjonskonstanten (γ)',
      distractors:['Bohrs konstant (B)','atommasseenheten (u)','elementærladningen (e)']},
    {id:'kahoot-planck', replaces:'value-name:Plancks konstant',
      prompt:'Hvilken konstant har omtrent verdien <strong>6,63 · 10<sup>−34</sup> J·s</strong>?', answer:'Plancks konstant (h)',
      distractors:['atommasseenheten (u)','Bohrs konstant (B)','gravitasjonskonstanten (γ)']},
    {id:'kahoot-physical-coefficient',
      prompt:'Hvilket tall er koeffisienten til en fysisk konstant skrevet på standardform i SI-enheter? De tre andre er tilnærminger til matematiske konstanter.', answer:'2,99792458',
      distractors:['1,61803398','3,14159265','2,71828182']},
    {id:'kahoot-constant-ratio',
      prompt:'Hva ligger <strong>e · φ / π</strong> nærmest, der e er Eulers tall og φ er det gylne snitt?', answer:'√2',
      distractors:['0,5','4','1']},
    {id:'kahoot-pi-digit', replaces:'math-digit:pi:10',
      prompt:'Regn 3 som første siffer, og tell bare sifre. Hva er det tiende sifferet i <strong>π</strong>?', answer:'3',
      distractors:['6','5','9']},
    {id:'kahoot-celeritas',
      prompt:'Hvilket latinsk ord for hurtighet kan brukes som huskeregel for symbolet til lyshastigheten?', answer:'celeritas',
      distractors:['velocitas','rapidus','tempus']},
    {id:'kahoot-atomic-mass-unit',
      prompt:'Én atommasseenhet er omtrent 1,66 · 10<sup>−27</sup> kg. Hvilket kjent tall er omtrent lik antallet atommasseenheter i <strong>1 gram</strong>?', answer:'Avogadros tall',
      distractors:['Boltzmanns konstant','elementærladningen','lyshastigheten i tredje potens (c³)']}
  ],
  formulas:[
    {id:'kahoot-hubble-time',
      prompt:'Hubblekonstanten <i>H</i><sub>0</sub> er omtrent 70 (km/s)/Mpc. Omtrent hvor lang tid tilsvarer <strong>1/<i>H</i><sub>0</sub></strong>?', answer:'14 milliarder år',
      distractors:['14 millioner år','140 milliarder år','14 000 år']}
  ]
};

export const triviaCategoryLabels = {
  symbols:'Symboler', units:'Enheter', constants:'Konstanter', values:'Størrelser',
  prefixes:'Prefikser', formulas:'Formler', greek:'Greske bokstaver', elements:'Grunnstoffer'
};

// Tell hver spørsmålsretning én gang uavhengig av hvilke alternativer som trekkes.
export const triviaQuestionCounts = {
  symbols:triviaData.symbols.length * 2,
  units:triviaData.units.length * 3,
  constants:triviaData.constants.length * 4 + triviaData.mathConstants.reduce((sum,row) => sum + 4 + row.digits.length,0),
  values:triviaData.values.length * 2,
  prefixes:triviaData.prefixes.length * 4,
  formulas:triviaData.formulas.length * 3 + triviaData.formulaGaps.length +
    new Set(triviaData.formulas.map(row => row.symbol + ':' + formulaQuantityName(row))).size,
  greek:triviaData.greek.length * 5,
  elements:triviaData.elements.length * 9
};
for(const [category, rows] of Object.entries(triviaKahootQuestions)){
  triviaQuestionCounts[category] += rows.filter(row => !row.replaces).length;
}


function formulaQuantityName(row){
  const commonNames={
    'strekning ved konstant akselerasjon':'strekning',
    'fart ved konstant akselerasjon':'fart',
    'potensiell energi nær jordoverflaten':'potensiell energi',
    'gravitasjonell potensiell energi':'potensiell energi',
    'relativistisk kinetisk energi':'kinetisk energi',
    'arbeid utført av en konstant kraft':'arbeid',
    'gjennomsnittlig effekt':'effekt',
    'fotonenergi':'energi',
    'de Broglie-bølgelengde':'bølgelengde'
  };
  return commonNames[row.name]||row.name;
}


export function sequence(selected,seed){
  const triviaState={selected,used:new Set()};
  // Each playthrough owns its own deterministic stream, including distractors.
  function random(){
    seed=(seed+0x6d2b79f5)>>>0;
    let t=Math.imul(seed^(seed>>>15),1|seed);
    t^=t+Math.imul(t^(t>>>7),61|t);
    return ((t^(t>>>14))>>>0)/4294967296;
  }
  function triviaShuffle(items){
    const copy = items.slice();
    for(let i = copy.length - 1; i > 0; i--){
      const j = Math.floor(random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  function triviaPick(items){
    return items[Math.floor(random() * items.length)];
  }

  function triviaChoices(correct, candidates){
    const seen = new Set([correct]);
    const alternatives = [];
    triviaShuffle(candidates).forEach(candidate => {
      if(candidate == null || seen.has(candidate)) return;
      seen.add(candidate);
      alternatives.push(candidate);
    });
    return triviaShuffle([correct, ...alternatives.slice(0, 3)]);
  }

  function triviaQuestion(category, prompt, answer, candidates, signature){
    const options = triviaChoices(answer, candidates);
    if(options.length < 4) return null;
    return {category, prompt, answer, options, signature:category + ':' + signature};
  }

  function buildSymbolQuestion(){
    const row = triviaPick(triviaData.symbols);
    const direction = Math.floor(random() * 2);
    if(direction === 0) return triviaQuestion('symbols','Hva er standardsymbolet for <strong>' + row.name + '</strong>?',row.symbol,triviaData.symbols.map(item => item.symbol),'name-symbol:' + row.name);
    return triviaQuestion('symbols','Hvilken størrelse betegnes vanligvis med ' + row.symbol + '?',row.name,triviaData.symbols.map(item => item.name),'symbol-name:' + row.name);
  }

  function buildUnitQuestion(){
    const row = triviaPick(triviaData.units);
    const direction = Math.floor(random() * 3);
    if(direction === 0) return triviaQuestion('units','Hvilken SI-enhet brukes for <strong>' + row.quantity + '</strong>?',row.symbol,triviaData.units.map(item => item.symbol),'quantity-symbol:' + row.quantity);
    if(direction === 1) return triviaQuestion('units','Hvilken størrelse måles i <strong>' + row.symbol + '</strong>?',row.quantity,triviaData.units.map(item => item.quantity),'symbol-quantity:' + row.symbol);
    return triviaQuestion('units','Hva heter SI-enheten med symbol <strong>' + row.symbol + '</strong>?',row.name,triviaData.units.map(item => item.name),'symbol-name:' + row.symbol);
  }

  function magnitudeDistractors(row){
    if(row.distractors) return row.distractors;
    const [, decimals, power, unit] = row.value.match(/^\d,(\d+) · 10<sup>(−?\d+)<\/sup> (.+)$/);
    const exponent = Number(power.replace('−','-'));
    const exponents = row.exponents || triviaPick([[-6,-3,3],[-3,3,6]]).map(offset => exponent + offset);
    return exponents.map(value => {
      const coefficient = (1 + random() * 8.9).toFixed(decimals.length).replace('.', ',');
      return coefficient + ' · 10<sup>' + String(value).replace('-','−') + '</sup> ' + unit;
    });
  }

  function buildPhysicalConstantQuestion(){
    const row = triviaPick(triviaData.constants);
    const direction = Math.floor(random() * 4);
    if(direction === 0) return triviaQuestion('constants','Hvilket symbol brukes for <strong>' + row.name + '</strong>?',row.symbol,triviaData.constants.map(item => item.symbol),'name-symbol:' + row.name);
    if(direction === 1) return triviaQuestion('constants','Hvilken fysisk konstant betegnes med ' + row.symbol + '?',row.name,triviaData.constants.map(item => item.name),'symbol-name:' + row.name);
    if(direction === 2) return triviaQuestion('constants','Hva er den omtrentlige verdien til <strong>' + row.name + '</strong>?',row.value,magnitudeDistractors(row),'name-value:' + row.name);
    return triviaQuestion('constants','Hvilken konstant har omtrent verdien <strong>' + row.value + '</strong>?',row.name,triviaData.constants.map(item => item.name),'value-name:' + row.name);
  }

  function buildMathematicalConstantQuestion(){
    const row = triviaPick(triviaData.mathConstants);
    const directions = row.digits ? [0,1,2,3,4] : [0,1,2,3];
    const direction = triviaPick(directions);
    const symbolPool = ['π','φ','e','i','τ','γ'];
    const namePool = triviaData.mathConstants.map(item => item.name).concat(['kvadratroten av 2','den imaginære enheten']);
    const valuePool = triviaData.mathConstants.map(item => item.value).concat(['1,414213562373095']);
    if(direction === 0) return triviaQuestion('constants','Hvilket symbol brukes for den matematiske konstanten <strong>' + row.name + '</strong>?',row.symbol,symbolPool,'math-name-symbol:' + row.key);
    if(direction === 1) return triviaQuestion('constants','Hvilken matematisk konstant har symbolet <strong>' + row.symbol + '</strong>?',row.name,namePool,'math-symbol-name:' + row.key);
    if(direction === 2) return triviaQuestion('constants','Hva er tallverdien til <strong>' + row.name + '</strong>?',row.value,valuePool,'math-name-value:' + row.key);
    if(direction === 3) return triviaQuestion('constants','Hvilken matematisk konstant har verdien <strong>' + row.value + '</strong>?',row.name,namePool,'math-value-name:' + row.key);
    const position = Math.floor(random() * row.digits.length) + 1;
    const digit = row.digits[position - 1];
    return triviaQuestion('constants','Når kommaet ikke telles og heltallsdelen er siffer 1: Hva er siffer nummer <strong>' + position + '</strong> i <strong>' + row.symbol + '</strong>?',digit,['0','1','2','3','4','5','6','7','8','9'],'math-digit:' + row.key + ':' + position);
  }

  function buildConstantQuestion(){
    return random() < 0.6 ? buildPhysicalConstantQuestion() : buildMathematicalConstantQuestion();
  }

  // Sammenlign størrelser med samme enhet, med rom for å skille omtrentlige verdier.
  const triviaComparisonValues = [
    ...triviaData.values,
    {name:'massen til én liter vann', value:'1 kg'},
    {name:'bølgelengden til grønt lys', value:'5,5 · 10<sup>−7</sup> m'},
    {name:'lengden til et olympisk svømmebasseng', value:'50 m'},
    {name:'vanlig gangfart', value:'1,4 m/s'},
    {name:'lyshastigheten i vakuum', value:'3,00 · 10<sup>8</sup> m/s'}
  ].map(item => {
    const [,coefficient,exponent,unit] = item.value.match(/^([\d,]+)(?: · 10<sup>(−?\d+)<\/sup>)? (.+)$/);
    const magnitude = Math.log10(Number(coefficient.replace(',','.'))) + Number((exponent || '0').replace('−','-'));
    return {name:item.name,unit,magnitude};
  });

  function valueNameAlternatives(row){
    const correct = triviaComparisonValues.find(item => item.name === row.name);
    const minimumGap = Math.log10(2.5);
    const distance = (a,b) => Math.abs(a.magnitude - b.magnitude);
    const candidates = triviaShuffle(triviaComparisonValues.filter(item =>
      item.unit === correct.unit && distance(item,correct) >= minimumGap
    ));
    const closest = candidates.reduce((nearest,item) =>
      distance(item,correct) < distance(nearest,correct) ? item : nearest
    );
    const choices = [correct,closest];
    for(const item of candidates){
      if(choices.every(other => distance(other,item) >= minimumGap)) choices.push(item);
      if(choices.length === 4) break;
    }
    return choices.map(item => item.name);
  }

  function buildValueQuestion(){
    const row = triviaPick(triviaData.values);
    const direction = Math.floor(random() * 2);
    if(direction === 0) return triviaQuestion('values','Hva er den omtrentlige verdien til <strong>' + row.name + '</strong>?',row.value,magnitudeDistractors(row),'name-value:' + row.name);
    return triviaQuestion('values','Hvilken størrelse er omtrent <strong>' + row.value + '</strong>?',row.name,valueNameAlternatives(row),'value-name:' + row.name);
  }

  function prefixExponent(item){
    const match = item.factor.match(/<sup>(−?)(\d+)<\/sup>/);
    return match ? (match[1] === '−' ? -1 : 1) * Number(match[2]) : 0;
  }

  function prefixAlternatives(row){
    const exponent = prefixExponent(row);
    return triviaData.prefixes
      .filter(item => item !== row)
      .sort((a,b) => {
        const exponentA = prefixExponent(a);
        const exponentB = prefixExponent(b);
        const scoreA = exponentA === -exponent ? 0 : 1 + Math.abs(exponentA - exponent);
        const scoreB = exponentB === -exponent ? 0 : 1 + Math.abs(exponentB - exponent);
        return scoreA - scoreB;
      })
      .slice(0,3);
  }

  function buildPrefixQuestion(){
    const row = triviaPick(triviaData.prefixes);
    const alternatives = prefixAlternatives(row);
    const direction = Math.floor(random() * 4);
    if(direction === 0) return triviaQuestion('prefixes','Hvilken faktor tilsvarer prefikset <strong>' + row.name + '</strong>?',row.factor,alternatives.map(item => item.factor),'prefix-factor:' + row.name);
    if(direction === 1) return triviaQuestion('prefixes','Hvilket SI-prefiks tilsvarer <strong>' + row.factor + '</strong>?',row.name,alternatives.map(item => item.name),'factor-prefix:' + row.name);
    if(direction === 2) return triviaQuestion('prefixes','Hvilken faktor tilsvarer SI-symbolet <strong>' + row.symbol + '</strong>?',row.factor,alternatives.map(item => item.factor),'symbol-factor:' + row.symbol);
    return triviaQuestion('prefixes','Hvilket SI-symbol tilsvarer <strong>' + row.factor + '</strong>?',row.symbol,alternatives.map(item => item.symbol),'factor-symbol:' + row.factor);
  }

  function buildFormulaGapQuestion(){
    const row = triviaPick(triviaData.formulaGaps);
    return triviaQuestion(
      'formulas',
      'Hvilken størrelse mangler i formelen?<span class="trivia-gap-formula">' + row.formula + '</span>',
      row.answer,
      row.distractors,
      'missing:' + row.context
    );
  }

  function buildFormulaQuestion(){
    if(random() < 0.22) return buildFormulaGapQuestion();
    const row = triviaPick(triviaData.formulas);
    const index = triviaData.formulas.indexOf(row);
    const pool = index <= 8 || (index >= 13 && index <= 15)
      ? triviaData.formulas.filter((item,i) => i <= 8 || (i >= 13 && i <= 15))
      : index <= 18
        ? triviaData.formulas.filter((item,i) => (i >= 9 && i <= 12) || (i >= 16 && i <= 18))
        : triviaData.formulas.slice(19);
    const direction = Math.floor(random() * 4);
    if(direction === 0) return triviaQuestion('formulas','Hvilket symbol står for <strong>' + row.name + '</strong>?',row.symbol,pool.map(item => item.symbol),'name-symbol:' + row.context + ':' + row.name);
    if(direction === 1) return triviaQuestion('formulas','Hvilket uttrykk er lik ' + row.symbol + ' for <strong>' + row.name + '</strong>?',row.expression,pool.map(item => item.expression),'symbol-expression:' + row.context + ':' + row.name);
    if(direction === 2){
      const alternatives=pool.filter(item=>item===row||formulaQuantityName(item)!==formulaQuantityName(row));
      return triviaQuestion('formulas','Hva beskriver uttrykket ' + row.expression + '?',row.name,alternatives.map(item=>item.name),'expression-name:' + row.context + ':' + row.name);
    }
    // Et symbol tester størrelsen, ikke hvilken av flere formler den inngår i.
    // Gamma trenger et fagområde, siden fagsiden også bruker gamma for gravitasjonskonstanten.
    const qualifier=row.name==='Lorentzfaktor'?' i relativitetsteorien':'';
    return triviaQuestion('formulas','Hva beskriver ' + row.symbol + qualifier + '?',formulaQuantityName(row),pool.map(formulaQuantityName),'symbol-name:' + row.symbol + ':' + formulaQuantityName(row));
  }

  function buildGreekQuestion(){
    const row = triviaPick(triviaData.greek);
    const direction = Math.floor(random() * 5);
    if(direction === 0) return triviaQuestion('greek','Hva heter den greske bokstaven <span class="trivia-greek-letter">' + row.lower + '</span>?',row.name,triviaData.greek.map(item => item.name),'lower-name:' + row.name);
    if(direction === 1) return triviaQuestion('greek','Hva er den lille greske bokstaven <strong>' + row.name + '</strong>?',row.lower,triviaData.greek.map(item => item.lower),'name-lower:' + row.name);
    if(direction === 2) return triviaQuestion('greek','Hva er den store greske bokstaven <strong>' + row.name + '</strong>?',row.upper,triviaData.greek.map(item => item.upper),'name-upper:' + row.name);
    if(direction === 3) return triviaQuestion('greek','Hvilken liten bokstav hører til <span class="trivia-greek-letter">' + row.upper + '</span>?',row.lower,triviaData.greek.map(item => item.lower),'upper-lower:' + row.name);
    return triviaQuestion('greek','Hvilken stor bokstav hører til <span class="trivia-greek-letter">' + row.lower + '</span>?',row.upper,triviaData.greek.map(item => item.upper),'lower-upper:' + row.name);
  }

  function elementAlternatives(row){
    if(row.number <= 20){
      return triviaData.elements.filter(item => item.number <= 20)
        .sort((a,b) => Math.abs(a.number-row.number) - Math.abs(b.number-row.number)).slice(0,7);
    }
    const gap = 12;
    const [low,middle,high] = [[1,20],[21,39],[40,64],[65,118]]
      .filter(([min,max]) => row.number < min || row.number > max)
      .map(([min,max]) => triviaData.elements.filter(item =>
        item.number >= min && item.number <= max && Math.abs(item.number-row.number) >= gap));
    // Select a middle value that leaves room for both neighbours, even at a band edge.
    const viable = middle.filter(item => low.some(lower => item.number-lower.number >= gap) &&
      high.some(upper => upper.number-item.number >= gap));
    if(!viable.length) return [];
    const center = triviaPick(viable);
    return [row,triviaPick(low.filter(item => center.number-item.number >= gap)),center,
      triviaPick(high.filter(item => item.number-center.number >= gap))];
  }

  function elementPeriod(number){
    return [2,10,18,36,54,86,118].findIndex(last => number <= last) + 1;
  }

  function buildElementQuestion(){
    const row = triviaPick(triviaData.elements);
    const direction = Math.floor(random() * 9);
    const alternatives = elementAlternatives(row);
    const period = elementPeriod(row.number);
    const clue = row.number > 20 && alternatives.some(item => item !== row && elementPeriod(item.number) === period)
      ? '<span class="trivia-clue">Grunnstoffet står i periode ' + period + '.</span>' : '';
    const mass = row.mass + ' u';
    if(direction === 0) return triviaQuestion('elements','Hva er grunnstoffsymbolet til <strong>' + row.name + '</strong>?',row.symbol,alternatives.map(item => item.symbol),'name-symbol:' + row.name);
    if(direction === 1) return triviaQuestion('elements','Hvilket grunnstoff har symbolet <strong>' + row.symbol + '</strong>?',row.name,alternatives.map(item => item.name),'symbol-name:' + row.symbol);
    if(direction === 2) return triviaQuestion('elements','Hva er atomnummeret til <strong>' + row.name + '</strong>?',String(row.number),alternatives.map(item => String(item.number)),'name-number:' + row.name);
    if(direction === 3) return triviaQuestion('elements','Hvilket grunnstoff har atomnummer <strong>' + row.number + '</strong>?' + clue,row.name,alternatives.map(item => item.name),'number-name:' + row.number);
    if(direction === 4) return triviaQuestion('elements','Hva er atomnummeret til <strong>' + row.symbol + '</strong>?',String(row.number),alternatives.map(item => String(item.number)),'symbol-number:' + row.symbol);
    if(direction === 5) return triviaQuestion('elements','Hvilket symbol har grunnstoffet med atomnummer <strong>' + row.number + '</strong>?' + clue,row.symbol,alternatives.map(item => item.symbol),'number-symbol:' + row.number);
    if(direction === 6) return triviaQuestion('elements','Hva er atommassen til <strong>' + row.name + '</strong>?',mass,alternatives.map(item => item.mass + ' u'),'name-mass:' + row.name);
    if(direction === 7) return triviaQuestion('elements','Hva er atommassen til <strong>' + row.symbol + '</strong>?',mass,alternatives.map(item => item.mass + ' u'),'symbol-mass:' + row.symbol);
    return triviaQuestion('elements','Hvilket grunnstoff har atommassen <strong>' + mass + '</strong>?' + clue,row.name,alternatives.map(item => item.name),'mass-name:' + row.name);
  }

  const triviaBuilders = {
    symbols:buildSymbolQuestion, units:buildUnitQuestion, constants:buildConstantQuestion,
    values:buildValueQuestion, prefixes:buildPrefixQuestion, formulas:buildFormulaQuestion,
    greek:buildGreekQuestion, elements:buildElementQuestion
  };

  function buildTriviaCandidate(category){
    const authored = triviaKahootQuestions[category];
    const generated = triviaBuilders[category]();
    if(!authored) return generated;
    const available = authored.filter(row => !triviaState.used.has(category + ':' + (row.replaces ?? row.id)));
    const row = available.length && random() < 0.25
      ? triviaPick(available)
      : authored.find(item => item.replaces && generated?.signature === category + ':' + item.replaces);
    return row ? triviaQuestion(category,row.prompt,row.answer,row.distractors,row.replaces ?? row.id) : generated;
  }

  function createTriviaQuestion(){
    for(let attempt = 0; attempt < 80; attempt++){
      const category = triviaPick(triviaState.selected);
      const question = buildTriviaCandidate(category);
      if(question && !triviaState.used.has(question.signature)){
        triviaState.used.add(question.signature);
        return question;
      }
    }
    triviaState.used.clear();
    const question = buildTriviaCandidate(triviaPick(triviaState.selected));
    if(question) triviaState.used.add(question.signature);
    return question;
  }
  return createTriviaQuestion;
}
