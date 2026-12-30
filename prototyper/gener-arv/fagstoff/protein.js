import {backdrop,label,ball,picture,near,complement,rnaPair,roundRect,mix} from '../kit/paint.js?v=20261230-ga1';
import {overview,explained,choice,note} from '../kit/overview.js?v=20261230-ga1';
import {letters,letterButtons,on} from '../kit/lesson.js?v=20261230-ga1';
import {translate,aminoColor,aminoName} from '../kit/code.js?v=20261230-ga1';
import {twoStrands,drawRow,drawTwo,size} from '../kit/figures.js?v=20261230-ga1';
import {acid} from '../start/mutasjon-1.js?v=20261230-ga1';
import {Wheel} from '../start/protein-2.js?v=20261230-ga1';
import {film} from './protein-film.js?v=20261230-ga1';
const rna='AUGGUGCACCUGACU',codons=rna.match(/.../g),pictures=[['amylase','enzym'],['antibody','antistoff'],['hemoglobin','hemoglobin'],['collagen','kollagen'],['insulin','insulin'],['opsin','opsin']],
  tells={amylase:'<strong>Amylase</strong> er et enzym i spyttet. Det klipper stivelse opp i sukker.',antibody:'Et <strong>antistoff</strong> fester seg til virus og bakterier, slik at de blir ødelagt.',hemoglobin:'<strong>Hemoglobin</strong> frakter oksygen fra lungene til hele kroppen.',collagen:'<strong>Kollagen</strong> er sterke tråder i hud, sener og bein.',insulin:'<strong>Insulin</strong> er et hormon. Det gir cellene beskjed om å ta opp sukker.',opsin:'<strong>Opsin</strong> sitter i øyet og fanger lys.'};
export const page=overview([
  {id:'film',nav:'Hele prosessen',title:'Fra gen til protein',html:'',wide:true,scene:film},
  {id:'koden',nav:'DNA, mRNA og tRNA',title:'Tre bokstaver gir én aminosyre',tall:'470px',
    html:`<table><tr><th></th><th>DNA</th><th>mRNA</th></tr><tr><td>tråder</td><td>to</td><td>én</td></tr><tr><td>baser</td><td>${letters('ATGC')}</td><td>${letters('AUGC')}</td></tr><tr><td>hvor</td><td>i cellekjernen</td><td>går ut til ribosomet</td></tr></table>`,
    scene(ctx){let at=0;const show=i=>{at=i;const k=codons[i],dna=complement(k,{A:'T',U:'A',G:'C',C:'G'});line.innerHTML=`${letters(dna)} i DNA blir til kodonet ${letters(k)} i mRNA. Det betyr <strong>${aminoName(translate(k))}</strong>.`;ctx.describe(line.textContent);ctx.stage.wake();};
      const buttons=choice(ctx.controls,'Kodon',codons.map((k,i)=>[i,k]),v=>show(Number(v))),line=note(ctx.controls);show(0);
      const grid=(w,h)=>{const g=twoStrands(w,h,15,{wide:46,share:.94,group:.4,y:.3});return {...g,y0:h*.07,step:Math.min(g.L*2.1,h*.232)};};
      const spots=ctx.spots(codons.map((k,i)=>({id:String(i),label:`Kodon ${i+1}: ${k}`,rect:(w,h)=>{const g=grid(w,h);return [g.x(3*i)-3,g.y0,g.tile*3+6,3*g.step+g.L*1.9];}})),id=>{buttons.set(id);show(Number(id));});
      return {end:()=>spots.end(),draw(c,w,h){backdrop(c,w,h,'#12385a');const g=grid(w,h),s=size(w,12,14.5),x=g.x(3*at)-5;roundRect(c,x,g.y0+s*1.1-9,g.tile*3+10,3*g.step+g.L*.42+Math.min(g.tile*1.05,g.L*.8)+18,14);c.fillStyle='#ffe08a1f';c.fill();c.lineWidth=2;c.strokeStyle='#ffe08a';c.stroke();
        const dna=complement(rna,{A:'T',U:'A',G:'C',C:'G'}),y=k=>g.y0+k*g.step+s*1.1;
        [[dna,'dna','DNA, tråden som blir lest'],[rna,'rna','mRNA'],[complement(rna,rnaPair),'rna','tRNA']].forEach(([text,kind,name],k)=>{drawRow(c,g,text,y(k),{kind,s});label(c,name,g.x(0),y(k)-s*1.35,{size:s,weight:700,align:'left',color:kind==='rna'?'#f2b3e3':'#c7d6e2'});});
        codons.forEach((k,i)=>acid(c,translate(k),g.x(3*i)+g.tile*1.5,y(3)+g.L*.42,Math.min(g.tile*1.05,g.L*.8)));}};}},
  {id:'kodehjulet',nav:'Kodehjulet',title:'Slik leser du kodehjulet',tall:'520px',alt:'Et hjul med de fire basene i midten og aminosyrene ytterst.',
    html:'<p>Start i midten og gå utover. De tre bokstavene i kodonet viser vei til aminosyren.</p>',
    scene(ctx){const wheel=new Wheel();let word='AUG';const controls=document.createElement('div');controls.innerHTML=letterButtons('AUGC');ctx.controls.append(controls);const line=note(ctx.controls),show=()=>{wheel.path=word;const to=translate(word);line.innerHTML=word.length===3?`${letters(word)} gir <strong>${to==='Stopp'?'stopp':aminoName(to)}</strong>.${word==='AUG'?' Her begynner ribosomet.':''}`:word?`${letters(word)} …`:'';ctx.describe(`Kodehjulet. ${line.textContent}`);ctx.stage.wake();};
      on(controls,'[data-base]',b=>{word=(word.length===3?'':word)+b.dataset.base;show();});show();
      const p=document.createElement('p');p.textContent='Det finnes 64 kodoner og bare 20 aminosyrer. Derfor har de fleste aminosyrene flere kodoner.';ctx.body.append(p);
      ctx.canvas.addEventListener('click',event=>{const r=ctx.canvas.getBoundingClientRect(),hit=wheel.hit(event.clientX-r.left,event.clientY-r.top);if (hit) {word=hit.codon;show();}});ctx.canvas.style.cursor='pointer';
      return {draw(c,w,h){backdrop(c,w,h,'#23264a');wheel.place(w/2,h/2,Math.min(w,h)*.475);wheel.draw(c);}};}},
  {id:'proteiner',nav:'Proteiner',title:'Formen bestemmer jobben',art:pictures.map(p=>p[0]),
    html:'<p>Rekkefølgen av aminosyrer avgjør hvordan kjeden folder seg. Formen avgjør hva proteinet kan gjøre. Blir det for varmt, mister proteinet formen og slutter å virke. Det er blitt <strong>denaturert</strong>.</p>',
    scene(ctx){let t=0,now='amylase';explained(ctx,'Protein',pictures.map(([id,name])=>[id,name,tells[id]]),v=>{now=v;});
      const seen=Object.fromEntries(pictures.map(([id])=>[id,id===now?1:0]));
      return {step(dt){t+=ctx.stage.reduced?0:dt;for (const id in seen) seen[id]=near(seen[id],id===now?1:0,dt,6);},draw(c,w,h){backdrop(c,w,h,'#2a2150');for (const [id] of pictures) {const a=ctx.stage.reduced?Number(id===now):seen[id],k={collagen:1.35,insulin:.8,antibody:1.05,opsin:.56}[id]??1;if (a>.02) picture(c,id,w/2,h/2,Math.min(w*.72,h*.82)*k*(.9+.1*a),{alpha:a,angle:Math.sin(t*.35)*.05});}}};}}
]);
export {page as overview};
