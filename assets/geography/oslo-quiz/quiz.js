/* Oslo-quizen: Oslo som modell, 43 klikkbare områder og tre runder. Se docs/oslo-quiz.md. */
(() => {
'use strict';
const $=id=>document.getElementById(id),body=document.body,rot=new URL('.',document.currentScript.src).href,V='?v=o1';
const svgNS='http://www.w3.org/2000/svg',rolig=matchMedia('(prefers-reduced-motion:reduce)');
const lag=(tag,attr={},...barn)=>{const e=document.createElementNS(svgNS,tag);for(const k in attr)e.setAttribute(k,attr[k]);e.append(...barn);return e;};
const engelsk=()=>window.QuizLanguage?.language==='en',t=(no,en)=>engelsk()?en:no;
const stedsnavn=n=>engelsk()?window.QuizLanguage.translate(n):n;
const lagret=(k,v)=>{try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v);}catch(_){}return null;};

/* ---------- runder ---------- */
const RUNDER={
  bydeler:{med:o=>o.g==='by'&&o.n!=='Sentrum',boks:[541,515,695,684],ferdig:()=>t('Alle bydelene er på plass.','All boroughs are in place.')},
  oyer:{med:o=>o.g==='oy',boks:[566,592,614.5,636.5],ferdig:()=>t('Alle øyene er på plass.','All islands are in place.')},
  alle:{med:()=>true,boks:[524,495,713,693],lupe:true,ferdig:()=>t('Alle stedene er på plass.','All places are in place.')}
};
const LUPE=[568.5,594,612,634.5];           // øyene i indre Oslofjord
let runde=RUNDER[lagret('onlyfag-oslo-runde')]?lagret('onlyfag-oslo-runde'):'bydeler';

/* ---------- kartflate: ruter på lerret, områder i SVG ---------- */
const port=$('mapViewport'),svg=$('map'),lerret=$('modell'),navnelag=$('navn'),lupe=$('lupe');
const U0=494,V0=466,N=256,ZMAKS=4;          // modellens ramme i kartenheter; nivå z har 2^(z+1) piksler per enhet
let tema=document.documentElement.dataset.theme==='dark'?'natt':'dag',forrige=null,skifte=1,finnes={},kartlag='modell';
const ruter=new Map();
function rute(tm,z,x,y,hent=true){
  if(z&&finnes[tm]?.[z]?.[y*2**z+x]!=='1')return null;
  const n=tm+'/'+z+'-'+x+'-'+y;let r=ruter.get(n);
  if(!r&&hent){r={klar:0,bilde:new Image()};r.bilde.decoding='async';r.bilde.onload=()=>{r.klar=performance.now();be();};r.bilde.onerror=()=>ruter.delete(n);r.bilde.src=rot+'fliser/'+n+'.webp'+V;ruter.set(n,r);}
  return r;
}
function tegnTema(c,tm,v,b,h,d){
  const k=v.k*d,mal=Math.max(0,Math.min(ZMAKS,Math.ceil(Math.log2(k/2)-.2))),nå=performance.now();let mer=false;
  for(let z=0;z<=mal;z++){
    const s=N/2**z,x0=Math.max(0,Math.floor((v.x-b/2/v.k-U0)/s)),x1=Math.min(2**z-1,Math.floor((v.x+b/2/v.k-U0)/s)),y0=Math.max(0,Math.floor((v.y-h/2/v.k-V0)/s)),y1=Math.min(2**z-1,Math.floor((v.y+h/2/v.k-V0)/s));
    for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){
      const r=rute(tm,z,x,y,z===0||z===mal||z===mal-2);if(!r?.klar)continue;
      const X=a=>Math.round((U0+a*s-v.x)*k+b*d/2),Y=a=>Math.round((V0+a*s-v.y)*k+h*d/2),gl=z?Math.min(1,(nå-r.klar)/260):1,g=c.globalAlpha;
      c.globalAlpha=g*gl;c.drawImage(r.bilde,X(x),Y(y),X(x+1)-X(x),Y(y+1)-Y(y));c.globalAlpha=g;if(gl<1)mer=true;
    }
  }
  return mer;
}
function tegnModell(l,v){
  const b=l.clientWidth,h=l.clientHeight,d=Math.min(devicePixelRatio||1,2.5);if(!b||!h)return false;
  if(l.width!==Math.round(b*d)||l.height!==Math.round(h*d)){l.width=Math.round(b*d);l.height=Math.round(h*d);}
  const c=l.getContext('2d');c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,l.width,l.height);c.imageSmoothingQuality='high';
  let mer=false;if(forrige&&skifte<1)mer=tegnTema(c,forrige,v,b,h,d);
  c.globalAlpha=skifte;mer=tegnTema(c,tema,v,b,h,d)||mer;c.globalAlpha=1;return mer;
}

/* ---------- kamera ---------- */
const kam={x:616,y:600,k:3.6},siste={b:0,h:0};let hjem=null,flukt=null,mal=null,treghet=null,ramme=0,sistTid=0,lupesyn=null;
const klem=()=>{const m=hjemFor('alle').k*.9;kam.k=Math.max(m,Math.min(44,kam.k));kam.x=Math.max(505,Math.min(735,kam.x));kam.y=Math.max(478,Math.min(708,kam.y));};
function hjemFor(r){
  const b=port.clientWidth||800,h=port.clientHeight||600,[x0,y0,x1,y1]=RUNDER[r].boks,p=b<500?8:16,W=x1-x0,H=y1-y0;
  const pass=(L,T,B,Hh)=>{const k=Math.min(B/W,Hh/H);return {k,x:(x0+x1)/2-(L+B/2-b/2)/k,y:(y0+y1)/2-(T+Hh/2-h/2)/k};};
  const topp=b<500?46:p;
  if(!RUNDER[r].lupe)return pass(p,r==='oyer'?topp:Math.min(topp,p+30),b-2*p,h-Math.min(topp,p+30)-p-(b<500?18:0));
  // Lupen får plassen ved siden av eller under Oslo, avhengig av skjermformen.
  const lw=LUPE[2]-LUPE[0],lh=LUPE[3]-LUPE[1];let best=null;
  for(let q=.2;q<=.5;q+=.02)for(const side of [1,0]){
    const g=side?pass(p+b*q,p,b-2*p-b*q,h-2*p):pass(p,p,b-2*p,h-2*p-h*q),B=side?b*q+W*0:Math.min(b*.56,(h*q-6)/lh*lw),kl=Math.min(B/lw,h*.52/lh);
    const poeng=Math.min(g.k,1e3)*1+Math.min(kl,g.k*2)*.3;if(!best||poeng>best.poeng)best={...g,poeng,lupe:{k:Math.min(kl,g.k*2),b:lw*Math.min(kl,g.k*2),h:lh*Math.min(kl,g.k*2),p}};
  }
  return best;
}
function plasserLupe(){
  const l=hjemFor('alle').lupe;lupesyn={x:(LUPE[0]+LUPE[2])/2,y:(LUPE[1]+LUPE[3])/2,k:l.k};
  lupe.style.cssText=`left:${l.p}px;bottom:${l.p+(port.clientWidth<500?14:0)}px;width:${l.b}px;height:${l.h}px`;
  lupe.querySelector('svg').setAttribute('viewBox',`${LUPE[0]} ${LUPE[1]} ${LUPE[2]-LUPE[0]} ${LUPE[3]-LUPE[1]}`);
}
function fly(v,ms=900){
  mal=treghet=null;if(rolig.matches||!ms){Object.assign(kam,{x:v.x,y:v.y,k:v.k});flukt=null;be();return;}
  flukt={a:{...kam},b:{x:v.x,y:v.y,k:v.k},t:0,ms};be();
}
const tilKart=(px,py,v=kam,b=port.clientWidth,h=port.clientHeight)=>[v.x+(px-b/2)/v.k,v.y+(py-h/2)/v.k];
const tilSkjerm=(x,y,v=kam,b=port.clientWidth,h=port.clientHeight)=>[(x-v.x)*v.k+b/2,(y-v.y)*v.k+h/2];
function zoom(f,px=port.clientWidth/2,py=port.clientHeight/2,mykt=true){
  flukt=treghet=null;const m=hjemFor('alle').k*.9,k=Math.max(m,Math.min(44,(mykt&&mal?mal.k:kam.k)*f)),[x,y]=tilKart(px,py);
  if(mykt&&!rolig.matches)mal={k,x,y,px,py};else{kam.k=k;kam.x=x-(px-port.clientWidth/2)/k;kam.y=y-(py-port.clientHeight/2)/k;klem();}
  be();
}
function be(){if(!ramme)ramme=requestAnimationFrame(bilde);}
function bilde(nå){
  ramme=0;const dt=Math.min(60,sistTid?nå-sistTid:16);let mer=false;
  if(flukt){
    flukt.t=Math.min(1,flukt.t+dt/flukt.ms);const u=flukt.t,e=u<.5?4*u*u*u:1-(2-2*u)**3/2,{a,b}=flukt;
    kam.k=a.k*(b.k/a.k)**e;const w=Math.abs(b.k/a.k-1)<.02?e:(1/kam.k-1/a.k)/(1/b.k-1/a.k);kam.x=a.x+(b.x-a.x)*w;kam.y=a.y+(b.y-a.y)*w;
    if(u>=1)flukt=null;mer=true;
  }else if(mal){
    kam.k*=(mal.k/kam.k)**(1-Math.exp(-dt/75));if(Math.abs(mal.k/kam.k-1)<.002)kam.k=mal.k;
    kam.x=mal.x-(mal.px-port.clientWidth/2)/kam.k;kam.y=mal.y-(mal.py-port.clientHeight/2)/kam.k;const ferdig=kam.k===mal.k;klem();if(ferdig)mal=null;mer=true;
  }else if(treghet){
    kam.x-=treghet.x*dt/kam.k;kam.y-=treghet.y*dt/kam.k;const q=Math.exp(-dt/170);treghet.x*=q;treghet.y*=q;klem();if(Math.hypot(treghet.x,treghet.y)<.02)treghet=null;mer=true;
  }
  if(forrige&&skifte<1){if(rute(tema,0,0,0)?.klar)skifte=rolig.matches?1:Math.min(1,skifte+dt/650);if(skifte>=1)forrige=null;mer=true;}
  const b=port.clientWidth,h=port.clientHeight;
  if(b&&h){
    svg.setAttribute('viewBox',`${kam.x-b/2/kam.k} ${kam.y-h/2/kam.k} ${b/kam.k} ${h/kam.k}`);
    if(kartlag==='modell')mer=tegnModell(lerret,kam)||mer;
    const nær=kam.k<hjemFor('alle').k*1.7,vis=!!RUNDER[runde].lupe&&nær;
    body.dataset.lupe=vis?'ja':'nei';if(vis&&kartlag==='modell')mer=tegnModell(lupe.querySelector('canvas'),lupesyn)||mer;
    legNavn();$('kart-hjem').disabled=!!hjem&&Math.abs(kam.k/hjem.k-1)<.01&&Math.hypot(kam.x-hjem.x,kam.y-hjem.y)*kam.k<3;
  }
  sistTid=mer?nå:0;if(mer)be();
}
function målOpp(){
  const b=port.clientWidth,h=port.clientHeight;if(!b||!h||(b===siste.b&&h===siste.h))return;
  const varHjemme=!hjem||(Math.abs(kam.k/hjem.k-1)<.01&&Math.hypot(kam.x-hjem.x,kam.y-hjem.y)*kam.k<3)||flukt;siste.b=b;siste.h=h;hjem=hjemFor(runde);plasserLupe();
  if(varHjemme){flukt=null;Object.assign(kam,{x:hjem.x,y:hjem.y,k:hjem.k});}be();
}

/* ---------- områder ---------- */
let omr=[];const el=new Map(),punkter=new Map(),treff=new Map(),med=()=>omr.filter(RUNDER[runde].med);
function lesPunkter(d){
  const ut=[];for(const m of d.matchAll(/M(-?\d+) (-?\d+)l([^zM]*)/g)){let x=+m[1],y=+m[2];ut.push([x/100,y/100]);const n=m[3].match(/-?\d+/g)||[];for(let i=0;i+1<n.length;i+=2){x+=+n[i];y+=+n[i+1];ut.push([x/100,y/100]);}}
  return ut;
}
function byggKart(data){
  omr=data.omrader;const rekke={nabo:0,marka:1,by:2,bygdoy:3,oy:4,vann:5};
  const flater=lag('g',{id:'states'}),ytre=lag('g',{mask:'url(#tone)'}),strek=lag('g',{id:'grenser','aria-hidden':'true'});
  for(const o of [...omr].sort((a,b)=>rekke[a.g]-rekke[b.g])){
    const p=lag('path',{d:o.d,class:'state','data-state':o.n,'data-gruppe':o.g,'fill-rule':'evenodd',role:'button',tabindex:'0'});(o.g==='nabo'?ytre:flater).append(p);el.set(o.n,p);
    if(o.h)treff.set(o.n,lag('path',{d:o.h,'fill-rule':'evenodd',class:'treff'}));if(o.g==='oy'||o.g==='vann')punkter.set(o.n,lesPunkter(o.d));
  }
  flater.prepend(ytre);   // nabokommunene tones ut sammen med modellen
  data.grenser.nabo.forEach((d,i)=>strek.append(lag('path',{d,class:'nabogrense',style:`opacity:${.62-i*.13}`})));
  for(const u of ['under','over'])for(const k of ['indre','kommune'])strek.append(lag('path',{d:data.grenser[k],class:u+' '+k}));
  const inni=lag('g',{id:'innhold',transform:'scale(.01)'},flater,strek,lag('path',{id:'kant'}),lag('g',{id:'treffomrader'},...treff.values()));
  svg.append(lag('mask',{id:'tone',maskUnits:'userSpaceOnUse',x:U0*100,y:V0*100,width:N*100,height:N*100,style:'mask-type:luminance'},lag('image',{href:rot+'tone.webp'+V,x:U0*100,y:V0*100,width:N*100,height:N*100})),
    // Terreng- og satellittlagene dekker et større område. Sløret toner dem ut på samme måte som modellen.
    lag('mask',{id:'utenom',maskUnits:'userSpaceOnUse',x:0,y:0,width:1200,height:1200,style:'mask-type:luminance'},lag('rect',{x:0,y:0,width:1200,height:1200,fill:'#fff'}),lag('rect',{x:U0+.3,y:V0+.3,width:N-.6,height:N-.6,fill:'#000'}),lag('image',{href:rot+'slor.webp'+V,x:U0,y:V0,width:N,height:N})),
    lag('rect',{id:'slor',x:0,y:0,width:1200,height:1200,mask:'url(#utenom)'}),inni,lag('rect',{id:'lupemerke',x:LUPE[0],y:LUPE[1],width:LUPE[2]-LUPE[0],height:LUPE[3]-LUPE[1],rx:3}));
  lupe.querySelector('svg').append(lag('use',{href:'#innhold'}));
}
const inne=(p,x,y)=>p.isPointInFill(new DOMPoint(x*100,y*100));
// Hvilket område ligger under punktet? Små øyer og vann får litt slingringsmonn, særlig for fingre.
function finn(x,y,k,slakk){
  let svar=null;for(const p of $('states').querySelectorAll('path'))if(inne(p,x,y))svar=p.dataset.state;
  if(svar&&el.get(svar).dataset.gruppe!=='oy'&&el.get(svar).dataset.gruppe!=='vann'&&slakk<12)return svar;
  if(svar&&/oy|vann/.test(el.get(svar).dataset.gruppe))return svar;
  let best=slakk,navn=null;for(const [n,ps] of punkter){if(svar&&el.get(n).dataset.gruppe!=='vann')continue;if(!RUNDER[runde].med(omr.find(o=>o.n===n)))continue;for(const [a,b] of ps){const d=Math.hypot(a-x,b-y)*k;if(d<best){best=svar?Math.min(d,5):d;navn=n;}}}
  return navn||svar;
}

/* ---------- navn på kartet ---------- */
const etiketter=new Map();let visAlle=false,overNavn=null;const måler=document.createElement('canvas').getContext('2d');
function etikett(n,slag=''){let e=etiketter.get(n);if(!e){const m=document.createElement('span'),l=document.createElement('span');e={n,m,l,til:0};for(const x of [m,l]){x.setAttribute('data-no-translate','');x.textContent=stedsnavn(n);}navnelag.append(m);lupe.querySelector('.navn').append(l);etiketter.set(n,e);}e.slag=slag;e.m.className=e.l.className='sted '+slag;return e;}
function blink(n,slag,ms){for(const [k,e] of etiketter)if(e.til&&k!==n)fjern(k);const e=etikett(n,slag);clearTimeout(e.til);e.til=setTimeout(()=>{e.til=0;if(!visAlle)fjern(n);else etikett(n);be();},ms);be();}
function fjern(n){const e=etiketter.get(n);if(!e||(visAlle&&!e.til))return;clearTimeout(e.til);if(visAlle){e.til=0;etikett(n);return;}e.m.remove();e.l.remove();etiketter.delete(n);}
function visNavn(på){visAlle=på;body.dataset.navn=på?'alle':'';if(på)for(const o of med())etikett(o.n);else for(const n of [...etiketter.keys()])fjern(n);be();}
function legNavn(){
  if(!etiketter.size)return;const b=port.clientWidth,h=port.clientHeight,opptatt=[],opptattL=[],iLupe=body.dataset.lupe==='ja';måler.font='650 12px Inter,"Segoe UI",sans-serif';
  const prøv=(x,y,w,hh,liste,B,H,forsøk)=>{for(const [dx,dy] of forsøk){const r=[x+dx-w/2,y+dy-hh/2,w,hh];if(r[0]<3||r[1]<3||r[0]+w>B-3||r[1]+hh>H-3)continue;if(liste.some(q=>r[0]<q[0]+q[2]+3&&r[0]+w+3>q[0]&&r[1]<q[1]+q[3]+1&&r[1]+hh+1>q[1]))continue;liste.push(r);return r;}return null;};
  if(iLupe){const r=lupe.getBoundingClientRect(),q=port.getBoundingClientRect();opptatt.push([r.left-q.left,r.top-q.top,r.width,r.height]);}
  const rang=e=>(e.til?0:1)+(/oy|vann/.test(el.get(e.n).dataset.gruppe)?.5:0);
  for(const e of [...etiketter.values()].sort((a,c)=>rang(a)-rang(c))){
    const o=omr.find(q=>q.n===e.n),liten=/oy|vann/.test(o.g),w=måler.measureText(e.m.textContent).width+(e.slag?20:6),hh=e.slag?25:16;
    const legg=(s,v,B,H,liste)=>{
      const [x,y]=tilSkjerm(o.c[0],o.c[1],v,B,H);if(x<-20||y<-20||x>B+20||y>H+20){s.hidden=true;return;}
      let u=0;if(liten||e.slag){for(const [,b1] of punkter.get(o.n)||[])u=Math.max(u,(b1-o.c[1])*v.k);u=(liten?u:0)+hh/2+3;}
      const forsøk=e.slag?[[0,-Math.max(u,18)],[0,Math.max(u,18)],[w/2+14,0],[-w/2-14,0],[0,0]]:liten?[[0,u],[0,-u],[w/2+u*.5+4,0],[-w/2-u*.5-4,0],[w/2,u],[-w/2,u],[w/2,-u],[-w/2,-u]]:[[0,0],[0,14],[0,-14],[0,26],[0,-26]];
      const r=prøv(x,y,w,hh,liste,B,H,forsøk)||(e.til?prøv(Math.max(w/2+4,Math.min(B-w/2-4,x)),Math.max(18,Math.min(H-18,y)),w,hh,[],B,H,forsøk):null);
      s.hidden=!r;if(r)s.style.transform=`translate(${r[0]+w/2}px,${r[1]+hh/2}px) translate(-50%,-50%)`;
    };
    const kunLupe=iLupe&&o.g==='oy';e.l.hidden=!kunLupe;if(kunLupe){e.m.hidden=true;legg(e.l,lupesyn,lupe.clientWidth,lupe.clientHeight,opptattL);}else legg(e.m,kam,b,h,opptatt);
  }
}

/* ---------- spill ---------- */
let fase='klar',kø=[],nr=0,feil=0,feilHer=0,tid=0,tidHer=0,sistTikk=performance.now(),låst=false,øving=false,kjøring=0,symboler={};
const resultat=new Map(),mestret=new Set(),mål=()=>kø[nr];
const klokke=ms=>{const s=Math.floor(ms/1000);return String(Math.floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0');};
const si=(txt,slag='')=>{const f=$('feedback');f.textContent=txt;f.className=slag;};
const siden=(f,ms)=>{const k=kjøring;setTimeout(()=>{if(k===kjøring)f();},ms);};
const nett=()=>runde==='alle'&&!øving?window.GeoOnline:null;
setInterval(()=>{const nå=performance.now(),d=nå-sistTikk;sistTikk=nå;if(fase!=='playing')return;tid+=d;if(!låst)tidHer+=d;$('elapsed').textContent=klokke(tid);},100);
function settFase(f){
  fase=f;body.dataset.phase=f==='klar'?'ready':f;$('overlay').hidden=f!=='klar';$('restart').disabled=f==='klar';
  $('restart').textContent=f==='finished'?t('Spill igjen','Play again'):t('Avbryt','Cancel');$('statle-top-ten').hidden=runde!=='alle';
  $('local-show-names').disabled=f!=='klar';if(f!=='playing')$('target-symbol').hidden=true;
  for(const r of document.querySelectorAll('[name=runde]'))r.disabled=f!=='klar';
}
function tall(){const n=fase==='klar'?med().length:kø.length;$('completed').textContent=resultat.size;$('total-count').textContent=' / '+n;$('mistakes').textContent=feil;$('progressFill').style.width=(n?resultat.size/n*100:0)+'%';}
function spørsmål(){
  const o=omr.find(q=>q.n===mål()),s=symboler[o.n]?.type==='logo'?null:symboler[o.n],b=$('target-symbol');   // bydelene har alle samme logo
  b.hidden=!s;if(s){b.src=s.src;b.alt='';b.dataset.type=s.type;}else b.removeAttribute('src');
  $('targetVerb').textContent=(øving?t('Øvingsrunde · klikk på','Practice round · click on'):o.post?t('Postområde · klikk på','Postal area · click on'):t('Klikk på','Click on'));$('targetName').textContent=stedsnavn(o.n);
}
function merkFlater(){
  const m=new Set(med().map(o=>o.n));
  for(const [n,p] of el){
    p.classList.toggle('utenfor',!m.has(n));p.setAttribute('tabindex',m.has(n)?'0':'-1');p.setAttribute('aria-label',resultat.has(n)||mestret.has(n)?stedsnavn(n)+' – '+t('fullført','completed'):t('Sted på kartet','Place on the map'));
    if(resultat.has(n))p.dataset.band=resultat.get(n).band;else delete p.dataset.band;p.classList.toggle('mestret',mestret.has(n)&&!resultat.has(n));p.classList.remove('tips','feil');
  }
  body.dataset.runde=runde;
}
function klar(){
  kjøring++;window.GeoOnline?.resetStatle();resultat.clear();mestret.clear();kø=[];nr=feil=feilHer=tid=tidHer=0;låst=øving=false;settFase('klar');merkFlater();
  $('targetName').textContent='Oslo';$('targetVerb').textContent=t('Kan du plassere alle?','Can you place them all?');$('elapsed').textContent='00:00';$('repeat-practice').hidden=true;$('statle-score').hidden=true;
  for(const e of document.querySelectorAll('.legend b'))e.textContent='';$('start').disabled=false;$('start').textContent='Start →';si('');tall();visNavn($('local-show-names').checked);
}
function begynn(navn){
  kjøring++;resultat.clear();kø=navn?[...navn]:med().map(o=>o.n).filter(n=>!mestret.has(n));
  if(!navn)for(let i=kø.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[kø[i],kø[j]]=[kø[j],kø[i]];}
  nr=feil=feilHer=tid=tidHer=0;låst=false;sistTikk=performance.now();visNavn(false);settFase('playing');merkFlater();$('repeat-practice').hidden=true;$('statle-score').hidden=true;$('elapsed').textContent='00:00';
  for(const e of document.querySelectorAll('.legend b'))e.textContent='';si('');tall();spørsmål();fly(hjem,700);
}
function start(){
  øving=false;mestret.clear();$('start').disabled=true;const n=nett();
  if(!n?.startStatle)return begynn();
  const k=++kjøring;n.startStatle(navn=>{if(k===kjøring)begynn(navn);});
}
function hent(){nr++;if(!mål())return ferdig();nett()?.statleNext();låst=false;feilHer=0;tidHer=0;spørsmål();si('');}
function velg(n){
  if(!n)return;
  if(fase!=='playing'){blink(n,'pille',2600);si(stedsnavn(n));return;}
  if(låst||!mål())return;
  if(!RUNDER[runde].med(omr.find(o=>o.n===n))){blink(n,'pille',1500);si(t('Det er ','That is ')+stedsnavn(n)+'.');return;}
  if(resultat.has(n)||mestret.has(n)){blink(n,'pille',1500);si(stedsnavn(n)+t(' er allerede fullført.',' is already completed.'));return;}
  nett()?.statleAnswer(n);const p=el.get(n);
  if(n!==mål()){
    feil++;feilHer++;tall();p.classList.remove('feil');void p.getBoundingClientRect();p.classList.add('feil');siden(()=>p.classList.remove('feil'),1300);blink(n,'pille galt',1400);si(t('Det var ','That was ')+stedsnavn(n)+'.','error');
    if(feilHer>=3){const m=el.get(mål()),o=omr.find(q=>q.n===mål()),[x,y]=tilSkjerm(...o.c);m.classList.add('tips');if(x<20||y<20||x>port.clientWidth-20||y>port.clientHeight-20)fly(hjem,800);}
    return;
  }
  const band=Math.min(3,feilHer);låst=true;resultat.set(n,{band});p.classList.remove('tips');p.dataset.band=band;p.classList.add('treffer');siden(()=>p.classList.remove('treffer'),900);
  p.setAttribute('aria-label',stedsnavn(n)+' – '+t('fullført','completed'));blink(n,'pille',1300);si(t('Riktig! ','Correct! ')+stedsnavn(n)+' · '+(tidHer/1000).toFixed(1).replace('.',t(',','.'))+' s','good');tall();siden(hent,650);
}
function ferdig(){
  settFase('finished');låst=true;const antall=[0,0,0,0];resultat.forEach((r,n)=>{antall[r.band]++;if(!r.band)mestret.add(n);});
  document.querySelectorAll('.legend b').forEach((e,i)=>{e.textContent=antall[i];});
  const alle=med().every(o=>mestret.has(o.n)),poeng=antall[0]*100+antall[1]*75+antall[2]*50;
  $('targetVerb').textContent=t('Godt jobbet!','Well done!');$('targetName').textContent=øving?(alle?t('Alle er grønne!','All are green!'):t('Øvingsrunden er fullført.','Practice round completed.')):RUNDER[runde].ferdig();
  const nøkkel='onlyfag-oslo-rekord-'+runde,s=$('statle-score');s.hidden=øving;let txt='';
  if(!øving){
    s.textContent=poeng+' / '+kø.length*100+t(' poeng',' points');let r=null;try{r=JSON.parse(lagret(nøkkel));}catch(_){}
    if(r&&!(poeng>r.p||(poeng===r.p&&tid<r.ms)))txt=t('Din rekord: ','Your best: ')+r.p+t(' poeng på ',' points in ')+klokke(r.ms);else{lagret(nøkkel,JSON.stringify({p:poeng,ms:Math.round(tid)}));if(r)txt=t('Ny rekord!','New best!');}
  }
  si(txt,txt&&!/^(Din|Your)/.test(txt)?'good':'');$('repeat-practice').hidden=alle;const knapp=$('repeat-practice-start'),n=nett();
  if(n){const k=kjøring;knapp.disabled=true;Promise.resolve(n.finishStatle()).catch(()=>{}).finally(()=>{if(k===kjøring)knapp.disabled=false;});}else knapp.disabled=false;
  fly(hjem,900);siden(()=>{if(fase==='finished')visNavn(true);},1300);
}
function velgRunde(r){runde=r;lagret('onlyfag-oslo-runde',r);hjem=hjemFor(r);visNavn(false);klar();fly(hjem,1100);}

/* ---------- mus, fingre og tastatur ---------- */
const fingre=new Map();let drag=null,klyp=null,sperre=0,musa=null;
const sted=(e,i)=>{const r=i.getBoundingClientRect();return [e.clientX-r.left,e.clientY-r.top];};
function under(e){
  const l=e.target.closest?.('#lupe'),fl=l||port,[x,y]=sted(e,fl),v=l?lupesyn:kam,[a,b]=tilKart(x,y,v,fl.clientWidth,fl.clientHeight);
  return {a,b,k:v.k,n:finn(a,b,v.k,e.pointerType==='touch'?16:7)};
}
function trykk(e){
  if(performance.now()<sperre||e.target.closest('button,a'))return;
  let n;const p=e.target.closest('[data-state]');
  if(!e.isTrusted||(e.detail===0&&p))n=p?.dataset.state;
  else{
    const u=under(e);n=u.n;
    // Ligger punktet i målet, er svaret riktig også når et mindre område ligger oppå: Bygdøy er en del av Frogner.
    if(fase==='playing'&&!låst&&mål()&&n!==mål()){const h=treff.get(mål());if(h&&inne(h,u.a,u.b))n=mål();}
  }
  velg(n);
}
function over(n){
  if(n&&fase==='playing'&&!RUNDER[runde].med(omr.find(o=>o.n===n)))n=null;
  if(n!==musa){
    if(musa)el.get(musa)?.classList.remove('over');musa=n;$('kant')?.setAttribute('d',n?omr.find(o=>o.n===n).d:'');port.style.cursor=n?'pointer':'';if(n)el.get(n).classList.add('over');
    // Før og etter runden, og på ferdige områder, viser kartet navnet det pekes på.
    const vis=n&&(fase!=='playing'||resultat.has(n)||mestret.has(n))?n:null;
    if(overNavn&&overNavn!==vis){const e=etiketter.get(overNavn);if(e&&!e.til&&!visAlle){e.til=1;fjern(overNavn);}}
    if(vis&&!etiketter.has(vis))etikett(vis,'pille');overNavn=vis;be();
  }
}
port.addEventListener('pointerdown',e=>{
  if(e.button||e.target.closest('button,a'))return;const l=e.target.closest('#lupe');treghet=null;if(!l){fingre.set(e.pointerId,[e.clientX,e.clientY]);mal=null;}
  if(fingre.size===1&&!l)drag={id:e.pointerId,x:e.clientX,y:e.clientY,x0:e.clientX,y0:e.clientY,t:performance.now(),vx:0,vy:0,flyttet:false};
  else if(fingre.size===2){drag=null;const [a,b]=[...fingre.values()];klyp={d:Math.hypot(a[0]-b[0],a[1]-b[1]),x:(a[0]+b[0])/2,y:(a[1]+b[1])/2};sperre=performance.now()+500;}
});
addEventListener('pointermove',e=>{
  if(fingre.has(e.pointerId)){
    fingre.set(e.pointerId,[e.clientX,e.clientY]);const r=port.getBoundingClientRect();
    if(klyp&&fingre.size===2){const [a,b]=[...fingre.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]),x=(a[0]+b[0])/2,y=(a[1]+b[1])/2;flukt=null;kam.x-=(x-klyp.x)/kam.k;kam.y-=(y-klyp.y)/kam.k;zoom(d/Math.max(1,klyp.d),x-r.left,y-r.top,false);klyp={d,x,y};sperre=performance.now()+400;return;}
    if(drag&&drag.id===e.pointerId){
      const dx=e.clientX-drag.x,dy=e.clientY-drag.y;if(!drag.flyttet&&Math.hypot(e.clientX-drag.x0,e.clientY-drag.y0)<6)return;
      if(!drag.flyttet){drag.flyttet=true;flukt=null;over(null);body.classList.add('drar');}
      const nå=performance.now(),dt=Math.max(8,nå-drag.t);drag.vx=drag.vx*.6+dx/dt*.4;drag.vy=drag.vy*.6+dy/dt*.4;kam.x-=dx/kam.k;kam.y-=dy/kam.k;klem();Object.assign(drag,{x:e.clientX,y:e.clientY,t:nå});be();return;
    }
  }
  if(e.pointerType==='touch'||!omr.length)return;
  if(!port.contains(e.target)||e.target.closest('button,a'))return over(null);over(under(e).n);
});
function slipp(e){
  if(!fingre.delete(e.pointerId))return;
  if(drag?.id===e.pointerId){if(drag.flyttet){sperre=performance.now()+60;if(performance.now()-drag.t<60&&!rolig.matches){treghet={x:drag.vx,y:drag.vy};be();}}drag=null;body.classList.remove('drar');}
  if(fingre.size<2)klyp=null;if(fingre.size===1){const [i,p]=[...fingre][0];drag={id:i,x:p[0],y:p[1],x0:p[0],y0:p[1],t:performance.now(),vx:0,vy:0,flyttet:true};}
}
addEventListener('pointerup',slipp);addEventListener('pointercancel',slipp);
port.addEventListener('pointerleave',()=>over(null));port.addEventListener('click',trykk);
port.addEventListener('wheel',e=>{e.preventDefault();const [x,y]=sted(e,port),d=Math.max(-160,Math.min(160,e.deltaY*(e.deltaMode?28:1)));zoom(Math.exp(-d*(e.ctrlKey?.012:.0032)),x,y);},{passive:false});
svg.addEventListener('keydown',e=>{
  const p=e.target.closest('[data-state]');if(p&&(e.key==='Enter'||e.key===' ')){e.preventDefault();velg(p.dataset.state);}
  else if(e.key==='+'||e.key==='=')zoom(1.5);else if(e.key==='-')zoom(1/1.5);else if(e.key==='0')fly(hjem);
});
svg.addEventListener('focusin',e=>{const p=e.target.closest('[data-state]');if(p?.matches(':focus-visible'))$('kant').setAttribute('d',p.getAttribute('d'));});
svg.addEventListener('focusout',()=>$('kant').setAttribute('d',''));
$('kart-inn').onclick=()=>zoom(1.6);$('kart-ut').onclick=()=>zoom(1/1.6);$('kart-hjem').onclick=()=>fly(hjem);

/* ---------- kartlag: modell, terreng og satellitt ---------- */
const skript=src=>new Promise((ok,nei)=>{const s=document.createElement('script');s.src=new URL('../'+src,rot).href;s.onload=ok;s.onerror=nei;document.head.append(s);});
const RAMME={viewBox:[16,16,1168,1127.72],contextCrop:{bounds:[190000,6580000,335000,6720000]}};
const FLATER=[[svg,port],[lupe.querySelector('svg'),lupe]];
let verktøy=null,relieff=null,relieffLastet=null,satellitt=null;
async function velgLag(l){
  kartlag=l;body.dataset.kartlag=l;for(const b of document.querySelectorAll('[data-lag]'))b.setAttribute('aria-pressed',String(b.dataset.lag===l));
  relieff?.forEach(m=>m.show(false));satellitt?.forEach(m=>m.set('original'));be();if(l==='modell')return;
  const knapp=document.querySelector(`[data-lag=${l}]`);knapp.setAttribute('aria-busy','true');
  try{
    await (verktøy||=skript('map-basemap.js').then(()=>skript('wgs84-raster.js')).then(()=>skript('oslo-map-layers.js')));
    if(l==='terreng'){
      relieffLastet||=fetch(new URL('../norway-relief.json?v=e6fda0399eb5',rot)).then(r=>r.json()).then(async d=>{const m=FLATER.map(([s,v])=>MapBasemap.create({svg:s,viewport:v}));await Promise.all(m.map(q=>q.set(d.regions.oslo,{baseUrl:new URL('../',rot).href})));relieff=m;});
      await relieffLastet;relieff.forEach(m=>m.show(kartlag==='terreng'));
    }else{satellitt||=FLATER.map(([s,v])=>OsloMapLayers.create({svg:s,viewport:v,map:RAMME}));lupe.querySelector('.oslo-basemap-status')?.removeAttribute('id');if(kartlag==='satellitt')satellitt.forEach(m=>m.set('satellite'));}
  }catch(_){if(kartlag===l){si(t('Kartlaget kunne ikke lastes.','The map layer could not be loaded.'),'error');relieffLastet=verktøy=null;velgLag('modell');}}
  finally{knapp.removeAttribute('aria-busy');be();}
}
for(const b of document.querySelectorAll('[data-lag]'))b.onclick=()=>velgLag(b.dataset.lag);

/* ---------- meny, tema og språk ---------- */
const temaknapp=document.querySelector('.map-theme-toggle');
function settTema(mørk){
  document.documentElement.dataset.theme=mørk?'dark':'light';body.classList.toggle('dark-mode',mørk);temaknapp.setAttribute('aria-pressed',String(mørk));const ny=mørk?'natt':'dag';
  if(ny!==tema){forrige=tema;tema=ny;skifte=0;be();}
}
temaknapp.onclick=()=>{const m=document.documentElement.dataset.theme!=='dark';settTema(m);lagret('geoDarkMode',m?'1':'0');};
addEventListener('storage',e=>{if(e.key==='geoDarkMode'||e.key===null)settTema(lagret('geoDarkMode')==='1');});settTema(lagret('geoDarkMode')==='1');
const meny=$('geoMenu'),menyknapp=$('geoMenuButton');
menyknapp.onclick=()=>{meny.showModal();menyknapp.setAttribute('aria-expanded','true');};$('geoMenuClose').onclick=()=>meny.close();
meny.addEventListener('close',()=>{menyknapp.setAttribute('aria-expanded','false');menyknapp.focus();});
meny.addEventListener('click',e=>{const r=meny.getBoundingClientRect();if(e.target===meny&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))meny.close();});
meny.querySelector('[data-nav-tool=print]').onclick=()=>print();meny.querySelector('[data-nav-tool=fullscreen]').onclick=()=>document.fullscreenElement?document.exitFullscreen?.():document.documentElement.requestFullscreen?.();meny.querySelector('[data-language-anchor]').onclick=()=>temaknapp.click();
function språk(){
  const T={bydeler:['Bydeler','Boroughs'],oyer:['Øyer','Islands'],alle:['Alle','All']};for(const k in T)document.querySelector(`[data-runde-navn=${k}]`).textContent=t(...T[k]);
  const L={modell:['Modell','Model'],terreng:['Terreng','Terrain'],satellitt:['Satellittfoto','Satellite imagery']};for(const k in L){const b=document.querySelector(`[data-lag=${k}]`);b.title=t(...L[k]);b.setAttribute('aria-label',t(...L[k]));}
  document.querySelector('.municipality-credit').firstChild.data=t('Kart: ','Map: ');
  for(const [i,no,en] of [['kart-inn','Zoom inn','Zoom in'],['kart-ut','Zoom ut','Zoom out'],['kart-hjem','Vis hele kartet','Show the whole map']]){$(i).title=t(no,en);$(i).setAttribute('aria-label',t(no,en));}
}
addEventListener('quiz-language-change',()=>{språk();if(omr.length&&fase==='klar')klar();});

/* ---------- oppstart ---------- */
$('start').onclick=start;$('restart').onclick=()=>fase==='finished'?start():(klar(),fly(hjem,700));
$('repeat-practice-start').onclick=()=>{øving=true;window.GeoOnline?.resetStatle();begynn();};
$('local-show-names').onchange=e=>{visNavn(e.target.checked);};
for(const r of document.querySelectorAll('[name=runde]')){r.checked=r.value===runde;r.onchange=()=>{if(r.checked)velgRunde(r.value);};}
new ResizeObserver(målOpp).observe(port);språk();body.dataset.kartlag='modell';rute(tema,0,0,0);
const les=f=>fetch(rot+f+V).then(r=>{if(!r.ok)throw Error(f);return r.json();});
Promise.all([les('omrader.json'),les('fliser/oversikt.json').catch(()=>({})),fetch(new URL('../oslo-bydeler/symbols-30e405d29514.json',rot)).then(r=>r.json()).catch(()=>({}))]).then(([d,f,s])=>{
  finnes=f;symboler=s;byggKart(d);for(const r of ['bydeler','oyer','alle'])document.querySelector(`[data-runde-antall=${r}]`).textContent=omr.filter(RUNDER[r].med).length;
  siste.b=0;hjem=null;målOpp();klar();body.dataset.klar='ja';
}).catch(()=>{$('start').textContent=t('Kartet kunne ikke lastes','The map could not be loaded');si(t('Last siden på nytt for å prøve igjen.','Reload the page to try again.'),'error');});
window.OsloQuiz={kam,velg,fly,zoom,velgLag,get mål(){return mål();},get hjem(){return hjem;},tilSkjerm,omrader:()=>omr};
})();
