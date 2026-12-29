import {createStage,backdrop,label,clamp,lerp,easeInOut} from './nucleon-engine.js?v=20261230-ra4';
import {drawIcon} from './figures.js?v=20261230-ra4';

// Rounded example doses in millisievert.
export const doses=[
  {name:'Én banan',icon:'banana',dose:.0001,text:'Bananer inneholder litt radioaktivt kalium‑40. Dosen er så liten at den ikke har noen betydning.'},
  {name:'Røntgenbilde av en tann',icon:'tooth',dose:.01,text:'Like mye som 100 bananer, eller omtrent ett døgn med naturlig bakgrunnsstråling.'},
  {name:'Flytur over Atlanteren',icon:'plane',dose:.05,text:'Like mye som fem tannbilder. I flyhøyde er det lite luft som stopper strålingen fra verdensrommet.'},
  {name:'Røntgenbilde av brystet',icon:'chest',dose:.1,text:'Like mye som to flyturer over Atlanteren.'},
  {name:'Ett år med naturlig stråling',icon:'house',dose:4,text:'Gjennomsnittet i Norge. Radon i boligen står for mer enn halvparten.'},
  {name:'CT av magen',icon:'scanner',dose:10,text:'Like mye som 100 røntgenbilder av brystet. Legen må vurdere om nytten er større enn risikoen.'},
  {name:'Årsgrense i yrker med stråling',icon:'worker',dose:20,text:'Så mye kan den som arbeider med stråling, få i løpet av ett år. De aller fleste får langt mindre.'},
  {name:'Strålesyke',icon:'warning',dose:1000,text:'Like mye som 100 CT‑undersøkelser på én gang. En så stor dose på kort tid gir kvalme og skader på kroppens celler.'}
];
export const doseText=dose=>`${dose.toLocaleString('nb-NO',{maximumFractionDigits:4})} mSv`;
export const doseScaleHtml=`<style>
.dz-model .nk-stage{height:clamp(250px,42svh,330px)}
.dz-bar{display:grid;grid-template-columns:46px minmax(0,1fr) 46px;align-items:center;gap:12px;margin-top:12px}
.dz-bar button{display:grid;place-items:center;width:46px;height:46px;padding:0;border:1px solid var(--line);border-radius:50%;background:var(--surface);color:var(--ink)}
.dz-bar button:hover{filter:none;border-color:var(--green);background:var(--green-soft)}
.dz-bar button[disabled]{opacity:.35}
.topic-page .dz-bar svg{width:20px;height:20px;min-height:0;margin:0;background:none}
.dz-bar div{text-align:center;min-height:5em}
.dz-bar b{display:block;font-size:16px;line-height:1.35}
.dz-bar p{margin:2px auto 0;max-width:62ch;font-size:14px;line-height:1.5;text-wrap:balance}
@media(max-width:560px){.dz-bar div{min-height:7.4em}.dz-bar{gap:7px}}
</style>
<div class="model nk-model dz-model" id="dz-model" data-model-layout="custom" data-no-animation-controls>
  <div class="nk-stage"><canvas role="img"></canvas></div>
  <div class="dz-bar"><button type="button" data-dz="-1" aria-label="Mindre dose"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5 8 12l7 7"/></svg></button><div role="status"></div><button type="button" data-dz="1" aria-label="Større dose"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="m9 5 7 7-7 7"/></svg></button></div>
</div>`;

const hues=['#f3cf5b','#8fd3c1','#8fb8f0','#a9a4f2','#7fc98f','#f0a35e','#ee8a7a','#e2566a'];
export function mountDoseScale(scope,api) {
  const canvas=scope.querySelector('canvas'),text=scope.querySelector('.dz-bar div'),[less,more]=scope.querySelectorAll('[data-dz]');
  let at=0,from=0,to=0,u=1;
  // Areas are drawn to scale. The zoom follows the logarithm of the dose.
  const layout=(w,h)=>{
    const k=easeInOut(u),z=lerp(Math.log10(doses[from].dose),Math.log10(doses[to].dose),k),S=Math.min(h*.6,w*.42),gap=16;
    let x=0;
    const list=doses.map(d=>{const side=S*Math.sqrt(d.dose/10**z),r={x,side};x+=side+gap;return r;});
    const mid=i=>list[i].x+list[i].side/2;
    return {list,shift:w*.5-lerp(mid(from),mid(to),k)};
  };
  const stage=createStage(canvas,api,{
    step(dt) {u=Math.min(1,u+dt/1.5);},idle:()=>u>=1,
    draw(c,w,h) {
      backdrop(c,w,h);
      const {list,shift}=layout(w,h),base=h*.84;
      c.fillStyle='#ffffff22';c.fillRect(0,base,w,1.5);
      doses.forEach((d,i)=>{
        const {side}=list[i],x=list[i].x+shift;
        if (x>w+4||x+side<-4||side<.35) return;
        c.fillStyle=hues[i];c.globalAlpha=i===to?1:.8;c.beginPath();c.roundRect(x,base-side,side,side,Math.min(10,side*.09));c.fill();c.globalAlpha=1;
        if (side>26&&side<h*3) drawIcon(c,d.icon,x+side/2,base-side/2,side*.52,'#10222d',1.25);
        if (i!==to&&side>44&&side<h*1.1) label(c,doseText(d.dose),clamp(x+side/2,46,w-46),base+20,{size:12.5,color:'#c7dae2',halo:false});
      });
      label(c,doseText(doses[to].dose),w*.5,base+22,{size:17,weight:750,halo:false,alpha:clamp(u*2-1)});
    }
  });
  function show() {
    const d=doses[at];
    text.innerHTML=`<b>${d.name}</b><p>${d.text}</p>`;less.disabled=at===0;more.disabled=at===doses.length-1;
    canvas.setAttribute('aria-label',`Firkanter der arealet viser dosen. ${d.name}: ${doseText(d.dose)}.`);
  }
  const go=next=>{from=at;to=at=clamp(next,0,doses.length-1);u=stage.reduced?1:0;show();stage.wake();};
  scope.addEventListener('click',event=>{const b=event.target.closest('[data-dz]');if (b) go(at+Number(b.dataset.dz));});
  show();
  return ()=>stage.dispose();
}
