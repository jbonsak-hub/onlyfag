import {createStage,addPauseButton,glow,streak,label,clamp,lerp,smooth,seeded} from './nucleon-engine.js?v=20261230-em1';

const limit=100;
export const radonCellarHtml=`<style>
.rc-model .nk-stage{height:clamp(300px,52svh,410px)}
.rc-model{margin-top:22px}
.rc-read{display:flex;flex-wrap:wrap;align-items:center;gap:10px 22px;margin-top:12px}
.rc-read p.nk-status{flex:1 1 330px;min-height:3em}
@media(max-width:560px){.rc-read p.nk-status{flex-basis:100%;min-height:4.5em}}
</style>
<div class="model nk-model rc-model" id="rc-model" data-model-layout="custom" data-no-animation-controls>
  <div class="ry-head"><p>Få radonnivået i kjelleren under ${limit} Bq/m³.</p></div>
  <div class="nk-stage"><canvas id="rc-canvas" role="img" aria-label="En kjellerstue over berggrunn. Radongass siver inn gjennom sprekker i gulvet."></canvas></div>
  <div class="rc-read">
    <div class="nk-row"><button type="button" class="nk-toggle" data-rc="seal" aria-pressed="false">Tett sprekkene</button><button type="button" class="nk-toggle" data-rc="vent" aria-pressed="false">Luft ut</button></div>
    <p class="nk-status" role="status"></p>
  </div>
</div>`;
const texts={
  '':'Radium i berget blir til radon. Gassen siver inn gjennom sprekkene og hoper seg opp.',
  seal:'Lite ny radon kommer inn. Gassen som alt var i rommet, forsvinner etter hvert, fordi radon har kort halveringstid.',
  vent:'Frisk luft fører radonet ut. Men det siver stadig inn ny gass, så nivået stiger igjen når du slutter å lufte.',
  'seal vent':'Begge tiltakene virker sammen. Lite radon kommer inn, og det som kommer, luftes ut.'
};
export function mountRadonCellar(scope,api) {
  const canvas=scope.querySelector('canvas'),status=scope.querySelector('.nk-status'),buttons=[...scope.querySelectorAll('[data-rc]')];
  const on={seal:false,vent:false};
  let geo,level=420,gas=[],atoms=[],lungs=[],due=0;
  const target=()=>on.seal?(on.vent?16:62):on.vent?118:420;
  const cracks=[.24,.52,.8];
  function build(w,h) {
    const narrow=w<600,x=narrow?w*.05:w*.17,W=narrow?w*.72:w*.62,y=h*.1,H=h*.53,random=seeded(9);
    geo={w,h,narrow,x,y,W,H,floor:y+H};
    atoms=Array.from({length:narrow?16:34},()=>({x:random()*w,y:lerp(geo.floor+34,h-12,random()),wait:random()*9,flash:0}));
    if (narrow) atoms=atoms.filter(a=>Math.abs(a.x-w*.18)>44||a.y<h-40);
    gas=[];lungs=[];for (let i=0;i<wanted();i++) gas.push(fresh(true));
  }
  const wanted=()=>Math.round(level/420*(geo.narrow?38:78));
  function fresh(inside) {
    const {x,y,W,floor,h}=geo,cx=x+W*cracks[Math.floor(Math.random()*3)];
    return inside?{x:lerp(x+8,x+W-8,Math.random()),y:lerp(y+10,floor-8,Math.random()),a:Math.random()*6.3,in:true}:{x:cx+(Math.random()-.5)*8,y:floor+22,a:-1.57,in:false};
  }
  const head=()=>[geo.x+geo.W*.36,geo.floor-geo.H*.5];
  const stage=createStage(canvas,api,{
    resize:build,
    step(dt) {
      level+=(target()-level)*Math.min(1,dt/2.6);
      const {x,y,W,H,floor}=geo;
      due+=dt*(on.seal?.6:7);
      while (due>1) {due--;gas.push(fresh(false));}
      const inside=gas.filter(g=>g.in&&!g.out),extra=inside.length-wanted();
      if (extra>0&&Math.random()<dt*extra*1.6) {const g=inside[Math.floor(Math.random()*inside.length)];if (on.vent) g.out=true;else g.end=.45;}
      for (const g of gas) {
        if (g.end!==undefined) {g.end-=dt;continue;}
        g.a+=(Math.random()-.5)*dt*7;
        if (g.out) {const tx=x+W+30,ty=y+H*.24,d=Math.hypot(tx-g.x,ty-g.y);g.x+=(tx-g.x)/d*110*dt;g.y+=(ty-g.y)/d*110*dt;if (d<12) g.gone=true;}
        else {g.x+=Math.cos(g.a)*13*dt;g.y+=(g.in?Math.sin(g.a)*13:-34)*dt;}
        if (!g.in&&g.y<floor-8) g.in=true;
        if (g.in&&!g.out) {g.x=clamp(g.x,x+7,x+W-7);g.y=clamp(g.y,y+8,floor-6);}
      }
      gas=gas.filter(g=>!g.gone&&!(g.end<0));
      for (const a of atoms) {a.wait-=dt;a.flash=Math.max(0,a.flash-dt*1.4);if (a.wait<0) {a.wait=4+Math.random()*10;a.flash=1;a.angle=Math.random()*6.3;}}
      if (Math.random()<dt*level/170) lungs.push({side:Math.random()<.5?-1:1,dx:Math.random(),dy:Math.random(),age:0,a:Math.random()*6.3});
      for (const l of lungs) l.age+=dt;lungs=lungs.filter(l=>l.age<1);
    },
    draw(c,w,h) {
      const {x,y,W,H,floor,narrow}=geo,t=stage.time;
      const sky=c.createLinearGradient(0,0,0,y+H*.5);sky.addColorStop(0,'#33607c');sky.addColorStop(1,'#87a9b6');c.fillStyle=sky;c.fillRect(0,0,w,h);
      const soil=y+H*.36;
      const rock=c.createLinearGradient(0,soil,0,h);rock.addColorStop(0,'#64503f');rock.addColorStop(.3,'#4c4d59');rock.addColorStop(1,'#282b37');c.fillStyle=rock;c.fillRect(0,soil,w,h);
      c.fillStyle='#4f8a57';c.fillRect(0,soil-5,w,8);
      c.strokeStyle='#ffffff10';c.lineWidth=2;for (let i=0;i<9;i++) {const px=(i*.13+.03)*w,py=floor+30+(i*37%60);c.beginPath();c.moveTo(px,py);c.lineTo(px+w*.05,py+14);c.lineTo(px+w*.09,py+10);c.stroke();}
      // Radium in the rock. Each flash is a decay that forms one radon atom.
      for (const a of atoms) {
        glow(c,a.x,a.y,10,'#ffb04a',.6);c.fillStyle='#ffc56e';c.beginPath();c.arc(a.x,a.y,3,0,7);c.fill();
        if (a.flash>0) {glow(c,a.x,a.y,24*(1.4-a.flash),'#ffe9ab',a.flash);const d=26*(1-a.flash);streak(c,a.x,a.y,a.x+Math.cos(a.angle)*d,a.y+Math.sin(a.angle)*d,'#edab71',2.5,a.flash);}
      }
      // Room
      c.fillStyle='#98a1ad';c.fillRect(x-11,y-12,W+22,H+34);
      const wall=c.createLinearGradient(0,y,0,floor);wall.addColorStop(0,'#26303f');wall.addColorStop(1,'#31394a');c.fillStyle=wall;c.fillRect(x,y,W,H);
      c.fillStyle='#7d6246';c.fillRect(x,floor-4,W,6);
      cracks.forEach((v,i)=>{const cx=x+W*v;c.strokeStyle=on.seal?'#dfe5ea':'#10131a';c.lineWidth=on.seal?6:3;c.beginPath();c.moveTo(cx,floor);c.lineTo(cx+4,floor+7);c.lineTo(cx-4,floor+14);c.lineTo(cx+1,floor+23);c.stroke();});
      // Window
      const wx=x+W-3,wy=y+H*.12,wh=H*.24;
      c.fillStyle='#9cc4d3';c.fillRect(wx-2,wy,18,wh);c.strokeStyle='#fff';c.lineWidth=3;
      if (on.vent) {c.beginPath();c.moveTo(wx+16,wy);c.lineTo(wx+46,wy+13);c.lineTo(wx+46,wy+wh+13);c.lineTo(wx+16,wy+wh);c.closePath();c.fillStyle='#bfe0ea66';c.fill();c.stroke();for (let i=0;i<3;i++) {const u=(t*.5+i/3)%1;streak(c,wx-60+u*60,wy+wh*(.25+i*.25),wx-20+u*76,wy+wh*(.25+i*.25),'#d6f3ff',2.5,Math.sin(u*Math.PI)*.8);}}
      else c.strokeRect(wx-2,wy,18,wh);
      // Lamp, television and sofa with a person
      const k=H/215,lx=x+W*.72;
      c.fillStyle='#ffe6a6';c.beginPath();c.moveTo(lx-13*k,y+26*k);c.lineTo(lx+13*k,y+26*k);c.lineTo(lx+7*k,y+12*k);c.lineTo(lx-7*k,y+12*k);c.fill();c.fillStyle='#8c96a4';c.fillRect(lx-1,y,2,12*k);glow(c,lx,y+34*k,95*k,'#ffd98a',.5);
      c.fillStyle='#161b25';c.beginPath();c.roundRect(lx-6*k,floor-92*k,58*k,40*k,4);c.fill();c.fillStyle='#5b8fc4';c.globalAlpha=.8+.2*Math.sin(t*9)*Math.sin(t*3.1);c.fillRect(lx-2*k,floor-88*k,50*k,32*k);c.globalAlpha=1;c.fillStyle='#5a4634';c.fillRect(lx-12*k,floor-48*k,72*k,9*k);c.fillRect(lx-8*k,floor-39*k,6*k,37*k);c.fillRect(lx+50*k,floor-39*k,6*k,37*k);
      const [hx,hy]=head();
      c.save();c.translate(hx,hy);c.scale(k,k);
      c.fillStyle='#6d567f';c.beginPath();c.roundRect(-66,22,30,82,10);c.roundRect(-60,72,120,32,9);c.fill();
      c.fillStyle='#3d5fa0';c.beginPath();c.roundRect(-10,66,66,21,10);c.fill();c.beginPath();c.roundRect(37,68,18,40,8);c.fill();
      c.fillStyle='#d8dfe6';c.beginPath();c.roundRect(-25,14,46,62,15);c.fill();
      c.fillStyle='#e8b48c';c.beginPath();c.roundRect(-8,4,13,15,5);c.fill();c.beginPath();c.arc(0,-8,17,0,7);c.fill();c.fillStyle='#5a3a26';c.beginPath();c.arc(-2,-12,17.5,2.75,6.1);c.quadraticCurveTo(4,-16,-14,-2);c.fill();
      c.strokeStyle='#d8dfe6';c.lineWidth=11;c.lineCap='round';c.beginPath();c.moveTo(8,30);c.lineTo(20,52);c.lineTo(38,50);c.stroke();c.fillStyle='#e8b48c';c.beginPath();c.arc(42,49,6,0,7);c.fill();c.fillStyle='#20242e';c.beginPath();c.roundRect(40,41,14,10,3);c.fill();
      for (const side of [-1,1]) {c.fillStyle='#d98d96';c.beginPath();c.ellipse(-3+side*9,36,7.4,14,side*-.12,0,7);c.fill();}
      for (const l of lungs) {const px=-3+l.side*(5+l.dx*8),py=26+l.dy*20;glow(c,px,py,13,'#ffd46a',1-l.age);streak(c,px,py,px+Math.cos(l.a)*8,py+Math.sin(l.a)*8,'#fff0b0',2,1-l.age);}
      c.restore();
      for (const g of gas) {
        if (g.end!==undefined) {glow(c,g.x,g.y,20,'#ffe9ab',g.end*2);continue;}
        glow(c,g.x,g.y,8,'#5fe0a8',.75);c.fillStyle='#8ff2c4';c.beginPath();c.arc(g.x,g.y,2.7,0,7);c.fill();
      }
      // Meter
      const mx=narrow?w-34:w-56,my=h*.13,mh=h*.68,full=460,py=v=>my+mh*(1-clamp(v/full)),good=level<limit;
      c.fillStyle='#0c1b26e0';c.beginPath();c.roundRect(mx-(narrow?32:46),my-30,narrow?60:92,mh+48,12);c.fill();
      c.fillStyle='#24404f';c.beginPath();c.roundRect(mx-6,my,12,mh,6);c.fill();c.fillStyle=good?'#4fcf92':'#f08a4b';c.beginPath();c.roundRect(mx-6,py(level),12,my+mh-py(level),6);c.fill();
      c.fillStyle='#fff';c.fillRect(mx-11,py(limit)-1,22,2);label(c,limit,mx+(narrow?-17:26),py(limit),{size:narrow?11:12.5,halo:false,color:'#d5e4ea'});
      label(c,Math.round(level/5)*5,mx+(narrow?1:0),my-14,{size:narrow?14:18,weight:750,halo:false,color:good?'#8df0b9':'#ffbd92'});label(c,'Bq/m³',mx+1,my+mh+10,{size:narrow?10.5:12,halo:false,color:'#c7dae2'});
      const names=narrow?[['radon',x+W*.52+30,floor+34,'#a6f5cf'],['radium',w*.18,h-20,'#ffd28f']]:[['radongass',x+W*.52+46,floor+34,'#a6f5cf'],['radium i berget',w*.1,floor+36,'#ffd28f']];
      for (const [text,px,yy,color] of names) label(c,text,px,yy,{size:13.5,color});
    }
  });
  const pause=addPauseButton(stage,scope.querySelector('.ry-head'));
  const say=()=>{status.textContent=texts[Object.keys(on).filter(k=>on[k]).join(' ')];};
  scope.addEventListener('click',event=>{
    const b=event.target.closest('[data-rc]');if (!b) return;
    on[b.dataset.rc]=!on[b.dataset.rc];b.setAttribute('aria-pressed',String(on[b.dataset.rc]));say();
    if (stage.reduced&&stage.paused&&geo) {level=target();build(geo.w,geo.h);stage.wake();} else {pause.play();stage.wake();}
  });
  say();
  return ()=>stage.dispose();
}
