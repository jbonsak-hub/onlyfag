import {backdrop,picture,label,tube,drawBase,complement,lerp,smooth,clamp,mother,father,easeInOut,near} from '../kit/paint.js?v=20261230-ga1';
import {overview,explained,choice,note,slider} from '../kit/overview.js?v=20261230-ga1';
import {Division} from '../kit/division.js?v=20261230-ga1';
import {size,cellWith,M,F} from '../kit/figures.js?v=20261230-ga1';
import {globin} from '../kit/code.js?v=20261230-ga1';
const text=(globin+'TTCATCCACGTTCACCTTGCCTGACTTCAAC').slice(0,72),other=complement(text);
// The two strands part, and each of them gets a new partner. u goes from 0 to 1.
function copying(c,w,h,u) {
  backdrop(c,w,h,'#12385a');const small=w<520,k=small?22:Math.min(36,w/18),L=k*1.18,y=h/2,n=Math.ceil(w/k)+2,x0=-k*.5,at=i=>x0+(i+.5)*k,fork=lerp(-4,n+6,u),D=Math.min(h*.25,L*3);
  const mid=i=>D*smooth(1.5,-3,i-fork),top=i=>y-mid(i)-L,low=i=>y+mid(i)+L,line=(f,a,b,s)=>{const out=[];for (let i=a;i<=b;i+=.5) out.push([at(i-.5),f(i-.5)+s]);return out;},done=clamp(Math.floor(fork-1.6),0,n);
  tube(c,line(top,0,n,-k*.12),k*.27,'#c7d6e2');tube(c,line(low,0,n,k*.12),k*.27,'#c7d6e2');
  if (done>0) {tube(c,line(i=>top(i)+2*L,0,done,k*.12),k*.27,'#4fd08f');tube(c,line(i=>low(i)-2*L,0,done,-k*.12),k*.27,'#4fd08f');}
  for (let i=0;i<n;i++) {drawBase(c,text[i],at(i),top(i),k*.92,L);drawBase(c,other[i],at(i),low(i),k*.92,L,{up:true});if (i<done) {drawBase(c,other[i],at(i),top(i)+2*L,k*.92,L,{up:true});drawBase(c,text[i],at(i),low(i)-2*L,k*.92,L);}}
  const s=size(w,12.5,15);if (u>.25) {const a=smooth(.25,.4,u),x=at(1);label(c,'gammel tråd',x,top(1)-k*.8,{size:s,weight:700,color:'#c7d6e2',align:'left',alpha:a});label(c,'ny tråd',x,top(1)+2*L+k*.8,{size:s,weight:700,color:'#7fe6b0',align:'left',alpha:a});}
}
const steps={
  mitose:[['start','1','Cellen har to par kromosomer. Rødt er fra mor, og blått er fra far.'],['kopi','2','DNA kopieres. Hvert kromosom har nå to like halvdeler.'],['linje','3','Kromosomene stiller seg opp <strong>på én rad</strong> midt i cellen.'],['dra','4','Halvdelene trekkes fra hverandre, én til hver side.'],['to','5','Resultatet er <strong>to like celler</strong> med like mange kromosomer som før.']],
  meiose:[['start','1','Cellen har to par kromosomer. Rødt er fra mor, og blått er fra far.'],['kopi','2','DNA kopieres. Hvert kromosom har nå to like halvdeler.'],['par','3','Kromosomene i et par legger seg sammen og kan <strong>bytte biter</strong>. Det kalles overkrysning.'],['parlinje','4','Kromosomene stiller seg opp <strong>i par</strong>. Det er tilfeldig hvem som havner på hvilken side.'],['del1','5','<strong>Første deling</strong> skiller de to i hvert par.'],['fire','6','<strong>Andre deling</strong> skiller halvdelene. Resultatet er <strong>fire ulike celler</strong> med halvparten så mange kromosomer.']]
};
const division=kind=>ctx=>{
  let R=0,d,want='start',color=kind==='mitose'?'#4aa3a0':'#a8739a';const order=steps[kind].map(s=>s[0]);
  const make=(phase,quick)=>{d=new Division({kind});for (const p of order.slice(1,order.indexOf(phase)+1)) {if (p===phase&&!quick) break;d.set(p);if (p==='par') {d.jump();d.cross(0);}if (p==='del1'&&phase==='fire') {d.jump();d.set('linje2');}d.jump();}if (!quick&&phase!=='start') {d.set(phase);if (phase==='par') wait=.9;}want=phase;};
  let wait=0;make('start',true);explained(ctx,'Trinn',steps[kind],v=>make(v,ctx.stage.reduced));
  return {step(dt){if (ctx.stage.reduced) {d.jump();return;}d.step(dt);if (wait>0&&(wait-=dt)<=0) d.cross(0);},draw(c,w,h){backdrop(c,w,h,kind==='mitose'?'#123a4a':'#3a2145');const wide=['to','del1','linje2'].includes(want)?2.1:want==='fire'?1.72:want==='dra'?1.5:1.18;R=near(R||0,Math.min(w/2/wide,h/2/(want==='fire'?1.5:1.14)),.016,R?5:999);d.draw(c,w/2,h/2,R,{color});}};
};
export const page=overview([
  {id:'kopiering',nav:'DNA kopieres',title:'Først blir DNA kopiert',alt:'De to trådene i DNA skilles, og begge får en ny partner.',
    html:'<p>Før en celle deler seg, blir alt DNA kopiert. De to trådene skilles, og hver av dem blir mal for en ny tråd.</p><p>Hvert nytt molekyl har <strong>én gammel og én ny tråd</strong>. Fordi A bare passer med T, og G med C, blir de to kopiene like.</p>',
    scene(ctx){let u=.5;const input=slider(ctx,'Kopiert',{max:100,value:50,show:v=>v+' %'},v=>{u=v/100;});return {draw:(c,w,h)=>copying(c,w,h,u)};}},
  {id:'mitose',nav:'Mitose',title:'Mitose gir to like celler',html:'<p>Kroppen bruker mitose når vi vokser, og når gamle eller skadde celler skal byttes ut.</p>',scene:division('mitose')},
  {id:'meiose',nav:'Meiose',title:'Meiose gir fire ulike kjønnsceller',html:'<p>Meiose skjer bare i testikler og eggstokker. Der blir det laget sædceller og eggceller.</p>',scene:division('meiose')},
  {id:'forskjell',nav:'Forskjellen',title:'Mitose og meiose',alt:'Til venstre blir én celle to like celler med fire kromosomer. Til høyre blir én celle fire celler med to kromosomer.',
    html:'<table><tr><th></th><th>Mitose</th><th>Meiose</th></tr><tr><td>hvor</td><td>i hele kroppen</td><td>i testikler og eggstokker</td></tr><tr><td>delinger</td><td>én</td><td>to</td></tr><tr><td>nye celler</td><td>2, like</td><td>4, ulike</td></tr><tr><td>kromosomer hos mennesker</td><td>46 → 46</td><td>46 → 23</td></tr><tr><td>brukes til</td><td>vekst og reparasjon</td><td>egg og sædceller</td></tr></table>',
    draw(c,w,h,t){backdrop(c,w,h,'#23304f');const s=size(w,13,17),r=Math.min(w*.1,h*.15),mor=[[1,M],[1,F],[.66,M],[.66,F]],mix1=[[0,.62,mother],[.62,1,father]],mix2=[[0,.62,father],[.62,1,mother]],arrow=(x0,y0,x1,y1)=>{c.strokeStyle='#ffffff8c';c.lineWidth=2.4;c.beginPath();c.moveTo(x0,y0);c.lineTo(x1,y1);c.stroke();};
      c.fillStyle='#ffffff1c';c.fillRect(w/2-.75,h*.06,1.5,h*.88);
      for (const [x,name,meiosis] of [[w*.25,'mitose',0],[w*.75,'meiose',1]]) {label(c,name,x,h*.075,{size:s*1.1,weight:750});const y0=h*.26,color=meiosis?'#a8739a':'#4aa3a0';
        const kids=meiosis?[-1.65,-.55,.55,1.65].map((k,i)=>[x+k*r*1.08,h*.78,r*.52,[[[1,M],[.66,F]],[[1,mix2],[.66,F]],[[1,mix1],[.66,M]],[[1,F],[.66,M]]][i]]):[-1,1].map(k=>[x+k*r*1.06,h*.76,r*.92,mor]);
        if (meiosis) for (const k of [-1,1]) {arrow(x+k*r*.4,y0+r*1.02,x+k*r*.95,h*.5-r*.62);for (const q of [-1,1]) arrow(x+k*r*1.15+q*r*.2,h*.5+r*.62,x+k*r*1.18+q*r*.55,h*.78-r*.6);cellWith(c,x+k*r*1.12,h*.5,r*.6,k<0?[[1,M,mix2],[.66,F,F]]:[[1,mix1,F],[.66,M,M]],{color,double:true,t});}
        else for (const k of [-1,1]) arrow(x+k*r*.4,y0+r*1.02,x+k*r*.95,h*.76-r*1.02);
        cellWith(c,x,y0,r*.95,mor,{color,t});for (const [kx,ky,kr,list] of kids) cellWith(c,kx,ky,kr,list,{color,t});}}},
  {id:'befruktning',nav:'Befruktning',title:'23 + 23 = 46',art:['egg','sperm'],alt:'En sædcelle svømmer mot en eggcelle.',
    html:'<ul><li>Eggcellen har 23 kromosomer, og sædcellen har 23. Den befruktede eggcellen får 46.</li><li>Eggcellen har alltid X. Sædcellen har X eller Y, og avgjør om barnet får XX eller XY.</li><li>Kromosomene fordeles tilfeldig og bytter biter. Derfor er søsken ulike.</li><li><strong>Eneggede</strong> tvillinger kommer fra én befruktet eggcelle og har likt DNA. <strong>Toeggede</strong> kommer fra to.</li></ul>',
    draw(c,w,h,t){backdrop(c,w,h,'#4a2338');const r=Math.min(w*.48,h*.72),x=w*.66,y=h*.5,s=size(w,14,19);picture(c,'egg',x,y,r,{angle:t*.02});for (const [dx,dy,a,p] of [[.16,.2,.42,0],[.2,.82,-.5,2],[.12,.52,0,4]]) picture(c,'sperm',w*dx+Math.sin(t*.8+p)*6,h*dy+Math.cos(t*1.7+p)*5,Math.min(w*.26,h*.4),{angle:a+Math.sin(t*3+p)*.05});label(c,'23',x,y,{size:s*2,weight:800});label(c,'23',w*.2,h*.36,{size:s*1.4,weight:800});}}
]);
export {page as overview};
