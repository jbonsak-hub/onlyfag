// The carbon cycle, the forms of pure carbon and organic molecules.
import {alkane,alkene,alkyne,alcohol,acid,chain,chem,pick,some,shuffled,lower,count} from '../data.js?v=20261231-kj2';
import {svg,text,structure,carbonForm} from '../figures.js?v=20261231-kj2';

// A landscape with the exchange of carbon. Every arrow can be lettered.
const arrowsAt={
  foto:['M212 78C214 104 210 122 203 142',[228,106]],pust:['M160 142C152 118 152 100 158 80',[136,112]],brann:['M330 128C334 108 332 92 324 76',[350,102]],
  opp:['M470 80C476 104 474 122 466 146',[492,112]],gravd:['M96 196C98 216 104 232 116 248',[80,224]],hent:['M262 252C280 236 292 220 304 200',[268,222]],
};
const process={foto:'fotosyntese',pust:'celleånding hos planter og dyr',brann:'forbrenning av kull, olje og gass',opp:'at havet tar opp CO₂',gravd:'at rester av planter og dyr begraves'};
function landscape(show,{highlight}={}) {
  const letters='ABCDE',tree=(x,y,s)=>`<g transform="translate(${x} ${y}) scale(${s})"><path class="kx-trunk" d="M-4 0V-26H4V0Z"/><circle class="kx-leaf" cx="0" cy="-40" r="20"/><circle class="kx-leaf is-two" cx="-13" cy="-30" r="14"/><circle class="kx-leaf is-two" cx="14" cy="-31" r="13"/></g>`;
  const cow=`<g transform="translate(144 186)"><path class="kx-animal" d="M-17-13H12Q18-13 19-19L27-20 29-13 23-9 20-5V7H15V-1H-9V7H-14V-3Q-19-6-17-13Z"/></g>`;
  const works=`<g transform="translate(322 190)"><path class="kx-house" d="M-28 4V-22L-14-30V-22L0-30V-22H14V-54H26V4Z"/><path class="kx-smoke" d="M20-58q-6-7 1-13 7-6 0-13"/></g>`;
  return svg(560,300,`<rect class="kx-sky" x="0" y="0" width="560" height="190"/><rect class="kx-airband" x="118" y="30" width="394" height="38" rx="19"/>${text('CO₂ i lufta',315,49,19,'class="kx-place-name"')}
    <path class="kx-land" d="M0 188Q90 168 190 184T404 188L426 208H560V300H0Z"/><path class="kx-sea" d="M396 190Q470 184 560 190V262Q500 268 452 250 420 236 396 190Z"/><path class="kx-rock" d="M0 244Q120 232 240 246T452 252Q500 268 560 262V300H0Z"/><path class="kx-coal" d="M104 258Q180 244 266 257 312 268 268 281 172 294 106 283 74 271 104 258Z"/>
    ${text('Kull, olje og gass',188,269,15,'class="kx-place-name is-light"')}${text('Hav',486,226,17,'class="kx-place-name is-light"')}${tree(204,190,1)}${tree(236,190,.72)}${tree(64,186,.8)}${cow}${works}
    ${show.map((k,i)=>{const [path,[x,y]]=arrowsAt[k];return `<path class="kx-flow ${highlight===k?'is-on':''}" d="${path}" marker-end="url(#kx-arrow)"/>${highlight?'':`<g class="kx-tag"><circle cx="${x}" cy="${y}" r="14"/>${text(letters[i],x,y,16)}</g>`}`;}).join('')}`,{label:'Landskap med luft, trær, dyr, fabrikk, hav og et lag med kull, olje og gass under bakken. Piler med bokstaver viser hvor karbonet flytter seg',cls:'kx-landscape',box:'0 0 560 300'});
}
// The question gives an equation or a consequence, never the name that can be read off the drawing.
const cycleAsks=[['Hvilken pil viser prosessen 6CO₂ + 6H₂O → C₆H₁₂O₆ + 6O₂?','foto','Det er fotosyntesen. Plantene tar opp CO₂ fra lufta og bygger glukose.'],['Hvilken pil viser prosessen C₆H₁₂O₆ + 6O₂ → 6CO₂ + 6H₂O?','pust','Det er celleåndingen. Cellene i planter og dyr bryter ned glukose og slipper ut CO₂.'],['Hvilken pil viser at karbonsyre, H₂CO₃, kan dannes?','opp','CO₂ fra lufta løses i overflatevannet og danner karbonsyre.'],['Hvilken pil fører karbon fra det langsomme til det raske kretsløpet?','brann','Kull, olje og gass har ligget millioner av år under bakken. Når de brenner, blir karbonet til CO₂ i lufta.'],['Hvilken pil fører karbon fra det raske til det langsomme kretsløpet?','gravd','Karbonet i døde planter og dyr kan bli lagret under bakken i millioner av år.'],['Hvilken pil viser hvorfor pH i havet synker når det blir mer CO₂ i lufta?','opp','CO₂ løses i vannet og danner karbonsyre. Da synker pH.']];
const cycleArrow={id:'cycle-arrow',look:'balls',weight:1.5,quiz:true,make() {
  const show=shuffled(Object.keys(process)),[q,k,e]=pick(cycleAsks),letters='ABCDE';
  return {form:'choice',q,key:q,cls:'has-wide',figure:landscape(show),options:show.map((_,i)=>letters[i]),keep:true,a:letters[show.indexOf(k)],e};
}};
const speed={id:'cycle-speed',look:'sort',weight:1.2,make() {
  const a=some(['Fotosyntese','Celleånding','Nedbryting av løv','CO₂ mellom luft og overflatehav'],pick([2,3])),b=some(['Vulkanisme','Forvitring av bergarter','Kalk blir til bergart','Dannelse av kull og olje'],5-a.length);
  return {form:'place',q:'Hører prosessen til det raske eller det langsomme karbonkretsløpet?',key:[...a,...b].sort().join(),chips:[...a.map(t=>({text:t,to:'r'})),...b.map(t=>({text:t,to:'l'}))],places:[{id:'r',title:'Raskt'},{id:'l',title:'Langsomt'}],e:'I det raske kretsløpet flytter karbonet seg på dager til tiår. I bergarter, kull og olje kan det bli liggende i millioner av år.'};
}};
const direction={id:'cycle-air',look:'sort',make() {
  const a=some(['Celleånding','Forbrenning av olje','Nedbryting av løv','Vulkanutbrudd','Skogbrann'],3),b=some(['Fotosyntese','CO₂ løses i havet'],2);
  return {form:'place',q:'Gir prosessen mer eller mindre CO₂ i lufta?',key:[...a,...b].sort().join(),chips:[...a.map(t=>({text:t,to:'m'})),...b.map(t=>({text:t,to:'n'}))],places:[{id:'m',title:'Mer CO₂ i lufta'},{id:'n',title:'Mindre CO₂ i lufta'}],e:'Når karbonforbindelser brytes ned eller brenner, dannes det CO₂. Planter og hav tar opp CO₂.'};
}};
const life={id:'cycle-equation',look:'grid',weight:.6,make() {
  const foto=Math.random()<.5,left=foto?['CO2','H2O']:['C6H12O6','O2'],right=foto?['C6H12O6','O2']:['CO2','H2O'],n=f=>f==='C6H12O6'?'':'6',slot=(side,i)=>`<b>${n((side==='l'?left:right)[i])}</b><div data-place="${side+i}"></div>`,same=(l,f)=>foto===(l==='l')&&n(f);
  const to=(side,list,f)=>n(f)&&list.every(n)?[side+0,side+1]:side+list.indexOf(f);
  return {form:'place',look:'grid',cls:'is-names is-life',q:`Sett inn stoffene i reaksjonslikningen for ${foto?'fotosyntesen':'celleåndingen'}.`,key:String(foto),chips:[...left.map(f=>({text:f,to:to('l',left,f)})),...right.map(f=>({text:f,to:to('r',right,f)}))],places:['l0','l1','r0','r1'].map(id=>({id,name:(id[0]==='l'?'venstre':'høyre')+' side'})),grid:`<div class="kx-equation">${slot('l',0)}<i>+</i>${slot('l',1)}<i>→</i>${slot('r',0)}<i>+</i>${slot('r',1)}</div>`,e:foto?'Planten bruker CO₂, vann og lysenergi. Den lager glukose og O₂. Celleåndingen går motsatt vei.':'Cellene bruker glukose og O₂ og frigjør energi. Det dannes CO₂ og vann. Fotosyntesen går motsatt vei.'};
}};
const trips=[[['CO₂ i lufta','CO₂ løst i havet','H₂CO₃ i havet','Lavere pH'],'Sett i rekkefølge: hvordan kan mer CO₂ gjøre havet surere?','CO₂ løses i vannet og danner karbonsyre, H₂CO₃. Da synker pH.'],[['CO₂ i lufta','Glukose i et blad','Mat for et dyr','CO₂ fra celleånding'],'Følg et karbonatom i det raske kretsløpet.','Planten binder karbonet i glukose. Dyret spiser planten, og celleåndingen gjør karbonet til CO₂ igjen.'],[['CaCO₃ i et skall','Sediment på havbunnen','Bergart','CO₂ fra en vulkan'],'Følg et karbonatom i det langsomme kretsløpet.','Skallene synker til bunns og blir til bergart. Vulkaner kan føre karbonet tilbake til lufta etter svært lang tid.']];
const trip={id:'cycle-trip',look:'row',make() {
  const [list,q,e]=pick(trips);return {form:'place',look:'row',cls:'is-steps',q,key:list[0]+list[1],chips:list.map((t,i)=>({text:t,to:String(i)})),places:list.map((_,i)=>({id:String(i),name:'plass '+(i+1)})),ends:['først','sist'],e};
}};

const forms={diamond:['Diamant','et sammenhengende nettverk i alle retninger'],graphite:['Grafitt','flate lag oppå hverandre'],graphene:['Grafen','ett eneste lag'],tube:['Karbonnanorør','et lag som er rullet til et rør'],fullerene:['Fulleren','et lukket, hult bur']},kinds=Object.keys(forms),say=k=>`Karbonatomer i ${forms[k][1]}`;
const why=k=>`${forms[k][0]} er ${forms[k][1]}.`;
const formName={id:'form-name',look:'balls',weight:1.3,quiz:true,make() {
  const k=pick(kinds);return {form:'choice',q:'Hva heter denne formen av karbon?',key:k,figure:carbonForm(k,{label:'Modell av karbonatomer'}),options:kinds.map(x=>forms[x][0]),a:forms[k][0],e:why(k)};
}};
const asks=[['Hvilken form er svært hard og leder strøm dårlig?','diamond',' Hvert atom sitter fast i fire andre.'],['I hvilken form kan lag gli over hverandre?','graphite',' Kreftene mellom lagene er svake.'],['Hvilken form brukes i blyanter?','graphite',' Lagene glir lett av og setter spor på papiret.'],['I hvilken form er alle fire ytterelektronene bundet?','diamond',' Hvert atom har fire bindinger, så ingen elektroner er frie.'],['Hvilken form består av egne molekyler, for eksempel C₆₀?','fullerene',' Hvert bur er et eget molekyl.'],['Hvilken form får vi når vi tar ett enkelt lag fra grafitt?','graphene',' Grafitt er mange slike lag oppå hverandre.']];
const formPick={id:'form-pick',look:'pictures',weight:1.2,quiz:true,make() {
  const [q,k,more]=pick(asks),others=some(kinds.filter(x=>x!==k&&!(k==='graphite'&&x==='graphene')),k==='graphite'?2:3);
  return {form:'choice',q,key:q,picks:'is-big',options:[k,...others].map(x=>({v:x,html:carbonForm(x,{label:say(x)}),label:say(x)})),a:k,e:why(k)+more};
}};
const formMatch={id:'form-match',look:'match',weight:.8,make() {
  const four=some(kinds,4);return {form:'place',look:'slots',cls:'is-forms',q:'Sett navn på formene av karbon.',key:[...four].sort().join(),chips:four.map(k=>({text:forms[k][0],to:k})),places:shuffled(four).map(k=>({id:k,name:say(k),html:carbonForm(k,{label:say(k)})})),e:'Alle består bare av karbonatomer. Det er måten atomene er bundet sammen på, som er forskjellig.'};
}};
const props={id:'form-props',look:'sort',weight:1.2,make() {
  const a=some(['Svært hard','Isolator','Fire bindinger per atom','Nettverk i alle retninger'],pick([2,3])),b=some(['Leder strøm','Myk','Tre bindinger per atom','Lag som kan gli','Brukes i blyanter'],5-a.length);
  return {form:'place',q:'Hva passer til diamant og grafitt?',key:[...a,...b].sort().join(),chips:[...a.map(t=>({text:t,to:'d'})),...b.map(t=>({text:t,to:'g'}))],places:[{id:'d',title:'Diamant'},{id:'g',title:'Grafitt'}],e:'I diamant bruker hvert atom alle fire elektronene til bindinger. I grafitt er det ett til overs, og det kan flytte seg langs laget.'};
}};
// The figure shows the number of bonds. The student has to know what that means for the fourth electron.
const neighbours={id:'form-bonds',look:'balls',quiz:true,make() {
  const k=pick(['diamond','graphene','graphite']),yes='Ja, hvert atom har ett elektron som ikke er bundet',no='Nei, alle de fire ytterelektronene er bundet';return {form:'choice',q:'Se på bindingene til det oransje karbonatomet. Leder stoffet strøm?',key:k,figure:carbonForm(k,{label:'Modell av karbonatomer med ett oransje atom',focus:true}),options:[yes,no,'Ja, alle de fire ytterelektronene er frie','Nei, karbonatomer har ingen ytterelektroner'],a:k==='diamond'?no:yes,e:k==='diamond'?'Dette er diamant. Hvert atom har fire bindinger, så alle ytterelektronene sitter fast.':`Dette er ${lower(forms[k][0])}. Hvert atom har tre bindinger. Det fjerde ytterelektronet kan flytte seg langs laget.`};
}};
const pure={id:'form-pure',look:'ticks',make() {
  const a=some(['Diamant','Grafitt','Grafen','Fulleren'],pick([2,3])),b=some([['Kalkstein','CaCO₃'],['Karbonsyre','H₂CO₃'],['Metan','CH₄'],['Karbonmonoksid','CO'],['Natriumkarbonat','Na₂CO₃']],5-a.length);
  return {form:'multi',q:'Hva består av bare karbon?',key:[...a,...b.map(x=>x[0])].sort().join(),options:[...a.map(t=>({text:t,ok:true})),...b.map(([t])=>({text:t,ok:false}))],e:`${b.map(([t,f],i)=>`${i?lower(t):t} er ${f}`).join(', ').replace(/, ([^,]*)$/,' og $1')}. De inneholder også andre grunnstoffer.`};
}};

const draw=(m,scale=44)=>structure(m,{scale,label:'Strukturformel'});
const any=()=>pick([()=>alkane(pick([1,2,3,4,5,6])),()=>alkene(pick([2,3,4])),()=>alkyne(pick([2,3,4])),()=>alcohol(pick([1,2,3,4])),()=>acid(pick([1,2,3]))])();
const nameIt={id:'organic-name',look:'structure',weight:1.4,quiz:true,make() {
  const m=any(),pool=m.kind==='Alkohol'?[1,2,3,4].map(alcohol):m.kind==='Karboksylsyre'?[1,2,3].map(acid):[],same=m.n>1?[alkane(m.n),alkene(m.n),alkyne(m.n),alcohol(m.n)]:[alcohol(1),acid(1),alkane(2)],near=[alkane,alkene,alkyne].find(f=>f(Math.max(2,m.n)).kind===m.kind);
  const wrong=[...new Set(shuffled([...pool,...same,...(near?[near(m.n+1),near(m.n>2?m.n-1:m.n+2)]:[])]).map(x=>x.name))].filter(x=>x!==m.name).slice(0,3);
  return {form:'choice',top:true,q:'Hva heter molekylet?',key:m.name,figure:draw(m,50),options:[m.name,...wrong],a:m.name,e:`${m.n===1?'Ett karbonatom':count(m.n)[0].toUpperCase()+count(m.n).slice(1)+' karbonatomer'} gir navnet ${['','met','et','prop','but','pent','heks'][m.n]}-. ${{Alkan:'Bare enkeltbindinger gir endelsen -an.',Alken:'Dobbeltbindingen gir endelsen -en.',Alkyn:'Trippelbindingen gir endelsen -yn.',Alkohol:'OH-gruppen gir endelsen -ol.',Karboksylsyre:'COOH-gruppen gir endelsen -syre.'}[m.kind]}`};
}};
const plural={Alkan:'Alkaner',Alken:'Alkener',Alkyn:'Alkyner',Alkohol:'Alkoholer',Karboksylsyre:'Karboksylsyrer'};
const groups={id:'organic-groups',look:'sort',weight:1.3,make() {
  const set=pick([['Alkan','Alken','Alkyn'],['Alkan','Alkohol','Karboksylsyre'],['Alken','Alkohol','Karboksylsyre']]),of={Alkan:()=>[1,2,3].map(alkane),Alken:()=>[2,3].map(alkene),Alkyn:()=>[2,3].map(alkyne),Alkohol:()=>[1,2].map(alcohol),Karboksylsyre:()=>[1,2].map(acid)},list=set.flatMap((k,i)=>some(of[k](),i===0?2:pick([1,2])));
  return {form:'place',cls:'is-structures',q:'Hvilken stoffgruppe hører molekylene til?',key:list.map(m=>m.name).sort().join(),chips:list.map(m=>({html:draw(m,30),label:chem(m.formula),to:m.kind})),places:set.map(k=>({id:k,title:plural[k]})),e:set.map(k=>({Alkan:'Alkaner har bare enkeltbindinger.',Alken:'Alkener har en dobbeltbinding.',Alkyn:'Alkyner har en trippelbinding.',Alkohol:'Alkoholer har en OH-gruppe.',Karboksylsyre:'Karboksylsyrer har en COOH-gruppe.'})[k]).join(' ')};
}};
const skeleton=(n,order,where)=>({atoms:Array.from({length:n},(_,i)=>['C',(i-(n-1)/2)*1.15,0]),bonds:Array.from({length:n-1},(_,i)=>[i,i+1,i===where?order:1])});
const fill={id:'organic-fill',look:'numbers',weight:1.2,make() {
  const n=pick([2,3,4,5,6]),order=pick(n>4?[1,2]:[1,2,3]),where=order>1?pick([0,Math.floor((n-1)/2)]):0,h=2*n+2-2*(order-1);
  return {form:'numbers',top:true,q:'Bare karbonatomene er tegnet. Hvor mange hydrogenatomer mangler?',key:n+'-'+order+'-'+where,figure:draw(skeleton(n,order,where),62),fields:[{label:'H',name:'hydrogen',a:h}],inline:true,e:`Hvert karbonatom skal ha fire bindinger. Formelen blir ${chem('C'+n+'H'+h)}.`,after:root=>{root.querySelector('.kx-fig').innerHTML=draw(chain(n,{order,at:where}),50);}};
}};
const formula={id:'organic-match',look:'match',make() {
  const set=pick([()=>some([1,2,3,4,5,6],4).map(alkane),()=>[alkane(pick([2,3])),alkene(pick([2,3])),alkyne(pick([2,3])),alcohol(pick([1,2]))],()=>[alcohol(1),alcohol(2),acid(1),acid(2)]])();if (new Set(set.map(m=>m.formula)).size<4) return this.make();
  return {form:'place',look:'slots',cls:'is-names',q:'Sett sammen navn og formel.',key:set.map(m=>m.name).sort().join(),chips:set.map(m=>({text:m.formula,to:m.formula})),places:shuffled(set).map(m=>({id:m.formula,title:m.name})),e:set.map(m=>`${m.name}: ${chem(m.formula)}.`).join(' ')};
}};
const findIt={id:'organic-find',look:'pictures',weight:1.2,quiz:true,make() {
  const n=pick([2,3]),pool={'en alkohol':alcohol(n),'en karboksylsyre':acid(n),'et alken':alkene(n),'et alkyn':alkyne(n),'et alkan':alkane(n)},k=pick(Object.keys(pool)),others=some(Object.keys(pool).filter(x=>x!==k),3);
  return {form:'choice',q:`Hvilket av molekylene er ${k}?`,key:k+n,picks:'is-molecules',options:[k,...others].map(x=>({v:x,html:draw(pool[x],38),label:pool[x].name})),a:k,e:{'en alkohol':'Alkoholer har en OH-gruppe.','en karboksylsyre':'Karboksylsyrer har en COOH-gruppe.','et alken':'Alkener har en dobbeltbinding mellom to karbonatomer.','et alkyn':'Alkyner har en trippelbinding.','et alkan':'Alkaner har bare karbon, hydrogen og enkeltbindinger.'}[k]};
}};
// Formulas only: the number of hydrogen atoms shows whether there is room for a double or triple bond.
const unsaturated={id:'organic-unsaturated',look:'ticks',weight:1.1,make() {
  const a=some([alkene(2),alkene(3),alkene(4),alkyne(2),alkyne(3),alkyne(4)],pick([2,3])),b=some([1,2,3,4,5,6].map(alkane),5-a.length),n=a[0].n;
  return {form:'multi',q:'Hvilke av hydrokarbonene er umettede?',key:[...a,...b].map(m=>m.name).sort().join(),options:[...a.map(m=>({text:m.formula,ok:true})),...b.map(m=>({text:m.formula,ok:false}))],e:`Med bare enkeltbindinger er det plass til ${2*n+2} H på ${count(n)} C. ${chem(a[0].formula)} har færre, så det må være en dobbelt- eller trippelbinding.`};
}};
const boiling={id:'organic-boil',look:'row',weight:.6,make() {
  const three=some([1,2,3,4,5,6],3).sort().map(alkane);return {form:'place',look:'row',cls:'is-steps',q:'Ranger alkanene etter kokepunkt.',key:three.map(m=>m.name).join(),chips:three.map(m=>({text:m.name,to:m.name})),places:three.map((m,i)=>({id:m.name,name:'plass '+(i+1)})),ends:['lavest','høyest'],e:'Lange molekyler har sterkere krefter mellom seg enn korte. Derfor øker kokepunktet med lengden på kjeden.'};
}};
const make={id:'organic-build',look:'build',weight:1.8,make() {
  const goal=pick([()=>alkane(pick([1,2,3,4,5,6])),()=>alkene(pick([2,3,4])),()=>alkyne(pick([2,3,4])),()=>alcohol(pick([1,2,3,4])),()=>acid(pick([1,2,3,4]))])(),orderOf={Alken:2,Alkyn:3},endOf={Alkohol:'OH',Karboksylsyre:'COOH'},wanted=[goal.n,orderOf[goal.kind]||1,endOf[goal.kind]||''];
  return {form:'custom',top:true,q:`Bygg ${lower(goal.name)}.`,key:goal.name,figure:'<div data-model></div>',cls:'kx-organic',e:`${goal.name} har ${goal.n===1?'ett karbonatom':count(goal.n)+' karbonatomer'} og ${{Alkan:'bare enkeltbindinger',Alken:'en dobbeltbinding',Alkyn:'en trippelbinding',Alkohol:'en OH-gruppe',Karboksylsyre:'en COOH-gruppe'}[goal.kind]}.`,
    mount(kit) {
      const now=[2,1,''],model=kit.root.querySelector('[data-model]');let touched=false;if (wanted.join()===now.join()) now[0]=3;
      const row=(i,title,list)=>`<div class="kx-choices" role="group" aria-label="${title}"><span>${title}</span>${list.map(([v,t])=>`<button type="button" data-i="${i}" data-v="${v}">${t}</button>`).join('')}</div>`;
      kit.answer.innerHTML=row(0,'Karbonatomer',[1,2,3,4,5,6].map(n=>[n,n]))+row(1,'Binding',[[1,'Enkel'],[2,'Dobbel'],[3,'Trippel']])+row(2,'I enden',[['','H'],['OH','OH'],['COOH','COOH']]);
      const paint=()=>{const [n,o,end]=now;model.innerHTML=draw(chain(n,{order:end?1:o,end:end||null}),n>4?40:46);kit.answer.querySelectorAll('button').forEach(b=>{const i=+b.dataset.i,v=i===2?b.dataset.v:+b.dataset.v;b.setAttribute('aria-pressed',String(now[i]===v));b.disabled=kit.over||(i===1&&v>1&&(n<2||!!end));});kit.refresh?.();};
      kit.answer.querySelectorAll('button').forEach(b=>b.onclick=()=>{const i=+b.dataset.i;now[i]=i===2?b.dataset.v:+b.dataset.v;touched=true;if (now[0]<2||now[2]) now[1]=1;paint();});paint();
      return {ready:()=>touched,check() {const ok=now.join()===wanted.join();if (ok) setTimeout(paint);return {ok,message:now[0]!==wanted[0]?`Begynnelsen av navnet forteller hvor mange karbonatomer det er. Du har ${count(now[0])}.`:'Se på slutten av navnet. Hvilken binding eller gruppe hører til?'};},solve() {wanted.forEach((v,i)=>now[i]=v);paint();setTimeout(paint);}};
    }};
}};

export const carbon={combustion:[cycleArrow,speed,direction,life,trip],inorganic:[formName,formPick,formMatch,props,neighbours,pure],organic:[make,nameIt,groups,fill,formula,findIt,unsaturated,boiling]};
