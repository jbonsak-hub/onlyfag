import {groundStates} from './isotope-snapshot.js?v=20261210-radonkjede';

export const maximumProtons = 20;
export const elements = [
  ['n','nøytron'],['H','hydrogen'],['He','helium'],['Li','litium'],['Be','beryllium'],
  ['B','bor'],['C','karbon'],['N','nitrogen'],['O','oksygen'],['F','fluor'],
  ['Ne','neon'],['Na','natrium'],['Mg','magnesium'],['Al','aluminium'],
  ['Si','silisium'],['P','fosfor'],['S','svovel'],['Cl','klor'],['Ar','argon'],
  ['K','kalium'],['Ca','kalsium'],['Sc','scandium'],['Ti','titan']
];

const units = {Y:'år',D:'døgn',d:'døgn',H:'t',h:'t',M:'min',m:'min',S:'s',s:'s',ms:'ms',us:'µs',ns:'ns',ps:'ps',fs:'fs',as:'as'};
const operators = {LT:'< ',LE:'≤ ',GT:'> ',GE:'≥ ',AP:'≈ '};
const energyUnits = new Set(['eV','keV','MeV']);
const inverseBounds = {LT:'GT',LE:'GE',GT:'LT',GE:'LE'};

function readableValue(value) {
  return value.replace(/e\+?(-?\d+)$/i,(_,power)=>' × 10'+Array.from(power,digit=>digit==='-'?'⁻':'⁰¹²³⁴⁵⁶⁷⁸⁹'[digit]).join('')).replace('.',',');
}

function halfLifeLabel(value, operator, unit, seconds) {
  if (!value && !seconds) return '';
  const timeUnit = units[unit];
  if (value && timeUnit) {
    return {value:readableValue(value),operator:operators[operator]||'',unit:timeUnit};
  }
  // The source converts measured energy widths to a time in seconds.
  if (seconds != null && seconds > 0) {
    const [factor,label] = [[1,'s'],[1e-3,'ms'],[1e-6,'µs'],[1e-9,'ns'],[1e-12,'ps'],[1e-15,'fs']]
      .find(([factor])=>seconds>=factor) || [1,'s'];
    const displayed = factor === 1 && seconds < 1
      ? seconds.toExponential(2)
      : (seconds/factor).toLocaleString('nb-NO',{maximumSignificantDigits:3});
    // Halveringstiden er omvendt proporsjonal med energibredden.
    const relation = energyUnits.has(unit) ? operators[inverseBounds[operator]] || '≈ ' : operators[operator] || '';
    return {value:readableValue(displayed),operator:relation,unit:label};
  }
  return '';
}

const entries = new Map(groundStates.map(([z,n,symbol,time,operator,unit,seconds,decay])=>{
  const stable = time === 'STABLE' ? true : time || seconds != null || decay ? false : null;
  const duration = stable === false ? halfLifeLabel(time,operator,unit,seconds) : '';
  const entry = Object.freeze({
    z,n,a:z+n,symbol,name:elements[z][1],stable,decay,
    halfLife:duration ? duration.operator+duration.value+' '+duration.unit : '',
    halfLifeSec:stable===false&&Number.isFinite(seconds)&&seconds>0 ? seconds : null,
    halfLifeOperator:duration ? duration.operator.trim() : '',
    source:'/data/fysikk2/nuklidekart.html'
  });
  return [z+','+n,entry];
}));

export const verifiedIsotopes = Object.freeze([...entries.values()].filter(({z})=>z>=1 && z<=maximumProtons));
export const maximumNeutrons = Math.max(...verifiedIsotopes.map(({n})=>n));
export const isotopePresets = verifiedIsotopes.map(({z,n})=>[z,n]);
export const builderMaximumProtons = 10;
export const builderMaximumNeutrons = 12;
export const buildableIsotopes = Object.freeze(verifiedIsotopes.filter(({z,n})=>z<=builderMaximumProtons && n<=builderMaximumNeutrons));

export function getIsotope(z,n) {
  if (!Number.isInteger(z) || !Number.isInteger(n)) return null;
  return entries.get(z+','+n) || null;
}

const electron = {type:'electron',a:0,z:-1,symbol:'e',name:'elektron'};
const positron = {type:'positron',a:0,z:1,symbol:'e',name:'positron'};
const neutrino = {type:'neutrino',a:0,z:0,symbol:'ν',name:'nøytrino'};
const antineutrino = {type:'antineutrino',a:0,z:0,symbol:'ν',name:'antinøytrino'};
const alpha = {type:'alpha',a:4,z:2,symbol:'He',name:'alfapartikkel'};
const neutron = {type:'neutron',a:1,z:0,symbol:'n',name:'nøytron'};
const proton = {type:'proton',a:1,z:1,symbol:'p',name:'proton'};
const betaMinus = [electron,antineutrino];
const betaPlus = [positron,neutrino];

const decayModes = {
  'B-': {mode:'beta-',label:'β⁻',outgoing:betaMinus},
  'B+': {mode:'beta+',label:'β⁺',outgoing:betaPlus},
  'EC+B+': {mode:'beta+',label:'β⁺',reportedLabel:'β⁺ og elektroninnfangning',outgoing:betaPlus},
  EC: {mode:'ec',label:'elektroninnfangning',incoming:[electron],outgoing:[neutrino]},
  A: {mode:'alpha',label:'α',outgoing:[alpha]},
  N: {mode:'neutron',label:'nøytronutslipp',outgoing:[neutron]},
  '2N': {mode:'neutron',label:'utslipp av to nøytroner',outgoing:[neutron,neutron]},
  P: {mode:'proton',label:'protonutslipp',outgoing:[proton]},
  '2P': {mode:'proton',label:'utslipp av to protoner',outgoing:[proton,proton]},
  'B-N': {mode:'beta-',label:'β⁻ med nøytronutslipp',outgoing:[...betaMinus,neutron]},
  'B-2N': {mode:'beta-',label:'β⁻ med to nøytroner',outgoing:[...betaMinus,neutron,neutron]},
  'B+P': {mode:'beta+',label:'β⁺ med protonutslipp',outgoing:[...betaPlus,proton]},
  'B-A': {mode:'beta-',label:'β⁻ med α-utslipp',outgoing:[...betaMinus,alpha]},
  '2B-': {mode:'beta-',label:'dobbelt β⁻-henfall',outgoing:[electron,electron,antineutrino,antineutrino]}
};

export function getPreferredDecay(z,n) {
  const parent = getIsotope(z,n);
  if (!parent || parent.stable !== false) return null;
  // The reported α and 2p modes of Be-6 describe the same fragmentation.
  const branch = z === 4 && parent.a === 6 && parent.decay === 'A'
    ? {mode:'alpha',label:'α og to protoner',outgoing:[proton,proton]}
    : decayModes[parent.decay];
  if (!branch) return null;
  const incoming = branch.incoming || [];
  const {mode,label,reportedLabel=label,outgoing} = branch;
  const difference = property => incoming.reduce((sum,particle)=>sum+particle[property],0) -
    outgoing.reduce((sum,particle)=>sum+particle[property],0);
  const daughterZ = z + difference('z');
  const daughterN = parent.a + difference('a') - daughterZ;
  const daughter = getIsotope(daughterZ,daughterN);
  if (!daughter) return null;
  return {parent,daughter,mode,label,reportedLabel,incoming,outgoing};
}
