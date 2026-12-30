import {backdrop,picture,label,drawHelix,lerp,near,smooth,clamp} from '../kit/paint.js?v=20261230-ga1';
import {overview,explained,slider,note} from '../kit/overview.js?v=20261230-ga1';
import {Zoom} from '../kit/lesson.js?v=20261230-ga1';
import {callouts,size} from '../kit/figures.js?v=20261230-ga1';
import {fit} from '../kit/cells.js?v=20261230-ga1';
import {layout,drawHalf,rows} from '../kit/karyotype.js?v=20261230-ga1';
import {beads} from '../start/celler-1.js?v=20261230-ga1';
import {geneCell} from '../start/celler-3.js?v=20261230-ga1';
const names={
  animal:[['mitokondrium',.387,.175,.2],['cellekjerne',.6,.38,.52],['cellemembran',.93,.3,.83],['ribosomer',.55,.69,.32,1],['cytoplasma',.72,.79,.72,1]],
  plant:[['kloroplast',.28,.21,.16],['cellekjerne',.8,.3,.5],['cellevegg',.965,.24,.84],['vakuole',.45,.55,.2,1],['mitokondrium',.65,.19,.0],['cellemembran',.945,.78,.74,1]].filter(n=>n[3]),
  bacterium:[['cellevegg',.3,.16,.18],['DNA',.42,.46,.5],['plasmid',.675,.35,.8],['cellemembran',.3,.83,.26,1],['ribosomer',.56,.66,.7,1]]
};
const levels=['<strong>Cellen</strong> er omtrent 0,03 mm bred. DNA ligger i cellekjernen.','Et <strong>kromosom</strong> er ett langt DNA-molekyl, pakket tett sammen.','DNA er viklet rundt <strong>proteiner</strong>, som tråd rundt en snelle.','<strong>DNA</strong> er 2 nanometer bredt. Hvert trinn i stigen er to baser.'];
export const page=overview([
  {id:'celletyper',nav:'Celletyper',title:'Tre typer celler',art:['animal','plant','bacterium'],
    html:'<table><tr><th>Del</th><th>Oppgave</th></tr><tr><td>cellekjerne</td><td>oppbevarer DNA</td></tr><tr><td>ribosom</td><td>lager proteiner</td></tr><tr><td>mitokondrium</td><td>frigjør energi fra næringen</td></tr><tr><td>cellemembran</td><td>slipper stoffer inn og ut</td></tr><tr><td>cellevegg</td><td>gjør cellen stiv</td></tr><tr><td>kloroplast</td><td>har fotosyntesen</td></tr></table>',
    scene(ctx){let kind='animal';explained(ctx,'Celletype',[['animal','dyrecelle','Har cellekjerne, men ingen cellevegg og ingen kloroplaster.'],['plant','plantecelle','Har også cellevegg, en stor vakuole og kloroplaster i de grønne delene.'],['bacterium','bakterie','Har ikke cellekjerne. DNA ligger fritt i cellen.']],v=>{kind=v;});
      return {draw(c,w,h){backdrop(c,w,h,'#1c4a52');const s=size(w,12.5,15.5),b=fit(kind,w*.04,s*2.6,w*.92,h-s*5.1);picture(c,kind,b[0]+b[2]/2,b[1]+b[3]/2,b[2]);callouts(c,w,h,b,names[kind]);}};}},
  {id:'pakking',nav:'Fra celle til DNA',title:'Fra celle til DNA',art:['animal','chromosome','nucleosome','dna'],
    html:'<p>I hver celle er det omtrent to meter DNA. Det får plass fordi det er pakket i 46 <strong>kromosomer</strong>.</p>',
    scene(ctx){let t=0;const zoom=new Zoom([
      {focus:(w,h)=>{const b=fit('animal',w*.04,h*.04,w*.92,h*.92);return [b[0]+b[2]*.575,b[1]+b[3]*.45];},draw(c,w,h){backdrop(c,w,h);const b=fit('animal',w*.04,h*.04,w*.92,h*.92);picture(c,'animal',b[0]+b[2]/2,b[1]+b[3]/2,b[2]);}},
      {focus:(w,h)=>[w*.53,h*.42],draw(c,w,h){backdrop(c,w,h,'#3b2568');picture(c,'chromosome',w/2,h/2,h*.86*366/675,{angle:.12});}},
      {focus:(w,h)=>[w/2,h*.63],draw(c,w,h){backdrop(c,w,h,'#12385a');beads(c,w,h,t);}},
      {draw(c,w,h){backdrop(c,w,h,'#12385a');picture(c,'dna',w/2,h/2,Math.max(w*1.35,h*1.9),{angle:-.22+Math.sin(t*.2)*.02});}}
    ],7);
      const words=['celle','kromosom','DNA rundt proteiner','DNA'];slider(ctx,'Zoom',{max:3,step:.02,show:v=>words[Math.round(v)]},v=>{zoom.goal=v;const k=Math.round(v);if (line.dataset.k!==String(k)) {line.dataset.k=k;line.innerHTML=levels[k];ctx.describe(line.textContent);}});
      const line=note(ctx.controls,levels[0]);
      return {step(dt){t+=ctx.stage.reduced?0:dt;zoom.step(dt,ctx.stage.reduced);},draw(c,w,h){backdrop(c,w,h);zoom.draw(c,w,h);}};}},
  {id:'dna',nav:'DNA og gener',title:'Fire bokstaver i en vridd stige',alt:'En dobbelspiral av DNA som snurrer sakte. Basene står i par.',
    html:'<ul><li>DNA har to tråder i en <strong>dobbelspiral</strong>.</li><li>Bokstavene er fire <strong>baser</strong>: A, T, G og C.</li><li>Basene står alltid i par: <strong>A med T</strong> og <strong>G med C</strong>. Kjenner du den ene tråden, kjenner du den andre.</li><li>Et <strong>gen</strong> er en bit av DNA med oppskriften på ett eller flere proteiner. Vi har omtrent 20 000 gener.</li></ul>',
    draw(c,w,h,t){backdrop(c,w,h,'#12385a');const step=w<520?22:34,n=Math.ceil(w/step)+2;drawHelix(c,'ATGGTGCACCTGACTCCTGAGGAGAAGTCTGCCG'.repeat(2).slice(0,n),{x:-step,y:h/2,step,radius:Math.min(h*.27,step*3.1),phase:t*.35,thick:w<520?8:12});}},
  {id:'kromosomer',nav:'Kromosomer',title:'23 par kromosomer',
    html:'<ul><li>En vanlig kroppscelle har <strong>46 kromosomer</strong> i 23 par.</li><li>I hvert par er det ene fra mor (rødt) og det andre fra far (blått).</li><li>De to i et par har de samme genene, men kan ha ulike utgaver av dem.</li><li>Det siste paret er <strong>kjønnskromosomene</strong>: de fleste jenter har XX, og de fleste gutter har XY.</li></ul>',
    scene(ctx){let sex='X';const set=v=>{sex=v;};explained(ctx,'Kjønnskromosomer',[['X','XX','To X-kromosomer: ett fra mor og ett fra far.'],['Y','XY','X kommer fra mor, og Y kommer fra far. Y er mye kortere og har få gener.']],set);
      return {draw(c,w,h){backdrop(c,w,h,'#2a2150');const at=layout(w,h,{top:14,bottom:12}),s=size(w,11.5,13);for (const id of rows.flat()) {for (const side of [0,1]) drawHalf(c,id,side,at[id],{sex});label(c,id==='sex'?'X'+sex:id,at[id][0],at[id][1]+s*.95,{size:s,weight:700,color:id==='sex'?'#ffe08a':'#c9d3e6'});}}};}},
  {id:'genbruk',nav:'Gener av og på',title:'Samme DNA, ulike celler',art:['hemoglobin','insulin'],
    html:'<p>Alle cellene kommer fra den samme første cellen og har det samme DNA-et. De blir ulike fordi de <strong>bruker ulike gener</strong>.</p>',
    scene(ctx){let t=0,on=['hem','rib'];const level={hem:1,ins:0,mus:0,ker:0,rib:1},sets={hem:['hem','rib'],ins:['ins','rib'],mus:['mus','rib'],ker:['ker','rib']};
      explained(ctx,'Celle',[['hem','rød blodcelle','Bruker genet for hemoglobin, som frakter oksygen.'],['ins','bukspyttkjertel','Bruker genet for insulin, som senker blodsukkeret.'],['mus','muskel','Bruker gener for lange tråder som kan trekke seg sammen.'],['ker','hud','Bruker genet for keratin, som gjør huden sterk.']],v=>{on=sets[v];});
      return {step(dt){t+=ctx.stage.reduced?0:dt;for (const id in level) level[id]=near(level[id],on.includes(id)?1:0,ctx.stage.reduced?9:dt,2.4);},draw(c,w,h){if (ctx.stage.reduced) for (const id in level) level[id]=on.includes(id)?1:0;geneCell(c,w,h,level,t);}};}}
]);
export {page as overview};
