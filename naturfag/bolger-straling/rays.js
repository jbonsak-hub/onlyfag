import {photon,drawBall,alphaParticle,glow,streak} from './nucleon-engine.js?v=20261230-un1';

// Name, symbol and colour of each kind of radiation, shared by the models
// and the exercises about ionising radiation.
export const rays={
  alpha:{name:'Alfa',symbol:'α',color:'#edab71'},
  beta:{name:'Beta minus',symbol:'β⁻',color:'#c3a5ef'},
  gamma:{name:'Gamma',symbol:'γ',color:'#75cbe7'},
  light:{name:'Synlig lys',symbol:'☀',color:'#ffe58a'},
  xray:{name:'Røntgen',symbol:'X',color:'#9fd0ff'}
};
export function drawRay(c,key,x,y,angle,size,phase=0,tail=1) {
  const {color}=rays[key],back=size*4*tail;
  if (key!=='light') streak(c,x-Math.cos(angle)*back,y-Math.sin(angle)*back,x,y,color,Math.max(1.5,size*.22),.6);
  if (key==='alpha') {glow(c,x,y,size*2.4,color,.6);alphaParticle(c,x,y,size*.52,phase*.3);}
  else if (key==='beta') {glow(c,x,y,size*2,color,.8);drawBall(c,'beta',x,y,size*.5);}
  else photon(c,x,y,angle,size*(key==='light'?1.9:1.45),color,1,phase*3.4);
}
export const rayButtons=(keys,group)=>`<div class="ry-buttons" role="group" aria-label="${group}">${keys.map(key=>`<button type="button" data-ray="${key}" style="--ray:${rays[key].color}"><b aria-hidden="true">${rays[key].symbol}</b>${rays[key].name}</button>`).join('')}</div>`;
export const rayStyles=`<style>
.ry-buttons,.ry-tabs{display:flex;flex-wrap:wrap;gap:7px}
.ry-buttons button{display:flex;align-items:center;gap:8px;min-height:44px;padding:4px 15px 4px 5px;border:1px solid var(--line);border-radius:23px;background:var(--surface);color:var(--ink);font-size:14px;font-weight:650}
.ry-buttons button:hover{filter:none;border-color:var(--green);background:var(--green-soft)}
.ry-buttons b{display:grid;place-items:center;width:34px;height:34px;border-radius:50%;background:var(--ray);color:#14232c;font-size:16px;line-height:1}
.ry-head{display:flex;align-items:center;justify-content:space-between;gap:10px;margin:0 0 10px}
.ry-head .nk-pause{position:static;flex:none}
.ry-head p{margin:0;font-size:14px;font-weight:650}
.ry-tabs{gap:4px;padding:4px;width:fit-content;max-width:100%;border:1px solid var(--line);border-radius:12px;background:var(--surface)}
.ry-tabs button{min-height:38px;padding:6px 15px;border:0;border-radius:8px;background:none;color:var(--muted);font-size:14px;font-weight:650}
.ry-tabs button:hover{filter:none;color:var(--ink);background:var(--green-soft)}
.ry-tabs button[aria-pressed=true]{background:var(--green);color:var(--surface)}
.ry-below{display:flex;flex-wrap:wrap;align-items:center;gap:10px 24px;margin-top:11px}
.ry-below p.nk-status{flex:1 1 320px;min-height:3em}
@media(max-width:560px){.ry-buttons{display:grid;grid-template-columns:1fr 1fr;width:100%}.ry-tabs button{padding:6px 11px;font-size:13px}.ry-below p.nk-status{flex-basis:100%;min-height:4.5em}}
</style>`;
