// Strong bonds, polarity and weak bonds, asked with pictures, sorting and small builds.
import {by,molecules,pick,some,shuffled,lower,count,chem} from '../data.js?v=20261231-kj2';
import {atom,ball,svg,text,molecule,structure,lattice,metal,crowd,table,atomSize} from '../figures.js?v=20261231-kj2';

const types=['Ionebinding','Polar elektronparbinding','Upolar elektronparbinding','Metallbinding'],letterOf={i:0,p:1,u:2,m:3};
const samples={i:['NaCl','MgO','CaF2','KBr','Al2O3','LiF','Na2O','CaCl2'],p:['H2O','HCl','NH3','CO2','HF','SO2','HBr'],u:['O2','N2','Cl2','H2','F2','Br2'],m:['Cu','Fe','Al','Na','Mg','Ag','Zn','Au']};
const whyType={i:'Metall og ikke-metall: ioner med motsatt ladning.',p:'To ulike ikke-metaller: elektronparet deles ulikt.',u:'To like atomer: elektronparet deles likt.',m:'Bare metallatomer: frie elektroner holder metallionene sammen.'};
const sort={id:'bond-sort',look:'sort',weight:1.4,make() {
  const g=some(['i','p','u','m'],3),chips=g.flatMap(k=>some(samples[k],2).map(f=>({text:f,to:k})));
  return {form:'place',cls:'is-names',q:'Hva slags sterk binding finner vi i stoffene?',key:chips.map(c=>c.text).sort().join(),chips,places:['i','p','u','m'].filter(k=>g.includes(k)).map(k=>({id:k,title:types[letterOf[k]]})),e:g.map(k=>whyType[k]).join(' ')};
}};
const pictures={
  i:()=>lattice({rows:4,cols:5,label:'Store og små kuler med pluss og minus annenhver gang i et regelmessig mønster'}),
  m:()=>metal({rows:3,cols:5,label:'Like kuler med pluss i et regelmessig mønster, med små løse elektroner mellom'}),
  u:()=>crowd(shuffled(['Cl2','O2','N2']).slice(0,1).flatMap(f=>[[molecules[f],-78,-52,42,.5],[molecules[f],62,-40,42,-.8],[molecules[f],-38,46,42,-.2],[molecules[f],84,52,42,1.1]]),{w:300,h:220,label:'Fire molekyler med to like atomer'}),
  p:()=>crowd([['H2O',-84,-44,.3],['H2O',44,-56,-.7],['H2O',-28,44,2.6],['H2O',92,46,.9]].map(([f,x,y,t])=>[molecules[f],x,y,46,t]),{w:300,h:220,label:'Fire vannmolekyler'}),
};
const figure={id:'bond-figure',look:'balls',weight:1.1,quiz:true,make() {
  const k=pick(['i','p','u','m']);return {form:'choice',q:k==='p'||k==='u'?'Hva slags binding holder sammen atomene i hvert molekyl?':'Hva slags binding holder stoffet på figuren sammen?',key:k+Math.random().toFixed(1),figure:pictures[k](),options:types,keep:true,a:types[letterOf[k]],e:whyType[k]};
}};
// The property has to be linked to the kind of bond before the figure can be chosen.
const asks=[['Hvilket stoff leder strøm i fast form?','m','Stoffet har metallbinding. Elektronene er frie og kan flytte seg.'],['Hvilket stoff leder strøm når det er smeltet, men ikke i fast form?','i','Stoffet har ionebinding. Ionene sitter fast i krystallen, men kan flytte seg når den smelter.'],['Hvilket stoff er mest sannsynlig en gass ved romtemperatur?','u','Det er bare svake krefter mellom molekylene, så de skilles lett fra hverandre.'],['Hvilket stoff kan bøyes og formes uten å sprekke?','m','Stoffet har metallbinding. De frie elektronene holder metallionene sammen også når lagene glir.'],['Hvilket stoff er dannet av et metall og et ikke-metall?','i','Metallet har gitt elektroner til ikke-metallet. Da får vi ioner med motsatt ladning.'],['I hvilket stoff deler atomene elektroner to og to?','u','I molekylene deler atomene elektronpar.']];
const which={id:'bond-which',look:'pictures',quiz:true,make() {
  const [q,k,e]=pick(asks);
  return {form:'choice',q,key:q,picks:'is-big',options:['i','m','u'].map(x=>({v:x,html:pictures[x](),label:{i:'Plussioner og minusioner annenhver gang',m:'Metallioner med løse elektroner mellom',u:'Molekyler med to like atomer'}[x]})),a:k,e};
}};
const cells={id:'bond-cells',look:'table',weight:1.2,quiz:true,make() {
  const metals=['Li','Na','K','Mg','Ca'],others=['F','Cl','O','S','Br'],twins=['N','O','F','Cl','Br'],mixed=[['C','O'],['N','O'],['S','O'],['P','Cl'],['C','F'],['C','Cl']],k=pick(['i','i','p','p','u','m','m']);
  const list=k==='i'?[pick(metals),pick(others)]:k==='p'?pick(mixed):k==='u'?[pick(twins)]:[pick(['Na','Mg','K','Ca','Al','Fe','Cu','Ag','Zn'])],name=s=>by[s]?.n||({Fe:'Jern',Cu:'Kobber',Ag:'Sølv',Zn:'Sink'})[s];
  return {form:'choice',q:list.length>1?'Atomene i de to markerte rutene danner en forbindelse. Hvilken binding?':'Hvilken binding får vi mellom atomer fra den markerte ruten?',key:list.join(),figure:table({mark:Object.fromEntries(list.map(s=>[s,{cls:'is-mark'}]))}),options:types,keep:true,a:types[letterOf[k]],e:`${list.map((s,i)=>i?lower(name(s)):name(s)).join(' og ')}. ${whyType[k]}`,after:root=>list.forEach(s=>{root.querySelector(`[data-el="${s}"]`).textContent=s;})};
}};
const conduct={id:'bond-conduct',look:'sort',make() {
  const yes=['Fast kobber','Fast jern','Smeltet salt','Salt løst i vann','Fast aluminium'],no=['Fast salt','Fast sukker','Rent, fast NaCl'],a=some(yes,3),b=[pick(['Fast salt','Fast NaCl']),pick(['Fast sukker','Fast is'])];
  return {form:'place',q:'Leder stoffet strøm?',key:[...a,...b].sort().join(),chips:[...a.map(t=>({text:t,to:'ja'})),...b.map(t=>({text:t,to:'nei'}))],places:[{id:'ja',title:'Leder strøm'},{id:'nei',title:'Leder ikke'}],e:'Strøm trenger ladninger som kan flytte seg: frie elektroner i metaller, eller ioner som er løst eller smeltet. I fast salt sitter ionene fast.'};
}};
// X and Y stand for two atoms. Where the shared pair lies tells which one is most electronegative.
const pull2=where=>{const x=where*30;return svg(300,160,ball('plain',-62,0,54)+ball('plain',62,0,54)+text('X',-76,0,30,'class="kx-onball"')+text('Y',76,0,30,'class="kx-onball"')+ball('electron',x,-11,8.5)+ball('electron',x,11,8.5),{label:`Atom X og atom Y deler et elektronpar som ligger ${where?`nærmest ${where<0?'X':'Y'}`:'midt mellom dem'}`});};
const skewed=[['Cl','H'],['F','H'],['Br','H'],['O','H'],['N','H'],['F','Cl'],['O','C'],['F','C'],['Cl','C'],['O','S'],['N','C'],['Cl','Br']];
const pairPlace={id:'bond-pair',look:'balls',quiz:true,make() {
  const even=Math.random()<.25,left=Math.random()<.5,[hi,lo]=pick(skewed),say=(x,y)=>`X er ${x} og Y er ${y}`,near=left?say(hi,lo):say(lo,hi),far=left?say(lo,hi):say(hi,lo),other=pick(skewed.filter(p=>p[0]!==hi&&p[1]!==lo)),turned=left?say(other[1],other[0]):say(other[0],other[1]),twin=pick(['H','O','N','F','Cl'].filter(s=>s!==hi||!even));
  const right=even?say(twin,twin):near;
  return {form:'choice',q:'Figuren viser hvor det delte elektronparet ligger. Hvilke atomer kan X og Y være?',key:right+left,figure:pull2(even?0:left?-1:1),options:even?[right,near,far,turned]:[right,far,turned,say(hi,hi)],a:right,cls:'is-two',e:even?'To like atomer trekker like sterkt på elektronparet. Bindingen er upolar.':`${by[hi].n} er mer elektronegativt enn ${lower(by[lo].n)} og trekker elektronparet til seg. Bindingen er polar.`};
}};
// Bonds from one group or one period, so that the trend decides.
const skewLists=[['H–H','H–I','H–Br','H–Cl','H–F'],['H–H','C–H','N–H','O–H','F–H']];
const skew={id:'bond-skew',look:'row',weight:1.1,make() {
  const all=pick(skewLists),three=some(all,3).sort((a,b)=>all.indexOf(a)-all.indexOf(b)),en=t=>{const [a,b]=t.split('–').map(s=>by[s].en);return Math.abs(a-b).toFixed(1).replace('.',',');};
  return {form:'place',look:'row',cls:'is-names',q:'Ranger bindingene etter hvor ulikt elektronparet er delt.',key:three.join(),chips:three.map(t=>({text:t,to:t})),places:three.map((t,i)=>({id:t,name:'plass '+(i+1)})),ends:['likest','mest ulikt'],e:`Jo større forskjell i elektronegativitet, desto mer ulikt deles elektronparet. ${three.map(t=>`${t}: ${en(t)}`).join('. ')}.`};
}};

// Draw the bonds: every pair of atoms can hold one, two or three shared pairs.
const L=(atoms,links,want)=>({atoms,links,want});
const lewis={
  H2:L([['H',-60,0],['H',60,0]],[[0,1]],[1]),F2:L([['F',-60,0],['F',60,0]],[[0,1]],[1]),Cl2:L([['Cl',-60,0],['Cl',60,0]],[[0,1]],[1]),O2:L([['O',-60,0],['O',60,0]],[[0,1]],[2]),N2:L([['N',-60,0],['N',60,0]],[[0,1]],[3]),
  HCl:L([['H',-60,0],['Cl',60,0]],[[0,1]],[1]),H2O:L([['H',-108,0],['O',0,0],['H',108,0]],[[0,1],[1,2]],[1,1]),CO2:L([['O',-108,0],['C',0,0],['O',108,0]],[[0,1],[1,2]],[2,2]),
  NH3:L([['H',-108,0],['N',0,0],['H',108,0],['H',0,104]],[[0,1],[1,2],[1,3]],[1,1,1]),CH4:L([['H',-108,0],['C',0,0],['H',108,0],['H',0,-104],['H',0,104]],[[0,1],[1,2],[1,3],[1,4]],[1,1,1,1]),
  C2H2:L([['H',-170,0],['C',-58,0],['C',58,0],['H',170,0]],[[0,1],[1,2],[2,3]],[1,3,1]),HCN:L([['H',-116,0],['C',-4,0],['N',112,0]],[[0,1],[1,2]],[1,3]),
};
const outerOf=s=>s==='H'?1:by[s].outer,room=s=>s==='H'?2:8;
const draw={id:'molecule-draw',look:'build',weight:1.8,make() {
  const f=pick(Object.keys(lewis)),m=lewis[f],xs=m.atoms.map(a=>a[1]),ys=m.atoms.map(a=>a[2]),w=Math.max(...xs)-Math.min(...xs)+110,h=Math.max(...ys)-Math.min(...ys)+110;
  return {form:'custom',q:`Klikk mellom atomene i ${chem(f)} og lag bindinger til alle atomene har fullt ytterste skall.`,key:f,cls:'kx-lewis',e:[...new Set(m.links.map(([a,b],i)=>`${[m.atoms[a][0],m.atoms[b][0]].sort((x,y)=>(x==='H')-(y==='H')||(y==='C')-(x==='C')).join(' og ')} deler ${m.want[i]===1?'ett':count(m.want[i])} elektronpar.`))].join(' ')+(m.atoms.some(a=>a[0]==='H')?' Hydrogen trenger to elektroner'+(f==='H2'?'.':', de andre åtte.'):' Da har begge åtte elektroner i ytterste skall.').replace('begge',m.atoms.length>2?'alle':'begge'),
    mount(kit) {
      const now=m.links.map(()=>0);kit.answer.innerHTML='<div class="kx-board"></div>';const board=kit.answer.firstChild,shared=i=>m.links.reduce((n,[a,b],k)=>n+(a===i||b===i?now[k]:0),0),has=i=>Math.max(0,outerOf(m.atoms[i][0])-shared(i))+2*shared(i);
      const paint=()=>{let body='';
        m.links.forEach(([a,b],k)=>{const [,x1,y1]=m.atoms[a],[,x2,y2]=m.atoms[b],l=Math.hypot(x2-x1,y2-y1),ux=(x2-x1)/l,uy=(y2-y1)/l,mx=(x1+x2)/2,my=(y1+y2)/2,n=now[k];
          let lines='';for (let j=0;j<n;j++) {const o=(j-(n-1)/2)*11;lines+=`<line class="kx-pairline" x1="${mx-ux*26-uy*o}" y1="${my-uy*26+ux*o}" x2="${mx+ux*26-uy*o}" y2="${my+uy*26+ux*o}"/>`;}
          body+=`<g class="kx-link" data-k="${k}" tabindex="0" role="button" aria-label="Binding mellom ${m.atoms[a][0]} og ${m.atoms[b][0]}: ${n}"><rect x="${mx-19}" y="${my-19}" width="38" height="38" rx="11" transform="${uy?`rotate(90 ${mx} ${my})`:''}"/>${lines||text('+',mx,my,22,'class="kx-plus"')}</g>`;});
        m.atoms.forEach(([s,x,y],i)=>{const lone=Math.max(0,outerOf(s)-shared(i)),need=outerOf(s)>4?Math.max(0,room(s)-outerOf(s)-shared(i)):Math.max(0,(s==='H'?1:4)-shared(i)),single=Math.min(lone,need),dots=[];
          const taken=m.links.flatMap(([a,b])=>a===i?[m.atoms[b]]:b===i?[m.atoms[a]]:[]).map(([,X,Y])=>Math.round(Math.atan2(Y-y,X-x)/Math.PI*2)),free=[-1,1,0,2,-2].filter(q=>!taken.includes(q)&&!taken.includes(q===2?-2:q===-2?2:q)).filter((q,j,l)=>!(q===-2&&l.includes(2))),spots=[...free,...taken];
          // Pairs sit on the free sides. Single electrons point at the neighbours they can be shared with.
          const put=(q,k,n,gap,one)=>{const t=q*Math.PI/2+(k-(n-1)/2)*gap;dots.push([x+Math.cos(t)*31,y+Math.sin(t)*31,one?1:2]);},loose=taken.filter(q=>{const k=m.links.findIndex(([a,b])=>(a===i||b===i)&&Math.round(Math.atan2(m.atoms[a===i?b:a][2]-y,m.atoms[a===i?b:a][1]-x)/Math.PI*2)===q);return !now[k];}),toward=loose.length?loose:taken;
          for (let k=0,pairs=(lone-single)/2;k<pairs;k++) for (let j=0;j<2;j++) put(spots[k%spots.length],j,2,.48);
          for (let k=0;k<single;k++) {const q=toward[k%toward.length],n=Math.ceil((single-k%toward.length)/toward.length);put(q,Math.floor(k/toward.length),n,.62,true);}
          body+=`<g class="kx-lewisatom"><circle cx="${x}" cy="${y}" r="20"/>${text(s,x,y,24)}${dots.map(([X,Y,two])=>`<circle class="kx-dot ${two===1?'is-single':''}" cx="${X}" cy="${Y}" r="4.4"/>`).join('')}</g>`;});
        board.innerHTML=svg(w,h,body,{label:`${f} som prikker og streker`,box:`${Math.min(...xs)-55} ${Math.min(...ys)-55} ${w} ${h}`});
        board.querySelectorAll('.kx-link').forEach(g=>{const go=()=>{if (kit.over) return;const k=+g.dataset.k;now[k]=(now[k]+1)%4;paint();board.querySelector(`[data-k="${k}"]`).focus({preventScroll:true});};g.onclick=go;g.onkeydown=e=>{if (e.key==='Enter'||e.key===' ') {e.preventDefault();go();}};});kit.refresh?.();};
      paint();return {ready:()=>now.some(n=>n),check() {const ok=now.every((n,i)=>n===m.want[i]),i=m.atoms.findIndex(([s],k)=>has(k)!==room(s));return {ok,message:i<0?'Tell elektronene rundt hvert atom en gang til.':`${by[m.atoms[i][0]].n} har ${has(i)} elektroner rundt seg og skal ha ${room(m.atoms[i][0])}.`};},solve() {m.want.forEach((n,i)=>now[i]=n);paint();}};
    }};
}};
const row=(atoms,orders)=>({atoms:atoms.map((s,i)=>[s,(i-(atoms.length-1)/2)*1.15,0]),bonds:orders.map((o,i)=>[i,i+1,o])});
const versions={CO2:[['O','C','O'],[2,2],[[1,1],[3,1],[2,1]]],N2:[['N','N'],[3],[[1],[2]]],O2:[['O','O'],[2],[[1],[3]]],HCN:[['H','C','N'],[1,3],[[1,2],[1,1],[2,2]]],C2H2:[['H','C','C','H'],[1,3,1],[[1,1,1],[1,2,1],[2,2,2]]],H2O:[['H','O','H'],[1,1],[[2,1],[2,2]]]};
const right={id:'molecule-right',look:'pictures',weight:1.2,make() {
  const f=pick(Object.keys(versions)),[a,good,bad]=versions[f],show=o=>structure(row(a,o),{scale:52,label:a.map((s,i)=>s+(o[i]?['','–','=','≡'][o[i]]:'')).join('')});
  return {form:'choice',q:`Hvilken strukturformel er riktig for ${chem(f)}?`,key:f,picks:'is-structures',options:[good,...bad].map(o=>({v:o.join(),html:show(o),label:a.map((s,i)=>s+(o[i]?['','–','=','≡'][o[i]]:'')).join('')})),a:good.join(),e:'Karbon danner fire bindinger, nitrogen tre, oksygen to og hydrogen én.'};
}};
// The number of shared pairs follows from how many electrons each atom lacks.
const sharedPairs={1:['H2','F2','Cl2','HCl','HF','HBr'],2:['O2','H2O'],3:['N2','NH3'],4:['CO2','CH4']};
const tallyPairs={id:'molecule-shared',look:'sort',weight:1.3,make() {
  const list=[1,2,3,4].flatMap(n=>some(sharedPairs[n],n<3?pick([1,2]):pick([1,1,2])).map(f=>({text:f,to:String(n)})));if (list.length<5||list.length>7) return this.make();
  return {form:'place',cls:'is-names',q:'Hvor mange elektronpar deles til sammen i molekylet?',key:list.map(c=>c.text).sort().join(),chips:list,places:[1,2,3,4].map(n=>({id:String(n),title:String(n)})),e:'Hydrogen mangler ett elektron, oksygen to, nitrogen tre og karbon fire. Så mange elektronpar deler hvert atom.'};
}};
const simplest=[['C','H','CH4',['CH','CH2','CH3']],['N','H','NH3',['NH','NH2','NH4']],['O','H','H2O',['HO','HO2','H3O']],['S','H','H2S',['HS','HS2','H3S']],['P','H','PH3',['PH','PH2','PH5']],['Si','H','SiH4',['SiH','SiH2','SiH3']],['C','Cl','CCl4',['CCl','CCl2','CCl3']],['N','Cl','NCl3',['NCl','NCl2','NCl5']],['P','Cl','PCl3',['PCl','PCl2','P3Cl']],['C','F','CF4',['CF','CF2','CF3']],['O','F','OF2',['OF','O2F','OF3']],['N','F','NF3',['NF','NF2','N3F']],['C','O','CO2',['C2O','CO4','CO3']]];
const plainest={id:'molecule-formula',look:'text',weight:1.2,quiz:true,make() {
  const [a,b,f,wrong]=pick(simplest),lack=s=>s==='H'?1:8-by[s].outer;
  return {form:'choice',q:`Hvilken formel har det enkleste molekylet av ${lower(by[a].n)} og ${lower(by[b].n)} når alle atomene får fullt ytterste skall?`,key:f,options:[f,...wrong],a:f,e:`${by[a].n} mangler ${count(lack(a))} ${lack(a)===1?'elektron':'elektroner'}, og ${lower(by[b].n)} mangler ${count(lack(b))}. Det går opp i ${chem(f)}.`};
}};

const small=['HCl','HBr','HF','H2O','NH3','SO2','O2','N2','Cl2','CO2','CH4'],isPolar=f=>molecules[f].polar;
const whyPolar=f=>({CO2:'CO₂ er rett. De to polare bindingene trekker like mye hver sin vei.',CH4:'CH₄ er helt symmetrisk, så ingen side blir mer negativ.',H2O:'H₂O er vinklet, og oksygen trekker elektronene til seg. Oksygensiden blir negativ.',NH3:'Nitrogen trekker elektronene til seg, og H-atomene sitter på samme side.',SO2:'SO₂ er vinklet, så oksygensiden blir negativ.'})[f]||(isPolar(f)?`${chem(f)} er polart: ${lower(by[f.slice(1)].n)} trekker elektronparet til seg.`:`${chem(f)} har to like atomer, som trekker like sterkt.`);
const polarSort={id:'polar-sort',look:'sort',weight:1,make() {
  const a=some(small.filter(isPolar),3),b=some(small.filter(f=>!isPolar(f)),3);
  return {form:'place',cls:'is-models',q:'Er molekylene polare eller upolare?',key:[...a,...b].sort().join(),chips:[...a,...b].map(f=>({html:molecule(molecules[f],{scale:26,pad:3})+`<span>${chem(f)}</span>`,label:molecules[f].name,to:isPolar(f)?'p':'u'})),places:[{id:'p',title:'Polare'},{id:'u',title:'Upolare'}],e:[a[0],b[0],b[1]].map(whyPolar).join(' ')};
}};
const delta={id:'polar-delta',look:'build',weight:1.6,make() {
  const f=pick(['HCl','HF','HBr','H2O','NH3','SO2','O2','N2','Cl2']),m=molecules[f];
  return {form:'custom',q:`Klikk på atomene i ${chem(f)} og sett δ+ og δ− der det skal være.`,key:f,cls:'kx-deltas',e:whyPolar(f)+(isPolar(f)?'':' Ingen av atomene får delvis ladning.'),
    mount(kit) {
      const now=m.atoms.map(()=>0),goal=m.atoms.map(a=>m.polar?a[3]||0:0);let touched=false;kit.answer.innerHTML=`<div class="kx-board"></div>${`<button type="button" class="kx-big" data-none>Ingen delvise ladninger</button>`}`;const board=kit.answer.firstChild,none=kit.answer.querySelector('[data-none]');
      const paint=()=>{board.innerHTML=molecule({...m,atoms:m.atoms.map((a,i)=>[a[0],a[1],a[2],now[i]])},{scale:92,letters:true,delta:true,pad:34,label:`${m.name}: ${m.atoms.map((a,i)=>a[0]+' '+['uten','δ+','δ−'][now[i]<0?2:now[i]]).join(', ')}`});
        none.classList.toggle('is-on',touched&&now.every(n=>!n));board.querySelectorAll('.kx-ball').forEach(g=>{const i=+g.dataset.atom;g.setAttribute('tabindex','0');g.setAttribute('role','button');g.setAttribute('aria-label',`${by[m.atoms[i][0]]?.n||m.atoms[i][0]}: ${['uten ladning','delta pluss','delta minus'][now[i]<0?2:now[i]]}`);const go=()=>{if (kit.over) return;touched=true;now[i]=now[i]===0?1:now[i]===1?-1:0;paint();board.querySelector(`[data-atom="${i}"]`).focus({preventScroll:true});};g.onclick=go;g.onkeydown=e=>{if (e.key==='Enter'||e.key===' ') {e.preventDefault();go();}};});kit.refresh?.();};
      none.onclick=()=>{if (kit.over) return;touched=true;now.fill(0);paint();};paint();
      return {ready:()=>touched,check() {const ok=now.every((n,i)=>n===goal[i]);return {ok,message:m.polar?'Hvilket atom er mest elektronegativt? Det får δ−.':'Trekker atomene ulikt på elektronene her?'};},solve() {touched=false;goal.forEach((g,i)=>now[i]=g);paint();}};
    }};
}};
const find={id:'polar-find',look:'pictures',weight:1.2,quiz:true,make() {
  const want=Math.random()<.55,good=pick(small.filter(f=>isPolar(f)===want)),rest=some(small.filter(f=>isPolar(f)!==want),3);
  return {form:'choice',q:want?'Hvilket av molekylene er polart?':'Hvilket av molekylene er upolart?',key:[good,...rest].sort().join(),options:[good,...rest].map(f=>({v:f,html:molecule(molecules[f],{scale:44})+`<small>${chem(f)}</small>`,label:molecules[f].name})),a:good,e:whyPolar(good)};
}};
const pull=(f,dirs,label)=>molecule(molecules[f],{scale:62,letters:true,pad:26,label,marks:(at,s)=>molecules[f].bonds.map(([a,b],i)=>{const [,x1,y1]=at[a],[,x2,y2]=at[b],l=Math.hypot(x2-x1,y2-y1),ux=(x2-x1)/l,uy=(y2-y1)/l,nx=-uy,ny=ux,side=(ny<0||(ny===0&&nx<0)?1:-1)*(y1===y2?1:1),o=s*.62,cx=(x1+x2)/2+nx*o*side,cy=(y1+y2)/2+ny*o*side,d=dirs[i]*s*.42;return `<line class="kx-pull" x1="${cx-ux*d}" y1="${cy-uy*d}" x2="${cx+ux*d}" y2="${cy+uy*d}" marker-end="url(#kx-arrow)"/>`;}).join('')});
const arrows={id:'polar-arrows',look:'pictures',weight:.7,quiz:true,make() {
  const f=pick(['CO2','H2O','SO2']),out=f==='H2O'?-1:1,set=[[out,out,'a'],[-out,-out,'b'],[1,-1,'c']],says={a:'Pilene peker mot oksygen',b:'Pilene peker bort fra oksygen',c:'Pilene peker samme vei rundt molekylet'};
  return {form:'choice',q:`Hvilke piler viser hvordan elektronene trekkes i ${chem(f)}?`,key:f,picks:'is-big',options:set.map(([x,y,v])=>({v,html:pull(f,[x,y],says[v]),label:says[v]})),a:'a',e:`Oksygen er mest elektronegativt, så elektronene trekkes mot oksygen. ${whyPolar(f)}`};
}};

// One O–H bond points straight at the oxygen of the neighbour, as in ice and liquid water.
const waterRow=()=>{const M=molecules.H2O,S=64,A=[-84,-18],B=[88,24],spin=(x,y,t)=>[x*Math.cos(t)-y*Math.sin(t),x*Math.sin(t)+y*Math.cos(t)],place=(p,i,t)=>{const [,x,y]=M.atoms[i],[X,Y]=spin(x*S,y*S,t);return [p[0]+X,p[1]+Y];};
  let turn=0,best=9;for (let t=-3.1;t<3.1;t+=.01) {const o=place(A,0,t),h=place(A,1,t),q=place(B,0,.35),miss=Math.abs(Math.atan2(h[1]-o[1],h[0]-o[0])-Math.atan2(q[1]-o[1],q[0]-o[0]));if (miss<best) {best=miss;turn=t;}}
  const h=place(A,1,turn),o=place(B,0,.35),far=place(A,2,turn),near=place(A,0,turn),l=Math.hypot(o[0]-h[0],o[1]-h[1]),ux=(o[0]-h[0])/l,uy=(o[1]-h[1])/l,mol=(p,t)=>`<g transform="translate(${p})">${molecule(M,{scale:S,only:true,turn:t})}</g>`;
  const mid=[(far[0]+near[0])/2,(far[1]+near[1])/2],bond=[(h[0]+o[0])/2,(h[1]+o[1])/2],tag=(t,x,y,to)=>`<g class="kx-tag"><path d="M${x} ${y}L${to}"/><circle cx="${x}" cy="${y}" r="16"/>${text(t,x,y,18)}</g>`;
  return svg(350,240,mol(A,turn)+mol(B,.35)+`<line class="kx-hbond" x1="${h[0]+ux*22}" y1="${h[1]+uy*22}" x2="${o[0]-ux*26}" y2="${o[1]-uy*26}"/>`+tag('A',mid[0]-52,mid[1]+(mid[1]<A[1]?-16:16),mid)+tag('B',bond[0]+6,bond[1]-62,bond),{label:'To vannmolekyler. A peker på en binding mellom O og H inne i et molekyl. B peker på den stiplede bindingen mellom de to molekylene'});};
const point={id:'weak-point',look:'balls',weight:1.2,quiz:true,make() {
  const [q,a,e]=pick([['Hvilken binding er en hydrogenbinding?','B','Hydrogenbindingen virker mellom molekylene. O–H-bindingen inne i molekylet er en elektronparbinding.'],['Hvilken binding brytes når vann koker?','B','Molekylene skilles fra hverandre, men hvert vannmolekyl er fortsatt helt.'],['Hvilken binding er sterkest?','A','Elektronparbindingen inne i molekylet er mye sterkere enn hydrogenbindingen mellom molekylene.'],['Hvilken binding er en polar elektronparbinding?','A','O og H deler et elektronpar, og oksygen trekker sterkest.'],['Hvilken binding finnes ikke lenger når vannet har blitt damp?','B','I damp er molekylene langt fra hverandre. O–H-bindingene er fortsatt der.']]);
  return {form:'choice',q,key:q,figure:waterRow(),options:['A','B','Begge'],keep:true,a,e};
}};
const weakName={hydrogen:'Hydrogenbinding',dipol:'Dipolbinding',ingen:'Ingen av delene'};
const weakSort={id:'weak-sort',look:'sort',weight:1.4,make() {
  const of=k=>Object.keys(molecules).filter(f=>molecules[f].weak===k),list=[...some(of('hydrogen'),2),...some(of('dipol'),2),...some(of('ingen'),2)];
  return {form:'place',cls:'is-models',q:'Hvilken svak binding er viktigst mellom molekylene?',key:[...list].sort().join(),chips:list.map(f=>({html:molecule(molecules[f],{scale:26,pad:3})+`<span>${chem(f)}</span>`,label:molecules[f].name,to:molecules[f].weak})),places:['hydrogen','dipol','ingen'].map(k=>({id:k,title:weakName[k]})),e:'Hydrogenbinding krever H bundet til N, O eller F. Andre polare molekyler har dipolbindinger. Upolare molekyler har ingen av delene.'};
}};
// Two molecules side by side with a dotted line from one chosen atom to another.
function meeting(f,i,k,label) {
  const m=molecules[f],s=46,hydrogens=m.atoms.map((a,n)=>n).filter(n=>m.atoms[n][0]==='H'),place=(n,side)=>{const [el,x,y]=m.atoms[n],heavy=m.atoms[0],mean=a=>hydrogens.reduce((t,h)=>t+m.atoms[h][a],0)/hydrogens.length,[dx,dy]=el==='H'?[x-heavy[1],y-heavy[2]]:[x-mean(1),y-mean(2)],turn=(side<0?0:Math.PI)-Math.atan2(dy,dx),r=atomSize(el)*s,X=(x*Math.cos(turn)-y*Math.sin(turn))*s,Y=(x*Math.sin(turn)+y*Math.cos(turn))*s,edge=side*24;return `<g transform="translate(${(edge+side*r-X).toFixed(1)} ${(-Y).toFixed(1)})">${molecule(m,{scale:s,only:true,turn,letters:true})}</g>`;};
  return svg(300,150,`${place(i,-1)}${place(k,1)}<line class="kx-hbond" x1="-20" y1="0" x2="20" y2="0"/>`,{label});
}
const bridge={id:'weak-bridge',look:'pictures',weight:1.1,quiz:true,make() {
  const [f,name]=pick([['H2O','vannmolekyler'],['NH3','ammoniakkmolekyler'],['HF','hydrogenfluoridmolekyler']]),x=molecules[f].atoms[0][0],flip=Math.random()<.5;
  return {form:'choice',q:`Hvilken stiplet linje viser en hydrogenbinding mellom to ${name}?`,key:f+flip,picks:'is-big is-flat',options:[{v:'ok',html:flip?meeting(f,0,1,`Fra ${x} til H`):meeting(f,1,0,`Fra H til ${x}`),label:`Mellom H og ${x}`},{v:'hh',html:meeting(f,1,1,'Fra H til H'),label:'Mellom H og H'},{v:'xx',html:meeting(f,0,0,`Fra ${x} til ${x}`),label:`Mellom ${x} og ${x}`}],a:'ok',e:`H er delvis positivt og trekkes mot det delvis negative ${x}-atomet i nabomolekylet.`};
}};
// Similar small molecules: the kind of weak bond decides the order.
const levels=[['CH4','N2','O2','H2','F2'],['HCl','HBr'],['H2O','NH3','HF']];
const boil={id:'weak-boil',look:'row',weight:1.2,make() {
  const three=levels.map(l=>pick(l));
  return {form:'place',look:'row',cls:'is-names',q:'Ranger stoffene etter kokepunkt.',key:three.join(),chips:three.map(f=>({text:f,to:f})),places:three.map((f,i)=>({id:f,name:'plass '+(i+1)})),ends:['lavest','høyest'],e:`${chem(three[0])} er upolart. ${chem(three[1])} har dipolbindinger. ${chem(three[2])} har hydrogenbindinger, som er sterkest, så det trengs mest energi for å skille molekylene.`};
}};
const partner={id:'weak-partner',look:'ticks',make() {
  const good=some(['N','O','F'],pick([2,3])),bad=some(['C','Cl','S','Br','Na','P'],5-good.length);
  return {form:'multi',q:'Et molekyl kan danne hydrogenbindinger når H er bundet til bestemte grunnstoffer. Hvilke av disse?',key:[...good,...bad].sort().join(),options:[...good.map(s=>({html:`<b class="kx-symbol">${s}</b>`,ok:true})),...bad.map(s=>({html:`<b class="kx-symbol">${s}</b>`,ok:false}))],e:'N, O og F er små og svært elektronegative. Da blir H tydelig positiv og kan binde seg til nabomolekylet.'};
}};

export const binding={general:[sort,figure,which,cells,conduct,pairPlace,skew],molecules:[draw,right,tallyPairs,plainest]};
export const polar={polarity:[polarSort,delta,find,arrows],weak:[point,weakSort,bridge,boil,partner]};
