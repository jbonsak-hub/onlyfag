// Ions and salts: make ions, let the charges cancel, read formulas and move electrons.
import {elements,by,light,cations,anions,chargeOf,ion,signed,salt,wrongSalts,formulaOf,anionName,atomsIn,pick,some,shuffled,lower,count,chem,lcm} from '../data.js?v=20261230-kj1';
import {atom,ionCrowd,ionBall,svg,table,tile} from '../figures.js?v=20261230-kj1';

// Nitrides of sodium and potassium are left out: they hardly exist.
const anySalt=()=>{for (;;) {const c=pick(cations),a=pick(anions);if (a.s!=='N'||!['Na','K'].includes(c.s)) return salt(c,a);}};
const makers=light.filter(e=>chargeOf(e)&&!['H','Be','B','P'].includes(e.s)),plural=(n,word='elektron')=>`${n===1?'ett':count(n)} ${word}${n===1?'':'er'}`;
const ionShells=e=>{const q=chargeOf(e),s=[...e.shells];if (q>0) s.pop();else s[s.length-1]=8;return s;};
const formed=e=>{const q=chargeOf(e);return `${e.n} ${q>0?'avgir':'tar opp'} ${plural(Math.abs(q))} og får fullt ytterste skall. Ionet er ${ion(e)}.`;};
const flat=t=>`<span class="kx-ionchip ${/⁺/.test(t)?'is-plus':'is-minus'}">${t}</span>`;

const make={id:'ion-make',look:'build',weight:1.3,make() {
  const e=pick(makers),q=chargeOf(e),goal=e.z-q;return {form:'custom',q:`Gjør ${lower(e.n)}atomet om til ionet det vanligvis danner.`,key:e.s,figure:'<div data-model></div>',e:formed(e),cls:'kx-build',
    mount(kit) {
      let n=e.z;const model=kit.root.querySelector('[data-model]'),room=[2,8,8,2],spread=k=>room.map(r=>{const v=Math.min(r,k);k-=v;return v;}).filter(Boolean);
      kit.answer.innerHTML=`<div class="kx-electrons"><button type="button" class="kx-big" data-by="-1">Fjern elektron</button><button type="button" class="kx-big" data-by="1">Legg til elektron</button></div><p class="kx-count"><b>${e.z}</b> protoner <span>·</span> <b data-n></b> elektroner</p>`;
      const paint=(done=false)=>{const s=spread(n),q=e.z-n;model.innerHTML=atom(s,{core:e.z+'+',still:true,of:Math.max(e.shells.length,s.length),charge:done&&q?signed(q):'',label:`Skallmodell med ${e.z} protoner og ${n} elektroner`});kit.answer.querySelector('[data-n]').textContent=n;kit.answer.querySelector('[data-by="-1"]').disabled=n<=1;kit.answer.querySelector('[data-by="1"]').disabled=n>=20;kit.refresh?.();};
      kit.answer.querySelectorAll('[data-by]').forEach(b=>b.onclick=()=>{if (kit.over) return;n+=+b.dataset.by;paint();});paint();
      return {ready:()=>n!==e.z,check() {const ok=n===goal;if (ok) paint(true);return {ok,message:'Det ytterste skallet er ikke fullt ennå, eller du har flyttet flere elektroner enn nødvendig.'};},solve() {n=goal;paint(true);}};
    }};
}};
const what={id:'ion-what',look:'atom',quiz:true,make() {
  const kind=pick(['cation','anion','noble','neutral']),e=kind==='cation'?pick(['Li','Na','Mg','Al','K','Ca'].map(s=>by[s])):kind==='anion'?pick(['N','O','F','S','Cl'].map(s=>by[s])):kind==='noble'?pick([by.Ne,by.Ar]):pick(makers);
  const charged=kind==='cation'||kind==='anion',s=charged?ionShells(e):e.shells,right=charged?ion(e):e.s,q=chargeOf(e);
  const same=elements.filter(x=>x!==e&&x.z<21&&(charged?x.z-(chargeOf(x)||0)===e.z-q:true)&&x.s!=='H'),wrong=new Set([charged?e.s:q?ion(e):e.s+'⁺',q?e.s+signed(-q):e.s+'⁻']);
  for (const x of shuffled(same)) if (wrong.size<3) wrong.add(charged?(x.outer===8||x.s==='He'?x.s:ion(x)):x.s);
  return {form:'choice',q:'Hvilken partikkel viser modellen?',key:right,figure:atom(s,{core:e.z+'+',label:`${e.z} protoner og ${s.reduce((a,b)=>a+b)} elektroner`}),options:[right,...[...wrong].filter(x=>x!==right).slice(0,3)],a:right,
    e:`${e.z} protoner betyr at det er ${lower(e.n)}. Det er ${s.reduce((a,b)=>a+b)} elektroner, så ${charged?`ladningen er ${signed(q)}`:'partikkelen er nøytral'}.`};
}};
const chargeName=q=>`${Math.abs(q)}${q>0?'+':'−'}`;
const sortCharge={id:'ion-sort',look:'sort',weight:1.2,make() {
  const g=shuffled([1,2,-1,-2,3]).slice(0,3).sort((a,b)=>b-a),chips=g.flatMap(q=>some(elements.filter(e=>chargeOf(e)===q&&!['H','Ga','In','Te'].includes(e.s)&&e.period<6),q===3?1:2)).map(e=>({html:tile(e,{name:false}),label:e.n,to:String(chargeOf(e)),e}));
  return {form:'place',q:'Hvilken ladning får ionene av disse grunnstoffene?',key:chips.map(c=>c.label).sort().join(),chips,places:g.map(q=>({id:String(q),title:chargeName(q),name:`ladning ${q}`})),e:g.map(q=>`Gruppe ${({1:1,2:2,3:13,'-2':16,'-1':17})[q]} danner ioner med ladning ${chargeName(q)}.`).join(' ')};
}};
const column={id:'ion-column',look:'table',quiz:true,make() {
  const g=pick([1,2,13,15,16,17]),list=elements.filter(e=>e.group===g&&e.period<6&&e.s!=='H'),q=chargeOf(list[0]);
  return {form:'choice',q:'Hvilken ladning får ionene når atomene i den markerte gruppen får fullt ytterste skall?',key:String(g),figure:table({labels:'none',heads:Math.random()<.6,mark:Object.fromEntries(list.map(e=>[e.s,{cls:'is-mark'}]))}),options:['1+','2+','3+','3−','2−','1−'],keep:true,a:chargeName(q),e:`Atomene i gruppe ${g} har ${plural(list[0].outer,'ytterelektron')}. De ${q>0?'avgir':'tar opp'} ${plural(Math.abs(q))}.`};
}};
const happened={id:'ion-happened',look:'atoms',quiz:true,make() {
  const e=pick(makers.filter(x=>x.z>2)),q=chargeOf(e),n=Math.abs(q),say=(give,k)=>`Atomet har ${give?'avgitt':'tatt opp'} ${plural(k)}`,right=say(q>0,n),options=[...new Set([right,say(q<0,n),say(q>0,n===1?2:n-1),n===1?'Kjernen har mistet ett proton':say(q<0,1)])];
  return {form:'choice',top:true,q:'Hva har skjedd?',key:e.s,figure:`<div class="kx-change">${atom(e.shells,{core:e.z+'+',label:'Før'})}<span class="kx-arrowtext" aria-hidden="true">→</span>${atom(ionShells(e),{core:e.z+'+',label:'Etter',of:e.shells.length})}</div>`,options,a:right,e:formed(e)};
}};
const same={id:'ion-same',look:'ticks',make() {
  const noble=pick([by.Ne,by.Ar]),good=shuffled(noble.z===10?['O²⁻','F⁻','Na⁺','Mg²⁺','Al³⁺']:['S²⁻','Cl⁻','K⁺','Ca²⁺']).slice(0,pick([2,3])),bad=shuffled(noble.z===10?['Cl⁻','K⁺','Li⁺','S²⁻','Ca²⁺']:['F⁻','Na⁺','Br⁻','O²⁻','Mg²⁺']).slice(0,5-good.length);
  return {form:'multi',q:`Hvilke ioner har like mange elektroner som ${lower(noble.n)}?`,key:[...good,...bad].sort().join(),options:[...good.map(t=>({html:flat(t),ok:true})),...bad.map(t=>({html:flat(t),ok:false}))],e:`${noble.n} har ${noble.z} elektroner. Trekk fra ladningen for positive ioner, og legg til for negative.`};
}};

// Blocks as wide as the charge: the salt is neutral when the two rows are equally long.
const block=(e,named)=>`<i class="kx-block ${chargeOf(e)>0?'is-plus':'is-minus'}" style="--q:${named?1:Math.abs(chargeOf(e))}">${named?e.s:ion(e)}</i>`;
const weigh=(id,hidden)=>({id,look:'build',weight:1.4,make() {
  const s=anySalt();if (s.nc+s.na>5) return this.make();
  return {form:'custom',q:hidden?`Finn det minste antallet ioner som gir et nøytralt salt av ${lower(s.c.n)} og ${lower(s.a.n)}.`:`Bygg det nøytrale saltet av ${ion(s.c)} og ${ion(s.a)}.`,key:s.formula,cls:'kx-weigh',e:`${s.nc} ${ion(s.c)} og ${s.na} ${ion(s.a)} gir ${s.nc*chargeOf(s.c)===1?'én positiv og én negativ ladning':`${s.nc*chargeOf(s.c)} positive og ${s.nc*chargeOf(s.c)} negative ladninger`}. Formelen er ${s.formula}, ${s.name}.`,
    mount(kit) {
      const have=[0,0],both=[s.c,s.a];
      kit.answer.innerHTML=both.map((e,i)=>`<div class="kx-chargerow"><button type="button" class="kx-round" data-i="${i}" data-by="-1" aria-label="Ta bort ${e.n}">−</button><button type="button" class="kx-round" data-i="${i}" data-by="1" aria-label="Legg til ${e.n}">+</button><b class="kx-ionname">${hidden?e.s:ion(e)}</b><div class="kx-lane" aria-live="polite"></div></div>`).join('');
      const paint=()=>{both.forEach((e,i)=>{kit.answer.querySelectorAll('.kx-lane')[i].innerHTML=block(e,hidden&&!kit.over).repeat(have[i])+`<span class="kx-hide">${have[i]} ${e.n}</span>`;});kit.refresh?.();};
      kit.answer.querySelectorAll('[data-i]').forEach(b=>b.onclick=()=>{if (kit.over) return;const i=+b.dataset.i;have[i]=Math.max(0,Math.min(6,have[i]+ +b.dataset.by));paint();});paint();
      return {ready:()=>have[0]&&have[1],check() {const ok=have[0]===s.nc&&have[1]===s.na,even=have[0]*chargeOf(s.c)===-have[1]*chargeOf(s.a),p=have[0]*chargeOf(s.c),m=-have[1]*chargeOf(s.a);if (ok&&hidden) setTimeout(paint);return {ok,message:even?'Ladningene går opp i null, men det holder med færre ioner.':hidden?'Ladningene går ikke opp i null. Hvor mange elektroner avgir eller tar hvert atom opp?':`Nå er det ${p} positive og ${m} negative ladninger.`};},solve() {have[0]=s.nc;have[1]=s.na;setTimeout(paint);paint();}};
    }};
}});
const grid=(id,hidden)=>({id,look:'grid',weight:1.1,make() {
  const pair=(list,n)=>{for (;;) {const two=some(list,2);if (chargeOf(two[0])!==chargeOf(two[1])) return two;}},c=pair(hidden?['Li','Na','K','Rb','Mg','Ca','Sr','Al'].map(s=>by[s]):cations),a=pair(hidden?['F','Cl','Br','I','O','S'].map(s=>by[s]):anions.filter(e=>e.s!=='N'));
  const all=c.flatMap(x=>a.map(y=>({id:x.s+y.s,f:salt(x,y).formula}))),head=e=>`<b class="kx-gridhead">${hidden?tile(e,{name:false,z:false}):flat(ion(e))}</b>`;
  return {form:'place',look:'grid',q:'Plasser formlene i tabellen.',key:all.map(x=>x.f).sort().join(),chips:all.map(x=>({text:x.f,to:x.id})),places:all.map(x=>({id:x.id,name:x.id})),grid:`<div class="kx-grid"><span></span>${a.map(head).join('')}${c.map(x=>head(x)+a.map(y=>`<div data-place="${x.s+y.s}"></div>`).join('')).join('')}</div>`,e:'Summen av ladningene må bli null. Tallet nede til høyre forteller hvor mange ioner det er av hver type.'};
}});
const liar=(id,pool)=>({id,look:'formulas',quiz:true,make() {
  const four=[];while (four.length<4) {const s=salt(pick(pool[0]),pick(pool[1]));if (s.a.s==='N'&&['Na','K'].includes(s.c.s)) continue;if (!four.some(x=>x.formula===s.formula)) four.push(s);}
  const bad=four[0],near=wrongSalts(bad).filter(f=>!/[₄₅]/.test(f)),wrong=near[Math.floor(Math.random()*Math.min(4,near.length))];
  return {form:'choice',q:'Tre av formlene er riktige. Hvilken er feil?',key:four.map(s=>s.formula).sort().join()+wrong,options:[wrong,...four.slice(1).map(s=>s.formula)],a:wrong,e:`${bad.c.s} danner ${ion(bad.c)} og ${bad.a.s} danner ${ion(bad.a)}. Da blir formelen ${bad.formula}.`};
}});
const parts={id:'salt-parts',look:'formula',quiz:true,make() {
  const s=anySalt(),qc=chargeOf(s.c),qa=chargeOf(s.a),say=(a,b)=>`${s.c.s+signed(a)} og ${s.a.s+signed(b)}`,right=say(qc,qa),wrong=[...new Set([say(s.nc,-s.na),say(qc,-(Math.abs(qa)%3+1)),say(qc%3+1,qa),say(-qa,-qc),say(1,-1),say(2,-2)])].filter(x=>x!==right).slice(0,3);
  return {form:'choice',top:true,q:'Hvilke ioner er saltet satt sammen av?',key:s.formula,figure:`<div class="kx-formula">${s.formula}</div>`,options:[right,...wrong],a:right,e:`${s.c.n} står i gruppe ${s.c.group} og ${lower(s.a.n)} i gruppe ${s.a.group}. ${s.nc} ${ion(s.c)} og ${s.na} ${ion(s.a)} gir ladning null.`};
}};
const names={id:'salt-names',look:'match',make() {
  const list=[];while (list.length<4) {const s=anySalt();if (!list.some(x=>x.formula===s.formula)&&(list.length<2||list.some(x=>x.a===s.a||x.c===s.c))) list.push(s);}
  return {form:'place',look:'slots',cls:'is-names',q:'Sett sammen navn og formel.',key:list.map(s=>s.formula).sort().join(),chips:list.map(s=>({text:s.formula,to:s.formula})),places:shuffled(list).map(s=>({id:s.formula,title:s.name,name:s.name})),e:'Metallet nevnes først. Ikke-metallet får endelsen -id: klorid, oksid, sulfid.'};
}};
const picture={id:'salt-ions',look:'balls',quiz:true,make() {
  const s=anySalt(),list=[...Array(s.nc).fill(s.c),...Array(s.na).fill(s.a)];
  return {form:'choice',q:'Ionene på figuren danner et nøytralt salt. Hvilken formel er riktig?',key:s.formula,figure:ionCrowd(list,{r:30,perRow:3,label:list.map(e=>ion(e)).join(', ')}),options:[s.formula,...some(wrongSalts(s).filter(f=>!/[₄₅]/.test(f)),3)],a:s.formula,e:`Det er ${s.nc} ${ion(s.c)} og ${s.na} ${ion(s.a)}: ${s.formula}, ${s.name}.`};
}};
const letters={id:'salt-letters',look:'text',weight:1.2,quiz:true,make() {
  const g=pick([1,2,13]),h=pick([16,17]),qc=({1:1,2:2,13:3})[g],qa=({16:2,17:1})[h],all=lcm(qc,qa),right=formulaOf('X',all/qc,'Y',all/qa),wrong=['XY','X₂Y','XY₂','X₂Y₃','X₃Y₂','XY₃'].filter(f=>f!==right);
  return {form:'choice',q:`Grunnstoff X står i gruppe ${g} og Y i gruppe ${h}. Hvilken formel får saltet?`,key:g+'-'+h,options:[right,...some(wrong,3)],a:right,e:`X danner X${signed(qc)} og Y danner Y${signed(-qa)}. ${all/qc} X og ${all/qa} Y gir ladning null.`};
}};
const spot={id:'salt-spot',look:'table',weight:1.1,make() {
  const q=pick([1,2,3]),a=pick([by.O,by.Cl,by.S,by.Br]),qa=Math.abs(chargeOf(a)),all=lcm(q,qa),f=formulaOf('M',all/q,a.s,all/qa),list=[1,2,3,0].map(k=>k?pick(elements.filter(e=>chargeOf(e)===k&&e.s!=='H'&&e.period>1&&e.period<6&&!['Ga','In'].includes(e.s))):pick(elements.filter(e=>[17,18].includes(e.group)&&e.period>1&&e.period<6&&e!==a))),right=list[q-1];
  return {form:'table',q:`Et metall M danner saltet ${f}. Hvilken markert rute kan M stå i?`,key:f+list.map(e=>e.s).join(),table:table({labels:'none',click:true,mark:Object.fromEntries(list.map(e=>[e.s,{cls:'is-mark'}]))}),only:list.map(e=>e.s),a:[right.s],reveal:list.map(e=>e.s),e:`${a.s} har ladning ${chargeName(chargeOf(a))}. Da må M ha ladning ${chargeName(q)}, og det har metallene i gruppe ${right.group}.`};
}};
const heavy=[['Rb','Cs','Sr','Ba','Mg','Ca','Al','K'].map(s=>by[s]),['Br','I','S','Cl','O','F'].map(s=>by[s])];

const number={id:'read-count',look:'numbers',weight:1.2,make() {
  const s=anySalt(),n=pick([2,3,4,5]);if (s.nc+s.na<3) return this.make();
  return {form:'numbers',top:true,q:'Hvor mange ioner er det av hver type?',key:n+s.formula,figure:`<div class="kx-formula">${n}${s.formula}</div>`,fields:[{label:ion(s.c),name:s.c.n,a:n*s.nc},{label:ion(s.a),name:anionName[s.a.s],a:n*s.na}],inline:true,e:`Hver ${s.formula} har ${s.nc} ${ion(s.c)} og ${s.na} ${ion(s.a)}. Tallet foran gjelder begge.`};
}};
const expression=(s,n)=>(n>1?n:'')+s.formula;
const readPicture={id:'read-picture',look:'balls',weight:1.2,quiz:true,make() {
  const s=salt(pick([by.Na,by.K,by.Mg,by.Ca,by.Li]),pick([by.Cl,by.F,by.O,by.S,by.Br])),n=pick([1,2,3]);if (s.nc+s.na<3||n*(s.nc+s.na)>9) return this.make();
  const units=Array.from({length:n},()=>[...Array(s.nc).fill(s.c),...Array(s.na).fill(s.a)]).flat(),right=expression(s,n),wrong=[expression(s,n+1),n>1?formulaOf(s.c.s,s.nc*n,s.a.s,s.na*n):formulaOf(s.c.s,s.na,s.a.s,s.nc),n>1?s.formula:expression(s,3),expression({formula:formulaOf(s.c.s,s.na,s.a.s,s.nc)},n)].filter((x,i,l)=>x!==right&&l.indexOf(x)===i).slice(0,3);
  return {form:'choice',q:'Hva viser figuren?',key:right,figure:ionCrowd(units,{r:25,perRow:s.nc+s.na,label:units.map(e=>ion(e)).join(', ')}),options:[right,...wrong],a:right,e:`Det er ${n} ${n>1?'like grupper':'gruppe'} med ${s.nc} ${ion(s.c)} og ${s.na} ${ion(s.a)}. Vi skriver ${right}.`};
}};
const digit={id:'read-digit',look:'formula',quiz:true,make() {
  const s=anySalt(),n=pick([2,3,4]);if (s.nc===1&&s.na===1) return this.make();
  const front=Math.random()<.5,after=s.na>1?s.a:s.c,small=s.na>1?s.na:s.nc,name=e=>e===s.a?anionName[e.s]:lower(e.n),mark=t=>`<mark>${t}</mark>`,plain=(e,k)=>e.s+(k>1?chem('A'+k).slice(1):'');
  const figure=`<div class="kx-formula">${front?mark(n):n}${s.c.s}${s.nc>1?(!front&&after===s.c?mark(chem('A'+s.nc).slice(1)):chem('A'+s.nc).slice(1)):''}${s.a.s}${s.na>1?(!front&&after===s.a?mark(chem('A'+s.na).slice(1)):chem('A'+s.na).slice(1)):''}</div>`;
  const options=[`Hvor mange ${s.formula} vi har`,`Hvor mange ${name(after)}ioner det er i hver ${s.formula}`,`Ladningen til ${name(after)}ionet`];
  return {form:'choice',top:true,q:'Hva forteller det markerte tallet?',key:front+s.formula,figure,options,a:options[front?0:1],e:front?`Tallet foran gjelder hele formelen. Det er ${n} ${s.formula}.`:`Det lille tallet gjelder bare grunnstoffet foran. Det er ${small} ${ion(after)} i hver ${s.formula}.`};
}};
const metals=[['Fe','jern','klorid','Cl',1,[2,3]],['Fe','jern','oksid','O',2,[2,3]],['Cu','kobber','klorid','Cl',1,[1,2]],['Cu','kobber','oksid','O',2,[1,2]],['Fe','jern','bromid','Br',1,[2,3]],['Cu','kobber','sulfid','S',2,[1,2]],['Fe','jern','sulfid','S',2,[2]]];
const unknown={id:'read-charge',look:'formula',quiz:true,make() {
  const [m,name,an,a,qa,list]=pick(metals),q=pick(list),all=lcm(q,qa),f=formulaOf(m,all/q,a,all/qa);
  return {form:'choice',top:true,q:`${an[0].toUpperCase()+an.slice(1)}ionet har ladning ${chargeName(-qa)}. Hvilken ladning har ${name}ionet i ${f}?`,key:f,figure:`<div class="kx-formula">${f}</div>`,options:['1+','2+','3+','4+'],keep:true,a:q+'+',e:`${all/qa} ${an}ion${all/qa>1?'er':''} gir ${all} negative ladninger. ${all/q>1?`De ${all/q} ${name}ionene må dele på ${all} positive, altså ${q}+ hver.`:`Da må ${name}ionet være ${q}+.`}`};
}};
const atomsCount={id:'read-atoms',look:'numbers',make() {
  const [f,n]=pick([['Na2CO3',1],['CaCO3',2],['Al2(CO3)3',1],['Na2CO3',2],['CaCO3',3],['MgCO3',2],['K2CO3',2]]),t=atomsIn(f);
  return {form:'numbers',top:true,q:'Hvor mange atomer er det av hvert grunnstoff?',key:n+f,figure:`<div class="kx-formula">${n>1?n:''}${chem(f)}</div>`,fields:Object.entries(t).map(([k,v])=>({label:k,name:k,a:v*n})),inline:true,e:`${/\(/.test(f)?'Tallet utenfor parentesen gjelder alt inni. ':''}${n>1?'Tallet foran gjelder hele formelen.':'Uten tall foran er det bare én av formelen.'}`};
}};

const moves=[[['Na'],['Cl']],[['Li'],['F']],[['K'],['Cl']],[['Mg'],['O']],[['Ca'],['S']],[['Mg'],['S']],[['Na'],['F']],[['Mg'],['Cl','Cl']],[['Na','Na'],['O']],[['Li','Li'],['O']],[['Mg'],['F','F']]];
const move={id:'transfer-move',look:'build',weight:1.7,make() {
  const [d,a]=pick(moves),all=[...d,...a].map(s=>by[s]),total=d.reduce((n,s)=>n+by[s].outer,0),names=[...new Set(all)].map(e=>lower(e.n));
  return {form:'custom',q:'Klikk på elektroner i ytterste skall og flytt dem til alle atomene har fullt ytterste skall.',key:d+'-'+a,cls:'kx-moving',e:`${total===1?'Ett elektron':count(total)[0].toUpperCase()+count(total).slice(1)+' elektroner'} går fra ${names[0]} til ${names[1]}. Da får vi ${salt(by[d[0]],by[a[0]]).formula}.`,
    mount(kit) {
      const now=all.map(e=>[...e.shells]),from=i=>i<d.length;kit.answer.innerHTML='<div class="kx-atoms"></div>';const host=kit.answer.firstChild;
      const paint=(done=false)=>{host.innerHTML=all.map((e,i)=>`<div class="kx-actor" data-actor="${i}">${atom(now[i].filter(Boolean),{core:e.s,still:true,of:e.shells.length,charge:done?signed(chargeOf(e)):'',label:`${e.n}: ${now[i].filter(Boolean).join(', ')} elektroner i skallene`})}</div>`).join('');
        host.querySelectorAll('[data-actor]').forEach(box=>{const i=+box.dataset.actor;box.querySelectorAll('.electron').forEach(x=>{if (kit.over||+x.dataset.shell!==now[i].filter(Boolean).length-1) return;x.classList.add('is-free');x.setAttribute('tabindex','0');x.setAttribute('role','button');x.setAttribute('aria-label',`Flytt et elektron fra ${lower(all[i].n)}`);const go=()=>shift(i);x.onclick=go;x.onkeydown=e=>{if (e.key==='Enter'||e.key===' ') {e.preventDefault();go();}};});});kit.refresh?.();};
      const top=s=>{let k=s.length-1;while (!s[k]) k--;return k;},add=s=>{const k=top(s);if (s[k]<(k?8:2)) s[k]++;else if (s[k+1]!==undefined) s[k+1]++;else s.push(1);};
      const shift=i=>{if (kit.over) return;const others=all.map((_,k)=>k).filter(k=>from(k)!==from(i)),lack=k=>{const s=now[k],t=top(s);return s[t]<(t?8:2);},moved=k=>now[k].reduce((a,b)=>a+b)-all[k].z,k=from(i)?others.find(lack)??others[0]:others.find(k=>moved(k)<0)??others[0];now[i][top(now[i])]--;add(now[k]);paint();host.querySelector(`[data-actor="${i}"] .is-free`)?.focus({preventScroll:true});};
      paint();const right=()=>all.every((e,i)=>now[i].reduce((a,b)=>a+b)===e.z-chargeOf(e));
      return {ready:()=>now.some((s,i)=>s.reduce((a,b)=>a+b)!==all[i].z),check() {const ok=right();if (ok) setTimeout(()=>paint(true));return {ok,message:'Minst ett atom mangler fortsatt fullt ytterste skall.'};},solve() {all.forEach((e,i)=>{now[i]=ionShells(e);});setTimeout(()=>paint(true));}};
    }};
}};
const enough={id:'transfer-count',look:'numbers',weight:1.1,make() {
  const s=anySalt();if (s.nc===1&&s.na===1) return this.make();const qc=chargeOf(s.c),qa=-chargeOf(s.a);
  return {form:'numbers',q:`Hvert ${lower(s.c.n)}atom avgir ${plural(qc)}. Hvert ${lower(s.a.n)}atom tar opp ${qa===1?'ett':count(qa)}. Hva er det minste antallet atomer som går opp?`,key:s.formula,fields:[{label:s.c.n,a:s.nc,max:9},{label:s.a.n,a:s.na,max:9}],e:`${s.nc} · ${qc} = ${s.electrons} elektroner blir avgitt, og ${s.na} · ${qa} = ${s.electrons} blir tatt opp. Formelen er ${s.formula}.`};
}};
const half={id:'transfer-half',look:'formula',weight:1.1,quiz:true,make() {
  const e=pick(makers),q=chargeOf(e),n=Math.abs(q),el=k=>`${k>1?k:''}e⁻`,left=q>0?`${e.s} → ${ion(e)} + `:`${e.s} + `,right=q>0?'':` → ${ion(e)}`;
  return {form:'choice',top:true,q:'Hva mangler?',key:e.s,figure:`<div class="kx-formula">${left}<span class="kx-gap">?</span>${right}</div>`,options:['e⁻','2e⁻','3e⁻','4e⁻'],keep:true,a:el(n),e:`Ladningen må være like stor på begge sider. ${formed(e)}`};
}};
const roles={id:'transfer-roles',look:'sort',make() {
  const list=[...some(elements.filter(e=>[1,2].includes(e.group)&&e.s!=='H'),3),...some(['F','Cl','Br','O','S','I'].map(s=>by[s]),3)];
  return {form:'place',q:'Hva gjør atomene når et metall reagerer med et ikke-metall?',key:list.map(e=>e.s).sort().join(),chips:list.map(e=>({html:tile(e,{name:false}),label:e.n,to:chargeOf(e)>0?'ut':'inn'})),places:[{id:'ut',title:'Avgir elektroner'},{id:'inn',title:'Tar opp elektroner'}],e:'Metallene har få ytterelektroner og avgir dem. Ikke-metallene mangler få elektroner og tar opp.'};
}};

export const ionsalts={charged:[make,what,sortCharge,column,happened,same],build:[weigh('salt-weigh',false),grid('salt-grid',false),liar('salt-liar',[cations,anions]),parts,names,picture],hard:[weigh('salt-weigh-hard',true),grid('salt-grid-hard',true),liar('salt-liar-hard',heavy),letters,spot],interpret:[number,readPicture,digit,unknown,atomsCount],transfer:[move,enough,half,roles]};
