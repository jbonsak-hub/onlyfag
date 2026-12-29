import {Nucleus,backdrop,glow,streak,photon,drawBall,label,clamp,lerp,smooth,easeOut,seeded} from './nucleon-engine.js?v=20261229-ra2';

const texts=[
  {ready:'I sola er det nesten bare hydrogen. Hydrogenkjernen er ett proton. Prøv å få protonene til å smelte sammen.',button:'Send protonene mot hverandre',
    done:'Protonene kom så nær at de smeltet sammen til hydrogen-2. I hvert par ble ett proton til et nøytron, og et positron (e⁺) ble sendt ut.'},
  {ready:'Nå har vi to hydrogen-2-kjerner. Hver av dem kan fange inn ett proton til.',button:'Send inn to protoner',
    done:'Hver kjerne er blitt til helium-3. Samtidig sendes det ut gammastråling.'},
  {ready:'De to helium-3-kjernene har til sammen fire protoner og to nøytroner.',button:'La dem smelte sammen',
    done:'To protoner slipper fri igjen. Tilbake er helium-4, med to protoner og to nøytroner.'}
];
const unitFor=(w,h)=>w<620?Math.min(h*.04,w*.05):Math.min(h*.062,w*.031);
// Four steps from hydrogen to sunlight. Each step starts where the last ended.
export function fusionStep(ctx,index) {return index===3?sunlight(ctx):joining(ctx,index);}

function joining(ctx,index) {
  const {stage}=ctx;
  let temperature=index?1:.3,phase='ready',time=0,pairs=[],unit=0,joined=false,flash=0,emitted=[];
  // The few particles are kept in the plane of the screen so none is hidden.
  const flat=model=>{for (const b of model.beads) b.z=b.vz=0;model.yaw=model.pitch=model.spin=0;return model;};
  const nucleus=(p,n,seed)=>{const model=flat(new Nucleus(p,n,{seed}));for (let i=0;i<90;i++) model.step(1/60);return model;};
  function setup() {
    phase='ready';time=0;joined=false;flash=0;emitted=[];
    pairs=index===0?[0,1].map(i=>({a:nucleus(1,0,1),b:nucleus(1,0,2),at:i?.7:.3})):
      index===1?[0,1].map(i=>({a:nucleus(1,1,3+i),b:nucleus(1,0,5+i),at:i?.7:.3,outer:i?1:-1})):
      [{a:nucleus(2,1,7),b:nucleus(2,1,8),at:.5,wide:true}];
    ctx.say(texts[index].ready);
    ctx.describe(['To par med protoner.','To hydrogen-2-kjerner og to protoner.','To helium-3-kjerner.'][index]);
    controls();
  }
  function controls() {
    const row=ctx.controls(`${index===0?`<label class="nl-range" for="nl-heat"><span>Temperatur</span><input type="range" id="nl-heat" min="0" max="100" value="${temperature*100}"><span aria-hidden="true"><small>lav</small><small>15 millioner grader</small></span></label>`:''}<button type="button" id="nl-join">${texts[index].button}</button>`);
    row.querySelector('#nl-heat')?.addEventListener('input',event=>{temperature=event.target.value/100;stage.wake();});
    row.querySelector('#nl-join').addEventListener('click',()=>{ctx.play();phase='run';time=0;row.querySelector('#nl-join').disabled=true;stage.wake();});
  }
  const hotEnough=()=>temperature>.86;
  // Distance between the two centres, in nucleon radii.
  const narrow=()=>stage.width<620;
  const far=p=>stage.width/unit*(narrow()?.5:p.wide?.4:.24);
  // Two pairs stand side by side, or above each other on a narrow screen.
  const centre=(p,w,h)=>p.wide?[w*.5,h*.47]:narrow()?[w*.5,h*(p.at<.5?.27:.71)]:[w*p.at,h*.47];
  const touch=p=>p.a.extent+p.b.extent-.2;
  function gap(p) {
    if (phase!=='run') return far(p);
    if (hotEnough()) return lerp(far(p),touch(p),clamp(time/1.15)**1.7);
    const near=touch(p)+lerp(5.5,.9,temperature/.86),u=clamp(time/2.4);
    return lerp(far(p),near,Math.sin(u*Math.PI)**1.15);
  }
  function join() {
    joined=true;flash=1;time=0;
    for (const p of pairs) {
      const side=p.outer===-1?-1:1,first=side>0?p.a:p.b,second=side>0?p.b:p.a;
      first.absorb(second,touch(p));p.core=first;
      flat(first);
      if (index===0) {
        p.wait=.45;
      } else if (index===1) emitted.push({p,kind:'gamma',angle:p.at<.5?-2.2:-.9});
      else for (const angle of [-.55,2.6]) {p.core.remove('p',true);emitted.push({p,kind:'p',angle});}
    }
  }
  function done() {
    phase='done';ctx.say(texts[index].done);
    const next=['Lag helium-3','Lag helium-4','Følg energien ut av sola'][index];
    const row=ctx.controls(`<button type="button" class="secondary" id="nl-again">Vis igjen</button><button type="button" id="nl-next">${next}</button>`);
    row.querySelector('#nl-again').addEventListener('click',()=>{setup();stage.wake();});
    row.querySelector('#nl-next').addEventListener('click',()=>ctx.go(index+1));
  }
  const random=seeded(3),sparks=Array.from({length:46},()=>({x:random(),y:random(),a:random()*6.3,r:.6+random()*.9}));
  setup();
  return {
    resize(w,h) {unit=unitFor(w,h);},
    step(dt) {
      time+=dt;flash=Math.max(0,flash-dt*1.2);
      const v=dt*(.02+temperature*.3);
      for (const s of sparks) {s.x+=Math.cos(s.a)*v;s.y+=Math.sin(s.a)*v*1.6;if (s.x<0||s.x>1||s.y<0||s.y>1) {s.a+=2.4;s.x=clamp(s.x);s.y=clamp(s.y);}}
      for (const p of pairs) {
        if (p.core) p.core.step(dt);else {p.a.step(dt);p.b.step(dt);}
        if (p.wait!==undefined&&p.core) {p.wait-=dt;if (p.wait<=0) {const b=p.core.convert('p','n');delete p.wait;emitted.push({p,kind:'positron',angle:p.at<.5?-2.3:-.84,from:b});}}
      }
      for (const e of emitted) e.t=(e.t||0)+dt;
      if (phase==='run'&&!joined) {
        if (hotEnough()&&time>=1.15) join();
        else if (!hotEnough()&&time>=2.4) {phase='ready';time=0;controls();ctx.say('Protonene er positive og frastøter hverandre. De snudde før de møttes. Høyere temperatur gir protonene større fart.');}
      }
      if (phase==='run'&&joined&&time>2.3) done();
    },
    draw(c,w,h) {
      const t=stage.time;
      backdrop(c,w,h,'#5a3a1c');
      glow(c,w*.5,h*.5,Math.max(w,h)*.7,'#ff8a2b',.12+temperature*.42);
      for (const s of sparks) glow(c,s.x*w,s.y*h,s.r*unit*.55,'#ffb668',.25+temperature*.45);
      for (const p of pairs) {
        const [cx,cy]=centre(p,w,h);
        if (p.core) {
          glow(c,cx,cy,unit*(5+flash*9),'#ffe9b0',.55+flash);
          p.core.draw(c,cx,cy,unit,{marks:true});
          const name=index===0?'hydrogen-2':index===1?'helium-3':'helium-4';
          label(c,name,cx,cy+unit*3.7+8,{size:16,alpha:smooth(.8,1.4,phase==='done'?9:time)});
          continue;
        }
        const d=gap(p)*unit;
        // The heavier one stays closer to the middle of the pair.
        const share=p.b.size/(p.a.size+p.b.size),side=p.outer===-1?-1:1,ax=cx-side*d*share,bx=cx+side*d*(1-share);
        const closeness=clamp(1-(d/unit-touch(p))/6);
        if (closeness>0&&phase==='run') {
          // Bows between two positive charges that push each other away.
          c.save();c.strokeStyle='#ffd7a8';c.lineWidth=2;
          for (let k=1;k<4;k++) {c.globalAlpha=closeness*(1-k*.22);for (const s of [-1,1]) {const x=s<0?Math.min(ax,bx):Math.max(ax,bx);c.beginPath();c.arc(x,cy,unit*(1.2+k*.42),s<0?-.55:Math.PI-.55,s<0?.55:Math.PI+.55);c.stroke();}}
          c.restore();
        }
        const move=phase==='run'&&hotEnough();
        for (const [model,x,dir] of [[p.a,ax,-side],[p.b,bx,side]]) {
          glow(c,x,cy,unit*(model.extent+2.2),'#ffbf7a',.5);
          if (move) streak(c,x+dir*unit*(3+time*4),cy,x,cy,'#ffcf8f',unit*1.1,.5);
          model.draw(c,x,cy,unit,{marks:true});
          if (phase==='ready') label(c,index===2?'helium-3':model.size===1?'proton':'hydrogen-2',x,cy+unit*(model.extent+1)+8,{size:14.5});
        }
      }
      for (const e of emitted) {
        const [cx,cy]=centre(e.p,w,h),u=stage.reduced?1:easeOut(e.t/1.5),reach=narrow()&&!e.p.wide?h*.17:Math.min(h*.36,w*(narrow()?.27:.17));
        const from=e.from?e.p.core.locate(e.from,cx,cy,unit):[cx,cy],x=lerp(from[0],cx+Math.cos(e.angle)*reach*1.25,u),y=lerp(from[1],cy+Math.sin(e.angle)*reach,u),show=smooth(.5,.9,u);
        if (e.kind==='gamma') {photon(c,x,y,e.angle,unit*1.7,'#fff3c9',1,t*14);label(c,'gammastråling',x,y-unit*1.4,{size:14,alpha:show});}
        else if (e.kind==='positron') {streak(c,from[0],from[1],x,y,'#6fd6f5',unit*.25,.6);glow(c,x,y,unit*1.6,'#6fd6f5',.8);drawBall(c,'positron',x,y,unit*.5);label(c,'e⁺',x,y-unit*1.2,{size:15,alpha:show});}
        else {const m=proton;glow(c,x,y,unit*3,'#ffbf7a',.5);m.draw(c,x,y,unit,{marks:true});label(c,'proton',x,y+unit*1.8+4,{size:14,alpha:show});}
      }
    }
  };
}
const proton=new Nucleus(1,0);

function sunlight(ctx) {
  const {stage}=ctx;
  let packets=[],wait=0,geo=null;
  ctx.say('Fire hydrogenkjerner er blitt til én helium-4-kjerne. Slik <strong>fusjon</strong>, sammensmelting av lette atomkjerner, gir sola energi. Energien når etter hvert overflaten og stråler ut som lys.');
  ctx.describe('Sola i tverrsnitt. Energi fra sentrum finner veien ut til overflaten og stråler videre som lys mot jorda.');
  ctx.controls('<button type="button" class="secondary">Start på nytt</button>').firstElementChild.addEventListener('click',()=>ctx.go(0));
  const four=Array.from({length:4},()=>new Nucleus(1,0)),helium=new Nucleus(2,2,{seed:9});
  const step=(p,dt)=>{
    const r=Math.hypot(p.x,p.y);
    if (r<1) {
      // A crooked way out through the sun.
      p.turn-=dt;if (p.turn<=0) {p.turn=.08+Math.random()*.16;p.a=Math.atan2(p.y,p.x)+(Math.random()-.5)*3.9;}
      p.x+=Math.cos(p.a)*dt*1.05;p.y+=Math.sin(p.a)*dt*1.05;
      if (Math.hypot(p.x,p.y)>=1) {p.a=Math.atan2(p.y,p.x);p.free=true;}
    } else {p.x+=Math.cos(p.a)*dt*1.5;p.y+=Math.sin(p.a)*dt*1.5;}
    p.trail.push([p.x,p.y]);if (p.trail.length>14) p.trail.shift();
  };
  const fresh=()=>{const a=Math.random()*6.28,r=Math.random()*.2;return {x:Math.cos(a)*r,y:Math.sin(a)*r,a,turn:0,trail:[]};};
  for (let i=0;i<34;i++) {const p=fresh();for (let k=0;k<Math.random()*150;k++) step(p,1/30);packets.push(p);}
  return {
    resize(w,h) {const narrow=w<620;geo={narrow,x:narrow?w*.5:w*.38,y:narrow?h*.36:h*.5,r:narrow?w*.27:h*.36,earth:narrow?[w*.88,h*.7]:[w*.93,h*.5]};},
    step(dt) {
      wait-=dt;if (wait<=0) {wait=.07;packets.push(fresh());}
      for (const p of packets) step(p,dt);
      packets=packets.filter(p=>Math.hypot(p.x,p.y)<4.2).slice(-150);
      helium.step(dt);
    },
    draw(c,w,h) {
      if (!geo) return;
      const {x,y,r,narrow,earth}=geo,t=stage.time;
      backdrop(c,w,h,'#3c2a18');
      glow(c,x,y,r*2.3,'#ff9a2e',.8);
      const g=c.createRadialGradient(x,y,0,x,y,r);
      g.addColorStop(0,'#fffbe8');g.addColorStop(.2,'#ffe486');g.addColorStop(.5,'#ffb23c');g.addColorStop(.86,'#e9701c');g.addColorStop(1,'#ffbd4f');
      c.fillStyle=g;c.beginPath();
      for (let i=0;i<=200;i++) {const a=i/200*6.2832,k=r*(1+.006*Math.sin(a*9+t*1.4)+.004*Math.sin(a*17-t*2));c.lineTo(x+Math.cos(a)*k,y+Math.sin(a)*k);}
      c.fill();
      glow(c,x,y,r*(.42+.02*Math.sin(t*3)),'#ffffff',.9);
      for (const p of packets) {
        const px=x+p.x*r,py=y+p.y*r;
        if (p.free) {streak(c,px-Math.cos(p.a)*r*.3,py-Math.sin(p.a)*r*.3,px,py,'#fff1b8',2.2,.9);glow(c,px,py,9,'#fff1b8',.8);continue;}
        c.strokeStyle='#fffdf0';c.globalAlpha=.55;c.lineWidth=1.3;c.beginPath();p.trail.forEach(([a,b],i)=>i?c.lineTo(x+a*r,y+b*r):c.moveTo(x+a*r,y+b*r));c.stroke();c.globalAlpha=1;
        c.fillStyle='#fff';c.beginPath();c.arc(px,py,2,0,7);c.fill();
      }
      const [ex,ey]=earth,er=narrow?9:14,blue=c.createRadialGradient(ex-er*.5,ey-er*.2,1,ex,ey,er);
      blue.addColorStop(0,'#a7e3ff');blue.addColorStop(.5,'#2f86c9');blue.addColorStop(1,'#0a2746');c.fillStyle=blue;c.beginPath();c.arc(ex,ey,er,0,7);c.fill();
      label(c,'jorda',ex,ey+er+14,{size:13.5});
      label(c,'fusjon i sentrum',x,y+r*.4,{size:narrow?12.5:14.5});label(c,'overflate',x,y-r-14,{size:narrow?12.5:14.5});
      // The whole account: four hydrogen nuclei become one helium nucleus.
      const u=narrow?8.5:h*.023,bx=narrow?w*.2:w*.1,by=narrow?h*.86:h*.26;
      four.forEach((n,i)=>n.draw(c,bx+(i%2?1:-1)*u*1.6,by+(i<2?-1:1)*u*1.6,u,{marks:true}));
      const down=!narrow,hx=down?bx:bx+w*.32,hy=down?h*.7:by;
      c.strokeStyle='#ffe2b0';c.lineWidth=2.4;c.lineCap='round';c.beginPath();
      if (down) {c.moveTo(bx,by+h*.13);c.lineTo(bx,hy-h*.11);c.moveTo(bx-6,hy-h*.11-8);c.lineTo(bx,hy-h*.11);c.lineTo(bx+6,hy-h*.11-8);}
      else {c.moveTo(bx+w*.11,by);c.lineTo(hx-w*.1,by);c.moveTo(hx-w*.1-7,by-6);c.lineTo(hx-w*.1,by);c.lineTo(hx-w*.1-7,by+6);}
      c.stroke();
      glow(c,hx,hy,u*7,'#ffe9b0',.6);helium.draw(c,hx,hy,u,{marks:true});
      label(c,'4 hydrogen',bx,by+u*3.2+(narrow?10:12),{size:narrow?12.5:14});label(c,'helium-4',hx,hy+u*3.2+(narrow?10:12),{size:narrow?12.5:14});
      if (narrow) label(c,'+ energi',hx+w*.23,hy,{size:15,color:'#ffd98a'});else label(c,'+ energi',bx,hy+u*3.2+34,{size:15,color:'#ffd98a'});
    }
  };
}
