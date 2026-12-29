import {Nucleus,backdrop,glow,drawBall,label,clamp,lerp,smooth,easeInOut,palette,seeded} from '../nucleon-engine.js?v=20261229-ra2';
import {ChartView,isotopeName,shortName,kindAt,symbolOf,elementName} from './chart.js?v=20261229-ra2';
import {iceScene} from './finds.js?v=20261229-ra2';

export const capital=text=>text[0].toUpperCase()+text.slice(1);
export const nuclide=(z,n,symbol=symbolOf(z))=>`<span class="r2-nuclide" role="img" aria-label="${isotopeName(z,n)}"><sup>${z+n}</sup><sub>${z}</sub><span>${symbol}</span></span>`;
export const particleKey='<span><i></i>proton</span><span><i class="n"></i>nøytron</span>';
const lock='<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4.5 7V5a3.5 3.5 0 0 1 7 0v2M3 7h10v7H3z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/></svg>';

function stepper(kind,value) {
  const name=kind==='p'?'proton':'nøytron';
  return `<div class="r2-stepper"><span><i${kind==='n'?' class="n"':''}></i>${capital(name)}er</span><button type="button" class="secondary" data-step="-1" aria-label="Fjern et ${name}">−</button><output>${value}</output><button type="button" class="secondary" data-step="1" aria-label="Legg til et ${name}">+</button></div>`;
}
const locked=count=>`<div class="r2-stepper"><span><i></i>Protoner</span><span class="locked">${lock}låst på ${count}</span></div>`;
function bindStepper(host,{min,max,value,change}) {
  const output=host.querySelector('output'),buttons=[...host.querySelectorAll('[data-step]')];
  function set(next,silent=false) {
    value=clamp(next,min,max);output.textContent=value;
    buttons[0].disabled=value===min;buttons[1].disabled=value===max;
    if (!silent) change(value);
  }
  buttons.forEach(button=>button.addEventListener('click',()=>set(value+Number(button.dataset.step))));
  set(value,true);
  return set;
}
// Turning the nucleus with a finger or the mouse.
export function turning(get) {
  let from=null;
  return {
    down(x,y) {from=[x,y];},
    move(x,y) {if (!from) return;for (const nucleus of [get()].flat()) {nucleus.yaw+=(x-from[0])*.011;nucleus.pitch=clamp(nucleus.pitch+(y-from[1])*.008,-1.4,1.4);}from=[x,y];},
    up() {from=null;},cancel() {from=null;}
  };
}
export const nucleusUnit=(nucleus,room,limit=40)=>Math.min(limit,room/nucleus.extent);

export const coreChapter={id:'kjernen',nav:'Atomkjernen',title:'Mannen i isen',mount(ctx) {
  const {stage}=ctx,nucleus=new Nucleus(6,6);
  let zoom=0,target=0,auto=false,building=false,shift=0,unit=0,protons=6,flip=0;
  let task;
  ctx.describe('En mann som ligger i isen på en isbre.');
  ctx.say(`<p>I 1991 fant to turgåere en død mann i isen i Alpene. Karbonet i kroppen hans røpet at han hadde ligget der i over 5000 år.</p><p>Hvordan kan karbon fortelle det? Svaret ligger i <strong>atomkjernen</strong>.</p>`);
  const zoomLabel=ctx.over('','r2-id');
  const bottom=ctx.over('<div class="r2-stagebuttons"><button type="button" id="r2-zoom">Zoom inn til kjernen</button></div>','r2-bottom');
  const range=ctx.controls('<label class="r2-range">Zoom<input type="range" id="r2-zoomrange" min="0" max="4" step="0.01" value="0"></label>').querySelector('input');
  range.addEventListener('input',()=>{auto=false;target=Number(range.value);if (stage.reduced) zoom=target;stage.wake();});
  bottom.querySelector('button').addEventListener('click',()=>{if (stage.reduced) {zoom=target=4;} else auto=true;stage.wake();});
  const places=[[.75,'<strong>Mannen i isen</strong><span>Alpene, 1991</span>'],[2.35,'<strong>Atomer i kroppen hans</strong><span>Mange av dem er karbon</span>'],[3.45,'<strong>Ett karbonatom</strong><span>6 elektroner rundt en bitte liten kjerne</span>'],[9,'<strong>Atomkjernen</strong>']];
  let place=-1;

  function build() {
    building=true;zoom=target=4;
    ctx.heading('Hva gjør karbon til karbon?');
    ctx.describe('En atomkjerne med protoner og nøytroner. Under vises de ti første grunnstoffene.');
    ctx.say('<p>Dette er kjernen i et karbonatom. Den har 6 <span class="pr">protoner</span> og 6 <span class="ne">nøytroner</span>.</p><p>Endre antall protoner. Hva skjer?</p>');
    bottom.remove();
    ctx.over(particleKey,'r2-key');
    bindStepper(ctx.controls(stepper('p',6)),{min:1,max:10,value:6,change(value){
      protons=value;nucleus.set(value,6,stage.reduced);flip=1;name();
      if (!task.done) {
        if (value===8) {task.complete('Du laget oksygen.');ctx.reveal();setTimeout(()=>{if (task.done&&building) second();},900);}
      } else if (follow&&!follow.done&&value===2) {follow.complete('Helium har 2 protoner.');ctx.finish();}
      stage.wake();
    }});
    task=ctx.task('Gjør karbon om til <strong>oksygen</strong>.');
    ctx.lesson('<p>Antall protoner kalles <strong>protontallet</strong>. Det bestemmer hvilket grunnstoff det er. Bly har 82 protoner. Fjerner du tre av dem, har du gull.</p>');
    name();
  }
  let follow;
  function second() {if (!follow) follow=ctx.task('Lag <strong>helium</strong>.',{slot:'extra'});if (protons===2) {follow.complete('Helium har 2 protoner.');ctx.finish();}}
  function name() {zoomLabel.innerHTML=`<strong>${capital(elementName(protons))}</strong><span>${protons} ${protons===1?'proton':'protoner'}</span>`;}

  const random=seeded(12),atoms=Array.from({length:70},(_,i)=>{
    const ring=Math.sqrt(i),a=i*2.39996;
    return {x:Math.cos(a)*ring*38,y:Math.sin(a)*ring*38,r:22+random()*6,color:['#6f8ea0','#5b8fb9','#a86b62','#6f8ea0'][Math.floor(random()*4)],phase:random()*6.3};
  });
  function cloud(c,x,y,r,color,strength) {
    glow(c,x,y,r*1.25,color,strength);
    c.save();c.globalAlpha*=.5*strength;c.strokeStyle=color;c.lineWidth=1;c.beginPath();c.arc(x,y,r,0,7);c.stroke();c.restore();
  }
  function layer(c,k,cx,cy,near,far,paint) {
    const alpha=smooth(k-near,k-near*.45,zoom)*(1-smooth(k+far*.45,k+far,zoom));
    if (alpha<=0) return;
    c.save();c.globalAlpha=alpha;c.translate(cx,cy);const s=7**(zoom-k);c.scale(s,s);paint(alpha);c.restore();
  }
  return {
    pointer:turning(()=>nucleus),
    step(dt) {
      if (auto) {target=Math.min(4,target+dt*.62);range.value=target;}
      zoom+=(target-zoom)*Math.min(1,dt*(auto?9:7));
      if (!building&&zoom>3.97) build();
      shift=building?Math.min(1,shift+dt*1.6):0;
      flip=Math.max(0,flip-dt*2.4);
      nucleus.spin=stage.reduced?0:.22;nucleus.step(dt);
      if (stage.reduced&&!building&&zoom>=4) build();
    },
    draw(c,w,h) {
      const t=stage.time,m=Math.min(w,h);
      backdrop(c,w,h);
      const cy=lerp(h*.5,h*.45,easeInOut(shift)),cx=w*.5;
      layer(c,0,cx,cy,1,1.55,()=>iceScene(c,w,h));
      layer(c,2,cx,cy,1.05,1.1,()=>{
        for (const a of atoms) {
          const j=stage.reduced?0:1.3,x=a.x+Math.sin(t*2.2+a.phase)*j,y=a.y+Math.cos(t*2.6+a.phase*2)*j;
          cloud(c,x*m/330,y*m/330,a.r*m/330,a.color,.8);glow(c,x*m/330,y*m/330,5*m/330,'#ffe2b8',.9);
        }
      });
      layer(c,3,cx,cy,.95,1,()=>{
        const r=m*.4;
        cloud(c,0,0,r,'#6f9fbd',.75);cloud(c,0,0,r*.48,'#6f9fbd',.6);
        glow(c,0,0,r*.16,'#ffb27a',1);
        for (let i=0;i<6;i++) {
          const inner=i<2,a=t*(inner?1.5:.8)*(stage.reduced?0:1)+i*(inner?Math.PI:Math.PI/2),d=inner?r*.48:r,tilt=.5+i*.7;
          const ex=Math.cos(a)*d,ey=Math.sin(a)*d*.42,x=ex*Math.cos(tilt)-ey*Math.sin(tilt),y=ex*Math.sin(tilt)+ey*Math.cos(tilt);
          glow(c,x,y,m*.035,'#76eea4',.8);drawBall(c,'e',x,y,m*.011);
        }
      });
      const seen=smooth(3.2,3.8,zoom);
      if (seen>0) {
        const wanted=nucleusUnit(nucleus,Math.min(w*.4,h*.27),h*.075)*7**(zoom-4);
        unit=unit&&building?unit+(wanted-unit)*.12:wanted;
        glow(c,cx,cy,unit*nucleus.extent*2.6,'#2f7fa8',.5*seen);
        nucleus.draw(c,cx,cy,unit,{alpha:seen});
      }
      if (building) strip(c,w,h);
      const next=building?-1:places.findIndex(([limit])=>zoom<limit);
      if (!building&&next!==place) {place=next;zoomLabel.innerHTML=places[next][1];}
    }
  };
  // The first ten elements, in the order of the periodic table.
  function strip(c,w,h) {
    const s=Math.min(58,(w-32)/10.6),gap=s*.07,x0=w/2-(s+gap)*4.5,y=h-s*.5-Math.max(14,h*.045);
    for (let z=1;z<=10;z++) {
      const now=z===protons,x=x0+(z-1)*(s+gap),lift=now?s*.13+flip*s*.1:0,alpha=easeInOut(shift);
      c.save();c.globalAlpha=alpha;
      c.fillStyle=now?'#f58a4e':'#173242';
      c.beginPath();c.roundRect(x-s/2,y-s/2-lift,s,s,s*.14);c.fill();
      label(c,symbolOf(z),x,y-lift+s*.1,{size:s*.38,weight:750,color:now?'#1d0d04':'#bfd3dc',halo:false});
      label(c,z,x-s*.37,y-lift-s*.31,{size:Math.max(9.5,s*.21),align:'left',color:now?'#3b1a08':'#86a1ae',halo:false});
      c.restore();
    }
  }
}};

export const isotopeChapter={id:'isotoper',nav:'Isotoper',title:'Samme grunnstoff, ulike kjerner',mount(ctx) {
  const {stage}=ctx,nucleus=new Nucleus(6,6);
  const forms=[6,7,8],shelf=new Map([[6,{model:new Nucleus(6,6),t:0}]]);
  let neutrons=6,unit=0,quiz=null,follow=null,selected=new Set();
  ctx.describe('En karbonkjerne. Under samles de ulike karbonkjernene du lager.');
  ctx.say('<p>Nå er antall protoner låst. Da er kjernen karbon uansett. Men antall <span class="ne">nøytroner</span> kan variere.</p>');
  const id=ctx.over('','r2-id');
  ctx.over(particleKey,'r2-key');
  const set=bindStepper(ctx.controls(locked(6)+stepper('n',6)),{min:6,max:8,value:6,change(value){
    neutrons=value;nucleus.set(6,value,stage.reduced);name();
    if (!shelf.has(value)) shelf.set(value,{model:new Nucleus(6,value),t:0});
    if (shelf.size===3&&!task.done) {
      task.complete('Alle tre er karbon.');ctx.reveal();
      setTimeout(()=>{if (id.isConnected) next();},700);
    }
    stage.wake();
  }});
  const task=ctx.task('I naturen finnes det tre slags karbonkjerner. Lag alle tre.');
  ctx.lesson(`<p>Slike varianter av samme grunnstoff kalles <strong>isotoper</strong>. De har like mange protoner, men ulikt antall nøytroner.</p><p>Tallet i navnet er <strong>nukleontallet</strong>: protoner + nøytroner.</p>`);
  function next() {
    const box=document.createElement('div');box.className='r2-row';
    box.innerHTML='<button type="button">Klarer du å kjenne igjen isotoper?</button>';
    const extra=document.getElementById('r2-extra');extra.replaceChildren(box);
    box.firstElementChild.addEventListener('click',startQuiz);
  }
  function startQuiz() {
    quiz=[[3,3],[4,3],[3,4],[2,4]].map(([p,n],i)=>({p,n,name:'ABCD'[i],model:new Nucleus(p,n,{seed:3+i})}));
    ctx.clear('text','controls','task');
    id.innerHTML='';
    ctx.describe('Fire kjerner. A har 3 protoner og 3 nøytroner, B har 4 og 3, C har 3 og 4, D har 2 og 4.');
    follow=ctx.task('Hvilke <strong>to</strong> kjerner er isotoper av samme grunnstoff? Trykk på dem.',{slot:'extra'});
    const row=document.createElement('div');row.className='r2-row r2-pick';row.style.display='flex';
    row.innerHTML=quiz.map(({name},i)=>`<button type="button" class="r2-chip" aria-pressed="false" data-core="${i}">${name}</button>`).join('');
    follow.box.append(row);
    row.addEventListener('click',event=>{const b=event.target.closest('[data-core]');if (b) choose(Number(b.dataset.core));});
    stage.canvas.dataset.tap='';
    stage.wake();
  }
  function choose(i) {
    if (follow.done) return;
    if (selected.has(i)) selected.delete(i);else selected.add(i);
    if (selected.size>2) selected=new Set([i]);
    follow.hint('');
    if (selected.size===2) {
      const [a,b]=[...selected].map(k=>quiz[k]);
      if (a.p===b.p) {follow.complete('Riktig. A og C har begge 3 protoner. De er litium-6 og litium-7.');ctx.finish();delete stage.canvas.dataset.tap;}
      else follow.hint(a.p+a.n===b.p+b.n?'De har like mange kjernepartikler, men ulikt antall protoner. Da er de ulike grunnstoffer.':a.n===b.n?'De har like mange nøytroner. Tell protonene i stedet.':'Tell protonene (oransje, med pluss).');
    }
    follow.box.querySelectorAll('[data-core]').forEach((b,k)=>b.setAttribute('aria-pressed',String(selected.has(k))));
    stage.wake();
  }
  function name() {id.innerHTML=`<strong>Karbon-${6+neutrons}</strong><span><b style="color:#ff9d66">6</b> + <b style="color:#79bdf7">${neutrons}</b> = <b style="color:#fff">${6+neutrons}</b></span><span style="font-size:clamp(34px,4.6vw,58px);color:#fff;margin-top:8px">${nuclide(6,neutrons)}</span>`;}
  name();
  const cells=(w,h)=>{const wide=w>h*1.25;return quiz.map((_,i)=>wide?[w*(.14+.24*i),h*.47]:[w*(.28+.44*(i%2)),h*(.27+.43*(i>>1))]);};
  const spin=turning(()=>nucleus);
  return {
    pointer:{
      down:(x,y)=>{spin.down(x,y);},move:spin.move,cancel:spin.cancel,
      up(x,y) {
        spin.up();
        if (!quiz) return;
        const at=cells(stage.width,stage.height).map(([a,b])=>Math.hypot(x-a,y-b)),best=at.indexOf(Math.min(...at));
        if (at[best]<Math.min(stage.width,stage.height)*.24) choose(best);
      }
    },
    step(dt) {
      for (const item of shelf.values()) item.t=Math.min(1,item.t+dt*(stage.reduced?9:1.5));
      const spinning=stage.reduced?0:.22;
      nucleus.spin=spinning;nucleus.step(dt);
      for (const {model} of [...shelf.values(),...(quiz||[])]) {model.spin=spinning;model.yaw+=dt*spinning;}
    },
    draw(c,w,h) {
      backdrop(c,w,h);
      if (quiz) {
        cells(w,h).forEach(([x,y],i)=>{
          const {model,name:letter,p,n}=quiz[i],room=Math.min(w*.095,h*.16),u=nucleusUnit(model,Math.max(room,38),27),on=selected.has(i);
          const solved=follow.done&&on,r=Math.max(room,38)+16;
          c.fillStyle=on?(solved?'#1d5a45':'#1d4358'):'#10293a';
          c.beginPath();c.arc(x,y,r,0,7);c.fill();
          if (on) {c.strokeStyle=solved?'#7fe6b8':'#cfe8f3';c.lineWidth=3;c.stroke();}
          model.draw(c,x,y,u,{marks:true});
          label(c,letter,x,y+r+17,{size:17,weight:750});
          if (solved) label(c,isotopeName(p,n),x,y+r+38,{size:14,color:'#a9ecd0'});
        });
        return;
      }
      const cx=w*(w>520?.56:.62),cy=h*.38,wanted=nucleusUnit(nucleus,Math.min(w*.3,h*.27),h*.075);
      unit=unit?unit+(wanted-unit)*.12:wanted;
      glow(c,cx,cy,unit*nucleus.extent*2.5,'#2f7fa8',.5);
      nucleus.draw(c,cx,cy,unit);
      const cw=Math.min(168,(w-48)/3),ch=Math.min(112,h*.24),y=h-ch/2-Math.max(12,h*.035);
      forms.forEach((n,i)=>{
        const x=w/2+(i-1)*(cw+10),item=shelf.get(n);
        c.beginPath();c.roundRect(x-cw/2,y-ch/2,cw,ch,10);
        if (!item) {c.setLineDash([5,6]);c.strokeStyle='#45687b';c.lineWidth=1.6;c.stroke();c.setLineDash([]);label(c,'?',x,y,{size:26,color:'#5d8193',halo:false});return;}
        c.fillStyle=n===neutrons?'#20475c':'#132e3e';c.fill();
        if (n===neutrons) {c.strokeStyle='#cfe8f3';c.lineWidth=2;c.stroke();}
        const u=easeInOut(item.t),mini=nucleusUnit(item.model,ch*.29,15);
        item.model.draw(c,lerp(cx,x,u),lerp(cy,y-ch*.13,u),lerp(unit,mini,u),{alpha:clamp(item.t*3),marks:false});
        label(c,`karbon-${6+n}`,x,y+ch*.34,{size:Math.min(15,cw*.12),halo:false,alpha:u});
      });
    }
  };
}};

export const carbonRow={n0:3,n1:13};
export const stabilityChapter={id:'stabil',nav:'Stabil?',title:'Noen kjerner holder ikke',mount(ctx) {
  const {stage}=ctx,nucleus=new Nucleus(6,8),seen=new Map([[8,1]]),view=new ChartView({n0:3,n1:13,z0:6,z1:6});
  let neutrons=8,unit=0,filled=false,fillTime=0;
  view.insets={left:18,right:18,top:0,bottom:0};
  ctx.describe('En karbonkjerne som skjelver når den er ustabil. Under er en rute for hver karbonisotop fra karbon-9 til karbon-19.');
  ctx.say('<p>Karbon kan lages med enda flere eller færre nøytroner. Men ikke alle kjernene holder seg i ro.</p>');
  const id=ctx.over('','r2-id');
  ctx.over(particleKey,'r2-key');
  const set=bindStepper(ctx.controls(locked(6)+stepper('n',8)),{min:3,max:13,value:8,change:value=>{
    neutrons=value;nucleus.set(6,value,stage.reduced);if (!seen.has(value)) seen.set(value,0);
    name();check();stage.wake();
  }});
  const task=ctx.task('Finn de <strong>to</strong> karbonkjernene som er stabile.');
  ctx.lesson(`<p>En <strong>stabil</strong> kjerne forandrer seg ikke. Med for få eller for mange nøytroner er kjernen ustabil. Vi kaller den <strong>radioaktiv</strong>: Før eller siden forandrer den seg og sender ut stråling.</p><p class="r2-small">Skjelvingen er vårt tegn på at kjernen er ustabil. Ekte kjerner gir ikke noe forvarsel.</p>`);
  function check() {
    if (seen.has(6)&&seen.has(7)&&!task.done) {
      task.complete('Karbon-12 og karbon-13 er stabile.');ctx.reveal();ctx.finish();
      filled=true;fillTime=stage.time;
      for (let n=3;n<=13;n++) if (!seen.has(n)) seen.set(n,0);
    }
  }
  const stable=()=>kindAt(6,neutrons)==='s';
  function name() {
    const ok=stable();
    id.innerHTML=`<strong>Karbon-${6+neutrons}</strong><span style="font-size:16px;font-weight:700;color:${ok?'#9db4ff':'#ffb08f'}">${ok?'Stabil':'Radioaktiv'}</span>`;
  }
  name();
  const spin=turning(()=>nucleus);
  let tapped=null;
  stage.canvas.dataset.tap='';
  const rowY=h=>h-Math.min(118,h*.23);
  return {
    resize(w,h) {view.resize(w,Math.max(60,2*Math.min(118,h*.23)));view.cam.s=Math.min(view.cam.s,66);},
    pointer:{
      down(x,y) {spin.down(x,y);tapped=[x,y];},move:spin.move,cancel:spin.cancel,
      up(x,y) {
        spin.up();
        const top=stage.height-view.h,hit=view.pick(x,y-top);
        if (tapped&&Math.hypot(x-tapped[0],y-tapped[1])<8&&hit.z===6&&hit.n>=3&&hit.n<=13) set(hit.n);
      }
    },
    step(dt) {
      const far=neutrons<6?6-neutrons:neutrons-7;
      const wanted=stable()||stage.reduced?0:.28+Math.min(.72,far*.17);
      nucleus.shake+=(wanted-nucleus.shake)*Math.min(1,dt*5);
      nucleus.spin=stage.reduced?0:.22;nucleus.step(dt);
      let delay=0;
      for (const [n,v] of [...seen].sort((a,b)=>a[0]-b[0])) {
        if (filled&&v<1&&stage.time-fillTime<delay*.07) {delay++;continue;}
        delay++;seen.set(n,Math.min(1,v+dt*(stage.reduced?20:3.5)));
      }
    },
    draw(c,w,h) {
      backdrop(c,w,h,stable()?'#1f4f8a':'#6b3524');
      const cx=w*(w>520?.52:.58),cy=(h-view.h)*.55,wanted=nucleusUnit(nucleus,Math.min(w*.32,h*.25),h*.07);
      unit=unit?unit+(wanted-unit)*.12:wanted;
      glow(c,cx,cy,unit*nucleus.extent*2.5,stable()?'#4d74ff':'#ff7a4a',.42+(stage.reduced?0:nucleus.shake*.1*Math.sin(stage.time*9)));
      nucleus.draw(c,cx,cy,unit);
      const top=h-view.h,s=view.cam.s;
      c.save();c.translate(0,top);
      for (let n=3;n<=13;n++) {
        const [x,y]=view.at(6,n);
        c.beginPath();c.roundRect(x-s/2+1.5,y-s/2+1.5,s-3,s-3,Math.min(7,s*.13));
        c.setLineDash([4,5]);c.strokeStyle='#45687b';c.lineWidth=1.4;c.stroke();c.setLineDash([]);
      }
      view.draw(c,{axis:0,show:tile=>tile.z===6?seen.get(tile.n)||0:0,offset:tile=>[0,-26*(1-(seen.get(tile.n)||0))]});
      view.ring(c,6,neutrons);
      if (filled) {
        const show=smooth(.6,1.2,stage.time-fillTime)||(stage.reduced?1:0);
        const size=clamp(s*.27,11,15),yText=view.at(6,3)[1]+s/2+size*1.35;
        for (const [from,to,text,color] of [[3,5,w>520?'for få nøytroner':'for få','#8bdcf7'],[6,7,'stabile','#aebfff'],[8,13,'for mange nøytroner','#8be6ae']]) {
          label(c,text,(view.at(6,from)[0]+view.at(6,to)[0])/2,yText,{size,color,alpha:show});
        }
      }
      c.restore();
    }
  };
}};
