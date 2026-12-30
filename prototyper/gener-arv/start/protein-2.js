import {load,picture,label,chip,pointer,glow,backdrop,clamp,lerp,smooth,easeInOut,easeOut,seeded,tau,tube,drawBase,drawStrand,bases,near,alpha,ink,rnaPair,complement,ball,light,dark,mix,shuffled,arrow,drawHelix} from '../kit/paint.js?v=20261230-ga1';
import {Zoom,on,letters,letterButtons} from '../kit/lesson.js?v=20261230-ga1';
import {amino,translate,aminoColor,aminoName,globin,toRna,codeOrder,codons} from '../kit/code.js?v=20261230-ga1';
import {drawCopying,polymeraseArt} from '../kit/polymerase.js?v=20261230-ga1';
import {Ribosome,ribosomeArt,phases} from '../kit/ribosome.js?v=20261230-ga1';

// ---------- 4. A copy of the recipe ----------
const before='CTCAAACAGACACC',gene=before+globin+'AAGGTGAACGTGGATGAAGTT';
// Where the nucleus is in the picture of the cell, as parts of its size.
export const nucleusAt=[.575,.45];
export const copy={id:'kopi',nav:'Kopien',title:'Kopier oppskriften',mount(ctx) {
  const {stage}=ctx,template=complement(gene);load(stage,'animal',...polymeraseArt);
  let t=0,made=before.length,goal=made,mode='cell',speed=1,since=0,wrong=null,misses=0,task,trip=0;
  const cellSize=(w,h)=>Math.min(w*.94,h*.94*894/694);
  const spot=(w,h)=>{const s=cellSize(w,h);return [w/2+(nucleusAt[0]-.5)*s,h/2+(nucleusAt[1]-.5)*s*694/894];};
  const zoom=new Zoom([
    {focus:spot,draw(c,w,h) {
      backdrop(c,w,h);const s=cellSize(w,h),[x,y]=spot(w,h);picture(c,'animal',w/2,h/2,s);
      if (mode==='cell') {
        const k=.5+.5*Math.sin(t*3);c.strokeStyle=alpha('#ffe08a',.5+.4*k);c.lineWidth=3;c.beginPath();c.arc(x,y,s*.088+k*3,0,tau);c.stroke();
        label(c,'cellekjernen',x,y-s*.115,{size:Math.max(13,s*.021),weight:700});
      }
      if (mode==='out') {
        // The copy leaves through a pore and is met by a ribosome.
        const u=clamp(trip/3.4),n=18,line=[];
        for (let i=0;i<=n;i++) {
          const q=Math.max(0,easeInOut(u)*1.12-i/n*.3),px=lerp(x+s*.02,x+s*.25,q),py=y-s*.01+Math.sin(q*3.1)*s*.05+Math.sin(i*.9+t*2)*s*.004*(1+q)+q*s*.17;line.push([px,py]);
        }
        glow(c,...line[4],s*.06,'#ff9fe0',.5);tube(c,line,s*.0085,'#e58bd0');
        label(c,'mRNA',line[3][0]+s*.02,line[3][1]-s*.06,{size:Math.max(14,s*.024),weight:800,color:'#ffc4ec'});
        const far=smooth(.82,1,u);if (far>0) {const [ax,ay]=line[0];ball(c,ax+s*.01,ay-s*.012,s*.024*far,'#6d8fe6');ball(c,ax+s*.01,ay+s*.014,s*.017*far,'#2fb391');label(c,'ribosom',ax+s*.01,ay+s*.05,{size:Math.max(13,s*.02),weight:700,color:ink,alpha:far});}
      }
    }},
    {draw(c,w,h) {
      backdrop(c,w,h,'#2a2150');
      const small=w<520,tile=small?26:Math.min(36,w/23),letter=tile*1.16,x=w*(small?.5:.56),y=h*(small?.5:.56);
      const place=drawCopying(c,w,h,{gene,made,x,y,tile,letter,time:t,lit:mode==='pair'?Math.floor(made):-1});
      if (mode==='pair'&&goal<before.length+6) {
        const i=Math.ceil(goal),px=place.at(i),py=place.down(i)-2*letter;
        if (made===goal) {
          const k=.5+.5*Math.sin(t*4);c.save();c.setLineDash([5,4]);c.strokeStyle=alpha('#ffffff',.55+.4*k);c.lineWidth=2;c.beginPath();c.roundRect(px-tile*.46,py-2,tile*.92,letter+4,5);c.stroke();c.restore();
          if (!wrong) label(c,'?',px,py+letter*.5,{size:tile*.7,weight:800});
        }
        if (wrong) {const s=clamp(1-wrong.t/.7),shake=Math.sin(wrong.t*38)*5*s;drawBase(c,wrong.base,px+shake,py-wrong.t*46,tile*.92,letter,{alpha:s});}
      }
      const size=small?12.5:15,ty=y+letter*2.9+tile*.4;
      label(c,'DNA',small?26:w*.955,y-letter*1.55,{size,weight:750,color:'#c7d6e2'});
      const tail=place.spot(Math.max(0,Math.ceil(made)-11));label(c,'mRNA',tail[0]-tile*1.7,Math.max(20,tail[1]),{size,weight:750,color:'#ffc4ec'});
      if (mode==='pair'||mode==='run') {label(c,'RNA-polymerase',x-tile*.6,Math.min(h-14,y+tile*6.5),{size,weight:700,color:'#d9c4ff'});}
    }}
  ],9);
  const pairs=()=>`<p>Finn bokstaven som passer til den nederste tråden. RNA bruker <strong>U</strong> der DNA har T.</p>`;
  ctx.describe('En celle skåret opp. DNA ligger i cellekjernen.');
  ctx.say('<p>Oppskriften ligger i DNA, og DNA blir i <strong>cellekjernen</strong>. Proteinene lages utenfor. Derfor lager cellen en kopi som kan sendes ut.</p>');
  const buttons=ctx.over('<button type="button" id="g-in">Zoom inn på genet</button>','r2-bottom r2-stagebuttons');
  on(buttons,'#g-in',b=>{
    b.hidden=true;mode='pair';zoom.goal=1;ctx.describe('Et enzym har åpnet DNA. En tråd av RNA vokser fram langs den nederste DNA-tråden. Neste plass er tom.');
    ctx.say(pairs());const box=ctx.controls(letterButtons('AUGC'));on(box,'[data-base]',hit=>add(hit.dataset.base));
    task=ctx.task('Bygg de neste seks bokstavene i kopien.');stage.wake();
  });
  function add(base) {
    if (mode!=='pair'||made<goal) return;
    const i=Math.round(goal),need=rnaPair[template[i]];
    if (base!==need) {wrong={base,t:0};misses++;task.hint(template[i]==='A'?'A i DNA får U i RNA.':`${template[i]} passer sammen med ${need}. ${misses>1?'Se på formen i enden.':''}`);stage.wake();return;}
    task.hint('');wrong=null;goal=i+1;
    if (goal===before.length+6) setTimeout(()=>{
      if (mode!=='pair') return;
      task.complete('Du har kopiert de første to ordene i oppskriften: '+letters('AUG')+' '+letters('GUG'));ctx.clear('controls');
      ctx.explain('<p>Enzymet som gjør jobben, heter <strong>RNA-polymerase</strong>. Det kopierer omtrent 40 bokstaver i sekundet. Å lage en slik kopi kalles <strong>transkripsjon</strong>.</p>');
      const b=ctx.over('<button type="button" id="g-run">La enzymet fortsette</button>','r2-bottom r2-stagebuttons');on(b,'#g-run',()=>{b.remove();run();});
    },stage.reduced?0:650);
    stage.wake();
  }
  function run() {mode='run';goal=gene.length-9;since=0;stage.wake();}
  function leave() {
    mode='out';trip=0;zoom.goal=0;ctx.heading('Ut av kjernen');
    ctx.describe('Kopien går ut av cellekjernen gjennom en pore, og et ribosom fester seg.');
    ctx.say('<p>Kopien kalles <strong>mRNA</strong>. Bokstaven m står for «messenger», budbringer. Den går ut gjennom små hull i kjernen.</p>');
    ctx.clear('task','learn');
    ctx.task('Hvorfor er det lurt å sende ut en kopi?',{choices:['Kopien er sterkere enn DNA','Originalen er trygg, og cellen kan lage mange kopier','Da kan DNA brytes ned etterpå'],correct:1,
      wrong:i=>i?'DNA skal brukes igjen, både av denne cellen og av cellene den blir til.':'Nei, mRNA er mindre holdbart. Det brytes ned etter minutter eller timer.',
      onRight(){ctx.explain('<p>Ett gen kan gi tusenvis av kopier. Når cellen ikke trenger mer av proteinet, brytes kopiene ned.</p>');ctx.finish();}});
  }
  return {
    key(event) {const b=event.key.toUpperCase();if ('AUGC'.includes(b)&&b.length===1&&mode==='pair') {add(b);return true;}return false;},
    step(dt) {
      if (!stage.reduced) t+=dt;zoom.step(dt,stage.reduced);
      if (wrong) {wrong.t+=dt;if (wrong.t>.7) wrong=null;}
      if (mode==='pair'&&made<goal) made=stage.reduced?goal:Math.min(goal,made+dt*2.4);
      if (mode==='run') {since+=dt;made=stage.reduced?goal:Math.min(goal,made+dt*lerp(2,15,smooth(0,2.5,since)));if (made>=goal) leave();}
      if (mode==='out') trip+=dt*(stage.reduced?20:1);
    },
    draw(c,w,h){backdrop(c,w,h);zoom.draw(c,w,h);}
  };
}};

// ---------- 5. The code wheel ----------
const rings=[.13,.34,.53,.7,1];
export class Wheel {
  constructor() {this.path='';this.flash=0;this.pick='';}
  place(x,y,r) {this.x=x;this.y=y;this.r=r;}
  // Which ring and codon is under the pointer?
  hit(px,py) {
    const dx=px-this.x,dy=py-this.y,d=Math.hypot(dx,dy)/this.r;if (d<rings[0]||d>1.02) return null;
    const turn=((Math.atan2(dy,dx)+Math.PI/2)/tau+1)%1,ring=rings.findIndex((edge,i)=>i&&d<=edge)||4,i=Math.floor(turn*64);
    const codon=codeOrder[i>>4]+codeOrder[i>>2&3]+codeOrder[i&3];
    return {ring:Math.max(1,ring),codon};
  }
  // Neighbouring codons with the same meaning share one field.
  static fields=(()=>{
    const out=[];
    for (let i=0;i<64;i++) {const codon=codeOrder[i>>4]+codeOrder[i>>2&3]+codeOrder[i&3],to=translate(codon),last=out.at(-1);if (last?.to===to&&i%16) last.to1=i+1;else out.push({to,from:i,to1:i+1});}
    return out;
  })();
  draw(c,{dim=true}={}) {
    const {x,y,r,path}=this,wedge=(a,b,i,n,fill,on=1)=>{
      const a0=i/n*tau-Math.PI/2,a1=(i+1)/n*tau-Math.PI/2,pad=1.2/r;
      c.beginPath();c.arc(x,y,r*b-1,a0+pad/b,a1-pad/b);c.arc(x,y,r*a+1,a1-pad/Math.max(a,.1),a0+pad/Math.max(a,.1),true);c.closePath();c.fillStyle=fill;c.fill();
      return [(a0+a1)/2,on];
    };
    c.save();
    const shade=(color,on)=>on?color:mix(color,'#12293a',.74);
    for (let i=0;i<64;i++) {
      const codon=codeOrder[i>>4]+codeOrder[i>>2&3]+codeOrder[i&3];
      if (i%16===0) {const b=codon[0],lit=!path||path[0]===b,[a]=wedge(rings[0],rings[1],i/16,4,shade(bases[b].color,lit));label(c,b,x+Math.cos(a)*r*.235,y+Math.sin(a)*r*.235+1,{size:r*.12,weight:800,color:lit?'#0b2130':'#8fa9b7',halo:false});}
      if (i%4===0) {const b=codon[1],lit=!path||(path[0]===codon[0]&&(path.length<2||path[1]===b)),[a]=wedge(rings[1],rings[2],i/4,16,shade(bases[b].color,lit));label(c,b,x+Math.cos(a)*r*.435,y+Math.sin(a)*r*.435+1,{size:r*.082,weight:800,color:lit?'#0b2130':'#8fa9b7',halo:false});}
      const b=codon[2],lit=!path||codon.startsWith(path),[a]=wedge(rings[2],rings[3],i,64,shade(bases[b].color,lit));label(c,b,x+Math.cos(a)*r*.615,y+Math.sin(a)*r*.615+1,{size:r*.05,weight:800,color:lit?'#0b2130':'#8fa9b7',halo:false});
    }
    for (const {to,from,to1} of Wheel.fields) {
      const a0=from/64*tau-Math.PI/2,a1=to1/64*tau-Math.PI/2,a=(a0+a1)/2,pad=1.4/r,stop=to==='Stopp';
      const lit=!path||Array.from({length:to1-from},(_,k)=>from+k).some(i=>(codeOrder[i>>4]+codeOrder[i>>2&3]+codeOrder[i&3]).startsWith(path));
      c.beginPath();c.arc(x,y,r-1,a0+pad,a1-pad);c.arc(x,y,r*rings[3]+1,a1-pad*1.5,a0+pad*1.5,true);c.closePath();c.fillStyle=stop?(lit?'#8e2f3c':'#3a2330'):lit?mix(aminoColor(to),'#17384a',.3):'#142e3e';c.fill();
      if (lit&&path.length===3) {c.lineWidth=3.5;c.strokeStyle='#fff';c.stroke();}
      const size=Math.max(9.5,r*.052);
      c.save();c.translate(x+Math.cos(a)*r*.85,y+Math.sin(a)*r*.85);
      if (to1-from<2) {let turn=a;if (Math.cos(a)<0) turn+=Math.PI;c.rotate(turn);}
      label(c,to==='Met'?'Met (start)':to,0,1,{size:to==='Met'?size*.84:size,weight:750,color:lit?'#f4fbff':'#6f8b99',halo:false});c.restore();
    }
    c.restore();
  }
}
const reading=['AUG','GUG','CAU','CUG','UAA'];
export const code={id:'kode',nav:'Koden',title:'Slå opp i kodehjulet',mount(ctx) {
  const {stage}=ctx,wheel=new Wheel();let at=0,t=0,chain=[],task,busy=0,phase=1;
  stage.canvas.dataset.tap='';
  ctx.describe('Et hjul med tre ringer av bokstaver. Ytterst står navnet på aminosyren.');
  const show=()=>{
    wheel.path='';busy=0;
    ctx.say(at===0?'<p>Hvert kodon betyr én aminosyre. Hjulet leses fra midten og utover: første bokstav innerst, så den andre, så den tredje.</p>':at===4?'<p>Tre av kodonene er ikke navnet på en aminosyre. De forteller at proteinet er ferdig.</p>':'<p>Les fra midten og utover. Ytterst står forkortelsen for aminosyren.</p>');
    const box=ctx.controls(letterButtons('AUGC'));on(box,'[data-base]',b=>press(b.dataset.base));
    task=ctx.task(`Finn ut hva ${letters(reading[at])} betyr. Trykk på bokstavene i rekkefølge, eller trykk på feltet i hjulet.`);stage.wake();
  };
  function press(b) {
    if (busy||at>=reading.length) return;
    const next=reading[at][wheel.path.length];
    if (b!==next) {task.hint(`Bokstav nummer ${wheel.path.length+1} i kodonet er ${next}.`);return;}
    task.hint('');wheel.path+=b;stage.wake();
    if (wheel.path.length===3) found();
  }
  function found() {
    const to=translate(reading[at]);busy=.001;chain.push(to);wheel.path=reading[at];
    task.complete(to==='Stopp'?`${letters(reading[at])} betyr stopp.`:`${letters(reading[at])} er <strong>${to}</strong>, ${aminoName(to)}.`);
    if (at===0) ctx.explain('<p>AUG er også <strong>startkodonet</strong>. Lesingen begynner alltid der.</p>');
    else if (to==='Stopp') ctx.explain('<p>UAA, UAG og UGA er <strong>stoppkodoner</strong>. Koden er nesten helt lik i alt liv. En bakterie kan lese et gen fra et menneske.</p>');
    else ctx.clear('learn');
    ctx.controls(`<div class="g-row"><button type="button" data-next>${at===4?'Et siste spørsmål':'Neste kodon'}</button></div>`).addEventListener('click',event=>{if (event.target.closest('[data-next]')) {ctx.clear('learn','controls');at++;if (at<reading.length) show();else last();}});
  }
  function last() {
    wheel.path='CU';ctx.say('<p>Bokstavene er byttet ut én og én når DNA kopieres feil. Hva skjer da med proteinet?</p>');
    ctx.task(`Se på feltet der ordet begynner med ${letters('CU')}. Hva skjer hvis den siste bokstaven i ${letters('CUG')} byttes ut?`,{choices:['Det blir fortsatt Leu','Det blir en annen aminosyre','Det blir stopp'],correct:0,wrong:'Se på de fire feltene med C, så U. Hva står ytterst?',
      onRight(){ctx.explain('<p>Alle de fire kodonene betyr Leu. Derfor er noen endringer i DNA helt uten virkning.</p>');ctx.finish();}});
    stage.wake();
  }
  show();
  return {
    pointer:{down(x,y) {
      if (busy||at>=reading.length) return;
      const hit=wheel.hit(x,y);if (!hit) return;
      const want=reading[at],n=wheel.path.length;
      if (hit.ring<4) {const letter=hit.codon[hit.ring-1];if (hit.ring-1!==n) {task.hint(`Finn bokstav nummer ${n+1} i ring nummer ${n+1} fra midten.`);return;}if (!hit.codon.startsWith(wheel.path)) {task.hint('Hold deg i den samme delen av hjulet.');return;}press(letter);return;}
      if (translate(hit.codon)===translate(want)&&hit.codon.slice(0,2)===want.slice(0,2)) {found();stage.wake();return;}
      task.hint(hit.codon[0]!==want[0]?`Begynn innerst. Den første bokstaven er ${want[0]}.`:hit.codon[1]!==want[1]?`Riktig fjerdedel. Den andre bokstaven er ${want[1]}.`:`Nesten. Den tredje bokstaven er ${want[2]}.`);
    }},
    key(event) {const b=event.key.toUpperCase();if (b.length===1&&'AUGC'.includes(b)) {press(b);return true;}return false;},
    step(dt){if (!stage.reduced) t+=dt;if (busy) busy+=dt;},
    draw(c,w,h) {
      backdrop(c,w,h);
      const small=w<620,r=small?Math.min(w*.47,h*.43):Math.min(h*.475,w*.36);
      wheel.place(small?w/2:w-r-18,small?h-r-6:h/2,r);wheel.draw(c);
      // The strand and the chain so far.
      const tile=small?Math.min(20,w/19):26,n=reading.length;
      if (small) {
        reading.forEach((codon,i)=>{const x=w/2+(i-2)*tile*3.5,on=i===at;[...codon].forEach((b,j)=>drawBase(c,b,x+(j-1)*tile,5,tile*.94,tile*1.05,{dim:on?0:.5}));if (chain[i]&&chain[i]!=='Stopp') {ball(c,x,tile*2.4,tile*.72,aminoColor(chain[i]));label(c,chain[i],x,tile*2.4+.5,{size:10,weight:800,color:'#0b2130',halo:false});}});
      } else {
        const x0=30,y0=h*.5-(n-1)/2*h*.155;
        reading.forEach((codon,i)=>{
          const y=y0+i*h*.155,on=i===at,x=x0+tile*1.5;
          if (on) {c.fillStyle='#ffffff12';c.beginPath();c.roundRect(x0-14,y-tile*1.05,tile*3+28,tile*2.1,12);c.fill();c.strokeStyle='#9fe0c8';c.lineWidth=1.6;c.stroke();}
          [...codon].forEach((b,j)=>drawBase(c,b,x+(j-1)*tile,y-tile*.6,tile*.94,tile*1.1,{dim:on||i<at?0:.55}));
          if (chain[i]) {
            const bx=x0+tile*3+44,rr=h*.042;
            if (i&&chain[i]!=='Stopp') {c.strokeStyle='#e9f0f3';c.lineWidth=5;c.beginPath();c.moveTo(bx,y-h*.155);c.lineTo(bx,y);c.stroke();}
          }
        });
        chain.forEach((to,i)=>{const y=y0+i*h*.155,bx=x0+tile*3+44,rr=Math.min(24,h*.042);if (to==='Stopp') {label(c,'stopp',bx,y,{size:14,weight:800,color:'#ff9d9d'});return;}ball(c,bx,y,rr,aminoColor(to));label(c,to,bx,y+1,{size:rr*.62,weight:800,color:'#0b2130',halo:false});});
      }
    }
  };
}};

// ---------- 6. The ribosome ----------
const message=toRna(globin).slice(0,42)+'UAA';
const trnaHtml=(codon,small)=>{const anti=[...codon].map(b=>rnaPair[b]).join(''),to=translate(codon);return `<span class="g-acid" style="--c:${aminoColor(to)}">${to}</span>${letters(anti)}`;};
export const build={id:'ribosom',nav:'Ribosomet',title:'Bygg proteinet',mount(ctx) {
  const {stage}=ctx,ribo=new Ribosome(message);load(stage,...ribosomeArt);
  let u=-1,goal=-1,mode='whole',camera={x:-12,y:52,scale:1},want='far',visit=null,task,right=0,rate=1,buttons=null,played=false,trays=0;
  ribo.cut=0;
  const far=(w,h)=>({x:-12,y:62,scale:Math.min(h/372,w/330)}),nearView=(w,h)=>w<520?{x:4,y:8,scale:Math.min(2.7,w/140)}:{x:10,y:30,scale:Math.min(3.35,h/178)},film=(w,h)=>({x:14,y:86,scale:Math.min(h/372,w/330)});
  ctx.describe('Et ribosom sett utenfra. Det er bygd av en stor blå del og en liten grønn del.');
  ctx.say('<p>Dette er et <strong>ribosom</strong> fra en menneskecelle. Det leser mRNA og bygger proteiner. En celle har flere millioner av dem.</p>');
  const put=html=>{buttons?.remove();buttons=ctx.over(html,'r2-bottom r2-stagebuttons');return buttons;};
  on(put('<button type="button" id="g-open">Åpne ribosomet</button>'),'#g-open',()=>{
    mode='meet';want='near';buttons.remove();goal=0;
    ctx.describe('Ribosomet er åpnet. mRNA ligger i en renne nederst. Det første tRNA-et sitter på plass med aminosyren Met.');
    ctx.say('<p>mRNA glir gjennom ribosomet. Aminosyrene kommer med hver sin bærer, som heter <strong>tRNA</strong>. Nederst på bæreren sitter tre bokstaver. De må passe til kodonet.</p>');
    stage.wake();
  });
  const others=['GAG','AAG','UCU','GCC','GUU','ACU','CCU'];
  function offer() {
    if (mode!=='choose') return;
    const codon=ribo.codons[u+1],need=translate(codon),wrong=shuffled([...others,...ribo.codons.slice(1,6)].filter(x=>translate(x)!==need)).filter((x,i,all)=>all.findIndex(y=>translate(y)===translate(x))===i).slice(0,2),options=shuffled([codon,...wrong]);
    ribo.lit=u+1;
    task=ctx.task(right?`Neste kodon er ${letters(codon)}. Hvilket tRNA passer?`:`Det ledige kodonet er ${letters(codon)}. Velg det tRNA-et som passer.`);
    trays++;
    on(put(`<div class="g-trnas" role="group" aria-label="tRNA">${options.map(x=>`<button type="button" data-codon="${x}" aria-label="tRNA med ${[...x].map(b=>rnaPair[b]).join(' ')} og aminosyren ${aminoName(translate(x))}">${trnaHtml(x)}</button>`).join('')}</div>`),'[data-codon]',b=>choose(b,codon));
    stage.wake();
  }
  function choose(b,codon) {
    if (visit||goal>u) return;
    const x=b.dataset.codon;
    if (x!==codon) {
      b.disabled=true;const at=[...x].findIndex((l,i)=>l!==codon[i]);
      visit={codon:x,short:translate(x),t:0};task.hint(`${rnaPair[x[at]]} passer ikke til ${codon[at]}. Husk: A med U, G med C.`);stage.wake();return;
    }
    ribo.lit=-1;goal=u+1;right++;buttons.remove();task.complete(`${letters([...codon].map(l=>rnaPair[l]).join(''))} passer til ${letters(codon)}. ${aminoName(translate(codon)).replace(/^./,s=>s.toUpperCase())} blir festet på kjeden.`);stage.wake();
  }
  function next() {
    if (right===1) ctx.explain('<p>De tre bokstavene på tRNA kalles et <strong>antikodon</strong>. Når det passer, flyttes kjeden over på den nye aminosyren. Så går ribosomet tre bokstaver videre.</p>');
    if (right<4) {mode='choose';offer();return;}
    mode='ready';ctx.heading('La det gå av seg selv');ctx.clear('learn');
    ctx.say('<p>I cellen går det fort. Et ribosom fester omtrent <strong>fem aminosyrer i sekundet</strong>. Hele hemoglobinkjeden på 146 aminosyrer er ferdig på et halvt minutt.</p>');
    task=ctx.task('Se hva som skjer når ribosomet kommer til '+letters('UAA')+'.');
    on(put('<button type="button" id="g-play">Start ribosomet</button>'),'#g-play',()=>{buttons.remove();mode='play';want='film';goal=ribo.last;stage.wake();});
  }
  function halt() {
    mode='stop';task.complete();ctx.clear('task','text');ctx.heading('Stopp');
    ctx.task('Ingen tRNA passer til UAA. Hva tror du skjer nå?',{choices:['Ribosomet begynner på nytt','Kjeden slippes løs, og ribosomet deler seg','Kjeden brytes ned'],correct:1,wrong:'UAA betyr stopp. Hva må skje med en kjede som er ferdig?',onRight(){mode='end';goal=ribo.last+1;stage.wake();}});
  }
  function finished() {
    mode='done';ctx.explain('<p>Å lese mRNA og sette sammen aminosyrer kalles <strong>translasjon</strong>. Det betyr oversettelse: fra bokstaver til protein.</p><p>Kjeden er ferdig, men den er ikke et virksomt protein ennå. Den må folde seg.</p>');
    on(put('<button type="button" class="quiet" id="g-again">Spill hele filmen</button>'),'#g-again',()=>{buttons.remove();u=-1;goal=ribo.last+1;mode='replay';stage.wake();});ctx.finish();
  }
  return {
    step(dt) {
      ribo.time+=stage.reduced?0:dt;const w=stage.width,h=stage.height,to=want==='far'?far(w,h):want==='near'?nearView(w,h):film(w,h),k=stage.reduced?1:1-Math.exp(-dt*2.6);
      for (const key in to) camera[key]=lerp(camera[key],to[key],k);
      ribo.cut=stage.reduced?(mode==='whole'?0:1):near(ribo.cut,mode==='whole'?0:1,dt,2.4);
      if (visit) {visit.t+=dt*(stage.reduced?4:1);if (visit.t>1.9) {visit=null;ribo.visitor=null;}}
      if (visit) {
        const come=easeInOut(clamp(visit.t/.7)),go=easeInOut(clamp((visit.t-1.1)/.75)),shake=visit.t>.7&&visit.t<1.1?Math.sin(visit.t*46)*1.6:0;
        ribo.visitor={codon:visit.codon,short:visit.short,place:'a',dx:lerp(86,0,come)+go*90+shake,dy:lerp(48,5,come)+go*46,angle:lerp(.48,0,come)+go*.55,alpha:smooth(0,.15,visit.t)*(1-go)};
      }
      if (u<goal) {
        const speed=mode==='meet'?.62:mode==='play'||mode==='replay'?lerp(.6,2.4,smooth(4,8,u))*(u>=ribo.last?.18:1):mode==='end'?.24:.5;
        u=stage.reduced?goal:Math.min(goal,u+dt*(u<0?.62:speed));
        if (u===goal) {
          if (mode==='meet') {mode='choose';offer();}
          else if (mode==='choose') next();
          else if (mode==='play') halt();
          else if (mode==='end'||mode==='replay') finished();
        }
      }
    },
    draw(c,w,h) {
      backdrop(c,w,h,'#123a52');
      if (camera.scale===1) camera=far(w,h);
      ribo.view=camera;
      if (mode==='whole') {ribo.acids.length;ribo.draw(c,w,h,0);} else ribo.draw(c,w,h,mode==='meet'&&u<0?Math.max(u,-.001)+0*u:u);
      const at=ribo.screen(w,h),size=w<520?12.5:15,see=1-ribo.cut;
      if (see>.05) {
        const [ax,ay]=at(-110,150),[bx,by]=at(40,-78);c.save();c.globalAlpha=see;
        label(c,'stor del',Math.max(44,ax-10),ay-26,{size,weight:700,color:'#b9ccff'});label(c,'liten del',Math.min(w-40,bx+70),by+4,{size,weight:700,color:'#9ff0d3'});label(c,'mRNA',...at(-128,-34),{size,weight:700,color:'#ffc4ec'});c.restore();
      } else if (mode==='choose'||mode==='ready') {
        label(c,'mRNA',w<520?30:46,at(0,-22)[1]+Math.pow(w<520?0:1,1)*18,{size,weight:750,color:'#ffc4ec'});
        if (right<1) {const [x,y]=at(-36,40);label(c,'tRNA',x-26,y,{size,weight:750,color:'#ffe9b0'});}
      }
    }
  };
}};
