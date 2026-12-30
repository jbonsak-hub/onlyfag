import {load,picture,label,chip,pointer,glow,backdrop,clamp,lerp,smooth,easeInOut,easeOut,seeded,tau,tube,drawBase,drawStrand,near,alpha,ink,muted,ball,mix,light,dark,shuffled,pick,bases,complement,nb,roundRect,arrow,mother,father,drawCell} from '../kit/paint.js?v=20261230-ga1';
import {on,letters} from '../kit/lesson.js?v=20261230-ga1';
import {spots} from '../kit/spots.js?v=20261230-ga1';
import {sorting} from '../kit/sort.js?v=20261230-ga1';
import {Division} from '../kit/division.js?v=20261230-ga1';
import {layout,drawHalf,drawSingle,chromosomeData,rows} from '../kit/karyotype.js?v=20261230-ga1';
import {aminoName,globin} from '../kit/code.js?v=20261230-ga1';
import {read,acid} from './mutasjon-1.js?v=20261230-ga1';

// ---------- 4. Damage and repair ----------
const sunText='GACCTAGTCCATGCCAATCCGATTCCGTACCAGCTCCTAG';
export const repair={id:'reparasjon',nav:'Reparasjon',title:'Sola skader DNA',mount(ctx) {
  const {stage}=ctx,sites=[];for (let i=0;i<sunText.length-1;i++) if (/[TC]C/.test(sunText.slice(i,i+2))) {sites.push(i);i++;}
  let round=0,left=0,rays=[],hurt=new Map(),fixed=[],broken=new Set(),t=0,mode='wait',next=0,layer,task,stopped=0,mended=0;
  ctx.describe('DNA i en hudcelle. Sola er slått av.');
  ctx.say('<p>Sola sender ut <strong>UV-stråling</strong>. Når den treffer DNA, kan to baser ved siden av hverandre lime seg sammen. Da blir de vanskelige å lese.</p>');
  const grid=(w,h)=>{const small=w<620,cols=small?10:20,lines=sunText.length/cols,tile=Math.min((w-(small?16:50))/cols,(h*.8)/(lines*3.35),44),top=small?h*.17:h*.2;return {cols,lines,tile,high:tile*1.16,x:(w-cols*tile)/2,y:top+Math.max(0,(h*.95-top-lines*tile*3.35)/2)+tile*.4,block:tile*3.35};};
  const site=(i,g)=>[g.x+(i%g.cols)*g.tile,g.y+Math.floor(i/g.cols)*g.block];
  const whole=(i,w,h)=>{const g=grid(w,h);return i%g.cols<g.cols-1;};
  layer=spots(ctx,sites.map(i=>({id:String(i),label:'Skade i DNA',rect:(w,h)=>{if (!hurt.has(i)) return null;const g=grid(w,h),[x,y]=site(i,g);return [x-3,y-g.tile*.3,2*g.tile+6,g.high+g.tile*.5];}})),id=>{
    const i=Number(id);if (!hurt.has(i)||mode!=='sun') return;hurt.delete(i);mended++;fixed.push({i,t:0});layer.again();stage.wake();});
  const begin=screen=>{round++;mode='sun';left=screen?9:13;next=.3;rays=[];hurt.clear();broken.clear();mended=0;stopped=0;ctx.clear('controls','learn');ctx.describe('Sola skinner på cellen, og det oppstår skader i DNA.');stage.wake();};
  task=ctx.task('Trykk på skadene for å reparere dem før cellen deler seg.');
  on(ctx.controls('<div class="g-row"><button type="button" data-go>Slå på sola</button></div>'),'[data-go]',()=>begin(false));
  function over() {
    mode='done';for (const i of hurt.keys()) broken.add(i);hurt.clear();layer.again();const n=broken.size,s=n===1?'Én skade':`${n} skader`;
    ctx.describe(`Cellen har delt seg. ${mended} skader er reparert, og ${n} er blitt mutasjoner.`);
    if (round===1) {
      task.complete(`${mended===1?'Én skade':`${mended} skader`} reparert. ${n?`${s} rakk du ikke. ${n===1?'Den':'De'} er blitt til mutasjon${n===1?'':'er'}.`:'Ingen ble til mutasjoner.'}`);
      ctx.explain('<p>I cellene dine gjør enzymer denne jobben. Hver celle får titusenvis av skader i døgnet, og nesten alle blir reparert.</p>');
      on(ctx.controls('<div class="g-row"><button type="button" data-go>Prøv med solkrem</button></div>'),'[data-go]',()=>{task=ctx.task('Reparer skadene.');begin(true);});
    } else {
      task.complete(`Solkremen stoppet ${stopped} av ${stopped+mended+n} stråler.`);
      ctx.task('Hvorfor øker solbrenthet risikoen for hudkreft?',{slot:'extra',choices:['Det blir flere skader enn cellene rekker å reparere','Varmen gjør at alle hudcellene dør','Solkremen lager mutasjoner'],correct:0,wrong:'Tenk på hva som skjedde da skadene kom raskere enn du klarte å reparere dem.',
        onRight(){ctx.explain('<p>Når en mutasjon treffer gener som styrer celledelingen, kan cellen begynne å dele seg uten stopp. Det er kreft. Tobakksrøyk, ioniserende stråling og kopieringsfeil gir også mutasjoner.</p>');ctx.finish();}});
    }
    stage.wake();
  }
  return {
    leave:()=>layer.end(),resize:(w,h)=>layer.place(w,h),
    step(dt) {
      if (!stage.reduced) t+=dt;for (const f of fixed) f.t+=dt;fixed=fixed.filter(f=>f.t<.7);
      for (const r of rays) {r.t+=dt*2.2;if (r.t>=1&&!r.hit) {r.hit=true;if (r.stop) stopped++;else {hurt.set(r.i,0);layer.again();}}}
      rays=rays.filter(r=>r.t<1.5);for (const [i,v] of hurt) hurt.set(i,v+dt);
      if (mode!=='sun') return;left-=dt;next-=dt;
      if (next<=0&&left>1) {next=round===1?lerp(.95,.5,1-left/13):.5;const free=sites.filter(i=>!hurt.has(i)&&!rays.some(r=>r.i===i)&&whole(i,stage.width,stage.height));if (free.length) rays.push({i:pick(free),t:0,stop:round===2&&Math.random()<.8});}
      if (left<=0) over();
    },
    draw(c,w,h) {
      backdrop(c,w,h,'#3f2a55');const g=grid(w,h),small=w<620,sun=mode==='sun'?1:.25;
      glow(c,w*.8,h*.02,Math.max(w,h)*.5,'#ffd98a',.6*sun);c.save();c.globalAlpha=.25+.75*(mode==='sun');ball(c,w*.8,h*.02,h*(small?.075:.09),'#ffc94d');c.restore();
      if (round===2) {const y=g.y-g.tile*1.15;c.save();c.globalAlpha=.85;c.fillStyle='#fff4dc';roundRect(c,g.x-14,y-7,g.cols*g.tile+28,small?9:14,7);c.fill();c.restore();label(c,'solkrem',g.x+4,y-18,{size:small?11.5:14,weight:700,align:'left',color:'#ffeec4'});}
      for (let l=0;l<g.lines;l++) {
        const part=sunText.slice(l*g.cols,(l+1)*g.cols),y=g.y+l*g.block,shown=[...part].map((b,i)=>{const k=l*g.cols+i,root=broken.has(k)?k:broken.has(k-1)?k-1:-1;return root>=0?'T':b;}).join('');
        drawStrand(c,shown,g.x,y,{w:g.tile,h:g.high});drawStrand(c,complement(shown),g.x,y+2*g.high,{w:g.tile,h:g.high,up:true});
      }
      for (const [i,v] of hurt) {const [x,y]=site(i,g),m=x+g.tile,k=.5+.5*Math.sin(t*7),grow=easeOut(v*4);c.save();c.fillStyle='#12243a';roundRect(c,x-1,y-g.tile*.05,2*g.tile+2,g.high+2,4);c.fill();
        for (const s of [0,1]) {c.save();c.translate(x+(s+.5)*g.tile,y);c.rotate((s?1:-1)*.22*grow);drawBase(c,sunText[i+s],(s?-1:1)*g.tile*.1*grow,0,g.tile*.86,g.high*.94,{});c.restore();}
        c.strokeStyle=alpha('#ff5d5d',.6+.4*k);c.lineWidth=3;roundRect(c,x-2,y-g.tile*.28,2*g.tile+4,g.high+g.tile*.44,9);c.stroke();c.restore();glow(c,m,y+g.high*.5,g.tile*1.3,'#ff5d5d',.3*k);}
      for (const i of broken) {const [x,y]=site(i,g);c.strokeStyle='#ffe08a';c.lineWidth=3;roundRect(c,x-2,y-g.tile*.3,2*g.tile+4,2*g.high+g.tile*.6,9);c.stroke();}
      for (const f of fixed) {const [x,y]=site(f.i,g),u=f.t/.7;c.strokeStyle=alpha('#8ff0c0',1-u);c.lineWidth=4;c.beginPath();c.arc(x+g.tile,y+g.high*.5,g.tile*(.6+u*1.3),0,tau);c.stroke();}
      for (const r of rays) {
        const [x,y]=site(r.i,g),end=r.stop?g.y-g.tile*1.15:y+4,x0=w*.8,y0=h*.02,u=Math.min(1,r.t),a=r.t>1?1-(r.t-1)*2:1,len=Math.hypot(x+g.tile-x0,end-y0),ang=Math.atan2(end-y0,x+g.tile-x0);
        c.save();c.translate(x0,y0);c.rotate(ang);c.globalAlpha=a;c.strokeStyle='#c49bff';c.lineWidth=3.2;c.shadowColor='#b98cff';c.shadowBlur=12;c.beginPath();const from=Math.max(0,u*len-90),to=u*len;for (let s=from;s<=to;s+=2) c.lineTo(s,Math.sin(s*.42)*6*smooth(from,from+20,s)*smooth(to,to-14,s));c.stroke();c.restore();
      }
      const size=small?13:16;
      if (mode==='sun') {const bw=Math.min(w*.42,260),x=small?12:24,y=small?14:22;c.fillStyle='#ffffff22';roundRect(c,x,y,bw,9,5);c.fill();c.fillStyle='#ffd98a';roundRect(c,x,y,Math.max(9,bw*clamp(left/(round===1?13:9))),9,5);c.fill();label(c,'tid til cellen deler seg',x,y+24,{size:small?11.5:14,weight:650,align:'left'});}
      if (mode==='done') label(c,broken.size?`${broken.size} mutasjon${broken.size===1?'':'er'}`:'Ingen mutasjoner',small?12:24,small?22:34,{align:'left',size:size*1.15,weight:750,color:broken.size?'#ffe08a':'#b9f2d8'});
    }
  };
}};

// ---------- 5. Who gets the mutation ----------
const kinds=['hud','hud','muskel','muskel','hjerne','hjerne','kjønnscelle','kjønnscelle'],tint={hud:'#d98a6d',muskel:'#c9607e',hjerne:'#8c9bd8',kjønnscelle:'#e0b04a'};
export const inherit={id:'hvem-arver',nav:'Hvem arver?',title:'Hvor en mutasjon havner',mount(ctx) {
  const {stage}=ctx,nodes=[];for (let d=0;d<4;d++) for (let i=0;i<2**d;i++) nodes.push([d,i]);
  let hit=null,t=0,k=0,layer,task,step=0;const grow=new Map();
  const at=(d,i,w,h)=>{const small=w<520,r=[.075,.062,.052,.05][d]*Math.min(h,w*1.15);return [w*[.095,.235,.375,.515][d],h*((i+.5)/2**d*.93+.035),Math.min(r,h*.052*(d<3?1.3:1.05)),small];};
  const has=(d,i)=>hit&&d>=hit[0]&&(i>>(d-hit[0]))===hit[1],child=()=>has(3,7);
  ctx.describe('Et tre av celler. Til venstre er den befruktede eggcellen. Den deler seg til hud, muskel, hjerne og kjønnsceller. Fra den nederste kjønnscellen går det en pil til et barn.');
  ctx.say('<p>Hele kroppen din kommer fra én befruktet eggcelle. Når en celle deler seg, går mutasjonene i den videre til alle cellene som kommer etter.</p>');
  const goals=[
    ['Trykk på cellen der mutasjonen må skje for at <strong>hele kroppen</strong> skal få den.',()=>hit[0]===0,'Den aller første cellen gir den videre til alle.','Noen celler mangler den. Hvilken celle kommer alle de andre fra?'],
    ['Gi mutasjonen til <strong>bare én</strong> hudcelle.',()=>hit[0]===3&&hit[1]<2,'Bare denne hudcellen er endret.',()=>hit[0]<3?'Nå fikk flere celler den. Mutasjonen må skje senere.':'Det var ikke en hudcelle.'],
    ['Gi mutasjonen til <strong>barnet</strong>, men ikke til huden eller hjernen.',()=>child()&&hit[0]>=2,'Mutasjonen er i kjønnscellen, så barnet arver den.',()=>child()?'Barnet fikk den, men det gjorde også andre deler av kroppen.':'Barnet fikk den ikke. Hvilken celle blir til barnet?']
  ];
  layer=spots(ctx,nodes.map(([d,i])=>({id:`${d}-${i}`,round:true,label:d===0?'Befruktet eggcelle':d===3?`${kinds[i]} ${i%2+1}`:`Celle ${i+1} etter ${d} deling${d>1?'er':''}`,rect:(w,h)=>{const [x,y,r]=at(d,i,w,h);return [x-r,y-r,2*r,2*r];}})),id=>{
    if (step>=3) return;hit=id.split('-').map(Number);stage.wake();const goal=goals[step];
    if (!goal[1]()) {task.hint(typeof goal[3]==='string'?goal[3]:goal[3]());return;}
    task.complete(goal[2]);step++;layer.layer.style.display='none';
    if (step<3) on(ctx.controls('<div class="g-row"><button type="button" data-next>Neste</button></div>'),'[data-next]',()=>{ctx.clear('controls');hit=null;layer.layer.style.display='';task=ctx.task(goals[step][0]);stage.wake();});
    else {ctx.explain('<p>En mutasjon arves bare hvis den er i en eggcelle eller sædcelle. Hver av oss er født med omtrent 70 nye mutasjoner som foreldrene ikke har. De fleste har ingenting å si.</p>');
      ctx.task('Du blir solbrent og får en mutasjon i en hudcelle. Kan barna dine arve den?',{slot:'extra',choices:['Ja','Nei'],correct:1,row:true,wrong:'Følg hudcellen i figuren. Går det en pil derfra til barnet?',onRight:()=>ctx.finish()});}
  });
  task=ctx.task(goals[0][0]);
  return {
    leave:()=>layer.end(),resize:(w,h)=>layer.place(w,h),
    step(dt){if (!stage.reduced) t+=dt;for (const [d,i] of [...nodes,[4,0]]) {const key=d+'-'+i,on=d===4?child():has(d,i),delay=hit?(d-hit[0])*.16:0;const now=grow.get(key)??{v:0,w:0};now.w=on?now.w+dt:0;now.v=near(now.v,on&&(now.w>delay||stage.reduced)?1:0,stage.reduced?9:dt,7);grow.set(key,now);}},
    draw(c,w,h) {
      backdrop(c,w,h,'#123a4a');const small=w<520,size=small?11.5:15.5,v=(d,i)=>grow.get(d+'-'+i)?.v??0;
      for (const [d,i] of nodes) if (d<3) for (const s of [0,1]) {const a=at(d,i,w,h),b=at(d+1,2*i+s,w,h),k=v(d+1,2*i+s)*v(d,i),m=(a[0]+b[0])/2;const line=()=>{c.beginPath();c.moveTo(a[0]+a[2],a[1]);c.bezierCurveTo(m,a[1],m,b[1],b[0]-b[2],b[1]);c.stroke();};c.lineCap='round';c.strokeStyle='#3f6478';c.lineWidth=small?2.5:4;line();if (k>.02) {c.strokeStyle=alpha('#ffb347',k);c.lineWidth=small?3:5;line();}}
      const kid=[w*(small?.89:.885),at(3,7,w,h)[1]-h*.09,Math.min(h*.1,w*.085)],from=at(3,7,w,h),kk=v(4,0);
      arrow(c,from[0]+from[2]*1.4+(small?70:104),from[1]-2,kid[0]-kid[2]*.9,kid[1]+kid[2]*.5,{color:mix('#7796a6','#ffb347',kk),width:small?2.5:4,head:small?9:13});
      const cell=(x,y,r,color,k,phase)=>{drawCell(c,x,y,r,{color:mix(color,'#ff9f2e',k*.75),nucleus:1,nucleusColor:mix('#7a5fd0','#ffd257',k),wobble:.03,time:t+phase});if (k>.5) glow(c,x,y,r*1.7,'#ffb347',.28*k);};
      for (const [d,i] of nodes) {const [x,y,r]=at(d,i,w,h);cell(x,y,r,d<3?'#4aa3a0':tint[kinds[i]],v(d,i),d*3+i);if (d===3) label(c,kinds[i],x+r+(small?5:10),y+1,{size,weight:650,align:'left',color:v(d,i)>.5?'#ffd08a':ink});}
      cell(kid[0],kid[1],kid[2],'#d9a0c0',kk,2);label(c,'barnet',kid[0],kid[1]-kid[2]-(small?9:14),{size:size*1.05,weight:750,color:kk>.5?'#ffd08a':ink});
      const root=at(0,0,w,h);label(c,'første celle',Math.max(root[0],small?38:50),root[1]+root[2]+(small?12:18),{size:size*.9,weight:650});
    }
  };
}};

// ---------- 6. One chromosome too many ----------
export const extra={id:'ett-for-mye',nav:'Ett for mye',title:'Når et helt kromosom blir med',mount(ctx) {
  const {stage}=ctx,sex=pick(['X','Y']);let mode='map',found=false,layer,task,cell=null,bar,t=0,places={},shift=0;
  ctx.describe('Kromosomene fra én celle, sortert i par. Ett av parene er annerledes enn de andre.');
  ctx.say('<p>En mutasjon trenger ikke være liten. Her er alle kromosomene til et menneske, sortert.</p>');
  task=ctx.task('Finn det som er uvanlig.');
  layer=spots(ctx,rows.flat().map(id=>({id:String(id),label:id==='sex'?'Kjønnskromosomene':`Kromosom ${id}`,rect:(w,h)=>{const p=layout(w,h)[id],tall=chromosomeData[id==='sex'?'X':id].size*p[2];return [p[0]-Math.min(p[3]/2,40),p[1]-tall-8,Math.min(p[3],80),tall+(w<520?20:26)];}})),(id,b)=>{
    if (id!=='21') {b.dataset.no='';setTimeout(()=>delete b.dataset.no,600);task.hint(id==='sex'?(sex==='Y'?'X og Y er alltid ulike. Dette er vanlig hos menn.':'To X er vanlig hos kvinner.'):'Her er det to, slik det pleier å være.');return;}
    found=true;layer.end();layer=null;task.complete('Det er tre av kromosom 21.');
    ctx.explain('<p>Tre av kromosom 21 gir <strong>Downs syndrom</strong>. Omtrent ett av 1000 barn blir født med det. De fleste lærer saktere enn andre, og noen har hjertefeil. Hvordan det påvirker livet, varierer mye.</p>');
    on(ctx.controls('<div class="g-row"><button type="button" data-go>Se hvordan det skjer</button></div>'),'[data-go]',split);stage.wake();
  });
  function split() {
    mode='cell';cell=new Division({kind:'meiose',pairs:[1,.5]});cell.set('parlinje');cell.jump();ctx.clear('controls','learn','task');ctx.heading('En feil i meiosen');ctx.describe('En celle som skal bli eggcelle. To par kromosomer står klare til å deles.');
    ctx.say('<p>Dette er en celle som skal bli til en eggcelle. Vanligvis går ett kromosom fra hvert par til hver side.</p>');
    bar=ctx.over('<button type="button" data-next>Del cellen</button>','r2-bottom r2-stagebuttons');
    on(bar,'[data-next]',()=>{bar.remove();cell.set('del1');for (const side of [0,1]) cell.put(1,side,1.12+(side?.2:-.2),.36);ctx.describe('Begge de små kromosomene har havnet i den høyre cellen.');
      ctx.say('<p>Her gikk begge de små kromosomene til samme side. Trådene slapp ikke taket i tide.</p>');stage.wake();
      ctx.task('Den høyre cellen blir til eggcellen, og sædcellen er vanlig. Hvor mange av det lille kromosomet får barnet?',{choices:['1','2','3'],correct:2,row:true,wrong:'Legg sammen: to fra eggcellen og ett fra sædcellen.',onRight(){
        ctx.explain('<p>2 + 1 = 3. Cellene får da 47 kromosomer. De fleste slike feil gir så store problemer at fosteret ikke overlever. Kromosom 21 er det minste og har få gener.</p>');ctx.finish();}});});
    stage.wake();
  }
  return {
    leave:()=>layer?.end(),resize(w,h){places=layout(w,h);layer?.place(w,h);},
    step(dt){if (!stage.reduced) t+=dt;cell?.step(stage.reduced?9:dt,2.2);shift=near(shift,cell?.phase==='del1'?1:0,stage.reduced?9:dt,2.4);},
    draw(c,w,h) {
      if (mode==='map') {
        backdrop(c,w,h,'#33265e');if (!places[1]) places=layout(w,h);const small=w<520;
        for (const id of rows.flat()) {const p=places[id],three=id===21;if (three&&found) glow(c,p[0],p[1]-14,58,'#ffe08a',.6);const off=three?-248*p[2]*.065:0;
          drawHalf(c,id,0,p,{sex,dx:off});drawHalf(c,id,1,p,{sex,dx:off});if (three) drawSingle(c,21,p[0]+248*p[2]*.16,p[1]-chromosomeData[21].size*p[2]/2,p[2],{color:mother});
          label(c,id==='sex'?`X ${sex}`:String(id),p[0],p[1]+(small?11:15),{size:small?10.5:13,weight:700,color:'#b9cbd6'});}
        return;
      }
      backdrop(c,w,h,'#4a2440');const R=lerp(Math.min(w*.36,h*.42),Math.min(w*.232,h*.4),shift);cell.draw(c,w/2,h*.47,R,{color:'#c9849a'});
      if (shift>.9) label(c,'eggcelle',w/2+1.12*R,h*.47+R*1.02,{size:w<520?13:17,weight:700});
    }
  };
}};

// ---------- 7. A mutation that helps ----------
const share=year=>clamp(.92/(1+Math.exp((year-3300)/620)));
export const milk={id:'melk',nav:'Nyttig',title:'Kan en mutasjon være bra?',mount(ctx) {
  const {stage}=ctx,random=seeded(21);let year=8000,shown=0,t=0,mode='people',move,task;
  const people=Array.from({length:100},(_,i)=>({i,k:random(),s:.9+random()*.2,c:mix('#5f86a0','#89a7b8',random())}));people.slice().sort((a,b)=>a.k-b.k).forEach((p,n)=>{p.n=n;});
  ctx.describe('Hundre mennesker. De som tåler melk som voksne, er gule og har et glass melk.');
  ctx.say('<p>Alle babyer tåler melk. Enzymet <strong>laktase</strong> bryter ned melkesukkeret. Hos de fleste voksne i verden er genet slått av, og da gir melk vondt i magen.</p>');
  const box=ctx.controls('<label class="w2-range"><span>Nord-Europa, <output>8000 år siden</output></span><input type="range" min="0" max="8000" step="50" value="0" aria-label="Gå fram i tid"></label>'),input=box.querySelector('input'),out=box.querySelector('output');
  task=ctx.task('Dra fram til i dag. Hva skjer med antallet voksne som tåler melk?');
  input.addEventListener('input',()=>{year=8000-Number(input.value);out.textContent=year?`${nb(year)} år siden`:'i dag';ctx.describe(`${Math.round(share(year)*100)} av 100 voksne tåler melk.`);stage.wake();
    if (year===0&&!task.done) {task.complete('Fra ingen til omtrent 90 av 100.');ctx.explain('<p>For noen tusen år siden fikk noen en mutasjon i bryteren til genet, slik at det <strong>ikke slås av</strong>. Folk som holdt kyr, fikk mer mat av å kunne drikke melk. Flere av dem overlevde, og mutasjonen spredte seg.</p>');
      const row=document.createElement('div');row.className='g-row';row.innerHTML='<button type="button">Sorter mutasjoner</button>';row.firstElementChild.onclick=sort;ctx.extra(row);}});
  const items=[['laktase','Voksne tåler melk','nyttig','Ble det lettere eller vanskeligere å få nok mat?'],['øyne','Blå øyne','nøytral','Påvirker øyefargen om du overlever?'],['cf','Seigt slim i lungene','skadelig','Hva skjer når slimet i lungene er seigt?'],['stille','Samme aminosyre som før','nøytral','Endrer proteinet seg?']];
  function sort() {
    mode='sort';ctx.clear('controls','task','learn','extra');ctx.heading('Nyttig, nøytral eller skadelig?');ctx.say('');ctx.describe('Tre felt på scenen: nyttig, nøytral og skadelig.');
    move=sorting(ctx,{name:'Mutasjoner',groups:[['nyttig','#63d99a'],['nøytral','#9fb6c2'],['skadelig','#ff8d86']],items,onHint:text=>task.hint(text),onDone(){task.complete('Alle er sortert.');ctx.clear('controls');ctx.explain('<p>Mutasjoner skjer tilfeldig. Om en er nyttig eller skadelig, avhenger av hva den gjør og hvor du lever. Alle ulike utgaver av gener har begynt som en mutasjon.</p>');ctx.finish();}});
    task=ctx.task('Dra hver mutasjon dit den hører hjemme.');stage.wake();
  }
  return {
    leave:()=>move?.end(),resize:(w,h)=>move?.place(w,h),
    step(dt){if (!stage.reduced) t+=dt;shown=near(shown,share(year)*100,stage.reduced?9:dt,6);move?.step(dt);},
    draw(c,w,h) {
      const small=w<520;
      if (mode==='sort') {backdrop(c,w,h,'#123a4a');move.draw(c,w,h);
        return;
      }
      backdrop(c,w,h,'#2d3a4f');const cols=w>h*1.15?14:10,lines=Math.ceil(100/cols),cw=(w-(small?16:50))/cols,ch=(h*.86)/lines,s=Math.min(cw,ch*.92);
      for (const p of people) {const x=(small?8:25)+(p.i%cols+.5)*cw+(Math.floor(p.i/cols)===lines-1?((cols*lines-100)*cw)/2:0),y=h*.03+(Math.floor(p.i/cols)+.5)*ch,on=clamp(shown-p.n),r=s*.2*p.s;
        c.fillStyle=mix(p.c,'#ffd257',on);c.beginPath();c.arc(x,y-s*.2,r,0,tau);c.fill();c.beginPath();c.moveTo(x-r*1.65,y+s*.42);c.quadraticCurveTo(x-r*1.65,y+s*.03,x,y+s*.03);c.quadraticCurveTo(x+r*1.65,y+s*.03,x+r*1.65,y+s*.42);c.closePath();c.fill();
        if (on>.05) {c.save();c.globalAlpha=on;c.fillStyle='#ffffff40';c.fillRect(x+s*.17,y+s*.03,s*.19,s*.29);c.fillStyle='#fff';c.fillRect(x+s*.19,y+s*.09,s*.15,s*.22);c.restore();}}
      label(c,`${Math.round(shown)} av 100 voksne tåler melk`,w/2,h*.945,{size:small?15:20,weight:750,color:'#ffe08a'});
    }
  };
}};

// ---------- 8. Practice without an end ----------
const parts=['GTGCATCTGACT','CTGACTCCTGAG','CCTGAGGAGAAG','AAGTCTGCCGTT','GCCGTTACTGCC','ACTGCCCTGTGG','TTCGGCAAAGAA','CACGATGTCTAC','TTGGGCCACGGC'];
const outcomes=['Proteinet blir likt','Én aminosyre byttes ut','Proteinet blir for kort','Alt etter feilen blir endret'];
export const mutationPractice={id:'ov-mutasjoner',nav:'Øv',title:'Hva gjør mutasjonen?',mount(ctx) {
  const {stage}=ctx;let q,task,layer,solved=0,t=0,last=-1,show=0;
  ctx.describe('To DNA-tråder under hverandre: originalen og den muterte.');
  const make=()=>{
    const kinds4=[0,1,1,2,3].filter(k=>k!==last);for (let n=0;n<900;n++) {
      const want=pick(kinds4),a=pick(parts),i=Math.floor(Math.random()*(want===3?6:12)),b=pick([...'ATGC'].filter(x=>x!==a[i])),cut=want===3,m=cut?a.slice(0,i)+a.slice(i+1):a.slice(0,i)+b+a.slice(i+1),A=(a.match(/.{3}/g)).map(read),M=(m.match(/.{3}/g)).map(read);
      const j=Math.floor(i/3),kind=cut?3:M[j]===A[j]?0:M[j]==='Stopp'?2:1;if (kind!==want||cut&&(a[i]===a[i+1]||a[i]===a[i-1]||M.includes('Stopp'))) continue;return {a,m,i,j,A,M,kind,cut};
    }
  };
  function next() {
    q=make();last=q.kind;show=0;ctx.clear('controls','extra','learn');layer?.end();ctx.describe(`Originalen er ${q.a}. Den muterte er ${q.m}.`);
    task=ctx.task(q.cut?'En bokstav er borte. Trykk der den første forskjellen er i den nederste tråden.':'Trykk på bokstaven som er endret i den nederste tråden.');
    layer=spots(ctx,[...q.m].map((_,i)=>({id:String(i),label:`Bokstav ${i+1}: ${q.m[i]}`,rect:(w,h)=>{const g=grid(w,h);return [g.x(i),g.y2-g.tile*.35,g.tile,g.tile*1.65];}})),id=>{
      if (Number(id)!==q.i) {task.hint('Sammenlikn med tråden over, bokstav for bokstav.');return;}
      layer.end();layer=null;show=1;stage.wake();const from=q.a.slice(q.j*3,q.j*3+3),to=q.m.slice(q.j*3,q.j*3+3),A=aminoName(q.A[q.j]),B=q.M[q.j]==='Stopp'?'et stoppkodon':aminoName(q.M[q.j]);
      task=ctx.task(q.cut?'Hva skjer med proteinet?':`${letters(from)} gir ${A}. ${letters(to)} gir ${q.M[q.j]==='Stopp'?B:B===A?`også ${B}`:B}. Hva skjer med proteinet?`,{choices:outcomes,correct:q.kind,wide:true,wrong:q.cut?'Alle gruppene på tre etter feilen har forskjøvet seg.':q.kind===2?'Hva gjør ribosomet når det møter et stoppkodon?':q.kind===0?'Er aminosyren en annen enn før?':'Resten av kodonene er like som før.',onRight(){
        show=2;solved++;stage.wake();ctx.explain(`<p>${['Dette er en <strong>stille</strong> mutasjon.',`${A[0].toUpperCase()+A.slice(1)} er byttet med ${B}. Om det har noe å si, avhenger av hvor i proteinet den sitter.`,'Resten av proteinet blir ikke laget. Da virker det sjelden.','Dette er en <strong>leserammeforskyvning</strong>.'][q.kind]}</p>`);
        on(ctx.controls('<div class="g-row"><button type="button" data-next>Ny mutasjon</button></div>'),'[data-next]',next);if (solved>=4) ctx.finish();}});
    });stage.wake();
  }
  const grid=(w,h)=>{const small=w<520,tile=Math.min((w-(small?18:80))/13.3,small?40:56,h*.105),gap=tile*.42,x0=(w-12*tile-3*gap)/2;return {tile,gap,x:i=>x0+i*tile+Math.floor(i/3)*gap,y1:h*.5-tile*3.6,y2:h*.5+tile*.75,small};};
  next();
  return {
    leave:()=>layer?.end(),resize:(w,h)=>layer?.place(w,h),step(dt){if (!stage.reduced) t+=dt;},
    draw(c,w,h) {
      backdrop(c,w,h,'#12385a');const g=grid(w,h),{tile}=g,size=g.small?12.5:16;
      [[q.a,g.y1,q.A,'original'],[q.m,g.y2,q.M,'mutert']].forEach(([text,y,list,name],k)=>{
        label(c,name,g.x(0),y-tile*.72,{size,weight:700,align:'left',color:muted});
        for (let j=0;j<4;j++) {const part=text.slice(j*3,j*3+3);if (part) drawStrand(c,part,g.x(j*3),y,{w:tile,h:tile*1.2});const stop=list.indexOf('Stopp');
          if (list[j]&&(k===0||show===2)) acid(c,list[j],g.x(j*3)+1.5*tile,y+tile*2.2,tile*.68,{alpha:k&&stop>=0&&j>stop?.15:1,ring:k&&list[j]!==q.A[j]&&!(stop>=0&&j>stop)?'#ffe08a':null});
          else if (list[j]) {c.setLineDash([4,4]);c.strokeStyle='#5c7c8d';c.lineWidth=1.5;c.beginPath();c.arc(g.x(j*3)+1.5*tile,y+tile*2.2,tile*.6,0,tau);c.stroke();c.setLineDash([]);}}
      });
      if (show) {c.strokeStyle='#ffe08a';c.lineWidth=3;roundRect(c,g.x(q.i)-1,g.y2-tile*.36,tile+2,tile*1.68,7);c.stroke();}
    }
  };
}};
