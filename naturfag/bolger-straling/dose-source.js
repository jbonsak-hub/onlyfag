import {createStage,addPauseButton,backdrop,glow,streak,photon,label,clamp,lerp} from './nucleon-engine.js?v=20261230-ra5';
import {rays} from './rays.js?v=20261230-ra5';
import {drawPerson} from './figures.js?v=20261230-ra5';

const activity=50;
export const doseSourceHtml=`<style>
.ds-model .nk-stage{height:clamp(250px,44svh,340px)}
.ds-read{display:grid;grid-template-columns:auto auto minmax(180px,250px) minmax(0,1fr);align-items:center;gap:10px clamp(16px,2.6vw,34px);margin-top:12px}
.ds-read dl{display:contents}
.ds-read dl>div{display:grid;line-height:1.25}
.ds-read dt{font-size:12.5px;color:var(--muted);font-weight:600}
.ds-read dd{margin:0;font-size:21px;font-weight:750;font-variant-numeric:tabular-nums}
.ds-range{display:grid;font-size:13.5px;font-weight:650}
.ds-range input{width:100%;height:28px;margin:0;accent-color:var(--green)}
.ds-model canvas{cursor:ew-resize}
@media(max-width:760px){.ds-read{grid-template-columns:1fr 1fr}.ds-read .ds-range,.ds-read p.nk-status{grid-column:1/-1}}
</style>
<div class="model nk-model ds-model" id="ds-model" data-model-layout="custom" data-no-animation-controls>
  <div class="ry-head"><div class="nk-row"><button type="button" class="nk-toggle" id="ds-lead" aria-pressed="false">Sett inn bly</button></div></div>
  <div class="nk-stage"><canvas role="img" aria-label="En radioaktiv kilde sender ut gammastråling i alle retninger. En person står i en avstand du kan endre."></canvas></div>
  <div class="ds-read">
    <dl><div><dt>Aktivitet i kilden</dt><dd>${activity} Bq</dd></div><div><dt>Treff i personen</dt><dd><span id="ds-hits">0</span> per sekund</dd></div></dl>
    <label class="ds-range" for="ds-distance">Avstand<input type="range" id="ds-distance" min="0" max="100" value="12"></label>
    <p class="nk-status" role="status"></p>
  </div>
</div>`;

export function mountDoseSource(scope,api) {
  const canvas=scope.querySelector('canvas'),slider=scope.querySelector('input'),lead=scope.querySelector('#ds-lead'),hits=scope.querySelector('#ds-hits'),status=scope.querySelector('.nk-status');
  let geo,far=.12,x=0,bly=false,rayList=[],sparks=[],shown='',grip=false;
  const spot=()=>lerp(geo.near,geo.w-geo.pw*.62,far);
  // The share of the radiation that is aimed at the person, from the angle the body covers.
  const share=()=>{const d=x-geo.sx-geo.pw*.2;return Math.min(.48,Math.atan2(geo.ph*.46,d)*2/(2*Math.PI))*(bly?.12:1);};
  const say=()=>{status.innerHTML=bly?'Blyet stopper mye av strålingen. Kilden har fortsatt samme aktivitet.':far>.55?'Langt unna er det få treff. Kilden er ikke blitt svakere.':'<strong>Becquerel</strong> forteller hva som skjer i kilden. <strong>Dosen</strong> avhenger også av avstand, tid og skjerming.';};
  function read() {const text=(share()*activity).toLocaleString('nb-NO',{maximumFractionDigits:0});if (text!==shown) hits.textContent=shown=text;}
  const stage=createStage(canvas,api,{
    resize(w,h) {const ph=h*.84,pw=ph*.42;geo={w,h,ph,pw,sx:Math.max(38,w*.1),sy:h*.5,near:Math.max(38,w*.1)+pw*.95+(w<600?26:52)};x=spot();rayList=[];read();},
    step(dt) {
      x+=(spot()-x)*Math.min(1,dt*9);read();
      if (Math.random()<dt*activity) rayList.push({a:Math.random()*6.283,d:geo.h*.05,hit:Math.random()});
      for (const r of rayList) {
        r.d+=dt*geo.h*1.35;
        const px=geo.sx+Math.cos(r.a)*r.d,py=geo.sy+Math.sin(r.a)*r.d;
        if (bly&&!r.passed&&Math.cos(r.a)>0&&px>geo.sx+geo.h*.2&&Math.abs(py-geo.sy)<geo.h*.42) {r.passed=true;if (r.hit>.12) {r.gone=true;sparks.push({x:px,y:py,age:0,color:'#9fb4c4'});continue;}}
        const inBody=Math.abs(py-geo.sy)<geo.ph*.46&&px>x-geo.pw*(Math.abs(py-geo.sy-geo.ph*-.36)<geo.ph*.1?.13:.2)+(r.hit*37%1)*geo.pw*.4&&px<x+geo.pw*.24;
        if (inBody&&Math.cos(r.a)>0) {r.gone=true;sparks.push({x:px,y:py,age:0,color:'#ffd46a',body:true});}
        else if (px<-20||px>geo.w+20||py<-20||py>geo.h+20) r.gone=true;
      }
      rayList=rayList.filter(r=>!r.gone);
      for (const s of sparks) s.age+=dt;sparks=sparks.filter(s=>s.age<.7);
    },
    draw(c,w,h) {
      const {sx,sy,ph}=geo,t=stage.time;
      backdrop(c,w,h);
      c.fillStyle='#17303f';c.fillRect(0,sy+ph*.5,w,h);
      for (const r of rayList) photon(c,sx+Math.cos(r.a)*r.d,sy+Math.sin(r.a)*r.d,r.a,h*.032,rays.gamma.color,smoothIn(r.d/(h*.12)),t*14);
      drawPerson(c,x,sy,ph);
      for (const s of sparks) glow(c,s.x,s.y,h*.05*(1+s.age),s.color,1-s.age/.7);
      if (bly) {const g=c.createLinearGradient(sx+h*.19,0,sx+h*.24,0);g.addColorStop(0,'#8393a0');g.addColorStop(.5,'#4a5661');g.addColorStop(1,'#2b343c');c.fillStyle=g;c.beginPath();c.roundRect(sx+h*.19,sy-h*.42,h*.055,h*.84,4);c.fill();label(c,'bly',sx+h*.217,h*.045,{size:13});}
      glow(c,sx,sy,h*.2*(1+.05*Math.sin(t*7)),'#ffe08a',.8);
      const g=c.createRadialGradient(sx-h*.012,sy-h*.016,1,sx,sy,h*.052);g.addColorStop(0,'#fffbe6');g.addColorStop(1,'#d9962c');c.fillStyle=g;c.beginPath();c.arc(sx,sy,h*.052,0,7);c.fill();
      label(c,'kilde',sx,sy+h*.12,{size:13.5});
    }
  });
  const smoothIn=v=>clamp(v);
  const pause=addPauseButton(stage,scope.querySelector('.ry-head'));
  function move(value) {far=clamp(value);slider.value=Math.round(far*100);say();if (stage.paused&&geo) {x=spot();read();}stage.wake();}
  slider.addEventListener('input',()=>move(slider.value/100));
  lead.addEventListener('click',()=>{bly=!bly;lead.setAttribute('aria-pressed',String(bly));say();pause.play();stage.wake();});
  const drag=event=>{const r=canvas.getBoundingClientRect();move((event.clientX-r.left-geo.near)/(geo.w-geo.pw*.62-geo.near));};
  canvas.addEventListener('pointerdown',event=>{const r=canvas.getBoundingClientRect();if (Math.abs(event.clientX-r.left-x)>geo.pw*.6) return;grip=true;canvas.setPointerCapture(event.pointerId);event.preventDefault();});
  canvas.addEventListener('pointermove',event=>{if (grip) drag(event);});
  for (const type of ['pointerup','pointercancel']) canvas.addEventListener(type,()=>{grip=false;});
  say();
  return ()=>stage.dispose();
}
