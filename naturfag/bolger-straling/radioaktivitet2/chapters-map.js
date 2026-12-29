import {Nucleus,backdrop,glow,drawBall,streak,photon,alphaParticle,label,clamp,lerp,smooth,easeOut,easeInOut,palette} from '../nucleon-engine.js?v=20261229-ra2';
import {ChartView,chartPointer,isotopeName,shortName,elementName,kindAt,kindColors,modeOf,moves,symbolOf,stableCount,tiles,wholeArea} from './chart.js?v=20261229-ra2';
import {capital,nuclide,nucleusUnit,turning} from './chapters-nucleus.js?v=20261229-ra2';

const kindText={s:'Stabil',m:'Radioaktiv · for mange nøytroner',p:'Radioaktiv · for få nøytroner',a:'Radioaktiv · sender ut alfastråling',o:'Radioaktiv'};
const colorKey=(...parts)=>parts.map(([color,text])=>`<span><i class="sq" style="--c:${color}"></i>${text}</span>`).join('');

export const mapChapter={id:'nuklidekart',nav:'Nuklidekartet',title:'Alle kjerner i ett kart',mount(ctx) {
  const {stage}=ctx,area={n0:1,n1:15,z0:4,z1:8},local={n0:0,n1:14,z0:.6,z1:10};
  const view=new ChartView(area),born=new Map([[6,-9]]);
  let axis=0,phase='row',selected=null,zoomStart=0,rowTime=0,hide=0,task=null,cursor=null,last=null,model=null;
  view.insets.top=52;
  ctx.describe('Nuklidekart. Antall protoner øker oppover, antall nøytroner mot høyre.');
  const info=ctx.over('','r2-id');info.style.cssText='top:auto;bottom:62px;left:auto;right:18px;text-align:right;padding:9px 13px;border-radius:9px;background:#0f2b3be8';info.hidden=true;
  const key=ctx.over(colorKey([palette.plus,'for få nøytroner'],[palette.stable,'stabil'],[palette.minus,'for mange']),'r2-key');
  // The rows start with the same squares as in the previous chapter.
  const familiar=({z,n,kind})=>phase!=='row'&&phase!=='two'||(z===6?n>=3&&n<=13:'smp'.includes(kind)&&n<=13);
  ctx.say('<p>Her er karbonraden igjen. Ett steg mot høyre er ett nøytron mer.</p><p>Hva om vi legger nitrogen, med 7 protoner, i en rad oppå?</p>');
  const row=ctx.controls('<div class="r2-row"><button type="button">Legg til nitrogen</button></div>').querySelector('button');
  ctx.lesson(`<p>Dette er <strong>nuklidekartet</strong>. Periodesystemet har én rute for hvert grunnstoff. Nuklidekartet har én rute for hver isotop.</p><p>Kartet viser hvilke kjerner som er stabile, og hva som er galt med de andre. Da kan vi forutsi hva som vil skje med dem.</p>`);
  const isBorn=z=>born.has(z);
  function addRows(list,pause=.16) {list.forEach((z,i)=>{if (!born.has(z)) born.set(z,stage.reduced?-9:stage.time+i*pause);});}
  row.addEventListener('click',()=>{
    if (phase==='row') {
      phase='two';addRows([7]);
      ctx.say('<p>Ett steg opp er ett proton mer, altså et nytt grunnstoff.</p><p>Slik får hver kjerne sin egen rute: <span class="pr">protoner</span> oppover og <span class="ne">nøytroner</span> bortover.</p>');
      row.textContent='Legg til flere grunnstoffer';
    } else if (phase==='two') {
      phase='find';hide=1;rowTime=stage.time;
      key.innerHTML=colorKey([palette.plus,'for få nøytroner'],[palette.stable,'stabil'],[palette.minus,'for mange'],[palette.other,'andre radioaktive']);
      addRows([5,8,4,9,3,10,2,1]);view.go(local,stage.reduced?0:1.6);
      ctx.clear('controls');
      ctx.say('<p>Nå har de ti første grunnstoffene fått hver sin rad.</p>');
      task=ctx.task('Bruk tallene langs kantene og trykk på <strong>oksygen-16</strong>: 8 protoner og 8 nøytroner.');
      stage.canvas.dataset.tap='';
    }
    stage.wake();
  });
  function pick(z,n) {
    const kind=kindAt(z,n);
    if (!kind||!isBorn(z)||phase==='row'||phase==='two') return;
    selected=[z,n];cursor=[z,n];last=stage.time;
    if (phase==='find'&&!task.done) {
      if (z===8&&n===8) {
        hide=0;task.complete('Der er oksygen-16. Den er stabil.');
        const more=document.createElement('div');more.className='r2-row';more.innerHTML='<button type="button">Vis alle kjerner vi kjenner</button>';
        document.getElementById('r2-extra').replaceChildren(more);more.firstElementChild.addEventListener('click',showAll);
      } else {
        task.hint(z!==8?`Du traff ${z} ${z===1?'proton':'protoner'}. Finn 8 på kanten til venstre.`:`Riktig rad, men her er det ${n} nøytroner. Finn 8 langs kanten nederst.`);
        selected=null;return;
      }
    }
    model=z+n<130?new Nucleus(z,n):null;
    info.hidden=false;
    info.innerHTML=`<strong style="font-size:19px">${capital(isotopeName(z,n))}</strong><span>${z} ${z===1?'proton':'protoner'}, ${n} ${n===1?'nøytron':'nøytroner'}</span><span style="color:#fff;font-weight:650">${kindText[kind]}</span>`;
    ctx.describe(`Nuklidekart. Valgt: ${isotopeName(z,n)}, ${z} protoner og ${n} nøytroner. ${kindText[kind]}.`);
    stage.wake();
  }
  function showAll() {
    ctx.clear('extra');phase='all';zoomStart=stage.time;selected=null;info.hidden=true;
    for (let z=11;z<=118;z++) born.set(z,stage.reduced?-9:stage.time+.35+(z-10)*.021);
    view.go(wholeArea,stage.reduced?0:3.4);
    key.innerHTML=colorKey([palette.plus,'for få nøytroner'],[palette.stable,'stabil'],[palette.minus,'for mange'],[palette.alpha,'svært tunge'],[palette.other,'andre']);
    ctx.say(`<p>Slik ser det ut når alle er med. Du kan zoome, dra i kartet og trykke på rutene.</p>`);
    ctx.task('Hva er det flest av?',{choices:['Stabile kjerner','Radioaktive kjerner'],correct:1,wrong:'Se etter de mørkeblå rutene. De danner bare et smalt bånd.',onRight(){
      ctx.reveal();ctx.finish();
    }});
    stage.canvas.dataset.grab='';stage.wake();
  }
  const pointer=chartPointer(view,{pick,free:()=>phase==='all',changed:()=>stage.wake()});
  return {
    pointer,
    resize:(w,h)=>{view.insets.top=w<560?44:52;view.resize(w,h);},
    key(event) {
      if (!task||!['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Enter',' '].includes(event.key)) return false;
      cursor??=[6,6];
      const d={ArrowUp:[1,0],ArrowDown:[-1,0],ArrowLeft:[0,-1],ArrowRight:[0,1]}[event.key];
      if (d) {if (kindAt(cursor[0]+d[0],cursor[1]+d[1])) cursor=[cursor[0]+d[0],cursor[1]+d[1]];} else pick(...cursor);
      stage.wake();return true;
    },
    step(dt) {view.step(dt);axis=Math.min(1,axis+dt*(stage.reduced?20:1.4));model?.step(stage.reduced?0:dt);},
    draw(c,w,h) {
      const t=stage.time;
      backdrop(c,w,h);
      const age=z=>born.has(z)?t-born.get(z):-1;
      // Each row slides in from the left, one square at a time.
      view.draw(c,{axis,hideMass:hide===1,
        show:tile=>{
          if (!familiar(tile)) return 0;
          const {z,n}=tile,late=phase==='find'&&(z===6||z===7)?(t-rowTime)*2:9;
          return Math.min(clamp((age(z)-(z<=10?n*.045:0))*4),'smp'.includes(tile.kind)&&n<=13?1:clamp(stage.reduced?1:late));
        },
        offset:({z,n})=>{const u=1-easeOut((age(z)-(z<=10?n*.045:0))*2.2);return [0,z===6?0:-u*70*(z<=10?1:.25)];}
      });
      if (phase==='row'||phase==='two'||phase==='find') for (let z=1;z<=10;z++) {
        const a=clamp((age(z)-.2)*2);
        const first=tiles.find(tile=>tile.z===z&&familiar(tile)).n,[x,y]=view.at(z,first);
        if (a>0&&w>600&&view.cam.s>30) label(c,elementName(z),x-view.cam.s*.62,y,{size:13,align:'right',color:'#a9c3ce',alpha:x-view.cam.s*.62-60>view.insets.left?a:0,halo:false});
      }
      if (phase==='row') view.ring(c,6,8,'#ffffff',2.5);
      if (phase==='all') {
        const a=smooth(3.5,4.4,t-zoomStart)*(selected?0:1)*clamp(1.6-view.cam.s/9),[x,y]=view.at(50,70);
        if (a>0||stage.reduced) {
          const [lx,ly]=[x-w*.17,y-h*.2];
          label(c,'Båndet av stabile kjerner',Math.max(120,lx),ly,{size:14.5,alpha:a});
          c.save();c.globalAlpha=a;c.strokeStyle='#dcebf1';c.lineWidth=1.4;c.beginPath();c.moveTo(Math.max(120,lx)+20,ly+12);c.lineTo(x-4,y-6);c.stroke();c.restore();
        }
      }
      if (cursor&&document.activeElement===stage.canvas) view.ring(c,...cursor,'#8fe3c4',2);
      if (selected) {
        view.ring(c,...selected,'#fff',3,3*Math.max(0,1-(t-last)*3));
        if (model&&w>640) {const x=w-18-info.offsetWidth-54,y=h-62-info.offsetHeight/2;glow(c,x,y,70,'#2f7fa8',.6);model.draw(c,x,y,nucleusUnit(model,36,13));}
      }
    }
  };
}};

const rounds=[
  {mode:'β⁻',from:[6,8],area:{n0:4,n1:10,z0:4,z1:8},name:'beta minus',emit:'elektron',
    before:'<p>Karbon-14 har for mange nøytroner. Da kan ett <span class="ne">nøytron</span> bli til et <span class="pr">proton</span>. Samtidig skytes et elektron ut av kjernen.</p>',
    after:'<p>Dette kalles et <strong>henfall</strong>. Elektronet er <strong>betastråling</strong>, og vi skriver <strong>β⁻</strong> (beta minus).</p><p>Kjernen er blitt til stabilt nitrogen-14.</p>'},
  {mode:'β⁺',from:[9,9],area:{n0:6,n1:12,z0:7,z1:11},name:'beta pluss',emit:'positron',
    before:'<p>Fluor-18 har for få nøytroner. Da kan ett <span class="pr">proton</span> bli til et <span class="ne">nøytron</span>. Samtidig skytes et <strong>positron</strong> ut: en partikkel lik elektronet, men med positiv ladning.</p>',
    after:'<p>Dette er <strong>β⁺</strong> (beta pluss), det motsatte av β⁻.</p><p>Kjernen er blitt til stabilt oksygen-18.</p>'},
  {mode:'α',from:[86,136],area:{n0:131,n1:139,z0:83,z1:88},name:'alfa',emit:'alfapartikkel',
    before:'<p>Radon-222 er svært tung. Tunge kjerner kan kvitte seg med to <span class="pr">protoner</span> og to <span class="ne">nøytroner</span> på én gang.</p>',
    after:'<p>Pakken på fire kalles en <strong>alfapartikkel</strong> (α). Den er lik en heliumkjerne.</p><p>Polonium-218 er også radioaktiv, så reisen er ikke slutt.</p>'},
  {mode:'γ',from:[56,81],area:{n0:78,n1:84,z0:54,z1:58},name:'gamma',emit:'gammafoton',
    before:'<p>Etter et henfall kan kjernen ha ekstra energi. Vi merker den med *. Barium-137* gir fra seg energien som et <strong>gammafoton</strong>.</p>',
    after:'<p><strong>Gammastråling</strong> (γ) er elektromagnetisk stråling, som lys, men med mye mer energi.</p><p>Ingen partikler forlater kjernen, så den blir i samme rute.</p>'}
];
const modeColors={'β⁻':palette.minus,'β⁺':palette.plus,'α':palette.alpha,'γ':'#aab9cc'};
function equation(z,n,mode) {
  const [dz,dn]=moves[mode],emitted={'β⁻':'<span class="r2-nuclide" role="img" aria-label="elektron"><sup>0</sup><sub>−1</sub><span>e</span></span>','β⁺':'<span class="r2-nuclide" role="img" aria-label="positron"><sup>0</sup><sub>+1</sub><span>e</span></span>','α':nuclide(2,2),'γ':'γ'}[mode];
  return `${nuclide(z,n,symbolOf(z)+(mode==='γ'?'*':''))}<span>→</span>${nuclide(z+dz,n+dn)}<span>+</span>${emitted}`;
}
export function emission(c,mode,x1,y1,x2,y2,u,size,{name=true,time=0}={}) {
  const x=lerp(x1,x2,u),y=lerp(y1,y2,u),color=mode==='γ'?palette.gamma:modeColors[mode],angle=Math.atan2(y2-y1,x2-x1);
  if (mode!=='γ') streak(c,x1,y1,x,y,color,Math.max(2,size*.24),.8);
  if (mode==='α') alphaParticle(c,x,y,size*.62,time);
  else if (mode==='γ') photon(c,x,y,angle,size*2,color,1,time*14);
  else {glow(c,x,y,size*2.1,color,.8);drawBall(c,mode==='β⁻'?'e':'positron',x,y,size*.62);label(c,mode==='β⁻'?'−':'+',x,y+.5,{size:size*.95,weight:800,color:'#06251a',halo:false});}
}

export const decayChapter={id:'henfall',nav:'Henfall',title:'Når en kjerne forandrer seg',mount(ctx) {
  const {stage}=ctx,view=new ChartView(rounds[0].area),done=new Set();
  view.insets={left:42,right:12,top:14,bottom:38};
  let round,nucleus,p,n,start,fired,task,hop=0,origin=[0,0],unit=0,wide=true,split=0,waitUntil=0,found=false,wrongAt=null;
  const id=ctx.over('','r2-id'),bottom=ctx.over('','r2-bottom half');
  const tabs=ctx.controls(`<div class="r2-mode" role="group" aria-label="Velg strålingstype">${rounds.map((r,i)=>`<button type="button" data-round="${i}" style="--c:${modeColors[r.mode]}"><b>${r.mode}</b>${r.name}</button>`).join('')}</div>`);
  tabs.addEventListener('click',event=>{const b=event.target.closest('[data-round]');if (b) open(Number(b.dataset.round));});
  const placeId=()=>{id.innerHTML=`<strong>${capital(isotopeName(p,n))}${round.mode==='γ'&&!fired?'*':''}</strong>`;};
  function open(i) {
    round=rounds[i];[p,n]=round.from;nucleus=new Nucleus(p,n);unit=0;fired=0;start=0;hop=0;found=false;wrongAt=null;
    nucleus.shake=stage.reduced?0:.6;
    view.area=round.area;if (view.w) view.resize(view.w,view.h);
    ctx.clear('task','learn','extra');
    ctx.say(round.before);
    bottom.innerHTML=`<div class="r2-stagebuttons"><button type="button">${i?'Se hva som skjer':'Vent på henfallet'}</button></div>`;
    bottom.querySelector('button').addEventListener('click',event=>{
      // The moment is random, also here.
      event.currentTarget.disabled=true;event.currentTarget.textContent='Venter …';
      waitUntil=stage.time+(stage.reduced?.05:.5+Math.random()*2.2);start=1;stage.wake();
    });
    tabs.querySelectorAll('[data-round]').forEach((b,k)=>b.setAttribute('aria-pressed',String(k===i)));
    delete stage.canvas.dataset.tap;
    ctx.describe(`${capital(isotopeName(p,n))}, ${p} protoner og ${n} nøytroner, og et utsnitt av nuklidekartet.`);
    placeId();stage.wake();
  }
  function fire() {
    fired=stage.time;start=0;
    const {mode}=round;
    if (mode==='β⁻'||mode==='β⁺') origin=nucleus.convert(...(mode==='β⁻'?['n','p']:['p','n']));
    else if (mode==='α') {for (const kind of ['p','p','n','n']) nucleus.remove(kind,true);origin=null;}
    else origin=null;
    p+=moves[mode][0];n+=moves[mode][1];
    nucleus.shake=0;placeId();
    bottom.innerHTML='';
    ctx.clear('text');
    ctx.say(`<p>Kjernen sendte ut et${mode==='α'?' en':''} <strong>${round.emit}</strong>.</p>`.replace('et en','en'));
    task=ctx.task(`Nå har kjernen <b class="pr">${p}</b> protoner og <b class="ne">${n}</b> nøytroner. Trykk på ruta der den hører hjemme.`);
    ctx.lesson(round.after);
    stage.canvas.dataset.tap='';
    ctx.describe(`Kjernen har nå ${p} protoner og ${n} nøytroner. Velg ruta i kartet med piltastene og Enter.`);
  }
  function pick(z,m) {
    if (!fired||found||!kindAt(z,m)) return;
    if (z===p&&m===n) {
      found=true;hop=stage.reduced?1:.001;
      const [dz,dn]=moves[round.mode];
      const steps=round.mode==='γ'?'Samme rute.':`${{1:'Én',2:'To'}[Math.abs(dz)]} ${dz>0?'opp':'ned'} og ${{1:'én',2:'to'}[Math.abs(dn)]} til ${dn>0?'høyre':'venstre'}.`;
      task.complete(`${steps} Nå er det <strong>${isotopeName(p,n)}</strong>.`);
      bottom.innerHTML=`<div class="r2-equation">${equation(...round.from,round.mode)}</div>`;
      ctx.clear('text');ctx.reveal();
      const i=rounds.indexOf(round);done.add(i);
      tabs.querySelectorAll('[data-round]')[i].setAttribute('data-done','');
      delete stage.canvas.dataset.tap;
      if (done.size===rounds.length) ctx.finish();
      else {
        const next=rounds.findIndex((_,k)=>!done.has(k));
        const box=document.createElement('div');box.className='r2-row';box.innerHTML=`<button type="button">Neste: ${rounds[next].name} (${rounds[next].mode})</button>`;
        document.getElementById('r2-extra').replaceChildren(box);box.firstElementChild.addEventListener('click',()=>open(next));
      }
    } else {
      wrongAt=[z,m,stage.time];
      task.hint(z!==p?`Den ruta har ${z} protoner. Se på tallene til venstre.`:`Riktig rad, men den ruta har ${m} nøytroner.`);
    }
    stage.wake();
  }
  let cursor=null;
  const chart=chartPointer(view,{pick,free:()=>false}),spin=turning(()=>nucleus);
  const inChart=(x,y)=>wide?x>split:y>split;
  const toChart=(x,y)=>wide?[x-split,y-chartTop]:[x,y-split];
  let chartTop=0;
  const scene={
    pointer:{
      down(x,y,k) {if (inChart(x,y)) chart.down(...toChart(x,y),k);else spin.down(x,y);},
      move(x,y,k) {chart.move(...toChart(x,y),k);spin.move(x,y);},
      up(x,y,k) {spin.up();chart.up(...toChart(x,y),k);},cancel(k) {spin.cancel();chart.cancel(k);}
    },
    key(event) {
      const d={ArrowUp:[1,0],ArrowDown:[-1,0],ArrowLeft:[0,-1],ArrowRight:[0,1]}[event.key];
      if (!fired||found||(!d&&event.key!=='Enter'&&event.key!==' ')) return false;
      cursor??=[...round.from];
      if (d) {cursor=[clamp(cursor[0]+d[0],round.area.z0,round.area.z1),clamp(cursor[1]+d[1],round.area.n0,round.area.n1)];} else pick(...cursor);
      stage.wake();return true;
    },
    resize(w,h) {
      wide=w>560;
      if (wide) {split=w*.5;chartTop=h*.09;view.resize(w-split-10,h*.74);} else {split=h*.5;chartTop=0;view.resize(w,h-split);}
      unit=0;
    },
    step(dt) {
      if (start&&stage.time>=waitUntil) fire();
      nucleus.spin=stage.reduced?0:.18;nucleus.step(dt);
      if (hop) hop=Math.min(1,hop+dt*1.7);
    },
    draw(c,w,h) {
      const t=stage.time;
      backdrop(c,w,h);
      const cx=wide?split*.52:w*.62,cy=wide?h*.45:split*.41;
      const wanted=nucleusUnit(nucleus,wide?Math.min(split*.29,h*.24):split*.29,h*.06);
      unit=unit?unit+(wanted-unit)*.1:wanted;
      glow(c,cx,cy,unit*nucleus.extent*2.5,round.mode==='γ'&&!fired?'#f7e7a8':'#2f7fa8',round.mode==='γ'&&!fired?.7:.5);
      const elapsed=fired?t-fired:0;
      const from=origin&&fired?nucleus.locate(origin,cx,cy,unit):[cx,cy];
      if (fired) {
        // The particle comes to rest near the edge, where it can be named.
        const u=stage.reduced?1:easeOut(elapsed/1.7),end=wide?[split*.17,h*.2+h*.06]:[w*.16,split*.42];
        const near=round.mode==='α'||round.mode==='γ'?[lerp(cx,end[0],.3),lerp(cy,end[1],.3)]:from;
        nucleus.draw(c,cx,cy,unit);
        emission(c,round.mode,...near,...end,u,Math.min(20,h*.032),{time:stage.reduced?0:t});
        label(c,round.emit,end[0],end[1]+Math.min(44,h*.075),{size:14,alpha:clamp((u-.75)*4)});
      } else nucleus.draw(c,cx,cy,unit);
      if (wide) {
        const y=h*.81,change=(a,b)=>fired&&a!==b?`${a} → ${b}`:`${b}`;
        label(c,`protoner: ${change(round.from[0],p)}`,split*.3,y,{size:15.5,color:'#ffb287'});
        label(c,`nøytroner: ${change(round.from[1],n)}`,split*.74,y,{size:15.5,color:'#93cbfa'});
      }
      c.save();
      if (wide) {
        c.translate(split,chartTop);
        c.beginPath();c.roundRect(0,0,view.w,view.h,10);c.fillStyle='#07131cb8';c.fill();c.clip();
      } else c.translate(0,split);
      view.draw(c,{dim:tile=>tile.z===round.from[0]&&tile.n===round.from[1]||found&&tile.z===p&&tile.n===n?0:fired&&!found?.25:.55});
      view.ring(c,...round.from,'#fff',2.5);
      if (cursor&&document.activeElement===stage.canvas&&fired&&!found) view.ring(c,...cursor,'#8fe3c4',2.5);
      if (wrongAt&&t-wrongAt[2]<.6) view.ring(c,wrongAt[0],wrongAt[1],'#ff8f7a',3);
      if (hop) {
        const u=easeInOut(hop);
        view.arrow(c,round.from,[p,n],{progress:u,color:'#fff'});
        if (round.mode==='γ') view.ring(c,p,n,'#f7e7a8',3,6*Math.sin(u*Math.PI));
        else if (u>.9) view.ring(c,p,n,'#fff',3);
      }
      c.restore();
    }
  };
  open(0);
  return scene;
}};

const journeys=[
  {name:'Oksygen-20',start:[8,12],area:{n0:7,n1:14,z0:7,z1:11}},
  {name:'Magnesium-22',start:[12,10],area:{n0:8,n1:14,z0:9,z1:13}},
  {name:'Radon-222',start:[86,136],area:{n0:122,n1:138,z0:81,z1:87}},
  {name:'Uran-238',start:[92,146],area:{n0:122,n1:148,z0:81,z1:93}}
];
export const pathChapter={id:'veien',nav:'Mot stabil',title:'Finn veien til en stabil kjerne',mount(ctx) {
  const {stage}=ctx,view=new ChartView(journeys[0].area),cleared=new Set();
  let split=0;
  let journey,trail,nucleus,hopStart=-9,lastMode='',shakeAt=-9,task,timer=0,playing=false,unit=0;
  const id=ctx.over('','r2-id');
  ctx.over(colorKey([palette.minus,'β⁻'],[palette.plus,'β⁺'],[palette.alpha,'α'],[palette.stable,'stabil']),'r2-key column');
  ctx.say('<p>Noen kjerner må gjennom flere henfall før de er stabile. Fargen på ruta viser hva som vanligvis skjer.</p>');
  const host=ctx.controls(`<div class="r2-row" role="group" aria-label="Velg startkjerne">${journeys.map((j,i)=>`<button type="button" class="r2-chip" data-journey="${i}">${j.name}</button>`).join('')}</div>
    <div class="r2-mode three" role="group" aria-label="Velg neste henfall">${[['α','alfa'],['β⁻','beta minus'],['β⁺','beta pluss']].map(([m,text])=>`<button type="button" data-mode="${m}" style="--c:${modeColors[m]}"><b>${m}</b>${text}</button>`).join('')}</div>
    <div class="r2-row"><button type="button" class="secondary" id="r2-auto">Spill av hele reisen</button></div>`);
  const auto=host.querySelector('#r2-auto');
  ctx.lesson('<p>Grønne kjerner har for mange nøytroner og flytter seg <strong>opp mot venstre</strong>. Lyseblå har for få og flytter seg <strong>ned mot høyre</strong>. Tunge, gule kjerner tar <strong>to steg ned og to til venstre</strong>.</p>');
  const here=()=>trail.at(-1);
  function start(i) {
    journey=journeys[i];trail=[journey.start];lastMode='';playing=false;clearTimeout(timer);
    auto.textContent='Spill av hele reisen';
    nucleus=new Nucleus(...journey.start);unit=0;
    view.go(journey.area,stage.reduced||!view.w?0:1.1);if (!view.w) view.area=journey.area;
    host.querySelectorAll('[data-journey]').forEach((b,k)=>b.setAttribute('aria-pressed',String(k===i)));
    ctx.clear('extra');
    task=ctx.task(`Hvilket henfall skjer først? Før <strong>${journey.name.toLowerCase()}</strong> fram til en mørkeblå rute.`);
    name();stage.wake();
  }
  function name() {
    const [z,n]=here(),kind=kindAt(z,n);
    nucleus.shake=kind==='s'||stage.reduced?0:.5;
    id.innerHTML=`<strong style="font-size:clamp(18px,2vw,25px)">${capital(isotopeName(z,n))}</strong><span>${trail.length-1} ${trail.length===2?'henfall':'henfall'}</span>`;
    ctx.describe(`Nuklidekart. Kjernen er nå ${isotopeName(z,n)}, ${kindText[kind].toLowerCase()}. ${trail.length-1} henfall så langt.`);
    host.querySelectorAll('[data-mode]').forEach(b=>{b.disabled=kind==='s';});
  }
  function move(mode) {
    const [z,n]=here(),right=modeOf[kindAt(z,n)];
    if (!right) return;
    if (mode!==right) {
      shakeAt=stage.time;
      task.hint({m:'Ruta er grønn: for mange nøytroner. Hvilket henfall gir ett nøytron mindre?',p:'Ruta er lyseblå: for få nøytroner. Hvilket henfall gir ett nøytron mer?',a:'Ruta er gul: Kjernen er tung og sender ut en alfapartikkel.'}[kindAt(z,n)]);
      stage.wake();return;
    }
    task.hint('');ctx.clear('text');
    const [dz,dn]=moves[mode];
    if (mode==='α') ['p','p','n','n'].forEach(k=>nucleus.remove(k,true));
    else nucleus.convert(...(mode==='β⁻'?['n','p']:['p','n']));
    trail.push([z+dz,n+dn]);hopStart=stage.time;lastMode=mode;name();
    if (kindAt(...here())==='s') {
      const count=trail.length-1;
      task.complete(`Framme! ${capital(isotopeName(...here()))} er stabil. Det tok ${count} henfall.`);
      if (!cleared.size) ctx.reveal();
      cleared.add(journey);
      if (cleared.size>=2) ctx.finish();
      playing=false;auto.textContent='Spill av hele reisen';
    }
    stage.wake();
  }
  function play() {
    if (!playing) return;
    move(modeOf[kindAt(...here())]);
    if (playing) timer=setTimeout(play,stage.reduced?250:750);
  }
  host.addEventListener('click',event=>{
    const j=event.target.closest('[data-journey]'),m=event.target.closest('[data-mode]');
    if (j) start(Number(j.dataset.journey));
    if (m) {playing=false;clearTimeout(timer);auto.textContent='Spill av hele reisen';move(m.dataset.mode);}
  });
  auto.addEventListener('click',()=>{
    clearTimeout(timer);
    if (playing) {playing=false;auto.textContent='Spill av hele reisen';return;}
    if (kindAt(...here())==='s') start(journeys.indexOf(journey));
    playing=true;auto.textContent='Stopp';play();
  });
  start(0);
  return {
    resize(w,h) {split=w>560?Math.round(w*.27):0;view.insets.top=split?14:66;view.resize(w-split,h);unit=0;},
    leave() {clearTimeout(timer);playing=false;},
    step(dt) {view.step(dt);nucleus.spin=stage.reduced?0:.2;nucleus.step(dt);},
    draw(c,w,h) {
      const t=stage.time;
      backdrop(c,w,h);
      const visited=new Set(trail.map(String));
      c.save();c.translate(split,0);
      view.draw(c,{clipTop:split?0:62,dim:tile=>visited.has(String([tile.z,tile.n]))?0:tile.kind==='s'?.35:.62});
      const u=stage.reduced?1:clamp((t-hopStart)/.45);
      for (let i=1;i<trail.length;i++) view.arrow(c,trail[i-1],trail[i],{progress:i===trail.length-1?easeInOut(u):1});
      const from=trail.at(-2)||here(),q=easeInOut(u);
      const a=view.at(...from),b=view.at(...here()),x=lerp(a[0],b[0],q),y=lerp(a[1],b[1],q)-Math.sin(q*Math.PI)*view.cam.s*.35;
      const shake=t-shakeAt<.4?Math.sin((t-shakeAt)*50)*5*(1-(t-shakeAt)/.4):0,s=Math.max(11,view.cam.s)+6;
      c.strokeStyle=t-shakeAt<.4?'#ff8f7a':'#fff';c.lineWidth=3.5;c.beginPath();c.roundRect(x-s/2+shake,y-s/2,s,s,Math.min(10,s*.2));c.stroke();
      if (view.cam.s<27) label(c,shortName(...here()),x,y-s*.5-12,{size:14,weight:750});
      c.restore();
      // Close-up of the nucleus beside the chart.
      if (split) {
        const r=Math.min(split*.36,h*.16),cx=split*.52,cy=h*.42;
        const wanted=nucleusUnit(nucleus,r*.86,24);unit=unit?unit+(wanted-unit)*.12:wanted;
        glow(c,cx,cy,r*1.7,'#2f7fa8',.55);nucleus.draw(c,cx,cy,unit);
        if (lastMode&&t-hopStart<1.4&&!stage.reduced) emission(c,lastMode,cx+r*.5,cy-r*.5,cx+r*1.25,cy-r*1.75,easeOut((t-hopStart)/1.3),12,{time:t});
      }
    }
  };
}};
