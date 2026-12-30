// The whole of the protein synthesis in one film. The time can be moved back
// and forth, so every picture is worked out from the time alone.
import {load,picture,label,glow,backdrop,clamp,lerp,smooth,easeInOut,easeOut,tau,tube,alpha,ball,ink,seeded} from '../kit/paint.js?v=20261230-ga1';
import {Zoom,letters} from '../kit/lesson.js?v=20261230-ga1';
import {globin} from '../kit/code.js?v=20261230-ga1';
import {drawCopying,polymeraseArt} from '../kit/polymerase.js?v=20261230-ga1';
import {Ribosome,ribosomeArt} from '../kit/ribosome.js?v=20261230-ga1';
import {Folding} from '../kit/fold.js?v=20261230-ga1';
import {nucleusAt} from '../start/protein-2.js?v=20261230-ga1';
const before='CTCAAACAGACACC',gene=before+globin+'AAGGTGAACGTGGATGAAGTT';
const message='AUGGUGCACCUGACUCCUGAGUAA';
// Each step: where it starts, its name and what to see.
export const steps=[
  [0,'Kjernen','Oppskriften på proteinet er et gen. Det ligger i DNA i cellekjernen.'],
  [5,'Kopien','<strong>Transkripsjon:</strong> RNA-polymerase åpner DNA og leser den ene tråden. RNA får U der DNA har A.'],
  [16,'Ut av kjernen','Kopien heter <strong>mRNA</strong>. Den går ut gjennom en pore i kjernen. DNA blir igjen.'],
  [22,'Start','Ribosomet setter seg sammen rundt mRNA og begynner ved startkodonet '+letters('AUG')+'.'],
  [28,'Kjeden','<strong>Translasjon:</strong> Hvert tRNA kommer med én aminosyre. De tre basene nederst må passe til kodonet.'],
  [48,'Stopp','Ingen tRNA passer til '+letters('UAA')+'. Kjeden slippes løs, og ribosomet deler seg.'],
  [54,'Folding','Aminosyrene trekker på hverandre, og kjeden folder seg til en bestemt form.'],
  [65,'Ferdig','Fire kjeder blir til ett <strong>hemoglobin</strong>. Det frakter oksygen i blodet.']
];
export const length=72;
// The folding is worked out once, and kept as a row of pictures.
class Record {
  constructor() {this.chain=new Folding();this.frames=[];this.rate=20;this.seconds=11;this.total=this.rate*this.seconds;}
  more(until) {
    const {chain}=this;
    while (this.frames.length<=Math.min(this.total,until)) {
      const k=this.frames.length/this.rate;chain.pull=smooth(.6,6.2,k);chain.step(.033);chain.step(.033);chain.turn=k*.16;
      if (k>8.6) {const g=chain.groups.at(-1),{R,C,p}=chain,u=.12;if (R) for (let i=0;i<chain.n;i++) {const [a,b,d]=g.r[i];for (let r=0;r<3;r++) p[3*i+r]=lerp(p[3*i+r],C[r]+R[3*r]*a+R[3*r+1]*b+R[3*r+2]*d,u);}}
      this.frames.push({p:Float32Array.from(chain.p),R:chain.R&&[...chain.R],C:chain.C&&[...chain.C],turn:chain.turn});
    }
  }
  show(k) {
    const at=clamp(k*this.rate,0,this.total);this.more(Math.ceil(at));
    const a=this.frames[Math.floor(at)],b=this.frames[Math.min(this.total,Math.ceil(at))],f=at-Math.floor(at),view=this.view??=Object.assign(Object.create(Folding.prototype),this.chain);
    view.p=a.p.map((v,i)=>v+(b.p[i]-v)*f);view.R=a.R;view.C=a.C;view.turn=lerp(a.turn,b.turn,f);return view;
  }
}
export function film(ctx) {
  const {stage}=ctx,ribo=new Ribosome(message),record=new Record(),random=seeded(4),bubbles=Array.from({length:26},()=>[random(),random(),.3+random()*.7,random()*6]);
  load(stage,'animal','hemoglobin','rbc',...ribosomeArt,...polymeraseArt);ribo.cut=1;
  let time=0,playing=false,now=-1;
  const cellSize=(w,h)=>Math.min(w*.94,h*.98*894/694),spot=(w,h)=>{const s=cellSize(w,h);return [w/2+(nucleusAt[0]-.5)*s,h/2+(nucleusAt[1]-.5)*s*694/894];},target=(w,h)=>{const s=cellSize(w,h),[x,y]=spot(w,h);return [x+s*.25,y+s*.17];};
  const zoom=new Zoom([
    {focus:(w,h)=>time<16?spot(w,h):target(w,h),draw(c,w,h) {
      backdrop(c,w,h);const s=cellSize(w,h),[x,y]=spot(w,h);picture(c,'animal',w/2,h/2,s);
      if (time<5) {
        const k=.5+.5*Math.sin(time*3),a=1-smooth(3.2,4.2,time);c.strokeStyle=alpha('#ffe08a',(.5+.4*k)*a);c.lineWidth=3;c.beginPath();c.arc(x,y,s*.088+k*3,0,tau);c.stroke();
        label(c,'cellekjerne',x,y-s*.118,{size:Math.max(12.5,s*.021),weight:700,alpha:a});
      }
      if (time>15.5&&time<23) {
        const u=clamp((time-16.6)/4.4),n=18,line=[],a=smooth(15.7,16.6,time);
        for (let i=0;i<=n;i++) {const q=Math.max(0,easeInOut(u)*1.12-i/n*.3),px=lerp(x+s*.02,x+s*.25,q);line.push([px,y-s*.01+Math.sin(q*3.1)*s*.05+Math.sin(i*.9+time*2)*s*.004*(1+q)+q*s*.17]);}
        c.save();c.globalAlpha*=a;glow(c,...line[4],s*.06,'#ff9fe0',.5);tube(c,line,s*.0085,'#e58bd0');label(c,'mRNA',line[3][0]+s*.02,line[3][1]-s*.06,{size:Math.max(13,s*.024),weight:800,color:'#ffc4ec'});c.restore();
        const far=smooth(.8,1,u);if (far>0) {const [ax,ay]=line[0];ball(c,ax+s*.01,ay-s*.012,s*.024*far,'#6d8fe6');ball(c,ax+s*.01,ay+s*.014,s*.017*far,'#2fb391');label(c,'ribosom',ax+s*.01,ay+s*.055,{size:Math.max(12.5,s*.02),weight:700,alpha:far});}
      }
    }},
    {draw(c,w,h) {
      if (time<18) copying(c,w,h);else ribosome(c,w,h);
    }}
  ],8);
  function copying(c,w,h) {
    backdrop(c,w,h,'#2a2150');const small=w<520,tile=small?22:Math.min(36,w/24),letter=tile*1.16,x=w*.54,y=h*(small?.52:.58),made=before.length-2+(gene.length-before.length-7)*Math.pow(clamp((time-6)/9.6),1.35);
    const place=drawCopying(c,w,h,{gene,made,x,y,tile,letter,time,lit:made%1>.15?Math.floor(made):-1}),size=small?12:15;
    label(c,'DNA',small?w-24:w*.955,y-letter*1.55,{size,weight:750,color:'#c7d6e2'});
    const tail=place.spot(Math.max(0,Math.ceil(made)-11));label(c,'mRNA',tail[0]-tile*1.8,Math.max(20,tail[1]),{size,weight:750,color:'#ffc4ec'});
    label(c,'RNA-polymerase',x-tile*.6,Math.min(h-14,y+tile*6.4),{size,weight:700,color:'#d9c4ff'});
  }
  // u in the ribosome: from -1 (apart) to 0 (first tRNA in place), then one for each amino acid.
  const last=ribo.last,ribosomeAt=s=>s<28?-1+clamp((s-22.4)/5):s<48?last*lerp(easeOut(clamp((s-28)/20)),clamp((s-28)/20),.72):last+.999*clamp((s-48.2)/5.4);
  function ribosome(c,w,h) {
    backdrop(c,w,h,'#123a52');for (const [bx,by,s,p] of bubbles) glow(c,bx*w,(by*h+Math.sin(time*.4+p)*9),16*s,'#8fd0ff',.1);
    const small=w<520,near=smooth(26,29,time)*(1-smooth(33,37,time)),k=Math.min(h/372,w/310),far={x:12,y:72,scale:k},close={x:10,y:32,scale:Math.min(h/185,w/190)};
    ribo.time=time;ribo.view=Object.fromEntries(Object.keys(far).map(q=>[q,lerp(far[q],close[q],near)]));
    const u=ribosomeAt(time);ribo.draw(c,w,h,time<28?Math.min(-.001,u):u);
    const at=ribo.screen(w,h),size=small?12:15,a=near*smooth(27,28.5,time);
    if (a>.02) {label(c,'mRNA',small?26:44,at(0,-22)[1]+(small?14:18),{size,weight:750,color:'#ffc4ec',alpha:a});const [x,y]=at(-38,40);label(c,'tRNA',Math.max(26,x-20),y,{size,weight:750,color:'#ffe9b0',alpha:a});}
    if (time>22.6&&time<28) label(c,'ribosom',at(0,0)[0],h-16,{size,weight:750,color:'#b9ccff',alpha:smooth(24.8,25.6,time)*(1-smooth(26.4,27.4,time))});
  }
  function fold(c,w,h) {
    const k=time-54,s=Math.min(w/68,h/60)*lerp(w<520?.51:.6,1,smooth(.6,6,k)),four=smooth(65.2,66.8,time),view=record.show(Math.min(k,record.seconds)),x=w/2,y=h*.5;
    backdrop(c,w,h,'#12384f');glow(c,x,y,s*40,'#3a8fc0',.16*smooth(2,6,k));
    if (four<1) view.draw(c,x,y,s*lerp(1,.6,four),{heme:smooth(8.4,10,k),alpha:1-four});
    const red=smooth(68.4,70,time),size=Math.min(w*.74,h*.9);
    if (four>0) picture(c,'hemoglobin',x,y,size*lerp(.8,1,four)*lerp(1,.16,easeInOut(red)),{alpha:four*(1-smooth(.75,1,red)),angle:Math.sin(time*.4)*.03});
    if (red>0) {c.save();c.globalAlpha=smooth(.35,1,red);backdrop(c,w,h,'#5d1220');picture(c,'rbc',x,y,Math.min(w*.8,h*1.15)*lerp(1.5,1,easeOut(red)),{angle:Math.sin(time*.3)*.03});c.restore();}
    label(c,'146 aminosyrer',x,h*.09,{size:w<520?12.5:15,weight:700,alpha:smooth(.2,.9,k)*(1-smooth(2.2,3.2,k))});
  }
  const box=ctx.controls;
  box.innerHTML=`<div class="ov-player"><button type="button" class="ov-play" aria-label="Spill av"></button><div class="ov-line"><input type="range" min="0" max="${length}" step="0.1" value="0" aria-label="Tid i filmen"><div class="ov-steps">${steps.map(([start,name],i)=>`<button type="button" data-step="${i}" style="--at:${start/length};--wide:${((steps[i+1]?.[0]??length)-start)/length}">${name}</button>`).join('')}</div></div></div>`;
  const caption=ctx.body,play=box.querySelector('.ov-play'),slider=box.querySelector('input');
  const icon=()=>{play.innerHTML=playing?'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h3.6v14H7zM13.4 5H17v14h-3.6z" fill="currentColor"/></svg>':'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z" fill="currentColor"/></svg>';play.setAttribute('aria-label',playing?'Pause':time>=length?'Spill på nytt':'Spill av');};
  function tell() {
    const i=steps.findLastIndex(([start])=>time>=start-.001);slider.value=time;slider.style.setProperty('--done',time/length);
    slider.setAttribute('aria-valuetext',steps[i][1]);
    if (i===now) return;now=i;caption.innerHTML=`<p>${steps[i][2]}</p>`;ctx.describe(steps[i][2].replace(/<[^>]+>/g,''));
    for (const b of box.querySelectorAll('[data-step]')) b.toggleAttribute('data-on',Number(b.dataset.step)===i);
    const row=box.querySelector('.ov-steps'),b=row.children[i];row.scrollTo({left:b.offsetLeft-row.offsetLeft-(row.clientWidth-b.offsetWidth)/2,behavior:stage.reduced?'instant':'smooth'});
  }
  const jump=s=>{time=clamp(s,0,length);tell();icon();stage.wake();};
  play.onclick=()=>{if (time>=length) time=0;playing=!playing;icon();tell();stage.wake();};
  slider.addEventListener('input',()=>{playing=false;jump(Number(slider.value));});
  box.addEventListener('click',event=>{const b=event.target.closest('[data-step]');if (b) jump(steps[b.dataset.step][0]+(stage.reduced?2.5:.05));});
  ctx.canvas.addEventListener('click',()=>play.click());ctx.canvas.style.cursor='pointer';
  tell();icon();
  return {
    busy:()=>playing,idle:()=>!playing&&record.frames.length>record.total,
    step(dt) {
      if (playing) {time=Math.min(length,time+dt);if (time>=length) {playing=false;icon();}tell();}
      // The folding is prepared a little at a time.
      else if (record.frames.length<=record.total) record.more(record.frames.length+1);
      if (time>40) record.more(record.frames.length+1);
    },
    draw(c,w,h) {
      zoom.at=time<16?easeInOut(clamp((time-3.4)/2.2))-easeInOut(clamp((time-14.8)/1.6)):time<22.6?easeInOut(clamp((time-20.8)/1.8)):1;
      if (time<16&&time>14.8) zoom.at=1-easeInOut(clamp((time-14.8)/1.4));
      const out=smooth(53.2,54.4,time);
      if (out<1) {backdrop(c,w,h);if (time>=22.6) ribosome(c,w,h);else zoom.draw(c,w,h);}
      if (out>0) {c.save();c.globalAlpha=out;fold(c,w,h);c.restore();}
    }
  };
}
