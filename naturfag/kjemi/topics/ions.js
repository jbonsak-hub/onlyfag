// Ions and salts: make ions, let the charges cancel, read formulas and move electrons.
import {elements,by,light,cations,anions,chargeOf,ion,signed,salt,wrongSalts,formulaOf,anionName,columnOf,atomsIn,pick,some,shuffled,lower,count,chem,lcm} from '../data.js?v=20261231-kj2';
import {atom,ionCrowd,table,tile} from '../figures.js?v=20261231-kj2';

// Nitrides of sodium and potassium are left out: they hardly exist.
const anySalt=()=>{for (;;) {const c=pick(cations),a=pick(anions);if (a.s!=='N'||!['Na','K'].includes(c.s)) return salt(c,a);}};
const makers=light.filter(e=>chargeOf(e)&&!['H','Be','B','P'].includes(e.s)),plural=(n,word='elektron')=>`${n===1?'ett':count(n)} ${word}${n===1?'':'er'}`;
const ionShells=e=>{const q=chargeOf(e),s=[...e.shells];if (q>0) s.pop();else s[s.length-1]=8;return s;};
const formed=e=>{const q=chargeOf(e);return `${e.n} ${q>0?'avgir':'tar opp'} ${plural(Math.abs(q))} og får fullt ytterste skall. Ionet er ${ion(e)}.`;};
const flat=t=>`<span class="kx-ionchip ${/⁺/.test(t)?'is-plus':'is-minus'}">${t}</span>`;

const make={id:'ion-make',look:'build',weight:1.3,make() {
  const e=pick(makers),q=chargeOf(e),goal=e.z-q;return {form:'custom',q:`Gjør ${lower(e.n)}atomet om til ionet det vanligvis danner.`,key:e.s,figure:'<div data-model></div>',e:formed(e),cls:'kx-build',
    mount(kit) {
      let n=e.z;const model=kit.root.querySelector('[data-model]'),room=[2,8,8,8],spread=k=>room.map(r=>{const v=Math.min(r,k);k-=v;return v;}).filter(Boolean);
      kit.answer.innerHTML=`<div class="kx-electrons"><button type="button" class="kx-big" data-by="-1">Fjern elektron</button><button type="button" class="kx-big" data-by="1">Legg til elektron</button></div><p class="kx-count"><b>${e.z}</b> protoner <span>·</span> <b data-n></b> elektroner</p>`;
      const paint=(done=false)=>{const s=spread(n),q=e.z-n;model.innerHTML=atom(s,{core:e.z+'+',still:true,of:Math.max(e.shells.length,s.length),charge:done&&q?signed(q):'',label:`Skallmodell med ${e.z} protoner og ${n} elektroner`});kit.answer.querySelector('[data-n]').textContent=n;kit.answer.querySelector('[data-by="-1"]').disabled=n<=1;kit.answer.querySelector('[data-by="1"]').disabled=n>=26;kit.refresh?.();};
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
  return {form:'choice',q:'Hvilken ladning får ionene når atomene i den markerte gruppen får fullt ytterste skall?',key:String(g),figure:table({heads:Math.random()<.6,mark:Object.fromEntries(columnOf(g).map(s=>[s,{cls:'is-mark'}]))}),options:['1+','2+','3+','3−','2−','1−'],keep:true,a:chargeName(q),e:`Atomene i gruppe ${g} har ${plural(list[0].outer,'ytterelektron')}. De ${q>0?'avgir':'tar opp'} ${plural(Math.abs(q))}.`};
}};
// Direction and sign belong together: giving away electrons makes the ion positive.
const becomes={id:'ion-becomes',look:'atoms',quiz:true,make() {
  const e=pick(makers.filter(x=>x.z>2)),q=chargeOf(e),n=Math.abs(q),say=(give,k,c)=>`${give?'Avgir':'Tar opp'} ${plural(k)} og blir ${e.s}${signed(c)}`,right=say(q>0,n,q),options=[right,say(q>0,n,-q),say(q<0,n,q>0?-n:n),say(q<0,8-n,q>0?n-8:8-n)];
  return {form:'choice',q:`Hva skjer når ${lower(e.n)}atomet blir et ion?`,key:e.s,figure:atom(e.shells,{core:e.s}),options:[...new Set(options)],a:right,e:formed(e),after:root=>{root.querySelector('.kx-fig').innerHTML=atom(ionShells(e),{core:e.s,still:true,of:e.shells.length,charge:signed(q)});}};
}};
const ionCard={id:'ion-card',look:'numbers',weight:1.1,make() {
  const e=pick(makers.filter(x=>x.z>2)),q=chargeOf(e);
  return {form:'numbers',top:true,q:'Fyll ut for ionet.',key:e.s,figure:`<div class="kx-formula">${ion(e)}</div>`,fields:[{label:'Protoner',a:e.z},{label:'Elektroner',a:e.z-q},{label:'Elektronskall',a:ionShells(e).length}],inline:true,e:`Antall protoner er atomnummeret. Ladningen ${chargeName(q)} betyr ${plural(Math.abs(q))} ${q>0?'færre':'mer'} enn protoner.`.replace('elektroner mer','elektroner flere')};
}};
const same={id:'ion-same',look:'ticks',make() {
  const noble=pick([by.Ne,by.Ar]),good=shuffled(noble.z===10?['O²⁻','F⁻','Na⁺','Mg²⁺','Al³⁺']:['S²⁻','Cl⁻','K⁺','Ca²⁺']).slice(0,pick([2,3])),bad=shuffled(noble.z===10?['Cl⁻','K⁺','Li⁺','S²⁻','Ca²⁺']:['F⁻','Na⁺','Br⁻','O²⁻','Mg²⁺']).slice(0,5-good.length);
  return {form:'multi',q:`Hvilke ioner har like mange elektroner som ${lower(noble.n)}?`,key:[...good,...bad].sort().join(),options:[...good.map(t=>({html:flat(t),ok:true})),...bad.map(t=>({html:flat(t),ok:false}))],e:`${noble.n} har ${noble.z} elektroner. Trekk fra ladningen for positive ioner, og legg til for negative.`};
}};

// Blocks as wide as the charge: the salt is neutral when the two rows are equally long. The formula grows beside them.
const block=(e,named)=>`<i class="kx-block ${chargeOf(e)>0?'is-plus':'is-minus'}" style="--q:${named?1:Math.abs(chargeOf(e))}">${named?e.s:ion(e)}</i>`;
const weigh=(id,hidden)=>({id,look:'build',weight:1.4,make() {
  const s=anySalt();if (s.nc+s.na>5) return this.make();
  return {form:'custom',q:hidden?`Finn det minste antallet ioner som gir et nøytralt salt av ${lower(s.c.n)} og ${lower(s.a.n)}.`:`Bygg det nøytrale saltet av ${ion(s.c)} og ${ion(s.a)}.`,key:s.formula,cls:'kx-weigh',e:`${s.nc} ${ion(s.c)} og ${s.na} ${ion(s.a)} gir ${s.nc*chargeOf(s.c)===1?'én positiv og én negativ ladning':`${s.nc*chargeOf(s.c)} positive og ${s.nc*chargeOf(s.c)} negative ladninger`}. Formelen er ${s.formula}, ${s.name}.`,
    mount(kit) {
      const have=[0,0],both=[s.c,s.a],part=(e,n)=>n?n>1?chem(e.s+n):e.s:'';
      kit.answer.innerHTML=`<div class="kx-scale"><div>${both.map((e,i)=>`<div class="kx-chargerow"><button type="button" class="kx-round" data-i="${i}" data-by="-1" aria-label="Ta bort ${e.n}">−</button><button type="button" class="kx-round" data-i="${i}" data-by="1" aria-label="Legg til ${e.n}">+</button><b class="kx-ionname">${hidden?e.s:ion(e)}</b><div class="kx-lane" aria-live="polite"></div></div>`).join('')}</div><div class="kx-made" aria-live="polite"></div></div>`;
      const paint=()=>{both.forEach((e,i)=>{kit.answer.querySelectorAll('.kx-lane')[i].innerHTML=block(e,hidden&&!kit.over).repeat(have[i])+`<span class="kx-hide">${have[i]} ${e.n}</span>`;});kit.answer.querySelector('.kx-made').textContent=part(s.c,have[0])+part(s.a,have[1]);kit.refresh?.();};
      kit.answer.querySelectorAll('[data-i]').forEach(b=>b.onclick=()=>{if (kit.over) return;const i=+b.dataset.i;have[i]=Math.max(0,Math.min(hidden?6:Math.floor(9/Math.abs(chargeOf(both[i]))),have[i]+ +b.dataset.by));paint();});paint();
      return {ready:()=>have[0]&&have[1],check() {const ok=have[0]===s.nc&&have[1]===s.na,even=have[0]*chargeOf(s.c)===-have[1]*chargeOf(s.a),p=have[0]*chargeOf(s.c),m=-have[1]*chargeOf(s.a);if (ok&&hidden) setTimeout(paint);return {ok,message:even?'Ladningene går opp i null, men det holder med færre ioner.':hidden?'Ladningene går ikke opp i null. Hvor mange elektroner avgir eller tar hvert atom opp?':`Nå er det ${p} positive og ${m} negative ladninger.`};},solve() {have[0]=s.nc;have[1]=s.na;setTimeout(paint);paint();}};
    }};
}});
// Two by two salts. write: the student types every formula. pick: every square offers the same two atoms in different numbers.
const four=(c,a)=>{const two=list=>{for (;;) {const t=some(list.map(s=>by[s]),2);if (chargeOf(t[0])!==chargeOf(t[1])) return t;}};return [two(c),two(a)];};
const squares=(c,a,cell,head)=>`<div class="kx-grid"><span></span>${a.map(head).join('')}${c.map((x,i)=>head(x)+a.map((y,k)=>cell(i*2+k,x,y)).join('')).join('')}</div>`;
const small=t=>t.replace(/\d/g,d=>'₀₁₂₃₄₅₆₇₈₉'[d]),flatText=t=>t.replace(/[₀-₉]/g,d=>'₀₁₂₃₄₅₆₇₈₉'.indexOf(d)).replace(/\s/g,'').toLowerCase();
const write={id:'salt-write',look:'grid',weight:1.4,make() {
  const [c,a]=four(['Li','Na','K','Mg','Ca','Al'],['F','Cl','Br','O','S']),all=c.flatMap(x=>a.map(y=>salt(x,y)));
  return {form:'custom',q:'Skriv formelen til de fire saltene.',key:all.map(x=>x.formula).sort().join(),cls:'kx-writing',e:'Summen av ladningene må bli null. Tallet nede til høyre forteller hvor mange ioner det er av hver type.',
    mount(kit) {
      kit.answer.innerHTML=squares(c,a,(i,x,y)=>`<input class="kx-write" data-i="${i}" autocomplete="off" autocapitalize="off" spellcheck="false" maxlength="8" aria-label="Formelen til saltet av ${ion(x)} og ${ion(y)}">`,e=>`<b class="kx-gridhead">${flat(ion(e))}</b>`);
      const boxes=[...kit.answer.querySelectorAll('input')],right=i=>flatText(boxes[i].value)===flatText(all[i].formula),mark=()=>boxes.forEach((b,i)=>{b.className='kx-write '+(right(i)?'is-right':'is-wrong');if (right(i)) {b.value=all[i].formula;b.readOnly=true;}});
      boxes.forEach((b,i)=>{b.oninput=()=>{const at=b.selectionStart;b.value=small(b.value);b.setSelectionRange(at,at);b.classList.remove('is-wrong');kit.refresh();};b.onkeydown=e=>{if (e.key==='Enter') {e.preventDefault();const next=boxes.find(x=>!x.value.trim());if (next) next.focus();else kit.check();}};});
      return {ready:()=>boxes.every(b=>b.value.trim()),check() {const n=boxes.filter((_,i)=>right(i)).length;mark();return {ok:n===4,message:`${n} av 4 formler er riktige.`};},solve() {boxes.forEach((b,i)=>{b.value=all[i].formula;});mark();}};
    }};
}};
const choose={id:'salt-choose',look:'grid',weight:1.4,make() {
  const [c,a]=four(['Li','Na','K','Rb','Mg','Ca','Sr','Ba','Al'],['F','Cl','Br','I','O','S']),all=c.flatMap(x=>a.map(y=>salt(x,y))),lists=all.map(s=>shuffled([s.formula,...some(wrongSalts(s).filter(f=>!/[₄₅]/.test(f)),4)]));
  return {form:'custom',q:'Klikk i en rute og velg riktig formel for saltet.',key:all.map(x=>x.formula).sort().join(),cls:'kx-choosing',e:c.map(x=>`${x.s} danner ${ion(x)}`).join(' og ')+', '+a.map(y=>`${y.s} danner ${ion(y)}`).join(' og ')+'. Summen av ladningene må bli null.',
    mount(kit) {
      const said=all.map(()=>''),fixed=all.map(()=>false);let at=0;
      kit.answer.innerHTML=`<div class="kx-chooser">${squares(c,a,(i,x,y)=>`<button type="button" class="kx-square" data-i="${i}"></button>`,e=>`<b class="kx-gridhead">${tile(e,{name:false,z:false})}</b>`)}<div class="kx-menu" role="group" aria-label="Formler"></div></div>`;
      const cells=[...kit.answer.querySelectorAll('.kx-square')],menu=kit.answer.querySelector('.kx-menu');
      const paint=wrong=>{cells.forEach((b,i)=>{b.textContent=said[i];b.className='kx-square'+(i===at&&!kit.over&&!fixed[i]?' is-open':'')+(fixed[i]?' is-right':wrong?.includes(i)?' is-wrong':'');b.disabled=fixed[i];b.setAttribute('aria-label',`${all[i].c.n} og ${lower(all[i].a.n)}: ${said[i]||'velg formel'}`);});
        menu.innerHTML=at===null||kit.over?'':lists[at].map(f=>`<button type="button" class="kx-chip ${said[at]===f?'is-held':''}">${f}</button>`).join('');menu.querySelectorAll('button').forEach(b=>b.onclick=()=>{const byKey=document.activeElement===b;said[at]=b.textContent;const next=said.findIndex(x=>!x);if (next>=0) at=next;paint();if (byKey) cells[at].focus({preventScroll:true});});kit.refresh?.();};
      cells.forEach((b,i)=>b.onclick=()=>{if (kit.over||fixed[i]) return;at=i;paint();menu.querySelector('button')?.focus({preventScroll:true});});paint();
      return {ready:()=>said.every(Boolean),check() {const wrong=[];all.forEach((s,i)=>{if (said[i]===s.formula) fixed[i]=true;else wrong.push(i);});at=wrong[0]??null;paint(wrong);return {ok:!wrong.length,message:`${4-wrong.length} av 4 formler er riktige.`};},solve() {all.forEach((s,i)=>{said[i]=s.formula;fixed[i]=true;});at=null;paint();}};
    }};
}};
const liar=(id,pool)=>({id,look:'formulas',quiz:true,make() {
  const list=[];while (list.length<4) {const s=salt(pick(pool[0]),pick(pool[1]));if (s.a.s==='N'&&['Na','K'].includes(s.c.s)) continue;if (!list.some(x=>x.formula===s.formula)) list.push(s);}
  const bad=list[0],near=wrongSalts(bad).filter(f=>!/[₄₅]/.test(f)),wrong=near[Math.floor(Math.random()*Math.min(4,near.length))];
  return {form:'choice',q:'Tre av formlene er riktige. Hvilken er feil?',key:list.map(s=>s.formula).sort().join()+wrong,options:[wrong,...list.slice(1).map(s=>s.formula)],a:wrong,e:`${bad.c.s} danner ${ion(bad.c)} og ${bad.a.s} danner ${ion(bad.a)}. Da blir formelen ${bad.formula}.`};
}});
const parts={id:'salt-parts',look:'formula',quiz:true,make() {
  const s=anySalt(),qc=chargeOf(s.c),qa=chargeOf(s.a),say=(a,b)=>`${s.c.s+signed(a)} og ${s.a.s+signed(b)}`,right=say(qc,qa),wrong=[...new Set([say(s.nc,-s.na),say(qc,-(Math.abs(qa)%3+1)),say(qc%3+1,qa),say(-qa,-qc),say(1,-1),say(2,-2)])].filter(x=>x!==right).slice(0,3);
  return {form:'choice',top:true,q:'Hvilke ioner er saltet satt sammen av?',key:s.formula,figure:`<div class="kx-formula">${s.formula}</div>`,options:[right,...wrong],a:right,e:`${s.c.n} står i gruppe ${s.c.group} og ${lower(s.a.n)} i gruppe ${s.a.group}. ${s.nc} ${ion(s.c)} og ${s.na} ${ion(s.a)} gir ladning null.`};
}};
// Every name has two formulas with the same atoms, so the charges have to be used.
const names={id:'salt-names',look:'match',weight:1.2,make() {
  const list=[];while (list.length<3) {const s=anySalt();if (!list.some(x=>x.formula===s.formula)) list.push(s);}
  return {form:'place',look:'slots',loose:true,cls:'is-names',q:'Finn riktig formel til hvert salt. Tre formler blir til overs.',key:list.map(s=>s.formula).sort().join(),chips:list.flatMap(s=>[{text:s.formula,to:s.formula},{text:pick(wrongSalts(s).filter(f=>!/[₄₅]/.test(f)).slice(0,3)),to:null}]),places:list.map(s=>({id:s.formula,title:s.name,name:s.name})),e:list.map(s=>`${s.nc>1?s.nc+' ':''}${ion(s.c)} og ${s.na>1?s.na+' ':''}${ion(s.a)} gir ${s.formula}.`).join(' ')};
}};
const lacking={id:'salt-lacking',look:'balls',weight:1.2,quiz:true,make() {
  for (;;) {
    const s=anySalt(),k=pick([1,2,3]),full=[s.nc*k,s.na*k],both=[s.c,s.a],q=both.map(chargeOf);if (full[0]+full[1]>8||full[0]+full[1]<4) continue;
    const side=pick([0,1].filter(i=>full[i]>1)),gone=1+Math.floor(Math.random()*(full[side]-1)),have=full.map((n,i)=>n-(i===side?gone:0)),say=(i,n)=>`${n} ${ion(both[i])}`,open=[0,1].flatMap(i=>[1,2,3,4].map(n=>[i,n])).filter(([i,n])=>(have[0]+(i?0:n))*q[0]+(have[1]+(i?n:0))*q[1]!==0),wrong=[...some(open.filter(o=>o[0]===side&&Math.abs(o[1]-gone)<3),2),...some(open.filter(o=>o[0]!==side&&o[1]<4),1)],list=h=>[...Array(h[0]).fill(s.c),...Array(h[1]).fill(s.a)];
    if (wrong.length<3) continue;
    return {form:'choice',q:'Hva må legges til for at saltet skal bli nøytralt?',key:s.formula+have,figure:ionCrowd(list(have),{r:30,perRow:3,label:list(have).map(e=>ion(e)).join(', ')}),options:[say(side,gone),...wrong.map(o=>say(...o))],a:say(side,gone),e:`Figuren har ${have[0]*q[0]} ${have[0]*q[0]>1?'positive':'positiv'} og ${-have[1]*q[1]} ${have[1]*q[1]<-1?'negative ladninger':'negativ ladning'}. Med ${say(side,gone)} går det opp, og saltet er ${s.formula}.`,after:root=>{root.querySelector('.kx-fig').innerHTML=ionCrowd(list(full),{r:30,perRow:3,label:list(full).map(e=>ion(e)).join(', ')});}};
  }
}};
// One ion is exchanged for another with a different charge. bare: the charges are not shown.
const swap=(id,bare)=>({id,look:'formula',weight:1.1,quiz:!bare,make() {
  const metal=Math.random()<.6,s=anySalt(),old=metal?s.c:s.a,e=pick((metal?cations:anions).filter(e=>Math.abs(chargeOf(e))!==Math.abs(chargeOf(old)))),t=metal?salt(e,s.a):salt(s.c,e);if (t.a.s==='N'&&['Na','K'].includes(t.c.s)) return this.make();
  const naive=metal?formulaOf(e.s,s.nc,s.a.s,s.na):formulaOf(s.c.s,s.nc,e.s,s.na),wrong=[...new Set([naive,...shuffled(wrongSalts(t).filter(f=>!/[₄₅]/.test(f)))])].filter(f=>f!==t.formula).slice(0,3),name=x=>bare?lower(x.n):ion(x);
  return {form:'choice',top:true,q:`Vi bytter ut ${name(old)} med ${name(e)}. Hvilken formel får saltet?`,key:s.formula+e.s,figure:`<div class="kx-formula">${s.formula} → <span class="kx-gap">?</span></div>`,options:[t.formula,...wrong],a:t.formula,e:`${t.nc} ${ion(t.c)} og ${t.na} ${ion(t.a)} gir ladning null. Saltet er ${t.name}.`};
}});
const letters={id:'salt-letters',look:'text',weight:1.2,quiz:true,make() {
  const g=pick([1,2,13]),h=pick([16,17]),qc=({1:1,2:2,13:3})[g],qa=({16:2,17:1})[h],all=lcm(qc,qa),right=formulaOf('X',all/qc,'Y',all/qa),wrong=['XY','X₂Y','XY₂','X₂Y₃','X₃Y₂','XY₃'].filter(f=>f!==right);
  return {form:'choice',q:`Grunnstoff X står i gruppe ${g} og Y i gruppe ${h}. Hvilken formel får saltet?`,key:g+'-'+h,options:[right,...some(wrong,3)],a:right,e:`X danner X${signed(qc)} og Y danner Y${signed(-qa)}. ${all/qc} X og ${all/qa} Y gir ladning null.`};
}};
const spot={id:'salt-spot',look:'table',weight:1.1,make() {
  const q=pick([1,2,3]),a=pick([by.O,by.Cl,by.S,by.Br]),qa=Math.abs(chargeOf(a)),all=lcm(q,qa),f=formulaOf('M',all/q,a.s,all/qa),list=[1,2,3,0].map(k=>k?pick(elements.filter(e=>chargeOf(e)===k&&e.s!=='H'&&e.period>1&&e.period<6&&!['Ga','In'].includes(e.s))):pick(elements.filter(e=>[17,18].includes(e.group)&&e.period>1&&e.period<6&&e!==a))),right=list[q-1];
  return {form:'table',q:`Et metall M danner saltet ${f}. Hvilken markert rute kan M stå i?`,key:f+list.map(e=>e.s).join(),table:table({click:true,mark:Object.fromEntries(list.map(e=>[e.s,{cls:'is-mark'}]))}),only:list.map(e=>e.s),a:[right.s],reveal:list.map(e=>e.s),e:`${a.s} har ladning ${chargeName(chargeOf(a))}. Da må M ha ladning ${chargeName(q)}, og det har metallene i gruppe ${right.group}.`};
}};
const heavy=[['Rb','Cs','Sr','Ba','Mg','Ca','Al','K'].map(s=>by[s]),['Br','I','S','Cl','O','F'].map(s=>by[s])];

const number={id:'read-count',look:'numbers',weight:1.2,make() {
  const s=anySalt(),n=pick([2,3,4,5]);if (s.nc+s.na<3) return this.make();
  return {form:'numbers',top:true,q:'Hvor mange ioner er det av hver type?',key:n+s.formula,figure:`<div class="kx-formula">${n}${s.formula}</div>`,fields:[{label:ion(s.c),name:s.c.n,a:n*s.nc},{label:ion(s.a),name:anionName[s.a.s],a:n*s.na}],inline:true,e:`Hver ${s.formula} har ${s.nc} ${ion(s.c)} og ${s.na} ${ion(s.a)}. Tallet foran gjelder begge.`};
}};
const expression=(s,n)=>(n>1?n:'')+s.formula;
// The ions lie in one pile. The neutral unit has to be found before the number in front.
const readPicture={id:'read-picture',look:'balls',weight:1.2,quiz:true,make() {
  const s=salt(pick([by.Na,by.K,by.Mg,by.Ca,by.Li,by.Al]),pick([by.Cl,by.F,by.O,by.S,by.Br])),n=pick([2,2,3]);if (s.nc+s.na<3||n*(s.nc+s.na)>12) return this.make();
  const all=[...Array(n*s.nc).fill(s.c),...Array(n*s.na).fill(s.a)];let pile=shuffled(all);while (pile.slice(0,n*s.nc).every(e=>e===s.c)) pile=shuffled(all);
  const right=expression(s,n),wrong=[...new Set([formulaOf(s.c.s,s.nc*n,s.a.s,s.na*n),expression(s,n*Math.max(s.nc,s.na)),expression({formula:formulaOf(s.c.s,s.na,s.a.s,s.nc)},n),expression(s,n+1),s.formula])].filter(x=>x!==right).slice(0,3);
  return {form:'choice',q:'Hvilket uttrykk passer til alle ionene på figuren?',key:right,figure:ionCrowd(pile,{r:27,perRow:pile.length>9?4:3,label:pile.map(e=>ion(e)).join(', ')}),options:[right,...wrong],a:right,e:`Den minste nøytrale enheten er ${s.nc} ${ion(s.c)} og ${s.na} ${ion(s.a)}, altså ${s.formula}. Figuren har nok ioner til ${count(n)} slike: ${right}.`};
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
  const [f,n]=pick([['Al2(CO3)3',1],['Al2(CO3)3',2],['Na2CO3',2],['Na2CO3',3],['Fe2(CO3)3',1],['CaCO3',3],['K2CO3',2],['Fe2(CO3)3',2],['Li2CO3',3]]),t=atomsIn(f);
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
const enough={id:'transfer-count',look:'numbers',weight:1.2,make() {
  const s=anySalt();if (s.nc===1&&s.na===1) return this.make();const qc=chargeOf(s.c),qa=-chargeOf(s.a);
  return {form:'numbers',q:`${s.c.n} reagerer med ${lower(s.a.n)}. Finn det minste antallet atomer som går opp, og hvor mange elektroner som flyttes.`,key:s.formula,fields:[{label:s.c.n+'atomer',a:s.nc},{label:s.a.n+'atomer',a:s.na},{label:'Elektroner som flyttes',a:s.electrons}],e:`Hvert ${lower(s.c.n)}atom avgir ${count(qc)}, og hvert ${lower(s.a.n)}atom tar opp ${count(qa)}: ${s.nc} · ${qc} = ${s.na} · ${qa} = ${s.electrons} elektroner. Formelen er ${s.formula}.`};
}};
const half={id:'transfer-half',look:'formulas',weight:1.1,quiz:true,make() {
  const e=pick(makers),q=chargeOf(e),n=Math.abs(q),el=k=>`${k>1?k:''}e⁻`,give=(k,c)=>`${e.s} → ${e.s}${signed(c)} + ${el(k)}`,take=(k,c)=>`${e.s} + ${el(k)} → ${e.s}${signed(c)}`;
  const right=q>0?give(n,n):take(n,-n),wrong=q>0?[take(n,n),give(n,-n),n>1?give(1,n):give(2,n)]:[give(n,-n),take(n,n),n>1?take(1,-n):take(2,-n)];
  return {form:'choice',q:`Hvilken likning viser hva som skjer med ${lower(e.n)}atomet når det danner et ion?`,key:e.s,options:[right,...wrong],a:right,cls:'is-two',e:`${formed(e)} Ladningen er like stor på begge sider av pila.`};
}};
const roles={id:'transfer-roles',look:'sort',weight:1.1,make() {
  const pool={1:['Li','Na','K','Rb'],2:['Mg','Ca','Sr','Ba'],'-1':['F','Cl','Br','I'],'-2':['O','S','Se']},two=pick(['1','2']),other=pick(['-1','-2']),chips=Object.entries(pool).flatMap(([q,list])=>some(list,q===two||q===other?2:1).map(s=>({html:tile(by[s],{name:false,z:false}),label:by[s].n,to:q})));
  return {form:'place',q:'Hva gjør atomene når de danner ioner?',key:chips.map(c=>c.label).sort().join(),chips,places:[['1','Avgir ett elektron'],['2','Avgir to elektroner'],['-2','Tar opp to elektroner'],['-1','Tar opp ett elektron']].map(([id,title])=>({id,title})),e:'Atomer med få ytterelektroner avgir dem. Atomer som mangler få på åtte, tar opp det de mangler.'};
}};

export const ionsalts={charged:[make,what,sortCharge,column,becomes,ionCard,same],build:[weigh('salt-weigh',false),lacking,swap('salt-swap',false),liar('salt-liar',[cations,anions]),parts,names],hard:[weigh('salt-weigh-hard',true),write,choose,swap('salt-swap-hard',true),liar('salt-liar-hard',heavy),letters,spot],interpret:[number,readPicture,digit,unknown,atomsCount],transfer:[move,enough,half,roles]};
