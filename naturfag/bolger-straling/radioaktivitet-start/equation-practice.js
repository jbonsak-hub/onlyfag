import {Nucleus,backdrop,glow,drawBall,photon,alphaParticle,label,clamp,easeOut,palette} from '../nucleon-engine.js?v=20261230-em1';
import {elementName,symbolOf} from './chart.js?v=20261230-em1';
import {createDeck,particles,totals} from './reactions.js?v=20261230-em1';

const symbols={n:[1,0,'n'],p:[1,1,'p'],'α':[4,2,'He']};
const stack=(top,bottom,symbol,name)=>`<span class="r2-nuclide" role="img" aria-label="${name}"><sup>${top}</sup><sub>${bottom}</sub><span>${symbol}</span></span>`;
const electron=(sign,name)=>`<span class="r2-charged" role="img" aria-label="${name}">e<sup>${sign}</sup></span>`;
export function termHtml({kind,a,z,star='',name,count=1}) {
  const many=count>1?`<span class="many">${count}</span>`:'';
  if (kind==='nucleus') return many+stack(a,z,symbolOf(z)+star,`${name}-${a}`);
  if (symbols[kind]) return many+stack(...symbols[kind],name);
  return kind==='γ'?`<span role="img" aria-label="${name}">γ</span>`:electron(kind==='β⁻'?'−':'+',name);
}
const minus=value=>`${value}`.replace('-','−');
const colors={'α':palette.alpha,'β⁻':palette.minus,'β⁺':palette.plus,'γ':'#aab9cc',n:'#79bdf7',p:'#ff9d66'};
const questions={
  kind:'Hvilken partikkel mangler?',a:'Hvilket nukleontall mangler?',count:'Hvor mange nøytroner slipper løs?',
  z:'Hvilket <span class="pr">protontall</span> mangler?',
  both:'Hvilken kjerne mangler? Fyll inn nukleontallet og <span class="pr">protontallet</span>.'
};

// One equation after another, with one part left out. The student writes the
// missing numbers straight into the equation.
export function createPractice(ctx,board,{onSolved}) {
  const {stage}=ctx,deck=createDeck();
  let item,terms=[],nuclei=[],centres=[],picked='',solvedAt=0,tried=0,count=0,tasks=0,task,check=null,checked=false;
  const fields=()=>[...board.querySelectorAll('input')];
  const value=key=>{const field=board.querySelector(`[data-in="${key}"]`),text=field?.value.trim()??'';return /^\d{1,3}$/.test(text)?Number(text):null;};
  // The term as the student has filled it in. Unknown numbers are null.
  function shown(i) {
    const t=terms[i],{at,part}=item.gap;
    if (i!==at||solvedAt) return t;
    if (part==='kind') return picked?{...particles[picked],kind:picked,count:1}:{kind:'?',a:null,z:null,count:1};
    if (part==='count') return {...t,count:value('count')};
    return {...t,a:part==='z'?t.a:value('a'),z:part==='a'?t.z:value('z')};
  }
  const times=(t,key)=>t[key]===null||t.count===null?null:t[key]*t.count;
  function right() {
    const t=terms[item.gap.at],s=shown(item.gap.at);
    return s.kind===t.kind&&s.a===t.a&&s.z===t.z&&s.count===t.count;
  }
  function open(byKeyboard=false) {
    item=deck.next();terms=[...item.before,...item.after];solvedAt=0;tried=0;picked='';checked=false;
    nuclei=terms.map((t,i)=>t.kind==='nucleus'?new Nucleus(t.z,t.a-t.z,{seed:5+i*3}):null);
    build();
    const {part,at}=item.gap,parent=at<item.before.length;
    ctx.clear('learn','extra','text');ctx.heading('Finn det som mangler');
    if (tasks++<3) ctx.say('<p>Tallene øverst må bli like store før og etter pila. Det må tallene nederst også.</p>');
    const choices=part==='kind'?(item.decay?['α','β⁻','β⁺','γ']:['n','p','α','γ']):null;
    task=ctx.task(part==='both'&&parent&&item.decay?'Hvilken kjerne startet det hele? Fyll inn nukleontallet og <span class="pr">protontallet</span>.':questions[part],choices?{
      choices:choices.map(kind=>`${kind==='n'||kind==='p'?'':kind+' '}${particles[kind].name}`),correct:choices.indexOf(terms[at].kind),wide:true,
      wrong:k=>{picked=choices[k];checked=true;tried++;fill();rows();after();return hint();},
      onRight(){solved();}
    }:{});
    if (!choices) {
      const row=document.createElement('div');row.className='r2-check';row.innerHTML='<button type="button">Sjekk</button>';
      task.box.insertBefore(row,task.box.querySelector('.r2-hint'));check=row.firstElementChild;check.addEventListener('click',submit);
      ready();if (byKeyboard) fields()[0].focus({preventScroll:true});
    }
    after();describe();stage.wake();
  }
  function build() {
    const {at,part}=item.gap,n=terms.length;
    board.classList.add('practice');board.closest('.r2-board').dataset.steady='';board.classList.toggle('long',n>3);board.style.setProperty('--n',n);
    board.style.gridTemplateColumns=`auto ${terms.map((_,i)=>i===n-1?'minmax(0,1fr)':'minmax(0,1fr) auto').join(' ')}`;
    const input=(key,name)=>`<input type="text" inputmode="numeric" maxlength="3" autocomplete="off" enterkeyhint="done" data-in="${key}" aria-label="${name}">`;
    const cell=(t,i)=>{
      if (i!==at) return `<span class="eqterm" data-term>${termHtml(t)}</span>`;
      const symbol=`<span data-symbol>${part==='both'?'?':symbolOf(t.z)}</span>`;
      const inner=part==='kind'?'<span class="unknown">?</span>':part==='count'?input('count','Antall nøytroner')+stack(1,0,'n','nøytron')
        :`<span class="r2-nuclide open">${part==='z'?`<sup>${t.a}</sup>`:input('a','Nukleontall')}${part==='a'?`<sub>${t.z}</sub>`:input('z','Protontall')}${symbol}</span>`;
      return `<span class="eqterm" data-term data-open${part==='kind'?'':' data-write'}>${inner}</span>`;
    };
    const sign=(i,html='')=>i===n-1?'':`<b class="arrow" data-sign="${i}">${html||(i===item.before.length-1?'→':'+')}</b>`;
    board.innerHTML=`<span></span>${terms.map((t,i)=>cell(t,i)+sign(i)).join('')}
      ${[['a','nukleontall'],['z','protontall']].map(([key,name])=>`<span class="eqname">${name}</span>${terms.map((_,i)=>`<span class="${key==='z'?'z':''}" data-sum="${key}${i}"></span>${i===n-1?'':`<b data-op="${key}${i}"></b>`}`).join('')}`).join('')}`;
    rows();fit();measure();
  }
  function rows() {
    const all=terms.map((_,i)=>shown(i)),n=terms.length;
    for (const key of ['a','z']) {
      const values=all.map(t=>times(t,key)),known=values.every(v=>v!==null);
      const [before,after]=[values.slice(0,item.before.length),values.slice(item.before.length)].map(list=>list.reduce((x,y)=>x+y,0));
      values.forEach((v,i)=>{board.querySelector(`[data-sum="${key}${i}"]`).textContent=v===null?'?':i&&i!==item.before.length&&v<0?Math.abs(v):minus(v);});
      for (let i=0;i<n-1;i++) {
        const op=board.querySelector(`[data-op="${key}${i}"]`);
        if (i!==item.before.length-1) {op.textContent=values[i+1]<0?'−':'+';continue;}
        const judge=known&&(checked||solvedAt);
        op.className='sign';op.textContent=judge&&before!==after?'≠':'=';
        if (judge) op.dataset.even=String(before===after);else delete op.dataset.even;
      }
    }
  }
  // Shows the finished term, or the particle the student has tried.
  function fill() {
    const term=board.querySelectorAll('[data-term]')[item.gap.at],t=shown(item.gap.at);
    if (solvedAt||item.gap.part==='kind') term.innerHTML=t.kind==='?'?'<span class="unknown">?</span>':termHtml(t);
    if (solvedAt) {term.removeAttribute('data-open');term.removeAttribute('data-write');term.setAttribute('data-found','');}
    fit();measure();stage.wake();
  }
  // Makes the equation as large as the picture allows without any collisions.
  function fit() {
    const edge=el=>{const range=document.createRange();range.selectNodeContents(el);return range.getBoundingClientRect();};
    const symbol=board.querySelector('[data-symbol]'),text=symbol?.textContent,wide=text==='?';
    if (wide) symbol.textContent='Rn';
    for (let size=1;size>.5;size-=.05) {
      board.style.setProperty('--fit',size.toFixed(2));
      const boxes=[...board.querySelectorAll('[data-term],[data-sign]')].map(edge),frame=board.getBoundingClientRect();
      if (boxes[0].left>=frame.left+4&&boxes.at(-1).right<=frame.right-4&&boxes.every((box,i)=>!i||boxes[i-1].right+3<=box.left)) break;
    }
    if (wide) symbol.textContent=text;
  }
  function measure() {
    const r=stage.canvas.getBoundingClientRect();
    centres=[...board.querySelectorAll('[data-term]')].map(term=>{const t=term.getBoundingClientRect();return t.left+t.width/2-r.left;});
  }
  function ready() {if (check) check.disabled=fields().some(f=>!/^\d{1,3}$/.test(f.value.trim()));}
  function hint() {
    for (const [key,name] of [['a','Nukleontallene'],['z','Protontallene']]) {
      const values=terms.map((_,i)=>times(shown(i),key));
      const [before,after]=[values.slice(0,item.before.length),values.slice(item.before.length)].map(list=>list.reduce((x,y)=>x+y,0));
      if (before!==after) return `${name} går ikke opp: ${minus(before)} før pila og ${minus(after)} etter.`;
    }
    return 'Prøv igjen.';
  }
  function submit() {
    if (solvedAt||fields().some(f=>value(f.dataset.in)===null)) return;
    checked=true;
    if (right()) {solved();return;}
    tried++;rows();after();task.hint(hint());
    for (const f of fields()) f.setAttribute('aria-invalid',String(value(f.dataset.in)!==(f.dataset.in==='count'?terms[item.gap.at].count:terms[item.gap.at][f.dataset.in])));
    fields().find(f=>f.getAttribute('aria-invalid')==='true')?.focus({preventScroll:true});
  }
  board.addEventListener('input',event=>{
    if (!event.target.dataset.in) return;
    event.target.value=event.target.value.replace(/\D/g,'');event.target.removeAttribute('aria-invalid');
    checked=false;task.hint('');
    const symbol=board.querySelector('[data-symbol]'),z=value('z');
    if (symbol&&item.gap.part==='both') symbol.textContent=z===null?'?':symbolOf(z)||'?';
    rows();ready();stage.wake();
  });
  board.addEventListener('keydown',event=>{
    if (event.key!=='Enter'||!event.target.dataset.in) return;
    event.preventDefault();
    const empty=fields().find(f=>value(f.dataset.in)===null);
    if (empty) empty.focus({preventScroll:true});else {submit();if (solvedAt) document.querySelector('#r2-extra button')?.focus({preventScroll:true});}
  });
  // The missing number is the total on one side minus everything else there.
  function sums() {
    const {at,part}=item.gap,t=terms[at],left=at<item.before.length,mates=(left?item.before:item.after).filter((_,i)=>i!==at-(left?0:item.before.length));
    const line=key=>{
      const [total]=totals(item,key),rest=mates.map(m=>m[key]*m.count).filter(Boolean);
      return total+rest.map(v=>v<0?` + ${-v}`:` − ${v}`).join('')+(rest.length?` = <strong>${minus(t[key]*t.count)}</strong>`:'');
    };
    const rows=[];
    if (part!=='z') rows.push(`<span>Nukleontall</span><span>${line('a')}</span>`);
    if (part!=='a'&&part!=='count') rows.push(`<span>Protontall</span><span>${line('z')}</span>`);
    return `<div class="r2-sums">${rows.join('')}</div>`;
  }
  const answer=()=>{
    const {part,at}=item.gap,t=terms[at];
    if (part==='kind') return `Det som mangler, er et <strong>${t.name}</strong>.`.replace('et <strong>alfa','en <strong>alfa');
    if (part==='count') return `Det slipper løs <strong>${t.count} nøytroner</strong>.`;
    return part==='both'?`Grunnstoff nummer ${t.z} er ${t.name}. Kjernen er <strong>${t.name}-${t.a}</strong>.`:'';
  };
  function reveal() {
    const text=answer();
    ctx.explain(`${sums()}${text?`<p>${text}</p>`:''}${item.fact?`<p>${item.fact}</p>`:''}`);
  }
  function solved(helped=false) {
    solvedAt=stage.time||.001;checked=true;
    fill();rows();task.complete();
    task.box.querySelector('.r2-check')?.remove();
    if (!helped) {count++;onSolved(count);}
    ctx.clear('text');
    reveal();after();describe();
  }
  function after() {
    const row=document.createElement('div');row.className='r2-row';
    row.innerHTML=`<button type="button"${solvedAt?'':' class="secondary"'} data-next>${solvedAt?'Ny likning':'Hopp over'}</button>${tried&&!solvedAt?'<button type="button" class="secondary" data-show>Vis løsningen</button>':''}${count?`<span class="r2-count">${count} løst</span>`:''}`;
    ctx.extra(row);
    row.querySelector('[data-next]').addEventListener('click',event=>open(event.detail===0));
    row.querySelector('[data-show]')?.addEventListener('click',()=>solved(true));
  }
  function describe() {
    const say=(t,i)=>i===item.gap.at&&!solvedAt?'noe som mangler':`${t.count>1?t.count+' ':''}${t.name}${t.kind==='nucleus'?'-'+t.a:''}`;
    const side=(list,from)=>list.map((t,i)=>say(t,i+from)).join(' og ');
    ctx.describe(`${side(item.before,0)} blir til ${side(item.after,item.before.length)}.`);
  }
  return {
    open,
    resize() {fit();measure();},
    step(dt) {for (const nucleus of nuclei) if (nucleus) {nucleus.spin=stage.reduced?0:.16;nucleus.step(dt);}},
    draw(c,w,h) {
      backdrop(c,w,h);
      if (centres.length!==terms.length) return;
      const t=stage.time,top=board.offsetTop||h*.55,cy=top*.52,space=Math.min(...centres.slice(1).map((x,i)=>x-centres[i]));
      const room=Math.min(top*.34,space*.43),size=w<560||terms.length>3?12:14;
      const biggest=Math.max(...nuclei.map(n=>n?.extent??0),3),unit=Math.min(room/biggest,terms.length>3?17:22);
      const grow=solvedAt&&!stage.reduced?easeOut((t-solvedAt)/.7):1,pulse=solvedAt?clamp(1-(t-solvedAt)/1.3):0;
      terms.forEach((_,i)=>{
        const s=shown(i),x=centres[i],gap=i===item.gap.at,open=gap&&!solvedAt,k=gap?grow:1;
        const hidden=open&&(s.kind==='?'||s.kind==='nucleus'&&item.gap.part!=='a');
        glow(c,x,cy,room*(1.7+(gap?pulse*.8:0)),gap&&solvedAt?'#3aa982':s.star?'#f7e7a8':'#2f7fa8',.42+(gap?pulse*.4:0));
        if (hidden) {label(c,'?',x,cy,{size:Math.max(30,room*.95),weight:750,color:'#8fb0bf'});return;}
        const many=s.kind==='nucleus'?1:s.count??1;
        for (let j=0;j<Math.min(many,6);j++) {
          const y=cy+(j-(Math.min(many,6)-1)/2)*unit*2.7,ball=clamp(unit*1.05,7,17);
          if (s.kind==='nucleus') nuclei[i].draw(c,x,cy,unit*k);
          else if (s.kind==='α') alphaParticle(c,x,y,Math.max(unit,7)*k,stage.reduced?0:t);
          else if (s.kind==='γ') photon(c,x,y,0,Math.min(room*.75,46),palette.gamma,k,stage.reduced?0:t*9);
          else if (s.kind==='n'||s.kind==='p') {glow(c,x,y,ball*2.2,colors[s.kind],.4);drawBall(c,s.kind,x,y,ball*k);}
          else {const r=clamp(unit*.8,7,13);glow(c,x,y,r*3,colors[s.kind],.8);drawBall(c,s.kind==='β⁻'?'e':'positron',x,y,r*k);label(c,s.kind==='β⁻'?'−':'+',x,y+.5,{size:r*1.6,weight:800,color:'#06251a',halo:false});}
        }
        const name=s.count===null?'nøytroner':many>1?s.name+'er':s.name;
        const half=name.length*size*.31;
        label(c,name,clamp(x,half+4,w-half-4),cy+Math.max(room,unit*1.35*many)+20,{size,color:gap&&solvedAt?'#8ff0c6':'#bcd0d9'});
      });
    }
  };
}
