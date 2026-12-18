// Celler og celledeling. Simplified diagrams use four model chromosomes.
const tab = (names,i,key='tab') => '<div class="cel-tabs">'+names.map((name,j)=>`<button type="button" data-cel-${key}="${j}" aria-pressed="${i===j}">${name}</button>`).join('')+'</div>';
const note = (s)=>`<div class="cel-note" aria-live="polite">${s}</div>`;
const repeat = (n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
const svg=(w,h,alt,body)=>`<svg class="cel-art" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" role="img" aria-label="${alt}">${body}</svg>`;
const g=(x,y,s,contents,angle=0)=>`<g transform="translate(${x} ${y}) rotate(${angle}) scale(${s})">${contents}</g>`;
const tx=(x,y,t,size=18,col='var(--ink)',anchor='middle')=>`<text x="${x}" y="${y}" text-anchor="${anchor}" font-weight="650" font-size="${size}" fill="${col}">${t}</text>`;
const line=(d,stroke,width=2,extra='')=>`<path d="${d}" fill="none" stroke="${stroke}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round" ${extra}/>`;
const dot=(x,y,r,c,outline='none',w=2)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" stroke="${outline}" stroke-width="${w}"/>`;
const grad=(id,start,end)=>`<radialGradient id="${id}" cx=".36" cy=".32" r=".76"><stop stop-color="${start}"/><stop offset="1" stop-color="${end}"/></radialGradient>`;
const fill=(id)=>'url(#'+id+')';
const teal='#128077',coral='#d45242',ink='#153d42',paper='#fff';
let serial=0;
function mount(root,draw,onClick){
  const box=document.createElement('div');
  box.className='cel-box';
  root.replaceChildren(box);
  function render(){
    const who=box.contains(document.activeElement)?document.activeElement:null;
    const attr=who?.getAttributeNames().find(a=>a.startsWith('data-cel-'));
    box.innerHTML=draw();
    if(attr){
      const oldControl=box.querySelector('['+attr+'="'+who.getAttribute(attr)+'"]');
      (oldControl||box.querySelector('button:not(:disabled)'))?.focus({preventScroll:true});
    }
  }
  box.onclick=e=>{
    const btn=e.target.closest('button');
    if(btn){onClick(btn.dataset);render();}
  };
  render();
  return render;
}

const cells=['Dyrecelle','Plantecelle','Bakterie'];
const parts={
  nucleus:['Cellekjerne','Her ligger det meste av cellens DNA, omgitt av en dobbel membran.'],
  mito:['Mitokondrium','Her foregår mye av celleåndingen. Cellen får energi den kan bruke.'],
  rib:['Ribosom','Her kobles aminosyrer sammen til proteiner.'],
  cyto:['Cytosol','Cellevæsken omgir celledelene. Mange kjemiske reaksjoner skjer her.'],
  membrane:['Cellemembran','Regulerer hva som kommer inn i og ut av cellen.'],
  wall:['Cellevegg','Gir støtte og beskytter cellen. Hos planter består den blant annet av cellulose.'],
  chlor:['Kloroplast','Her skjer fotosyntesen i de grønne delene av planten.'],
  vac:['Vakuole','En væskefylt blære. Trykket fra den bidrar til å holde planten oppreist.'],
  dna:['Kromosom','Denne bakterien har ett ringformet kromosom som ligger direkte i cytoplasmaet.']
};
// Anchor points in the hand-drawn cell illustrations.
const points=[
  {nucleus:[220,132],mito:[351,178],rib:[340,87],cyto:[117,100],membrane:[431,131]},
  {nucleus:[129,153],chlor:[339,61],mito:[358,223],vac:[274,137],rib:[204,216],cyto:[396,111],membrane:[68,96],wall:[448,182]},
  {dna:[238,140],rib:[346,94],cyto:[122,130],membrane:[182,211],wall:[367,218]}
];
function cellArt(type) {
  const p='cel'+serial++;
  const defs=`<defs>${grad(p+'cy','#f2fdfc','#8ed0ca')}${grad(p+'nu','#bcafff','#6254af')}${grad(p+'mi','#ffe6a6','#f48042')}${grad(p+'cl','#c3ee83','#449955')}${grad(p+'va','#e7f7ff','#9fd6f4')}</defs>`;
  const mito=(x,y,a,s=1)=>g(x,y,s,`<path d="M-37 2C-34-16-9-21 8-16S39-14 37 4Q32 24 4 15C-14 9-41 23-37 2Z" fill="${fill(p+'mi')}" stroke="#cf5c2b" stroke-width="2"/>`+line('M-30 4Q-25-10-19-9T-15 2Q-10 9-6-6T1-4T10 3T18-4T25 9Q30 8 31 1','#ba4c28',3),a);
  const chlor=(x,y,a)=>g(x,y,1,`<ellipse rx="36" ry="17" fill="${fill(p+'cl')}" stroke="#317346" stroke-width="2"/>`+line('M-29 2H27','#3a7740')+repeat(4,i=>line('M-5 -5h10M-5 0h10M-5 5h10','#237042',3,`transform="translate(${i*14-21} ${i%2?2:-2})"`)),a);
  const nucleus=(x,y,s=1)=>g(x,y,s,dot(0,0,57,fill(p+'nu'),'#524688',3)+dot(0,0,51,'none','#e4d9ff',1.3)+repeat(14,i=>g(0,0,1,dot(54,0,2.8,'#534c81'),i*360/14))+repeat(4,i=>g(0,0,1,line('M10-9C38-23 32 13 15 8S30-37 40-17S21-9 35 11S17 24 14 16','#584b9c',2.7),i*90))+dot(-9,8,17,'#5b4c9b')+dot(-13,4,10,'#7c65ba'));
  const ribs=(x,y)=>g(x,y,1,repeat(7,i=>dot(Math.cos(i*4)*i*3,Math.sin(i*4)*i*2,3.5,'#243f5e','#90c9cc',1)));
  const membrane=fill(p+'cy');
  const animal='M89 72C145 22 167 16 235 23C305 31 394 27 426 112C461 206 363 229 279 247C180 271 108 231 80 177Q49 108 89 72Z';
  const outer=(d,wall=false)=>line(d,wall?'#79ac68':'#176761',wall?19:8)+`<path d="${d}" stroke="#19847e" stroke-width="3" fill="${membrane}"/>`+line(d,'#fff',1.7,'opacity=".66"');
  if(type===0)return defs+outer(animal)+repeat(4,i=>line('M151 119Q135 181 201 205T310 164','#5dafaf',4,`transform="translate(${-4*i} ${7*i})"`))+repeat(4,i=>line('M304 106Q315 131 383 120','#498eae',5,`transform="translate(${-i} ${i*8})"`))+nucleus(220,132)+mito(141,73,-26,.9)+mito(351,178,-20)+mito(135,183,55,.72)+ribs(340,87)+ribs(105,140)+ribs(300,222)+ribs(273,57)+dot(389,102,8,'#68b3ce')+dot(170,220,9,'#73bba8');
  if(type===1)return defs+outer('M65 60Q65 26 96 26H403Q439 26 439 62V217Q439 250 409 250H100Q65 250 65 217Z',true)+`<path d="M195 100C207 73 334 71 360 108S338 197 260 194S176 171 195 100" fill="${fill(p+'va')}" stroke="#478caf" stroke-width="3"/>`+chlor(339,61,5)+chlor(122,61,-10)+chlor(268,219,4)+chlor(400,161,80)+mito(358,223,-14,.85)+mito(236,52,0,.7)+nucleus(129,153,.8)+ribs(204,216)+ribs(186,76);
  const coils=repeat(129,i=>{
    const a=i*Math.PI/64;
    return (i?'L':'M')+(235+76*Math.cos(a)+22*Math.sin(8*a))+' '+(137+32*Math.sin(3*a)+19*Math.cos(11*a));
  })+'Z';
  return defs+line('M400 140Q464 115 457 181T502 233','#749db0',4)+outer('M157 64H350A74 74 0 0 1 350 212H157A74 74 0 0 1 157 64Z',true)+line(coils,'#655cab',3.4)+ribs(346,94)+ribs(132,171)+ribs(373,147)+ribs(188,87)+ribs(301,183);
}
function cellModel(root){
  let type=0,part='nucleus';
  mount(root,()=>{
    const pointsHere=Object.entries(points[type]);
    const labels=[
      {mito:[401,226],rib:[416,58],membrane:[482,130]},
      {chlor:[375,31],rib:[171,246],mito:[407,242],membrane:[25,94],wall:[482,182]},
      {rib:[402,36],membrane:[181,246],wall:[390,246]}
    ][type];
    const links=pointsHere.map(([key,[x,y]])=>{
      if(!labels[key])return '';
      const [u,v]=labels[key];
      const d=`M${x} ${y}L${u} ${v}`;
      return line(d,paper,4)+line(d,ink,1.8)+dot(x,y,4,ink,paper,1.5);
    }).join('');
    const badges=pointsHere.map(([key,anchor],i)=>{
      const [x,y]=labels[key]||anchor;
      return `<button class="cel-point" data-cel-part="${key}" aria-label="${parts[key][0]}" title="${parts[key][0]}" aria-pressed="${part===key}" style="left:${100*x/510}%;top:${100*y/276}%">${i+1}</button>`;
    }).join('');
    return tab(cells,type)+`<div class="cel-scene">${svg(510,276,cells[type],cellArt(type)+links)}${badges}</div>`+note('<strong>'+parts[part][0]+'</strong> · '+parts[part][1]);
  },d=>{if(d.celTab!=null){type=+d.celTab;part=points[type][part]?part:Object.keys(points[type])[0];}else part=d.celPart;});
}
const markedCell=(type,key,desc)=>root=>{
  const [x,y]=points[type][key];
  root.innerHTML=svg(510,276,desc,cellArt(type)+dot(x,y,24,'none',paper,6)+dot(x,y,24,'none',ink,3));
};
const compareCells=root=>{root.innerHTML=svg(510,385,'A har en stor lilla kjerne, en stor væskefylt blære og grønne deler. B har løst DNA og C har en stor kjerne uten grønne deler.',g(0,0,1,cellArt(1))+g(0,245,.5,cellArt(2))+g(255,245,.5,cellArt(0))+tx(38,52,'A',24)+tx(24,290,'B',24)+tx(276,290,'C',24))};

const color={A:'#118579',C:'#edae37',T:'#d45242',G:'#416cc2','?':'#d8e6e5'};
const partner={A:'T',T:'A',G:'C',C:'G'};
const complement=s=>Array.from(s,b=>partner[b]).join('');
const tile=(x,y,b)=>g(x,y,1,`<rect x="-21" y="-18" width="42" height="36" rx="8" fill="${color[b]}"/>`+tx(0,8,b,23,b==='C'||b==='?'?ink:paper));
function strand(seq,y,above,old=true){
  const edge=y+(above?-25:25);
  const n=seq.length;
  return line(`M21 ${edge}h${n*52-6}`,old?'#506482':'#d18526',6)+repeat(n,i=>{
    const x=44+i*52;
    return dot(x,edge,5,old?'#506482':'#d18526')+tile(x,y,seq[i]);
  });
}
const strandTask=(a,b)=>root=>{root.innerHTML=svg(36+a.length*52,146,'Øvre tråd '+a.split('').join(' ')+'. Nedre tråd '+b.split('').join(' '),strand(a,47,true)+strand(b,99,false))};
function helix(y,highlight){
  function pos(t,side){return [20+t*20,y+side*46*Math.sin(t*Math.PI/5)]}
  function rail(i,side){
    const d=repeat(11,j=>(j?'L':'M')+pos(i+j*.1,side).join(' '));
    const dark=side===1?'#14577a':teal;
    return line(d,dark,10)+line(d,'#fff',2,'opacity=".3" transform="translate(0 -2)"');
  }
  return repeat(23,i=>{
    const b='ATGCAGCTTACGTTACGATGCAT'[i];
    const [x,h]=pos(i+.5,1);
    const front=Math.cos((i+.5)*Math.PI/5)>0?1:-1;
    return rail(i,-front)+line(`M${x} ${h}V${y}`,color[b],7)+line(`M${x} ${y}V${2*y-h}`,color[partner[b]],7)+rail(i,front);
  })+(highlight?`<rect x="131" y="${y-69}" width="240" height="138" rx="15" stroke="#c57b15" stroke-width="3" fill="#ffb938" fill-opacity=".13"/>`:'');
}
function zoomModel(root){
  let at=0;
  const names=['Celle','Kromosom','Gen','Basepar'];
  const captions=['I cellekjernen ligger DNA pakket sammen med proteiner.','Her er ett tettpakket kromosom før kopiering. Utsnittet viser DNA viklet rundt proteiner.','Et gen er et avsnitt av DNA. Markeringen viser bare plasseringen, ikke den virkelige lengden.','Et lite utsnitt av DNA er rettet ut. Sukker og fosfat danner sidene. Basene danner trinnene.'];
  mount(root,()=>{
    let drawing;
    if(!at)drawing=cellArt(0)+dot(220,132,62,'none','#f7c44e',5)+line('M254 79L281 17H325',ink,2)+tx(334,23,'Cellekjerne',18,'var(--ink)','start');
    if(at===1)drawing=chrom(90,141,2.4,teal,false)+line('M104 86L235 47M104 105L235 219','var(--muted)',2,'stroke-dasharray="6 5"')+dot(315,135,119,'#e9f3fa','#7db1be',3)+line('M212 148Q250 137 268 122T341 140T421 119','#25628a',5)+repeat(3,i=>g(250+i*65,129+(i===1?22:-12),1,dot(0,0,26,'#9a80cc','#7456ae')+line('M-29 13Q-17-20 17-13T-9 4T27 0','#195882',5),-32))+tx(314,203,'DNA og proteiner',17,ink);
    if(at===2)drawing=helix(145,true)+tx(251,52,'Gen',23)+line('M251 59V76','#c57b15',3);
    if(at===3)drawing=g(26,22,1,strand('ATGCACTG',75,true)+strand('TACGTGAC',124,false))+`<rect x="148" y="75" width="52" height="93" rx="10" fill="none" stroke="var(--ink)" stroke-width="3"/>`+tx(174,48,'Ett basepar',19)+tx(255,231,'A–T    ·    C–G',20);
    return tab(names,at)+svg(510,276,names[at],`<g class="cel-in">${drawing}</g>`)+note(captions[at]);
  },d=>{at=+d.celTab});
}
function replication(root){
  const seq='CAGTACGT',other=complement(seq);
  let n=0,manual=false,feedback='';
  mount(root,()=>{
    const a=n===0?111:47, b=n===0?161:225;
    const rows=strand(seq,a,true)+strand(other,b,false)+(n>1?strand(other.slice(0,n-1),95,false,false)+strand(seq.slice(0,n-1),177,true,false):'');
    const msg=n===0?'Her ser du åtte basepar i ett DNA-molekyl.':n===1?'Enzymer skiller trådene. Hver gammel tråd blir en mal.':n===9?'To like DNA-molekyler. Hvert har én gammel og én ny tråd.':'Følg baseparene i begge kopiene. A passer med T, og C med G.';
    const prompt=manual&&n<9?(feedback||'Velg partneren til '+seq[n-1]+' i øverste tråd. Den andre kopien fylles ut samtidig.'):msg;
    const controls=manual&&n<9?
      `<div class="cel-tabs">${Array.from('ATCG',b=>`<button data-cel-base="${b}" style="border-bottom:4px solid ${color[b]}">${b}</button>`).join('')}<button data-cel-tab="0">Start på nytt</button></div>`:
      tab(['Start','Åpne','Bygg selv','Fullfør'],n===0?0:n===1?1:n===9?3:2);
    const pointer=manual&&n<9?tile(44+(n-1)*52,95,'?'):'';
    return svg(452,274,prompt,rows+pointer)+`<div class="cel-key"><span>Gammel tråd</span><span>Ny tråd</span></div>`+controls+note(prompt);
  },d=>{
    feedback='';
    if(d.celBase){
      if(d.celBase===other[n-1])n++;
      else feedback=d.celBase+' og '+seq[n-1]+' danner ikke et basepar. Prøv igjen.';
    }else{
      manual=d.celTab==='2';
      n=d.celTab==='0'?0:d.celTab==='3'?9:1;
    }
  });
}

const shades=[teal,coral,teal,coral];
function rod(c,side=0,tail='',mark=false){
  const trunk=`M${side*8} -33Q${side*7} -18 ${side*2} -8T${side*7} 22L${side*10} 39`;
  return line(trunk,c,11)+line(trunk,'#fff',2,'opacity=".28" transform="translate(-2 0)"')+
    (tail?line(`M${side*8} 27L${side*10} 39`,tail,11):'')+
    (mark?line(`M${side*8} -33v2M${side*10} 37v2`,'#ebb13d',11):'');
}
function chrom(x,y,s,c,twins,tail='',mark=false){
  return g(x,y,s,twins?rod(c,-1,'',mark)+rod(c,1,tail,mark)+dot(0,-5,5,ink,'#b8dbda',1):rod(c,0,tail,mark)+dot(0,-5,4,ink,'#b8dbda',1));
}
const membrane=(x,y,rx,ry=rx)=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="var(--sidebar)" stroke="#71b4ae" stroke-width="2.5"/>`;
function chromosomeModel(root){
  let state=1;
  const names=['Før kopiering','Etter kopiering','Etter deling'];
  const info=['Ett kromosom med ett DNA-molekyl. Endene er markert med gult.','Søsterkromatidene henger sammen ved sentromeren. Det er fortsatt ett kromosom.','Nå er søsterkromatidene skilt. Hver nye celle har fått én utgave av dette kromosomet.'];
  mount(root,()=>{
    const body=state===2?repeat(2,i=>membrane(126+248*i,127,105)+chrom(126+248*i,120,2,teal,false,'',true)):
      chrom(165,123,2.5,teal,state===1,'',true)+line(`M${state?194:179} 111H263M${state?202:181} 41H263`,'var(--muted)')+tx(275,46,'Telomer',18,'var(--ink)','start')+tx(275,117,'Sentromer',18,'var(--ink)','start')+
      (state?line('M196 180H263','var(--muted)')+tx(275,186,'Ett kromatid',18,'var(--ink)','start'):'');
    return tab(names,state)+svg(500,263,names[state],`<g class="cel-in">${body}</g>`)+note(info[state]);
  },d=>{state=+d.celTab});
}
const steps=['Før kopiering','Kopiering','Overkrysning','Første deling','Andre deling'];
const stepInfo=[
  'To par i modellen. Like lange kromosomer hører sammen. Fargene viser hvilken forelder de kom fra.',
  'Begge cellene kopierer DNA. Antall kromosomer er uendret.',
  'I meiosen kan kromosomene i et par bytte DNA-biter. Se på spissene i det lange paret.',
  'I mitosen skilles søsterkromatidene. I meiosen skilles kromosomene i hvert par.',
  'Mitosen er ferdig. I meiosen skilles søsterkromatidene uten en ny runde med DNA-kopiering.'
];
function lane(stage,meiosis,prev=stage,labels=true){
  // Index the two copies of each of the four chromosomes so each can be followed.
  function position(t,j,k){
    const scale=j>=2?.69:1;
    const duplicated=t>0&&(t<3||meiosis&&t===3);
    let x=[-87,-32,32,87][j],s=.91;
    if(t>2&&!meiosis){x=(k?119:-119)+[-55,-18,18,55][j];s=.82;}
    if(t===3&&meiosis){x=([0,3].includes(j)?-119:119)+(j>1?29:-29);}
    if(t===4&&meiosis){x=([0,3].includes(j)?-116:116)+(k?56:-56)+(j>1?18:-18);s=.8;}
    return {x,s:s*scale,side:duplicated?(k?1:-1):0};
  }
  let body=stage<3?membrane(0,0,152,53):meiosis&&stage===4?
    [-172,-60,60,172].map(x=>membrane(x,0,51,49)).join(''):membrane(-119,0,96,53)+membrane(119,0,96,53);
  body+=repeat(4,j=>repeat(stage?2:1,k=>{
    const {x,s,side}=position(stage,j,k);
    const old=position(prev,j,k);
    const tail=meiosis&&stage>=2&&j<2&&k===1?shades[1-j]:'';
    const move=old.x!==x&&!globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches?
      `<animateTransform attributeName="transform" type="translate" from="${old.x} 0" to="${x} 0" dur=".55s" fill="freeze"/>`:'';
    return `<g transform="translate(${x} 0)">${move}${g(0,0,s,rod(shades[j],side,tail)+dot(0,-5,3.7,ink,'#b8dbda',1))}</g>`;
  }));
  if(!labels)return body;
  const n=meiosis&&stage>2?2:4;
  const dna=n*(stage===0||stage===4||!meiosis&&stage===3?1:2);
  return tx(-222,-68,meiosis?'Meiose':'Mitose',21,'var(--ink)','start')+tx(220,-68,`${n} kromosomer · ${dna} DNA-molekyler`,18,'var(--ink)','end')+body;
}
function division(root){
  let stage=0,prev=0,timer=null;
  const stop=()=>{clearInterval(timer);timer=null};
  const set=x=>{prev=stage;stage=x};
  const paint=mount(root,()=>{
    const controls=`<div class="cel-tabs cel-steps">
    <button data-cel-step="-1" aria-label="Forrige trinn" ${stage===0?'disabled':''}>←</button>
    <button class="primary" data-cel-play="1">${timer?'Pause':stage===4?'Spill igjen':'Spill av'}</button>
    <button data-cel-step="1" aria-label="Neste trinn" ${stage===4?'disabled':''}>→</button>
    <span>${stage+1}/5 · ${steps[stage]}</span></div>`;
    const body=g(242,92,1,lane(stage,false,prev))+g(242,253,1,lane(stage,true,prev));
    const human=stage<3?'46 i begge cellene':'46 etter mitose og 23 i hver celle etter '+(stage===3?'første del av meiosen':'meiose');
    return controls+svg(484,312,steps[stage]+'. '+stepInfo[stage],body)+
      `<div class="cel-human">Kromosomer per celle hos mennesker · ${human}.</div>`+note(stepInfo[stage]);
  },d=>{
    if(d.celStep){stop();set(Math.max(0,Math.min(4,stage+Number(d.celStep))));return}
    if(timer){stop();prev=stage;return}
    if(stage===4)set(0);else prev=stage;
    timer=setInterval(()=>{set(stage+1);if(stage===4)stop();paint()},2750);
  });
  return stop;
}
const cellCounts=(stage,meiosis,desc)=>root=>{root.innerHTML=svg(470,160,desc,g(235,80,1,lane(stage,meiosis,stage,false)))};
const twoLanes=root=>{root.innerHTML=svg(486,320,'A viser to celler med fire enkle kromosomer i hver. B viser to celler med to doble kromosomer i hver.',tx(25,34,'A',24)+g(243,88,1,lane(3,false,3,false))+tx(25,191,'B',24)+g(243,245,1,lane(3,true,3,false)))};
function zygoteModel(root){
  let egg=0,sperm=0;
  function pair(v,x,y,c,s=1){
    return g(x,y,s,chrom(-23,0,1,c,false)+chrom(23,0,.65,c,false)+tx(-23,-45,v&2?'A':'a',21)+tx(23,-45,v&1?'B':'b',21));
  }
  function code(v){return (v&2?'A':'a')+(v&1?'B':'b')}
  mount(root,()=>{
    const art=membrane(80,91,66,78)+membrane(80,270,66,78)+tx(189,192,'→',42)+membrane(349,181,126,106)+pair(egg,80,91,teal)+pair(sperm,80,270,coral)+
    tx(80,155,'Eggcelle',16)+tx(80,334,'Sædcelle',16)+
    g(349,181,1,chrom(-80,0,1,teal,false)+chrom(-35,0,1,coral,false)+chrom(35,0,.65,teal,false)+chrom(80,0,.65,coral,false)+
      tx(-80,-48,code(egg)[0],23)+tx(-35,-48,code(sperm)[0],23)+tx(35,-48,code(egg)[1],23)+tx(80,-48,code(sperm)[1],23)+tx(0,76,'Zygote',19));
    return `<div class="cel-tabs"><button data-cel-egg="1">Bytt eggcelle</button><button data-cel-sperm="1">Bytt sædcelle</button></div>`+
      svg(495,361,'Eggcelle '+code(egg)+' og sædcelle '+code(sperm)+' gir fire kromosomer i zygoten.',art)+note((egg^sperm)===3?'Du fikk begge genvariantene i begge par. Klarer du det også med en annen eggcelle?':'Bokstavene viser genvarianter. Prøv å få en zygote med både A og a og både B og b.');
  },d=>{if(d.celEgg)egg=(egg+1)%4;else sperm=(sperm+1)%4;});
}

const cellLessons=[
  {title:'Tre typer celler',lead:'Cellen er den minste levende enheten. Velg en celle og trykk på punktene for å sammenligne delene.',
    facts:[
      ['Felles','Alle tre har DNA, cellemembran, cellevæske og ribosomer.'],
      ['Dyre- og planteceller','Begge er eukaryote. De har cellekjerne og organeller som mitokondrier. Planteceller har også cellevegg, og grønne planteceller har kloroplaster.'],
      ['Bakterier','Bakterier er prokaryote. DNA ligger i cellen uten en kjernemembran rundt.']
    ],model:cellModel},
  {title:'Fra celle til basepar',lead:'I kjernen i en typisk kroppscelle hos mennesket er rundt to meter DNA pakket i 46 kromosomer før kopiering.',
    facts:[
      ['Kromosom','Et langt DNA-molekyl pakket sammen med proteiner. Etter kopiering inneholder hvert kromosom to DNA-molekyler.'],
      ['Gen','Et avsnitt av DNA med informasjon til å lage RNA. For mange gener brukes RNA-et som oppskrift på et protein.'],
      ['Genaktivitet','En hudcelle og en nervecelle har stort sett samme DNA. De bruker ulike gener og lager derfor ulike proteiner.']
    ],model:zoomModel},
  {title:'DNA kopierer seg',lead:'DNA er en vridd stige, en dobbelspiral. Rekkefølgen av basene på én tråd bestemmer rekkefølgen på den andre.',
    facts:[
      ['Sidene','Sukkeret deoksyribose og fosfat veksler langs hver tråd.'],
      ['Trinnene','Adenin (A) danner par med tymin (T). Cytosin (C) danner par med guanin (G). Slike par kalles komplementære.'],
      ['Kopiering','Enzymer åpner DNA og bygger en ny tråd langs hver av de gamle. Da får vi normalt to like DNA-molekyler.']
    ],model:replication}
];
const divisionLessons=[
  {title:'Én eller to kopier?',lead:'Før en celle deler seg, kopieres DNA. Mengden DNA dobles, mens antallet kromosomer er det samme.',
    facts:[
      ['Kromosompar','I en typisk kroppscelle har vi 23 par. Hvert par har ett kromosom fra mor og ett fra far. De kan ha ulike utgaver av et gen.'],
      ['Søsterkromatider','De to kopiene av ett kromosom henger sammen ved sentromeren. Når de skiller lag, teller vi hver som et eget kromosom.'],
      ['Telomerer','Beskyttende ender på kromosomene. I mange kroppsceller blir de kortere ved deling. Blir de for korte, kan cellen slutte å dele seg.']
    ],model:chromosomeModel},
  {title:'Mitose og meiose',lead:'Følg de samme to kromosomparene gjennom to typer celledeling. Et menneske har 23 par i en vanlig kroppscelle.',
    facts:[
      ['Mitose','Ved vekst og reparasjon gir én deling to celler med samme kromosomtall og normalt samme arvestoff som utgangspunktet.'],
      ['Meiose','To delinger halverer kromosomtallet. Først skilles kromosomene i hvert par, så søsterkromatidene. Det gir fire celler i modellen. Ved eggdannelse blir bare én til en moden eggcelle.'],
      ['Genetisk variasjon','Hvilket kromosom fra hvert par som havner i samme kjønnscelle, varierer. Dessuten kan kromosomer i et par bytte DNA-biter ved overkrysning.']
    ],model:division},
  {title:'Fra kjønnsceller til zygote',lead:'Ved befruktning får zygoten ett sett kromosomer fra eggcellen og ett fra sædcellen.',
    facts:[
      ['23 + 23','Hos mennesker bidrar hver kjønnscelle normalt med 23 kromosomer. Den befruktede eggcellen får dermed 46.'],
      ['Søsken','Ulike kombinasjoner av genvarianter i egg og sædceller gir mange mulige utfall, også med de samme foreldrene.'],
      ['Vekst','Zygoten deler seg ved mitose. Etter hvert utvikler cellene seg i ulike retninger ved å ta i bruk forskjellige gener.']
    ],model:zygoteModel}
];
const cellTerms=[
  ['Celle','Den minste levende enheten i en organisme.'],
  ['Cellemembran','Tynn hinne som regulerer hvilke stoffer som passerer inn og ut av cellen.'],
  ['Cellevegg','Stivt lag utenpå cellemembranen hos blant annet planter og de fleste bakterier.'],
  ['Cellekjerne','Rom med dobbel membran som inneholder det meste av DNA-et i en eukaryot celle.'],
  ['Cytosol','Cellevæsken som omgir organellene.'],
  ['Cytoplasma','Cellevæsken og strukturene i den, utenfor en eventuell cellekjerne.'],
  ['Ribosom','Liten struktur som leser mRNA og kobler aminosyrer sammen til en kjede.'],
  ['Organell','En del av en celle med en bestemt funksjon. Mitokondriet er et eksempel.'],
  ['Eukaryot celle','Celletype med cellekjerne. Plante- og dyreceller er eksempler.'],
  ['Prokaryot celle','Celletype uten cellekjerne, for eksempel en bakterie.'],
  ['Mitokondrium','Organell der mye av celleåndingen foregår.'],
  ['Kloroplast','Organell der fotosyntesen foregår hos planter og alger.'],
  ['Vakuole','Væskefylt rom som blant annet gir trykk og støtte i planteceller.'],
  ['DNA','Deoksyribonukleinsyre. Molekylet som bærer arveinformasjonen i celler.'],
  ['Genom','Hele arvestoffet til en organisme. Også områder mellom genene er med.'],
  ['Dobbelspiral','Formen til DNA. To tråder er tvunnet rundt hverandre.'],
  ['Base','Del av byggesteinene i DNA og RNA. De fire basene i DNA er adenin (A), tymin (T), cytosin (C) og guanin (G).'],
  ['Basepar','To baser som passer sammen på hver sin DNA-tråd. A passer med T og C med G.'],
  ['Gen','Avsnitt av DNA med informasjon til å lage et RNA-molekyl. Mange gener gir oppskriften på et protein via RNA.'],
  ['Kromosom','DNA pakket sammen med proteiner. Et kromosom kan inneholde mange gener.'],
  ['DNA-kopiering','Prosessen der hver DNA-tråd blir mal for en ny tråd. Kalles også replikasjon.']
];
const divisionTerms=[
  ['Kromosompar','To kromosomer som hører sammen, ett fra hver forelder.'],
  ['Søsterkromatider','De to kopiene i et kopiert kromosom. Hver inneholder ett DNA-molekyl.'],
  ['Sentromer','Område på kromosomet der søsterkromatidene holdes sammen fram til de skilles.'],
  ['Telomer','Beskyttende ende på et kromosom.'],
  ['Mitose','Vanlig kjernedeling der de to nye kjernene normalt får samme arvestoff og kromosomtall.'],
  ['Meiose','Reduksjonsdeling. To delinger etter én DNA-kopiering gir celler med halvert kromosomtall.'],
  ['Overkrysning','Utveksling av DNA-biter mellom kromosomene i et par under meiosen.'],
  ['Kjønnscelle','Eggcelle eller sædcelle. Hos mennesker har de normalt 23 kromosomer hver.'],
  ['Befruktning','Sammensmelting av to kjønnsceller til én celle.'],
  ['Zygote','Den befruktede eggcellen før første deling.']
];
const cellQuestions=[
  {id:'cel-tre',level:1,title:'Tre ukjente celler',type:'match',fig:compareCells,
   q:'Hvilken celletype viser hver av de tre tegningene?',pairs:[['A','Plantecelle'],['B','Bakterie'],['C','Dyrecelle']],
   hint:'Finn først cellen som mangler en avgrenset kjerne.',why:'A har kloroplaster, en stor vakuole og cellevegg. I bakterien B har DNA ingen kjernemembran rundt seg. Dyrecellen C har cellekjerne og mangler cellevegg.'},
  {id:'cel-gront',level:1,title:'I et blad',type:'mc',fig:markedCell(1,'chlor','En grønn oval med stabler av skiver er markert i en bladcelle.'),
   q:'Hvilken prosess foregår i den markerte delen av bladcellen?',options:['Fotosyntese','Celleånding','Bygging av celleveggen'],
   hint:'Se etter den grønne fargen som gjør at bladet kan fange opp lys.',why:'Ringen viser en kloroplast. Her bruker planten lysenergi til å lage sukker av vann og karbondioksid. Planteceller har i tillegg mitokondrier der mye av celleåndingen foregår.'},
  {id:'cel-partner',level:1,title:'Den andre tråden',type:'input',fig:strandTask('TCAGAATG','????????'),
   q:'Skriv basene som mangler i den nederste DNA-tråden, fra venstre mot høyre.',answers:['AGTCTTAC'],
   hint:'Les loddrett, ett par om gangen. Begynn med basen som passer til T.',why:'AGTCTTAC. T får A som partner, C får G, A får T og G får C. Den nederste tråden er dermed komplementær til den øverste.'},
  {id:'cel-rom',level:1,title:'Arbeidsfordeling',type:'match',
   q:'Koble hver del av dyrecellen til oppgaven den har.',pairs:[['Regulerer transport inn og ut','Cellemembran'],['Setter sammen aminosyrer','Ribosom'],['Rommer de fleste genene','Cellekjerne'],['Utfører mye av celleåndingen','Mitokondrium']],
   hint:'Skill mellom rommet der oppskriftene ligger, og stedet der proteinene bygges.',why:'Kjernen har de fleste genene. Ribosomene bruker informasjonen til å bygge proteiner. Mitokondriene bidrar til energiforsyningen, mens cellemembranen regulerer transporten.'},
  {id:'cel-zoom',level:1,title:'Stadig nærmere',type:'order',
   q:'Zoom inn fra en hel hudcelle til ett trinn i DNA-stigen i kjernen. Plasser delene fra størst til minst.',items:['Hudcelle','Cellekjerne','Kromosom','Gen','Basepar'],
   hint:'Et kromosom kan inneholde mange gener.',why:'Hudcellen inneholder en kjerne med kromosomer. Et gen er et avsnitt av DNA-et i et kromosom. Hvert slikt avsnitt består av mange basepar.'},
  {id:'cel-kontroll',level:2,title:'Kontroll av en kopi',type:'input',fig:strandTask('ACGCTTAG','TGCCAAAC'),
   q:'I hvor mange av de åtte posisjonene passer basene ikke sammen?',answers:['2','to'],
   hint:'Sammenlign hvert trinn loddrett. C skal stå over eller under G.',why:'To par er feil. I posisjon 4 står C mot C, og i posisjon 7 står A mot A. Vi kan ikke avgjøre hvilken tråd som er originalen bare ut fra dette.'},
  {id:'cel-felles',level:2,title:'Felles for tre celler',type:'multi',n:3,fig:compareCells,
   q:'Hvilke deler finner du i alle de tre cellene, selv om modellen ikke viser alt i detalj?',options:['Cellemembran','Ribosomer','DNA','Cellevegg','Cellekjerne','Mitokondrier'],
   hint:'Hvordan kan en bakterie lage proteiner selv om den ikke har en cellekjerne?',why:'Alle tre har DNA, ribosomer og cellemembran. Bakterien mangler kjerne og mitokondrier. Dyrecellen mangler cellevegg.'},
  {id:'cel-rot',level:2,title:'Prøven fra rota',type:'mc',
   q:'En levende celle fra en rot har cellekjerne, cellevegg og stor vakuole, men ingen kloroplaster. Hva passer best?',options:['En plantecelle fra vev som ikke driver fotosyntese','En bakterie fordi den har cellevegg','En dyrecelle fordi den mangler kloroplaster'],
   hint:'Hvilke deler av planten får vanligvis lys?',why:'Mange rotceller mangler kloroplaster. Kombinasjonen av kjerne, cellevegg og stor vakuole passer godt med en plantecelle. En bakterie mangler cellekjerne.'},
  {id:'cel-par',level:2,title:'En ukjent DNA-bit',type:'input',
   q:'Et dobbelttrådet DNA-stykke har 60 basepar. Du teller 18 A i hele stykket. Hvor mange C er det i begge trådene til sammen?',answers:['42'],
   hint:'Hvert par har enten én A eller én C. Tell hvor mange par av hver type du har.',why:'De 18 A-basene gir 18 A–T-par. Da gjenstår 60 − 18 = 42 C–G-par, og hvert av disse har én C.'},
  {id:'cel-ribosom',level:2,title:'Fabrikken stanser',type:'mc',fig:markedCell(0,'rib','En gruppe små mørke prikker i cellevæsken er markert.'),
   q:'Tenk deg at alle de små prikkene av typen som er markert, slutter å virke. Hva rammes direkte?',options:['Sammenkobling av aminosyrer','Transport av vann gjennom cellemembranen','Lagring av gener i cellekjernen'],
   hint:'Prikkene finnes også i bakterier, der de gjør samme jobb.',why:'Prikkene er ribosomer. Uten fungerende ribosomer kan cellen ikke bygge nye proteiner. Etter hvert vil også andre prosesser rammes.'},
  {id:'cel-to-celler',level:3,title:'Samme oppskrifter?',type:'open',
   q:'En nervecelle og en celle i bukspyttkjertelen kommer fra samme befruktede egg. Bare den ene lager insulin i store mengder. En elev mener den andre må ha mistet insulingenet. Hvordan vil du undersøke forklaringen?',
   hint:'Skill mellom å finne genet og å vise at cellen bruker det.',why:'Sammenlign DNA-et i begge celletyper og undersøk om det finnes RNA-kopier fra insulingenet. Vi forventer å finne genet i begge, men langt mer av RNA-kopien i en insulinproduserende celle. Det peker på ulik genaktivitet.'},
  {id:'cel-gammel',level:3,title:'Spor etter to kopieringer',type:'mc',fig:root=>{root.innerHTML=svg(452,146,'To opprinnelige DNA-tråder med mørk merking.',strand('CAGTACGT',47,true)+strand('GTCATGCA',99,false))+note('Begge trådene i det første DNA-molekylet er merket.')},
   q:'DNA kopieres to ganger, og alle nye tråder er umerkede. Hvor mange av de fire DNA-molekylene har fortsatt én merket tråd?',options:['To','Ett','Fire','Ingen'],
   hint:'Følg hver av de to merkede trådene hver for seg gjennom begge rundene.',why:'Etter første kopiering har begge molekylene én merket tråd. Ved neste kopiering havner hver merket tråd i ett molekyl. To av fire har derfor én merket tråd, og to har ingen.'},
  {id:'cel-andel',level:3,title:'Kan tallene stemme?',type:'mc',
   q:'En elev teller 30 % A, 10 % T, 35 % G og 25 % C i en prøve. Hva kan tallene beskrive dersom tellingen er riktig og baseparene passer?',options:['Én av de to DNA-trådene','Begge DNA-trådene samlet','Ingen del av et DNA-molekyl'],
   hint:'På hvilken tråd finner du partneren til hver A?',why:'På én tråd trenger ikke andelene A og T være like. På den andre blir det 10 % A, 30 % T, 25 % G og 35 % C. Teller vi begge samlet, får vi like mange A som T og like mange C som G.'},
  {id:'cel-uten-kjerne',level:4,title:'Unntaket i blodet',type:'open',
   q:'Modne røde blodceller hos mennesket mangler cellekjerne og ribosomer. De er likevel fulle av proteinet hemoglobin. Hvordan kan det henge sammen, og hva betyr det for evnen til å erstatte skadet hemoglobin?',
   hint:'En moden celle kan ha hatt andre celledeler på et tidligere stadium.',why:'Forløperen hadde kjerne og ribosomer og kunne lage hemoglobin. Under modningen mistet den disse delene, men beholdt proteinet. Den modne cellen kan derfor frakte oksygen, men ikke bygge nytt hemoglobin. Kroppen lager stadig nye blodceller.'}
];

const divisionQuestions=[
  {id:'del-valg',level:1,title:'Et sår i huden',type:'mc',
   q:'Hudceller deler seg og erstatter celler som er skadet. Hvilket resultat trenger kroppen?',options:['Mitose som bevarer kromosomtallet','Meiose som bevarer kromosomtallet','Mitose som halverer kromosomtallet','Meiose som halverer kromosomtallet'],
   hint:'En ny hudcelle skal kunne gjøre den samme jobben som den gamle.',why:'Vanlig celledeling ved mitose gir nye kroppsceller med samme kromosomtall og normalt samme DNA som i den opprinnelige cellen.'},
  {id:'del-en-x',level:1,title:'Én X-form',type:'mc',
   fig:root=>{root.innerHTML=svg(384,245,'To like staver holdes sammen i en X-form.',chrom(192,112,2.45,teal,true))},
   q:'Hva viser denne figuren?',options:['Ett kromosom med to søsterkromatider','Et par med ett kromosom fra hver forelder','To ulike gener satt sammen i en celle'],
   hint:'Se hvor de to stavene henger sammen.',why:'Etter kopiering henger de to søsterkromatidene sammen ved sentromeren. Vi teller fortsatt ett kromosom. X-formen sier ingenting om hvorvidt det er et kjønnskromosom.'},
  {id:'del-ord',level:1,title:'Begrepene i en deling',type:'match',
   q:'Hva kaller vi hver av disse strukturene?',pairs:[['Én av to halvdeler i et kopiert kromosom','Kromatid'],['Området der kopiene holdes sammen','Sentromer'],['Beskyttelse på enden av kromosomet','Telomer'],['To tilsvarende kromosomer fra hver sin forelder','Kromosompar']],
   hint:'Tenk på forskjellen mellom to kopier i ett kromosom og to kromosomer i et par.',why:'To søsterkromatider henger sammen ved sentromeren. Telomerene beskytter endene. Et kromosompar består av to kromosomer som hører sammen, vanligvis med samme gener i samme rekkefølge.'},
  {id:'del-tall',level:1,title:'En annen art',type:'input',
   q:'En art har 12 kromosompar i vanlige kroppsceller. Hvor mange kromosomer har en normal kjønnscelle hos denne arten?',answers:['12','tolv'],
   hint:'Vi har oppgitt antall par. Hvor mange fra hvert par får kjønnscellen?',why:'12 kromosompar betyr 24 kromosomer. Én kjønnscelle får ett kromosom fra hvert par, altså 12.'},
  {id:'del-fra-egg',level:1,title:'Fra to foreldre',type:'order',
   q:'Plasser hendelsene i rekkefølge fra foreldrenes celler til et embryo med to celler.',items:['DNA kopieres før meiosen starter','Kromosomene i hvert par skiller lag','En sædcelle befrukter en eggcelle','Zygoten kopierer DNA','Første mitose og deling av zygoten'],
   hint:'Zygoten er den befruktede eggcellen.',why:'Først lages kjønnsceller ved meiose. Ved befruktningen oppstår en zygote med ett sett kromosomer fra hver forelder. Zygoten kopierer DNA før den deler seg.'},
  {id:'del-dna',level:2,title:'Tell molekylene',type:'input',fig:cellCounts(1,false,'En celle med to lange og to korte X-formede kromosomer.'),
   q:'Hvor mange DNA-molekyler er fordelt på kromosomene i modellen?',answers:['8','åtte'],
   hint:'Hver del av en X som skilles fra den andre ved mitose, har sitt eget DNA-molekyl.',why:'Det er fire kopierte kromosomer med to DNA-molekyler i hvert. Totalt 4 · 2 = 8 DNA-molekyler.'},
  {id:'del-trinn',level:2,title:'Hvor er vi i meiosen?',type:'mc',fig:cellCounts(3,true,'To celler har hver ett langt og ett kort X-formet kromosom.'),
   q:'Utgangspunktet var én celle med to kromosompar. Hvilket trinn har vi nå nådd?',options:['Første deling er gjennomført','DNA er kopiert, men cellen har ikke delt seg','Begge delingene er gjennomført'],
   hint:'Er kromosomene i parene skilt fra hverandre? Henger søsterkromatidene fortsatt sammen?',why:'Vi har to celler, hver med ett langt og ett kort kromosom. Søsterkromatidene henger fortsatt sammen. De skilles først ved den andre delingen.'},
  {id:'del-sammenlign',level:2,title:'To veier fra samme start',type:'multi',n:2,fig:twoLanes,
   q:'A og B startet med fire kromosomer i én celle. Hva stemmer etter første deling?',options:['A viser resultatet av mitose','Cellene i B har to kromosomer hver','I B er søsterkromatidene skilt','Hver celle i A har dobbelt så mange DNA-molekyler som en celle i B'],
   hint:'Tell DNA-molekyler og kromosomer hver for seg.',why:'I A er søsterkromatidene skilt ved mitose. I B er kromosomene i hvert par skilt i første meiotiske deling. Hver celle i A og B har fire DNA-molekyler, men kromosomtallene er henholdsvis fire og to.'},
  {id:'del-kombinasjon',level:2,title:'Spor etter et bytte',type:'mc',fig:cellCounts(4,true,'Fire celler med ett langt og ett kort kromosom i hver. To lange kromosomer har en spiss i en annen farge.'),
   q:'Fargene viser hvilken forelder kromosombitene opprinnelig kom fra. Hvorfor har to av de lange kromosomene en spiss med en annen farge?',options:['Kromosomene i paret byttet biter før de ble skilt','To kjønnsceller smeltet sammen etter delingen','DNA ble kopiert en ekstra gang mellom delingene'],
   hint:'Følg spissene på de to lange kromosomene. Hvilken endring kan forklare begge?',why:'Ved overkrysning bytter kromatider fra to tilsvarende kromosomer DNA-biter. De får da en ny kombinasjon av genvarianter, selv om det ikke oppstår en ny genvariant.'},
  {id:'del-dobling',level:2,title:'Fire runder',type:'input',
   q:'Én zygote deler seg. Alle nye celler deler seg igjen i hver runde. Hvor mange celler finnes etter fire runder hvis ingen går tapt?',answers:['16','seksten'],
   hint:'Tegn et forgrenet tre. Den første delingen gir to celler.',why:'Antallet dobles i hver runde, fra 1 til 2, 4, 8 og 16. Hver celle har normalt det samme kromosomtallet som zygoten.'},
  {id:'del-sosken',level:3,title:'De samme foreldrene',type:'open',
   q:'To søsken har 23 kromosomer fra hver av de samme foreldrene. Forklar tre grunner til at de likevel kan få ulike kombinasjoner av genvarianter. Se bort fra mutasjoner.',
   hint:'Tenk på hva som skjer både før og under befruktningen.',why:'Kromosomparene kan fordele seg på ulike måter i meiosen. Overkrysning kan dessuten blande genvarianter på samme kromosom. Til slutt vil det variere hvilken eggcelle og hvilken sædcelle som møtes ved befruktningen.'},
  {id:'del-falsk',level:3,title:'Et tall for mye',type:'open',fig:cellCounts(1,false,'Fire X-formede kromosomer i en modellcelle.'),
   q:'«Det er åtte kromosomer i denne cellen. Etter mitose må hver ny celle få fire. Da har vel mitosen halvert kromosomtallet?» Finn feilen, og forklar hvorfor eleven likevel ender på riktig sluttall.',
   hint:'Hva teller du rett før deling, og hva teller du i hver ferdige dattercelle?',why:'Eleven teller åtte kromatider som åtte kromosomer. Det er fire kopierte kromosomer. De åtte kromatidene skilles, og fire kommer til hver dattercelle. Hver av de fire teller da som et eget kromosom. Bare antallet DNA-molekyler per celle er halvert fra situasjonen rett før mitosen.'},
  {id:'del-fordeling',level:3,title:'Den manglende partneren',type:'input',
   fig:root=>{root.innerHTML=svg(480,215,'A har to lange og ett kort kromosom. B har to korte kromosomer. C har ett langt og ett kort kromosom.',repeat(3,i=>g(80+i*160,98,1,membrane(0,0,71,82)+tx(0,108,'ABC'[i],19)))+chrom(47,94,1,teal,false)+chrom(80,94,1,coral,false)+chrom(113,94,.64,teal,false)+chrom(224,94,.64,teal,false)+chrom(256,94,.64,coral,false)+chrom(382,94,1,coral,false)+chrom(418,94,.64,teal,false))},
   q:'Hos denne arten skal kjønnscellene ha ett langt og ett kort kromosom. A smelter sammen med C. Hvor mange lange kromosomer får zygoten?',answers:['3','tre'],
   hint:'Tell bare de lange kromosomene som faktisk følger med fra A og C.',why:'A har to lange og C har ett langt. Zygoten får dermed tre lange og to korte. B har riktig antall kromosomer totalt, men mangler et langt kromosom.'},
  {id:'del-uten-meiose',level:3,title:'Hvis halveringen uteblir',type:'open',
   q:'En tenkt art har åtte kromosomer i hver kroppscelle. Hva ville skjedd med kromosomtallet i zygotene i de to neste generasjonene hvis begge foreldrene i hver generasjon laget kjønnsceller ved vanlig mitose?',
   hint:'En kjønnscelle får nå like mange kromosomer som foreldrecellen. Legg sammen bidragene ved hver befruktning.',why:'Første generasjon ville fått 8 + 8 = 16 kromosomer. Neste ville fått 16 + 16 = 32. Meiosen sørger vanligvis for at befruktningen gjenoppretter artens kromosomtall. Regnestykket forutsetter at alle disse cellene kan utvikle seg videre.'},
  {id:'del-muligheter',level:4,title:'Hvor mange kombinasjoner?',type:'input',
   q:'Et dyr har fem kromosompar. For hvert par kan en kjønnscelle få enten det ene eller det andre kromosomet, uavhengig av de andre parene. Hvor mange kombinasjoner er mulige gjennom mange meioser uten overkrysning?',
   hint:'Med ett par finnes to valg. Hver gang du legger til et par, dobles antallet muligheter.',answers:['32'],
   why:'Det er 2 · 2 · 2 · 2 · 2 = 32 kombinasjoner. Dette er antallet muligheter over mange delinger. Én enkelt meiose gir bare fire celler i modellen.'}
];
export const topics=[
  {id:'celler',title:'Celler og DNA',terms:cellTerms,lessons:cellLessons,questions:cellQuestions},
  {id:'deling',title:'Celledeling',terms:divisionTerms,lessons:divisionLessons,questions:divisionQuestions}
];
