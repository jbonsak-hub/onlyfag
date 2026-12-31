// Atoms and the periodic table: build, find, sort and compare.
import {elements,by,light,groups,families,wall,transition,chargeOf,ion,inGroup,inPeriod,pick,some,shuffled,lower,upTo,count} from '../data.js?v=20261231-kj2';
import {atom,ball,svg,text,table,tile} from '../figures.js?v=20261231-kj2';

const two=n=>n===1?'ett':count(n),dash=e=>e.shells.join('–'),electrons=n=>`${two(n)} ytter${n===1?'elektron':'elektroner'}`;
const facts=e=>`${e.n} har ${e.shells.length} elektronskall og ${e.outer} ${e.outer===1?'ytterelektron':'ytterelektroner'}. Da står det i periode ${e.period} og gruppe ${e.group}.`;
const tiles=(right,wrong,opt)=>[right,...wrong].map(e=>({v:e.s,html:tile(e,opt),label:e.n}));
const near=(e,n,pool=elements)=>{const close=shuffled(pool.filter(x=>x!==e&&(x.period===e.period&&Math.abs(x.outer-e.outer)<=2||x.outer===e.outer))),rest=shuffled(pool.filter(x=>x!==e&&!close.includes(x)));return [...close,...rest].slice(0,n);};

// The student decides the number of shells and how many electrons each one gets. Nothing stops at the right number.
const build={id:'atom-build',look:'build',weight:1.2,make() {
  const e=pick(light.filter(x=>x.z>4)),byPlace=Math.random()<.4;return {form:'custom',q:byPlace?`Bygg det nøytrale atomet i periode ${e.period} og gruppe ${e.group}.`:`Bygg et nøytralt ${lower(e.n)}atom.`,key:e.s+byPlace,figure:'<div data-model></div>',e:facts(e),cls:'kx-build',
    mount(kit) {
      let have=[0];const model=kit.root.querySelector('[data-model]');
      const paint=()=>{const focus=document.activeElement?.closest?.('.kx-shells')&&document.activeElement.dataset.do;
        model.innerHTML=atom(have,{core:byPlace&&!kit.over?'?':e.s,of:4,still:true,outer:false,label:`Modell med ${have.join(', ')} elektroner i skallene`});
        kit.answer.innerHTML=`<div class="kx-shells">${have.map((n,i)=>`<div class="kx-shellrow"><span>Skall ${i+1}</span><button type="button" data-do="${i}-" aria-label="Ta bort et elektron i skall ${i+1}">−</button><b aria-live="polite">${n}</b><button type="button" data-do="${i}+" aria-label="Legg til et elektron i skall ${i+1}">+</button></div>`).join('')}<div class="kx-shellmore"><button type="button" data-do="more">Nytt skall</button><button type="button" data-do="less" ${have.length<2?'disabled':''}>Fjern skall</button></div></div>`;
        kit.answer.querySelectorAll('[data-do]').forEach(b=>{b.disabled||=kit.over;b.onclick=()=>act(b.dataset.do);});if (focus) kit.answer.querySelector(`[data-do="${focus}"]:not(:disabled)`)?.focus({preventScroll:true});kit.refresh?.();};
      const act=what=>{if (kit.over) return;if (what==='more') {if (have.length<6) have.push(0);}else if (what==='less') have.pop();else {const i=parseInt(what,10);have[i]=Math.max(0,Math.min(18,have[i]+(what.endsWith('+')?1:-1)));}paint();};paint();
      const total=()=>have.reduce((a,b)=>a+b);
      return {ready:()=>total()>0,check() {const ok=have.join()===e.shells.join();if (ok) setTimeout(paint);return {ok,message:total()!==e.z?`Du har plassert ${total()} elektroner. Hvor mange protoner har atomet?`:'Antallet elektroner er riktig, men de er feil fordelt på skallene.'};},
        solve() {have=[...e.shells];setTimeout(paint);}};
    }};
}};
const which={id:'atom-which',look:'atoms',make() {
  const e=pick(light.filter(x=>x.z>4)),others=near(e,3,light.filter(x=>x.z>2));
  return {form:'choice',q:`Hvilken modell viser ${lower(e.n)}?`,key:e.s,options:[e,...others].map(x=>({v:x.s,html:atom(x.shells,{label:`Skallmodell med ${x.shells.join(', ')} elektroner`})})),a:e.s,picks:'is-wide',e:facts(e)};
}};
const home={id:'atom-home',look:'table',weight:1.2,quiz:false,make() {
  const e=pick(elements.filter(x=>x.z>2&&x.period<=5));
  return {form:'table',q:'Klikk på ruten der dette atomet hører hjemme.',key:e.s,figure:atom(e.shells),table:table({click:true}),a:[e.s],reveal:[e.s],e:facts(e)};
}};
const clue={id:'atom-clue',look:'text',quiz:true,make() {
  const e=pick(light.filter(x=>x.z>2&&x.outer!==4)),q=chargeOf(e),lack=8-e.outer,row=pick(elements.filter(x=>x.period===e.period&&x.group!==e.group)),mate=pick(elements.filter(x=>x.group===e.group&&x.period!==e.period&&x.s!=='H'));
  const clues=[`Atomet har like mange elektronskall som ${lower(row.n)} og ${electrons(e.outer)}.`,`Atomet har like mange ytterelektroner som ${lower(mate.n)} og ${two(e.shells.length)} elektronskall.`];
  if (lack&&lack<4) clues.push(`Atomet har ${two(e.shells.length)} elektronskall og mangler ${lack===1?'ett elektron':two(lack)+' elektroner'} på å få fullt ytterste skall.`);
  if (q&&!['H','Be','B','P'].includes(e.s)) {const noble=elements.find(x=>x.z===e.z-q);clues.push(`Når atomet ${q>0?'avgir':'tar opp'} ${Math.abs(q)===1?'ett elektron':two(Math.abs(q))+' elektroner'}, får det like mange elektroner som ${lower(noble.n)}.`);}
  const said=pick(clues);return {form:'choice',q:said+' Hvilket grunnstoff er det?',key:e.s+said,options:tiles(e,near(e,3),{z:false}),a:e.s,e:facts(e)};
}};
const errors=['Det ytterste skallet har for mange elektroner','Det ytterste skallet har for få elektroner','Et indre skall er ikke fullt','Ingenting, tegningen er riktig'];
const error={id:'atom-error',look:'atom',quiz:true,make() {
  const kind=pick([0,1,2,3]),e=pick(light.filter(x=>x.shells.length>1&&(kind!==0||x.outer<7)&&(kind!==1||x.outer>1)&&(kind!==2||x.shells.length>2))),s=[...e.shells];
  if (kind===0) s[s.length-1]++;if (kind===1) s[s.length-1]--;if (kind===2) s[1]-=pick([1,2]);
  return {form:'choice',q:`Tegningen skal vise et nøytralt ${lower(e.n)}atom. Hva er feil?`,key:e.s+kind,figure:atom(s,{core:e.z+'+',label:`Skallmodell med ${e.z} protoner og ${s.join(', ')} elektroner`}),options:errors,keep:true,a:errors[kind],e:`Et nøytralt ${lower(e.n)}atom har ${e.z} protoner og ${e.z} elektroner, fordelt ${dash(e)}.`};
}};
const mate={id:'atom-mate',look:'atom',quiz:true,make() {
  const e=pick(light.filter(x=>x.z>2)),row=Math.random()<.4,same=pick(elements.filter(x=>x!==e&&x.s!=='H'&&x.s!=='He'&&(row?x.period===e.period&&x.group!==e.group:x.group===e.group))),others=some(elements.filter(x=>x.s!=='H'&&x.s!=='He'&&x.group!==e.group&&x.period!==e.period),3);
  return {form:'choice',q:`Hvilket grunnstoff står i samme ${row?'periode':'gruppe'} som atomet på figuren?`,key:e.s+same.s,figure:atom(e.shells),options:tiles(same,others),a:same.s,e:row?`Begge har ${e.shells.length} elektronskall. ${facts(e)}`:`Begge har ${e.outer} ${e.outer===1?'ytterelektron':'ytterelektroner'}. ${facts(e)}`};
}};

const card={id:'fact-card',look:'numbers',weight:1.3,make() {
  const e=pick(elements.filter(x=>x.z>2&&x.period<=5)),back=Math.random()<.5,draw=root=>{const fig=root.querySelector('.kx-fig');if (fig) fig.innerHTML=atom(e.shells,{core:e.s});};
  if (back) return {form:'numbers',q:`Et nøytralt atom har ${two(e.shells.length)} elektronskall og ${electrons(e.outer)}. Hvor står det, og hvor mange protoner har det?`,key:e.s+'b',fields:[{label:'Periode',a:e.period},{label:'Gruppe',a:e.group},{label:'Protoner',a:e.z}],e:facts(e)};
  return {form:'numbers',q:`Fyll ut for et nøytralt ${lower(e.n)}atom.`,key:e.s,figure:`<div class="kx-bigtile">${tile(e,{z:false})}</div>`,fields:[{label:'Elektroner i alt',a:e.z},{label:'Elektronskall',a:e.shells.length},{label:'Ytterelektroner',a:e.outer}],e:facts(e),after:draw};
}};
const family={id:'fact-family',look:'sort',weight:1.2,make() {
  const g=some([1,2,17,18],3).sort((a,b)=>a-b),chips=shuffled(g.flatMap(k=>some(inGroup(k),k===g[0]?2:2).map(e=>({html:tile(e,{name:false}),label:e.n,to:String(k)}))));
  return {form:'place',q:'Sorter grunnstoffene i riktig gruppe.',key:chips.map(c=>c.label).sort().join(),chips,places:g.map(k=>({id:String(k),title:families[k][0].toUpperCase()+families[k].slice(1)})),e:g.map(k=>`Gruppe ${k}: ${families[k]}.`).join(' ')};
}};
const odd={id:'fact-odd',look:'tiles',quiz:true,make() {
  const how=pick(['outer','shells','charge']),row=how==='shells',g=pick(how==='charge'?[1,2,16,17]:[1,2,14,15,16,17]),p=pick([2,3,4]),fit=e=>e.s!=='H'&&e.s!=='He'&&e.period<6&&(how!=='charge'||chargeOf(e)&&!['Te','Be','B','P'].includes(e.s)),base=some((row?inPeriod(p):inGroup(g)).filter(fit),3);
  const out=pick(elements.filter(e=>fit(e)&&(row?Math.abs(e.period-p)===1:e.group!==g&&(how!=='charge'||chargeOf(e)!==chargeOf(base[0])))&&base.some(b=>row?Math.abs(b.group-e.group)<2:b.period===e.period)));
  if (base.length<3||!out) return odd.make();
  return {form:'choice',q:{outer:'Tre av atomene har like mange ytterelektroner. Hvilket skiller seg ut?',shells:'Tre av atomene har like mange elektronskall. Hvilket skiller seg ut?',charge:'Tre av grunnstoffene danner ioner med samme ladning. Hvilket skiller seg ut?'}[how],key:how+[...base,out].map(e=>e.s).sort().join(),options:tiles(out,base,{z:false}),a:out.s,
    e:{outer:`De tre andre har ${electrons(base[0].outer)}, og ${lower(out.n)} har ${count(out.outer)}.`,shells:`De tre andre har ${two(p)} elektronskall, og ${lower(out.n)} har ${count(out.shells.length)}.`,charge:`${out.n} danner ${ion(out)}. De tre andre danner ${base.map(e=>ion(e)).join(', ').replace(/, ([^,]*)$/,' og $1')}.`}[how]};
}};
const truth={id:'fact-true',look:'ticks',weight:1.1,make() {
  const e=pick(light.filter(x=>x.z>2)),off=(v,all)=>pick(all.filter(x=>x!==v)),says=[
    ['shells',n=>`Har ${two(n)} elektronskall`,e.shells.length,[1,2,3,4]],['outer',n=>`Har ${two(n)} ${n===1?'ytterelektron':'ytterelektroner'}`,e.outer,upTo(8)],['z',n=>`Har ${n} protoner i kjernen`,e.z,[e.z-2,e.z-1,e.z+1,e.z+2]],['group',n=>`Står i gruppe ${n}`,e.group,groups],['kind',k=>`Er et ${k}`,e.kind==='edelgass'?null:e.kind,['metall','ikke-metall']],
  ].filter(s=>s[2]!==null&&!(s[0]==='kind'&&e.kind==='halvmetall'));
  const chosen=some(says,4),flags=shuffled([true,false,Math.random()<.5,Math.random()<.5]);
  return {form:'multi',q:`Hva stemmer for ${lower(e.n)}? Huk av alt som er riktig.`,figure:`<div class="kx-bigtile">${tile(e)}</div>`,key:e.s+chosen.map((c,i)=>c[0]+flags[i]).sort().join(),options:chosen.map(([,say,v,all],i)=>({text:say(flags[i]?v:off(v,all)),ok:flags[i]})),e:facts(e)};
}};
// Two groups and two periods: neither the number of shells nor the outer electrons are enough alone.
const spread={id:'fact-spread',look:'match',make() {
  const g=some([1,2,13,14,15,16,17,18],2),low=g.every(x=>x<3)&&Math.random()<.5,list=[low?3:2,low?4:3].flatMap(p=>g.map(k=>light.find(e=>e.period===p&&e.group===k)));
  return {form:'place',look:'slots',q:'Plasser grunnstoffene ved riktig elektronfordeling.',key:list.map(e=>e.s).sort().join(),chips:list.map(e=>({html:tile(e,{name:false,z:false}),label:e.n,to:e.s})),places:shuffled(list).map(e=>({id:e.s,title:dash(e),name:dash(e)})),e:'Perioden gir antall skall, og gruppen gir antall ytterelektroner.'};
}};

// Lists where size or electronegativity changes one clear way: along a group, along a period, or down and to the left.
const clean=(list,key,gap)=>list.every((e,i)=>e[key]!==null&&(!i||e[key]-list[i-1][key]>=gap));
function line(n,key,ratio=1) {
  const gap=key==='r'?6:.12,pool=elements.filter(e=>e.s!=='H'&&e.s!=='He'&&(key==='r'||e.en!==null)&&!['Ga','Ge','In','Sn','As','Sb'].includes(e.s));
  for (;;) {const way=pick(['group','period','both']),g=pick([1,2,16,17,18]),p=pick([2,3]),set=way==='group'?pool.filter(e=>e.group===g):way==='period'?pool.filter(e=>e.period===p):pool,list=some(set,n).sort((a,b)=>a[key]-b[key]);
    const tidy=list.every((e,i)=>{if (!i) return true;const b=list[i-1],[big,small]=key==='r'?[e,b]:[b,e];return big.period>=small.period&&big.group<=small.group;});
    if (list.length===n&&tidy&&clean(list,key,gap)&&list.every((e,i)=>!i||e[key]>=list[i-1][key]*ratio)&&(way==='both'||new Set(list.map(e=>e[way])).size===1)) return {list,way};}
}
const why=(way,key)=>key==='r'?(way==='group'?'Nedover i en gruppe får atomene flere elektronskall og blir større.':way==='period'?'Mot venstre i en periode er det færre protoner som trekker på det samme skallet. Atomene blir større.':'Atomene blir større nedover og mot venstre i periodesystemet.')
  :(way==='group'?'Oppover i en gruppe er det færre skall, så kjernen trekker sterkere på elektronene i en binding.':way==='period'?'Mot høyre i en periode er det flere protoner og like mange skall. Kjernen trekker sterkere.':'Elektronegativiteten øker oppover og mot høyre i periodesystemet.');
const grown=(root,list)=>root.querySelectorAll('.kx-spot').forEach((s,i)=>{const e=list[i];s.querySelector('.kx-hold').insertAdjacentHTML('beforeend',`<span class="kx-grown" style="--w:${e.r*.42}px">${svg(100,100,ball(e.kind==='metall'?'metal':'plain',0,0,49))}</span>`);});
const bars=(root,list)=>root.querySelectorAll('.kx-spot').forEach((s,i)=>s.querySelector('.kx-hold').insertAdjacentHTML('beforeend',`<span class="kx-bar" style="--h:${Math.round(list[i].en/4*92)}px"><b>${list[i].en.toFixed(1).replace('.',',')}</b></span>`));
const order=key=>({id:'trend-order-'+key,look:'row',weight:1.3,make() {
  const {list,way}=line(pick([3,3,4]),key);
  return {form:'place',look:'row',q:key==='r'?'Sett atomene i rekkefølge etter størrelse.':'Sett grunnstoffene i rekkefølge etter elektronegativitet.',key:list.map(e=>e.s).join(),chips:list.map(e=>({html:tile(e,{name:false,z:false}),label:e.n,to:e.s})),places:list.map((e,i)=>({id:e.s,name:`plass ${i+1}`})),ends:key==='r'?['minst','størst']:['lavest','høyest'],e:why(way,key),after:root=>(key==='r'?grown:bars)(root,list)};
}});
const balls={id:'trend-balls',look:'balls',make() {
  const {list,way}=line(3,'r',1.28),big=list.at(-1).r,max=Math.min(.38,88/big);
  return {form:'place',look:'slots',cls:'is-balls',q:'Kulene viser tre atomer i riktig størrelsesforhold. Hvilket atom er hvilket?',key:list.map(e=>e.s).join(),chips:list.map(e=>({html:tile(e,{name:false,z:false}),label:e.n,to:e.s})),places:shuffled(list).map(e=>({id:e.s,name:'kule',html:svg(2*e.r*max+6,big*2*max+6,ball(e.kind==='metall'?'metal':'plain',0,0,e.r*max))})),e:why(way,'r')};
}};

function compass() {
  const c=15.5,h=21,x0=-9*c,y0=-3.5*h;let body='';
  for (const e of wall) body+=`<rect class="kx-ghost" x="${x0+(e.group-1)*c+1}" y="${y0+(e.period-1)*h+1}" width="${c-2}" height="${h-2}" rx="3"/>`;
  for (const [k,dx,dy] of [['A',-1,-1],['B',1,-1],['C',-1,1],['D',1,1]]) body+=`<g class="kx-way" data-way="${k}"><line x1="${dx*22}" y1="${dy*13}" x2="${dx*112}" y2="${dy*62}" marker-end="url(#kx-arrow)"/><circle cx="${dx*66}" cy="${dy*37}" r="14"/>${text(k,dx*66,dy*37,17)}</g>`;
  return svg(18*c+16,7*h+16,body,{label:'Periodesystemet med fire piler: A opp mot venstre, B opp mot høyre, C ned mot venstre, D ned mot høyre',cls:'kx-compass'});
}
const arrow={id:'trend-arrow',look:'table',weight:.6,quiz:true,make() {
  const [q,a,e]=pick([['Hvilken pil peker mot de største atomene?','C','Atomene blir større nedover, fordi de får flere skall, og mot venstre, fordi færre protoner trekker på det samme skallet.'],['Hvilken pil viser retningen der elektronegativiteten øker?','B','Elektronegativiteten øker oppover og mot høyre. Fluor er høyest.'],['Hvilken pil peker mot de minste atomene?','B','Atomene blir mindre oppover, fordi de får færre skall, og mot høyre, fordi flere protoner trekker på det samme skallet.'],['Hvilken pil peker mot atomene som trekker svakest på elektronene i en binding?','C','Nede til venstre er atomene store og har få ytterelektroner. De har lavest elektronegativitet.']]);
  return {form:'choice',q,figure:compass(),options:['A','B','C','D'],keep:true,a,e};
}};
const marked={id:'trend-marked',look:'table',weight:1.2,make() {
  const key=pick(['r','en']);
  for (;;) {const pool=elements.filter(e=>e.period<6&&e.z>2&&e.s!=='In'&&(key==='r'||e.en!==null&&!['Ga','Ge','Sn'].includes(e.s))),four=some(pool,4),win=four.reduce((a,b)=>b[key]>a[key]?b:a),rest=four.filter(e=>e!==win);
    if (!rest.every(e=>key==='r'?win.period>=e.period&&win.group<=e.group&&win.r-e.r>8:win.period<=e.period&&win.group>=e.group&&win.en-e.en>.12)) continue;
    return {form:'table',q:key==='r'?'Klikk på det største av de fire markerte atomene.':'Klikk på det markerte atomet med høyest elektronegativitet.',key:key+four.map(e=>e.s).sort().join(),table:table({click:true,mark:Object.fromEntries(four.map(e=>[e.s,{cls:'is-mark'}]))}),only:four.map(e=>e.s),a:[win.s],reveal:four.map(e=>e.s),e:why('both',key)};}
}};
const series={id:'trend-series',look:'text',quiz:true,make() {
  const key=pick(['r','en']),{list,way}=line(4,key),gap=pick([1,2]),miss=list[gap],wrong=[];
  for (const e of shuffled(elements.filter(x=>x.z>2&&x.s!=='Ga'&&!list.includes(x)&&(key==='r'||x.en!==null)))) {const v=e[key];if ((v<list[gap-1][key]-(key==='r'?4:.08)||v>list[gap+1][key]+(key==='r'?4:.08))&&wrong.length<3) wrong.push(e);}
  if (wrong.length<3) return series.make();
  const figure=`<div class="kx-series">${list.map((e,i)=>`${i?'<i>&lt;</i>':''}${i===gap?'<span class="kx-gap">?</span>':tile(e,{name:false,z:false})}`).join('')}</div>`;
  return {form:'choice',top:true,q:key==='r'?'Atomstørrelsen øker mot høyre i rekka. Hvilket atom passer inn?':'Elektronegativiteten øker mot høyre i rekka. Hvilket grunnstoff passer inn?',key:key+list.map(e=>e.s).join()+gap,figure,options:tiles(miss,wrong,{z:false}),a:miss.s,e:why(way,key)};
}};
// The reason belongs to the answer, so a guess between two atoms is not enough.
const pair={id:'trend-pair',look:'text',weight:1.2,quiz:true,make() {
  const key=pick(['r','en']);let {list,way}=line(2,key);while (way==='both') ({list,way}=line(2,key));
  const [low,top]=list,say=(e,t)=>`${e.n}, fordi ${t}`,right={rgroup:'det har flere elektronskall',rperiod:'kjernen har færre protoner',engroup:'det har færre elektronskall',enperiod:'kjernen har flere protoner'}[key+way];
  const wrong={rgroup:[say(top,'det har flere protoner'),say(low,'det har færre elektronskall'),say(low,'kjernen trekker sterkere på elektronene')],rperiod:[say(top,'det har flere elektronskall'),say(low,'det har flere elektroner'),say(low,'det har flere elektronskall')],engroup:[say(top,'det har flere protoner'),say(low,'det har flere protoner'),say(low,'det har flere elektronskall')],enperiod:[say(top,'det har flere elektronskall'),say(low,'det har færre protoner'),say(low,'atomet er større')]}[key+way];
  return {form:'choice',q:key==='r'?`Hvilket atom er størst av ${lower(low.n)} og ${lower(top.n)}?`:`Hvilket grunnstoff er mest elektronegativt av ${lower(low.n)} og ${lower(top.n)}?`,key:key+low.s+top.s,options:[say(top,right),...wrong],a:say(top,right),e:why(way,key)};
}};

// Every clue has to be translated into shells, outer electrons, charge or a trend before the place can be found.
const find={id:'table-find',look:'table',weight:1.4,make() {
  const e=pick(elements.filter(x=>x.z>2&&x.period<6)),q=chargeOf(e),name={1:'alkalimetallet',2:'jordalkalimetallet',17:'halogenet',18:'edelgassen'}[e.group],ways=[`Klikk på atomet med ${two(e.shells.length)} elektronskall og ${electrons(e.outer)}.`];
  if (name) ways.push(`Klikk på ${name} med ${two(e.shells.length)} elektronskall.`);
  if (q&&!['Be','B','P','Ga','In','As','Sb','Te'].includes(e.s)) {const noble=elements.find(x=>x.kind==='edelgass'&&x.period===(q>0?e.period-1:e.period)),n=Math.abs(q)===1?'ett elektron':two(Math.abs(q))+' elektroner';ways.push(`Klikk på atomet som får like mange elektroner som ${lower(noble.n)} når det ${q>0?'avgir':'tar opp'} ${n}.`,`Klikk på atomet som har ${two(e.shells.length)} elektronskall og danner ioner med ladning ${Math.abs(q)}${q>0?'+':'−'}.`);}
  const by1=(a,b,t)=>a===b?null:`ett ${t} ${a>b?'mer':'mindre'}`,from=pick(elements.filter(x=>x.z>2&&x.period<6&&Math.abs(x.period-e.period)===1&&Math.abs(x.outer-e.outer)===1&&(x.group<3)===(e.group<3)));
  if (from) {const clue=`Klikk på atomet som har ${by1(e.period,from.period,'elektronskall')} og ${by1(e.outer,from.outer,'ytterelektron')} enn ${lower(from.n)}.`;ways.push(clue,clue);}
  if (e.group===1) ways.push(`Klikk på det største atomet i periode ${e.period}.`);if (e.group===17&&e.period<5) ways.push(`Klikk på det mest elektronegative grunnstoffet i periode ${e.period}.`);if (e.group===18) ways.push(`Klikk på det minste atomet i periode ${e.period}.`);
  const said=pick(ways);return {form:'table',q:said,key:said,table:table({click:true}),a:[e.s],reveal:[e.s],e:/største|minste|elektronegative/.test(said)?why('period',/negative/.test(said)?'en':'r')+` I periode ${e.period} er det ${lower(e.n)}.`:facts(e)};
}};
// What changes with one step down and one step to the right.
const steps=[['Ett elektronskall mer','ned'],['Atomet blir større','ned'],['Lavere elektro\u00adnegativitet','ned'],['Ett ytterelektron mer','side'],['Atomet blir mindre','side'],['Høyere elektro\u00adnegativitet','side'],['Ett proton mer','side'],['Like mange ytterelektroner','ned'],['Like mange elektronskall','side']];
const step={id:'table-step',look:'sort',weight:1.1,make() {
  const list=[...some(steps.filter(s=>s[1]==='ned'),pick([2,3])),...some(steps.filter(s=>s[1]==='side'),pick([2,3]))];
  return {form:'place',q:'Hva skjer når vi flytter oss én rute i hovedgruppene?',key:list.map(s=>s[0]).sort().join(),chips:list.map(([t,to])=>({text:t,to})),places:[{id:'ned',title:'Én rute ned'},{id:'side',title:'Én rute mot høyre'}],e:'Nedover får atomene ett skall mer for hver rute. Mot høyre får de ett proton og ett ytterelektron mer i det samme skallet, og kjernen trekker sterkere.'};
}};
// Symbols that are easy to mix up, in sets of four.
const mixups=[['N:Nitrogen','Na:Natrium','Ne:Neon','Ni:Nikkel'],['K:Kalium','Ca:Kalsium','C:Karbon','Cu:Kobber'],['S:Svovel','Si:Silisium','Sn:Tinn','Ag:Sølv'],['P:Fosfor','Pb:Bly','F:Fluor','Fe:Jern'],['Mg:Magnesium','Mn:Mangan','Hg:Kvikksølv','Ag:Sølv'],['Au:Gull','Ag:Sølv','Al:Aluminium','Ar:Argon'],['B:Bor','Be:Beryllium','Br:Brom','Ba:Barium'],['K:Kalium','Cr:Krom','Co:Kobolt','Cu:Kobber'],['Sn:Tinn','Zn:Sink','Si:Silisium','S:Svovel'],['H:Hydrogen','He:Helium','Hg:Kvikksølv','Ag:Sølv'],['Cl:Klor','Ca:Kalsium','Cr:Krom','C:Karbon'],['Na:Natrium','K:Kalium','N:Nitrogen','P:Fosfor']];
const names={id:'table-names',look:'match',weight:.8,make() {
  const list=pick(mixups).map(x=>x.split(':'));return {form:'place',look:'slots',cls:'is-names',q:'Sett sammen navn og symbol.',key:list.map(x=>x[0]).sort().join(),chips:list.map(([s,n])=>({text:n,to:s})),places:shuffled(list).map(([s])=>({id:s,name:s,html:`<span class="kx-symbol">${s}</span>`})),e:list.map(([s,n])=>`${s} er ${n.toLowerCase()}`).join(', ')+'.'};
}};
// Four lettered places in the table, and one property for each of them.
const letters={id:'table-letters',look:'lines',weight:1.5,make() {
  for (;;) {
    const metal=Math.random()<.35?pick(transition):null,set=[...(metal?[metal]:[]),...some(elements.filter(e=>e.z>2&&e.period<6&&(!metal||e.group>14)&&!['Be','B','P','Ga','In','As','Sb','Te','Sn','Ge'].includes(e.s)),metal?3:4)];
    if (new Set(set.map(e=>e.group)).size<3) continue;
    const says={trans:e=>e.trans?'Innskuddsmetall':null,charge:e=>!e.trans&&chargeOf(e)?`Danner ioner med ladning ${Math.abs(chargeOf(e))}${chargeOf(e)>0?'+':'−'}`:null,outer:e=>e.trans?null:`Har ${electrons(e.outer)}`,shells:e=>`Har ${two(e.period)} elektronskall`,noble:e=>e.kind==='edelgass'?'Reagerer nesten ikke med andre stoffer':null,
      big:e=>!metal&&set.every(x=>x===e||e.period>=x.period&&e.group<=x.group&&e.r-x.r>8)?'Størst av de fire atomene':null,pull:e=>!metal&&e.en&&set.every(x=>x===e||!x.en?x.en!==null||x===e:e.period<=x.period&&e.group>=x.group&&e.en-x.en>.12)?'Høyest elektronegativitet av de fire':null};
    const own=set.map(e=>shuffled(Object.keys(says)).map(k=>[k,says[k](e)]).filter(([k,t])=>t&&set.filter(x=>says[k](x)===t).length===1)),used=[],chosen=own.map(list=>{const hit=list.find(([k])=>!used.includes(k));if (hit) used.push(hit[0]);return hit?.[1];});
    if (chosen.some(t=>!t)||(metal&&chosen[0]!=='Innskuddsmetall')) continue;
    const order=shuffled(set.map((e,i)=>i)),tag=i=>'ABCD'[order.indexOf(i)];
    return {form:'place',look:'lines',cls:'is-lines',q:'Hvilken opplysning passer til hver rute?',key:set.map(e=>e.s).sort().join(),figure:table({mark:Object.fromEntries(set.map((e,i)=>[e.s,{cls:'is-mark',text:tag(i)}]))}),chips:chosen.map((t,i)=>({text:t,to:tag(i)})),places:['A','B','C','D'].map(k=>({id:k,title:k,name:'rute '+k})),
      e:order.map((i,k)=>`${'ABCD'[k]} er ${lower(set[i].n)}.`).join(' '),after:root=>set.forEach(e=>{root.querySelector(`[data-el="${e.s}"]`).textContent=e.s;})};
  }
}};
const alike={id:'table-alike',look:'tiles',quiz:true,make() {
  const e=pick(elements.filter(x=>[1,2,16,17].includes(x.group)&&x.z>2&&x.period<6&&x.s!=='Te')),mate=pick(elements.filter(x=>x!==e&&x.group===e.group&&x.period<6&&!['H','He','Te'].includes(x.s)&&Math.abs(x.period-e.period)<3)),others=shuffled(elements.filter(x=>x.z>2&&x.group!==e.group&&(x.period===e.period&&Math.abs(x.z-e.z)<4||Math.abs(x.period-e.period)===1&&Math.abs(x.group-e.group)<4))).slice(0,3);
  if (others.length<3) return alike.make();
  return {form:'choice',q:`Hvilket grunnstoff reagerer mest likt ${lower(e.n)}?`,key:e.s+mate.s,options:tiles(mate,others,{z:false}),a:mate.s,e:`${e.n} og ${lower(mate.n)} har begge ${electrons(e.outer)}. Ytterelektronene avgjør hvordan atomene reagerer.`};
}};
const shared={id:'table-shared',look:'table',weight:.9,quiz:true,make() {
  const column=Math.random()<.5,[a,b]=some(column?inGroup(pick([1,2,14,15,16,17])).filter(e=>e.period<6):inPeriod(pick([2,3,4])),2),options=['Like mange ytterelektroner','Like mange elektronskall','Like mange protoner','Samme ladning når de blir ioner'].slice(0,column?3:4);if (column) options.push('Samme størrelse');
  return {form:'choice',q:'Hva har atomene i de to markerte rutene felles?',key:[a.s,b.s].sort().join(),figure:table({heads:false,mark:{[a.s]:{cls:'is-mark'},[b.s]:{cls:'is-mark'}}}),options,a:options[column?0:1],e:column?`${a.n} og ${lower(b.n)} står i samme gruppe. Begge har ${electrons(a.outer)}.`:`${a.n} og ${lower(b.n)} står i samme periode. Begge har ${two(a.period)} elektronskall.`,after:root=>[a,b].forEach(e=>{root.querySelector(`[data-el="${e.s}"]`).textContent=e.s;})};
}};
const model={id:'table-model',look:'atoms',make() {
  const e=pick(light.filter(x=>x.z>4)),others=near(e,3,light.filter(x=>x.z>2));
  return {form:'choice',q:'Hvilket atom hører til i den markerte ruten?',key:e.s,figure:table({mark:{[e.s]:{cls:'is-mark'}}}),options:[e,...others].map(x=>({v:x.s,html:atom(x.shells)})),a:e.s,picks:'is-atoms',e:facts(e),after:root=>{root.querySelector(`[data-el="${e.s}"]`).textContent=e.s;}};
}};

export const atoms={identify:[build,which,home,clue,error,mate],facts:[card,family,odd,truth,spread],trend:[order('r'),order('en'),balls,arrow,marked,series,pair]};
export const periodic={general:[find,letters,alike,shared,step,model,names]};
