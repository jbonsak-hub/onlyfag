import {backdrop,label,picture,near,lerp,clamp,chromatid,mother,father,roundRect,easeOut,drawCell} from '../kit/paint.js?v=20261230-ga1';
import {overview,explained,choice,note,slider} from '../kit/overview.js?v=20261230-ga1';
import {size,punnett,crossing,bars} from '../kit/figures.js?v=20261230-ga1';
import {pea,peaArt} from '../kit/peas.js?v=20261230-ga1';
import {drawFamily,test,show} from '../kit/family.js?v=20261230-ga1';
import {plate,drawPlate} from '../start/arv-2.js?v=20261230-ga1';
import {himalayan} from '../start/arv-3.js?v=20261230-ga1';
const peaIn=(c,x,y,s,word)=>pea(c,x,y,s,word.includes('E')),share=(n,k=4)=>`${Math.round(100*n/k)} %`;
const P=(x,y,man,sick)=>({x,y,man:!!man,sick:!!sick});
const families={
  recessiv:{people:{a:P(.3,.1,1),b:P(.52,.1),c:P(.16,.48,0,1),d:P(.41,.48,1),e:P(.66,.48),f:P(.88,.48,1),g:P(.62,.86,1),h:P(.77,.86,0,1),i:P(.92,.86)},couples:[['a','b',['c','d','e']],['e','f',['g','h','i']]]},
  dominant:{people:{a:P(.3,.1,1,1),b:P(.52,.1),c:P(.16,.48,0,1),d:P(.41,.48,1),e:P(.66,.48,0,1),f:P(.88,.48,1),g:P(.62,.86,1,1),h:P(.77,.86),i:P(.92,.86,0,1)},couples:[['a','b',['c','d','e']],['e','f',['g','h','i']]]}
};
// An X or a Y, with the place of the gene in green (works) or red (does not).
function sexChromosome(c,x,y,len,kind,bad) {
  const wd=len*.2,L=kind==='Y'?len*.5:len;c.save();c.lineCap='round';c.lineWidth=wd;c.strokeStyle=kind==='Y'?'#8fb4d8':'#c9b6ff';c.beginPath();c.moveTo(x,y-L/2+wd/2);c.lineTo(x,y+L/2-wd/2);c.stroke();
  if (kind==='X') {c.lineCap='butt';c.strokeStyle=bad?'#ff5d5d':'#63d99a';c.beginPath();c.moveTo(x,y+L*.12);c.lineTo(x,y+L*.34);c.stroke();}c.restore();label(c,kind,x,y-L*.12,{size:wd*.95,weight:800,color:'#0b2130',halo:false});
}
export const page=overview([
  {id:'ordene',nav:'Genotype og fenotype',title:'To utgaver av hvert gen',art:peaArt,
    html:'<p>Du har to utgaver av hvert gen, én fra mor og én fra far. Slike utgaver heter <strong>alleler</strong>. Hos erter er gult (<strong>E</strong>) <strong>dominant</strong> og grønt (<strong>e</strong>) <strong>recessivt</strong>.</p>',
    scene(ctx){let kind='EE';explained(ctx,'Genotype',[['EE','EE','<strong>Homozygot</strong>: to like alleler. Erten blir gul.'],['Ee','Ee','<strong>Heterozygot</strong>: to ulike alleler. Erten blir gul, for det er nok med én E.'],['ee','ee','<strong>Homozygot</strong>: to like alleler. Bare da blir erten grønn.']],v=>{kind=v;});
      return {draw(c,w,h,t){backdrop(c,w,h,'#2d4a22');const s=size(w,13,17),len=h*.52,x=w*.27,y=h*.46,gap=Math.min(w*.075,44);
        [...kind].forEach((a,i)=>{const X=x+(i?gap:-gap),color=i?father:mother;chromatid(c,X,y,len,len*.15,{parts:[[0,1,color]],waist:.42});roundRect(c,X-len*.1,y+len*.12,len*.2,len*.17,7);c.fillStyle=a==='E'?'#ffd84d':'#8bd45f';c.fill();c.lineWidth=2.5;c.strokeStyle='#fff';c.stroke();label(c,a,X,y+len*.21,{size:len*.13,weight:800,color:'#0b2130',halo:false});});
        label(c,'fra mor',x-gap,y+len*.62,{size:s*.92,weight:700,color:'#ffb3a5'});label(c,'fra far',x+gap,y+len*.62,{size:s*.92,weight:700,color:'#a9d2ff'});label(c,'genotype: '+kind,x,h*.93,{size:s,weight:750});
        c.strokeStyle='#ffffffb0';c.fillStyle='#ffffffb0';c.lineWidth=4;c.beginPath();c.moveTo(w*.48,y);c.lineTo(w*.545,y);c.stroke();c.beginPath();c.moveTo(w*.57,y);c.lineTo(w*.54,y-9);c.lineTo(w*.54,y+9);c.closePath();c.fill();
        pea(c,w*.77,y,Math.min(w*.33,h*.52),kind.includes('E'),{angle:Math.sin(t*.4)*.08});label(c,'fenotype: '+(kind.includes('E')?'gul':'grønn'),w*.77,h*.93,{size:s,weight:750});}};}},
  {id:'krysning',nav:'Krysningsskjema',title:'Hvor stor er sjansen?',art:peaArt,tall:'470px',
    html:'<p>Hver kjønnscelle får bare det ene allelet. Skjemaet viser alle måtene de kan møtes på. Hver rute er like sannsynlig.</p>',
    scene(ctx){const pick={m:'Ee',f:'Ee'};const row=(side,name)=>{const box=document.createElement('div');box.className='ov-pair';box.innerHTML=`<span>${name}</span>`;ctx.controls.append(box);choice(box,name,['EE','Ee','ee'].map(v=>[v,v]),v=>{pick[side]=v;tell();},{first:'Ee'});};row('m','Mor');row('f','Far');const line=note(ctx.controls);
      function tell() {const all=crossing(pick.m,pick.f),green=all.filter(x=>x==='ee').length;line.innerHTML=`<strong>${share(4-green)}</strong> sjanse for gul og <strong>${share(green)}</strong> for grønn.`;ctx.describe(`Krysningsskjema for ${pick.m} og ${pick.f}. ${line.textContent}`);ctx.stage.wake();}tell();
      return {draw(c,w,h){backdrop(c,w,h,'#2d4a22');punnett(c,w,h,[...pick.m],[...pick.f],{draw:peaIn,show:()=>1,k:1.16,cy:.585,cx:.55});}};}},
  {id:'stamtavle',nav:'Stamtavler',title:'Sykdom i familien',
    html:'<p>En firkant er en mann, og en sirkel er en kvinne. De oransje har sykdommen.</p>',
    scene(ctx){let kind='recessiv';explained(ctx,'Arv',[['recessiv','recessiv','Sykdommen vises bare hos dem som har <strong>to</strong> alleler for den (aa). Friske foreldre kan få sykt barn når begge er <strong>bærere</strong> (Aa). Cystisk fibrose arves slik.'],['dominant','dominant','Det er nok med <strong>ett</strong> allel (Aa). Da har et sykt barn alltid minst én syk forelder. Huntingtons sykdom arves slik.']],v=>{kind=v;});
      const known=Object.fromEntries(Object.entries(families).map(([k,f])=>[k,test(f.people,f.couples,k==='dominant')]));
      return {draw(c,w,h){backdrop(c,w,h,'#3a2a4a');const f=families[kind],r=known[kind],s=Math.min(h*.15,w*.115);drawFamily(c,[w*.02,h*.06,w*.96,h*.88],f.people,f.couples,{size:s,text:id=>r.sure[id]?show(r.types[id]):kind==='recessiv'?'A?':'?'});}};}},
  {id:'x',nav:'Arv på X',title:'Hvorfor er flest gutter fargeblinde?',tall:'470px',
    html:'<p>Genet for rødt og grønt fargesyn ligger på X. En gutt har bare ett X. Virker ikke genet der, blir han fargeblind. En jente må ha feilen på begge.</p><p>Slik arv kalles <strong>kjønnsbundet</strong>. Omtrent 8 av 100 gutter og 1 av 200 jenter er rødgrønn fargeblinde.</p>',
    scene(ctx){const parents={barer:[[0,1],0],far:[[0,0],1],begge:[[0,1],1]};let [m,f]=parents.barer;explained(ctx,'Foreldre',[['barer','mor er bærer','<strong>Halvparten av sønnene</strong> blir fargeblinde. Ingen av døtrene blir det.'],['far','far er fargeblind','Ingen av barna blir fargeblinde, men <strong>alle døtrene blir bærere</strong>.'],['begge','begge deler','Halvparten av sønnene og <strong>halvparten av døtrene</strong> blir fargeblinde.']],v=>{[m,f]=parents[v];});
      return {draw(c,w,h){backdrop(c,w,h,'#23303f');const s=Math.min(w*.33,h*.365),x=w*.56-s,y=h*.615-s,len=s*.5,q=size(w,13,16);
        sexChromosome(c,x+s*.5,y-len*.6,len*.82,'X',f);sexChromosome(c,x+s*1.5,y-len*.6,len*.82,'Y');m.forEach((bad,i)=>sexChromosome(c,x-s*.22,y+(i+.5)*s,len*.82,'X',bad));label(c,'far',x+s,y-len*.6,{size:q,weight:750,color:'#a9d2ff'});label(c,'mor',x-s*.22,y+s,{size:q,weight:750,color:'#ffb3a5'});
        for (let i=0;i<4;i++) {const X=x+(i%2)*s,Y=y+(i>>1)*s,boy=i%2,a=m[i>>1],b=boy?1:f,blind=boy?a:a&&f,carry=!boy&&!blind&&(a||f);c.fillStyle=blind?'#ff5d5d30':'#ffffff12';roundRect(c,X+3,Y+3,s-6,s-6,12);c.fill();c.lineWidth=blind?3.5:2;c.strokeStyle=blind?'#ff9d94':'#6f8ba0';c.stroke();
          sexChromosome(c,X+s*.36,Y+s*.36,len,'X',a);sexChromosome(c,X+s*.64,Y+s*.36,len,boy?'Y':'X',f);label(c,(boy?'sønn':'datter')+(blind?', fargeblind':carry?', bærer':''),X+s/2,Y+s*.84,{size:Math.min(q,s*.098),weight:700,color:blind?'#ffb8b0':'#eaf4f6'});}}};}},
  {id:'miljo',nav:'Arv og miljø',title:'Gener og miljø virker sammen',art:['rabbit','rabbit-dark'],
    html:'<ul><li>Blodtype og fargeblindhet er bestemt av <strong>genene</strong>.</li><li>Et arr er bestemt av <strong>miljøet</strong>.</li><li>Høyde, vekt og hudfarge avhenger av <strong>begge deler</strong>.</li></ul><p>Himalayakaninen har et gen for svart pels. Enzymet fra genet virker bare der huden er kald, som på ørene og føttene.</p>',
    scene(ctx){let warm=0,goal=0;slider(ctx,'Temperatur der kaninen vokser opp',{min:15,max:30,value:20,show:v=>v+' °C'},v=>{goal=clamp((v-21)/7);});
      return {idle:()=>Math.abs(warm-goal)<.002,step(dt){warm=near(warm,goal,dt,4);},draw(c,w,h){if (ctx.stage.reduced) warm=goal;backdrop(c,w,h,warm>.5?'#5a3a1c':'#1c3f5a');const s=Math.min(w*.7,h*.86);himalayan(c,w/2,h*.52,s);if (warm>.01) picture(c,'rabbit',w/2,h*.52,s,{alpha:warm});}};}}
]);
export {page as overview};
