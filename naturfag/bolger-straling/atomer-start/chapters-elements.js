import {backdrop,glow,label,clamp,lerp,smooth,easeInOut,seeded} from '../nucleon-engine.js?v=20261230-bs1';
import {Rays,drawSpectrum,drawElectron,arrow,across,hue,colourName,tau} from './atom-kit.js?v=20261230-bs1';
import {makeStars,brightStar} from './chapters-sky.js?v=20261230-bs1';
import {speaker,setTask} from './chapters-atom.js?v=20261230-bs1';
import {elements,elementById,starElements,stars} from './elements.js?v=20261230-bs1';

const capital=text=>text[0].toUpperCase()+text.slice(1);
const shuffle=list=>{for (let i=list.length-1;i>0;i--) {const j=Math.floor(Math.random()*(i+1));[list[i],list[j]]=[list[j],list[i]];}return list;};
const nextButton=(text,run)=>{
  const row=document.createElement('div');row.className='r2-row a2-next';
  const button=document.createElement('button');button.type='button';button.textContent=text;button.addEventListener('click',run);
  row.append(button);return row;
};
const span={from:390,to:780};

export const fingerprintChapter={id:'fingeravtrykk',nav:'Fingeravtrykk',title:'Hvert stoff har sitt eget mønster',mount(ctx) {
  const {stage}=ctx,rays=new Rays();
  let mode='level',nm=655,shown=655,held=false,beat=.4,glowing=0,task,solved=0,recent=[],round=null,guide=0,range;
  ctx.describe('To energinivåer i et atom. Elektronet faller fra det øverste til det nederste, og lyset lander i et spekter.');
  ctx.say('<p>Alle andre grunnstoffer har flere protoner enn hydrogen. Da ligger energinivåene andre steder.</p><p>Dra det øverste nivået opp eller ned. Hva skjer med lyset?</p>');
  const say=speaker(ctx);
  stage.canvas.dataset.grab='';
  range=ctx.controls('<label class="r2-range">Flytt nivået<input type="range" id="a2-level" min="0" max="100" step="1" value="13"></label>').querySelector('input');
  range.addEventListener('input',()=>move(700-Number(range.value)*2.9));
  task=ctx.task('Få atomet til å lyse <strong>grønt</strong>.');
  ctx.lesson('<p>Avstanden mellom nivåene bestemmer fargen. Hvert grunnstoff har sine egne nivåer, og lager sitt eget mønster av linjer. Ingen andre stoffer har det samme.</p><p>Derfor fungerer et linjespekter som et <strong>fingeravtrykk</strong>.</p>');
  function move(value) {nm=clamp(value,410,700);range.value=Math.round((700-nm)/2.9);range.setAttribute('aria-valuetext',colourName(nm)+' lys');stage.wake();}
  const layout=()=>{
    const w=stage.width,h=stage.height;
    return {box:{x:w*.25,y:h*.12,w:w*.5,h:h*.5},strip:{x:w*.06,y:h*.74,w:w*.88,h:h*.15,...span}};
  };
  // Photon energy as a share of the height of the picture.
  const heightFor=(box,value)=>box.y+box.h*(1-(1240/value-.9)/2.2);
  const nmFor=(box,y)=>1240/((1-(y-box.y)/box.h)*2.2+.9);

  function lab() {
    mode='lab';rays.clear();stage.canvas.dataset.grab='';
    ctx.heading('Finn det ukjente stoffet');ctx.clear('text','controls','task','learn','extra');say('');
    deal();
  }
  function deal() {
    const mix=solved>=3&&solved%3===0,count=mix?2:1;
    let pool=shuffle(elements.filter(e=>!recent.includes(e.id)));
    const target=pool.slice(0,count);
    // At least one of the others has a line close to one of the unknown lines.
    const near=e=>Math.min(...e.lines.map(([a])=>Math.min(...target[0].lines.map(([b])=>Math.abs(a-b)))));
    const rest=elements.filter(e=>!target.includes(e)),close=shuffle([...rest].sort((a,b)=>near(a)-near(b)).slice(0,4));
    const options=shuffle([...target,close[0],...shuffle(rest.filter(e=>e!==close[0]))].slice(0,4));
    recent=[...recent,...target.map(e=>e.id)].slice(-10);
    round={target,options,found:[],done:false,t:0};guide=0;glowing=stage.reduced?1:0;
    ctx.describe(`Spekteret til ${mix?'en blanding av to ukjente stoffer':'et ukjent stoff'}, og under det spektrene til ${options.map(e=>e.name).join(', ')}.`);
    ctx.clear('learn','extra');say('');
    task=ctx.task(mix?'Nå er det <strong>to</strong> stoffer i røret. Hvilke?':'Hvilket stoff er i røret?',{choices:options.map(e=>capital(e.name)),correct:target.map(e=>options.indexOf(e)),wide:true,
      onPart(i) {found(i);return `${capital(options[i].name)} er riktig. Noen linjer er ikke forklart ennå.`;},
      onRight(i) {found(i);finish();},
      wrong(i) {
        const e=options[i],missing=e.lines.find(([a])=>!target.some(t=>t.lines.some(([b])=>Math.abs(a-b)<1.2)))||e.lines[0];
        guide=missing[0];stage.wake();
        return `${capital(e.name)} har en linje ved den hvite streken. Den mangler i det ukjente lyset.`;
      }});
    stage.wake();
  }
  function found(i) {const e=round.options[i];if (!round.found.includes(e)) round.found.push(e);guide=0;stage.wake();}
  function finish() {
    round.done=true;solved++;
    task.complete(`Det var ${round.target.map(t=>t.name).join(' og ')}. Alle linjene passer.`);
    ctx.explain(round.target.map(t=>`<p>${t.fact}</p>`).join(''));
    const row=nextButton('Nytt stoff',deal),count=document.createElement('span');
    count.className='r2-count';count.textContent=solved+' løst';row.append(count);ctx.extra(row);
    if (solved===3) ctx.finish();
  }
  const rows=()=>{
    const w=stage.width,h=stage.height,x=w*.05,wide=w*.9,small=h<380;
    const tube={x:w*.3,y:h*.045,w:w*.4,h:clamp(h*.075,20,38)},top={x,y:tube.y+tube.h+h*.075,w:wide,h:h*.135,...span};
    const start=top.y+top.h+h*.085,pitch=(h-start-(small?4:8))/4;
    return {tube,top,refs:[0,1,2,3].map(i=>({x,y:start+i*pitch,w:wide,h:pitch*.55,...span}))};
  };
  return {
    pointer:{
      down(x,y) {
        held=true;
        if (mode==='level') {const {box}=layout();if (y<box.y+box.h+10) move(nmFor(box,y));else held=false;}
        else aim(x);
      },
      move(x,y) {if (!held) return;if (mode==='level') move(nmFor(layout().box,y));else aim(x);},
      up() {held=false;},cancel() {held=false;}
    },
    hover(x) {if (mode==='lab'&&round&&!round.done&&!held) aim(x);},
    key(event) {
      const by={ArrowUp:-4,ArrowRight:mode==='lab'?3:-4,ArrowDown:4,ArrowLeft:mode==='lab'?-3:4}[event.key];
      if (!by) return false;
      if (mode==='level') move(nm+by);else {guide=clamp((guide||580)+by,span.from,span.to);stage.wake();}
      return true;
    },
    step(dt) {
      shown+=(nm-shown)*Math.min(1,dt*(stage.reduced?99:14));rays.step(dt);
      if (mode==='lab') {glowing=Math.min(1,glowing+dt*1.6);if (round) round.t+=dt;return;}
      if (!stage.reduced) {
        const was=beat;beat=(beat+dt/1.7)%1;
        if (was<.42&&beat>=.42) {
          const at=nm;rays.add({nm:at,seconds:.8,size:clamp(stage.width*.03,14,22),path:()=>{const {box,strip}=layout();return [[box.x+box.w*.5,heightFor(box,at)*.35+(box.y+box.h)*.65],[across(strip,at),strip.y+strip.h/2]];}});
        }
      }
      if (!task.done&&Math.abs(shown-nm)<2&&nm>505&&nm<563&&(!held||stage.reduced)) {
        task.complete('Grønt lys.');ctx.clear('text');ctx.reveal();ctx.extra(nextButton('Finn et ukjent stoff',lab));
      }
    },
    draw(c,w,h) {
      backdrop(c,w,h);
      if (mode==='level') levels(c,w,h);else bench(c,w,h);
      rays.draw(c,stage.time);
    }
  };
  function aim(x) {const {top}=rows();guide=clamp(lerp(span.from,span.to,(x-top.x)/top.w),span.from,span.to);stage.wake();}
  function levels(c,w,h) {
    const {box,strip}=layout(),low=box.y+box.h,high=heightFor(box,shown),color=hue(shown);
    c.lineCap='round';
    c.strokeStyle='#a9c6d3';c.lineWidth=3;c.beginPath();c.moveTo(box.x,low);c.lineTo(box.x+box.w,low);c.stroke();
    c.strokeStyle='#eafff3';c.lineWidth=held?5:4;c.beginPath();c.moveTo(box.x,high);c.lineTo(box.x+box.w,high);c.stroke();
    // Handle.
    const hx=box.x+box.w+8;c.fillStyle='#b9f3d3';c.beginPath();c.roundRect(hx,high-17,30,34,9);c.fill();
    c.strokeStyle='#0a3a2c';c.lineWidth=2.4;c.lineJoin='round';c.beginPath();c.moveTo(hx+10,high-4);c.lineTo(hx+15,high-9);c.lineTo(hx+20,high-4);c.moveTo(hx+10,high+4);c.lineTo(hx+15,high+9);c.lineTo(hx+20,high+4);c.stroke();
    glow(c,box.x+box.w*.5,(high+low)/2,(low-high)*.55,color,.35);
    arrow(c,box.x+box.w*.5,high,box.x+box.w*.5,low-3,color,{width:4.5,head:10});
    const y=stage.reduced?high:lerp(high,low,smooth(.3,.42,beat)*(1-smooth(.86,.97,beat)));
    drawElectron(c,box.x+box.w*.18,y,9);
    label(c,colourName(shown)+' lys',box.x+box.w*.5+16,(high+low)/2,{size:14.5,align:'left',color:hue(shown,.4)});
    drawSpectrum(c,strip,{lines:[{nm:shown,power:1}],ticks:true});
  }
  function lamp(c,{x,y,w,h},color) {
    const f=glowing*(stage.reduced?1:.94+.06*Math.sin(stage.time*29));
    for (let i=0;i<4;i++) glow(c,x+w*(i+.5)/4,y+h/2,h*2,color,.55*f);
    c.strokeStyle='#93b2c1';c.lineWidth=2;c.beginPath();c.moveTo(x-w*.18,y+h/2);c.lineTo(x+h*.5,y+h/2);c.moveTo(x+w-h*.5,y+h/2);c.lineTo(x+w*1.18,y+h/2);c.stroke();
    c.beginPath();c.roundRect(x,y,w,h,h/2);c.fillStyle='#0a1c28aa';c.fill();c.save();c.globalAlpha=.62*f;c.fillStyle=color;c.fill();c.restore();
    c.strokeStyle='#e2f1f7';c.lineWidth=1.8;c.stroke();
    c.save();c.globalAlpha=.8*f;c.strokeStyle='#fff';c.lineWidth=h*.12;c.beginPath();c.moveTo(x+h*.6,y+h*.32);c.lineTo(x+w-h*.6,y+h*.32);c.stroke();c.restore();
  }
  function bench(c,w,h) {
    const {tube,top,refs}=rows(),size=h<380?12:13.5,both=round.target.length>1;
    // Two glows mix to one colour.
    lamp(c,tube,round.target[0].glow);if (both) {c.save();c.globalAlpha=.5;lamp(c,tube,round.target[1].glow);c.restore();}
    label(c,both?'to ukjente stoffer':'ukjent stoff',top.x,top.y-size*.8,{size,align:'left'});
    const unknown=round.target.flatMap(t=>t.lines);
    drawSpectrum(c,top,{lines:unknown.map(([nm,p])=>({nm,power:p*glowing}))});
    refs.forEach((box,i)=>{
      const e=round.options[i],hit=round.found.includes(e);
      if (hit) {
        c.save();c.globalAlpha=.8;
        for (const [a] of e.lines) {const px=across(box,a);c.strokeStyle=hue(a,.3);c.lineWidth=1.4;c.setLineDash([2,4]);c.beginPath();c.moveTo(px,top.y+top.h);c.lineTo(px,box.y);c.stroke();}
        c.setLineDash([]);c.restore();
        c.strokeStyle='#8fe3c4';c.lineWidth=2.4;c.beginPath();const pad=h<380?2:4;c.roundRect(box.x-pad,box.y-pad,box.w+2*pad,box.h+2*pad,8);c.stroke();
      }
      c.save();c.globalAlpha=round.done&&!hit?.4:1;
      drawSpectrum(c,box,{lines:e.lines.map(([nm,power])=>({nm,power}))});
      label(c,capital(e.name),box.x,box.y-size*.8,{size,align:'left',color:hit?'#a8f0d3':'#dbe8ee'});
      c.restore();
    });
    if (guide&&!round.done) {
      const x=across(top,guide),last=refs[3];
      c.save();c.strokeStyle='#ffffffcc';c.lineWidth=1.4;c.beginPath();c.moveTo(x,top.y-5);c.lineTo(x,last.y+last.h+3);c.stroke();
      c.fillStyle='#fff';c.beginPath();c.moveTo(x-5,top.y-11);c.lineTo(x+5,top.y-11);c.lineTo(x,top.y-4);c.fill();c.restore();
    }
  }
}};

const view={from:386,to:690};
export const readChapter={id:'stjerna',nav:'Les stjerna',title:'Nå kan du lese lyset',mount(ctx) {
  const {stage}=ctx,sky=makeStars(120,63),random=seeded(12),streams=Array.from({length:90},random);
  let star=stars[0],chosen=new Set(),mode='star',fade=1,zoom=0,helium=0,task,done=false,order=[],read=0;
  const say=speaker(ctx);
  ctx.say('<p>Her er lyset fra Sirius igjen. Velg et stoff, og se om linjene passer til de mørke linjene.</p>');
  chips();ask();
  ctx.lesson('<p>Vi vet hva stjernene er laget av, fordi hvert stoff tar bort sine egne farger. Lyset har båret med seg svaret helt hit.</p>');

  function chips() {
    ctx.controls(`<div class="a2-chips" role="group" aria-label="Velg stoffer">${starElements.map(e=>`<button type="button" data-element="${e.id}" aria-pressed="false">${capital(e.name)}</button>`).join('')}</div>`)
      .addEventListener('click',event=>{
        const button=event.target.closest('[data-element]');if (!button||done) return;
        const id=button.dataset.element,add=!chosen.has(id);
        if (add) chosen.add(id);else chosen.delete(id);
        button.setAttribute('aria-pressed',String(add));check(add?id:'');stage.wake();
      });
  }
  function total() {return starElements.filter(e=>star.depth[e.id]).reduce((sum,e)=>sum+e.lines.length,0);}
  function solvedLines() {return starElements.filter(e=>star.depth[e.id]&&chosen.has(e.id)).reduce((sum,e)=>sum+e.lines.length,0);}
  function count() {return `Forklar alle de mørke linjene. <strong>${solvedLines()}&nbsp;av&nbsp;${total()}</strong>`;}
  function ask() {
    task=ctx.task(count());done=false;fade=stage.reduced?1:0;
    ctx.describe(`Lyset fra ${star.name} med ${total()} mørke linjer. Under vises linjene til stoffene du velger.`);
  }
  function check(added) {
    const wrong=[...chosen].filter(id=>!star.depth[id]),name=id=>capital(starElements.find(e=>e.id===id).name);
    say(added?star.depth[added]?`${name(added)} passer.`:`${name(added)} passer ikke. Linjene mangler i lyset.`:'');
    if (solvedLines()===total()&&!wrong.length) complete();
    else {setTask(task,count());task.hint(solvedLines()===total()?`${name(wrong[0])} må bort. Det finnes ikke i dette lyset.`:'');}
  }
  function complete() {
    done=true;say('');
    const names=starElements.filter(e=>star.depth[e.id]).map(e=>e.name),list=names.length>1?names.slice(0,-1).join(', ')+' og '+names.at(-1):names[0];
    stage.wake();
    if (star.id==='sirius') {
      task.complete('Det er hydrogen i Sirius.');ctx.clear('text','controls');ctx.reveal();
      ctx.extra(nextButton('Se på sola',()=>show(stars[1],'Sola har mange flere linjer')));
    } else if (star.id==='sun') {
      task.complete(`I sola er det ${list}.`);ctx.clear('controls');
      ctx.explain('<p>Forskere har funnet nesten 70 grunnstoffer i sola på denne måten. Ett av dem hadde ingen sett før.</p>');
      ctx.extra(nextButton('Se det nye stoffet',eclipse));
    } else {
      read++;task.complete(`I ${star.name} er det ${list}.`);ctx.clear('controls');ctx.explain(`<p>${star.fact}</p>`);end();
    }
  }
  function show(next,title) {
    mode='star';star=next;chosen=new Set();zoom=helium=0;
    ctx.heading(title);ctx.clear('text','learn','extra');say('');chips();ask();stage.wake();
  }
  function eclipse() {
    mode='eclipse';chosen=new Set();zoom=stage.reduced?1:0;fade=1;say('');
    ctx.heading('Linja ingen kjente');ctx.clear('controls','learn','extra');
    ctx.describe('En solformørkelse. Lyset fra kanten av sola har fem lyse linjer. En forstørrelse sammenlikner den gule linja med natrium.');
    ctx.say('<p>I 1868 var det solformørkelse i India. Forskere rettet prismene sine mot den glødende gassen ved kanten av sola. De så linjene til hydrogen, og en gul linje.</p>');
    task=ctx.task('Kommer den gule linja fra <strong>natrium</strong>?',{choices:['Ja','Nei'],correct:1,wide:true,wrong:'Se på forstørrelsen. Ligger linjene på samme sted?',onRight(){
      task.complete('Linjene ligger ikke på samme sted.');
      helium=stage.reduced?1:.01;ctx.clear('text');stage.wake();
      ctx.explain('<p>Det måtte være et nytt grunnstoff. Det fikk navnet <strong>helium</strong>, etter <i>helios</i>, det greske ordet for sola. Først 27 år senere ble helium funnet på jorda.</p>');
      ctx.finish();end();
    }});
    stage.wake();
  }
  function end() {
    const box=document.createElement('div');box.className='r2-end a2-end';
    box.innerHTML='<button type="button">Les en ny stjerne</button><a href="#atomer/oppgaver" data-route="atomer/oppgaver">Oppgavebank</a><a href="#atomer/fagstoff" data-route="atomer/fagstoff">Fagstoff</a>';
    box.firstElementChild.addEventListener('click',()=>{
      if (!order.length) {order=shuffle(stars.slice(2));if (order[0]===star) order.push(order.shift());}
      const next=order.shift();show(next,`Hva er ${next.name} laget av?`);
    });
    ctx.extra(box);
  }
  const layout=()=>{
    const w=stage.width,h=stage.height,x=w*.05,wide=w*.9;
    const up=h<380?h*.045:0;
    return {main:{x,y:h*.375-up,w:wide,h:h*.17,...view},other:{x,y:h*.69-up*1.4,w:wide,h:h*.13,...view},star:[w*.5,h*.155-up*.35]};
  };
  return {
    step(dt) {
      fade=Math.min(1,fade+dt*1.7);
      if (mode==='eclipse') {zoom=Math.min(1,zoom+dt*.8);if (helium) helium=Math.min(1,helium+dt*1.1);}
    },
    draw(c,w,h) {
      const {main,other,star:[sx,sy]}=layout(),size=h<380?12:13.5,time=stage.time,still=stage.reduced;
      const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#050d1a');g.addColorStop(1,'#0b1f30');c.fillStyle=g;c.fillRect(0,0,w,h);
      for (const {x,y,r,phase} of sky) {c.globalAlpha=still?.6:.45+.3*Math.sin(time*1.6+phase);c.fillStyle='#dbe7ff';c.beginPath();c.arc(x*w,y*h*.34,r*.8,0,tau);c.fill();}
      c.globalAlpha=1;
      if (mode==='eclipse') return corona(c,w,h,main,other,sx,sy,size);
      const r=h*.055*(star.size||1);
      if (star.size) {glow(c,sx,sy,r*2.6,star.color,.9);const s=c.createRadialGradient(sx-r*.2,sy-r*.2,0,sx,sy,r);s.addColorStop(0,'#fffbe8');s.addColorStop(.7,'#ffe08a');s.addColorStop(1,'#f6b03f');c.fillStyle=s;c.beginPath();c.arc(sx,sy,r,0,tau);c.fill();}
      else brightStar(c,sx,sy,r*.55,time,{still,color:star.color});
      label(c,star.name,sx+Math.max(r*1.5,h*.09)+8,sy,{size:size+2.5,align:'left'});
      const dark=starElements.flatMap(e=>star.depth[e.id]?e.lines.map(nm=>({nm,wide:e.id==='H'?1.9:e.id==='Ca'?1.3:.55,depth:star.depth[e.id],id:e.id})):[]);
      c.save();c.globalAlpha=fade;drawSpectrum(c,main,{full:1,dark});c.restore();
      label(c,'lyset fra '+(star.id==='sun'?'sola':star.name),main.x,main.y-size*.85,{size,align:'left',color:'#c9d9e1'});
      const picked=starElements.filter(e=>chosen.has(e.id));
      for (const e of picked) for (const nm of e.lines) {
        const x=across(main,nm),fits=star.depth[e.id],y1=main.y+main.h+3,y2=other.y-3;
        c.strokeStyle=fits?'#8fe3c4':'#ff8f7a';c.lineWidth=fits?1.7:1.5;c.setLineDash(fits?[]:[4,4]);c.beginPath();c.moveTo(x,y1);c.lineTo(x,y2);c.stroke();c.setLineDash([]);
        if (!fits) {c.lineWidth=2.2;c.beginPath();c.moveTo(x-4,y1+2);c.lineTo(x+4,y1+10);c.moveTo(x+4,y1+2);c.lineTo(x-4,y1+10);c.stroke();}
      }
      drawSpectrum(c,other,{lines:picked.flatMap(e=>e.lines.map(nm=>({nm,power:.95})))});
      label(c,picked.length?picked.map(e=>e.name).join(', '):'velg et stoff',other.x,other.y+other.h+size*.95,{size,align:'left',color:'#c9d9e1'});
    }
  };
  function corona(c,w,h,main,other,sx,sy,size) {
    const r=h*.085,time=stage.reduced?0:stage.time;
    glow(c,sx,sy,r*3.4,'#dfeaff',.75);
    // Wide, faint streamers that overlap.
    c.save();c.translate(sx,sy);c.globalCompositeOperation='lighter';
    for (let i=0;i<90;i++) {
      const a=i/90*tau,l=r*(1.5+.6*Math.abs(Math.sin(a+.35))**3+.35*streams[i]+.05*Math.sin(time*.6+i*1.7)),half=.05+.07*streams[(i*7)%90];
      const s=c.createRadialGradient(0,0,r*.9,0,0,l);s.addColorStop(0,'#eef4ff3d');s.addColorStop(.35,'#dfe9ff1c');s.addColorStop(1,'#dfe9ff00');
      c.fillStyle=s;c.beginPath();c.moveTo(0,0);c.lineTo(Math.cos(a-half)*l,Math.sin(a-half)*l);c.lineTo(Math.cos(a+half)*l,Math.sin(a+half)*l);c.fill();
    }
    c.restore();
    c.fillStyle='#ff6fa8';for (const [a,s] of [[-.5,.2],[-.2,.12],[2.4,.16],[1.2,.1]]) {glow(c,sx+Math.cos(a)*r,sy+Math.sin(a)*r,r*s*2.4,'#ff5a9c',.9);c.beginPath();c.arc(sx+Math.cos(a)*r,sy+Math.sin(a)*r,r*s,0,tau);c.fill();}
    c.fillStyle='#03060b';c.beginPath();c.arc(sx,sy,r,0,tau);c.fill();
    const lines=[[410.2,.5],[434,.6],[486.1,.8],[587.6,.95],[656.3,1]].map(([nm,power])=>({nm,power}));
    drawSpectrum(c,main,{lines});
    label(c,'kanten av sola, 1868',main.x,main.y-size*.85,{size,align:'left',color:'#c9d9e1'});
    // Zoom around the yellow line.
    const near={x:main.x+main.w*.18,w:main.w*.64,from:586.2,to:591},grow=easeInOut(zoom),cx=across(main,587.6),half=(near.h=h*.105)&&5;
    const y1=other.y-h*.045,y2=y1+near.h+h*.075;
    c.save();c.globalAlpha=grow;
    c.strokeStyle='#ffffff99';c.lineWidth=1.2;c.strokeRect(cx-half,main.y-3,half*2,main.h+6);
    c.beginPath();c.moveTo(cx-half,main.y+main.h+3);c.lineTo(near.x,y1);c.moveTo(cx+half,main.y+main.h+3);c.lineTo(near.x+near.w,y1);c.stroke();
    drawSpectrum(c,{...near,y:y1},{lines:[{nm:587.56,power:1}]});
    drawSpectrum(c,{...near,y:y2},{lines:[{nm:589,power:1-helium},{nm:589.59,power:.9*(1-helium)},{nm:587.56,power:helium}]});
    label(c,'sola',near.x-9,y1+near.h/2,{size,align:'right'});
    label(c,helium>.5?'helium':'natrium',near.x-9,y2+near.h/2,{size,align:'right',color:helium>.5?'#a8f0d3':'#dbe8ee'});
    c.restore();
  }
}};
