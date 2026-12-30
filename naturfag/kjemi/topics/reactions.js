// Solubility, balancing and burning: small particle pictures, sorting and quick checks of equations.
import {by,molecules,chain,chem,equation,term,tally,balanced,atomsIn,pick,some,shuffled,lower,count,salt} from '../data.js?v=20261230-kj1';
import {ball,text,svg,molecule,structure,lattice,glass,hydrated,bag} from '../figures.js?v=20261230-kj1';

// Like dissolves like
const pairs={ja:[['Vann','etanol'],['Vann','aceton'],['Heksan','oktan'],['Matolje','heksan'],['Heksan','parafinolje']],nei:[['Vann','matolje'],['Vann','heksan'],['Vann','oktan'],['Vann','parafinolje']]};
const one=()=>glass([['mixed',1]]),twoLayers=()=>glass([['oil',.42],['water',.58]]);
const layers={id:'like-layers',look:'sort',weight:1.4,make() {
  const a=some(pairs.ja,2),b=some(pairs.nei,2);
  return {form:'place',cls:'is-glasses',q:'Væskene blandes og får stå. Hvilket glass passer?',key:[...a,...b].map(p=>p.join('+')).sort().join(),chips:[...a.map(p=>({text:p.join(' + '),to:'ja'})),...b.map(p=>({text:p.join(' + '),to:'nei'}))],places:[{id:'ja',name:'ett lag',html:one()},{id:'nei',name:'to lag',html:twoLayers()}],e:'Vann, etanol og aceton er polare. Matolje, heksan, oktan og parafinolje er upolare. Likt løser likt.'};
}};
const goes=[['Natriumklorid','vann'],['Kaliumbromid','vann'],['Etanol','vann'],['Aceton','vann'],['Ammoniakk','vann'],['Hydrogenklorid','vann'],['Matolje','heksan'],['Oktan','heksan'],['Parafinolje','heksan']];
const solvent={id:'like-solvent',look:'sort',make() {
  const a=some(goes.filter(g=>g[1]==='vann'),3),b=some(goes.filter(g=>g[1]==='heksan'),2);
  return {form:'place',q:'Hva løser stoffet best: polart vann eller upolar heksan?',key:[...a,...b].map(g=>g[0]).sort().join(),chips:[...a,...b].map(([t,to])=>({text:t,to})),places:[{id:'vann',title:'Vann'},{id:'heksan',title:'Heksan'}],e:'Ioner og polare molekyler løses best i vann. Upolare molekyler løses best i heksan.'};
}};
const spin=n=>Array.from({length:n},()=>pick(['O','H']));
const ionsInWater=[['Na⁺',1],['Cl⁻',-1],['K⁺',1],['Br⁻',-1],['Mg²⁺',2],['F⁻',-1]];
const around={id:'like-around',look:'pictures',weight:1.2,quiz:true,make() {
  const [name,q]=pick(ionsInWater),right=q>0?'O':'H',wrong=q>0?'H':'O',mixed=['O','H','O','H','O','H'],says={O:'Oksygen inn mot ionet',H:'Hydrogen inn mot ionet',m:'Annenhver'};
  return {form:'choice',q:`Hvordan legger vannmolekylene seg rundt ${name}?`,key:name,picks:'is-round',options:[[right,Array(6).fill(right)],[wrong,Array(6).fill(wrong)],['m',mixed]].map(([v,list])=>({v,html:hydrated(q,list,{name,label:says[v]}),label:says[v]})),a:right,e:q>0?'Oksygensiden av vannmolekylet er delvis negativ og trekkes mot det positive ionet.':'Hydrogensiden av vannmolekylet er delvis positiv og trekkes mot det negative ionet.'};
}};
const rotate={id:'like-rotate',look:'build',weight:1.4,make() {
  const [name,q]=pick(ionsInWater),goal=q>0?'O':'H';let start=spin(6);while (start.filter(x=>x===goal).length>3||start.every(x=>x!==goal)) start=spin(6);
  return {form:'custom',q:`Klikk på vannmolekylene og snu dem riktig vei mot ${name}.`,key:name,figure:'<div data-model></div>',cls:'kx-turning',e:q>0?'Oksygen er delvis negativt og vender mot det positive ionet.':'Hydrogen er delvis positivt og vender mot det negative ionet.',
    mount(kit) {
      const now=[...start],host=kit.root.querySelector('[data-model]');let moved=false;host.innerHTML=hydrated(q,now,{name,scale:36,reach:84,label:`Seks vannmolekyler rundt ${name}`});
      const base=[...host.querySelectorAll('.kx-water')].map(w=>parseFloat(/rotate\(([-\d.]+)/.exec(w.lastElementChild.getAttribute('style'))[1])),turns=now.map(()=>0);
      const set=i=>{const w=host.querySelector(`[data-i="${i}"]`);w.lastElementChild.style.transform=`rotate(${base[i]+180*turns[i]}deg)`;w.setAttribute('aria-label',`Vannmolekyl ${i+1}: ${now[i]==='O'?'oksygen':'hydrogen'} inn mot ionet`);},flip=i=>{now[i]=now[i]==='O'?'H':'O';turns[i]++;set(i);};
      host.querySelectorAll('.kx-water').forEach((w,i)=>{w.setAttribute('tabindex','0');w.setAttribute('role','button');set(i);w.onclick=()=>{if (kit.over) return;moved=true;flip(i);kit.refresh();};w.onkeydown=e=>{if (e.key==='Enter'||e.key===' ') {e.preventDefault();w.onclick();}};});
      return {ready:()=>moved,check() {const bad=now.filter(x=>x!==goal).length;return {ok:!bad,message:bad===6?'Alle vender feil vei. Hvilken side av vannmolekylet er delvis negativ?':`${bad===1?'Ett molekyl vender':count(bad)[0].toUpperCase()+count(bad).slice(1)+' molekyler vender'} fortsatt feil vei.`};},solve() {now.forEach((x,i)=>{if (x!==goal) flip(i);});}};
    }};
}};
const waters=(spots,scale=20)=>spots.map(([x,y,t])=>`<g transform="translate(${x} ${y})">${molecule(molecules.H2O,{scale,only:true,turn:t})}</g>`).join('');
const tank=(body,label)=>svg(250,170,`<rect class="kx-tank" x="-121" y="-81" width="242" height="162" rx="14"/>${body}`,{label,cls:'kx-particles'});
const drop=[[-96,-54,.4],[-52,-62,2.2],[4,-58,3.6],[58,-60,.9],[98,-44,5],[-98,2,4.4],[96,14,2.7],[-94,56,1.2],[-38,60,5.4],[18,58,.2],[70,58,3.1],[0,0,1.6]];
const io=(q,x,y)=>ball(q>0?'plus':'minus',x,y,q>0?13:16)+text(q>0?'+':'−',x,y,18,'class="kx-onball"');
const tanks={
  free:()=>tank(waters(drop.filter(([x,y])=>x||y))+io(1,-60,-14)+io(-1,-14,-18)+io(1,44,-20)+io(-1,-52,34)+io(1,2,22)+io(-1,56,24),'Plussioner og minusioner hver for seg mellom vannmolekyler'),
  pairs:()=>tank(waters(drop.filter(([x,y])=>x||y))+[[-56,-14],[38,-18],[-8,24]].map(([x,y])=>io(1,x,y)+io(-1,x+29,y)).join(''),'Pluss og minus sitter sammen to og to mellom vannmolekyler'),
  lump:()=>tank(waters(drop.filter(([x,y])=>y<20))+[0,1].map(r=>[0,1,2,3].map(k=>io((k+r)%2?-1:1,-48+k*31,30+r*31)).join('')).join(''),'Pluss og minus sitter i et fast mønster på bunnen, med vannmolekyler over'),
};
const dissolved={id:'like-dissolved',look:'pictures',quiz:true,make() {
  const f=pick(['NaCl','KBr','MgO','LiF'].slice(0,2).concat('KCl')),ask=Math.random()<.75;return {form:'choice',q:ask?`Hvilken figur viser ${f} løst i vann?`:`Hvilken figur viser ${f} som ikke er løst?`,key:f+ask,picks:'is-big',options:['free','pairs','lump'].map(v=>({v,html:tanks[v](),label:{free:'Ioner hver for seg',pairs:'Ioner to og to',lump:'Ioner i fast mønster'}[v]})),a:ask?'free':'lump',e:'Når saltet løses, slipper ionene hverandre. Hvert ion får vannmolekyler rundt seg.'};
}};
const odd={id:'like-odd',look:'formulas',quiz:true,make() {
  const water=Math.random()<.5,polar=['HCl','NH3','H2O','HF','SO2'],non=['O2','N2','CH4','Cl2','CO2'],good=pick(water?non:polar.filter(f=>f!=='H2O')),rest=some(water?polar.filter(f=>f!=='H2O'):non,3);
  return {form:'choice',q:water?'Tre av molekylene er polare og løses lett i vann. Hvilket er upolart?':'Tre av molekylene er upolare. Hvilket løses lettest i vann?',key:good+rest.sort().join(),options:[good,...rest].map(f=>({v:f,html:molecule(molecules[f],{scale:44})+`<small>${chem(f)}</small>`,label:molecules[f].name})),a:good,e:'Vann er polart og løser andre polare molekyler best.'};
}};

// How strongly ions attract each other
const radius={'Li':76,'Na':102,'K':138,'Rb':152,'F':133,'Cl':181,'Br':196,'I':220,'Mg':72,'O':140};
const ionPair=(q1,q2,gap,{r1=24,r2=30,label='',box=230}={})=>{const d=r1+r2+gap;return svg(box,96,`<path class="kx-gapline" d="M${-d/2+r1+3} 0H${d/2-r2-3}"/>`+ball('plus',-d/2,0,r1)+ball('minus',d/2,0,r2)+text(q1,-d/2,0,20,'class="kx-onball"')+text(q2,d/2,0,20,'class="kx-onball"'),{label,cls:'kx-ionpair'});};
const nearer={id:'strength-pair',look:'pictures',weight:1.2,quiz:true,make() {
  const how=pick(['gap','charge']),most=Math.random()<.65,q=most?'Hvilke to ioner tiltrekker hverandre sterkest?':'Hvilke to ioner tiltrekker hverandre svakest?';
  if (how==='gap') {const c=pick([['+','−'],['2+','2−']]),set=[[4,'a'],[36,'b'],[72,'c']];return {form:'choice',q,key:how+most+c[0],picks:'is-big',options:set.map(([g,v])=>({v,html:ionPair(...c,g,{label:'Avstand '+{a:'kort',b:'middels',c:'lang'}[v]}),label:'Avstand '+{a:'kort',b:'middels',c:'lang'}[v]})),a:most?'a':'c',e:'Ladningene er like store. Da er tiltrekningen sterkest der avstanden er kortest.'};}
  const set=[['+','−','a'],['2+','−','b'],['2+','2−','c']];return {form:'choice',q,key:how+most,picks:'is-big',options:set.map(([a,b,v])=>({v,html:ionPair(a,b,26,{label:`${a} og ${b}`}),label:`${a} og ${b}`})),a:most?'c':'a',e:'Avstanden er lik. Da er tiltrekningen sterkest der ladningene er størst.'};
}};
const sizeOrder={id:'strength-size',look:'row',weight:1.2,make() {
  const sets=[['LiF','NaCl','KBr','RbI'],['LiCl','NaCl','KCl','RbCl'],['NaF','NaCl','NaBr','NaI'],['KF','KCl','KBr','KI']],three=(()=>{const l=pick(sets);return some(l,3).sort((a,b)=>l.indexOf(a)-l.indexOf(b));})(),split=f=>/^(Li|Na|K|Rb)(.+)$/.exec(f).slice(1);
  return {form:'place',look:'row',cls:'is-ionpairs',q:'Alle ionene har ladning 1+ eller 1−. Ranger saltene etter hvor sterkt ionene tiltrekker hverandre.',key:three.join(),chips:three.map(f=>{const [a,b]=split(f),k=.2;return {html:ionPair('+','−',1,{r1:radius[a]*k,r2:radius[b]*k,box:150})+`<span>${f}</span>`,label:f,to:f};}),places:[...three].reverse().map((f,i)=>({id:f,name:'plass '+(i+1)})),ends:['svakest','sterkest'],e:'Små ioner kommer tettere sammen. Kort avstand gir sterk tiltrekning.'};
}};
const chargeOrder={id:'strength-charge',look:'row',weight:1.1,make() {
  const steps=[['NaCl','KBr','LiF','NaF'],['MgCl2','CaCl2','Na2O','MgBr2'],['MgO','CaO','CaS','MgS'],['Al2O3','Al2S3']],levels=some([0,1,2,3],3).sort(),three=levels.map(k=>pick(steps[k]));
  return {form:'place',look:'row',cls:'is-names',q:'I en enkel modell ser vi bare på ladningen til ionene. Ranger saltene etter hvor sterk ionebindingen er.',key:three.join(),chips:three.map(f=>({text:f,to:f})),places:three.map((f,i)=>({id:f,name:'plass '+(i+1)})),ends:['svakest','sterkest'],e:'Finn ladningen til ionene fra gruppene i periodesystemet. Større ladninger gir sterkere tiltrekning.'};
}};
const change={id:'strength-change',look:'sort',make() {
  const up=[['NaCl','MgO'],['NaI','NaF'],['KCl','LiCl'],['KBr','CaO'],['RbCl','NaCl'],['LiF','MgO']],down=[['MgO','NaF'],['LiF','LiBr'],['NaCl','KCl'],['CaO','KCl'],['NaF','NaI']],a=some(up,2),b=some(down,2);
  return {form:'place',cls:'is-names',q:'Vi bytter salt. Blir ionebindingen sterkere eller svakere?',key:[...a,...b].map(p=>p.join('>')).sort().join(),chips:[...a.map(p=>({text:p.map(f=>chem(f)).join(' → '),to:'opp'})),...b.map(p=>({text:p.map(f=>chem(f)).join(' → '),to:'ned'}))],places:[{id:'opp',title:'Sterkere'},{id:'ned',title:'Svakere'}],e:'Større ladning gir sterkere binding. Er ladningene like, gir mindre ioner sterkest binding.'};
}};
const easiest={id:'strength-easiest',look:'pictures',quiz:true,make() {
  const grid=(a,b,r1,r2)=>{const s=r1+r2+3;let t='';for (let y=0;y<3;y++) for (let x=0;x<4;x++) {const p=(x+y)%2===0,X=(x-1.5)*s,Y=(y-1)*s;t+=ball(p?'plus':'minus',X,Y,p?r1:r2)+text(p?a:b,X,Y,17,'class="kx-onball"');}return svg(4*s+8,3*s+8,t,{label:`Ioner med ladning ${a} og ${b}`});};
  return {form:'choice',q:'I en enkel modell avgjør ladningen hvor godt saltet løses i vann. Hvilket salt løses lettest?',key:'e'+Math.random().toFixed(1),picks:'is-big',options:[['1','+','−'],['2','2+','2−'],['3','3+','3−']].map(([v,a,b])=>({v,html:grid(a,b,19,25),label:`Ladning ${a} og ${b}`})),a:'1',e:'Små ladninger gir svakest ionebinding. Da klarer vannmolekylene lettest å trekke ionene fra hverandre.'};
}};

// Balancing
const E=(left,right)=>({left,right});
const easy=[E([['H2',2],['O2',1]],[['H2O',2]]),E([['N2',1],['H2',3]],[['NH3',2]]),E([['C',2],['O2',1]],[['CO',2]]),E([['Al',4],['O2',3]],[['Al2O3',2]]),E([['Mg',2],['O2',1]],[['MgO',2]]),E([['Ca',2],['O2',1]],[['CaO',2]]),E([['Li',4],['O2',1]],[['Li2O',2]]),E([['Na',2],['Cl2',1]],[['NaCl',2]]),E([['Mg',3],['N2',1]],[['Mg3N2',1]]),E([['CH4',1],['O2',2]],[['CO2',1],['H2O',2]]),E([['H2',1],['Cl2',1]],[['HCl',2]]),E([['CO',2],['O2',1]],[['CO2',2]]),E([['K',2],['Br2',1]],[['KBr',2]]),E([['Al',2],['Cl2',3]],[['AlCl3',2]]),E([['H2',1],['F2',1]],[['HF',2]]),E([['H2',1],['Br2',1]],[['HBr',2]]),E([['N2',1],['O2',1]],[['NO',2]])];
const tough=[E([['C2H6',2],['O2',7]],[['CO2',4],['H2O',6]]),E([['C3H8',1],['O2',5]],[['CO2',3],['H2O',4]]),E([['Fe',4],['O2',3]],[['Fe2O3',2]]),E([['Al',2],['HCl',6]],[['AlCl3',2],['H2',3]]),E([['NH3',4],['O2',3]],[['N2',2],['H2O',6]]),E([['Fe2O3',1],['CO',3]],[['Fe',2],['CO2',3]]),E([['C2H4',1],['O2',3]],[['CO2',2],['H2O',2]]),E([['NaOH',2],['CO2',1]],[['Na2CO3',1],['H2O',1]]),E([['CaCO3',1],['HCl',2]],[['CaCl2',1],['CO2',1],['H2O',1]]),E([['Al',2],['CuCl2',3]],[['AlCl3',2],['Cu',3]]),E([['C4H10',2],['O2',13]],[['CO2',8],['H2O',10]]),E([['SO2',2],['O2',1]],[['SO3',2]])];
const eq=e=>equation(e.left,e.right),clone=e=>({left:e.left.map(t=>[...t]),right:e.right.map(t=>[...t])});
const tallyText=e=>{const a=tally(e.left);return Object.entries(a).map(([k,v])=>`${v} ${k}`).join(', ').replace(/, ([^,]*)$/,' og $1');};
// One coefficient changed: always wrong, because the remaining numbers fix it.
const spoil=e=>{for (;;) {const c=clone(e),side=pick(['left','right']),t=pick(c[side]),n=Math.max(1,t[1]+pick([-1,1,1,2]));if (n===t[1]) continue;t[1]=n;if (!balanced(c.left,c.right)) return {bad:c,term:term(t),good:term([t[0],e[side].find(x=>x[0]===t[0])[1]]),i:[...c.left,...c.right].indexOf(t)};}};
const spoils=(e,n)=>{const out=new Map;for (let i=0;i<60&&out.size<n;i++) {const {bad}=spoil(e);out.set(eq(bad),bad);}return [...out.keys()];};
const drawn=e=>[...e.left,...e.right].every(([f])=>molecules[f]);
const many=side=>side.flatMap(([f,n])=>Array(n).fill(f));
const beforeAfter=(a,b)=>`<div class="kx-react">${bag(a)}<span class="kx-arrowtext" aria-hidden="true">→</span>${bag(b)}</div>`;
const boxes=(id,list)=>({id,look:'balls',weight:1.3,quiz:true,make() {
  const e=pick(list.filter(drawn)),right=eq(e),split=e.left.map(([f,n])=>{const [[s,k]]=Object.entries(atomsIn(f));return Object.keys(atomsIn(f)).length===1&&k>1?`${n*k}${s}`:term([f,n]);}).join(' + ')+' → '+e.right.map(term).join(' + '),plain=equation(e.left.map(([f])=>[f,1]),e.right.map(([f])=>[f,1]));
  const options=[...new Set([right,plain,split,...spoils(e,3)])].filter((x,i)=>i===0||x!==right).slice(0,4);
  return {form:'choice',top:true,q:'Hvilken reaksjonslikning viser figuren?',key:right,figure:beforeAfter(many(e.left),many(e.right)),options,a:right,cls:'is-two',e:`Tell molekylene av hver type. På begge sider er det ${tallyText(e)}.`};
}});
const build=(id,list)=>({id,look:'build',weight:1.6,make() {
  const e=pick(list.filter(drawn)),all=[...e.left,...e.right],nl=e.left.length;
  return {form:'numbers',top:true,cls:'is-equation',q:'Legg til molekyler til det er like mange atomer av hvert slag på begge sider.',key:eq(e),figure:'<div class="kx-react" data-live></div>',inline:true,
    fields:all.map(([f,n],i)=>({name:molecules[f].name,a:n,min:0,max:9,after:`<b class="kx-term">${chem(f)}</b>${i===nl-1?'<i class="kx-sign">→</i>':i<all.length-1?'<i class="kx-sign">+</i>':''}`})),
    live:(root,v)=>{root.querySelector('[data-live]').innerHTML=bag(all.slice(0,nl).flatMap(([f],i)=>Array(v[i]||0).fill(f)))+'<span class="kx-arrowtext" aria-hidden="true">→</span>'+bag(all.slice(nl).flatMap(([f],i)=>Array(v[nl+i]||0).fill(f)));},
    miss:v=>{const l=e.left.map(([f],i)=>[f,v[i]]),r=e.right.map(([f],i)=>[f,v[nl+i]]);if (v.some(n=>!n)) return 'Det må være minst ett molekyl av hvert stoff.';if (balanced(l,r)) return 'Atomene går opp, men du kan bruke mindre tall.';const a=tally(l),b=tally(r),k=Object.keys(a).find(k=>a[k]!==b[k]);return `Det er ${a[k]} ${k} til venstre og ${b[k]} ${k} til høyre.`;},
    e:`${eq(e)}. På begge sider er det ${tallyText(e)}.`,after:root=>root.querySelectorAll('.kx-stepper button').forEach(b=>b.disabled=true)};
}});
const missing=(id,list)=>({id,look:'formula',quiz:true,make() {
  const e=pick(list),all=[...e.left,...e.right],i=pick(all.map((t,k)=>t[1]>1?k:-1).filter(k=>k>=0)),show=side=>side.map(t=>t===all[i]?`<span class="kx-part"><span class="kx-gap">?</span>${chem(t[0])}</span>`:term(t)).join(' + '),n=all[i][1],set=new Set([n]);
  while (set.size<4) {const x=n+pick([-3,-2,-1,1,2,3]);if (x>0) set.add(x);}
  return {form:'choice',top:true,q:'Hvilket tall mangler?',key:eq(e)+i,figure:`<div class="kx-formula is-equation">${show(e.left)} → ${show(e.right)}</div>`,options:[...set].sort((a,b)=>a-b).map(String),keep:true,a:String(n),e:`På begge sider er det ${tallyText(e)}.`};
}});
const oneRight=(id,list)=>({id,look:'formulas',quiz:true,make() {
  const e=pick(list),right=eq(e);return {form:'choice',q:'Hvilken likning er balansert?',key:right,options:[right,...spoils(e,3)],a:right,cls:'is-column',e:`${right} har ${tallyText(e)} på begge sider.`};
}});
const products=[['Mg','O₂','MgO','2',['MgO₂','Mg₂O₂','2Mg + O₂']],['Na','Cl₂','NaCl','2',['NaCl₂','Na₂Cl₂','2Na + Cl₂']],['H₂','O₂','H₂O','2',['2H₂O₂','H₄O₂','2HO']],['Ca','O₂','CaO','2',['CaO₂','Ca₂O₂','2CaO₂']],['K','Br₂','KBr','2',['KBr₂','K₂Br₂','2KBr₂']]];
const product={id:'bal-product',look:'formula',quiz:true,make() {
  const [a,b,p,n,wrong]=pick(products);return {form:'choice',top:true,q:'Hva skal stå til høyre for pila?',key:p,figure:`<div class="kx-formula is-equation">2${a} + ${b} → <span class="kx-gap">?</span></div>`,options:[n+p,...wrong],a:n+p,e:`Formelen for stoffet er ${p}. Vi endrer ikke formelen, men setter tallet ${n} foran.`};
}};
const boxed=(body,label)=>svg(190,150,`<rect class="kx-tank" x="-91" y="-71" width="182" height="142" rx="13"/>${body}`,{label,cls:'kx-particles'});
const states={
  s:()=>boxed([0,1,2,3].flatMap(r=>[0,1,2,3,4,5].map(c=>ball('plain',-65+c*26,58-r*26,12.6))).join(''),'Kuler tett i et fast mønster'),
  l:()=>boxed([[-74,56],[-48,59],[-20,56],[7,59],[35,57],[62,58],[-61,33],[-33,35],[-6,32],[22,34],[50,34],[76,37],[-76,12],[-46,11],[-19,8],[9,10],[37,9],[64,12]].map(([x,y])=>ball('plain',x,y,12.6)).join(''),'Kuler tett sammen uten mønster'),
  g:()=>boxed([[-66,-44],[14,-52],[66,-18],[-28,-4],[-70,42],[30,38],[72,54]].map(([x,y])=>ball('plain',x,y,12.6)).join(''),'Kuler langt fra hverandre'),
  aq:()=>boxed(waters([[-70,-46,.5],[-22,-52,2.8],[28,-46,4.4],[70,-50,1.2],[-74,4,5.2],[72,6,3.4],[-66,50,2],[-16,52,.3],[32,48,1.6],[72,54,4]],17)+io(1,-28,-2)+io(-1,26,2),'To ioner mellom vannmolekyler'),
};
const stateTask={id:'bal-states',look:'match',make() {
  return {form:'place',look:'slots',cls:'is-names is-states',q:'Hvilken tilstand viser figurene?',key:'t'+Math.random().toFixed(1),chips:['s','l','g','aq'].map(k=>({text:`(${k})`,to:k})),places:shuffled(['s','l','g','aq']).map(k=>({id:k,name:'figur',html:states[k]()})),e:'(s) er fast stoff, (l) er væske, (g) er gass, og (aq) betyr løst i vann.'};
}};
const judge={id:'bal-judge',look:'sort',weight:1.3,make() {
  const list=some([...tough,...easy].filter(e=>eq(e).length<27),4),n=pick([1,2,2,3]),chips=list.map((e,i)=>i<n?{text:eq(e),to:'ja'}:{text:eq(spoil(e).bad),to:'nei'});
  return {form:'place',q:'Er likningene balansert?',key:list.map(eq).sort().join(),chips,places:[{id:'ja',title:'Balansert'},{id:'nei',title:'Ikke balansert'}],e:'Tell hvert atomslag på begge sider. Tallet foran gjelder hele formelen.'};
}};
const fix={id:'bal-fix',look:'formula',weight:1.4,quiz:true,make() {
  const e=pick(tough.filter(e=>e.left.length+e.right.length<5)),{bad,good,i}=spoil(e),all=[...bad.left,...bad.right].map(term);
  return {form:'choice',top:true,q:'Ett av tallene er feil. Hvilket ledd må endres?',key:eq(bad),figure:`<div class="kx-formula is-equation">${eq(bad)}</div>`,options:all,keep:true,a:all[i],e:`Det skal stå ${good}: ${eq(e)}.`};
}};
const atoms={id:'bal-atoms',look:'numbers',weight:1.1,make() {
  const e=pick(tough),left=Math.random()<.5,side=left?e.left:e.right,t=tally(side);
  return {form:'numbers',top:true,q:`Hvor mange atomer er det av hvert slag på ${left?'venstre':'høyre'} side?`,key:eq(e)+left,figure:`<div class="kx-formula is-equation">${eq(e)}</div>`,fields:Object.entries(t).map(([k,v])=>({label:k,name:k,a:v})),inline:true,e:'Gang tallet foran med det lille tallet bak grunnstoffet, og legg sammen.'};
}};

// Burning
const oxides=[['Magnesium','MgO'],['Karbon','CO2'],['Hydrogen','H2O'],['Svovel','SO2'],['Aluminium','Al2O3'],['Litium','Li2O'],['Kalsium','CaO']];
const oxide={id:'burn-oxide',look:'match',weight:1.2,make() {
  const list=some(oxides,4);return {form:'place',look:'slots',cls:'is-names',q:'Hva dannes når stoffene brenner med god tilgang på oksygen?',key:list.map(o=>o[0]).sort().join(),chips:list.map(([,f])=>({text:f,to:f})),places:shuffled(list).map(([n,f])=>({id:f,title:n})),e:'Stoffet slår seg sammen med oksygen. For metallene bestemmer ladningene formelen, for eksempel Mg²⁺ og O²⁻.'};
}};
const complete={id:'burn-sort',look:'sort',weight:1.2,make() {
  const a=some(['Bare CO₂ og H₂O','God tilgang på oksygen','Blå flamme'],pick([2,3])),b=some(['CO','Sot','Lite oksygen','Gul, sotende flamme'],5-a.length);
  return {form:'place',q:'Hva hører til fullstendig og ufullstendig forbrenning av et hydrokarbon?',key:[...a,...b].sort().join(),chips:[...a.map(t=>({text:t,to:'f'})),...b.map(t=>({text:t,to:'u'}))],places:[{id:'f',title:'Fullstendig'},{id:'u',title:'Ufullstendig'}],e:'Med nok oksygen ender alt karbonet som CO₂. Med for lite oksygen dannes det også CO og sot.'};
}};
const triangle={id:'burn-triangle',look:'sort',make() {
  const put=[['Legge lokk på kjelen','o'],['Bruke brannteppe','o'],['Skru av gassen','b'],['Fjerne veden','b'],['Hogge en branngate','b'],['Kjøle ned med vann','v'],['Helle vann på bålet','v']],list=['o','b','v'].flatMap(k=>some(put.filter(p=>p[1]===k),k==='b'?2:1));
  return {form:'place',q:'Hvilken del av branntrekanten fjerner vi?',key:list.map(p=>p[0]).sort().join(),chips:list.map(([t,to])=>({text:t,to})),places:[{id:'b',title:'Brennbart stoff'},{id:'o',title:'Oksygen'},{id:'v',title:'Høy nok temperatur'}],e:'En brann trenger alle tre. Den slukner når ett av dem blir borte.'};
}};
const named=['','metan','etan','propan','butan'];
const burnCount={id:'burn-count',look:'numbers',weight:1.2,make() {
  const kind=pick([0,1]),n=kind?pick([2,3]):pick([1,2,3,4]),h=kind?2*n:2*n+2,name=kind?['','','eten','propen'][n]:named[n];
  return {form:'numbers',q:`Ett molekyl ${name} brenner fullstendig. Hvor mange molekyler dannes?`,key:name,figure:structure(chain(n,{order:kind?2:1}),{scale:46,label:`Strukturformelen til ${name}`}),fields:[{label:'CO2',name:'karbondioksid',a:n},{label:'H2O',name:'vann',a:h/2}],e:`Hvert C-atom havner i ett CO₂. De ${h} H-atomene går sammen to og to i ${count(h/2)} H₂O.`};
}};
const burned={id:'burn-boxes',look:'pictures',weight:.7,quiz:true,make() {
  const right=bag(['CO2','H2O','H2O']),a=bag(['CO','H2O','H2O']),b=bag(['CO2','H2','H2']),c=bag(['CO2','H2O']);
  const ask=Math.random()<.65;return ask?{form:'choice',q:'Ett metanmolekyl brenner fullstendig. Hvilken figur viser det som dannes?',key:'full',picks:'is-bags',options:[['r',right],['a',a],['b',b],['c',c]].map(([v,html])=>({v,html,label:{r:'Ett karbondioksid og to vann',a:'Ett karbonmonoksid og to vann',b:'Ett karbondioksid og to hydrogen',c:'Ett karbondioksid og ett vann'}[v]})),a:'r',e:'CH₄ har ett C og fire H. Det gir ett CO₂ og to H₂O.'}
    :{form:'choice',q:'Hvilken figur viser at det var for lite oksygen da metan brant?',key:'little',picks:'is-bags',options:[['r',right],['a',a],['c',bag(['CO2','CO2','H2O','H2O','H2O','H2O'])]].map(([v,html])=>({v,html,label:{r:'Ett karbondioksid og to vann',a:'Ett karbonmonoksid og to vann',c:'To karbondioksid og fire vann'}[v]})),a:'a',e:'CO dannes når det ikke er nok oksygen til at alt karbonet blir CO₂.'};
}};
export const flameShape=(kind,label)=>{const soot=kind==='soot',c=soot?['#ffb52e','#ffe48a','#fff6d2']:kind==='blue'?['#2f7fe0','#6fb8ff','#cfe9ff']:['#2f7fe0','#6fb8ff','#cfe9ff'],w=soot?1.16:.8,h=soot?1.12:.88;
  return svg(170,190,`<g transform="translate(0 62) scale(${w} ${h})"><path d="M0 0C-34 0-40-30-26-58-16-80-4-96 2-124 10-98 24-82 32-58 42-28 34 0 0 0Z" fill="${c[0]}"/><path d="M0-2C-20-2-25-24-15-44-8-58-1-68 2-86 7-68 14-58 20-44 28-22 20-2 0-2Z" fill="${c[1]}"/><path d="M1-4C-9-4-12-16-7-27-3-35 0-40 2-48 5-40 8-35 11-27 15-14 9-4 1-4Z" fill="${c[2]}"/></g>${soot?[[-20,-74,5],[6,-84,6.5],[25,-72,4.5],[-3,-68,4],[-30,-58,4]].map(([x,y,r])=>`<circle class="kx-soot" cx="${x}" cy="${y}" r="${r}"/>`).join(''):''}<path class="kx-burner" d="M-15 64H15V88H-15ZM-34 88H34V94H-34Z"/>`,{label,cls:'kx-flame'});};
const flame={id:'burn-flame',look:'pictures',weight:.6,quiz:true,make() {
  const [q,a,e]=pick([['Hvilken flamme får for lite oksygen?','soot','En gul flamme med sot viser at noe av karbonet ikke har reagert ferdig med oksygen.'],['Hvilken flamme danner mest CO og sot?','soot','For lite oksygen gir ufullstendig forbrenning. Da dannes det CO og sot.'],['Hvilken flamme viser fullstendig forbrenning av gassen?','blue','En blå flamme uten sot får nok oksygen. Da dannes det bare CO₂ og H₂O.']]);
  return {form:'choice',q,key:q,options:[{v:'soot',html:flameShape('soot','Gul flamme med mørke partikler over'),label:'Gul flamme med mørke partikler over'},{v:'blue',html:flameShape('blue','Blå flamme'),label:'Blå flamme'}],a,e};
}};
const gone={id:'burn-missing',look:'formula',quiz:true,make() {
  const [l,r,a,w,e]=pick([['CH₄ + 2O₂ → CO₂ + ','','2H₂O',['H₂O','2H₂','H₂O₂'],'Fire H-atomer blir til to H₂O.'],['C₃H₈ + 5O₂ → ',' + 4H₂O','3CO₂',['CO₂','3CO','C₃O₂'],'Tre C-atomer blir til tre CO₂.'],['CH₄ + ',' → CO₂ + 2H₂O','2O₂',['O₂','4O','3O₂'],'Til høyre er det fire O-atomer. Det er to O₂.'],['2Mg + ',' → 2MgO','O₂',['2O₂','O','Mg'],'To O-atomer til høyre kommer fra ett O₂.'],['S + O₂ → ','','SO₂',['2SO','S₂O','SO₃'],'Ett S og to O gir SO₂.'],['2CO + O₂ → ','','2CO₂',['CO₂','2C','C₂O₄'],'CO kan brenne videre til CO₂ når det får mer oksygen.']]);
  return {form:'choice',top:true,q:'Hva mangler?',key:l+r,figure:`<div class="kx-formula is-equation">${l}<span class="kx-gap">?</span>${r}</div>`,options:[a,...w],a,e};
}};

export const solubility={like:[layers,solvent,around,rotate,dissolved,odd],saltstrength:[nearer,sizeOrder,chargeOrder,change,easiest]};
export const balance={basic:[boxes('bal-boxes',easy),build('bal-build',easy),missing('bal-missing',easy),oneRight('bal-one',easy),product,stateTask],hard:[judge,fix,atoms,missing('bal-missing-hard',tough),oneRight('bal-one-hard',tough)]};
export const combustion={main:[oxide,complete,triangle,burnCount,burned,flame,gone]};
