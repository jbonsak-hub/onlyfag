import {clamp} from './nucleon-engine.js?v=20261230-at1';

// A lump of uranium. One neutron starts a chain that nothing holds back.
export function createChainField({light,beam,trail,farNucleus,burst}) {
  let w=0,h=0,size=12,box=null,nuclei=[],neutrons=[],parts=[],rounds=[],count=0,quiet=0,flash=0,first=null,state='idle';
  const field={
    get count(){return count;},get rounds(){return rounds;},get done(){return state==='done';},
    fit(width,height) {
      if (w===width&&h===height) return;
      w=width;h=height;
      if (state!=='idle') field.start();
    },
    start() {
      const narrow=w<620;
      size=narrow?5.4:clamp(h*.0185,6.6,9);
      box=narrow?{w:w-16,h:104}:{w:clamp(w*.2,190,250),h:clamp(h*.4,150,190)};
      nuclei=[];neutrons=[];parts=[];rounds=[];count=0;quiet=0;flash=0;state='run';
      const area=narrow?{x:4,y:0,w:w-8,h:h-box.h-6}:{x:4,y:0,w:w-8,h};
      const gap=size*3.35,cols=Math.floor(area.w/gap),rows=Math.floor(area.h/gap),x0=area.x+(area.w-cols*gap)/2+gap/2,y0=area.y+(area.h-rows*gap)/2+gap/2;
      for (let i=0;i<cols;i++) for (let j=0;j<rows;j++) {
        const x=x0+i*gap+(Math.random()-.5)*gap*.42,y=y0+j*gap+(Math.random()-.5)*gap*.42;
        // The counts have their own corner on wide screens.
        if (narrow||x>box.w+22||y<h-box.h-22) nuclei.push({x,y});
      }
      const mx=area.x+area.w*(narrow?.5:.52),my=area.y+area.h*(narrow?.5:.42);
      first=nuclei.reduce((a,b)=>Math.hypot(a.x-mx,a.y-my)<Math.hypot(b.x-mx,b.y-my)?a:b);
      nuclei=nuclei.filter(n=>n===first||n.x>first.x||Math.abs(n.y-first.y)>size*1.6);
      first.aimed=true;
      neutrons.push({x:-10,y:first.y,vx:1,vy:0,speed:(first.x+10)/1.1,time:1.1,round:0,goal:first});
    },
    stop() {state='idle';},
    // Without motion the finished picture is shown at once.
    finish() {field.start();for (let i=0;i<2000&&state!=='done';i++) field.step(1/40);},
    step(dt) {
      if (state!=='run') {for (const p of parts) p.life-=dt*.3;parts=parts.filter(p=>p.life>0);return;}
      flash=Math.max(0,flash-dt*.8);
      for (const n of [...neutrons]) {
        n.x+=n.vx*n.speed*dt;n.y+=n.vy*n.speed*dt;n.time-=dt;
        if (n.goal&&n.time<=0) {n.gone=true;split(n.goal,n.round);}
        else if (n.x<-30||n.y<-20||n.x>w+20||n.y>h+20) n.gone=true;
      }
      neutrons=neutrons.filter(n=>!n.gone);nuclei=nuclei.filter(n=>!n.gone);
      for (const p of parts) {p.life-=dt*(p.burst?1.7:.36);if (p.v) {p.x+=p.vx*p.v*dt;p.y+=p.vy*p.v*dt;p.v*=Math.exp(-dt*2.6);}}
      parts=parts.filter(p=>p.life>0);
      quiet=neutrons.some(n=>n.goal)?0:quiet+dt;
      if (quiet>.5) state='done';
    },
    draw(c) {
      if (flash>0) light(w*.55,h*.5,Math.max(w,h)*.75,'#ff7a2a',flash*.85,h/w*1.4);
      for (const n of nuclei) farNucleus(n.x,n.y,size);
      for (const p of parts) {
        if (p.burst) {
          if (p.early) burst(p.x,p.y,size*4.6,1-p.life,12);
          else {light(p.x,p.y,size*(4+(1-p.life)*3),'#ff9c29',p.life);light(p.x,p.y,size*2.4,'#fff5bd',p.life);}
          continue;
        }
        light(p.x,p.y,size*2.6,'#ff842a',p.life*.7);
        c.globalAlpha=clamp(p.life*1.6);farNucleus(p.x,p.y,size*(p.big?.74:.62));c.globalAlpha=1;
      }
      for (const n of neutrons) trail('n',n.x-n.vx*size*2.4,n.y-n.vy*size*2.4,n.x,n.y,size*.36);
      chart(c);
    }
  };
  function split(n,round) {
    n.gone=true;count++;rounds[round]=(rounds[round]||0)+1;flash=Math.min(1,flash+.09);
    const a=Math.random()*Math.PI,start=Math.random()*6.283;
    for (const side of [0,Math.PI]) parts.push({x:n.x,y:n.y,vx:Math.cos(a+side),vy:Math.sin(a+side),v:size*5.5,life:1,big:!side});
    parts.push({x:n.x,y:n.y,burst:true,early:count<41,life:1});
    // All three neutrons find new uranium in the first rounds, and most of them
    // later. One round takes the same time for all, so the counts are easy to follow.
    const near=nuclei.filter(k=>!k.gone&&!k.aimed&&Math.hypot(k.x-n.x,k.y-n.y)<size*13).sort(()=>Math.random()-.5);
    for (let i=0;i<3;i++) {
      const goal=round<3||Math.random()<.88?near[i]:null,b=goal?Math.atan2(goal.y-n.y,goal.x-n.x):start+i*2.094+(Math.random()-.5)*1.1;
      const time=round<3?.8:.6,far=goal?Math.hypot(goal.x-n.x,goal.y-n.y):size*10;
      if (goal) goal.aimed=true;
      neutrons.push({x:n.x,y:n.y,vx:Math.cos(b),vy:Math.sin(b),speed:far/time,time:time+(goal?(Math.random()-.5)*.12:9),round:round+1,goal});
    }
  }
  // Number of fissions in each round.
  function chart(c) {
    const shown=rounds.slice(0,13),n=Math.max(9,shown.length),bw=(box.w-16)/n,left=8,base=h-24,max=Math.max(9,...shown),tall=box.h-62;
    c.save();
    c.fillStyle='#061526e6';c.strokeStyle='#3f6076';c.lineWidth=1;c.beginPath();c.roundRect(left,h-box.h-4,box.w,box.h,9);c.fill();c.stroke();
    c.textBaseline='middle';c.textAlign='left';c.fillStyle='#d5e9f3';c.font='600 12.5px system-ui,sans-serif';
    c.fillText('Spaltinger i hver runde',left+10,h-box.h+13);
    c.textAlign='center';
    shown.forEach((v,i)=>{
      const x=left+8+i*bw,y=v/max*tall;
      c.fillStyle='#ffb347';c.beginPath();c.roundRect(x+2,base-y,bw-5,y,2);c.fill();
      c.fillStyle='#fff';c.font='700 12px system-ui,sans-serif';c.fillText(v,x+bw/2,base-y-9);
      c.fillStyle='#8fa8b5';c.font='600 11.5px system-ui,sans-serif';c.fillText(i+1,x+bw/2,base+11);
    });
    c.restore();
  }
  return field;
}
