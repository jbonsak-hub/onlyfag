import {load,picture,label,chip,pointer,glow,backdrop,clamp,lerp,smooth,easeInOut,easeOut,seeded,tau,tube,drawHelix,drawBase,drawStrand,near,alpha,ink,ball,mix,light,dark,shuffled,pick,bases,complement,dnaPair,mother,father,drawCell} from '../kit/paint.js?v=20261230-ga1';
import {Zoom,on,letters,letterButtons} from '../kit/lesson.js?v=20261230-ga1';
import {carry} from '../kit/carry.js?v=20261230-ga1';
import {spots} from '../kit/spots.js?v=20261230-ga1';
import {layout,drawHalf,drawSingle,chromosomeData,rows,partner} from '../kit/karyotype.js?v=20261230-ga1';
import {globin,sickle} from '../kit/code.js?v=20261230-ga1';

// ---------- 4. The 23 pairs ----------
const snapshot=(id,color,k=1)=>{
  const size=k*58/248,canvas=document.createElement('canvas'),tall=chromosomeData[id].size*size+12;canvas.width=96;canvas.height=Math.ceil(tall*2);
  const c=canvas.getContext('2d');c.scale(2,2);drawSingle(c,id,24,tall/2,size,{color,width:.17});return canvas.toDataURL();
};
export const pairs={id:'par',nav:'23 par',title:'Ett sett fra mor og ett fra far',mount(ctx) {
  const {stage}=ctx,sex=Math.random()<.5?'X':'Y',missing=[pick([1,2]),pick([5,6]),pick([9,12]),pick([13,16])],done=new Set(),since={};let places={},task,flash=0;
  ctx.describe('Kromosomene i én celle er sortert to og to. Fire av plassene er tomme.');
  ctx.say('<p>Her er alle kromosomene fra én celle, sortert to og to. Det <span style="color:#d9604c;font-weight:750">ene</span> i hvert par kommer fra mor, det <span style="color:var(--blue);font-weight:750">andre</span> fra far.</p>');
  const move=carry(ctx,{label:'Løse kromosomer',columns:4,
    chips:shuffled(missing).map(id=>({id:String(id),html:`<img src="${snapshot(id,father,1.5)}" alt="Løst kromosom" draggable="false" style="height:auto;width:48px;max-height:104px">`})),
    spots:missing.map((id,i)=>({id:String(id),label:`Tom plass ${i+1}`,rect:(w,h)=>{const [x,y,u,wide]=layout(w,h)[id],t=chromosomeData[id].size*u;return [x-4,y-t-6,Math.min(wide/2+2,54),t+12];}})),
    onDrop(id,place) {
      if (id!==place) {task.hint('Sammenlikn lengden, stripene og hvor kromosomet er smalest.');return false;}
      done.add(Number(id));since[id]=0;move.done(id);task.hint('');if (done.size===4) sorted();return true;
    }});
  task=ctx.task('Fire kromosomer er løse. Finn partneren til hver av dem.');
  function sorted() {
    move.end();task.complete('Alle parene er samlet.');ctx.clear('controls');
    ctx.explain('<p>De to i et par har de samme genene i samme rekkefølge. Slike par kalles <strong>homologe kromosomer</strong>.</p>');
    ctx.task('Se på det siste paret, nederst til høyre. Hvilket kjønn har denne personen biologisk?',{slot:'extra',choices:['Kvinne','Mann'],correct:sex==='X'?0:1,row:true,wrong:sex==='X'?'De to er like. Det er to X-kromosomer.':'De to er ulike. Den ene er mye mindre. Det er et Y-kromosom.',
      onRight(){flash=1;ctx.explain(`<p>Det siste paret er <strong>kjønnskromosomene</strong>. To X gir en kvinne, X og Y gir en mann. De 22 andre parene er like hos begge.</p>`);
        ctx.task('Hvor mange kromosomer har cellen til sammen?',{slot:'extra',choices:['22','23','46'],correct:2,row:true,wrong:'Det er 23 par, med to i hvert par.',onRight:()=>ctx.finish()});}});
    stage.wake();
  }
  return {
    leave:()=>move.end(),resize(w,h){places=layout(w,h);move.place(w,h);},
    step(dt){for (const id in since) since[id]+=stage.reduced?9:dt;},
    draw(c,w,h) {
      backdrop(c,w,h,'#33265e');
      if (!places[1]) places=layout(w,h);
      for (const id of rows.flat()) {
        const p=places[id],empty=missing.includes(id)&&!done.has(id),small=w<520;
        if (flash&&id==='sex') glow(c,p[0],p[1]-20,60,'#ffe08a',.5);
        drawHalf(c,id,0,p,{sex});
        if (!empty) {const u=easeOut(clamp((since[id]??9)*2));drawHalf(c,id,1,p,{sex,dx:(1-u)*18,dy:(1-u)*-14,alpha:u});}
        else {const t=chromosomeData[id].size*p[2],x=p[0]+248*p[2]*.075,r=248*p[2]*.05;c.setLineDash([5,5]);c.lineWidth=1.8;c.strokeStyle='#8fc6ff';c.beginPath();c.roundRect(x-r,p[1]-t-r,2*r,t+2*r,r);c.stroke();c.setLineDash([]);}
        label(c,id==='sex'?(flash?`X ${sex}`:''):String(id),p[0],p[1]+(small?11:15),{size:small?10.5:13,weight:700,color:'#b9cbd6'});
      }
    }
  };
}};

// ---------- 5. Two strands that fit together ----------
export const ladder={id:'baser',nav:'Basene',title:'A med T, G med C',mount(ctx) {
  const {stage}=ctx,text='GATTACAC',partner=complement(text),full=text+'TGGACTGA'+text.slice(0,4);let at=0,t=0,arrive=1,wrong=null,twist=0,goal=0,turn=0,mode='build',task,hold=null,misses=0,wide=0;
  ctx.describe('En tråd med åtte baser henger øverst. Plassene under er tomme.');
  ctx.say('<p>De fire basene er <strong>adenin</strong> (A), <strong>tymin</strong> (T), <strong>guanin</strong> (G) og <strong>cytosin</strong> (C). Se på formen i enden av hver.</p>');
  on(ctx.controls(letterButtons('ATGC')),'[data-base]',b=>add(b.dataset.base));
  task=ctx.task('Bygg den andre tråden. Velg basen som passer inn i den over.');
  function add(b) {
    if (mode!=='build'||at>=text.length) return;
    if (b!==partner[at]) {wrong={b,t:0};misses++;task.hint(misses>1?`${text[at]} passer bare til ${partner[at]}.`:'Formene passer ikke i hverandre.');stage.wake();return;}
    task.hint('');wrong=null;at++;arrive=0;stage.wake();
    if (at===text.length) setTimeout(built,stage.reduced?0:600);
  }
  function built() {
    mode='twist';task.complete('A passer bare til T. G passer bare til C.');
    ctx.explain('<p>To slike baser er et <strong>basepar</strong>. De holdes sammen av svake bånd, så tråden kan åpnes som en glidelås.</p>');
    const input=ctx.controls('<label class="w2-range"><span>Vri stigen</span><input type="range" min="0" max="1" step="0.01" value="0" aria-label="Vri stigen"></label>').querySelector('input');
    const go=ctx.task('Vri stigen til DNA får formen sin.',{slot:'extra'});stage.canvas.dataset.grab='';
    input.addEventListener('input',()=>{
      goal=Number(input.value);stage.wake();if (goal<.93||go.done) return;
      go.complete('En vridd stige kalles en <strong>dobbel heliks</strong>.');
      setTimeout(()=>ctx.clear('text')??ctx.task(`En annen DNA-tråd har rekkefølgen ${letters('ATTGC')}. Hva står på motsatt side?`,{slot:'extra',choices:[letters('TAACG'),letters('ATTGC'),letters('CGGTA')],correct:0,wrong:'Ta én og én bokstav: A gir T, T gir A.',onRight(){ctx.explain('<p>Kjenner du den ene tråden, kjenner du også den andre. Derfor kan DNA kopieres, og derfor kan arv fungere.</p>');ctx.finish();}}),stage.reduced?0:900);
    });
  }
  return {
    pointer:{down(x){if (mode==='twist') hold={x,turn};},move(x){if (hold) {turn=hold.turn+(x-hold.x)*.012;stage.wake();}},up(){hold=null;},cancel(){hold=null;}},
    key(event){const b=event.key.toUpperCase();if (b.length===1&&'ATGC'.includes(b)&&mode==='build') {add(b);return true;}return false;},
    step(dt){if (!stage.reduced) t+=dt;arrive=Math.min(1,arrive+dt*(stage.reduced?9:2.6));if (wrong) {wrong.t+=dt;if (wrong.t>.8) wrong=null;}twist=near(twist,goal,stage.reduced?9:dt,4);wide=near(wide,mode==='twist'?1:0,stage.reduced?9:dt,2);if (mode==='twist'&&!hold&&!stage.reduced) turn+=dt*.55*twist;},
    draw(c,w,h) {
      backdrop(c,w,h,'#12385a');const n=text.length,tile=Math.min(w*.105,h*.125,72),letter=tile*1.32,x0=w/2-n*tile/2,y=h/2-letter;
      if (wide<.02) {
        drawStrand(c,text,x0,y,{w:tile,h:letter});
        if (at) drawStrand(c,partner.slice(0,at-1),x0,y+2*letter,{w:tile,h:letter,up:true});
        if (at) {const u=easeOut(arrive);tube(c,[[x0+(at-1)*tile,y+2*letter+tile*.11+(1-u)*60],[x0+at*tile,y+2*letter+tile*.11+(1-u)*60]],tile*.27,'#c7d6e2');drawBase(c,partner[at-1],x0+(at-.5)*tile,y+2*letter+(1-u)*60,tile*.92,letter,{up:true,lit:1-u});}
        for (let i=at;i<n;i++) {const now=i===at;c.setLineDash([6,6]);c.lineWidth=now?2.6:1.5;c.strokeStyle=now?'#ffe08a':'#4f7188';c.beginPath();c.roundRect(x0+i*tile+3,y+letter+tile*.18,tile-6,letter-tile*.18,8);c.stroke();c.setLineDash([]);if (now&&!wrong) label(c,'?',x0+(i+.5)*tile,y+letter*1.6,{size:tile*.5,weight:800,color:'#ffe08a'});}
        if (wrong) {const s=clamp(1-wrong.t/.8);drawBase(c,wrong.b,x0+(at+.5)*tile+Math.sin(wrong.t*40)*6*s,y+2*letter+18+wrong.t*50,tile*.92,letter,{up:true,alpha:s});}
        // The number of weak bonds between the two.
        for (let i=0;i<at-(arrive<1?1:0);i++) {const k='AT'.includes(text[i])?2:3;for (let j=0;j<k;j++) {c.fillStyle='#ffffffcc';c.beginPath();c.arc(x0+(i+.5)*tile+(j-(k-1)/2)*tile*.2,y+letter*(({round:1,hollow:1})[bases[text[i]].joint]?1:1)+(('AT'.includes(text[i])?(text[i]==='A'?1:-1):(text[i]==='G'?1:-1))*tile*.21),2,0,tau);c.fill();}}
      } else {
        const long=[...full,...full].join(''),m=wide,step=lerp(tile,Math.min(tile*.74,w/16),m),count=Math.ceil(w/step)+4,seq=(long+long).slice(0,Math.max(n,count));
        c.save();c.globalAlpha=1;drawHelix(c,seq,{x:lerp(x0,-step*2,smooth(0,1,m)),y:h/2,step,radius:lerp(letter+tile*.1,Math.min(h*.24,step*2.5),m),twist,phase:turn,thick:tile*lerp(.27,.24,m),from:0,to:m<.98?Math.round(lerp(n,seq.length,smooth(.4,1,m))):seq.length});c.restore();
      }
    }
  };
}};
