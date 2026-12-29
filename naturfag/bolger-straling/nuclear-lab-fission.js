import {Nucleus,backdrop,glow,streak,drawBall,label,clamp,lerp,smooth,easeOut,seeded} from './nucleon-engine.js?v=20261229-ra2';

const hot='#ffb347';
function neutron(c,x,y,r,fromX,fromY) {
  if (fromX!==undefined) streak(c,fromX,fromY,x,y,'#6cc4ff',r*.8,.75);
  glow(c,x,y,r*3,'#4fb2ff',.8);drawBall(c,'n',x,y,r);
}
function particleKey(c,w) {
  [['p','proton',w<560?14:22],['n','nøytron',w<560?88:108]].forEach(([kind,text,x])=>{drawBall(c,kind,x+6,23,6);label(c,text,x+18,23.5,{size:13,align:'left',color:'#d5e4ea',halo:false});});
}

// One uranium nucleus, close up.
export function splitting(ctx) {
  const {stage}=ctx;
  let nucleus,phase,time,free,speed,unit=0,pieces=0;
  const intro='Dette er kjernen i et uran-235-atom. Hva skjer når den tar opp et nøytron?';
  function reset() {
    nucleus=new Nucleus(92,143,{seed:4});nucleus.spin=.25;
    phase='ready';time=0;free=[];speed=0;pieces=0;
    ctx.say(intro);ctx.describe('En stor urankjerne og et nøytron på vei mot den.');
    ctx.controls('<button type="button" id="nl-fire">Send et nøytron</button>').querySelector('button').addEventListener('click',()=>{
      ctx.play();phase='fly';time=0;ctx.controls('');stage.wake();
    });
  }
  function finish() {
    phase='done';
    ctx.say('<strong>Fisjon</strong> er spalting av en tung atomkjerne i to mindre kjerner. Det frigjør energi og her tre nye nøytroner. Hvert av dem kan spalte en ny kjerne.');
    ctx.describe('Urankjernen har delt seg i to mindre kjerner som flyr fra hverandre, og tre nøytroner.');
    const row=ctx.controls('<button type="button" class="secondary" id="nl-again">Vis igjen</button><button type="button" id="nl-out">Bruk energien i et kraftverk</button>');
    row.querySelector('#nl-again').addEventListener('click',()=>{reset();stage.wake();});
    row.querySelector('#nl-out').addEventListener('click',()=>ctx.go(1));
  }
  reset();
  const centre=(w,h)=>[w*(phase==='ready'||phase==='fly'?.56:lerp(.56,.5,smooth(0,2,time))),h*.5];
  return {
    step(dt) {
      time+=dt;
      nucleus.step(dt);
      if (phase==='fly'&&time>=.85) {
        phase='shake';time=0;
        const b=nucleus.bead('n',0,0,0),r=nucleus.extent;
        // The neutron joins on the left side as seen on the screen.
        b.x=-Math.cos(nucleus.yaw)*r;b.z=-Math.sin(nucleus.yaw)*r;b.flash=1;
        nucleus.beads.push(b);nucleus.spin=0;
        for (const bead of nucleus.beads) bead.side=nucleus.project(bead)[0]<-.35?-1:1;
        ctx.say('Kjernen får ekstra energi og begynner å svinge …');
      }
      if (phase==='shake') {
        nucleus.shake=lerp(.3,1.1,clamp(time/1.5));
        const wanted=.5+1.25*(time/1.5)*(1+Math.sin(time*11));
        nucleus.stretch((wanted-nucleus.split)*Math.min(1,dt*10));
        if (time>=1.6) {
          phase='split';time=0;ctx.say('Kjernen deler seg!');nucleus.shake=.35;speed=9;
          const middle=nucleus.beads.filter(b=>b.kind==='n').sort((a,b)=>Math.abs(nucleus.project(a)[0])-Math.abs(nucleus.project(b)[0])).slice(0,3);
          [-1.95,-1.1,1.4].forEach((angle,i)=>{
            const b=middle[i],[x,y]=nucleus.project(b);nucleus.beads.splice(nucleus.beads.indexOf(b),1);
            free.push({x,y,vx:Math.cos(angle)*15,vy:Math.sin(angle)*15});
          });
        }
      }
      if (phase==='split'||phase==='done') {
        const goal=stage.width/Math.max(1,unit)*.31;
        const v=Math.min(speed,(goal-nucleus.split)*2.4);
        nucleus.stretch(Math.max(0,v*dt));nucleus.shake=Math.max(0,nucleus.shake-dt*.16);
        const edge=Math.min(15,(stage.height/2-60)/Math.max(1,unit));
        for (const f of free) {const k=clamp((edge-Math.hypot(f.x*.55,f.y))*.45);f.x+=f.vx*k*dt;f.y+=f.vy*k*dt;}
        pieces=smooth(.9,1.7,time);
        if (phase==='split'&&time>1.9) finish();
      }
    },
    draw(c,w,h) {
      const t=stage.time,[cx,cy]=centre(w,h),wanted=Math.min(h*.27,w*.17)/7.3;
      unit=unit?unit+(wanted-unit)*.2:wanted;
      backdrop(c,w,h);
      const burst=phase==='split'||phase==='done'?time:-1;
      if (burst>=0) {
        glow(c,cx,cy,h*(.5+easeOut(burst)*.7),'#fff0c4',1.3*(1-smooth(0,.7,burst)));
        glow(c,cx,cy,h*.6,hot,.75*(1-smooth(.2,2.4,burst)));
        for (let i=0;i<3;i++) {
          const u=(burst-i*.16)/1.3;if (u<=0||u>=1) continue;
          c.save();c.globalAlpha=(1-u)*.5;c.strokeStyle='#ffd58a';c.lineWidth=3*(1-u)+1;c.beginPath();c.arc(cx,cy,easeOut(u)*h*.62,0,7);c.stroke();c.restore();
        }
        for (const side of [-1,1]) glow(c,cx+side*nucleus.split*unit,cy,unit*13,hot,.55*(1-pieces*.45));
      } else glow(c,cx,cy,unit*19,phase==='shake'?hot:'#2f7fa8',.5);
      nucleus.draw(c,cx,cy,unit,{marks:false});
      if (phase==='ready'||phase==='fly') {
        const start=w*.12,u=phase==='fly'?(time/.85)**1.2:0,stop=cx-unit*7.6,x=lerp(start,stop,u);
        c.save();c.setLineDash([3,8]);c.strokeStyle='#7fc4f0';c.globalAlpha=.6;c.lineWidth=2;c.beginPath();c.moveTo(x+18,cy);c.lineTo(stop-8,cy);c.stroke();c.restore();
        neutron(c,x,cy,unit*1.05,phase==='fly'?Math.max(0,x-w*.12):undefined,cy);
        if (phase==='ready') {label(c,'nøytron',start,cy+unit+20,{size:14.5});label(c,'uran-235',cx,cy-unit*8.6-14,{size:16});}
      }
      for (const f of free) {
        const x=cx+f.x*unit,y=cy+f.y*unit;
        neutron(c,x,y,unit*1.05,x-f.vx*unit*.2*clamp(1.6-time*.6),y-f.vy*unit*.2*clamp(1.6-time*.6));
        label(c,'nøytron',x,y+(f.y<0?-1:1)*(unit+15),{size:13.5,alpha:pieces});
      }
      if (pieces>0) for (const side of [-1,1]) label(c,'mindre kjerne',cx+side*nucleus.split*unit,cy+unit*7.4+16,{size:15,alpha:pieces});
      particleKey(c,w);
    }
  };
}

// A nuclear power plant. Every neutron in the core either hits uranium, is
// caught by a control rod or disappears.
const zone=[55,80],full=52;
export function reactor(ctx) {
  const {stage}=ctx;
  let out=0,rods=0,power=0,neutrons=[],flashes=[],bubbles=[],steam=0,turn=0,flow=0,source=0,held=0,won=false,scram=0,map=null,dragging=false,lit=0;
  const row=ctx.controls('<label class="nl-range" for="nl-rods"><span>Kontrollstaver</span><input type="range" id="nl-rods" min="0" max="100" value="0" aria-valuetext="helt nede"><span aria-hidden="true"><small>nede</small><small>oppe</small></span></label>');
  const slider=row.querySelector('input');
  const start='Trekk kontrollstavene opp til byen får strøm. Hold effekten i det grønne feltet i fem sekunder.';
  ctx.say(start);
  ctx.describe('Et kjernekraftverk. I reaktoren står brenselsstaver med uran og kontrollstaver som kan trekkes opp. Damp driver en turbin og en generator som gir strøm til en by.');
  function set(value,user=true) {
    if (scram>0&&user) return;
    out=clamp(value);slider.value=Math.round(out*100);
    slider.setAttribute('aria-valuetext',out<.03?'helt nede':out>.97?'helt oppe':`${Math.round(out*100)} prosent oppe`);
    if (user) {ctx.play();stage.wake();}
  }
  slider.addEventListener('input',()=>set(slider.value/100));
  stage.canvas.dataset.grab='';

  function layout(w,h) {
    const narrow=w<620;
    const core=narrow?{x:w*.075,y:h*.13,w:w*.85,h:h*.41}:{x:w*.035,y:h*.17,w:w*.345,h:h*.75};
    const wall=narrow?7:10,inner={x:core.x+wall,y:core.y+wall,w:core.w-2*wall,h:core.h-2*wall};
    const count=6,gap=inner.w/count,fuel=[],control=[];
    for (let i=0;i<count;i++) fuel.push(inner.x+gap*(i+.5));
    for (let i=1;i<count;i++) control.push(inner.x+gap*i);
    const surface=inner.y+inner.h*.17,top=surface+inner.h*.07,bottom=inner.y+inner.h*.95;
    const size=narrow?h*.072:h*.13,turbine=narrow?[w*.22,h*.685]:[w*.545,h*.4],generator=narrow?[w*.52,h*.685]:[w*.715,h*.4];
    const cooler=narrow?{x:w*.09,y:h*.83,w:w*.26,h:h*.085}:{x:w*.48,y:h*.72,w:w*.13,h:h*.15};
    const city=narrow?{x:w*.7,y:h*.57,w:w*.29,h:h*.23}:{x:w*.82,y:h*.36,w:w*.17,h:h*.52};
    const right=core.x+core.w,pipeY=inner.y+inner.h*.07;
    const steamPath=narrow?[[core.x,pipeY],[w*.03,pipeY],[w*.03,turbine[1]-size-14],[turbine[0]-size*.6,turbine[1]-size-14],[turbine[0]-size*.6,turbine[1]-size*.4]]:[[right,pipeY],[turbine[0]-size*1.5,pipeY],[turbine[0]-size*1.5,turbine[1]],[turbine[0]-size,turbine[1]]];
    const waterPath=narrow?[[cooler.x+cooler.w,cooler.y+cooler.h*.6],[w*.972,cooler.y+cooler.h*.6],[w*.972,core.y+core.h*.85],[right,core.y+core.h*.85]]:[[cooler.x,cooler.y+cooler.h*.6],[right+w*.03,cooler.y+cooler.h*.6],[right+w*.03,core.y+core.h*.86],[right,core.y+core.h*.86]];
    const random=seeded(8),towers=[];
    let x=city.x;const each=city.w/(narrow?5:6);
    while (x<city.x+city.w-each*.5) {
      const tall=city.h*(.42+random()*.58),windows=[];
      for (let r=0;r<Math.floor(tall/(narrow?11:15))-1;r++) for (let k=0;k<3;k++) windows.push([k,r,random()]);
      towers.push({x,w:each*.88,h:tall,windows});x+=each;
    }
    return {w,h,narrow,core,inner,gap,fuel,control,surface,top,bottom,size,turbine,generator,cooler,city,steamPath,waterPath,towers,pellet:Math.max(6,gap*.24)};
  }
  const along=(path,u)=>{
    const lengths=path.slice(1).map(([x,y],i)=>Math.hypot(x-path[i][0],y-path[i][1])),sum=lengths.reduce((a,b)=>a+b,0);
    let d=(u%1)*sum;
    for (let i=0;i<lengths.length;i++) {if (d<=lengths[i]) {const k=d/lengths[i];return [lerp(path[i][0],path[i+1][0],k),lerp(path[i][1],path[i+1][1],k)];}d-=lengths[i];}
    return path.at(-1);
  };
  const point=()=>[map.fuel[Math.floor(Math.random()*map.fuel.length)],lerp(map.top,map.bottom,Math.random())];
  // How many new fissions one fission leads to. It settles at one on average.
  function next() {
    const settled=clamp((out-.12)/.62,0,1.6)*100,now=neutrons.length/full*100,change=clamp((settled-now)/100*1.1,-.75,.2);
    return Math.floor(1+change+Math.random());
  }
  function send(x,y,hit=Math.random()<.34) {
    const inside=1-rods;
    let to,end='lost';
    if (hit) {to=point();end='uranium';}
    else if (Math.random()<.35+inside*.6&&inside>.04) {
      const near=map.control.map(v=>[Math.abs(v-x),v]).sort((a,b)=>a[0]-b[0])[Math.floor(Math.random()*2)][1];
      to=[near,lerp(map.top,lerp(map.top,map.bottom,inside),Math.random())];end='rod';
    } else {const a=Math.random()*6.283;to=[clamp(x+Math.cos(a)*map.gap*3,map.inner.x+4,map.inner.x+map.inner.w-4),clamp(y+Math.sin(a)*map.gap*3,map.surface,map.inner.y+map.inner.h-4)];}
    neutrons.push({x,y,to,from:[x,y],end,u:0,time:.38+Math.random()*.3});
  }
  function fission(x,y) {flashes.push({x,y,life:1,a:Math.random()*3});const hits=next();for (let i=0;i<3;i++) send(x,y,i<hits);}
  const over=(x,y)=>map&&x>map.core.x&&x<map.core.x+map.core.w&&y<map.core.y+map.core.h;
  let grip=0;
  return {
    resize(w,h) {map=layout(w,h);neutrons=[];flashes=[];bubbles=[];},
    down(x,y) {if (!over(x,y)||scram>0) return false;dragging=true;grip=y/(map.bottom-map.top)+out;return true;},
    move(x,y) {if (dragging) set(grip-y/(map.bottom-map.top));},
    up() {dragging=false;},
    step(dt) {
      if (!map) return;
      if (scram>0) {scram-=dt;set(Math.max(0,out-dt*3),false);if (scram<=0) {slider.disabled=false;ctx.say('Kontrollstavene falt ned av seg selv fordi reaktoren ble for varm. Prøv igjen, og trekk dem ikke så høyt opp.');}}
      rods+=(out-rods)*Math.min(1,dt*9);
      source-=dt;
      if (source<=0) {source=.45;if (neutrons.length<5) send(...point());}
      for (const n of neutrons) {
        n.u+=dt/n.time;
        if (n.u>=1&&!n.gone) {n.gone=true;if (n.end==='uranium'&&neutrons.length<220) fission(...n.to);}
      }
      neutrons=neutrons.filter(n=>!n.gone);
      for (const f of flashes) f.life-=dt*2.6;flashes=flashes.filter(f=>f.life>0);
      power+=(neutrons.length/full*100-power)*Math.min(1,dt*1.6);
      const p=clamp(power/100,0,1.2);
      if (Math.random()<p*dt*46) bubbles.push({x:lerp(map.inner.x+6,map.inner.x+map.inner.w-6,Math.random()),y:map.bottom,r:1.5+Math.random()*3.4,phase:Math.random()*6});
      for (const b of bubbles) b.y-=dt*map.inner.h*(.35+p*.3);
      bubbles=bubbles.filter(b=>b.y>map.surface);
      steam+=dt*(.03+p*.55);turn+=dt*p*13;flow+=dt*(.04+p*.4);lit+=(smooth(8,62,power)-lit)*Math.min(1,dt*2);
      if (power>118&&scram<=0) {scram=1.6;slider.disabled=true;dragging=false;held=0;ctx.say('For høy effekt! Kontrollstavene faller ned og fanger opp nøytronene.');}
      const good=power>=zone[0]&&power<=zone[1]&&scram<=0;
      held=good?held+dt:Math.max(0,held-dt*1.5);
      if (held>=5&&!won) {
        won=true;
        ctx.say('Stabil drift. Kontrollstavene fanger opp så mange nøytroner at hver spalting i gjennomsnitt fører til <strong>én</strong> ny. Varmen koker vann, dampen driver turbinen, og generatoren lager strøm.');
      }
    },
    draw(c,w,h) {
      if (!map) return;
      const t=stage.time,m=map,{core,inner,narrow}=m,p=clamp(power/100,0,1.25);
      const sky=c.createLinearGradient(0,0,0,h);sky.addColorStop(0,'#0b1c2c');sky.addColorStop(1,'#122c3b');c.fillStyle=sky;c.fillRect(0,0,w,h);
      if (!narrow) {c.fillStyle='#0d1f2a';c.fillRect(0,h*.88,w,h*.12);}
      glow(c,m.city.x+m.city.w/2,m.city.y+m.city.h*.7,m.city.w*1.1,'#ffb84d',.35*lit);
      // City
      for (const tower of m.towers) {
        const y=m.city.y+m.city.h-tower.h;
        c.fillStyle='#1b3040';c.fillRect(tower.x,y,tower.w,tower.h);
        const cw=tower.w/3.6,ch=(narrow?11:15);
        for (const [k,r,chance] of tower.windows) {
          c.fillStyle=chance<lit?(chance<lit*.5?'#ffdf91':'#f7bd55'):'#0f2130';
          c.fillRect(tower.x+cw*.35+k*cw,y+6+r*ch,cw*.68,ch*.5);
        }
      }
      // Pipes
      const pipe=(path,color,width)=>{c.strokeStyle='#5b7280';c.lineWidth=width+5;c.lineJoin='round';c.lineCap='butt';c.beginPath();path.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.stroke();c.strokeStyle=color;c.lineWidth=width;c.stroke();};
      const pw=narrow?7:13;
      pipe(m.waterPath,'#1f5f8a',pw*.75);pipe(m.steamPath,'#2b3f4b',pw);
      const drop=[[m.turbine[0],m.turbine[1]+m.size*.8],[m.turbine[0],m.cooler.y+4]];
      pipe(drop,'#2b3f4b',pw);
      for (let i=0;i<(narrow?12:18);i++) {
        const [x,y]=along(m.steamPath,steam+i/(narrow?12:18)),wob=Math.sin(t*5+i*2)*pw*.15;
        c.fillStyle=`rgba(236,246,250,${.75*smooth(4,30,power)})`;c.beginPath();c.arc(x+wob,y+wob,pw*.36,0,7);c.fill();
        if (i<5) {const [dx,dy]=along(drop,steam*2+i/5);c.beginPath();c.arc(dx,dy,pw*.32,0,7);c.fill();}
      }
      for (let i=0;i<9;i++) {const [x,y]=along(m.waterPath,flow+i/9);c.fillStyle='#8fd3ff';c.beginPath();c.arc(x,y,pw*.2,0,7);c.fill();}
      // Condenser
      const k=m.cooler;c.fillStyle='#24485c';c.strokeStyle='#6d8796';c.lineWidth=2;c.beginPath();c.roundRect(k.x,k.y,k.w,k.h,7);c.fill();c.stroke();
      c.fillStyle='#2876a6';c.beginPath();c.roundRect(k.x+3,k.y+k.h*.5,k.w-6,k.h*.5-3,5);c.fill();
      c.strokeStyle='#8fdcff';c.lineWidth=2;c.beginPath();for (let i=0;i<=30;i++) {const x=k.x+8+(k.w-16)*i/30,y=k.y+k.h*.28+Math.sin(i*1.2-t*4)*k.h*.1;if (i) c.lineTo(x,y);else c.moveTo(x,y);}c.stroke();
      machine(c,m,turn,p);
      // Power line
      const gx=m.generator[0]+m.size*(narrow?.95:.9),gy=m.generator[1]-m.size*.4,ex=m.city.x+(narrow?2:6),ey=m.city.y+m.city.h*(narrow?.4:.35);
      c.strokeStyle='#8ba3af';c.lineWidth=1.8;c.beginPath();c.moveTo(gx,gy);c.quadraticCurveTo((gx+ex)/2,Math.max(gy,ey)+h*.03,ex,ey);c.stroke();
      if (power>8) for (let i=0;i<3;i++) {
        const u=(t*.9+i/3)%1,x=(1-u)**2*gx+2*u*(1-u)*(gx+ex)/2+u*u*ex,y=(1-u)**2*gy+2*u*(1-u)*(Math.max(gy,ey)+h*.03)+u*u*ey;
        glow(c,x,y,narrow?9:15,'#ffe27a',clamp(p*1.4));
      }
      // Vessel
      c.fillStyle='#6f8693';c.beginPath();c.roundRect(core.x,core.y,core.w,core.h,narrow?14:24);c.fill();
      c.save();c.beginPath();c.roundRect(inner.x,inner.y,inner.w,inner.h,narrow?9:16);c.clip();
      c.fillStyle='#20343f';c.fillRect(inner.x,inner.y,inner.w,inner.h);
      const water=c.createLinearGradient(0,m.surface,0,inner.y+inner.h);water.addColorStop(0,'#1c6b99');water.addColorStop(1,'#0c3b5f');
      c.fillStyle=water;c.fillRect(inner.x,m.surface,inner.w,inner.h);
      glow(c,inner.x+inner.w/2,(m.top+m.bottom)/2,inner.w*.72,'#3fb8ff',.95*clamp(p));
      if (power>112||scram>0) {c.fillStyle='rgba(255,80,50,.18)';c.fillRect(inner.x,inner.y,inner.w,inner.h);}
      for (const b of bubbles) {c.strokeStyle='#cbeeffb0';c.lineWidth=1.1;c.beginPath();c.arc(b.x+Math.sin(b.y*.08+b.phase)*3,b.y,b.r,0,7);c.stroke();}
      for (let i=0;i<14;i++) {c.fillStyle=`rgba(235,246,250,${.2*smooth(4,40,power)})`;c.beginPath();c.arc(inner.x+inner.w*((i*.37+t*.05*(i%3+1))%1),inner.y+inner.h*(.05+.08*Math.abs(Math.sin(i+t))),inner.h*.05,0,7);c.fill();}
      // Fuel rods with uranium pellets
      for (const x of m.fuel) {
        c.fillStyle='#8b9aa3';c.beginPath();c.roundRect(x-m.pellet/2-2,m.top-4,m.pellet+4,m.bottom-m.top+8,4);c.fill();
        const n=Math.floor((m.bottom-m.top)/(m.pellet*.95)),step=(m.bottom-m.top)/n;
        for (let i=0;i<n;i++) {
          const v=clamp(p*.8+.1*Math.sin(i*2.1+x));
          c.fillStyle=`rgb(${lerp(92,255,v)},${lerp(98,150,v)},${lerp(78,60,v)})`;
          c.fillRect(x-m.pellet/2,m.top+i*step+.8,m.pellet,step-1.6);
        }
      }
      c.restore();
      // Control rods hang from the lid.
      const length=m.bottom-m.top,lift=rods*length;
      c.save();c.beginPath();c.rect(core.x,0,core.w,core.y+core.h);c.clip();
      for (const x of m.control) {
        const rw=Math.max(5,m.gap*.2),y0=m.top-lift;
        c.fillStyle='#b9c6cd';c.fillRect(x-1.5,y0-length*1.3,3,length*1.3);
        const g=c.createLinearGradient(x-rw/2,0,x+rw/2,0);g.addColorStop(0,'#4a5560');g.addColorStop(.4,'#2a323a');g.addColorStop(1,'#12171c');
        c.fillStyle=g;c.strokeStyle='#93a5b0';c.lineWidth=1;c.beginPath();c.roundRect(x-rw/2,y0,rw,length,3);c.fill();c.stroke();
      }
      c.restore();
      for (const f of flashes) {
        glow(c,f.x,f.y,m.gap*(.45+(1-f.life)*.5),'#ffe4a0',f.life);
        const d=(1-f.life)*m.gap*.24;
        for (const side of [-1,1]) {c.fillStyle='#ffd08a';c.globalAlpha=f.life;c.beginPath();c.arc(f.x+Math.cos(f.a)*d*side,f.y+Math.sin(f.a)*d*side,m.pellet*.24,0,7);c.fill();c.globalAlpha=1;}
      }
      for (const n of neutrons) {
        const x=lerp(n.from[0],n.to[0],n.u),y=lerp(n.from[1],n.to[1],n.u),b=Math.max(0,n.u-.22);
        streak(c,lerp(n.from[0],n.to[0],b),lerp(n.from[1],n.to[1],b),x,y,'#a6dcff',narrow?1.6:2.4,.8*(n.end==='lost'?1-n.u:1));
        c.globalAlpha=n.end==='lost'?1-n.u:1;drawBall(c,'n',x,y,narrow?3:4.6);c.globalAlpha=1;
        if (n.end==='rod'&&n.u>.88) glow(c,...n.to,narrow?8:13,'#7fa6ff',(n.u-.88)*7);
      }
      const size=narrow?11.5:13.5;
      if (!narrow) {
        label(c,'uran',m.fuel[1],inner.y+inner.h+core.y+core.h-(inner.y+inner.h)+15,{size,color:'#c7dae2',halo:false});
        c.strokeStyle='#dbe7ec90';c.lineWidth=1.3;c.beginPath();c.moveTo(m.control.at(-1)+m.gap*.14,h*.075);c.lineTo(m.control.at(-1)+m.gap*.34,h*.075);c.stroke();
        label(c,'kontrollstaver',m.control.at(-1)+m.gap*.42,h*.075,{size,align:'left',color:'#dbe7ec'});
        label(c,'vann',k.x+k.w/2,k.y+k.h+15,{size,color:'#c7dae2',halo:false});
        label(c,'damp',(m.steamPath[0][0]+m.steamPath[1][0])/2,m.steamPath[0][1]-18,{size,color:'#dbe7ec'});
      } else {
        c.fillStyle='#0b1c2ce0';c.beginPath();c.roundRect(core.x,core.y-23,92,19,5);c.fill();
        label(c,'kontrollstaver',core.x+6,core.y-13,{size,align:'left',color:'#dbe7ec',halo:false});
        label(c,'uran',m.fuel[3],core.y+core.h+11,{size,color:'#c7dae2',halo:false});
        label(c,'damp',w*.03+pw+4,core.y+core.h+11,{size,align:'left',color:'#dbe7ec'});
        label(c,'vann',k.x+k.w/2,k.y+k.h+12,{size,color:'#c7dae2',halo:false});
      }
      label(c,'turbin',m.turbine[0],m.turbine[1]-m.size-(narrow?-m.size*2.12:14),{size,color:'#dbe7ec'});
      label(c,'generator',m.generator[0],m.generator[1]+(narrow?m.size*1.12:-m.size-14),{size,color:'#dbe7ec'});
      meter(c,narrow?{x:w*.4,y:h*.045,w:w*.42,s:12}:{x:w*.52,y:h*.1,w:w*.3,s:14});
    }
  };
  function meter(c,{x,y,w,s}) {
    label(c,'effekt',x-10,y,{size:s,align:'right',color:'#dbe7ec'});
    c.fillStyle='#0a1822';c.strokeStyle='#4c6675';c.lineWidth=1.5;c.beginPath();c.roundRect(x,y-s*.55,w,s*1.1,s*.55);c.fill();c.stroke();
    const px=v=>x+clamp(v/125)*w;
    c.fillStyle='#2f8f5d';c.fillRect(px(zone[0]),y-s*.55+1.5,px(zone[1])-px(zone[0]),s*1.1-3);
    if (held>0) {c.fillStyle='#8df0b4';c.fillRect(px(zone[0]),y-s*.55+1.5,(px(zone[1])-px(zone[0]))*clamp(held/5),s*1.1-3);}
    c.fillStyle='#b8432f';c.fillRect(px(112),y-s*.55+1.5,px(125)-px(112)-s*.3,s*1.1-3);
    const n=px(power);c.fillStyle='#fff';c.strokeStyle='#0a1822';c.lineWidth=2;c.beginPath();c.roundRect(n-3.5,y-s*.9,7,s*1.8,3.5);c.fill();c.stroke();
  }
}
// Turbine and generator on one shaft, seen from the side.
function machine(c,m,turn,p) {
  const [tx,ty]=m.turbine,[gx,gy]=m.generator,s=m.size;
  const g=c.createLinearGradient(0,ty-s*.12,0,ty+s*.12);g.addColorStop(0,'#dfe8ec');g.addColorStop(1,'#66777f');
  c.fillStyle=g;c.fillRect(tx-s,ty-s*.09,gx-tx+s,s*.18);
  for (let i=0;i<9;i++) {const u=(i/9+turn*.06)%1;c.fillStyle='#4c5b63';c.fillRect(lerp(tx+s,gx-s*.9,i/9),ty-s*.09+u*s*.14,(gx-tx-s*1.9)/9*.6,s*.035);}
  c.beginPath();c.moveTo(tx-s,ty-s*.5);c.lineTo(tx+s,ty-s*.95);c.lineTo(tx+s,ty+s*.95);c.lineTo(tx-s,ty+s*.5);c.closePath();
  c.fillStyle='#162c39';c.fill();c.strokeStyle='#8ba3af';c.lineWidth=2.5;c.stroke();
  for (let d=0;d<6;d++) {
    const x=tx-s*.82+d*s*.33,r=s*lerp(.42,.84,d/5);
    for (let k=0;k<12;k++) {
      const a=turn+k*Math.PI/6+d*.26,y=Math.cos(a)*r,z=Math.sin(a);
      if (z<-.1) continue;
      c.strokeStyle=`rgba(${lerp(110,235,z)},${lerp(135,245,z)},${lerp(150,250,z)},${.45+z*.5})`;
      c.lineWidth=Math.max(1.6,s*.055*(.5+z*.6));c.beginPath();c.moveTo(x-s*.05,ty+y*.12);c.lineTo(x+s*.05,ty+y);c.stroke();
    }
  }
  c.fillStyle='#23424f';c.strokeStyle='#8ba3af';c.lineWidth=2.5;c.beginPath();c.roundRect(gx-s*.9,gy-s*.82,s*1.8,s*1.64,s*.16);c.fill();c.stroke();
  for (const side of [-1,1]) for (let i=0;i<5;i++) {
    c.strokeStyle='#c98242';c.lineWidth=s*.09;c.beginPath();c.moveTo(gx-s*.62+i*s*.31,gy+side*s*.72);c.lineTo(gx-s*.62+i*s*.31,gy+side*s*.5);c.stroke();
  }
  const tilt=Math.cos(turn),half=s*.4*Math.max(.12,Math.abs(tilt));
  c.fillStyle=tilt>0?'#d35747':'#4b7fd0';c.fillRect(gx-s*.62,gy-half,s*1.24,half);
  c.fillStyle=tilt>0?'#4b7fd0':'#d35747';c.fillRect(gx-s*.62,gy,s*1.24,half);
  glow(c,gx,gy,s*1.5,'#ffe27a',.35*clamp(p));
}

// Many uranium nuclei. Fire one neutron and follow the chain.
export function runaway(ctx,withRods) {
  const {stage}=ctx;
  let nuclei=[],neutrons=[],parts=[],rods=[],first=null,field=null,count=0,rounds=[],fired=false,quiet=0,done=false,flash=0,size=12,map=null;
  const sprites=new Map();
  function sprite(p,n,key) {
    if (sprites.has(key)) return sprites.get(key);
    const canvas=document.createElement('canvas');canvas.width=canvas.height=96;
    const model=new Nucleus(p,n,{seed:key.length+p});model.draw(canvas.getContext('2d'),48,48,45/model.extent,{marks:false});
    sprites.set(key,canvas);return canvas;
  }
  const button=()=>ctx.controls(`<button type="button">${fired?'Prøv igjen':'Send ett nøytron'}</button>`).querySelector('button').addEventListener('click',()=>{
    ctx.play();if (fired) setup();else fire();stage.wake();
  });
  const intro=withRods?'Nå står det kontrollstaver mellom urankjernene. De fanger opp nøytroner. Hva skjer med kjedereaksjonen?':'Her er det bare urankjerner. Hvor mange blir spaltet hvis du sender inn ett nøytron?';
  function setup() {
    if (!map) return;
    const {w,h}=map,narrow=w<620;
    size=narrow?8.5:clamp(h*.029,10.5,15);
    neutrons=[];parts=[];rounds=[];count=0;fired=false;done=false;quiet=0;flash=0;
    // The bars have their own space beside or below the uranium.
    field=narrow?{x:26,y:6,w:w-32,h:h-chart(true).h-14}:{x:chart(false).w+26,y:6,w:w-chart(false).w-34,h:h-12};
    const gap=size*3.75,cols=Math.floor(field.w/gap),rows=Math.floor(field.h/gap),x0=field.x+(field.w-cols*gap)/2+gap/2,y0=field.y+(field.h-rows*gap)/2+gap/2;
    nuclei=[];
    for (let i=0;i<cols;i++) for (let j=0;j<rows;j++) nuclei.push({x:x0+i*gap+(Math.random()-.5)*gap*(withRods?.2:.4),y:y0+j*gap+(Math.random()-.5)*gap*.4});
    // The first neutron has a free path to a nucleus near the middle.
    const mx=withRods?field.x:field.x+field.w/2,my=field.y+field.h/2;
    first=nuclei.reduce((a,b)=>Math.hypot(a.x-mx,a.y-my)<Math.hypot(b.x-mx,b.y-my)?a:b);
    nuclei=nuclei.filter(n=>n===first||(n.x>first.x||Math.abs(n.y-first.y)>size*1.5)&&!(n.x>w-58&&n.y<58));
    rods=withRods?Array.from({length:cols-1},(_,i)=>x0+(i+.5)*gap):[];
    ctx.say(intro);ctx.describe(`${nuclei.length} urankjerner${withRods?' med kontrollstaver mellom':''}.`);
    button();
  }
  const chart=narrow=>narrow?{w:map.w-12,h:112}:{w:clamp(map.w*.19,176,216),h:Math.min(190,map.h*.42)};
  const speed=()=>size*15;
  function fire() {
    fired=true;
    neutrons.push({x:14,y:first.y,vx:1,vy:0,round:0,sure:first});
    ctx.controls('');ctx.say('Følg nøytronene.');
  }
  function split(n,round) {
    n.gone=true;count++;rounds[round]=(rounds[round]||0)+1;flash=Math.min(1,flash+.13);
    const a=Math.random()*Math.PI;
    for (const side of [0,Math.PI]) parts.push({x:n.x,y:n.y,vx:Math.cos(a+side),vy:Math.sin(a+side),v:size*5.5,life:1,big:!side});
    parts.push({x:n.x,y:n.y,burst:true,life:1});
    const start=Math.random()*6.283;
    // Without rods the first rounds always find new uranium.
    const near=!withRods&&round<2?nuclei.filter(k=>!k.gone&&!k.aimed&&Math.hypot(k.x-n.x,k.y-n.y)<size*13).sort(()=>Math.random()-.5):[];
    for (let i=0;i<3;i++) {
      const goal=near[i];if (goal) goal.aimed=true;
      const b=goal?Math.atan2(goal.y-n.y,goal.x-n.x):start+i*2.094+(Math.random()-.5)*1.1;
      neutrons.push({x:n.x+Math.cos(b)*size,y:n.y+Math.sin(b)*size,vx:Math.cos(b),vy:Math.sin(b),round:round+1});
    }
  }
  function finish() {
    done=true;
    const text=withRods?(count===1?'Bare den første kjernen ble spaltet.':`Kjedereaksjonen ga ${count} spaltinger før den stoppet.`)+' I et kraftverk stiller man inn kontrollstavene slik at hver spalting i gjennomsnitt fører til én ny.':
      `Ett nøytron førte til <strong>${count} spaltinger</strong>. Antallet vokser raskt fra runde til runde, helt til det er lite uran igjen. I en atombombe frigjør en slik løpsk kjedereaksjon svært mye energi på svært kort tid.`;
    ctx.say(text);button();
  }
  return {
    resize(w,h) {map={w,h};setup();},
    step(dt) {
      if (!map) return;
      flash=Math.max(0,flash-dt*1.1);
      const v=speed()*dt;
      for (const n of [...neutrons]) {
        for (let s=0;s<3&&!n.gone;s++) {
          const before=n.x;
          n.x+=n.vx*v/3;n.y+=n.vy*v/3;
          if (!n.sure&&rods.some(x=>(x-before)*(x-n.x)<=0&&n.y>0&&n.y<map.h)) {n.gone=true;parts.push({x:n.x,y:n.y,caught:true,life:1});break;}
          if (n.x<-30||n.y<-14||n.x>map.w+14||n.y>map.h+14) {n.gone=true;break;}
          const hit=n.sure?(Math.hypot(n.sure.x-n.x,n.sure.y-n.y)<size?n.sure:null):nuclei.find(k=>!k.gone&&Math.hypot(k.x-n.x,k.y-n.y)<size+2);
          if (hit) {n.gone=true;split(hit,n.round);}
        }
      }
      neutrons=neutrons.filter(n=>!n.gone);nuclei=nuclei.filter(n=>!n.gone);
      for (const p of parts) {p.life-=dt*(p.burst?2.2:p.caught?3:.42);if (p.v) {p.x+=p.vx*p.v*dt;p.y+=p.vy*p.v*dt;p.v*=Math.exp(-dt*2.6);}}
      parts=parts.filter(p=>p.life>0);
      if (fired&&!done) {quiet=neutrons.length?0:quiet+dt;if (quiet>.7) finish();}
    },
    draw(c,w,h) {
      backdrop(c,w,h);
      if (flash>0) glow(c,w*.55,h*.5,Math.max(w,h)*.8,'#ff9d3c',flash*.65);
      for (const x of rods) {
        const g=c.createLinearGradient(x-4,0,x+4,0);g.addColorStop(0,'#5a6771');g.addColorStop(.45,'#2a333b');g.addColorStop(1,'#141a1f');
        c.fillStyle=g;c.strokeStyle='#8a9ba6';c.lineWidth=1;c.beginPath();c.roundRect(x-size*.27,8,size*.54,h-16,3);c.fill();c.stroke();
      }
      const uranium=sprite(92,143,'u'),large=sprite(56,85,'ba'),small=sprite(36,56,'kr');
      for (const n of nuclei) c.drawImage(uranium,n.x-size*1.07,n.y-size*1.07,size*2.14,size*2.14);
      for (const p of parts) {
        if (p.burst) {glow(c,p.x,p.y,size*(1.6+(1-p.life)*3.4),'#ffe6ab',p.life*1.1);continue;}
        if (p.caught) {glow(c,p.x,p.y,size*1.5,'#8fb4ff',p.life);continue;}
        const r=size*(p.big?.88:.76);
        glow(c,p.x,p.y,r*2.2,hot,p.life*.5);c.globalAlpha=clamp(p.life*1.6);c.drawImage(p.big?large:small,p.x-r,p.y-r,2*r,2*r);c.globalAlpha=1;
      }
      for (const n of neutrons) neutron(c,n.x,n.y,Math.max(3.6,size*.31),n.x-n.vx*size*2,n.y-n.vy*size*2);
      if (!fired&&first) neutron(c,14,first.y,Math.max(4,size*.36));
      // Number of fissions in each round.
      {
        const box=chart(w<620),shown=rounds.slice(0,8),bw=(box.w-14)/8,x0=12,base=h-28,max=Math.max(6,...shown),tall=box.h-68;
        c.fillStyle='#0a1b27';c.beginPath();c.roundRect(6,h-box.h-6,box.w,box.h,9);c.fill();
        label(c,'spaltinger per runde',x0+3,h-box.h+11,{size:12.5,align:'left',color:'#c7dae2',halo:false});
        shown.forEach((v,i)=>{const y=v/max*tall;c.fillStyle='#ffb347';c.beginPath();c.roundRect(x0+4+i*bw,base-y,bw*.68,y,2);c.fill();
          label(c,v,x0+4+i*bw+bw*.34,base-y-9,{size:12,halo:false});label(c,i+1,x0+4+i*bw+bw*.34,base+12,{size:11.5,color:'#8fa8b5',halo:false});});
      }
    }
  };
}
