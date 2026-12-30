import {createStage,addPauseButton,glow,streak,photon,label,clamp,lerp,smooth,seeded} from './nucleon-engine.js?v=20261230-bs1';
import {rays} from './rays.js?v=20261230-bs1';

// A landscape of 1000 x 440 units. The counter can be moved anywhere in it.
const places={
  living:{name:'Stua',at:[492,262],text:'I stua kommer strålingen fra verdensrommet, fra bakken og fra byggematerialene rundt deg.'},
  cellar:{name:'Kjelleren',at:[506,340],text:'Radongass fra grunnen har samlet seg i kjelleren. Her inne gir den mest stråling av alt.'},
  mountain:{name:'Fjellet',at:[192,112],text:'Granitt inneholder ofte mer uran enn andre bergarter. Derfor gir berget mer stråling her enn nede ved huset.'},
  boat:{name:'Båten',at:[868,282],text:'Vannet stopper nesten all stråling fra bakken. Bare strålingen fra verdensrommet er igjen.'},
  plane:{name:'Flyet',at:[742,66],text:'Så høyt oppe er det lite luft igjen over deg. Nesten all strålingen kommer fra verdensrommet.'}
};
const ground=290,ridge=[[0,205],[52,176],[96,188],[150,146],[192,124],[238,158],[276,176],[330,250],[372,ground]];
const surface=x=>{for (let i=1;i<ridge.length;i++) if (x<=ridge[i][0]) {const [a,b]=ridge[i-1],[c,d]=ridge[i];return lerp(b,d,(x-a)/(c-a));}return ground;};
const inCellar=(x,y)=>x>424&&x<616&&y>ground&&y<384,inHouse=(x,y)=>x>424&&x<616&&y>205&&y<=ground;
// Example counts per minute from each source at one point.
function counts(x,y) {
  const water=x>712,height=surface(x)-y;
  const space=y<110?20*Math.exp((110-y)/48*3.2):height<0?8:12+8*clamp((ground-y)/180);
  const rock=water?1:height<0?(x<372?40:22):(x<372?38:14)*Math.exp(-Math.max(0,height-30)/45);
  return {space,ground:rock+(inHouse(x,y)?7:0),radon:inCellar(x,y)?46:inHouse(x,y)?4:0};
}
export const countsAt=key=>counts(...places[key].at);
export const backgroundHtml=`<style>
.bg-model .nk-stage{height:clamp(320px,56svh,450px)}
.bg-model canvas{cursor:grab}
.bg-model .nk-toggle{border-radius:22px}
.bg-read{display:grid;grid-template-columns:auto minmax(200px,1.05fr) minmax(240px,1fr);align-items:center;gap:10px clamp(18px,3vw,38px);margin-top:13px}
.bg-count{display:grid;justify-items:center;min-width:104px;line-height:1.15}
.bg-count b{font-size:34px;letter-spacing:-1px;font-variant-numeric:tabular-nums}
.bg-count small{font-size:12px;color:var(--muted);font-weight:600}
.bg-bars{display:grid;grid-template-columns:auto minmax(0,1fr);gap:5px 11px;align-items:center;font-size:13px;font-weight:600;margin:0}
.bg-bars dt{margin:0}.bg-bars dd{margin:0;height:12px;border-radius:6px;background:var(--line);overflow:hidden}
.bg-bars i{display:block;height:100%;width:0;border-radius:6px;background:var(--bar);transition:width .3s}
@media(max-width:760px){.bg-read{grid-template-columns:auto minmax(0,1fr);gap:10px 16px}.bg-read p.nk-status{grid-column:1/-1;min-height:3em}.bg-count{min-width:92px}.bg-model .nk-toggle{padding:7px 12px;font-size:13px}}
</style>
<div class="model nk-model bg-model" id="bg-model" data-model-layout="custom" data-no-animation-controls>
  <div class="ry-head"><div class="nk-row" role="group" aria-label="Flytt geigertelleren">${Object.entries(places).map(([key,{name}])=>`<button type="button" class="nk-toggle" data-bg-place="${key}">${name}</button>`).join('')}<button type="button" class="nk-toggle" id="bg-sound" aria-pressed="false">Lyd</button></div></div>
  <div class="nk-stage"><canvas id="bg-canvas" role="img" aria-label="Et landskap med fjell, hus med kjeller, vann og et fly. En geigerteller kan flyttes rundt."></canvas></div>
  <div class="bg-read">
    <div class="bg-count"><b></b><small>tellinger per minutt</small></div>
    <dl class="bg-bars">${[['space','Verdensrommet','#8f7ce6'],['ground','Grunn og bygninger','#d98b3a'],['radon','Radon i lufta','#2f9e76']].map(([key,name,color])=>`<dt>${name}</dt><dd><i data-bg-bar="${key}" style="--bar:${color}"></i></dd>`).join('')}</dl>
    <p class="nk-status" role="status"></p>
  </div>
</div>`;

export function mountBackground(scope,api) {
  const canvas=scope.querySelector('canvas'),number=scope.querySelector('.bg-count b'),status=scope.querySelector('.nk-status'),sound=scope.querySelector('#bg-sound');
  const buttons=[...scope.querySelectorAll('[data-bg-place]')],bars=[...scope.querySelectorAll('[data-bg-bar]')];
  let geo,at=[...places.living.at],goal=[...at],cam=0,zone='',falling=[],rising=[],gas=[],specks=[],stars=[],flash=0,next=.5,grip=null,audio=null,painted=null;
  const random=seeded(5);
  for (let i=0;i<90;i++) stars.push([random()*1500-250,random()**2*180,random()]);
  for (let i=0;i<70;i++) {const x=random()*706,y=surface(x)+12+random()*(436-surface(x)-12);if (!inCellar(x,y)) specks.push([x,y,random()]);}
  for (let i=0;i<34;i++) gas.push({x:436+random()*168,y:302+random()*74,a:random()*6,life:random()*9});
  const total=v=>v.space+v.ground+v.radon;
  // The still landscape is painted once.
  function paint() {
    const {w,h,s,side}=geo,W=1000+2*side,dpr=canvas.width/w;
    painted=document.createElement('canvas');painted.width=Math.ceil(W*s*dpr);painted.height=h*dpr;
    const c=painted.getContext('2d');c.scale(dpr*s,dpr*s);c.translate(side,0);
    const sky=c.createLinearGradient(0,0,0,ground);sky.addColorStop(0,'#050b1d');sky.addColorStop(.35,'#10264a');sky.addColorStop(.8,'#3c6484');sky.addColorStop(1,'#7f9fae');
    c.fillStyle=sky;c.fillRect(-side,0,W,440);
    for (const [x,y,v] of stars) {c.fillStyle=`rgba(230,240,255,${(.25+v*.7)*(1-y/190)})`;c.beginPath();c.arc(x,y,.6+v*1.1,0,7);c.fill();}
    // Distant hills
    c.fillStyle='#2f5368';c.beginPath();c.moveTo(280,ground);for (let x=280;x<=1000+side;x+=20) c.lineTo(x,250-18*Math.sin(x*.013)-9*Math.sin(x*.037+1));c.lineTo(1000+side,ground);c.fill();
    const rock=c.createLinearGradient(0,120,0,440);rock.addColorStop(0,'#7b7f88');rock.addColorStop(.45,'#565b67');rock.addColorStop(1,'#2d313d');
    c.fillStyle=rock;c.beginPath();c.moveTo(-side,440);c.lineTo(-side,232);ridge.forEach(([x,y])=>c.lineTo(x,y));c.lineTo(712,ground);c.lineTo(712,440);c.fill();
    c.strokeStyle='#ffffff14';c.lineWidth=2;for (const [x,y,l] of [[60,200,70],[150,170,90],[215,170,60],[120,250,120],[260,330,90],[640,350,60],[350,400,110],[660,405,40]]) {c.beginPath();c.moveTo(x,y);c.lineTo(x+l*.55,y+l*.42);c.lineTo(x+l,y+l*.5);c.stroke();}
    c.fillStyle='#e7eef2';c.beginPath();c.moveTo(150,146);c.lineTo(192,124);c.lineTo(238,158);c.lineTo(218,156);c.lineTo(204,143);c.lineTo(190,152);c.lineTo(174,144);c.lineTo(160,154);c.fill();
    // Grass and soil
    c.fillStyle='#6b4f3a';c.fillRect(372,ground,340,15);c.fillStyle='#4f8a57';c.beginPath();c.roundRect(362,ground-5,354,9,4);c.fill();
    // Lake
    const lake=c.createLinearGradient(0,ground,0,440);lake.addColorStop(0,'#3f8fb0');lake.addColorStop(.3,'#1f6388');lake.addColorStop(1,'#0c2f4b');
    c.fillStyle=lake;c.fillRect(712,ground+6,288+side,150);c.fillStyle='#2d313d';c.beginPath();c.moveTo(712,ground);c.quadraticCurveTo(722,400,800,440);c.lineTo(712,440);c.fill();
    // House with a cellar
    c.fillStyle='#8b93a0';c.fillRect(416,ground-2,208,96);c.fillStyle='#23262f';c.fillRect(426,ground+6,188,78);
    c.fillStyle='#c65f45';c.fillRect(424,204,192,86);c.fillStyle='#f3e3c4';c.fillRect(433,212,174,76);
    c.fillStyle='#34303b';c.beginPath();c.moveTo(408,208);c.lineTo(520,148);c.lineTo(632,208);c.fill();c.fillStyle='#4a4553';c.beginPath();c.moveTo(424,206);c.lineTo(520,154);c.lineTo(616,206);c.fill();
    c.fillStyle='#8a4736';c.fillRect(574,158,16,32);
    c.fillStyle='#8fb6c8';c.fillRect(566,226,30,26);c.strokeStyle='#fff';c.lineWidth=2.5;c.strokeRect(566,226,30,26);c.beginPath();c.moveTo(581,226);c.lineTo(581,252);c.stroke();
    c.fillStyle='#7d5a86';c.beginPath();c.roundRect(524,262,46,16,5);c.roundRect(524,250,46,14,5);c.fill();c.fillRect(527,277,5,9);c.fillRect(562,277,5,9);
    c.fillStyle='#8b6a48';c.fillRect(433,285,174,5);
    c.fillStyle='#3c4250';c.fillRect(556,330,48,52);c.fillStyle='#596175';for (let i=0;i<3;i++) c.fillRect(560,335+i*16,40,3);for (const [x,y,k] of [[564,326,'#c98a4a'],[578,344,'#7aa66f'],[566,360,'#b65b50'],[584,360,'#6f8fc0']]) {c.fillStyle=k;c.fillRect(x,y,11,11);}
    c.strokeStyle='#11141b';c.lineWidth=2.4;for (const x of [470,538]) {c.beginPath();c.moveTo(x,382);c.lineTo(x+4,390);c.lineTo(x-3,398);c.lineTo(x+3,408);c.stroke();}
    // Boat
    c.fillStyle='#e9eef0';c.beginPath();c.moveTo(806,290);c.lineTo(930,290);c.lineTo(908,314);c.lineTo(824,314);c.fill();c.fillStyle='#b6463d';c.fillRect(812,290,112,6);c.fillStyle='#d9e2e6';c.beginPath();c.roundRect(890,268,24,22,3);c.fill();c.fillStyle='#6fa6bf';c.fillRect(894,272,16,9);
    for (const y of [322,345,372]) {c.strokeStyle='#ffffff18';c.lineWidth=2;c.beginPath();for (let x=740;x<1000+side;x+=6) {const yy=y+2*Math.sin(x*.12+y);if (x===740) c.moveTo(x,yy);else c.lineTo(x,yy);}c.stroke();}
    // Plane
    c.save();c.translate(760,76);c.rotate(-.05);
    c.fillStyle='#c3d0d8';c.beginPath();c.moveTo(-88,-10);c.lineTo(-108,-44);c.lineTo(-88,-44);c.lineTo(-58,-12);c.fill();
    c.fillStyle='#eef3f5';c.beginPath();c.moveTo(-96,-8);c.quadraticCurveTo(-70,-19,-20,-19);c.lineTo(60,-19);c.quadraticCurveTo(96,-17,104,0);c.quadraticCurveTo(92,15,50,15);c.lineTo(-30,15);c.quadraticCurveTo(-72,10,-96,-8);c.fill();
    c.fillStyle='#2c5777';for (let i=0;i<11;i++) c.fillRect(-52+i*11,-9,6,6);c.beginPath();c.moveTo(74,-11);c.lineTo(90,-8);c.lineTo(92,-2);c.lineTo(74,-3);c.fill();
    c.fillStyle='#a5b5bf';c.beginPath();c.moveTo(18,5);c.lineTo(-34,46);c.lineTo(-14,46);c.lineTo(52,6);c.fill();c.fillStyle='#8496a2';c.beginPath();c.roundRect(-4,18,30,11,5);c.fill();
    c.restore();
  }
  function describe() {
    const v=counts(...at),sum=total(v);
    number.textContent=Math.round(sum);
    for (const bar of bars) bar.style.width=v[bar.dataset.bgBar]/sum*100+'%';
    const near=Object.entries(places).map(([key,p])=>[Math.hypot(p.at[0]-goal[0],(p.at[1]-goal[1])*1.4),key]).sort((a,b)=>a[0]-b[0])[0],now=near[0]<70?near[1]:'';
    if (now===zone) return;
    zone=now;
    buttons.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.bgPlace===zone)));
    status.textContent=zone?places[zone].text:'Dra telleren til flere steder. Hvor er det mest stråling, og hvor kommer den fra?';
  }
  function tick() {
    flash=1;
    if (!audio) return;
    const t=audio.currentTime,o=audio.createOscillator(),g=audio.createGain();
    o.type='square';o.frequency.value=1500;g.gain.setValueAtTime(.05,t);g.gain.exponentialRampToValueAtTime(.0005,t+.025);
    o.connect(g).connect(audio.destination);o.start(t);o.stop(t+.03);
  }
  const stage=createStage(canvas,api,{
    resize(w,h) {const s=h/440;geo={w,h,s,top:0,side:Math.max(0,(w/s-1000)/2)};aim(1);paint();},
    step(dt) {
      const k=Math.min(1,dt*(grip?18:4));at=at.map((v,i)=>v+(goal[i]-v)*k);aim(Math.min(1,dt*4));describe();
      flash=Math.max(0,flash-dt*7);
      next-=dt*total(counts(...at))/60;
      if (next<=0) {tick();next=-Math.log(1-Math.random()*.99);}
      if (Math.random()<dt*30) {const x=Math.random()*1000;falling.push({x,y:-10,end:Math.min(surface(x)+20,40-Math.log(1-Math.random())*78),v:420+Math.random()*180});}
      for (const p of falling) p.y+=p.v*dt;falling=falling.filter(p=>p.y<p.end+60);
      if (Math.random()<dt*16) {
        const mountain=Math.random()<.6,x=mountain?Math.random()*350:380+Math.random()*325,a=-Math.PI/2+(Math.random()-.5)*2;
        rising.push({x,y:surface(x)+6+Math.random()*30,a,age:0});
      }
      for (const p of rising) {p.age+=dt;p.x+=Math.cos(p.a)*85*dt;p.y+=Math.sin(p.a)*85*dt;}
      rising=rising.filter(p=>p.age<1.25);
      for (const g of gas) {
        g.life-=dt;g.a+=(Math.random()-.5)*dt*8;g.x+=Math.cos(g.a)*9*dt;g.y+=(Math.sin(g.a)*9-(g.new?20:0))*dt;
        if (g.y<372) g.new=false;
        if (!g.new) {g.x=clamp(g.x,432,608);g.y=clamp(g.y,300,380);}
        if (g.life<-.35) Object.assign(g,{x:Math.random()<.5?470:538,y:408,a:-1.57,life:5+Math.random()*8,new:true});
      }
    },
    draw(c,w,h) {
      const {s,top}=geo;
      c.drawImage(painted,(-cam-geo.side)*s,top,(1000+2*geo.side)*s,h);
      c.save();c.translate(-cam*s,top);c.scale(s,s);
      for (const [x,y,v] of specks) {const p=.45+.4*Math.sin(stage.time*1.6+v*30);glow(c,x,y,7+v*5,'#ffb04a',p*.8);c.fillStyle='#ffd08a';c.beginPath();c.arc(x,y,1.5,0,7);c.fill();}
      for (const p of falling) {const a=clamp((p.end+60-p.y)/60);streak(c,p.x-4,p.y-44,p.x,p.y,'#c3b6ff',2,.9*a);glow(c,p.x,p.y,7,'#c3b6ff',.7*a);}
      for (const p of rising) photon(c,p.x,p.y,p.a,9,rays.gamma.color,smooth(0,.15,p.age)*(1-smooth(.8,1.25,p.age)),stage.time*14);
      for (const g of gas) {
        if (g.life<0) {glow(c,g.x,g.y,16,'#ffe39a',1+g.life/.35);continue;}
        glow(c,g.x,g.y,7,'#5fe0a8',.7);c.fillStyle='#8ff2c4';c.beginPath();c.arc(g.x,g.y,2.3,0,7);c.fill();
      }
      c.restore();
      const X=(at[0]-cam)*s,Y=top+at[1]*s,k=clamp(s*.92,.86,1.15);
      c.save();c.translate(X,Y);c.scale(k,k);
      glow(c,0,0,62,'#ffe58a',.25+flash*.5);
      c.fillStyle='#0008';c.beginPath();c.roundRect(-25,-31,54,68,9);c.fill();
      const g=c.createLinearGradient(-26,0,28,0);g.addColorStop(0,'#f7cd4f');g.addColorStop(1,'#d99a1f');c.fillStyle=g;c.beginPath();c.roundRect(-27,-34,54,68,9);c.fill();
      c.strokeStyle='#5e430d';c.lineWidth=1.5;c.stroke();
      c.fillStyle='#10251d';c.beginPath();c.roundRect(-21,-27,42,24,4);c.fill();
      c.fillStyle='#8bffc0';c.font='700 16px ui-monospace,Menlo,Consolas,monospace';c.textAlign='center';c.textBaseline='middle';c.fillText(Math.round(total(counts(...at))),0,-14.5);
      c.fillStyle='#5e430d';for (let i=0;i<3;i++) for (let j=0;j<3;j++) {c.beginPath();c.arc(-13+i*7,8+j*7,1.7,0,7);c.fill();}
      c.fillStyle=flash>.2?'#ff5a3c':'#7a2b1c';if (flash>.2) glow(c,15,14,16,'#ff6a4a',flash);c.beginPath();c.arc(15,14,4.5,0,7);c.fill();
      c.restore();
    }
  });
  // On narrow screens the view follows the counter.
  function aim(k) {const view=geo.w/geo.s;cam+=((view>1000?-geo.side:clamp(goal[0]-view/2,0,1000-view))-cam)*k;}
  const pause=addPauseButton(stage,scope.querySelector('.ry-head'));
  const move=to=>{goal=to;if (stage.paused) {at=[...goal];if (geo) aim(1);describe();}stage.wake();};
  buttons.forEach(b=>b.addEventListener('click',()=>move([...places[b.dataset.bgPlace].at])));
  sound.addEventListener('click',()=>{
    if (audio) {audio.close();audio=null;} else {audio=new AudioContext();pause.play();}
    sound.setAttribute('aria-pressed',String(!!audio));
  });
  const world=event=>{const r=canvas.getBoundingClientRect();return [(event.clientX-r.left)/geo.s+cam,(event.clientY-r.top-geo.top)/geo.s];};
  canvas.addEventListener('pointerdown',event=>{
    const [x,y]=world(event);
    if (Math.hypot(x-at[0],y-at[1])>58&&event.pointerType!=='mouse') return;
    grip=Math.hypot(x-at[0],y-at[1])<58?[at[0]-x,at[1]-y]:[0,0];canvas.setPointerCapture(event.pointerId);event.preventDefault();drag(event);
  });
  const drag=event=>{const [x,y]=world(event);move([clamp(x+grip[0],20,980),clamp(y+grip[1],30,418)]);};
  canvas.addEventListener('pointermove',event=>{if (grip) drag(event);});
  for (const type of ['pointerup','pointercancel']) canvas.addEventListener(type,()=>{grip=null;});
  // A finger on the counter moves it; elsewhere the page scrolls as usual.
  canvas.addEventListener('touchstart',event=>{if (grip) event.preventDefault();},{passive:false});
  describe();
  return ()=>{stage.dispose();audio?.close();};
}
