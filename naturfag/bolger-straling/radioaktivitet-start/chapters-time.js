import {Nucleus,backdrop,glow,drawBall,streak,photon,alphaParticle,label,clamp,lerp,smooth,easeOut,easeInOut,palette} from '../nucleon-engine.js?v=20261230-ra5';
import {drawFind,pointsInside,visibleShare} from './finds.js?v=20261230-ra5';
import {capital,nucleusUnit} from './chapters-nucleus.js?v=20261230-ra5';

const number=(value,digits=0)=>value.toLocaleString('nb-NO',{maximumFractionDigits:digits,useGrouping:value>=10000});
const kinds={
  'α':{name:'alfa',color:palette.alpha,bend:.2},
  'β⁻':{name:'beta minus',color:palette.minus,bend:-1},
  'β⁺':{name:'beta pluss',color:palette.plus,bend:1},
  'γ':{name:'gamma',color:'#dfe8f5',bend:0}
};
export const chargeChapter={id:'ladning',nav:'Ladning',title:'Ladning avslører strålingen',mount(ctx) {
  const {stage}=ctx,order=Object.keys(kinds);
  let charge=0,shown=0,flying=[],hits=[],wait=0,turn=0,unknown=null,solved=0,geo=null,touched=false;
  ctx.describe('Stråling går mot høyre mellom to plater. Den øverste plata er positiv, og den nederste er negativ.');
  ctx.say('<p>Denne kilden sender ut alle fire typene. Strålingen går mellom to plater som vi kan lade opp. Like ladninger frastøter hverandre, og ulike tiltrekker hverandre.</p>');
  const slider=()=>'<label class="r2-range">Ladning på platene<input type="range" id="r2-charge" min="0" max="100" value="0"></label>';
  const bind=()=>document.getElementById('r2-charge').addEventListener('input',event=>{
    charge=event.target.value/100;
    if (charge>.35&&!touched) {touched=true;ask();}
    stage.wake();
  });
  ctx.controls(slider());bind();
  ctx.task('Skru opp ladningen og se hvordan strålene bøyes.');
  ctx.lesson(`<p><strong>α</strong> og <strong>β⁺</strong> er positive og bøyes mot den negative plata. <strong>β⁻</strong> er negativ og bøyes motsatt vei. <strong>γ</strong> har ingen ladning.</p><p class="r2-small">Alfapartikler er mye tyngre enn elektroner og bøyes lite. Her er bøyningen forstørret.</p>`);
  function ask() {
    ctx.clear('text');
    ctx.task('Hvilken stråling har <strong>ingen</strong> ladning?',{choices:order,correct:3,wrong:i=>`${order[i]} skifter retning når platene lades. Da må den ha ladning.`,onRight(){
      ctx.reveal();
      const box=document.createElement('div');box.className='r2-row';box.innerHTML='<button type="button">Finn ut hva tre ukjente kilder sender ut</button>';
      document.getElementById('r2-extra').replaceChildren(box);box.firstElementChild.addEventListener('click',()=>{ctx.clear('learn','extra');next();});
    }});
    document.querySelector('#r2-task .r2-pick').style.cssText='grid-template-columns:repeat(4,max-content)';
  }
  const secrets=['β⁻','α','β⁺'];
  function next() {
    unknown=secrets[solved];flying=[];hits=[];
    charge=0;shown=0;document.getElementById('r2-charge').value=0;
    ctx.clear('extra');
    ctx.task(`Kilde ${solved+1} av 3: Hva sender den ut?`,{choices:order.map(k=>`${k} ${kinds[k].name}`),correct:order.indexOf(unknown),wide:true,
      wrong:i=>charge<.2?'Skru opp ladningen på platene først.':i===3?'Strålen bøyes. Gamma går rett fram.':kinds[order[i]].bend*kinds[unknown].bend<0?'Se hvilken plate strålen bøyes mot. Hvilken ladning må den ha?':'Riktig ladning, men se hvor mye strålen bøyes.',
      onRight(){
        const why={'β⁻':'Strålen bøyes mye mot den positive plata. Den må være negativ og lett.','α':'Strålen bøyes litt mot den negative plata. Den må være positiv og tung.','β⁺':'Strålen bøyes mye mot den negative plata. Den må være positiv og lett.'}[unknown];
        solved++;
        const box=document.createElement('div');box.className='r2-learn';box.innerHTML=`<p>${why}</p>${solved<3?'<div class="r2-row" style="margin-top:10px"><button type="button">Neste kilde</button></div>':''}`;
        document.getElementById('r2-extra').replaceChildren(box);
        box.querySelector('button')?.addEventListener('click',next);
        if (solved===3) ctx.finish();
      }});
  }
  function geometry(w,h) {
    return {x0:w*.115,a:w*.27,b:w*.72,end:w*.93,y:h*.5,gap:h*.335,h};
  }
  // Parabola between the plates, then a straight line.
  function path(kind,x) {
    const {x0,a,b,y,gap}=geo,u=(x-a)/(b-a),bend=kinds[kind].bend*shown*gap*1.32;
    if (x<=a) return y;
    return u<=1?y+bend*u*u:y+bend*(2*u-1);
  }
  // Strongly bent particles hit the plate instead of leaving the field.
  function stop(kind) {
    const {a,b,end,y,gap}=geo;
    for (let x=a;x<b;x+=(b-a)/60) if (Math.abs(path(kind,x)-y)>gap-4) return x;
    for (let x=b;x<end;x+=6) if (Math.abs(path(kind,x)-y)>geo.h*.47) return x;
    return end;
  }
  function track(c,kind,from,to,alpha,width,color) {
    c.save();c.globalAlpha=alpha;c.strokeStyle=color;c.lineWidth=width;c.lineCap='round';c.lineJoin='round';c.beginPath();
    for (let i=0;i<=30;i++) {const x=lerp(from,to,i/30);if (i) c.lineTo(x,path(kind,x));else c.moveTo(x,path(kind,x));}
    c.stroke();c.restore();
  }
  return {
    resize(w,h) {geo=geometry(w,h);},
    step(dt) {
      if (!geo) return;
      shown+=(charge-shown)*Math.min(1,dt*7);
      wait-=dt;
      if (wait<=0) {
        wait=unknown?.34:.17;
        const kind=unknown||order[turn++%4];
        if (!stage.reduced) flying.push({kind,x:geo.x0,phase:Math.random()*6});
      }
      for (const p of flying) {p.x+=dt*geo.end*.62;p.stop=stop(p.kind);if (p.x>=p.stop) {hits.push({kind:p.kind,x:p.stop,t:1});p.gone=true;}}
      flying=flying.filter(p=>!p.gone);
      for (const hit of hits) hit.t-=dt*1.4;
      hits=hits.filter(hit=>hit.t>0);
    },
    draw(c,w,h) {
      backdrop(c,w,h);
      const {x0,a,b,end,y,gap}=geo,t=stage.time;
      const thick=Math.max(12,h*.032);
      for (const [side,color,sign,text] of [[-1,'#e8795c','+','positiv plate'],[1,'#5f8fe8','−','negativ plate']]) {
        const py=y+side*(gap+thick/2);
        if (shown>.02) for (let i=0;i<7;i++) glow(c,a+(b-a)*(i+.5)/7,py-side*thick*.6,h*.13,color,.5*shown);
        const g=c.createLinearGradient(0,py-thick/2,0,py+thick/2);g.addColorStop(0,'#8fa6b1');g.addColorStop(1,'#4c626e');
        c.fillStyle=g;c.beginPath();c.roundRect(a,py-thick/2,b-a,thick,4);c.fill();
        c.save();c.globalAlpha=shown;c.fillStyle=color;c.beginPath();c.roundRect(a,py-thick/2,b-a,thick,4);c.fill();c.restore();
        const count=Math.round(shown*10);
        for (let i=0;i<count;i++) label(c,sign,a+(b-a)*(i+.5)/Math.max(1,count),py+.5,{size:thick*1.05,weight:800,halo:false,color:'#fff'});
        label(c,shown>.03?text:'plate uten ladning',(a+b)/2,py+side*(thick*.5+13),{size:13.5,color:'#b9ccd5',halo:false});
      }
      // Screen that lights up where it is hit.
      c.fillStyle='#24404f';c.beginPath();c.roundRect(end,h*.03,Math.max(6,w*.011),h*.94,4);c.fill();
      const list=unknown?[unknown]:order;
      const thin=Math.max(3,h*.008),color=k=>unknown&&!(solved>secrets.indexOf(unknown))?'#e6eef2':kinds[k].color;
      list.forEach(kind=>track(c,kind,x0,stop(kind),stage.reduced?.85:.2,thin,color(kind)));
      for (const p of flying) {
        const back=Math.max(x0,p.x-w*.13);
        for (let i=0;i<5;i++) track(c,p.kind,lerp(back,p.x,i/5),lerp(back,p.x,(i+1)/5),(i+1)/5*.85,thin*(.6+i*.13),color(p.kind));
        const py=path(p.kind,p.x),angle=Math.atan2(path(p.kind,p.x+2)-py,2);
        if (unknown&&!(solved>secrets.indexOf(unknown))) {glow(c,p.x,py,17,'#e6eef2',.9);c.fillStyle='#fff';c.beginPath();c.arc(p.x,py,4,0,7);c.fill();}
        else if (p.kind==='α') alphaParticle(c,p.x,py,Math.max(6,h*.0125),p.phase);
        else if (p.kind==='γ') photon(c,p.x,py,angle,Math.max(17,h*.035),kinds['γ'].color,1,t*14);
        else {glow(c,p.x,py,16,kinds[p.kind].color,.8);drawBall(c,p.kind==='β⁻'?'e':'positron',p.x,py,Math.max(5.5,h*.011));}
      }
      for (const hit of hits) glow(c,hit.x,path(hit.kind,hit.x),30,color(hit.kind),hit.t);
      if (!unknown) {
        // Names at the end of the tracks, pushed apart while the plates are neutral.
        const spots=list.map(kind=>({kind,x:Math.min(stop(kind),end)-w*.035,y:path(kind,Math.min(stop(kind),end)-w*.035)})).sort((p,q)=>p.y-q.y);
        const apart=shown>.06;
        if (apart) for (const s of spots) {
          const side=s.kind==='β⁻'?-1:s.kind==='γ'?-1:1;
          // A track that ends in a plate is named beside the curve.
          if (stop(s.kind)<b) {const x=lerp(a,stop(s.kind),.74);label(c,s.kind,x-8,path(s.kind,x)+side*24,{size:20,weight:750,color:kinds[s.kind].color});continue;}
          label(c,s.kind,clamp(s.x,a,end-14),clamp(s.y+side*20,18,h-18),{size:20,weight:750,color:kinds[s.kind].color});
        } else label(c,'α  β⁻  β⁺  γ',(b+end)/2,y-22,{size:18,weight:750});
      }
      // The source in its block.
      const bw=w*.085,bh=h*.2,g=c.createLinearGradient(0,y-bh/2,0,y+bh/2);
      g.addColorStop(0,'#7d919c');g.addColorStop(1,'#3e525d');c.fillStyle=g;
      c.beginPath();c.roundRect(x0-bw*.82,y-bh/2,bw,bh,6);c.fill();
      c.fillStyle='#0a1b27';c.fillRect(x0-bw*.3,y-bh*.09,bw*.5,bh*.18);
      glow(c,x0-bw*.3,y,bh*.34,'#ffe9a8',.85+(stage.reduced?0:.15*Math.sin(t*9)));
      label(c,unknown?`kilde ${Math.min(3,secrets.indexOf(unknown)+1)}`:'kilde',x0-bw*.32,y+bh/2+15,{size:13.5,color:'#b9ccd5',halo:false});
    }
  };
}};

const samples=[
  {id:'karbon-14',name:'Karbon-14',half:5730,unit:'år',digits:0,color:palette.minus,mode:'β⁻'},
  {id:'radon-222',name:'Radon-222',half:3.82,unit:'døgn',digits:1,color:palette.alpha,mode:'α'},
  {id:'uran-238',name:'Uran-238',half:4.47,unit:'milliarder år',digits:1,color:palette.alpha,mode:'α'}
];
const total=400,span=5;
// Every nucleus has the same chance of decaying in each interval.
const lifetime=()=>-Math.log2(1-Math.random());
export const halfLifeChapter={id:'halveringstid',nav:'Halveringstid',title:'Tilfeldig, men forutsigbart',mount(ctx) {
  const {stage}=ctx;
  let phase='one',nucleus=new Nucleus(6,8),unit=0,clock=0,due=0,running=false,gone=0,origin=null,times=[],sample=samples[0];
  let lives=[],trace=[],old=[],t=0,playing=false,holdAt=0,sound=null,lastLeft=total;
  ctx.describe('Én karbon-14-kjerne og en klokke.');
  ctx.say('<p>Karbon-14 er radioaktiv. Men når skjer henfallet? Vi følger én kjerne og lar klokka gå fort.</p>');
  const id=ctx.over('','r2-id');
  const bottom=ctx.over('<div class="r2-stagebuttons"><button type="button" id="r2-go">Start klokka</button></div>','r2-bottom'),go=bottom.querySelector('button');
  const task=ctx.task('Mål hvor lang tid det tar. Gjør det <strong>tre</strong> ganger.');
  let controls=null;
  ctx.lesson('<p>Tiden det tar før omtrent halvparten av kjernene har henfalt, kalles <strong>halveringstiden</strong>.</p><p>Vi vet ikke <em>hvilke</em> kjerner som henfaller, bare hvor mange det blir.</p>');
  go.addEventListener('click',()=>{
    if (phase==='one') {
      if (times.length>=3&&!running) {many();return;}
      if (gone||!due) {nucleus=new Nucleus(6,8);gone=0;origin=null;}
      do due=lifetime(); while (due<.07||due>3.4||times.some(v=>Math.abs(v-due)<.22));
      clock=0;running=true;go.disabled=true;go.textContent='Venter …';
      if (stage.reduced) clock=due;
    } else {
      if (t>=span) restart();
      playing=!playing;labelGo();
      if (stage.reduced&&playing) {t=holdAt||span;playing=false;record();labelGo();}
    }
    stage.wake();
  });
  function showOne() {id.innerHTML=`<strong>${gone?'Nitrogen-14':'Karbon-14'}</strong><span style="font-size:19px;font-weight:700;color:#fff;font-variant-numeric:tabular-nums">${number(Math.round(clock*5730/10)*10)} år</span>`;}
  showOne();
  function decayed() {
    running=false;gone=stage.time;clock=due;times.push(due);
    origin=nucleus.convert('n','p');nucleus.shake=0;
    go.disabled=false;go.textContent='Prøv med en ny kjerne';
    click();showOne();
    if (times.length===3) {
      ctx.clear('text');
      task.complete('Tre like kjerner, tre helt ulike tider.');
      ctx.say('<p>Ingen kan vite når <em>én</em> bestemt kjerne henfaller. Det er helt tilfeldig.</p><p>Men hva skjer med mange kjerner?</p>');
      go.textContent='Prøv med 400 kjerner';
    }
  }
  function click() {
    if (!sound) return;
    const o=sound.createBufferSource(),b=sound.createBuffer(1,420,sound.sampleRate),d=b.getChannelData(0);
    for (let i=0;i<d.length;i++) d[i]=(Math.random()*2-1)*(1-i/d.length)**5*.35;
    o.buffer=b;o.connect(sound.destination);o.start();
  }
  let question=null,asked=0;
  function many() {
    phase='many';
    ctx.clear('task');
    ctx.say('<p>Hver prikk er en karbon-14-kjerne. Alle har like stor sjanse for å henfalle hvert år.</p>');
    controls=ctx.controls(`<div class="r2-row" role="group" aria-label="Velg stoff" id="r2-samples" hidden>${samples.map((s,i)=>`<button type="button" class="r2-chip" data-sample="${i}" aria-pressed="${!i}">${s.name}</button>`).join('')}</div>
      <label class="r2-range" id="r2-timebox" hidden><span>Tid: <output id="r2-time"></output></span><input type="range" id="r2-t" min="0" max="${span}" step="0.01" value="0"></label>
      <label class="r2-small" style="display:flex;gap:7px;align-items:center;font-size:13px"><input type="checkbox" id="r2-sound"> Klikk for hvert henfall</label>`);
    controls.querySelector('#r2-samples').addEventListener('click',event=>{
      const b=event.target.closest('[data-sample]');if (!b) return;
      sample=samples[b.dataset.sample];old=[];trace=[];
      controls.querySelectorAll('[data-sample]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));
      restart();playing=!stage.reduced;if (stage.reduced) {t=span;record();}labelGo();stage.wake();
    });
    controls.querySelector('#r2-t').addEventListener('input',event=>{playing=false;t=Number(event.target.value);record(true);labelGo();stage.wake();});
    controls.querySelector('#r2-sound').addEventListener('change',event=>{
      if (event.target.checked) {sound=new AudioContext();sound.resume();} else {sound?.close();sound=null;}
    });
    holdAt=1;restart();
    question=ctx.task('Start klokka. Den stopper når halvparten er borte.');
    ctx.describe('400 karbon-14-kjerner i et rutenett, og en kurve som viser hvor mange som er igjen.');
    labelGo();
  }
  const left=at=>lives.reduce((sum,v)=>sum+(v>at),0);
  function restart() {
    if (trace.length>40) {old.push(trace);if (old.length>7) old.shift();}
    t=0;lives=Array.from({length:total},lifetime);trace=[[0,total]];lastLeft=total;
    labelTime();
  }
  function labelGo() {go.textContent=playing?'Pause':t>=span?'Nytt forsøk':t>0?'Fortsett':'Start klokka';go.disabled=!!question?.waiting;}
  function labelTime() {
    const now=left(t),text=`${number(t*sample.half,sample.digits)} ${sample.unit}`;
    id.innerHTML=`<strong>${number(now)} av ${total} igjen</strong><span style="font-size:17px;font-weight:700;color:#fff;font-variant-numeric:tabular-nums">${text}</span>`;
    const output=controls?.querySelector('#r2-time');
    if (output) {output.textContent=text;controls.querySelector('#r2-t').value=t;}
  }
  function record(redraw=false) {
    if (redraw||stage.reduced) {trace=[];for (let i=0;i<=t*50;i++) trace.push([i/50,left(i/50)]);}
    const now=left(t);trace.push([t,now]);
    if (now<lastLeft) click();lastLeft=now;labelTime();
    if (holdAt&&t>=holdAt) {
      playing=false;t=holdAt;labelTime();
      if (holdAt===1) half();else quarter();
    }
  }
  function half() {
    holdAt=2;asked=1;
    ctx.clear('text','task');ctx.reveal();
    question=ctx.task(`Etter 5730 år er ${left(1)} av 400 igjen. Hvor mange er igjen etter <strong>5730 år til</strong>?`,{slot:'extra',choices:['Ingen','Omtrent 50','Omtrent 100'],correct:2,
      wrong:i=>i?'For få. Halvparten av kjernene som er igjen, henfaller.':'Bare halvparten av kjernene som er igjen, henfaller.',
      onRight(){question.waiting=false;question.complete('Omtrent 100. Fortsett klokka og sjekk.');question.box.querySelector('.r2-pick').remove();labelGo();}});
    question.waiting=true;labelGo();
  }
  function quarter() {
    holdAt=0;
    question.complete(`${left(2)} igjen. Antallet halveres for hver halveringstid: 400 → 200 → 100 → 50.`);
    ctx.finish();playing=!stage.reduced;
    controls.querySelector('#r2-samples').hidden=false;controls.querySelector('#r2-timebox').hidden=false;
    labelGo();
  }
  function curve(c,x,y,w,h) {
    const px=v=>x+v/span*w,py=v=>y+h-v/total*h;
    c.strokeStyle='#28455a';c.lineWidth=1;
    for (let k=0;k<=4;k++) {c.beginPath();c.moveTo(x,py(k*100));c.lineTo(x+w,py(k*100));c.stroke();label(c,k*100,x-8,py(k*100),{size:12,align:'right',color:palette.muted,halo:false});}
    for (let k=0;k<=span;k+=w<270?2:1) label(c,sample.half*k?number(sample.half*k,sample.digits):0,px(k),y+h+15,{size:w<270?10.5:Math.min(12,w/34),color:palette.muted,halo:false});
    label(c,sample.unit,x+w,y+h+32,{size:12,align:'right',color:'#c9dbe2',halo:false});
    label(c,'kjerner igjen',x-26,y-15,{size:12,align:'left',color:'#c9dbe2',halo:false});
    // Dashed steps at every half-life the clock has passed.
    c.setLineDash([4,5]);c.lineWidth=1.4;
    for (let k=1;k<=Math.min(3,Math.floor(t+1e-6));k++) {
      c.strokeStyle='#ffd9a0';c.globalAlpha=.8;c.beginPath();c.moveTo(x,py(total/2**k));c.lineTo(px(k),py(total/2**k));c.lineTo(px(k),y+h);c.stroke();c.globalAlpha=1;
    }
    c.setLineDash([]);
    const line=(points,color,width,alpha)=>{c.save();c.globalAlpha=alpha;c.strokeStyle=color;c.lineWidth=width;c.lineJoin='round';c.beginPath();points.forEach(([a,b],i)=>i?c.lineTo(px(a),py(b)):c.moveTo(px(a),py(b)));c.stroke();c.restore();};
    old.forEach(points=>line(points,sample.color,1.5,.3));
    if (trace.length>1) line(trace,sample.color,3,1);
    const [a,b]=trace.at(-1);glow(c,px(a),py(b),20,sample.color,.9);c.fillStyle='#fff';c.beginPath();c.arc(px(a),py(b),4.5,0,7);c.fill();
    for (let k=1;k<=Math.min(3,Math.floor(t+1e-6));k++) {
      if (k===3&&w<270) continue;
      const end=px(k)+7+(k===1?80:108)>x+w+12;
      label(c,k===1?'halveringstid':`${k} halveringstider`,end?x+w+8:px(k)+7,py(total/2**k)-(k===1?16:15),{size:12.5,align:end?'right':'left',color:'#ffd9a0'});
    }
  }
  function grid(c,x,y,size) {
    const cols=20,s=size/cols;
    for (let i=0;i<total;i++) {
      const cx=x+(i%cols+.5)*s,cy=y+(Math.floor(i/cols)+.5)*s,since=t-lives[i];
      if (since<0) {c.fillStyle=sample.color;c.beginPath();c.arc(cx,cy,s*.38,0,7);c.fill();}
      else {
        c.fillStyle='#28404f';c.beginPath();c.arc(cx,cy,s*.3,0,7);c.fill();
        if (since<.09&&playing) {glow(c,cx,cy,s*1.9,'#fff2b8',1-since/.09);}
      }
    }
  }
  return {
    leave() {sound?.close();sound=null;},
    step(dt) {
      if (phase==='one') {
        nucleus.spin=stage.reduced?0:.22;if (!gone) nucleus.shake=stage.reduced?0:.45;nucleus.step(dt);
        if (running) {clock+=dt*.75;if (clock>=due) decayed();else showOne();}
      } else if (playing) {t=Math.min(span,t+dt*(holdAt?.4:.55));record();if (t>=span) {playing=false;labelGo();}if (!playing) labelGo();}
    },
    draw(c,w,h) {
      backdrop(c,w,h);
      if (phase==='one') {
        const cx=w*.5,cy=h*.4,wanted=nucleusUnit(nucleus,Math.min(w*.3,h*.24),h*.065);
        unit=unit?unit+(wanted-unit)*.12:wanted;
        glow(c,cx,cy,unit*nucleus.extent*2.6,gone?'#4d74ff':'#ff7a4a',.45);
        nucleus.draw(c,cx,cy,unit);
        if (gone&&origin) {
          const u=(stage.time-gone)/1.2,[x,y]=nucleus.locate(origin,cx,cy,unit);
          if (u<1&&!stage.reduced) {const ex=lerp(x,w*1.02,easeOut(u)*.9),ey=lerp(y,h*.12,easeOut(u)*.9);streak(c,x,y,ex,ey,palette.minus,5,1-u*.7);glow(c,ex,ey,26,palette.minus,1-u*.6);drawBall(c,'e',ex,ey,9);}
        }
        // All decay times so far on the same time line.
        const x0=w*.12,x1=w*.88,y=h*(w>560?.76:.69),px=v=>lerp(x0,x1,Math.min(1,v/3.5));
        c.strokeStyle='#45687b';c.lineWidth=2;c.beginPath();c.moveTo(x0,y);c.lineTo(x1,y);c.stroke();
        for (let k=0;k<=4;k++) {const v=k*5000/5730;c.beginPath();c.moveTo(px(v),y-4);c.lineTo(px(v),y+4);c.stroke();label(c,`${number(k*5000)}${k===4?' år':''}`,px(v),y+18,{size:12.5,color:palette.muted,halo:false});}
        times.forEach((v,i)=>{glow(c,px(v),y,22,palette.minus,.7);c.fillStyle=palette.minus;c.beginPath();c.arc(px(v),y,7.5,0,7);c.fill();label(c,i+1,px(v),y-20,{size:14,weight:750});});
        if (running) {c.fillStyle='#fff';c.beginPath();c.arc(px(clock),y,5,0,7);c.fill();}
        return;
      }
      if (w>560) {
        const size=Math.min(w*.41,h*.56);
        grid(c,w*.04,h*.495-size/2,size);
        curve(c,w*.52,h*.23,w*.44,h*.53);
      } else {
        const size=Math.min(w*.36,h*.5);
        grid(c,12,h*.27,size);curve(c,size+52,h*.29,w-size-68,h*.41);
      }
    }
  };
}};

const finds=[
  {id:'iceman',name:'Ötzi',title:'Hvor gammel er Ötzi?',who:'Ötzi',share:53,years:5300,told:'Ötzi døde for omtrent <strong>5300 år</strong> siden, lenge før pyramidene i Egypt ble bygd.'},
  {id:'ship',name:'Osebergskipet',title:'Hvor gammelt er Osebergskipet?',who:'treverket i Osebergskipet',share:86,years:1200,told:'Treet ble felt for omtrent <strong>1200 år</strong> siden, i vikingtiden.'},
  {id:'boy',name:'Vistegutten',title:'Hvor gammel er Vistegutten?',who:'Vistegutten fra Randaberg',share:37,years:8200,told:'Vistegutten levde for omtrent <strong>8200 år</strong> siden, i steinalderen.'}
];
export const clockChapter={id:'karbonklokka',nav:'Karbonklokka',title:'Hvor gammel er Ötzi?',mount(ctx) {
  const {stage}=ctx,maxYears=15000,found=new Set(),dots=new Map(finds.map(f=>[f.id,pointsInside(f.id,100)]));
  let find=finds[0],years=0,box=null,held=false,task=null,shown=0;
  ctx.describe('Mannen i isen med 100 markerte karbon-14-kjerner, og en kurve som viser andelen karbon-14 som er igjen.');
  ctx.say('<p>Alt som lever, tar opp karbon hele tiden. En liten andel er karbon-14, og den holder seg jevn. Når noe dør, stopper opptaket. Da begynner klokka å gå.</p>');
  const id=ctx.over('','r2-id');
  const controls=ctx.controls(`<div class="r2-row" role="group" aria-label="Velg funn" id="r2-finds" hidden>${finds.map(f=>`<button type="button" class="r2-chip" data-find="${f.id}">${f.name}</button>`).join('')}</div>
    <label class="r2-range">Tid siden død<input type="range" id="r2-years" min="0" max="${maxYears}" step="50" value="0"></label>`),slider=controls.querySelector('#r2-years');
  ctx.lesson(`<p>Halveringstiden til karbon-14 er 5730 år. Derfor kan andelen som er igjen, brukes som klokke for ting som har levd, opptil omtrent 50 000 år tilbake.</p><p class="r2-small">Tallene er forenklet. Forskere justerer svaret fordi andelen karbon-14 i lufta har variert. Kilder: <a href="https://www.acs.org/education/chemmatters/articles/otzi-the-iceman-reveals-5300-year-old-secrets.html" target="_blank" rel="noopener">ACS</a> og <a href="https://snl.no/Visteguten" target="_blank" rel="noopener">Store norske leksikon</a>.</p>`);
  const percent=()=>Math.round(visibleShare(years)*100);
  function update(value) {
    years=clamp(Math.round(value/50)*50,0,maxYears);slider.value=years;
    slider.setAttribute('aria-valuetext',`${number(years)} år, ${percent()} prosent igjen`);
    id.innerHTML=`<strong>${percent()} % igjen</strong><span>${years?`${number(years)} år etter døden`:'mens han levde'.replace('han',find.id==='ship'?'treet':'han')}</span>`;
    if (task&&!task.done&&percent()===find.share&&!held) match();
    stage.wake();
  }
  function match() {
    found.add(find.id);task.complete(find.told);
    controls.querySelector(`[data-find=${find.id}]`).textContent=`${find.name} ✓`;
    if (find===finds[0]) {ctx.clear('text');ctx.reveal();ctx.finish();controls.querySelector('#r2-finds').hidden=false;}
    if (found.size===finds.length) {
      const end=document.createElement('div');end.className='r2-end';
      end.innerHTML='<a href="#radioaktivitet/oppgaver" data-route="radioaktivitet/oppgaver">Øv i oppgavebanken</a><a href="/data/fysikk2/nuklidekart.html?subject=naturfag" target="_blank" rel="noopener">Utforsk hele nuklidekartet</a>';
      document.getElementById('r2-extra').replaceChildren(end);
    }
  }
  function choose(next) {
    if (task) ctx.clear('learn');
    find=next;years=0;ctx.heading(find.title);
    controls.querySelectorAll('[data-find]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.find===find.id)));
    task=ctx.task(`En prøve fra ${find.who} viser at <strong>${find.share} %</strong> av karbon-14 er igjen. Still klokka så modellen viser det samme.`);
    if (found.has(find.id)) {task.complete(find.told);}
    shown=0;update(0);
  }
  controls.querySelector('#r2-finds').addEventListener('click',event=>{const b=event.target.closest('[data-find]');if (b) choose(finds.find(f=>f.id===b.dataset.find));});
  slider.addEventListener('pointerdown',()=>{held=true;});
  for (const type of ['pointerup','pointercancel']) slider.addEventListener(type,()=>{held=false;update(Number(slider.value));});
  slider.addEventListener('input',()=>update(Number(slider.value)));
  slider.addEventListener('change',()=>{held=false;update(Number(slider.value));});
  function geometry(w,h) {
    const wide=w>560;
    box=wide?{x:w*.56,y:h*.2,w:w*.4,h:h*.6}:{x:w*.2,y:h*.56,w:w*.74,h:h*.3};
    return wide?{x:w*.25,y:h*.55,s:Math.min(w*.44/200,h*.6/90)}:{x:w*.5,y:h*.34,s:Math.min(w*.8/200,h*.34/90)};
  }
  const toYears=x=>(x-box.x)/box.w*maxYears;
  let dragging=false;
  stage.canvas.dataset.grab='';
  choose(finds[0]);
  return {
    pointer:{
      down(x) {if (!box||x<box.x-24) return;dragging=held=true;update(toYears(x));},
      move(x) {if (dragging) update(toYears(x));},
      up() {if (dragging) {dragging=held=false;update(years);}},cancel() {dragging=held=false;}
    },
    key(event) {const d={ArrowLeft:-50,ArrowRight:50}[event.key];if (!d) return false;update(years+d*(event.shiftKey?10:1));return true;},
    step(dt) {shown=Math.min(1,shown+dt*(stage.reduced?20:1.8));},
    draw(c,w,h) {
      const g=geometry(w,h),t=stage.time,share=percent(),{x,y,w:bw,h:bh}=box;
      backdrop(c,w,h,find.id==='iceman'?'#235a78':find.id==='ship'?'#22513f':'#5a4030');
      glow(c,g.x,g.y,g.s*125,find.id==='iceman'?'#7fc3de':'#b99a72',.33);
      c.save();c.globalAlpha=shown;drawFind(c,find.id,g.x,g.y,g.s);c.restore();
      dots.get(find.id).forEach(([dx,dy],i)=>{
        const px=g.x+(dx-100)*g.s,py=g.y+(dy-45)*g.s,on=i<share,r=Math.max(2.1,g.s*1.55);
        if (on) {glow(c,px,py,r*4,palette.minus,shown*(.75+(stage.reduced?0:.2*Math.sin(t*2+i))));c.fillStyle='#b9f7ce';}
        else c.fillStyle='#1d2f3a';
        c.globalAlpha=shown;c.beginPath();c.arc(px,py,on?r:r*.85,0,7);c.fill();c.globalAlpha=1;
      });
      if (w>560) label(c,'100 karbon-14-kjerner',g.x,Math.min(h-18,g.y+g.s*58),{size:13.5,color:'#b9ccd5',halo:false});
      const px=v=>x+v/maxYears*bw,py=v=>y+bh-v*bh;
      c.lineWidth=1;
      for (const k of [0,.25,.5,.75,1]) {c.strokeStyle='#28455a';c.beginPath();c.moveTo(x,py(k));c.lineTo(x+bw,py(k));c.stroke();label(c,`${k*100} %`,x-8,py(k),{size:12,align:'right',color:palette.muted,halo:false});}
      for (let k=0;k<=3;k++) label(c,number(k*5000),px(k*5000),y+bh+15,{size:12,color:palette.muted,halo:false});
      label(c,'år siden død',x+bw/2,y+bh+33,{size:12.5,color:'#c9dbe2',halo:false});
      label(c,'karbon-14 igjen',x-34,y-18,{size:12.5,align:'left',color:'#c9dbe2',halo:false});
      const line=(to,color,width)=>{c.strokeStyle=color;c.lineWidth=width;c.lineJoin='round';c.beginPath();for (let i=0;i<=70;i++) {const v=to*i/70;if (i) c.lineTo(px(v),py(visibleShare(v)));else c.moveTo(px(v),py(1));}c.stroke();};
      line(maxYears,'#4e7a68',2.5);
      if (years) line(years,palette.minus,4);
      // The measured share as a target line.
      const target=py(find.share/100);
      c.setLineDash([5,5]);c.strokeStyle='#ffd9a0';c.lineWidth=1.8;c.beginPath();c.moveTo(x,target);c.lineTo(x+bw,target);c.stroke();c.setLineDash([]);
      label(c,`målt: ${find.share} %`,x+bw,target-13,{size:13.5,align:'right',color:'#ffd9a0'});
      const mx=px(years),my=py(visibleShare(years)),ok=found.has(find.id)&&share===find.share;
      if (years) {c.strokeStyle='#8fb7a6';c.lineWidth=1.2;c.setLineDash([3,4]);c.beginPath();c.moveTo(mx,my);c.lineTo(mx,y+bh);c.stroke();c.setLineDash([]);}
      glow(c,mx,my,34,ok?'#ffd9a0':palette.minus,.9);
      c.fillStyle='#fff';c.beginPath();c.arc(mx,my,9,0,7);c.fill();c.strokeStyle='#1c7a4a';c.lineWidth=3;c.stroke();
    }
  };
}};
