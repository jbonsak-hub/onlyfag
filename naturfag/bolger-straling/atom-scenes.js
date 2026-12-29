// Small looping scenes used as figures in the exercises about radiation.
import {createStage,Nucleus,backdrop,glow,drawBall,photon,streak,label,clamp,lerp,smooth,easeOut} from './nucleon-engine.js?v=20261230-ra4';
import {drawRay} from './rays.js?v=20261230-ra4';

export const sceneFigure=(id,text)=>`<div class="nk-stage as-stage"><canvas data-atom-scene="${id}" role="img" aria-label="${text}"></canvas></div>`;
const tau=Math.PI*2;
function shells(c,x,y,radii) {c.strokeStyle='#5d7f9466';c.lineWidth=1.4;for (const r of radii) {c.beginPath();c.arc(x,y,r,0,tau);c.stroke();}}
const electron=(c,x,y,r)=>{glow(c,x,y,r*2.6,'#76eea4',.55);drawBall(c,'e',x,y,r);c.strokeStyle='#0b3a22';c.lineWidth=Math.max(1.4,r*.24);c.lineCap='round';c.beginPath();c.moveTo(x-r*.42,y);c.lineTo(x+r*.42,y);c.stroke();};

// A fast particle passes a neutral atom and knocks out one electron.
// The scene loops, or waits for hit() when once is set.
export function ionisingScene(canvas,{once=false,kind='beta',onEnd}={}) {
  const nucleus=new Nucleus(3,4,{seed:3});
  let geo,t=once?-1:0,ended=false;
  const T=5.2,hit=1.1;
  const place=(shell,phase,time)=>{const a=phase+time*(shell?-.75:1.2);return [geo.x+Math.cos(a)*geo.r[shell],geo.y+Math.sin(a)*geo.r[shell]];};
  const stage=createStage(canvas,null,{
    resize(w,h) {const m=Math.min(h,w*.8);geo={w,h,x:w*.5,y:h*.54,u:m*.036,r:[m*.2,m*.36]};},
    step(dt) {
      nucleus.step(dt);
      if (t>=0) {t+=dt;if (once) {if (t>3.2&&!ended) {ended=true;onEnd?.();}}else if (t>T) t=0;}
    },
    draw(c,w,h) {
      const {x,y,u,r}=geo,now=Math.max(0,t);backdrop(c,w,h);shells(c,x,y,r);
      nucleus.draw(c,x,y,u);
      for (const [shell,phase] of [[0,.3],[0,.3+Math.PI]]) electron(c,...place(shell,phase,stage.time),u*.62);
      // The outer electron is aimed so that the ray meets it at the top.
      const spin=stage.time-now,meet=[x,y-r[1]],before=t<hit;
      if (t<0) electron(c,...place(1,-Math.PI/2,stage.time),u*.62);
      else if (before) electron(c,x+Math.cos(-Math.PI/2+(hit-t)*.75)*r[1],y+Math.sin(-Math.PI/2+(hit-t)*.75)*r[1],u*.62);
      else {const d=(t-hit)*h*.42,a=-.62;if (d<w) electron(c,meet[0]+Math.cos(a)*d,meet[1]+Math.sin(a)*d,u*.62);}
      if (t>=0) {const p=(t-hit)*h*.95+meet[0]-u*.7;if (p<w+60) drawRay(c,kind,p,meet[1]-u*.3+(before?0:(t-hit)*h*.04),before?0:.04,u*1.05,stage.time*4);if (!before) glow(c,...meet,u*5*(1+(t-hit)),'#fff0b0',1-(t-hit)*1.6);}
    }
  });
  return {stage,hit(){t=0;ended=false;stage.pause(false);stage.wake();},dispose:()=>stage.dispose()};
}

// Two loops side by side: A shows an electron leaving a shell, B shows a
// neutron that becomes a proton while an electron leaves the nucleus.
export function mountElectronOrigins(root) {
  const canvas=root.querySelector('canvas'),a=new Nucleus(3,4,{seed:3}),b=new Nucleus(3,5,{seed:6});
  let geo,t=0,from=null,ray=null;
  const stage=createStage(canvas,null,{
    resize(w,h) {const tall=w<h*1.25;geo={w,h,tall,m:tall?Math.min(w*.8,h*.48):Math.min(h*.92,w*.46),at:tall?[[w*.5,h*.25],[w*.5,h*.75]]:[[w*.25,h*.53],[w*.75,h*.53]]};},
    step(dt) {
      t+=dt;a.step(dt);b.step(dt);b.shake=smooth(.2,1.4,t)*(t<1.5?1:0);
      if (t>1.5&&!ray) {from=b.convert('n','p');ray={a:-.7};}
      if (t>5.4) {t=0;ray=null;from.kind='n';}
    },
    draw(c,w,h) {
      backdrop(c,w,h);const {m,at,tall}=geo,u=m*.047,r=[m*.24,m*.4];
      c.strokeStyle='#ffffff24';c.lineWidth=1.5;c.beginPath();if (tall) {c.moveTo(16,h/2);c.lineTo(w-16,h/2);} else {c.moveTo(w/2,14);c.lineTo(w/2,h-14);}c.stroke();
      for (const [i,[x,y]] of at.entries()) {
        c.save();c.beginPath();if (tall) c.rect(0,i*h/2,w,h/2);else c.rect(i*w/2,0,w/2,h);c.clip();
        shells(c,x,y,r);
        const nucleus=i?b:a;nucleus.draw(c,x,y,u);
        for (const k of [0,1]) electron(c,x+Math.cos(stage.time*1.2+k*Math.PI+i)*r[0],y+Math.sin(stage.time*1.2+k*Math.PI+i)*r[0],u*.6);
        const free=!i&&t>1.5,q=-.9+(t-1.5)*-.75;
        if (free) {const d=(t-1.5)*m*.5;electron(c,x+Math.cos(-.9)*r[1]+Math.cos(-.35)*d,y+Math.sin(-.9)*r[1]+Math.sin(-.35)*d,u*.6);}
        else electron(c,x+Math.cos(q)*r[1],y+Math.sin(q)*r[1],u*.6);
        if (i&&ray) {const [px,py]=b.locate(from,x,y,u),d=(t-1.5)*m*.62;glow(c,px,py,u*4,'#fff0b0',1-(t-1.5)*1.2);electron(c,px+Math.cos(ray.a)*d,py+Math.sin(ray.a)*d,u*.6);}
        c.restore();
        label(c,i?'B':'A',tall?26:i*w/2+26,tall?i*h/2+26:26,{size:19,weight:800});
      }
    }
  });
  return ()=>stage.dispose();
}

// An excited nucleus calms down and sends out a photon.
export function mountGammaScene(root) {
  const canvas=root.querySelector('canvas'),nucleus=new Nucleus(6,7,{seed:4});let t=0,geo;
  const stage=createStage(canvas,null,{
    resize(w,h) {geo={x:w*.36,y:h*.5,u:Math.min(h*.085,w*.055)};},
    step(dt) {t+=dt;if (t>5) t=0;nucleus.shake=t<2?1.1:Math.max(0,1.1-(t-2)*4);nucleus.step(dt);},
    draw(c,w,h) {
      const {x,y,u}=geo,hot=t<2?.75+.2*Math.sin(t*9):Math.max(0,.95-(t-2)*1.6);backdrop(c,w,h);
      glow(c,x,y,u*8,'#ffcf6a',hot);nucleus.draw(c,x,y,u);
      if (t>=2||stage.reduced) {const d=stage.reduced&&t<2?w*.4:(t-2)*w*.36;photon(c,x+u*2+d,y-d*.1,-.1,u*2,'#75cbe7',clamp(d/u),stage.time*12);if (d>u*3) label(c,'gammafoton',Math.min(w-52,x+u*2+d),y-d*.1-u*2.3,{size:14,color:'#a9def2',alpha:clamp((d-u*3)/u)});}
      label(c,t<2?'eksitert kjerne':'',x,h-24,{size:14,color:'#ffe2a0'});
    }
  });
  return ()=>stage.dispose();
}
