import {label,clamp,lerp} from '../nucleon-engine.js?v=20261230-ko2';
import {tau,num,span} from './wave-kit.js?v=20261230-ko2';

// Real waves with rounded values. Speed in m/s, frequency in Hz, wavelength in m.
export const waveExamples=[
  {name:'en havbølge',where:'sea',v:4,f:.4,l:10,ask:'vfl',fact:'Lange havbølger går fortere enn korte.'},
  {name:'dønninger fra en storm langt unna',where:'sea',v:15,f:.1,l:150,ask:'vflT',fact:'Slike bølger kan gå tusenvis av kilometer før de når land.'},
  {name:'ringer i et badekar',where:'sea',v:.8,f:2,l:.4,ask:'vfl',fact:'Små ringer på vann går saktere enn du går.'},
  {name:'en bølge i et tau',where:'rope',v:6,f:3,l:2,ask:'vfl',fact:'Strammer du tauet, går bølgen fortere.'},
  {name:'en bølge i et hoppetau',where:'rope',v:5,f:2,l:2.5,ask:'vflT',fact:'Hver bit av tauet svinger to ganger i sekundet.'},
  {name:'en dyp mannsstemme',where:'sound',v:340,f:85,l:4,ask:'fl',fact:'En dyp stemme lager bølger som er lengre enn et rom er høyt.'},
  {name:'en dyp basstone',where:'sound',v:340,f:34,l:10,ask:'vl',fact:'Bassen kjennes i magen fordi lufta rundt deg svinger sakte og kraftig.'},
  {name:'en tone fra en tenor',where:'sound',v:340,f:340,l:1,ask:'vfl',fact:'Når frekvensen er 340 Hz, er lydbølgen akkurat en meter lang.'},
  {name:'en lys tone fra en fløyte',where:'sound',v:340,f:1700,l:.2,ask:'fl',fact:'Øret er mest følsomt for toner som er litt lysere enn denne.'},
  {name:'sangen til en gresshoppe',where:'sound',v:340,f:6800,l:.05,ask:'fl',fact:'Mange eldre hører ikke gresshopper lenger.'},
  {name:'ropet til en flaggermus',where:'sound',v:340,f:34000,l:.01,ask:'fl',fact:'Bølgen er like kort som et insekt er langt. Derfor gir insektet et tydelig ekko.'},
  {name:'ropet til en blåhval i havet',where:'deep',v:1500,f:15,l:100,ask:'vfl',fact:'Lyden går mer enn fire ganger så fort i vann som i luft. Blåhvaler kan høre hverandre over hundrevis av kilometer.'},
  {name:'et jordskjelv gjennom fjellgrunnen',where:'rock',v:6000,f:2,l:3000,ask:'vfl',fact:'Slike bølger kan gå tvers gjennom jorda på omtrent 20 minutter.'},
  {name:'en tone inne i en jernbaneskinne',where:'rock',v:5000,f:1000,l:5,ask:'vfl',fact:'I stål går lyden nesten 15 ganger så fort som i luft.'}
];
const parts={v:['Bølgefarten','m/s'],f:['Frekvensen','Hz'],l:['Bølgelengden','m'],T:['Perioden','s']};
const exact=x=>num(x,x<.1?(String(x).split('.')[1]??'').length:x%1?Math.min(3,String(Number(x.toFixed(3))).split('.')[1]?.length??0):0);
export const known=(ex,find)=>find==='T'?['f']:['v','f','l'].filter(k=>k!==find);
export const solution=(ex,find)=>({v:`${exact(ex.f)} Hz · ${exact(ex.l)} m = <strong>${exact(ex.v)} m/s</strong>`,f:`${exact(ex.v)} m/s : ${exact(ex.l)} m = <strong>${exact(ex.f)} Hz</strong>`,l:`${exact(ex.v)} m/s : ${exact(ex.f)} Hz = <strong>${exact(ex.l)} m</strong>`,T:`1 : ${exact(ex.f)} Hz = <strong>${exact(1/ex.f)} s</strong>`})[find];
const rule={v:'bølgefart = frekvens · bølgelengde',f:'frekvens = bølgefart : bølgelengde',l:'bølgelengde = bølgefart : frekvens',T:'periode = 1 : frekvens'};
const colors={sea:['#0f5a76','#0a3146','#a5e9ef'],rope:['#4c5f3a','#26331f','#f0c27a'],sound:['#4a3563','#21182f','#ffd27a'],deep:['#0c3f63','#061d31','#8fd8ff'],rock:['#5a4636','#2a2019','#ffb98a']};

export const practiceChapter={id:'regn',nav:'Regn på bølger',title:'Regn på ekte bølger',mount(ctx) {
  const {stage}=ctx,recent=[];let ex,find,task,solved=0,phase=0,open=false,shift=0,last='';
  ctx.say(`<p>Du trenger bare én regel: <strong>bølgefart = frekvens · bølgelengde</strong>.</p>`);
  function next() {
    // Keep the last examples away, and change what is unknown.
    let pool=waveExamples.filter(e=>!recent.includes(e.name));ex=pool[Math.floor(Math.random()*pool.length)];recent.push(ex.name);if (recent.length>8) recent.shift();
    const kinds=[...ex.ask].filter(k=>k!==last);find=kinds[Math.floor(Math.random()*kinds.length)]??ex.ask[0];last=find;open=false;shift=1;
    const value=find==='T'?1/ex.f:ex[find];
    ctx.clear('learn','extra','controls');
    task=ctx.task(`Bølgen er <strong>${ex.name}</strong>. Finn ${parts[find][0].toLowerCase()}.<form class="w2-answer"><input inputmode="decimal" autocomplete="off" aria-label="${parts[find][0]} i ${parts[find][1]}"><span>${parts[find][1]}</span><button type="submit">Sjekk</button></form>`);
    const form=task.box.querySelector('form'),input=form.querySelector('input');let tries=0;
    form.addEventListener('submit',event=>{
      event.preventDefault();if (task.done) return;
      const raw=input.value.trim().replace(/\s/g,'').replace(',','.'),answer=Number(raw);if (!raw||Number.isNaN(answer)) {task.hint('Skriv et tall.');return;}
      if (Math.abs(answer-value)<=Math.abs(value)*.02) return right();
      tries++;const others={v:[ex.f/ex.l,ex.l/ex.f],f:[ex.v*ex.l,ex.l/ex.v],l:[ex.v*ex.f,ex.f/ex.v],T:[ex.f]}[find],swapped=others.some(o=>Math.abs(answer-o)<=Math.abs(o)*.02);
      task.hint(tries>1?`${rule[find][0].toUpperCase()+rule[find].slice(1)}. Sett inn tallene fra bildet.`:swapped?(find==='v'?'Her skal du gange, ikke dele.':'Du har brukt riktige tall, men i feil regnestykke. Hva skal deles på hva?'):find==='T'?'Hvor mange sekunder tar én svingning?':'Se på bildet. Hvilke to tall kjenner du?');
    });
    describe();stage.wake();
  }
  const describe=()=>ctx.describe(`${ex.name[0].toUpperCase()+ex.name.slice(1)}. ${known(ex,find).map(k=>`${parts[k][0]} er ${exact(ex[k])} ${parts[k][1]}`).join('. ')}.`);
  function right() {
    open=true;solved++;task.complete(`Riktig! Bølgen er ${ex.name}.`);ctx.clear('text');
    ctx.explain(`<p>${solution(ex,find)}</p><p>${ex.fact}</p>`);
    ctx.controls('<div class="w2-row"><button type="button" id="w2-new">Ny oppgave</button></div>').addEventListener('click',event=>{if (event.target.closest('#w2-new')) {next();stage.canvas.closest('.r2-board').querySelector('.w2-answer input').focus({preventScroll:true});}});
    if (solved>=3) ctx.finish();stage.wake();
  }
  next();
  return {
    step(dt) {phase+=dt;shift=Math.max(0,shift-dt*(stage.reduced?99:2.2));},
    draw(c,w,h) {
      const [a,b,line]=colors[ex.where],s=Math.min(w/640,h/430),y=h*.52,A=h*.15,wave=w*.36,x0=w*.17,go=phase*wave*.32,ink='#fff',g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,a);g.addColorStop(1,b);c.fillStyle=g;c.fillRect(0,0,w,h);
      const at=x=>y-A*Math.cos((x-x0-go)/wave*tau);
      if (ex.where==='sea'||ex.where==='deep') {c.fillStyle='#ffffff12';c.beginPath();c.moveTo(0,h);for (let x=0;x<=w+4;x+=5) c.lineTo(x,at(x));c.lineTo(w,h);c.fill();}
      if (ex.where==='rock') {c.strokeStyle='#ffffff12';c.lineWidth=2;for (let i=0;i<7;i++) {c.beginPath();for (let x=0;x<=w;x+=16) c[x?'lineTo':'moveTo'](x,h*(.1+i*.14)+Math.sin(x*.013+i*2)*8);c.stroke();}}
      if (ex.where==='sound') for (let x=0;x<w;x+=5) {const d=(Math.cos((x-x0-go)/wave*tau)+1)/2;c.fillStyle=`rgba(255,255,255,${(.02+.09*d*d).toFixed(3)})`;c.fillRect(x,0,5,h);}
      c.save();c.setLineDash([5,7]);c.strokeStyle='#ffffff59';c.lineWidth=1.6;c.beginPath();c.moveTo(0,y);c.lineTo(w,y);c.stroke();c.restore();
      for (const [lw,alpha] of [[12,.18],[4.4,1]]) {c.save();c.strokeStyle=line;c.globalAlpha=alpha;c.lineWidth=lw;c.lineJoin='round';c.beginPath();for (let x=0;x<=w+3;x+=3) c[x?'lineTo':'moveTo'](x,at(x));c.stroke();c.restore();}
      const size=clamp(w*.031,15,22),put=(k,x,yy,align='center')=>{const show=k!==find||open,text=k==='T'?`${exact(1/ex.f)} s`:`${exact(ex[k])} ${parts[k][1]}`;label(c,parts[k][0].toLowerCase(),x,yy-size*.72,{size:13.5,align,color:'#dfeaf0'});label(c,show?text:'?',x,yy+size*.42,{size:show?size:size*1.35,align,weight:780,color:k===find?'#9dffc0':ink});};
      // The wavelength follows two crests across the picture.
      let left=x0+((go%wave)+wave)%wave;if (left+wave>w-10) left-=wave;const top=y-A-20*s;if (left>8) span(c,left,top,left+wave,top,'#0b5e8f');put('l',clamp(left+wave/2,70,w-70),top-31*s-4);
      const vx=w*.5,vy=y+A+44*s;c.save();c.strokeStyle='#fff';c.lineWidth=4*s;c.lineCap=c.lineJoin='round';const sway=stage.reduced?0:Math.sin(phase*2.4)*5;c.beginPath();c.moveTo(vx-52*s+sway,vy-16*s);c.lineTo(vx+52*s+sway,vy-16*s);c.moveTo(vx+39*s+sway,vy-27*s);c.lineTo(vx+52*s+sway,vy-16*s);c.lineTo(vx+39*s+sway,vy-5*s);c.stroke();c.restore();if (find!=='T') put('v',vx,vy+22*s+4);
      put(find==='T'?'T':'f',16,h*.1,'left');if (find==='T') put('f',w-16,h*.1,'right');
      if (solved) label(c,`${solved} ${solved===1?'riktig':'riktige'}`,w-14,find==='T'?h*.2:20,{size:14,align:'right',color:'#c9ffdc'});
      if (shift>0) {c.fillStyle=b;c.globalAlpha=shift;c.fillRect(0,0,w,h);c.globalAlpha=1;}
    }
  };
}};
