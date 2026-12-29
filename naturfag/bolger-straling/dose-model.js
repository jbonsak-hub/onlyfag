import {createStage,addPauseButton,backdrop,glow,streak,photon,drawBall,alphaParticle,label,clamp,lerp,seeded} from './nucleon-engine.js?v=20261229-ra2';

const kinds=[
  {key:'alpha',name:'Alfa',color:'#edab71'},
  {key:'beta',name:'Beta minus',color:'#c3a5ef'},
  {key:'gamma',name:'Gamma',color:'#75cbe7'}
];
const texts={
  inside:'Alle tre kildene sender ut like mye energi. Alfa avsetter alt i noen få celler rett ved kilden. Beta sprer energien over flere celler. De fleste gammafotonene forsvinner ut av vevet.',
  outside:'Alfa stanses i det ytterste, døde hudlaget og når ikke de levende cellene. Beta når litt inn. Gamma kan avsette energi dypt i kroppen.'
};
export const internalExposureHtml=`<style>
.dm-model .nk-stage{height:clamp(330px,50svh,400px)}
.dm-model .nk-row{margin:0 0 10px}
.dm-model .nk-row span{font-size:14px;font-weight:650;margin-right:2px}
.dm-model p.nk-status{margin-top:10px;min-height:4.5em}
.dm-model .model-note{margin:8px 0 0;font-size:12.5px}
.dm-model .nk-pause{position:static;margin-left:auto}
@media(max-width:480px){.dm-model .nk-toggle{padding:7px 10px;font-size:13px}}
</style>
<div class="model nk-model dm-model" id="ri-internal" data-model-layout="custom" data-no-animation-controls>
  <div class="nk-row" role="group" aria-label="Hvor er kilden?"><span>Kilden er</span>
    <button type="button" class="nk-toggle" data-place="inside" aria-pressed="true">inne i kroppen</button>
    <button type="button" class="nk-toggle" data-place="outside" aria-pressed="false">utenfor kroppen</button>
  </div>
  <div class="nk-stage"><canvas id="dm-canvas" role="img"></canvas></div>
  <p class="nk-status" id="dm-status" role="status"></p>
  <p class="model-note">Cellene er forstørret, og avstandene er forenklet. En lys celle har fått mye energi.</p>
</div>`;

export function mountDoseModel(scope,api) {
  const canvas=scope.querySelector('#dm-canvas'),status=scope.querySelector('#dm-status');
  const buttons=[...scope.querySelectorAll('[data-place]')];
  let place='inside',cells=[],columns=[],geo=null,flying=[],wait=0,spent=[0,0,0],given=[0,0,0],shown=[0,0,0];

  function build(w,h) {
    const gap=w<430?8:14,cw=(w-gap*4)/3,top=30,bottom=h-62,r=clamp(cw/15,6.5,11.5),random=seeded(17);
    const skin=top+(bottom-top)*.27,dead=r*1.5;
    geo={w,h,cw,top,bottom,r,skin,dead};
    columns=kinds.map((kind,i)=>{const x=gap+i*(cw+gap);return {x,cx:x+cw/2};});
    cells=columns.map(({x})=>{
      const list=[],from=place==='outside'?skin+dead:top,step=r*1.78;
      for (let row=0;from+r+row*step*.87<bottom-r*.6;row++) for (let col=0;x+r+col*step<x+cw-r*.2;col++) {
        const px=x+r+col*step+(row%2?step/2:0),py=from+r+row*step*.87;
        if (px>x+cw-r*.7) continue;
        list.push({x:px+(random()-.5)*r*.35,y:py+(random()-.5)*r*.35,r:r*(.88+random()*.12),n:[(random()-.5)*r*.4,(random()-.5)*r*.4],heat:0});
      }
      return list;
    });
  }
  const sourceY=()=>place==='inside'?lerp(geo.top,geo.bottom,.5):lerp(geo.top,geo.skin,.38);
  function reset() {flying=[];spent=[0,0,0];given=[0,0,0];shown=[0,0,0];for (const list of cells) for (const cell of list) cell.heat=0;}
  const add=p=>{flying.push(Object.assign(p,{at:0,done:0,k:1}));return p;};
  // A crooked path with energy handed over at each point along it.
  function track(x,y,angle,length,steps,turn,energy,random) {
    const points=[[x,y,0]];
    for (let i=0;i<steps;i++) {
      angle+=(random()-.5)*turn;
      const [px,py]=points.at(-1);
      points.push([px+Math.cos(angle)*length/steps,py+Math.sin(angle)*length/steps,energy/steps]);
    }
    return points;
  }
  function emit(i,random=Math.random) {
    const {cx,x}=columns[i],{cw,top,bottom,skin,dead,r}=geo,y=sourceY(),outside=place==='outside';
    const angle=outside?Math.PI/2+(random()-.5)*.9:random()*2*Math.PI;
    const reach=outside?(skin-y)/Math.sin(angle):r*.6,sx=cx+Math.cos(angle)*reach,sy=y+Math.sin(angle)*reach;
    const lead=outside?[[cx,y,0]]:[];
    if (kinds[i].key==='alpha') return {i,points:[...lead,...track(sx,sy,angle,outside?dead*.7:r*3,outside?2:4,.12,1,random)]};
    if (kinds[i].key==='beta') return {i,points:[...lead,...track(sx,sy,angle,r*(outside?8.5:10),12,1.15,1,random)]};
    // Gamma: most photons leave, some free an electron on their way.
    const far=2*(bottom-top),hit=random()<.34,d=hit?lerp(r*2,(outside?bottom-skin:Math.min(cw,bottom-top)/2)-r,random()):far;
    const end=[sx+Math.cos(angle)*d,sy+Math.sin(angle)*d];
    return {i,points:[[cx,y,0],[...end,0]],second:hit?track(...end,angle+(random()-.5)*1.4,r*4,6,.9,1,random):null};
  }
  function deposit(i,x,y,energy) {
    const {top,bottom,skin,dead}=geo,{x:left}=columns[i];
    if (x<left||x>left+geo.cw||y>bottom||y<(place==='outside'?skin+dead:top)) return;
    given[i]+=energy;
    let best=null,near=1e9;
    for (const cell of cells[i]) {const d=(cell.x-x)**2+(cell.y-y)**2;if (d<near) {near=d;best=cell;}}
    if (best) best.heat=Math.min(1.25,best.heat+energy*1.35);
  }
  function advance(p,distance) {
    p.at+=distance;
    while (p.k<p.points.length) {
      const [x0,y0]=p.points[p.k-1],[x1,y1,energy]=p.points[p.k],d=Math.hypot(x1-x0,y1-y0);
      if (p.at-p.done<d) break;
      p.done+=d;if (energy) deposit(p.i,x1,y1,energy);p.k++;
    }
    if (p.k>=p.points.length&&!p.finished) {
      p.finished=true;
      if (p.second) add({i:p.i,points:p.second,electron:true});
    }
  }
  const spot=p=>{
    if (p.k>=p.points.length) return p.points.at(-1);
    const [x0,y0]=p.points[p.k-1],[x1,y1]=p.points[p.k],u=clamp((p.at-p.done)/(Math.hypot(x1-x0,y1-y0)||1));
    return [lerp(x0,x1,u),lerp(y0,y1,u)];
  };
  // Still picture for visitors who have stopped the motion.
  function settle() {
    if (!geo) return;
    reset();
    const random=seeded(23);
    for (let n=0;n<9;n++) for (let i=0;i<3;i++) {
      spent[i]++;advance(add(emit(i,random)),1e5);
    }
    for (const p of flying) if (p.electron&&!p.finished) advance(p,1e5);
    shown=given.map((v,i)=>v/spent[i]);
  }
  const heatColor=v=>v<.5?`rgb(${lerp(52,214,v*2)},${lerp(86,140,v*2)},${lerp(102,58,v*2)})`:`rgb(${lerp(214,255,v*2-1)},${lerp(140,236,v*2-1)},${lerp(58,168,v*2-1)})`;
  function draw(c,w,h) {
    const {cw,top,bottom,r,skin,dead}=geo,t=stage.time,outside=place==='outside';
    backdrop(c,w,h);
    columns.forEach(({x,cx},i)=>{
      const {name,color,key}=kinds[i];
      label(c,name,cx,16,{size:14.5,weight:750,color});
      c.save();c.beginPath();c.roundRect(x,top,cw,bottom-top,8);c.clip();
      c.fillStyle=outside?'#0e2634':'#1a3341';c.fillRect(x,top,cw,bottom-top);
      if (outside) {c.fillStyle='#1a3341';c.fillRect(x,skin,cw,bottom-skin);}
      for (const cell of cells[i]) {
        const v=clamp(cell.heat);
        if (v>.25) glow(c,cell.x,cell.y,cell.r*(1.6+v*1.2),'#ffc04d',(v-.25)*.75);
        c.fillStyle=heatColor(v);c.beginPath();c.arc(cell.x,cell.y,cell.r*.93,0,7);c.fill();
        c.fillStyle=v>.45?'#7c4a12':'#1f3c4b';c.beginPath();c.arc(cell.x+cell.n[0],cell.y+cell.n[1],cell.r*.33,0,7);c.fill();
      }
      if (outside) {
        // Outer skin of dead, flat cells.
        for (let row=0;row<3;row++) for (let k=-1;k<cw/(r*2.4)+1;k++) {
          c.fillStyle=['#c79f83','#b98f73','#ab8166'][row];
          c.beginPath();c.ellipse(x+(k+(row%2)*.5)*r*2.4,skin+dead*(row+.5)/3,r*1.17,dead*.15,0,0,7);c.fill();
        }
      }
      for (const p of flying) if (p.i===i) {
        const [px,py]=spot(p),tone=p.electron||key==='beta'?kinds[1].color:color,fade=p.finished?clamp(1-(p.age||0)*1.1):1;
        c.save();c.globalAlpha=stage.paused?.85:fade*.85;c.strokeStyle=tone;c.lineWidth=key==='alpha'?2.6:1.5;c.lineJoin='round';c.beginPath();
        p.points.slice(0,p.k).forEach(([a,b],n)=>n?c.lineTo(a,b):c.moveTo(a,b));c.lineTo(px,py);
        if (key!=='gamma'||p.electron||stage.paused) c.stroke();
        c.restore();
        if (p.finished||stage.paused) continue;
        const [lx,ly]=p.points[p.k-1],angle=Math.atan2(py-ly,px-lx);
        if (p.electron) {glow(c,px,py,9,tone,.9);drawBall(c,'beta',px,py,3);}
        else if (key==='alpha') alphaParticle(c,px,py,r*.32,t*4);
        else if (key==='beta') {glow(c,px,py,11,tone,.8);drawBall(c,'beta',px,py,r*.34);}
        else photon(c,px,py,angle,r*1.25,tone,1,t*15);
      }
      const y=sourceY(),pulse=stage.paused?1:1+.08*Math.sin(t*6);
      glow(c,cx,y,r*3.2*pulse,'#ffe08a',.75);
      const g=c.createRadialGradient(cx-r*.25,y-r*.3,1,cx,y,r*.95);g.addColorStop(0,'#fffbe6');g.addColorStop(1,'#d9962c');
      c.fillStyle=g;c.beginPath();c.arc(cx,y,r*.95,0,7);c.fill();
      c.restore();
      if (outside&&i===0&&cw>120) label(c,'dødt hudlag',x+8,skin-10,{size:12,align:'left',color:'#e3c3ac'});
      // How much of the emitted energy the living cells have received.
      const v=clamp(shown[i]),by=h-40;
      c.fillStyle='#22404f';c.beginPath();c.roundRect(x,by,cw,9,4.5);c.fill();
      if (v>.01) {c.fillStyle='#ffc04d';c.beginPath();c.roundRect(x,by,Math.max(9,cw*v),9,4.5);c.fill();}
    });
    label(c,outside?'energi avsatt i levende celler':'energi avsatt i vevet',columns[0].x,h-15,{size:12.5,align:'left',color:'#c7dae2',halo:false});
  }
  const stage=createStage(canvas,api,{
    resize(w,h) {build(w,h);reset();if (stage.paused) settle();},
    step(dt) {
      if (!geo) return;
      wait-=dt;
      if (wait<=0) {wait=.42;for (let i=0;i<3;i++) {add(emit(i));spent[i]++;}}
      const v=geo.r*19*dt;
      for (const p of [...flying]) {
        if (p.finished) p.age=(p.age||0)+dt;
        else advance(p,kinds[p.i].key==='gamma'&&!p.electron?v*1.7:kinds[p.i].key==='alpha'?v*.62:v);
      }
      flying=flying.filter(p=>!(p.age>.95)&&!(p.at>geo.h*3));
      for (const list of cells) for (const cell of list) cell.heat*=Math.exp(-dt*.16);
      const target=given.map((g,i)=>spent[i]?g/Math.max(1,spent[i]-(kinds[i].key==='gamma'?1.2:.6)):0);
      shown=shown.map((s,i)=>s+(Math.min(1,target[i])-s)*Math.min(1,dt*2.5));
    },
    draw(c,w,h) {if (geo) draw(c,w,h);}
  });
  addPauseButton(stage,scope.querySelector('.nk-row'));
  function choose(next) {
    place=next;
    buttons.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.place===place)));
    status.textContent=texts[place];
    canvas.setAttribute('aria-label',`Tre utsnitt av vev med samme strålekilde ${place==='inside'?'inne i':'utenfor'} kroppen: alfa, beta minus og gamma. ${texts[place]}`);
    if (geo) {build(geo.w,geo.h);reset();}
    if (stage.paused) settle();
    stage.wake();
  }
  buttons.forEach(b=>b.addEventListener('click',()=>choose(b.dataset.place)));
  choose(place);
  return ()=>stage.dispose();
}
