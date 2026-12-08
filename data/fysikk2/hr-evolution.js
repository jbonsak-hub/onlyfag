export const evolutionSourceLinks = [
  {label:'NASA om stjernenes livsløp',url:'https://science.nasa.gov/universe/stars/'},
  {label:'OpenStax om utviklingsspor i HR-diagrammet',url:'https://openstax.org/books/astronomy-2e/pages/21-2-the-h-r-diagram-and-the-study-of-stellar-evolution'},
  {label:'OpenStax om alderen til stjernehoper',url:'https://openstax.org/books/astronomy-2e/pages/22-3-checking-out-the-theory'},
  {label:'Observasjoner av stjernevinden til Naos',url:'https://doi.org/10.1093/mnras/stx2671'},
  {label:'Modeller av massetap og utvikling hos massive stjerner',url:'https://doi.org/10.1051/0004-6361/202449281'}
];

// Representative initial masses in solar units. A white dwarf's entry uses its progenitor mass.
const namedModels = {
  'Solen': ['Sun',1],
  'TW Hydrae': ['TW_Hydrae',.6],
  'Sirius A': ['Sirius',2.1],
  'Sirius B': ['Sirius',5.1],
  'Procyon A': ['Procyon',1.5],
  'Procyon B': ['Procyon',2.4],
  'Proxima Centauri': ['Proxima_Centauri',.12],
  'Alfa Centauri A': ['Alpha_Centauri',1.1],
  'Alfa Centauri B': ['Alpha_Centauri',.91],
  'Barnards stjerne': ['Barnard%27s_Star',.16],
  'Wolf 359': ['Wolf_359',.11],
  'Tau Ceti': ['Tau_Ceti',.79],
  'Epsilon Eridani': ['Epsilon_Eridani',.82],
  'Vega': ['Vega',2.1],
  'Altair': ['Altair',1.8],
  'Fomalhaut': ['Fomalhaut',1.9],
  'Regulus A': ['Regulus',4.15],
  'Haedus': ['Eta_Aurigae',5.4],
  'Spica B': ['Spica',7.1],
  'Bellatrix': ['Bellatrix',9],
  'Spica A': ['Spica',11.4],
  'Arcturus': ['Arcturus',1.1],
  'Pollux': ['Pollux_(star)',1.9],
  'Aldebaran': ['Aldebaran',1.3],
  'Capella Aa': ['Capella',2.57],
  'Capella Ab': ['Capella',2.48],
  'Rigel': ['Rigel',19],
  'Betelgeuse': ['Betelgeuse',17],
  'Antares A': ['Antares',13],
  'Deneb': ['Deneb',20],
  'Naos': ['Zeta_Puppis',40]
};

export function starWikipedia(star) {
  const name = typeof star === 'string' ? star : star?.name;
  const article = namedModels[name]?.[0];
  return article ? `https://en.wikipedia.org/wiki/${article}` : '';
}

const million = 1e6, billion = 1e9;
const mix = (a,b,u)=>a+(b-a)*u;
const logMix = (a,b,u)=>a*(b/a)**u;
const point = (t,l,phase)=>phase ? {t,l,phase} : {t,l};

// Schematic anchors for near-solar composition. Times are in millions of years:
// initial mass, temperature and luminosity on arrival at the main sequence, contraction time, main-sequence lifetime.
const massTable = [
  [.1,2800,.001,480,4000000],[.25,3230,.0075,300,850000],[.5,3600,.045,155,70000],
  [.7,4300,.15,95,32000],[.9,5280,.45,52,15000],[1,5670,.72,43,10000],
  [1.35,6440,2.6,19,3200],[1.7,7450,7,10,1530],[2.2,9100,21,6,920],
  [3,11800,84,3,365],[5,15900,620,1.1,100],[8,21000,3800,.54,35],
  [12,26500,12500,.29,17],[20,34000,60000,.14,9],[40,42500,320000,.062,5]
];

function stellarParameters(mass) {
  const clamped = Math.max(massTable[0][0],Math.min(massTable.at(-1)[0],mass));
  const index = Math.max(1,massTable.findIndex(([m])=>m>=clamped));
  const upper = massTable[index], lower = massTable[index-1];
  const f = Math.log(clamped/lower[0])/Math.log(upper[0]/lower[0]);
  const [t,l,contraction,lifetime] = upper.slice(1).map((value,i)=>logMix(lower[i+1],value,f));
  return {t,l,contraction:contraction*million,lifetime:lifetime*million};
}

function preMainSequence(t,l,mass) {
  return [
    point(Math.max(2460,t*(.86-.45*mass/(mass+2))),l*(1.2+28/(1+(mass/.55)**1.8)),'Sammentrekning'),
    point(Math.max(2550,t*(.91-.25*mass/(mass+2))),l*(1.02+1.4/(1+mass**2)))
  ];
}

function whiteDwarfLight(t,radius) {
  return radius**2*(t/5772)**4;
}

function whiteDwarfEnd(radius) {
  return [
    point(8700,Math.min(16000,1800*(.014/radius)**2),'Ytre lag kastes av'),
    point(29000,1200),
    point(44000,whiteDwarfLight(44000,radius),'Hvit dverg'),
    point(16000,whiteDwarfLight(16000,radius)),
    point(5100,whiteDwarfLight(5100,radius),'Avkjøling')
  ];
}

function giantLandmarks(mass) {
  const low = mass<2.05;
  return {
    branchTemperature:Math.max(3600,4510-115*(mass-1)),
    branchLight:38*mass**1.64,
    tipTemperature:Math.max(3160,3570-55*(mass-1)),
    tipLight:low ? 1650 : Math.min(5800,940*mass**.67),
    heliumLight:low ? 57 : 41*mass**1.67,
    lateLight:Math.min(16000,2600*mass**1.02)
  };
}

function giantTrack(mass) {
  const {branchTemperature,branchLight,tipTemperature,tipLight,heliumLight,lateLight} = giantLandmarks(mass);
  return [
    point(branchTemperature,branchLight,'Rød kjempe'),point(tipTemperature,tipLight),
    point(4780,heliumLight,'Heliumfusjon'),point(tipTemperature-200,lateLight,'Sein kjempefase')
  ];
}

function coreCollapseEnding(t,l,mass) {
  if (mass>=25) {
    return [point(Math.min(49200,t*1.16),l*1.14,'Massetap i stjernevinden'),point(49300,l*1.04,'Kjernekollaps')];
  }
  return [
    point(Math.max(6600,t*.55),l*1.17),
    point(3580,l*1.34,'Rød superkjempe'),
    point(3680,l*1.41,'Kjernekollaps')
  ];
}

function track(before,star,after,note,detail) {
  return {points:[...before,point(star.t,star.l),...after],current:before.length,note,detail};
}

export function evolutionTrack(star) {
  if (!star || ![star.t,star.l].every(value=>Number.isFinite(value)&&value>0)) {
    return {points:[],current:-1,note:'Velg en stjerne for å se utviklingssporet.'};
  }
  const {name,group,t,l} = star;
  const mass = namedModels[name]?.[1] ??
    (group==='white' ? 2.5 : group==='super' ? 18 : Math.max(.1,Math.min(40,(t/5670)**2.2)));
  const start = stellarParameters(mass);
  const birth = preMainSequence(start.t,start.l,mass);
  const main = point(start.t,start.l,'Hovedserien');
  const remnantRadius = Math.max(.008,.014-.0011*(mass-1));

  if (group==='pre') {
    return track([birth[0]],star,[main,...giantTrack(mass),...whiteDwarfEnd(remnantRadius)],
      'TW Hydrae er en ung stjerne omgitt av en skive med gass og støv. Stjernen trekker seg fortsatt sammen. På hovedserien vil hydrogenfusjon i kjernen stå for mesteparten av energien.',
      'Punktet for TW Hydrae bygger på stjernens temperatur og luminositet. Resten av sporet viser en forenklet utvikling for en stjerne med omtrent samme masse. Etter et langt liv på hovedserien kan den bli en rød kjempe og ende som hvit dverg.');
  }
  if (group==='white') {
    const radius = Math.sqrt(l)*(5772/t)**2;
    const ending = whiteDwarfEnd(radius).slice(0,3);
    const finalTemperature = Math.min(4400,t*.85);
    const middleTemperature = Math.sqrt(t*finalTemperature);
    return track([...birth,main,point(start.t*.88,start.l*1.6,'Underkjempe'),
      ...giantTrack(mass),...ending],
    star,[point(middleTemperature,whiteDwarfLight(middleTemperature,radius)),
      point(finalTemperature,whiteDwarfLight(finalTemperature,radius),'Avkjøling')],
    'Den hvite dvergen er kjernen som ble igjen etter kjempefasen. Den har omtrent samme radius mens den kjøles og blir svakere.');
  }
  if (mass<=.6) {
    return track([...birth,main],star,[point(t*1.035,l*1.20,'Fortsatt på hovedserien')],
      'Denne røde dvergen bruker hydrogen svært langsomt. Den kan være på hovedserien mye lenger enn universets alder.');
  }
  if (group==='super' || mass>=8) {
    const evolved = group==='super' || group==='giant';
    const red = t<5000;
    const before = [...birth,main];
    if (evolved) before.push(point(start.t*.90,start.l*1.36,'Sein hovedserie'));
    const after = red
      ? [point(Math.max(3300,t*.94),l*1.17,'Kjernekollaps')]
      : coreCollapseEnding(t,l,mass);
    if (name==='Bellatrix') {
      return track(before,star,after,
        'Spektralklassen B2 III gir Bellatrix kjempeklasse. En modell basert på blant annet stjernens temperatur og radius plasserer den sent på hovedserien, med hydrogenfusjon i kjernen.',
        'Sporet viser en mulig vei mot kjernekollaps. I dette masseområdet er både kjernekollaps og en massiv hvit dverg mulige utfall.');
    }
    if (name==='Naos') {
      return track(before,star,after,
        'Naos er allerede en varm, blå superkjempe. I sporet mister den mye av det hydrogenrike ytterlaget gjennom kraftig stjernevind. Da kan dypere, varmere lag komme til syne, og sporet går mot venstre i HR-diagrammet.',
        'En rød superkjempe dannes når ytterlagene utvider seg og overflaten kjøles. Da går sporet mot høyre. Om Naos får en slik fase, er usikkert. Det avhenger blant annet av massetap og rotasjon. Sporet viser ett mulig forløp fram til kjernekollaps. Kjernekollaps kan gi en supernova. Ved direkte kollaps til et sort hull kan en lyssterk eksplosjon utebli.');
    }
    return track(before,star,after,
      'En massiv stjerne bruker brenselet fort. Sporet viser én mulig vei fram til kjernekollaps. Da kan en nøytronstjerne eller et sort hull bli igjen.');
  }
  if (group==='giant') {
    const late = [...giantTrack(mass),...whiteDwarfEnd(remnantRadius)];
    if (name==='Capella Aa') {
      return track([...birth,main,point(start.t*.88,start.l*1.65,'Underkjempe'),...late.slice(0,2)],
        star,late.slice(3),'Capella Aa er en kjempe som fusjonerer helium i kjernen. Etter kjempefasen kan det stå igjen en hvit dverg.');
    }
    return track([...birth,main,point(start.t*.85,start.l*1.74,'Underkjempe')],
      star,late.slice(1),'Etter at hydrogenet i kjernen tok slutt, utvidet stjerna seg og ble en kjempe. På sikt kan kjernen bli en hvit dverg.');
  }
  const alreadySubgiant = group==='subgiant';
  const turn = alreadySubgiant ? [] : [point(t*.90,Math.max(l*1.55,start.l*2),'Underkjempe')];
  const ending = [...giantTrack(mass),...whiteDwarfEnd(remnantRadius)];
  if (name==='Regulus A') {
    return track([...birth,main],star,[...turn,...ending],
      'Regulus A roterer svært raskt. Stjernen er flattrykt, og ekvator er kjøligere enn polene. Punktet i diagrammet bruker én representativ temperatur for hele stjernen.',
      'Sporet viser et typisk livsløp for en stjerne med omtrent samme masse. Vekselvirkning med den nære ledsageren kan påvirke utviklingen.');
  }
  const note = name==='Solen'
    ? 'Sola er nå på hovedserien. Om noen milliarder år blir den først en rød kjempe og til slutt en hvit dverg som kjøles.'
    : name==='Spica B'
      ? 'Spica B er nær masseområdet der sluttstadiet er usikkert. Sporet viser en mulig utvikling mot hvit dverg. Massetap og vekselvirkning med Spica A kan endre forløpet.'
      : 'Sporet viser en typisk utvikling fra hovedserien via en kjøligere kjempe til en hvit dverg. Farten og detaljene varierer fra stjerne til stjerne.';
  return track([...birth,main],star,[...turn,...ending],note);
}

export const clusterEpochs = [
  {years:50000,label:'50 000 år'},
  {years:million,label:'1 mill. år'},
  {years:10*million,label:'10 mill. år'},
  {years:100*million,label:'100 mill. år'},
  {years:billion,label:'1 mrd. år'},
  {years:5*billion,label:'5 mrd. år'},
  {years:12*billion,label:'12 mrd. år'}
];

function clusterTrajectory(mass,t,l,contraction,lifetime) {
  const stages = [];
  const add = (years,t,l,group)=>stages.push({years,t,l,group});
  const [birth,knee] = preMainSequence(t,l,mass);
  const departure = contraction+lifetime;
  add(0,birth.t,birth.l,'pre');
  add(contraction*.72,knee.t,knee.l,'pre');
  add(contraction,t,l,'main');
  add(contraction+lifetime*.78,t*1.018,l*1.27,'main');
  add(departure,t*.982,l*1.51,mass>=8?'super':'subgiant');

  if (mass>=8) {
    const ending = coreCollapseEnding(t,l*1.38,mass);
    const duration = lifetime*.16;
    ending.forEach(({t,l},index)=>add(departure+duration*(index+1)/ending.length,t,l,'super'));
    return {stages,collapse:departure+duration};
  }

  const duration = lifetime*.19;
  const post = (fraction,t,l,group='giant')=>add(departure+duration*fraction,t,l,group);
  const {branchTemperature,branchLight,tipTemperature,tipLight,heliumLight,lateLight} = giantLandmarks(mass);
  post(.24,branchTemperature,branchLight);
  post(.49,tipTemperature,tipLight);
  post(.54,4800,heliumLight);
  post(.90,4660,heliumLight*1.14);
  post(.998,tipTemperature-160,lateLight);
  post(1,22000,lateLight*.8);
  const coolingStart = departure+duration+90000;
  const radius = Math.max(.008,.014-.0011*(mass-1));
  add(coolingStart,45000,whiteDwarfLight(45000,radius),'white');
  for (const [elapsed,temperature] of [[12*million,28000],[195*million,12500],
    [billion,8000],[4*billion,5475],[12*billion,4100]]) {
    add(coolingStart+elapsed,temperature,whiteDwarfLight(temperature,radius),'white');
  }
  return {stages};
}

const clusterStars = (() => {
  let seed = 94673821;
  const random = ()=>{
    seed=(Math.imul(seed,1664525)+1013904223)>>>0;
    return seed/2**32;
  };
  const cohorts = [
    [59,.12,.60],[43,.62,1.09],[27,1.1,2.55],[19,2.65,7.7],[11,8.2,18],[6,18.7,38]
  ];
  let index = 0;
  return cohorts.flatMap(([count,min,max])=>Array.from({length:count},(_,i)=>{
    const mass = logMix(min,max,(i+random())/count);
    const {t,l,contraction,lifetime} = stellarParameters(mass);
    const journey = clusterTrajectory(mass,t*mix(.98,1.02,random()),l*mix(.91,1.09,random()),contraction,lifetime);
    return {id:`cluster-${++index}`,...journey};
  }));
})();

export const clusterStarCount = clusterStars.length;

function clusterPoint(star,age) {
  const {id,stages,collapse} = star;
  if (collapse!==undefined && age>=collapse) return null;
  const upper = stages.findIndex(stage=>stage.years>age);
  const from = stages[upper===-1 ? stages.length-1 : upper-1];
  const to = stages[upper]??from;
  const u = to===from ? 0 : (age-from.years)/(to.years-from.years);
  const ease = u*u*(3-2*u);
  return {
    id,t:logMix(from.t,to.t,ease),l:logMix(from.l,to.l,ease),group:from.group,
    opacity:collapse===undefined ? 1 : Math.min(1,(collapse-age)/90000)
  };
}

const clusterNotes = [
  [2*million,'Stjernene trekker seg sammen og endrer temperatur. De mest massive kommer først inn på hovedserien.'],
  [40*million,'De mest massive stjernene forlater hovedserien tidlig. Noen blir superkjemper før de avslutter livet i kjernekollaps.'],
  [240*million,'De letteste stjernene bruker lengre tid på å nå hovedserien. De mest massive har allerede forsvunnet fra diagrammet.'],
  [2*billion,'Flere av stjernene som har forlatt hovedserien, har blitt kjemper eller hvite dverger. Punktet der hovedserien tar slutt, flytter seg mot lavere temperatur.'],
  [8*billion,'I den eldre hopen er mange av de svakere stjernene fortsatt på hovedserien. De hvite dvergene kjøles og blir svakere.'],
  [Infinity,'Stjerner med masse omtrent som sola kan nå forlate hovedserien. De letteste stjernene har fortsatt mange milliarder år igjen.']
];

export function clusterAtAge(years) {
  const age = Math.max(0,Math.min(clusterEpochs.at(-1).years,Number(years)||0));
  const stars = clusterStars.map(star=>clusterPoint(star,age)).filter(Boolean);
  const note = clusterNotes.find(([before])=>age<before)[1];
  return {stars,note};
}
