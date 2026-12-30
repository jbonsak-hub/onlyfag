// The stepwise lessons share their engine with the waves modules.
import {createLesson as create} from '/naturfag/bolger-straling/lesson-kit.js?v=20261230-bf1';
import {clamp,smooth,lerp,near,bases} from './paint.js?v=20261230-ga1';
export const styles=`<style>
.r2-board{min-height:clamp(470px,calc(100svh - 143px),800px)}
.r2-path button{font-size:12.5px}
.r2 input[type=range]{accent-color:var(--green)}
.r2-foot [hidden]{display:block!important}
.r2-pick button{min-width:52px}.r2-pick.row button{text-align:center}
.r2-learn em,.r2-panel em{font-style:normal;font-weight:700;color:var(--violet)}
.g-letters{display:flex;gap:8px}
.g-letters button{display:grid;place-items:center;flex:1;max-width:74px;min-height:56px;padding:0;border:0;border-bottom:4px solid #0003;border-radius:11px;background:var(--c);color:#0b2130;font-size:24px;font-weight:800}
.g-letters button:hover{filter:brightness(1.07)}
.g-acid{display:inline-grid;place-items:center;width:34px;height:34px;border-radius:50%;background:radial-gradient(circle at 34% 28%,#fff9,#fff0 42%),var(--c);color:#0b2130;font-size:11px;font-weight:800}
.g-trnas{display:flex;flex-wrap:wrap;justify-content:center;gap:10px}
.g-trnas button{display:grid;justify-items:center;gap:4px;min-width:92px;padding:7px 10px 9px;border:1.5px solid #456478;border-radius:15px;background:#102b3af2;color:#eaf4f6;box-shadow:0 6px 22px #0007}
.g-trnas button:hover{filter:none;border-color:#9fe0c8;background:#17394b}
.g-trnas button[disabled]{opacity:.35}
.g-code{display:inline-flex;gap:2px;vertical-align:middle}
.g-code b{display:inline-grid;place-items:center;width:21px;height:27px;border-radius:5px;background:var(--c);color:#0b2130;font-size:15px;font-weight:800;line-height:1}
.r2-task .g-code b{width:19px;height:23px;font-size:14px}
.g-legend{display:grid;gap:5px;margin:0;padding:0;list-style:none;font-size:14px}
.g-legend li{display:flex;align-items:center;gap:9px}
.g-legend i{flex:none;width:15px;height:15px;border-radius:5px;background:var(--c)}
.g-note{right:14px;bottom:12px;font-size:12px;color:#a9c0cc}
.g-top{top:clamp(10px,2.2svh,20px);left:0;right:0;display:grid;justify-items:center;padding:0 12px}
.g-tag{padding:6px 15px;border:1px solid #35566a;border-radius:20px;background:#0d2635e8;font-size:14.5px;font-weight:650;text-align:center}
.g-facts{display:grid;grid-template-columns:auto 1fr;gap:3px 13px;margin:0;font-size:14.5px}
.g-facts dt{font-weight:750}.g-facts dd{margin:0}
.g-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:7px}
.g-grid.three{grid-template-columns:repeat(3,minmax(0,1fr))}
.g-grid button{min-height:44px;padding:6px 8px;font-size:14px;line-height:1.2}
:is(.g-grid,.g-row,.g-ends) button[aria-pressed=true]{border-color:var(--green);background:var(--green);color:var(--surface)}
.g-row{display:flex;flex-wrap:wrap;gap:8px;align-items:center}
.g-row button{min-height:44px;padding:7px 16px;font-size:14.5px}
.g-score{display:flex;gap:5px}.g-score i{width:13px;height:13px;border-radius:50%;border:2px solid var(--line)}.g-score i[data-ok]{border-color:var(--green);background:var(--green)}
.g-square{display:grid;gap:4px;justify-content:start;font-size:18px;font-weight:750}
.cy-tray{display:grid;grid-template-columns:repeat(var(--n),minmax(0,1fr));gap:8px}
.cy-chip{display:grid;justify-items:center;align-content:center;gap:3px;min-height:56px;padding:6px 8px;border:1.5px solid var(--line);border-radius:13px;background:var(--bg);color:var(--ink);font-size:14px;font-weight:650;line-height:1.2;touch-action:none;cursor:grab;user-select:none}
.cy-chip:hover{filter:none;border-color:var(--green)}
.cy-chip[aria-pressed=true]{border-color:var(--green);background:var(--green-soft);box-shadow:0 0 0 2px var(--green)}
.cy-chip[data-used]{opacity:.34}.cy-chip[data-away]{opacity:.25}
.cy-chip[data-no]{animation:cy-no .4s}
.cy-chip img{height:58px;max-width:100%;object-fit:contain;pointer-events:none}
.cy-ghost{position:fixed;z-index:60;pointer-events:none;box-shadow:0 14px 34px #0006;margin:0}
.cy-spots{position:absolute;inset:0;pointer-events:none}
.cy-spot{position:absolute;padding:0;border:2px dashed transparent;border-radius:16px;background:none;pointer-events:none}
.cy-spots[data-ready] .cy-spot:not(:disabled){border-color:#9fe0c8aa;background:#9fe0c812;pointer-events:auto;cursor:pointer}
.cy-spots .cy-spot:is(:hover,[data-over],:focus-visible){filter:none;background:#9fe0c82e;border-color:#c9ffe9}
#r2-task:has(~#r2-extra .r2-task) [data-done]{display:none}
.g-spots{position:absolute;inset:0;pointer-events:none}
.g-spot{position:absolute;padding:0;border:2px solid transparent;border-radius:14px;background:none;pointer-events:auto;cursor:pointer}
.g-spot.round{border-radius:50%}
.g-spot:hover:not(:disabled){filter:none;border-color:#ffffff66;background:#ffffff12}
.g-spot[data-no]{border-color:#ff8d86;background:#ff5d5d22}
[data-solved] .g-spot{pointer-events:none}[data-solved] .g-spot:not([data-ok]){opacity:0}
.g-spot:disabled{opacity:1;pointer-events:none}
.g-list{counter-reset:n;display:grid;gap:5px;margin:0;padding:0;list-style:none;font-size:14.5px}
.g-ends{display:grid;gap:9px;justify-items:start}
.g-ends button{padding:7px 12px}
.g-bars{display:flex;gap:9px;align-items:flex-end}
.g-bars span{display:grid;justify-items:center;gap:3px;flex:0 1 54px}
.g-bars i{display:flex;align-items:flex-end;width:100%;height:58px;border-radius:7px;background:linear-gradient(to top,#26282b calc(var(--v)*100%),#d9d6cb calc(var(--v)*100%));border:1px solid var(--line)}
.g-bars b{font-size:12.5px}
@keyframes cy-no{25%{transform:translateX(-7px)}60%{transform:translateX(6px)}}
@media(max-width:760px){.cy-chip img{height:44px}.cy-tray{--n:4!important;gap:6px}.cy-chip{font-size:12.5px;padding:5px 3px}}
@media(min-width:761px) and (max-height:740px){.cy-chip{min-height:46px;padding-block:4px;font-size:13.5px}.cy-chip img{height:44px}.cy-tray{gap:6px}.r2 .r2-pick{gap:5px}.r2 .r2-pick button{min-height:36px;padding-block:4px}}
@media(max-width:760px){.g-trnas{gap:6px}.g-trnas button{min-width:76px;padding:5px 7px 7px}.g-trnas .g-code b{width:19px}.g-tag{font-size:13px}.r2-stage{top:0!important}}
@media(min-width:761px) and (max-height:740px){.g-letters button{min-height:50px}.g-legend{font-size:13.5px}}
</style>`;
export const createLesson=(name,chapters)=>create(chapters,{name,styles});
export const letters=text=>`<span class="g-code">${[...text].map(b=>`<b style="--c:${bases[b].color}">${b}</b>`).join('')}</span>`;
export const letterButtons=(list='AUGC')=>`<div class="g-letters" role="group" aria-label="Bokstaver">${[...list].map(b=>`<button type="button" data-base="${b}" style="--c:${bases[b].color}" aria-label="${b}, ${bases[b].name}">${b}</button>`).join('')}</div>`;
// Listens on fresh elements, so the listeners disappear with the controls.
export const on=(node,selector,run)=>{node.addEventListener('click',event=>{const hit=event.target.closest(selector);if (hit&&!hit.disabled) run(hit,event);});return node;};

// Levels inside each other. at is where the camera is: 0 is the first level.
export class Zoom {
  constructor(levels,ratio=7) {this.levels=levels;this.ratio=ratio;this.at=0;this.goal=0;}
  step(dt,reduced) {this.at=reduced?this.goal:near(this.at,this.goal,dt,2.6);if (Math.abs(this.at-this.goal)<.002) this.at=this.goal;}
  get still(){return this.at===this.goal;}
  draw(c,w,h) {
    this.levels.forEach((level,i)=>{
      const d=this.at-i;if (d<=-1||d>=1) return;
      const scale=this.ratio**d,alpha=d>0?1-smooth(.35,.95,d):smooth(-.75,-.1,d),[fx,fy]=level.focus?.(w,h)??[w/2,h/2],[bx,by]=this.levels[i-1]?.focus?.(w,h)??[w/2,h/2];
      if (alpha<=0) return;
      c.save();c.globalAlpha=alpha;
      // Out of a level: towards its focus. Into the next: from the focus of the one before.
      const px=d>0?lerp(fx,w/2,clamp(d*1.4)):lerp(w/2,bx,clamp(-d*1.2)),py=d>0?lerp(fy,h/2,clamp(d*1.4)):lerp(h/2,by,clamp(-d*1.2));
      c.translate(px,py);c.scale(scale,scale);c.translate(-(d>0?fx:w/2),-(d>0?fy:h/2));
      level.draw(c,w,h,d);c.restore();
    });
  }
}
export {clamp,smooth,lerp,near};
