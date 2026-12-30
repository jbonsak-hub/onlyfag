import {backdrop,glow,label,clamp,lerp,smooth,easeInOut,easeOut} from '../nucleon-engine.js?v=20261230-bf1';
import {Atom,Rays,arrange,drawAtom,drawLadder,drawSpectrum,drawElectron,electronDrag,energyOf,ringOf,heightOf,arrow,across,hue,wavelength,wavePacket,colourName,top} from './atom-kit.js?v=20261230-bf1';

// A short message at the bottom of the picture.
export function speaker(ctx) {
  const box=ctx.over('<span role="status"></span>','a2-say'),line=box.firstElementChild;
  return html=>{if (line.innerHTML!==html) line.innerHTML=html;};
}
export const setTask=(task,html)=>{task.box.children[1].innerHTML=html;};

export const levelChapter={id:'nivaer',nav:'Energinivåer',title:'Elektronet har faste plasser',mount(ctx) {
  const {stage}=ctx,atom=new Atom(1),found=new Set([1]),shown=Array(top+1).fill(0),marks=[];
  const wanted=4;
  let ladder=0,open=false,climb=0,follow;
  shown[1]=1;
  ctx.describe('Et hydrogenatom med ett proton i midten og ett elektron på den innerste ringen.');
  ctx.say('<p>Hydrogen er det enkleste atomet som finnes: ett <span class="pr">proton</span> og ett <span class="el">elektron</span>.</p><p>Dra elektronet utover og slipp det. Blir det der du slapp det?</p>');
  const say=speaker(ctx);
  stage.canvas.dataset.grab='';
  const buttons=ctx.controls('<div class="a2-pair"><button type="button" class="secondary" data-move="-1">Innover</button><button type="button" class="secondary" data-move="1">Utover</button></div>');
  buttons.addEventListener('click',event=>{
    const button=event.target.closest('[data-move]');if (!button) return;
    step(Number(button.dataset.move));
  });
  const count=()=>`Finn fire plasser der elektronet blir værende. <strong>${Math.min(found.size,wanted)}&nbsp;av&nbsp;${wanted}</strong>`;
  const task=ctx.task(count());
  ctx.lesson('<p>Elektronet kan bare være på bestemte <strong>energinivåer</strong>, aldri imellom. Det er som en trapp: Du kan stå på trinnene, men ikke mellom dem.</p><p>Lengst inne har atomet minst energi. Det kalles <strong>grunntilstanden</strong>.</p>');

  function step(by) {const n=clamp(Math.round(atom.move?atom.move.to:atom.level)+by,1,top);atom.go(n,.35,()=>drop(n,n));stage.wake();}
  function drop(n,at) {
    if (Math.abs(at-n)>.14) {marks.push({r:ringOf(at),a:atom.angle,t:0});say(`Det gled ${at>n?'inn':'ut'} til nivå ${n}.`);}
    else say('');
    if (!found.has(n)) {found.add(n);if (!task.done) setTask(task,count());}
    if (!task.done&&found.size>=wanted) {
      task.complete('Du fant fire faste plasser.');ctx.clear('text');ctx.reveal();say('');
      open=true;
      ctx.describe('Hydrogenatomet med seks energinivåer. Ved siden av vises nivåene som en trapp, med mest energi øverst.');
      follow=ctx.task('Trappa viser energien. Gi atomet så mye energi du kan.',{slot:'extra'});
    } else if (follow&&!follow.done) {
      if (!climb&&n===top) {climb=1;setTask(follow,'Sett elektronet tilbake i <strong>grunntilstanden</strong>.');}
      else if (climb&&n===1) {follow.complete('Nå har atomet minst mulig energi. Slik er nesten alle hydrogenatomer rundt deg.');ctx.finish();}
    }
    stage.wake();
  }
  const place=()=>arrange(stage.width,stage.height,{foot:34,ladder:easeInOut(ladder)});
  const drag=electronDrag({atom,place:()=>({...place(),box:open?place().box:null}),drop,start(){say('');},wake:stage.wake});
  return {
    pointer:drag,
    key(event) {
      const by={ArrowUp:1,ArrowRight:1,ArrowDown:-1,ArrowLeft:-1}[event.key];
      if (by) step(by);return Boolean(by);
    },
    step(dt) {
      atom.step(dt,stage.reduced);
      if (open) ladder=Math.min(1,ladder+dt*(stage.reduced?99:.9));
      for (let n=1;n<=top;n++) {const goal=open||found.has(n)?1:0;shown[n]=clamp(shown[n]+Math.sign(goal-shown[n])*dt*(stage.reduced?99:2.4));}
      for (const mark of marks) mark.t+=dt*.45;
      while (marks.length&&marks[0].t>1) marks.shift();
    },
    draw(c,w,h) {
      backdrop(c,w,h);
      const p=place();
      for (const {r,a,t} of marks) {
        const x=p.x+Math.cos(a)*r*p.R,y=p.y+Math.sin(a)*r*p.R;
        c.save();c.globalAlpha=1-t;c.strokeStyle='#ff9f86';c.lineWidth=2.4;c.lineCap='round';
        c.beginPath();c.moveTo(x-6,y-6);c.lineTo(x+6,y+6);c.moveTo(x+6,y-6);c.lineTo(x-6,y+6);c.stroke();c.restore();
      }
      drawAtom(c,p,atom,{seen:n=>shown[n]});
      if (!found.has(2)&&!atom.held) {
        const [ex,ey]=atom.electron(p),pulse=stage.reduced?.5:(stage.time*.7)%1;
        c.save();c.globalAlpha=(1-pulse)*.8;c.strokeStyle='#76eea4';c.lineWidth=2;c.beginPath();c.arc(ex,ey,12+pulse*20,0,7);c.stroke();c.restore();
      }
      if (ladder>0) drawLadder(c,p.box,atom,{alpha:smooth(.35,1,ladder),ball:.5});
    }
  };
}};

export const photonChapter={id:'foton',nav:'Fotonet',title:'Når elektronet faller',mount(ctx) {
  const {stage}=ctx,atom=new Atom(2),rays=new Rays(),landed=new Map();
  let wait=null,follow;
  ctx.describe('Et hydrogenatom, en energitrapp og et mørkt felt der lyset fra atomet lander.');
  ctx.say('<p>Et elektron blir ikke lenge på et høyt nivå. Det faller ned igjen.</p><p>Løft elektronet til et nivå over 2, og slipp.</p>');
  const say=speaker(ctx);
  stage.canvas.dataset.grab='';
  ctx.controls(`<div class="a2-levels" role="group" aria-label="Løft elektronet"><span>Løft til nivå</span>${[3,4,5,6].map(n=>`<button type="button" data-lift="${n}">${n}</button>`).join('')}</div>`)
    .addEventListener('click',event=>{
      const button=event.target.closest('[data-lift]');if (!button) return;
      const n=Number(button.dataset.lift);wait=null;atom.go(n,.35,()=>drop(n));stage.wake();
    });
  const count=()=>`Lag alle de fire fargene hydrogen kan sende ut. <strong>${landed.size}&nbsp;av&nbsp;4</strong>`;
  const task=ctx.task(count());
  ctx.lesson('<p>Når elektronet faller, mister atomet energi. Energien går ut som en liten lyspakke, et <strong>foton</strong>. Dette kalles <strong>emisjon</strong>.</p><p>Fotonet får akkurat den energien atomet mister.</p>');
  const place=()=>{
    const foot=clamp(stage.height*.23,74,120),p=arrange(stage.width,stage.height,{foot:foot+22,head:14}),w=stage.width;
    return {...p,strip:{x:w*.07,y:stage.height-foot,w:w*.86,h:foot-38}};
  };
  function drop(n) {
    if (n<=2) {say(n===1?'Her ligger elektronet i ro. Løft det høyere.':'Løft det enda høyere.');return;}
    say('');wait={n,t:.55};stage.wake();
  }
  function fall(n) {
    const nm=wavelength(n,2);let from;
    atom.still=true;
    atom.go(2,.3,()=>{
      from=atom.electron(place());
      rays.add({nm,seconds:stage.reduced?.05:1.15,size:clamp(stage.width*.034,15,24),path:()=>{const {strip}=place();return [from,[across(strip,nm),strip.y+strip.h*.5]];},done(){land(n,nm);}});
    });
  }
  function land(n,nm) {
    atom.still=false;
    const first=!landed.has(n);
    landed.set(n,1.6);ctx.describe(`Hydrogenatomet sendte ut ${colourName(nm)} lys da elektronet falt fra nivå ${n} til nivå 2.`);
    if (first&&!task.done) {
      setTask(task,count());
      if (landed.size===4) {
        task.complete('Du laget alle de fire fargene.');ctx.clear('text');ctx.reveal();
        follow=ctx.task('Hvilket hopp ga fotonet med <strong>mest</strong> energi?',{slot:'extra',choices:['3 → 2','4 → 2','6 → 2'],correct:2,row:true,wrong:'Se på pilene i trappa. Hvilket fall er lengst?',onRight(){
          follow.complete('Det lengste fallet gir mest energi. Da får lyset kortest bølgelengde, og det blir fiolett.');ctx.finish();
        }});
      }
    }
  }
  return {
    pointer:electronDrag({atom,place,drop,start(){wait=null;say('');},wake:stage.wake}),
    key(event) {
      const n=Number(event.key);
      if (n>=3&&n<=top) {wait=null;atom.go(n,.35,()=>drop(n));return true;}
      return false;
    },
    step(dt) {
      atom.step(dt,stage.reduced);rays.step(dt);
      if (wait&&!atom.held) {wait.t-=dt;if (wait.t<=0) {const {n}=wait;wait=null;fall(n);}}
      for (const [n,v] of landed) landed.set(n,Math.max(1,v-dt*.6));
    },
    draw(c,w,h) {
      backdrop(c,w,h);
      const p=place(),{box,strip}=p;
      drawAtom(c,p,atom);
      drawLadder(c,box,atom);
      [...landed].forEach(([n,v])=>{
        const x=box.x+box.w*(.34+(n-3)*.18);
        arrow(c,x,heightOf(box,energyOf(n)),x,heightOf(box,energyOf(2))-2,hue(wavelength(n,2)),{width:2.6+(v-1)*4});
      });
      drawSpectrum(c,strip,{lines:[...landed].map(([n,v])=>({nm:wavelength(n,2),power:v})),ticks:true});
      for (const [n] of landed) {
        const nm=wavelength(n,2);
        label(c,`${n} → 2`,across(strip,nm)+(n===6?-5:n===5?5:0),strip.y-10,{size:12,color:hue(nm,.45),align:n===6?'right':n===5?'left':'center'});
      }
      rays.draw(c,stage.time);
    }
  };
}};

export const absorptionChapter={id:'treff',nav:'Absorpsjon',title:'Bare riktig foton passer',mount(ctx) {
  const {stage}=ctx,atom=new Atom(1),rays=new Rays();
  let energy=.32,busy=false,stay=null,gone=null,follow,glide=.32;
  ctx.describe('Et hydrogenatom i grunntilstanden. En pil i energitrappa viser hvor høyt fotonets energi rekker.');
  ctx.say('<p>Lys kan også løfte et elektron. Pila i trappa viser hvor høyt energien til fotonet rekker.</p><p>Still inn energien, og send fotonet mot atomet.</p>');
  const say=speaker(ctx);
  const panel=ctx.controls('<label class="r2-range">Energien til fotonet<input type="range" id="a2-energy" min="20" max="115" step="1" value="32"></label><button type="button" id="a2-send">Send fotonet</button>');
  const slider=panel.querySelector('input'),send=panel.querySelector('button');
  const levelAt=e=>{for (let n=2;n<=top;n++) if (Math.abs(energyOf(n)-e)<.011) return n;return 0;};
  function describe() {
    const n=levelAt(energy);
    let below=1;for (let k=2;k<=top;k++) if (energyOf(k)<energy) below=k;
    slider.setAttribute('aria-valuetext',energy>=1.005?'mer enn nok til å slå elektronet løs':n?`rekker akkurat til nivå ${n}`:below===top?'rekker over nivå 6':`rekker mellom nivå ${below} og ${below+1}`);
    return below;
  }
  slider.addEventListener('input',()=>{energy=Number(slider.value)/100;describe();say('');stage.wake();});
  describe();
  const task=ctx.task('Få elektronet til å hoppe til <strong>nivå 3</strong>.');
  ctx.lesson('<p>Atomet tok opp fotonet. Det kalles <strong>absorpsjon</strong>. Atomet har fått mer energi, og vi sier at det er <strong>eksitert</strong>.</p><p>Energien må passe nøyaktig til et hopp. Ellers går lyset rett gjennom. Derfor kan du se gjennom luft og glass.</p>');
  const place=()=>arrange(stage.width,stage.height,{foot:44,head:28});
  const tint=()=>300-energy*200;
  function fire() {
    if (busy) return;
    busy=true;send.disabled=true;say('');atom.still=true;
    const e=energy,n=levelAt(e),out=e>=1.005;
    const origin=()=>{const p=place();return [Math.max(10,p.x-p.R*1.15),Math.max(12,p.y-p.R*1.08)];};
    const target=()=>atom.electron(place());
    const nm=tint(),size=clamp(stage.width*.036,16,24),fast=stage.reduced?.05:1;
    if (n||out) rays.add({nm,size,seconds:.95*fast,path:()=>[origin(),target()],done(){
      if (out) {free(e);return;}
      atom.go(n,.28,()=>{
        say(`Treff! Elektronet hoppet til nivå ${n}.`);stay={n,t:stage.reduced?1.6:1.3};
        if (n===3&&!task.done) solved();
        else if (!task.done) task.hint(`Det ble nivå ${n}. Prøv å treffe nivå 3.`);
      });
    }});
    else rays.add({nm,size,seconds:1.7*fast,fade:true,path:()=>{const [a,b]=origin(),[x,y]=target(),p=place();return [[a,b],[x,y],[x+(x-a)*1.15,Math.min(p.y+p.R*1.2,y+(y-b)*1.15)]];},done(){
      const below=describe();
      say(below===top?'Rett gjennom. Energien rekker over nivå 6, men ikke helt opp til «fritt».':below===1?'Rett gjennom. Energien rekker ikke opp til nivå 2.':`Rett gjennom. Det finnes ingen plass mellom nivå ${below} og ${below+1}.`);
      ready();
    }});
    stage.wake();
  }
  function solved() {
    task.complete('Elektronet hoppet til nivå 3.');ctx.clear('text');ctx.reveal();
    follow=ctx.task('Hva skjer hvis fotonet har enda mer energi? Slå elektronet helt <strong>løs</strong> fra atomet.',{slot:'extra'});
  }
  function free(e) {
    gone={t:0,speed:.55+(e-1)*5,angle:atom.angle};say('Elektronet er fritt!');
    if (!task.done) solved();
    if (!follow.done) {follow.complete('Atomet mistet elektronet sitt. Det er blitt <strong>ionisert</strong>. Røntgen og gammastråling har nok energi til dette. Derfor kalles de <strong>ioniserende stråling</strong>.');ctx.finish();}
  }
  function ready() {busy=false;send.disabled=false;atom.still=false;}
  send.addEventListener('click',fire);
  return {
    step(dt) {
      glide+=(energy-glide)*Math.min(1,dt*(stage.reduced?99:16));
      atom.step(dt,stage.reduced);rays.step(dt);
      if (stay&&(stay.t-=dt)<=0) {
        const {n}=stay;stay=null;
        atom.go(1,.3,()=>{
          const from=atom.electron(place()),a=Math.random()*6.28;
          rays.add({nm:300-energyOf(n)*200,size:clamp(stage.width*.034,15,22),seconds:stage.reduced?.05:1.1,fade:true,path:()=>[from,[from[0]+Math.cos(a)*stage.height*.6,from[1]+Math.sin(a)*stage.height*.6]]});
          say('Elektronet falt ned igjen, og et nytt foton ble sendt ut.');ready();
        });
      }
      if (gone&&(gone.t+=dt)>2.6) {gone=null;atom.level=1;atom.flash=1;say('Atomet har fanget et nytt elektron.');ready();}
    },
    draw(c,w,h) {
      backdrop(c,w,h);
      const p=place(),{box}=p,hit=levelAt(energy),out=energy>=1.005,ax=box.x+box.w*.56;
      const [ox,oy]=[Math.max(10,p.x-p.R*1.15),Math.max(12,p.y-p.R*1.08)];
      if (!busy&&!rays.busy) {
        const [ex,ey]=atom.electron(p),angle=Math.atan2(ey-oy,ex-ox),size=clamp(w*.036,16,24);
        c.save();c.setLineDash([3,7]);c.strokeStyle='#7d8fd0';c.globalAlpha=.5;c.lineWidth=1.5;c.beginPath();c.moveTo(ox+Math.cos(angle)*size*2.2,oy+Math.sin(angle)*size*2.2);c.lineTo(ex,ey);c.stroke();c.restore();
        wavePacket(c,ox+size*.7,oy+size*.7,angle,size,tint(),{phase:stage.reduced?0:stage.time*4});
      }
      drawAtom(c,p,atom,{electron:!gone,charge:Boolean(gone),hot:hit});
      drawLadder(c,box,atom,{electron:!gone,free:1,hot:hit});
      if (gone) {
        const d=ringOf(1)*p.R+gone.t*p.R*gone.speed*1.5,a=clamp(1.5-gone.t*.62);
        c.save();c.globalAlpha=a;drawElectron(c,p.x+Math.cos(gone.angle)*d,p.y+Math.sin(gone.angle)*d,9);
        drawElectron(c,box.x+box.w*.16,heightOf(box,1+Math.min(.12,gone.t*.1)),7);c.restore();
      }
      const color=hit?'#ffdf8f':out?'#ffb287':'#a99bff';
      arrow(c,ax,heightOf(box,0),ax,heightOf(box,Math.min(glide,1.13)),color,{width:hit||out?4.5:3.4,head:9});
      if (hit) glow(c,ax,heightOf(box,energyOf(hit)),26,'#ffdf8f',.8);
      rays.draw(c,stage.time);
    }
  };
}};
