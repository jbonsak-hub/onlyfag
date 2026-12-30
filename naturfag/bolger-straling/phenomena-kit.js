// Shared parts for the exercises about wave phenomena: layout, dragging in a
// scene, a series of goals, water-like wave fields and simple tones.
import {createStage,clamp} from './nucleon-engine.js?v=20261230-at1';
import {goalsHtml,tickGoal,speak,shuffled} from './task-kit.js?v=20261230-at1';

export const tau=2*Math.PI;
export const soundSpeed=340;
export const capital=text=>text[0].toUpperCase()+text.slice(1);
export const numberText=(value,digits=0)=>value.toLocaleString('nb-NO',{minimumFractionDigits:digits,maximumFractionDigits:digits,useGrouping:Math.abs(value)>=10000}).replace('-','−');

export const range=(name,text,{min=0,max=100,step=1,value=50}={})=>`<label class="ph-range"><span>${text}</span><input type="range" data-ph="${name}" min="${min}" max="${max}" step="${step}" value="${value}"></label>`;
export const buttons=(name,text,list)=>`<div class="rt-buttons ph-buttons" role="group" aria-label="${text}">${list.map(([id,label])=>`<button type="button" data-${name}="${id}">${label}</button>`).join('')}</div>`;
// The scene to the left, the goals and the controls to the right.
export const workHtml=({goals,controls='',tall=false,below=''})=>`<div class="tk nt-work ph-work"${tall?' data-tall':''}><div><div class="nk-stage ph-stage"><canvas role="img" tabindex="-1"></canvas></div>${below}</div><div class="nt-side">${goalsHtml(goals,{hideLater:true})}<div class="ph-controls">${controls}</div><div class="ph-ask"></div><p class="tk-say" role="status"></p></div></div>`;

// Takes the goals one at a time and marks the exercise as solved after the last one.
export function goalRunner(card,{onCheck},count,{onDone}={}) {
  const say=card.querySelector('.tk-say'),ask=card.querySelector('.ph-ask');
  const run={
    at:0,
    say:(text,ok)=>speak(say,text,ok),
    get done(){return run.at>=count;},
    reach(text) {
      tickGoal(card,run.at);run.at++;speak(say,text,true);
      if (run.done) {onCheck(true);onDone?.();}
    },
    // A choice that belongs to the current goal. Numbers keep their order, other choices are shuffled.
    choose(options,correct,right,wrong) {
      const list=options.map((o,i)=>`<button type="button" data-i="${i}">${o}</button>`);
      ask.innerHTML=`<div class="nt-choices"${options.every(o=>o.length<9)?' data-row':''}>${(options.every(o=>/\d/.test(o))?list:shuffled(list)).join('')}</div>`;
      ask.firstElementChild.addEventListener('click',event=>{
        const b=event.target.closest('button');if (!b) return;
        const i=Number(b.dataset.i);
        if (i!==correct) {b.dataset.ok='false';speak(say,typeof wrong==='function'?wrong(i):wrong,false);return;}
        ask.replaceChildren();right();
      });
    },
    clear(){ask.replaceChildren();}
  };
  return run;
}

export function scene(card,parts) {
  const canvas=card.querySelector('canvas'),stage=createStage(canvas,null,parts);
  let id=null;
  const at=event=>{const box=canvas.getBoundingClientRect();return [event.clientX-box.left,event.clientY-box.top];};
  if (parts.down) {
    canvas.addEventListener('pointerdown',event=>{
      if (event.button||id!==null||parts.down(...at(event))===false) return;
      id=event.pointerId;canvas.setPointerCapture?.(id);canvas.dataset.holding='';stage.wake();
    });
    canvas.addEventListener('pointermove',event=>{
      if (event.pointerId===id) {parts.move?.(...at(event));stage.wake();}
      else if (id===null&&event.pointerType==='mouse') canvas.style.cursor=parts.hover?.(...at(event))??'';
    });
    const end=event=>{if (event.pointerId!==id) return;id=null;delete canvas.dataset.holding;parts.up?.();stage.wake();};
    canvas.addEventListener('pointerup',end);canvas.addEventListener('pointercancel',end);
    // The page may still scroll when the finger is not on something to drag.
    canvas.addEventListener('touchstart',event=>{const t=event.touches[0],box=canvas.getBoundingClientRect();if (!parts.grabs||parts.grabs(t.clientX-box.left,t.clientY-box.top)) event.preventDefault();},{passive:false});
  }
  if (parts.nudge) {
    canvas.tabIndex=0;canvas.setAttribute('role','application');canvas.setAttribute('aria-description','Flytt med piltastene.');
    canvas.addEventListener('keydown',event=>{
      const way={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[event.key];
      if (way&&!event.ctrlKey&&!event.metaKey&&!event.altKey) {event.preventDefault();parts.nudge(...way);stage.wake();}
    });
  }
  stage.describe=text=>canvas.setAttribute('aria-label',text);
  return stage;
}
export function inputs(card,on) {
  for (const input of card.querySelectorAll('[data-ph]')) input.addEventListener('input',()=>on(input.dataset.ph,Number(input.value),input));
  return Object.fromEntries([...card.querySelectorAll('[data-ph]')].map(input=>[input.dataset.ph,input]));
}

// A wave field from many small sources. The two parts are found once, and the
// animation only turns the phase, so the water can move smoothly.
export class WaveField {
  constructor(columns=170){this.columns=columns;this.canvas=document.createElement('canvas');}
  solve(w,h,at) {
    const nx=this.columns,ny=Math.max(8,Math.round(nx*h/w));
    if (this.canvas.width!==nx||this.canvas.height!==ny) {this.canvas.width=nx;this.canvas.height=ny;this.image=this.canvas.getContext('2d').createImageData(nx,ny);}
    this.re=new Float32Array(nx*ny);this.im=new Float32Array(nx*ny);this.on=new Uint8Array(nx*ny);
    for (let j=0,i=0;j<ny;j++) for (let k=0;k<nx;k++,i++) {
      const v=at((k+.5)/nx*w,(j+.5)/ny*h);
      if (v) {this.on[i]=1;[this.re[i],this.im[i]]=v;}
    }
  }
  paint(c,w,h,phase,colors) {
    const {re,im,on,image}=this,C=Math.cos(phase),S=Math.sin(phase),d=image.data;colors=colors();
    for (let i=0,p=0;i<re.length;i++,p+=4) {
      if (!on[i]) {d[p+3]=0;continue;}
      const v=clamp((re[i]*C+im[i]*S)*.42+.5),n=Math.round(v*255)*4;
      d[p]=colors[n];d[p+1]=colors[n+1];d[p+2]=colors[n+2];d[p+3]=colors[n+3];
    }
    this.canvas.getContext('2d').putImageData(image,0,0);
    c.save();c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';c.drawImage(this.canvas,0,0,w,h);c.restore();
  }
}
// Points along an opening act as sources. `length` is the wavelength.
export function openingField(x0,y0,y1,length) {
  const n=Math.max(6,Math.ceil((y1-y0)/length*9)),ds=(y1-y0)/n,k=tau/length,list=Array.from({length:n},(_,i)=>y0+(i+.5)*ds);
  return (x,y)=>{
    let re=0,im=0;
    for (const s of list) {
      const dx=x-x0,dy=y-s,r=Math.hypot(dx,dy)||1,a=ds/Math.sqrt(length*Math.max(r,length*.18))*(.75+.25*dx/r),p=k*r-Math.PI/4;
      re+=a*Math.cos(p);im+=a*Math.sin(p);
    }
    return [re,im];
  };
}
export const strength=([re,im])=>Math.hypot(re,im);
export function colorScale(stops) {
  let data;
  return ()=>{
    if (data) return data;
    const canvas=document.createElement('canvas');canvas.width=256;canvas.height=1;
    const c=canvas.getContext('2d'),g=c.createLinearGradient(0,0,256,0);
    stops.forEach(([at,color])=>g.addColorStop(at,color));c.fillStyle=g;c.fillRect(0,0,256,1);
    return data=c.getImageData(0,0,256,1).data;
  };
}

// Quiet tones, started by a button. They stop when the exercise is left.
export function tones(button,canvas,setup,{on='Slå på lyd',off='Slå av lyd'}={}) {
  let audio=null,nodes=null;
  const show=()=>{button.textContent=audio?off:on;button.setAttribute('aria-pressed',String(!!audio));};
  const stop=()=>{if (!audio) return;audio.close();audio=nodes=null;show();};
  const seen=new IntersectionObserver(([entry])=>{if (!entry.isIntersecting) stop();});
  seen.observe(canvas);
  button.addEventListener('click',()=>{
    if (audio) return stop();
    const Audio=globalThis.AudioContext||globalThis.webkitAudioContext;
    if (!Audio) {button.disabled=true;return;}
    audio=new Audio();nodes=setup(audio);show();tool.update?.(nodes,audio);
  });
  const hide=()=>{if (document.hidden) stop();};
  document.addEventListener('visibilitychange',hide);
  const tool={
    update:null,
    refresh(){if (audio) tool.update?.(nodes,audio);},
    get playing(){return !!audio;},stop,
    dispose(){stop();seen.disconnect();document.removeEventListener('visibilitychange',hide);}
  };
  show();
  return tool;
}
export const glide=(param,value,audio,time=.04)=>param.setTargetAtTime(value,audio.currentTime,time);
