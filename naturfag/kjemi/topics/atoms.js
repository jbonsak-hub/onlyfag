// Atoms and the periodic table: build, find, sort and compare.
import {elements,by,light,groups,families,inGroup,inPeriod,pick,some,shuffled,lower,upTo,count} from '../data.js?v=20261230-kj1';
import {atom,ball,svg,text,table,tile} from '../figures.js?v=20261230-kj1';

const caps=[2,8,8,2],two=n=>n===1?'ett':count(n),dash=e=>e.shells.join('–');
const facts=e=>`${e.n} har ${e.shells.length} elektronskall og ${e.outer} ${e.outer===1?'ytterelektron':'ytterelektroner'}. Da står det i periode ${e.period} og gruppe ${e.group}.`;
const tiles=(right,wrong,opt)=>[right,...wrong].map(e=>({v:e.s,html:tile(e,opt),label:e.n}));
const near=(e,n,pool=elements)=>{const close=shuffled(pool.filter(x=>x!==e&&(x.period===e.period&&Math.abs(x.outer-e.outer)<=2||x.outer===e.outer))),rest=shuffled(pool.filter(x=>x!==e&&!close.includes(x)));return [...close,...rest].slice(0,n);};

const build={id:'atom-build',look:'build',weight:1.2,make() {
  const e=pick(light.filter(x=>x.z>2));return {form:'custom',q:`Bygg et nøytralt ${lower(e.n)}atom.`,key:e.s,figure:'<div data-model></div>',e:facts(e),cls:'kx-build',
    mount(kit) {
      const have=[0,0,0,0],model=kit.root.querySelector('[data-model]');
      kit.answer.innerHTML=`<div class="kx-shells">${have.map((_,i)=>`<div class="kx-shellrow" data-row="${i}"><span>Skall ${i+1}</span><button type="button" data-by="-1" aria-label="Ta bort et elektron i skall ${i+1}">−</button><b aria-live="polite">0</b><button type="button" data-by="1" aria-label="Legg til et elektron i skall ${i+1}">+</button></div>`).join('')}</div>`;
      const paint=()=>{model.innerHTML=atom(have,{core:e.z+'+',places:caps,still:true,outer:false,label:`Modell med ${have.join(', ')} elektroner i skallene`});
        model.querySelectorAll('.kx-hole').forEach(h=>h.onclick=()=>add(+h.dataset.shell,1));model.querySelectorAll('.electron').forEach(h=>h.onclick=()=>add(+h.dataset.shell,-1));
        kit.answer.querySelectorAll('[data-row]').forEach((r,i)=>{r.querySelector('b').textContent=have[i];r.querySelector('[data-by="-1"]').disabled=!have[i];r.querySelector('[data-by="1"]').disabled=have[i]===caps[i];});kit.refresh?.();};
      const add=(i,by)=>{if (kit.over||have[i]+by<0||have[i]+by>caps[i]) return;have[i]+=by;paint();};
      kit.answer.querySelectorAll('[data-row] button').forEach(b=>b.onclick=()=>add(+b.closest('[data-row]').dataset.row,+b.dataset.by));paint();
      const total=()=>have.reduce((a,b)=>a+b),right=()=>caps.every((_,i)=>have[i]===(e.shells[i]||0));
      return {ready:()=>total()>0,check:()=>({ok:right(),message:total()!==e.z?`Kjernen har ${e.z} protoner. Du har plassert ${total()} elektroner.`:'Antallet er riktig, men skallene fylles innenfra.'}),
        solve() {caps.forEach((_,i)=>have[i]=e.shells[i]||0);paint();}};
    }};
}};
const which={id:'atom-which',look:'atoms',make() {
  const e=pick(light.filter(x=>x.z>2)),others=near(e,3,light.filter(x=>x.z>2));
  return {form:'choice',top:true,q:`Hvilken modell viser ${lower(e.n)}, ${e.s}?`,key:e.s,figure:tile(e,{name:false}),options:[e,...others].map(x=>({v:x.s,html:atom(x.shells,{label:`Skallmodell med ${x.shells.join(', ')} elektroner`})})),a:e.s,picks:'is-wide',e:facts(e)};
}};
const home={id:'atom-home',look:'table',weight:1.2,quiz:false,make() {
  const e=pick(elements.filter(x=>x.z>2&&x.period<=5));
  return {form:'table',q:'Klikk på ruten der dette atomet hører hjemme.',key:e.s,figure:atom(e.shells),table:table({labels:'none',click:true}),a:[e.s],reveal:[e.s],e:facts(e)};
}};
const clue={id:'atom-clue',look:'text',quiz:true,make() {
  const e=pick(light.filter(x=>x.z>2)),below=elements.find(x=>x.group===e.group&&x.period===e.period+1),left=light.find(x=>x.z===e.z-1&&x.period===e.period),twin=pick(light.filter(x=>x.period===e.period&&x!==e));
  const clues=[`Atomet har ${two(e.shells.length)} elektronskall og ${two(e.outer)} ytter${e.outer===1?'elektron':'elektroner'}.`,`Atomet har like mange elektronskall som ${lower(twin.n)}, men ${two(e.outer)} ytter${e.outer===1?'elektron':'elektroner'}.`];
  if (below) clues.push(`Grunnstoffet står rett over ${lower(below.n)} i periodesystemet.`);if (left) clues.push(`Atomet har ett proton mer enn ${lower(left.n)}.`);
  const said=pick(clues);return {form:'choice',q:said+' Hvilket grunnstoff er det?',key:e.s+said,options:tiles(e,near(e,3)),a:e.s,e:facts(e)};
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
  const e=pick(elements.filter(x=>x.z>2&&x.period<=5));
  return {form:'numbers',q:`Fyll ut for et nøytralt ${lower(e.n)}atom.`,key:e.s,figure:`<div class="kx-bigtile">${tile(e)}</div>`,fields:[{label:'Protoner',a:e.z},{label:'Elektroner',a:e.z},{label:'Elektronskall',a:e.shells.length,max:7},{label:'Ytterelektroner',a:e.outer,max:8}],e:facts(e),after:root=>{root.querySelector('.kx-fig').innerHTML=atom(e.shells,{core:e.s});}};
}};
const family={id:'fact-family',look:'sort',weight:1.2,make() {
  const g=some([1,2,17,18],3).sort((a,b)=>a-b),chips=shuffled(g.flatMap(k=>some(inGroup(k),k===g[0]?2:2).map(e=>({html:tile(e,{name:false}),label:e.n,to:String(k)}))));
  return {form:'place',q:'Sorter grunnstoffene i riktig gruppe.',key:chips.map(c=>c.label).sort().join(),chips,places:g.map(k=>({id:String(k),title:families[k][0].toUpperCase()+families[k].slice(1)})),e:g.map(k=>`Gruppe ${k}: ${families[k]}.`).join(' ')};
}};
const odd={id:'fact-odd',look:'tiles',quiz:true,make() {
  const column=Math.random()<.6,g=pick([1,2,17,18,16,14]),p=pick([2,3,4]),base=column?some(inGroup(g),3):some(inPeriod(p),3),out=pick(column?elements.filter(e=>e.group!==g&&e.s!=='H'&&e.s!=='He'&&Math.abs(e.period-base[0].period)<2):elements.filter(e=>e.period!==p&&e.z>2&&e.period<6));
  return {form:'choice',q:`Tre av grunnstoffene står i samme ${column?'gruppe':'periode'}. Hvilket gjør ikke det?`,key:[...base,out].map(e=>e.s).sort().join(),options:tiles(out,base,{z:false}),a:out.s,e:column?`De tre andre står i gruppe ${g}. ${out.n} står i gruppe ${out.group}.`:`De tre andre står i periode ${p}. ${out.n} står i periode ${out.period}.`};
}};
const truth={id:'fact-true',look:'ticks',weight:1.1,make() {
  const e=pick(light.filter(x=>x.z>2)),off=(v,all)=>pick(all.filter(x=>x!==v)),says=[
    ['shells',n=>`Har ${two(n)} elektronskall`,e.shells.length,[1,2,3,4]],['outer',n=>`Har ${two(n)} ${n===1?'ytterelektron':'ytterelektroner'}`,e.outer,upTo(8)],['z',n=>`Har ${n} protoner i kjernen`,e.z,[e.z-2,e.z-1,e.z+1,e.z+2]],['group',n=>`Står i gruppe ${n}`,e.group,groups],['kind',k=>`Er et ${k}`,e.kind==='edelgass'?null:e.kind,['metall','ikke-metall']],
  ].filter(s=>s[2]!==null&&!(s[0]==='kind'&&e.kind==='halvmetall'));
  const chosen=some(says,4),flags=shuffled([true,false,Math.random()<.5,Math.random()<.5]);
  return {form:'multi',q:`Hva stemmer for ${lower(e.n)}? Huk av alt som er riktig.`,figure:`<div class="kx-bigtile">${tile(e)}</div>`,key:e.s+chosen.map((c,i)=>c[0]+flags[i]).sort().join(),options:chosen.map(([,say,v,all],i)=>({text:say(flags[i]?v:off(v,all)),ok:flags[i]})),e:facts(e)};
}};
const spread={id:'fact-spread',look:'match',make() {
  const list=some(light.filter(x=>x.z>2),4);if (new Set(list.map(dash)).size<4) return spread.make();
  return {form:'place',look:'slots',q:'Plasser grunnstoffene ved riktig elektronfordeling.',key:list.map(e=>e.s).sort().join(),chips:list.map(e=>({html:tile(e,{name:false}),label:e.n,to:e.s})),places:shuffled(list).map(e=>({id:e.s,title:dash(e),name:dash(e)})),e:'Summen av elektronene er lik atomnummeret i et nøytralt atom.'};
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
  const w=8*30,h=5*30,x0=-w/2,y0=-h/2;let body='';
  for (const e of elements) if (e.period<6) {const c=e.group<3?e.group-1:e.group-11;body+=`<rect class="kx-ghost" x="${x0+c*30+1.5}" y="${y0+(e.period-1)*30+1.5}" width="27" height="27" rx="4"/>`;}
  for (const [k,dx,dy] of [['A',-1,-1],['B',1,-1],['C',-1,1],['D',1,1]]) body+=`<g class="kx-way" data-way="${k}"><line x1="${dx*20}" y1="${dy*14}" x2="${dx*92}" y2="${dy*58}" marker-end="url(#kx-arrow)"/><circle cx="${dx*56}" cy="${dy*36}" r="13"/>${text(k,dx*56,dy*36,16)}</g>`;
  return svg(w+20,h+20,body,{label:'Hovedgruppene med fire piler: A opp mot venstre, B opp mot høyre, C ned mot venstre, D ned mot høyre',cls:'kx-compass'});
}
const arrow={id:'trend-arrow',look:'table',weight:.6,quiz:true,make() {
  const [q,a,e]=pick([['Hvilken pil peker mot de største atomene?','C','Atomene blir større nedover, fordi de får flere skall, og mot venstre, fordi færre protoner trekker på det samme skallet.'],['Hvilken pil viser retningen der elektronegativiteten øker?','B','Elektronegativiteten øker oppover og mot høyre. Fluor er høyest.'],['Hvilken pil peker mot de minste atomene?','B','Atomene blir mindre oppover, fordi de får færre skall, og mot høyre, fordi flere protoner trekker på det samme skallet.'],['Hvilken pil peker mot atomene som trekker svakest på elektronene i en binding?','C','Nede til venstre er atomene store og har få ytterelektroner. De har lavest elektronegativitet.']]);
  return {form:'choice',q,figure:compass(),options:['A','B','C','D'],keep:true,a,e};
}};
const marked={id:'trend-marked',look:'table',weight:1.2,make() {
  const key=pick(['r','en']);
  for (;;) {const pool=elements.filter(e=>e.period<6&&e.z>2&&e.s!=='In'&&(key==='r'||e.en!==null&&!['Ga','Ge','Sn'].includes(e.s))),four=some(pool,4),win=four.reduce((a,b)=>b[key]>a[key]?b:a),rest=four.filter(e=>e!==win);
    if (!rest.every(e=>key==='r'?win.period>=e.period&&win.group<=e.group&&win.r-e.r>8:win.period<=e.period&&win.group>=e.group&&win.en-e.en>.12)) continue;
    return {form:'table',q:key==='r'?'Klikk på det største av de fire markerte atomene.':'Klikk på det markerte atomet med høyest elektronegativitet.',key:key+four.map(e=>e.s).sort().join(),table:table({labels:'none',click:true,mark:Object.fromEntries(four.map(e=>[e.s,{cls:'is-mark'}]))}),only:four.map(e=>e.s),a:[win.s],reveal:four.map(e=>e.s),e:why('both',key)};}
}};
const series={id:'trend-series',look:'text',quiz:true,make() {
  const key=pick(['r','en']),{list,way}=line(4,key),gap=pick([1,2]),miss=list[gap],wrong=[];
  for (const e of shuffled(elements.filter(x=>x.z>2&&x.s!=='Ga'&&!list.includes(x)&&(key==='r'||x.en!==null)))) {const v=e[key];if ((v<list[gap-1][key]-(key==='r'?4:.08)||v>list[gap+1][key]+(key==='r'?4:.08))&&wrong.length<3) wrong.push(e);}
  if (wrong.length<3) return series.make();
  const figure=`<div class="kx-series">${list.map((e,i)=>`${i?'<i>&lt;</i>':''}${i===gap?'<span class="kx-gap">?</span>':tile(e,{name:false,z:false})}`).join('')}</div>`;
  return {form:'choice',top:true,q:key==='r'?'Atomstørrelsen øker mot høyre i rekka. Hvilket atom passer inn?':'Elektronegativiteten øker mot høyre i rekka. Hvilket grunnstoff passer inn?',key:key+list.map(e=>e.s).join()+gap,figure,options:tiles(miss,wrong,{z:false}),a:miss.s,e:why(way,key)};
}};
const pair={id:'trend-pair',look:'tiles',make() {
  const key=pick(['r','en']),{list,way}=line(2,key),[a,b]=list,ask=pick(['most','least']);const right=ask==='most'?b:a,other=ask==='most'?a:b;
  return {form:'choice',q:key==='r'?`Hvilket atom er ${ask==='most'?'størst':'minst'}?`:`Hvilket grunnstoff er ${ask==='most'?'mest':'minst'} elektronegativt?`,key:key+ask+a.s+b.s,options:tiles(right,[other]),a:right.s,e:why(way,key),after:root=>{if (key==='r') root.querySelectorAll('.kx-pick').forEach(p=>{const e=by[p.querySelector('b').textContent];p.insertAdjacentHTML('beforeend',`<span class="kx-grown" style="--w:${e.r*.42}px">${svg(100,100,ball(e.kind==='metall'?'metal':'plain',0,0,49))}</span>`);});}};
}};

const find={id:'table-find',look:'table',weight:1.3,make() {
  const e=pick(elements.filter(x=>x.z>2&&x.period<6)),ways=[`Klikk på grunnstoffet i gruppe ${e.group}, periode ${e.period}.`,`Klikk på atomet med ${two(e.shells.length)} elektronskall og ${two(e.outer)} ytter${e.outer===1?'elektron':'elektroner'}.`];
  if (families[e.group]) ways.push(`Klikk på ${{1:'alkalimetallet',2:'jordalkalimetallet',17:'halogenet',18:'edelgassen'}[e.group]} i periode ${e.period}.`,`Klikk på ${{1:'alkalimetallet',2:'jordalkalimetallet',17:'halogenet',18:'edelgassen'}[e.group]} med ${two(e.shells.length)} elektronskall.`);
  const q=pick(ways);return {form:'table',q,key:q,table:table({labels:'none',click:true,heads:!/gruppe/.test(q)||Math.random()<.7}),a:[e.s],reveal:[e.s],e:facts(e)};
}};
const kinds={id:'table-kinds',look:'sort',make() {
  const take=(k,n)=>some(elements.filter(e=>e.kind===k&&e.s!=='H'),n).map(e=>({html:tile(e),label:e.n,to:k})),chips=[...take('metall',2),...take('ikke-metall',2),...take('edelgass',2)];
  return {form:'place',q:'Sorter grunnstoffene.',key:chips.map(c=>c.label).sort().join(),chips,places:[{id:'metall',title:'Metall'},{id:'ikke-metall',title:'Annet ikke-metall'},{id:'edelgass',title:'Edelgass'}],e:'Metallene står til venstre og nederst, ikke-metallene øverst til høyre, og edelgassene i gruppe 18.'};
}};
const common=[['Na','Natrium'],['N','Nitrogen'],['K','Kalium'],['Ca','Kalsium'],['C','Karbon'],['S','Svovel'],['Si','Silisium'],['P','Fosfor'],['Fe','Jern'],['Cu','Kobber'],['Ag','Sølv'],['Au','Gull'],['Pb','Bly'],['Zn','Sink'],['Hg','Kvikksølv'],['Sn','Tinn'],['Mg','Magnesium'],['Mn','Mangan'],['Cl','Klor'],['Al','Aluminium'],['Li','Litium'],['He','Helium'],['F','Fluor'],['O','Oksygen'],['Ni','Nikkel'],['Ne','Neon']];
const names={id:'table-names',look:'match',make() {
  const list=some(common,4);return {form:'place',look:'slots',cls:'is-names',q:'Sett sammen navn og symbol.',key:list.map(x=>x[0]).sort().join(),chips:list.map(([s,n])=>({text:n,to:s})),places:shuffled(list).map(([s])=>({id:s,name:s,html:`<span class="kx-symbol">${s}</span>`})),e:list.map(([s,n])=>`${s} er ${n.toLowerCase()}`).join(', ')+'.'};
}};
const crop={id:'table-crop',look:'crop',quiz:true,make() {
  const e=pick(elements.filter(x=>x.period>1&&x.period<5&&x.z>2&&x.z<=36)),left=e.group<3?0:Math.max(1,Math.min(5,(e.group-10)-1)),cells=elements.filter(x=>x.period>=e.period-1&&x.period<=e.period+1&&x.s!=='He'&&x.s!=='H'&&(e.group<3?x.group<3:x.group>12&&x.group-12>=left&&x.group-12<=left+2)).map(x=>[x,e.group<3?x.group:x.group-12-left+1]);
  const figure=`<div class="kx-crop" style="--cols:${e.group<3?2:3}">${cells.map(([x,c])=>`<div style="grid-column:${c};grid-row:${x.period-e.period+2}">${x===e?`<span class="kx-gap">?</span>`:tile(x,{name:false})}</div>`).join('')}</div>`;
  const shownList=cells.map(c=>c[0]);return {form:'choice',q:'Et utsnitt av periodesystemet. Hvilket grunnstoff mangler?',key:e.s,figure,options:tiles(e,some(elements.filter(x=>x!==e&&!shownList.includes(x)&&x.z>2),3),{z:false}),a:e.s,e:facts(e)};
}};
const model={id:'table-model',look:'atoms',make() {
  const e=pick(light.filter(x=>x.z>2)),others=near(e,2,light.filter(x=>x.z>2));
  return {form:'choice',q:'Hvilket atom hører til i den markerte ruten?',key:e.s,figure:table({labels:'none',periods:4,mark:{[e.s]:{cls:'is-mark'}}}),options:[e,...others].map(x=>({v:x.s,html:atom(x.shells)})),a:e.s,picks:'is-atoms',e:facts(e)};
}};
const stranger={id:'table-stranger',look:'tiles',quiz:true,make() {
  const metal=Math.random()<.5,pool=k=>elements.filter(e=>e.kind===k&&e.s!=='H'),base=some(pool(metal?'metall':'ikke-metall'),3),out=pick(pool(metal?'ikke-metall':'metall'));
  return {form:'choice',q:metal?'Tre av disse er metaller. Hvilket er ikke det?':'Tre av disse er ikke-metaller. Hvilket er et metall?',key:[...base,out].map(e=>e.s).sort().join(),options:tiles(out,base),a:out.s,e:`${out.n} står i gruppe ${out.group}. Metallene står til venstre og nederst, ikke-metallene øverst til høyre.`};
}};

export const atoms={identify:[build,which,home,clue,error,mate],facts:[card,family,odd,truth,spread],trend:[order('r'),order('en'),balls,arrow,marked,series,pair]};
export const periodic={general:[find,kinds,names,crop,model,stranger]};
