import {label,clamp,lerp,smooth,easeInOut,glow} from '../nucleon-engine.js?v=20261230-bf1';
import {tau,alphabet,phone,mast,rings,sitting,bench,hills} from './radio-kit.js?v=20261230-bf1';

// ---------- The long way across a bench ----------
const legs=[
  {km:2,time:1.7,text:'<p>Mobilene på benken snakker ikke med hverandre. Meldingen går som <strong>radiobølger</strong> til nærmeste mast.</p><p>Her er masta 2&nbsp;km unna. Radiobølger går med lysfarten, så de er framme på under et hundretusendels sekund.</p>'},
  {km:500,time:2.4,text:'<p>Fra masta går meldingen i <strong>fiberkabel</strong>, tynne tråder av glass. Inni glasset er signalet blink av infrarødt lys.</p><p>Kablene ligger i bakken og på havbunnen. Nå er meldingen i et <strong>datasenter</strong>. En datamaskin der finner ut hvem som skal ha den.</p>'},
  {km:500,time:2.4,text:'<p>Meldingen går i kabel tilbake til området der Ali er. Datasenteret kan stå i en annen by eller et annet land.</p><p>Lyset i glasset går 200&nbsp;000&nbsp;km på ett sekund. Hele turen er over før du rekker å blunke.</p>'},
  {km:2,time:1.7}
];
export const benchChapter={id:'benken',nav:'Meldingen',title:'Så langt reiser en melding',mount(ctx) {
  const {stage}=ctx;let leg=-1,u=0,guess='',waiting=false,travelled=0,gone=false;
  ctx.describe('Nora og Ali sitter på samme benk med hver sin mobil. Lenger borte står en mobilmast. En kabel i bakken går fra masta til et datasenter.');
  ctx.say('<p>Nora og Ali sitter på samme benk. Nora skriver «HEI» til Ali og trykker send.</p><p>Hvor langt reiser meldingen før Ali får den?</p>');
  ctx.controls(`<div class="k2-row">${['1 meter','4 kilometer','1000 kilometer'].map(t=>`<button type="button" class="secondary" data-guess="${t}">${t}</button>`).join('')}</div>`).addEventListener('click',event=>{const b=event.target.closest('[data-guess]');if (!b) return;guess=b.dataset.guess;ctx.say(`<p>Du tror ${guess}. Følg meldingen og se.</p>`);ctx.clear('controls');go();});
  function go() {leg++;u=0;waiting=false;stage.wake();}
  function arrive() {
    if (gone) return;travelled+=legs[leg].km;waiting=true;
    if (leg<3) {ctx.say(legs[leg].text);const box=ctx.controls('<button type="button" id="k2-on">Følg meldingen videre</button>');box.firstElementChild.addEventListener('click',()=>{ctx.clear('controls');go();});if (leg) box.firstElementChild.focus({preventScroll:true});return;}
    ctx.say(`<p>Ali har fått meldingen. Den har reist omtrent 1000&nbsp;km for å komme én meter bort.${guess==='1000 kilometer'?' Du gjettet riktig.':''}</p>`);
    ctx.task('Hvilken del av reisen var trådløs?',{choices:['Hele reisen','Bare mellom mobilene og masta','Bare turen til datasenteret'],correct:1,wrong:'Se på figuren. Hvor går meldingen gjennom lufta?',onRight(){ctx.explain('<p>I <strong>trådløs kommunikasjon</strong> bærer elektromagnetiske bølger meldingen gjennom lufta. Med mobil er det bare den korte veien til og fra masta. Resten går i kabel.</p>');ctx.finish();}});
  }
  const spots=(w,h)=>{const s=Math.min(w/690,h/560),ground=h*.6;return {s,ground,bx:w*.19,mx:w*.55,dx:w*.86,cable:h*.79};};
  return {
    leave(){gone=true;},
    step(dt){if (leg<0||waiting) return;u=Math.min(1,u+dt/(stage.reduced?.15:legs[leg].time));if (u>=1) arrive();},
    draw(c,w,h) {
      const {s,ground,bx,mx,dx,cable}=spots(w,h),time=stage.reduced?.3:stage.time;hills(c,w,ground,h);
      // The ground is cut open, so that the cable can be seen.
      const soil=c.createLinearGradient(0,ground,0,h);soil.addColorStop(0,'#6f5138');soil.addColorStop(1,'#40301f');c.fillStyle=soil;c.fillRect(0,ground,w,h-ground);c.fillStyle='#5da35a';c.fillRect(0,ground-2,w,12*s+4);c.fillStyle='#ffffff14';for (let i=0;i<34;i++) {c.beginPath();c.ellipse((i*.6180339%1)*w,lerp(ground+26*s,h,(i*.381966%1)),5*s,3*s,i,0,tau);c.fill();}
      const foot=ground+4*s,ms=1.35*s,top=[mx,foot-140*ms];
      // The data centre: rows of machines behind an open wall.
      c.fillStyle='#e9eef1';c.beginPath();c.roundRect(dx-62*s,foot-104*s,124*s,104*s,5*s);c.fill();c.fillStyle='#b8c5ce';c.fillRect(dx-68*s,foot-110*s,136*s,11*s);c.fillStyle='#1b2836';c.fillRect(dx-52*s,foot-88*s,104*s,88*s);
      for (let i=0;i<4;i++) {const x=dx-47*s+i*24.500*s;c.fillStyle='#32465a';c.fillRect(x,foot-82*s,20*s,78*s);for (let k=0;k<7;k++) {c.fillStyle=(Math.sin(time*3+i*2.300+k*1.700)>.2||leg===1&&waiting)?'#7be3ae':'#3d6d5d';c.fillRect(x+3*s,foot-(76-k*10.500)*s,9*s,3.400*s);c.fillStyle='#ffd36a';c.fillRect(x+14*s,foot-(76-k*10.500)*s,3*s,3.400*s);}}
      // The cable is drawn as two threads, one for each direction.
      const path=[[mx,foot],[mx,cable],[dx,cable],[dx,foot]];c.lineJoin='round';for (const [color,width] of [['#1b1410',15*s],['#8fd9f2',4*s]]) {c.strokeStyle=color;c.lineWidth=width;c.beginPath();path.forEach(([x,y],i)=>c[i?'lineTo':'moveTo'](x,y));c.stroke();}
      const cut=(mx+dx)/2;c.fillStyle='#4e3a28';c.beginPath();c.moveTo(cut-9*s,cable+17*s);c.lineTo(cut+5*s,cable-17*s);c.lineTo(cut+15*s,cable-17*s);c.lineTo(cut+1*s,cable+17*s);c.fill();
      mast(c,mx,foot,ms,{color:'#f3f7f9',dark:'#6d8596'});bench(c,bx,foot,s);
      const sent=leg>=0,got=leg===3&&u>=1;
      const hand1=sitting(c,bx-42*s,foot,s,{face:1,shirt:'#d9674e',hair:'#3b2418',long:true}),hand2=sitting(c,bx+50*s,foot,s,{face:-1,shirt:'#3f7fb5',trousers:'#4b4a46',hair:'#1f1a18',skin:'#b97e55'});
      phone(c,hand1[0],hand1[1],.52*s,{tilt:.25,text:sent?'HEI':'',glow:leg===0&&u<1?1:0});phone(c,hand2[0],hand2[1],.52*s,{tilt:-.25,text:got?'HEI':'',mine:false,glow:got?.5+.5*Math.sin(time*6):0});
      // A close view of what is on the phones.
      const bubble=(x,y,text,color,ink,d)=>{const fs=Math.max(13,17*s),bw=fs*3.100,bh=fs*1.900;c.fillStyle=color;c.beginPath();c.roundRect(x-bw/2,y-bh/2,bw,bh,bh*.42);c.fill();c.beginPath();c.moveTo(x-7*s,y+bh/2-2);c.lineTo(x+9*s*d,y+bh/2+11*s);c.lineTo(x+8*s,y+bh/2-2);c.fill();c.fillStyle=ink;c.font=`750 ${fs}px system-ui`;c.textAlign='center';c.textBaseline='middle';c.fillText(text,x,y+1);};
      bubble(bx-46*s,foot-172*s,'HEI','#1f7a55','#fff',.6);if (got) bubble(bx+52*s,foot-172*s,'HEI','#fff','#16202b',-.6);
      label(c,'Nora',bx-52*s,foot+22*s,{size:clamp(15*s,12.500,16)});label(c,'Ali',bx+58*s,foot+22*s,{size:clamp(15*s,12.500,16)});
      const q=easeInOut(u),packet=(x,y)=>{glow(c,x,y,26*s,'#ffd76a',.9);c.fillStyle='#fff8dd';c.beginPath();c.arc(x,y,7*s,0,tau);c.fill();};
      const along=t=>{const parts=[cable-foot,dx-mx,cable-foot],sum=parts[0]*2+parts[1];let d=t*sum;for (let i=0;i<3;i++) {if (d<=parts[i]||i===2) {const a=path[i],b=path[i+1],k=clamp(d/parts[i]);return [lerp(a[0],b[0],k),lerp(a[1],b[1],k)];}d-=parts[i];}};
      if (leg===0||leg===3) {
        const phoneAt=leg?hand2:hand1,a=leg?top:phoneAt,b=leg?phoneAt:top,far=Math.hypot(b[0]-a[0],b[1]-a[1]),angle=Math.atan2(b[1]-a[1],b[0]-a[0]);
        if (u<1) rings(c,a[0],a[1],time,{reach:Math.max(30*s,far*q+14*s),gap:22*s,start:14*s,speed:70*s,from:angle-.42,to:angle+.42,color:'#e05a1f',width:3.200*s});
        c.setLineDash([2,8*s]);c.lineCap='round';c.strokeStyle='#0c2c3c99';c.lineWidth=2.500*s;c.beginPath();c.moveTo(...a);c.lineTo(...b);c.stroke();c.setLineDash([]);if (u<1) packet(lerp(a[0],b[0],q),lerp(a[1],b[1],q));
      } else if (leg>0) {const [x,y]=along(leg===1?q:1-q);packet(x,y);for (let i=1;i<4;i++) {const [px,py]=along(clamp((leg===1?q:1-q)-(leg===1?1:-1)*i*.035));c.globalAlpha=.7-.2*i;c.fillStyle='#ffe9a8';c.beginPath();c.arc(px,py,(5-i)*s,0,tau);c.fill();}c.globalAlpha=1;}
      const f=clamp(16*s,12.500,18);label(c,'2 km',(bx+mx)/2+24*s,foot-150*s,{size:f});label(c,'500 km',cut,cable+32*s,{size:f});label(c,'mast',mx,foot-172*ms,{size:f});label(c,'datasenter',dx,foot-128*s,{size:f});label(c,'fiberkabel',(mx+cut)/2-2*s,cable-20*s,{size:f});
      const km=Math.round(travelled+(leg>=0&&!waiting?legs[leg].km*q:0));if (leg>=0) label(c,`${km.toLocaleString('nb-NO').replace(/\s/g,km<10000?'':' ')} km`,w*.5,h*.94,{size:clamp(26*s,19,30),weight:800,color:'#ffe08a'});
    }
  };
}};

// ---------- How many lamps does the alphabet need? ----------
const tiles=[' ',...alphabet],bitsOf=(n,size)=>n.toString(2).padStart(size,'0');
export const bitChapter={id:'biter',nav:'0 og 1',title:'Hvor mange lamper trenger alfabetet?',mount(ctx) {
  const {stage}=ctx;let count=1,on=[0],step=0,done='',held=0,task;const target='HEI';
  ctx.describe('Lamper som kan være av eller på. Under dem ligger alfabetet. Hver bokstav som har fått sitt eget mønster av lamper, lyser.');
  ctx.say('<p>Du skal sende en melding med lamper. Hver lampe er av eller på.</p><p>Én lampe har to mønstre. Da rekker det til mellomrom og A.</p>');
  const panel=ctx.over('','k2-lamps'),value=()=>parseInt(on.join(''),2);
  function lamps(){panel.style.setProperty('--n',count);panel.innerHTML=on.map((v,i)=>`<button type="button" class="k2-lamp" data-lamp="${i}" aria-pressed="${!!v}" aria-label="Lampe ${i+1}"><i></i><b>${v}</b></button>`).join('');}
  panel.addEventListener('click',event=>{const b=event.target.closest('[data-lamp]');if (!b) return;const i=+b.dataset.lamp;on[i]=1-on[i];held=0;b.setAttribute('aria-pressed',!!on[i]);b.querySelector('b').textContent=on[i];stage.wake();});
  const box=ctx.controls('<div class="k2-row"><button type="button" data-more="1">Legg til en lampe</button><button type="button" class="secondary" data-more="-1" disabled>Ta bort en lampe</button></div><output class="k2-note"></output>');const note=()=>{box.querySelector('.k2-note').textContent=`${count===1?'Én lampe':count+' lamper'}: ${2**count} mønstre. ${30-2**count} tegn mangler.`;};note();
  box.addEventListener('click',event=>{const b=event.target.closest('[data-more]');if (!b) return;const d=+b.dataset.more;count=clamp(count+d,1,5);if (d>0) on.unshift(0);else on.shift();on=on.slice(-count);box.querySelector('[data-more="-1"]').disabled=count===1;lamps();stage.wake();if (count===5) enough();else note();});
  task=ctx.task('Legg til lamper til hele alfabetet har fått hvert sitt mønster.');lamps();
  function enough(){
    step=1;on=[0,0,0,0,0];lamps();ctx.clear('controls');
    ctx.say('<p>Fem lamper gir 32&nbsp;mønstre. Det er nok til alle de 29&nbsp;bokstavene.</p><p>En lampe som er av eller på, er en <strong>bit</strong>. Vi skriver 0 for av og 1 for på. Hver ny bit dobler antallet mønstre.</p>');
    task=ctx.task('Skriv HEI med lampene. Finn mønsteret til H i tabellen, og trykk på lampene.');stage.wake();
  }
  return {
    step(dt){if (step!==1||done.length===3) return;const right=value()===alphabet.indexOf(target[done.length])+1;held=right?held+dt:0;if (held<(stage.reduced?.15:.55)) return;held=0;done+=target[done.length];on=[0,0,0,0,0];lamps();
      if (done.length===3) {step=2;task.complete('Du har sendt HEI med 15 biter.');ctx.explain('<p>Mobilen bruker åtte biter for hver bokstav. Åtte biter er en <strong>byte</strong>. Store bokstaver begynner med 010, og så kommer mønsteret ditt. H blir 010&nbsp;01000.</p>');ctx.finish();}},
    draw(c,w,h) {
      const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#0c1a2c');g.addColorStop(1,'#16314a');c.fillStyle=g;c.fillRect(0,0,w,h);const lampH=clamp(h*.2,66,118),x0=w*.05,W=w*.9,cols=6,gap=w<480?5:9,cw=(W-gap*(cols-1))/cols,top=lampH+h*.045,foot=step?h*.12:h*.03,ch=(h-top-foot-gap*5)/5,now=value(),lit=step===1||count<5?now:-1;
      tiles.forEach((letter,i)=>{const x=x0+(i%cols)*(cw+gap),y=top+Math.floor(i/cols)*(ch+gap),has=i<2**count,here=has&&i===lit;c.fillStyle=here?'#ffe08a':has?'#28536b':'#ffffff0d';c.beginPath();c.roundRect(x,y,cw,ch,8);c.fill();const ink=here?'#1b2a12':has?'#ffffff':'#ffffff66',fs=Math.min(ch*.46,cw*.36,28);
        c.fillStyle=ink;c.font=`760 ${letter===' '?Math.min(fs*.52,cw*.17):fs}px system-ui`;c.textAlign='center';c.textBaseline='middle';c.fillText(letter===' '?'mellomrom':letter,x+cw/2,y+ch*(has?.34:.5));
        if (has) {const bits=bitsOf(i,count),r=Math.min(cw*.052,ch*.095,6),dx=r*2.900;for (let k=0;k<count;k++) {const px=x+cw/2+(k-(count-1)/2)*dx,py=y+ch*.76;c.beginPath();c.arc(px,py,r,0,tau);if (+bits[k]) {c.fillStyle=here?'#8a5a00':'#ffd76a';c.fill();} else {c.strokeStyle=here?'#8a5a0088':'#ffffff66';c.lineWidth=1.300;c.stroke();}}}});
      if (step) {const fs=clamp(h*.05,20,30);for (let i=0;i<3;i++) {const x=w/2+(i-1)*fs*1.700,y=h-foot*.5;c.fillStyle=done[i]?'#2f9c6c':'#ffffff18';c.beginPath();c.roundRect(x-fs*.72,y-fs*.72,fs*1.440,fs*1.440,7);c.fill();c.fillStyle=done[i]?'#fff':'#ffffff70';c.font=`780 ${fs}px system-ui`;c.textAlign='center';c.textBaseline='middle';c.fillText(target[i],x,y+1);}}
    }
  };
}};
