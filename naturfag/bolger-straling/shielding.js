import {createStage,addPauseButton,stageStyles,backdrop,glow,streak,photon,drawBall,alphaParticle,label,clamp,lerp,smooth,seeded} from './nucleon-engine.js?v=20261230-bf1';

const lanes=[
  {key:'alpha',name:'Alfa',symbol:'α',color:'#edab71'},
  {key:'beta',name:'Beta minus',symbol:'β⁻',color:'#c3a5ef'},
  {key:'gamma',name:'Gamma',symbol:'γ',color:'#75cbe7'}
];
const goals=[
  {id:'paper',text:'Stans alfa, men slipp gjennom beta',met:share=>share.alpha===0&&share.beta===1},
  {id:'beta',text:'Stans både alfa og beta',met:share=>share.alpha===0&&share.beta===0},
  {id:'gamma',text:'Slipp gjennom under 10 % av gamma',met:share=>share.gamma<.1}
];
export const shieldingHtml=`${stageStyles}<style>
.sh-model .nk-stage{height:clamp(330px,52svh,430px)}
.sh-controls{display:flex;flex-wrap:wrap;align-items:center;gap:10px 18px;margin-top:12px}
.sh-thickness{display:grid;grid-template-columns:auto minmax(120px,220px);align-items:center;gap:2px 12px;font-size:14px;font-weight:650}
.sh-thickness input{width:100%;margin:0;accent-color:var(--green)}
.sh-thickness[hidden]{display:none}
.sh-below{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:10px 30px;margin-top:12px;align-items:start}
.sh-model .sh-goals{display:grid;gap:5px;margin:0;padding:0;list-style:none;font-size:14px}
.sh-goals li{display:grid;grid-template-columns:20px auto;gap:8px;align-items:center;margin:0}
.sh-goals i{display:grid;place-items:center;width:18px;height:18px;border:2px solid var(--orange);border-radius:50%;font:800 11px/1 sans-serif;color:var(--surface)}
.sh-goals [data-done]{color:var(--green);font-weight:650}
.sh-goals [data-done] i{border-color:var(--green);background:var(--green)}
.sh-goals [data-done] i::before{content:"✓"}
.sh-model .model-note{margin:12px 0 0;font-size:12.5px}
@media(max-width:700px){.sh-below{grid-template-columns:minmax(0,1fr)}.sh-model .nk-stage{height:350px}.sh-model .nk-pause{top:auto;right:auto;bottom:8px;left:8px}}
</style>
<div class="model nk-model sh-model" id="ri-shielding" data-model-layout="custom" data-no-animation-controls>
  <div class="nk-stage"><canvas id="sh-canvas" role="img"></canvas></div>
  <div class="sh-controls">
    <div class="nk-row" role="group" aria-label="Sett inn skjerming">
      <button type="button" class="nk-toggle" data-shield="paper" aria-pressed="false">Papir</button>
      <button type="button" class="nk-toggle" data-shield="aluminium" aria-pressed="false">Aluminium</button>
      <button type="button" class="nk-toggle" data-shield="lead" aria-pressed="false">Bly</button>
    </div>
    <label class="sh-thickness" hidden><span>Tykkelse: <output id="sh-thickness-out"></output></span><input type="range" id="sh-thickness" min="0.5" max="6" step="0.5" value="1"></label>
  </div>
  <div class="sh-below">
    <p class="nk-status" id="sh-status" role="status"></p>
    <ul class="sh-goals" aria-label="Mål">${goals.map(({id,text})=>`<li data-goal="${id}"><i></i><span>${text}</span></li>`).join('')}</ul>
  </div>
  <p class="model-note">Avstandene er ikke i riktig målestokk. Hvor mye stråling som slipper gjennom, avhenger av strålingens energi og skjermens materiale og tykkelse.</p>
</div>`;

// A person seen from the side, facing the sources. Box of 170 x 400 units.
const bodyShape='M96 10C62 9 46 32 47 60C46 68 38 78 35 86C34 90 40 92 44 93L43 101L46 106L44 114C44 126 56 132 72 129C74 138 74 146 72 152C52 164 37 186 33 218C29 254 37 290 39 322C40 352 35 380 34 404L152 404C158 356 163 306 161 256C160 206 154 172 126 154C122 144 122 132 124 120C140 102 147 72 139 44C131 20 116 11 96 10Z';
const number=value=>value.toLocaleString('nb-NO',{maximumFractionDigits:1});

export function mountShielding(scope,api) {
  const q=id=>scope.querySelector('#'+id),canvas=q('sh-canvas'),slider=q('sh-thickness');
  const buttons=[...scope.querySelectorAll('[data-shield]')];
  const shields={paper:{on:false,shown:0},aluminium:{on:false,shown:0},lead:{on:false,shown:0}};
  const body=new Path2D(bodyShape);
  let cm=1,thick=1,geo=null,flying=[],marks=[],waits=[0,.05,.1],still=[],share={alpha:1,beta:1,gamma:1};
  // In this example one centimetre of lead stops half of the gamma photons.
  const through=()=>({
    alpha:shields.paper.on||shields.aluminium.on||shields.lead.on?0:1,
    beta:shields.aluminium.on||shields.lead.on?0:1,
    gamma:(shields.aluminium.on?.93:1)*(shields.lead.on?2**-cm:1)
  });
  function geometry(w,h) {
    const narrow=w<560,scale=h/400,left=w-(narrow?108:185)*scale-(narrow?0:w*.035);
    const slots={paper:lerp(w*.13,left,narrow?.27:.24),aluminium:lerp(w*.13,left,narrow?.44:.41),lead:lerp(w*.13,left,narrow?.66:.62)};
    const y=[.21,.5,.79].map(v=>v*h),top=h-400*scale;
    const c=document.createElement('canvas').getContext('2d');
    const skin=v=>{for (let x=0;x<170;x+=1) if (c.isPointInPath(body,x,(v-top)/scale)) return left+x*scale;return left+60*scale;};
    const back=v=>{for (let x=170;x>0;x-=1) if (c.isPointInPath(body,x,(v-top)/scale)) return left+x*scale;return w;};
    return {w,h,narrow,scale,left,top,slots,y,source:narrow?26:w*.075,skin,back,unit:h/400};
  }
  const width=key=>({paper:3,aluminium:9*geo.unit,lead:Math.max(4,thick*8.5*geo.unit)*(geo.narrow?.75:1)}[key]);
  // Decides where one particle ends. Chance is part of the model for gamma.
  function launch(lane,random=Math.random) {
    const key=lanes[lane].key,spread=(random()*2-1),y0=geo.y[lane],y1=y0+spread*geo.h*.088;
    const skin=geo.skin(y1),end=key==='alpha'?{x:skin+2,place:'skin'}:key==='beta'?{x:skin+(12+random()*22)*geo.scale,place:'body'}:
      random()<.62?{x:lerp(skin,geo.back(y1),random()),place:'body'}:{x:geo.w+30,place:'out'};
    let stop=end;
    for (const [name,part] of Object.entries(shields).reverse()) {
      if (!part.on) continue;
      const x=geo.slots[name]-width(name)/2,d=width(name);
      if (key==='alpha') stop={x:x+1,place:'shield'};
      else if (key==='beta'&&name!=='paper') stop={x:x+d*(.25+random()*.6),place:'shield'};
      else if (key==='gamma'&&name!=='paper') {
        const pass=name==='lead'?2**-cm:.93,r=random();
        if (r>pass) stop={x:x+d*clamp(Math.log(r)/Math.log(pass)),place:'shield'};
      }
    }
    return {lane,key,y0,y1,x:geo.source,phase:random()*6.3,stop,seed:random()*6.3};
  }
  // The rays spread a little on the way from the source.
  const height=(p,x)=>lerp(p.y0,p.y1,clamp((x-geo.source)/(geo.left-geo.source)))+(p.key==='beta'&&p.stop.place==='body'&&x>geo.skin(p.y1)?Math.sin((x-geo.skin(p.y1))*.42+p.seed)*4*geo.scale:0);
  function update() {
    share=through();
    thick=stage.paused?cm:thick;
    q('sh-thickness-out').textContent=`${number(cm)} cm`;
    slider.parentElement.hidden=!shields.lead.on;
    for (const b of buttons) b.setAttribute('aria-pressed',String(shields[b.dataset.shield].on));
    const percent=Math.round(share.gamma*100),any=Object.values(shields).some(s=>s.on);
    const text=!any?'Alfa stanses helt ytterst i huden. Beta trenger litt inn i kroppen. Mange gammafotoner går rett gjennom.':
      [share.beta?'Et tynt papirark er nok til å stanse alfa. Beta og gamma går rett gjennom.':shields.lead.on?'Bly stanser alfa og beta.':'Noen millimeter aluminium stanser beta også. Gammafotonene har ingen ladning, og nesten alle slipper gjennom.',
      shields.lead.on?`Bly har svært mange elektroner tett sammen, så det stopper gamma godt. Her halverer hver centimeter antallet fotoner. Nå slipper ${percent}\u00a0% gjennom.`:''].join(' ');
    q('sh-status').textContent=text;
    canvas.setAttribute('aria-label',`Tre kilder sender stråling mot en person. Gjennom skjermingen slipper ${share.alpha*100} % av alfastrålingen, ${share.beta*100} % av betastrålingen og ${percent} % av gammastrålingen.`);
    for (const {id,text,met} of goals) if (met(share)) {
      const goal=scope.querySelector(`[data-goal=${id}]`);goal.setAttribute('data-done','');goal.setAttribute('aria-label',text+'. Klart.');
    }
    if (stage.paused) {settle();stage.paint();}
    stage.wake();
  }
  // Still picture: complete tracks from a fixed selection of particles.
  function settle() {
    if (!geo) return;
    for (const s of Object.values(shields)) s.shown=s.on?1:0;
    thick=cm;
    const random=seeded(5);still=[];
    lanes.forEach((_,lane)=>{for (let i=0;i<13;i++) still.push(launch(lane,random));});
  }
  function particle(c,p,x,y,angle,t) {
    const u=geo.unit,color=lanes[p.lane].color;
    if (p.key==='alpha') {glow(c,x,y,15*u,color,.5);alphaParticle(c,x,y,4.6*u,p.phase);}
    else if (p.key==='beta') {glow(c,x,y,13*u,color,.75);drawBall(c,'beta',x,y,4.6*u);}
    else photon(c,x,y,angle,15*u,color,1,t*15+p.phase);
  }
  function slab(c,name,front) {
    const part=shields[name],u=part.shown,d=width(name),x=geo.slots[name],y0=geo.h*.045,y1=geo.h*.88,rise=(1-u)*-geo.h*.12;
    if (!front&&u<.98) {
      c.save();c.globalAlpha=(1-u)*.9;c.setLineDash([4,6]);c.strokeStyle='#3e5f71';c.lineWidth=1.3;c.beginPath();c.moveTo(x,y0);c.lineTo(x,y1);c.stroke();c.restore();
    }
    if (u<=.01) return;
    c.save();c.globalAlpha=u*(front?.5:1);c.translate(0,rise);
    const g=c.createLinearGradient(x-d/2,0,x+d/2,0);
    const [a,b,e]={paper:['#fffdf4','#f1ecd8','#cfc8ad'],aluminium:['#e4edf2','#aebdc7','#74858f'],lead:['#8893a0','#59636f','#343c46']}[name];
    g.addColorStop(0,a);g.addColorStop(.45,b);g.addColorStop(1,e);
    c.fillStyle=g;c.beginPath();c.roundRect(x-d/2,y0,d,y1-y0,Math.min(3,d/3));c.fill();
    c.restore();
  }
  const stage=createStage(canvas,api,{
    resize(w,h) {geo=geometry(w,h);flying=[];marks=[];if (stage.paused) settle();},
    step(dt) {
      if (!geo) return;
      for (const s of Object.values(shields)) s.shown+=((s.on?1:0)-s.shown)*Math.min(1,dt*9);
      thick+=(cm-thick)*Math.min(1,dt*9);
      lanes.forEach((_,i)=>{waits[i]-=dt;if (waits[i]<=0) {waits[i]=.12+Math.random()*.1;flying.push(launch(i));}});
      const speed=geo.w*.36*dt;
      for (const p of flying) {
        p.x+=speed;
        if (p.x>=p.stop.x) {p.gone=true;if (p.stop.place!=='out') marks.push({x:p.stop.x,y:height(p,p.stop.x),lane:p.lane,place:p.stop.place,life:1});}
      }
      flying=flying.filter(p=>!p.gone);
      for (const m of marks) m.life-=dt*(m.place==='shield'?1.5:.5);
      marks=marks.filter(m=>m.life>0).slice(-260);
    },
    draw(c,w,h) {
      const t=stage.time,{source,left,top,scale,unit,y}=geo;
      backdrop(c,w,h);
      // The body, with the skin as a bright edge.
      c.save();c.translate(left,top);c.scale(scale,scale);
      const g=c.createLinearGradient(30,0,165,0);g.addColorStop(0,'#4b7180');g.addColorStop(.35,'#2c4e5e');g.addColorStop(1,'#1d3848');
      c.fillStyle=g;c.fill(body);c.strokeStyle='#e7b596';c.lineWidth=3;c.stroke(body);c.restore();
      for (const name of Object.keys(shields)) slab(c,name,false);
      const drawTrack=(p,x0,x1,alpha)=>{
        c.save();c.globalAlpha=alpha;c.strokeStyle=lanes[p.lane].color;c.lineWidth=1.6*unit;c.beginPath();
        for (let i=0;i<=24;i++) {const x=lerp(x0,x1,i/24);if (i) c.lineTo(x,height(p,x));else c.moveTo(x,height(p,x));}
        c.stroke();c.restore();
      };
      if (stage.paused&&still.length) for (const p of still) {
        drawTrack(p,source,Math.min(w,p.stop.x),.6);
        if (p.stop.place!=='out') {glow(c,p.stop.x,height(p,p.stop.x),13*unit,lanes[p.lane].color,.9);c.fillStyle='#fff';c.beginPath();c.arc(p.stop.x,height(p,p.stop.x),2.2*unit,0,7);c.fill();}
      }
      else {
        for (const m of marks) {
          const color=lanes[m.lane].color;
          glow(c,m.x,m.y,(m.place==='shield'?20:12)*unit*(1.25-m.life*.25),color,m.life*(m.place==='shield'?.9:.75));
          if (m.place!=='shield') {c.save();c.globalAlpha=m.life;c.fillStyle='#fff3d6';c.beginPath();c.arc(m.x,m.y,1.9*unit,0,7);c.fill();c.restore();}
        }
        for (const p of flying) {
          const back=Math.max(source,p.x-w*.055),yNow=height(p,p.x);
          streak(c,back,height(p,back),p.x,yNow,lanes[p.lane].color,2.6*unit,.7);
          particle(c,p,p.x,yNow,Math.atan2(p.y1-p.y0,left-source),t);
        }
      }
      for (const name of Object.keys(shields)) slab(c,name,true);
      const size=clamp(13.5*unit,12,15);
      for (const [name,text] of [['paper','papir'],['aluminium','aluminium'],['lead',shields.lead.on?`bly ${number(cm)} cm`:'bly']]) {
        label(c,text,geo.slots[name],h*(geo.narrow&&name==='aluminium'?.965:.925),{size:geo.narrow?11.5:size,color:shields[name].on?'#eef6f8':'#6f8c9b',halo:false});
      }
      lanes.forEach(({name,symbol,color,key},i)=>{
        const r=(geo.narrow?19:25)*unit,pulse=stage.paused?1:1+.06*Math.sin(t*7+i*2);
        glow(c,source,y[i],r*2.3*pulse,color,.8);
        const ball=c.createRadialGradient(source-r*.3,y[i]-r*.35,r*.1,source,y[i],r);ball.addColorStop(0,'#fff');ball.addColorStop(.3,color);ball.addColorStop(1,'#2b3440');
        c.fillStyle=ball;c.beginPath();c.arc(source,y[i],r,0,7);c.fill();
        label(c,symbol,source,y[i]+1,{size:r*.95,weight:800,color:'#141d26',halo:false});
        if (!geo.narrow) label(c,name,source,y[i]+r+14*unit,{size,color});
        // Share that has passed all the shields.
        const value=Math.round(share[key]*100),x=lerp(geo.slots.lead,geo.skin(y[i]),geo.narrow?.62:.55);
        label(c,`${value} %`,x,y[i]-h*.125,{size:clamp(21*unit,15,24),weight:750,color:value?color:'#7f98a5'});
        if (!geo.narrow) label(c,'slipper gjennom',x,y[i]-h*.125+18*unit,{size:12,color:'#a9c0cb'});
      });
    }
  });
  addPauseButton(stage,canvas.parentElement);
  buttons.forEach(b=>b.addEventListener('click',()=>{shields[b.dataset.shield].on=!shields[b.dataset.shield].on;update();}));
  slider.addEventListener('input',()=>{cm=Number(slider.value);update();});
  // The shields can also be tapped in the figure.
  canvas.addEventListener('click',event=>{
    const r=canvas.getBoundingClientRect(),x=event.clientX-r.left;
    const [name,d]=Object.entries(geo.slots).map(([key,v])=>[key,Math.abs(v-x)]).sort((a,b)=>a[1]-b[1])[0];
    if (d<34) {shields[name].on=!shields[name].on;update();}
  });
  update();
  return ()=>stage.dispose();
}
