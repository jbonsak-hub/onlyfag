// Chemistry facts and small helpers shared by the practice tasks. No DOM here, so tests can import it directly.
export const pick=list=>list[Math.floor(Math.random()*list.length)];
export const shuffled=list=>{const out=[...list];for (let i=out.length-1;i>0;i--) {const j=Math.floor(Math.random()*(i+1));[out[i],out[j]]=[out[j],out[i]];}return out;};
export const some=(list,n)=>shuffled(list).slice(0,n);
export const upTo=n=>Array.from({length:n},(_,i)=>i+1);
export const lower=text=>text[0].toLowerCase()+text.slice(1);
const sub=n=>[...String(n)].map(d=>'₀₁₂₃₄₅₆₇₈₉'[d]).join(''),sup=n=>[...String(n)].map(d=>'⁰¹²³⁴⁵⁶⁷⁸⁹'[d]).join('');
// «CO3^2-» → «CO₃²⁻». Coefficients in front of a formula stay as they are.
export const chem=text=>String(text).replace(/([A-Za-z)])(\d+)/g,(_,a,n)=>a+sub(n)).replace(/\^(\d*)([+\-−])/g,(_,n,s)=>sup(n)+(s==='+'?'⁺':'⁻'));
export const count=n=>['ingen','ett','to','tre','fire','fem','seks','sju','åtte'][n]??String(n);

// [symbol, name, number, period, group, shells, atomic radius (pm, calculated), electronegativity (Pauling), kind]
const rows=[
  ['H','Hydrogen',1,1,1,[1],53,2.20,'ikke-metall'],['He','Helium',2,1,18,[2],31,null,'edelgass'],
  ['Li','Litium',3,2,1,[2,1],167,.98,'metall'],['Be','Beryllium',4,2,2,[2,2],112,1.57,'metall'],['B','Bor',5,2,13,[2,3],87,2.04,'halvmetall'],['C','Karbon',6,2,14,[2,4],67,2.55,'ikke-metall'],['N','Nitrogen',7,2,15,[2,5],56,3.04,'ikke-metall'],['O','Oksygen',8,2,16,[2,6],48,3.44,'ikke-metall'],['F','Fluor',9,2,17,[2,7],42,3.98,'ikke-metall'],['Ne','Neon',10,2,18,[2,8],38,null,'edelgass'],
  ['Na','Natrium',11,3,1,[2,8,1],190,.93,'metall'],['Mg','Magnesium',12,3,2,[2,8,2],145,1.31,'metall'],['Al','Aluminium',13,3,13,[2,8,3],118,1.61,'metall'],['Si','Silisium',14,3,14,[2,8,4],111,1.90,'halvmetall'],['P','Fosfor',15,3,15,[2,8,5],98,2.19,'ikke-metall'],['S','Svovel',16,3,16,[2,8,6],88,2.58,'ikke-metall'],['Cl','Klor',17,3,17,[2,8,7],79,3.16,'ikke-metall'],['Ar','Argon',18,3,18,[2,8,8],71,null,'edelgass'],
  ['K','Kalium',19,4,1,[2,8,8,1],243,.82,'metall'],['Ca','Kalsium',20,4,2,[2,8,8,2],194,1.00,'metall'],['Ga','Gallium',31,4,13,[2,8,18,3],136,1.81,'metall'],['Ge','Germanium',32,4,14,[2,8,18,4],125,2.01,'halvmetall'],['As','Arsen',33,4,15,[2,8,18,5],114,2.18,'halvmetall'],['Se','Selen',34,4,16,[2,8,18,6],103,2.55,'ikke-metall'],['Br','Brom',35,4,17,[2,8,18,7],94,2.96,'ikke-metall'],['Kr','Krypton',36,4,18,[2,8,18,8],88,null,'edelgass'],
  ['Rb','Rubidium',37,5,1,[2,8,18,8,1],265,.82,'metall'],['Sr','Strontium',38,5,2,[2,8,18,8,2],219,.95,'metall'],['In','Indium',49,5,13,[2,8,18,18,3],156,1.78,'metall'],['Sn','Tinn',50,5,14,[2,8,18,18,4],145,1.96,'metall'],['Sb','Antimon',51,5,15,[2,8,18,18,5],133,2.05,'halvmetall'],['Te','Tellur',52,5,16,[2,8,18,18,6],123,2.10,'halvmetall'],['I','Jod',53,5,17,[2,8,18,18,7],115,2.66,'ikke-metall'],['Xe','Xenon',54,5,18,[2,8,18,18,8],108,null,'edelgass'],
  ['Cs','Cesium',55,6,1,[2,8,18,18,8,1],298,.79,'metall'],['Ba','Barium',56,6,2,[2,8,18,18,8,2],253,.89,'metall'],
];
export const elements=rows.map(([s,n,z,period,group,shells,r,en,kind])=>({s,n,z,period,group,shells,r,en,kind,outer:shells.at(-1)}));
export const by=Object.fromEntries(elements.map(e=>[e.s,e]));
export const light=elements.filter(e=>e.z<=20);
// The whole table as it hangs on the wall, row by row from group 1 to 18. «.» is an empty space and «*» the place of the lanthanoids and actinoids.
export const wall=['H . . . . . . . . . . . . . . . . He','Li Be . . . . . . . . . . B C N O F Ne','Na Mg . . . . . . . . . . Al Si P S Cl Ar','K Ca Sc Ti V Cr Mn Fe Co Ni Cu Zn Ga Ge As Se Br Kr','Rb Sr Y Zr Nb Mo Tc Ru Rh Pd Ag Cd In Sn Sb Te I Xe','Cs Ba * Hf Ta W Re Os Ir Pt Au Hg Tl Pb Bi Po At Rn','Fr Ra * Rf Db Sg Bh Hs Mt Ds Rg Cn Nh Fl Mc Lv Ts Og']
  .flatMap((row,p)=>row.split(' ').map((s,g)=>({s,period:p+1,group:g+1})).filter(c=>c.s!=='.'));
export const columnOf=g=>wall.filter(c=>c.group===g&&c.s!=='H').map(c=>c.s);
export const transition=[['Fe','jern'],['Cu','kobber'],['Zn','sink'],['Ni','nikkel'],['Ag','sølv'],['Au','gull'],['Mn','mangan'],['Cr','krom'],['Co','kobolt']].map(([s,n])=>({...wall.find(c=>c.s===s),n,kind:'metall',trans:true}));
export const groups=[1,2,13,14,15,16,17,18];
export const families={1:'alkalimetaller',2:'jordalkalimetaller',17:'halogener',18:'edelgasser'};
export const inGroup=g=>elements.filter(e=>e.group===g&&e.s!=='H');
export const inPeriod=p=>elements.filter(e=>e.period===p);

// The ions students meet: the charge follows from the group.
const charges={1:1,2:2,13:3,15:-3,16:-2,17:-1};
export const chargeOf=e=>e.s==='H'?1:charges[e.group]??null;
export const signed=q=>`${Math.abs(q)===1?'':sup(Math.abs(q))}${q>0?'⁺':'⁻'}`;
export const ion=(e,q=chargeOf(e))=>e.s+signed(q);
export const cations=['Li','Na','K','Mg','Ca','Al'].map(s=>by[s]);
export const anions=['F','Cl','Br','O','S','N'].map(s=>by[s]);
export const anionName={F:'fluorid',Cl:'klorid',Br:'bromid',I:'jodid',O:'oksid',S:'sulfid',N:'nitrid'};
const gcd=(a,b)=>b?gcd(b,a%b):a;
export const lcm=(a,b)=>a*b/gcd(a,b);
export function salt(c,a) {
  const qc=Math.abs(chargeOf(c)),qa=Math.abs(chargeOf(a)),all=lcm(qc,qa),nc=all/qc,na=all/qa;
  return {c,a,nc,na,electrons:all,formula:formulaOf(c.s,nc,a.s,na),name:lower(c.n)+anionName[a.s]};
}
export const formulaOf=(c,nc,a,na)=>c+(nc>1?sub(nc):'')+a+(na>1?sub(na):'');
export const wrongSalts=({c,a,nc,na})=>[[1,1],[2,1],[1,2],[2,3],[3,2],[na,nc],[nc+1,na],[nc,na+1],[1,3],[3,1]].filter(([x,y])=>!(x===nc&&y===na)&&gcd(x,y)===1).map(([x,y])=>formulaOf(c.s,x,a.s,y)).filter((f,i,all)=>all.indexOf(f)===i);

// Atoms as [symbol, x, y, partial charge], bonds as [from, to, order]. One unit is about one bond length.
const mol=(name,polar,atoms,bonds,more={})=>({name,polar,atoms,bonds,...more});
const d=Math.PI/180,at=(angle,r=1)=>[Math.cos(angle*d)*r,Math.sin(angle*d)*r];
export const molecules={
  H2:mol('hydrogen',false,[['H',-.42,0],['H',.42,0]],[[0,1,1]],{weak:'ingen'}),
  O2:mol('oksygen',false,[['O',-.56,0],['O',.56,0]],[[0,1,2]],{weak:'ingen'}),
  N2:mol('nitrogen',false,[['N',-.54,0],['N',.54,0]],[[0,1,3]],{weak:'ingen'}),
  F2:mol('fluor',false,[['F',-.62,0],['F',.62,0]],[[0,1,1]],{weak:'ingen'}),
  Cl2:mol('klor',false,[['Cl',-.76,0],['Cl',.76,0]],[[0,1,1]],{weak:'ingen'}),
  Br2:mol('brom',false,[['Br',-.78,0],['Br',.78,0]],[[0,1,1]],{weak:'ingen'}),
  NO:mol('nitrogenmonoksid',true,[['N',-.55,0],['O',.55,0]],[[0,1,2]]),
  HF:mol('hydrogenfluorid',true,[['F',-.35,0,-1],['H',.58,0,1]],[[0,1,1]],{weak:'hydrogen'}),
  HCl:mol('hydrogenklorid',true,[['Cl',-.4,0,-1],['H',.75,0,1]],[[0,1,1]],{weak:'dipol'}),
  HBr:mol('hydrogenbromid',true,[['Br',-.42,0,-1],['H',.8,0,1]],[[0,1,1]],{weak:'dipol'}),
  H2O:mol('vann',true,[['O',0,-.3,-1],['H',...at(38,.95).map((v,i)=>v-(i?.3:0)),1],['H',...at(142,.95).map((v,i)=>v-(i?.3:0)),1]],[[0,1,1],[0,2,1]],{weak:'hydrogen'}),
  NH3:mol('ammoniakk',true,[['N',0,-.3,-1],['H',.93,.12,1],['H',-.93,.12,1],['H',.1,.72,1]],[[0,1,1],[0,2,1],[0,3,1]],{weak:'hydrogen'}),
  SO2:mol('svoveldioksid',true,[['S',0,-.35,1],['O',1.05,.35,-1],['O',-1.05,.35,-1]],[[0,1,2],[0,2,2]],{weak:'dipol'}),
  CO2:mol('karbondioksid',false,[['C',0,0,1],['O',1.12,0,-1],['O',-1.12,0,-1]],[[0,1,2],[0,2,2]],{weak:'ingen'}),
  CO:mol('karbonmonoksid',true,[['C',-.54,0],['O',.54,0]],[[0,1,3]]),
  CH4:mol('metan',false,[['C',0,0],['H',0,-1],['H',-.95,.36],['H',.95,.36],['H',.1,.86]],[[0,1,1],[0,2,1],[0,3,1],[0,4,1]],{weak:'ingen'}),
};
// Straight-chain structures drawn as in the textbook: the carbon chain in a row with hydrogen above and below.
export function chain(n,{order=1,at:where=0,end=null}={}) {
  const atoms=[],bonds=[],free=[];
  for (let i=0;i<n;i++) {atoms.push(['C',i*1.15,0]);free.push(4);if (i) {const o=i-1===where?order:1;bonds.push([i-1,i,o]);free[i]-=o;free[i-1]-=o;}}
  const hang=(i,dx,dy)=>{atoms.push(['H',i*1.15+dx,dy]);bonds.push([i,atoms.length-1,1]);free[i]--;};
  if (end==='OH') {atoms.push(['O',n*1.15,0]);bonds.push([n-1,atoms.length-1,1]);free[n-1]--;atoms.push(['H',n*1.15+.85,0]);bonds.push([atoms.length-2,atoms.length-1,1]);}
  if (end==='COOH') {const o=atoms.length;atoms.push(['O',(n-1)*1.15+.62,-.92]);bonds.push([n-1,o,2]);atoms.push(['O',(n-1)*1.15+.62,.92]);bonds.push([n-1,o+1,1]);atoms.push(['H',(n-1)*1.15+1.42,.92]);bonds.push([o+1,o+2,1]);free[n-1]-=3;}
  for (let i=0;i<n;i++) {const spots=[[0,-1],[0,1]];if (i===0) spots.push([-1,0]);if (i===n-1&&!end) spots.push([1,0]);if (n===1&&end==='COOH') spots.sort((a,b)=>a[0]-b[0]);if (free[i]===1&&(i===0||i===n-1)&&!end||(end&&i===0&&free[i]===1)) spots.sort((a,b)=>Math.abs(b[0])-Math.abs(a[0]));for (const [dx,dy] of spots) if (free[i]>0) hang(i,dx,dy);}
  const xs=atoms.map(a=>a[1]),mid=(Math.min(...xs)+Math.max(...xs))/2;for (const a of atoms) a[1]-=mid;
  return {atoms,bonds};
}
const stems=['','met','et','prop','but','pent','heks'];
const cap=t=>t[0].toUpperCase()+t.slice(1);
export const alkane=n=>({name:cap(stems[n]+'an'),kind:'Alkan',formula:'C'+(n>1?n:'')+'H'+(2*n+2),n,...chain(n)});
export const alkene=n=>({name:cap(stems[n]+'en'),kind:'Alken',formula:'C'+n+'H'+2*n,n,...chain(n,{order:2})});
export const alkyne=n=>({name:cap(stems[n]+'yn'),kind:'Alkyn',formula:'C'+n+'H'+(2*n-2),n,...chain(n,{order:3})});
export const alcohol=n=>({name:cap(stems[n]+'anol'),kind:'Alkohol',formula:(n>1?'C'+n:'C')+'H'+(2*n+1)+'OH',n,...chain(n,{end:'OH'})});
export const acid=n=>({name:cap(stems[n]+'ansyre'),kind:'Karboksylsyre',formula:n===1?'HCOOH':n===2?'CH3COOH':'C'+(n-1)+'H'+(2*n-1)+'COOH',n,...chain(n,{end:'COOH'})});

// Atoms of each element in a formula such as «Al2(CO3)3».
export function atomsIn(formula) {
  const total={};let i=0;
  const read=()=>{const own={};while (i<formula.length&&formula[i]!==')') {
      if (formula[i]==='(') {i++;const inner=read();i++;const n=number();for (const [k,v] of Object.entries(inner)) own[k]=(own[k]||0)+v*n;continue;}
      const m=/^[A-Z][a-z]?/.exec(formula.slice(i));if (!m) throw new Error('Unreadable formula '+formula);i+=m[0].length;own[m[0]]=(own[m[0]]||0)+number();}return own;};
  const number=()=>{const m=/^\d+/.exec(formula.slice(i));if (!m) return 1;i+=m[0].length;return +m[0];};
  Object.assign(total,read());return total;
}
export function tally(side) {const out={};for (const [f,n] of side) for (const [k,v] of Object.entries(atomsIn(f))) out[k]=(out[k]||0)+v*n;return out;}
export const balanced=(left,right)=>{const a=tally(left),b=tally(right);return Object.keys({...a,...b}).every(k=>a[k]===b[k]);};
export const term=([f,n])=>(n>1?n:'')+chem(f);
export const equation=(left,right)=>left.map(term).join(' + ')+' → '+right.map(term).join(' + ');
