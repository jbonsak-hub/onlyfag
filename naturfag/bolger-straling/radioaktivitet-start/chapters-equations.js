import {Nucleus,backdrop,glow,drawBall,photon,alphaParticle,label,clamp,lerp,easeOut,palette} from '../nucleon-engine.js?v=20261230-ra3';
import {elementName,isotopeName,moves,symbolOf} from './chart.js?v=20261230-ra3';
import {capital,nuclide,nucleusUnit} from './chapters-nucleus.js?v=20261230-ra3';

const particles={
  'α':{html:nuclide(2,2),name:'alfapartikkel',a:4,z:2},
  'β⁻':{html:'<span class="r2-charged" role="img" aria-label="elektron">e<sup>−</sup></span>',name:'elektron',a:0,z:-1},
  'β⁺':{html:'<span class="r2-charged" role="img" aria-label="positron">e<sup>+</sup></span>',name:'positron',a:0,z:1},
  'γ':{html:'<span role="img" aria-label="gammafoton">γ</span>',name:'gammafoton',a:0,z:0}
};
export function equation(z,n,mode) {
  const [dz,dn]=moves[mode];
  return `${nuclide(z,n,symbolOf(z)+(mode==='γ'?'*':''))}<span>→</span>${nuclide(z+dz,n+dn)}<span>+</span>${particles[mode].html}`;
}

const rounds=[
  {mode:'α',from:[86,136],tab:'alfa',
    intro:'<p>Vi kan skrive et henfall på én linje: kjernen før, en pil, og det vi har etterpå. Øverst står <strong>nukleontallet</strong>, nederst <strong><span class="pr">protontallet</span></strong>.</p>',
    ask:'Radon-222 sender ut en alfapartikkel. Still inn tallene til kjernen som er igjen, slik at begge regnestykkene går opp.',
    after:'<p>Dette er en <strong>reaksjonslikning</strong>. Ingen nukleoner blir borte, så tallene øverst må gå opp. Det må tallene nederst også.</p><p>Protontallet 84 forteller at kjernen er blitt til polonium.</p>'},
  {mode:'β⁻',from:[6,8],tab:'beta minus',
    intro:'<p>Et elektron er ingen nukleon og teller <strong>0</strong> øverst. Det har ladningen −1, så det teller <strong>−1</strong> nederst.</p>',
    ask:'Karbon-14 sender ut et elektron. Hvilken kjerne er igjen?',
    after:'<p>Nukleontallet er det samme, for et nøytron er blitt til et proton. Derfor er protontallet <strong>én høyere</strong>: 6 = 7 − 1.</p>'},
  {mode:'β⁺',from:[9,9],tab:'beta pluss',
    intro:'<p>Et positron har ladningen +1. Det teller <strong>0</strong> øverst og <strong>+1</strong> nederst.</p>',
    ask:'Fluor-18 sender ut et positron. Hvilken kjerne er igjen?',
    after:'<p>Et proton er blitt til et nøytron. Protontallet er <strong>én lavere</strong>: 9 = 8 + 1.</p>'},
  {mode:'γ',from:[56,81],tab:'gamma',choose:'daughter',options:[[56,81],[56,80],[55,82],[54,79]],correct:0,
    intro:'<p>Et gammafoton er ren energi. Det teller 0 både øverst og nederst. Stjernen (*) viser at kjernen har ekstra energi.</p>',
    ask:'Barium-137* sender ut et gammafoton. Hva skal stå etter pila?',
    wrong:'Regn etter: Tallene må være like store før og etter pila.',
    after:'<p>Det er den samme kjernen, bare uten den ekstra energien. Derfor forsvinner stjernen.</p>'},
  {mode:'α',from:[84,126],tab:'ukjent',choose:'particle',
    intro:'<p>Nå mangler det som ble sendt ut. Da kan du bruke likningen baklengs.</p>',
    ask:'Hva må stå her for at begge regnestykkene skal gå opp?',
    after:'<p>210 − 206 = 4 nukleoner og 84 − 82 = 2 protoner. Det er en <strong>alfapartikkel</strong>.</p>'},
  {mode:'β⁻',from:[15,17],tab:'ukjent',choose:'particle',
    intro:'<p>Fosfor-32 blir til svovel-32. Kjernen har like mange nukleoner som før, men ett proton mer.</p>',
    ask:'Hva ble sendt ut?',
    after:'<p>15 = 16 − 1. Partikkelen har ladningen −1 og er et <strong>elektron</strong>. Slik kan reaksjonslikningen fortelle hvilken stråling det er.</p>'}
];
const tabs=rounds.slice(0,5),signs={'α':'α','β⁻':'β⁻','β⁺':'β⁺','γ':'γ'};
const tabColors={'α':palette.alpha,'β⁻':palette.minus,'β⁺':palette.plus,'γ':'#aab9cc'};
const signed=(value,first)=>first?`${value}`.replace('-','−'):`${Math.abs(value)}`;

export const equationChapter={id:'likninger',nav:'Reaksjonslikning',title:'Hele henfallet på én linje',mount(ctx) {
  const {stage}=ctx,done=new Set(),order=['α','β⁻','β⁺','γ'];
  let round,parent,daughter,a,z,guess,solvedAt=0,task,centres=[],unitP=0,unitD=0;
  const board=ctx.over('','r2-eq');
  const tabRow=ctx.controls(`<div class="r2-mode five" role="group" aria-label="Velg reaksjon">${tabs.map((r,i)=>`<button type="button" data-round="${i}" style="--c:${i<4?tabColors[r.mode]:'#8fa9b5'}"><b>${i<4?signs[r.mode]:'?'}</b>${r.tab}</button>`).join('')}</div><div id="r2-eqset"></div>`);
  const settings=tabRow.querySelector('#r2-eqset');
  tabRow.addEventListener('click',event=>{const b=event.target.closest('[data-round]');if (b) open(Number(b.dataset.round));});
  const target=()=>{const [dz,dn]=moves[round.mode];return [round.from[0]+dz,round.from[1]+dn];};

  function draw() {
    const [pz,pn]=round.from,pa=pz+pn,known=round.choose!=='daughter'||solvedAt,emitted=round.choose==='particle'&&!solvedAt?(guess?particles[guess]:null):particles[round.mode];
    const star=round.mode==='γ'?'*':'';
    const row=(name,before,after,out,cls)=>{
      const ready=known&&emitted,even=ready&&before===after+out;
      return `<span class="eqname">${name}</span><span class="${cls}">${before}</span><b class="sign"${ready?` data-even="${even}"`:''}>${ready?even?'=':'≠':'='}</b><span class="${cls}">${known?after:'?'}</span><b>${emitted&&out<0?'−':'+'}</b><span class="${cls}">${emitted?signed(out):'?'}</span>`;
    };
    board.innerHTML=`<span></span><span class="eqterm" data-term>${nuclide(pz,pn,symbolOf(pz)+star)}</span><b class="arrow">→</b>
      <span class="eqterm" data-term${solvedAt||round.choose==='particle'?'':' data-open'}>${known?nuclide(z,a-z):'<span class="unknown">?</span>'}</span><b class="arrow">+</b>
      <span class="eqterm" data-term${solvedAt||round.choose!=='particle'?'':' data-open'}>${emitted?emitted.html:'<span class="unknown">?</span>'}</span>
      ${row('nukleontall',pa,a,emitted?.a??0,'')}${row('protontall',pz,z,emitted?.z??0,'z')}`;
    measure();
    const sum=(what,x,y,o)=>`${what}: ${x} før, ${y+o} etter`;
    ctx.describe(`${capital(isotopeName(pz,pn))} blir til ${known?isotopeName(z,a-z):'en ukjent kjerne'} og ${emitted?emitted.name:'noe ukjent'}. ${known&&emitted?sum('Nukleontall',pa,a,emitted.a)+'. '+sum('Protontall',pz,z,emitted.z)+'.':''}`);
    stage.wake();
  }
  function measure() {
    const r=stage.canvas.getBoundingClientRect();
    centres=[...board.querySelectorAll('[data-term]')].map(term=>{const t=term.getBoundingClientRect();return t.left+t.width/2-r.left;});
  }
  function open(i) {
    round=rounds[i];solvedAt=0;guess=null;[z,a]=[round.from[0],round.from[0]+round.from[1]];
    if (round.choose) {const t=target();[z,a]=[t[0],t[0]+t[1]];}
    parent=new Nucleus(...round.from);daughter=new Nucleus(z,a-z,{seed:11});unitP=unitD=0;
    parent.shake=stage.reduced?0:.45;
    ctx.clear('task','learn','extra');settings.replaceChildren();
    ctx.say(round.intro);
    tabRow.querySelectorAll('[data-round]').forEach((b,k)=>b.setAttribute('aria-pressed',String(k===Math.min(i,4))));
    if (round.choose) {
      const choices=round.choose==='particle'?order.map(m=>`${m} ${particles[m].name}`):round.options.map(([p,n])=>nuclide(p,n));
      task=ctx.task(round.ask,{choices,correct:round.choose==='particle'?order.indexOf(round.mode):round.correct,wide:true,
        wrong:k=>{if (round.choose==='particle') {guess=order[k];draw();return `Med ${particles[guess].name} går ikke regnestykkene opp. Se på tallene under likningen.`;}return round.wrong;},
        onRight(){guess=round.mode;solved();}});
    } else {
      task=ctx.task(round.ask);
      settings.innerHTML=[['a','Nukleontall'],['z','<span class="pr">Protontall</span>']].map(([key,name])=>`<div class="r2-stepper" data-key="${key}"><span>${name}</span><button type="button" class="secondary" data-by="-1" aria-label="${key==='a'?'Nukleontallet':'Protontallet'} én ned">−</button><output></output><button type="button" class="secondary" data-by="1" aria-label="${key==='a'?'Nukleontallet':'Protontallet'} én opp">+</button></div>`).join('');
      numbers();
    }
    ctx.lesson(round.after);
    draw();
  }
  function numbers() {
    const [pz,pn]=round.from;
    settings.querySelectorAll('[data-key]').forEach(row=>{
      const [low,high,value]=row.dataset.key==='a'?[Math.max(z,pz+pn-6),pz+pn+2,a]:[pz-4,Math.min(a,pz+3),z];
      row.querySelector('output').textContent=value;
      row.querySelectorAll('button').forEach(b=>{b.disabled=!!solvedAt||(Number(b.dataset.by)<0?value<=low:value>=high);});
    });
  }
  settings.addEventListener('click',event=>{
    const button=event.target.closest('[data-by]');if (!button||solvedAt) return;
    const by=Number(button.dataset.by);
    if (button.closest('[data-key]').dataset.key==='a') {a+=by;if (by>0) daughter.add('n');else daughter.remove('n');}
    else {z+=by;daughter.convert(...(by>0?['n','p']:['p','n']));}
    const [tz,tn]=target();
    if (z===tz&&a===tz+tn) solved();
    else {
      const topEven=a===tz+tn;
      task.hint(topEven?'Tallene øverst går opp. Se på protontallet.':'');
      draw();numbers();
    }
  });
  function solved() {
    solvedAt=stage.time||.001;parent.shake=0;
    const [tz,tn]=target();[z,a]=[tz,tz+tn];
    if (!round.choose) task.complete(`Begge regnestykkene går opp. Kjernen er <strong>${isotopeName(tz,tn)}</strong>.`);
    ctx.clear('text');if (!round.choose) {numbers();settings.replaceChildren();}
    draw();ctx.reveal();
    const i=rounds.indexOf(round);done.add(i);
    if (i!==4||done.has(5)) tabRow.querySelectorAll('[data-round]')[Math.min(i,4)].setAttribute('data-done','');
    if (done.size===rounds.length) {ctx.finish();return;}
    const next=rounds.findIndex((_,k)=>!done.has(k)),r=rounds[next];
    const box=document.createElement('div');box.className='r2-row';
    box.innerHTML=`<button type="button">${next<4?`Neste: ${r.tab} (${r.mode})`:next===4?'Neste: Finn den ukjente':'Én til'}</button>`;
    document.getElementById('r2-extra').replaceChildren(box);box.firstElementChild.addEventListener('click',()=>open(next));
  }
  open(0);
  return {
    resize() {measure();unitP=unitD=0;},
    step(dt) {
      for (const [i,nucleus] of [parent,daughter].entries()) {nucleus.spin=stage.reduced?0:i?.14:.18;nucleus.step(dt);}
    },
    draw(c,w,h) {
      const t=stage.time,top=board.offsetTop||h*.55,cy=top*.52,room=Math.min(top*.36,w*.115);
      backdrop(c,w,h);
      if (centres.length<3) return;
      const pulse=solvedAt?clamp(1-(t-solvedAt)/1.2):0;
      const wantedP=nucleusUnit(parent,room,24),wantedD=nucleusUnit(daughter,room,24);
      unitP=unitP?lerp(unitP,wantedP,.12):wantedP;unitD=unitD?lerp(unitD,wantedD,.12):wantedD;
      const unit=Math.min(unitP,unitD);
      glow(c,centres[0],cy,room*1.9,round.mode==='γ'?'#f7e7a8':'#2f7fa8',round.mode==='γ'?.6:.5);
      parent.draw(c,centres[0],cy,unit);
      label(c,elementName(round.from[0])+(round.mode==='γ'?'*':''),centres[0],cy+room+24,{size:w<560?12:14,color:'#bcd0d9'});
      const hidden=round.choose==='daughter'&&!solvedAt;
      glow(c,centres[1],cy,room*(1.9+pulse*.7),solvedAt?'#3aa982':'#2f7fa8',.5+pulse*.4);
      if (hidden) label(c,'?',centres[1],cy,{size:room*1.1,weight:750,color:'#8fb0bf'});
      else {daughter.draw(c,centres[1],cy,unit);label(c,elementName(z),centres[1],cy+room+24,{size:w<560?12:14,color:'#bcd0d9'});}
      const mode=round.choose==='particle'&&!solvedAt?guess:round.mode;
      if (!mode) {label(c,'?',centres[2],cy,{size:room*1.1,weight:750,color:'#8fb0bf'});return;}
      // The particle has just left the nucleus when the equation is complete.
      const u=solvedAt&&!stage.reduced?easeOut((t-solvedAt)/1.1):1,x=lerp(centres[1],centres[2],u),color=tabColors[mode],size=clamp(room*.27,11,22);
      if (mode==='α') {glow(c,x,cy,size*2.6,color,.55);alphaParticle(c,x,cy,Math.max(unit*1.02,size*.62),stage.reduced?0:t);}
      else if (mode==='γ') photon(c,x,cy,0,size*3,palette.gamma,1,stage.reduced?0:t*9);
      else {glow(c,x,cy,size*2.4,color,.8);drawBall(c,mode==='β⁻'?'e':'positron',x,cy,size*.7);label(c,mode==='β⁻'?'−':'+',x,cy+.5,{size:size*1.1,weight:800,color:'#06251a',halo:false});}
      label(c,particles[mode].name,x,cy+room+24,{size:w<560?12:14,color:'#bcd0d9'});
    }
  };
}};
