// Gentle introductions to isotopes, the nuclide chart, decay equations and
// half-life in the exercise bank.
import {createStage,Nucleus,backdrop,glow,drawBall,label,clamp,lerp,smooth} from './nucleon-engine.js?v=20261230-ra4';
import {kindAt,kindColors,symbolOf,elementName} from './radioaktivitet-start/chart.js?v=20261230-ra4';
import {goalsHtml,tickGoal,speak} from './task-kit.js?v=20261230-ra4';

const capital=text=>text[0].toUpperCase()+text.slice(1);
const nameOf=(p,n)=>`${elementName(p)}‑${p+n}`;
const lab=(say='')=>`<p class="tk-say" role="status">${say}</p>`;

// 1. Build three nuclei by changing the numbers of protons and neutrons.
const builds=[
  {ok:(p,n)=>p===6&&n===8,text:'Gjør om karbon‑12 til <strong>karbon‑14</strong>.',right:'To nøytroner til gir 14 nukleoner. Kjernen har fortsatt 6 protoner, så den er fortsatt karbon.'},
  {ok:(p,n)=>p===7&&n===7,text:'Lag en <strong>nitrogenkjerne</strong> med like mange nukleoner som karbon‑14.',right:'Nitrogen‑14 og karbon‑14 har like mange nukleoner, men ulikt antall protoner. Derfor er de to ulike grunnstoffer.'},
  {ok:(p,n)=>p===8&&n<8&&n>4,text:'Lag en isotop av <strong>oksygen</strong> med færre nøytroner enn protoner.',right:(p,n)=>`Dette er ${nameOf(p,n)}. Alle kjerner med 8 protoner er oksygen.`}
];
export const buildTask={
  id:'ra-q32',type:'reaction',level:'Start',
  prompt:'<p>Bygg tre atomkjerner.</p><p>Karbon har 6 protoner, nitrogen har 7 og oksygen har 8.</p>',
  reaction:`<div class="tk nt-work"><div class="nk-stage" style="height:clamp(250px,42svh,370px)"><canvas role="img"></canvas></div>
    <div class="nt-side">${goalsHtml(builds.map(b=>b.text),{hideLater:true})}
      <div class="nt-steppers">${[['p','Protoner','#e0733a'],['n','Nøytroner','#3f8fd8']].map(([key,name,color])=>`<div class="nt-step" role="group" aria-label="${name}"><span><i class="nt-dot" style="--dot:${color}"></i>${name}</span><div><button type="button" data-nt="${key}" data-by="-1" aria-label="Fjern et ${key==='p'?'proton':'nøytron'}">−</button><output data-nt-out="${key}"></output><button type="button" data-nt="${key}" data-by="1" aria-label="Legg til et ${key==='p'?'proton':'nøytron'}">+</button></div></div>`).join('')}</div>
      <div class="tk-row"><button type="button" class="tk-check">Sjekk</button>${lab()}</div></div></div>`,
  mountFigure(card,{onCheck}) {
    const canvas=card.querySelector('canvas'),say=card.querySelector('.tk-say'),check=card.querySelector('.tk-check'),count={p:6,n:6},nucleus=new Nucleus(6,6,{seed:5});
    let at=0,shine=0;
    const stage=createStage(canvas,null,{
      step(dt) {nucleus.step(dt);shine=Math.max(0,shine-dt*.8);},
      draw(c,w,h) {backdrop(c,w,h);const u=Math.min(w,h)*.074;glow(c,w/2,h/2,u*8,'#8df0b4',shine);nucleus.draw(c,w/2,h/2,u);}
    });
    const show=()=>{for (const key of ['p','n']) card.querySelector(`[data-nt-out=${key}]`).textContent=count[key];canvas.setAttribute('aria-label',`En atomkjerne med ${count.p} protoner og ${count.n} nøytroner.`);};
    card.querySelector('.nt-steppers').addEventListener('click',event=>{
      const b=event.target.closest('[data-nt]');if (!b) return;
      count[b.dataset.nt]=clamp(count[b.dataset.nt]+Number(b.dataset.by),1,10);nucleus.set(count.p,count.n,stage.reduced);show();speak(say,'');stage.wake();
    });
    check.addEventListener('click',()=>{
      const {p,n}=count,task=builds[at];
      if (!task.ok(p,n)) {speak(say,`Du har bygd ${nameOf(p,n)}.`,false);return;}
      tickGoal(card,at);shine=1;stage.wake();
      speak(say,typeof task.right==='function'?task.right(p,n):task.right,true);
      if (++at===builds.length) {check.hidden=true;onCheck(true);}
    });
    show();
    return ()=>stage.dispose();
  },
  answer:'<p>Antallet protoner bestemmer hvilket grunnstoff kjernen er. Tallet i navnet er antallet nukleoner, altså protoner og nøytroner til sammen.</p><p>Kjerner med like mange protoner og ulikt antall nøytroner er isotoper av samme grunnstoff.</p>'
};

// 2. Find the daughter nucleus in a small part of the nuclide chart.
const moves=[
  {from:[6,8],to:[7,7],area:[4,8,5,9],text:'<strong>C‑14</strong> sender ut beta minus. Et nøytron blir til et proton.',right:'Ett nøytron mindre og ett proton mer: én rute opp og én til venstre.'},
  {from:[86,136],to:[84,134],area:[83,87,133,137],text:'<strong>Rn‑222</strong> sender ut alfa. Kjernen mister to protoner og to nøytroner.',right:'To protoner og to nøytroner mindre: to ruter ned og to til venstre.'},
  {from:[9,9],to:[8,10],area:[6,10,7,11],text:'<strong>F‑18</strong> sender ut beta pluss. Et proton blir til et nøytron.',right:'Ett proton mindre og ett nøytron mer: én rute ned og én til høyre.'}
];
function gridHtml({from,area:[z0,z1,n0,n1]}) {
  const columns=Array.from({length:n1-n0+1},(_,i)=>n0+i),rows=Array.from({length:z1-z0+1},(_,i)=>z1-i);
  return `<div class="nt-grid" style="--n:${columns.length}" role="group" aria-label="Utsnitt av nuklidekartet">${rows.map(z=>`<span aria-hidden="true">${z}</span>${columns.map(n=>{
    const kind=kindAt(z,n);
    if (!kind) return '<div class="nt-empty"></div>';
    const start=z===from[0]&&n===from[1];
    return `<button type="button" class="nt-cell${start?' is-parent':''}" data-z="${z}" data-n="${n}" style="--cell:${kindColors[kind]}"${kind==='s'||kind==='o'?' data-light':''}${start?' disabled':''} aria-label="${symbolOf(z)}‑${z+n}, ${z} protoner og ${n} nøytroner"><small>${z+n}</small>${symbolOf(z)}</button>`;
  }).join('')}`).join('')}<span></span>${columns.map(n=>`<span aria-hidden="true">${n}</span>`).join('')}</div><div class="nt-axis"><span>↑ protoner</span><span>nøytroner →</span></div>`;
}
export const mapMoveTask={
  id:'ra-q29',type:'reaction',level:'Start',
  prompt:'Dette er små utsnitt av nuklidekartet. Klikk på kjernen som dannes.',
  reaction:`<div class="tk nt-work"><div data-nt-grid></div><div class="nt-side">${goalsHtml(moves.map(m=>m.text),{hideLater:true})}<div class="tk-row">${lab()}<button type="button" class="tk-check" hidden>Neste utsnitt</button></div></div></div>`,
  mountFigure(card,{onCheck,explain}) {
    const box=card.querySelector('[data-nt-grid]'),say=card.querySelector('.tk-say'),next=card.querySelector('.tk-check');let at=0,done=false;
    const show=()=>{box.innerHTML=gridHtml(moves[at]);done=false;next.hidden=true;speak(say,'');};
    box.addEventListener('click',event=>{
      const cell=event.target.closest('button.nt-cell');if (!cell||done) return;
      const {from,to,right}=moves[at],z=Number(cell.dataset.z),n=Number(cell.dataset.n);
      box.querySelector('.is-wrong')?.classList.remove('is-wrong');
      if (z===to[0]&&n===to[1]) {
        done=true;cell.classList.add('is-right');tickGoal(card,at,false);speak(say,right,true);
        if (at===moves.length-1) {onCheck(true);explain();} else next.hidden=false;
        return;
      }
      cell.classList.add('is-wrong');
      const dz=z-from[0],dn=n-from[1],part=(d,one,many)=>`${Math.abs(d)||'like mange'} ${d?(Math.abs(d)===1?one:many)+(d>0?' mer':' mindre'):many}`;
      speak(say,`${symbolOf(z)}‑${z+n} har ${part(dz,'proton','protoner')} og ${part(dn,'nøytron','nøytroner')}.`,false);
    });
    next.addEventListener('click',()=>{at++;card.querySelectorAll('.tk-goals li')[at].removeAttribute('data-later');show();});
    show();
  },
  answer:'<p>Hver rute i nuklidekartet er én isotop. Protontallet øker oppover, og nøytrontallet øker mot høyre. Et henfall er derfor en flytting i kartet.</p><p>Ved gamma blir kjernen stående i samme rute. Den har like mange protoner og nøytroner som før.</p>'
};

// 3. Balance two decay equations.
const equations=[
  {left:[226,88],emitted:[4,2,'He'],text:'Radium‑226 sender ut en alfapartikkel.',right:'222 + 4 = 226 og 86 + 2 = 88. Kjernen er blitt til radon.'},
  {left:[14,6],emitted:['0','−1','e'],text:'Karbon‑14 sender ut et elektron.',right:'14 + 0 = 14 og 7 − 1 = 6. Kjernen er blitt til nitrogen.'}
];
const nuclide=(a,z,symbol)=>`<span class="nt-nuclide"><i>${a}</i><i>${z}</i><b>${symbol}</b></span>`;
export const balanceTask={
  id:'ra-q31',type:'reaction',level:'Start',
  prompt:'<p>Still inn tallene til kjernen som er igjen.</p><p>Summen av tallene øverst skal være lik på begge sider av pila. Det skal summen av tallene nederst også.</p>',
  reaction:`<div class="tk">${goalsHtml(equations.map(e=>e.text),{hideLater:true})}<div class="nt-equation"></div><div class="tk-row"><button type="button" class="tk-check">Sjekk</button>${lab()}</div></div>`,
  mountFigure(card,{onCheck}) {
    const box=card.querySelector('.nt-equation'),say=card.querySelector('.tk-say'),check=card.querySelector('.tk-check');let at=0,a,z,done=false;
    const stepper=(key,name,value)=>`<div role="group" aria-label="${name}"><button type="button" data-nt="${key}" data-by="-1" aria-label="${name} ned">−</button><output>${value}</output><button type="button" data-nt="${key}" data-by="1" aria-label="${name} opp">+</button></div>`;
    function show() {
      const {left,emitted}=equations[at];
      box.innerHTML=`${nuclide(left[0],left[1],symbolOf(left[1]))}<span>→</span><span class="nt-nuclide nt-open">${stepper('a','Nukleontall',a)}${stepper('z','Protontall',z)}<b>${symbolOf(z)}</b></span><span>+</span>${nuclide(...emitted.slice(0,2),emitted[2]==='e'?'e':'He')}`;
    }
    function start() {[a,z]=equations[at].left;done=false;check.textContent='Sjekk';speak(say,'');show();}
    box.addEventListener('click',event=>{
      const b=event.target.closest('[data-nt]');if (!b||done) return;
      const by=Number(b.dataset.by),key=b.dataset.nt;if (key==='a') a=Math.max(1,a+by);else z=clamp(z+by,1,100);
      show();speak(say,'');box.querySelector(`[data-nt=${key}][data-by="${by}"]`).focus({preventScroll:true});
    });
    check.addEventListener('click',()=>{
      const {left,emitted,right}=equations[at];
      if (done) {at++;card.querySelectorAll('.tk-goals li')[at].removeAttribute('data-later');start();return;}
      const da=Number(emitted[0]),dz=Number(String(emitted[1]).replace('−','-')),okA=a+da===left[0],okZ=z+dz===left[1];
      if (!okA||!okZ) {speak(say,!okA?`Øverst til høyre er summen ${a+da}. Den skal være ${left[0]}.`:`Nederst til høyre er summen ${z+dz}. Den skal være ${left[1]}.`,false);return;}
      done=true;tickGoal(card,at,false);speak(say,right,true);
      if (at===equations.length-1) {check.hidden=true;onCheck(true);} else check.textContent='Neste likning';
    });
    start();
  },
  answer:'<p>Tallet øverst er nukleontallet, og tallet nederst er protontallet. Protontallet bestemmer hvilket symbol kjernen får.</p><p>Et elektron er ikke en nukleon og teller 0 øverst. Det har ladningen −1 og teller −1 nederst. Derfor øker protontallet med én ved beta minus.</p>'
};

// 4. Predict, then watch 64 nuclei decay.
const start=64;
export const halfLifeTask={
  id:'ra-q30',type:'reaction',level:'Start',
  prompt:'Her er 64 kjerner av radon‑222. Halveringstiden er omtrent 4 døgn.',
  reaction:`<div class="tk nt-work"><div class="nk-stage" style="height:clamp(280px,46svh,390px)"><canvas role="img"></canvas></div><div class="nt-side"><div class="nt-ask"></div>${lab()}</div></div>`,
  mountFigure(card,{onCheck,explain}) {
    const canvas=card.querySelector('canvas'),ask=card.querySelector('.nt-ask'),say=card.querySelector('.tk-say');
    let left=start,round=0,time=0,goal=0,geo;const bars=[start],dots=Array.from({length:start},(_,i)=>({i,gone:0,when:Infinity}));
    const alive=()=>dots.filter(d=>d.when===Infinity);
    const stage=createStage(canvas,null,{
      resize(w,h) {const m=Math.min(h*.86,w*.6);geo={x:w*.035+m/16,y:(h-m)/2+m/16,s:m/8,bx:w*.035+m+w*.05,bw:w-(w*.035+m+w*.05)-w*.035};},
      step(dt) {
        if (time<goal) {
          time=Math.min(goal,time+dt*1.45);
          if (time===goal) arrived();
        }
        for (const d of dots) if (time>=d.when) d.gone=Math.min(1,d.gone+dt*1.6);
      },
      draw(c,w,h) {
        backdrop(c,w,h);const {x,y,s,bx,bw}=geo,r=s*.38;
        for (const d of dots) {
          const px=x+(d.i%8)*s,py=y+Math.floor(d.i/8)*s;
          if (d.gone<1) {c.globalAlpha=1-d.gone*.9;drawBall(c,'p',px,py,r*(1-d.gone*.4));c.globalAlpha=1;}
          c.strokeStyle='#46657a';c.lineWidth=1.5;c.globalAlpha=d.gone;c.beginPath();c.arc(px,py,r*.62,0,7);c.stroke();c.globalAlpha=1;
          if (d.gone>0&&d.gone<1) glow(c,px,py,r*(1.6+d.gone*2.4),'#ffe08a',1-d.gone);
        }
        const base=h-42,top=h*.12,k=(base-top)/start,step=bw/4;
        c.fillStyle='#ffffff2e';c.fillRect(bx,base,bw,1.5);
        bars.forEach((v,i)=>{c.fillStyle='#f0a35e';c.beginPath();c.roundRect(bx+step*(i+.16),base-v*k,step*.68,Math.max(2,v*k),4);c.fill();label(c,v,bx+step*(i+.5),base-v*k-11,{size:14,halo:false});});
        for (let i=0;i<4;i++) label(c,i*4,bx+step*(i+.5),base+14,{size:12.5,halo:false,color:'#a9c1cd'});
        label(c,'døgn',bx+bw/2,base+31,{size:12.5,halo:false,color:'#a9c1cd'});
      }
    });
    const describe=()=>canvas.setAttribute('aria-label',`${left} av 64 kjerner er igjen etter ${round*4} døgn.`);
    function question(text,options,correct,onRight,wrong) {
      ask.innerHTML=`<p>${text}</p><div class="nt-choices">${options.map((o,i)=>`<button type="button" data-i="${i}">${o}</button>`).join('')}</div>`;
      ask.querySelector('.nt-choices').onclick=event=>{const b=event.target.closest('button');if (!b) return;if (Number(b.dataset.i)===correct) onRight();else speak(say,wrong,false);};
    }
    function decay() {
      ask.innerHTML='';speak(say,'');
      // Random, but never far from half of the nuclei.
      const pool=alive(),spread=Math.max(1,Math.round(Math.sqrt(pool.length)*.32)),rest=clamp(Math.round(pool.length/2)+Math.floor(Math.random()*(2*spread+1))-spread,1,pool.length-1);
      for (let i=pool.length-1;i>0;i--) {const j=Math.floor(Math.random()*(i+1));[pool[i],pool[j]]=[pool[j],pool[i]];}
      pool.slice(rest).forEach(d=>{d.when=goal+4*-Math.log2(1-Math.random()*.5)*.98;});
      goal+=4;left=rest;
      if (stage.reduced) {time=goal;for (const d of dots) if (d.when<time) d.gone=1;arrived();stage.paint();} else stage.wake();
    }
    function arrived() {bars.push(left);round++;describe();next();}
    function next() {
      if (round===0) question('Hvor mange venter du er igjen etter 4 døgn?',['16','32','64'],1,decay,'Halveringstiden er tiden det tar før omtrent halvparten har henfalt.');
      else if (round===1) {speak(say,`${left} er igjen. Det er omtrent halvparten av 64.`,true);question('Hvor mange er igjen etter 4 døgn til?',['Ingen',`Omtrent ${Math.round(left/2)}`,`Fortsatt ${left}`],1,decay,'Den neste halveringstiden halverer antallet kjerner som er igjen nå.');}
      else if (round===2) {speak(say,`${left} er igjen etter to halveringstider. Det er omtrent en firedel av 64.`,true);question('Kan du vite hvilken kjerne som henfaller neste gang?',['Ja, den som er eldst','Nei'],1,decay,'En kjerne blir ikke mer ustabil med tiden. Alle har like stor sjanse for å henfalle.');}
      else {ask.innerHTML='';speak(say,`${left} er igjen etter tre halveringstider. Det er omtrent en åttedel av 64.`,true);onCheck(true);explain();}
    }
    describe();next();
    return ()=>stage.dispose();
  },
  answer:'<p>Antallet halveres for hver halveringstid: 64 → 32 → 16 → 8. I virkeligheten er antallet litt over eller under, fordi hvert henfall er tilfeldig.</p><p>Vi vet ikke når én bestemt kjerne henfaller. Med svært mange kjerner blir andelen som er igjen, likevel lett å forutsi.</p>'
};
